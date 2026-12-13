// Painting the lagoon: a bright clearwater cutaway. Sky and jetty above
// the surface line, then the whole water column open to view — depth
// bands, coral, weed and every fish drawn as its own species, so a
// screenshot reads as fishing at a glance.

export const VIEW = {
  w: 1280, h: 800,
  topBar: 56, bottomBar: 736,
  panelX: 1012,
  surfaceY: 252,
  floorY: 724,
  jettyX: 238,
};

export const PALETTES = {
  dawn:  { skyTop: "#7ec8e3", skyLow: "#ffe3b3", sun: "#ffb74d", sunX: 820, sunY: 150,
           waterTop: "#39c2c9", waterDeep: "#0b6e8c", sand: "#f2d492", ray: 0.16 },
  noon:  { skyTop: "#3fa9e0", skyLow: "#c9f2ff", sun: "#fff59d", sunX: 700, sunY: 92,
           waterTop: "#2fd4c4", waterDeep: "#0877a6", sand: "#f7e3a1", ray: 0.22 },
  dusk:  { skyTop: "#5e548e", skyLow: "#ff9e6b", sun: "#ff7043", sunX: 880, sunY: 205,
           waterTop: "#2a9db8", waterDeep: "#0a4d73", sand: "#e8c98a", ray: 0.1 },
  night: { skyTop: "#0d1b3e", skyLow: "#274b73", sun: "#f5f3ce", sunX: 850, sunY: 110,
           waterTop: "#14607f", waterDeep: "#04263f", sand: "#b8a678", ray: 0.05 },
};

function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function drawSky(ctx, phase, time) {
  const p = PALETTES[phase];
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.surfaceY);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(1, p.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.panelX, VIEW.surfaceY);

  if (phase === "night") {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 90; i++) {
      const x = seeded(i) * VIEW.panelX, y = 60 + seeded(i + 200) * 150;
      ctx.globalAlpha = 0.35 + seeded(i + 400) * 0.65;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon with a soft halo.
  const halo = ctx.createRadialGradient(p.sunX, p.sunY, 8, p.sunX, p.sunY, 130);
  halo.addColorStop(0, phase === "night" ? "rgba(245,243,206,0.5)" : "rgba(255,213,79,0.55)");
  halo.addColorStop(1, "rgba(255,213,79,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(p.sunX - 140, p.sunY - 140, 280, 280);
  ctx.fillStyle = p.sun;
  ctx.beginPath();
  ctx.arc(p.sunX, p.sunY, phase === "night" ? 26 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (phase === "night") {
    ctx.fillStyle = p.skyTop;
    ctx.beginPath(); ctx.arc(p.sunX + 14, p.sunY - 8, 22, 0, Math.PI * 2); ctx.fill();
  }

  // Drifting clouds and distant headland.
  ctx.fillStyle = phase === "night" ? "rgba(20,40,80,0.85)" : "rgba(255,255,255,0.92)";
  for (let i = 0; i < 5; i++) {
    const cx = ((seeded(i + 9) * 1100 + time * (4 + i)) % 1150) - 60;
    const cy = 84 + seeded(i + 30) * 90;
    cloud(ctx, cx, cy, 34 + seeded(i + 60) * 30);
  }
  ctx.fillStyle = phase === "night" ? "#12294d" : "#2e7d6b";
  ctx.beginPath();
  ctx.moveTo(760, VIEW.surfaceY);
  ctx.quadraticCurveTo(880, 168, 1012, 214);
  ctx.lineTo(1012, VIEW.surfaceY);
  ctx.closePath(); ctx.fill();
  // Palm silhouettes on the headland.
  ctx.strokeStyle = phase === "night" ? "#0a1c38" : "#1b5e4b";
  ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const [px, py, s] of [[905, 196, 1], [958, 208, 0.8], [852, 208, 0.7]]) {
    palm(ctx, px, py, s, time);
  }
  // Gulls.
  ctx.strokeStyle = phase === "night" ? "rgba(200,220,255,0.5)" : "rgba(38,70,90,0.75)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const gx = 380 + i * 130 + Math.sin(time * 0.4 + i * 2) * 26;
    const gy = 108 + i * 22 + Math.cos(time * 0.9 + i) * 6;
    const flap = Math.sin(time * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 13, gy + flap);
    ctx.stroke();
  }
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

export function drawWater(ctx, phase, time, spotId) {
  const p = PALETTES[phase];
  const g = ctx.createLinearGradient(0, VIEW.surfaceY, 0, VIEW.floorY);
  g.addColorStop(0, p.waterTop);
  g.addColorStop(0.55, mix(p.waterTop, p.waterDeep, 0.55));
  g.addColorStop(1, p.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.surfaceY, VIEW.panelX, VIEW.floorY - VIEW.surfaceY);

  // Sun rays slanting through clear water.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, VIEW.surfaceY, VIEW.panelX, VIEW.floorY - VIEW.surfaceY);
  ctx.clip();
  ctx.fillStyle = `rgba(255,255,220,${p.ray})`;
  for (let i = 0; i < 6; i++) {
    const rx = 180 + i * 150 + Math.sin(time * 0.35 + i * 1.9) * 22;
    ctx.beginPath();
    ctx.moveTo(rx, VIEW.surfaceY);
    ctx.lineTo(rx + 46, VIEW.surfaceY);
    ctx.lineTo(rx + 150, VIEW.floorY);
    ctx.lineTo(rx + 40, VIEW.floorY);
    ctx.closePath(); ctx.fill();
  }
  // Caustic sparkles.
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 60; i++) {
    const x = seeded(i + 700) * VIEW.panelX;
    const y = VIEW.surfaceY + 30 + seeded(i + 900) * 400;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.6 + i * 2.3));
    ctx.globalAlpha = tw * (phase === "night" ? 0.25 : 0.8);
    ctx.fillRect(x, y, 9, 2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawDepthBands(ctx, spotId);
  drawSeabed(ctx, phase, time);
  drawSurfaceLine(ctx, phase, time);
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
  // Rocks.
  ctx.fillStyle = phase === "night" ? "#33506b" : "#5d8a99";
  for (let i = 0; i < 14; i++) {
    const x = 60 + seeded(i + 50) * 920;
    const r = 14 + seeded(i + 80) * 30;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.floorY - 24, r, r * 0.55, 0, Math.PI, 0);
    ctx.fill();
  }
  drawCoralGarden(ctx, time, phase);
  drawSeaweed(ctx, time);
  // Starfish and shells on the sand.
  for (let i = 0; i < 7; i++) {
    const x = 120 + seeded(i + 300) * 820;
    starfish(ctx, x, VIEW.floorY - 18 - seeded(i + 330) * 12, 9, i % 2 ? "#ff8a65" : "#ba68c8");
  }
}

