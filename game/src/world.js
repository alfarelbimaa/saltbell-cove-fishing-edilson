// Saltbell Cove rules: cast, wait, hook, fight, land, sell, upgrade.

import { CREEL_SIZES, DAY_SECONDS, QUOTA_COINS, SPECIES, SPOTS, phaseAt } from "./config.js";
import { clamp } from "./random.js";

export const ROD_TIP = { x: 356, y: 236 };

export function createWorld(rand) {
  return {
    rand,
    mode: "title", // title | aim | charging | flying | waiting | bite | fighting | caught | shop | dayend
    time: 0,
    day: 1,
    dayT: 0.04,
    coins: 40,
    spot: 0,
    gear: { rod: 0, line: 0, lure: 0, creel: 0 },
    creel: [],
    log: [],
    totals: { caught: 0, escaped: 0, snapped: 0, earned: 0, bestKg: 0 },
    aim: 0.62,
    power: 0,
    chargeDir: 1,
    bobber: null,
    hookFish: null,
    biteTimer: 0,
    nibbles: 0,
    waitTimer: 0,
    fight: null,
    lastCatch: null,
    message: "",
    messageTimer: 0,
    wind: 0,
    windTimer: 0,
    fish: [],
    ripples: [],
    bubbles: [],
    splashes: [],
    shopTab: "shop",
    paused: false,
    quotaMet: false,
  };
}

export function creelCapacity(world) {
  return CREEL_SIZES[world.gear.creel];
}

export function creelValue(world) {
  return world.creel.reduce((sum, c) => sum + c.coins, 0);
}

export function say(world, text, seconds = 2.6) {
  world.message = text;
  world.messageTimer = seconds;
}

export function spawnAmbientFish(world) {
  const spot = SPOTS[world.spot];
  world.fish = [];
  for (let i = 0; i < 9; i++) {
    const id = world.rand.pick(spot.pool);
    world.fish.push({
      id,
      x: world.rand.range(420, 1240),
      y: world.rand.range(440, 665),
      dir: world.rand.chance(0.5) ? 1 : -1,
      speed: world.rand.range(14, 38),
      size: world.rand.range(0.55, 1.25),
      wobble: world.rand.range(0, Math.PI * 2),
      curious: 0,
    });
  }
}

export function startDay(world) {
  world.dayT = 0.04;
  world.quotaMet = false;
  world.mode = "aim";
  world.bobber = null;
  world.fight = null;
  spawnAmbientFish(world);
  say(world, `Day ${world.day} — earn ${QUOTA_COINS} coins before dusk. The bell is listening.`, 4);
}

export function setSpot(world, index) {
  if (index === world.spot) return false;
  if (["flying", "waiting", "bite", "fighting"].includes(world.mode)) return false;
  world.spot = index;
  spawnAmbientFish(world);
  say(world, `${SPOTS[index].name} · ${SPOTS[index].depth}. ${SPOTS[index].blurb}`);
  return true;
}

export function beginCharge(world) {
  if (world.mode !== "aim") return false;
  if (world.creel.length >= creelCapacity(world)) {
    say(world, "Creel is full — press B to sell at the dock shop.");
    return false;
  }
  world.mode = "charging";
  world.power = 0;
  world.chargeDir = 1;
  return true;
}

export function releaseCast(world) {
  if (world.mode !== "charging") return null;
  const reach = 0.55 + world.gear.rod * 0.16;
  const distance = (240 + world.power * 620) * reach;
  const targetX = clamp(ROD_TIP.x + distance * (0.55 + world.aim * 0.55) + world.wind * 46, 430, 1245);
  world.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y, tx: targetX, ty: 402,
    t: 0, dur: 0.55 + world.power * 0.45, dip: 0,
  };
  world.mode = "flying";
  return world.bobber;
}

