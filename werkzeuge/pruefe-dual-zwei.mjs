#!/usr/bin/env node
/* pruefe-dual-zwei.mjs — jede Dualkarte sagt „zwei …“.
 *
 * Elias, 20.12.2026 (Talib-Sitzung, für beide Arabisch-Apps): „auch bei den 270 häufigsten koran wörter da gab es zb das wort
 * Erde in der einzahl und in der dual zahl. beide wurden aber einfach mit Erde übersetzt. wenn dual ist dann muss immer
 * ,,zwei Erden" oder so stehen, sowas muss auch überprüft und gefixt werden.“
 *
 * Gelesen werden alle Kartenquellen und die echten Funktionen aus js/kern.js:
 *   1. Jede Dualkarte beginnt mit „zwei“ (auch „zweihundert“, „zweimal“), keine zeigt „(Dual)“ oder den Text ihrer Einzahl.
 *      Und keine steht nur deshalb mit „zwei“ da, weil der Ersatz greift („zwei schnell“): neue Wörter brauchen eine Zeile in
 *      DE_DUAL (data/de-mehrzahl.js), eine Mehrzahl in DE_MEHRZAHL oder einen Platz in DUAL_ABGESCHALTET.
 *   2. Kein Text in DE_DUAL ohne Karte (sonst hat sich eine Bedeutung geändert und der eigene Text greift nicht mehr).
 *   3. Eine abgeschaltete Kennung hat keine Dualkarte, auch nicht über die Gruppe „Koran häufigste“ (kull, kh-028).
 *   4. Keine abgeschaltete Karte hat einen Dual-Satz, der nie erschiene.
 * Aufruf: node werkzeuge/pruefe-dual-zwei.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), NL = '\n';
const lies = f => fs.readFileSync(path.join(REPO, f), 'utf8').replace(/\r\n/g, NL);
const KERN = lies('js/kern.js'), MEHRZAHL = lies('data/de-mehrzahl.js'), BUECHER = lies('js/buecher.js');
const fn = (q, n) => { const a = q.indexOf('function ' + n + '('); if (a < 0) throw new Error('fehlt: ' + n); return q.slice(a, q.indexOf(NL + '}' + NL, a) + 3); };
const konst = (q, n) => { const a = q.indexOf('const ' + n + ' = '); if (a < 0) throw new Error('fehlt: ' + n); return q.slice(a, q.indexOf(';' + NL, a) + 2); };
const menge = q => { const a = q.indexOf('const DUAL_ABGESCHALTET = new Set(['); return q.slice(a, q.indexOf(']);', a) + 3); };
const wert = (f, n) => { const c = { window: {} }; vm.createContext(c); vm.runInContext(lies(f) + `;this.r = typeof ${n} !== 'undefined' ? ${n} : window.${n};`, c); return c.r; };

const win = {};
for (const d of fs.readdirSync(path.join(REPO, 'data')).filter(f => /^vokabeln-.*\.js$/.test(f))) new Function('window', lies('data/' + d))(win);
const eigene = fs.existsSync(path.join(REPO, 'data/eigene-woerter.json')) ? JSON.parse(lies('data/eigene-woerter.json')).woerter : [];
const KORAN = wert('koran-haeufig-data.js', 'KORAN_HAEUFIG');
const KARTEN = [...wert('vocab-data.js', 'VOCAB_DATA'), ...Object.values(win.VOKABELN || {}).flat(), ...(win.EIGENE_VOKABELN || []), ...eigene,
  ...wert('data/fachbegriffe.js', 'FACHBEGRIFF_VOKABELN'), ...wert('data/kalender.js', 'KALENDER_VOKABELN')];

function messe(kern, mehrzahl, buecher = BUECHER){
  const zahl = fn(kern, 'istZahlwort');
  const dazu = [...new Set([...zahl.matchAll(/\b([A-Z][A-Z_]{4,})\b/g)].map(m => m[1]))].filter(n => kern.includes('const ' + n + ' = ')).map(n => konst(kern, n));
  const c = { console, window: {} }; vm.createContext(c);
  vm.runInContext([mehrzahl, lies('data/beispielsaetze.js'), ...dazu, zahl, ...['DUAL_MARKE', 'DUAL_Z', 'DUAL_ZEICHEN', 'DUAL_UNSICHER'].map(n => konst(kern, n)), menge(kern),
    ...['istDualKarte', 'dualPruefen', 'dualFormen', 'deMehrzahl', 'kartenSatz', 'deDual', 'baueDualKarte'].map(n => fn(kern, n)),
    "const KORAN_BUCH = 'koran-haeufig'; var KH; function koranListe(){ return KH; }", fn(buecher, 'koranKarten'),
    'this.P = { bau: baueDualKarte, mehrzahl: deMehrzahl, aus: DUAL_ABGESCHALTET, S: BEISPIELSAETZE, D: DE_DUAL, koran: l => { KH = l; return koranKarten(); } };'].join(NL), c);
  const P = c.P, f = [], texte = new Set(); let zahlDual = 0;
  const koran = P.koran(KORAN);
  for (const w of [...KARTEN, ...koran]){
    const k = P.bau(w); if (!k) continue;
    zahlDual++; texte.add(String(w.de || '').trim().normalize('NFC'));
    if (!/^zwei(?= |,|hundert$|tausend$|mal$)/.test(k.de) || /\(Dual\)/.test(k.de)) f.push('1: ' + w.id + ' „' + k.de + '“');
    else if (!Object.prototype.hasOwnProperty.call(P.D, String(w.de || '').trim().normalize('NFC')) && !(/^[A-ZÄÖÜ]/.test(String(w.de || '').trim()) && P.mehrzahl(w))) f.push('1: ' + w.id + ' „' + k.de + '“ ist nur der Ersatz, es fehlt ein eigener Text');
    if (P.aus.has(String(w.id))) f.push('3: ' + w.id + ' ist abgeschaltet und hat eine Dualkarte');
  }
  for (const w of koran) if ((w.gleich || []).some(g => P.aus.has(String(g))) && P.bau(w)) f.push('3: ' + w.id + ' läuft weiter, obwohl die Buchkarte abgeschaltet ist');
  if (P.bau(koran.find(w => w.id === 'kh-028'))) f.push('3: kull (kh-028) hat eine Dualkarte');
  for (const k of Object.keys(P.D)) if (!texte.has(k)) f.push('2: „' + k + '“ steht in DE_DUAL, aber keine Dualkarte hat diesen Text');
  for (const id of P.aus) if (P.S[id + '#du']) f.push('4: ' + id + ' ist abgeschaltet, hat aber einen Dual-Satz');
  return { f, zahlDual };
}

const e = messe(KERN, MEHRZAHL);
let rot = 0;
if (e.f.length){ rot++; console.log('  ✗ ' + e.f.length + ' Befunde:' + NL + e.f.slice(0, 20).map(x => '      ' + x).join(NL)); }
else console.log('  ✓ ' + e.zahlDual + ' Dualkarten, jede sagt „zwei …“');
if (e.zahlDual < 1000 && Object.keys(win.VOKABELN || {}).length >= 8){ rot++; console.log('  ✗ nur ' + e.zahlDual + ' Dualkarten gefunden — gemessen waren am 20.12.2026 1390'); }
const stoer = (name, kern, mehrzahl, muster, buecher) => {
  if (kern === KERN && mehrzahl === MEHRZAHL && (!buecher || buecher === BUECHER)){ rot++; console.log('  ✗ Störprobe „' + name + '“ greift nicht'); return; }
  const r = messe(kern, mehrzahl, buecher).f.filter(x => muster.test(x));
  if (!r.length) rot++;
  console.log((r.length ? '  ✓ ' : '  ✗ ') + 'Störprobe „' + name + '“: ' + r.length + ' Befunde');
};
stoer('wieder „… (Dual)“', KERN.replace("return 'zwei ' + (mehrzahl || de);", "return mehrzahl ? 'zwei ' + mehrzahl : de + ' (Dual)';").replace("Object.prototype.hasOwnProperty.call(DE_DUAL, schluessel)", 'false'), MEHRZAHL, /^1: /);
stoer('kull wieder an', KERN.replace("'kh-028', ", ''), MEHRZAHL, /kh-028/, BUECHER.replace('k.gleich = e.gleich;', ';'));
stoer('ein Text ohne Karte', KERN, MEHRZAHL.replace('const DE_DUAL = {', 'const DE_DUAL = {\n  "gibt es nicht": "zwei nichts",'), /^2: /);
console.log(rot ? NL + '⛔ ' + rot + ' rot' : NL + '✅ Jede Dualkarte sagt „zwei …“.');
process.exit(rot ? 1 : 0);
