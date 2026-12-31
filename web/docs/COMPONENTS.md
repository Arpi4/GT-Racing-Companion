# Komponens-terv — GT Racing Companion

## Layout szint

- `AppLayout`: globális keret (navigáció, fő tartalom, footer)
- `TopNav`: felső menü, fő navigációs pontok
- `SideMenu` (desktop): gyors váltás az entitás oldalak között

## Oldal szint

- `DashboardPage`: közelgő versenyek + legfrissebb edzések kártyái
- `DriversPage`
- `TeamsPage`
- `RacesPage`
- `TracksPage`
- `TrainingLogsPage`

## Újrafelhasználható CRUD komponensek

- `EntityTable`: lista, rendezés, szűrés, lapozás
- `EntityFormModal`: létrehozás/módosítás űrlap
- `DeleteConfirmDialog`: törlés megerősítése
- `EntityDetailsPanel`: kapcsolt adatok megjelenítése
- `StatusBadge`: státuszjelölés (scheduled, completed)

## Adatkezelési terv (M1 szint)

- Lokális mock adatok és JSON alapú seed fájlok.
- Komponensek props alapon kapják az adatokat.
- API integráció a 2. mérföldkőben kerül be.

## UI irányelvek

- Sötét témájú motorsport hangulat (grafitszürke + piros kiemelések).
- Jól olvasható táblázatok és űrlapok.
- Egyértelmű műveleti gombok: `Új`, `Szerkesztés`, `Törlés`, `Részletek`.

Megjegyzés M1-re: a CRUD jellegű működés az `EntityTable` lokális state-jében van, a műveletekhez egységes `Modal` ablakok tartoznak (részletek / új / szerkesztés / törlés).