function rollSpecies(world) {
  const spot = SPOTS[world.spot];
  const lureBoost = world.gear.lure * 0.09;
  const phase = phaseAt(world.dayT);
  let id = world.rand.pick(spot.pool);
  // Better lures and golden light tempt the pool's rarer end.
  if (world.rand.chance(lureBoost + (phase.name === "Golden hour" ? 0.12 : 0))) {
    const rare = spot.pool.filter((p) => ["rare", "legendary"].includes(SPECIES[p].rarity.toLowerCase()));
    if (rare.length) id = world.rand.pick(rare);
  }
  if (world.spot === 2 && world.dayT > 0.8 && world.rand.chance(0.07 + lureBoost)) id = "marlin";
  const spec = SPECIES[id];
  const kg = Math.round(world.rand.range(spec.kg[0], spec.kg[1]) * 100) / 100;
  const sizeFrac = (kg - spec.kg[0]) / Math.max(0.01, spec.kg[1] - spec.kg[0]);
  const coins = Math.max(2, Math.round(spec.coins * (0.65 + sizeFrac * 0.9)));
  return { id, ...spec, kg, coins, lengthCm: Math.round(12 + Math.sqrt(kg) * 26) };
}

export function landBobber(world) {
  world.mode = "waiting";
  world.nibbles = 0;
  const phase = phaseAt(world.dayT);
  const lureRate = 1 + world.gear.lure * 0.28;
  world.waitTimer = world.rand.range(2.2, 6.5) / (phase.bite * lureRate);
  world.ripples.push({ x: world.bobber.x, y: 404, r: 6, alpha: 0.9 });
  for (let i = 0; i < 14; i++) {
    world.splashes.push({
      x: world.bobber.x + world.rand.range(-8, 8), y: 400,
      vx: world.rand.range(-45, 45), vy: world.rand.range(-150, -45), life: 0.55,
    });
  }
  const visitor = world.fish[0];
  if (visitor) visitor.curious = 1;
}

export function updateWaiting(world, dt) {
  world.waitTimer -= dt;
  if (world.bobber) world.bobber.dip = Math.max(0, world.bobber.dip - dt * 3);
  if (world.waitTimer > 0) return null;
  if (world.nibbles < world.rand.int(1, 3)) {
    world.nibbles += 1;
    if (world.bobber) world.bobber.dip = 1;
    world.ripples.push({ x: world.bobber.x, y: 404, r: 4, alpha: 0.7 });
    world.waitTimer = world.rand.range(0.7, 1.8);
    return "nibble";
  }
  world.hookFish = rollSpecies(world);
  world.mode = "bite";
  world.biteTimer = Math.max(0.55, 1.05 - world.hookFish.fight * 0.22);
  if (world.bobber) world.bobber.dip = 2.2;
  return "bite";
}

export function tryHook(world) {
  if (world.mode === "waiting") {
    world.mode = "aim";
    world.bobber = null;
    say(world, "Too soon — that was only a nibble. The cove giggles.");
    return "early";
  }
  if (world.mode !== "bite") return null;
  const fish = world.hookFish;
  world.mode = "fighting";
  world.fight = {
    fish,
    distance: clamp((world.bobber.x - 360) / 7.5, 18, 95),
    tension: 0.35,
    stamina: 1,
    runTimer: world.rand.range(1.2, 2.4),
    running: 0,
    jump: 0,
    x: world.bobber.x,
    y: 470,
    reelTick: 0,
  };
  return "hooked";
}

export function missBite(world) {
  world.mode = "aim";
  world.bobber = null;
  world.hookFish = null;
  world.totals.escaped += 1;
  say(world, "It spat the hook. Watch for the bell-ring bite, then strike.");
}

