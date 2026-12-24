// test-wiederkommen.mjs — erster Tag und Rückkehr nach einer Pause (24.12.2026)
//
// Elias, 24.12.2026, zu den Vorschlägen mit Bildern: „mach 11 bis 13 und 15“.
//   W1 am allerersten Lerntag und am ersten Tag nach einer Pause bietet die Runde nur die Karten an, die bis zum Tagesziel
//      fehlen; an allen anderen Tagen, vor der ersten Karte und nach dem Ziel nicht
//   W2 am ersten Tag kommen keine gerade gelernten Wörter als Füllung dazu, nach einer Pause schon
//   W3 die Pause zählt ab dem letzten Tag, an dem geübt wurde, auch wenn das Tagesziel dort nicht geschafft war
//   W4 der Rekord ist die längste Serie, auch wenn sie abgelaufen ist; der Wochen-Balken nimmt dieselbe Zahl
//   W5 „5 Karten zum Aufwärmen“: gewusste Wörter, höchste Box zuerst, fällige vor den nächsten, keine Mehrzahlkarten
//   W6 die Startseite zeigt Rekord, Taste und „Karten fehlen noch für heute“
import fs from 'node:fs';
import vm from 'node:vm';
let schlecht = 0;
const fall = (was, ok, gemessen) => { console.log((ok ? '  ✔ ' : '  ✘ ') + was + (ok ? '' : '  → ' + JSON.stringify(gemessen))); if (!ok) schlecht++; };
const lies = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const kern = lies('js/kern.js'), start = lies('js/start.js'), seite = lies('index.html'), statistik = lies('js/statistik.js');
const fn = n => { const m = new RegExp('\\nfunction ' + n + '\\([\\s\\S]*?\\n\\}').exec(kern) || new RegExp('\\nfunction ' + n + '\\([^\\n]*\\}(?=\\n)').exec(kern); if (!m) throw new Error('fehlt: ' + n); return m[0]; };
const kurz = n => { const z = new RegExp('\\nfunction ' + n + '\\([^\\n]*\\}(?=\\n)').exec(kern); return z ? z[0] : fn(n); };
const QUELLE = ['tagesRunde', 'tagesRest', 'letzterUebungstag', 'rekordTage', 'aufwaermRunde', 'pauseInTagen', 'istWiedereinstieg'].map(fn).join('\n') + kurz('tageBisHeute')
  + '\n' + /\nconst PAUSE_AB_TAGEN = \d+;/.exec(kern)[0] + /\nconst AUFWAERMEN_KARTEN = \d+;/.exec(kern)[0];
