# The Legend of Larry: Back to the Stone Age

A 16-bit, top-down, Zelda-style educational web game about Stone Age survival,
built with **Phaser 3 + TypeScript + Vite**. Larry falls through a portal into
the Stone Age and must complete five survival challenges for a nomadic tribe,
then choose between a nomadic or farming future.

Play it at **[www.legendoflarry.com](https://www.legendoflarry.com)**.

## Develop

```bash
npm install
npm run dev      # local dev server at http://localhost:5173
npm run build    # typecheck + production build to dist/
npm run preview  # preview the production build
```

## Controls

- **Arrows** — move
- **Z** — interact / talk / advance dialogue
- **X** — attack
- Gamepad is supported (A = interact, B = attack).
- Backtick (`` ` ``) toggles debug overlays.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the game
and publishes `dist/` to GitHub Pages. The custom domain is set via
[`public/CNAME`](public/CNAME).

## Project layout

- `src/` — game code (scenes, systems, entities, data).
- `public/assets/` — runtime art and audio (loaded via the asset manifest).
- `docs/` — design notes and art/audio prompts.
- `scripts/` — one-off art-processing helpers (require the local art masters).

Working art masters (Pixelmator sources, oversized exports) are kept **outside**
this repository and are not required to build or run the game.
