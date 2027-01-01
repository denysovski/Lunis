// Turns brand.config.mjs into the finished handbook. No packages needed: node build.mjs
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import brand from './brand.config.mjs';

const b = brand;
const out = (file, text) => writeFileSync(new URL(file, import.meta.url), text);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/* ---------- color maths ---------- */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hsl = (hex) => {
  const [r, g, bl] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, bl), min = Math.min(r, g, bl), l = (max + min) / 2, d = max - min;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : max === r ? ((g - bl) / d + 6) % 6 : max === g ? (bl - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
};
const color = (id) => b.colors.find((c) => c.id === id);
const black = color('black').hex, white = color('white').hex;
const textOn = (c) => (c.logo === 'white' ? '#ffffff' : black);
const inkOn = (c) => (c.logo === 'white' ? white : black);

/* ---------- the logo ---------- */
const S = b.symbol.size;
const W = b.wordmark.box;
const lockW = Math.ceil(W[0] + W[2]);
const parts = b.symbol.parts.map((p) => `<path class="part" data-part="${p.id}" data-motion="${p.motion}" d="${p.d}"/>`).join('');
const word = `<path class="word" d="${b.wordmark.d}"/>`;
const boxes = {
  full: `0 0 ${lockW} ${S}`,
  symbol: `0 0 ${S} ${S}`,
  wordmark: W.map((v) => +v.toFixed(2)).join(' '),
};
const inner = { full: parts + word, symbol: parts, wordmark: word };
const logo = (type = 'full', attrs = '') => `<svg class="logo" data-type="${type}" viewBox="${boxes[type]}" fill="currentColor" ${attrs || `role="img" aria-label="${esc(b.name)} ${type === 'full' ? 'logo' : type}"`}>${inner[type]}</svg>`;
const mark = (type = 'full') => logo(type, 'aria-hidden="true"');
const logoFile = (type, fill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${boxes[type]}" fill="${fill}">${inner[type].replace(/ (class|data-part|data-motion)="[^"]*"/g, '')}</svg>\n`;

/* ---------- small pieces ---------- */
const icon = (d) => `<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  prev: icon('M12 5l-5 5 5 5'), next: icon('M8 5l5 5-5 5'), replay: icon('M4 10a6 6 0 1 0 2-4.5M6 2.5v3.2h3.2'),
  copy: icon('M7 7V3.5h9.5V13H13M3.5 7H13v9.5H3.5z'), down: icon('M10 3v10M5.5 9L10 13.5 14.5 9M4 17h12'), up: icon('M10 13V3.5M5.5 8L10 3.5 14.5 8M4 17h12'),
};
const seg = (name, label, items, active = 0) => `<div class="seg" role="radiogroup" aria-label="${esc(label)}" data-seg="${name}">${items.map(([v, t], i) => `<button type="button" role="radio" aria-checked="${i === active}" tabindex="${i === active ? 0 : -1}" data-value="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
const head = (title, text, id = '') => `<header class="head"><h3${id ? ` id="${id}"` : ''}>${esc(title)}</h3><p>${esc(text)}</p></header>`;
const light = (shape, extra = '') => `<canvas class="light" data-light="${shape}" ${extra} aria-hidden="true"></canvas>`;
const section = (title, text, body) => `<section class="block" data-reveal>${head(title, text)}${body}</section>`;
const chapter = (id, title, body) => `<section class="chapter" id="${id}" data-chapter="${esc(title)}" tabindex="-1"><h2>${esc(title)}</h2>${body}</section>`;

/* ---------- logo chapter ---------- */
const grid = (() => { let d = ''; for (let v = -24; v <= S + 24; v += 8) d += `M${v} -24V${S + 24}M-24 ${v}H${S + 24}`; return d; })();
const clear = S * b.clearspace.ratio;
const measure = (m) => {
  const v = m.x1 === m.x2, t = 2;
  const ends = v ? `M${m.x1 - t} ${m.y1}h${2 * t}M${m.x1 - t} ${m.y2}h${2 * t}` : `M${m.x1} ${m.y1 - t}v${2 * t}M${m.x2} ${m.y1 - t}v${2 * t}`;
  const x = v ? m.x1 + (m.x1 < 0 ? -3 : 3) : (m.x1 + m.x2) / 2, y = v ? (m.y1 + m.y2) / 2 + 1.4 : m.y1 + (m.y1 < 0 ? -2.6 : 6);
  return `<path d="M${m.x1} ${m.y1}L${m.x2} ${m.y2}${ends}"/><text x="${x}" y="${y}" text-anchor="${v ? (m.x1 < 0 ? 'end' : 'start') : 'middle'}">${m.label}</text>`;
};
const toggle = (name, label, on) => `<button type="button" class="toggle" aria-pressed="${on}" data-layer="${name}">${label}</button>`;

