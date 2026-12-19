/* test-lesestelle.mjs — beim Ändern im Koran-Menü bleibt er dort, wo er gerade liest (19.12.2026)
 *
 *   node test-lesestelle.mjs [--app "G:/1. Workspace/Arabisch-App"] [--port 8398]
 *
 * Elias, 18.12.2026: „ich habe gerade von vers für vers zu fließtext gewechselt und war mitten in der lesung ein paar
 * ayaht schon unten und während ich geweselt habe wurde ich direkt ganz nach oben zur ersten ayah gesprungen. fix das
 * das das gegenseitig nicht passiert, das ich immer da bleibe wo ich auch war beim lesen“.
 *
 * Gemessen wird am Wort (bei „nur Englisch“ ist keins da, dann am Vers): dasselbe Wort steht nach jeder Änderung auf derselben Höhe (höchstens 6 px daneben), und nach
 * hin und zurück ist wieder alles wie vorher. Der Störtest nimmt leseAnker() weg. Eigenes Edge-Profil, kein Ton. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';

const arg = (n, v) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : v; };
const APP = arg('app', import.meta.dirname), PORT = arg('port', '8409');
const { chromium } = createRequire('G:/1. Workspace/Quran Trainer/package.json')('playwright');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', [path.join(APP, 'werkzeuge/server.mjs'), PORT], { cwd: APP, stdio: 'ignore' });
await warte(900);
/* Auf einem ausgelasteten Rechner braucht der Server länger (19.12.2026 brach der Test in der Kette ab): warten, bis er antwortet. */
for (let i = 0; i < 100 && srv.exitCode === null; i++){ try { if ((await fetch(`http://localhost:${PORT}/sw.js`)).ok) break; } catch { /* noch nicht da */ } await new Promise(r => setTimeout(r, 100)); }
if (srv.exitCode !== null) { console.error(`Port ${PORT} ist belegt, bitte --port ändern.`); process.exit(3); }
const b = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });

async function lauf(sure, vers, stoer) {
  const p = await (await b.newContext({ viewport: { width: 412, height: 850 }, serviceWorkers: 'block', hasTouch: true, isMobile: true })).newPage();
  await p.goto(`http://localhost:${PORT}/`); await warte(1500);
  await p.evaluate(() => { if (typeof einstiegMerken === 'function') einstiegMerken({ fertig: todayStr(0) }); });
  await p.reload(); await warte(1800);
  if (stoer) await p.evaluate(() => { window.leseAnker = () => null; });
  await p.evaluate(async (s) => { showScreen('quranfull'); await openSurah(s); }, sure); await warte(1500);
  /* Der Vers steht knapp unter der Kopfleiste; gemessen wird sein erstes Wort. */
  const y = () => p.evaluate((v) => { const k = document.querySelector(`.verse-item[data-versnr="${v}"]`), w = k.querySelector('.qw'); return Math.round((w.getClientRects().length ? w : k).getBoundingClientRect().top); }, vers);
  await p.evaluate((v) => { const m = document.getElementById('main'), k = document.querySelector('#screen-quranfull .quran-sticky').getBoundingClientRect().bottom;
    m.scrollTo({ top: m.scrollTop + document.querySelector(`.verse-item[data-versnr="${v}"] .qw`).getBoundingClientRect().top - k - 6, behavior: 'instant' }); }, vers); await warte(900);
  const start = await y(), f = [];
  const schritt = async (name, wahl, klicke) => {
    await p.evaluate(() => document.getElementById('btnQuranAnsicht').click()); await warte(250);
    const k = p.locator(wahl); if (!await k.count() || !await k.first().isVisible()) { f.push(name + ': Knopf nicht da'); return; }
    await k.first().click(); await warte(1100); const jetzt = await y();
    if (Math.abs(jetzt - start) > 6) f.push(`${sure}:${vers} ${name}: Wort auf ${jetzt} statt ${start} px`);
    await p.evaluate(() => document.getElementById('btnQuranAnsicht').click()); await warte(200);
  };
  await schritt('Fließtext', '[data-qurandarstellung="liste"]');
  await schritt('zurück zu Vers für Vers', '[data-qurandarstellung="kaesten"]');
  await schritt('größere Schrift', '[data-qurangroesse="ar:1"]');
  await schritt('kleinere Schrift', '[data-qurangroesse="ar:-1"]');
  await schritt('nur Englisch', '[data-quranmodus="nuren"]');
  await p.context().close();
  return f;
}
/* Mitten in langen Suren und kurz nach dem Anfang, wo er es bemerkt hat. */
const [a, c, d, s] = await Promise.all([lauf(3, 4), lauf(2, 100), lauf(67, 5), lauf(3, 4, true)]);
await b.close(); srv.kill();
const f = [...a, ...c, ...d];
for (const x of f) console.log('  ✘ ' + x);
console.log(s.length ? `✅ Störtest: ohne leseAnker() springt es (${s[0]}).` : '✘ Störtest schlägt nicht an.');
console.log(f.length ? `✘ ${f.length} Sprünge` : '✅ 15 Änderungen im Menü, er bleibt jedes Mal an seiner Stelle.');
process.exit(f.length || !s.length ? 1 : 0);
