// The interface stays out of the water: a slim top bar carrying the day,
// the weather and the streak; the catch ledger down the right side; meters
// along the bottom; and cards that land over the jetty — never over the
// fish. Everything a judge needs to read the day is on screen at once.

import { VIEW, roundRect, drawFish } from "./render-world.js";
import { ledgerTotals, orderProgress, rarityStars } from "./ledger-shop.js";
import { speciesById, SPECIES, weatherById } from "./species.js";
import { tensionZone } from "./fight.js";
import { raceStandings } from "./dock-race.js";

const INK = "#073b4c";
const PAPER = "#fff8e7";
const GOLD = "#ffb703";

export function drawTopBar(ctx, state) {
  const { ledger, phase, hour } = state;
  ctx.fillStyle = "rgba(4,47,66,0.94)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.topBar);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, VIEW.topBar - 3, VIEW.w, 3);

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 27px 'Trebuchet MS', sans-serif";
  ctx.fillText("GLASSREEF", 18, 37);
  ctx.font = "700 13.5px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#a8dadc";
  ctx.fillText("the clearwater catch ledger", 196, 36);

  const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
  const clock = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  chip(ctx, 442, 11, 172, `${phaseIcon(phase)} Day ${ledger.day} · ${clock} ${phase}`);
  const w = weatherById(state.weather);
  chip(ctx, 622, 11, 150, `${w.icon} ${w.name}`);
  chip(ctx, 780, 11, 132, `◉ ${ledger.coins} coins`);
  if (state.combo >= 2) {
    ctx.fillStyle = "#e65100";
    roundRect(ctx, 920, 11, 84, 34, 17); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 16px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`🔥 ×${state.combo}`, 962, 34);
    ctx.textAlign = "left";
  }

  ctx.fillStyle = "#a8dadc";
  ctx.font = "800 13px 'Trebuchet MS', sans-serif";
  ctx.fillText(`MARKET ORDER  ${ledger.earnedToday}/${ledger.orderCoins}`, 1018, 22);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  roundRect(ctx, 1018, 29, 244, 13, 6); ctx.fill();
  ctx.fillStyle = orderProgress(ledger) >= 1 ? "#69f0ae" : GOLD;
  if (orderProgress(ledger) > 0) {
    roundRect(ctx, 1018, 29, Math.max(13, 244 * orderProgress(ledger)), 13, 6); ctx.fill();
  }
}

function shortName(name) {
  return name.replace(/^(Silver|Striped|Pink|Blue|Gold|Violet|Reef|Ember|Glass) /, "");
}

function phaseIcon(phase) {
  return { dawn: "🌅", noon: "☀️", dusk: "🌇", night: "🌙" }[phase] || "☀️";
}

function chip(ctx, x, y, w, text) {
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  roundRect(ctx, x, y, w, 34, 17); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15.5px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, x + w / 2, y + 23);
  ctx.textAlign = "left";
}

