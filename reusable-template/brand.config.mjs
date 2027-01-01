// Start here. This file holds everything that belongs to the brand.
// Replace the texts, colors and paths, run "node build.mjs" and open index.html.
// Fonts and interface colors are in assets/css/brand.css.

export default {
  name: 'Brand',
  title: 'Brand Guidelines Template',
  kind: 'What the company does',
  version: '1.0',
  date: 'Month and year',
  lang: 'en',
  url: 'https://denysovski.github.io/Lunis/reusable-template/',
  index: false, // true lets search engines find the page
  description: 'An empty brand guidelines website. Add your logo, colors and type and get an interactive handbook.',
  keywords: ['brand guidelines template', 'brand book template', 'brand identity', 'logo guidelines', 'design system'],
  note: 'This is an empty template. The logo, the colors and the texts are there to be replaced.',

  intro: {
    heading: 'Brand guidelines',
    lead: 'Write one sentence about what the reader finds here and who it is for.',
    idea: 'Name the idea behind the symbol',
    ideaText: 'Explain in two or three short sentences where the symbol comes from and what people should remember about it.',
  },

  // The symbol sits on a square grid. Each part is its own path, so it can explain itself and move on its own.
  // motion: up, right or rise
  symbol: {
    size: 96,
    parts: [
      { id: 'one', name: 'First part', meaning: 'Say what this part stands for.', motion: 'up', d: 'M0 0H44V96H0Z' },
      { id: 'two', name: 'Second part', meaning: 'Say what this part stands for.', motion: 'right', d: 'M52 52H96V96H52Z' },
      { id: 'three', name: 'Third part', meaning: 'Say what this part stands for.', motion: 'rise', d: 'M52 22A22 22 0 1 0 96 22A22 22 0 1 0 52 22Z' },
    ],
  },
  // The name in outlines, already placed next to the symbol. box = x, y, width, height of the letters.
  wordmark: {
    box: [135.2, 8.4, 265.9, 78.4],
    d: 'M135.22 85.5V10.5H163.02Q170.91 10.5 176.13 13.02Q181.34 15.53 183.95 19.84Q186.56 24.14 186.56 29.57Q186.56 35.32 184.06 39.18Q181.56 43.04 177.54 45.07Q173.53 47.11 168.99 47.61L170.63 46.5Q175.56 46.61 179.58 49.11Q183.6 51.61 186.01 55.75Q188.42 59.9 188.42 65.04Q188.42 70.75 185.59 75.41Q182.77 80.08 177.36 82.79Q171.95 85.5 164.02 85.5ZM145.29 77.16H162.86Q170.16 77.16 174.14 73.74Q178.13 70.33 178.13 64.2Q178.13 58.11 173.97 54.52Q169.8 50.92 162.57 50.92H145.29ZM145.29 43.02H162.03Q168.9 43.02 172.57 39.76Q176.24 36.5 176.24 30.84Q176.24 25.35 172.66 22.06Q169.08 18.77 161.78 18.77H145.29ZM195.47 85.5V32.36H205.54V40.67Q207.4 36.57 210.54 34.27Q213.69 31.96 218.11 31.96H225.98V41.23H217.1Q213.63 41.23 211.03 43.16Q208.42 45.09 206.98 49.32Q205.54 53.55 205.54 60.39V85.5ZM250.67 86.79Q244.28 86.79 239.92 84.57Q235.57 82.36 233.37 78.68Q231.17 75 231.17 70.82Q231.17 62.22 237.4 57.63Q243.63 53.04 253.76 53.04Q258.23 53.04 261.89 53.72Q265.54 54.4 267.86 55.18V52.82Q267.86 46.09 264.31 42.71Q260.77 39.34 254.85 39.34Q250.09 39.34 246.57 41.29Q243.05 43.25 242.16 48.01H232.2Q232.85 42.26 236.11 38.51Q239.38 34.76 244.31 32.91Q249.24 31.07 254.85 31.07Q266.22 31.07 272.07 36.98Q277.93 42.88 277.93 52.82V68.36Q277.93 72.29 278.41 74.1Q278.89 75.91 280.07 76.34Q281.25 76.77 283.24 76.77H283.95V85.5H281.76Q276.54 85.5 273.14 83.81Q269.74 82.11 268.55 77.02Q266.05 81.16 261.69 83.97Q257.33 86.79 250.67 86.79ZM252.37 78.67Q256.96 78.67 260.24 76.38Q263.53 74.09 265.42 70.37Q267.31 66.66 267.56 62.46Q265.14 61.75 261.67 61.13Q258.19 60.5 254.67 60.5Q247.76 60.5 244.55 63.25Q241.35 66.01 241.35 70.24Q241.35 73.87 244.23 76.27Q247.11 78.67 252.37 78.67ZM290.39 85.5V32.36H300.47V41.09Q303.11 36.42 307.8 33.75Q312.49 31.07 318.42 31.07Q327.93 31.07 333.5 36.92Q339.07 42.77 339.07 54.69V85.5H329V55.74Q329 47.72 325.67 43.71Q322.34 39.7 315.82 39.7Q309.19 39.7 304.83 44.45Q300.47 49.21 300.47 58V85.5ZM372.02 86.79Q364.2 86.79 358.29 83.14Q352.38 79.5 349.06 73.16Q345.73 66.82 345.73 58.82Q345.73 50.79 349.06 44.52Q352.38 38.25 358.33 34.66Q364.27 31.07 372.09 31.07Q378.54 31.07 383.48 33.67Q388.42 36.27 391.1 40.9V8.36H401.17V85.5H391.1V76.95Q388.56 80.73 383.91 83.76Q379.26 86.79 372.02 86.79ZM373.47 78.01Q378.64 78.01 382.56 75.59Q386.47 73.17 388.72 68.88Q390.96 64.59 390.96 58.93Q390.96 53.23 388.72 48.93Q386.47 44.62 382.56 42.23Q378.64 39.85 373.47 39.85Q368.42 39.85 364.44 42.23Q360.47 44.62 358.23 48.91Q355.98 53.2 355.98 58.89Q355.98 64.59 358.23 68.88Q360.47 73.17 364.44 75.59Q368.42 78.01 373.47 78.01Z',
  },

  construction: {
    text: 'Describe the grid of the symbol, the widths that repeat and the shapes it is built from.',
    // Drawn over the symbol, in its own units.
    geometry: '<path d="M48 -14V110M-14 48H110"/><circle cx="74" cy="22" r="22"/><circle class="dot" cx="74" cy="22" r="1.4"/>',
    measures: [
      { x1: 0, y1: -7, x2: 44, y2: -7, label: '44' },
      { x1: -7, y1: 0, x2: -7, y2: 96, label: '96' },
      { x1: 0, y1: 103, x2: 96, y2: 103, label: '96' },
      { x1: 103, y1: 52, x2: 103, y2: 96, label: '44' },
    ],
    table: [['Symbol, width and height', 96], ['First part, width', 44], ['Second part, width', 44], ['Circle, diameter', 44], ['Gap between the parts', 8], ['Clear space', 32]],
  },

  motion: { text: 'Describe the order in which the parts arrive, how long it takes and where it may be used.', background: 'black' },
  logos: { text: 'The full logo is the first choice. Use the symbol alone for icons, avatars and favicons, or where the name is already close by. Click a logo to copy it as an image, ready to paste.' },
  playground: { text: 'Try the logo on any brand color, on the light or on your own picture. It switches between black and white by itself, the way it should in a real layout.' },
  clearspace: { text: 'Keep at least one third of the symbol free on every side. No text, picture edge or other logo enters this area.', ratio: 1 / 3 },
  sizes: {
    text: 'Below 24 px the name stops being readable. From there on use only the symbol. At the other end, the logo never takes more than half of the layout width.',
    min: 24, recommended: 40, maxShare: 0.5, steps: [96, 72, 56, 40, 32, 24],
  },
  logoColors: { text: 'Say which logo belongs on which color. If you are not sure, choose the one with the stronger contrast.' },
  placement: {
    text: 'Describe the columns, the margin and where the logo goes on every format.',
    headline: 'Your headline goes here',
    formats: [
      { id: 'feed', name: 'Feed post', w: 1080, h: 1350 }, { id: 'square', name: 'Square post', w: 1080, h: 1080 },
      { id: 'story', name: 'Story', w: 1080, h: 1920 }, { id: 'banner', name: 'Banner', w: 1920, h: 1080 },
    ],
  },
  misuse: {
    text: 'Always use the supplied files. Press a tile to see the same logo done right.',
    items: [
      { id: 'crop', label: 'Do not crop' }, { id: 'rotate', label: 'Do not rotate' }, { id: 'recolor', label: 'Do not change colors' },
      { id: 'stretch', label: 'Do not stretch' }, { id: 'faint', label: 'Do not lower the contrast' }, { id: 'move', label: 'Do not move the parts' },
      { id: 'effect', label: 'Do not add effects' }, { id: 'outline', label: 'Do not outline' }, { id: 'busy', label: 'Do not use a busy background' },
    ],
  },

  // logo: which version of the logo belongs on this color
  colors: [
    { id: 'accent', name: 'Accent', role: 'Marks the action', hex: '#4A4F57', logo: 'white', big: true },
    { id: 'black', name: 'Black', role: 'Text and dark background', hex: '#0C0D0F', logo: 'white', big: true }, // keep this id
    { id: 'white', name: 'White', role: 'Light background', hex: '#F4F5F6', logo: 'black' }, // keep this id
    { id: 'light', name: 'Light', role: 'Second accent', hex: '#D3D6DA', logo: 'black' },
    { id: 'deep', name: 'Deep', role: 'Shadow', hex: '#2B2E33', logo: 'white' },
    { id: 'surface', name: 'Surface', role: 'Dark panels', hex: '#17191C', logo: 'white' },
    { id: 'line', name: 'Line', role: 'Borders', hex: '#33373D', logo: 'white' },
    { id: 'grey', name: 'Grey', role: 'Quiet text on white', hex: '#6B7078', logo: 'white' },
    { id: 'silver', name: 'Silver', role: 'Quiet text on black', hex: '#A3A8AF', logo: 'black' },
  ],
  logoOn: ['accent', 'light', 'deep', 'black', 'line', 'white'],
  colorText: 'Say what each color is for and which pairs to avoid. Click a value to copy it.',
  gradient: ['#F4F5F6', '#D3D6DA', '#4A4F57', '#0C0D0F'],
  gradientText: 'Gradient',
  contrastText: 'Pick a background and a text color. The result follows WCAG 2.2, where body text needs at least 4.5 to 1.',

  type: {
    family: 'Host Grotesk',
    text: 'Name the typeface, the weights you use and when to use them.',
    source: 'https://fonts.google.com/specimen/Host+Grotesk',
    sample: 'Write your own text here',
    weights: [{ name: 'Regular', value: 400 }, { name: 'Medium', value: 500 }],
    scale: [
      { name: 'Display', px: 118, lh: 1, ls: -0.04 }, { name: 'Title', px: 72, lh: 1.05, ls: -0.035 }, { name: 'Heading', px: 56, lh: 1.1, ls: -0.03 },
      { name: 'Subheading', px: 32, lh: 1.2, ls: -0.02 }, { name: 'Text', px: 20, lh: 1.5, ls: 0 }, { name: 'Small text', px: 17, lh: 1.5, ls: 0 }, { name: 'Label', px: 14, lh: 1.4, ls: 0 },
    ],
  },

  light: {
    name: 'Graphics',
    text: 'Describe the graphic language of the brand. Choose a shape and save it as a background.',
    shapes: [['arc', 'Arc'], ['wave', 'Wave'], ['circle', 'Circle'], ['rings', 'Rings'], ['rise', 'Rise'], ['tide', 'Lines']], // drawings from assets/js/light.js
    stops: ['#0C0D0F', '#2B2E33', '#6B7078', '#D3D6DA', '#F4F5F6'],
    rules: [['Always', 'What every picture has in common.'], ['Good subjects', 'What to show.'], ['Leave out', 'What never appears.']],
  },

  applications: {
    text: 'Say what stays the same on every product, print and screen.',
    person: { name: 'Full name', role: 'Job title', email: 'name@company.example' },
    cardLine: 'One line for the back',
    poster: 'A short message', web: 'The promise of the brand',
    webText: 'One sentence that explains what the company does.', webNav: ['Page', 'Page', 'Page'], webActions: ['Main action', 'Second action'],
  },

  downloads: { text: 'Take single files or the whole handbook. The text version is made for a brief, a wiki or an AI assistant.' },

  contact: {
    designer: {
      name: 'Daniel Svoboda', role: 'Author of this template',
      links: [
        ['GitHub', '@denysovski', 'https://github.com/denysovski'], ['Behance', '@denysovski', 'https://www.behance.net/denysovski'],
        ['Instagram', '@denysovski2', 'https://www.instagram.com/denysovski2'], ['LinkedIn', '@denysovski', 'https://www.linkedin.com/in/denysovski'],
      ],
    },
    company: {
      name: 'Company name', note: 'What the company does',
      rows: [['Represented by', 'Full name'], ['Website', 'company.example'], ['Email', 'hello@company.example'], ['Phone', 'Your number']],
    },
    repo: 'https://github.com/denysovski/Lunis',
  },
};
