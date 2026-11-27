# HN Personal Training – weboldal

React + Vite + React Router, neon pink/fekete dizájn, `motion` animációkkal. GitHub Pages-en fut:
https://honiedzo.hu

## Fejlesztés

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # dist/ + prerenderelt aloldalak, sitemap.xml, robots.txt
```

A `main` ágra pusholva a GitHub Actions automatikusan buildel és kirak a Pages-re.

## Tartalom szerkesztése

- Szolgáltatások, árak (`price`), céges csomagok, GYIK, elérhetőségek: `src/data/services.js`
- Oldalcímek, leírások, link-előnézet (SEO): `src/data/seo.js`
- Képek: `public/img/`, megosztási előnézet kép: `public/og-image.jpg` (1200×630)

## Bejelentkezés és foglalás (Firebase)

Firebase projekt: `edzo-b2e30` (Google-bejelentkezés + Cloud Firestore, Frankfurt).

- `/foglalas` – nyilvános órarend, foglalás és lemondás (24 órával előtte) Google-fiókkal.
- `/admin` – idősávok és heti órarend létrehozása, publikálás, résztvevők, foglalások listája / CSV export.
- Kód: `src/lib/firebase.js` (kapcsolat), `src/lib/auth.jsx` (bejelentkezés), `src/lib/booking.js` (adatműveletek).
- A Firebase csak a foglalási/admin oldalon (vagy bejelentkezett látogatónál) töltődik be.

Jogosultságok: `firestore.rules`. Admin az, akinek az e-mail címével létezik dokumentum az `admins`
gyűjteményben (Firebase konzol → Firestore → `admins/<email>`); az admin címe nincs a kódban.

```bash
firebase deploy --only firestore   # szabályok és indexek élesítése
```
