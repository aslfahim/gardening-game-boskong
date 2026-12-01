// Moonpetal Nights — screenshot scenes behind ?shot=cover|title|harvest|night.
// Each scene presets the game's real state (the same state a player reaches
// by playing) with a fixed seed, so the same URL always renders the same
// frame. The cover shows the full game: beds at several growth stages, the
// watering can in hand, the seed pouch, the harvest basket and the lunar
// calendar — all on screen at once.
import { freshState, endNight } from './state.js';

/** A mid-season garden: every bed planted, stages 0–4 all visible. */
function stageCover(state) {
  const plan = [
    ['moonpetal', 4, 1], ['glowberry', 3, 0.55], ['starpetal', 2, 0.7], ['nightmelon', 1, 0.4],
    ['glowberry', 4, 1], ['moonpetal', 2, 0.3], ['nightmelon', 3, 0.8], ['starpetal', 4, 1],
    ['moonpetal', 1, 0.6], ['nightmelon', 2, 0.2], ['glowberry', 0, 0.1], ['starpetal', 3, 0.45],
  ];
  state.plots.forEach((plot, i) => {
    const [crop, stage, progress] = plan[i];
    plot.crop = crop;
    plot.stage = stage;
    plot.progress = progress;
    plot.water = [82, 64, 48, 91, 76, 35, 58, 88, 70, 42, 95, 61][i];
  });
  state.night = 3;
  state.coins = 86;
  state.water = 72;
  state.seeds = { moonpetal: 4, glowberry: 3, starpetal: 2, nightmelon: 1 };
  state.harvest = { moonpetal: 2, glowberry: 1, starpetal: 0, nightmelon: 0 };
  state.stats.planted = 12;
  state.stats.harvested = 3;
  state.stats.coinsEarned = 36;
  state.nightLog = [
    { night: 1, moon: 'New Moon', grown: 4, thirsty: 0 },
    { night: 2, moon: 'Waxing Crescent', grown: 6, thirsty: 1 },
  ];
  state.selectedSeed = 'glowberry';
  state.tool = 'can';
  state.mouse = { x: 560, y: 330, inside: true };
  state.screen = 'play';
}

/** Full Moon night: the payoff night, beds glowing, fireflies thick. */
function stageNight(state) {
  stageCover(state);
  state.night = 5;
  state.coins = 134;
  state.water = 88;
  state.harvest = { moonpetal: 3, glowberry: 2, starpetal: 1, nightmelon: 0 };
  state.stats.harvested = 6;
  state.stats.coinsEarned = 74;
  state.nightLog.push({ night: 3, moon: 'First Quarter', grown: 5, thirsty: 0 });
  state.nightLog.push({ night: 4, moon: 'Waxing Gibbous', grown: 7, thirsty: 1 });
  state.mouse = { x: 700, y: 520, inside: true };
}

/** A finished season, with the totals panel on screen. */
function stageHarvest(state) {
  stageCover(state);
  state.night = 7;
  state.coins = 212;
  state.water = 45;
  state.harvest = { moonpetal: 1, glowberry: 0, starpetal: 2, nightmelon: 1 };
  state.stats = {
    planted: 18, harvested: 14, sold: 9, coinsEarned: 186,
    watered: 41, pestsShooed: 5, bestCrop: 'moonpetal', bestCropCount: 6,
  };
  state.nightLog = [
    { night: 5, moon: 'Full Moon', grown: 8, thirsty: 0 },
    { night: 6, moon: 'Waning Gibbous', grown: 4, thirsty: 2 },
    { night: 7, moon: 'Last Quarter', grown: 3, thirsty: 1 },
  ];
  state.seasonOver = true;
  state.screen = 'seasonEnd';
}

/**
 * Build the state for a screenshot scene. Returns the state to render.
 * `name` is the ?shot= value; `seed` the ?seed= value (default 7).
 */
export function stageShot(name, seed = 7) {
  const state = freshState(seed);
  state.time = 2.5; // let fireflies and stars settle into a lively pose
  if (name === 'cover') stageCover(state);
  else if (name === 'night') stageNight(state);
  else if (name === 'harvest') stageHarvest(state);
  else state.screen = 'title'; // 'title' and anything unknown
  return state;
}

/** Advance a staged state a few frames so animations settle. */
export function settle(state, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i += 1) {
    // Reuse the live tick for fireflies/stars only; growth is frozen here
    // because staged states are snapshots, not a live session.
    state.time += 1 / 60;
    for (const star of state.stars) star.tw += (1 / 60) * 0.8;
    for (const fly of state.fireflies) {
      fly.phase += (1 / 60) * 2.2;
      fly.x += fly.vx * (1 / 60);
      fly.y += fly.vy * (1 / 60);
    }
  }
}

export { endNight };
