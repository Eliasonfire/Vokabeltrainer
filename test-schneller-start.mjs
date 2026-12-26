// test-schneller-start.mjs — die App öffnet sofort vom Gerät, und eine neue Fassung kommt trotzdem an (26.12.2026)
//
// Elias, 26.12.2026: „all meine apps extrem langsam auf gehen das erste mal, wirklich störend langsam, so 10-20 Sekunden“.
// Zwei Ursachen, beide werden hier bewacht:
//   1. sw.js holte bei jedem Öffnen alle Startdateien neu aus dem Netz, obwohl sie auf dem Gerät lagen.
//   2. Die Schutzzeile (Content-Security-Policy im Kopf der Seite, seit 24.12.2026) schaltet in Chrome das Vorausholen ab;
//      die Dateien kamen einzeln nacheinander. Darum stehen sie als <link rel="preload"> im Kopf.
// Läuft über https mit einem Wegwerf-Zertifikat, weil sw.js nur dort sofort aus dem Vorrat startet.
// Aufruf: node test-schneller-start.mjs   Exit 0 = alles richtig, auch die drei Störproben schlagen an
import http2 from 'node:http2';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const APP = fs.existsSync(path.join(HIER, 'sw.js')) ? HIER : path.join(HIER, '..');
const { chromium } = createRequire(path.join(APP, '..', 'Quran Trainer', 'package.json'))('playwright');
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wav': 'audio/wav' };
const RTT = 60;
const warte = ms => new Promise(f => setTimeout(f, ms));
const lies = f => fs.readFileSync(path.join(APP, f), 'utf8');
const SW = lies('sw.js'), HTML = lies('index.html'), INIT = lies('js/init.js');
const neuer = t => t.replace(/(CACHE_NAME\s*=\s*['"][a-z-]+-v)(\d+)/, (_, a, b) => a + (Number(b) + 1));
let ok = 0, schlecht = 0;
const fall = (was, b, dazu = '') => { if (b) { ok++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + (dazu ? ' — ' + dazu : '')); } };
console.log('test-schneller-start.mjs — sofort vom Gerät, neue Fassung kommt an\n');

/* ---------- 1. Die Liste im Kopf nennt jede Startdatei, und keine andere ---------- */
const skripte = [...HTML.matchAll(/<script\s+src="([^"?]+)"[^>]*><\/script>/g)].map(m => m[1]).filter(s => !/^https?:/.test(s) && s !== 'js/sprache.js');
const voraus = [...HTML.matchAll(/<link rel="preload" as="script" href="([^"]+)"/g)].map(m => m[1]);
const mitSchutz = /http-equiv="Content-Security-Policy"/.test(HTML);
if (mitSchutz) {
  fall(`alle ${skripte.length} Startdateien stehen in der Liste im Kopf`, skripte.every(s => voraus.includes(s)), skripte.filter(s => !voraus.includes(s)).join(', '));
  fall('die Liste nennt keine Datei, die die Seite nicht lädt', voraus.every(s => skripte.includes(s)), voraus.filter(s => !skripte.includes(s)).join(', '));
}

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--ignore-certificate-errors', '--mute-audio'] });
async function lauf(port, { sw = SW, html = HTML, init = INIT, neueInit = init, teil = 'alles' }) {
  let jetztSw = sw, jetztInit = init, login = false, anfragen = [], fassung = 'alt';
  const server = http2.createSecureServer({ key: KEY, cert: CERT });
  server.on('sessionError', () => {});
  server.on('stream', async (s, h) => {
    s.on('error', () => {});
    const u = new URL(h[':path'], 'https://x'); let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
    anfragen.push({ p, von: performance.now(), suche: u.search });
    await warte(RTT); if (s.destroyed) return;
    if (login && !p.startsWith('/fremd')) { s.respond({ ':status': 302, location: '/fremd' + (h['sec-fetch-mode'] === 'navigate' ? '?seite' : '') }); return s.end(); }
    if (p.startsWith('/fremd')) { s.respond({ ':status': 200, 'content-type': 'text/html' }); return s.end('<title>Anmeldung</title>'); }
    const d = path.join(APP, p);
    if (p.startsWith('/api/') || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { s.respond({ ':status': 404 }); return s.end(); }
    s.respond({ ':status': 200, 'content-type': ART[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
    s.end(p === '/sw.js' ? jetztSw : p === '/index.html' ? html : p === '/js/init.js' ? `window.__fassung='${fassung}';\n` + jetztInit : fs.readFileSync(d));
  });
  await new Promise(f => server.listen(port, f));
  const kontext = await browser.newContext({ viewport: { width: 375, height: 700 }, ignoreHTTPSErrors: true }), aus = {};
  try {
    await kontext.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
    const auf = async (s, adresse = '/index.html') => { anfragen = []; await s.goto('https://localhost:' + port + adresse, { waitUntil: 'commit' }); await s.waitForFunction(() => document.querySelector('#screen-home.active') && document.readyState === 'complete', null, { polling: 50, timeout: 40000 }); };
    let s = await kontext.newPage(); await auf(s);
    /* gleichzeitig: wie viele Startdateien sind unterwegs, bevor die erste fertig sein kann */
    const js = anfragen.filter(a => skripte.includes(a.p.slice(1))), erste = Math.min(...js.map(a => a.von));
    aus.gleichzeitig = js.filter(a => a.von - erste < RTT).length;
    if (teil === 'kopf') return aus;
    await s.evaluate(() => navigator.serviceWorker.ready); await s.waitForFunction(() => navigator.serviceWorker.controller); await s.close();

    /* normales Öffnen: keine Startdatei aus dem Netz */
    s = await kontext.newPage(); await auf(s); await warte(300);
    aus.ausDemNetz = anfragen.filter(a => skripte.includes(a.p.slice(1)) || (a.p === '/index.html' && !a.suche)).map(a => a.p);
    aus.ohneMeldung = !anfragen.some(a => a.suche.includes('anmelden')); await s.close();
    if (teil === 'vorrat') return aus;

    /* neue Fassung, nichts angetippt: die App wechselt von selbst */
    jetztSw = neuer(sw); fassung = 'neu'; jetztInit = neueInit;
    s = await kontext.newPage(); await auf(s);
    aus.zuerst = await s.evaluate(() => window.__fassung);
    aus.dann = await s.waitForFunction(() => window.__fassung === 'neu', null, { timeout: 25000 }).then(() => 'neu', () => 'alt'); await warte(500);
    aus.startseite = await s.evaluate(() => !!document.querySelector('#screen-home.active')); await s.close();
    if (teil === 'wechsel') return aus;

    /* noch eine Fassung, diesmal ist schon etwas angetippt: nicht neu laden, erst beim Weglegen auf der Startseite */
    jetztSw = neuer(neuer(sw)); fassung = 'neuer';
    s = await kontext.newPage(); await auf(s);
    await s.evaluate(() => { document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.__merke = 1; navigator.serviceWorker.addEventListener('controllerchange', () => { window.__uebernommen = 1; }); });
    await s.waitForFunction(() => window.__uebernommen === 1, null, { timeout: 30000 }).catch(() => {}); await warte(500);
    aus.bleibt = await s.evaluate(() => window.__merke === 1);
    await s.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    aus.nachWeglegen = await s.waitForFunction(() => window.__fassung === 'neuer', null, { timeout: 15000 }).then(() => true, () => false); await s.close();

    /* Anmeldung abgelaufen: die App merkt es und geht zur Anmeldeseite */
    login = true; s = await kontext.newPage(); anfragen = [];
    await s.goto('https://localhost:' + port + '/index.html', { waitUntil: 'commit' });
    aus.anmelden = await s.waitForFunction(() => document.title === 'Anmeldung', null, { timeout: 15000 }).then(() => true, () => false); await s.close();
    return aus;
  } finally { await kontext.close(); server.close(); }
}

/* Wegwerf-Zertifikat für localhost, gilt nur für diesen Test und schützt nichts. */
const { KEY, CERT } = await (async () => {
  const f = path.join(APP, 'werkzeuge', 'test-zertifikat.json');
  return JSON.parse(fs.readFileSync(f, 'utf8'));
})();

const P = 8290 + (APP.length % 7) * 5;
const [gut, ohneListe, ohneSofort, ohneWechsel] = await Promise.all([
  lauf(P, {}),
  mitSchutz ? lauf(P + 1, { teil: 'kopf', html: HTML.replace(/<link rel="preload" as="script"[^>]*>/g, '') }) : null,
  lauf(P + 2, { teil: 'vorrat', sw: SW.replace(/const SOFORT = [^;]+;/, 'const SOFORT = false;') }),
  lauf(P + 3, { teil: 'wechsel', init: INIT.replace("if (lief) vormerken('neu')", 'if (false) vormerken()'), }),
]);
const halb = 10;   /* ohne die Liste sind es 1 bis 3 */
fall(`allererster Besuch: die Startdateien kommen gleichzeitig (${gut.gleichzeitig} von ${skripte.length})`, gut.gleichzeitig >= halb);
fall('normales Öffnen: keine Startdatei kommt aus dem Netz', !gut.ausDemNetz.length, gut.ausDemNetz.slice(0, 5).join(', '));
fall('normales Öffnen: kein Sprung zur Anmeldung', gut.ohneMeldung);
fall('neue Fassung: die App ist sofort da und wechselt dann von selbst', gut.zuerst === 'alt' && gut.dann === 'neu' && gut.startseite, JSON.stringify([gut.zuerst, gut.dann, gut.startseite]));
fall('neue Fassung, schon etwas angetippt: es wird nicht neu geladen', gut.bleibt);
fall('… und auf der Startseite beim Weglegen doch', gut.nachWeglegen);
fall('Anmeldung abgelaufen: die Anmeldeseite kommt', gut.anmelden);
if (mitSchutz) fall('Störprobe: ohne die Liste im Kopf kommen sie nacheinander', ohneListe.gleichzeitig < halb, String(ohneListe.gleichzeitig));
fall('Störprobe: ohne SOFORT kommt der Start aus dem Netz', ohneSofort.ausDemNetz.length > 5, String(ohneSofort.ausDemNetz.length));
fall('Störprobe: ohne den Wechsel bleibt die alte Fassung stehen', ohneWechsel.dann === 'alt', ohneWechsel.dann);
await browser.close();
console.log(`\n${ok} grün, ${schlecht} rot`);
process.exit(schlecht ? 1 : 0);
