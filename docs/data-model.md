# Adatmodell

A rendszerben tárolt főbb üzleti entitások és hozzáférési szabályok áttekintése.

## Főbb entitások

- **User / Account:** bejelentkezett felhasználó (`uid`, email / felhasználónév, szerepkör: `ADMIN` vagy `MEMBER`, illetve weben `guest`).
- **Team / Crew:** versenycsapat adatai és taglistája.
- **Driver:** versenyző profilja (név, kategória, csapathoz tartozás).
- **Event:** versenyhétvége vagy tesztesemény (név, pálya, dátum).
- **Session:** edzés-, időmérő- vagy futam-session egy adott eseményhez kötve (időpont, megjegyzések, tulajdonos).

## Hozzáférés-vezérlés (Firestore)

A `firebase/firestore.rules` fájl tulajdonosi alapú szabályozást alkalmaz:

```text
ownerId == request.auth.uid
```

- A felhasználók alapértelmezés szerint csak a saját `ownerId`-val ellátott dokumentumaikat érhetik el és módosíthatják.
- A lokális/demó fiókok kizárólag tesztelési és értékelési célra szolgálnak.
