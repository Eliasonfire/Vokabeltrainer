// pruefe-nach-hinten.mjs — „Nach hinten“ auf der Wortkarte (26.11.2026).
//
// Elias, mit dem Bild der Wortkarte von سِتَارَةٌ: „ich möchte vokabeln frei nach hinten packen so das ich sie
// ertsmal lange nicht sehen muss“, und zur Länge: „Länge selbst wählen“ (Beispiel war 30, 60 oder 90 Tage).
//
// Geprüft wird am echten Code (legeNachHinten aus js/kern.js, im vm ausgeführt):
//   - nextReview = heute + gewählte Tage, für 30, 60 und 90
//   - die Box bleibt, wie sie ist (seit 08.12.2026; bis dahin stieg sie auf 6 oder 7). Elias, Eingang
//     07.12.2026: „Ihre Box bleibt dabei unverändert.“ — und am 08.12.: „die hinten boxen müssen bei beiden
//     vokabeltrainern verbessert werden“
//   - hintenBis = derselbe Tag, und vorziehVorrat() zieht so eine Karte nie auf einen freien Platz vor
//   - Lerngruppe wird verlassen, Zeitstempel gesetzt, gespeichert
//   - andere Längen werden abgelehnt, nichts geändert
//   - die Wortkarte hat die drei Knöpfe und der Klick ruft legeNachHinten
// Mit Störtest: jede verdorbene Fassung muss rot werden.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HIER = join(dirname(fileURLToPath(import.meta.url)), '..');
const KERN = readFileSync(join(HIER, 'js', 'kern.js'), 'utf8').replace(/\r\n/g, '\n');
const KAT = readFileSync(join(HIER, 'js', 'kategorien.js'), 'utf8').replace(/\r\n/g, '\n');

function schneide(text, kopf){
  const a = text.indexOf(kopf);
  if (a < 0) return '';
  let i = text.indexOf('{', a), tiefe = 0;
  for (; i < text.length; i++){
    if (text[i] === '{') tiefe++;
    else if (text[i] === '}' && --tiefe === 0) return text.slice(a, i + 1);
  }
  return '';
}

