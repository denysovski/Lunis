// The ribbed light, drawn pixel by pixel. No library, no WebGL, no endless loop.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const gauss = (d, s) => Math.exp(-(d / s) * (d / s));

// x runs 0 to 1 across, y 0 to 1 down, a is width / height
const SHAPES = {
  arc: (x, y) => { const d = y - (0.66 + 1.1 * (x - 0.5) ** 2); return gauss(d, d < 0 ? 0.13 : 0.24); },
  wave: (x, y) => { const d = y - (0.56 + 0.17 * Math.sin(x * 6.6 + 0.6)); return gauss(d, d < 0 ? 0.11 : 0.2); },
  circle: (x, y, a) => { const r = Math.hypot((x - 0.5) * a, y - 0.64); return 1 / (1 + Math.exp((r - 0.24 * Math.min(1, a * 1.3)) * 34)); },
  // the next three leave room for text: in the middle, in the right corner, along the bottom
  crown: (x, y) => { const d = y - (0.42 + 0.5 * (x - 0.5) ** 2); return gauss(d, d < 0 ? 0.08 : 0.15); },
  edge: (x, y) => { const d = y - (1.5 - 1.15 * x ** 1.3); return gauss(d, d < 0 ? 0.16 : 0.3) * x; },
  horizon: (x, y) => { const d = y - (0.9 + 0.5 * (x - 0.5) ** 2); return gauss(d, d < 0 ? 0.1 : 0.24); },
  rings: (x, y, a) => { const r = Math.hypot((x - 0.5) * a, y - 0.56); return (0.5 + 0.5 * Math.cos(r * 44)) ** 2 * gauss(r, 0.42); },
  rise: (x, y) => { const d = y - (1.08 - 0.72 * x ** 1.6); return gauss(d, d < 0 ? 0.16 : 0.3) * (0.25 + 0.75 * x); },
  tide: (x, y) => Math.max(gauss(y - (0.4 + 0.06 * Math.sin(x * 5)), 0.06) * 0.7, gauss(y - (0.64 + 0.07 * Math.sin(x * 5 + 1.2)), 0.08), gauss(y - (0.9 + 0.05 * Math.sin(x * 4 + 2)), 0.07) * 0.55),
};
const AT = [0, 0.26, 0.56, 0.84, 1];

const palettes = new Map();
function palette(stops) {
  const key = stops.join();
  if (palettes.has(key)) return palettes.get(key);
  const c = stops.map(hex), p = new Float32Array(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const t = i / 1023; let k = 0;
    while (k < 3 && t > AT[k + 1]) k++;
    const f = (t - AT[k]) / (AT[k + 1] - AT[k]);
    for (let j = 0; j < 3; j++) p[i * 3 + j] = c[k][j] + (c[k + 1][j] - c[k][j]) * f;
  }
  palettes.set(key, p);
  return p;
}

// dim keeps the light below white, so a white logo stays readable on it. grow 0 to 1 lets it rise.
export function drawLight(canvas, { shape = 'arc', stops, ribs, dim = 1, grow = 1, width, height } = {}) {
  const w = width || Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 1.5)), h = height || Math.round(canvas.clientHeight * Math.min(devicePixelRatio || 1, 1.5));
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const a = w / h, n = ribs || Math.max(8, Math.round(a * 22)), f = SHAPES[shape] || SHAPES.arc, pal = palette(stops);
  // the light is soft from top to bottom, so every other row is enough on big canvases
  const step = h > 700 ? 2 : 1, rows = Math.ceil(h / step);
  const img = new ImageData(w, rows), px = img.data;
  const shift = (1 - grow) * 0.55;
  for (let i = 0; i < w; i++) {
    const r = (i / w) * n, k = Math.floor(r), u = r - k;
    const x = (k + 0.5 + (u - 0.5) * 3.2) / n;
    const shade = Math.sin(Math.PI * u ** 0.62) ** 1.25;
    for (let j = 0; j < rows; j++) {
      const v = f(x, j / rows - shift, a) * (0.3 + 0.7 * grow);
      const t = Math.min(dim, (v * (0.12 + 0.88 * shade) + 0.035 * shade) * dim);
      const q = Math.min(1023, Math.max(0, Math.round(t * 1023))) * 3, o = (j * w + i) * 4, noise = Math.random() * 1.6 - 0.8;
      px[o] = pal[q] + noise; px[o + 1] = pal[q + 1] + noise; px[o + 2] = pal[q + 2] + noise; px[o + 3] = 255;
    }
  }
  const ctx = canvas.getContext('2d');
  if (step === 1) return ctx.putImageData(img, 0, 0);
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = rows;
  tmp.getContext('2d').putImageData(img, 0, 0);
  ctx.drawImage(tmp, 0, 0, w, h);
}
