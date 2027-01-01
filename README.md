# Lunis Brand Guidelines

An interactive brand book for Lunis, a marketing agency that reads where the market is going. It is a website you look at, try and copy from, not an editor.

- **Live:** https://denysovski.github.io/Lunis/
- **Empty template:** https://denysovski.github.io/Lunis/reusable-template/
- **Design in Figma:** [Lunis Brand Showcase](https://www.figma.com/design/VB2evPFxKcbVuH29aV6RNE/Lunis-Brand-Showcase--template-)

Lunis is a concept project. The company, its people and its contact details are fictional.

## What you can do in it

- **Logo:** switch the layers of the construction, replay the motion, copy or save every version as SVG and PNG.
- **Playground:** put the logo on a brand color, on your own color, on the light or on your own picture, and change its size. It picks black or white by contrast. Pictures stay in your browser.
- **Size, clear space and placement:** try the minimum, recommended and maximum size and see the logo on a post, a story and a banner.
- **Misuse:** press a wrong logo to see the right one.
- **Color:** copy HEX, RGB, HSL and the gradient, and check the contrast of any pair.
- **Typography:** write your own text in Host Grotesk and copy the type scale as CSS.
- **Light:** choose a shape of the ribbed light and save it as a background.
- **Downloads:** logos, design tokens, the handbook as text, or the whole page as a PDF.

## What is where

- `template/` is the finished Lunis handbook.
- `reusable-template/` is the same website without a brand: grey colors, a placeholder logo and texts that say what to write.
- `.github/workflows/pages.yml` builds both and publishes them after every push to `main`.

Both folders work on their own. Inside each one:

- `brand.config.mjs` holds the texts, colors, logo paths and contacts
- `assets/css/brand.css` holds the font and the colors of the interface
- `assets/css/ease.css` holds the movement
- `assets/css/site.css`, `assets/js/` and `build.mjs` are the website itself
- `index.html`, `files/` and the favicon are written by the build, so do not edit them by hand

## Make your own

1. Copy `reusable-template/`.
2. Change `brand.config.mjs` and `assets/css/brand.css`. The symbol is a list of SVG paths on a square grid, one path for each part.
3. Build it and look at it:

```bash
node build.mjs
npx serve .
```

4. Replace `assets/share.png` (1200 × 630), set your address in `url` and put the folder on any static hosting.

It needs Node 18 or newer for the build. There are no packages to install and nothing to run on a server.

## How it is made

Plain HTML, CSS and JavaScript. The light is drawn on a canvas by `assets/js/light.js`, without a library. All movement uses one set of curves and turns off with the reduced motion setting. Hover changes only color. There are no cookies and no analytics.

Font: [Host Grotesk](https://github.com/Element-Type/HostGrotesk), SIL Open Font License, included in `assets/fonts/`.

## Keywords

brand guidelines, brand identity, brand book, logo guidelines, design system, interactive handbook, brand guidelines template, color palette, typography, marketing agency, UX/UI

## Author

Daniel Svoboda, brand and web designer: [GitHub](https://github.com/denysovski), [Behance](https://www.behance.net/denysovski), [Instagram](https://www.instagram.com/denysovski2), [LinkedIn](https://www.linkedin.com/in/denysovski)
