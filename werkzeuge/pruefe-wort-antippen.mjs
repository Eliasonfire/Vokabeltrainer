#!/usr/bin/env node
/* pruefe-wort-antippen.mjs — ein angetipptes Wort im Satz-Modus bekommt seine Übersetzung (19.12.2026)
 *
 *   node werkzeuge/pruefe-wort-antippen.mjs
 *
 * Elias, 24.11.2026 (Eingang unterwegs): beim Antippen stand „dazu habe ich keine Vokabel“, obwohl es sie gab.
 * Gemessen am 19.12.2026 im leeren Profil: 538 von 1625 Wörtern aus den Sätzen ohne Antwort, danach 29.
 * In der laufenden App (werkzeuge/browser.mjs, leeres Profil, nie Elias' Lernstand).
 */
import { oeffneApp } from './browser.mjs';

/* Wort → muss vorkommen. Die letzten sind Fallen: so ähnlich geschrieben, aber ein anderes Wort. */
const FAELLE = [
  ['فِي', 'in'], ['وَلَدٌ', 'Junge'], ['الْوَلَدُ', 'Junge'], ['لِلْوَلَدِ.', 'Junge'], ['عَمَّارٌ', 'Name: Ammar'], ['آمِنَةُ؟', 'Name: Amina'],
  ['كِتَابِي.', 'Buch (hinten „mein“)'], ['الْمُسْتَشْفَى.', 'Krankenhaus'], ['فَمٌ', 'Mund'], ['بَعْدَ', 'nach'], ['قَمِيصُكَ', 'Hemd'], ['ذَهَبُوا', 'gehen (sie'],
  ['أُخْتِي', 'Schwester'], ['السَّبْتِ.', 'Samstag'], ['مَنْ', 'wer'], ['مِنْ', 'von'], ['وَلِي', 'mir'], ['وَكَيْفَ', 'wie'], ['أَذَلِكَ', 'jener'],
];
const LAUF = stoer => `(async () => {
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  if (${JSON.stringify(stoer)} === 'kern'){ const echt = window.ohneTaschkil; window.ohneTaschkil = s => echt(s).replace(/^[وف]/, ''); }
  const alle = new Set();
  for (const s of VOCAB_DATA.map(w => w.sentAr).concat(SENT.list.map(k => k.sentAr))) if (s) for (const w of s.split(/\\s+/)) if (/[\\u0621-\\u064A]/.test(w)) alle.add(w);
  const t0 = performance.now(), ohne = [...alle].filter(w => !uebersetzungFuer(w));
  return { alle: alle.size, ohne, ms: (performance.now() - t0) / alle.size, faelle: ${JSON.stringify(FAELLE)}.map(([w, soll]) => [w, soll, uebersetzungFuer(w)]),
    mein: uebersetzungFuer('الْمَكَاوِي') };
})()`;

const app = await oeffneApp(), r = {};
try { for (const s of ['', 'kern']){ await app.laden(); r[s] = await app.rechne(LAUF(s)); } } finally { await app.schliessen(); }
let schlecht = 0;
const fall = (was, b, dazu) => { if (!b) schlecht++; console.log((b ? '  ✔ ' : '  ✘ ') + was + (b ? '' : ' — ' + JSON.stringify(dazu))); };
const e = r[''], falsch = x => x.faelle.filter(([, soll, ist]) => !ist || !ist.includes(soll));
fall(`${e.alle} verschiedene Wörter, ohne Antwort ${e.ohne.length} (höchstens 2,5 %)`, e.alle > 1000 && e.ohne.length <= e.alle * 0.025, e.ohne.slice(0, 40));
fall(`${e.faelle.length} Wörter mit der richtigen Bedeutung, auch die ähnlich geschriebenen`, !falsch(e).length, falsch(e));
fall('mit Artikel hängt kein „mein“ hinten', !/mein/.test(e.mein || ''), e.mein);
fall(`schnell genug: ${e.ms.toFixed(1)} ms je Wort`, e.ms < 30, e.ms);
fall('keine Fehler im Browser', !app.fehler.length, app.fehler.slice(0, 2));
fall('Störprobe: wird Wāw oder Fāʾ am Anfang wieder immer abgeschnitten, fällt es auf', falsch(r.kern).length > 0, falsch(r.kern));
console.log('pruefe-wort-antippen: ' + (schlecht ? 'ROT' : 'grün'));
setTimeout(() => process.exit(schlecht ? 1 : 0), 200);
