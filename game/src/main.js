// Saltbell Cove entry point: input, the frame loop and staged screenshots.

import { GEAR } from "./config.js";
import { makeRandom, clamp } from "./random.js";
import {
  ROD_TIP, beginCharge, buyGear, createWorld, landBobber, missBite,
  releaseCast, sellCreel, setSpot, spawnAmbientFish, startDay, tryHook,
  updateAmbient, updateFight, updateWaiting,
} from "./world.js";
import { buttons, drawScene } from "./render.js";
import { isMuted, setMuted, sfx, startAmbience } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261213);
const world = createWorld(makeRandom(seed));
spawnAmbientFish(world);

const held = { action: false, left: false, right: false };
let reelClickTimer = 0;
let strainTimer = 0;

function pressAction() {
  startAmbience();
  if (world.mode === "title") { startDay(world); sfx.bell(); return; }
  if (world.mode === "caught") { world.mode = "aim"; return; }
  if (world.mode === "aim") { if (beginCharge(world)) sfx.castCharge(); return; }
  if (world.mode === "waiting" || world.mode === "bite") {
    const result = tryHook(world);
    if (result === "hooked") sfx.hook();
    if (result === "early") sfx.escape();
  }
}

function releaseAction() {
  if (world.mode === "charging") {
    releaseCast(world);
    sfx.castRelease();
  }
}

function toggleShop() {
  if (world.mode === "shop") { world.mode = "aim"; return; }
  if (["aim", "caught", "dayend"].includes(world.mode)) world.mode = "shop";
}

function handleButton(id) {
  startAmbience();
  if (id === "start") { startDay(world); sfx.bell(); }
  else if (id === "again") world.mode = "aim";
  else if (id === "shop") toggleShop();
  else if (id === "close-shop") world.mode = "aim";
  else if (id === "tab:shop") world.shopTab = "shop";
  else if (id === "tab:log") world.shopTab = "log";
  else if (id === "sell") { if (sellCreel(world) > 0) sfx.coin(); }
  else if (id === "next-day") { world.day += 1; startDay(world); sfx.bell(); }
  else if (id.startsWith("spot:")) setSpot(world, Number(id.slice(5)));
  else if (id.startsWith("buy:")) {
    const gear = GEAR.find((g) => g.id === id.slice(4));
    const result = buyGear(world, gear);
    if (result === "bought") sfx.buy(); else sfx.denied();
  }
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === " " || key === "enter") { event.preventDefault(); held.action = true; pressAction(); }
  else if (key === "a" || key === "arrowleft") held.left = true;
  else if (key === "d" || key === "arrowright") held.right = true;
  else if (key === "1" || key === "2" || key === "3") setSpot(world, Number(key) - 1);
  else if (key === "b" || key === "tab") { event.preventDefault(); toggleShop(); }
  else if (key === "l") {
    if (world.mode !== "shop") toggleShop();
    world.shopTab = world.shopTab === "log" ? "shop" : "log";
  }
  else if (key === "p") world.paused = !world.paused;
  else if (key === "m") setMuted(!isMuted());
  else if (key === "r" && world.mode !== "title") startDay(world);
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key === " " || key === "enter") { held.action = false; releaseAction(); }
  else if (key === "a" || key === "arrowleft") held.left = false;
  else if (key === "d" || key === "arrowright") held.right = false;
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  const hit = [...buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { handleButton(hit.id); return; }
  held.action = true;
  pressAction();
});
canvas.addEventListener("pointerup", () => { held.action = false; releaseAction(); });
canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  if (world.mode === "aim" || world.mode === "charging") {
    world.aim = clamp((p.x - 430) / 760, 0, 1);
  }
});