const construction = section('Construction', b.construction.text, `
<div class="panel build">
  <div class="bar">${toggle('geometry', 'Geometry', true)}${toggle('grid', 'Grid', true)}${toggle('measures', 'Measurements', true)}${toggle('clear', 'Clear space', false)}${toggle('fill', 'Fill', false)}</div>
  <svg class="blueprint" viewBox="${-clear - 4} ${-clear - 4} ${S + 2 * clear + 8} ${S + 2 * clear + 8}" role="img" aria-label="Construction of the ${esc(b.name)} symbol">
    <g class="l-grid is-on"><path d="${grid}"/></g>
    <g class="l-clear"><path fill-rule="evenodd" d="M${-clear} ${-clear}H${S + clear}V${S + clear}H${-clear}ZM0 0V${S}H${S}V0Z"/></g>
    <g class="l-parts">${parts}</g>
    <g class="l-geometry is-on">${b.construction.geometry}</g>
    <g class="l-measures is-on">${b.construction.measures.map(measure).join('')}</g>
  </svg>
</div>
<dl class="specs">${b.construction.table.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`);

const motion = section('Motion', b.motion.text, `
<div class="panel dark stage" data-motion-stage><div class="motion-logo">${logo()}</div><button type="button" class="chip on-dark" data-replay>${I.replay}Play again</button></div>`);

const versionBar = (type) => `<div class="bar">${seg(`version-${type}`, `${type} version`, [['light', 'On light'], ['dark', 'On dark'], ['color', 'On color']])}</div>
  <div class="picker" data-picker role="group" aria-label="Background color" inert><input class="grad" type="range" min="0" max="1000" value="667" aria-label="Color from the brand gradient" style="--grad:linear-gradient(90deg, ${b.gradient.join(', ')})"><div class="picker-row">${b.colors.slice(0, 5).map((c) => `<button type="button" class="dot" data-hex="${c.hex}" aria-label="${esc(c.name)}" style="--c:${c.hex}"></button>`).join('')}<button type="button" class="picker-hex" data-picker-hex aria-label="Copy this color">${b.gradient[2]}</button></div></div>`;
const logoTile = (type, name, big) => `<div class="panel logo-tile${big ? ' wide' : ''}" data-version="light">${versionBar(type)}
  <button type="button" class="logo-copy" data-copy-logo="${type}" aria-label="Copy the ${name.toLowerCase()} as an image">${mark(type)}</button>
  <div class="foot"><span>${name}</span><span class="foot-actions"><button type="button" class="link" data-save-logo="${type}" data-as="svg">SVG</button><button type="button" class="link" data-save-logo="${type}" data-as="png">PNG</button></span></div></div>`;
const logos = section('Logos', b.logos.text, `<div class="logo-grid">${logoTile('full', 'Full logo', true)}${logoTile('symbol', 'Symbol')}${logoTile('wordmark', 'Wordmark')}</div>`);