function drawCoralGarden(ctx, time, phase) {
  const corals = [
    [600, "#ff6f91"], [655, "#ff9f43"], [712, "#f368e0"], [765, "#ff6b6b"],
    [845, "#ee5a6f"], [430, "#ffa502"], [505, "#ff7f50"],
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
  // Anemone puffs.
  for (const x of [565, 735, 905]) {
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
  for (let i = 0; i < 22; i++) {
    const x = 40 + seeded(i + 500) * 940;
    const h = 60 + seeded(i + 540) * 110;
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

function drawSurfaceLine(ctx, phase, time) {
  ctx.strokeStyle = phase === "night" ? "rgba(160,220,255,0.8)" : "rgba(255,255,255,0.95)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.panelX; x += 14) {
    const y = VIEW.surfaceY + Math.sin(x * 0.045 + time * 2.6) * 3.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Glitter path under the sun or moon.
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
  // Pilings down into the water.
  ctx.fillStyle = "#6d4c41";
  for (const x of [36, 118, 200]) ctx.fillRect(x, deckY, 16, 150);
  ctx.fillStyle = "rgba(0,60,80,0.25)";
  for (const x of [36, 118, 200]) ctx.fillRect(x, VIEW.surfaceY + 4, 16, 140);
  // Planks.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? "#a9744f" : "#96633f";
    ctx.fillRect(6 + i * 36, deckY - 12, 34, 14);
  }
  ctx.fillStyle = "#7a4e2d";
  ctx.fillRect(0, deckY + 2, VIEW.jettyX + 14, 8);
  // Bucket, crate and lantern post.
  ctx.fillStyle = "#e53935";
  ctx.beginPath();
  ctx.moveTo(52, deckY - 38); ctx.lineTo(88, deckY - 38);
  ctx.lineTo(82, deckY - 12); ctx.lineTo(58, deckY - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b71c1c"; ctx.fillRect(50, deckY - 42, 40, 7);
  ctx.fillStyle = "#8d6e63"; ctx.fillRect(96, deckY - 40, 42, 28);
  ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 3;
  ctx.strokeRect(96, deckY - 40, 42, 28);
  ctx.beginPath(); ctx.moveTo(96, deckY - 40); ctx.lineTo(138, deckY - 12);
  ctx.moveTo(138, deckY - 40); ctx.lineTo(96, deckY - 12); ctx.stroke();
  if (phase === "dusk" || phase === "night") {
    ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(24, deckY - 12); ctx.lineTo(24, deckY - 108); ctx.stroke();
    const glow = ctx.createRadialGradient(24, deckY - 118, 4, 24, deckY - 118, 74);
    glow.addColorStop(0, "rgba(255,193,7,0.85)");
    glow.addColorStop(1, "rgba(255,193,7,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-56, deckY - 198, 160, 160);
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath(); ctx.arc(24, deckY - 118, 11 + Math.sin(time * 7) * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 3;
    ctx.strokeRect(12, deckY - 134, 24, 32);
  }

  // The fisher: straw hat, teal shirt, leaning into the cast or the fight.
  const fx = 182, fy = deckY - 12;
  const bob = Math.sin(time * 2.1) * 1.6;
  const tilt = lean || 0;
  ctx.save();
  ctx.translate(fx, fy + bob);
  ctx.rotate(tilt);
  ctx.strokeStyle = "#37474f"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-13, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(17, -2); ctx.stroke();
  ctx.fillStyle = "#00897b";
  roundRect(ctx, -17, -108, 36, 60, 13); ctx.fill();
  ctx.fillStyle = "#ffcc80";
  ctx.beginPath(); ctx.arc(4, -124, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4c542";
  ctx.beginPath(); ctx.ellipse(4, -136, 30, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -141, 16, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#263238";
  ctx.beginPath(); ctx.arc(13, -124, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffcc80"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -94); ctx.lineTo(38, -72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -84); ctx.lineTo(34, -58); ctx.stroke();
  ctx.restore();

  // Rod from hands to tip, bent by lean.
  const handX = fx + 38, handY = fy - 70 + bob;
  ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 20);
  ctx.quadraticCurveTo(handX + 70, handY - 78, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.fillStyle = "#eceff1";
  ctx.beginPath(); ctx.arc(handX + 4, handY + 10, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#546e7a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(handX + 4, handY + 10, 8, 0, Math.PI * 2); ctx.stroke();
  return { handX, handY };
}

export function drawFish(ctx, sp, x, y, scale, dir, wiggle, alpha) {
  const s = scale * sp.size;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  const tailSwing = Math.sin(wiggle) * 0.32;

  if (sp.shape === "long") {
    // Moray eel: a ribbon body with a dorsal fin and a blunt head.
    ctx.strokeStyle = sp.body; ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      ctx.lineWidth = 26 - i * 2.1;
      const px = -i * 17;
      const py = Math.sin(wiggle - i * 0.85) * 13;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 18, Math.sin(wiggle - (i + 1) * 0.85) * 13); ctx.stroke();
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
    // Moon ray: wide wings that flap, a whip tail, pale spots.
    const flap = Math.sin(wiggle * 0.8) * 16;
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.moveTo(52, -2);
    ctx.quadraticCurveTo(16, -30 - flap, -30, -42 - flap);
    ctx.quadraticCurveTo(-52, -20, -46, 2);
    ctx.quadraticCurveTo(-30, 26, 8, 30);
    ctx.quadraticCurveTo(38, 26, 52, -2);
    ctx.fill();
    ctx.fillStyle = sp.belly;
    ctx.beginPath(); ctx.ellipse(10, 8, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
    // Two horn-like head lobes and eyes on top, so it reads as a ray.
    ctx.fillStyle = sp.body;
    ctx.beginPath(); ctx.ellipse(48, -12, 13, 7, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(48, 8, 13, 7, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-42, 4);
    ctx.quadraticCurveTo(-86, 12 + Math.sin(wiggle) * 9, -128, 4 + Math.sin(wiggle + 1) * 14);
    ctx.stroke();
    spotsOn(ctx, sp, 70, 20, 0);
    eye(ctx, 34, -6, 4);
    ctx.restore();
    return;
  }

  // Round and shark bodies: tail, fins, body, pattern, gill, eye.
  const bodyL = sp.shape === "shark" ? 58 : 46;
  const bodyH = sp.shape === "shark" ? 21 : 27;
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(-bodyL + 4, 0);
  ctx.rotate(tailSwing);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-30, -24);
  ctx.quadraticCurveTo(-20, 0, -30, 24);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-6, -bodyH + 4);
  ctx.quadraticCurveTo(8, -bodyH - (sp.shape === "shark" ? 30 : 17), 24, -bodyH + 6);
  ctx.closePath(); ctx.fill();
  // Body.
  const grad = ctx.createLinearGradient(0, -bodyH, 0, bodyH);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.72, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-bodyL, 0);
  ctx.quadraticCurveTo(-bodyL * 0.35, -bodyH - 6, bodyL * 0.45, -bodyH * 0.72);
  ctx.quadraticCurveTo(bodyL + 8, -bodyH * 0.25, bodyL + 8, 0);
  ctx.quadraticCurveTo(bodyL + 8, bodyH * 0.3, bodyL * 0.45, bodyH * 0.78);
  ctx.quadraticCurveTo(-bodyL * 0.35, bodyH + 5, -bodyL, 0);
  ctx.fill();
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
    ctx.strokeStyle = "#10243e"; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-bodyL + 8, 8);
    ctx.quadraticCurveTo(0, -bodyH - 2, bodyL - 6, -8);
    ctx.stroke();
  } else if (sp.pattern === "spots") {
    spotsOn(ctx, sp, bodyL * 1.7, bodyH * 0.85, 3);
  }
  ctx.restore();
  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(14, 8);
  ctx.rotate(0.55 + Math.sin(wiggle * 1.4) * 0.22);
  ctx.beginPath(); ctx.ellipse(0, 12, 8, 17, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(20,40,60,0.4)"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(bodyL * 0.52, 0, bodyH * 0.72, -1.05, 1.05);
  ctx.stroke();
  eye(ctx, bodyL * 0.72, -bodyH * 0.3, sp.shape === "shark" ? 3.6 : 5);
  ctx.strokeStyle = "rgba(20,40,60,0.65)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (sp.shape === "shark") ctx.arc(bodyL * 0.86, 7, 11, 0.25, 1.75);
  else ctx.arc(bodyL + 3, 3, 6, 0.5, 2.2);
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
