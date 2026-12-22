// Die Flamme oben in der Leiste: immer an, mindestens 1, und nach abgelaufener Zeit 1 (seit 22.12.2026).
//
// Elias, 23.11.2026, zu den sechs Vorschlägen der Recherche: „ich nehme alle deine vorschläge“ (Vorschlag 4).
// Aus Talib übernommen am 24.11.2026; Elias zur Liste der Unterschiede: „übernimm das in allen apps“.
// Geprüft wird:
//   - zeigeSerie() in js/kern.js setzt Zahl und Aussehen (am echten Code gerechnet: 0, 1, 7, kaputte Werte)
//   - es gibt nur diese EINE Stelle, die die Zahl schreibt; touchStreak() und die Startseite rufen sie
//   - die Seite zeigt beim Laden keine „0“ (leeres Feld, Klasse „leer“), das Feld der Flamme bleibt (Ziel der Tour)
//   - der Stil blendet die Zahl bei „leer“ aus
// Aufruf: node test-serie-flamme.mjs               (prüft index.html, js/kern.js, js/start.js)
//         node test-serie-flamme.mjs <Datei> ...   (andere Fassungen für die Störprobe; zugeordnet nach dem Namen:
//                                                   *.html, *start*.js, sonst = js/kern.js)
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const pfade = { seite: join(HIER, 'index.html'), kern: join(HIER, 'js', 'kern.js'), start: join(HIER, 'js', 'start.js') };
for (const arg of process.argv.slice(2)) {
  const n = basename(arg).toLowerCase();
  if (n.endsWith('.html')) pfade.seite = arg; else if (n.includes('start')) pfade.start = arg; else pfade.kern = arg;
}
const seite = readFileSync(pfade.seite, 'utf8'), kern = readFileSync(pfade.kern, 'utf8'), start = readFileSync(pfade.start, 'utf8');

let fehler = 0;
const pruefe = (ok, text, mehr) => {
  if (ok) console.log('  ok  ' + text);
  else { console.log('  FEHLER  ' + text + (mehr !== undefined ? '  → ' + JSON.stringify(mehr) : '')); fehler++; }
};

// 1. Die Rechnung
const fn = kern.match(/function zeigeSerie\(anzahl\)\{[\s\S]*?\n\}/);
pruefe(!!fn, 'zeigeSerie() steht in js/kern.js');
if (fn) {
  const lauf = wert => {
    const zahl = { textContent: 'alt' };
    const klassen = new Set(['streak', 'leer']);   /* so steht das Feld beim Laden in der Seite */
    const badge = { classList: { toggle(k, an) { if (an) klassen.add(k); else klassen.delete(k); }, remove(k) { klassen.delete(k); } } };
    new Function('document', fn[0] + '\nzeigeSerie(' + JSON.stringify(wert) + ');')(
      { getElementById: id => id === 'streakCount' ? zahl : id === 'streakBadge' ? badge : null });
    return zahl.textContent + '|' + (klassen.has('leer') ? 'leer' : 'an');
  };
  pruefe(lauf(0) === '1|an', 'Serie 0: „1“, Flamme an (nie mehr 0)', lauf(0));
  pruefe(lauf(1) === '1|an', 'Serie 1: „1“, Flamme an', lauf(1));
  pruefe(lauf(7) === '7|an', 'Serie 7: „7“, Flamme an', lauf(7));
  pruefe(lauf(null) === '1|an' && lauf('x') === '1|an' && lauf(-3) === '1|an', 'kein Wert, Unsinn, negative Zahl: wie 0, also „1“', [lauf(null), lauf('x'), lauf(-3)]);
  const ohne = () => { new Function('document', fn[0] + '\nzeigeSerie(3);')({ getElementById: () => null }); return true; };
  let hielt = false; try { hielt = ohne(); } catch (e) { hielt = false; }
  pruefe(hielt, 'fehlen die Felder in der Seite, wirft die Funktion keinen Fehler');
}

// 2. Nur eine Stelle schreibt die Zahl
const dateien = pfade.kern === join(HIER, 'js', 'kern.js')
  ? readdirSync(join(HIER, 'js')).filter(n => n.endsWith('.js')).map(n => [n, n === 'start.js' ? start : readFileSync(join(HIER, 'js', n), 'utf8')])
  : [['kern.js', kern], ['start.js', start]];
