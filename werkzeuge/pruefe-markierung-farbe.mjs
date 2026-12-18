/* Eine Markierung im Quran-Leser bleibt sichtbar, auch wenn die Tajweed-Farben an sind.
 *
 *   node werkzeuge/pruefe-markierung-farbe.mjs [--app "G:/1. Workspace/Arabisch-App"] [--port 8396]
 *
 * Elias, 18.12.2026, mit Bild aus 18:46: „die markierung wird überhaupt nicht angezeigt obwohl dort eine
 * ist, das muss in allen apps gefixt werden“. Die Tajweed-Farbe lag über der Markierung.
 * Markiert im Testprofil jeden Buchstaben von 18:45 bis 18:47 und fragt den Browser, welche Farbe er malt.
 * Störtest im selben Lauf: ohne die Zeile „seine Markierung gewinnt“ muss es Treffer geben.
 * js/quran-farben.js ist in allen vier Apps dieselbe Datei (quran-farben-bauen.mjs --pruefen). */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const arg = (n, v) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : v; };
const APP = arg('app', path.resolve(import.meta.dirname, '..')), PORT = arg('port', '8396');
const { chromium } = createRequire('G:/1. Workspace/Quran Trainer/package.json')('playwright');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', [APP + '/werkzeuge/server.mjs', PORT], { cwd: APP, stdio: 'ignore' });
await warte(900);
if (srv.exitCode !== null) { console.error(`Port ${PORT} ist belegt, bitte --port ändern.`); process.exit(3); }
const b = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
const quelle = fs.readFileSync(APP + '/js/quran-farben.js', 'utf8');
const ohne = quelle.replace(/if \(k\.parentElement\.closest\("\.tj-buchstabe"\)\) \{[^}]*\}/, '');

async function messen(stoer) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  if (stoer) await p.route('**/js/quran-farben.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: ohne }));
  await p.goto(`http://localhost:${PORT}/`); await warte(1500);
  await p.evaluate(() => { if (typeof einstiegMerken === 'function') einstiegMerken({ fertig: todayStr(0) }); });
  await p.reload(); await warte(1800);
  await p.evaluate(async () => { showScreen('quranfull'); await openSurah(18); }); await warte(900);
  return p.evaluate(() => {
    const farben = ['rot', 'orange', 'blau', 'lila']; let n = 0; TAJWEED = {};
    for (const v of [45, 46, 47]) for (const el of document.querySelectorAll(`.verse-item[data-versnr="${v}"] .qw`))
      for (const c of tajweedCluster(el.textContent)) TAJWEED[`18:${v}:${el.dataset.w}:${c.i}`] = { an: true, zeichen: c.text, farbe: farben[n++ % 4], notiz: '', zeit: Date.now(), seit: Date.now() };
    SETTINGS.quranTajweed = 'an'; tajweedZeichnen();
    let stellen = 0, uebermalt = 0;
    for (const m of document.querySelectorAll('.tj-buchstabe')) {
      stellen++;
      const soll = getComputedStyle(m).color, l = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (let k = l.nextNode(); k; k = l.nextNode()) if (getComputedStyle(k.parentElement).color !== soll) { uebermalt++; break; }
    }
    return { stellen, uebermalt, farbig: document.querySelectorAll('.qf').length };
  });
}
const [echt, stoer] = await Promise.all([messen(false), messen(true)]);
await b.close(); srv.kill();
const gut = echt.stellen > 100 && echt.farbig > 100 && echt.uebermalt === 0, schlaegtAn = ohne !== quelle && stoer.uebermalt > 0;
console.log(`${echt.stellen} markierte Stellen, übermalt ${echt.uebermalt}; daneben ${echt.farbig} Stücke mit Tajweed-Farbe.`);
console.log(schlaegtAn ? `✅ Störtest: ohne die Zeile sind ${stoer.uebermalt} übermalt.` : '✘ Störtest schlägt nicht an.');
console.log(gut ? '✅ Jede Markierung behält ihre Farbe.' : '✘ Eine Markierung verschwindet unter der Tajweed-Farbe.');
process.exit(gut && schlaegtAn ? 0 : 1);
