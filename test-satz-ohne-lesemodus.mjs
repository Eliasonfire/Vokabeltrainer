// Satzmodus ohne die alte Satzansicht und ohne die Auswahl „Lesemodus“ (19.12.2026, aus Talib übernommen).
//
// Elias, 19.12.2026, auf „Soll der Lesemodus raus oder bleiben?“: „Ja, rausnehmen“. In Talib schon am
//
// 24. und 26.11.2026. Elias, 26.11.2026, nach „Beenden“ im Satzmodus (Bild: ein Satz mit „Zurück · 1 / 49 · Weiter“):
// „Das ist der alte Lesemodus und der sollte eigentlich komplett verschwinden. Beziehungsweise ich sollte den
// nicht sehen, ich sollte darauf nicht kommen und so weiter und so fort. Mach den weg.“
//
// Geprüft wird am echten Code (uebungAnsicht und uebungBeendenUndZurueck aus js/uebung.js in einer kleinen
// nachgebauten Seite) und am Markup:
//   - #sentenceCard und .sent-nav stehen in index.html verborgen da
//   - uebungAnsicht(true) und uebungAnsicht(false) zeigen sie nie, nur Übung oder Hinweis #satzLeer
//   - „Beenden“ ruft uebungBeendenUndZurueck, und das geht zurück (geheZurueck)
//   - das Ende einer Übung („Durch!“) geht zurück
//   - dieselbe Übung noch einmal gewählt beendet nichts
// Aufruf: node test-satz-ohne-lesemodus.mjs [uebung.js] [index.html]   (andere Fassungen für die Störprobe)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HIER = dirname(fileURLToPath(import.meta.url));
const js = readFileSync(process.argv[2] || join(HIER, 'js', 'uebung.js'), 'utf8');
const html = readFileSync(process.argv[3] || join(HIER, 'index.html'), 'utf8');

let fehler = 0;
const pruefe = (ok, text) => { if (ok) console.log('  ok  ' + text); else { console.log('  FEHLER  ' + text); fehler++; } };

/* Markup */
pruefe(/<div class="sentence-card hidden" id="sentenceCard">/.test(html), 'index.html: #sentenceCard ist verborgen');
pruefe(/<div class="sent-nav hidden">/.test(html), 'index.html: .sent-nav ist verborgen');
pruefe(/id="satzLeer"/.test(html), 'index.html: Hinweis #satzLeer ist da');

const saetze = readFileSync(join(HIER, 'js', 'saetze.js'), 'utf8');
pruefe(!/themenWaehler|themenBlatt|>Lesemodus</.test(html + js + saetze), 'die Auswahl „Lesemodus“ gibt es nicht mehr');
pruefe(/SATZ_THEMA = 'alle';/.test(saetze) && !/SATZ_THEMA = SETTINGS/.test(saetze), 'ein früher gemerktes Thema filtert nicht mehr heimlich');
pruefe(/#regelKarte \.gp-mehr\{[^}]*background:none/.test(html), 'Knopf „ausführlich“ auf der Regelkarte ist gestaltet');

/* Funktion aus dem Quelltext schneiden (bis zur schließenden Klammer am Zeilenanfang). */
function schneide(name){
  const a = js.indexOf('function ' + name + '(');
  if (a < 0) return null;
  const b = js.indexOf('\n}', a);
  return b < 0 ? null : js.slice(a, b + 2);
}
const teile = ['uebungAnsicht', 'uebungBeendenUndZurueck'].map(schneide);
pruefe(teile.every(Boolean), 'js/uebung.js: uebungAnsicht und uebungBeendenUndZurueck gefunden');

if (teile.every(Boolean)){
  const el = () => { const k = new Set(['hidden']); return { classList: {
    add: x => k.add(x), remove: x => k.delete(x), contains: x => k.has(x),
    toggle: (x, an) => { if (an === undefined) an = !k.has(x); if (an) k.add(x); else k.delete(x); return an; } } }; };
  const E = { sentenceCard: el(), uebBox: el(), satzLeer: el(), nav: el() };
  E.sentenceCard.classList.remove('hidden'); E.nav.classList.remove('hidden');   // als hätte jemand sie gezeigt
  const log = [];
  const welt = {
    document: { getElementById: id => E[id] || null, querySelector: s => (s === '.sent-nav' ? E.nav : null) },
    uebungBeenden: () => log.push('beenden'),
    geheZurueck: () => log.push('zurueck'),
  };
  vm.createContext(welt);
  vm.runInContext(teile.join('\n') + '\nthis.uebungAnsicht = uebungAnsicht; this.uebungBeendenUndZurueck = uebungBeendenUndZurueck;', welt);
  const versteckt = () => E.sentenceCard.classList.contains('hidden') && E.nav.classList.contains('hidden');
  welt.uebungAnsicht(true);
  pruefe(versteckt() && !E.uebBox.classList.contains('hidden') && E.satzLeer.classList.contains('hidden'),
    'mit Übung: Aufgabe sichtbar, alte Satzansicht und Hinweis verborgen');
  welt.uebungAnsicht(false);
  pruefe(versteckt() && E.uebBox.classList.contains('hidden') && !E.satzLeer.classList.contains('hidden'),
    'ohne Übung: nur der Hinweis, die alte Satzansicht bleibt verborgen');
  welt.uebungBeendenUndZurueck();
  pruefe(log.join(',') === 'beenden,zurueck', '„Beenden“: Übung beendet, dann zurück');
}

pruefe(/getElementById\('btnUebBeenden'\)\.addEventListener\('click', uebungBeendenUndZurueck\)/.test(js),
  'die Taste „Beenden“ ruft uebungBeendenUndZurueck');
const durch = js.indexOf('Durch! ${UEB.richtig}');
const durchEnde = durch < 0 ? -1 : js.indexOf('return;', durch);
pruefe(durch > 0 && /geheZurueck\(\)/.test(js.slice(durch, durchEnde)), 'Ende einer Übung („Durch!“): zurück');
pruefe(/\n  if \(UEB\.modus !== id\) uebungStarten\(id\);/.test(js) && !/UEB\.modus === id\) uebungBeenden/.test(js),
  'dieselbe Übung noch einmal gewählt: läuft weiter, kein Beenden');
pruefe(!/classList\.remove\('hidden'\)[^\n]*sentenceCard|sentenceCard'\)\.classList\.(toggle|remove)/.test(js),
  'js/uebung.js macht #sentenceCard nirgends sichtbar');

console.log(fehler ? `\n${fehler} FEHLER` : '\nalles grün');
process.exit(fehler ? 1 : 0);
