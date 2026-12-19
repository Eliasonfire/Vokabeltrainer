#!/usr/bin/env node
/* pruefe-erst-regel.mjs — zeigt jede neue Regel im Satzmodus einmal vorher ihre Karte? (19.12.2026)
 *
 *   node werkzeuge/pruefe-erst-regel.mjs [--bild <datei.png>]
 *
 * Elias, 19.12.2026, auf „Vor jeder neuen Regel: Man bekommt jede Regel einmal erklärt, bevor man sie zum
 * ersten Mal braucht.“: „mach so bei allen apps“. Dieselbe Datei in Vokabeltrainer und Vokabeltrainer-Russisch.
 *
 * Gemessen in der laufenden App (werkzeuge/browser.mjs, leeres Profil, nie Elias' Lernstand):
 *   A  ALLE Aufgaben der Reihe nach durch renderUebung(): vor der ersten Aufgabe jeder Regel geht genau ihre
 *      Karte auf, danach nie wieder, bei „Welche Regel?“ und ohne Regel keine.
 *   B  schon geübte Regeln (REGEL_STAND, UEBUNG_STAND) bekommen keine Karte.
 *   C  Satzmodus öffnen: die Karte kommt von selbst; Zurück schließt nur sie; das zweite Zurück führt hinaus.
 * Störproben: jede Regel nur einmal je Übung, ohne Merken, Karte bei „Welche Regel?“, sofort geöffnet.
 */
import fs from 'node:fs';
import { oeffneApp } from './browser.mjs';

const ABLAUF = stoer => `(async () => {
  const warte = ms => new Promise(r => setTimeout(r, ms)), stoer = ${JSON.stringify(stoer)};
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  const funde = [], zahlen = {}, K = 'vt_uebungVorgestellt';
  const oeffnen = window.oeffneRegelKarte, erst = window.uebungErstRegel, idVon = window.uebungErstRegelId, setzen = LS.set;
  const leer = () => { localStorage.removeItem(K); REGEL_STAND = {}; UEBUNG_STAND = {}; };
  if (stoer === 'je Übung'){ const da = new Set(); window.uebungErstRegel = (a, j) => { if (!a || da.has(a.modus.id)) return false; const r = erst(a, j); if (r) da.add(a.modus.id); return r; }; }
  if (stoer === 'ohne Merken') LS.set = (k, v) => k === K ? undefined : setzen.call(LS, k, v);
  if (stoer === 'Lösung verraten') window.uebungErstRegelId = a => a.modus.id === 'regel' ? a.regelId : idVon(a);

  /* A */
  showScreen('sentences'); await warte(400);
  if (typeof schliesseRegelKarte === 'function' && !document.getElementById('regelKarte').classList.contains('hidden')){ schliesseRegelKarte(); await warte(200); }
  const alle = uebungenAufbauen(), auf = [], gesehen = new Set();
  window.oeffneRegelKarte = id => auf.push(id);
  leer();
  for (const id of Object.keys(alle)){
    if (!alle[id].length) continue;
    const liste = alle[id].map(a => a.modus ? a : { ...a, modus: UEBUNGEN.find(u => u.id === id) });
    const jeRegel = new Map(); let mit = 0;
    for (const a of liste){ const r = idVon(a); if (r){ mit++; if (!jeRegel.has(r)) jeRegel.set(r, a); } }
    uebungStarten(id); UEB.liste = [...jeRegel.values(), ...liste.filter(a => !idVon(a)).slice(0, 3), ...jeRegel.values()].map(a => ({ ...a }));
    auf.length = 0; leer(); gesehen.clear();
    let falsch = 0;
    for (let i = 0; i < UEB.liste.length; i++){
      const a = UEB.liste[i], r = idVon(a), vor = auf.length;
      UEB.idx = i; UEB.beantwortet = false; UEB.gewaehlt = new Set(); renderUebung();
      const soll = r && !gesehen.has(r) ? r : null, ist = auf.slice(vor);
      if (r) gesehen.add(r);
      if (ist.length !== (soll ? 1 : 0) || (soll && ist[0] !== soll)) falsch++;
    }
    if (id === 'regel' && auf.length) funde.push('A regel: die Karte wäre die Lösung, ging aber auf');
    zahlen[id] = mit + ' von ' + liste.length + ' Aufgaben, ' + jeRegel.size + ' Regeln';
    if (falsch) funde.push('A ' + id + ': ' + falsch + ' Aufgabe(n) mit falscher oder fehlender Karte');
  }
  /* B */
  const probe = Object.keys(alle).flatMap(id => alle[id]).find(a => a.modus && idVon(a));
  if (!probe) funde.push('B keine Aufgabe mit Regel gefunden');
  else {
    const r = idVon(probe);
    auf.length = 0; leer(); REGEL_STAND = { [r]: { gestellt: 2, richtig: 1 } }; window.uebungErstRegel({ ...probe }, true);
    if (auf.length) funde.push('B schon geübte Regel bekommt eine Karte');
    const eigen = Object.keys(UEBUNG_WARUM).find(m => UEBUNG_WARUM[m] && regelArt(UEBUNG_WARUM[m]) && (alle[m] || []).some(a => a.modus && idVon(a) === UEBUNG_WARUM[m]));
    if (eigen){
      auf.length = 0; leer(); UEBUNG_STAND = { [eigen]: { gestellt: 2, richtig: 1 } };
      window.uebungErstRegel({ ...alle[eigen].find(a => idVon(a) === UEBUNG_WARUM[eigen]) }, true);
      if (auf.length) funde.push('B schon geübte Übung bekommt ihre Karte');
    }
  }
  /* C */
  uebungBeenden(); leer(); LS.set = setzen; window.oeffneRegelKarte = oeffnen; window.uebungErstRegelId = idVon;
  window.uebungErstRegel = stoer === 'sofort' ? a => erst(a, true) : erst;
  const gemischt = window.uebungGemischteListe;
  window.uebungGemischteListe = x => gemischt(x).filter(a => idVon(a)).slice(0, 20);
  const lage = () => ({ schirm: document.querySelector('.screen.active').id, karte: !document.getElementById('regelKarte').classList.contains('hidden') });
  showScreen('ueben'); await warte(400); showScreen('sentences'); await warte(600);
  if (!UEB.modus){ uebungStarten('gemischt'); await warte(300); }
  const c1 = lage(); history.back(); await warte(500); const c2 = lage(); history.back(); await warte(500); const c3 = lage();
  window.uebungGemischteListe = gemischt;
  if (!c1.karte || c1.schirm !== 'screen-sentences') funde.push('C die Karte kommt nicht von selbst ' + JSON.stringify(c1));
  if (c2.karte || c2.schirm !== 'screen-sentences') funde.push('C Zurück schließt nicht nur die Karte ' + JSON.stringify(c2));
  if (c3.karte || c3.schirm === 'screen-sentences') funde.push('C das zweite Zurück führt nicht hinaus ' + JSON.stringify(c3));
  return { funde, zahlen };
})()`;

