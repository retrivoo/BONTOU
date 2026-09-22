// Tiny level-up celebration: a short arpeggio via Web Audio + a haptic buzz.
// No asset files needed. Fails silently if the browser blocks it.
export function celebrateLevelUp() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      const ctx = new AC();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const t = ctx.currentTime + i * 0.12;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.32);
      });
      setTimeout(() => ctx.close(), 1200);
    }
  } catch (e) {}
  try {
    if (navigator.vibrate) navigator.vibrate([40, 50, 40, 50, 80]);
  } catch (e) {}
}