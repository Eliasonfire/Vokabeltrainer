#!/usr/bin/env node
/* pruefe-wurzeln.mjs — stimmen die Wurzeln auf den Karten?
 *
 * Elias, 20.12.2026 (Talib-Sitzung): „guck alle wurzeln in beiden arabisch apps durch und fix das ins richtige.“
 *
 *   1. Jede Berichtigung (WURZELN_BERICHTIGT, data/feld-ausnahmen.js) greift: Im Abzug steht noch der alte Wert, auf der Karte der neue.
 *      Steht im Abzug inzwischen etwas Drittes, hat arabicroots die Karte geändert → ansehen.
 *   2. Schreibung: drei oder vier Buchstaben, Hamza nie als bloßes Alif, kein Ta marbuta.
 *   3. Gegen den Quranic Arabic Corpus: Eine Karte, deren Grundform dort steht, hat dieselbe Wurzel, oder sie steht unten in GEPRUEFT.
 *   4. Jede Wurzel einer Karte, die im Koran vorkommt, hat ihre Vorkommen in quran-frequency-data.js.
 * Der Corpus liegt im Ordner der Talib-App (nur gelesen); fehlt er, entfallen 3 und 4 mit einer Meldung.
 * Aufruf: node werkzeuge/pruefe-wurzeln.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { laneVergleich } from './ersatz-bama-lib.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), NL = '\n';
const KORPUS = path.join(REPO, '..', 'Arabisch-App', 'werkzeuge', 'quellen', 'koran-corpus', 'quran-morphology.txt');
const lies = f => fs.readFileSync(path.join(REPO, f), 'utf8').replace(/\r\n/g, NL);
const wert = (f, n) => { const c = { window: {} }; vm.createContext(c); vm.runInContext(lies(f) + `;this.r = typeof ${n} !== 'undefined' ? ${n} : window.${n};`, c); return c.r; };
const F = createRequire(import.meta.url)('../data/feld-ausnahmen.js');

/* Am 20.12.2026 einzeln nachgesehen und so gelassen: Kennung → Grund. */
const GEPRUEFT = {
  '46440': 'zāla yazālu „aufhören“ ist z-y-l, so auch der Corpus bei mā zālat; unter derselben Form steht dort zāla yazūlu (z-w-l)',
  '46576': 'nādā: Lane und en.wiktionary n-d-w, der Corpus n-d-y',
  '49350': 'ghashiya: en.wiktionary gh-sh-y wie die Gegenwart yaghshā; Corpus und Lane gh-sh-w',
  '49099': 'maghshī: wie 49350',
  '49227': 'dāna „schulden“ ist d-y-n; der Corpus kennt unter derselben Form nur danā',
  '50195': 'sāʾil „Flüssigkeit“ ist s-y-l; der Corpus meint „Fragender“',
  '50220': 'ḥulqūm: vier Buchstaben; der Corpus führt es unter ḥ-l-q',
  '47102': 'sāqin „Ober“ ist s-q-y; der Corpus meint sāq „Bein“',
  '47119': 'māla „sich anlehnen“ ist m-y-l; der Corpus meint māl „Vermögen“',
  '47214': 'bāda „vergehen“ ist b-y-d; der Corpus meint bādin',
};
const eng = r => String(r || '').replace(/\s/g, ''), gleich = r => eng(r).replace(/[أإآٱؤئءا]/g, 'ء').replace(/ى/g, 'ي');

const win = {};
for (const d of fs.readdirSync(path.join(REPO, 'data')).filter(f => /^vokabeln-.*\.js$/.test(f))) new Function('window', lies('data/' + d))(win);
const eigene = fs.existsSync(path.join(REPO, 'data/eigene-woerter.json')) ? JSON.parse(lies('data/eigene-woerter.json')).woerter : [];
const ROH = [...wert('vocab-data.js', 'VOCAB_DATA'), ...Object.values(win.VOKABELN || {}).flat(), ...(win.EIGENE_VOKABELN || []), ...eigene,
  ...wert('data/fachbegriffe.js', 'FACHBEGRIFF_VOKABELN'), ...wert('data/kalender.js', 'KALENDER_VOKABELN'), ...wert('koran-haeufig-data.js', 'KORAN_HAEUFIG')];
