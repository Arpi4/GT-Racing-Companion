# GT Racing Companion — Specifikáció

## 1. Bevezetés

A **GT Racing Companion** egy motorsport témájú webalkalmazás, amely lehetővé teszi pilóták, csapatok, pályák, versenyek és edzésnaplók kezelését.  
Az alkalmazás célja egy **áttekinthető, gyorsan használható** felület biztosítása, amelyben a felhasználó CRUD műveletekkel karbantarthatja az adatokat, és a kapcsolódó információkat kontextusban láthatja.

## 2. Célok és scope (M1)

- UI és megjelenés kialakítása, reszponzív elrendezéssel
- 5+ entitás kezelése és kapcsolatok bemutatása (mock adatokkal)
- CRUD jellegű interakciók bemutatása (új/szerkesztés/törlés/részletek)
- Lokális perzisztencia a böngészőben (frissítés után se vesszen el)

## 3. Entitások (M1)

- `Driver` (Pilóta)
- `Team` (Csapat)
- `Track` (Pálya)
- `Race` (Verseny)
- `TrainingLog` (Edzésnapló)

Kapcsolatok:
- `Driver.teamId -> Team.id` (1:N)
- `Race.trackId -> Track.id` (1:N)
- `TrainingLog.driverId -> Driver.id` (1:N)
- `TrainingLog.trackId -> Track.id` (1:N)

## 4. Funkcionális követelmények

1. **Navigáció**: a felhasználó tud váltani a Dashboard és az entitás oldalak között.
2. **Lista nézet**: minden entitáshoz lista megjelenítés (táblázat desktopon, kártyás lista mobilon).
3. **Keresés**: szöveges keresés a listákban.
4. **Szűrés**: ahol értelmes (pl. verseny státusz), legyen szűrő.
5. **Részletek**: egy rekord részletei modálban megjeleníthetők.
6. **Létrehozás**: új rekord felvétele űrlapos modálban.
7. **Módosítás**: meglévő rekord szerkesztése űrlapos modálban.
8. **Törlés**: törlés megerősítéssel.
9. **Perzisztencia**: módosítások mentése böngésző `localStorage`-be, hogy frissítés után is megmaradjanak.

## 5. Nem-funkcionális követelmények

- **Reszponzivitás**: mobilon és asztali gépen is jól használható (breakpoint-ok, mobilbarát komponensek).
- **Átlátható UI**: motorsport hangulat, kontrasztos, jól olvasható kártyák és listák.
- **Alap akadálymentesség**: natív gombok, modál `role="dialog"` és `aria-modal`, ESC bezárás.
- **Teljesítmény**: a UI gyorsan reagál, a mock adatok kezelése lokálisan történik.

## 6. Képernyők / Oldalak

- **Dashboard**: “Race Day Dashboard” jellegű összegzés (statisztikák, közelgő versenyek, legutóbbi edzések)
- **Pilóták**: lista + CRUD
- **Csapatok**: lista + CRUD
- **Versenyek**: lista + CRUD + státusz jelzés
- **Pályák**: lista + CRUD
- **Edzésnaplók**: lista + CRUD

## 7. Elfogadási kritériumok (M1)

- A specifikáció a GT Racing Companion projektről szól (nincs idegen sablonszöveg).
- Legalább 5 entitás és kapcsolataik le vannak írva.
- Reszponzív UI működik mobilon és desktopon.
- CRUD jellegű műveletek bemutathatók.
- Frissítés után az adatok nem vesznek el (`localStorage`).
