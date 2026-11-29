// Lullock — soft sound, made in code. No audio files, no network.
// A low hum that quiets as the session dims, and one quiet chime each time a
// star settles home. Everything is a sine wave; nothing is sharp.

export function createSoftAudio() {
  let ctx = null;
  let humGain = null;
  let humOscA = null;
  let humOscB = null;
  let muted = false;
  let started = false;
  let calmLevel = 0; // 0 = bright start, 1 = fully dimmed

  function ensure() {
    if (started) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      humGain = ctx.createGain();
      humGain.gain.value = 0;
      humGain.connect(ctx.destination);
      humOscA = ctx.createOscillator();
      humOscA.type = 'sine';
      humOscA.frequency.value = 110; // A2, low and warm
      humOscB = ctx.createOscillator();
      humOscB.type = 'sine';
      humOscB.frequency.value = 165.2; // E3, a soft fifth above
      const gainB = ctx.createGain();
      gainB.gain.value = 0.5;
      humOscA.connect(humGain);
      humOscB.connect(gainB);
      gainB.connect(humGain);
      humOscA.start();
      humOscB.start();
      started = true;
      applyHum();
      return true;
    } catch {
      return false;
    }
  }

  function targetHumVolume() {
    // Imported lazily to keep this module dependency-free at load time.
    const start = 0.42;
    const end = 0.05;
    return start + (end - start) * calmLevel;
  }

  function applyHum() {
    if (!ctx || !humGain) return;
    const vol = muted ? 0 : targetHumVolume();
    humGain.gain.setTargetAtTime(vol, ctx.currentTime, 1.2);
  }

  // calm goes 0 -> 1 as stars settle; the hum follows it down, slowly.
  function setCalm(level) {
    calmLevel = Math.max(0, Math.min(1, level));
    applyHum();
  }

  function chime() {
    if (!ensure() || muted) return;
    try {
      const now = ctx.currentTime;
      // A single soft note, high and quiet, fading over three seconds.
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 880;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 3.1);
      // Its fifth, even quieter, a breath later.
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 1318.5;
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0, now + 0.15);
      g2.gain.linearRampToValueAtTime(0.04, now + 0.2);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);
      osc2.connect(g2);
      g2.connect(ctx.destination);
      osc2.start(now + 0.15);
      osc2.stop(now + 3.2);
    } catch {
      // Sound is a kindness, never a requirement.
    }
  }

  function toggleMute() {
    muted = !muted;
    applyHum();
    return muted;
  }

  return { ensure, setCalm, chime, toggleMute, isMuted: () => muted };
}