const lemma = new Map(), imKoran = new Set();
const mitKorpus = fs.existsSync(KORPUS);
if (mitKorpus) for (const z of fs.readFileSync(KORPUS, 'utf8').split('\n')){
  const r = /ROOT:([^|]+)/.exec(z), l = /LEM:([^|]+)/.exec(z); if (!r) continue;
  imKoran.add(gleich(r[1])); if (!l) continue;
  const k = laneVergleich(l[1].trim().replace(/\u0670/g, '\u0627')); if (!lemma.has(k)) lemma.set(k, new Set()); lemma.get(k).add(gleich(r[1]));
}
const FREQ = new Function(lies('quran-frequency-data.js') + ';return QURAN_FREQ;')();

function messe(berichtigt = true, freq = FREQ){
  const f = [], karten = ROH.map(w => ({ ...w })), roh = new Map();
  for (const w of ROH) if (w.root) { const k = String(w.id); if (!roh.has(k)) roh.set(k, new Set()); roh.get(k).add(String(w.root).trim()); }
  if (berichtigt) F.wendeFeldErgaenzungenAn(karten);
  const nach = new Map(); for (const w of karten){ const k = String(w.id); if (!nach.has(k)) nach.set(k, new Set()); nach.get(k).add(String(w.root || '').trim()); }
  if (Object.keys(win.VOKABELN || {}).length >= 8) for (const [id, b] of Object.entries(F.WURZELN_BERICHTIGT)){
    if (!nach.has(id)){ f.push('1: ' + id + ' gibt es nicht mehr'); continue; }
    if ([...nach.get(id)].some(r => r && r !== b[1])) f.push('1: ' + id + ' trägt „' + [...nach.get(id)].join('/') + '“ statt „' + b[1] + '“ (im Abzug: ' + [...(roh.get(id) || [])].join('/') + ')');
    if (!b[2]) f.push('1: ' + id + ' ohne Fundstelle');
  }
  const gesehen = new Set();
  for (const w of karten){
    const r = eng(w.root); if (!r || gesehen.has(w.id + r)) continue; gesehen.add(w.id + r);
    if ((r.length < 3 || r.length > 5 || /[اإآةى]/.test(r)) && r !== 'هات') f.push('2: ' + w.id + ' ' + w.ar + ' „' + w.root + '“');
    if (!mitKorpus) continue;
    if (!/\s/.test(String(w.ar).trim()) && !GEPRUEFT[String(w.id)]){
      const k = [w.sg, w.ar, w.past].filter(Boolean).map(x => lemma.get(laneVergleich(x))).find(Boolean);
      if (k && !k.has(gleich(r))) f.push('3: ' + w.id + ' ' + w.ar + ' (' + String(w.de).slice(0, 20) + ') „' + w.root + '“, Corpus ' + [...k].join('/'));
    }
    if (imKoran.has(gleich(r)) && !freq[r] && r !== 'هات') f.push('4: ' + w.id + ' ' + w.ar + ' „' + r + '“ kommt im Koran vor, fehlt aber in quran-frequency-data.js (werkzeuge/baue-quran-frequenz.mjs)');
  }
  return { f, zahl: gesehen.size };
}
const e = messe(); let rot = 0;
if (e.f.length){ rot++; console.log('  ✗ ' + e.f.length + ' Befunde:' + NL + e.f.slice(0, 40).map(x => '      ' + x).join(NL)); }
else console.log('  ✓ ' + e.zahl + ' Karten mit Wurzel, ' + Object.keys(F.WURZELN_BERICHTIGT).length + ' Berichtigungen greifen');
if (!mitKorpus) console.log('  ⓘ Corpus nicht da (' + KORPUS + '): Prüfung 3 und 4 entfallen');
const ohne = messe(false), s = n => ohne.f.filter(x => x.startsWith(n + ':')).length;
const probe = (name, ok, mehr) => { if (!ok) rot++; console.log((ok ? '  ✓ ' : '  ✗ ') + 'Störprobe „' + name + '“: ' + mehr); };
probe('Berichtigungen nicht angewandt', s(1) > 100 && s(2) > 40 && (!mitKorpus || s(3) > 10), s(1) + ' / ' + s(2) + ' / ' + s(3) + ' Befunde');
if (mitKorpus){ const n = messe(true, { ...FREQ, 'ربب': undefined }).f.filter(x => x.startsWith('4:')).length; probe('Vorkommen einer Wurzel fehlen', n > 0, n + ' Befunde'); }
console.log(rot ? NL + '⛔ ' + rot + ' rot' : NL + '✅ Die Wurzeln stimmen.');
process.exit(rot ? 1 : 0);
