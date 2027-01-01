import { drawLight } from './light.js';

const brand = JSON.parse(document.getElementById('brand').textContent);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- movement, all of it from ease.css ---------- */
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const ms = (name) => { const v = css(name); return parseFloat(v) * (v.endsWith('ms') ? 1 : 1000); };
// the lead curve for numbers that CSS cannot move, such as a viewBox
function bezier(x1, y1, x2, y2) {
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 18; i++) { at(x1, x2, t) < x ? (lo = t) : (hi = t); t = (lo + hi) / 2; } return at(y1, y2, t); };
}
const lead = bezier(0.2, 0, 0, 1);
const runs = new WeakMap();
function tween(key, from, to, step, time = ms('--t-signature')) {
  cancelAnimationFrame(runs.get(key));
  if (time < 20) return step(to);
  let start;
  runs.set(key, requestAnimationFrame(function frame(now) {
    start ??= now;
    const t = Math.min(1, (now - start) / time), e = lead(t);
    step(t === 1 ? to : from.map((v, i) => v + (to[i] - v) * e));
    if (t < 1) runs.set(key, requestAnimationFrame(frame));
  }));
}
// keep a picture of the old look on top, change what is under it, then wipe the picture away
function wipe(stage, skip, change) {
  $$(':scope > .wipe', stage).forEach((w) => w.remove());
  const old = document.createElement('div'), look = getComputedStyle(stage);
  old.className = 'wipe'; old.inert = true; old.setAttribute('aria-hidden', 'true');
  old.style.cssText = `background:${look.backgroundColor};color:${look.color};--tile-logo:${look.getPropertyValue('--tile-logo') || 'currentColor'}`;
  [...stage.children].filter((c) => !c.matches(skip)).forEach((c) => {
    const k = c.cloneNode(true);
    if (c.tagName === 'CANVAS' && c.width) k.getContext('2d').drawImage(c, 0, 0);
    old.append(k);
  });
  stage.append(old); change();
  old.animate({ clipPath: ['inset(0 0 0 0)', 'inset(0 0 0 100%)'] }, { duration: ms('--t-signature'), easing: css('--ease-lead'), fill: 'forwards' }).finished.then(() => old.remove(), () => {});
}
// things that change place travel there
function travel(els, change) {
  const from = els.map((el) => el.getBoundingClientRect()); change();
  els.forEach((el, i) => { const to = el.getBoundingClientRect(); el.animate({ transform: [`translate(${from[i].x - to.x}px, ${from[i].y - to.y}px)`, 'none'] }, { duration: ms('--t-signature'), easing: css('--ease-lead') }); });
}

