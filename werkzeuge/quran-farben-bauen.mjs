/* Baut js/quran-farben.js: die Tajweed-Farben im Quran-Leser, für alle vier Apps dieselbe Datei.
 *
 *   node werkzeuge/quran-farben-bauen.mjs             schreibt die Datei in alle vier Apps
 *   node werkzeuge/quran-farben-bauen.mjs --pruefen   vergleicht nur, Exit 1 bei Abweichung
 *
 * Elias, 18.12.2026: „Ich möchte in all meinen apps in den Koran Einstellungen haben, dass man dort
 * tajweed Hilfe (also nur die Farben) an und ausschalten kann. Beim qurantrainer da haben wir auch die
 * ganzen Bedeutungen und so aber ich möchte bei meinen apps nur die Farben haben. Wir müssen dann auch
 * gucken wie wir das lösen mit dem „markieren"“
 *
 * Die Regeln und die Farben gehören dem Korantrainer und werden NUR dort geändert:
 *   web/js/tajweed-erkennen.js (welcher Buchstabe welche Regel trägt, mit Beleg je Regel),
 *   web/js/kodierung.js, web/js/daten-tajweed-farben.js (gemessen am Muṣḥaf at-Taǧwīd),
 *   web/js/daten-stoppzeichen.js.
 * Von dort kommt hier nur, was zum Färben nötig ist. Namen, Erklärungen und Belege der Regeln bleiben
 * draußen: es geht nur um die Farben, und Talib ist öffentlich.
 *
 * Geht nur, weil der Korantext in allen fünf Apps derselbe ist (König-Fahd-Komplex, Fassung 18);
 * `--pruefen` misst auch das.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const WURZEL = 'G:/1. Workspace/';
const QT = WURZEL + 'Quran Trainer/web/js/';
const APPS = ['Vokabeltrainer', 'Arabisch-App', 'Englisch-App', 'Deutsch-App'];
const ZIEL = 'js/quran-farben.js';
const PRUEFEN = process.argv.includes('--pruefen');

const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const modul = (p) => import(pathToFileURL(p).href);

/** Schneidet zwischen zwei Marken aus. Fehlt eine, bricht der Bau ab, statt still etwas Halbes zu bauen. */
function zwischen(text, von, bis, datei) {
  const a = von ? text.indexOf(von) : 0;
  const b = bis ? text.indexOf(bis, a + 1) : text.length;
  if (a < 0 || b < 0) throw new Error(`Marke fehlt in ${datei}: ${a < 0 ? von : bis}`);
  return text.slice(a, b);
}

async function baue() {
  const erkennen = lies(QT + 'tajweed-erkennen.js');
  const kodierung = lies(QT + 'kodierung.js');
  const { ERKANNTE_REGELN } = await modul(QT + 'tajweed-erkennen.js');
  const { MUSHAF_FARBEN } = await modul(QT + 'daten-tajweed-farben.js');
  const { STOPPZEICHEN } = await modul(QT + 'daten-stoppzeichen.js');

  const ohneModul = (t) => t.replace(/^import [\s\S]*?;$/gm, '').replace(/^export /gm, '');
  const kern = [
    zwischen(kodierung, 'const Z = ', '/**\n * Nur die Zeichen AUF', 'kodierung.js'),
    zwischen(erkennen, '// Alles, was auf einem Buchstaben sitzt.',
      '// ------------------------------------------------------------- Die Belege', 'tajweed-erkennen.js'),
    zwischen(erkennen, '// -------------------------------------------------------------- Zerlegung',
      '// ---------------------------------------------------------------- Anzeige', 'tajweed-erkennen.js'),
  ].map(ohneModul).join('\n');

  const regelFarbe = Object.fromEntries(ERKANNTE_REGELN.map((r) => [r.id, r.farbe]));
  const benutzt = new Set(Object.values(regelFarbe));
  const farben = MUSHAF_FARBEN.filter((f) => benutzt.has(f.id));
  if (farben.length !== benutzt.size) throw new Error('Eine Regel zeigt auf eine Farbe, die es nicht gibt.');
  const zeilen = (feld) => farben.map((f) => `--qf-${f.id}:${f[feld] || f.farbe}`).join(';');
  /* Grundwert ist dunkel; hell gilt dort, wo die App ihr helles Bild zeigt (der Vokabeltrainer hat keins). */
  const css = [
    `:root{${zeilen('dunkel')}}`,
    `:root[data-erscheinung="hell"]{${zeilen('hell')}}`,
    ...farben.map((f) => `#verseList .qf-${f.id}{color:var(--qf-${f.id})}`),
    /* Selbst markierte Buchstaben: die Tajweed-Farbe liegt darüber, wie im Korantrainer. Ohne Regel zeigt der
       Buchstabe seine Markierungsfarbe. Elias, 18.12.2026, nach Bildern von Feld, Schein und kräftigerem
       Druck: „machs lieber so wie es beim qurantrainer aktuell ist“. Die Markierung bleibt gespeichert und
       das Wort antippbar; bei ausgeschalteten Farben ist sie zu sehen wie immer. Braucht keine eigene Regel. */
    /* Im vollen Balken des Mitlesens stünde Farbe auf Farbe: das laufende Wort bleibt einfarbig. */
    '#verseList .qw.laeuft .qf{color:inherit}',
  ].join('\n');

  const roh = `
const QURAN_FARBEN = (() => {
const STOPP_NACH_ZEICHEN = ${JSON.stringify(Object.fromEntries(STOPPZEICHEN.map((s) => [s.zeichen, 1])))};
${kern}
return {
  regelFarbe: ${JSON.stringify(regelFarbe)},
  css: ${JSON.stringify(css)},
  zerlege: zerlegeVers
};
})();
${zwischen(lies(new URL('./quran-farben-vorlage.js', import.meta.url)), '/* AB HIER */', null, 'quran-farben-vorlage.js')}`;

  /* esbuild liegt schon im Arbeitsbereich (auch werkzeuge/pruefe-auslieferform.mjs nimmt diese Kopie).
     Es wirft die Kommentare des Korantrainers heraus; lesbar bleibt die Datei trotzdem. */
  const esbuild = createRequire(WURZEL + 'Parfum-Website/package.json')('esbuild');
  const code = esbuild.transformSync(roh, { loader: 'js', charset: 'utf8', legalComments: 'none' }).code;
  return `/* Tajweed-Farben im Quran-Leser. ERZEUGT von Vokabeltrainer/werkzeuge/quran-farben-bauen.mjs,
   nicht von Hand ändern. Die Datei ist in allen Apps mit Quran-Leser dieselbe. */\n${code}`;
}