export function drawLedgerPanel(ctx, state) {
  const { ledger } = state;
  const x = VIEW.panelX;
  ctx.fillStyle = PAPER;
  ctx.fillRect(x, VIEW.topBar, VIEW.w - x, VIEW.h - VIEW.topBar);
  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(x, VIEW.topBar, 4, VIEW.h - VIEW.topBar);
  ctx.strokeStyle = "rgba(120,90,40,0.16)";
  ctx.lineWidth = 1;
  for (let y = VIEW.topBar + 118; y < VIEW.h - 96; y += 34) {
    ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(VIEW.w - 14, y); ctx.stroke();
  }

  ctx.fillStyle = INK;
  ctx.font = "900 21px 'Trebuchet MS', sans-serif";
  ctx.fillText("📒 CATCH LEDGER", x + 18, VIEW.topBar + 36);
  const totals = ledgerTotals(ledger);
  ctx.font = "700 14.5px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#5d6d7e";
  ctx.fillText(`journal ${totals.species}/${SPECIES.length} · ${totals.kg} kg landed`, x + 18, VIEW.topBar + 60);
  ctx.fillText(`escaped ${ledger.escaped} · snapped ${ledger.snapped} · streak ×${state.bestCombo || 0}`,
    x + 18, VIEW.topBar + 80);

  ctx.font = "800 13px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#8a6d3b";
  ctx.fillText("FISH", x + 18, VIEW.topBar + 106);
  ctx.textAlign = "right";
  ctx.fillText("KG", VIEW.w - 74, VIEW.topBar + 106);
  ctx.fillText("COINS", VIEW.w - 16, VIEW.topBar + 106);
  ctx.textAlign = "left";

  const rows = ledger.catches.slice(0, 8);
  rows.forEach((c, i) => {
    const y = VIEW.topBar + 132 + i * 34;
    const sp = speciesById(c.speciesId);
    const iconScale = sp.shape === "long" || sp.shape === "flat" || sp.shape === "marlin" ? 0.19 : 0.32;
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 8, y - 24, 62, 34); ctx.clip();
    drawFish(ctx, sp, x + 40, y - 6, iconScale, 1, i * 1.7);
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.font = "800 15px 'Trebuchet MS', sans-serif";
    ctx.fillText(shortName(c.name), x + 76, y);
    ctx.font = "700 12px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = "#b07d10";
    ctx.fillText(rarityStars(sp.rarity) + (c.grade === "perfect" ? "  PERFECT" : ""), x + 76, y + 15);
    ctx.textAlign = "right";
    ctx.fillStyle = INK;
    ctx.font = "800 16px 'Trebuchet MS', sans-serif";
    ctx.fillText(c.kg.toFixed(1), VIEW.w - 74, y);
    ctx.fillStyle = "#2e7d32";
    ctx.fillText("+" + c.coins, VIEW.w - 16, y);
    ctx.textAlign = "left";
  });
  if (!rows.length) {
    ctx.fillStyle = "#8a9ba8";
    ctx.font = "italic 700 15px 'Trebuchet MS', sans-serif";
    ctx.fillText("No fish yet — the first cast", x + 18, VIEW.topBar + 140);
    ctx.fillText("writes the first line.", x + 18, VIEW.topBar + 162);
  }

  // Dock race: you and three rivals, heaviest ledger first, with bars
  // so the gap reads at thumbnail size.
  const raceY = VIEW.h - 336;
  ctx.fillStyle = "#eef6f3";
  roundRect(ctx, x + 14, raceY, VIEW.w - x - 28, 74, 10); ctx.fill();
  ctx.strokeStyle = "#b9d8cf"; ctx.lineWidth = 1.5;
  roundRect(ctx, x + 14, raceY, VIEW.w - x - 28, 74, 10); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "900 13.5px 'Trebuchet MS', sans-serif";
  ctx.fillText("🏁 DOCK RACE — heaviest by dark", x + 26, raceY + 20);
  const standings = raceStandings(state.rivals || [], totals.kg);
  const topKg = Math.max(1, standings[0].kg);
  standings.forEach((row, i) => {
    const ry = raceY + 32 + i * 11;
    ctx.fillStyle = row.color;
    ctx.font = row.you ? "900 11.5px 'Trebuchet MS', sans-serif"
      : "700 11.5px 'Trebuchet MS', sans-serif";
    ctx.fillText(`${i + 1}. ${row.name}`, x + 26, ry + 4);
    ctx.fillStyle = "rgba(7,59,76,0.14)";
    roundRect(ctx, x + 92, ry - 4, 104, 8, 4); ctx.fill();
    ctx.fillStyle = row.color;
    roundRect(ctx, x + 92, ry - 4, Math.max(8, 104 * row.kg / topKg), 8, 4); ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = "right";
    ctx.fillText(`${row.kg.toFixed(1)} kg`, VIEW.w - 26, ry + 4);
    ctx.textAlign = "left";
  });

  // Species journal: every silhouette, lit once landed. Fourteen now —
  // the marlin and the lionfish wait at the end of the row.
  const jy = VIEW.h - 252;
  ctx.fillStyle = INK;
  ctx.font = "900 14px 'Trebuchet MS', sans-serif";
  ctx.fillText(`SPECIES JOURNAL  ${totals.species}/${SPECIES.length}`, x + 18, jy);
  SPECIES.forEach((sp, i) => {
    const cx = x + 30 + (i % 7) * 36;
    const cy = jy + 28 + Math.floor(i / 7) * 50;
    const caught = Boolean(ledger.journal[sp.id]);
    ctx.save();
    ctx.beginPath(); ctx.rect(cx - 17, cy - 16, 34, 32); ctx.clip();
    drawFish(ctx, sp, cx, cy,
      sp.shape === "long" || sp.shape === "flat" || sp.shape === "marlin" ? 0.17 : 0.3,
      1, i * 1.3, caught ? 1 : 0.32);
    ctx.restore();
    if (caught) {
      ctx.fillStyle = "#2e7d32";
      ctx.font = "900 12px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✓", cx, cy + 23);
      ctx.textAlign = "left";
    }
  });

  const footY = VIEW.h - 88;
  ctx.fillStyle = "#f3e5c3";
  roundRect(ctx, x + 14, footY, VIEW.w - x - 28, 74, 10); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "900 14px 'Trebuchet MS', sans-serif";
  ctx.fillText("RIGGED GEAR", x + 26, footY + 24);
  ctx.font = "700 14.5px 'Trebuchet MS', sans-serif";
  ctx.fillText(`🎣 ${state.rod.name}`, x + 26, footY + 46);
  ctx.fillText(`🪱 ${state.bait.name}  ·  B = shop`, x + 26, footY + 66);
}

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = "rgba(4,47,66,0.94)";
  ctx.fillRect(0, VIEW.bottomBar, VIEW.panelX, VIEW.h - VIEW.bottomBar);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, VIEW.bottomBar, VIEW.panelX, 3);
  const spots = [
    ["1", "Jetty Shallows", "shallows"],
    ["2", "Coral Reef", "reef"],
    ["3", "Deep Drop", "drop"],
  ];
  spots.forEach(([key, name, id], i) => {
    const x = 16 + i * 196;
    const active = state.spotId === id;
    ctx.fillStyle = active ? GOLD : "rgba(255,255,255,0.13)";
    roundRect(ctx, x, VIEW.bottomBar + 12, 186, 40, 10); ctx.fill();
    ctx.fillStyle = active ? INK : "#ffffff";
    ctx.font = "900 16px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${key} · ${name}`, x + 93, VIEW.bottomBar + 38);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = "#cfeef5";
  ctx.font = "700 14.5px 'Trebuchet MS', sans-serif";
  ctx.fillText(state.hint, 616, VIEW.bottomBar + 38);
}

export function drawMessageBanner(ctx, text, kind) {
  if (!text) return;
  // The banner sits right of the fisher, never over his head, and the
  // type shrinks to fit instead of running off the water.
  let size = 24;
  ctx.font = `900 ${size}px 'Trebuchet MS', sans-serif`;
  while (ctx.measureText(text).width > 690 && size > 15) {
    size -= 1;
    ctx.font = `900 ${size}px 'Trebuchet MS', sans-serif`;
  }
  const w = Math.min(746, ctx.measureText(text).width + 56);
  const cx = Math.min(VIEW.panelX - w / 2 - 14, 596);
  const x = cx - w / 2, y = VIEW.topBar + 14;
  ctx.fillStyle = kind === "alert" ? "rgba(183,28,28,0.94)"
    : kind === "good" ? "rgba(27,120,70,0.94)" : "rgba(4,47,66,0.88)";
  roundRect(ctx, x, y, w, 46, 23); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 46, 23); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(text, cx, y + 31);
  ctx.textAlign = "left";
}

