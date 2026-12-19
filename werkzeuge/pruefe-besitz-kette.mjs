#!/usr/bin/env node
/* pruefe-besitz-kette.mjs — Übung 3 erklärt jeden Satz, und keine Lösung ist falsch (19.12.2026)
 *
 *   node werkzeuge/pruefe-besitz-kette.mjs [--bild <datei.png>]
 *
 * Elias, 12.12.2026, zum Satz „Muharram kommt nach Dhul-Hijja“: „Ich verstehe es nicht und glaube, es ist falsch, aber ich
 * bin mir nicht sicher.“ Verlangt: eine Kette wird als Kette erklärt, „nach“ ist eine Zeitangabe, übersehene Wörter sind
 * von richtig getippten zu unterscheiden. In der laufenden App mit allen Sätzen aller Bücher. Aus Talib übernommen.
 * Störprobe: ohne verbVorNominativ() gilt in einem Satz ein Verb als Besessenes.
 */
import fs from 'node:fs';
import { oeffneApp } from './browser.mjs';

const ABLAUF = stoer => `(async () => {
  const warte = ms => new Promise(f => setTimeout(f, ms));
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  window.uebungErstRegel = () => false;
  if (${stoer}) window.verbVorNominativ = () => false;
  showScreen('sentences'); await warte(400);
  window.istBekannt = () => true; window.uebGesehen = () => true;
  { const m = new Map(), nimm = (o, id) => { if (o && o.sentAr && !m.has(o.sentAr)) m.set(o.sentAr, { ...o, id: String(id || o.id) }); };
    SENT.list.forEach(s => nimm(s)); VOCAB_DATA.forEach(w => nimm(w)); Object.entries(BEISPIELSAETZE).forEach(([k, o]) => nimm(o, k)); LEHRBUCH_SAETZE.forEach((o, i) => nimm(o, o.id || 'lb' + i)); SENT.list = [...m.values()]; }
  for (const k of Object.keys(UEB_CACHE)) delete UEB_CACHE[k];
  const alle = uebungenAufbauen().idafa, aus = { saetze: SENT.list.length, n: alle.length, ohneText: 0, falsch: new Set(), ketten: 0, ketteOhne: [], zeit: 0 };
  const mudaf = (z, i) => i >= 0 && z[i] && (z[i].rolle.includes('(مُضَاف)') || uebungZarfMitGenitiv(z, i));
  for (const a of alle){ const z = a.zeilen;
    if (!a.aufloesung) aus.ohneText++;
    if (z.some(t => t.stimmt === false)) aus.falsch.add(z.map(t => t.wort).join(' '));
    if (/Zeitangabe/.test(a.aufloesung)) aus.zeit++;
    if (z.some((t, i) => mudaf(z, i) && (t.rolle.startsWith('مُضَاف إِلَيْه') || (i && uebungZarfMitGenitiv(z, i - 1))))){ aus.ketten++; if (!a.kette || a.paket.length < 3 || !a.aufloesung.includes('zählt doppelt')) aus.ketteOhne.push(a.satz.id); } }
  aus.falsch = [...aus.falsch];
  const a = alle.find(x => x.kette && /Zeitangabe/.test(x.aufloesung) && x.reihum[0] === 'mudaf-ilayhi') || alle.find(x => x.kette);
  uebungStarten('idafa'); UEB.liste = [a, ...UEB.liste]; UEB.idx = 0; UEB.gewaehlt = new Set(); UEB.beantwortet = false; renderUebung(); await warte(150);
  const worte = () => [...document.querySelectorAll('#uebSatz .ueb-wort')], [fehlt, tippt] = a.ziele;
  worte()[tippt].click(); await warte(80); document.getElementById('btnUebPruefen').click(); await warte(400);
  const w = worte();
  aus.bild = { text: document.getElementById('uebRueckmeldung').textContent, getippt: w[tippt].className, gefehlt: w[fehlt].className, marke: (w[fehlt].querySelector('.ueb-marke') || {}).textContent || '', markeTippt: !!w[tippt].querySelector('.ueb-marke'),
    kette: document.querySelectorAll('#uebRueckmeldung .ueb-paket-glied').length, soll: a.paket.length, farbeGleich: getComputedStyle(w[fehlt]).color === getComputedStyle(w[tippt]).color, breit: document.documentElement.scrollWidth - innerWidth };
  return aus;
})()`;

const app = await oeffneApp(); let e, s;
try { s = await app.rechne(ABLAUF(true)); await app.laden(); e = await app.rechne(ABLAUF(false));
  const i = process.argv.indexOf('--bild'); if (i > 0) fs.writeFileSync(process.argv[i + 1], Buffer.from((await app.sende('Page.captureScreenshot', { format: 'png' })).data, 'base64')); } finally { await app.schliessen(); }
let schlecht = 0; const x = e.bild;
const fall = (was, b, dazu) => { if (!b) schlecht++; console.log((b ? '  ✔ ' : '  ✘ ') + was + (b ? '' : ' — ' + JSON.stringify(dazu))); };
fall(`${e.n} Aufgaben aus ${e.saetze} Sätzen, jede erklärt ihren Satz`, e.n > 50 && !e.ohneText, e.ohneText);
fall('keine Endung widerspricht ihrer Rolle', !e.falsch.length, e.falsch.slice(0, 3));
fall(`jede Kette wird als Kette erklärt (${e.ketten})`, e.ketten > 5 && !e.ketteOhne.length, e.ketteOhne.slice(0, 5));
fall(`Zeitangaben heißen Zeitangabe (${e.zeit})`, e.zeit > 0, e.zeit);
fall('übersehen ist umrandet und beschriftet, richtig getippt grün', /uebersehen/.test(x.gefehlt) && !/uebersehen/.test(x.getippt) && x.marke === 'übersehen' && !x.markeTippt && !x.farbeGleich, x);
fall('die Kette steht als eigene Zeile da, nichts ragt hinaus', x.kette === x.soll && x.soll >= 3 && x.breit <= 0, x);
fall('keine Fehler im Browser', !app.fehler.length, app.fehler.slice(0, 2));
fall('Störprobe: ohne verbVorNominativ() ist eine Lösung falsch', s.falsch.length > 0, s.falsch.length);
console.log('pruefe-besitz-kette: ' + (schlecht ? 'ROT' : 'grün'));
setTimeout(() => process.exit(schlecht ? 1 : 0), 200);