function step(dt) {
  if (world.paused) return;
  const ambient = updateAmbient(world, dt);
  if (ambient === "dayend") sfx.bell();
  if (held.left) world.aim = clamp(world.aim - dt * 0.9, 0, 1);
  if (held.right) world.aim = clamp(world.aim + dt * 0.9, 0, 1);

  if (world.mode === "charging") {
    world.power += world.chargeDir * dt * 1.15;
    if (world.power >= 1) { world.power = 1; world.chargeDir = -1; }
    if (world.power <= 0) { world.power = 0; world.chargeDir = 1; }
  } else if (world.mode === "flying" && world.bobber) {
    const b = world.bobber;
    b.t += dt / b.dur;
    const t = clamp(b.t, 0, 1);
    b.x = ROD_TIP.x + (b.tx - ROD_TIP.x) * t;
    b.y = ROD_TIP.y + (b.ty - ROD_TIP.y) * t - Math.sin(t * Math.PI) * 150;
    if (b.t >= 1) { b.y = b.ty; landBobber(world); sfx.splash(); }
  } else if (world.mode === "waiting") {
    const event = updateWaiting(world, dt);
    if (event === "nibble") sfx.nibble();
    if (event === "bite") sfx.bite();
  } else if (world.mode === "bite") {
    world.biteTimer -= dt;
    if (world.bobber) world.bobber.dip = 2.2;
    if (world.biteTimer <= 0) { missBite(world); sfx.escape(); }
  } else if (world.mode === "fighting") {
    const result = updateFight(world, dt, held.action);
    if (held.action && world.fight) {
      reelClickTimer -= dt;
      if (reelClickTimer <= 0) { sfx.reelClick(); reelClickTimer = 0.09; }
      if (world.fight.tension > 0.8) {
        strainTimer -= dt;
        if (strainTimer <= 0) { sfx.strain(); strainTimer = 0.28; }
      }
    }
    if (result === "caught") sfx.catchFish();
    if (result === "snapped") sfx.snap();
    if (result === "escaped") sfx.escape();
  }
}

// Staged positions for screenshots: the game's own state, set up honestly
// through the same fields play produces, so each shot is a real render.
function stageShot(name) {
  const entry = (id, name2, rarity, kg, coins, body, fin, stripe, note) => ({
    id, name: name2, rarity, kg, lengthCm: Math.round(12 + Math.sqrt(kg) * 26),
    coins, spot: "Kelp Garden", day: 1, phase: "Golden hour", note, body, fin, stripe,
  });
  const koi = entry("koi", "Moon Koi", "Rare", 3.84, 118, "#f2e8d8", "#e87a5a", "#d94a3a", "Said to bite only when the bell is quiet.");
  const bream = entry("bream", "Kelp Bream", "Uncommon", 2.41, 52, "#5aa86e", "#2f6e44", "#d8e89a", "Wears the garden like a coat.");
  const perch = entry("perch", "Amber Perch", "Common", 0.82, 17, "#e8a24a", "#b96a28", "#7a4218", "Bold at dawn, sulky at noon.");
  const eel = entry("eel", "Ribbon Eel", "Rare", 2.9, 84, "#4a5aa8", "#2c386e", "#9ad8e8", "A knot that learned to swim.");
  const crab = entry("crab", "Bell Crab", "Uncommon", 0.9, 38, "#d95f43", "#a83c26", "#ffd9a0", "Rings faintly. Nobody knows why.");
  const tuna = entry("tuna", "Channel Tuna", "Rare", 6.2, 168, "#2f6ea8", "#1d4a72", "#bcd8f2", "Runs first, negotiates later.");
  world.day = 1;
  world.dayT = 0.72;
  world.coins = 286;
  world.gear = { rod: 1, line: 1, lure: 1, creel: 1 };
  world.creel = [perch, bream, crab, perch, eel, bream, koi];
  world.log = [koi, bream, eel, crab, perch, tuna, bream, perch];
  world.totals = { caught: 8, escaped: 2, snapped: 1, earned: 264, bestKg: 6.2 };
  world.spot = 1;
  spawnAmbientFish(world);
  world.message = "";
  world.messageTimer = 0;

  if (name === "cover" || name === "fight") {
    world.mode = "fighting";
    world.bobber = { x: 905, y: 402, tx: 905, ty: 402, t: 1, dur: 1, dip: 2 };
    world.fight = {
      fish: { id: "marlin", name: "Saltbell Marlin", rarity: "Legendary", kg: 11.4, coins: 330, fight: 1.9, body: "#3a4a9a", fin: "#e8b24a", stripe: "#9ad0f2", note: "" },
      distance: 72, tension: 0.68, stamina: 0.55, runTimer: 2, running: 0.8,
      jump: 0.92, x: 905, y: 382, reelTick: 0,
    };
  } else if (name === "bite") {
    world.mode = "bite";
    world.biteTimer = 0.9;
    world.bobber = { x: 860, y: 402, tx: 860, ty: 402, t: 1, dur: 1, dip: 2.2 };
    world.fish[0] = { id: "koi", x: 812, y: 452, dir: 1, speed: 20, size: 1.35, wobble: 1, curious: 1 };
  } else if (name === "catch") {
    world.mode = "caught";
    world.lastCatch = koi;
    world.spot = 1;
  } else if (name === "shop" || name === "log") {
    world.mode = "shop";
    world.shopTab = name === "log" ? "log" : "shop";
  } else if (name === "title") {
    world.mode = "title";
    world.dayT = 0.7;
  }
}

const shot = params.get("shot");
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!shot) step(dt);
  else world.time += dt;
  drawScene(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
