/* Seine Markierung im Quran-Leser: ohne Tajweed-Farben farbiger Buchstabe, mit Tajweed-Farben ein Feld dahinter.
 *
 *   node werkzeuge/pruefe-markierung-farbe.mjs [--app "G:/1. Workspace/Arabisch-App"] [--port 8396]
 *
 * Elias, 18.12.2026: „wenn man keine tajweed farbe an hat sollen die markierten buchstaben so markiert bleiben wie sie
 * heute schon sind, nur mit tajweed farben sollen sie wie bei qurantrainer diesen rahmen bekommen … man muss auch drauf
 * achten, dass wenn man von ohne auf tajweed farben und umgekehrt wechselt, das die markierung auch sich mit
 * verändert“. Und zum Lam-Alif: „ich habe nur das alif markiert und jetzt ist aber auch das lam markiert worden“.
 *
 * A  Farben aus: jeder markierte Buchstabe hat die Farbe der Markierung und kein Feld.
 * B  Farben an (über den echten Schalter): jeder hat ein Feld, und seine Schrift ist die der Regel oder des Textes.
 * C  Wieder aus: genau wie A.
 * D  Im Lam-Alif trägt nur der markierte Teil Farbe oder Feld, das andere nicht.
 * E  Der Text ist in allen drei Zuständen derselbe. F  Grundstellung der Tajweed-Farben: Aus.
 * Der Störtest (Markierung nicht gemalt) muss auffallen. Eigenes Edge-Profil, kein Ton.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';

const arg = (n, v) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : v; };
const APP = arg('app', path.resolve(import.meta.dirname, '..')), PORT = arg('port', '8396');
const { chromium } = createRequire('G:/1. Workspace/Quran Trainer/package.json')('playwright');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', [APP + '/werkzeuge/server.mjs', PORT], { cwd: APP, stdio: 'ignore' });
await warte(900);
if (srv.exitCode !== null) { console.error(`Port ${PORT} ist belegt, bitte --port ändern.`); process.exit(3); }
const b = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });

async function messen(stoer) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  await p.goto(`http://localhost:${PORT}/`); await warte(1500);
  await p.evaluate(() => { if (typeof einstiegMerken === 'function') einstiegMerken({ fertig: todayStr(0) }); });
  await p.reload(); await warte(1800);
  const grund = await p.evaluate(async () => { const g = quranFarbenAn(); showScreen('quranfull'); await openSurah(18); return g; }); await warte(900);
  return { grund, ...(await p.evaluate((stoer) => {
    const farben = ['rot', 'orange', 'blau', 'lila']; let n = 0; TAJWEED = {};
    const setze = (v, el, c) => { TAJWEED[`18:${v}:${el.dataset.w}:${c.i}`] = { an: true, zeichen: c.text, farbe: farben[n++ % 4], notiz: '', zeit: Date.now(), seit: Date.now() }; };
    for (const v of [45, 46, 47]) for (const el of document.querySelectorAll(`.verse-item[data-versnr="${v}"] .qw`)) {
      const l = quranLamAlifStellen(el.textContent)[0], cl = tajweedCluster(el.textContent);
      if (l) { const c = cl.find((x) => x.i === (n % 2 ? l.von : l.alif)); if (c) setze(v, el, c); } else for (const c of cl) setze(v, el, c);
    }
    if (stoer) { const echt = quranWortMalen; window.quranWortMalen = (el, text, marken, st) => echt(el, text, st.length ? [] : marken, st); }
    tajweedZeichnen();
    const leer = 'rgba(0, 0, 0, 0)', f = [];
    const pruefe = (an) => {
      const liste = document.getElementById('verseList'); let stellen = 0, paare = 0;
      const tonVon = (k) => { const x = document.createElement('i'); x.style.color = `var(--${k})`; liste.append(x); const t = getComputedStyle(x).color; x.remove(); return t; };
      for (const m of document.querySelectorAll('#verseList .tj-buchstabe')) {
        stellen++;
        const klasse = [...m.classList].find((k) => /^tj-(rot|orange|blau|lila)$/.test(k)), s = getComputedStyle(m), feld = s.backgroundColor !== leer;
        if (feld !== an) f.push((an ? 'B kein Feld: ' : 'A Feld ohne Farben: ') + m.textContent);
        if (!an && s.color !== tonVon(klasse)) f.push('A falsche Schriftfarbe: ' + m.textContent);
        if (an && !m.querySelector('.qf') && s.color !== getComputedStyle(m.closest('.qw')).color) f.push('B Schriftfarbe ist die der Markierung: ' + m.textContent);
      }
      for (const w of document.querySelectorAll('#verseList .qw.tj-hat')) for (const q of w.querySelectorAll('.qla')) {
        const st = q.style, feld = ['--qla-feld-lam', '--qla-feld-alif'].map((k) => st.getPropertyValue(k)).filter(Boolean);
        const tj = ['--qla-lam', '--qla-alif'].map((k) => st.getPropertyValue(k)).filter((x) => /--tj-/.test(x));
        if (!feld.length && !tj.length) continue;
        paare++;
        if (an ? (feld.length !== 1 || tj.length) : (tj.length !== 1 || feld.length)) f.push('D Lam-Alif: ' + q.textContent + ' ' + st.cssText);
      }
      return { stellen, paare, text: [...document.querySelectorAll('#verseList .qw')].map((x) => x.textContent).join(' ') };
    };
    const klick = (w) => document.querySelector(`[data-qurantajweed="${w}"]`).click();
    const a = pruefe(false); klick('an'); const z = pruefe(true); const regeln = document.querySelectorAll('#verseList .qf').length; klick('aus'); const c = pruefe(false);
    if (a.text !== z.text || a.text !== c.text) f.push('E der Text hat sich geändert');
    if (a.stellen !== z.stellen || a.stellen !== c.stellen || a.paare !== z.paare || a.paare !== c.paare) f.push(`Zahl der Stellen wechselt: ${a.stellen}/${z.stellen}/${c.stellen}, Lam-Alif ${a.paare}/${z.paare}/${c.paare}`);
    return { stellen: a.stellen, paare: a.paare, regeln, f };
  }, stoer)) };
}
const [echt, stoer] = await Promise.all([messen(false), messen(true)]);
await b.close(); srv.kill();
if (echt.grund) echt.f.push('F die Tajweed-Farben sind von selbst an');
console.log(`${echt.stellen} markierte Buchstaben, ${echt.paare} im Lam-Alif, daneben ${echt.regeln} Stücke mit Tajweed-Farbe.`);
for (const x of echt.f.slice(0, 6)) console.log('  ✘ ' + x);
console.log(stoer.f.length ? `✅ Störtest: ${stoer.f.length} Befunde.` : '✘ Störtest schlägt nicht an.');
const gut = echt.stellen > 100 && echt.paare >= 3 && echt.regeln > 100 && !echt.f.length;
console.log(gut ? '✅ Die Markierung wechselt mit dem Schalter, und im Lam-Alif trägt nur der gewählte Buchstabe Farbe.' : '✘ siehe oben');
process.exit(gut && stoer.f.length ? 0 : 1);
