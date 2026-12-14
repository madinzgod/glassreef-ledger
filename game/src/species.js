// Glassreef species book: fourteen lagoon fish, where they live, when they
// bite, and what they are worth at the dockside market. Spots, baits and
// rods live here too so the bite table is one readable place. Two of them
// are the lagoon's legends: the Glass Marlin that leaps clean out of the
// water on the line, and the Ember Lionfish that only rises in a squall.

export const SPOTS = [
  { id: "shallows", name: "Jetty Shallows", depth: [0.18, 0.45], x: [300, 560],
    note: "small fish, fast bites, safe line" },
  { id: "reef", name: "Coral Reef", depth: [0.4, 0.75], x: [560, 800],
    note: "colourful fish, snags if you drag the bottom" },
  { id: "drop", name: "Deep Drop", depth: [0.65, 0.98], x: [800, 990],
    note: "big fish, long fights, glow lure at night" },
];

export const BAITS = [
  { id: "shrimp", name: "Shrimp", price: 0, sink: 0.45, glow: 0,
    note: "everyday bait, sinks to mid-water" },
  { id: "squid", name: "Squid Strip", price: 40, sink: 0.8, glow: 0,
    note: "sinks deep, big fish notice it" },
  { id: "glow", name: "Glow Lure", price: 90, sink: 0.62, glow: 1,
    note: "shines at dusk and night, rare fish rise" },
];

export const RODS = [
  { id: "bamboo", name: "Bamboo Rod", price: 0, cast: 1.0, tensionCap: 100,
    note: "the family rod, honest and springy" },
  { id: "carbon", name: "Carbon Rod", price: 120, cast: 1.25, tensionCap: 118,
    note: "casts farther, forgives a hard reel" },
  { id: "reefpro", name: "Reef Pro Rod", price: 300, cast: 1.5, tensionCap: 140,
    note: "built for grouper, ray and shark" },
];

// shape: round | long | flat | shark. pattern: stripes | spots | plain | bands.
// times: which day phases bite (dawn, noon, dusk, night). kg: [min, max].
export const SPECIES = [
  { id: "sardine", name: "Silver Sardine", shape: "round", pattern: "plain",
    body: "#cfd8dc", belly: "#ffffff", fin: "#90a4ae", size: 0.55,
    spot: "shallows", times: ["dawn", "noon", "dusk"], bait: "shrimp",
    kg: [0.1, 0.4], coins: 4, rarity: 1, strength: 0.25, speed: 1.2 },
  { id: "sergeant", name: "Striped Sergeant", shape: "round", pattern: "stripes",
    body: "#ffd54f", belly: "#fff8e1", fin: "#37474f", size: 0.7,
    spot: "shallows", times: ["noon", "dusk"], bait: "shrimp",
    kg: [0.3, 0.9], coins: 9, rarity: 1, strength: 0.4, speed: 1.1 },
  { id: "anthias", name: "Pink Anthias", shape: "round", pattern: "plain",
    body: "#ff7eb6", belly: "#ffd1e8", fin: "#ff4081", size: 0.5,
    spot: "reef", times: ["dawn", "noon"], bait: "shrimp",
    kg: [0.1, 0.3], coins: 12, rarity: 2, strength: 0.3, speed: 1.5 },
  { id: "surgeon", name: "Blue Surgeon", shape: "round", pattern: "bands",
    body: "#2979ff", belly: "#82b1ff", fin: "#ffd600", size: 0.85,
    spot: "reef", times: ["noon", "dusk"], bait: "shrimp",
    kg: [0.6, 1.6], coins: 22, rarity: 2, strength: 0.65, speed: 1.3 },
  { id: "snapper", name: "Gold Snapper", shape: "round", pattern: "stripes",
    body: "#ffb300", belly: "#ffe082", fin: "#e65100", size: 1.0,
    spot: "reef", times: ["dawn", "dusk", "night"], bait: "squid",
    kg: [1.2, 3.4], coins: 38, rarity: 3, strength: 0.9, speed: 1.0 },
  { id: "parrot", name: "Parrotfish", shape: "round", pattern: "spots",
    body: "#00bfa5", belly: "#a7ffeb", fin: "#ff4081", size: 1.05,
    spot: "reef", times: ["noon"], bait: "shrimp",
    kg: [1.5, 4.0], coins: 45, rarity: 3, strength: 1.0, speed: 0.9 },
  { id: "trevally", name: "Silver Trevally", shape: "round", pattern: "plain",
    body: "#b0bec5", belly: "#eceff1", fin: "#546e7a", size: 1.15,
    spot: "drop", times: ["dawn", "noon", "dusk"], bait: "squid",
    kg: [2.0, 5.5], coins: 55, rarity: 3, strength: 1.25, speed: 1.6 },
  { id: "eel", name: "Violet Moray", shape: "long", pattern: "spots",
    body: "#7e57c2", belly: "#d1c4e9", fin: "#4527a0", size: 1.2,
    spot: "reef", times: ["dusk", "night"], bait: "squid",
    kg: [1.8, 4.6], coins: 70, rarity: 4, strength: 1.35, speed: 0.8 },
  { id: "grouper", name: "Reef Grouper", shape: "round", pattern: "spots",
    body: "#8d6e63", belly: "#d7ccc8", fin: "#4e342e", size: 1.55,
    spot: "drop", times: ["dusk", "night"], bait: "squid",
    kg: [5.0, 14.0], coins: 120, rarity: 4, strength: 1.8, speed: 0.7 },
  { id: "ray", name: "Moon Ray", shape: "flat", pattern: "spots",
    body: "#5c6bc0", belly: "#c5cae9", fin: "#283593", size: 1.7,
    spot: "drop", times: ["night"], bait: "glow",
    kg: [6.0, 16.0], coins: 160, rarity: 5, strength: 1.9, speed: 0.9 },
  { id: "koi", name: "Sun Koi", shape: "round", pattern: "spots",
    body: "#ff7043", belly: "#fff3e0", fin: "#d84315", size: 1.1,
    spot: "shallows", times: ["dawn"], bait: "glow",
    kg: [2.5, 6.0], coins: 200, rarity: 5, strength: 1.5, speed: 1.4 },
  { id: "shark", name: "Reef Shark", shape: "shark", pattern: "plain",
    body: "#78909c", belly: "#eceff1", fin: "#37474f", size: 1.9,
    spot: "drop", times: ["dusk", "night"], bait: "squid",
    kg: [9.0, 24.0], coins: 260, rarity: 5, strength: 2.4, speed: 1.8 },
  { id: "lionfish", name: "Ember Lionfish", shape: "round", pattern: "stripes",
    body: "#ff7043", belly: "#ffe0b2", fin: "#bf360c", size: 1.0,
    spot: "reef", times: ["dusk", "night"], bait: "glow",
    kg: [1.0, 3.2], coins: 150, rarity: 4, strength: 1.3, speed: 0.8 },
  { id: "marlin", name: "Glass Marlin", shape: "marlin", pattern: "bands",
    body: "#1565c0", belly: "#e3f2fd", fin: "#0d47a1", size: 2.15,
    spot: "drop", times: ["dawn", "noon", "dusk"], bait: "squid",
    kg: [14.0, 38.0], coins: 420, rarity: 5, strength: 2.7, speed: 2.2 },
];

