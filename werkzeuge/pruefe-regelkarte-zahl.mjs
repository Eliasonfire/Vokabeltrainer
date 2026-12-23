#!/usr/bin/env node
/* pruefe-regelkarte-zahl.mjs — wie oft die Regelkarte vor einer Aufgabe kommt (23.12.2026)
 *
 *   node werkzeuge/pruefe-regelkarte-zahl.mjs [--bild <Ordner>]
 *
 * Elias, 23.12.2026: vor jeder Aufgabe im Satzmodus soll „jedes Mal die Regel davor angezeigt werden“, einstellbar: jedes
 * zweite Mal, jedes dritte Mal, eigene Zahl, die ersten 10 Mal, aus („Jede Regel einmal“). Vorgabe an, „die einzige
 * Ausnahme … ist der Vokabeltrainer“ (Arabisch). Gezählt wird je Regel. Gebaut in regelKarteWahl() und
 * regelKarteNachZahl() (js/uebung.js). Dieselbe Datei liegt in allen sechs Apps.
 *   Z1  Vorgabe dieser App stimmt.                     Z2  Jede Wahl zeigt die Karte bei genau den richtigen Malen.
 *   Z3  Mehrere Regeln: „1 von x“, dazu „gleich zur Übung“; ein Tipp schließt.   Z4  Dieselbe Aufgabe neu gezeichnet: keine zweite.
 *   Z5  Aus: jede Regel einmal.                        Z6  Die Auswahl in den Einstellungen speichert und zeigt richtig.
 *   Z7  Der Zähler steht in Abgleich und Sicherung.    Z8  Jede Übung mit Karte bekommt sie vor jeder Aufgabe; „Welche Regel?“ nie.
 * Störproben: Zählen aus, Sperre je Übung bleibt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url)), APP = path.resolve(HIER, '..');
const lies = p => fs.readFileSync(path.join(APP, p), 'utf8');
const VORGABE = path.basename(APP) === 'Vokabeltrainer' ? 'aus' : '1';
const bild = process.argv.includes('--bild') ? process.argv[process.argv.indexOf('--bild') + 1] : null;

async function pruefen(stoer) {
  const warte = ms => new Promise(r => setTimeout(r, ms));
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  const funde = [], f = t => funde.push(t), $ = id => document.getElementById(id), box = $('regelKarte');
  const offen = () => !box.classList.contains('hidden');
  const zu = async () => { for (let i = 0; i < 30 && offen(); i++){ schliesseRegelKarte(); await warte(50); } };
  delete SETTINGS.regelKarte; const vorgabe = regelKarteWahl();
  SETTINGS.regelKarte = 'aus';
  for (const w of VOCAB_DATA) PROGRESS[w.id] = { ...(PROGRESS[w.id] || {}), box: 3, correct: 2, wrong: 0 };
  showScreen('sentences'); await warte(400); await zu();
  if (UEB.modus) uebungBeenden();
  try { UEB_CACHE = {}; } catch (e) { /* diese App hat keinen */ }
  const alle = uebungenAufbauen(), karten = a => (typeof uebungErstRegelIds === 'function' ? uebungErstRegelIds : uebungKarten)(a);
  const mitModus = (id, a) => ({ ...a, modus: UEBUNGEN.find(m => m.id === id) });
  const leer = () => { for (const k of ['vt_uebungVorgestellt', 'vt_regelkarteZahl']) LS.set(k, {}); UEBUNG_STAND = {}; REGEL_STAND = {}; };
  let auf = []; const echt = window.oeffneRegelKarte;
  const taub = () => { window.oeffneRegelKarte = (id, m, o) => { auf.push((o && o.reihe) || [id]); }; };
  if (stoer === 'Zählen aus') window.regelKarteNachZahl = (a, liste) => { oeffneRegelKarte(liste[0], 'ansehen', { reihe: liste }); return true; };
  if (stoer === 'Sperre bleibt'){ const n = window.uebungErstRegel, da = new Set(); window.uebungErstRegel = (a, j) => da.has(a.modus.id) ? false : (da.add(a.modus.id), n(a, j)); }

  /* Z2, Z5: dieselbe Regel zwölfmal, jedes Mal eine neue Aufgabe */
  const paare = Object.entries(alle).flatMap(([id, l]) => l.map(a => mitModus(id, a)));
  const eine = paare.find(a => karten(a).length === 1) || paare.find(a => karten(a).length);
  if (!eine) return { funde: ['keine Aufgabe mit Regelkarte gefunden'], vorgabe, zahlen: {} };
  taub();
  const SOLL = { '1': '111111111111', '2': '101010101010', '3': '100100100100', '5': '100001000010', erste10: '111111111100', aus: '100000000000' };
  for (const [wahl, soll] of Object.entries(SOLL)){
    leer(); SETTINGS.regelKarte = wahl; let ist = '';
    for (let i = 0; i < 12; i++){ auf = []; uebungErstRegel({ ...eine }, true); ist += auf.length ? '1' : '0'; if (auf.length) auf[0].forEach(uebungKarteGezeigt); }
    if (ist !== soll) f('Z2 ' + wahl + ': ' + ist + ' statt ' + soll);
  }
  /* Z4 */
  leer(); SETTINGS.regelKarte = '1'; auf = []; const gleich = { ...eine }; uebungErstRegel(gleich, true); uebungErstRegel(gleich, true);
  if (auf.length !== 1) f('Z4 dieselbe Aufgabe: ' + auf.length + ' Karten statt einer');
  /* Z8 */
  leer(); const zahlen = {};
  for (const m of UEBUNGEN){
    const l = (alle[m.id] || []).slice(0, 60); let mit = 0, falsch = 0;
    for (const a of l){ const x = mitModus(m.id, a), soll = karten(x); auf = []; uebungErstRegel(x, true); if (auf.length) mit++; if (JSON.stringify(auf[0] || []) !== JSON.stringify(soll)) falsch++; }
    if (l.length) zahlen[m.id] = mit + '/' + l.length;
    if (falsch) f('Z8 ' + m.id + ': ' + falsch + ' von ' + l.length + ' Aufgaben ohne ihre ganze Reihe');
    if (/^(regel|regel-erkennen)$/.test(m.id) && mit) f('Z8 ' + m.id + ': die Karte wäre die Lösung');
  }
  if (typeof SATZ_REGELN !== 'undefined'){
    const ohne = LEHRBUCH_SAETZE.filter(s => !satzRegeln(s).length && !SATZ_OHNE_REGEL.includes(s.id)).map(s => s.id);
    if (ohne.length) f('Z8 Sätze ohne Regel: ' + ohne.join(', '));
    const tot = Object.values(SATZ_REGELN).flat().filter(id => !regelArt(id)); if (tot.length) f('Z8 Regel gibt es nicht: ' + tot.join(', '));
  }
  window.oeffneRegelKarte = echt;
  /* Z3 an der echten Karte */
  const viele = paare.find(a => karten(a).length > 1);
  if (viele){
    leer(); uebungErstRegel({ ...viele }, true); await warte(200);
    const n = karten(viele).length, k = [...box.querySelectorAll('[data-rkreihe]')], z = (box.querySelector('.rk-zaehler') || {}).textContent || '';
    if (!offen() || !new RegExp('^1 .*' + n + '$').test(z)) f('Z3 Zähler „' + z + '“ bei ' + n + ' Karten');
    if (k.map(x => x.dataset.rkreihe).join() !== '99,1') f('Z3 Knöpfe: ' + k.map(x => x.dataset.rkreihe).join());
    if (k.some(x => { const r = x.getBoundingClientRect(); return r.height < 40 || r.right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 1; })) f('Z3 ein Knopf ist zu klein oder ragt hinaus');
    if (/Neue Übung|Neu für dich/.test(box.textContent)) f('Z3 „Neue Übung“ steht vor jeder Aufgabe');
    if (viele.satz && typeof satzRegeln === 'function' && box.textContent.includes(viele.satz.sentAr)) f('Z3 die Karte zeigt den gefragten Satz');
    if (box.querySelectorAll('.rk-reihe').length !== 1) f('Z3 ' + box.querySelectorAll('.rk-reihe').length + ' Knopfzeilen');
    if (k[0]) k[0].click(); await warte(200);
    if (offen()) f('Z3 „gleich zur Übung“ schließt nicht');
  }
  await zu();
  /* Verrät keine Karte ihren Satz? (nur Chechenisch: dort steht der Satz selbst in der Regel) */
  if (typeof satzRegeln === 'function'){
    let verraten = 0;
    for (const s of LEHRBUCH_SAETZE) for (const id of satzRegeln(s)){ RK_REIHE = { ids: [id], pos: 0, satz: s }; const d = document.createElement('div'); d.innerHTML = zeichneLekRegel(id); if (d.textContent.replace(/\s+/g, ' ').includes(s.sentAr)) verraten++; }
    RK_REIHE = null; if (verraten) f('Z3 ' + verraten + ' Karten zeigen den gefragten Satz');
  }
  /* Z6 */
  renderSettings(); const w = $('regelKarteSelect'), e = $('regelKarteEigen');
  const waehle = v => { w.value = v; w.dispatchEvent(new Event('change')); };
  waehle('erste10'); if (SETTINGS.regelKarte !== 'erste10' || !e.hidden) f('Z6 „Die ersten 10 Mal“ wird nicht gespeichert');
  waehle('eigen'); if (e.hidden) f('Z6 kein Feld für die eigene Zahl');
  e.value = '7'; e.dispatchEvent(new Event('input')); if (regelKarteWahl() !== '7' || (LS.get('vt_settings', {}) || {}).regelKarte !== '7') f('Z6 eigene Zahl wird nicht gespeichert');
  e.value = '0'; e.dispatchEvent(new Event('input')); if (regelKarteWahl() !== '7') f('Z6 die Zahl 0 wird angenommen');
  zeigeRegelKarteWahl(); if (w.value !== 'eigen' || e.value !== '7') f('Z6 die eigene Zahl steht nicht da');
  delete SETTINGS.regelKarte; zeigeRegelKarteWahl(); if (w.value !== vorgabe) f('Z6 Vorgabe nicht angezeigt: ' + w.value);
  return { funde, vorgabe, zahlen };
}