const schreiber = [];
for (const [name, text] of dateien) {
  const ohneFn = name === 'kern.js' && fn ? text.replace(fn[0], '') : text;
  if (/getElementById\('streakCount'\)/.test(ohneFn)) schreiber.push(name);
}
pruefe(schreiber.length === 0, 'außer zeigeSerie() fasst kein Programmteil das Feld der Zahl an', schreiber);
const touch = kern.match(/function touchStreak\(\)\{[\s\S]*?\n\}/);
pruefe(!!touch && /zeigeSerie\(s\.count\)/.test(touch[0]), 'touchStreak() zeigt die neue Serie über zeigeSerie()');
pruefe(/zeigeSerie\(serieAnzeigeZahl\(\)\)/.test(start), 'die Startseite zeigt die Serie über zeigeSerie(serieAnzeigeZahl())');
// serieAnzeigeZahl(): mindestens 1, und 1, sobald die Zeit abgelaufen ist. Elias, 22.12.2026: „ich will das in all meinen
// apps die flamme immer mindestens auf 1 ist auch wenn ich nichts geübt habe und das wenn meine zeit abgelaufen ist und ich
// nichts gelernt habe das die flamme wieder runter geht beim nächsten mal öffenen all meiner apps“.
const VERZIEHEN = 1;   // so viele ausgelassene Tage verzeiht touchStreak() in dieser App
const az = kern.match(/const SERIE_AUS_AB = (\d+);\s*(function serieAnzeigeZahl\(\)\{[\s\S]*?\n\})/);
const beginn = Number((kern.match(/^const TAG_BEGINN_STUNDE = (\d+);/m) || [])[1]);
pruefe(!!az, 'serieAnzeigeZahl() steht in js/kern.js');
const zahl = (s, heute) => new Function('getStreak', 'todayStr', 'SERIE_AUS_AB', az[2] + '\nreturn serieAnzeigeZahl();')(() => s, () => heute, Number(az[1]));
const tag = d => new Date(Date.UTC(2026, 11, 20 + d)).toISOString().slice(0, 10);
if (az) {
  pruefe(Number(az[1]) === VERZIEHEN + 1, `die Zeit ist nach ${VERZIEHEN + 1} ausgelassenen Tagen abgelaufen, wie in touchStreak()`, az[1]);
  pruefe(/s\.last === vy/.test((touch || [''])[0]) === (VERZIEHEN === 1), 'touchStreak() verzeiht genau so viele Tage');
  pruefe(zahl({ count: 0, last: null }, tag(0)) === 1, 'noch nie geübt: 1');
  pruefe(zahl({ count: 12, last: tag(0) }, tag(0)) === 12, 'heute gelernt, Serie 12: 12');
  pruefe(zahl({ count: 12, last: tag(-1) }, tag(0)) === 12, 'gestern gelernt: 12 (heute ist noch Zeit)');
  pruefe(zahl({ count: 12, last: tag(-1 - VERZIEHEN) }, tag(0)) === 12, 'an der Grenze: 12');
  pruefe(zahl({ count: 12, last: tag(-2 - VERZIEHEN) }, tag(0)) === 1, 'einen Tag darüber: 1');
  pruefe(zahl({ count: 12, last: tag(-60) }, tag(0)) === 1, 'lange Pause: 1');
}
pruefe(/addEventListener\('visibilitychange', \(\) => \{ if \(!document\.hidden\) zeigeSerie\(serieAnzeigeZahl\(\)\); \}\)/.test(kern),
  'auch wenn die App nur wieder nach vorn geholt wird, rechnet die Flamme neu');

// 3. Die Seite
const kopf = seite.match(/<div class="([^"]*)" id="streakBadge"[^>]*>([\s\S]*?)<\/div>/);
pruefe(!!kopf, 'das Feld der Flamme (#streakBadge, Ziel der Tour) steht in der Seite');
if (kopf) {
  pruefe(kopf[1].split(/\s+/).includes('leer'), 'beim Laden gilt „leer“ (keine Zahl, bis das Programm sie setzt)', kopf[1]);
  pruefe(/<span id="streakCount"><\/span>/.test(kopf[2]), 'das Feld der Zahl ist beim Laden leer, nicht „0“', kopf[2].trim());
  pruefe(/class="streak-flame"/.test(kopf[2]), 'die Flamme steht im Feld');
}