const swatch = (c, i) => `<button type="button" role="radio" class="swatch" aria-checked="${i === 0}" tabindex="${i ? -1 : 0}" data-bg="${c.hex}" aria-label="${esc(c.name)}" style="--c:${c.hex}"></button>`;
const playground = section('Playground', b.playground.text, `
<div class="play">
  <div class="panel play-stage" data-play style="--bg:${b.colors[0].hex}"><canvas class="play-light" aria-hidden="true"></canvas><img class="play-photo" alt="" hidden><div class="play-logo">${logo()}</div></div>
  <div class="panel controls">
    <div class="field"><span class="label" id="l-bg">Background</span><div class="swatches" role="radiogroup" aria-labelledby="l-bg" data-swatches>${b.colors.slice(0, 7).map(swatch).join('')}${['arc', 'wave', 'rise'].map((s) => `<button type="button" role="radio" class="swatch" aria-checked="false" tabindex="-1" data-shape="${s}" aria-label="Light, ${s}"><canvas data-light="${s}" data-dim="0.6" data-ribs="5" aria-hidden="true"></canvas></button>`).join('')}</div></div>
    <div class="field"><label class="label" for="hex">Your color</label><input id="hex" class="input" type="text" inputmode="text" autocomplete="off" spellcheck="false" maxlength="7" placeholder="${b.colors[0].hex}" aria-describedby="hex-help"><span class="help" id="hex-help" hidden>Write six characters, for example ${b.colors[0].hex}</span></div>
    <label class="upload">${I.up}<span>Use your own picture</span><input type="file" accept="image/*" data-photo></label>
    <div class="field"><span class="label">Logo</span>${seg('play-type', 'Logo version', [['full', 'Full'], ['symbol', 'Symbol'], ['wordmark', 'Name']])}</div>
    <div class="field"><span class="label">Logo color</span>${seg('play-ink', 'Logo color', [['auto', 'Auto'], ['white', 'White'], ['black', 'Black']])}</div>
    <div class="field"><label class="label" for="play-size">Size</label><div class="range-row"><input id="play-size" class="range" type="range" min="20" max="80" value="46"><output for="play-size" data-play-size>46%</output></div></div>
  </div>
</div>`);

const clearspace = section('Clear space', b.clearspace.text, `
<div class="panel stage clear-stage"><div class="bar">${seg('clear-type', 'Logo version', [['full', 'Full logo'], ['symbol', 'Symbol']])}</div>
<svg class="clear-svg logo" data-clear data-type="full" viewBox="${-clear} ${-clear} ${lockW + 2 * clear} ${S + 2 * clear}" role="img" aria-label="Clear space around the logo"><path class="zone" fill-rule="evenodd" d=""/><g class="corners">${`<g data-corner>${b.symbol.parts.map((p) => `<path d="${p.d}"/>`).join('')}</g>`.repeat(4)}</g><g fill="currentColor">${inner.full}</g></svg>
</div>`);

const z = b.sizes;
const sizes = section('Size', z.text, `
<div class="panel size-stage" data-size-stage><div class="size-logo" style="--shift:${(((lockW - S) / 2 / lockW) * 100).toFixed(2)}%">${logo()}</div></div>
<div class="panel size-controls"><div class="bar flow"><button type="button" class="chip" data-size-to="min">Minimum</button><button type="button" class="chip" data-size-to="rec">Recommended</button><button type="button" class="chip" data-size-to="max">Maximum</button></div>
<div class="range-row"><input class="range" type="range" min="16" max="160" value="${z.recommended}" aria-label="Logo height in pixels" data-size><output data-size-out>${z.recommended} px</output></div></div>
<div class="panel size-steps">${z.steps.map((h) => `<div class="size-step" data-h="${h}">${logo('full', `aria-hidden="true" style="height:${h}px"`)}<span>${h} px${h === z.min ? ', minimum' : h === z.recommended ? ', recommended' : ''}</span></div>`).join('')}</div>`);

const logoColors = section('Logo colors', b.logoColors.text, `
<div class="tiles">${b.logoOn.map((id) => { const c = color(id); return `<button type="button" class="tile" style="--bg:${c.hex};--fg:${textOn(c)};--logo:${inkOn(c)}" data-copy-logo="full" data-fill="${inkOn(c)}" aria-label="Copy the ${c.logo} logo for ${esc(c.name)}">${mark()}<span>${esc(c.name)}</span></button>`; }).join('')}</div>`);

const pl = b.placement;
const placement = section('Placement', pl.text, `
<div class="place"><div class="panel place-stage"><div class="format" data-format style="--fw:${pl.formats[0].w};--fh:${pl.formats[0].h}" data-pos="br"><div class="cols">${'<i></i>'.repeat(4)}</div><p>${esc(pl.headline)}</p><div class="format-logo">${mark()}</div></div></div>
<div class="panel controls"><div class="field"><span class="label">Format</span><div class="list" role="radiogroup" aria-label="Format" data-formats>${pl.formats.map((f, i) => `<button type="button" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-w="${f.w}" data-h="${f.h}"><span>${esc(f.name)}</span><span>${f.w} × ${f.h}</span></button>`).join('')}</div></div>
<div class="field"><span class="label">Logo corner</span><div class="corners-pick" role="radiogroup" aria-label="Logo corner" data-corners>${[['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right']].map(([v, t]) => `<button type="button" role="radio" aria-checked="${v === 'br'}" tabindex="${v === 'br' ? 0 : -1}" data-value="${v}">${t}</button>`).join('')}</div></div>
<div class="field"><button type="button" class="toggle" aria-pressed="true" data-columns>Show columns</button></div></div></div>`);

