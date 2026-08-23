# itô · public landing

Static source for the Ito public landing page. This directory is the source of
truth for the public site.

## Files

- `index.html` — the page. Single page, no build step.
- `styles.css` — all styling. Design tokens live in `:root`.
- `motion.js` — entry choreography only (loader, path draw-on, reveals).
  The page is fully usable and fully drawn without it.

## Deploy

Upload the contents of this directory as-is to any static host. There is no
build step, no dependencies, and no server-side code.

- All asset references are relative, so the site works from a domain root or a
  subpath.
- Fonts (Newsreader, Geist) load from Google Fonts; everything else is
  self-contained, including the favicon (inline SVG data URI).

## Behavior notes

- **Loader** — "Unpacking..." shows bottom-right for ~900ms, once per browser
  session (`sessionStorage` key `ito-unpacked`), then the lilac path draws on.
- **Reduced motion** — with `prefers-reduced-motion: reduce`, all animation is
  skipped and the composition renders static and fully drawn. Same for no-JS.
- **Palette** — cream `#FAFAF7`, paper `#F5F2EC`, ink `#0A0A0A`, lilac
  `#6D28D9`, muted `#5C5A55` / `#4B5563`.

## Editing

- Copy lives directly in `index.html`.
- The Brownian walk is the inline `<svg class="walk">` path in `index.html`
  (viewBox `0 0 1200 800`); the small favicon path echoes it.
- Colors and type are CSS custom properties at the top of `styles.css`.
