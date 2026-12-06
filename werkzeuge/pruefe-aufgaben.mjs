#!/usr/bin/env node
/* pruefe-aufgaben.mjs — ist jede Satz-Modus-Aufgabe in sich stimmig? (12.11.2026)
 * ==========================================================================
 *
 *   node werkzeuge/pruefe-aufgaben.mjs
 *
 * Elias, 12.11.2026, in der Sitzung zur Russisch-App. Gefragt, ob es den Prüfer der russischen
 * Lückenübungen (Punkt 1: „eine falsche Lösung lernst du falsch") auch für Arabisch gibt:
 * „haben wir prüfer 1 auch für arabisch? wäre das sinnvoll?", dann „mach prüfer 1 für arabisch".
 * Gegenstück: Vokabeltrainer-Russisch/werkzeuge/pruefe-luecken.mjs.
 *
 * Was es schon gab und weiter gilt: pruefe-uebungen.js (verrät eine Aufgabe ihre Antwort?),
 * test-welche-regel-eindeutig.mjs (nur eine richtige Antwort bei „Welche Regel?"). Dieser Prüfer
 * deckt ALLE Übungen ab, aber nur den Aufbau, nicht die Grammatik:
 *
 * Gemessen in der laufenden App (unsichtbarer Edge, werkzeuge/browser.mjs, leeres Profil), in
 * zwei Zuständen: (1) wie ein neues Gerät, (2) „jede Karte bekannt und gesehen" — istBekannt und
 * uebGesehen werden NUR im Probe-Browser auf wahr gestellt, damit auch die Übungen, die aus
 * gelernten Karten bauen (15 Endungen, 18 Mehrzahl, …), Aufgaben haben. Sein Lernstand wird
 * weder gelesen noch berührt.
 *   A  Kein Aufbau wirft einen Fehler (die App schluckt ihn sonst still: `catch(e){ aufgaben = []; }`).
 *   B  Jede Übung, die nicht ruht, hat im Zustand (2) mindestens eine Aufgabe.
 *   C  Wahlaufgaben: die Lösung ist ein Knopf, mindestens zwei Knöpfe, kein Wert doppelt — und
 *      KEINE ZWEI KNÖPFE SEHEN GLEICH AUS (gleicher Text nach Unicode-Vereinheitlichung, ohne
 *      Tatwīl und unsichtbare Zeichen). Zwei gleich aussehende Knöpfe heißen: zwei richtige.
 *   D  Die Stelle im Satz gibt es (wortIdx, wortIdxBis, ziele im Satz; ziele nicht leer, nicht doppelt).
 *   E  Satzbau: mindestens zwei Bausteine.
 * Störtest: je Prüfung ein verdorbener Fall an den echten Rohdaten — jeder muss rot werden.
 *
 * Was das NICHT prüft: ob die Lösung grammatisch stimmt (dafür stehen die Regeln, die Daten und
 * ihre eigenen Prüfer) und ob es außer der gewerteten noch eine zweite richtige Antwort gibt,
 * die anders AUSSIEHT.
 */
import { oeffneApp } from './browser.mjs';

const ROH = (allesBekannt) => `(() => {
  ${allesBekannt ? `window.istBekannt = () => true; window.uebGesehen = () => true;
  if (typeof UEB_CACHE === 'object' && UEB_CACHE) for (const k of Object.keys(UEB_CACHE)) delete UEB_CACHE[k];` : ''}
  let wirft = 0; const wirftWo = [];
  SENT.list.forEach(s => { if (!s.sentAr) return; const z = analysiereSatz(s.sentAr);
    UEBUNGEN.forEach(m => { try { m.baue(z, s); } catch (e) { wirft++; if (wirftWo.length < 5) wirftWo.push(m.nr + ' ' + m.id + ': ' + e.message); } }); });
  const nm = uebungenAufbauen();
  const uebungen = UEBUNGEN.map(m => ({ id: m.id, nr: m.nr, art: m.art, ruht: !!m.ruht }));
  const aufgaben = {};
  for (const m of UEBUNGEN) aufgaben[m.id] = (nm[m.id] || []).map(a => ({
    satz: String((a.satz && a.satz.sentAr) || '').slice(0, 60), woerter: (a.zeilen || []).length,
    wortIdx: a.wortIdx, wortIdxBis: a.wortIdxBis, ziele: a.ziele, art: a.art,
    loesung: a.loesung, optionen: Array.isArray(a.optionen) ? a.optionen.map(o => ({ wert: o.wert, text: String(o.text ?? o.wert) })) : null,
    bausteine: Array.isArray(a.bausteine) ? a.bausteine.length : null }));
  return { saetze: SENT.list.length, wirft, wirftWo, uebungen, aufgaben };
})()`;