function quranText(app) {
  const c = vm.createContext({});
  c.window = c;
  vm.runInContext(lies(WURZEL + app + '/quran-text.js').replace(/^(const|let) /gm, 'var '), c);
  return Object.entries(c.QURAN_TEXT).map(([s, v]) => v.map((x) => s + ' ' + x[0]).join('\n')).join('\n');
}

const soll = await baue();
let fehler = 0;
if (!PRUEFEN) {
  for (const app of APPS) {
    const ziel = path.join(WURZEL, app, ZIEL);
    if (fs.existsSync(ziel) && lies(ziel) === soll) { console.log('  gleich      ' + app); continue; }
    fs.writeFileSync(ziel + '.neu', soll, 'utf8');
    fs.renameSync(ziel + '.neu', ziel);
    console.log('  geschrieben ' + app);
  }
}
const { QURAN_TEXT } = await modul(QT + 'daten-quran.js');
const vorlageText = Object.entries(QURAN_TEXT).map(([s, v]) => v.map((x) => s + ' ' + x[0]).join('\n')).join('\n');
/* Färbt die gebaute Datei jeden Vers genau wie der Korantrainer? Der Ausschnitt könnte eine Konstante verlieren. */
{
  const { zerlegeVers } = await modul(QT + 'tajweed-erkennen.js');
  const c = vm.createContext({ document: { addEventListener() {} } });
  vm.runInContext(soll + '\nglobalThis.QF = QURAN_FARBEN;', c);
  const regeln = (teile) => teile.map((t) => t.text + '|' + (t.regel || '')).join('\n');
  let verse = 0, anders = 0, stellen = 0;
  for (const sure of Object.values(QURAN_TEXT)) for (const [text] of sure) {
    const a = zerlegeVers(text);
    verse++;
    stellen += a.filter((t) => t.regel).length;
    if (regeln(a) !== regeln(c.QF.zerlege(text))) anders++;
  }
  if (anders || verse !== 6236) fehler++;
  console.log(`  ${anders || verse !== 6236 ? 'X ' : 'ok'}  ${verse} Verse, ${stellen} gefärbte Stellen, anders als im Korantrainer: ${anders}`);
}
for (const app of APPS) {
  const ziel = path.join(WURZEL, app, ZIEL);
  const gleich = fs.existsSync(ziel) && lies(ziel) === soll;
  const text = quranText(app) === vorlageText;
  if (!gleich || !text) fehler++;
  console.log(`  ${gleich ? 'ok' : 'X '}  ${app}: ${ZIEL} ${gleich ? 'ist aktuell' : 'weicht vom Korantrainer ab'}`);
  console.log(`  ${text ? 'ok' : 'X '}  ${app}: Korantext ${text ? 'wie im Korantrainer' : 'ist ein anderer, die Farben können falsch sitzen'}`);
}
console.log(fehler ? '\nFEHLER: ' + fehler : '\n✅ Alle vier Apps färben nach denselben Regeln.');
process.exit(fehler ? 1 : 0);
