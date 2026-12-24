/* Rückt beim ersten Öffnen eines Bildschirms etwas nach?
 *
 *   node werkzeuge/pruefe-spruenge.mjs [--port 8406] [--app "G:/1. Workspace/Arabisch-App"]
 *   … --stoertest     nimmt das Vorladen der Schriften weg; Exit 0, wenn „Lernen“ und Sure 67 auffallen
 *
 * Elias, 18.12.2026: „hier wenn ich den lernmodus das erste mal auf mache dann verrückt das immer ein kleines bisschen
 * und dann wirds normal, fix das in allen apps“ und „gucke in allen apps obs sonst noch sowas gibt“.
 * Ursache war: Schriften luden erst, wenn der Bildschirm aufging. js/darstellung.js lädt sie jetzt nach dem Start vor.
 *
 * Gemessen wird mit dem Zähler des Browsers (layout-shift), je Ablauf in einer eigenen, frischen Seite, Schriften und
 * Bilder um 300 ms verzögert, ohne Service Worker. Dazu die Ursache selbst: beim Öffnen darf keine Schrift mehr
 * nachkommen. Der Sprung bei „Lernen“ ist klein und hängt an der gezogenen Karte, diese Zählung nicht. Nicht dabei: eine Übung starten oder beantworten, dort ändert sich
 * der Inhalt selbst. Eigenes Edge-Profil, kein Ton.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const arg = (n, v) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : v; };
const APP = arg('app', path.resolve(import.meta.dirname, '..')), PORT = Number(arg('port', 8406));
const STOER = process.argv.includes('--stoertest');
/* Der von Elias gemeldete kleine Sprung bei „Lernen“ misst ohne Vorladen 0,0007, darum liegt die Grenze darunter.
   Nur der Start läuft ohne Verzögerung, dafür dreimal: die installierte App hat ihre Schriften auf dem Gerät. Kommen
   sie 300 ms zu spät (allererster Besuch, langsames Netz), rückt die Startseite einmal um 3 bis 18 px nach
   (gemessen am 18.12.2026); das ist bekannt und wird hier nicht geprüft. */
