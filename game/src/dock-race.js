// The dock race: three rival anglers fish the same lagoon all day, and
// every fish you land gives them a cast of their own. The ledger panel
// keeps the running weight table, so a slow hour is visible — and a
// legend on the line is how you take the lead back before dark.

export const RIVAL_ANGLERS = [
  { id: "mina", name: "Mina", style: "reef regular", pace: 1.15, color: "#c2185b" },
  { id: "otto", name: "Otto", style: "deep-drop gambler", pace: 0.8, color: "#1565c0" },
  { id: "sari", name: "Sari", style: "dawn specialist", pace: 1.0, color: "#2e7d32" },
];

export function newDockRace() {
  return RIVAL_ANGLERS.map((r) => ({ ...r, kg: 0, fish: 0, bestKg: 0 }));
}

// One landed fish of yours is one cast for each rival. Otto blanks often
// and then hauls something heavy; Mina never blanks and never hurries.
export function advanceDockRace(race, rand) {
  const events = [];
  for (const rival of race) {
    const roll = rand();
    if (rival.id === "otto" && roll < 0.45) continue;
    const kg = rival.id === "otto"
      ? 3 + rand() * 9
      : (0.4 + rand() * 3.4) * rival.pace;
    rival.kg = Math.round((rival.kg + kg) * 10) / 10;
    rival.fish += 1;
    rival.bestKg = Math.max(rival.bestKg, Math.round(kg * 10) / 10);
    if (kg >= 6) events.push(`${rival.name} hauled a ${kg.toFixed(1)} kg fish!`);
  }
  return events;
}

// The table the ledger panel draws: you, then the rivals, heaviest first.
export function raceStandings(race, yourKg) {
  const rows = [
    { name: "YOU", kg: yourKg, color: "#b07d10", you: true },
    ...race.map((r) => ({ name: r.name, kg: r.kg, color: r.color, you: false })),
  ];
  return rows.sort((a, b) => b.kg - a.kg);
}

export function raceLeader(race, yourKg) {
  return raceStandings(race, yourKg)[0];
}