/* ---------- small helpers ---------- */
const toastEl = $('[data-toast]');
let toastTimer;
function toast(text) {
  const line = $('span', toastEl), was = toastEl.classList.contains('is-on');
  line.textContent = text;
  if (was) line.animate({ opacity: [0, 1], transform: ['translateY(8px)', 'none'] }, { duration: ms('--t-move'), easing: css('--ease-land') });
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2000);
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
  if (group.classList.contains('seg')) {
    const pill = () => { const on = items.find((i) => i.getAttribute('aria-checked') === 'true'); if (!on) return; group.style.setProperty('--pill-x', `${on.offsetLeft}px`); group.style.setProperty('--pill-w', `${on.offsetWidth}px`); };
    pill(); group.classList.add('has-pill'); group.addEventListener('click', pill); group.addEventListener('keydown', pill);
    new ResizeObserver(pill).observe(group);
  }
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
const mixed = (t) => { const g = brand.gradient.map(rgb), k = Math.min(g.length - 2, Math.floor(t * (g.length - 1))), f = t * (g.length - 1) - k; return '#' + g[k].map((v, i) => Math.round(v + (g[k + 1][i] - v) * f).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const bestInk = (c) => (ratio(c, rgb(brand.white)) >= 3 || ratio(c, rgb(brand.white)) >= ratio(c, rgb(brand.black)) ? 'white' : 'black');
const inkOf = (tile) => (tile?.dataset.ink === 'white' ? brand.white : brand.black);

$$('.logo-tile').forEach((tile) => {
  const seg = $('.seg', tile), picker = $('[data-picker]', tile), grad = $('.grad', picker), hexOut = $('[data-picker-hex]', picker), dots = $$('.dot', picker), colorTab = $('[data-value="color"]', seg);
  let hex = brand.gradient[2];
  tile.dataset.ink = 'black'; colorTab.setAttribute('aria-expanded', 'false');
  const open = (on) => { picker.classList.toggle('is-open', on); picker.inert = !on; tile.classList.toggle('is-picking', on); colorTab.setAttribute('aria-expanded', on); };
  const show = () => {
    const v = tile.dataset.version, ink = v === 'light' ? 'black' : v === 'dark' ? 'white' : bestInk(rgb(hex));
    tile.dataset.ink = ink; tile.style.setProperty('--tile-bg', hex); tile.style.setProperty('--tile-fg', ink === 'white' ? '#fff' : brand.black); tile.style.setProperty('--tile-logo', ink === 'white' ? brand.white : brand.black);
    hexOut.textContent = hex; grad.style.setProperty('--c', hex); dots.forEach((d) => d.classList.toggle('is-now', d.dataset.hex === hex));
  };
  const paint = (next, always) => { const flips = bestInk(rgb(next)) !== tile.dataset.ink; hex = next; always || flips ? wipe(tile, '.bar, .picker, .wipe', show) : show(); };
  choose(seg, (el) => {
    const v = el.dataset.value, same = v === tile.dataset.version;
    if (!same) wipe(tile, '.bar, .picker, .wipe', () => { tile.dataset.version = v; show(); });
    open(v === 'color' && !(same && picker.classList.contains('is-open')));
  });
  grad.addEventListener('input', () => paint(mixed(grad.value / 1000)));
  dots.forEach((d) => d.addEventListener('click', () => {
    if (d.dataset.hex === hex) return;
    paint(d.dataset.hex, true);
    // move the handle to the place of this color, when the gradient has one
    const near = [...Array(101).keys()].map((i) => i / 100).sort((a, c) => dist(mixed(a), hex) - dist(mixed(c), hex))[0];
    tween(grad, [+grad.value], [near * 1000], ([x]) => { grad.value = x; });
  }));
  hexOut.addEventListener('click', () => copy(hex, `Copied ${hex}`));
  addEventListener('pointerdown', (e) => { if (!picker.contains(e.target) && !seg.contains(e.target)) open(false); });
  tile.addEventListener('keydown', (e) => { if (e.key === 'Escape' && picker.classList.contains('is-open')) { open(false); colorTab.focus(); } });
  show();
});
const dist = (a, c) => { const x = rgb(a), y = rgb(c); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };

// the logo as a real picture with a transparent background
function png(type, ink, height) {
  const [, , w, h] = brand.boxes[type].split(' ').map(Number), c = document.createElement('canvas');
  c.height = height; c.width = Math.round((height * w) / h);
  return new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((x) => (x ? done(x) : fail()), 'image/png'); };
    img.onerror = fail;
    img.src = `data:image/svg+xml,${encodeURIComponent(svg(type, ink).replace('<svg ', `<svg width="${w}" height="${h}" `))}`;
  });
}
$$('[data-copy-logo]').forEach((b) => b.addEventListener('click', async () => {
  const picture = png(b.dataset.copyLogo, b.dataset.fill || inkOf(b.closest('.logo-tile')), 512);
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture })]); toast('Logo copied as an image'); }
  catch { toast('This browser cannot copy pictures. Save the PNG instead.'); }
}));
$$('[data-save-logo]').forEach((b) => b.addEventListener('click', async () => {
  const type = b.dataset.saveLogo, ink = inkOf(b.closest('.logo-tile')), name = `${brand.slug}-${type}-${ink === brand.black ? 'black' : 'white'}`;
  if (b.dataset.as === 'svg') return save(new Blob([svg(type, ink)], { type: 'image/svg+xml' }), `${name}.svg`);
  try { save(await png(type, ink, 1024), `${name}.png`); } catch { toast('The picture could not be made. Try the SVG.'); }
}));
$$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy, b.dataset.copy.length < 30 ? `Copied ${b.dataset.copy}` : 'Copied')));

