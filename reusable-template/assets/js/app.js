import { drawLight } from './light.js';

const brand = JSON.parse(document.getElementById('brand').textContent);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- small helpers ---------- */
const toastEl = $('[data-toast]');
let toastTimer;
function toast(text) {
  toastEl.textContent = text; toastEl.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 1800);
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast('Your browser did not allow copying. Use the files in Downloads.'); }
}
function save(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(`Saved ${name}`);
}
// one choice out of a group: click, arrows, Home and End
function choose(group, onPick) {
  const items = $$('[role="radio"]', group);
  const set = (el, focus) => { items.forEach((i) => { i.setAttribute('aria-checked', i === el); i.tabIndex = i === el ? 0 : -1; }); if (focus) el.focus(); onPick(el); };
  group.addEventListener('click', (e) => { const el = e.target.closest('[role="radio"]'); if (el) set(el); });
  group.addEventListener('keydown', (e) => {
    const i = items.indexOf(document.activeElement); if (i < 0) return;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return; e.preventDefault(); set(items[(to + items.length) % items.length], true);
  });
  return { clear: () => items.forEach((i) => i.setAttribute('aria-checked', 'false')) };
}
const fillRange = (r) => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
$$('.range').forEach((r) => { fillRange(r); r.addEventListener('input', () => fillRange(r)); });

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

/* ---------- light ---------- */
const lightOf = (c, extra) => drawLight(c, { shape: c.dataset.light, stops: brand.stops, ribs: +c.dataset.ribs || undefined, dim: +c.dataset.dim || 1, ...extra });
const ease = (t) => 1 - 2 ** (-10 * t);
function rise(c, ms = 1200) {
  if (calm || !c.clientWidth) return lightOf(c);
  const start = performance.now(), size = { width: Math.round(c.clientWidth / 2), height: Math.round(c.clientHeight / 2) };
  const id = (c._run = (c._run || 0) + 1);
  (function frame(now) {
    if (c._run !== id) return;
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    if (t >= 1) return lightOf(c);
    lightOf(c, { ...size, grow: ease(t) }); requestAnimationFrame(frame);
  })(start);
}
const drawn = new WeakSet();
const lights = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting || drawn.has(target)) return;
  drawn.add(target); 'hero' in target.dataset ? rise(target) : lightOf(target);
}), { rootMargin: '400px' });
$$('canvas[data-light]').forEach((c) => lights.observe(c));
let lastWidth = innerWidth, resizeTimer;
addEventListener('resize', () => { if (innerWidth === lastWidth) return; lastWidth = innerWidth; clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { $$('canvas[data-light]').forEach((c) => drawn.has(c) && lightOf(c)); if (play.shape) drawPlay(); setMax(); }, 160); });

const main = $('[data-main]');
choose($('[data-shapes]'), (el) => { main.dataset.light = el.dataset.value; drawn.add(main); rise(main, 700); });
$('[data-save-light]').addEventListener('click', () => {
  const c = document.createElement('canvas'); lightOf(c, { shape: main.dataset.light, width: 2400, height: 1350 });
  c.toBlob((b) => save(b, `${brand.slug}-light-${main.dataset.light}.png`), 'image/png');
});

/* ---------- entrances ---------- */
const seen = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach((el) => seen.observe(el));

const motion = $('.motion-logo');
const replay = () => { motion.classList.remove('is-play'); void motion.offsetWidth; motion.classList.add('is-play'); };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { replay(); o.disconnect(); } }, { threshold: 0.5 }).observe($('[data-motion-stage]'));
$('[data-replay]').addEventListener('click', replay);

/* ---------- the idea ---------- */
const idea = $('[data-idea]'), ideaButtons = $$('[data-part-for]', idea);
const lit = (id) => $$('.part', idea).forEach((p) => p.classList.toggle('is-lit', p.dataset.part === id));
ideaButtons.forEach((b) => b.addEventListener('click', () => { ideaButtons.forEach((x) => x.setAttribute('aria-pressed', x === b)); lit(b.dataset.partFor); }));
lit(ideaButtons[0].dataset.partFor);