const gleich = t => String(t).normalize('NFC').replace(/[ـ​-‏‪-‮⁦-⁩﻿]/g, '').replace(/\s+/g, ' ').trim();

function befunde(d, mitLeer) {
  const b = [];
  if (d.wirft) b.push('A  ' + d.wirft + ' Aufbauten werfen: ' + d.wirftWo.join(' | '));
  for (const m of d.uebungen) {
    const L = d.aufgaben[m.id] || [];
    if (mitLeer && !m.ruht && !L.length) b.push('B  Übung ' + m.nr + ' „' + m.id + '“ hat keine einzige Aufgabe');
    for (const a of L) {
      const wo = m.nr + ' ' + m.id + ' · „' + a.satz + '“';
      if (a.optionen && a.optionen.length) {
        const werte = a.optionen.map(o => o.wert);
        if (a.loesung != null && !werte.includes(a.loesung)) b.push('C  ' + wo + ': Lösung „' + a.loesung + '“ ist kein Knopf');
        if (werte.length < 2) b.push('C  ' + wo + ': nur ' + werte.length + ' Knopf');
        if (new Set(werte).size !== werte.length) b.push('C  ' + wo + ': ein Wert doppelt');
        const texte = a.optionen.map(o => gleich(o.text));
        const doppelt = texte.filter((t, i) => texte.indexOf(t) !== i);
        if (doppelt.length) b.push('C  ' + wo + ': zwei Knöpfe sehen gleich aus („' + doppelt[0] + '“)');
      } else if (m.art === 'wahl' || (a.loesung != null && m.art !== 'schreiben')) b.push('C  ' + wo + ': Wahlaufgabe ohne Knöpfe');
      const inSatz = i => Number.isInteger(i) && i >= 0 && i < a.woerter;
      if (a.wortIdx != null && !inSatz(a.wortIdx)) b.push('D  ' + wo + ': wortIdx ' + a.wortIdx + ' liegt nicht im Satz (' + a.woerter + ' Wörter)');
      if (a.wortIdxBis != null && (!inSatz(a.wortIdxBis) || a.wortIdxBis < a.wortIdx)) b.push('D  ' + wo + ': wortIdxBis ' + a.wortIdxBis + ' passt nicht');
      if (a.ziele != null) {
        if (!Array.isArray(a.ziele) || !a.ziele.length) b.push('D  ' + wo + ': keine Ziele');
        else { if (!a.ziele.every(inSatz)) b.push('D  ' + wo + ': ein Ziel liegt nicht im Satz'); if (new Set(a.ziele).size !== a.ziele.length) b.push('D  ' + wo + ': ein Ziel doppelt'); }
      }
      if (m.art === 'bauen' && !(a.bausteine >= 2)) b.push('E  ' + wo + ': ' + a.bausteine + ' Bausteine');
    }
  }
  return b;
}

