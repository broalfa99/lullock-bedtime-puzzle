// Lullock — the puzzle itself: one slow ring of stars turning around the moon.
// There is no score, no timer and no fail state. A star settles home when the
// ring turns it gently into its hollow; once home it stays, glowing softly.

import {
  AUTO_DRIFT,
  DRAG_GAIN,
  KEY_TURN,
  SETTLE_MAX_SPEED,
  SETTLE_WINDOW,
  STAR_COLORS,
  STAR_START_OFFSETS,
  STAR_TARGETS,
} from './config.js';

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createPuzzle() {
  const stars = STAR_TARGETS.map((target, i) => ({
    id: i,
    color: STAR_COLORS[i],
    target,
    // Each star starts turned away from its home by its own offset.
    angle: wrapAngle(target + STAR_START_OFFSETS[i]),
    settled: false,
    settleAt: 0, // seconds since session start, for the glow's slow bloom
  }));
  return {
    ringAngle: 0, // total turning applied by the player (radians)
    ringSpeed: 0, // smoothed rad/s, for the gentle-turn settle rule
    stars,
    settledCount: 0,
    elapsed: 0,
    phase: 'play', // 'play' -> 'breath' -> 'goodnight'
    // The star the player should watch next: the unsettled one nearest home.
    nextStarId: 0,
  };
}

// The ring turns by drag, by arrow keys, and by its own slow drift.
export function updatePuzzle(p, dt, input) {
  p.elapsed += dt;
  let turn = AUTO_DRIFT;
  if (input.left) turn -= KEY_TURN;
  if (input.right) turn += KEY_TURN;
  if (input.dragDelta !== 0) turn += (input.dragDelta * DRAG_GAIN) / Math.max(dt, 0.001);
  input.dragDelta = 0;

  // Smooth the speed so a flick does not count as a gentle turn.
  p.ringSpeed += (turn - p.ringSpeed) * Math.min(1, dt * 6);
  p.ringAngle = wrapAngle(p.ringAngle + turn * dt);

  if (p.phase !== 'play') return;

  for (const star of p.stars) {
    if (star.settled) continue;
    const current = wrapAngle(star.angle + p.ringAngle);
    const diff = Math.abs(wrapAngle(current - star.target));
    if (diff < SETTLE_WINDOW && Math.abs(p.ringSpeed) < SETTLE_MAX_SPEED) {
      star.settled = true;
      star.settleAt = p.elapsed;
      star.angle = star.target; // snap home, gently
      p.settledCount += 1;
      p.onSettle?.(star, p.settledCount);
      if (p.settledCount === p.stars.length) {
        p.phase = 'breath';
        p.onComplete?.();
      }
    }
  }

  // Point the soft pulse at the unsettled star nearest its home.
  let best = null;
  let bestDiff = Infinity;
  for (const star of p.stars) {
    if (star.settled) continue;
    const diff = Math.abs(wrapAngle(wrapAngle(star.angle + p.ringAngle) - star.target));
    if (diff < bestDiff) {
      bestDiff = diff;
      best = star;
    }
  }
  p.nextStarId = best ? best.id : -1;
}

export function calmLevel(p) {
  return p.settledCount / p.stars.length;
}

// Where a star is drawn right now (canvas coordinates, moon at origin angle).
export function starPosition(star, p, ringR, cx, cy) {
  const a = star.settled ? star.target : wrapAngle(star.angle + p.ringAngle);
  return { x: cx + Math.cos(a) * ringR, y: cy + Math.sin(a) * ringR, angle: a };
}