/* ---------- construction ---------- */
$$('[data-layer]').forEach((b) => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
  $(b.dataset.layer === 'fill' ? '.l-parts' : `.l-${b.dataset.layer}`).classList.toggle('is-on', on);
}));

/* ---------- copy and save the logo ---------- */
const svg = (type, ink) => brand.logos[type].replace('INK', ink).trim();
const inkOf = (tile) => (tile?.dataset.version === 'light' ? brand.black : brand.white);
$$('.logo-tile').forEach((t) => choose($('.seg', t), (el) => { t.dataset.version = el.dataset.value; }));
$$('[data-copy-logo]').forEach((b) => b.addEventListener('click', () => copy(svg(b.dataset.copyLogo, b.dataset.fill || inkOf(b.closest('.logo-tile'))), 'Logo copied as SVG')));
$$('[data-save-logo]').forEach((b) => b.addEventListener('click', () => {
  const type = b.dataset.saveLogo, ink = inkOf(b.closest('.logo-tile')), name = `${brand.slug}-${type}-${ink === brand.black ? 'black' : 'white'}`;
  const [, , w, h] = brand.boxes[type].split(' ').map(Number);
  if (b.dataset.as === 'svg') return save(new Blob([svg(type, ink)], { type: 'image/svg+xml' }), `${name}.svg`);
  const c = document.createElement('canvas'); c.height = 1024; c.width = Math.round((1024 * w) / h);
  const img = new Image();
  img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((x) => save(x, `${name}.png`), 'image/png'); };
  img.onerror = () => toast('The picture could not be made. Try the SVG.');
  img.src = `data:image/svg+xml,${encodeURIComponent(svg(type, ink).replace('<svg ', `<svg width="${w}" height="${h}" `))}`;
}));
$$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy, b.dataset.copy.length < 30 ? `Copied ${b.dataset.copy}` : 'Copied')));

