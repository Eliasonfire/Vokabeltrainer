/* test-dual-satz.mjs — liest die Satzzerlegung (js/irab.js) den Dual und kilā richtig?
 *
 * ⛔ WOZU (20.12.2026): Beim Bauen der Karte „beide“ (gram-kila) fiel auf, dass die App am Dual Falsches lehrte.
 * „Zwei kleine Moscheen“ (mb1-102-3) galt als Genitivverbindung, Übung 7 verlangte am Dual die Kasra als Endung, und in
 * „In diesem Haus sind zwei große Zimmer“ (mb1-101-9) war hādhā das Subjekt. Der Dual ist unterrichtet
 * (muthanna-bildung-01). Aufruf: node test-dual-satz.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = f => fs.readFileSync(path.join(HIER, f), 'utf8');
const IRAB = lies('js/irab.js'), UEBUNG = lies('js/uebung.js');
let fehler = 0;
const ok = (b, t) => { console.log('  ' + (b ? '✔' : '✘') + ' ' + t); if (!b) fehler++; };

/* Ein kleines Lexikon, damit die Fälle nicht davon abhängen, welche Bücher geladen sind. */
const n = (ar, dazu = {}) => ({ ar, type: 'noun', ...dazu }), a = (ar, femSg) => ({ ar, type: 'adjective', femSg });
const LEX = [n('مَسْجِدٌ'), n('سَيَّارَةٌ'), n('غُرْفَةٌ'), n('بَيْتٌ'), n('طَالِبٌ'), n('مِسْطَرَةٌ'), n('مَدِينَةٌ'), n('الْيَابَانُ'), n('دُكَّانٌ'), n('عَيْنٌ'),
  n('جَارٌ', { pl: 'جِيرَانٌ' }), n('بَلَدٌ', { pl: 'بُلْدَانٌ' }), a('صَغِيرٌ', 'صَغِيرَةٌ'), a('كَبِيرٌ', 'كَبِيرَةٌ'), a('مُجْتَهِدٌ', 'مُجْتَهِدَةٌ'), a('جَدِيدٌ', 'جَدِيدَةٌ'),
  n('مَسْجِدَانِ', { istDual: true }), n('كِلَا', { femSg: 'كِلْتَا' })];
const modul = quelle => { const m = { exports: {} }; vm.runInNewContext(quelle, { module: m, console }); m.exports.setzeLexikon(LEX); return m.exports; };

