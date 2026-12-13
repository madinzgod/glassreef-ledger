// The catch ledger and the dockside shop: every fish landed is written
// down with its weight and market value, coins buy bait and rods, and
// each day carries a market order to fill before dark.

import { BAITS, RODS } from "./species.js";

export function newLedger() {
  return {
    day: 1,
    coins: 25,
    catches: [],          // { speciesId, name, kg, coins, phase, spot }
    journal: {},          // speciesId -> best kg
    baitId: "shrimp",
    ownedBaits: ["shrimp"],
    rodId: "bamboo",
    ownedRods: ["bamboo"],
    orderCoins: 160,      // today's market order
    earnedToday: 0,
    escaped: 0,
    snapped: 0,
  };
}

export function recordCatch(ledger, entry) {
  ledger.catches.unshift(entry);
  ledger.coins += entry.coins;
  ledger.earnedToday += entry.coins;
  const best = ledger.journal[entry.speciesId] || 0;
  const isRecord = entry.kg > best;
  if (isRecord) ledger.journal[entry.speciesId] = entry.kg;
  return isRecord;
}

export function ledgerTotals(ledger) {
  const kg = ledger.catches.reduce((a, c) => a + c.kg, 0);
  const coins = ledger.catches.reduce((a, c) => a + c.coins, 0);
  return {
    count: ledger.catches.length,
    kg: Math.round(kg * 10) / 10,
    coins,
    species: Object.keys(ledger.journal).length,
  };
}

export function orderProgress(ledger) {
  return Math.min(1, ledger.earnedToday / ledger.orderCoins);
}

export function orderMet(ledger) {
  return ledger.earnedToday >= ledger.orderCoins;
}

export function shopShelves(ledger) {
  const baitRows = BAITS.map((b) => ({
    kind: "bait", id: b.id, name: b.name, note: b.note, price: b.price,
    owned: ledger.ownedBaits.includes(b.id),
    equipped: ledger.baitId === b.id,
    afford: ledger.coins >= b.price,
  }));
  const rodRows = RODS.map((r) => ({
    kind: "rod", id: r.id, name: r.name, note: r.note, price: r.price,
    owned: ledger.ownedRods.includes(r.id),
    equipped: ledger.rodId === r.id,
    afford: ledger.coins >= r.price,
  }));
  return [...baitRows, ...rodRows];
}

// Buy or equip one shelf row. Returns a short message for the dock sign.
export function buyOrEquip(ledger, row) {
  if (row.equipped) return row.name + " is already rigged.";
  if (!row.owned) {
    if (ledger.coins < row.price) {
      return "Not enough coins for " + row.name + " yet.";
    }
    ledger.coins -= row.price;
    if (row.kind === "bait") ledger.ownedBaits.push(row.id);
    else ledger.ownedRods.push(row.id);
  }
  if (row.kind === "bait") ledger.baitId = row.id;
  else ledger.rodId = row.id;
  return row.name + " rigged and ready.";
}

export function startNextDay(ledger) {
  const met = orderMet(ledger);
  ledger.day += 1;
  ledger.earnedToday = 0;
  ledger.orderCoins = Math.round(ledger.orderCoins * (met ? 1.45 : 1.1) / 10) * 10;
  return met;
}

// The best fish in the book, for the day summary and bragging rights.
export function bestCatch(ledger) {
  return ledger.catches.reduce((best, c) => (!best || c.kg > best.kg ? c : best), null);
}

export function rarityStars(rarity) {
  return "★★★★★".slice(0, rarity) + "☆☆☆☆☆".slice(0, 5 - rarity);
}
