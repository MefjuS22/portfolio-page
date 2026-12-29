# Mateusz Smyda – portfolio

React 19 + Vite 8 portfolio, statically generated for SEO and deployed to GitHub Pages.

Live: https://mefjus22.github.io/portfolio-page/

## Scripts

```bash
npm install
npm run dev           # http://localhost:5173/portfolio-page/
npm run build         # typecheck + client build + SSG into dist/
npm run preview       # serve dist/ at http://localhost:4173/portfolio-page/
npm run lint
npm run format        # Prettier (format:check in CI)
npm run cv            # render scripts/cv/cv.html to public/Mateusz_Smyda_CV.pdf (needs Edge or Chrome)
```

## Layout

- `src/content.ts` – all page copy and links
- `src/components/` – one component per file: page sections, `Picture` (responsive WebP), `TypeCycle` (typewriter), `CvButton`, `ExternalLink`
- `src/effects/` – scroll scrub, soft section snap and the pointer energy field (plain DOM, started from `App`)
- `src/styles/portfolio.css` – styles; scrub sections animate through CSS variables set by `effects/scrub.ts`
- `src/entry-server.tsx` + `scripts/prerender.mjs` – build-time render of the full page into `dist/index.html`; the client hydrates it

## Deploy

Merging to `master` deploys via `.github/workflows/deploy.yml` (Pages source: GitHub Actions). There is no manual deploy.