function stoertest(d) {
  const kopie = () => JSON.parse(JSON.stringify(d));
  const erste = (x, pred) => { for (const m of x.uebungen) { const a = (x.aufgaben[m.id] || []).find(t => pred(t, m)); if (a) return a; } return null; };
  const wahl = (t) => t.optionen && t.optionen.length >= 2 && t.loesung != null;
  const faelle = [
    ['A ein Aufbau wirft', x => { x.wirft = 1; x.wirftWo = ['probe']; }],
    ['B Übung ohne Aufgabe', x => { const m = x.uebungen.find(u => !u.ruht && (x.aufgaben[u.id] || []).length); x.aufgaben[m.id] = []; }],
    ['C Lösung ist kein Knopf', x => { const a = erste(x, wahl); a.optionen = a.optionen.filter(o => o.wert !== a.loesung); a.optionen.push({ wert: 'x1', text: 'x1' }, { wert: 'x2', text: 'x2' }); }],
    ['C nur ein Knopf', x => { const a = erste(x, wahl); a.optionen = a.optionen.filter(o => o.wert === a.loesung); }],
    ['C zwei Knöpfe sehen gleich aus (Tatwīl)', x => { const a = erste(x, (t) => wahl(t) && /[؀-ۿ]/.test(t.optionen[0].text)); const o = a.optionen[0]; a.optionen.push({ wert: o.wert + '-zwilling', text: o.text.slice(0, 1) + 'ـ' + o.text.slice(1) }); }],
    ['D Wortstelle außerhalb', x => { const a = erste(x, t => t.wortIdx != null); a.wortIdx = a.woerter + 3; }],
    ['D leere Ziele', x => { const a = erste(x, t => Array.isArray(t.ziele)); a.ziele = []; }],
    ['E Satzbau mit einem Baustein', x => { const a = erste(x, (t, m) => m.art === 'bauen'); a.bausteine = 1; }],
  ];
  const grund = befunde(d, true).length;
  let rot = 0;
  for (const [name, verderbe] of faelle) {
    const x = kopie();
    try { verderbe(x); } catch (e) { console.log('   ⛔ Störtest nicht anwendbar: ' + name + ' (' + e.message + ')'); continue; }
    if (befunde(x, true).length > grund) rot++; else console.log('   ⛔ Störtest NICHT rot: ' + name);
  }
  return [rot, faelle.length];
}

let neu, voll, fehler;
let app;
try { app = await oeffneApp(); }
catch (e) { console.log('⛔ pruefe-aufgaben: die App ließ sich nicht im Browser öffnen — ' + e.message); process.exit(1); }
try {
  neu = await app.rechne(ROH(false));
  await app.laden();
  voll = await app.rechne(ROH(true));
  fehler = app.fehler.slice();
} finally { await app.schliessen(); }

const zahl = d => Object.values(d.aufgaben).reduce((s, L) => s + L.length, 0);
const gefunden = [
  ...befunde(neu, false).map(x => 'neues Gerät · ' + x),
  ...befunde(voll, true).map(x => 'alle Karten bekannt · ' + x),
  ...fehler.map(f => 'Fehler im Browser: ' + f),
];
console.log(neu.saetze + ' Sätze, ' + voll.uebungen.length + ' Übungen · Aufgaben: neues Gerät ' + zahl(neu) + ', alle Karten bekannt ' + zahl(voll));
const leer = voll.uebungen.filter(m => !(voll.aufgaben[m.id] || []).length).map(m => m.nr + (m.ruht ? ' (ruht)' : ''));
if (leer.length) console.log('   ohne Aufgabe auch mit allen Karten: ' + leer.join(', '));
for (const x of gefunden.slice(0, 40)) console.log('   BEFUND ' + x);
if (gefunden.length > 40) console.log('   … und ' + (gefunden.length - 40) + ' weitere');
const [rot, von] = stoertest(voll);
console.log('Störtest: ' + rot + ' von ' + von + ' rot');
const ok = !gefunden.length && rot === von;
console.log(ok ? 'pruefe-aufgaben: grün' : 'pruefe-aufgaben: ROT (' + gefunden.length + ' Befunde, Störtest ' + rot + '/' + von + ')');
process.exitCode = ok ? 0 : 1;
