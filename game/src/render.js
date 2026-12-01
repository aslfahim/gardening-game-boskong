// Moonpetal Nights — every pixel is drawn on one canvas: the night sky,
// the beds, the crops at five growth stages, the HUD, the lunar calendar,
// the title and season-end screens. No images, no fonts from the network.
import { CROPS, CROP_KEYS, MOONS, SEASON_NIGHTS } from './crops.js';
import { PLOT_COLS, PLOT_ROWS, PLOT_COUNT } from './state.js';

export const W = 1280;
export const H = 800;

// Layout: top HUD, lunar calendar strip, seed pouch (left), garden (centre),
// harvest panel (right), toast bar (bottom).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  calendar: { x: 8, y: 62, w: 1264, h: 40 },
  left: { x: 8, y: 110, w: 204, h: 636 },
  garden: { x: 220, y: 110, w: 780, h: 636 },
  right: { x: 1008, y: 110, w: 264, h: 636 },
  bottom: { x: 0, y: 752, w: 1280, h: 48 },
};

const BED_W = 182;
const BED_H = 168;
const BED_GAP_X = 12;
const BED_GAP_Y = 22;

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  const gx = LAYOUT.garden.x + 10 + col * (BED_W + BED_GAP_X);
  const gy = LAYOUT.garden.y + 58 + row * (BED_H + BED_GAP_Y);
  return { x: gx, y: gy, w: BED_W, h: BED_H };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** A moon disc with the lit fraction shaded — used in the calendar and sky. */
