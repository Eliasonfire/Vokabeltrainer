#!/usr/bin/env node
/* pruefe-abgleich-luecke.mjs — was der Abgleich holt, darf die App nicht sofort wieder überschreiben (19.12.2026)
 *
 *   node werkzeuge/pruefe-abgleich-luecke.mjs
 *
 * Fund der Englisch-Sitzung: gleicheAb() (js/sync.js) legte den geholten Stand in den localStorage, wartete dann auf den
 * Server und las ihn erst danach in den Arbeitsspeicher. Speicherte die App in dieser Lücke, schrieb sie ihren alten
 * Stand darüber. Jetzt liest sie ihn sofort ein. Hier wird genau in der Lücke gespeichert.
 * Im Browser mit leerem Profil und nachgebautem Server: nichts geht ins Netz, Elias' Lernstand bleibt unberührt.
 */
import { oeffneApp } from './browser.mjs';

const LAUF = alt => `(async () => {
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  const ids = VOCAB_DATA.slice(${alt ? 30 : 0}, ${alt ? 60 : 30}).map(w => String(w.id));
  const daten = { ...baueNutzlast().daten }, p = JSON.parse(localStorage.getItem('vt_progress') || '{}');
  for (const id of ids) p[id] = { ...(p[id] || {}), box: 3, correct: 4, wrong: 1, nextReview: todayStr(5), ts: Date.now() };
  daten.vt_progress = JSON.stringify(p);
  let gespeichert = 0;
  window.syncMoeglich = () => true;
  window.holeVomServer = async () => ({ daten });
  window.schickeNachArabicroots = async () => {};
  window.schickeZumServer = async () => { await 0; saveProgress(); saveSettings(); gespeichert++; return {}; };
  SETTINGS.probeLuecke = Date.now(); saveSettings();   /* ein Unterschied, damit der Abgleich wirklich schreibt */
  let ab = gleicheAb;
  if (${alt}){
    const frueh = /\\n[^\\n]*if \\(geaendert && typeof ladeStandNeu === 'function'\\) ladeStandNeu\\(\\);/;
    const q = gleicheAb.toString();
    if (!frueh.test(q)) return { stoer: false };
    ab = (0, eval)('(' + q.replace(frueh, '').replace('if (geaendert){', 'if (geaendert){ ladeStandNeu();') + ')');
  }
  await ab(true);
  const platte = JSON.parse(localStorage.getItem('vt_progress'));
  const da = o => ids.filter(id => o[id] && o[id].box === 3 && o[id].correct === 4).length;
  return { stoer: true, gespeichert, platte: da(platte), speicher: da(PROGRESS) };
})()`;

const app = await oeffneApp(), r = {};
try { for (const alt of [false, true]){ await app.laden(); r[alt] = await app.rechne(LAUF(alt)); } } finally { await app.schliessen(); }
let schlecht = 0;
const fall = (was, b, dazu) => { if (!b) schlecht++; console.log((b ? '  ✔ ' : '  ✘ ') + was + (b ? '' : ' — ' + JSON.stringify(dazu))); };
const n = r.false, a = r.true;
fall('die App hat mitten im Abgleich gespeichert', n.gespeichert === 1, n);
fall('alle 30 geholten Karten stehen danach auf dem Gerät', n.platte === 30, n);
fall('und im Arbeitsspeicher', n.speicher === 30, n);
fall('keine Fehler im Browser', !app.fehler.length, app.fehler.slice(0, 2));
fall('Störprobe: wird erst nach dem Schreiben eingelesen, sind sie weg', a.stoer && a.gespeichert === 1 && a.platte === 0, a);
console.log('pruefe-abgleich-luecke: ' + (schlecht ? 'ROT' : 'grün'));
setTimeout(() => process.exit(schlecht ? 1 : 0), 200);
