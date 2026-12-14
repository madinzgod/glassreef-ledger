// Glassreef — the clearwater catch ledger. Cast into a bright lagoon you
// can see straight through: pick a spot, read the bite, set the hook on
// the dip for a PERFECT grade, fight surges and leaps, keep the streak
// alive, log the catch, spend the coins on gear, fill the market order
// by dark. Weather rolls over the lagoon while you fish — a squall stirs
// the deep fish up, golden light after rain pays half again as much.
// Three rival anglers race you for the day's heaviest ledger, too.

import { BAITS, RODS, WEATHERS, speciesById, spotById, pickBitingFish,
  rollWeight, catchValue, phaseForHour, rarityWord, weatherById } from "./species.js";
import { newLedger, recordCatch, shopShelves, buyOrEquip, startNextDay, bestCatch } from "./ledger-shop.js";
import { createFight, stepFight, fightFishPosition } from "./fight.js";
import { VIEW, drawSky, drawWater, drawForeground, drawJettyAndFisher, drawFish, roundRect } from "./render-world.js";
import { drawTopBar, drawLedgerPanel, drawBottomBar, drawMessageBanner,
  drawPowerMeter, drawFightMeters, drawCatchCard, drawShopPanel, drawDaySummary } from "./render-hud.js";
import { sfx, setMuted, isMuted } from "./audio.js";
import { newDockRace, advanceDockRace, raceLeader } from "./dock-race.js";

const canvas = document.getElementById("lagoon");
const ctx = canvas.getContext("2d");
canvas.tabIndex = 0;
canvas.focus();

const rand = Math.random;
const state = {
  ledger: newLedger(),
  hour: 7.2,
  phase: "dawn",
  spotId: "shallows",
  mode: "aim",            // aim | charging | casting | waiting | bite | fight | caught | dayend
  shopOpen: false,
  shopIndex: 0,
  shopRows: [],
  shopMessage: "",
  power: 0,
  powerDir: 1,
  aimX: 430,
  lure: null,             // { x, y, vx, vy, bobberY, sinkY }
  targetFish: null,       // the fish coming for the bait
  waitTimer: 0,
  nibbleTimer: 0,
  biteTimer: 0,
  fight: null,
  card: null,
  banner: "Pick a spot (1·2·3), hold SPACE to charge the cast!",
  bannerKind: "info",
  hint: "SPACE hold/release cast · B shop · M mute",
  time: 0,
  ambient: [],
  particles: [],
  rodTip: { x: 348, y: 118 },
  lean: 0,
  reelClickTimer: 0,
  weather: "sunny",       // sunny | breeze | squall | golden
  weatherTimer: 55,
  combo: 0,               // landed in a row without losing one
  bestCombo: 0,
  casts: 0,
  rivals: newDockRace(),  // Mina, Otto and Sari race the day's weight
};

Object.defineProperty(state, "bait", {
  get: () => BAITS.find((b) => b.id === state.ledger.baitId) || BAITS[0],
});
Object.defineProperty(state, "rod", {
  get: () => RODS.find((r) => r.id === state.ledger.rodId) || RODS[0],
});

function seedAmbient() {
  state.ambient = [];
  const picks = ["sardine", "sardine", "sergeant", "anthias", "anthias", "anthias",
    "surgeon", "snapper", "parrot", "trevally", "eel", "sergeant", "sardine",
    "anthias", "surgeon", "snapper", "lionfish", "koi"];
  picks.forEach((id, i) => {
    const sp = speciesById(id);
    const spot = spotById(sp.spot);
    state.ambient.push({
      sp,
      x: 300 + rand() * 660,
      y: VIEW.surfaceY + 60 + rand() * 380,
      dir: rand() < 0.5 ? -1 : 1,
      speed: 14 + sp.speed * 16,
      wig: rand() * 9,
      home: spot,
      scale: 0.42 + rand() * 0.22,
    });
  });
}
seedAmbient();

function say(text, kind) {
  state.banner = text;
  state.bannerKind = kind || "info";
}

function spotForX(x) {
  if (x < 560) return "shallows";
  if (x < 800) return "reef";
  return "drop";
}

function castLandingX(power) {
  return Math.min(985, 300 + power * 620 * state.rod.cast);
}

function beginCharge() {
  if (state.mode !== "aim" || state.shopOpen) return;
  state.mode = "charging";
  state.power = 0;
  state.powerDir = 1;
  say("Charging… release SPACE to throw the cast!");
}