const misuse = section('Misuse', b.misuse.text, `
<div class="wrong">${b.misuse.items.map((m) => `<button type="button" class="wrong-tile" aria-pressed="false" data-wrong="${m.id}"><span class="bad">${m.id === 'busy' ? '<i class="busy"></i>' : ''}${mark(m.id === 'crop' || m.id === 'move' ? 'symbol' : 'full')}</span><span class="good">${mark(m.id === 'crop' || m.id === 'move' ? 'symbol' : 'full')}</span><span class="wrong-label"><span class="is-bad">${esc(m.label)}</span><span class="is-good">This is right</span></span></button>`).join('')}</div>`);

/* ---------- color chapter ---------- */
const values = (c) => ({ HEX: c.hex, RGB: rgb(c.hex).join(', '), HSL: ((h) => `${h[0]}, ${h[1]}, ${h[2]}`)(hsl(c.hex)) });
const palette = section('Palette', b.colorText, `
<div class="palette">${b.colors.map((c) => `<div class="color${c.big ? ' big' : ''}" style="--bg:${c.hex};--fg:${textOn(c)}"><div class="color-top"><strong>${esc(c.name)}</strong><span>${esc(c.role)}</span></div><div class="color-values">${Object.entries(values(c)).map(([k, v]) => `<button type="button" data-copy="${k === 'HEX' ? v : `${k.toLowerCase()}(${k === 'HSL' ? v.replace(/, (\d+), (\d+)/, ', $1%, $2%') : v})`}"><span>${k}</span><span>${v}</span></button>`).join('')}</div></div>`).join('')}</div>
<button type="button" class="gradient" style="background:linear-gradient(90deg, ${b.gradient.join(', ')})" data-copy="linear-gradient(90deg, ${b.gradient.join(', ')})"><span>${esc(b.gradientText)}</span><span>Copy CSS</span></button>`);
const pick = (name, label, active) => `<div class="field"><span class="label">${label}</span><div class="swatches" role="radiogroup" aria-label="${label}" data-pick="${name}">${b.colors.map((c) => `<button type="button" role="radio" class="swatch" aria-checked="${c.id === active}" tabindex="${c.id === active ? 0 : -1}" data-hex="${c.hex}" data-name="${esc(c.name)}" aria-label="${esc(c.name)}" style="--c:${c.hex}"></button>`).join('')}</div></div>`;
const contrast = section('Contrast', b.contrastText, `
<div class="play"><div class="panel contrast-stage" data-contrast style="--bg:${black};--fg:${white}"><p class="contrast-big">${esc(b.type.sample)}</p><p>${esc(b.applications.webText)}</p></div>
<div class="panel controls">${pick('bg', 'Background', 'black')}${pick('fg', 'Text', 'white')}<div class="ratio"><strong data-ratio>18.3</strong><span>to 1</span></div><p class="verdict" data-contrast-verdict role="status"></p></div></div>`);

/* ---------- type chapter ---------- */
const t = b.type;
const tester = section(t.family, t.text, `
<div class="panel tester"><div class="bar flow">${seg('weight', 'Weight', t.weights.map((w) => [w.value, w.name]))}<div class="range-row"><input class="range" type="range" min="17" max="118" value="88" aria-label="Text size in pixels" data-type-size><output data-type-out>88 px</output></div></div>
<div class="tester-text" contenteditable="plaintext-only" role="textbox" aria-label="Write your own text" spellcheck="false" data-tester>${esc(t.sample)}</div>
<div class="glyphs" aria-hidden="true">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&@?!%()'].map((g) => `<span>${esc(g)}</span>`).join('')}</div></div>`);
const scale = section('Type scale', 'Seven sizes are enough for a website, a post and a slide. Click a row to copy it as CSS.', `
<div class="panel scale">${t.scale.map((s) => `<button type="button" data-copy="font: 400 ${s.px}px/${s.lh} &quot;${esc(t.family)}&quot;, sans-serif; letter-spacing: ${s.ls}em;"><span class="scale-name" style="--px:${s.px};letter-spacing:${s.ls}em">${esc(s.name)}</span><span>${s.px} px</span></button>`).join('')}</div>`);

