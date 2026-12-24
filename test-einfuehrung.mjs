// Kommt ein neues Wort mit Infokarte, Übung und Abfrage, bis es zum ersten Mal beantwortet ist? (24.12.2026)
//
// Bis dahin galt das nur an dem Tag, an dem das Wort in die Lerngruppe kam. Brach man die Runde vor der Abfrage ab, kam es an den
// Tagen danach ohne Infokarte. Elias auf „Soll ich das in den anderen fünf Apps auch ändern lassen?“: „ja in allen“.
// Die Funktionen werden aus js/lernen.js geschnitten und ausgeführt, nicht nachgebaut.
//
//   node test-einfuehrung.mjs     mit Störproben: die alte Fassung und zwei andere verdorbene müssen rot werden
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const quelle = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'js/lernen.js'), 'utf8').replace(/\r\n/g, '\n');
const schneide = name => { const m = quelle.match(new RegExp('^function ' + name + '\\([^)]*\\)\\{\\n[\\s\\S]*?^\\}', 'm')); return m ? m[0] : null; };
const RUSSISCH = !!schneide('istErsterTag');      // dort stehen lange Sätze in einem eigenen Block am Ende
const NAMEN = RUSSISCH ? ['istErsterTag', 'satzBlock', 'ersterTagWoerter', 'ersterTagAnordnen', 'auffuellenWoerter', 'auffuellenEinordnen'] : ['ersterTagAnordnen', 'auffuellenEinordnen'];
const teile = NAMEN.map(schneide);
if (teile.some(t => !t)){ console.error('✘ nicht in js/lernen.js gefunden: ' + NAMEN.filter((_, i) => !teile[i]).join(', ')); process.exit(1); }
const code = teile.join('\n');

const HEUTE = '2026-12-24', FRUEHER = '2026-12-20';
const STAND = {
  heuteNeu:   { box: 1, gruppe: HEUTE, gruppeArt: 'neu', correct: 0, wrong: 0 },
  frueherNeu: { box: 1, gruppe: FRUEHER, gruppeArt: 'neu', correct: 0, wrong: 0 },
  falsch:     { box: 1, gruppe: FRUEHER, gruppeArt: 'neu', correct: 0, wrong: 1 },
  richtig:    { box: 1, gruppe: FRUEHER, gruppeArt: 'neu', correct: 1, wrong: 0 },
  zurueck:    { box: 1, gruppe: HEUTE, gruppeArt: 'frueher', correct: 3, wrong: 2 },
  box2:       { box: 2, correct: 1, wrong: 0 },
  ohneGruppe: { box: 1, correct: 0, wrong: 0 },
  satzNeu:    { box: 1, gruppe: FRUEHER, gruppeArt: 'neu', correct: 0, wrong: 0 },
  satzAlt:    { box: 1, gruppe: FRUEHER, gruppeArt: 'neu', correct: 0, wrong: 2 }
};
const EINMAL = ['falsch', 'richtig', 'zurueck', 'box2', 'ohneGruppe'];
const karten = ids => ids.map(id => ({ id }));

function laufe(programm, still){
  let rot = 0;
  const pruefe = (gut, text, mehr) => { if (!gut) rot++; if (!still) console.log((gut ? '  ✔ ' : '  ✘ ') + text + (gut ? '' : '   gemessen: ' + JSON.stringify(mehr))); };
  const von = (worte, rollen, id) => worte.map((w, i) => w.id === id ? (rollen[i] || 'zählt') : null).filter(Boolean).join(' ');
  try {
    const f = new Function('PROGRESS', 'todayStr', 'langerSatz', programm + '\nreturn { ersterTagAnordnen, auffuellenEinordnen };')(STAND, () => HEUTE, w => /^satz/.test(w.id));
    const ids = ['box2', 'frueherNeu', 'falsch', 'heuteNeu', 'zurueck', 'richtig', 'ohneGruppe'];
    const r = f.ersterTagAnordnen(karten(ids));
    pruefe(von(r.worte, r.rollen, 'heuteNeu') === 'info uebung zählt', 'neu von heute: Infokarte, Übung, Abfrage', von(r.worte, r.rollen, 'heuteNeu'));
    pruefe(von(r.worte, r.rollen, 'frueherNeu') === 'info uebung zählt', 'seit Tagen dabei, nie beantwortet: ebenso', von(r.worte, r.rollen, 'frueherNeu'));
    for (const id of EINMAL) pruefe(von(r.worte, r.rollen, id) === 'zählt', 'genau eine Karte: ' + id, von(r.worte, r.rollen, id));
    pruefe(r.rollen.slice(0, 2).every(x => x === 'info') && r.rollen.slice(-2).every(x => !x), 'Infokarten stehen vorn, die Abfragen am Ende', r.rollen);
    pruefe(r.rollen.filter(x => !x).length === ids.length, 'gezählt wird jede Karte einmal, die Runde wird nicht größer', r.rollen.filter(x => !x).length);

    /* Auffüllen einer fortgesetzten Runde: dieselbe Regel */
    const w = karten(['box2', 'falsch', 'zurueck']), ro = [null, null, null];
    f.auffuellenEinordnen(w, ro, 1, karten(['frueherNeu', 'richtig']));
    pruefe(von(w, ro, 'frueherNeu') === 'info uebung zählt' && von(w, ro, 'richtig') === 'zählt' && !ro[ro.length - 1], 'beim Auffüllen einer offenen Runde ebenso', w.map((x, i) => x.id + ':' + (ro[i] || '-')));

    if (RUSSISCH){
      const s = f.ersterTagAnordnen(karten(['satzNeu', 'box2', 'satzAlt', 'frueherNeu']));
      pruefe(von(s.worte, s.rollen, 'satzNeu') === 'info zählt', 'langer Satz, nie beantwortet: Infokarte und Abfrage', von(s.worte, s.rollen, 'satzNeu'));
      pruefe(von(s.worte, s.rollen, 'satzAlt') === 'zählt', 'langer Satz, schon beantwortet: genau eine Karte', von(s.worte, s.rollen, 'satzAlt'));
    }
  } catch (e){ pruefe(false, 'die Anordnung läuft', String(e.message)); }
  return rot;
}

console.log('test-einfuehrung.mjs: neue Wörter kommen mit Infokarte, bis sie beantwortet sind\n');
const rot = laufe(code, false);
const stoer = [
  ['nur am Tag der Aufnahme (Fassung bis 24.12.2026)', t => t.replace(/&& (!!)?p\.gruppe &&/, '&& p.gruppe === todayStr(0) &&')],
  ['auch schon falsch Beantwortetes', t => t.replace(' && !(Number(p.wrong) > 0)', '')],
  ['auch schon richtig Beantwortetes', t => t.replace(' && !(Number(p.correct) > 0)', '')],
  ['auch Zurückgefallenes', t => t.replace("p.gruppeArt === 'neu' && !(Number(p.correct) > 0) && !(Number(p.wrong) > 0)", 'true')]
];
let stumm = 0;
console.log('\nStörproben');
for (const [name, aendern] of stoer){
  const neu = aendern(code), wirkt = neu !== code, schlaegt = wirkt && laufe(neu, true) > 0;
  if (!schlaegt) stumm++;
  console.log((schlaegt ? '  ✔ wird rot: ' : '  ✘ bleibt grün: ') + name + (wirkt ? '' : ' (Stelle nicht gefunden)'));
}
console.log(rot || stumm ? `\n✘ ${rot + stumm} Fehler` : '\n✔ alles in Ordnung');
process.exit(rot || stumm ? 1 : 0);