function releaseCast() {
  if (state.mode !== "charging") return;
  const x = castLandingX(state.power);
  state.spotId = spotForX(x);
  state.mode = "casting";
  state.lure = {
    x: state.rodTip.x, y: state.rodTip.y,
    fromX: state.rodTip.x, fromY: state.rodTip.y,
    toX: x, t: 0,
    bobberY: VIEW.surfaceY,
    sinkY: VIEW.surfaceY + (VIEW.floorY - VIEW.surfaceY) * state.bait.sink,
    lureY: VIEW.surfaceY,
  };
  sfx.cast();
  say(`Casting to the ${spotById(state.spotId).name}…`);
}

function lureLands() {
  const spot = spotById(state.spotId);
  state.mode = "waiting";
  state.casts += 1;
  const w = weatherById(state.weather);
  state.waitTimer = (2.4 + rand() * 4.2) / w.bite;
  state.nibbleTimer = 1.1 + rand() * 1.4;
  let sp = pickBitingFish(state.spotId, state.phase, state.ledger.baitId, rand);
  // A squall stirs the legends up; golden light coaxes the koi out.
  if (state.weather === "squall" && state.spotId !== "shallows" && rand() < 0.16) {
    sp = speciesById(rand() < 0.5 ? "lionfish" : "marlin");
  } else if (state.weather === "golden" && rand() < 0.14) {
    sp = speciesById(state.spotId === "drop" ? "marlin" : "koi");
  }
  const fromLeft = rand() < 0.5;
  state.targetFish = {
    sp,
    x: state.lure.toX + (fromLeft ? -260 : 260),
    y: state.lure.sinkY + (rand() * 70 - 35),
    dir: fromLeft ? 1 : -1,
    wig: rand() * 9,
    kg: rollWeight(sp, rand),
    scared: 0,
  };
  splash(state.lure.toX, VIEW.surfaceY, 26, "#ffffff");
  sfx.splash();
  say(`${spot.name}: ${spot.note}. Watch the bobber…`);
  state.hint = "wait for the big dip — SPACE only on the BITE!";
}

function startBite() {
  state.mode = "bite";
  state.biteTimer = 0.9;
  splash(state.lure.toX, VIEW.surfaceY, 34, "#fff59d");
  sfx.bite();
  say("❗ BITE! Press SPACE NOW to set the hook!", "alert");
}

function setHook() {
  const t = state.targetFish;
  state.fight = createFight(t.sp, t.kg, state.rod, rand);
  // Hook grade by reaction: the first third of the bite window is
  // PERFECT — the fish starts tired and the catch pays a bonus.
  const reacted = 0.9 - state.biteTimer;
  state.fight.hookGrade = reacted < 0.3 ? "perfect" : reacted < 0.6 ? "great" : "good";
  if (state.fight.hookGrade === "perfect") state.fight.stamina = 0.82;
  state.mode = "fight";
  state.lean = 0.14;
  splash(t.x, Math.min(t.y, VIEW.surfaceY + 30), 30, "#ffffff");
  if (state.fight.hookGrade === "perfect") splash(t.x, VIEW.surfaceY, 26, "#ffd54f");
  sfx.hook();
  say(state.fight.hookGrade === "perfect"
    ? `⭐ PERFECT HOOK! A ${t.sp.name} — reel it in!`
    : `Hooked a ${t.sp.name}! Hold SPACE to reel — ease off on the surge!`, "good");
  state.hint = "hold SPACE reel · release on SURGE & LEAP";
}

function scareFish(reason) {
  if (state.targetFish) state.targetFish.scared = 1;
  state.combo = 0;
  state.mode = "aim";
  state.lure = null;
  say(reason, "alert");
  state.hint = "SPACE hold/release cast · B shop · M mute";
}

