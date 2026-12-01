// Moonpetal Nights — game state and rules. No drawing here; render.js
// reads this state, input.js calls these actions.
import { CROPS, CROP_KEYS, MOONS, SEASON_NIGHTS, START_COINS, START_WATER, WATER_COST, WATER_REFILL, START_SEEDS } from './crops.js';
import { makeRng, int, pick } from './rng.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

/** A fresh garden at the start of night 1. */
export function freshState(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ crop: null, stage: 0, progress: 0, water: 45 + int(rng, 0, 20), pest: false, flash: 0 });
  }
  return {
    seed,
    rng,
    screen: 'title', // title | play | paused | seasonEnd
    night: 1,
    coins: START_COINS,
    water: START_WATER,
    seeds: { ...START_SEEDS },
    harvest: { moonpetal: 0, glowberry: 0, starpetal: 0, nightmelon: 0 },
    plots,
    selectedSeed: 'moonpetal',
    tool: 'can', // can | trowel | basket
    hoverPlot: -1,
    mouse: { x: 640, y: 400, inside: false },
    fireflies: spawnFireflies(rng),
    stars: spawnStars(rng),
    toast: 'Welcome to Moonpetal Nights — plant under the moon!',
    toastUntil: 0,
    muted: false,
    time: 0,
    nightLog: [],
    stats: { planted: 0, harvested: 0, sold: 0, coinsEarned: 0, watered: 0, pestsShooed: 0, bestCrop: null, bestCropCount: 0 },
    seasonOver: false,
  };
}

function spawnStars(rng) {
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: 30 + rng() * 1220, y: 70 + rng() * 640, r: 0.6 + rng() * 1.6, tw: rng() * Math.PI * 2 });
  }
  return stars;
}

function spawnFireflies(rng) {
  const flies = [];
  for (let i = 0; i < 9; i += 1) {
    flies.push({
      x: 260 + rng() * 700, y: 120 + rng() * 560,
      vx: (rng() - 0.5) * 22, vy: (rng() - 0.5) * 16,
      kind: i < 6 ? 'pollinator' : 'pest',
      phase: rng() * Math.PI * 2,
      target: int(rng, 0, PLOT_COUNT - 1),
      dwell: 4 + rng() * 10,
    });
  }
  return flies;
}

export function moonOf(state) {
  return MOONS[(state.night - 1) % SEASON_NIGHTS];
}

export function setToast(state, msg) {
  state.toast = msg;
  state.toastUntil = state.time + 4;
}

/** Plant the selected seed in a plot. Returns true when something changed. */
export function plantAt(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return false;
  const key = state.selectedSeed;
  if (state.seeds[key] <= 0) {
    setToast(state, `No ${CROPS[key].name} seeds left — buy more from the Seed Pouch!`);
    return false;
  }
  state.seeds[key] -= 1;
  plot.crop = key;
  plot.stage = 0;
  plot.progress = 0;
  plot.water = Math.max(plot.water, 40);
  state.stats.planted += 1;
  setToast(state, `${CROPS[key].name} planted — keep it watered and watch the moon.`);
  return true;
}

/** Water a plot: costs tank water, raises soil moisture, nudges growth. */
export function waterAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  if (state.water < WATER_COST) {
    setToast(state, 'The tank is dry! End the night to refill it.');
    return false;
  }
  if (plot.water >= 98) {
    setToast(state, 'This bed is soaked already.');
    return false;
  }
  state.water -= WATER_COST;
  plot.water = Math.min(100, plot.water + 45);
  plot.flash = 1;
  state.stats.watered += 1;
  if (plot.crop && plot.stage < 4) plot.progress = Math.min(1, plot.progress + 0.08);
  setToast(state, plot.crop ? `Watered the ${CROPS[plot.crop].name} — it drinks under the moon.` : 'Bed watered. Plant a seed here!');
  return true;
}

/** Harvest a ripe crop into the basket. */
export function harvestAt(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.stage < 4) return false;
  const key = plot.crop;
  state.harvest[key] += 1;
  state.stats.harvested += 1;
  if (state.harvest[key] > state.stats.bestCropCount) {
    state.stats.bestCropCount = state.harvest[key];
    state.stats.bestCrop = key;
  }
  const fullBonus = state.night === 5 ? ' — Full Moon bonus!' : '';
  plot.crop = null;
  plot.stage = 0;
  plot.progress = 0;
  plot.water = Math.max(25, plot.water - 15);
  setToast(state, `Harvested a glowing ${CROPS[key].name}${fullBonus} It waits in your basket.`);
  return true;
}

/** Sell everything in the harvest basket. Full Moon night pays double. */
export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const key of CROP_KEYS) {
    const n = state.harvest[key];
    if (n > 0) {
      const price = CROPS[key].sell * (state.night === 5 ? 2 : 1);
      total += n * price;
      count += n;
      state.harvest[key] = 0;
    }
  }
  if (count === 0) {
    setToast(state, 'Basket is empty — harvest ripe glowing crops first.');
    return false;
  }
  state.coins += total;
  state.stats.sold += count;
  state.stats.coinsEarned += total;
  setToast(state, `Sold ${count} moon crops for ${total} coins${state.night === 5 ? ' (Full Moon double price!)' : ''}.`);
  return true;
}

