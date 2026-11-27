# HN Personal Training – weboldal

React + Vite + React Router, neon pink/fekete dizájn, `motion` animációkkal. GitHub Pages-en fut:
https://goldhandacademy.github.io/edzo/

## Fejlesztés

```bash
npm install
npm run dev      # http://localhost:5173/edzo/
npm run build    # dist/ + prerenderelt aloldalak, sitemap.xml, robots.txt
```

A `main` ágra pusholva a GitHub Actions automatikusan buildel és kirak a Pages-re.

## Tartalom szerkesztése

- Szolgáltatások, árak (`price`), céges csomagok, GYIK, elérhetőségek: `src/data/services.js`
- Oldalcímek, leírások, link-előnézet (SEO): `src/data/seo.js`
- Képek: `public/img/`, megosztási előnézet kép: `public/og-image.jpg` (1200×630)