function landCatch() {
  const f = state.fight;
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  // Pay: base value × weather × streak × perfect-hook bonus.
  const w = weatherById(state.weather);
  const streakBonus = 1 + Math.min(0.5, (state.combo - 1) * 0.1);
  const gradeBonus = f.hookGrade === "perfect" ? 1.25 : f.hookGrade === "great" ? 1.1 : 1;
  const coins = Math.round(catchValue(f.species, f.kg) * w.value * streakBonus * gradeBonus);
  const entry = {
    speciesId: f.species.id, name: f.species.name, kg: f.kg, coins,
    phase: state.phase, spot: state.spotId, grade: f.hookGrade,
  };
  const isRecord = recordCatch(state.ledger, entry);
  // Your fish is a cast for every rival: the dock race moves with you.
  const rivalNews = advanceDockRace(state.rivals, rand);
  const yourKg = state.ledger.catches.reduce((a, c) => a + c.kg, 0);
  const leader = raceLeader(state.rivals, Math.round(yourKg * 10) / 10);
  state.card = {
    species: f.species, kg: f.kg, coins, isRecord, age: 0,
    grade: f.hookGrade, combo: state.combo,
  };
  confetti(340, 300, f.species.rarity >= 5 ? 90 : 46);
  state.mode = "caught";
  state.fight = null;
  state.lure = null;
  state.targetFish = null;
  state.lean = -0.05;
  splash(268, VIEW.surfaceY, 44, "#b2ff59");
  sfx.caught();
  setTimeout(() => sfx.coin(), 420);
  if (isRecord) setTimeout(() => sfx.journal(), 700);
  const best = bestCatch(state.ledger);
  say(`Landed! ${f.species.name} (${rarityWord(f.species.rarity)}), ${f.kg.toFixed(1)} kg` +
    (best && best.kg === f.kg ? " — the biggest line in the ledger!" : " — written in the ledger.") +
    (leader.you ? " You lead the dock race!" : ` ${leader.name} leads the dock race.`) +
    (rivalNews.length ? " " + rivalNews[0] : ""), "good");
  state.hint = "SPACE cast again · B spend coins in the shop";
}

function loseFish(kind) {
  state.combo = 0;
  if (kind === "snapped") { state.ledger.snapped += 1; sfx.snap(); }
  else { state.ledger.escaped += 1; sfx.splash(); }
  say(state.fight.message, "alert");
  state.fight = null;
  state.lure = null;
  state.targetFish = null;
  state.mode = "aim";
  state.lean = 0;
  state.hint = "SPACE hold/release cast · B shop · M mute";
}

function splash(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (rand() - 0.5) * 230,
      vy: -60 - rand() * 210,
      life: 0.55 + rand() * 0.5,
      r: 2 + rand() * 4,
      color,
      gravity: 520,
    });
  }
}

// Coin-and-ribbon confetti for a landed catch — gold for legends.
function confetti(x, y, count) {
  const colors = ["#ffd54f", "#ffb703", "#69f0ae", "#4fc3f7", "#ff7eb6", "#ffffff"];
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + (rand() - 0.5) * 260, y: y + (rand() - 0.5) * 60,
      vx: (rand() - 0.5) * 190, vy: -130 - rand() * 190,
      life: 1.1 + rand() * 0.9, r: 2.5 + rand() * 3.5,
      color: colors[i % colors.length], gravity: 330,
    });
  }
}

function bubble(x, y) {
  state.particles.push({
    x, y, vx: (rand() - 0.5) * 14, vy: -34 - rand() * 30,
    life: 2.4, r: 2 + rand() * 3.5, color: "rgba(255,255,255,0.75)", gravity: -12,
  });
}

const keys = new Set();
let spaceHeld = false;

function pressAction() {
  if (state.shopOpen || state.mode === "dayend") return;
  if (state.mode === "aim") beginCharge();
  else if (state.mode === "bite") setHook();
  else if (state.mode === "waiting") {
    scareFish("Too soon! You yanked the bait away and scared it off.");
  }
}

function releaseAction() {
  if (state.mode === "charging") releaseCast();
}

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === " ") { e.preventDefault(); spaceHeld = true; pressAction(); }
  if (k === "1" || k === "2" || k === "3") {
    state.spotId = ["shallows", "reef", "drop"][Number(k) - 1];
    const spot = spotById(state.spotId);
    state.aimX = (spot.x[0] + spot.x[1]) / 2;
    if (state.mode === "aim") say(`${spot.name}: ${spot.note}. Hold SPACE to cast.`);
  }
  if (k === "b") toggleShop();
  if (k === "escape" && state.shopOpen) toggleShop();
  if (k === "m") { setMuted(!isMuted()); say(isMuted() ? "Sound off." : "Sound on."); }
  if (k === "t" && state.mode === "aim") {
    state.hour = Math.min(19.4, state.hour + 1);
    say(`You wait an hour. ${state.phase} light on the water now.`);
  }
  if (state.shopOpen) {
    if (k === "arrowup") state.shopIndex = (state.shopIndex + state.shopRows.length - 1) % state.shopRows.length;
    if (k === "arrowdown") state.shopIndex = (state.shopIndex + 1) % state.shopRows.length;
    if (k === "enter") buySelected();
  } else if (state.mode === "dayend" && k === "enter") {
    const met = startNextDay(state.ledger);
    state.rivals = newDockRace();
    state.hour = 6.4;
    state.mode = "aim";
    say(met ? "Dawn again — a bigger market order today!" : "Dawn again. The ledger waits for better lines.");
  }
});