const MUDAF = /\(مُضَاف\)$/, ILAYH = /^مُضَاف إِلَيْه/, NAT = /^نَعْت/, MUBTADA = /^مُبْتَدَأ/, KHABAR = /^خَبَر$/;
const SAETZE = [
  ['فِي قَرْيَتِي مَسْجِدَانِ صَغِيرَانِ.', r => MUBTADA.test(r[2]) && !MUDAF.test(r[2]) && NAT.test(r[3]), 'zwei kleine Moscheen: Subjekt und Adjektiv, keine Genitivverbindung'],
  ['فِي هَذَا الْبَيْتِ غُرْفَتَانِ كَبِيرَتَانِ.', r => !MUBTADA.test(r[1]) && MUBTADA.test(r[3]) && NAT.test(r[4]), 'hādhā hinter fī ist nicht das Subjekt, die zwei Zimmer sind es'],
  ['مِنْ أَيْنَ أَنْتَ؟', r => MUBTADA.test(r[2]), 'in „Woher kommst du?“ bleibt anta das Subjekt'],
  ['لِمَنْ هَاتَانِ الْمِسْطَرَتَانِ؟', r => /^gehört zum Hinweiswort/.test(r[2]), '„diese beiden Lineale“ ist eine Wortgruppe wie „dieser Stift“'],
  ['الْقَاهِرَةُ وَبَغْدَادُ مَدِينَتَانِ كَبِيرَتَانِ.', r => KHABAR.test(r[2]) && NAT.test(r[3]), 'ein Dual auf -āni steht nie als zweites Glied'],
  ['فِي الْبَيْتِ غُرْفَتَانِ وَاسِعَتَانِ.', r => !MUDAF.test(r[2]), 'auch vor einem Wort, das nicht im Wortschatz steht, ist der Dual kein erstes Glied'],
  ['فِي دُكَّانِ الرَّجُلِ كِتَابٌ.', r => MUDAF.test(r[1]) && ILAYH.test(r[2]), 'dukkān (Laden) ist kein Dual und bleibt erstes Glied'],
  ['كِلَا الطَّالِبَيْنِ مُجْتَهِدٌ.', r => MUBTADA.test(r[0]) && MUDAF.test(r[0]) && ILAYH.test(r[1]) && KHABAR.test(r[2]), 'kilā mit seinem zweiten Glied, dann die Aussage'],
  ['كِلْتَا السَّيَّارَتَيْنِ جَدِيدَةٌ.', r => MUDAF.test(r[0]) && ILAYH.test(r[1]) && KHABAR.test(r[2]), 'kiltā genauso'],
];
const WOERTER = [['مَسْجِدَانِ', 'noun'], ['الطَّالِبَيْنِ', 'noun'], ['وَسَيَّارَتَانِ', 'noun'], ['كَبِيرَتَانِ', 'adjective'], ['لِلطَّالِبَيْنِ', 'noun'], ['اِثْنَانِ', 'noun'],
  ['الْيَابَانِ', null], ['دُكَّانِ', null], ['الْعَيْنِ', null], ['جِيرَانِ', null], ['بُلْدَانِ', null], ['طَالِبٌ', null]];
const messe = quelle => {
  const m = modul(quelle);
  return [...SAETZE.filter(([s, f]) => { const r = m.analysiereSatz(s).map(z => z.rolle); return !r || !f(r); }).map(x => x[2]),
    ...WOERTER.filter(([w, art]) => m.dualWortart(w) !== art).map(x => x[0]),
    ...(m.istKila('كَلَّا') || m.istKila('كِلَاهُمَا') || !m.istKila('وَكِلَا') ? ['kallā oder kilāhumā gilt als kilā'] : [])];
};

console.log('\n=== Sätze und Wörter ===\n');
const schief = messe(IRAB);
for (const [, , t] of SAETZE) ok(!schief.includes(t), t);
ok(!schief.some(x => !SAETZE.some(s => s[2] === x)), WOERTER.length + ' Wörter: Dual erkannt, gleich endende Wörter nicht; kallā und kilāhumā sind nicht kilā');
ok(/if \(typeof dualWortart === 'function' && dualWortart\(t\.rein\)\) return null;/.test(UEBUNG), 'Übung 7 fragt am Dual nicht nach dem letzten Zeichen');

console.log('\n=== Störtest ===\n');
for (const [name, alt, neu] of [
  ['ohne die Sperre darf der Dual wieder erstes Glied sein', '&& !dualWortart(wort)){', '){'],
  ['ohne kilā fehlt die Genitivverbindung', '|| istKila(wort))', ')'],
  ['ohne die Einzahlprüfung gilt buldān (Länder) als Dual', 'if (formen.some(f => LEXIKON_GRUND.has(f))) return null;', ''],
  ['ohne die Bedingung zu fī ist hādhā wieder Subjekt', '!(vorherJarr && i > 0 && istHarfJarr(woerter[i-1]))', 'true'],
  ['ohne die Zeile zu -āni wird der Dual zweites Glied', '&& dualWortart(w)) return true;', '&& false) return true;'],
]) {
  const q = IRAB.replace(alt, neu);
  ok(q !== IRAB && messe(q).length > 0, name);
}
console.log('\n' + (fehler ? '⛔ ' + fehler + ' Fall/Fälle falsch' : '✅ alle Fälle richtig'));
process.exitCode = fehler ? 1 : 0;
