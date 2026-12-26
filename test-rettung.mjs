// Beschädigter Lernstand wird aus der automatischen Sicherung geholt (js/rettung.js, 24.12.2026).
// Elias zu Nummer 19: „ansosten mach alle anderen punkte“. Aufruf: node test-rettung.mjs [andere rettung.js]
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const W = path.dirname(fileURLToPath(import.meta.url)), lies = f => fs.readFileSync(path.join(W, f), 'utf8');
const quelle = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : lies('js/rettung.js');
let gut = 0, schlecht = 0;
const pruefe = (was, ok, gemessen) => { if (ok) { gut++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + '   gemessen: ' + JSON.stringify(gemessen)); } };
const gelernt = JSON.stringify({ w1: { box: 3, correct: 4, wrong: 1 } }), neu = JSON.stringify({ w1: { box: 1, correct: 0, wrong: 0 } });
const sicherung = daten => ({ erstellt: '2026-12-23T18:42:00.000Z', daten });
const voll = sicherung({ vt_progress: gelernt, vt_streak: '{"count":14}', vt_roh: 'kein json' });

/* Ein Start der Datei mit eigenem Speicher; die Datenbank liefert `sich` (undefined = es gibt keine). */
async function start(eintraege, sich, dbFehler){
  class Storage { constructor(){ this.m = new Map(Object.entries(eintraege)); } get length(){ return this.m.size; } key(i){ return [...this.m.keys()][i]; }
    getItem(k){ return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v){ this.m.set(k, String(v)); } removeItem(k){ this.m.delete(k); } }
  const ls = new Storage(), ss = new Storage(); ss.m.clear(); let neustarts = 0, offenBeiLesen = null;
  const c = { localStorage: ls, sessionStorage: ss, Storage, console: { warn(){} }, document: { addEventListener(){} }, location: { reload(){ neustarts++; } }, setTimeout, Promise,
    indexedDB: { open(){ if (dbFehler) throw new Error('zu'); const a = {};
      setTimeout(() => { if (sich === undefined){ a.transaction = { abort(){ setTimeout(() => a.onerror(), 0); } }; return a.onupgradeneeded(); }
        a.result = { close(){}, transaction: () => ({ objectStore: () => ({ get(){ const q = { result: sich }; setTimeout(() => { offenBeiLesen = vm.runInContext('rettungLaeuft', c); q.onsuccess(); }, 0); return q; } }) }) }; a.onsuccess(); }, 0); return a; } } };
  vm.createContext(c); vm.runInContext(quelle, c);
  /* Bis die Suche nach der Sicherung fertig ist (höchstens 4 s); feste 40 ms reichten unter Last nicht (26.12.2026). */
  for (let i = 0; i < 100 && (i < 2 || vm.runInContext('rettungLaeuft', c)); i++) await new Promise(r => setTimeout(r, 40));
  return { m: ls.m, notiz: ss.m.get('geholt'), neustarts, offenBeiLesen, laeuft: vm.runInContext('rettungLaeuft', c), c };
}
{
  const a = await start({ vt_progress: '{"w1":{"box":3', vt_streak: '{"count":15}' }, voll);
  pruefe('abgeschnittener Lernstand: aus der Sicherung geholt, ein Neustart', a.m.get('vt_progress') === gelernt && a.neustarts === 1, [...a.m]);
  pruefe('was gesund war, bleibt (Serie 15 statt 14 aus der Sicherung)', a.m.get('vt_streak') === '{"count":15}', a.m.get('vt_streak'));
  pruefe('die Zeit der Sicherung steht für die Meldung bereit', JSON.parse(a.notiz).zeit === voll.erstellt, a.notiz);
  a.c.localStorage.setItem('vt_progress', neu);
  pruefe('bis zum Neustart schreibt niemand den leeren Stand darüber', a.m.get('vt_progress') === gelernt, a.m.get('vt_progress'));
  pruefe('während der Suche ruht die automatische Sicherung, danach nicht mehr', a.offenBeiLesen === true && a.laeuft === false, [a.offenBeiLesen, a.laeuft]);
  const b = await start({ vt_progress: '[]' }, voll);
  pruefe('Lernstand ist eine Liste statt einer Sammlung: gilt auch als kaputt', b.m.get('vt_progress') === gelernt, b.m.get('vt_progress'));
}
{
  const a = await start({ tb_sprache: 'en' }, voll);
  pruefe('gar kein Eintrag mehr: alles kommt zurück', a.neustarts === 1 && a.m.get('vt_progress') === gelernt && a.m.get('vt_streak') === '{"count":14}', [...a.m]);
  pruefe('ein Eintrag, der auch in der Sicherung nicht lesbar ist, kommt nicht mit', !a.m.has('vt_roh'), a.m.get('vt_roh'));
}
for (const [was, e, s, f] of [
  ['gesunder Lernstand', { vt_progress: neu, vt_streak: '{}' }, voll],
  ['allererster Start ohne Sicherung', {}, undefined],
  ['Sicherung ohne ein einziges geübtes Wort', {}, sicherung({ vt_progress: neu })],
  ['kaputt, aber die Sicherung ist es auch', { vt_progress: '{' }, sicherung({ vt_progress: '{' })],
  ['kaputt, aber keine Datenbank', { vt_progress: '{' }, null, true]]) {
  const a = await start(e, s, f);
  pruefe(was + ': nichts ändert sich, kein Neustart', a.neustarts === 0 && JSON.stringify([...a.m]) === JSON.stringify(Object.entries(e)) && a.laeuft === false, [...a.m, a.neustarts]);
}
{
  const { c } = await start({ vt_x: '1' }, null), wann = (z, j) => { c.z = z; c.j = j; return vm.runInContext('rettungSatz(z, new Date(j))', c).replace(/^Er wurde aus der automatischen Sicherung ?| ?zurückgeholt\.$/g, ''); };
  pruefe('Zeitangabe: heute, gestern, Datum', wann('2026-12-24T09:05:00', '2026-12-24T23:00:00') === 'von heute, 09:05 Uhr,' && wann('2026-12-23T19:42:00', '2026-12-24T01:00:00') === 'von gestern, 19:42 Uhr,'
    && wann('2026-12-02T19:42:00', '2026-12-24T01:00:00') === 'vom 02.12.2026' && wann('quatsch', '2026-12-24T01:00:00') === '', [wann('2026-12-02T19:42:00', '2026-12-24T01:00:00')]);
}
{
  const html = lies('index.html'), sw = lies('sw.js'), einst = lies('js/einstellungen.js');
  const a = html.indexOf('<script src="js/rettung.js"></script>'), b = html.indexOf('<script src="js/kern.js"></script>');
  pruefe('js/rettung.js lädt vor js/kern.js und liegt im Vorrat', a > 0 && b > a && sw.includes("'./js/rettung.js'"), [a, b]);
  pruefe('sichereAutomatisch() wartet auf die Rettung und sichert keinen unlesbaren Stand', /async function sichereAutomatisch\(grund\)\{\s*(\/\*[^*]*\*\/\s*)?if \(rettungLaeuft \|\| !rettungLesbar\('vt_progress', localStorage\.getItem\('vt_progress'\)\)\) return;/.test(einst), 'fehlt');
  const db = (quelle.match(/RETTUNG_DB = '([^']+)', RETTUNG_STORE = '([^']+)'/) || []).slice(1), alles = fs.readdirSync(path.join(W, 'js')).filter(f => f !== 'rettung.js').map(f => lies('js/' + f)).join('\n');
  pruefe('dieselbe Datenbank wie die automatische Sicherung', db.length === 2 && new RegExp("(PAKET|SICHERUNG)_DB\\s*=\\s*'" + db[0] + "'").test(alles) && new RegExp("(PAKET|SICHERUNG)_STORE\\s*=\\s*'" + db[1] + "'").test(alles), db);
}
console.log(schlecht ? '✘ ' + gut + ' bestanden, ' + schlecht + ' gescheitert' : '\n' + gut + ' richtig, 0 falsch');
process.exit(schlecht ? 1 : 0);