/* ---------- playground ---------- */
const stage = $('[data-play]'), playLight = $('.play-light'), photo = $('.play-photo'), playLogo = $('.play-logo');
const play = { bg: rgb(brand.colors[0].hex), shape: null, photo: false, ink: 'auto', type: 'full' };
const drawPlay = () => drawLight(playLight, { shape: play.shape, stops: brand.stops, dim: 0.56 });
function paint() {
  const ink = play.ink === 'auto' ? bestInk(play.bg) : play.ink;
  playLogo.style.setProperty('--fg', ink === 'white' ? brand.white : brand.black);
}
const change = (fn) => wipe(stage, '.wipe', fn);
function background({ hex, shape = null, src }) {
  change(() => {
    play.shape = shape; play.photo = !!src;
    playLight.classList.toggle('is-on', !!shape); photo.classList.toggle('is-on', !!src);
    if (hex) { play.bg = rgb(hex); stage.style.setProperty('--bg', hex); }
    if (shape) { play.bg = rgb(brand.stops[2]); drawPlay(); }
    paint();
  });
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

// One drawing for all versions. The window over it moves, so the symbol travels to the middle while the name leaves.
const playSvg = $('.logo', playLogo), shapeOf = brand.lockW / brand.size;
const views = { full: [brand.lockW / 2, brand.lockW], symbol: [brand.size / 2, brand.size * 2.3], wordmark: [brand.wordBox[0] + brand.wordBox[2] / 2, brand.wordBox[2] * 1.16] };
let view = views.full;
playSvg.classList.add('morph');
choose($('[data-seg="play-type"]'), (el) => {
  play.type = el.dataset.value; playSvg.dataset.type = play.type;
  playSvg.style.aspectRatio = shapeOf;
  tween(playSvg, view, views[play.type], (v) => { view = v; const [cx, w] = v, h = w / shapeOf; playSvg.setAttribute('viewBox', `${cx - w / 2} ${brand.size / 2 - h / 2} ${w} ${h}`); });
});
choose($('[data-seg="play-ink"]'), (el) => { play.ink = el.dataset.value; change(paint); });
$('#play-size').addEventListener('input', (e) => { playLogo.style.setProperty('--size', `${e.target.value}%`); $('[data-play-size]').textContent = `${e.target.value}%`; });
paint();

/* ---------- clear space ---------- */
const clearSvg = $('[data-clear]'), zone = $('.zone', clearSvg), cornersOf = $$('[data-corner]', clearSvg);
let clearW = brand.lockW;
function drawClear([w]) {
  const c = brand.clear, S = brand.size, full = brand.lockW + 2 * c; clearW = w;
  zone.setAttribute('d', `M${-c} ${-c}H${w + c}V${S + c}H${-c}ZM0 0V${S}H${w}V0Z`);
  [[-c, -c], [w, -c], [-c, S], [w, S]].forEach(([x, y], i) => cornersOf[i].setAttribute('transform', `translate(${x} ${y}) scale(${c / S})`));
  clearSvg.setAttribute('viewBox', `${w / 2 - full / 2} ${-c} ${full} ${S + 2 * c}`);
}
clearSvg.classList.add('morph'); drawClear([clearW]);
choose($('[data-seg="clear-type"]'), (el) => { clearSvg.dataset.type = el.dataset.value; tween(clearSvg, [clearW], [el.dataset.value === 'full' ? brand.lockW : brand.size], drawClear); });

/* ---------- size ---------- */
const size = $('[data-size]'), sizeStage = $('[data-size-stage]'), sizeLogo = $('.size-logo'), { min, recommended, maxShare } = brand.sizes;
let max = 160;
$('.logo', sizeLogo).classList.add('morph');
function setSize() {
  const h = +size.value; fillRange(size);
  sizeLogo.style.setProperty('--h', `${h}px`); sizeLogo.classList.toggle('is-small', h < min); $('.logo', sizeLogo).dataset.type = h < min ? 'symbol' : 'full';
  $('[data-size-out]').textContent = `${h} px`;
}
function setMax() { max = Math.max(min + 1, Math.floor((sizeStage.clientWidth * maxShare) / brand.lockRatio)); size.max = max; setSize(); $$('.size-step').forEach((s) => { s.hidden = s.dataset.h * brand.lockRatio > sizeStage.clientWidth - 40; }); }
size.addEventListener('input', setSize); setMax();
$$('[data-size-to]').forEach((b) => b.addEventListener('click', () => tween(size, [+size.value], [{ min, rec: Math.min(recommended, max), max }[b.dataset.sizeTo]], ([v]) => { size.value = v; setSize(); })));

/* ---------- placement ---------- */
const format = $('[data-format]');
choose($('[data-formats]'), (el) => { format.style.setProperty('--fw', el.dataset.w); format.style.setProperty('--fh', el.dataset.h); format.toggleAttribute('data-wide', +el.dataset.w > +el.dataset.h); });
choose($('[data-corners]'), (el) => travel([$('p', format), $('.format-logo', format)], () => { format.dataset.pos = el.dataset.value; }));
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
// soft scrolling; without Lenis, or with reduced motion, the page scrolls the normal way
const lenis = !calm && window.Lenis ? new window.Lenis({ autoRaf: true, lerp: 0.1, anchors: false }) : null;
const offset = () => -parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
function glide(el) { lenis ? lenis.scrollTo(el, { offset: offset(), duration: 1.3, easing: lead }) : el.scrollIntoView(); }
function go(i) { const c = chapters[i]; if (!c) return; i === 0 && lenis ? lenis.scrollTo(0, { duration: 1.3, easing: lead }) : glide(c); c.focus({ preventScroll: true }); history.replaceState(null, '', `#${c.id}`); }
function current() {
  const line = innerHeight * 0.4; let i = 0;
  chapters.forEach((c, k) => { if (c.getBoundingClientRect().top <= line) i = k; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = chapters.length - 1;
  now = i; $('[data-now]').textContent = chapters[i].dataset.chapter;
  $('[data-top]').classList.toggle('is-over', scrollY > 8);
  links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  steps[0].disabled = i === 0; steps[1].disabled = i === chapters.length - 1;
}
let ticking = false;
addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; current(); }); }, { passive: true });
steps.forEach((b) => b.addEventListener('click', () => go(now + +b.dataset.step)));
links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); dock(false); go(i); }));
$('.home').addEventListener('click', (e) => { e.preventDefault(); go(0); });
current();