export function drawMoonIcon(ctx, x, y, r, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2f45';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f5eeda';
  ctx.fill();
  // Shadow covers the unlit part.
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const cover = (1 - lit) * r * 2;
  ctx.fillStyle = '#232838';
  if (lit < 0.5) ctx.fillRect(x - r, y - r, cover, r * 2);
  else ctx.fillRect(x + r - cover, y - r, cover, r * 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(245,238,218,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawStar(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop at one growth stage, centred at (x, y). Scale ~1 for a bed. */
export function drawCrop(ctx, key, stage, progress, x, y, scale, time) {
  const crop = CROPS[key];
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  if (stage === 0) {
    // Seeds in a little mound.
    ctx.fillStyle = '#4a3226';
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 20 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.core;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(dx * s, 0, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const h = [0, 22, 34, 46, 52][stage] * s;
    const sway = Math.sin(time * 1.4 + x * 0.05) * 2 * s;
    // Stem.
    ctx.strokeStyle = '#3f9e57';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 8 * s);
    ctx.quadraticCurveTo(sway, -h * 0.5, sway, -h);
    ctx.stroke();
    // Leaves.
    ctx.fillStyle = '#4caf6d';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 10 * s, -h * 0.45, 11 * s, 5 * s, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 1) {
      ctx.fillStyle = '#7ed491';
      ctx.beginPath();
      ctx.ellipse(sway, -h - 4 * s, 7 * s, 5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 2) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(sway, -h - 6 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.core;
      ctx.beginPath();
      ctx.arc(sway, -h - 6 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawBloom(ctx, key, sway, -h - 8 * s, stage === 4 ? 1.25 : 1, time);
    }
    if (stage === 4) {
      // Ripe glow + sparkles.
      ctx.save();
      ctx.shadowColor = crop.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = crop.core;
      ctx.beginPath();
      ctx.arc(sway, -h - 8 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 3; i += 1) {
        const a = time * 2 + i * 2.1;
        const px = sway + Math.cos(a) * 22 * s;
        const py = -h - 8 * s + Math.sin(a) * 16 * s;
        drawStar(ctx, px, py, 2.2 * s, '#fff8d0', 0.5 + 0.4 * Math.sin(time * 3 + i));
      }
    }
  }
  // Progress ring under the plant while it is still growing.
  if (stage < 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, -24 * s, 16 * s, 48 * s, 5 * s, 2.5 * s);
    ctx.fill();
    ctx.fillStyle = crop.color;
    rr(ctx, -24 * s, 16 * s, 48 * s * Math.max(0.04, progress), 5 * s, 2.5 * s);
    ctx.fill();
  }
  ctx.restore();
}

function drawBloom(ctx, key, x, y, scale, time) {
  const crop = CROPS[key];
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  if (key === 'glowberry') {
    // Berry bush: dark leaves + glowing berries.
    ctx.fillStyle = '#2e7d4f';
    ctx.beginPath();
    ctx.arc(-8 * s, 4 * s, 12 * s, 0, Math.PI * 2);
    ctx.arc(8 * s, 2 * s, 12 * s, 0, Math.PI * 2);
    ctx.arc(0, -6 * s, 13 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.shadowColor = crop.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = crop.petal;
    for (const [bx, by] of [[-9, 2], [9, 0], [0, -8], [-3, 8]]) {
      ctx.beginPath();
      ctx.arc(bx * s, by * s, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (key === 'nightmelon') {
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(0, 2 * s, 15 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a7fa8';
    ctx.lineWidth = 2 * s;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, -11 * s);
      ctx.quadraticCurveTo(dx * s + 3 * s, 2 * s, dx * s, 15 * s);
      ctx.stroke();
    }
    ctx.fillStyle = crop.core;
    ctx.beginPath();
    ctx.arc(-5 * s, -4 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Petal flowers: moonpetal (round petals) and starpetal (pointed star).
    const petals = 5;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2 - Math.PI / 2 + Math.sin(time * 0.8) * 0.03;
      const px = Math.cos(a) * 11 * s;
      const py = Math.sin(a) * 11 * s;
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      if (key === 'starpetal') {
        ctx.moveTo(px, py);
        ctx.lineTo(Math.cos(a + 0.5) * 5 * s, Math.sin(a + 0.5) * 5 * s);
        ctx.lineTo(Math.cos(a - 0.5) * 5 * s, Math.sin(a - 0.5) * 5 * s);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.ellipse(px, py, 8 * s, 8 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = crop.core;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A small watering can, drawn at the cursor and in the HUD. */
export function drawWateringCan(ctx, x, y, scale, tilt = -0.3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7ec8e3';
  rr(ctx, -14, -10, 26, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#5aa9c9';
  ctx.fillRect(-14, -10, 26, 5);
  // Spout.
  ctx.strokeStyle = '#7ec8e3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(26, -14);
  ctx.stroke();
  ctx.fillStyle = '#a8dcf0';
  ctx.beginPath();
  ctx.arc(28, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#5aa9c9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 1, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Drips.
  ctx.fillStyle = '#bfe6ff';
  for (const [dx, dy] of [[30, -6], [34, 2], [28, 8]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBed(ctx, state, index) {
  const r = plotRect(index);
  const plot = state.plots[index];
  const hovered = state.hoverPlot === index;
  ctx.save();
  // Soil.
  ctx.fillStyle = hovered ? '#4a3527' : '#3a2b20';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffd166' : '#2c2016';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const fy = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  // Water shimmer when freshly watered.
  if (plot.flash > 0) {
    ctx.save();
    ctx.globalAlpha = plot.flash * 0.5;
    ctx.fillStyle = '#7ec8e3';
    rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 10);
    ctx.fill();
    ctx.restore();
  }
  if (plot.crop) {
    drawCrop(ctx, plot.crop, plot.stage, plot.progress, r.x + r.w / 2, r.y + r.h - 52, 1.15, state.time);
    text(ctx, CROPS[plot.crop].name, r.x + 12, r.y + 16, 12, '#e8ddff');
    if (plot.stage >= 4) {
      ctx.fillStyle = '#ffe08a';
      rr(ctx, r.x + r.w - 72, r.y + 8, 64, 20, 10);
      ctx.fill();
      text(ctx, 'READY!', r.x + r.w - 40, r.y + 19, 11, '#4a2f00', 'center');
    }
    // Stage pips.
    for (let s = 0; s < 5; s += 1) {
      ctx.fillStyle = s <= plot.stage ? CROPS[plot.crop].color : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(r.x + 52 + s * 20, r.y + r.h - 44, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 8, 13, '#8a7a68', 'center');
    text(ctx, 'click to plant', r.x + r.w / 2, r.y + r.h / 2 + 12, 11, '#6b5d50', 'center');
  }
  // Moisture droplet + bar.
  const dry = plot.water < 30;
  ctx.fillStyle = dry ? '#ff9a7a' : '#7ec8e3';
  ctx.beginPath();
  ctx.arc(r.x + 16, r.y + r.h - 14, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, r.x + 26, r.y + r.h - 18, 70, 7, 3);
  ctx.fill();
  ctx.fillStyle = dry ? '#ff9a7a' : '#7ec8e3';
  rr(ctx, r.x + 26, r.y + r.h - 18, 70 * (plot.water / 100), 7, 3);
  ctx.fill();
  if (dry && plot.crop) text(ctx, 'DRY!', r.x + r.w - 12, r.y + r.h - 14, 11, '#ff9a7a', 'right');
  if (plot.pest) {
    ctx.fillStyle = '#ff5a4e';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 16, r.y + 16, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', r.x + r.w - 16, r.y + 17, 14, '#fff', 'center');
  }
  ctx.restore();
}

function drawFireflies(ctx, state) {
  for (const fly of state.fireflies) {
    const glow = 0.55 + 0.45 * Math.sin(fly.phase * 2);
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.shadowColor = fly.kind === 'pest' ? '#ff7a6e' : '#ffe98a';
    ctx.shadowBlur = 12;
    ctx.fillStyle = fly.kind === 'pest' ? '#ff8a7a' : '#ffe98a';
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, fly.kind === 'pest' ? 4.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (fly.kind === 'pest') {
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = '#ff8a7a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawTopBar(ctx, state) {
  const b = LAYOUT.topBar;
  ctx.fillStyle = '#141830';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#2a2f4d';
  ctx.fillRect(b.x, b.y + b.h - 3, b.w, 3);
  text(ctx, 'MOONPETAL NIGHTS', 16, 30, 22, '#e9e2ff');
  drawMoonIcon(ctx, 268, 28, 12, MOONS[(state.night - 1) % SEASON_NIGHTS].lit);
  text(ctx, `Night ${state.night} / ${SEASON_NIGHTS}`, 290, 30, 16, '#c9d4ff');
  text(ctx, MOONS[(state.night - 1) % SEASON_NIGHTS].name, 420, 30, 16, '#ffd166');
  // Coins.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(600, 28, 11, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'C', 600, 29, 13, '#4a2f00', 'center');
  text(ctx, `${state.coins} coins`, 618, 30, 17, '#ffd166');
  // Water tank.
  text(ctx, 'WATER', 760, 30, 13, '#7ec8e3');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, 820, 18, 130, 20, 10);
  ctx.fill();
  ctx.fillStyle = state.water < 20 ? '#ff9a7a' : '#7ec8e3';
  rr(ctx, 820, 18, 130 * (state.water / 100), 20, 10);
  ctx.fill();
  text(ctx, `${Math.round(state.water)}`, 885, 29, 13, '#06222e', 'center');
  // Tool in hand.
  const toolName = state.tool === 'can' ? 'Watering Can' : state.tool === 'trowel' ? 'Trowel' : 'Harvest Basket';
  ctx.fillStyle = '#2a2f4d';
  rr(ctx, 980, 10, 200, 36, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.tool === 'can') drawWateringCan(ctx, 1000, 28, 0.7, -0.2);
  else text(ctx, state.tool === 'trowel' ? 'T' : 'H', 1000, 29, 16, '#ffd166', 'center');
  text(ctx, `IN HAND: ${toolName}`, 1030, 29, 11, '#ffe9a8');
}

function drawCalendar(ctx, state) {
  const c = LAYOUT.calendar;
  const cellW = c.w / SEASON_NIGHTS;
  for (let i = 0; i < SEASON_NIGHTS; i += 1) {
    const x = c.x + i * cellW;
    const isNow = state.night === i + 1;
    const isPast = state.night > i + 1;
    ctx.fillStyle = isNow ? '#3d3358' : isPast ? '#1a1d31' : '#22263f';
    rr(ctx, x + 2, c.y, cellW - 4, c.h, 8);
    ctx.fill();
    if (isNow) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawMoonIcon(ctx, x + 20, c.y + c.h / 2, 9, MOONS[i].lit);
    if (isNow) {
      text(ctx, `Night ${i + 1}`, x + 36, c.y + c.h / 2 - 1, 12, '#ffe9a8');
      text(ctx, 'TONIGHT', x + cellW - 10, c.y + c.h / 2 - 1, 11, '#ffd166', 'right');
    } else {
      text(ctx, `Night ${i + 1} · ${MOONS[i].short}`, x + 36, c.y + c.h / 2 - 1, 12, isPast ? '#6b7194' : '#c9d4ff');
      if (i + 1 === 5) text(ctx, '2x growth', x + cellW - 10, c.y + c.h / 2 - 1, 11, '#ffd166', 'right');
    }
  }
}

function drawSeedCard(ctx, state, key, y) {
  const crop = CROPS[key];
  const L = LAYOUT.left;
  const selected = state.selectedSeed === key;
  const h = 78;
  ctx.fillStyle = selected ? '#3d3358' : '#22263f';
  rr(ctx, L.x, y, L.w, h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffd166' : '#343a5e';
  ctx.lineWidth = selected ? 2.5 : 1.5;
  ctx.stroke();
  drawBloom(ctx, key, L.x + 30, y + 34, 1.0, state.time);
  text(ctx, crop.name, L.x + 58, y + 18, 14, '#f0eaff');
  text(ctx, `${crop.nights} nights · sells ${crop.sell}c`, L.x + 58, y + 38, 11, '#aab4d8');
  text(ctx, `seed ${crop.seedCost}c`, L.x + 58, y + 56, 11, '#ffd166');
  text(ctx, `x${state.seeds[key]}`, L.x + L.w - 12, y + 20, 16, state.seeds[key] > 0 ? '#8ef7c1' : '#ff9a7a', 'right');
  text(ctx, selected ? 'SELECTED [1-4]' : 'click to select', L.x + L.w - 12, y + 60, 10, selected ? '#ffd166' : '#6b7194', 'right');
}

function drawLeftPanel(ctx, state) {
  const L = LAYOUT.left;
  ctx.fillStyle = '#191d33';
  rr(ctx, L.x, L.y, L.w, L.h, 12);
  ctx.fill();
  text(ctx, 'SEED POUCH', L.x + 12, L.y + 18, 14, '#e9e2ff');
  let y = L.y + 34;
  for (const key of CROP_KEYS) {
    drawSeedCard(ctx, state, key, y);
    y += 86;
  }
  // Tools.
  text(ctx, 'TOOLS  [T / C / B]', L.x + 12, y + 8, 13, '#e9e2ff');
  const tools = [
    { id: 'trowel', label: 'Trowel · plant' },
    { id: 'can', label: 'Watering Can' },
    { id: 'basket', label: 'Basket · harvest' },
  ];
  y += 22;
  for (const t of tools) {
    const sel = state.tool === t.id;
    ctx.fillStyle = sel ? '#3d3358' : '#22263f';
    rr(ctx, L.x + 4, y, L.w - 8, 30, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? '#ffd166' : '#343a5e';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.stroke();
    if (t.id === 'can') drawWateringCan(ctx, L.x + 24, y + 15, 0.55, -0.2);
    else text(ctx, t.id === 'trowel' ? 'T' : 'H', L.x + 24, y + 16, 14, '#ffd166', 'center');
    text(ctx, t.label + (sel ? '  ✓' : ''), L.x + 44, y + 16, 12, sel ? '#ffe9a8' : '#c9d4ff');
    y += 36;
  }
  // Tips.
  text(ctx, 'TIP: water thirsty beds —', L.x + 12, y + 14, 11, '#8a93b8');
  text(ctx, 'dry crops do not grow.', L.x + 12, y + 30, 11, '#8a93b8');
  text(ctx, 'Click red pests to shoo them.', L.x + 12, y + 46, 11, '#8a93b8');
  text(ctx, 'Gold fireflies bless a bed.', L.x + 12, y + 62, 11, '#8a93b8');
}

function drawRightPanel(ctx, state) {
  const R = LAYOUT.right;
  ctx.fillStyle = '#191d33';
  rr(ctx, R.x, R.y, R.w, R.h, 12);
  ctx.fill();
  text(ctx, 'HARVEST BASKET', R.x + 12, R.y + 18, 14, '#e9e2ff');
  let y = R.y + 40;
  let totalValue = 0;
  for (const key of CROP_KEYS) {
    const n = state.harvest[key];
    const price = CROPS[key].sell * (state.night === 5 ? 2 : 1);
    totalValue += n * price;
    drawBloom(ctx, key, R.x + 26, y + 10, 0.8, state.time);
    text(ctx, CROPS[key].name, R.x + 48, y + 10, 13, '#f0eaff');
    text(ctx, `x${n}  ·  ${price}c each`, R.x + R.w - 12, y + 10, 12, n > 0 ? '#8ef7c1' : '#6b7194', 'right');
    y += 34;
  }
  text(ctx, `Basket value: ${totalValue} coins`, R.x + 12, y + 12, 13, '#ffd166');
  // Sell button.
  ctx.fillStyle = totalValue > 0 ? '#c9a227' : '#343a5e';
  rr(ctx, R.x + 12, y + 26, R.w - 24, 38, 10);
  ctx.fill();
  text(ctx, totalValue > 0 ? `SELL HARVEST  (+${totalValue}c)` : 'SELL HARVEST', R.x + R.w / 2, y + 46, 14, totalValue > 0 ? '#241a00' : '#8a93b8', 'center');
  y += 82;
  // Night log.
  text(ctx, 'NIGHT LOG', R.x + 12, y + 8, 13, '#e9e2ff');
  y += 26;
  const log = state.nightLog.slice(-3);
  if (log.length === 0) text(ctx, 'No nights ended yet.', R.x + 12, y + 10, 11, '#6b7194');
  for (const entry of log) {
    text(ctx, `Night ${entry.night} ${entry.moon}: ${entry.grown} grew`, R.x + 12, y + 10, 11, '#aab4d8');
    y += 18;
  }
  y += 8;
  // Season progress.
  text(ctx, `Season: Night ${state.night} of ${SEASON_NIGHTS}`, R.x + 12, y + 10, 12, '#c9d4ff');
  text(ctx, `Planted ${state.stats.planted} · Harvested ${state.stats.harvested}`, R.x + 12, y + 30, 12, '#c9d4ff');
  text(ctx, `Earned ${state.stats.coinsEarned} coins`, R.x + 12, y + 50, 12, '#c9d4ff');
  // End Night button.
  const ebY = R.y + R.h - 64;
  ctx.fillStyle = '#5b4a9e';
  rr(ctx, R.x + 12, ebY, R.w - 24, 46, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, state.night >= SEASON_NIGHTS ? 'END THE SEASON' : 'END NIGHT  [Space]', R.x + R.w / 2, ebY + 24, 15, '#ffe9a8', 'center');
}

function drawGarden(ctx, state) {
  const g = LAYOUT.garden;
  // Night sky.
  const grad = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
  grad.addColorStop(0, '#1b2140');
  grad.addColorStop(0.6, '#232a4d');
  grad.addColorStop(1, '#2c3358');
  ctx.fillStyle = grad;
  rr(ctx, g.x, g.y, g.w, g.h, 12);
  ctx.fill();
  // Stars.
  for (const star of state.stars) {
    drawStar(ctx, star.x, star.y, star.r, '#dfe6ff', 0.35 + 0.4 * Math.abs(Math.sin(star.tw)));
  }
  // Big moon over the garden.
  const moon = MOONS[(state.night - 1) % SEASON_NIGHTS];
  ctx.save();
  ctx.shadowColor = '#f5eeda';
  ctx.shadowBlur = 40;
  drawMoonIcon(ctx, g.x + g.w - 66, g.y + 46, 30, moon.lit);
  ctx.restore();
  text(ctx, 'THE NIGHT GARDEN', g.x + 14, g.y + 26, 15, '#e9e2ff');
  text(ctx, `${moon.name} — growth x${moon.mult}`, g.x + 14, g.y + 46, 12, '#ffd166');
  for (let i = 0; i < PLOT_COUNT; i += 1) drawBed(ctx, state, i);
  drawFireflies(ctx, state);
}

function drawBottomBar(ctx, state) {
  const b = LAYOUT.bottom;
  ctx.fillStyle = '#141830';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  const msg = state.time < state.toastUntil ? state.toast : 'Click a bed to plant · water · harvest — then End Night when the moon is high.';
  text(ctx, msg, 16, b.y + 16, 13, '#c9d4ff');
  text(ctx, '1-4 seeds · T/C/B tools · Space end night · P pause · R restart', 1264, b.y + 16, 12, '#8a93b8', 'right');
  text(ctx, 'Water costs 10 per bed · tank refills +35 every night · Full Moon pays double', 16, b.y + 34, 11, '#6b7194');
  text(ctx, 'A complete night garden — plant, water, harvest under the moon.', 1264, b.y + 34, 11, '#6b7194', 'right');
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,28,0.82)';
  ctx.fillRect(0, 0, W, H);
  // Moonlit title art.
  ctx.save();
  ctx.shadowColor = '#f5eeda';
  ctx.shadowBlur = 60;
  drawMoonIcon(ctx, 640, 150, 58, MOONS[4].lit);
  ctx.restore();
  text(ctx, 'MOONPETAL', 640, 268, 64, '#e9e2ff', 'center');
  text(ctx, 'NIGHTS', 640, 330, 64, '#ffd166', 'center');
  text(ctx, 'A night garden of glowing moonflowers, fireflies and lunar luck', 640, 382, 18, '#c9d4ff', 'center');
  // Mini crop parade.
  const parade = ['moonpetal', 'glowberry', 'starpetal', 'nightmelon'];
  parade.forEach((key, i) => {
    const x = 640 + (i - 1.5) * 110;
    drawCrop(ctx, key, 4, 1, x, 500, 1.2, state.time);
    text(ctx, CROPS[key].name, x, 542, 13, '#e9e2ff', 'center');
    text(ctx, `${CROPS[key].nights} nights · ${CROPS[key].sell}c`, x, 562, 11, '#aab4d8', 'center');
  });
  text(ctx, 'Plant seeds · Water the beds · Harvest the glow · Sell at the Full Moon', 640, 606, 16, '#ffe9a8', 'center');
  text(ctx, '7 lunar nights — dry beds do not grow, red pests nibble, gold fireflies bless', 640, 634, 14, '#aab4d8', 'center');
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd166';
  rr(ctx, 490, 668, 300, 52, 12);
  ctx.fill();
  ctx.restore();
  text(ctx, 'CLICK OR PRESS ENTER TO PLAY', 640, 695, 17, '#241a00', 'center');
  text(ctx, 'Mouse + keyboard · sound on (M to mute) · P pauses · R restarts', 640, 746, 12, '#8a93b8', 'center');
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,28,0.7)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'PAUSED', 640, 360, 48, '#e9e2ff', 'center');
  text(ctx, 'P to resume · R to restart the season · Esc to resume', 640, 420, 16, '#c9d4ff', 'center');
  ctx.restore();
}

function drawSeasonEnd(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,28,0.86)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#191d33';
  rr(ctx, 340, 110, 600, 560, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawMoonIcon(ctx, 640, 160, 34, 1.0);
  text(ctx, 'THE SEASON ENDS', 640, 222, 32, '#e9e2ff', 'center');
  text(ctx, 'Seven nights under the moon — here is your harvest.', 640, 256, 15, '#c9d4ff', 'center');
  const rows = [
    ['Final coins', `${state.coins}`],
    ['Crops planted', `${state.stats.planted}`],
    ['Crops harvested', `${state.stats.harvested}`],
    ['Crops sold', `${state.stats.sold}`],
    ['Coins earned', `${state.stats.coinsEarned}`],
    ['Pests shooed', `${state.stats.pestsShooed}`],
    ['Beds watered', `${state.stats.watered}`],
    ['Best crop', state.stats.bestCrop ? `${CROPS[state.stats.bestCrop].name} (x${state.stats.bestCropCount})` : '—'],
  ];
  let y = 300;
  for (const [label, value] of rows) {
    text(ctx, label, 400, y, 16, '#aab4d8');
    text(ctx, value, 880, y, 16, '#ffe9a8', 'right');
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(400, y + 14);
    ctx.lineTo(880, y + 14);
    ctx.stroke();
    y += 34;
  }
  const score = state.coins + state.stats.coinsEarned;
  text(ctx, `SEASON SCORE: ${score}`, 640, y + 18, 22, '#ffd166', 'center');
  text(ctx, 'Press R to play another lunar week', 640, y + 56, 15, '#c9d4ff', 'center');
  ctx.restore();
}

/** Draw the whole game for the current state. */
export function render(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0e1122';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawLeftPanel(ctx, state);
  drawGarden(ctx, state);
  drawRightPanel(ctx, state);
  drawBottomBar(ctx, state);
  // Watering can follows the cursor while playing.
  if (state.screen === 'play' && state.tool === 'can' && state.mouse.inside) {
    drawWateringCan(ctx, state.mouse.x + 8, state.mouse.y - 6, 0.9, -0.35);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx);
  if (state.screen === 'seasonEnd') drawSeasonEnd(ctx, state);
}

/** Hit regions shared by input handling. */
export function hitRegions(state) {
  const regions = { plots: [], seeds: {}, tools: {}, sell: null, endNight: null };
  for (let i = 0; i < PLOT_COUNT; i += 1) regions.plots.push(plotRect(i));
  const L = LAYOUT.left;
  let y = L.y + 34;
  for (const key of CROP_KEYS) {
    regions.seeds[key] = { x: L.x, y, w: L.w, h: 78 };
    y += 86;
  }
  y += 22;
  for (const id of ['trowel', 'can', 'basket']) {
    regions.tools[id] = { x: L.x + 4, y, w: L.w - 8, h: 30 };
    y += 36;
  }
  const R = LAYOUT.right;
  const sellY = R.y + 40 + CROP_KEYS.length * 34 + 26;
  regions.sell = { x: R.x + 12, y: sellY, w: R.w - 24, h: 38 };
  regions.endNight = { x: R.x + 12, y: R.y + R.h - 64, w: R.w - 24, h: 46 };
  return regions;
}