/** Buy one seed of a crop. */
export function buySeed(state, key) {
  const crop = CROPS[key];
  if (state.coins < crop.seedCost) {
    setToast(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}c).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[key] += 1;
  setToast(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

/** A pest firefly nibbles one growth stage off a planted crop. */
function pestBite(state) {
  const planted = state.plots.map((p, i) => (p.crop && p.stage > 0 ? i : -1)).filter((i) => i >= 0);
  if (planted.length === 0) return;
  const i = pick(state.rng, planted);
  const plot = state.plots[i];
  plot.stage -= 1;
  plot.progress = 0.4;
  plot.pest = true;
  setToast(state, `A pest firefly nibbled your ${CROPS[plot.crop].name}! Click pests to shoo them.`);
}

/** End the night: crops grow by moonlight and water, the tank refills,
 *  pests may bite, and the moon turns. Night 7 ends the season. */
export function endNight(state) {
  const moon = moonOf(state);
  let grown = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      const nearPollinator = state.fireflies.some((f) => f.kind === 'pollinator' && Math.abs(f.target - state.plots.indexOf(plot)) <= 1);
      const thirst = plot.water >= 30;
      if (thirst) {
        // A watered crop advances ~4 stages over its listed nights, faster
        // under a bright moon; pollinators add a little extra.
        const gain = (4 * moon.mult + (nearPollinator ? 0.5 : 0)) / CROPS[plot.crop].nights;
        plot.progress += gain;
        while (plot.progress >= 1 && plot.stage < 4) {
          plot.progress -= 1;
          plot.stage += 1;
          grown += 1;
        }
        if (plot.stage >= 4) plot.progress = 1;
      } else thirsty += 1;
      plot.water = Math.max(0, plot.water - 28);
    } else {
      plot.water = Math.max(0, plot.water - 12);
    }
    plot.pest = false;
    plot.flash = 0;
  }
  // Pests bite on dark nights (new moon and crescents are worst).
  if (state.night <= 2 && state.rng() < 0.55) pestBite(state);
  state.water = Math.min(100, state.water + WATER_REFILL);
  state.nightLog.push({ night: state.night, moon: moon.name, grown, thirsty });
  if (state.night >= SEASON_NIGHTS) {
    state.seasonOver = true;
    state.screen = 'seasonEnd';
    setToast(state, 'The lunar week is over — the season totals are in!');
    return;
  }
  state.night += 1;
  const next = moonOf(state);
  setToast(state, `Night ${state.night} — ${next.name}. ${grown} crops grew${thirsty ? `, ${thirsty} beds too dry to grow` : ''}. Tank refilled +${WATER_REFILL}.`);
}

/** Advance fireflies, twinkles and slow daytime growth while playing. */
export function tick(state, dt) {
  state.time += dt;
  for (const star of state.stars) star.tw += dt * 0.8;
  for (const fly of state.fireflies) {
    fly.phase += dt * 2.2;
    fly.dwell -= dt;
    fly.x += fly.vx * dt + Math.sin(fly.phase) * 6 * dt;
    fly.y += fly.vy * dt + Math.cos(fly.phase * 0.7) * 5 * dt;
    if (fly.x < 240 || fly.x > 1000) fly.vx *= -1;
    if (fly.y < 100 || fly.y > 720) fly.vy *= -1;
    if (fly.dwell <= 0) {
      fly.target = int(state.rng, 0, PLOT_COUNT - 1);
      fly.dwell = 5 + state.rng() * 12;
    }
  }
  // Living growth: watered crops visibly creep forward while you play.
  if (state.screen === 'play') {
    const moon = moonOf(state);
    for (const plot of state.plots) {
      if (plot.flash > 0) plot.flash = Math.max(0, plot.flash - dt * 2);
      if (plot.crop && plot.stage < 4 && plot.water >= 30) {
        plot.progress += (dt * 0.03 * moon.mult) / CROPS[plot.crop].nights;
        if (plot.progress >= 1) {
          plot.progress = 0;
          plot.stage += 1;
        }
      }
    }
  }
}

/** Click a firefly: pollinators grant a blessing, pests get shooed. */
export function clickFirefly(state, x, y) {
  for (const fly of state.fireflies) {
    const d = Math.hypot(fly.x - x, fly.y - y);
    if (d < 22) {
      if (fly.kind === 'pest') {
        state.stats.pestsShooed += 1;
        fly.x = 260 + state.rng() * 700;
        fly.y = 120 + state.rng() * 200;
        fly.dwell = 6;
        setToast(state, 'Pest shooed! Your crops are safe for now.');
      } else {
        const plot = state.plots[fly.target];
        if (plot && plot.crop && plot.stage < 4) {
          plot.progress = Math.min(1, plot.progress + 0.25);
          setToast(state, 'A pollinator firefly blesses a bed — growth blooms!');
        } else {
          setToast(state, 'A friendly firefly dances by, scattering moondust.');
        }
        fly.dwell = 4;
      }
      return true;
    }
  }
  return false;
}

export function startGame(state) {
  state.screen = 'play';
  setToast(state, 'Night 1 — plant seeds, water the beds, harvest under the moon!');
}

export function restartSeason(state) {
  const seed = state.seed;
  const fresh = freshState(seed + 1);
  fresh.screen = 'play';
  return fresh;
}
