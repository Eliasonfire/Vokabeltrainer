// test-satz-anfang.mjs — die ersten Tage im Satzmodus und die Zeile unter „Karten heute fällig“ (24.12.2026)
//
// Elias, 24.12.2026, zu „Die ersten Tage im Satz-Modus nur leichte Aufgaben“ und „899 warten noch verschwindet“:
// „das kannst du in allen apps machen“.
//   A1 bis 30 gewusste Karten gilt der Anfang, ab 30 nicht mehr; ohne Lernstand auch nicht; Mehrzahlkarten (#pl) zählen nicht mit
//   A2 im Anfang ein Teil nur mit den leichten Übungen, jede davon gibt es und sie ruht nicht
//   A3 Sätze mit einer Karte, die noch nicht dran war, kommen nur, wenn es sonst zu wenige gibt; kurze zuerst
//      Sätze mit mindestens einem gelernten Wort gehen vor; ohne gelerntes Wort kommen sie zuletzt
//   A4 nie gefragte Karten zählen nicht zu Box 1; die Zeile nennt Wiederholungen und neue Wörter
import fs from 'node:fs';
import vm from 'node:vm';
let schlecht = 0;
const fall = (was, ok, gemessen) => { console.log((ok ? '  ✔ ' : '  ✘ ') + was + (ok ? '' : '  → ' + JSON.stringify(gemessen))); if (!ok) schlecht++; return ok; };
const lies = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const stueck = (t, von, bis) => { const a = t.indexOf(von), b = t.indexOf(bis, a); if (a < 0 || b < 0) throw new Error('Stelle fehlt: ' + von); return t.slice(a, b); };
const uebung = lies('js/uebung.js'), kern = lies('js/kern.js'), start = lies('js/start.js');
const anfang = stueck(uebung, 'const SATZ_ANFANG_BIS', '\nfunction satzTeile(){');
const probe = (quelle = anfang) => {
  const c = { PROGRESS: {}, Number, Map, String };
  c.VOCAB_DATA = [{ ar: 'k' }, { ar: 'f', neu: true }, { ar: 'p', neu: true, type: 'particle' }, ...'abcdeg'.split('').map(ar => ({ ar }))]; c.wortKern = w => w.replace(/\d/g, '');
  c.schonGesehen = k => !k.neu;
  vm.createContext(c); vm.runInContext(quelle + '\nthis.L=[SATZ_ANFANG_UEBUNGEN,SATZ_ANFANG_JE];', c);
  return c;
};
const stand = (n, zusatz = {}) => Object.assign({ x: { box: 1 } }, Object.fromEntries(Array.from({ length: n }, (_, i) => ['w' + i, { correct: 1 }])), zusatz);
const a1 = c => { const m = p => { c.PROGRESS = p; return c.satzAnfang(); }; return [m({}), m(stand(0)), m(stand(29)), m(stand(30)), m(stand(29, { 'w1#pl': { correct: 3 } }))].join(); };
fall('A1 Anfang bis 30 gewusste Karten', a1(probe()) === 'false,true,true,false,true', a1(probe()));
fall('A1 Störprobe: mit Mehrzahlkarten gezählt wird rot', a1(probe(anfang.replace("!id.includes('#') && ", ''))) !== 'false,true,true,false,true');
const c = probe(), ids = [...c.L[0]];
const eintrag = id => { const i = uebung.search(new RegExp("\\n    id: ?'" + id + "'")); if (i < 0) return null; const e = uebung.slice(i + 5).search(/\n    id: ?'/); return uebung.slice(i, e < 0 ? i + 4000 : i + 5 + e); };
fall('A2 jede leichte Übung gibt es', ids.length >= 2 && ids.every(eintrag), ids.filter(i => !eintrag(i)));
fall('A2 keine davon ruht', ids.every(i => !/\n    ruht: ?true/.test(eintrag(i) || '')), ids);
fall('A2 der Anfang hat einen Teil, Übungen außerhalb der Teile fallen weg', /satzAnfang\(\)\)\{[\s\S]{0,400}anzahl: 1/.test(uebung) && !/(?<!satzAnfang\(\) \? \[\] : )UEBUNGEN\.filter\(m => m\.ausserhalbTeile\)/.test(uebung));
const satz = t => ({ satz: { sentAr: t } }), text = l => l.map(a => a.satz.sentAr);
const viele = Array.from({ length: 13 }, (_, i) => satz('k' + i + ' a b'));
const a3 = c => [text(c.satzAnfangWahl([satz('f1 a'), ...viele])).some(t => /f/.test(t)), text(c.satzAnfangWahl([satz('f1 a'), satz('k a b c d e g'), satz('k a')])).join('|')].join(';');
fall('A3 fremde Karten nur, wenn sonst zu wenig da ist; kurze zuerst', a3(c) === 'false;k a|k a b c d e g|f1 a', a3(c));
fall('A3 Störprobe: ohne die fremden Karten wird rot', a3(probe(anfang.replace('(von(a).fremd - von(b).fremd) ||', '').replace('!von(a).fremd &&', ''))) !== 'false;k a|k a b c d e g|f1 a');
const a3b = t => c.satzAnfangMass({ sentAr: t }).fremd;
fall('A3 unbekannte Wörter zählen ganz, kleine ungelernte halb, gelernte nicht', [a3b('k a'), a3b('p a'), a3b('f a'), a3b('x a')].join() === '0,0.5,1,1', [a3b('k a'), a3b('p a'), a3b('f a'), a3b('x a')]);
const a3c = c => text(c.satzAnfangWahl([satz('f1 f2'), satz('k a f1 f2 f3')])).join('|');
fall('A3 ein Satz mit gelerntem Wort geht vor einem, in dem alles fremd ist', a3c(c) === 'k a f1 f2 f3|f1 f2', a3c(c));
fall('A3 Störprobe: ohne diesen Vorzug wird rot', a3c(probe(anfang.replace('(von(a).ohne - von(b).ohne) ||', ''))) !== 'k a f1 f2 f3|f1 f2');
const w = (id) => ({ id }), k = { PROGRESS: { neu: { box: 1 }, neu2: { box: 1 }, dran: { box: 1, wrong: 1 }, alt: { box: 3, correct: 2 } }, Number, String };
vm.createContext(k);
vm.runInContext(/\nfunction nochNeu\(w\)\{[\s\S]*?\n\}/.exec(kern)[0] + '\n' + /\nfunction nieAbgefragt\(w\)\{[\s\S]*?\n\}/.exec(kern)[0] + '\n' + stueck(start, 'function heuteInhalt(pool){', '\nfunction renderHome'), k);
fall('A4 neu ist nur, was nie gefragt wurde', ['neu', 'dran', 'alt', 'fehlt'].map(i => k.nochNeu(w(i))).join() === 'true,false,false,true');
const z = [['neu', 'neu2', 'dran', 'alt'], ['neu', 'alt'], ['neu', 'neu2'], ['alt', 'dran']].map(l => k.heuteInhalt(l.map(w))).join(' | ');
fall('A4 die Zeile nennt Wiederholungen und neue Wörter', z === '2 Wiederholungen · 2 neue Wörter | 1 Wiederholung · 1 neues Wort | 2 neue Wörter | 2 Wiederholungen', z);
fall('A4 „warten noch“ steht nirgends mehr', !/`\$\{wartet\} warten noch`/.test(start));
/* A5: die Liste „Noch neu“ behält kein Wort, das gerade in Box 2 oder höher gelegt wurde */
const verlegen = (quelle, liste, ziel) => { let weg = 0; const z = { remove(){ weg++; }, querySelector: () => null };
  vm.runInNewContext(quelle, { AKTUELLE_LISTE: liste, ziel, BOX_AUSWAHL: new Set(['x']), CSS: { escape: s => s }, document: { querySelector: () => z }, Number }); return weg; };
const zeilen = stueck(lies('js/kategorien.js'), "  const istBoxListe = AKTUELLE_LISTE.startsWith('box:');", '\n  boxAuswahlLeer();');
const a5 = q => [verlegen(q, 'neu', 2), verlegen(q, 'neu', 1), verlegen(q, 'box:1', 2), verlegen(q, 'cat:a', 2)].join();
fall('A5 aus „Noch neu“ verschwindet ein Wort, das in Box 2 kommt', a5(zeilen) === '1,0,1,0', a5(zeilen));
fall('A5 Störprobe: ohne die Zeile wird rot', a5(zeilen.replace("AKTUELLE_LISTE === 'neu'", 'false')) !== '1,0,1,0');
console.log(schlecht ? `\n${schlecht} Fehler` : '\nAlles in Ordnung.');
process.exit(schlecht ? 1 : 0);