// 4. Der Stil
const style = [...seite.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
pruefe(/\.streak\.leer #streakCount\{[^}]*display:none/.test(style), 'bei „leer“ ist die Zahl ausgeblendet');
pruefe(/\.streak\.leer \.streak-flame\{[^}]*grayscale/.test(style), 'bei „leer“ ist die Flamme grau');

// 5. Schon vor dem ersten Bild richtig (21.12.2026). Elias: „auch wenn man es neu lädt dann wird die flamme kurz grau und dann
//    taucht die 1 auf, sorge dafür das sie immer farbig bei 1 bleibt … bei allen apps“. Das Skript direkt hinter der Leiste
//    (erzeugt von G:\\1. Workspace\\Werkzeuge\\kopfleiste-sofort.py) wird hier mit einem gespeicherten Stand ausgeführt.
const sofort = (seite.match(/<\/header>\s*(?:<!--[^>]*-->\s*)?<script>([\s\S]*?)<\/script>/) || [])[1] || '';
const beimLaden = (serie, punkte) => {
  const klassen = new Set(['streak', 'leer']), zahl = { textContent: '' }, stern = { textContent: '0' };
  const badge = { classList: { remove: k => klassen.delete(k) } }, sonst = { className: '', classList: { remove() {}, contains: () => false } };
  const d = { getElementById: id => id === 'streakCount' ? zahl : id === 'streakBadge' ? badge : sonst, querySelector: s => /po-zahl/.test(s) ? stern : sonst };
  const ls = { getItem: k => k === 'vt_streak' ? serie : k === 'tb_punkte' ? punkte : null, setItem() {} };
  new Function('document', 'localStorage', 'MutationObserver', sofort)(d, ls, class { observe() {} });
  return zahl.textContent + '|' + (klassen.has('leer') ? 'leer' : 'an') + '|' + stern.textContent;
};
const mitPunkten = /id="punkteOben"/.test(seite), nichts = '1|an|0';
pruefe(!!sofort, 'ein Skript direkt hinter der Leiste setzt die Flamme vor dem ersten Bild');
pruefe(beimLaden('{"count":1}', null) === '1|an|0', 'neu geladen mit Serie 1: sofort „1“ und farbig', beimLaden('{"count":1}', null));
pruefe(beimLaden('{"count":12}', '{"stand":340}') === '12|an|' + (mitPunkten ? 340 : 0), 'neu geladen mit Serie 12: sofort „12“', beimLaden('{"count":12}', '{"stand":340}'));
pruefe(beimLaden(null, null) === nichts && beimLaden('kaputt', 'kaputt') === nichts, 'ohne oder mit kaputtem Speicher kein Fehler', [beimLaden(null, null), beimLaden('kaputt', 'kaputt')]);
// Das Skript hinter der Leiste rechnet wie serieAnzeigeZahl(), sonst steht beim Öffnen kurz die alte Zahl da. Verglichen
// an echten Zeitpunkten, auch kurz vor und nach dem Tagesbeginn und über die Sommerzeit.
if (az) {
  const Echt = Date;
  const ungleich = [];
  let gerechnet = 0;
  for (const heute of [[2026, 11, 22], [2027, 0, 1], [2027, 2, 28], [2027, 9, 31]])
    for (const [std, min] of [[0, 1], [7, 59], [8, 0], [15, 30], [23, 59]])
      for (let zurueck = 0; zurueck <= 9; zurueck++) {
        const jetzt = new Echt(heute[0], heute[1], heute[2], std, min).getTime();
        const Uhr = class extends Echt { constructor(...a) { if (a.length) super(...a); else super(jetzt); } };
        const lerntag = d => { const x = new Echt(jetzt); x.setHours(x.getHours() - beginn); x.setDate(x.getDate() + d);
          return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
        const s = { count: 12, last: lerntag(-zurueck) };
        globalThis.Date = Uhr;
        let vorn; try { vorn = beimLaden(JSON.stringify(s), null).split('|')[0]; } finally { globalThis.Date = Echt; }
        gerechnet++;
        if (vorn !== String(zahl(s, lerntag(0)))) ungleich.push([heute.join('-'), std, zurueck, vorn]);
      }
  pruefe(gerechnet === 200 && ungleich.length === 0, 'beim Laden steht sofort dieselbe Zahl wie danach (200 Zeitpunkte)', ungleich.slice(0, 5));
}
pruefe(/font-family:'Kopf'[^}]*src:url\(data:font\/woff2/.test(style) && /\.brand-de,\.topbar \.streak\{font-family:'Kopf'/.test(style), 'Logo und Zahl benutzen die eingebettete Schrift (nichts rückt nach)');

console.log(fehler ? '\n' + fehler + ' FEHLER' : '\nalles in Ordnung');
process.exit(fehler ? 1 : 0);
