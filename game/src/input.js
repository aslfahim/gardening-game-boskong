// Moonpetal Nights — mouse and keyboard input. Clicks are routed through
// the same hit regions render.js draws, so what you see is what you click.
import { CROPS, CROP_KEYS } from './crops.js';
import { hitRegions } from './render.js';
import { plantAt, waterAt, harvestAt, sellHarvest, buySeed, endNight, startGame, restartSeason, clickFirefly, setToast } from './state.js';
import { sfx, setMuted, startPad } from './audio.js';

function inside(px, py, r) {
  return r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function canvasPos(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (ev.clientX - rect.left) * scaleX, y: (ev.clientY - rect.top) * scaleY };
}

export function bindInput(canvas, state, onRestart) {
  const regions = () => hitRegions(state);

  canvas.addEventListener('mousemove', (ev) => {
    const p = canvasPos(canvas, ev);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    const r = regions();
    state.hoverPlot = -1;
    for (let i = 0; i < r.plots.length; i += 1) {
      if (inside(p.x, p.y, r.plots[i])) state.hoverPlot = i;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hoverPlot = -1;
  });

  canvas.addEventListener('click', (ev) => {
    startPad();
    const p = canvasPos(canvas, ev);
    if (state.screen === 'title') {
      sfx.night();
      startGame(state);
      return;
    }
    if (state.screen === 'seasonEnd') {
      if (state.seasonOver) {
        const fresh = restartSeason(state);
        onRestart(fresh);
      }
      return;
    }
    if (state.screen !== 'play') return;
    const r = regions();
    // Fireflies first — they drift over the beds.
    if (clickFirefly(state, p.x, p.y)) {
      sfx.shoo();
      return;
    }
    // Seed pouch.
    for (const key of CROP_KEYS) {
      if (inside(p.x, p.y, r.seeds[key])) {
        if (state.selectedSeed === key && state.seeds[key] === 0) {
          buySeed(state, key);
          sfx.coin();
        } else {
          state.selectedSeed = key;
          state.tool = 'trowel';
          sfx.click();
          setToast(state, `${CROPS[key].name} selected — click an empty bed to plant.`);
        }
        return;
      }
    }
    // Tools.
    for (const id of ['trowel', 'can', 'basket']) {
      if (inside(p.x, p.y, r.tools[id])) {
        state.tool = id;
        sfx.click();
        return;
      }
    }
    // Sell + end night.
    if (inside(p.x, p.y, r.sell)) {
      if (sellHarvest(state)) sfx.coin();
      else sfx.error();
      return;
    }
    if (inside(p.x, p.y, r.endNight)) {
      endNight(state);
      if (state.screen === 'seasonEnd') sfx.fullMoon();
      else if (state.night === 5) sfx.fullMoon();
      else sfx.night();
      return;
    }
    // Beds.
    for (let i = 0; i < r.plots.length; i += 1) {
      if (!inside(p.x, p.y, r.plots[i])) continue;
      const plot = state.plots[i];
      if (state.tool === 'can') {
        if (waterAt(state, i)) sfx.water();
        else sfx.error();
      } else if (state.tool === 'basket') {
        if (harvestAt(state, i)) sfx.harvest();
        else if (plot.crop) { setToast(state, 'Not ripe yet — keep watering and wait for the moon.'); sfx.error(); }
        else sfx.error();
      } else {
        if (plantAt(state, i)) sfx.plant();
        else if (plot.crop) { setToast(state, 'This bed is already planted.'); sfx.error(); }
        else sfx.error();
      }
      return;
    }
  });

  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === 'm') {
      state.muted = !state.muted;
      setMuted(state.muted);
      setToast(state, state.muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (k === 'enter' && state.screen === 'title') {
      startPad();
      startGame(state);
      sfx.night();
      return;
    }
    if (k === 'r') {
      const fresh = restartSeason(state);
      onRestart(fresh);
      sfx.click();
      return;
    }
    if ((k === 'p' || k === 'escape') && (state.screen === 'play' || state.screen === 'paused')) {
      state.screen = state.screen === 'play' ? 'paused' : 'play';
      sfx.click();
      return;
    }
    if (state.screen !== 'play') return;
    if (k >= '1' && k <= '4') {
      const key = CROP_KEYS[Number(k) - 1];
      state.selectedSeed = key;
      state.tool = 'trowel';
      sfx.click();
      return;
    }
    if (k === 't') { state.tool = 'trowel'; sfx.click(); }
    if (k === 'c') { state.tool = 'can'; sfx.click(); }
    if (k === 'b') { state.tool = 'basket'; sfx.click(); }
    if (k === ' ') {
      ev.preventDefault();
      endNight(state);
      if (state.night === 5) sfx.fullMoon();
      else sfx.night();
    }
  });
}
