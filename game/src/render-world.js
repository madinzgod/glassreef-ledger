// Painting the lagoon: a bright clearwater cutaway with real depth.
// Behind the jetty: a volcano island with a waterfall, a lighthouse and a
// sailboat. Under the surface line the whole water column stays open to
// view — depth bands, coral gardens, a cruising turtle, jellyfish at
// night, foreground kelp silhouettes — and every fish drawn as its own
// species, big enough that a thumbnail still reads as fishing.

export const VIEW = {
  w: 1280, h: 800,
  topBar: 56, bottomBar: 736,
  panelX: 1012,
  surfaceY: 252,
  floorY: 724,
  jettyX: 238,
};

export const PALETTES = {
  dawn:  { skyTop: "#6fb7dd", skyLow: "#ffe3b3", sun: "#ffb74d", sunX: 820, sunY: 150,
           waterTop: "#35b8c4", waterDeep: "#0a6787", sand: "#f2d492", ray: 0.16,
           hillFar: "#7fb2a3", hillNear: "#2e7d6b" },
  noon:  { skyTop: "#2f9be0", skyLow: "#c9f2ff", sun: "#fff59d", sunX: 700, sunY: 92,
           waterTop: "#25c9b8", waterDeep: "#076f9c", sand: "#f7e3a1", ray: 0.24,
           hillFar: "#8fc7ae", hillNear: "#2e8b6e" },
  dusk:  { skyTop: "#4e447e", skyLow: "#ff9e6b", sun: "#ff7043", sunX: 880, sunY: 205,
           waterTop: "#2793b0", waterDeep: "#09476c", sand: "#e8c98a", ray: 0.1,
           hillFar: "#6a5f92", hillNear: "#274b5e" },
  night: { skyTop: "#0a1734", skyLow: "#274b73", sun: "#f5f3ce", sunX: 850, sunY: 110,
           waterTop: "#125a7a", waterDeep: "#032238", sand: "#b8a678", ray: 0.05,
           hillFar: "#1b3260", hillNear: "#10294d" },
};

function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function drawSky(ctx, phase, time, weather) {
  const p = PALETTES[phase];
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.surfaceY);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(1, p.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.panelX, VIEW.surfaceY);

  if (phase === "night") {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 110; i++) {
      const x = seeded(i) * VIEW.panelX, y = 60 + seeded(i + 200) * 150;
      ctx.globalAlpha = 0.3 + seeded(i + 400) * 0.7;
      const s = seeded(i + 600) > 0.85 ? 3 : 2;
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon with a soft halo.
  const halo = ctx.createRadialGradient(p.sunX, p.sunY, 8, p.sunX, p.sunY, 140);
  halo.addColorStop(0, phase === "night" ? "rgba(245,243,206,0.5)" : "rgba(255,213,79,0.6)");
  halo.addColorStop(1, "rgba(255,213,79,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(p.sunX - 150, p.sunY - 150, 300, 300);
  ctx.fillStyle = p.sun;
  ctx.beginPath();
  ctx.arc(p.sunX, p.sunY, phase === "night" ? 26 : 40, 0, Math.PI * 2);
  ctx.fill();
  if (phase === "night") {
    ctx.fillStyle = p.skyTop;
    ctx.beginPath(); ctx.arc(p.sunX + 14, p.sunY - 8, 22, 0, Math.PI * 2); ctx.fill();
  }

  // Golden light after rain: a rainbow over the headland.
  if (weather === "golden" && phase !== "night") {
    const bands = ["rgba(255,82,82,0.5)", "rgba(255,167,38,0.5)", "rgba(255,238,88,0.5)",
      "rgba(102,187,106,0.5)", "rgba(66,165,245,0.5)", "rgba(171,71,188,0.45)"];
    ctx.lineWidth = 11;
    bands.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.arc(640, VIEW.surfaceY + 30, 330 - i * 12, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    });
  }

  // Far volcano island, then the near headland with palms.
  ctx.fillStyle = p.hillFar;
  ctx.beginPath();
  ctx.moveTo(330, VIEW.surfaceY);
  ctx.quadraticCurveTo(470, 118, 560, 150);
  ctx.quadraticCurveTo(640, 176, 720, VIEW.surfaceY);
  ctx.closePath(); ctx.fill();
  // Waterfall down the volcano's flank.
  ctx.strokeStyle = phase === "night" ? "rgba(170,220,255,0.55)" : "rgba(255,255,255,0.85)";
  ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(528, 158);
  ctx.quadraticCurveTo(512, 205, 522, VIEW.surfaceY - 4);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(542, 166);
  ctx.quadraticCurveTo(530, 208, 538, VIEW.surfaceY - 4);
  ctx.stroke();

  ctx.fillStyle = phase === "night" ? "rgba(20,40,80,0.85)" : "rgba(255,255,255,0.94)";
  const cloudSpeed = weather === "squall" ? 26 : 5;
  for (let i = 0; i < 6; i++) {
    const cx = ((seeded(i + 9) * 1150 + time * (cloudSpeed + i * 2)) % 1200) - 80;
    const cy = 80 + seeded(i + 30) * 92;
    if (weather === "squall") ctx.fillStyle = "rgba(70,85,110,0.92)";
    cloud(ctx, cx, cy, 36 + seeded(i + 60) * 32);
  }
  ctx.fillStyle = p.hillNear;
  ctx.beginPath();
  ctx.moveTo(745, VIEW.surfaceY);
  ctx.quadraticCurveTo(875, 162, 1012, 212);
  ctx.lineTo(1012, VIEW.surfaceY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = phase === "night" ? "#0a1c38" : "#1b5e4b";
  ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const [px, py, s] of [[905, 196, 1], [958, 208, 0.8], [852, 208, 0.7], [800, 220, 0.6]]) {
    palm(ctx, px, py, s, time);
  }

  drawLighthouse(ctx, phase, time);
  drawSailboat(ctx, phase, time);

  // Gulls (they shelter in a squall).
  if (weather !== "squall") {
    ctx.strokeStyle = phase === "night" ? "rgba(200,220,255,0.5)" : "rgba(38,70,90,0.75)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const gx = 340 + i * 125 + Math.sin(time * 0.4 + i * 2) * 28;
      const gy = 104 + i * 20 + Math.cos(time * 0.9 + i) * 6;
      const flap = Math.sin(time * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(gx - 13, gy + flap);
      ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
      ctx.quadraticCurveTo(gx, gy - 6, gx + 13, gy + flap);
      ctx.stroke();
    }
  }
  if (weather === "squall") drawRain(ctx, time, 0.5);
}

