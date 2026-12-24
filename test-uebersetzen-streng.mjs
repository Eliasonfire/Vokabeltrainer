// „Übersetzen“: Falsches gilt nicht mehr als richtig, Richtiges nicht mehr als falsch (js/uebersetzen.js, der echte Code).
//
// Elias, 24.12.2026: „alles soll überprüft werden in unserer app“. Gemessen an 981 Proben: Zwei Drittel der falschen Übersetzungen galten
// als richtig („Dieser Stift ist nicht besser.“ für „Dieser Stift ist besser.“), die Hälfte der richtigen als falsch („Sie hat
// geschrieben“ für „Sie schrieb“). Hier stehen feste Fälle je Prüfung; die Störproben schalten jede einzeln ab.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const W = path.dirname(fileURLToPath(import.meta.url)), Q = fs.readFileSync(path.join(W, 'js/uebersetzen.js'), 'utf8').replace(/\r/g, '');
const NL = Q.includes("code: 'nl'"), ANREDE = Q.includes('function uebsAnredeAngleichen');
/* Sprache, Satz, Eingabe, erwartet (true oder die Art des Befunds), englischer Satz */
const F = [
  ['de', 'Dieser Stift ist besser.', 'Dieser Stift ist nicht besser.', 'verneinung'],
  ['de', 'Das ist keine wichtige Nachricht.', 'Das ist eine wichtige Nachricht.', 'verneinung'],
  ['de', 'Ich bin im Haus vor der Schule.', 'Ich bin im Haus hinter der Schule.', 'verhaeltniswort'],
  ['de', 'Mein Vater kam von der Arbeit.', 'Mein Vater kam zur Arbeit.', 'verhaeltniswort'],
  ['de', 'Das Wetter ist heute schön.', 'Das Wetter war heute schön.', 'zeit'],
  ['de', 'Die Mutter kocht das Ei.', 'Die Mutter kochte das Ei.', 'zeit'],
  ['de', 'Der Polizist beschuldigte den Mann.', 'Den Polizisten beschuldigte der Mann.', 'tausch'],
  ['de', 'Dieser Stuhl ist niedriger als das Bett.', 'Das Bett ist niedriger als dieser Stuhl.', 'tausch'],
  ['de', 'Was kochte die Mutter?', 'Wo kochte die Mutter?', 'fragewort'],
  ['de', 'Der Imam ist in der Moschee.', 'Der Imam ist in der Moschee?', 'fragewort'],
  ['de', 'Das Wasser ist kalt.', 'Das Wasser ist kalt Tomate.', 'zuviel'],
  ['de', 'Das Heft ist neu.', 'Die Hefte ist neu.', 'zahl'],
  ['de', 'Die Wange ist rot.', 'Die Backe ist rot.', 'anderes-wort'],
  ['de', 'Sie schrieb eine Lektion.', 'Sie hat eine Lektion geschrieben.', true],
  ['de', 'Er räumte das Zimmer auf.', 'Er hat das Zimmer aufgeräumt.', true],
  ['de', 'Er hat das Haus zerstört.', 'Er zerstörte das Haus.', true],
  ['de', 'Er hat eine Münze gefunden.', 'Er fand eine Münze.', true],
  ['de', 'Er hat Hunger.', 'Er Hunger.', 'ausgelassen'],
  ['de', 'Woher hast du diesen Fisch (zu einem Mann)?', 'Woher hast du diesen Fisch?', true],
  ['de', 'In der Bucht ist ein Boot.', 'In der Bucht gibt es ein Boot.', true],
  ['de', 'Der Junge ging ins Kino.', 'Der Junge ging in das Kino.', true],
  ['de', 'Ich bin bei meiner Großmutter.', 'Ich bin bei meiner Oma.', true],
  ['de', 'Das Fleisch ist gut.', 'Der Fleischer ist gut.', true, null, 'gleicher Stamm, war schon immer so'],
  ['en', 'I cooked the pasta.', 'He cooked the pasta.', 'anderes-wort'],
  ['en', 'The man is guilty.', 'The man’s guilty.', true],
  ['en', "The doctor's advice is good.", "The doctor's advice was good.", 'zeit'],
  ['en', 'She cooked the fish.', 'She has cooked the fish.', true],
  ['en', 'The man worked.', 'The man works.', 'zeit'],
  ['en', 'The book is new.', 'The books is new.', 'zahl'],
  ['en', 'The dog is faster than the horse.', 'The horse is faster than the dog.', 'tausch'],
  ['ru', 'Кошка на диване.', 'Кошка не на диване.', 'verneinung'],
  ['ru', 'Кошка под столом.', 'Кошка над столом.', 'verhaeltniswort'],
  ['ru', 'Он читает книгу.', 'Он читал книгу.', 'zeit'],
  ['ru', 'Мать дома.', 'Мама дома.', true],
  ...(NL ? [
    ['nl', 'De bus komt gauw.', 'De bus komt niet gauw.', 'verneinung'],
    ['nl', 'De tas staat onder de tafel.', 'De tas staat naast de tafel.', 'verhaeltniswort'],
    ['nl', 'De bloemen zijn dood.', 'De bloemen waren dood.', false],
    ['nl', 'De tas staat op de tafel.', 'De tas is op de tafel.', true],
    ['nl', 'Hij schreef een brief.', 'Hij heeft een brief geschreven.', true],
    ['nl', 'De politie heeft een tip gekregen.', 'De politie kreeg een tip.', true],
    ['nl', 'De vrouw leest een krant.', 'Een krant leest de vrouw.', true]] : []),
  ...(ANREDE ? [
    ['de', 'Hast du Pläne?', 'Habt ihr Pläne?', true, 'Do you have plans?'],
    ['de', 'Hast du Pläne?', 'Haben Sie Pläne?', true, 'Do you have plans?'],
    ['de', 'Hast du Pläne?', 'Hat er Pläne?', false, 'Do you have plans?'],
    ['de', 'Was ist deine Farbe?', 'Was ist Ihre Farbe?', true, 'What is your color?'],
    ['de', 'Speichere die Datei.', 'Speichern Sie die Datei.', true, 'Save the file.'],
    ['de', 'Sie hat Pläne.', 'Du hast Pläne.', false, 'She has plans.'],
    ['ru', 'У тебя есть план?', 'У вас есть план?', true, 'Do you have a plan?']] : [])
];
function lauf(q){
  const u = vm.createContext({ console }); u.window = u; vm.runInContext('var VOCAB_DATA = []; var wortKern = s => s;\n' + q, u);
  const rot = [];
  for (const [s, satz, ein, soll, sentAr] of F){
    const e = u.uebersetzungPruefen({ sentDe: satz, sentDeUr: satz, sentAr: sentAr || '' }, [], ein, s), ist = e.richtig ? true : ((e.befunde[0] || {}).art || 'ohne');
    if (soll === false ? e.richtig : ist !== soll) rot.push(`${s}: „${ein}“ zu „${satz}“: ${ist} statt ${soll}`);
    if (!u.uebersetzungPruefen({ sentDe: satz, sentDeUr: satz, sentAr: sentAr || '' }, [], satz, s).richtig) rot.push(`${s}: der Mustersatz selbst gilt nicht: ${satz}`);
  }
  return rot;
}
let fehler = 0; const ok = (n, gut, mehr) => { if (!gut) fehler++; console.log((gut ? '  ✔ ' : '  ✘ ') + n + (gut || !mehr ? '' : '\n      ' + mehr)); };
const r = lauf(Q); ok(`${F.length} feste Fälle`, !r.length, r.join('\n      '));
const stoer = [['Verneinung', 'uebsPruefeVerneinung(k)'], ['Lage', 'uebsPruefeLage(k)'], ['Zeit', 'uebsPruefeZeit(k)'], ['Tausch', 'uebsPruefeTausch(k)'], ['Frage', 'uebsPruefeFrage(k)'], ['Zuviel', 'uebsPruefeZuviel(k)'], ['Mehrzahl', 'uebsPruefeMehrzahl(k)'],
  ['Perfekt', '  uebsPerfektPasst(k);', ''], ['Klammer', "replace(/\\([^)]*\\)/g, ' ');\n\n/* Perfekt", "replace(/zzz/g, ' ');\n\n/* Perfekt"], ['gleiche Wörter', 'uebsGleichesWort(k, stamm) ||', 'false ||'], ['ein Wort anders', 'const b = uebsEinWortAnders(k, fehlend);', 'const b = null;'],
  ...(ANREDE ? [['Anrede', '  uebsAnredeAngleichen(k, satz);', '']] : [])];
for (const [n, a, b] of stoer){ const x = b === undefined ? Q.replace('k.schon ? null : ' + a, 'null') : Q.replace(a, () => b); ok(`Störprobe „${n} aus“ wird rot`, x !== Q && lauf(x).length > 0); }
console.log(fehler ? `test-uebersetzen-streng: ${fehler} FEHLER` : 'test-uebersetzen-streng: alles grün'); process.exit(fehler ? 1 : 0);