let rechne, ende, fehler, foto;
if (fs.existsSync(path.join(HIER, 'satzmodus-browser.mjs'))) {
  const { starten } = await import('./satzmodus-browser.mjs');
  const b = await starten({ port: Number(process.env.PRUEF_PORT) || 8219 });
  const auf = async () => { const s = await b.seite({ sperre: 10 }); fehler = s.fehler; return s.seite; };
  rechne = async stoer => (await auf()).evaluate(pruefen, stoer);
  foto = async datei => { const s = await auf(); await s.evaluate(async () => { SETTINGS.regelKarte = '1'; showScreen('settings'); renderSettings(); await new Promise(r => setTimeout(r, 400)); const w = document.getElementById('regelKarteSelect'); const i = w.closest('.einst-inhalt'); if (i) i.classList.remove('hidden'); w.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 500)); }); await s.screenshot({ path: datei }); };
  ende = () => b.ende();
} else {
  const { oeffneApp } = await import('./browser.mjs');
  const app = await oeffneApp(); fehler = app.fehler;
  rechne = async stoer => { await app.rechne('(localStorage.clear(), 1)'); await app.laden(); return app.rechne('(' + pruefen.toString() + ')(' + JSON.stringify(stoer) + ')'); };
  foto = async datei => { await app.laden(); await app.rechne(`(async () => { showScreen('settings'); renderSettings(); await new Promise(r => setTimeout(r, 400)); const w = document.getElementById('regelKarteSelect'), i = w.closest('.einst-inhalt'); if (i) i.classList.remove('hidden'); w.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 500)); })()`); fs.writeFileSync(datei, Buffer.from((await app.sende('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
  ende = () => app.schliessen();
}
let d, funde; const rot = [];
try {
  d = await rechne(''); funde = d.funde.concat(fehler.map(x => 'Fehler im Browser: ' + x));
  if (d.vorgabe !== VORGABE) funde.push('Z1 Vorgabe ' + d.vorgabe + ' statt ' + VORGABE);
  if (bild) await foto(path.join(bild, 'regelkarte-' + path.basename(APP) + '.png'));
  for (const s of ['Zählen aus', 'Sperre bleibt']) rot.push([s, (await rechne(s)).funde.filter(x => /^Z[28]/.test(x))]);
} finally { await ende(); }
if (!/vt_regelkarteZahl'/.test(lies('js/einstellungen.js'))) funde.push('Z7 fehlt in der Sicherung');
if (!/^  'vt_regelkarteZahl',/m.test(lies('js/sync.js')) || !/k === 'vt_uebungstage' \|\| k === 'vt_regelkarteZahl'/.test(lies('js/sync.js'))) funde.push('Z7 fehlt im Abgleich');
console.log('  Aufgaben mit Karte je Übung: ' + JSON.stringify(d.zahlen));
for (const x of funde) console.log('   BEFUND — ' + x);
for (const [s, l] of rot) console.log('  Störprobe „' + s + '“: ' + (l.length ? 'rot (' + l[0] + ')' : 'NICHT rot geworden'));
const gut = !funde.length && rot.every(([, l]) => l.length);
console.log('pruefe-regelkarte-zahl: ' + (gut ? 'grün' : 'ROT'));
setTimeout(() => process.exit(gut ? 0 : 1), 200);