function drawRain(ctx, time, alpha) {
  ctx.strokeStyle = `rgba(210,235,255,${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (seeded(i + 40) * 1150 + time * 260) % 1050;
    const y = (seeded(i + 90) * 700 + time * 640) % 720;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

function drawLighthouse(ctx, phase, time) {
  const x = 972, base = VIEW.surfaceY - 34;
  ctx.fillStyle = phase === "night" ? "#26355c" : "#eceff1";
  ctx.beginPath();
  ctx.moveTo(x - 13, base); ctx.lineTo(x - 9, base - 74);
  ctx.lineTo(x + 9, base - 74); ctx.lineTo(x + 13, base);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e53935";
  ctx.fillRect(x - 11.5, base - 58, 23, 13);
  ctx.fillRect(x - 10.5, base - 32, 21, 13);
  ctx.fillStyle = "#37474f";
  ctx.fillRect(x - 11, base - 88, 22, 14);
  ctx.beginPath();
  ctx.moveTo(x - 14, base - 88); ctx.lineTo(x, base - 104); ctx.lineTo(x + 14, base - 88);
  ctx.closePath(); ctx.fill();
  const lit = phase === "dusk" || phase === "night" || phase === "dawn";
  ctx.fillStyle = lit ? "#ffd54f" : "#90a4ae";
  ctx.beginPath(); ctx.arc(x, base - 81, 6, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    const sweep = Math.sin(time * 0.7) * 0.5;
    const beam = ctx.createLinearGradient(x, base - 81, x - 340, base - 81 + sweep * 160);
    beam.addColorStop(0, "rgba(255,213,79,0.4)");
    beam.addColorStop(1, "rgba(255,213,79,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, base - 81);
    ctx.lineTo(x - 340, base - 118 + sweep * 160);
    ctx.lineTo(x - 340, base - 44 + sweep * 160);
    ctx.closePath(); ctx.fill();
  }
}

function drawSailboat(ctx, phase, time) {
  const x = 420 + Math.sin(time * 0.11) * 90;
  const y = VIEW.surfaceY - 6 + Math.sin(time * 1.6) * 2.5;
  ctx.fillStyle = phase === "night" ? "#1c2c50" : "#6d4c41";
  ctx.beginPath();
  ctx.moveTo(x - 34, y); ctx.lineTo(x + 38, y); ctx.lineTo(x + 26, y + 13);
  ctx.lineTo(x - 22, y + 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = phase === "night" ? "#0a1c38" : "#4e342e";
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62); ctx.stroke();
  ctx.fillStyle = phase === "night" ? "rgba(200,215,240,0.85)" : "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 60); ctx.lineTo(x + 3, y - 6); ctx.lineTo(x + 34, y - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase === "night" ? "rgba(255,150,120,0.85)" : "#ff7043";
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 54); ctx.lineTo(x - 3, y - 6); ctx.lineTo(x - 27, y - 6);
  ctx.closePath(); ctx.fill();
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.arc(x + r * 0.55, y + 4, r * 0.42, 0, Math.PI * 2);
  ctx.arc(x - r * 0.55, y + 5, r * 0.4, 0, Math.PI * 2);
  ctx.arc(x + r * 0.15, y - r * 0.28, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function palm(ctx, x, y, s, time) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 8 * s, y - 34 * s, x + 20 * s, y - 58 * s);
  ctx.stroke();
  const tx = x + 20 * s, ty = y - 58 * s;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = -0.3 - i * 0.5 + Math.sin(time * 1.3 + i) * 0.04;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 30 * s, ty + Math.sin(a) * 22 * s - 8 * s,
      tx + Math.cos(a) * 46 * s, ty + Math.sin(a) * 30 * s + 12 * s);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
}

export function drawWater(ctx, phase, time, spotId, weather) {
  const p = PALETTES[phase];
  const g = ctx.createLinearGradient(0, VIEW.surfaceY, 0, VIEW.floorY);
  g.addColorStop(0, p.waterTop);
  g.addColorStop(0.55, mix(p.waterTop, p.waterDeep, 0.55));
  g.addColorStop(1, p.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.surfaceY, VIEW.panelX, VIEW.floorY - VIEW.surfaceY);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, VIEW.surfaceY, VIEW.panelX, VIEW.floorY - VIEW.surfaceY);
  ctx.clip();
  // Sun rays slanting through clear water (dim in a squall).
  const rayA = weather === "squall" ? p.ray * 0.35 : p.ray;
  ctx.fillStyle = `rgba(255,255,220,${rayA})`;
  for (let i = 0; i < 7; i++) {
    const rx = 150 + i * 140 + Math.sin(time * 0.35 + i * 1.9) * 24;
    ctx.beginPath();
    ctx.moveTo(rx, VIEW.surfaceY);
    ctx.lineTo(rx + 50, VIEW.surfaceY);
    ctx.lineTo(rx + 165, VIEW.floorY);
    ctx.lineTo(rx + 45, VIEW.floorY);
    ctx.closePath(); ctx.fill();
  }
  // Caustic sparkles drifting in the light.
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 70; i++) {
    const x = seeded(i + 700) * VIEW.panelX;
    const y = VIEW.surfaceY + 30 + seeded(i + 900) * 410;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.6 + i * 2.3));
    ctx.globalAlpha = tw * (phase === "night" ? 0.22 : 0.8);
    ctx.fillRect(x, y, 10, 2);
  }
  ctx.globalAlpha = 1;
  // Night plankton: the water itself glows faintly blue-green.
  if (phase === "night") {
    for (let i = 0; i < 130; i++) {
      const x = (seeded(i + 1500) * VIEW.panelX + Math.sin(time * 0.5 + i) * 12 + VIEW.panelX) % VIEW.panelX;
      const y = VIEW.surfaceY + 24 + seeded(i + 1700) * 430;
      ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(time * 1.9 + i * 2.7));
      ctx.fillStyle = i % 3 ? "#64ffda" : "#82b1ff";
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  drawDepthBands(ctx, spotId);
  drawSeabed(ctx, phase, time);
  drawBackgroundCreatures(ctx, phase, time);
  drawSurfaceLine(ctx, phase, time, weather);
  if (weather === "squall") drawRain(ctx, time + 40, 0.35);
}

// Slow life behind the fishing: a turtle on its rounds, jellyfish pulsing
// up at dusk and night, a distant ray silhouette crossing the deep.
function drawBackgroundCreatures(ctx, phase, time) {
  const tx = 640 + Math.sin(time * 0.07) * 300;
  const ty = 430 + Math.sin(time * 0.5) * 26;
  const dir = Math.cos(time * 0.07) >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(tx, ty);
  ctx.scale(dir, 1);
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = phase === "night" ? "#1d4a4a" : "#2e7d6b";
  const paddle = Math.sin(time * 2.2) * 0.5;
  for (const [fx, fy, ph] of [[34, 12, 0], [-36, 12, 1.6]]) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(paddle + ph * 0.2);
    ctx.beginPath(); ctx.ellipse(10, 8, 20, 8, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = phase === "night" ? "#2a6363" : "#43a047";
  ctx.beginPath(); ctx.ellipse(0, -6, 44, 23, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "rgba(10,50,40,0.55)"; ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 17, -8, 13, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = phase === "night" ? "#2a6363" : "#43a047";
  ctx.beginPath(); ctx.arc(58, -4, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10243e";
  ctx.beginPath(); ctx.arc(63, -7, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (phase === "dusk" || phase === "night") {
    for (let i = 0; i < 5; i++) {
      const jx = 360 + i * 150 + Math.sin(time * 0.4 + i * 2.1) * 30;
      const jy = 360 + ((seeded(i + 31) * 260 + time * (9 + i * 2)) % 300);
      const pulse = 1 + Math.sin(time * 2.6 + i * 1.8) * 0.14;
      const glow = ctx.createRadialGradient(jx, jy, 2, jx, jy, 44);
      const hue = i % 2 ? "255,138,213" : "130,200,255";
      glow.addColorStop(0, `rgba(${hue},0.55)`);
      glow.addColorStop(1, `rgba(${hue},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(jx - 46, jy - 46, 92, 92);
      ctx.fillStyle = `rgba(${hue},0.8)`;
      ctx.beginPath();
      ctx.ellipse(jx, jy, 17 * pulse, 14 / pulse, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = `rgba(${hue},0.65)`;
      ctx.lineWidth = 2.4; ctx.lineCap = "round";
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(jx + t * 6, jy + 2);
        ctx.quadraticCurveTo(jx + t * 8 + Math.sin(time * 3 + t) * 5, jy + 26,
          jx + t * 7 + Math.sin(time * 3 + t + 1) * 7, jy + 48);
        ctx.stroke();
      }
    }
  }
}