export function updateFight(world, dt, reeling) {
  const f = world.fight;
  if (!f) return null;
  const strength = f.fish.fight;
  f.runTimer -= dt;
  if (f.runTimer <= 0) {
    f.running = world.rand.range(0.7, 1.5) * strength;
    f.runTimer = world.rand.range(1.4, 3.0) / Math.max(0.5, strength);
    if (world.rand.chance(0.4)) f.jump = 1;
  }
  const running = f.running > 0;
  if (running) f.running -= dt;
  f.jump = Math.max(0, f.jump - dt * 1.6);

  const lineCap = 1 + world.gear.line * 0.22;
  if (reeling) {
    f.tension += dt * (running ? 0.85 * strength : 0.38) / lineCap;
    f.distance -= dt * (running ? 2.6 : 13.5) * (0.8 + world.gear.rod * 0.12);
    f.stamina -= dt * 0.07 * (running ? 1.7 : 1);
    f.reelTick -= dt;
  } else {
    f.tension -= dt * 0.55;
    f.distance += dt * (running ? 7.2 * strength : 1.4);
    f.stamina += dt * 0.012;
  }
  f.tension = clamp(f.tension, 0, 1.25);
  f.stamina = clamp(f.stamina, 0, 1);
  f.distance = clamp(f.distance, 0, 130);
  f.x = 360 + f.distance * 7.5;
  f.y = 470 + Math.sin(world.time * 3.1) * 26 - f.jump * 95;

  if (f.tension >= 1) {
    world.totals.snapped += 1;
    world.mode = "aim";
    world.fight = null;
    world.bobber = null;
    say(world, "Snap! Ease off while it runs — red tension breaks line.");
    return "snapped";
  }
  if (f.distance >= 128) {
    world.totals.escaped += 1;
    world.mode = "aim";
    world.fight = null;
    world.bobber = null;
    say(world, "It reached the channel and was gone. Reel between runs.");
    return "escaped";
  }
  if (f.distance <= 1.5 || f.stamina <= 0) return landFish(world);
  return running ? "running" : "calm";
}

export function landFish(world) {
  const fish = world.fight.fish;
  const entry = {
    id: fish.id, name: fish.name, rarity: fish.rarity,
    kg: fish.kg, lengthCm: fish.lengthCm, coins: fish.coins,
    spot: SPOTS[world.spot].name, day: world.day,
    phase: phaseAt(world.dayT).name, note: fish.note,
    body: fish.body, fin: fish.fin, stripe: fish.stripe,
  };
  world.creel.push(entry);
  world.log.unshift(entry);
  world.totals.caught += 1;
  world.totals.bestKg = Math.max(world.totals.bestKg, fish.kg);
  world.lastCatch = entry;
  world.mode = "caught";
  world.fight = null;
  world.bobber = null;
  return "caught";
}

export function sellCreel(world) {
  const value = creelValue(world);
  if (value <= 0) return 0;
  world.coins += value;
  world.totals.earned += value;
  world.creel = [];
  if (world.totals.earned >= QUOTA_COINS * world.day) world.quotaMet = true;
  return value;
}

export function buyGear(world, gear) {
  const level = world.gear[gear.id];
  if (level >= gear.levels.length - 1) return "maxed";
  const cost = gear.costs[level + 1];
  if (world.coins < cost) return "poor";
  world.coins -= cost;
  world.gear[gear.id] += 1;
  return "bought";
}

export function updateAmbient(world, dt) {
  world.time += dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  world.windTimer -= dt;
  if (world.windTimer <= 0) {
    world.wind = world.rand.range(-1, 1);
    world.windTimer = world.rand.range(6, 14);
  }
  if (!["title", "shop", "dayend"].includes(world.mode) && !world.paused) {
    world.dayT += dt / DAY_SECONDS;
    if (world.dayT >= 1) {
      world.dayT = 1;
      world.mode = "dayend";
      return "dayend";
    }
  }
  for (const fish of world.fish) {
    const target = world.bobber && fish.curious ? world.bobber.x : null;
    if (target !== null && world.mode === "waiting") {
      fish.x += clamp(target - fish.x, -1, 1) * dt * 55;
      fish.y += clamp(452 - fish.y, -1, 1) * dt * 30;
      fish.dir = target >= fish.x ? 1 : -1;
    } else {
      fish.x += fish.dir * fish.speed * dt;
      fish.y += Math.sin(world.time * 1.4 + fish.wobble) * dt * 9;
      if (fish.x > 1260) fish.dir = -1;
      if (fish.x < 400) fish.dir = 1;
    }
    fish.y = clamp(fish.y, 432, 678);
  }
  world.ripples = world.ripples.filter((r) => (r.r += dt * 34) < 90 && (r.alpha -= dt * 0.55) > 0);
  world.splashes = world.splashes.filter((s) => {
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt; s.life -= dt;
    return s.life > 0;
  });
  if (world.rand.chance(dt * 2.2)) {
    world.bubbles.push({ x: world.rand.range(430, 1240), y: 690, r: world.rand.range(2, 5), speed: world.rand.range(18, 42) });
  }
  world.bubbles = world.bubbles.filter((b) => (b.y -= b.speed * dt) > 408);
  return null;
}
