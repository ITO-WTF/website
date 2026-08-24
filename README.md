# itô — public landing

Static site for ito on Base. This repository is the source for the public site.

## Files

- `index.html` — single page: hero, thesis, lineage timeline, L0, closer, footer
- `styles.css` — design tokens and layout (cream paper, ink, lilac; Newsreader + Geist + JetBrains Mono via Google Fonts)
- `motion.js` — Brownian field, band paths, scroll-driven lineage timeline, loader, topbar and reveal behavior

No build step, no dependencies, no server-side code.

## Deploy

Any static host works. Upload the three files as-is:

- **Vercel / Netlify:** point at this directory; framework preset "Other/None", no build command, output directory `.`
- **Cloudflare Pages:** direct upload or repo, build command empty, output `.`
- **GitHub Pages:** serve from the repo root or `/docs`
- **Nginx / S3 + CDN:** copy files, serve `index.html` at `/`

Notes:

- Fonts load from `fonts.googleapis.com` / `fonts.gstatic.com` — allow those in any CSP. To self-host fonts later, replace the `<link>` tags in `index.html` and add `@font-face` rules to `styles.css`.
- Suggested cache headers: short (or no) cache on `index.html`; long cache on `styles.css` / `motion.js` if you add content hashes to their names, otherwise keep them short too.
- The page degrades cleanly without JavaScript (content is fully readable; the animated field and timeline motion are progressive enhancements) and respects `prefers-reduced-motion`.

## Editing copy

All copy lives in `index.html`. Keep claims to what is true at deploy time — the page currently states that L0 (Verified Revenue Oracle, Ito Score, Leaderboard) is design, coming soon on Base mainnet, with updates at [@ito_xyz](https://x.com/ito_xyz).
