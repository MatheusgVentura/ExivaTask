"""Baixa os sprites das criaturas da wiki do RubinOT para public/sprites/.

Os sprites são arte da CipSoft: ficam só no computador (a pasta está no .gitignore).
Respeita o Crawl-delay de 1 segundo do robots.txt, então a primeira vez leva uns 15 minutos.
Pode ser interrompido: só busca os que ainda faltam. Uso: npm run sprites
"""

import json
import re
import time
import urllib.error
import urllib.request

from fetch_tibiawiki import OUT, ROOT

URL = "https://wiki.rubinot.com/monsters/global/{}.gif"
SPRITES = ROOT / "public" / "sprites"
MISSING = SPRITES / "faltando.json"


def slug(name):
    """'Knight's Apparition' -> 'knight-s-apparition'; ignora o texto entre parênteses."""
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"\s*\(.*\)", "", name.lower())).strip("-")


def main():
    SPRITES.mkdir(parents=True, exist_ok=True)
    names = [c["name"] for c in json.loads(OUT.read_text(encoding="utf-8"))]
    missing = set(json.loads(MISSING.read_text(encoding="utf-8"))) if MISSING.exists() else set()
    for name in names:
        path = SPRITES / f"{slug(name)}.gif"
        if path.exists() or name in missing:
            continue
        request = urllib.request.Request(URL.format(slug(name)), headers={"User-Agent": "tibia-data-script/1.0"})
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                data = response.read()
            if data.startswith(b"GIF8"):
                path.write_bytes(data)
            else:
                missing.add(name)
        except urllib.error.HTTPError as error:
            if error.code != 404:
                raise SystemExit(f"Parado em {name}: o site respondeu {error.code}. Tente mais tarde.")
            missing.add(name)
        MISSING.write_text(json.dumps(sorted(missing), ensure_ascii=False, indent=1), encoding="utf-8")
        time.sleep(1)
    print(f"{len(names) - len(missing)} de {len(names)} criaturas com sprite; {len(missing)} não existem na wiki")


if __name__ == "__main__":
    main()
