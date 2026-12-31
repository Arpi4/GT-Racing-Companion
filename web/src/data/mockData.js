export const teams = [
  { id: "t1", name: "Falcon GT", manufacturer: "Porsche", baseCountry: "Hungary" },
  { id: "t2", name: "Apex Racing", manufacturer: "BMW", baseCountry: "Italy" }
];

export const drivers = [
  { id: "d1", fullName: "Adam Kovacs", nationality: "Hungarian", carNumber: 17, teamId: "t1" },
  { id: "d2", fullName: "Luca Bianchi", nationality: "Italian", carNumber: 9, teamId: "t2" },
  { id: "d3", fullName: "Maximilian Bauer", nationality: "German", carNumber: 33, teamId: "t1" }
];

export const tracks = [
  { id: "tr1", name: "Hungaroring", location: "Mogyorod", lengthKm: 4.381 },
  { id: "tr2", name: "Monza", location: "Monza", lengthKm: 5.793 }
];

export const races = [
  { id: "r1", name: "GT Sprint Cup - Round 1", date: "2026-04-12", trackId: "tr1", status: "scheduled" },
  { id: "r2", name: "GT Endurance Challenge", date: "2026-05-03", trackId: "tr2", status: "scheduled" }
];

export const trainingLogs = [
  { id: "l1", driverId: "d1", trackId: "tr1", sessionDate: "2026-03-20", lapsCompleted: 42, bestLapTime: "1:48.442" },
  { id: "l2", driverId: "d2", trackId: "tr2", sessionDate: "2026-03-21", lapsCompleted: 35, bestLapTime: "1:51.009" }
];