function laufe(kern, kat, still){
  let fehler = 0;
  const pruefe = (ok, text, mehr) => {
    if (!ok) fehler++;
    if (!still) console.log((ok ? '  ✔ ' : '  ✘ ') + text + (!ok && mehr !== undefined ? '   gemessen: ' + JSON.stringify(mehr) : ''));
  };
  const tageZeile = (kern.match(/const NACH_HINTEN_TAGE = \[[^\]]*\];/) || [''])[0];
  const fn = schneide(kern, 'function legeNachHinten(');
  pruefe(!!tageZeile && !!fn, 'NACH_HINTEN_TAGE und legeNachHinten() stehen in js/kern.js');
  let lege = null, ctx = null;
  try {
    const HEUTE = new Date(Date.UTC(2026, 10, 26));
    ctx = { PROGRESS: {}, gespeichert: 0,
      INTERVALS: {1:0, 2:1, 3:3, 4:7, 5:16, 6:30, 7:60},
      todayStr: (d = 0) => new Date(HEUTE.getTime() + d * 864e5).toISOString().slice(0, 10),
      saveProgress(){ ctx.gespeichert++; } };
    vm.createContext(ctx);
    vm.runInContext(tageZeile + '\n' + fn + '\nthis.lege = legeNachHinten; this.TAGE = NACH_HINTEN_TAGE;', ctx);
    lege = ctx.lege;
  } catch (e) { lege = null; }
  pruefe(typeof lege === 'function', 'legeNachHinten() lässt sich ausführen');
  if (lege){
    pruefe(JSON.stringify([...ctx.TAGE]) === '[30,60,90]', 'zur Wahl stehen 30, 60 und 90 Tage', [...ctx.TAGE]);
    const fall = (box, tage, extra = {}) => {
      ctx.PROGRESS.x = { box, nextReview: '2026-11-26', correct: 1, wrong: 0, ...extra };
      const vorher = ctx.gespeichert;
      const ok = lege('x', tage);
      return { ok, p: ctx.PROGRESS.x, gespeichert: ctx.gespeichert > vorher };
    };
    const a = fall(3, 30);
    pruefe(a.ok && a.p.nextReview === '2026-12-26' && a.p.box === 3 && a.p.hintenBis === '2026-12-26', '30 Tage: wieder am 26.12., Box 3 bleibt Box 3, hintenBis gesetzt', a.p);
    const b = fall(3, 60);
    pruefe(b.ok && b.p.nextReview === '2027-01-25' && b.p.box === 3, '60 Tage: wieder am 25.01., Box 3 bleibt', b.p);
    const c = fall(1, 90, { gruppe: '2026-11-20', gruppeArt: 'neu', zurueck: '2026-11-21' });
    pruefe(c.ok && c.p.nextReview === '2027-02-24' && c.p.box === 1, '90 Tage: wieder am 24.02., Box 1 bleibt', c.p);
    pruefe(!('gruppe' in c.p) && !('gruppeArt' in c.p) && !('zurueck' in c.p), 'das Wort verlässt die Lerngruppe', c.p);
    pruefe(c.gespeichert && typeof c.p.ts === 'number', 'gespeichert und mit Zeitstempel für den Abgleich');
    const d = fall(7, 30);
    pruefe(d.ok && d.p.box === 7 && d.p.nextReview === '2026-12-26', 'Box 7 bleibt Box 7', d.p);
    const e = fall(3, 45);
    pruefe(!e.ok && e.p.box === 3 && e.p.nextReview === '2026-11-26' && !e.gespeichert, 'eine andere Länge ändert nichts', e.p);
    delete ctx.PROGRESS.neu;
    const f = lege('neu', 60);
    pruefe(f && ctx.PROGRESS.neu && ctx.PROGRESS.neu.box === 1 && ctx.PROGRESS.neu.nextReview === '2027-01-25', 'ein Wort ohne Lernstand bekommt einen (Box 1, später fällig)', ctx.PROGRESS.neu);
  }
  // Vorziehen: eine nach hinten gelegte Karte darf auf keinen freien Platz einspringen (auch nicht beim Weiterlernen).
  const istFn = schneide(kern, 'function istNachHinten(');
  const vorFn = schneide(kern, 'function vorziehVorrat(');
  let vorgezogen = null;
  try {
    const HEUTE = '2026-11-26';
    const c2 = { PROGRESS: {
        a: { box: 3, nextReview: '2026-12-26', hintenBis: '2026-12-26' },
        b: { box: 3, nextReview: '2026-11-29' },
        c: { box: 4, nextReview: '2026-12-01', hintenBis: '2026-11-20' } },
      VOCAB_DATA: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], passtZurAuswahl: () => true, todayStr: () => HEUTE };
    vm.createContext(c2);
    vm.runInContext(istFn + '\n' + vorFn + '\nthis.ids = vorziehVorrat().map(w => w.id).join(",");', c2);
    vorgezogen = c2.ids;
  } catch (e) { vorgezogen = 'Fehler: ' + e.message; }
  pruefe(vorgezogen === 'b,c', 'vorziehVorrat() lässt die nach hinten gelegte Karte aus (eine abgelaufene Frist zählt nicht mehr)', vorgezogen);
  /* Am 26.11.2026 landete der Block in Russisch beim Übertragen mitten in einem Kommentar: die Funktion
     allein lief hier grün, die App startete nicht. Darum werden beide Dateien ganz übersetzt. */
  const uebersetzbar = text => { try { new vm.Script(text); return true; } catch (e) { return false; } };
  pruefe(uebersetzbar(kern), 'js/kern.js ist als Ganzes gültiges JavaScript');
  pruefe(uebersetzbar(kat), 'js/kategorien.js ist als Ganzes gültiges JavaScript');
  pruefe(/data-wkhinten="\$\{n\}"/.test(kat) && /NACH_HINTEN_TAGE\.map/.test(kat), 'die Wortkarte zeigt je Länge einen Knopf');
  // Elias beim Ansehen: „mach das am besten ganz nach unten“ — als letztes Stück vor beiden Ausgängen der Karte.
  const unten = (kat.match(/t\.push\(wkHinten\);\s*return t\.join\(''\);/g) || []).length;
  /* 3 seit 30.11.2026: die Gegenwartskarte hat einen eigenen Ausgang (js/kategorien.js, istGegenwart). */
  pruefe(unten === 3, 'der Kasten steht ganz unten auf der Karte (auch auf der Mehrzahl- und Gegenwartskarte)', unten);
  pruefe(/closest\('\[data-wkhinten\]'\)[\s\S]{0,300}legeNachHinten\(WK_WORT\.id/.test(kat), 'der Klick ruft legeNachHinten() für das Wort der Karte');
  return fehler;
}

