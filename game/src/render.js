// Lullock — everything the player sees, drawn in code on one canvas.
// A deep indigo sky, a cream moon, a ring of coloured stars, drifting clouds.
// The whole scene darkens as stars settle home; nothing ever flashes.

import { CANVAS_H, CANVAS_W, DIM_END, DIM_START, MOON, RING_R } from './config.js';
import { calmLevel, starPosition } from './puzzle.js';

// A fixed field of tiny sky stars, seeded once so it never shimmers.
const SKY_STARS = [];
{
  let seed = 20261129;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let i = 0; i < 130; i++) {
    SKY_STARS.push({
      x: rnd() * CANVAS_W,
      y: rnd() * CANVAS_H,
      r: 0.6 + rnd() * 1.5,
      tw: rnd() * Math.PI * 2,
      sp: 0.2 + rnd() * 0.5,
    });
  }
}

// Three slow clouds, drifting across the sky on a long loop.
const CLOUDS = [
  { y: 130, speed: 3.2, scale: 1.0, alpha: 0.10 },
  { y: 620, speed: 2.1, scale: 1.4, alpha: 0.08 },
  { y: 250, speed: 4.4, scale: 0.7, alpha: 0.07 },
];

function drawStarShape(ctx, x, y, r, color, glow) {
  ctx.save();
  ctx.translate(x, y);
  if (glow > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 18 + glow * 22;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  // Five-point star, drawn point by point.
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrescentHollow(ctx, x, y, color, pulse) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.35 + pulse * 0.35;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  // A small crescent: an arc with its inner curve, the star's home.
  ctx.beginPath();
  ctx.arc(0, 0, 17, -0.6, Math.PI * 1.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(5, -2, 13, Math.PI * 0.7, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * 0.55);
  ctx.fillStyle = `rgba(200, 205, 235, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 120, 34, 0, 0, Math.PI * 2);
  ctx.ellipse(-70, 8, 70, 24, 0, 0, Math.PI * 2);
  ctx.ellipse(75, 6, 80, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, p, breath, t) {
  const calm = calmLevel(p);
  const darkness = DIM_START + (DIM_END - DIM_START) * calm;

  // Sky: indigo at the top, deepening toward the bottom.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#1b2350');
  sky.addColorStop(0.55, '#141a3d');
  sky.addColorStop(1, '#0b1026');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Sky stars, twinkling slowly, fading a little as the room darkens.
  const skyAlpha = 1 - calm * 0.45;
  for (const s of SKY_STARS) {
    const a = skyAlpha * (0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw)));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Clouds drift, slow as sleep.
  for (const c of CLOUDS) {
    const x = ((t * c.speed) % (CANVAS_W + 480)) - 240;
    drawCloud(ctx, x, c.y, c.scale, c.alpha * (1 - calm * 0.5));
  }

  // The moon: cream disc, soft craters, a faint halo.
  ctx.save();
  const halo = ctx.createRadialGradient(MOON.x, MOON.y, MOON.r * 0.6, MOON.x, MOON.y, MOON.r * 2.1);
  halo.addColorStop(0, 'rgba(255, 240, 200, 0.20)');
  halo.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(MOON.x - MOON.r * 2.2, MOON.y - MOON.r * 2.2, MOON.r * 4.4, MOON.r * 4.4);
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, MOON.r, 0, Math.PI * 2);
  ctx.fillStyle = '#f7ead0';
  ctx.fill();
  // Craters, painted soft and low-contrast.
  ctx.fillStyle = 'rgba(214, 196, 160, 0.55)';
  const craters = [
    [600, 350, 22], [690, 440, 16], [640, 470, 12], [585, 430, 10], [700, 360, 9],
  ];
  for (const [cx, cy, cr] of craters) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // The guide ring the stars travel on, faint as a pencil line.
  ctx.save();
  ctx.strokeStyle = 'rgba(223, 230, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([2, 9]);
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, RING_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Hollows: one crescent per star, in the star's own colour.
  for (const star of p.stars) {
    const hx = MOON.x + Math.cos(star.target) * RING_R;
    const hy = MOON.y + Math.sin(star.target) * RING_R;
    const isNext = !star.settled && star.id === p.nextStarId;
    const pulse = isNext ? 0.5 + 0.5 * Math.sin(t * 1.4) : 0;
    drawCrescentHollow(ctx, hx, hy, star.color, pulse);
  }

  // The stars themselves, turning slowly around the moon.
  for (const star of p.stars) {
    const pos = starPosition(star, p, RING_R, MOON.x, MOON.y);
    const settledGlow = star.settled ? Math.min(1, (p.elapsed - star.settleAt) / 3) : 0;
    const size = star.settled ? 15 : 13;
    drawStarShape(ctx, pos.x, pos.y, size, star.color, settledGlow);
    if (star.settled) {
      // A settled star leaves a soft ring of light where it came home.
      ctx.save();
      ctx.globalAlpha = 0.25 + settledGlow * 0.35;
      ctx.strokeStyle = star.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24 + settledGlow * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Title and the quiet instruction, high on the screen.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(240, 236, 255, ${0.92 - calm * 0.25})`;
  ctx.font = '44px Georgia, serif';
  ctx.fillText('Lullock', CANVAS_W / 2, 72);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = `rgba(220, 222, 245, ${0.62 - calm * 0.2})`;
  if (p.phase === 'play') {
    ctx.fillText('turn the ring slowly — let each star find its home', CANVAS_W / 2, 104);
  } else {
    ctx.fillText('every star is home', CANVAS_W / 2, 104);
  }
  ctx.restore();

  // Progress: eight small dots under the title, filling as stars settle.
  ctx.save();
  for (let i = 0; i < p.stars.length; i++) {
    const x = CANVAS_W / 2 - 77 + i * 22;
    ctx.beginPath();
    ctx.arc(x, 128, 5, 0, Math.PI * 2);
    ctx.fillStyle = p.stars[i].settled ? p.stars[i].color : 'rgba(223, 230, 255, 0.22)';
    ctx.fill();
  }
  ctx.restore();

  // The closing breathing cue, drawn over the dimmed scene.
  if (p.phase !== 'play') drawBreath(ctx, breath, t);

  // The dimming veil: the room itself grows darker as the session winds down.
  if (darkness > 0.01) {
    ctx.fillStyle = `rgba(4, 6, 18, ${darkness})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    // ...but the breathing circle and its words stay readable: redraw them
    // on top of the veil when the cue is running.
    if (p.phase !== 'play') drawBreath(ctx, breath, t);
  }

  // Goodnight, at the very end.
  if (p.phase === 'goodnight') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(245, 240, 255, 0.95)';
    ctx.font = '40px Georgia, serif';
    ctx.fillText('Goodnight.', CANVAS_W / 2, CANVAS_H / 2 + 150);
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = 'rgba(220, 222, 245, 0.7)';
    ctx.fillText('the moon will keep your stars safe — press R to begin again', CANVAS_W / 2, CANVAS_H / 2 + 186);
    ctx.restore();
  }
}

function drawBreath(ctx, breath, t) {
  if (!breath) return;
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2 - 20;
  // The circle breathes: small while breathing out, wide while breathing in.
  const r = 46 + breath.size * 74;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = '#e8ddff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#cbb8ff';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(245, 240, 255, 0.95)';
  ctx.font = '34px Georgia, serif';
  ctx.fillText(breath.word, cx, cy - r - 26);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = 'rgba(220, 222, 245, 0.7)';
  ctx.fillText(`breath ${breath.index + 1} of ${breath.total}`, cx, cy + r + 34);
  ctx.restore();
}
