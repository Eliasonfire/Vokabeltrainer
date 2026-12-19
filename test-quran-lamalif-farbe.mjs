#!/usr/bin/env node
/* test-quran-lamalif-farbe.mjs — im Lam-Alif bekommt nur der markierte Buchstabe Farbe
 * =====================================================================================
 *
 * Elias am 08.11.2026 (93:4): „hier wird das alif nicht markiert, das muss gefixt werden“. Meine Lösung damals färbte
 * das ganze Zeichen. Elias am 18.12.2026, mit Bild von 3:2: „ich habe nur das alif markiert und jetzt ist aber auch
 * das lam markiert worden, fix das in allen apps“.
 *
 * Lam + Alif ist EIN Zeichen der Schrift. quranLamAlifStellen() in js/quran-farben.js findet jedes, und ein farbiges
 * Abbild wird auf den Arm des Alif zugeschnitten. Wie es im Browser aussieht, misst werkzeuge/pruefe-markierung-farbe.mjs.
 *
 *   L1  jedes Lam-Alif im ganzen Korantext wird gefunden, Lam und Alif sitzen richtig
 *   L2  verbunden oder frei stimmt an bekannten Wörtern
 *   L3  kein Fund, wo keins ist (Alif vor dem Lam, Dehnungsstrich dazwischen, Alif ohne Lam)
 *   L4  js/quran-markierung.js gibt nur den gewählten Buchstaben weiter
 * Störtest: mit einer Erkennung ohne Vokalzeichen zwischen Lam und Alif muss L1 rot werden. */
import fs from 'node:fs';
import vm from 'node:vm';

const hier = (p) => new URL(p, import.meta.url);
const quelle = fs.readFileSync(hier('./js/quran-farben.js'), 'utf8');
const q = vm.createContext({}); q.window = q;
vm.runInContext(fs.readFileSync(hier('./quran-text.js'), 'utf8').replace(/^(const|let) /gm, 'var '), q);

function pruefe(code) {
  const c = vm.createContext({ document: { addEventListener() {} } });
  vm.runInContext(code + '\nglobalThis.f = quranLamAlifStellen;', c);
  const fehler = [], nackt = (s) => s.replace(/\p{M}/gu, '');
  let alle = 0;
  for (const [sure, verse] of Object.entries(q.QURAN_TEXT)) verse.forEach(([t], v) => {
    for (const w of t.split(' ')) {
      const soll = (nackt(w).match(/ل[اآأإٱ]/g) || []).length, ist = c.f(w);
      alle += ist.length;
      if (soll !== ist.length) fehler.push(`L1 ${sure}:${v + 1} ${w}: ${ist.length} statt ${soll}`);
      for (const l of ist) if (w[l.von] !== 'ل' || !/[اآأإٱ]/.test(w[l.alif])) fehler.push(`L1 ${sure}:${v + 1} ${w}: falsche Stelle`);
    }
  });
  if (alle < 4000) fehler.push('L1 nur ' + alle + ' gefunden');
  for (const [w, soll] of [['لَآ', false], ['إِلَّا', false], ['وَلَا', false], ['ٱلۡأَرۡضِ', false], ['فَلَا', true], ['بِلَا', true], ['سَلَٰمٌ', null], ['عَمَلٗاۚ', true], ['مَالٗا', false]]) {
    const l = c.f(w)[0];
    if (soll === null ? l : (!l || l.verbunden !== soll)) fehler.push('L2 ' + w + ': ' + JSON.stringify(l));
  }
  for (const w of ['قَالَ', 'مَا', 'ٱللَّهِ', 'لـَا']) if (c.f(w).length) fehler.push('L3 ' + w);
  return { fehler, alle };
}
const echt = pruefe(quelle);
const mark = fs.readFileSync(hier('./js/quran-markierung.js'), 'utf8');
if (/LamAlifFlaeche/.test(mark) || !/quranWortMalen\(el, text, marken, \[\]\)/.test(mark)) echt.fehler.push('L4 js/quran-markierung.js weitet die Markierung aus oder malt selbst');
const gestoert = quelle.replace(/const QF_LAMALIF = .*;/, 'const QF_LAMALIF = /ل[اآأإٱ]/g;');
const stoer = gestoert !== quelle && pruefe(gestoert).fehler.some((x) => x.startsWith('L1'));
for (const x of echt.fehler.slice(0, 8)) console.log('✘ ' + x);
console.log(stoer ? '✅ Störtest schlägt an' : '✘ Störtest bleibt grün');
console.log(echt.fehler.length ? `✘ ${echt.fehler.length} Befunde` : `✅ ${echt.alle} Lam-Alif im Koran gefunden, nur der gewählte Buchstabe bekommt Farbe`);
process.exit(echt.fehler.length || !stoer ? 1 : 0);