let app;
try { app = await oeffneApp(); }
catch (e) { console.log('⛔ pruefe-erst-regel: die App ließ sich nicht im Browser öffnen — ' + e.message); process.exit(1); }
const STOER = ['je Übung', 'ohne Merken', 'Lösung verraten', 'sofort'];
let echt; const rot = [];
try {
  echt = await app.rechne(ABLAUF(''));
  const bild = process.argv.indexOf('--bild');
  if (bild > 0) {
    await app.laden();
    await app.rechne(`(async () => { localStorage.clear(); const g = window.uebungGemischteListe; window.uebungGemischteListe = x => g(x).filter(a => uebungErstRegelId(a)).slice(0, 20); showScreen('ueben'); await new Promise(r => setTimeout(r, 400)); showScreen('sentences'); await new Promise(r => setTimeout(r, 1500)); })()`);
    fs.writeFileSync(process.argv[bild + 1], Buffer.from((await app.sende('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  }
  for (const s of STOER) { await app.laden(); rot.push([s, (await app.rechne(ABLAUF(s))).funde]); }
} finally { await app.schliessen(); }

const funde = echt.funde.concat(app.fehler.map(f => 'Fehler im Browser: ' + f));
for (const [id, z] of Object.entries(echt.zahlen)) console.log('  ' + id + ': ' + z);
for (const f of funde) console.log('   BEFUND — ' + f);
for (const [s, f] of rot) console.log('  Störprobe „' + s + '“: ' + (f.length ? 'rot (' + f[0].slice(0, 90) + ')' : 'NICHT rot geworden'));
const gut = !funde.length && rot.every(([, f]) => f.length);
console.log('pruefe-erst-regel: ' + (gut ? 'grün' : 'ROT'));
setTimeout(() => process.exit(gut ? 0 : 1), 200);