window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === " ") { spaceHeld = false; releaseAction(); }
});

canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (VIEW.w / r.width);
  if (x > 280 && x < VIEW.panelX && state.mode === "aim") {
    state.aimX = x;
    state.spotId = spotForX(x);
  }
});
canvas.addEventListener("mousedown", () => { canvas.focus(); spaceHeld = true; pressAction(); });
window.addEventListener("mouseup", () => { if (spaceHeld) { spaceHeld = false; releaseAction(); } });

function toggleShop() {
  if (state.mode === "fight" || state.mode === "bite") {
    say("Not while a fish is on! Land it first.", "alert");
    return;
  }
  state.shopOpen = !state.shopOpen;
  state.shopRows = shopShelves(state.ledger);
  state.shopMessage = "";
}

function buySelected() {
  const row = state.shopRows[state.shopIndex];
  const before = state.ledger.coins;
  state.shopMessage = buyOrEquip(state.ledger, row);
  if (state.ledger.coins < before) sfx.buy();
  else if (state.shopMessage.startsWith("Not enough")) sfx.denied();
  else sfx.coin();
  state.shopRows = shopShelves(state.ledger);
}

function update(dt) {
  state.time += dt;
  const wasPhase = state.phase;
  if (!state.shopOpen && state.mode !== "dayend") {
    state.hour += dt / 30;                       // a day of fishing in ~7 minutes
    if (state.hour >= 19.6 && state.mode === "aim") {
      state.mode = "dayend";
      sfx.dayEnd();
    }
  }
  state.phase = phaseForHour(state.hour);
  if (state.phase !== wasPhase && state.mode === "aim") {
    say(`${state.phase[0].toUpperCase() + state.phase.slice(1)} on the lagoon — different fish bite now.`);
  }
  // Weather rolls over the lagoon; a squall is always followed by
  // golden light, the richest fishing of the day.
  if (!state.shopOpen && state.mode !== "dayend") {
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      state.weatherTimer = 45 + rand() * 40;
      const next = state.weather === "squall" ? "golden"
        : WEATHERS[Math.floor(rand() * WEATHERS.length)].id;
      if (next !== state.weather) {
        state.weather = next;
        const w = weatherById(next);
        if (state.mode === "aim") say(`${w.icon} ${w.name} — ${w.note}.`);
      }
    }
  }

  // Ambient fish cruise their home water.
  for (const f of state.ambient) {
    f.wig += dt * 6;
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(state.time * 1.3 + f.wig) * 7 * dt;
    if (f.x < 300) { f.x = 300; f.dir = 1; }
    if (f.x > 985) { f.x = 985; f.dir = -1; }
    f.y = Math.max(VIEW.surfaceY + 42, Math.min(VIEW.floorY - 70, f.y));
    if (rand() < dt * 0.25) bubble(f.x + f.dir * 30, f.y - 6);
  }
  // The interested fish closes on the lure.
  const t = state.targetFish;
  if (t && (state.mode === "waiting" || state.mode === "bite")) {
    t.wig += dt * 7;
    const lureX = state.lure.toX, lureY = state.lure.lureY;
    const dx = lureX - t.x, dy = lureY - t.y;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = state.mode === "bite" ? 8 : Math.min(120, 30 + dist * 0.55);
    if (dist > 46) {
      t.x += (dx / dist) * speed * dt;
      t.y += (dy / dist) * speed * dt;
      t.dir = dx >= 0 ? 1 : -1;
    } else {
      t.x += Math.sin(state.time * 2.4) * 9 * dt;
      t.y += Math.cos(state.time * 3.1) * 7 * dt;
    }
  }
  if (t && t.scared) {
    t.wig += dt * 10;
    t.x += t.dir * -1 * 260 * dt;
    if (t.x < 260 || t.x > 1040) state.targetFish = null;
  }

  switch (state.mode) {
    case "charging":
      state.power += state.powerDir * dt / 1.15;
      if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      state.lean = -0.1 - state.power * 0.08;
      break;
    case "casting": {
      const l = state.lure;
      l.t += dt / 0.85;
      const k = Math.min(1, l.t);
      l.x = l.fromX + (l.toX - l.fromX) * k;
      l.y = l.fromY + (VIEW.surfaceY - l.fromY) * k - Math.sin(k * Math.PI) * 150;
      state.lean = 0.12;
      if (l.t >= 1) lureLands();
      break;
    }
    case "waiting": {
      const l = state.lure;
      l.lureY += (l.sinkY - l.lureY) * Math.min(1, dt * 1.6);
      l.bobberY = VIEW.surfaceY + Math.sin(state.time * 3.2) * 3;
      state.waitTimer -= dt;
      state.nibbleTimer -= dt;
      if (state.nibbleTimer <= 0 && state.waitTimer > 0.7) {
        state.nibbleTimer = 1.2 + rand() * 1.6;
        l.bobberY += 9;
        splash(l.toX, VIEW.surfaceY, 7, "#ffffff");
        sfx.nibble();
        say("…a nibble. Not yet — wait for the big dip.");
      }
      if (state.waitTimer <= 0) startBite();
      break;
    }
    case "bite": {
      const l = state.lure;
      l.bobberY = VIEW.surfaceY + 17 + Math.sin(state.time * 26) * 4;
      state.biteTimer -= dt;
      if (rand() < dt * 22) splash(l.toX, VIEW.surfaceY, 3, "#fff59d");
      if (state.biteTimer <= 0) {
        state.ledger.escaped += 1;
        scareFish("It stole the bait and left. Hook on the dip, not after it.");
      }
      break;
    }
    case "fight": {
      const before = state.fight.surge;
      const wasLeaping = state.fight.leaping;
      stepFight(state.fight, spaceHeld, dt, rand);
      if (state.fight.surge > 0 && before <= 0) sfx.surge();
      const leapPos = fightFishPosition(state.fight, state.lure.toX, VIEW.surfaceY, VIEW.floorY, state.time);
      if (state.fight.leaping && !wasLeaping) {
        splash(leapPos.x, VIEW.surfaceY, 52, "#ffffff");
        sfx.splash();
      }
      if (!state.fight.leaping && wasLeaping) {
        splash(leapPos.x, VIEW.surfaceY, 64, "#b3e5fc");
        sfx.splash();
      }
      if (state.fight.leaping && rand() < dt * 30) {
        splash(leapPos.x, Math.max(leapPos.y + 30, VIEW.surfaceY - 40), 3, "#e1f5fe");
      }
      if (spaceHeld) {
        state.reelClickTimer -= dt;
        if (state.reelClickTimer <= 0) { state.reelClickTimer = 0.09; sfx.reelClick(); }
      }
      const pos = fightFishPosition(state.fight, state.lure.toX, VIEW.surfaceY, VIEW.floorY, state.time);
      if (pos.y < VIEW.surfaceY + 95 && rand() < dt * 16) splash(pos.x, VIEW.surfaceY, 5, "#ffffff");
      if (state.fight.surge > 0 && rand() < dt * 20) bubble(pos.x, pos.y);
      say(state.fight.message, state.fight.surge > 0 || state.fight.surgeWarn > 0 ? "alert" : "info");
      if (state.fight.state === "caught") landCatch();
      else if (state.fight.state !== "fighting") loseFish(state.fight.state);
      break;
    }
    case "caught":
      if (state.card) {
        state.card.age += dt;
        if (state.card.age > 3.1) { state.card = null; state.mode = "aim"; state.lean = 0; }
      }
      break;
    default:
      state.lean *= Math.max(0, 1 - dt * 3);
  }

  state.particles = state.particles.filter((p) => {
    p.life -= dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    return p.life > 0;
  });
}