export function drawPowerMeter(ctx, power) {
  const x = 330, y = VIEW.bottomBar - 54, w = 360;
  ctx.fillStyle = "rgba(4,47,66,0.88)";
  roundRect(ctx, x - 14, y - 34, w + 28, 62, 12); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 15px 'Trebuchet MS', sans-serif";
  ctx.fillText("CAST POWER — release to throw!", x, y - 12);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#69f0ae"); grad.addColorStop(0.6, "#ffd54f"); grad.addColorStop(1, "#ff5252");
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  roundRect(ctx, x, y, w, 16, 8); ctx.fill();
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(16, w * power), 16, 8); ctx.fill();
}

export function drawFightMeters(ctx, fight) {
  const x = 252, w = 560, y = VIEW.bottomBar - 122;
  ctx.fillStyle = "rgba(4,47,66,0.92)";
  roundRect(ctx, x - 16, y - 16, w + 32, 124, 14); ctx.fill();
  ctx.strokeStyle = fight.leaping ? "#ffd54f" : "rgba(255,255,255,0.25)";
  ctx.lineWidth = fight.leaping ? 3.5 : 1.5;
  roundRect(ctx, x - 16, y - 16, w + 32, 124, 14); ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 16px 'Trebuchet MS', sans-serif";
  const grade = fight.hookGrade === "perfect" ? " · PERFECT HOOK" : "";
  ctx.fillText(`🎣 ${fight.species.name} · ${fight.kg.toFixed(1)} kg on the line${grade}`, x, y + 8);
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(fight.distance * 42)} m out`, x + w, y + 8);
  ctx.textAlign = "left";

  const ty = y + 22;
  ctx.fillStyle = "#2e7d32"; roundRect(ctx, x, ty, w * 0.55, 20, 6); ctx.fill();
  ctx.fillStyle = "#f9a825"; ctx.fillRect(x + w * 0.55, ty, w * 0.27, 20);
  ctx.fillStyle = "#c62828";
  roundRect(ctx, x + w * 0.82, ty, w * 0.18, 20, 6); ctx.fill();
  const t = Math.min(1, fight.tension / fight.tensionCap);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  roundRect(ctx, x + t * w - 7, ty - 5, 14, 30, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 13px 'Trebuchet MS', sans-serif";
  ctx.fillText("LINE TENSION", x, ty + 38);
  ctx.fillStyle = fight.leaping ? "#ffd54f"
    : tensionZone(fight) === "red" ? "#ff8a80" : "#a8dadc";
  ctx.textAlign = "right";
  ctx.fillText(fight.leaping ? "🐟 IT LEAPS — LET GO!"
    : fight.surge > 0 ? "⚠ SURGE — LET GO!"
    : fight.surgeWarn > 0 ? "⚠ it is turning…"
    : "hold SPACE to reel · release on surge & leap", x + w, ty + 38);
  ctx.textAlign = "left";

  const sy = ty + 48;
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  roundRect(ctx, x, sy, w, 12, 6); ctx.fill();
  ctx.fillStyle = "#4fc3f7";
  roundRect(ctx, x, sy, Math.max(12, w * fight.stamina), 12, 6); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 12px 'Trebuchet MS', sans-serif";
  ctx.fillText("FISH STAMINA — drain it in the green", x, sy + 26);
}

// The trophy card: sunburst rays, the fish huge across the card, the
// grade and the streak that paid for it. This is the moment the day
// was for, so it gets the biggest type in the game.
export function drawCatchCard(ctx, card, time) {
  const w = 600, h = 330;
  const x = (VIEW.panelX - w) / 2, y = 138;
  const pop = Math.min(1, card.age * 4);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(0.85 + pop * 0.15, 0.85 + pop * 0.15);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = "rgba(0,30,50,0.5)";
  ctx.shadowBlur = 36; ctx.shadowOffsetY = 12;
  ctx.fillStyle = PAPER;
  roundRect(ctx, 0, 0, w, h, 22); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.save();
  roundRect(ctx, 0, 0, w, h, 22); ctx.clip();
  // Rotating sunburst behind the fish.
  ctx.translate(w / 2, 150);
  ctx.rotate(time * 0.25);
  ctx.fillStyle = card.species.rarity >= 5 ? "rgba(255,183,3,0.3)" : "rgba(79,195,247,0.22)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(340, -34);
    ctx.lineTo(340, 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
  roundRect(ctx, 0, 0, w, h, 22); ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#2e7d32";
  ctx.font = "900 32px 'Trebuchet MS', sans-serif";
  const headline = card.grade === "perfect" ? "🎉 PERFECT CATCH!"
    : card.species.rarity >= 5 ? "🏆 LEGEND LANDED!" : "🎉 CATCH LANDED!";
  ctx.fillText(headline, w / 2, 50);
  const fishScale = card.species.shape === "marlin" ? 1.02 : 1.7;
  drawFish(ctx, card.species, w / 2 - 34, 148, fishScale, 1, time * 7);
  ctx.fillStyle = INK;
  ctx.font = "900 36px 'Trebuchet MS', sans-serif";
  ctx.fillText(card.species.name, w / 2, 240);
  ctx.font = "800 20px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#b07d10";
  const tags = [rarityStars(card.species.rarity)];
  if (card.isRecord) tags.push("★ NEW JOURNAL RECORD");
  if (card.combo >= 2) tags.push(`🔥 streak ×${card.combo}`);
  ctx.fillText(tags.join("   "), w / 2, 270);
  ctx.fillStyle = INK;
  ctx.font = "900 24px 'Trebuchet MS', sans-serif";
  ctx.fillText(`⚖ ${card.kg.toFixed(1)} kg    ·    ◉ +${card.coins} coins`, w / 2, 306);
  ctx.restore();
  ctx.textAlign = "left";
}

export function drawShopPanel(ctx, state) {
  const w = 640, h = 520;
  const x = (VIEW.panelX - w) / 2, y = 118;
  ctx.fillStyle = "rgba(3,32,48,0.55)";
  ctx.fillRect(0, VIEW.topBar, VIEW.panelX, VIEW.bottomBar - VIEW.topBar);
  ctx.shadowColor = "rgba(0,30,50,0.5)";
  ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.fillStyle = PAPER;
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 20); ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = "900 30px 'Trebuchet MS', sans-serif";
  ctx.fillText("🛖 DOCKSIDE SHOP", x + 30, y + 50);
  ctx.textAlign = "right";
  ctx.font = "900 22px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#2e7d32";
  ctx.fillText(`◉ ${state.ledger.coins}`, x + w - 30, y + 50);
  ctx.textAlign = "left";
  ctx.font = "700 15px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#5d6d7e";
  ctx.fillText("Gear changes the cast: bait picks the depth, rods forgive the fight.", x + 30, y + 78);

  state.shopRows.forEach((row, i) => {
    const ry = y + 98 + i * 64;
    const selected = state.shopIndex === i;
    ctx.fillStyle = selected ? "#ffe9b8" : "#ffffff";
    roundRect(ctx, x + 22, ry, w - 44, 56, 12); ctx.fill();
    ctx.strokeStyle = selected ? GOLD : "#e0d5b8";
    ctx.lineWidth = selected ? 3.5 : 1.5;
    roundRect(ctx, x + 22, ry, w - 44, 56, 12); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "900 19px 'Trebuchet MS', sans-serif";
    ctx.fillText(`${row.kind === "bait" ? "🪱" : "🎣"} ${row.name}`, x + 42, ry + 26);
    ctx.font = "700 14px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = "#5d6d7e";
    ctx.fillText(row.note, x + 42, ry + 47);
    ctx.textAlign = "right";
    ctx.font = "900 18px 'Trebuchet MS', sans-serif";
    if (row.equipped) { ctx.fillStyle = "#2e7d32"; ctx.fillText("RIGGED ✓", x + w - 42, ry + 36); }
    else if (row.owned) { ctx.fillStyle = "#1565c0"; ctx.fillText("equip →", x + w - 42, ry + 36); }
    else {
      ctx.fillStyle = row.afford ? "#b07d10" : "#c62828";
      ctx.fillText(`◉ ${row.price}`, x + w - 42, ry + 36);
    }
    ctx.textAlign = "left";
  });

  ctx.fillStyle = INK;
  ctx.font = "800 15.5px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.shopMessage || "↑ ↓ choose · ENTER buy / rig · B or ESC back to the water", x + w / 2, y + h - 22);
  ctx.textAlign = "left";
}

export function drawDaySummary(ctx, state) {
  const w = 620, h = 380;
  const x = (VIEW.panelX - w) / 2, y = 160;
  ctx.fillStyle = "rgba(3,32,48,0.6)";
  ctx.fillRect(0, VIEW.topBar, VIEW.panelX, VIEW.bottomBar - VIEW.topBar);
  ctx.fillStyle = PAPER;
  roundRect(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
  roundRect(ctx, x, y, w, h, 22); ctx.stroke();
  const totals = ledgerTotals(state.ledger);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = "900 34px 'Trebuchet MS', sans-serif";
  ctx.fillText(`🌙 DAY ${state.ledger.day} DONE`, x + w / 2, y + 64);
  ctx.font = "800 21px 'Trebuchet MS', sans-serif";
  const met = state.ledger.earnedToday >= state.ledger.orderCoins;
  ctx.fillStyle = met ? "#2e7d32" : "#c62828";
  ctx.fillText(met ? "✓ Market order filled — the dock cheers!" : "✗ Market order missed — tomorrow, then.",
    x + w / 2, y + 106);
  ctx.fillStyle = INK;
  ctx.font = "700 20px 'Trebuchet MS', sans-serif";
  ctx.fillText(`earned today ◉ ${state.ledger.earnedToday} of ${state.ledger.orderCoins}`, x + w / 2, y + 152);
  ctx.fillText(`ledger so far: ${totals.count} fish · ${totals.kg} kg · ${totals.species}/${SPECIES.length} species`, x + w / 2, y + 190);
  ctx.fillText(`best streak ×${state.bestCombo || 0} · purse ◉ ${state.ledger.coins} for bait and rods`, x + w / 2, y + 228);
  const best = state.ledger.catches.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null);
  if (best) ctx.fillText(`biggest line: ${best.name}, ${best.kg.toFixed(1)} kg`, x + w / 2, y + 266);
  ctx.font = "900 20px 'Trebuchet MS', sans-serif";
  ctx.fillText("Press ENTER for the next dawn →", x + w / 2, y + 322);
  ctx.textAlign = "left";
}