// Foreground silhouettes frame the scene like looking through the reef.
export function drawForeground(ctx, phase, time) {
  const dark = phase === "night" ? "rgba(2,26,44,0.88)" : "rgba(4,64,84,0.55)";
  ctx.fillStyle = dark;
  for (const [x, flip] of [[8, 1], [1004, -1]]) {
    ctx.save();
    ctx.translate(x, VIEW.bottomBar);
    ctx.scale(flip, 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(64, -26, 96, -8);
    ctx.quadraticCurveTo(120, 2, 128, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(time * 1.1 + i * 1.7 + x) * 9;
      ctx.lineWidth = 9 - i;
      ctx.beginPath();
      ctx.moveTo(10 + i * 20, -6);
      ctx.quadraticCurveTo(16 + i * 20 + sway, -70 - i * 9, 6 + i * 22 + sway * 1.6, -118 - i * 14);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawDepthBands(ctx, spotId) {
  const bands = [
    { id: "shallows", label: "JETTY SHALLOWS", x0: 300, x1: 560 },
    { id: "reef", label: "CORAL REEF", x0: 560, x1: 800 },
    { id: "drop", label: "DEEP DROP", x0: 800, x1: 1012 },
  ];
  for (const b of bands) {
    const active = b.id === spotId;
    if (active) {
      ctx.fillStyle = "rgba(255,209,102,0.13)";
      ctx.fillRect(b.x0, VIEW.surfaceY, b.x1 - b.x0, VIEW.floorY - VIEW.surfaceY);
      ctx.strokeStyle = "rgba(255,209,102,0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      ctx.strokeRect(b.x0 + 3, VIEW.surfaceY + 6, b.x1 - b.x0 - 6, VIEW.floorY - VIEW.surfaceY - 12);
      ctx.setLineDash([]);
    }
    ctx.font = "800 15px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = active ? "#ffe082" : "rgba(255,255,255,0.6)";
    ctx.fillText(b.label, (b.x0 + b.x1) / 2, VIEW.surfaceY + 30);
  }
  ctx.textAlign = "left";
}

function drawSeabed(ctx, phase, time) {
  const p = PALETTES[phase];
  ctx.fillStyle = p.sand;
  ctx.fillRect(0, VIEW.floorY - 8, VIEW.panelX, VIEW.bottomBar - VIEW.floorY + 8);
  ctx.beginPath();
  ctx.moveTo(0, VIEW.floorY);
  for (let x = 0; x <= VIEW.panelX; x += 40) {
    ctx.lineTo(x, VIEW.floorY - 26 - Math.sin(x * 0.012) * 16 - seeded(x) * 8);
  }
  ctx.lineTo(VIEW.panelX, VIEW.floorY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase === "night" ? "#33506b" : "#5d8a99";
  for (let i = 0; i < 14; i++) {
    const x = 60 + seeded(i + 50) * 920;
    const r = 14 + seeded(i + 80) * 30;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.floorY - 24, r, r * 0.55, 0, Math.PI, 0);
    ctx.fill();
  }
  // A sunken treasure chest half-buried in the deep sand.
  drawChest(ctx, 902, VIEW.floorY - 34, phase);
  drawCoralGarden(ctx, time, phase);
  drawSeaweed(ctx, time);
  for (let i = 0; i < 7; i++) {
    const x = 120 + seeded(i + 300) * 820;
    starfish(ctx, x, VIEW.floorY - 18 - seeded(i + 330) * 12, 9, i % 2 ? "#ff8a65" : "#ba68c8");
  }
}

function drawChest(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.06);
  ctx.fillStyle = phase === "night" ? "#4a3527" : "#795548";
  roundRect(ctx, -30, -14, 60, 30, 5); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -14, 30, 14, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "#3e2723"; ctx.lineWidth = 3;
  roundRect(ctx, -30, -14, 60, 30, 5); ctx.stroke();
  ctx.fillStyle = "#ffd54f";
  ctx.fillRect(-4, -26, 8, 34);
  ctx.beginPath(); ctx.arc(0, -6, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8d6e00";
  ctx.beginPath(); ctx.arc(0, -6, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCoralGarden(ctx, time, phase) {
  const corals = [
    [600, "#ff6f91"], [655, "#ff9f43"], [712, "#f368e0"], [765, "#ff6b6b"],
    [845, "#ee5a6f"], [430, "#ffa502"], [505, "#ff7f50"], [350, "#ff6f91"],
  ];
  for (const [x, color] of corals) {
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    for (let b = 0; b < 6; b++) {
      const sway = Math.sin(time * 1.2 + x + b) * 3;
      ctx.lineWidth = 7 - b * 0.7;
      ctx.beginPath();
      ctx.moveTo(x + (b - 2.5) * 9, VIEW.floorY - 30);
      ctx.quadraticCurveTo(x + (b - 2.5) * 16 + sway, VIEW.floorY - 66,
        x + (b - 2.5) * 22 + sway * 2, VIEW.floorY - 92 - seeded(x + b) * 26);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x + (b - 2.5) * 22 + sway * 2, VIEW.floorY - 92 - seeded(x + b) * 26, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const x of [565, 735, 905, 465]) {
    ctx.fillStyle = phase === "night" ? "#7e57c2" : "#ab47bc";
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI - Math.PI;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 20, VIEW.floorY - 36 + Math.sin(a) * 12, 7, 13, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSeaweed(ctx, time) {
  ctx.strokeStyle = "rgba(27,140,90,0.9)";
  ctx.lineCap = "round";
  for (let i = 0; i < 24; i++) {
    const x = 40 + seeded(i + 500) * 940;
    const h = 60 + seeded(i + 540) * 115;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.floorY - 26);
    ctx.quadraticCurveTo(x + Math.sin(time * 1.4 + i * 2) * 14, VIEW.floorY - 26 - h * 0.55,
      x + Math.sin(time * 1.4 + i * 2 + 1) * 20, VIEW.floorY - 26 - h);
    ctx.stroke();
  }
}

function starfish(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad * 0.7;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function drawSurfaceLine(ctx, phase, time, weather) {
  const chop = weather === "squall" ? 7 : weather === "breeze" ? 4.5 : 3.2;
  ctx.strokeStyle = phase === "night" ? "rgba(160,220,255,0.8)" : "rgba(255,255,255,0.95)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.panelX; x += 14) {
    const y = VIEW.surfaceY + Math.sin(x * 0.045 + time * 2.6) * chop;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const p = PALETTES[phase];
  ctx.fillStyle = phase === "night" ? "rgba(245,243,206,0.5)" : "rgba(255,241,160,0.75)";
  for (let i = 0; i < 26; i++) {
    const x = p.sunX - 70 + seeded(i + 1200) * 140;
    const y = VIEW.surfaceY + 6 + seeded(i + 1300) * 46;
    ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(time * 2.2 + i * 3.1));
    ctx.fillRect(x, y, 12 + seeded(i) * 16, 2.5);
  }
  ctx.globalAlpha = 1;
}

export function drawJettyAndFisher(ctx, phase, time, rodTip, lean) {
  const deckY = VIEW.surfaceY - 8;
  ctx.fillStyle = "#6d4c41";
  for (const x of [36, 118, 200]) ctx.fillRect(x, deckY, 16, 150);
  ctx.fillStyle = "rgba(0,60,80,0.25)";
  for (const x of [36, 118, 200]) ctx.fillRect(x, VIEW.surfaceY + 4, 16, 140);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? "#a9744f" : "#96633f";
    ctx.fillRect(6 + i * 36, deckY - 12, 34, 14);
  }
  ctx.fillStyle = "#7a4e2d";
  ctx.fillRect(0, deckY + 2, VIEW.jettyX + 14, 8);
  // Bucket with a caught fish tail sticking out, crate, lantern post.
  ctx.fillStyle = "#e53935";
  ctx.beginPath();
  ctx.moveTo(52, deckY - 38); ctx.lineTo(88, deckY - 38);
  ctx.lineTo(82, deckY - 12); ctx.lineTo(58, deckY - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b71c1c"; ctx.fillRect(50, deckY - 42, 40, 7);
  ctx.fillStyle = "#4fc3f7";
  ctx.save();
  ctx.translate(70, deckY - 44);
  ctx.rotate(Math.sin(time * 5) * 0.25);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-9, -17); ctx.quadraticCurveTo(0, -11, 9, -17);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#8d6e63"; ctx.fillRect(96, deckY - 40, 42, 28);
  ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 3;
  ctx.strokeRect(96, deckY - 40, 42, 28);
  ctx.beginPath(); ctx.moveTo(96, deckY - 40); ctx.lineTo(138, deckY - 12);
  ctx.moveTo(138, deckY - 40); ctx.lineTo(96, deckY - 12); ctx.stroke();
  if (phase === "dusk" || phase === "night") {
    ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(24, deckY - 12); ctx.lineTo(24, deckY - 108); ctx.stroke();
    const glow = ctx.createRadialGradient(24, deckY - 118, 4, 24, deckY - 118, 78);
    glow.addColorStop(0, "rgba(255,193,7,0.85)");
    glow.addColorStop(1, "rgba(255,193,7,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-58, deckY - 200, 164, 164);
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath(); ctx.arc(24, deckY - 118, 11 + Math.sin(time * 7) * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 3;
    ctx.strokeRect(12, deckY - 134, 24, 32);
  }

  // The fisher: straw hat, teal shirt, leaning into cast or fight.
  const fx = 182, fy = deckY - 12;
  const bob = Math.sin(time * 2.1) * 1.6;
  ctx.save();
  ctx.translate(fx, fy + bob);
  ctx.rotate(lean || 0);
  ctx.strokeStyle = "#37474f"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-13, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(17, -2); ctx.stroke();
  ctx.fillStyle = "#00897b";
  roundRect(ctx, -17, -108, 36, 60, 13); ctx.fill();
  ctx.fillStyle = "#ffb300";
  ctx.fillRect(-17, -66, 36, 8);
  ctx.fillStyle = "#ffcc80";
  ctx.beginPath(); ctx.arc(4, -124, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4c542";
  ctx.beginPath(); ctx.ellipse(4, -136, 31, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -141, 16, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#e53935";
  ctx.fillRect(-12, -140, 32, 5);
  ctx.fillStyle = "#263238";
  ctx.beginPath(); ctx.arc(13, -124, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffcc80"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -94); ctx.lineTo(38, -72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -84); ctx.lineTo(34, -58); ctx.stroke();
  ctx.restore();

  const handX = fx + 38, handY = fy - 70 + bob;
  ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 20);
  ctx.quadraticCurveTo(handX + 70, handY - 78, rodTip.x, rodTip.y);
  ctx.stroke();
  // Rod guides glinting along the blank.
  ctx.fillStyle = "#ffd54f";
  for (const k of [0.45, 0.68, 0.88]) {
    const gx = (1 - k) * (1 - k) * (handX - 26) + 2 * (1 - k) * k * (handX + 70) + k * k * rodTip.x;
    const gy = (1 - k) * (1 - k) * (handY + 20) + 2 * (1 - k) * k * (handY - 78) + k * k * rodTip.y;
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#eceff1";
  ctx.beginPath(); ctx.arc(handX + 4, handY + 10, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#546e7a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(handX + 4, handY + 10, 8, 0, Math.PI * 2); ctx.stroke();
  return { handX, handY };
}

// One painter for every species. angle tilts the whole fish (leaps);
// dir flips it; wiggle drives tail, fins and body sway.
export function drawFish(ctx, sp, x, y, scale, dir, wiggle, alpha, angle) {
  const s = scale * sp.size;
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle * dir);
  ctx.scale(dir * s, s);
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  const tailSwing = Math.sin(wiggle) * 0.34;

  if (sp.shape === "long") {
    ctx.strokeStyle = sp.body; ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      ctx.lineWidth = 26 - i * 2.1;
      const px = -i * 17;
      const py = Math.sin(wiggle - i * 0.85) * 13;
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.lineTo(px - 18, Math.sin(wiggle - (i + 1) * 0.85) * 13); ctx.stroke();
    }
    ctx.fillStyle = sp.body;
    ctx.beginPath(); ctx.ellipse(14, 0, 24, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sp.belly;
    ctx.beginPath(); ctx.ellipse(18, 7, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
    spotsOn(ctx, sp, 90, 15, wiggle);
    eye(ctx, 26, -5, 4.5);
    ctx.strokeStyle = "#263238"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(32, 4, 7, 0.2, 1.7); ctx.stroke();
    ctx.restore();
    return;
  }

  if (sp.shape === "flat") {
    // A manta, not a blob: wide diamond wings that flap, rolled cephalic
    // fins at the mouth, gill slits on the pale belly, a whip tail, and
    // moon-spots glowing along the back.
    const flap = Math.sin(wiggle * 0.8) * 20;
    // Whip tail first, behind the wings.
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-58, 2);
    ctx.quadraticCurveTo(-104, 10 + Math.sin(wiggle) * 10,
      -150, 2 + Math.sin(wiggle + 1) * 17);
    ctx.stroke();
    // Wings: one swept diamond, tips lifted by the flap.
    const grad = ctx.createLinearGradient(0, -52, 0, 40);
    grad.addColorStop(0, sp.body);
    grad.addColorStop(1, sp.fin);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(62, -4);                                   // mouth
    ctx.quadraticCurveTo(28, -34 - flap * 0.4, -18, -52 - flap);  // top wing tip
    ctx.quadraticCurveTo(-34, -26, -62, 0);               // trailing edge
    ctx.quadraticCurveTo(-34, 26, -6, 44 + flap * 0.7);   // bottom wing tip
    ctx.quadraticCurveTo(30, 30, 62, -4);
    ctx.fill();
    ctx.strokeStyle = "rgba(10,24,60,0.55)"; ctx.lineWidth = 2.5;
    ctx.stroke();
    // Pale belly patch with gill slits.
    ctx.fillStyle = sp.belly;
    ctx.beginPath(); ctx.ellipse(16, 8, 34, 15, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(40,53,147,0.65)"; ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(26 - i * 9, 9, 8 - i, 0.5, 2.4);
      ctx.stroke();
    }
    // Cephalic fins rolled at the mouth.
    ctx.fillStyle = sp.body;
    ctx.beginPath(); ctx.ellipse(60, -14, 15, 6.5, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(60, 7, 15, 6.5, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(10,24,60,0.4)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(60, -14, 15, 6.5, -0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(60, 7, 15, 6.5, 0.55, 0, Math.PI * 2); ctx.stroke();
    // Moon-spots glowing on the back.
    ctx.fillStyle = "rgba(190,242,255,0.9)";
    for (let i = 0; i < 14; i++) {
      const sx = -44 + seeded(i * 3 + 5) * 88;
      const sy = -34 + seeded(i * 7 + 2) * 52;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + seeded(i + 11) * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    eye(ctx, 44, -10, 4.2);
    ctx.restore();
    return;
  }

  const marlin = sp.shape === "marlin";
  const shark = sp.shape === "shark";
  const bodyL = marlin ? 66 : shark ? 58 : 46;
  const bodyH = marlin ? 19 : shark ? 21 : 27;

  // Tail: a crescent for marlin and shark, a fan for the reef fish.
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(-bodyL + 4, 0);
  ctx.rotate(tailSwing);
  ctx.beginPath();
  if (marlin || shark) {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-16, -16, -30, -34);
    ctx.quadraticCurveTo(-12, -8, -10, 0);
    ctx.quadraticCurveTo(-12, 8, -30, 30);
    ctx.quadraticCurveTo(-14, 14, 0, 0);
  } else {
    ctx.moveTo(0, 0);
    ctx.lineTo(-31, -25);
    ctx.quadraticCurveTo(-20, 0, -31, 25);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
  // Dorsal fin — the marlin carries a tall sail.
  ctx.beginPath();
  if (marlin) {
    ctx.moveTo(-30, -bodyH + 5);
    ctx.quadraticCurveTo(-8, -bodyH - 30, 24, -bodyH + 2);
    ctx.quadraticCurveTo(0, -bodyH - 10, -30, -bodyH + 5);
  } else {
    ctx.moveTo(-6, -bodyH + 4);
    ctx.quadraticCurveTo(8, -bodyH - (shark ? 30 : 17), 24, -bodyH + 6);
    ctx.closePath();
  }
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -bodyH, 0, bodyH);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-bodyL, 0);
  ctx.quadraticCurveTo(-bodyL * 0.35, -bodyH - 6, bodyL * 0.45, -bodyH * 0.72);
  ctx.quadraticCurveTo(bodyL + 8, -bodyH * 0.25, bodyL + 8, 0);
  ctx.quadraticCurveTo(bodyL + 8, bodyH * 0.3, bodyL * 0.45, bodyH * 0.78);
  ctx.quadraticCurveTo(-bodyL * 0.35, bodyH + 5, -bodyL, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,40,66,0.4)"; ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  if (sp.pattern === "stripes") {
    ctx.fillStyle = sp.fin;
    for (const sx of [-24, -4, 16]) {
      ctx.beginPath();
      ctx.ellipse(sx, 0, 6.5, bodyH + 8, 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "bands") {
    ctx.strokeStyle = marlin ? "rgba(144,202,249,0.9)" : "#10243e";
    ctx.lineWidth = marlin ? 5 : 7;
    for (let i = 0; i < (marlin ? 4 : 1); i++) {
      const bx = -bodyL + 16 + i * 26;
      ctx.beginPath();
      ctx.moveTo(bx, bodyH);
      ctx.quadraticCurveTo(bx + 10, 0, bx + 2, -bodyH);
      ctx.stroke();
    }
    if (!marlin) {
      ctx.beginPath();
      ctx.moveTo(-bodyL + 8, 8);
      ctx.quadraticCurveTo(0, -bodyH - 2, bodyL - 6, -8);
      ctx.stroke();
    }
  } else if (sp.pattern === "spots") {
    spotsOn(ctx, sp, bodyL * 1.7, bodyH * 0.85, 3);
  }
  // Scale shimmer sweeping along the flank.
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  const shimX = Math.sin(wiggle * 0.7) * bodyL * 0.55;
  ctx.beginPath();
  ctx.ellipse(shimX, -bodyH * 0.35, 16, bodyH * 0.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The marlin's bill.
  if (marlin) {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 4.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bodyL + 4, -3);
    ctx.lineTo(bodyL + 46, -6);
    ctx.stroke();
  }
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(14, 8);
  ctx.rotate(0.55 + Math.sin(wiggle * 1.4) * 0.24);
  ctx.beginPath(); ctx.ellipse(0, 12, 8, marlin ? 24 : 17, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(20,40,60,0.4)"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(bodyL * 0.52, 0, bodyH * 0.72, -1.05, 1.05);
  ctx.stroke();
  eye(ctx, bodyL * 0.72, -bodyH * 0.3, marlin ? 2.4 : shark ? 3.4 : 5);
  ctx.strokeStyle = "rgba(20,40,60,0.65)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (shark) ctx.arc(bodyL * 0.86, 7, 11, 0.25, 1.75);
  else if (!marlin) ctx.arc(bodyL + 3, 3, 6, 0.5, 2.2);
  ctx.stroke();
  if (sp.id === "parrot") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(bodyL + 7, 2, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function spotsOn(ctx, sp, width, height, phase) {
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 16; i++) {
    const x = -width / 2 + seeded(i * 3 + sp.id.length) * width;
    const y = -height + seeded(i * 7 + phase) * height * 2;
    ctx.beginPath();
    ctx.arc(x, y, 2.6 + seeded(i + 11) * 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function eye(ctx, x, y, r) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x, y, r + 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10243e";
  ctx.beginPath(); ctx.arc(x + r * 0.3, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x + r * 0.55, y - r * 0.35, r * 0.36, 0, Math.PI * 2); ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function mix(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}
