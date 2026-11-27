// Build után minden útvonalhoz külön index.html-t ír a saját title/description/og tagekkel,
// így a megosztott linkek (Facebook, Messenger, Viber, LinkedIn) helyes előnézetet kapnak,
// és a GitHub Pages 200-zal szolgálja ki az aloldalakat. Plusz sitemap.xml, robots.txt, 404.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { routes, SITE_URL, jsonLd } from '../src/data/seo.js'

const dist = 'dist'
const template = readFileSync(join(dist, 'index.html'), 'utf8')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
// Perjel nélküli címek: /arak -> dist/arak.html (a GitHub Pages kiterjesztés nélkül, átirányítás nélkül szolgálja ki).
const urlOf = (p) => `${SITE_URL}${p}`

function render(r) {
  const url = urlOf(r.path)
  const t = esc(r.title)
  const d = esc(r.description)
  const html = r.noindex ? template.replace('index, follow', 'noindex, nofollow') : template
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`)
}

for (const r of routes) {
  const out = r.path === '/' ? join(dist, 'index.html') : join(dist, `${r.path}.html`)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, render(r))
}
// Ismeretlen útvonal: a GitHub Pages a 404.html-t adja, a React Router a 404 oldalt mutatja.
writeFileSync(join(dist, '404.html'), render(routes[0]).replace('index, follow', 'noindex'))

const today = new Date().toISOString().slice(0, 10)
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .filter((r) => !r.noindex)
  .map((r) => `  <url><loc>${urlOf(r.path)}</loc><lastmod>${today}</lastmod><priority>${r.path === '/' ? '1.0' : '0.8'}</priority></url>`)
  .join('\n')}
</urlset>
`,
)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

console.log(`prerendered ${routes.length} routes + 404.html, sitemap.xml, robots.txt`)
