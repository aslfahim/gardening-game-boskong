// Moonpetal Nights — bootstrap: build the state (or a staged screenshot
// scene from ?shot= / ?seed=), start the render loop, wire input.
import { freshState, tick } from './state.js';
import { render, W, H } from './render.js';
import { bindInput } from './input.js';
import { stageShot, settle } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;

let state = shot ? stageShot(shot, seed) : freshState(seed);
if (shot) settle(state, 1.5);

let current = state;
bindInput(canvas, current, (fresh) => {
  current = fresh;
  state = fresh;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Screenshot scenes are frozen snapshots; live play ticks the world.
  if (!shot) tick(current, dt);
  render(ctx, current);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
