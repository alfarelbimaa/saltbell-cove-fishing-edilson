// Saltbell Cove rendering: sky, pier, water, fish, HUD, shop and log.

import { GEAR, QUOTA_COINS, SPECIES, SPOTS, VIEW, phaseAt, speciesList } from "./config.js";
import { ROD_TIP, creelCapacity, creelValue } from "./world.js";
import { clamp } from "./random.js";

export const buttons = [];

const INK = "#14324a";
const PAPER = "#fff7e6";
const GOLD = "#e8b24a";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h, fill = "rgba(16,42,64,0.82)") {
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,247,230,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 20, color = PAPER, align = "left", weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function addButton(ctx, id, x, y, w, h, label, opts = {}) {
  const enabled = opts.enabled !== false;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.primary ? GOLD : enabled ? "rgba(255,247,230,0.92)" : "rgba(120,130,140,0.55)";
  ctx.fill();
  ctx.strokeStyle = "rgba(20,50,74,0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, INK, "center", 800);
  if (enabled) buttons.push({ id, x, y, w, h });
}

export function drawFish(ctx, x, y, size, dir, colors, id = "", alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir * size, size);
  if (id === "crab") {
    ctx.fillStyle = colors.body;
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
    for (const s of [-1, 1]) {
      ctx.strokeStyle = colors.fin; ctx.lineWidth = 6; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(s * 24, 8 + i * 4);
        ctx.lineTo(s * (46 + i * 5), 20 + i * 7); ctx.stroke();
      }
      ctx.fillStyle = colors.fin;
      ctx.beginPath(); ctx.ellipse(s * 42, -16, 15, 11, s * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colors.stripe;
      ctx.beginPath(); ctx.arc(s * 12, -24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(s * 12, -24, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (id === "eel") {
    ctx.strokeStyle = colors.body; ctx.lineWidth = 17; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-58, 8);
    ctx.bezierCurveTo(-30, -20, 2, 22, 34, -6);
    ctx.quadraticCurveTo(48, -16, 58, -8);
    ctx.stroke();
    ctx.strokeStyle = colors.stripe; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-52, 2); ctx.bezierCurveTo(-28, -18, 4, 14, 42, -12); ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(50, -10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(52, -10, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // Tail, then body, fin, stripe, gill and eye — one readable silhouette.
  ctx.fillStyle = colors.fin;
  ctx.beginPath();
  ctx.moveTo(-38, 0); ctx.lineTo(-66, -24); ctx.lineTo(-58, 0); ctx.lineTo(-66, 24);
  ctx.closePath(); ctx.fill();
  const grad = ctx.createLinearGradient(0, -26, 0, 26);
  grad.addColorStop(0, colors.body);
  grad.addColorStop(1, colors.fin);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-44, 0);
  ctx.bezierCurveTo(-24, -27, 26, -29, 52, -6);
  ctx.quadraticCurveTo(60, 0, 52, 6);
  ctx.bezierCurveTo(26, 29, -24, 27, -44, 0);
  ctx.fill();
  ctx.fillStyle = colors.fin;
  ctx.beginPath();
  ctx.moveTo(-8, -20); ctx.quadraticCurveTo(8, -42, 24, -18); ctx.quadraticCurveTo(6, -12, -8, -20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 14); ctx.quadraticCurveTo(16, 34, 28, 12); ctx.quadraticCurveTo(12, 8, 2, 14);
  ctx.fill();
  ctx.strokeStyle = colors.stripe; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-34, 2); ctx.quadraticCurveTo(4, -6, 44, 0); ctx.stroke();
  if (id === "koi") {
    ctx.fillStyle = colors.stripe;
    for (const [cx, cy, r] of [[-14, -10, 10], [16, 9, 8], [30, -11, 6]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (id === "marlin") {
    ctx.strokeStyle = "#2c386e"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(54, -3); ctx.lineTo(92, -9); ctx.stroke();
    ctx.fillStyle = colors.fin;
    ctx.beginPath(); ctx.moveTo(-16, -18); ctx.quadraticCurveTo(10, -58, 34, -14); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "rgba(20,50,74,0.45)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(30, 0, 17, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(42, -7, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(44, -7, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSky(ctx, world) {
  const phase = phaseAt(world.dayT);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, phase.sky[0]);
  grad.addColorStop(0.62, phase.sky[1]);
  grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterY);
  const sunX = 180 + world.dayT * 980;
  const sunY = 330 - Math.sin(clamp(world.dayT, 0, 1) * Math.PI) * 235;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, "rgba(255,230,160,0.95)");
  glow.addColorStop(0.25, "rgba(255,200,110,0.45)");
  glow.addColorStop(1, "rgba(255,200,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Clouds drift with the wind the player must read before casting.
  ctx.fillStyle = "rgba(255,250,240,0.82)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + world.time * (6 + world.wind * 9)) % 1450) - 90;
    const cy = 52 + (i % 3) * 46;
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Headlands frame the cove.
  ctx.fillStyle = "rgba(38,74,96,0.75)";
  ctx.beginPath();
  ctx.moveTo(760, VIEW.waterY); ctx.quadraticCurveTo(980, 238, 1120, 318);
  ctx.quadraticCurveTo(1210, 356, 1280, 330); ctx.lineTo(1280, VIEW.waterY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(24,56,80,0.85)";
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY); ctx.quadraticCurveTo(120, 300, 300, 356);
  ctx.lineTo(380, VIEW.waterY); ctx.closePath(); ctx.fill();
  // Gulls.
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const gx = 520 + i * 150 + Math.sin(world.time * 0.6 + i * 2) * 26;
    const gy = 96 + i * 24 + Math.cos(world.time * 0.9 + i) * 8;
    const flap = Math.sin(world.time * 6 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(gx - 16, gy + flap); ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 16, gy + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, world) {
  const spot = SPOTS[world.spot];
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.height);
  grad.addColorStop(0, spot.tint);
  grad.addColorStop(0.35, "#14607f");
  grad.addColorStop(1, "#0a3552");
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.width, VIEW.height - VIEW.waterY);
  // Sun glitter on the surface.
  ctx.strokeStyle = "rgba(255,233,176,0.55)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const y = VIEW.waterY + 10 + (i % 6) * 13;
    const x = 390 + ((i * 173 + world.time * 22) % 860);
    const len = 22 + (i % 4) * 13;
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(world.time * 1.7 + i));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Kelp in the garden, rocks in the shallows, a drop-off in the channel.
  if (world.spot === 1) {
    ctx.strokeStyle = "rgba(46,140,92,0.85)"; ctx.lineWidth = 9; ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const x = 470 + i * 92;
      ctx.beginPath(); ctx.moveTo(x, 720);
      ctx.bezierCurveTo(x + Math.sin(world.time + i) * 22, 620, x - 18, 540, x + Math.sin(world.time * 1.3 + i * 2) * 28, 462);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "rgba(10,40,60,0.55)";
  ctx.beginPath(); ctx.ellipse(1120, 726, 300, 62, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(520, 732, 190, 44, 0, Math.PI, Math.PI * 2); ctx.fill();
  for (const b of world.bubbles) {
    ctx.strokeStyle = "rgba(220,245,255,0.65)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
  }
  for (const fish of world.fish) {
    const spec = SPECIES[fish.id];
    drawFish(ctx, fish.x, fish.y, fish.size * 0.82, fish.dir, spec, fish.id, 0.88);
  }
  for (const r of world.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha)})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (const s of world.splashes) {
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPierAndFisher(ctx, world) {
  // Bell post: the cove's namesake, rung on every bite.
  ctx.fillStyle = "#6e4a2c";
  ctx.fillRect(58, 196, 12, 176);
  ctx.fillRect(34, 188, 86, 12);
  const swing = world.mode === "bite" ? Math.sin(world.time * 18) * 0.35 : Math.sin(world.time * 1.4) * 0.06;
  ctx.save();
  ctx.translate(96, 200); ctx.rotate(swing);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(-17, 26); ctx.quadraticCurveTo(-15, -8, 0, -14);
  ctx.quadraticCurveTo(15, -8, 17, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b9822e";
  ctx.fillRect(-19, 24, 38, 7);
  ctx.beginPath(); ctx.arc(0, 38, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Deck and posts.
  ctx.fillStyle = "#8a5f38";
  ctx.fillRect(0, 362, 372, 20);
  ctx.fillStyle = "#a37447";
  for (let x = 4; x < 372; x += 46) ctx.fillRect(x, 362, 40, 7);
  ctx.fillStyle = "#5f3f24";
  for (const x of [36, 150, 262, 344]) ctx.fillRect(x, 380, 17, 150);
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 3;
  for (const x of [44, 158, 270, 352]) {
    ctx.beginPath(); ctx.ellipse(x, 404, 30, 7, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Creel on the deck, filling as the catch is counted.
  ctx.fillStyle = "#b9822e";
  rr(ctx, 128, 322, 58, 42, 8); ctx.fill();
  ctx.strokeStyle = "#7a5518"; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(128, 322 + i * 11); ctx.lineTo(186, 322 + i * 11); ctx.stroke(); }
  if (world.creel.length) {
    const top = world.creel[world.creel.length - 1];
    drawFish(ctx, 157, 318, 0.42, 1, top, top.id);
  }
  text(ctx, `🧺 ${world.creel.length}/${creelCapacity(world)}`, 157, 382, 17, PAPER, "center", 800);
  // Fisher: hat, coat, arms to the rod.
  const fx = 252, fy = 362;
  const lean = world.mode === "fighting" ? -0.14 : world.mode === "charging" ? 0.1 : 0;
  ctx.save();
  ctx.translate(fx, fy); ctx.rotate(lean);
  ctx.strokeStyle = "#2c4a66"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-13, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(17, 0); ctx.stroke();
  ctx.fillStyle = "#d95f43";
  rr(ctx, -19, -112, 40, 66, 14); ctx.fill();
  ctx.fillStyle = "#f2c49a";
  ctx.beginPath(); ctx.arc(3, -128, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b24a";
  ctx.beginPath(); ctx.ellipse(3, -140, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  rr(ctx, -13, -158, 33, 20, 7); ctx.fill();
  ctx.strokeStyle = "#b94a32"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(8, -96); ctx.lineTo(42, -76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -84); ctx.lineTo(34, -62); ctx.stroke();
  ctx.restore();
  // Rod bends under charge and under a running fish.
  const bend = world.mode === "charging" ? world.power * 34
    : world.mode === "fighting" ? 18 + world.fight.tension * 42 : 6;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend * 0.35 };
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fx + 30, fy - 72);
  ctx.quadraticCurveTo(fx + 74, fy - 118, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(fx + 38, fy - 64, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(fx + 38, fy - 64, 4, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function drawLineAndBobber(ctx, world, tip) {
  const target = world.mode === "fighting" && world.fight
    ? { x: world.fight.x, y: Math.min(world.fight.y, 404) }
    : world.bobber;
  if (!target) return;
  const sag = world.mode === "fighting" ? 8 + (1 - world.fight.tension) * 42 : 34;
  ctx.strokeStyle = world.mode === "fighting" && world.fight.tension > 0.78
    ? "#ff5a4a" : "rgba(255,250,235,0.92)";
  ctx.lineWidth = world.mode === "fighting" ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (world.mode === "fighting" && world.fight) {
    const f = world.fight;
    const above = f.y < VIEW.waterY + 6;
    drawFish(ctx, f.x, f.y, 0.75 + f.fish.kg * 0.09, -1, f.fish, f.fish.id, above ? 1 : 0.95);
    if (above) {
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(i * 2.4 + world.time * 9) * 34, 400 - Math.abs(Math.cos(i + world.time * 7)) * 22, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  if (!world.bobber) return;
  const dip = (world.bobber.dip || 0) * 7 + Math.sin(world.time * 2.6) * 2.5;
  ctx.fillStyle = "#e8e2d2";
  ctx.beginPath(); ctx.arc(world.bobber.x, world.bobber.y + dip, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d94a3a";
  ctx.beginPath(); ctx.arc(world.bobber.x, world.bobber.y + dip, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(world.bobber.x, world.bobber.y + dip - 10); ctx.lineTo(world.bobber.x, world.bobber.y + dip - 22); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(world.bobber.x, world.bobber.y + dip - 24, 4, 0, Math.PI * 2); ctx.fill();
}

function drawHud(ctx, world) {
  const phase = phaseAt(world.dayT);
  panel(ctx, 16, 14, 512, 58);
  text(ctx, `☀ Day ${world.day} · ${phase.name}`, 34, 36, 21, PAPER, "left", 800);
  // Day arc with the sun's progress and the quota beside it.
  rr(ctx, 34, 56, 210, 9, 5); ctx.fillStyle = "rgba(255,247,230,0.25)"; ctx.fill();
  rr(ctx, 34, 56, 210 * clamp(world.dayT, 0, 1), 9, 5); ctx.fillStyle = GOLD; ctx.fill();
  const quota = QUOTA_COINS * world.day;
  text(ctx, `Quota ${Math.min(world.totals.earned, quota)}/${quota} 🪙`, 262, 60, 17, "#ffd9a0", "left", 800);
  text(ctx, `Wind ${world.wind < -0.25 ? "◀◀" : world.wind > 0.25 ? "▶▶" : "·"}`, 430, 36, 18, "#bcd8f2", "left", 800);

  panel(ctx, 760, 14, 504, 58);
  text(ctx, `🪙 ${world.coins}`, 786, 43, 24, GOLD, "left", 800);
  text(ctx, `🧺 ${world.creel.length}/${creelCapacity(world)} (${creelValue(world)}🪙)`, 900, 43, 21, PAPER, "left", 800);
  text(ctx, `🐟 caught ${world.totals.caught}`, 1120, 43, 21, PAPER, "left", 800);

  // Spot tabs: where you fish changes what can bite.
  SPOTS.forEach((spot, i) => {
    const bx = 16 + i * 196;
    const active = world.spot === i;
    rr(ctx, bx, 84, 186, 46, 12);
    ctx.fillStyle = active ? GOLD : "rgba(16,42,64,0.78)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,247,230,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, `${spot.key} ${spot.name}`, bx + 93, 100, 17, active ? INK : PAPER, "center", 800);
    text(ctx, spot.depth, bx + 93, 119, 14, active ? "#5f4a18" : "#bcd8f2", "center", 700);
    buttons.push({ id: `spot:${i}`, x: bx, y: 84, w: 186, h: 46 });
  });
  addButton(ctx, "shop", 1096, 84, 168, 46, "B · Dock shop", { size: 18 });
}

function drawPrompt(ctx, world) {
  const prompts = {
    aim: "Hold SPACE / mouse to charge the cast · A/D or mouse aims",
    charging: "Release to cast — longer casts reach the deep fish",
    flying: "…",
    waiting: "Wait for the bell bite — nibbles are liars",
    bite: "🔔 BITE! Press SPACE / click NOW to hook it!",
    fighting: "Hold to reel · release while it runs · keep tension out of the red",
    caught: "Counted in the creel. SPACE casts again · B sells at the shop",
  };
  const label = prompts[world.mode];
  if (label && !["title", "shop", "dayend"].includes(world.mode)) {
    panel(ctx, 340, 656, 600, 48, world.mode === "bite" ? "rgba(160,52,32,0.92)" : "rgba(16,42,64,0.82)");
    text(ctx, label, 640, 681, world.mode === "bite" ? 24 : 19, PAPER, "center", 800);
  }
  if (world.messageTimer > 0 && world.message) {
    panel(ctx, 290, 140, 700, 44);
    text(ctx, world.message, 640, 163, 19, "#ffe9b0", "center", 700);
  }
  if (world.mode === "bite") {
    const bx = world.bobber ? world.bobber.x : 800;
    ctx.fillStyle = "#d94a3a";
    ctx.beginPath(); ctx.arc(bx, 330, 34 + Math.sin(world.time * 16) * 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, "!", bx, 332, 46, "#fff", "center", 900);
  }
  if (world.mode === "charging") {
    panel(ctx, 470, 596, 340, 42);
    rr(ctx, 488, 610, 304, 14, 7); ctx.fillStyle = "rgba(255,247,230,0.25)"; ctx.fill();
    const grad = ctx.createLinearGradient(488, 0, 792, 0);
    grad.addColorStop(0, "#5aa86e"); grad.addColorStop(0.7, GOLD); grad.addColorStop(1, "#d94a3a");
    rr(ctx, 488, 610, 304 * world.power, 14, 7); ctx.fillStyle = grad; ctx.fill();
    text(ctx, "CAST POWER", 640, 604, 13, "#ffd9a0", "center", 800);
  }
  if (world.mode === "aim") {
    // Aim guide: where a full cast would land.
    ctx.strokeStyle = "rgba(255,233,176,0.75)"; ctx.lineWidth = 3; ctx.setLineDash([8, 9]);
    ctx.beginPath();
    ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo(ROD_TIP.x + 260, ROD_TIP.y - 130 - world.aim * 60, ROD_TIP.x + 300 + world.aim * 420, 402);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(ROD_TIP.x + 300 + world.aim * 420, 404, 34, 9, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawFightMeter(ctx, world) {
  if (world.mode !== "fighting" || !world.fight) return;
  const f = world.fight;
  panel(ctx, 330, 520, 620, 118);
  const heavy = f.fish.kg > 5 ? "Something heavy is on the line…" : f.fish.kg > 2 ? "A strong fish is on the line…" : "Fish on! Bring it to the pier.";
  text(ctx, `🎣 ${heavy}`, 640, 544, 22, "#ffe9b0", "center", 800);
  text(ctx, "TENSION", 366, 578, 14, "#bcd8f2", "left", 800);
  const x0 = 452, w = 452;
  const zones = [[0, 0.55, "#5aa86e"], [0.55, 0.8, GOLD], [0.8, 1, "#d94a3a"]];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x0 + a * w, 568, (b - a) * w, 20);
  }
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(x0, 568, w, 20);
  const mx = x0 + clamp(f.tension, 0, 1) * w;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.moveTo(mx, 560); ctx.lineTo(mx - 9, 544); ctx.lineTo(mx + 9, 544); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx - 2, 560, 4, 36);
  text(ctx, f.running > 0 ? "IT RUNS — LET GO!" : "Reel now", 640, 606, 19, f.running > 0 ? "#ff9a8a" : "#a8e6b0", "center", 800);
  text(ctx, `Distance ${Math.max(0, Math.round(f.distance))} m`, 366, 606, 16, PAPER, "left", 700);
  rr(ctx, 780, 598, 124, 12, 6); ctx.fillStyle = "rgba(255,247,230,0.25)"; ctx.fill();
  rr(ctx, 780, 598, 124 * (1 - f.stamina), 12, 6); ctx.fillStyle = "#7fc8e8"; ctx.fill();
  text(ctx, "tiring", 842, 622, 13, "#bcd8f2", "center", 700);
}

function drawCatchCard(ctx, world) {
  if (world.mode !== "caught" || !world.lastCatch) return;
  const c = world.lastCatch;
  panel(ctx, 742, 150, 478, 330, "rgba(20,50,74,0.94)");
  text(ctx, "🎉 CAUGHT & COUNTED", 981, 182, 21, GOLD, "center", 900);
  drawFish(ctx, 981, 262, 1.55, 1, c, c.id);
  text(ctx, c.name, 981, 336, 34, PAPER, "center", 900);
  text(ctx, `${c.rarity} · ${c.kg.toFixed(2)} kg · ${c.lengthCm} cm · worth ${c.coins} 🪙`, 981, 372, 20, "#ffd9a0", "center", 800);
  text(ctx, c.note, 981, 402, 17, "#bcd8f2", "center", 600);
  text(ctx, `Creel ${world.creel.length}/${creelCapacity(world)} · day's catch worth ${creelValue(world)} 🪙`, 981, 430, 18, PAPER, "center", 800);
  addButton(ctx, "again", 782, 496, 196, 52, "Cast again", { primary: true });
  addButton(ctx, "shop", 994, 496, 196, 52, "Sell & shop (B)");
}

function drawTitle(ctx, world) {
  if (world.mode !== "title") return;
  panel(ctx, 70, 96, 620, 520, "rgba(14,38,60,0.96)");
  text(ctx, "🔔 SALTBELL COVE", 380, 152, 52, "#ffe9b0", "center", 900);
  text(ctx, "One pier, three waters, a bell that rings for a bite.", 380, 196, 20, "#bcd8f2", "center", 600);
  const lines = [
    "🎣  Hold SPACE to charge, release to cast where you aim",
    "🔔  Nibbles dip the bobber — strike only on the bell BITE",
    "🧵  Hold to reel, let go when it runs, mind the red tension",
    "🧺  Every catch is counted in the creel, logged and priced",
    "🛒  Sell at the dock shop, upgrade rod, line, lure and creel",
    "☀️  Dawn and golden hour bite best · quota before dusk",
  ];
  lines.forEach((line, i) => text(ctx, line, 118, 248 + i * 40, 20, PAPER, "left", 600));
  addButton(ctx, "start", 220, 508, 320, 62, "▶  Start fishing", { primary: true, size: 25 });
  text(ctx, "1/2/3 spots · B shop/log · P pause · M mute · R new day", 380, 592, 16, "#8fb8d2", "center", 600);
  void world;
}

function drawShop(ctx, world) {
  if (world.mode !== "shop") return;
  panel(ctx, 90, 70, 1100, 580, "rgba(14,38,60,0.96)");
  text(ctx, "🛒 DOCK SHOP & CATCH LOG", 640, 108, 34, "#ffe9b0", "center", 900);
  text(ctx, `🪙 ${world.coins} coins · creel ${world.creel.length}/${creelCapacity(world)} worth ${creelValue(world)} 🪙 · caught ${world.totals.caught} · best ${world.totals.bestKg.toFixed(2)} kg`, 640, 146, 20, PAPER, "center", 800);
  addButton(ctx, "tab:shop", 330, 168, 220, 46, "Gear shop", { primary: world.shopTab === "shop" });
  addButton(ctx, "tab:log", 570, 168, 220, 46, "Catch log", { primary: world.shopTab === "log" });
  addButton(ctx, "sell", 810, 168, 250, 46, `Sell creel (+${creelValue(world)} 🪙)`, { primary: true, enabled: world.creel.length > 0 });

  if (world.shopTab === "shop") {
    GEAR.forEach((gear, i) => {
      const x = 140 + (i % 2) * 520;
      const y = 238 + Math.floor(i / 2) * 158;
      const level = world.gear[gear.id];
      panel(ctx, x, y, 480, 140, "rgba(255,247,230,0.1)");
      text(ctx, `${gear.icon} ${gear.name} — ${gear.levels[level]}`, x + 24, y + 32, 22, PAPER, "left", 800);
      text(ctx, gear.blurb, x + 24, y + 64, 17, "#bcd8f2", "left", 600);
      for (let p = 0; p < 4; p++) {
        ctx.fillStyle = p <= level ? GOLD : "rgba(255,247,230,0.25)";
        ctx.beginPath(); ctx.arc(x + 34 + p * 30, y + 98, 9, 0, Math.PI * 2); ctx.fill();
      }
      if (level < 3) {
        addButton(ctx, `buy:${gear.id}`, x + 250, y + 76, 206, 48,
          `${gear.levels[level + 1]} · ${gear.costs[level + 1]}🪙`,
          { size: 16, enabled: world.coins >= gear.costs[level + 1] });
      } else {
        text(ctx, "Best in the cove ★", x + 353, y + 100, 18, GOLD, "center", 800);
      }
    });
  } else {
    // The log: every species, found or still a rumour, plus recent catches.
    speciesList().forEach((spec, i) => {
      const found = world.log.filter((c) => c.id === spec.id);
      const x = 140 + (i % 3) * 350;
      const y = 238 + Math.floor(i / 3) * 92;
      panel(ctx, x, y, 330, 80, "rgba(255,247,230,0.1)");
      drawFish(ctx, x + 58, y + 40, 0.52, 1, spec, spec.id, found.length ? 1 : 0.25);
      text(ctx, found.length ? spec.name : "???", x + 118, y + 28, 19, PAPER, "left", 800);
      text(ctx, found.length
        ? `${spec.rarity} · ×${found.length} · best ${Math.max(...found.map((c) => c.kg)).toFixed(2)} kg`
        : `${spec.rarity} · not yet caught`, x + 118, y + 54, 15, "#bcd8f2", "left", 600);
    });
    const recent = world.log.slice(0, 3).map((c) => `${c.name} ${c.kg.toFixed(2)}kg (${c.coins}🪙, ${c.spot})`).join("   ·   ");
    text(ctx, recent ? `Latest: ${recent}` : "No catches yet — the log is waiting.", 640, 530, 17, "#ffd9a0", "center", 700);
  }
  text(ctx, `Day ${world.day} so far: earned ${world.totals.earned} 🪙 of ${QUOTA_COINS * world.day} quota · escaped ${world.totals.escaped} · snapped ${world.totals.snapped}`, 640, 576, 18, PAPER, "center", 700);
  addButton(ctx, "close-shop", 520, 600, 240, 48, "Back to the pier (B)", { primary: true, size: 17 });
}

function drawDayEnd(ctx, world) {
  if (world.mode !== "dayend") return;
  panel(ctx, 300, 110, 680, 470, "rgba(14,38,60,0.96)");
  text(ctx, world.quotaMet ? "🔔 THE BELL APPROVES" : "🌙 DUSK OVER SALTBELL COVE", 640, 168, 36, "#ffe9b0", "center", 900);
  const rows = [
    `Day ${world.day} complete`,
    `🐟 Caught & counted: ${world.totals.caught}`,
    `🧺 Still in creel: ${world.creel.length} fish worth ${creelValue(world)} 🪙`,
    `🪙 Earned so far: ${world.totals.earned} · quota ${QUOTA_COINS * world.day} ${world.quotaMet ? "✓ met" : "— not yet"}`,
    `🏆 Best fish: ${world.totals.bestKg.toFixed(2)} kg · escaped ${world.totals.escaped} · snapped ${world.totals.snapped}`,
    `Species in the log: ${new Set(world.log.map((c) => c.id)).size} of ${speciesList().length}`,
  ];
  rows.forEach((row, i) => text(ctx, row, 640, 226 + i * 42, 22, PAPER, "center", 700));
  addButton(ctx, "sell", 390, 492, 240, 54, `Sell creel (+${creelValue(world)}🪙)`, { enabled: world.creel.length > 0 });
  addButton(ctx, "next-day", 660, 492, 240, 54, `Start day ${world.day + 1} ▶`, { primary: true });
}

export function drawScene(ctx, world) {
  buttons.length = 0;
  drawSky(ctx, world);
  drawWater(ctx, world);
  const tip = drawPierAndFisher(ctx, world);
  drawLineAndBobber(ctx, world, tip);
  drawHud(ctx, world);
  drawFightMeter(ctx, world);
  drawCatchCard(ctx, world);
  drawPrompt(ctx, world);
  if (world.paused && !["title", "shop", "dayend"].includes(world.mode)) {
    panel(ctx, 490, 300, 300, 90);
    text(ctx, "⏸ PAUSED — P to resume", 640, 346, 24, PAPER, "center", 800);
  }
  drawTitle(ctx, world);
  drawShop(ctx, world);
  drawDayEnd(ctx, world);
  text(ctx, "Saltbell Cove · SPACE cast/hook/reel · 1/2/3 spot · B shop/log · P pause · M mute", 640, 712, 13, "rgba(255,247,230,0.75)", "center", 600);
}
