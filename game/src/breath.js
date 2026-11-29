// Lullock — the closing breathing cue.
// Three slow breaths: in for four seconds, out for six. Then goodnight.
// The circle's size is the breath: it grows as you breathe in, shrinks as
// you breathe out. Nothing counts down; the words do the pacing.

import { BREATH_CYCLES, BREATH_IN_S, BREATH_OUT_S } from './config.js';

export function createBreath() {
  return {
    active: false,
    index: 0, // which breath, 0-based
    total: BREATH_CYCLES,
    t: 0, // seconds into the current half-breath
    part: 'in', // 'in' | 'out'
    word: 'Breathe in…',
    size: 0, // 0 = circle small, 1 = circle wide
    done: false,
  };
}

export function startBreath(b) {
  b.active = true;
  b.index = 0;
  b.t = 0;
  b.part = 'in';
  b.word = 'Breathe in…';
  b.size = 0;
  b.done = false;
}

// Returns true the moment the cue finishes.
export function updateBreath(b, dt) {
  if (!b.active || b.done) return false;
  b.t += dt;
  const span = b.part === 'in' ? BREATH_IN_S : BREATH_OUT_S;
  const frac = Math.min(1, b.t / span);
  // Ease in and out, so the circle never jumps.
  const eased = frac * frac * (3 - 2 * frac);
  b.size = b.part === 'in' ? eased : 1 - eased;
  if (frac >= 1) {
    b.t = 0;
    if (b.part === 'in') {
      b.part = 'out';
      b.word = 'Breathe out…';
    } else if (b.index + 1 < b.total) {
      b.index += 1;
      b.part = 'in';
      b.word = 'Breathe in…';
    } else {
      b.done = true;
      return true;
    }
  }
  return false;
}
