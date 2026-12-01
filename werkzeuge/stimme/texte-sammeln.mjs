/* Sammelt jeden arabischen Text, den der Vokabeltrainer vorliest, einmal (30.11.2026).
   Elias, 26.11.2026: „kannst du die gebündelten stimmen auch in mein vokabeltrainer arabisch rein machen
   jetzt schon? oder geht nicht?“ — Vorlage ist Talib (G:\1. Workspace\Arabisch-App\werkzeuge\stimme\),
   dort wird nur gelesen.

   Was die App vorliest (gesucht nach speakArabic und gehSprich in js/, 30.11.2026):
   - jedes Wort: sprechText(w) aus js/kern.js — Lernkarte (js/lernen.js), Wortkarte (js/kategorien.js),
     Hörmodus (js/hoeren.js). Dazu die Mehrzahl- und Dualkarten, die die App beim Start baut.
   - jeder Satz des Satzmodus: sentAr (js/saetze.js, Knopf btnSentSpeak) — Sätze an den Karten,
     LEHRBUCH_SAETZE, data/beispielsaetze.js (auch satz-lang-…).
   Seit 01.12.2026 auch die Wörter, die Elias in der App selbst anlegt, und seine Änderungen an Karten (aus dem
   Geräteabgleich, data/eigene-woerter.json; siehe sammleTexte). Nicht dabei: das deutsche Wort im Hörmodus,
   der Koran (Rezitatoren).

   ⛔ Gerechnet wird mit dem ECHTEN Code der App: js/kern.js und js/buecher.js laufen hier in einer
   nachgebauten Umgebung ohne Bildschirm (alles, was den Bildschirm anfasst, tut nichts). So bleiben
   sprechText, die Mehrzahl- und Dualkarten und das Einhängen der Bücher dieselben wie in der App.
   Gegenprobe im Browser: die Fingerabdrücke `fpW` und `fpS` (unten) müssen gleich sein.

   Aufruf: node werkzeuge/stimme/texte-sammeln.mjs            → Zahlen
           node werkzeuge/stimme/texte-sammeln.mjs --liste    → zusätzlich werkzeuge/stimme/texte.json
*/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { tonSchluessel, tonText } from './ton-schluessel.mjs';

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/* Ein Ding, das alles kann und nichts tut: jeder Zugriff, jeder Aufruf gibt wieder es selbst. */
function nichts(){
  const f = function(){};
  const p = new Proxy(f, {
    get(t, k){
      if (k === Symbol.toPrimitive) return () => '';
      if (k === Symbol.iterator) return function*(){};
      if (k === 'then') return () => p;     // wartet für immer: nichts, was dahinter steht, läuft
      if (k === 'length') return 0;
      return p;
    },
    set(){ return true; },
    apply(){ return p; },
    construct(){ return p; },
  });
  return p;
}

const DATEN = ['vocab-data.js', 'data/buecher.js', 'data/eselsbruecken.js', 'data/eselsbruecken-alt.js',
  'data/eselsbilder.js', 'data/beispielsaetze.js', 'data/fachbegriffe.js', 'data/kalender.js',
  'data/feld-ausnahmen.js', 'data/de-mehrzahl.js', 'lehrbuch-saetze.js', 'koran-haeufig-data.js',
  'namen-allahs-data.js'];
const CODE = ['js/kern.js', 'js/buecher.js'];

