"""Gera src/data/creatures.json a partir da Action API do TibiaWiki (tibia.fandom.com).

Lê os nomes de scripts/seed_creatures.txt. Só usa a biblioteca padrão.
Uso: python scripts/fetch_tibiawiki.py
"""

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://tibia.fandom.com/api.php"
ROOT = Path(__file__).resolve().parent.parent
SEED = ROOT / "scripts" / "seed_creatures.txt"
OUT = ROOT / "src" / "data" / "creatures.json"
ELEMENTS = ["physical", "earth", "fire", "death", "energy", "holy", "ice"]


def fetch_pages(titles):
    """Devolve {título pedido: wikitext}, seguindo redirecionamentos (até 50 por requisição)."""
    result = {}
    for start in range(0, len(titles), 50):
        batch = titles[start : start + 50]
        if start:
            time.sleep(1)
        body = urllib.parse.urlencode({
            "action": "query", "format": "json", "formatversion": "2", "redirects": "1",
            "prop": "revisions", "rvprop": "content", "rvslots": "main",
            "titles": "|".join(batch),
        }).encode()
        request = urllib.request.Request(API, data=body, headers={"User-Agent": "tibia-data-script/1.0"})
        with urllib.request.urlopen(request, timeout=40) as response:
            query = json.load(response)["query"]
        alias = {}
        for kind in ("normalized", "redirects"):
            for item in query.get(kind, []):
                alias[item["from"]] = item["to"]
        texts = {p["title"]: p["revisions"][0]["slots"]["main"]["content"]
                 for p in query["pages"] if "revisions" in p}
        for title in batch:
            final = title
            while final in alias:
                final = alias[final]
            if final in texts:
                result[title] = texts[final]
    return result


def field(text, name):
    match = re.search(rf"^\s*\|\s*{name}[ \t]*=[ \t]*(.*)$", text, re.M)
    return match[1].strip() if match else ""


def number(value):
    match = re.match(r"\d+", value.replace(",", ""))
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
    names = [line.strip() for line in SEED.read_text(encoding="utf-8").splitlines() if line.strip()]
    pages = fetch_pages(names)
    places = {n: location_names(pages[n]) for n in names if n in pages}
    hunts = fetch_pages(sorted({p for group in places.values() for p in group}))

    creatures = []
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
            "bestiary": field(text, "bestiarylevel"),
            "modifiers": modifiers,
            "tags": tags,
            "respawns": respawns,
        }
        missing = [k for k in ("hp", "xp") if creature[k] is None] + [e for e, v in modifiers.items() if v is None]
        if missing or not respawns:
            print(f"AVISO: {name}: faltando {missing or ''} respawns={len(respawns)}")
        creatures.append(creature)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(creatures, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(creatures)} criaturas gravadas em {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