/* ---------- playground ---------- */
const stage = $('[data-play]'), playLight = $('.play-light'), photo = $('.play-photo'), playLogo = $('.play-logo'), verdict = $('[data-play-verdict]');
const play = { bg: rgb(brand.colors[0].hex), shape: null, photo: false, ink: 'auto', type: 'full' };
const drawPlay = () => drawLight(playLight, { shape: play.shape, stops: brand.stops, dim: 0.56 });
function paint() {
  const w = rgb(brand.white), k = rgb(brand.black), better = ratio(play.bg, w) >= 3 || ratio(play.bg, w) >= ratio(play.bg, k) ? 'white' : 'black';
  const ink = play.ink === 'auto' ? better : play.ink, r = ratio(play.bg, ink === 'white' ? w : k);
  playLogo.style.setProperty('--fg', ink === 'white' ? brand.white : brand.black);
  const h = playLogo.clientWidth * (play.type === 'symbol' ? 0.42 : 1 / brand.lockRatio);
  verdict.textContent = r < 3 ? `Too little contrast. Use the ${better} logo here.` : play.type !== 'symbol' && h < brand.sizes.min ? 'Too small for the name. Use the symbol.' : play.photo ? `Use a calm part of the picture. The ${ink} logo suits it best.` : `This works. Contrast ${r.toFixed(1)} to 1.`;
}
function background({ hex, shape = null, src }) {
  play.shape = shape; play.photo = !!src;
  playLight.classList.toggle('is-on', !!shape); photo.classList.toggle('is-on', !!src);
  if (hex) { play.bg = rgb(hex); stage.style.setProperty('--bg', hex); }
  if (shape) { play.bg = rgb(brand.stops[2]); drawPlay(); }
  paint();
}
const hexField = $('#hex'), hexHelp = $('#hex-help');
const swatches = choose($('[data-swatches]'), (el) => { hexField.value = ''; hexHelp.hidden = true; background(el.dataset.shape ? { shape: el.dataset.shape } : { hex: el.dataset.bg }); });
hexField.addEventListener('input', () => {
  const v = hexField.value.trim().replace(/^#?/, '#'), ok = /^#[0-9a-f]{6}$/i.test(v);
  hexHelp.hidden = ok || v.length < 7 && document.activeElement === hexField && /^#[0-9a-f]*$/i.test(v);
  if (ok) { swatches.clear(); background({ hex: v }); }
});
hexField.addEventListener('blur', () => { const v = hexField.value.trim(); hexHelp.hidden = !v || /^#?[0-9a-f]{6}$/i.test(v); });
$('[data-photo]').addEventListener('change', (e) => {
  const file = e.target.files[0]; if (!file) return;
  if (!file.type.startsWith('image/')) return toast('This file is not a picture');
  if (photo.src) URL.revokeObjectURL(photo.src);
  photo.onload = () => {
    photo.hidden = false;
    const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true });
    const { naturalWidth: w, naturalHeight: h } = photo; x.drawImage(photo, w * 0.2, h * 0.3, w * 0.6, h * 0.4, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data, sum = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) sum[j] += d[i + j];
    play.bg = sum.map((v) => v / 576); swatches.clear(); requestAnimationFrame(() => background({ src: true }));
  };
  photo.onerror = () => toast('This picture could not be opened. Try a JPG or PNG.');
  photo.src = URL.createObjectURL(file); e.target.value = '';
});
choose($('[data-seg="play-type"]'), (el) => {
  play.type = el.dataset.value; const s = $('.logo', playLogo), [, , w, h] = brand.boxes[play.type].split(' ');
  s.dataset.type = play.type; s.setAttribute('viewBox', brand.boxes[play.type]); s.style.aspectRatio = `${w} / ${h}`;
  $$('.part', s).forEach((p) => p.toggleAttribute('hidden', play.type === 'wordmark')); $('.word', s).toggleAttribute('hidden', play.type === 'symbol'); paint();
});
choose($('[data-seg="play-ink"]'), (el) => { play.ink = el.dataset.value; paint(); });
$('#play-size').addEventListener('input', (e) => { playLogo.style.setProperty('--size', `${e.target.value}%`); $('[data-play-size]').textContent = `${e.target.value}%`; paint(); });
paint();

/* ---------- clear space ---------- */
choose($('[data-seg="clear-type"]'), (el) => $$('[data-clear]').forEach((s) => s.toggleAttribute('hidden', s.dataset.clear !== el.dataset.value)));

/* ---------- size ---------- */
const size = $('[data-size]'), sizeStage = $('[data-size-stage]'), sizeLogo = $('.size-logo'), { min, recommended, maxShare } = brand.sizes;
let max = 160;
function setSize() {
  const h = +size.value; fillRange(size);
  sizeLogo.style.setProperty('--h', `${h}px`); sizeLogo.classList.toggle('is-small', h < min);
  $('[data-size-out]').textContent = `${h} px`;
  $('[data-size-verdict]').textContent = h < min ? 'Too small for the name. The symbol takes over.' : h === min ? 'The smallest full logo.' : h >= max ? 'The largest logo here. It takes half of the layout width.' : h === recommended ? 'The recommended size for a website header.' : 'A good size for the full logo.';
}
function setMax() { max = Math.max(min + 1, Math.floor((sizeStage.clientWidth * maxShare) / brand.lockRatio)); size.max = max; setSize(); $$('.size-step').forEach((s) => { s.hidden = s.dataset.h * brand.lockRatio > sizeStage.clientWidth - 40; }); }
size.addEventListener('input', setSize); setMax();
$$('[data-size-to]').forEach((b) => b.addEventListener('click', () => { size.value = { min, rec: recommended, max }[b.dataset.sizeTo]; setSize(); }));

/* ---------- placement ---------- */
const format = $('[data-format]');
choose($('[data-formats]'), (el) => { format.style.setProperty('--fw', el.dataset.w); format.style.setProperty('--fh', el.dataset.h); format.toggleAttribute('data-wide', +el.dataset.w > +el.dataset.h); });
choose($('[data-corners]'), (el) => { format.dataset.pos = el.dataset.value; });
$('[data-columns]').addEventListener('click', (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); format.classList.toggle('no-cols', !on); });

