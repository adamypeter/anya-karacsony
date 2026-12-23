# Anya karácsonyi küldetése

Tíz próbatételes karácsonyi kvíz egy készüléken, játékmesterrel. Sima HTML, CSS és JavaScript, szerver és külső függőség nélkül.

**Figyelem, spoiler:** a forráskód tartalmazza a megoldásokat. A linket küldd el, a repót ne mutasd meg az ünnepeltnek.

## Kipróbálás a gépen

Nyisd meg az `index.html` fájlt, vagy futtasd: `python3 -m http.server`, majd `http://localhost:8000`.

## Publikálás GitHub Pages-re

1. Hozz létre egy nyilvános repót (ingyenes fiókon a Pages ehhez nyilvános repót kér), és töltsd fel a fájlokat a `main` ágra.
2. A repóban: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Actions** fül → "GitHub Pages publikálás" → **Run workflow** (vagy bármilyen új commit).
4. Az oldal címe: `https://<felhasználónév>.github.io/<repó neve>/`

## Játékmester

A jobb felső ✶ gomb nyitja meg. PIN: `2412` (átírható a `js/config.js` fájlban). Ez csak a véletlen megnyitás ellen véd.

Itt hagyod jóvá a feladatokat, adsz segítséget, látod a megoldókulcsot, nyomtatsz és újraindítasz.

A játék előtt érdemes egy próbakört menni, utána **Játék újraindítása**.

## Két készülék (kivetítő és játékmester)

1. A kivetített gépen vagy az ünnepelt kezében lévő eszközön nyisd meg a játék linkjét.
2. A játékmester a saját telefonján ugyanazt a linket nyitja meg `?jm` végződéssel, és beírja a PIN-t.
3. Ha a telefonon "Kapcsolódva" látszik, onnan hagyható jóvá minden. A játékos gépen a ✶ zöldre vált.

Mindkét eszköznek internet kell. A kapcsolat ingyenes, nyilvános MQTT-közvetítőkön megy (EMQX, HiveMQ), ezek rendelkezésre állása nem garantált. Ha nem működik, a ✶ gombbal a játékos gépen is jóváhagyhatsz.

## Segítség és újrakezdés

A feladat alatti **Segítséget kérek** gomb szól a játékmesternek, aki eldönti, megjelenjen-e a segítség. A képernyő alján lévő **Kezdjük elölről** megerősítés után törli a haladást.

## Testreszabás

- `js/config.js`: PIN, megszólítás, koncertdátum, helyszín, fotó, zenei videó, személyes üzenet. Az üresen hagyott mezők nem jelennek meg.
- `js/questions.js`: feladatok, megoldások, segítségek, jutalombetűk.

A haladás a böngészőben (localStorage) tárolódik. Ugyanazon a készüléken és böngészőben folytatható; privát ablakban ne játsszátok.

## Nyomtatás

A játékmesteri nézet "Nyomtatás (A4)" részében: feladatlapok, megfejtőlap, betűkártyák, megoldókulcs.

## Betűtípusok

EB Garamond és Source Sans 3, SIL Open Font License (`assets/fonts/`).