const HEUTE = '2027-01-16';
const tag = n => new Date(Date.parse(HEUTE) - n * 864e5).toISOString().slice(0, 10);
function welt({ tage = {}, serie = { count: 0, last: null }, ziel = 10, quelle = QUELLE } = {}){
  const c = { Number, String, Object, Date, Math, Array, isNaN, PROGRESS: {}, todayStr: () => HEUTE, getUebungstage: () => tage, getStreak: () => serie,
    tagesDeckel: () => ziel, serieAnzeigeZahl: () => 1, stillerFehler: () => {}, currentPool: () => c.pool || [], lerngruppe: () => 'gruppe',
    zielHeuteOffen: () => (tage[HEUTE] || 0) < ziel, vorziehVorrat: () => c.vorrat || ['vorrat'], tagesAuswahl: (p, n, v) => [n, v === undefined ? 'ohne' : v.length ? 'mit' : 'leer'].join() };
  vm.createContext(c); vm.runInContext(quelle, c); return c;
}
const r = (tage, quelle) => welt({ tage, quelle }).tagesRunde();
const w1 = q => [r({}, q), r({ [HEUTE]: 5 }, q), r({ [HEUTE]: 5, [tag(1)]: 10 }, q), r({ [HEUTE]: 5, [tag(9)]: 10 }, q), r({ [HEUTE]: 10 }, q), r({ [tag(9)]: 10 }, q)].join(' | ');
const soll1 = '10,mit | 5,leer | 10,mit | 5,mit | 10,ohne | 10,mit';
fall('W1/W2 nur die fehlenden Karten am ersten Tag und nach einer Pause, sonst die volle Runde', w1() === soll1, w1());
fall('W1 Störprobe: gälte es jeden Tag, würde es rot', w1(QUELLE.replace('if (vorher && tageBisHeute(vorher) < PAUSE_AB_TAGEN) return null;', '')) !== soll1);
fall('W2 Störprobe: mit gerade gelernten Wörtern als Füllung würde es rot', w1(QUELLE.replace('r && r.erster ? [] : ', '')) !== soll1);
const p = (tage, serie) => { const c = welt({ tage, serie }); return [c.pauseInTagen(), c.istWiedereinstieg()].join(); };
const w3 = [p({}, null), p({ [tag(9)]: 10 }, { count: 14, last: tag(9) }), p({ [tag(9)]: 10, [tag(2)]: 3 }, { count: 14, last: tag(9) }), p({ [tag(9)]: 10, [HEUTE]: 5 }, { count: 14, last: tag(9) }), p({}, { count: 3, last: tag(8) })].join(' | ');
fall('W3 die Pause zählt ab dem letzten Übungstag', w3 === ',false | 9,true | 2,false | 0,false | 8,true', w3);
const w4 = [welt({ tage: { [tag(12)]: 10, [tag(11)]: 10, [tag(10)]: 4, [tag(8)]: 10 } }).rekordTage(), welt({ serie: { count: 14, last: tag(9) } }).rekordTage(), welt().rekordTage()].join();
fall('W4 Rekord = längste Serie, auch abgelaufen, mindestens 1', w4 === '3,14,1', w4);
fall('W4 der Wochen-Balken nimmt dieselbe Zahl', /const rekord = rekordTage\(\);/.test(statistik) && !/laengste/.test(statistik));
const w5 = q => { const c = welt({ quelle: q }); const k = (id, box, correct, wrong) => { c.PROGRESS[id] = { box, correct, wrong }; return { id }; };
  c.pool = [k('neu', 1, 0, 0), k('b2', 2, 1, 0), k('b5', 5, 4, 1), k('b3', 3, 2, 0), k('m#pl', 6, 9, 0), k('nie', 4, 0, 2)]; c.vorrat = [k('v4', 4, 3, 0), k('v2', 2, 1, 0), k('v3', 3, 1, 0)];
  return c.aufwaermRunde().map(w => w.id).join(); };
fall('W5 Aufwärmen: gewusste Wörter, höchste Box zuerst, fällige zuerst, fünf Stück', w5(QUELLE) === 'b5,b3,b2,v4,v2', w5(QUELLE));
fall('W5 Störprobe: mit Mehrzahlkarten würde es rot', w5(QUELLE.replace("&& !String(w.id).includes('#')", '')) !== 'b5,b3,b2,v4,v2');
fall('W6 Startseite: Rekord, Taste nur nach einer Pause ohne offene Runde, fehlende Karten', /Willkommen zurück! Dein Rekord: \$\{rekordTage\(\)\} Tage/.test(start)
  && /auf\.hidden = !\(zurueck && !offeneRunde &&/.test(start) && /Karten fehlen noch für heute/.test(start) && /addEventListener\('click', \(\) => aufwaermenBeginnen\(\)\)/   /* js/start.js lädt vor js/lernen.js */
  .test(start));
fall('W6 die Taste steht unter „Jetzt lernen“ und ist am Anfang versteckt', /id="btnStartLearning"[\s\S]{0,260}id="btnAufwaermen" hidden>/.test(seite) && /id="dueLabel"/.test(seite));
fall('W6 aufwaermenBeginnen() gibt die Karten an die Runde weiter', /startLearningSession\(aufwaermRunde\(\)\)/.test(lies('js/lernen.js')) && /Array\.isArray\(vorgabe\) && vorgabe\.length \? vorgabe : /.test(lies('js/lernen.js')));
console.log(schlecht ? `\n${schlecht} Fehler` : '\nAlles in Ordnung.');
process.exit(schlecht ? 1 : 0);