/* Liefert { woerter, saetze }: je eine Map schluessel -> { text, art, wo }. */
export function sammleTexte(){
  const speicher = new Map();
  /* ⭐ Seine eigenen Wörter und seine Änderungen an Karten (01.12.2026). Elias, zu „Wörter, die du selbst in der App
     anlegst … spricht weiter die Gerätestimme“: „die brauche ich auch“. Beide kommen aus dem Geräteabgleich in
     data/eigene-woerter.json (geschrieben von vorrat.mjs --app auto, Mi/So in der Wartung): `woerter` ist sein
     vt_personalVocab, `aenderungen` sein vt_wortAenderungen. Sie gehen in den Gerätespeicher der nachgebauten App,
     damit der ECHTE Code sie einhängt (js/kern.js: PERSONAL_VOCAB, wendeWortAenderungenAn) — ein geänderter Satz
     ist ein neuer Text und braucht eine eigene Aufnahme. */
  try {
    const eig = JSON.parse(fs.readFileSync(path.join(WURZEL, 'data', 'eigene-woerter.json'), 'utf8'));
    if (Array.isArray(eig.woerter)) speicher.set('vt_personalVocab', JSON.stringify(eig.woerter));
    if (eig.aenderungen && typeof eig.aenderungen === 'object') speicher.set('vt_wortAenderungen', JSON.stringify(eig.aenderungen));
  } catch (e){ /* Datei fehlt (frischer Klon): dann ohne seine eigenen Wörter, wie bisher */ }
  const kontext = {
    console: { log(){}, warn(){}, error(){}, info(){} },
    document: nichts(), navigator: nichts(), location: nichts(), history: nichts(),
    localStorage: { getItem: k => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: k => speicher.delete(k) },
    setTimeout: () => 0, clearTimeout(){}, setInterval: () => 0, clearInterval(){},
    requestAnimationFrame: () => 0, matchMedia: () => nichts(), fetch: () => new Promise(() => {}),
    addEventListener(){}, removeEventListener(){}, speechSynthesis: nichts(),
  };
  kontext.window = kontext;
  kontext.self = kontext;
  vm.createContext(kontext);
  const lauf = (datei) => vm.runInContext(fs.readFileSync(path.join(WURZEL, datei), 'utf8'), kontext, { filename: datei });
  for (const d of DATEN) lauf(d);
  for (const c of CODE){
    try { lauf(c); }
    catch (e){ throw new Error(c + ' lief nicht ohne Bildschirm: ' + e.message); }
  }
  /* Alle Bücher einhängen wie die App: zuerst Madina 1 (Vorgabe beim Start), dann die übrigen in der
     Reihenfolge von alleBuecher(); dazu die eigenen Wörter aus data/vokabeln-eigene.js. */
  for (const b of vm.runInContext('BUECHER', kontext)) lauf(b.datei);
  lauf('data/vokabeln-eigene.js');
  const ergebnis = vm.runInContext(`(() => {
    const reihe = ['madina-1', ...alleBuecher().map(b => b.slug).filter(s => s !== 'madina-1')];
    for (const slug of reihe){
      const roh = slug === KORAN_BUCH ? koranKarten() : slug === 'namen-allahs' ? namenKarten() : window.VOKABELN[slug];
      einhaengen(roh);
    }
    const da = new Set(VOCAB_DATA.map(w => String(w.id)));
    VOCAB_DATA.push(...(window.EIGENE_VOKABELN || []).filter(w => !da.has(String(w.id))).map(w => Object.assign({}, w)));
    /* Wie js/buecher.js nach dem Einhängen: erst die Nachtragungen, dann seine eigenen Änderungen. */
    if (typeof wendeFeldErgaenzungenAn === 'function') wendeFeldErgaenzungenAn(VOCAB_DATA);
    if (typeof wendeWortAenderungenAn === 'function') wendeWortAenderungenAn();
    /* Wie nach dem Laden in js/buecher.js: Mehrzahl- und Dualkarten frisch aus allen Einzahlen. Sie tragen
       zum Teil eigene Sätze (gemessen 30.11.2026 im Browser: 201 Karten mit „#“ und Satz). */
    wendePluralKartenAn(pluralKartenStufe({}));
    wendeDualKartenAn(dualKartenStufe());
    const woerter = [], saetze = [];
    for (const w of VOCAB_DATA){
      const id = String(w.id);
      woerter.push([sprechText(w), /#pl/.test(id) ? 'mehrzahl' : /#du/.test(id) ? 'dual' : 'karte', id]);
      if (w.sentAr) saetze.push([w.sentAr, 'karte', id]);
    }
    for (const s of LEHRBUCH_SAETZE) if (s.sentAr) saetze.push([s.sentAr, 'lehrbuch', String(s.id)]);
    for (const [id, s] of Object.entries(BEISPIELSAETZE)) if (s && s.sentAr) saetze.push([s.sentAr, id.startsWith('satz-lang-') ? 'lang' : 'beispiel', id]);
    return { woerter, saetze, karten: VOCAB_DATA.length };
  })()`, kontext);

  const kollision = [];
  const baue = (liste) => {
    const m = new Map();
    for (const [roh, art, wo] of liste){
      const text = tonText(roh);
      if (!text) continue;
      const s = tonSchluessel(text);
      const da = m.get(s);
      if (da){ if (da.text !== text) kollision.push([da.text, text]); continue; }
      m.set(s, { text, art, wo });
    }
    return m;
  };
  const woerter = baue(ergebnis.woerter), saetze = baue(ergebnis.saetze);
  if (kollision.length) throw new Error('Zwei Texte mit demselben Schlüssel: ' + JSON.stringify(kollision.slice(0, 3)));
  return { woerter, saetze, karten: ergebnis.karten };
}

/* Fingerabdruck einer Menge: derselbe wie in der Gegenprobe im Browser. */
export const fingerabdruck = (m) => tonSchluessel([...m.keys()].sort().join(','));

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)){
  const { woerter, saetze, karten } = sammleTexte();
  const zeichen = (m) => [...m.values()].reduce((a, x) => a + x.text.length, 0);
  const jeArt = (m) => { const o = {}; for (const x of m.values()) o[x.art] = (o[x.art] || 0) + 1; return o; };
  console.log(JSON.stringify({ karten, woerter: woerter.size, wZeichen: zeichen(woerter), wArt: jeArt(woerter),
    saetze: saetze.size, sZeichen: zeichen(saetze), sArt: jeArt(saetze), fpW: fingerabdruck(woerter), fpS: fingerabdruck(saetze) }, null, 1));
  if (process.argv.includes('--liste')){
    const aus = path.join(WURZEL, 'werkzeuge', 'stimme', 'texte.json');
    const obj = {};
    for (const [s, x] of woerter) obj[s] = { ...x, gruppe: 'wort' };
    for (const [s, x] of saetze) if (!obj[s]) obj[s] = { ...x, gruppe: 'satz' };
    fs.writeFileSync(aus, JSON.stringify(obj, null, 0) + '\n');
    console.log('geschrieben: ' + aus);
  }
}
