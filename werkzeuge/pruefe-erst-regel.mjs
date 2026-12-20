#!/usr/bin/env node
/* pruefe-erst-regel.mjs — vor einer neuen Übung kommen die Regelkarten, die zu DIESER Übung gehören (neu 20.12.2026)
 *
 *   node werkzeuge/pruefe-erst-regel.mjs
 *
 * Elias, 20.12.2026 (Talib-Sitzung, für alle Apps): vor „Welche Endung?“ kam die Karte zum Adjektiv. „du musst wirklich
 * prüfen das jede regelkarte zur passenden übung erstmal angezeigt wird. wenn es mehr als eine regel ist … dann sollte
 * 1 von x angezeigt werden“. Vorher zählte die Regel des einzelnen Wortes, jetzt die Übung (UEBUNG_KARTEN, js/uebung.js).
 * In der laufenden App (werkzeuge/browser.mjs, leeres Profil).
 */
import { oeffneApp } from './browser.mjs';

const ABLAUF = stoer => `(async () => {
  const warte = ms => new Promise(r => setTimeout(r, ms)), stoer = ${JSON.stringify(stoer)}, K = 'vt_uebungVorgestellt';
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  const aus = { funde: [], uebungen: 0, aufgaben: 0 }, f = t => aus.funde.push(t);
  const oeffnen = window.oeffneRegelKarte, setzen = LS.set, gemischt = window.uebungGemischteListe;
  const leer = () => { localStorage.removeItem(K); UEBUNG_STAND = {}; REGEL_STAND = {}; };
  if (stoer === 'Regel des Wortes') window.uebungKarten = a => { const w = uebungWarum(a); return w ? [w.id] : []; };
  if (stoer === 'ohne Merken') LS.set = (k, v) => k === K ? undefined : setzen.call(LS, k, v);
  if (stoer === 'ohne Zähler') window.rkReiheZeichnen = () => {};
  const alle = uebungenAufbauen(), auf = [];
  window.oeffneRegelKarte = (id, m, o) => auf.push((o && o.reihe) || [id]);
  /* A: jede Übung hat einen Eintrag, jede Karte gibt es, und jede Aufgabe führt zu denselben Karten */
  for (const m of UEBUNGEN){
    if (!(m.id in UEBUNG_KARTEN)){ f('A ' + m.id + ': kein Eintrag in UEBUNG_KARTEN'); continue; }
    const soll = UEBUNG_KARTEN[m.id] || [];
    for (const id of soll) if (!uebungRegelZeigbar(id)) f('A ' + m.id + ': Karte ' + id + ' gibt es nicht oder sie ist ausgeblendet');
    const liste = (alle[m.id] || []).map(a => ({ ...a, modus: m }));
    if (liste.length) aus.uebungen++;
    let falsch = 0;
    for (const a of liste){ aus.aufgaben++; leer(); auf.length = 0; uebungErstRegel(a, true); if (JSON.stringify(auf[0] || []) !== JSON.stringify(soll)) falsch++; }
    if (falsch) f('A ' + m.id + ': ' + falsch + ' von ' + liste.length + ' Aufgaben mit falscher Karte');
    /* B: einmal, danach nie wieder; und nicht bei einer schon gemachten Übung */
    if (liste.length && soll.length){
      leer(); auf.length = 0; for (const a of liste.slice(0, 5)) uebungErstRegel(a, true); if (auf.length !== 1) f('B ' + m.id + ': ' + auf.length + '-mal statt einmal');
      leer(); auf.length = 0; UEBUNG_STAND = { [m.id]: { gestellt: 2, richtig: 1 } }; uebungErstRegel(liste[0], true); if (auf.length) f('B ' + m.id + ': schon gemacht, trotzdem eine Karte');
    }
  }
  const a6 = { ...alle.kasus[0], modus: UEBUNGEN.find(u => u.id === 'kasus') }, a5 = { ...alle['jarr-paar'][0], modus: UEBUNGEN.find(u => u.id === 'jarr-paar') };
  leer(); auf.length = 0; setzen.call(LS, K, { 'f19-nat': '2026-12-19' }); UEBUNG_STAND = { kasus: { gestellt: 9, richtig: 5 } }; uebungErstRegel(a6, true);
  if (!auf.length) f('B wer vorher die falsche Karte sah, bekommt die richtigen nicht');
  leer(); auf.length = 0; setzen.call(LS, K, { 'regel:f19-jarr': '2026-12-20' }); uebungErstRegel(a5, true); if (auf.length) f('B schon gesehene Karte kommt vor einer anderen Übung noch einmal');
  /* C: die echte Karte: 1 von x, Weiter, Zurück, Zur Übung */
  window.oeffneRegelKarte = oeffnen; leer();
  showScreen('ueben'); await warte(300); showScreen('sentences'); await warte(500);
  if (!document.getElementById('regelKarte').classList.contains('hidden')){ schliesseRegelKarte(); await warte(300); }
  leer(); uebungStarten('kasus'); await warte(300);
  const box = document.getElementById('regelKarte'), n = UEBUNG_KARTEN.kasus.length, zaehler = () => (box.querySelector('.rk-zaehler') || {}).textContent || '';
  const tipp = async s => { const k = box.querySelector('[data-rkreihe="' + s + '"]'); if (!k) return f('C Knopf fehlt bei ' + zaehler()); k.click(); await warte(250); };
  if (zaehler() !== '1 von ' + n) f('C oben steht „' + zaehler() + '“ statt 1 von ' + n);
  else {
    if (box.querySelector('[data-rknotiz], [data-rkueben], [data-rkmehr]')) f('C Notiz, Üben oder „ausführlich“ stehen auf der Karte');
    await tipp(1); await tipp(1); if (zaehler() !== '3 von ' + n) f('C nach zweimal Weiter: ' + zaehler());
    await tipp(-1); if (zaehler() !== '2 von ' + n) f('C nach Zurück: ' + zaehler());
    for (let i = 2; i < n; i++) await tipp(1);
    if (!/Zur Übung/.test(box.textContent)) f('C die letzte Karte führt nicht zur Übung');
    await tipp(1); if (!box.classList.contains('hidden') || UEB.modus !== 'kasus') f('C nach der letzten Karte steht nicht die Übung da');
  }
  oeffneRegelKarte('f19-nat'); await warte(200); if (zaehler() || box.querySelector('.rk-reihe')) f('C die gewöhnliche Regelkarte zeigt auch „1 von x“'); schliesseRegelKarte(); await warte(300);
  /* D: von selbst beim Öffnen, Zurück schließt nur die Karte, das zweite Zurück führt hinaus */
  uebungBeenden(); leer(); window.uebungGemischteListe = x => gemischt(x).filter(a => uebungKarten(a).length).slice(0, 20);
  const lage = () => ({ schirm: document.querySelector('.screen.active').id, karte: !box.classList.contains('hidden') });
  showScreen('ueben'); await warte(400); showScreen('sentences'); await warte(600);
  const d1 = lage(); history.back(); await warte(500); const d2 = lage(); history.back(); await warte(500); const d3 = lage();
  window.uebungGemischteListe = gemischt; LS.set = setzen;
  if (!d1.karte || d1.schirm !== 'screen-sentences') f('D die Karte kommt nicht von selbst ' + JSON.stringify(d1));
  if (d2.karte || d2.schirm !== 'screen-sentences') f('D Zurück schließt nicht nur die Karte ' + JSON.stringify(d2));
  if (d3.karte || d3.schirm === 'screen-sentences') f('D das zweite Zurück führt nicht hinaus ' + JSON.stringify(d3));
  return aus;
})()`;