/* ---------- light and use ---------- */
const shapes = b.light.shapes;
const lights = section('Shapes', b.light.text, `
<div class="panel dark light-stage" data-light-stage>${light('arc', 'data-main')}<button type="button" class="chip on-dark" data-save-light>${I.down}Save as PNG</button></div>
<div class="shape-row" role="radiogroup" aria-label="Shape of the light" data-shapes>${shapes.map(([v, n], i) => `<button type="button" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-value="${v}"><canvas data-light="${v}" data-ribs="10" aria-hidden="true"></canvas><span>${n}</span></button>`).join('')}</div>
<dl class="rules">${b.light.rules.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);

const a = b.applications;
const use = section('In use', a.text, `
<div class="use">
  <div class="panel use-cards"><div class="card card-light">${logo('symbol', 'aria-hidden="true" class="ghost"')}${mark()}<p>${esc(a.cardLine)}</p></div><div class="card card-dark">${light('edge')}${mark()}<p>${esc(a.person.name)}<br>${esc(a.person.role)}<br>${esc(a.person.email)}</p></div></div>
  <div class="panel use-poster"><div class="poster">${light('circle')}<p>${esc(a.poster)}</p>${mark()}</div></div>
  <div class="panel use-badge"><div class="badge">${light('crown')}<i></i>${mark()}<p>${esc(a.person.role)}<strong>${esc(a.person.name)}</strong></p></div></div>
  <div class="panel use-web"><div class="web">${light('horizon')}<div class="web-nav">${mark()}<span>${a.webNav.map((n) => `<span>${esc(n)}</span>`).join('')}</span></div><p class="web-title">${esc(a.web)}</p><p class="web-text">${esc(a.webText)}</p><div class="web-actions"><span>${esc(a.webActions[0])}</span><span>${esc(a.webActions[1])}</span></div></div></div>
</div>`);

/* ---------- files ---------- */
rmSync(new URL('files/', import.meta.url), { recursive: true, force: true });
mkdirSync(new URL('files/', import.meta.url), { recursive: true });
const files = [];
for (const [type, name] of [['full', 'logo'], ['symbol', 'symbol'], ['wordmark', 'wordmark']]) for (const [ink, hex] of [['black', black], ['white', white]]) {
  const file = `${slug}-${name}-${ink}.svg`; out(`files/${file}`, logoFile(type, hex)); files.push([file, { full: 'Full logo', symbol: 'Symbol', wordmark: 'Wordmark' }[type] + `, ${ink}`, 'SVG']);
}
out(`files/${slug}-tokens.css`, `/* ${b.name} ${b.version} */\n:root {\n${b.colors.map((c) => `  --${slug}-${c.id}: ${c.hex};`).join('\n')}\n  --${slug}-gradient: linear-gradient(90deg, ${b.gradient.join(', ')});\n  --${slug}-font: "${t.family}", system-ui, sans-serif;\n${t.scale.map((s) => `  --${slug}-${s.name.toLowerCase().replace(/ /g, '-')}: ${s.px}px;`).join('\n')}\n}\n`);
files.push([`${slug}-tokens.css`, 'Colors and type', 'CSS']);
out(`files/${slug}-tokens.json`, JSON.stringify({ color: Object.fromEntries(b.colors.map((c) => [c.id, { $type: 'color', $value: c.hex, $description: c.role }])), font: { family: { $type: 'fontFamily', $value: t.family } }, size: Object.fromEntries(t.scale.map((s) => [s.name.toLowerCase().replace(/ /g, '-'), { $type: 'dimension', $value: `${s.px}px` }])) }, null, 2) + '\n');
files.push([`${slug}-tokens.json`, 'Design tokens', 'JSON']);

const md = `# ${b.title}

Version ${b.version}, ${b.date}. ${b.description}

${b.note}

## The idea

${b.intro.idea}. ${b.intro.ideaText}

${b.symbol.parts.map((p) => `- ${p.name}: ${p.meaning}`).join('\n')}

## Logo

- Versions: ${b.logos.text.replace(/ Click.*$/, '')}
- Construction: ${b.construction.text}
- Clear space: ${b.clearspace.text}
- Size: ${z.text} Recommended height ${z.recommended} px.
- Colors: ${b.logoColors.text}
- Placement: ${pl.text}
- Motion: ${b.motion.text}

Measurements on a symbol ${S} px wide:

${b.construction.table.map(([k, v]) => `- ${k}: ${v} px`).join('\n')}

Misuse:

${b.misuse.items.map((m) => `- ${m.label}`).join('\n')}

## Color

${b.colorText.replace(/ Click.*$/, '')}

${b.colors.map((c) => { const v = values(c); return `- ${c.name} ${v.HEX}, RGB ${v.RGB}, HSL ${v.HSL}. ${c.role}. Use the ${c.logo} logo on it.`; }).join('\n')}

Gradient: ${b.gradient.join(', ')}

## Typography

${t.family}. ${t.text} ${t.source}

${t.scale.map((s) => `- ${s.name}: ${s.px} px, line height ${s.lh}, letter spacing ${s.ls} em`).join('\n')}

## ${b.light.name}

${b.light.text.replace(/ Choose.*$/, '')}

${b.light.rules.map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## In use

${a.text}

## Contact

Designed by ${b.contact.designer.name}, ${b.contact.designer.role}: ${b.contact.designer.links.map((l) => l[2]).join(', ')}
`;
out(`files/${slug}-handbook.md`, md);
files.push([`${slug}-handbook.md`, 'Handbook as text', 'MD']);

const downloads = section('Files', b.downloads.text, `
<div class="take"><button type="button" class="button" data-copy-handbook>${I.copy}Copy the whole handbook</button><button type="button" class="button quiet" data-print>Print or save as PDF</button></div>
<div class="panel files">${files.map(([f, n, k]) => `<a href="files/${f}" download><span>${esc(n)}</span><span>${k}</span>${I.down}</a>`).join('')}</div>`);

/* ---------- page ---------- */
const chapters = [
  ['logo', 'Logo', construction + motion + logos + playground + clearspace + sizes + logoColors + placement + misuse],
  ['color', 'Color', palette + contrast], ['typography', 'Typography', tester + scale],
  ['light', b.light.name, lights], ['applications', 'Applications', use], ['downloads', 'Downloads', downloads],
];
const nav = [['introduction', 'Introduction'], ...chapters.map(([id, n]) => [id, n])];
const ct = b.contact;
const ext = (href, body) => `<a href="${href}" target="_blank" rel="noopener">${body}</a>`;
const data = { name: b.name, slug, black, white, colors: b.colors, boxes, size: S, lockW, wordBox: W, clear, gradient: b.gradient, stops: b.light.stops, sizes: z, lockRatio: lockW / S, logos: { full: logoFile('full', 'INK'), symbol: logoFile('symbol', 'INK'), wordmark: logoFile('wordmark', 'INK') }, handbook: md };

const html = `<!doctype html>
<html lang="${b.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(b.title)}</title>
<meta name="description" content="${esc(b.description)}">
<meta name="keywords" content="${esc(b.keywords.join(', '))}">
<meta name="author" content="${esc(ct.designer.name)}">
<meta name="robots" content="${b.index ? 'index, follow' : 'noindex'}">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<link rel="canonical" href="${b.url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(b.title)}">
<meta property="og:description" content="${esc(b.description)}">
<meta property="og:url" content="${b.url}">
<meta property="og:image" content="${b.url}assets/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/host-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/ease.css">
<link rel="stylesheet" href="assets/css/brand.css">
<link rel="stylesheet" href="assets/css/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: b.title, description: b.description, url: b.url, inLanguage: b.lang, version: b.version, keywords: b.keywords.join(', '), creator: { '@type': 'Person', name: ct.designer.name, sameAs: ct.designer.links.map((l) => l[2]) } })}</script>
</head>
<body>
<a class="skip" href="#logo">Skip to the guidelines</a>
<header class="top" data-top><div class="top-in">
  <a class="home" href="#introduction" aria-label="${esc(b.name)}, back to the start">${mark()}</a>
  <div class="contact" data-contact>
    <div class="contact-panel" id="contact" data-lenis-prevent role="dialog" aria-label="Contact" inert>
      <div class="contact-in">
        <section><h2>${esc(ct.designer.name)}</h2><p>${esc(ct.designer.role)}</p><ul>${ct.designer.links.map(([n, h, u]) => `<li>${ext(u, `<span>${n}</span><span>${h}</span>`)}</li>`).join('')}</ul></section>
        <section><h2>${esc(ct.company.name)}</h2><p>${esc(ct.company.note)}</p><dl>${ct.company.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
      </div>
    </div>
    <button type="button" class="contact-button" aria-expanded="false" aria-controls="contact"><span>Contact</span><i aria-hidden="true"></i></button>
  </div>
</div></header>

<main>
<section class="chapter intro" id="introduction" data-chapter="Introduction" tabindex="-1">
  <div class="hero">${light('arc', 'data-hero')}<div class="hero-top">${mark()}<span>Version ${b.version}, ${b.date}</span></div><h1>${esc(b.intro.heading)}</h1></div>
  <div class="lead" data-reveal><p>${esc(b.intro.lead)}</p></div>
  <section class="block idea" data-reveal>${head(b.intro.idea, b.intro.ideaText).replace(/h3/g, 'h2')}
    <div class="panel idea-stage" data-idea><div class="idea-symbol">${logo('symbol')}</div><div class="idea-list">${b.symbol.parts.map((p, i) => `<button type="button" data-part-for="${p.id}" aria-pressed="${i === 0}"><strong>${esc(p.name)}</strong><span>${esc(p.meaning)}</span></button>`).join('')}</div></div>
  </section>
</section>
${chapters.map(([id, n, body]) => chapter(id, n, body)).join('\n')}
</main>

<footer class="end"><p>${esc(b.note)}</p><p>Designed by ${ext(ct.designer.links[0][2], esc(ct.designer.name))}. ${ext(ct.repo, 'Source on GitHub')}</p></footer>

<nav class="dock" aria-label="Chapters" data-dock>
  <div class="dock-panel" id="chapters" inert><ul>${nav.map(([id, n]) => `<li><a href="#${id}">${esc(n)}</a></li>`).join('')}</ul></div>
  <div class="dock-bar"><button type="button" data-step="-1" aria-label="Previous chapter">${I.prev}</button><button type="button" class="dock-now" aria-expanded="false" aria-controls="chapters"><span>${esc(b.name)}</span><strong data-now>Introduction</strong></button><button type="button" data-step="1" aria-label="Next chapter">${I.next}</button></div>
</nav>
<div class="toast" data-toast><div class="toast-in"><svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="M4.5 10.5l3.6 3.6 7.4-8"/></svg><span role="status" aria-live="polite"></span></div></div>
<script type="application/json" id="brand">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="assets/js/vendor/lenis.min.js" defer></script>
<script type="module" src="assets/js/app.js"></script>
</body>
</html>
`;
out('index.html', html);

out('assets/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -32 ${S + 64} ${S + 64}"><rect x="-32" y="-32" width="${S + 64}" height="${S + 64}" rx="34" fill="${b.colors[0].hex}"/><g fill="#fff">${b.symbol.parts.map((p) => `<path d="${p.d}"/>`).join('')}</g></svg>\n`);
out('404.html', `<!doctype html><html lang="${b.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found, ${esc(b.name)}</title><link rel="stylesheet" href="${new URL(b.url).pathname}assets/css/ease.css"><link rel="stylesheet" href="${new URL(b.url).pathname}assets/css/brand.css"><link rel="stylesheet" href="${new URL(b.url).pathname}assets/css/site.css"></head><body><main class="lost"><h1>This page is not in the handbook</h1><p>The address may have changed.</p><a class="button" href="${new URL(b.url).pathname}">Open the guidelines</a></main></body></html>\n`);
out('robots.txt', b.index ? `User-agent: *\nAllow: /\n\nSitemap: ${b.url}sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${b.url}</loc></url></urlset>\n`);
out('llms.txt', `# ${b.title}\n\n> ${b.description}\n\n${b.note}\n\n- [Handbook as text](${b.url}files/${slug}-handbook.md)\n- [Design tokens](${b.url}files/${slug}-tokens.json)\n`);
console.log(`${b.name}: index.html and ${files.length} files written`);