/* ---------- misuse ---------- */
$$('[data-wrong]').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

/* ---------- contrast ---------- */
const con = $('[data-contrast]'), pair = { bg: brand.black, fg: brand.white };
function contrast() {
  con.style.setProperty('--bg', pair.bg); con.style.setProperty('--fg', pair.fg);
  const r = ratio(rgb(pair.bg), rgb(pair.fg));
  $('[data-ratio]').textContent = (Math.floor(r * 10) / 10).toFixed(1);
  $('[data-contrast-verdict]').textContent = r >= 4.5 ? 'Good for text of any size.' : r >= 3 ? 'Only for large text, from 24 px up.' : 'Do not use this pair for text.';
}
$$('[data-pick]').forEach((g) => choose(g, (el) => { pair[g.dataset.pick] = el.dataset.hex; contrast(); }));
contrast();

/* ---------- type ---------- */
const tester = $('.tester'), typeSize = $('[data-type-size]');
const setType = () => { tester.style.setProperty('--ts', `${typeSize.value}px`); $('[data-type-out]').textContent = `${typeSize.value} px`; };
if (innerWidth < 768) { typeSize.value = 52; fillRange(typeSize); } setType();
typeSize.addEventListener('input', setType);
choose($('[data-seg="weight"]'), (el) => tester.style.setProperty('--tw', el.dataset.value));

/* ---------- downloads ---------- */
$('[data-copy-handbook]').addEventListener('click', () => copy(brand.handbook, 'The whole handbook is copied'));
$('[data-print]').addEventListener('click', () => { $$('canvas[data-light]').forEach((c) => { if (!drawn.has(c)) { drawn.add(c); lightOf(c); } }); motion.classList.add('is-play'); print(); });

/* ---------- panels that open out of a button ---------- */
function opener(button, panel) {
  const root = button.closest('[data-contact], [data-dock]');
  const set = (open, back) => {
    if (open) panel.style.setProperty('--ph', `${panel.offsetHeight}px`);
    panel.classList.toggle('is-open', open); panel.inert = !open; button.setAttribute('aria-expanded', open);
    if (!open && back) button.focus();
  };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) set(false, true); });
  addEventListener('pointerdown', (e) => { if (!root.contains(e.target)) set(false); });
  root.addEventListener('focusout', (e) => { if (e.relatedTarget && !root.contains(e.relatedTarget)) set(false); });
  return set;
}
opener($('.contact-button'), $('#contact'));
const dock = opener($('.dock-now'), $('#chapters'));

/* ---------- chapters ---------- */
const chapters = $$('[data-chapter]'), links = $$('#chapters a'), steps = $$('[data-step]');
let now = 0;
function go(i) { const c = chapters[i]; if (!c) return; c.scrollIntoView(); c.focus({ preventScroll: true }); history.replaceState(null, '', `#${c.id}`); }
function current() {
  const line = innerHeight * 0.4; let i = 0;
  chapters.forEach((c, k) => { if (c.getBoundingClientRect().top <= line) i = k; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = chapters.length - 1;
  now = i; $('[data-now]').textContent = chapters[i].dataset.chapter;
  links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  steps[0].disabled = i === 0; steps[1].disabled = i === chapters.length - 1;
}
let ticking = false;
addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; current(); }); }, { passive: true });
steps.forEach((b) => b.addEventListener('click', () => go(now + +b.dataset.step)));
links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); dock(false); go(i); }));
current();