const app = await oeffneApp(), r = {};
try { for (const s of ['', 'Regel des Wortes', 'ohne Merken', 'ohne Zähler']){ await app.laden(); r[s] = await app.rechne(ABLAUF(s)); } } finally { await app.schliessen(); }
let schlecht = 0;
const fall = (was, b, dazu) => { if (!b) schlecht++; console.log((b ? '  ✔ ' : '  ✘ ') + was + (b ? '' : ' — ' + JSON.stringify(dazu))); };
const e = r[''];
fall(`${e.uebungen} Übungen mit ${e.aufgaben} Aufgaben: jede bekommt genau ihre Karten`, e.aufgaben > 3000 && !e.funde.length, e.funde.slice(0, 8));
fall('keine Fehler im Browser', !app.fehler.length, app.fehler.slice(0, 2));
fall('Störprobe: zählt wieder die Regel des Wortes, fällt es bei „Welcher Fall?“ und „Welche Endung?“ auf', ['kasus', 'haraka'].every(u => r['Regel des Wortes'].funde.some(x => x.startsWith('A ' + u))), r['Regel des Wortes'].funde.slice(0, 5));
fall('Störprobe: merkt sich die App nichts, fällt es auf', r['ohne Merken'].funde.some(x => x.startsWith('B')), r['ohne Merken'].funde.slice(0, 5));
fall('Störprobe: ohne „1 von x“ fällt es auf', r['ohne Zähler'].funde.some(x => x.startsWith('C')), r['ohne Zähler'].funde.slice(0, 5));
console.log('pruefe-erst-regel: ' + (schlecht ? 'ROT' : 'grün'));
setTimeout(() => process.exit(schlecht ? 1 : 0), 200);