function drawLine(points, color, width, dash) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawBobberAndLure() {
  const l = state.lure;
  if (!l || state.mode === "fight") return;   // in a fight the line ends at the fish
  if (state.mode === "casting") {
    drawLine([[state.rodTip.x, state.rodTip.y], [l.x, l.y]], "rgba(255,255,255,0.9)", 2);
    ctx.fillStyle = "#e53935";
    ctx.beginPath(); ctx.arc(l.x, l.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(l.x, l.y - 3, 7, Math.PI, 0); ctx.fill();
    return;
  }
  const bobX = l.toX, bobY = l.bobberY;
  drawLine([[state.rodTip.x, state.rodTip.y],
    [(state.rodTip.x + bobX) / 2, Math.min(state.rodTip.y, bobY) + 46],
    [bobX, bobY]], "rgba(255,255,255,0.92)", 2.2);
  drawLine([[bobX, bobY], [bobX + Math.sin(state.time * 2) * 6, l.lureY]],
    "rgba(255,255,255,0.75)", 1.8, [5, 5]);
  // Ripples around the bobber.
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const r = 14 + ((state.time * 26 + i * 15) % 42);
    ctx.globalAlpha = Math.max(0, 0.75 - r / 60);
    ctx.beginPath();
    ctx.ellipse(bobX, VIEW.surfaceY + 3, r, r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Red-and-white bobber, big enough to read at thumbnail size.
  ctx.fillStyle = "#e53935";
  ctx.beginPath(); ctx.arc(bobX, bobY, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(bobX, bobY - 4, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = "#263238";
  ctx.fillRect(bobX - 2, bobY - 26, 4, 15);
  ctx.fillStyle = "#ffd54f";
  ctx.beginPath(); ctx.arc(bobX, bobY - 28, 5, 0, Math.PI * 2); ctx.fill();

  // The bait or glow lure below.
  const lx = bobX + Math.sin(state.time * 2) * 6;
  if (state.bait.glow) {
    const glow = ctx.createRadialGradient(lx, l.lureY, 2, lx, l.lureY, 58);
    glow.addColorStop(0, "rgba(178,255,89,0.95)");
    glow.addColorStop(1, "rgba(178,255,89,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 60, l.lureY - 60, 120, 120);
  }
  ctx.fillStyle = state.bait.id === "glow" ? "#b2ff59" : state.bait.id === "squid" ? "#f8bbd0" : "#ffab91";
  ctx.beginPath();
  ctx.ellipse(lx, l.lureY, 13, 7, Math.sin(state.time * 3) * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#eceff1"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(lx + 12, l.lureY + 5, 6, -0.4, 2.4); ctx.stroke();

  if (state.mode === "bite") {
    ctx.font = "900 72px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    const bounce = Math.abs(Math.sin(state.time * 10)) * 10;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 9;
    ctx.strokeText("!", bobX + 34, bobY - 46 - bounce);
    ctx.fillStyle = "#d32f2f";
    ctx.fillText("!", bobX + 34, bobY - 46 - bounce);
    ctx.textAlign = "left";
  }
}

function drawAimPreview() {
  if (state.mode !== "aim" && state.mode !== "charging") return;
  const power = state.mode === "charging" ? state.power : 0.45;
  const x = state.mode === "charging" ? castLandingX(power) : state.aimX;
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 3;
  ctx.setLineDash([3, 11]);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    const px = state.rodTip.x + (x - state.rodTip.x) * k;
    const py = state.rodTip.y + (VIEW.surfaceY - state.rodTip.y) * k - Math.sin(k * Math.PI) * 150;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#ffd54f"; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(x, VIEW.surfaceY + 4, 30, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 14px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(spotById(spotForX(x)).name.toUpperCase(), x, VIEW.surfaceY - 18);
  ctx.textAlign = "left";
}

function draw() {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawSky(ctx, state.phase, state.time, state.weather);
  drawWater(ctx, state.phase, state.time, state.spotId, state.weather);

  // Ambient fish behind the action, then the fish that matters.
  for (const f of state.ambient) {
    drawFish(ctx, f.sp, f.x, f.y, f.scale, f.dir, f.wig, 0.92);
  }
  const t = state.targetFish;
  if (t && state.mode !== "fight") {
    drawFish(ctx, t.sp, t.x, t.y, 0.95, t.dir, t.wig);
  }
  if (state.mode === "fight" && state.fight) {
    const f = state.fight;
    const pos = fightFishPosition(f, state.lure.toX, VIEW.surfaceY, VIEW.floorY, state.time);
    const dir = pos.x > 300 ? -1 : 1;
    drawLine([[state.rodTip.x, state.rodTip.y],
      [(state.rodTip.x + pos.x) / 2, Math.min(state.rodTip.y, pos.y) + 30],
      [pos.x + dir * -34 * f.species.size, pos.y - 6]],
      f.surge > 0 || f.leaping ? "#ff5252" : "rgba(255,255,255,0.95)",
      f.surge > 0 || f.leaping ? 3.4 : 2.4);
    if (pos.leaping) {
      // Shadow on the water under the airborne fish sells the height.
      ctx.fillStyle = "rgba(3,50,80,0.35)";
      ctx.beginPath();
      ctx.ellipse(pos.x, VIEW.surfaceY + 14, 90 * f.species.size * 0.6, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const fightScale = f.species.size > 1.8 ? 0.98 : 1.3;
    drawFish(ctx, f.species, pos.x, pos.y, fightScale, dir, f.thrash * 2.2, 1, pos.angle);
    // Weight tag riding the fish so the stakes read in the frame.
    ctx.font = "900 17px 'Trebuchet MS', sans-serif";
    const label = `${f.species.name} · ${f.kg.toFixed(1)} kg`;
    const w = ctx.measureText(label).width + 26;
    const tagY = Math.max(118, pos.y - 92 * f.species.size);
    ctx.fillStyle = "rgba(4,47,66,0.9)";
    roundRect(ctx, pos.x - w / 2, tagY, w, 32, 16); ctx.fill();
    ctx.fillStyle = "#ffd54f";
    ctx.textAlign = "center";
    ctx.fillText(label, pos.x, tagY + 22);
    ctx.textAlign = "left";
  }

  drawAimPreview();
  drawBobberAndLure();

  // Particles over the water.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawForeground(ctx, state.phase, state.time);
  state.rodTip = { x: 348 + state.lean * 90, y: 118 - Math.abs(state.lean) * 60 };
  drawJettyAndFisher(ctx, state.phase, state.time, state.rodTip, state.lean);

  drawTopBar(ctx, state);
  drawLedgerPanel(ctx, state);
  drawBottomBar(ctx, state);
  drawMessageBanner(ctx, state.banner, state.bannerKind);
  if (state.mode === "charging") drawPowerMeter(ctx, state.power);
  if (state.mode === "fight" && state.fight) drawFightMeters(ctx, state.fight);
  if (state.mode === "caught" && state.card) drawCatchCard(ctx, state.card, state.time);
  if (state.shopOpen) drawShopPanel(ctx, state);
  if (state.mode === "dayend") drawDaySummary(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Staging hook for screenshots: real states reached through the game's own
// functions (recordCatch, createFight, the leap, the trophy card), never
// painted mock-ups.
function prefillLedger(rows) {
  for (const [id, kg] of rows) {
    const sp = speciesById(id);
    recordCatch(state.ledger, {
      speciesId: id, name: sp.name, kg,
      coins: catchValue(sp, kg), phase: state.phase, spot: sp.spot,
    });
  }
}

// Rival totals for a staged frame, set through the race's own shape.
function stageRace(mina, otto, sari) {
  state.rivals = newDockRace();
  const totals = [mina, otto, sari];
  state.rivals.forEach((r, i) => { r.kg = totals[i]; r.fish = 5 + i; });
}

window.__glassreef = {
  state,
  stage(name) {
    state.shopOpen = false;
    state.card = null;
    state.particles = [];
    state.combo = 0;
    state.bestCombo = 0;
    if (name === "leap-noon") {
      // The cover: a Glass Marlin mid-leap in golden light, line taut,
      // splash crown under it, streak burning in the top bar.
      state.hour = 11.4; state.phase = "noon"; state.spotId = "drop";
      state.weather = "golden";
      state.combo = 4; state.bestCombo = 4;
      state.ledger = newLedger();
      state.ledger.orderCoins = 640;
      state.ledger.ownedBaits.push("squid");
      state.ledger.baitId = "squid";
      state.ledger.ownedRods.push("carbon");
      state.ledger.rodId = "carbon";
      prefillLedger([["sergeant", 0.8], ["anthias", 0.3], ["surgeon", 1.4], ["snapper", 2.6],
        ["parrot", 3.4], ["trevally", 4.1], ["lionfish", 2.2], ["snapper", 3.0]]);
      stageRace(21.4, 19.8, 16.2);
      state.lure = { toX: 860, bobberY: VIEW.surfaceY, lureY: 520, sinkY: 520 };
      const sp = speciesById("marlin");
      state.fight = createFight(sp, 27.4, state.rod, () => 0.5);
      state.fight.distance = 0.52;
      state.fight.tension = 74;
      state.fight.stamina = 0.58;
      state.fight.surgeTimer = 99;
      state.fight.leaping = true;
      state.fight.leap = 0.08;
      state.fight.leapTimer = 99;
      state.fight.hookGrade = "perfect";
      state.fight.message = "The Glass Marlin LEAPS — let go of SPACE!";
      state.mode = "fight";
      state.lean = 0.18;
      say("🐟 The Glass Marlin LEAPS — let go of SPACE!", "alert");
      state.hint = "release SPACE on the leap!";
      const pos = fightFishPosition(state.fight, state.lure.toX, VIEW.surfaceY, VIEW.floorY, state.time);
      splash(pos.x - 60, VIEW.surfaceY, 46, "#ffffff");
      splash(pos.x + 40, VIEW.surfaceY, 30, "#b3e5fc");
    } else if (name === "bite-dusk") {
      state.hour = 17.9; state.phase = "dusk"; state.spotId = "reef";
      state.weather = "squall";
      state.combo = 2; state.bestCombo = 3;
      state.ledger = newLedger();
      state.ledger.orderCoins = 300;
      prefillLedger([["sardine", 0.3], ["sergeant", 0.7], ["surgeon", 1.2], ["anthias", 0.2],
        ["sardine", 0.4], ["sergeant", 0.9], ["anthias", 0.3]]);
      stageRace(5.1, 3.8, 4.4);
      state.lure = { toX: 672, bobberY: VIEW.surfaceY + 17, lureY: 452, sinkY: 452 };
      const sp = speciesById("lionfish");
      state.targetFish = { sp, x: 716, y: 446, dir: -1, wig: 2, kg: 2.9, scared: 0 };
      state.mode = "bite";
      state.biteTimer = 99;
      say("❗ SQUALL BITE! Ember Lionfish — SPACE to set the hook!", "alert");
      state.hint = "SPACE set the hook — now!";
      splash(672, VIEW.surfaceY, 30, "#fff59d");
    } else if (name === "night-deep") {
      state.hour = 19.25; state.phase = "night"; state.spotId = "drop";
      state.weather = "breeze";
      state.combo = 3; state.bestCombo = 3;
      state.ledger = newLedger();
      state.ledger.ownedBaits.push("squid", "glow");
      state.ledger.baitId = "glow";
      state.ledger.ownedRods.push("carbon");
      state.ledger.rodId = "carbon";
      state.ledger.orderCoins = 620;
      prefillLedger([["snapper", 3.0], ["trevally", 4.8], ["eel", 3.9], ["surgeon", 1.5],
        ["sergeant", 0.8], ["anthias", 0.3], ["sardine", 0.4], ["lionfish", 2.6]]);
      stageRace(18.9, 22.6, 15.7);
      state.lure = { toX: 884, bobberY: VIEW.surfaceY, lureY: 560, sinkY: 560 };
      const sp = speciesById("ray");
      state.fight = createFight(sp, 13.5, state.rod, () => 0.5);
      state.fight.distance = 0.58;
      state.fight.tension = 96;
      state.fight.stamina = 0.78;
      state.fight.surge = 9;
      state.fight.surgeTimer = 99;
      state.fight.leapTimer = 99;
      state.fight.message = "⚠ Moon Ray SURGE — let go of SPACE or the line snaps!";
      state.mode = "fight";
      state.lean = 0.2;
      say(state.fight.message, "alert");
      state.hint = "release SPACE on the surge!";
    } else if (name === "trophy") {
      // The payoff: legend landed, trophy card up, ledger and journal
      // showing the whole day behind it.
      state.hour = 16.9; state.phase = "dusk"; state.spotId = "drop";
      state.weather = "golden";
      state.combo = 5; state.bestCombo = 5;
      state.ledger = newLedger();
      state.ledger.ownedBaits.push("squid", "glow");
      state.ledger.baitId = "squid";
      state.ledger.ownedRods.push("carbon", "reefpro");
      state.ledger.rodId = "reefpro";
      state.ledger.orderCoins = 900;
      prefillLedger([["grouper", 9.8], ["snapper", 3.2], ["parrot", 3.4], ["trevally", 4.1],
        ["lionfish", 2.4], ["surgeon", 1.4], ["sergeant", 0.8], ["marlin", 27.4]]);
      stageRace(31.2, 44.9, 27.5);
      const sp = speciesById("marlin");
      state.card = {
        species: sp, kg: 27.4, coins: 714, isRecord: true,
        age: 0.6, grade: "perfect", combo: 5,
      };
      state.mode = "caught";
      state.lean = -0.05;
      say("🏆 LEGEND LANDED! Glass Marlin, 27.4 kg — written in the ledger.", "good");
      state.hint = "SPACE cast again · B spend coins in the shop";
      confetti(480, 260, 80);
    }
    draw();
  },
};
