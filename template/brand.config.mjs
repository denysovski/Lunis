// Everything that belongs to the brand lives in this file.
// Change it, run "node build.mjs" and the whole handbook follows.

export default {
  name: 'Lunis',
  title: 'Lunis Brand Guidelines',
  kind: 'Marketing agency',
  version: '1.0',
  date: 'January 2027',
  lang: 'en',
  url: 'https://denysovski.github.io/Lunis/',
  index: true,
  description: 'Interactive brand identity and guidelines for Lunis, a marketing agency that reads where the market is going. Try the logo, copy the colors, download the files.',
  keywords: ['brand guidelines', 'brand identity', 'brand book', 'logo guidelines', 'design system', 'Lunis', 'marketing agency', 'color palette', 'typography', 'Daniel Svoboda'],
  note: 'Lunis is a concept project. The company, its people and its contact details are fictional.',

  intro: {
    heading: 'Brand guidelines',
    lead: 'Everything you need to use the Lunis brand: the logo, colors, type and light, with the rules next to the things they are about.',
    idea: 'A letter L with a moon in its corner',
    ideaText: 'The moon moves the tide, and Lunis watches what moves the market. Two solid parts stand on the ground. The circle floats above them with the same gap on every side.',
  },

  // The symbol sits on a square grid. Each part is its own path, so it can explain itself and move on its own.
  symbol: {
    size: 96,
    parts: [
      { id: 'data', name: 'Data', meaning: 'The upright stands for data, because that is what we know.', motion: 'up', d: 'M0 0H30V32A34 34 0 0 0 38.586 54.586L0 93.172Z' },
      { id: 'people', name: 'People', meaning: 'The base stands for the people who carry it.', motion: 'right', d: 'M2.828 96L41.414 57.414A34 34 0 0 0 64 66H96V96Z' },
      { id: 'forecast', name: 'Forecast', meaning: 'The moon is the forecast. It is close to both parts and touches neither.', motion: 'rise', d: 'M40 32A24 24 0 1 0 88 32A24 24 0 1 0 40 32Z' },
    ],
  },
  // The name in outlines, already placed next to the symbol. box = x, y, width, height of the letters.
  wordmark: {
    box: [134, 10.3, 227.6, 76.5],
    d: 'M134 85.5V10.5H144.07V77.48H178.62V85.5ZM204.96 86.79Q196.24 86.79 190.81 80.94Q185.39 75.09 185.39 63.16V32.36H195.42V62.12Q195.42 70.14 198.62 74.15Q201.83 78.16 207.53 78.16Q214.16 78.16 217.98 73.4Q221.81 68.65 221.81 59.86V32.36H231.88V85.5H221.81V76.98Q219.45 81.61 215.12 84.2Q210.78 86.79 204.96 86.79ZM241.07 85.5V32.36H251.14V41.09Q253.78 36.42 258.48 33.75Q263.17 31.07 269.1 31.07Q278.61 31.07 284.17 36.92Q289.74 42.77 289.74 54.69V85.5H279.67V55.74Q279.67 47.72 276.34 43.71Q273.01 39.7 266.49 39.7Q259.87 39.7 255.5 44.45Q251.14 49.21 251.14 58V85.5ZM299.57 85.5V32.36H309.64V85.5ZM298.66 22.34V10.32H310.48V22.34ZM340.27 86.79Q330.48 86.79 323.9 82.21Q317.32 77.63 316.26 68.85H326.65Q327.47 73.37 331.17 75.98Q334.87 78.6 340.6 78.6Q346.05 78.6 349.02 76.3Q351.99 74.01 351.99 70.49Q351.99 67.83 350.14 66.42Q348.28 65.01 343.33 64.16Q341.34 63.74 338.99 63.34Q336.65 62.95 334.62 62.56Q330.89 61.84 327.3 60.11Q323.71 58.37 321.39 55.24Q319.08 52.12 319.08 47.26Q319.08 40.37 324.33 35.72Q329.58 31.07 338.77 31.07Q347.73 31.07 353.5 35.12Q359.27 39.16 360.09 47.65H350.13Q349.74 43.21 346.53 41.25Q343.33 39.3 338.67 39.3Q334.11 39.3 331.26 41.29Q328.42 43.28 328.42 46.44Q328.42 52.09 336.89 53.69Q338.13 53.87 339.62 54.13Q341.11 54.4 342.63 54.67Q344.15 54.94 345.37 55.15Q347.95 55.51 350.75 56.35Q353.56 57.19 356.04 58.77Q358.52 60.34 360.06 62.95Q361.59 65.56 361.59 69.63Q361.59 74.64 359.02 78.5Q356.44 82.36 351.67 84.57Q346.9 86.79 340.27 86.79Z',
  },

  construction: {
    text: 'The symbol is drawn on a grid of 96 units. The upright and the base are both 30 wide. Both circles share the same center, which is why the logo looks calm.',
    // Drawn over the symbol, in its own units.
    geometry: '<circle cx="64" cy="32" r="34"/><circle cx="64" cy="32" r="24"/><path d="M-14 110L110 -14"/><path d="M30 -14V110M-14 66H110"/><circle class="dot" cx="64" cy="32" r="1.4"/>',
    measures: [
      { x1: 0, y1: -7, x2: 30, y2: -7, label: '30' },
      { x1: 40, y1: -7, x2: 88, y2: -7, label: '48' },
      { x1: -7, y1: 0, x2: -7, y2: 96, label: '96' },
      { x1: 0, y1: 103, x2: 96, y2: 103, label: '96' },
      { x1: 103, y1: 66, x2: 103, y2: 96, label: '30' },
      { x1: 64, y1: 56, x2: 64, y2: 66, label: '10' },
    ],
    table: [
      ['Symbol, width and height', 96], ['Upright, width', 30], ['Base, height', 30], ['Circle, diameter', 48],
      ['Inner corner, radius', 34], ['Gap around the circle', 10], ['Diagonal cut', 4], ['Clear space', 32],
    ],
  },

  motion: { text: 'The two parts settle on the ground, the moon rises into its place and the name follows. It plays once and then it stays still.', background: 'black' },
  logos: { text: 'The full logo is the first choice. Use the symbol alone for icons, avatars and favicons, or where the name is already close by. Click a logo to copy it as an image, ready to paste.' },
  playground: { text: 'Try the logo on any brand color, on the light or on your own picture. It switches between black and white by itself, the way it should in a real layout.' },
  clearspace: { text: 'Keep at least one third of the symbol free on every side. No text, picture edge or other logo enters this area.', ratio: 1 / 3 },
  sizes: {
    text: 'Below 24 px the name stops being readable. From there on use only the symbol. At the other end, the logo never takes more than half of the layout width.',
    min: 24, recommended: 40, maxShare: 0.5, steps: [96, 72, 56, 40, 32, 24],
  },
  logoColors: { text: 'White logo on black and blue, black logo on white and light blue. If you are not sure, choose the one with the stronger contrast.' },
  placement: {
    text: 'Every format has four columns, a 40 px margin and 20 px gutters. The headline starts in the first column and the logo takes the opposite corner.',
    headline: 'We see years ahead',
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
    { id: 'blue', name: 'Blue', role: 'Accent, marks the action', hex: '#1667FF', logo: 'white', big: true },
    { id: 'black', name: 'Black', role: 'Background and text', hex: '#060709', logo: 'white', big: true },
    { id: 'white', name: 'White', role: 'Text and background', hex: '#F1F4F8', logo: 'black' },
    { id: 'light-blue', name: 'Light blue', role: 'The light itself', hex: '#A5CCFF', logo: 'black' },
    { id: 'deep-blue', name: 'Deep blue', role: 'Shadow of the light', hex: '#0A2A78', logo: 'white' },
    { id: 'graphite', name: 'Graphite', role: 'Second background', hex: '#101216', logo: 'white' },
    { id: 'steel', name: 'Steel', role: 'Lines and borders', hex: '#262A32', logo: 'white' },
    { id: 'grey', name: 'Grey', role: 'Quiet text on white', hex: '#6F7682', logo: 'white' },
    { id: 'silver', name: 'Silver', role: 'Quiet text on black', hex: '#9BA2AE', logo: 'black' },
  ],
  logoOn: ['blue', 'light-blue', 'deep-blue', 'black', 'steel', 'white'],
  colorText: 'Black is for the page and white is for text. Blue marks the action. Light blue is the light itself, never use it for text on white. Click a value to copy it.',
  gradient: ['#F1F4F8', '#A5CCFF', '#1667FF', '#060709'],
  gradientText: 'Blue gradient',
  contrastText: 'Pick a background and a text color. The result follows WCAG 2.2, where body text needs at least 4.5 to 1.',

  type: {
    family: 'Host Grotesk',
    text: 'One family, two weights. Regular for almost everything, Medium for names and small labels. Large sizes are set tight and small text stays open.',
    source: 'https://fonts.google.com/specimen/Host+Grotesk',
    sample: 'The future has a plan',
    weights: [{ name: 'Regular', value: 400 }, { name: 'Medium', value: 500 }],
    scale: [
      { name: 'Display', px: 118, lh: 1, ls: -0.04 }, { name: 'Title', px: 72, lh: 1.05, ls: -0.035 }, { name: 'Heading', px: 56, lh: 1.1, ls: -0.03 },
      { name: 'Subheading', px: 32, lh: 1.2, ls: -0.02 }, { name: 'Text', px: 20, lh: 1.5, ls: 0 }, { name: 'Small text', px: 17, lh: 1.5, ls: 0 }, { name: 'Label', px: 14, lh: 1.4, ls: 0 },
    ],
  },

  light: {
    name: 'Light',
    text: 'A blue light behind ribbed glass is the picture of the brand. The shape changes, the glass stays. Choose a shape and save it as a background.',
    shapes: [['arc', 'Arc'], ['wave', 'Wave'], ['circle', 'Moon'], ['rings', 'Orbit'], ['rise', 'Rise'], ['tide', 'Tide']], // drawings from assets/js/light.js
    stops: ['#060709', '#0A2A78', '#1667FF', '#A5CCFF', '#F1F4F8'],
    rules: [['One light', 'A single light and plenty of dark space around it.'], ['Night scenes', 'The moon, water and calm surfaces with cold blue shadows.'], ['Leave out', 'Crowds, stock smiles, stickers and glowing robots.']],
  },

  applications: {
    text: 'The rule stays the same everywhere: a dark surface, a single light and the symbol in clear view.',
    person: { name: 'Klara Winter', role: 'Head of Strategy', email: 'klara@lunis.example' },
    cardLine: 'We see years ahead',
    poster: 'The future has a plan', web: 'We know what comes next',
    webText: 'Lunis plans, runs and measures marketing for online stores.', webNav: ['Services', 'Our work', 'Pricing', 'About'], webActions: ['Book a free call', 'See our work'],
  },

  downloads: { text: 'Take single files or the whole handbook. The text version is made for a brief, a wiki or an AI assistant.' },

  contact: {
    designer: {
      name: 'Daniel Svoboda', role: 'Brand and web designer',
      links: [
        ['GitHub', '@denysovski', 'https://github.com/denysovski'], ['Behance', '@denysovski', 'https://www.behance.net/denysovski'],
        ['Instagram', '@denysovski2', 'https://www.instagram.com/denysovski2'], ['LinkedIn', '@denysovski', 'https://www.linkedin.com/in/denysovski'],
      ],
    },
    company: {
      name: 'Lunis', note: 'Fictional company',
      rows: [['Represented by', 'Klara Winter, Head of Strategy'], ['Website', 'lunis.example'], ['Email', 'hello@lunis.example'], ['Phone', '+44 20 7946 0123']],
    },
    repo: 'https://github.com/denysovski/Lunis',
  },
};
