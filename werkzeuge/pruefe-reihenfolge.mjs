#!/usr/bin/env node
/* pruefe-reihenfolge.mjs — Bücher und Kapitel stehen überall in der Reihenfolge der Knöpfe (20.12.2026)
 *
 *   node werkzeuge/pruefe-reihenfolge.mjs
 *
 * Elias, 20.12.2026 (Talib-Sitzung, für alle Apps): „mache eine richtige reihenfolge überall“. SETTINGS.buecher hat seine
 * Schlüssel in der Reihenfolge des Antippens. Hier werden die Bücher darum falsch herum gewählt. Leeres Profil.
 */
import { oeffneApp } from './browser.mjs';

const LAUF = stoer => `(async () => {
  const warte = ms => new Promise(r => setTimeout(r, ms));
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  if (${stoer}){ window.nachBuchRang = l => l; window.buchRaenge = () => new Map(); }
  const soll = alleBuecher().map(b => b.slug).filter(s => ['madina-1', 'madina-2', 'madina-3', 'bayna-yadayk-1'].includes(s));
  SETTINGS.buecher = { 'bayna-yadayk-1': [], 'madina-3': [], 'madina-1': [], 'madina-2': [] }; saveSettings();
  if (typeof ladeBuch === 'function') for (const s of soll) await ladeBuch(s);
  for (const s of soll) if (!VOCAB_DATA.some(w => w.book === s)) VOCAB_DATA.push(...(VOKABELN[s] || []).slice(0, 40).map(w => ({ ...w, book: s })));
  nachAuswahlwechsel(); await warte(200);
  const steigt = l => l.every((n, i) => i === 0 || n >= l[i - 1]), folge = l => l.map(w => soll.indexOf(w.book)).filter(i => i >= 0);
  const aus = { soll, aktiv: aktiveBuecher() };
  aus.bestand = steigt(folge(VOCAB_DATA));
  showScreen('home'); renderHome(); await warte(100); const titel = soll.map(s => buchTitel(s));
  const stellen = wo => [...document.querySelectorAll(wo)].map(x => titel.indexOf(x.textContent.trim())).filter(i => i >= 0);
  aus.start = stellen('#chapterFilterChips *'); showScreen('categories'); renderCategories(); await warte(100); aus.vokabeln = stellen('#screen-categories *');
  const neu = VOCAB_DATA.filter(w => soll.includes(w.book) && !/#/.test(String(w.id))).slice(); SETTINGS.kapitelSeit = {};
  window.kapitelSeitMs = () => 0;   /* sonst zählt zuerst, wann er ein Kapitel angehakt hat (seine Regel vom 05.10.2026) */
  neu.forEach(w => { PROGRESS[w.id] = { box: 1, correct: 0, wrong: 0, nextReview: '2026-12-20' }; });
  aus.neu = steigt(folge(neueZuerst(shuffle(neu)).filter(w => !ganzHinten(w)))); aus.neuBuecher = new Set(neu.map(w => w.book)).size;
  return aus;
})()`;
const app = await oeffneApp(), r = {};
try { for (const s of [false, true]){ await app.laden(); r[s] = await app.rechne(LAUF(s)); } } finally { await app.schliessen(); }
let schlecht = 0;
const fall = (was, b, dazu) => { if (!b) schlecht++; console.log((b ? '  ✔ ' : '  ✘ ') + was + (b ? '' : ' — ' + JSON.stringify(dazu))); };
const e = r.false, s = r.true, auf = l => l.length > 1 && l.every((n, i) => i === 0 || n >= l[i - 1]);
fall('gewählte Bücher in der Reihenfolge der Knöpfe: ' + e.aktiv.join(', '), JSON.stringify(e.aktiv) === JSON.stringify(e.soll), e);
fall('Startseite', auf(e.start), e.start);
fall('Seite „Vokabeln“', auf(e.vokabeln), e.vokabeln);
fall('Bestand (Suche, Wortfelder)', e.bestand, e.bestand);
fall('neue Wörter vom selben Tag aus ' + e.neuBuecher + ' Büchern', e.neu && e.neuBuecher > 2, e);
fall('keine Fehler im Browser', !app.fehler.length, app.fehler.slice(0, 2));
fall('Störprobe: in der Reihenfolge des Antippens fällt es auf', JSON.stringify(s.aktiv) !== JSON.stringify(s.soll) && !auf(s.start) && !auf(s.vokabeln), s);
console.log('pruefe-reihenfolge: ' + (schlecht ? 'ROT' : 'grün'));
setTimeout(() => process.exit(schlecht ? 1 : 0), 200);
