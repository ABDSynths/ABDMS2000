// WebUI/src/ui/parts/wavetableBrowser-waveform.js — SVG waveform preview + HTML escaper (part of wavetableBrowser.js).

// Deterministic pseudo-random waveform based on slot
export function generateMiniWaveformSvg(slot) {
  const seed = slot * 7919;
  const points = [];
  const w = 80, h = 32;
  for (let x = 0; x < w; x++) {
    const t = x / w;
    let y = 0;
    const harmonics = 3 + (slot % 6);
    for (let h_idx = 1; h_idx <= harmonics; h_idx++) {
      const amp = 1.0 / h_idx;
      const phase = ((seed * h_idx * 13) % 1000) / 1000.0;
      y += amp * Math.sin(2 * Math.PI * h_idx * t + phase * 2 * Math.PI);
    }
    const maxAbs = harmonics * 0.6;
    const norm = (y / maxAbs + 1) / 2;
    points.push(`${x},${Math.round(h * (1 - norm * 0.85 - 0.075))}`);
  }
  return `<svg viewBox="0 0 ${w} ${h}" class="wt-mini-wave" xmlns="http://www.w3.org/2000/svg">
    <polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;
}

export function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
