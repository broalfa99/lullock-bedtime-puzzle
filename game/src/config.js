// Lullock — tuning for one slow bedtime session.
// Everything here is a calm constant: nothing flashes, nothing rushes.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const MOON = { x: 640, y: 400, r: 168 };
export const RING_R = 318;

// Eight stars, one per hollow. Each star has its own soft colour; its hollow
// wears the same colour, so the player can see where it belongs.
export const STAR_COLORS = [
  '#ffd9a0', // warm honey
  '#a8d8ff', // pale blue
  '#ffc9dd', // soft rose
  '#c9f2d4', // mint
  '#e3c8ff', // lavender
  '#fff3b0', // moonlight yellow
  '#ffb59e', // peach
  '#9fe8e0', // seafoam
];

// Where each star belongs, in radians around the moon (spread unevenly so the
// ring feels hand-placed, not mechanical). None sits near the top of the ring,
// so the stars never crowd the title or the breathing words.
export const STAR_TARGETS = [
  -2.80, -2.15, -0.85, -0.20, 0.45, 1.05, 1.70, 2.35,
];

// How far ahead of its home each star starts (radians of slow turning away).
export const STAR_START_OFFSETS = [
  2.10, 2.65, 1.85, 3.05, 2.35, 1.65, 1.90, 3.10,
];

export const SETTLE_WINDOW = 0.10; // radians either side of home
export const SETTLE_MAX_SPEED = 0.85; // rad/s — only a gentle turn lets a star settle
export const AUTO_DRIFT = 0.018; // rad/s, the ring's own slow breathing
export const KEY_TURN = 0.55; // rad/s while an arrow key is held
export const DRAG_GAIN = 1.0;

export const DIM_START = 0.10; // darkness at the start of the session
export const DIM_END = 0.62; // darkness when the last star is home
export const HUM_START = 0.42; // hum volume at the start
export const HUM_END = 0.05; // hum volume when the last star is home

// The closing breathing cue: three slow breaths, in for 4s, out for 6s.
export const BREATH_IN_S = 4;
export const BREATH_OUT_S = 6;
export const BREATH_CYCLES = 3;
