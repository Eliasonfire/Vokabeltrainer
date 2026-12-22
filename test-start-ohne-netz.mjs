// test-start-ohne-netz.mjs — die App geht auch ohne Internet auf (21.12.2026)
//
// Elias (16.12.2026, zum Vokabeltrainer): „bei wenig internet oder kaum lädt das einfach nicht“, dann „fix all das“.
//
// Der Fehler, den dieser Test bewacht: die installierte App öffnet ./index.html (start_url im Manifest), Cloudflare leitet
// das auf „/“ weiter. Lag die weitergeleitete Antwort im Vorrat, nahm der Browser sie beim Öffnen einer Seite nicht an, und
// ohne Internet kam nur eine Fehlerseite. Ein Server, der NICHT weiterleitet (werkzeuge/server.mjs), zeigt den Fehler nicht:
// darum hier ein eigener.
//
// Aufruf: node test-start-ohne-netz.mjs   Exit 0 = alles richtig
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const APP = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(path.join(APP, '..', 'Quran Trainer', 'package.json'))('playwright');
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wav': 'audio/wav' };

let ok = 0, schlecht = 0;
const fall = (was, b, dazu = '') => { if (b) { ok++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + (dazu ? ' — ' + dazu : '')); } };
console.log('test-start-ohne-netz.mjs — die App startet auch ohne Internet\n');

const start = JSON.parse(fs.readFileSync(path.join(APP, 'manifest.json'), 'utf8')).start_url.replace(/^\./, '');
const echt = fs.readFileSync(path.join(APP, 'sw.js'), 'utf8');

/* Die Störprobe stellt den alten Zustand her: ./index.html als eigener Eintrag im Vorrat. */
const alt = echt.replace("(eigen && adresse.pathname.endsWith('/index.html'))", '(false)').replace("  './',\n", "  './',\n  './index.html',\n").replace("  './',\r\n", "  './',\r\n  './index.html',\r\n");
fall('die Störprobe hat etwas geändert', alt !== echt && alt.includes("'./index.html',"));

async function lauf(browser, port, sw){
  let aus = false;
  const server = http.createServer((q, a) => {
    if (aus) { q.socket.destroy(); return; }
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (p === '/index.html') { a.writeHead(308, { Location: '/' }); a.end(); return; }   /* wie Cloudflare Pages */
    if (p === '/') p = '/index.html';
    const kopf = { 'Content-Type': ART[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' };
    if (p === '/sw.js') { a.writeHead(200, kopf); a.end(sw); return; }
    const d = path.join(APP, p);
    if (p.startsWith('/api/') || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, kopf);
    fs.createReadStream(d).pipe(a);
  });
  await new Promise((gut, fehler) => { server.once('error', fehler); server.listen(port, gut); });
  const adresse = 'http://localhost:' + port;
  const kontext = await browser.newContext({ viewport: { width: 375, height: 700 } });
  try {
    await kontext.addInitScript(() => { try { speechSynthesis.speak = () => {}; } catch (e) { /* ohne Ton */ } HTMLMediaElement.prototype.play = function(){ this.muted = true; return Promise.resolve(); }; });
    const seite = await kontext.newPage();
    await seite.goto(adresse + '/', { waitUntil: 'load' });
    await seite.evaluate(async () => {
      if (!(await navigator.serviceWorker.getRegistration())) await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;   /* erst nach „install“, also mit vollem Vorrat */
    });
    await seite.waitForFunction(() => navigator.serviceWorker.controller);
    const doppelt = await seite.evaluate(async () => {
      const c = await caches.open((await caches.keys()).find(k => /-v\d+$/.test(k)));
      return (await c.keys()).map(r => new URL(r.url).pathname).filter(p => p === '/' || p === '/index.html');
    });
    await seite.close();
    aus = true; server.closeAllConnections();
    const wege = {};
    await Promise.all(['/', start, start + '?quelle=app'].map(async weg => {
      const t = await kontext.newPage();
      try {
        await t.goto(adresse + weg, { waitUntil: 'load', timeout: 20000 });
        wege[weg] = await t.evaluate(() => !!document.getElementById('screen-home') || document.querySelectorAll('[id^="screen-"]').length > 5) ? 'startet' : 'leere Seite';
      } catch (e) { wege[weg] = e.message.split('\n')[0]; }
    }));
    return { wege, doppelt };
  } finally { await kontext.close(); server.closeAllConnections(); server.close(); }
}

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const [neu, frueher] = await Promise.all([lauf(browser, 8545, echt), lauf(browser, 8546, alt)]);
  for (const [weg, was] of Object.entries(neu.wege)) fall('ohne Internet startet die App über ' + weg, was === 'startet', was);
  fall('die Startseite liegt nur einmal im Vorrat', neu.doppelt.join() === '/', neu.doppelt.join());
  fall('Störprobe: im alten Zustand startet ' + start + ' nicht', frueher.wege[start] !== 'startet', frueher.wege[start]);
} finally { await browser.close(); }

console.log(`\n${ok} richtig, ${schlecht} falsch`);
process.exit(schlecht ? 1 : 0);
