# Adatmodell — GT Racing Companion

## Entitások és mezők

## 1) Driver
- `id` (string, egyedi)
- `fullName` (string)
- `nationality` (string)
- `age` (number)
- `teamId` (string, hivatkozás `Team.id`)
- `carNumber` (number)

## 2) Team
- `id` (string, egyedi)
- `name` (string)
- `manufacturer` (string)
- `baseCountry` (string)
- `principal` (string)

## 3) Track
- `id` (string, egyedi)
- `name` (string)
- `location` (string)
- `lengthKm` (number)
- `lapRecord` (string)

## 4) Race
- `id` (string, egyedi)
- `name` (string)
- `date` (ISO string)
- `trackId` (string, hivatkozás `Track.id`)
- `teamIds` (string[], hivatkozások `Team.id`)
- `status` (string: scheduled | completed | cancelled)

## 5) TrainingLog
- `id` (string, egyedi)
- `driverId` (string, hivatkozás `Driver.id`)
- `trackId` (string, hivatkozás `Track.id`)
- `sessionDate` (ISO string)
- `lapsCompleted` (number)
- `bestLapTime` (string)
- `notes` (string)

## Kapcsolatok

- Egy `Team` több `Driver` rekorddal rendelkezhet (1:N).
- Egy `Track` több `Race` és `TrainingLog` rekordhoz tartozhat (1:N).
- Egy `Race` több `Team` résztvevőt tartalmazhat (N:M egyszerűsítve `teamIds` tömbbel).
- Egy `Driver` több `TrainingLog` rekordot hozhat létre (1:N).

## Validációs szabályok (alap)

- Kötelező mezők: `name`, `date`, `teamId`, `trackId`, `driverId`.
- `lapsCompleted >= 0`.
- `lengthKm > 0`.
- `status` csak előre definiált érték lehet.
