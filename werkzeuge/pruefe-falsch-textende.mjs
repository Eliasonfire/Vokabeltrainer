#!/usr/bin/env node
/* pruefe-falsch-textende.mjs — falsch beantwortet in „Geschichte“: noch einmal am Ende desselben Textes (19.12.2026)
 *
 *   node werkzeuge/pruefe-falsch-textende.mjs
 *
 * Elias, 19.12.2026, auf den Vorschlag „am Ende des Textes, bevor der nächste beginnt“ statt „nach drei anderen“:
 * „Ja, am Textende“, dann „mach das bei allen apps“.
 *
 * In der laufenden App (werkzeuge/browser.mjs, leeres Profil, nie Elias' Lernstand) über die Knöpfe gespielt: höchstens
 * die ersten vier Texte mit mehr als zwei Aufgaben. In jedem ist die zweite Aufgabe falsch, im ersten auch ihre erste
 * Wiederholung, im zweiten die letzte Aufgabe. Danach „Gemischt“: die Wiederholung steht hinter dem Rest ihres Textes.
 * Störproben: nach drei anderen, erst am Ende der Runde, gar nicht.
 */
import { oeffneApp } from './browser.mjs';

const ABLAUF = stoer => `(async () => {
  const warte = ms => new Promise(r => setTimeout(r, ms)), stoer = ${JSON.stringify(stoer)};
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  if (stoer === 'nach drei') window.uebungTextEnde = (l, i) => Math.min(i + 4, l.length);
  if (stoer === 'Rundenende') window.uebungTextEnde = l => l.length;
  if (stoer === 'gar nicht') UEBUNGEN.find(u => u.id === 'geschichte').reihenfolge = false;
  window.uebungErstRegel = () => false;
  showScreen('sentences'); await warte(400);
  if (UEB.modus) uebungBeenden();
  uebungStarten('geschichte');
  if (UEB.modus !== 'geschichte') return { funde: ['„Geschichte“ startet nicht'] };
  const name = a => a.geschichte + '#' + a.satz.id + '#' + a.wortIdx, je = new Map();
  let lang = new Map(); UEB.liste.forEach(a => lang.set(a.geschichte, (lang.get(a.geschichte) || 0) + 1));
  const texte = [...lang].filter(([, n]) => n > 2).map(([t]) => t).slice(0, 4);
  UEB.liste = texte.flatMap(t => UEB.liste.filter(a => a.geschichte === t)); UEB.idx = 0; renderUebung();
  UEB.liste.forEach(a => { if (!je.has(a.geschichte)) je.set(a.geschichte, []); je.get(a.geschichte).push(name(a)); });
  const falschSoll = a => {
    const l = je.get(a.geschichte), t = texte.indexOf(a.geschichte), n = a.nochmal || 0, k = l.indexOf(name(a));
    return k === 1 ? n === 0 || (t === 0 && n === 1) : t === 1 && n === 0 && k === l.length - 1;
  };
  const soll = texte.flatMap((x, t) => {
    const n = je.get(x).length;
    return [...Array.from({ length: n }, (_, k) => t + '.' + k), t + '.1*1', ...(t === 0 ? [t + '.1*2'] : []), ...(t === 1 ? [t + '.' + (n - 1) + '*1'] : [])];
  });
  const lauf = [], funde = [];
  for (let s = 0; s < soll.length + 20 && UEB.modus === 'geschichte'; s++){
    const a = uebungAktuell(), falsch = falschSoll(a);
    lauf.push(texte.indexOf(a.geschichte) + '.' + je.get(a.geschichte).indexOf(name(a)) + (a.nochmal ? '*' + a.nochmal : ''));
    const knopf = [...document.querySelectorAll('#uebWahl [data-uebwahl]')].find(x => (x.dataset.uebwahl === String(a.loesung)) !== falsch);
    if (!knopf || UEB.beantwortet){ funde.push('kein Antwortknopf bei ' + name(a)); break; }
    knopf.click(); UEB.sperreBis = 0; await warte(5);
    const w = document.getElementById('btnUebWeiter'); w.disabled = false; w.click(); await warte(5);
  }
  if (texte.length < 2) funde.push('weniger als zwei Texte mit mehr als zwei Aufgaben');
  if (lauf.join(' ') !== soll.join(' ')) funde.push('Reihenfolge: ' + lauf.join(' ').slice(0, 200) + ' … statt … ' + soll.join(' ').slice(0, 200));

  /* Gemischt: die Geschichte steht zwischen anderen Übungen. */
  if (UEB.modus) uebungBeenden();
  uebungStarten('geschichte'); const g = UEB.liste.filter(a => a.geschichte === texte[0]), h = UEB.liste.filter(a => a.geschichte === texte[1]);
  const fremd = UEBUNGEN.find(u => u.id !== 'geschichte'), dazu = n => ({ ...g[0], modus: fremd, geschichte: undefined, fremd: n });
  UEB.liste = [g[0], dazu(1), g[1], dazu(2), dazu(3), dazu(4), g[2], dazu(5), h[0]].map(a => ({ ...a })); UEB.idx = 0; UEB.beantwortet = false;
  uebungAuswerten(false);
  const wo = UEB.liste.findIndex(a => a.nochmal);
  if (wo !== 7) funde.push('Gemischt: die Wiederholung steht an Stelle ' + wo + ' statt 7');
  return { funde, gespielt: lauf.length, texte: texte.length };
})()`;

let app;
try { app = await oeffneApp(); }
catch (e) { console.log('⛔ pruefe-falsch-textende: die App ließ sich nicht im Browser öffnen — ' + e.message); process.exit(1); }
let echt; const rot = [];
try {
  echt = await app.rechne(ABLAUF(''));
  for (const s of ['nach drei', 'Rundenende', 'gar nicht']) { await app.laden(); rot.push([s, (await app.rechne(ABLAUF(s))).funde]); }
} finally { await app.schliessen(); }
const funde = echt.funde.concat(app.fehler.map(f => 'Fehler im Browser: ' + f));
console.log(`  gespielt: ${echt.gespielt} Aufgaben in ${echt.texte} Texten`);
for (const f of funde) console.log('   BEFUND — ' + f);
for (const [s, f] of rot) console.log('  Störprobe „' + s + '“: ' + (f.length ? 'rot' : 'NICHT rot geworden'));
const gut = !funde.length && rot.every(([, f]) => f.length);
console.log('pruefe-falsch-textende: ' + (gut ? 'grün' : 'ROT'));
setTimeout(() => process.exit(gut ? 0 : 1), 200);
