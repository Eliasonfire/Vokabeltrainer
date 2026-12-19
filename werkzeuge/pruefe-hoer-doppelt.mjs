#!/usr/bin/env node
/* pruefe-hoer-doppelt.mjs — kommt im Hörmodus dieselbe Karte zweimal in einem Lauf? (19.12.2026)
 *
 *   node werkzeuge/pruefe-hoer-doppelt.mjs [--messen]
 *
 * Elias in der Russisch-App: „Ich hatte das jetzt zweimal in diesem Lauf, das soll so nicht sein.“ Am 19.12.2026:
 * „fix das auch bei allen apps“.
 *
 * In der laufenden App (werkzeuge/browser.mjs, leeres Profil), verglichen wird der arabische Text mit Vokalzeichen:
 *   A  1000 Läufe zu je zehn Fragen, zur Hälfte wie beim Antippen, zur Hälfte wie im Geh-Modus, mit
 *      dem Startbestand und mit allen Karten als gesehen: kein Lauf mit einer Doppelten.
 *   B  drei Läufe an einem Tag: kein Wort zweimal, solange Neues da ist.
 *   C  ein winziger Vorrat (12 Wörter) läuft weiter, ohne Doppelte im Lauf.
 *   D  30 echte Fragen über naechsteHoerfrage(): keine Doppelte je zehn, Lösung unter den Knöpfen.
 * Störtest: wird Gefragtes nicht ausgeschlossen (wie bis 19.12.2026), müssen A und D rot werden.
 */
import { oeffneApp } from './browser.mjs';

const ABLAUF = stoer => `(async () => {
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  if (${stoer}) window.hoerFrisch = liste => liste;
  const ziel = hoerTagesziel(), LAUF = Math.max(10, ziel);
  const text = w => String(w.ar).normalize('NFC').replace(/[^\\p{L}\\p{M}\\p{N}]+/gu, ' ').trim();
  const neu = () => { hoerTagSpeichern({ tag: todayStr(0), gesamt: 0, richtig: 0 }); LS.set('vt_hoerGefragt', null); };
  const doppelt = l => new Set(l).size !== l.length;
  const aus = { ziel, A: {}, B: 0, C: 0, D: 0, loesungFehlt: 0 };
  const laeufe = (pool, n) => { let d = 0; for (let i = 0; i < n; i++){ neu(); const l = []; for (let k = 0; k < LAUF; k++) l.push(text(hoerZiehen(pool, i % 2 ? HOER_ANTWORTEN : 1).w)); if (doppelt(l)) d++; } return d; };
  const frisch = hoerbareVokabeln();
  aus.A['Startbestand (' + frisch.length + ' Wörter)'] = laeufe(frisch, 500);
  for (const w of VOCAB_DATA) PROGRESS[w.id] = { ...(PROGRESS[w.id] || {}), box: 2, correct: 1, wrong: 0 };
  const alle = hoerbareVokabeln();
  aus.A['alles gesehen (' + alle.length + ' Wörter)'] = laeufe(alle, 500);
  for (let i = 0; i < 20; i++){ neu(); const l = []; for (let k = 0; k < 3 * LAUF; k++){ const w = hoerZiehen(frisch, HOER_ANTWORTEN).w; if (!w.satz) l.push(text(w)); } if (doppelt(l)) aus.B++; }
  const klein = frisch.slice(0, 12);
  neu(); { const l = []; for (let k = 0; k < 60; k++) l.push(text(hoerZiehen(klein, HOER_ANTWORTEN).w)); for (let k = 0; k < 60; k += ziel) if (doppelt(l.slice(k, k + ziel))) aus.C++; }
  showScreen('hoeren'); neu();
  { const l = []; for (let k = 0; k < 30; k++){ naechsteHoerfrage(); l.push(text(HOER.wort)); if (!HOER.optionen.includes(HOER.wort) || HOER.optionen.length !== HOER_ANTWORTEN) aus.loesungFehlt++; } for (let k = 0; k < 30; k += 10) if (doppelt(l.slice(k, k + 10))) aus.D++; }
  return aus;
})()`;

let app;
try { app = await oeffneApp(); }
catch (e) { console.log('⛔ pruefe-hoer-doppelt: die App ließ sich nicht im Browser öffnen — ' + e.message); process.exit(1); }
let e, s;
try { e = await app.rechne(ABLAUF(false)); await app.laden(); s = await app.rechne(ABLAUF(true)); }
finally { await app.schliessen(); }
const summe = o => Object.values(o).reduce((a, b) => a + b, 0);
for (const [k, n] of Object.entries(e.A)) console.log('  A  ' + k + ': ' + n + ' von 500 Läufen mit einer Doppelten   (ohne Abhilfe ' + Object.values(s.A)[Object.keys(e.A).indexOf(k)] + ')');
console.log('  B  drei Läufe am Stück mit einem doppelten Wort: ' + e.B + ' von 20');
console.log('  C  nur 12 Wörter, Läufe mit einer Doppelten: ' + e.C);
console.log('  D  echte Fragen, Läufe mit einer Doppelten: ' + e.D + ' von 3, falsche Knopfzahl: ' + e.loesungFehlt);
for (const f of app.fehler) console.log('  Fehler im Browser: ' + f);
const stoerRot = summe(s.A) > 0;
console.log('Störtest (nichts ausgeschlossen): ' + (stoerRot ? '1 von 1 rot' : 'NICHT rot geworden'));
const gut = !summe(e.A) && !e.B && !e.C && !e.D && !e.loesungFehlt && !app.fehler.length && stoerRot;
console.log('pruefe-hoer-doppelt: ' + (gut ? 'grün' : 'ROT'));
setTimeout(() => process.exit(gut || process.argv.includes('--messen') ? 0 : 1), 200);
