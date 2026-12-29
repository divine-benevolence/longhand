/* Writes sw.js, the file that keeps Longhand usable offline. Its version is a hash of everything the app loads,
   so devices fetch a new copy exactly when something changed.
     node tools/build-sw.js           write it
     node tools/build-sw.js --check   fail if it is out of date */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.join(import.meta.dirname, '..');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const files = ['index.html', 'app.css', 'manifest.webmanifest', ...['content', 'js', 'fonts', 'icons', 'vendor'].flatMap(walk)].filter(f => !/cover\.png$|\.md$|LICENSE$|OFL\.txt$|package\.json$/.test(f)).sort();
const hash = crypto.createHash('sha256'); for (const f of files) hash.update(f).update(fs.readFileSync(path.join(root, f)));
const sw = `/* Written by tools/build-sw.js. Do not edit: run it after any change to the app. */
const CACHE = 'longhand-${hash.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(['./', ...files.filter(f => f !== 'index.html')], null, 2)};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('longhand-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`;
const out = path.join(root, 'sw.js'), stale = !fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== sw;
if (stale && process.argv.includes('--check')) { console.error('sw.js is out of date. Run node tools/build-sw.js'); process.exit(1); }
if (stale) fs.writeFileSync(out, sw);
console.log(`${files.length} files, ${Math.round(files.reduce((s, f) => s + fs.statSync(path.join(root, f)).size, 0) / 1024)} KB offline${stale ? '; wrote sw.js' : ''}`);