const GRENZE = 0.0004, GRENZE_START = 0.002;
const zuViel = (x) => x.wert > (x.name.startsWith('Start') ? GRENZE_START : GRENZE);
const { chromium } = createRequire('G:/1. Workspace/Quran Trainer/package.json')('playwright');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const srv = spawn('node', [APP + '/werkzeuge/server.mjs', String(PORT)], { cwd: APP, stdio: 'ignore' });
await warte(900);
if (srv.exitCode !== null) { console.error(`Port ${PORT} ist belegt, bitte --port ändern.`); process.exit(3); }
const b = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
const aus = [];
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', hasTouch: true, isMobile: true });
  const erst = await ctx.newPage(); await erst.goto(`http://localhost:${PORT}/`); await warte(1500);
  await erst.evaluate(() => { if (typeof einstiegMerken === 'function') einstiegMerken({ fertig: todayStr(0) }); }); await erst.close();
  await ctx.addInitScript(() => {
    window.__s = [];
    const n = (e) => !e ? '?' : e.nodeType !== 1 ? 'Text in ' + n(e.parentElement) : e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className.baseVal ?? e.className).trim().split(/\s+/)[0];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__s.push({ wert: e.value, wo: e.sources.slice(0, 3).map((s) => n(s.node) + ' ' + Math.round(s.previousRect.y) + '→' + Math.round(s.currentRect.y)).join(', ') }); })
      .observe({ type: 'layout-shift', buffered: true });
  });
  if (STOER) {
    const js = fs.readFileSync(APP + '/js/darstellung.js', 'utf8'), ohne = js.replace('(function schriftenVorladen(){', '(function schriftenVorladen(){ return;');
    if (ohne === js) throw new Error('Störtest greift nicht: schriftenVorladen() nicht gefunden');
    await ctx.route('**/js/darstellung.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: ohne }));
  }
  await ctx.route('**/*.{woff2,webp,png,jpg,svg}*', async (r) => { await warte(300); await r.continue().catch(() => {}); });

  const lauf = async (name, schritte) => {
    const p = await ctx.newPage();
    p.on('pageerror', (x) => aus.push({ name, fehler: x.message.slice(0, 100), wert: 1, wo: '' }));
    if (name.startsWith('Start')) await p.route('**/*.woff2*', (r) => r.continue());
    await p.goto(`http://localhost:${PORT}/`); await warte(3000);
    const schriften = () => p.evaluate(() => [...document.fonts].filter((f) => f.status !== 'unloaded').map((f) => f.family.replace(/["']/g, '') + ' ' + f.weight));
    let da = await schriften();
    const nimm = async (was) => { const s = await p.evaluate(() => __s.splice(0)), jetzt = await schriften();
      if (jetzt.length > da.length) aus.push({ name: was + ', Schrift kommt erst jetzt', wert: 1, wo: [...new Set(jetzt)].filter((x) => !da.includes(x)).join(', ') || 'weitere Teile' });
      da = jetzt; aus.push({ name: was, wert: s.reduce((a, x) => a + x.wert, 0), wo: s.map((x) => x.wo).slice(0, 2).join(' | ') }); };
    if (!schritte) await nimm(name);
    else for (const [was, js] of schritte) {
      await p.evaluate(() => { __s.length = 0; });
      if (await p.evaluate(js) === false) aus.push({ name: was, wert: 1, wo: 'nicht gefunden' });
      await warte(1500); await nimm(was);
    }
    await p.close();
  };
  const tipp = (s) => `(()=>{const e=[...document.querySelectorAll(${JSON.stringify(s)})].find(x=>x.getClientRects().length);if(!e)return false;e.click();return true;})()`;
  const auf = (s) => `(showScreen('${s}'), true)`;
  await Promise.all([
    lauf('Start 1').then(() => lauf('Start 2')).then(() => lauf('Start 3')),
    lauf('Lernen', [['Lernen öffnen', tipp('.nav-btn[data-nav="learn-entry"]')], ['Karte umdrehen', tipp('#flashcard,.flashcard')]]),
    lauf('Quran', [['Surenliste', auf('quranfull')], ['Sure 67', 'openSurah(67).then(()=>true)'], ['Ansicht-Menü', tipp('#btnQuranAnsicht')], ['Tajweed-Farben an', tipp('[data-qurantajweed="an"]')]]),
    /* Seit 24.12.2026 geht der Kopf auf dem Handy während der Aufgabe weg (satzFokus): im selben Bild wie der Seitenwechsel, das ist kein
       Nachrücken. Erst was nach zwei Bildern noch wandert, zählt; käme der Kopf später weg, steht hier „nicht gefunden“. */
    lauf('Satzmodus', [['Satzmodus', `(async()=>{showScreen('sentences');if(!document.body.classList.contains('satz-fokus'))return false;for(let i=0;i<2;i++)await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>setTimeout(r,30));__s.length=0;return true;})()`]]),
    lauf('Hören', [['Hören', auf('hoeren')]]),
    lauf('Wörter', [['Kategorien', auf('categories')]]),
  ]);
} finally { await b.close(); srv.kill(); }

console.log('pruefe-spruenge.mjs' + (STOER ? ' — Störtest (ohne Vorladen)' : ''));
for (const x of aus) console.log(`  ${zuViel(x) ? '✘' : '✔'} ${x.name}: ${x.wert.toFixed(4)}${x.fehler ? ' Seitenfehler: ' + x.fehler : ''}${x.wo && zuViel(x) ? '   ' + x.wo : ''}`);
const rot = aus.filter(zuViel);
if (STOER) { const ok = ['Lernen öffnen, Schrift', 'Sure 67'].every((n) => rot.some((x) => x.name.startsWith(n))); console.log(ok ? '\n✅ Störtest: der Sprung fällt auf' : '\n✘ Störtest: ohne Vorladen fällt nichts auf'); process.exit(ok ? 0 : 1); }
console.log(rot.length ? `\n✘ ${rot.length} Stellen rücken nach` : `\n✅ ${aus.length} Schritte, nichts rückt nach`);
process.exit(rot.length || aus.length < 10 ? 1 : 0);
