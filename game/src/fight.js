// The fight: a hooked fish runs, surges and tires. Hold to reel and the
// tension climbs; ease off during a surge or the line snaps. Reading the
// fish beats mashing — the meter, the warning and the splash all agree.

export function createFight(species, kg, rod, rand) {
  const heft = kg / species.kg[1];               // 0..1 within the species
  return {
    species,
    kg,
    distance: 0.82 + rand() * 0.18,              // 1 = far out, 0 = at the jetty
    tension: 18,
    tensionCap: rod.tensionCap,
    stamina: 1,                                  // drains in the green zone
    staminaMax: 1,
    strength: species.strength * (0.75 + heft * 0.6),
    surgeTimer: 2.2 + rand() * 2.4,
    surge: 0,                                    // seconds of surge left
    surgeWarn: 0,                                // telegraph before the run
    thrash: rand() * Math.PI * 2,
    overRed: 0,                                  // time spent past the cap
    state: "fighting",                           // fighting | caught | snapped | escaped
    message: `Fish on — a ${species.name}! Hold SPACE to reel, ease off on the surge!`,
  };
}

export function tensionZone(fight) {
  const t = fight.tension / fight.tensionCap;
  if (t < 0.55) return "green";
  if (t < 0.82) return "amber";
  return "red";
}

// Advance the fight. reeling is whether the player holds the reel input.
export function stepFight(fight, reeling, dt, rand) {
  if (fight.state !== "fighting") return fight;
  fight.thrash += dt * (4 + fight.strength * 3);

  // Surge cycle: a readable telegraph, then the fish runs hard.
  fight.surgeTimer -= dt;
  if (fight.surgeTimer <= 0 && fight.surge <= 0 && fight.surgeWarn <= 0) {
    fight.surgeWarn = 0.55;
    fight.message = "It is turning — SURGE coming, let go!";
  }
  if (fight.surgeWarn > 0) {
    fight.surgeWarn -= dt;
    if (fight.surgeWarn <= 0) {
      fight.surge = 0.9 + rand() * 0.7;
      fight.surgeTimer = 2.6 + rand() * 2.8 - Math.min(1, fight.strength * 0.3);
    }
  }
  const surging = fight.surge > 0;
  if (surging) fight.surge -= dt;

  const tired = 1.25 - fight.stamina;            // a tired fish pulls less
  if (reeling) {
    const gain = (16 + fight.strength * 13 * tired) * (surging ? 2.1 : 1);
    fight.tension += gain * dt;
    const pull = (0.16 + fight.stamina * 0.05) * (surging ? 0.25 : 1);
    fight.distance -= pull * dt * (fight.tension > fight.tensionCap * 0.9 ? 0.4 : 1);
  } else {
    fight.tension -= 34 * dt;
    if (surging) fight.distance += 0.13 * fight.strength * dt;
    else fight.distance += 0.012 * dt;           // it drifts back a little
  }
  if (surging && !reeling) fight.tension += 7 * fight.strength * dt;

  // Stamina only drains while the line is loaded but safe: the green zone.
  const zone = tensionZone(fight);
  if (reeling && zone === "green") fight.stamina -= dt * 0.055;
  if (reeling && zone === "amber") fight.stamina -= dt * 0.03;
  if (!reeling && !surging) fight.stamina += dt * 0.012; // it recovers slowly
  fight.stamina = Math.max(0.12, Math.min(1, fight.stamina));

  fight.tension = Math.max(0, fight.tension);
  fight.distance = Math.max(0, Math.min(1.12, fight.distance));

  if (fight.tension >= fight.tensionCap) {
    fight.overRed += dt;
    fight.message = "LINE SCREAMING — LET GO!";
    if (fight.overRed > 0.45) {
      fight.state = "snapped";
      fight.message = "The line snapped! It was too much tension.";
      return fight;
    }
  } else {
    fight.overRed = Math.max(0, fight.overRed - dt * 2);
  }

  if (fight.distance <= 0.02) {
    fight.state = "caught";
    fight.message = "Landed it!";
  } else if (fight.distance >= 1.1 && fight.stamina > 0.9) {
    fight.state = "escaped";
    fight.message = "It shook the hook and vanished into the reef.";
  } else if (!surging && fight.surgeWarn <= 0) {
    fight.message = reeling
      ? (zone === "red" ? "Too tight — ease off a breath!" : "Reeling… keep it in the green.")
      : `Hold SPACE to reel the ${fight.species.name} in — watch for the surge!`;
  }
  return fight;
}

export function fightFishPosition(fight, lureX, surfaceY, floorY, time) {
  // The fish hangs on the line between the cast point and the jetty,
  // rising toward the surface as it comes in, thrashing side to side.
  const x = 240 + (lureX - 240) * fight.distance
    + Math.sin(fight.thrash) * 16 * fight.distance;
  const depth = 0.25 + fight.distance * 0.5;
  const y = surfaceY + (floorY - surfaceY) * depth
    + Math.sin(time * 3 + fight.thrash) * 10;
  return { x, y };
}