console.log('pruefe-nach-hinten.mjs — „Nach hinten“ auf der Wortkarte\n');
let fehler = laufe(KERN, KAT, false);
console.log('\nStörtest:');
const stoerungen = [
  ['Box steigt wieder (wie bis 07.12.2026)', KERN.replace('p.hintenBis = p.nextReview;', 'p.hintenBis = p.nextReview; p.box = Math.max(Number(p.box) || 1, n >= 60 ? 7 : 6);'), KAT],
  ['kein hintenBis', KERN.replace('p.hintenBis = p.nextReview;', ''), KAT],
  ['nach hinten Gelegtes wird vorgezogen', KERN.replace("&& !(typeof istNachHinten === 'function' && istNachHinten(w.id, heute));", ';'), KAT],
  ['Tage nicht übernommen', KERN.replace('p.nextReview = todayStr(n);', 'p.nextReview = todayStr(INTERVALS[p.box]);'), KAT],
  ['bleibt in der Lerngruppe', KERN.replace('delete p.gruppe; delete p.gruppeArt; delete p.zurueck;', ''), KAT],
  ['kein Zeitstempel', (f => KERN.replace(f, f.replace('p.ts = Date.now();', '')))(schneide(KERN, 'function legeNachHinten(')), KAT],
  ['jede Länge erlaubt', KERN.replace('if (!NACH_HINTEN_TAGE.includes(n)) return false;', ''), KAT],
  ['Knöpfe fehlen', KERN, KAT.replace('data-wkhinten="${n}"', 'data-wk-weg="${n}"')],
  ['Klick ohne Wirkung', KERN, KAT.replace('if (legeNachHinten(WK_WORT.id, tage)){', 'if (false){')],
  ['nicht mehr ganz unten', KERN, KAT.replace("t.push(wkHinten);\n  return t.join('');", "return t.join('') + wkHinten;")],
  ['Block mitten in einem Kommentar', KERN.replace('/* ⭐ NACH HINTEN LEGEN', '/* Kopf eines anderen Kommentars\n   Er hatte recht.\n\n/* ⭐ NACH HINTEN LEGEN').replace('function addPersonalVocab(', 'Er hatte recht. */\nfunction addPersonalVocab('), KAT]
];
let alleRot = true;
for (const [name, k, c] of stoerungen){
  if (k === KERN && c === KAT){ alleRot = false; console.log('  ✘ ' + name + ' — Störung griff nicht'); continue; }
  const r = laufe(k, c, true);
  if (r > 0) console.log('  ✔ ' + name + ' → ' + r + ' rot');
  else { alleRot = false; console.log('  ✘ ' + name + ' → blieb grün'); }
}
// Hören (08.12.2026): „Soll ein Wort, das du nach hinten legst, auch beim Hören wegbleiben?“ — Elias: „ja“.
const HOER = readFileSync(join(HIER, 'js', 'hoeren.js'), 'utf8');
const hoerOk = t => /const nichtInBox7 = w => \{[^}]*?if \(typeof istNachHinten === 'function' && istNachHinten\(w\.id\)\) return false;/.test(t);
const hoerEcht = hoerOk(HOER), hoerStoer = hoerOk(HOER.replace("if (typeof istNachHinten === 'function' && istNachHinten(w.id)) return false;", ''));
console.log((hoerEcht ? '  ✔ ' : '  ✘ ') + 'beim Hören bleibt ein nach hinten gelegtes Wort weg (js/hoeren.js, nichtInBox7)');
console.log((!hoerStoer ? '  ✔ ' : '  ✘ ') + 'Störtest: ohne die Zeile wird es rot');
if (!hoerEcht) fehler++;
if (hoerStoer) alleRot = false;
console.log('');
console.log(!fehler && alleRot ? '✔ Nach hinten stimmt, jede Störung erkannt (' + stoerungen.length + ')'
  : '✘ ' + fehler + ' gescheitert' + (alleRot ? '' : ', mindestens eine Störung unbemerkt'));
process.exit(!fehler && alleRot ? 0 : 1);