// Weather over the lagoon. It rolls every few casts: a squall stirs the
// deep fish up, golden light makes everything worth more at the dock.
export const WEATHERS = [
  { id: "sunny", name: "Sunny", icon: "☀️", bite: 1.0, value: 1.0,
    note: "clear water, honest bites" },
  { id: "breeze", name: "Sea Breeze", icon: "🌬️", bite: 0.85, value: 1.0,
    note: "ripples hide the bobber dip a little" },
  { id: "squall", name: "Squall", icon: "🌧️", bite: 0.7, value: 1.25,
    note: "rain stirs big fish up — and pays more" },
  { id: "golden", name: "Golden Light", icon: "🌈", bite: 1.15, value: 1.5,
    note: "after the rain: rare fish, rich prices" },
];

export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) || WEATHERS[0];
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}

// The bite table: weight each species by spot, time of day and bait, so
// where and when you cast genuinely changes what is on the end of the line.
export function biteWeights(spotId, phase, baitId) {
  return SPECIES.map((sp) => {
    let w = 10 / (sp.rarity * sp.rarity);
    if (sp.spot === spotId) w *= 6; else w *= 0.35;
    if (sp.times.includes(phase)) w *= 4; else w *= 0.12;
    if (sp.bait === baitId) w *= 3.2;
    if (baitId === "glow" && (phase === "night" || phase === "dusk")) w *= sp.rarity;
    if (baitId === "glow" && phase === "noon") w *= 0.4;
    return { sp, w };
  });
}

export function pickBitingFish(spotId, phase, baitId, rand) {
  const table = biteWeights(spotId, phase, baitId);
  const total = table.reduce((a, t) => a + t.w, 0);
  let roll = rand() * total;
  for (const t of table) {
    roll -= t.w;
    if (roll <= 0) return t.sp;
  }
  return table[table.length - 1].sp;
}

export function rollWeight(sp, rand) {
  const [lo, hi] = sp.kg;
  const kg = lo + (hi - lo) * Math.pow(rand(), 1.6);
  return Math.round(kg * 10) / 10;
}

export function catchValue(sp, kg) {
  const sizeBonus = Math.round(sp.coins * 0.55 * (kg / sp.kg[1]));
  return sp.coins + sizeBonus;
}

// A one-line field note for the journal, by rarity.
export function rarityWord(rarity) {
  return ["", "common", "uncommon", "prized", "rare", "legendary"][rarity] || "common";
}

export function phaseForHour(hour) {
  if (hour < 8.5) return "dawn";
  if (hour < 16.5) return "noon";
  if (hour < 18.8) return "dusk";
  return "night";
}
