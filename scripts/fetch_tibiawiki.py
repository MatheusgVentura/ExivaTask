"""Gera src/data/creatures.json a partir da Action API do TibiaWiki (tibia.fandom.com).

Inclui todas as criaturas que podem cair em Bounty Tasks, pelas categorias do Bestiary.
Só usa a biblioteca padrão.
Uso: python scripts/fetch_tibiawiki.py
"""

import json
import re
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

API = "https://tibia.fandom.com/api.php"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "creatures.json"
WORKERS = 3  # requisições simultâneas: pouco, para não pesar na wiki
DIFFICULTIES = ["Easy", "Medium", "Hard", "Challenging"]
OCCURRENCES = ["Common", "Uncommon", "Rare"]
ELEMENTS = ["physical", "earth", "fire", "death", "energy", "holy", "ice"]


def query(**params):
    params = {"action": "query", "format": "json", "formatversion": "2", **params}
    request = urllib.request.Request(
        API, data=urllib.parse.urlencode(params).encode(), headers={"User-Agent": "tibia-data-script/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def category(name):
    titles, extra = set(), {}
    while True:
        data = query(list="categorymembers", cmtitle=f"Category:{name}", cmlimit="500", cmnamespace="0", **extra)
        titles.update(m["title"] for m in data["query"]["categorymembers"])
        if "continue" not in data:
            return titles
        extra = data["continue"]


def bounty_creatures():
    with ThreadPoolExecutor(WORKERS) as pool:
        groups = list(pool.map(category, [f"Bestiary {n} Creatures" for n in DIFFICULTIES + OCCURRENCES]))
    split = len(DIFFICULTIES)
    return sorted(set().union(*groups[:split]) & set().union(*groups[split:]))


def fetch_batch(batch):
    data = query(redirects="1", prop="revisions", rvprop="content", rvslots="main", titles="|".join(batch))["query"]
    alias = {item["from"]: item["to"] for kind in ("normalized", "redirects") for item in data.get(kind, [])}
    texts = {p["title"]: p["revisions"][0]["slots"]["main"]["content"] for p in data["pages"] if "revisions" in p}
    result = {}
    for title in batch:
        final = title
        for _ in range(5):
            final = alias.get(final, final)
        if final in texts:
            result[title] = texts[final]
    return result


def fetch_pages(titles):
    """Devolve {título pedido: wikitext}, seguindo redirecionamentos (até 50 por requisição)."""
    batches = [titles[i : i + 50] for i in range(0, len(titles), 50)]
    result = {}
    with ThreadPoolExecutor(WORKERS) as pool:
        for pages in pool.map(fetch_batch, batches):
            result.update(pages)
    return result


def field(text, name):
    match = re.search(rf"^\s*\|\s*{name}[ \t]*=[ \t]*(.*)$", text, re.M)
    return match[1].strip() if match else ""


def number(value):
    match = re.match(r"-?\d+", value.replace(",", ""))
    return int(match[0]) if match else None


def levels(text):
    found = {k: number(field(text, f"lvl{k}s")) for k in ("knight", "paladin", "mage")}
    return found if any(found.values()) else None


def hunt_info(text, creature):
    """Level da hunt. Se houver uma área com o nome da criatura (ex.: Demons), ela vale mais."""
    if "{{Infobox Hunt" not in text:
        return None
    main, *areas = text.split("{{Infobox Hunt Skills")
    chosen = levels(main)
    for area in areas:
        if creature.lower() in field(area, "areaname").lower():
            chosen = levels(area) or chosen
    return {"city": field(main, "city"), "levels": chosen} if chosen else None


def location_names(text):
    raw = re.sub(r"\([^()]*(?:unreachable|raid)[^()]*\)", "@@", field(text, "location"), flags=re.I)
    raw = re.sub(r"\[\[[^\]]*\]\]\s*@@", "", raw)
    return list(dict.fromkeys(m.strip() for m in re.findall(r"\[\[([^\]|#]+)", raw)))


def main():
    names = bounty_creatures()
    pages = fetch_pages(names)
    places = {n: location_names(pages[n]) for n in names if n in pages}
    hunts = fetch_pages(sorted({p for group in places.values() for p in group}))

    creatures = []
    no_respawn = 0
    for name in names:
        text = pages.get(name, "")
        if "{{Infobox Creature" not in text:
            print(f"AVISO: {name} não encontrada")
            continue
        abilities = text[text.find("| abilities"):text.find("| maxdmg")]
        max_damage = field(text, "maxdmg")
        tags = []
        if field(text, "senseinvis").lower() == "yes":
            tags.append("sense_invis")
        if field(text, "paraimmune").lower() == "yes":
            tags.append("para_immune")
        if re.search(r"manadrain=[1-9]", max_damage) or "mana drain" in abilities.lower():
            tags.append("mana_drain")
        if re.search(r"\bchain", abilities, re.I):
            tags.append("chain")
        respawns = []
        for place in places[name]:
            info = hunt_info(hunts.get(place, ""), name)
            if info:
                respawns.append({"name": place.replace("_", " "), **info})
        modifiers = {e: number(field(text, f"{e}DmgMod")) for e in ELEMENTS}
        creature = {
            "name": name,
            "hp": number(field(text, "hp")),
            "xp": number(field(text, "exp")),
            "class": field(text, "bestiaryclass"),
            "bestiary": field(text, "bestiarylevel"),
            "occurrence": field(text, "occurrence"),
            "modifiers": modifiers,
            "tags": tags,
            "respawns": respawns,
        }
        missing = [k for k in ("hp", "xp") if creature[k] is None] + [e for e, v in modifiers.items() if v is None]
        if missing:
            print(f"IGNORADA: {name}, sem dados de {', '.join(missing)}")
            continue
        no_respawn += not respawns
        creatures.append(creature)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    lines = [json.dumps(c, ensure_ascii=False) for c in creatures]  # uma por linha: diff legível
    OUT.write_text("[\n" + ",\n".join(lines) + "\n]\n", encoding="utf-8")
    print(f"{len(creatures)} criaturas gravadas ({no_respawn} sem respawn com level)")


if __name__ == "__main__":
    main()
