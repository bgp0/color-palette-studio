# HueForge — Colour Palette Studio

Generate harmonious five-colour palettes in the browser, lock the colours you love, check WCAG contrast, and export ready-to-paste CSS variables. Zero dependencies, no build step, nothing leaves your browser.

**Live demo:** https://bgp0.github.io/color-palette-studio/

![HueForge screenshot](screenshot.png)

## Features

- **Five harmony modes** — analogous, complementary, triadic, monochrome and random, all generated from a single base hue in HSL space
- **Lock colours** — pin any swatch and regenerate the rest around it
- **Click to copy** — click a swatch to copy its hex value; each swatch also shows its colour family name and HSL values
- **WCAG contrast check** — every colour is scored against white and near-black text using the WCAG 2.x relative-luminance formula, with an AA (4.5:1) pass/fail badge
- **Export** — copy CSS custom properties (`--colour-1` … `--colour-5`) or download the palette as JSON
- **Saved palettes** — keep up to 12 palettes in `localStorage` and reload any of them with one click
- **Keyboard friendly** — press `Space` to generate a new palette
- **Responsive** — five columns on desktop, stacking gracefully down to phones

## Tech & design decisions

- Plain HTML, CSS and vanilla JavaScript — no frameworks, no external requests
- Colour maths is done in HSL (where harmonies are simple hue rotations) and converted to hex for display; contrast uses the exact WCAG luminance curve rather than a brightness approximation, so the AA badges are trustworthy
- The first paint uses a fixed, composed palette instead of a random one, so the page never opens on an ugly combination
- Swatch text colour (white vs near-black) is chosen per colour by whichever contrast ratio is higher

## Project structure

```
color-palette-studio/
├── index.html        # page structure
├── css/style.css     # dark studio theme, responsive grid
├── js/main.js        # harmony generation, contrast maths, export, storage
├── screenshot.png
├── LICENSE
└── README.md
```

## Getting started

Open `index.html` in any modern browser, or serve the folder:

```bash
npx serve .
```

## Usage

1. Pick a harmony mode (or leave it on Analogous).
2. Press **Generate** or hit `Space` until something clicks.
3. **Lock** the colours you want to keep and keep generating around them.
4. Check the contrast panel before using a colour for text.
5. **Copy CSS** and paste the variables into your project, or **Save palette** to keep it in the browser.

## Roadmap

- Drag to reorder swatches
- Export to Tailwind config and SCSS variables
- Colour-blindness simulation preview
- Shareable palette URLs

## Licence

MIT — see [LICENSE](LICENSE).
