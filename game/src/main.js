// Lullock — wiring: input, the game loop, and the screenshot scenes.
// Open game/index.html in desktop Chrome. No install, no network.
// Drag the ring (or hold ← / →) to turn it slowly; M toggles the sound;
// R begins again after goodnight. ?shot=start|dim|breath stages a screenshot.

import { CANVAS_H, CANVAS_W } from './config.js';
import { createSoftAudio } from './audio.js';
import { createBreath, startBreath, updateBreath } from './breath.js';
import { calmLevel, createPuzzle, updatePuzzle } from './puzzle.js';
import { drawScene } from './render.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const puzzle = createPuzzle();
const breath = createBreath();
const audio = createSoftAudio();

const input = { left: false, right: false, dragDelta: 0 };
let dragging = false;
let lastPointerAngle = 0;

function pointerAngle(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (CANVAS_W / rect.width);
  const y = (e.clientY - rect.top) * (CANVAS_H / rect.height);
  return Math.atan2(y - 400, x - 640);
}

function wrapDelta(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  canvas.classList.add('dragging');
  lastPointerAngle = pointerAngle(e);
  audio.ensure();
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const a = pointerAngle(e);
  input.dragDelta += wrapDelta(a - lastPointerAngle);
  lastPointerAngle = a;
});
function endDrag() {
  dragging = false;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { input.left = true; audio.ensure(); }
  if (e.key === 'ArrowRight') { input.right = true; audio.ensure(); }
  if (e.key === 'm' || e.key === 'M') audio.toggleMute();
  if ((e.key === 'r' || e.key === 'R') && puzzle.phase === 'goodnight') resetSession();
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft') input.left = false;
  if (e.key === 'ArrowRight') input.right = false;
});

function resetSession() {
  const fresh = createPuzzle();
  Object.assign(puzzle, fresh);
  breath.active = false;
  breath.done = false;
  audio.setCalm(0);
}

puzzle.onSettle = (star, count) => {
  audio.chime();
  audio.setCalm(calmLevel(puzzle));
};
puzzle.onComplete = () => {
  startBreath(breath);
  audio.setCalm(1);
};

// ---- screenshot scenes (?shot=...) ---------------------------------------
// start: the bright opening, no star home yet.
// dim: five stars home, the room already half dark.
// breath: the last star home, mid first breath, nearly dark.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'dim' || shot === 'breath') {
  const settleN = shot === 'dim' ? 5 : 8;
  puzzle.stars.forEach((s, i) => {
    if (i < settleN) {
      s.settled = true;
      s.settleAt = 0;
      s.angle = s.target;
    }
  });
  puzzle.settledCount = settleN;
  puzzle.elapsed = 60;
  if (shot === 'breath') {
    puzzle.phase = 'breath';
    startBreath(breath);
    breath.t = 2.2; // mid first in-breath, circle half open
    breath.size = 0.45;
    audio.setCalm(1);
  } else {
    audio.setCalm(calmLevel(puzzle));
  }
}

// ---- the loop ------------------------------------------------------------
let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updatePuzzle(puzzle, dt, input);
  if (puzzle.phase === 'breath' && updateBreath(breath, dt)) {
    puzzle.phase = 'goodnight';
  }
  drawScene(ctx, puzzle, breath, now / 1000);
  frames += 1;
  if (frames === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
