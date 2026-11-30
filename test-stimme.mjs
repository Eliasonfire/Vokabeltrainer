/* Eigene Stimmen im Vokabeltrainer (30.11.2026, aus Talib übernommen). Prüft:
   1. tonText/tonSchluessel in js/sprachausgabe.js rechnen wie werkzeuge/stimme/ton-schluessel.mjs (sonst findet
      die App keine Aufnahme) — und wie Talib (sonst passen die übernommenen Aufnahmen nicht).
   2. sw.js löscht den Speicher 'vt-ton' beim Wechsel der Fassung nicht und fasst ton/ nicht an.
   3. speakArabic nimmt bei der Probe („Arabisch testen“) nie die Aufnahme; gehSprich fällt auf die Gerätestimme zurück.
   4. Liegen Bündel in ton/app: jedes Verzeichnis zeigt auf vorhandene Bytes eines vorhandenen Bündels.
   Störprobe: node test-stimme.mjs <verdorbene Kopie von js/sprachausgabe.js> muss rot werden.
     node test-stimme.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tonSchluessel, tonText } from './werkzeuge/stimme/ton-schluessel.mjs';

const WURZEL = path.dirname(fileURLToPath(import.meta.url));
const lies = (d) => fs.readFileSync(path.join(WURZEL, d), 'utf8');
const SA = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : lies('js/sprachausgabe.js');
let rot = 0, gruen = 0;
const pruefe = (ok, was) => { if (ok) gruen++; else { rot++; console.log('ROT  ' + was); } };

function stueck(quelle, name){
  const a = quelle.indexOf('function ' + name + '(');
  if (a < 0) return null;
  let i = quelle.indexOf('{', a), t = 0;
  for (; i < quelle.length; i++){ if (quelle[i] === '{') t++; else if (quelle[i] === '}' && --t === 0) break; }
  return quelle.slice(a, i + 1);
}
// 1
const app = new Function(stueck(SA, 'tonText') + '\n' + stueck(SA, 'tonSchluessel') + '\nreturn { tonText, tonSchluessel };')();
const proben = ['بَيْتٌ', '  هَذَا   بَيْتٌ جَمِيلٌ.  ', 'مَدْرَسَةٌ'.normalize('NFD'), 'ـ', 'a b'];
for (const p of proben) pruefe(app.tonSchluessel(app.tonText(p)) === tonSchluessel(tonText(p)), '1: Schlüssel weicht ab für ' + JSON.stringify(p));
const talib = path.resolve(WURZEL, '..', 'Arabisch-App', 'werkzeuge', 'stimme', 'ton-schluessel.mjs');
if (fs.existsSync(talib)){
  const t = await import('file:///' + talib.replace(/\\/g, '/'));
  for (const p of proben) pruefe(t.tonSchluessel(t.tonText(p)) === tonSchluessel(tonText(p)), '1: Talib rechnet anders für ' + JSON.stringify(p));
}
// 2
const sw = lies('sw.js');
pruefe(/k!==CACHE_NAME && k!=='vt-ton'/.test(sw), "2: sw.js löscht 'vt-ton' beim Wechsel der Fassung");
pruefe(/if \(\/\\\/ton\\\/\/\.test\(new URL\(e\.request\.url\)\.pathname\)\) return;/.test(sw), '2: sw.js lässt ton/ nicht vorbei');
pruefe(SA.includes("const TON_SPEICHER = 'vt-ton';"), "2: Speichername in js/sprachausgabe.js ist nicht 'vt-ton'");
// 3
const sp = stueck(SA, 'speakArabic') || '';
pruefe(/if \(probe !== true && !zweiterVersuch && !speakArabic\._geraet && typeof tonAdresse === 'function'\)\{\s*if \(tonAdresse\(text\)\)/.test(sp), '3: speakArabic fragt nicht zuerst nach der Aufnahme oder nimmt sie auch bei der Probe');
pruefe(!/localStorage/.test(stueck(SA, 'tonGewaehlt') || 'localStorage') && /SETTINGS\.tonStimme/.test(stueck(SA, 'tonGewaehlt') || ''), '3: die Wahl steht nicht in SETTINGS.tonStimme (Abgleich, Sicherung)');
pruefe(/speakArabic\._geraet = true;\s*try \{ speakArabic\(text, probe, tempo\); \}/.test(sp), '3: speakArabic fällt nicht auf die Gerätestimme zurück');
const hoeren = lies('js/hoeren.js');
const geh = stueck(hoeren, 'gehSprich') || '';
pruefe(/if \(!ok\)\{ clearTimeout\(uhr\); gehSprichGeraet\(text, sprache\)\.then\(fertig\); \}/.test(geh), '3: gehSprich fällt nicht auf die Gerätestimme zurück');
// 4
const ton = path.join(WURZEL, 'ton', 'app', 'stimmen.json');
const tonAn = fs.existsSync(ton) && JSON.parse(fs.readFileSync(ton, 'utf8')).stimmen.length > 0;
if (!tonAn) console.log('(Stimmen aus: ton/app/stimmen.json fehlt oder nennt keine Stimme — Abschnitt 4 übersprungen)');
if (tonAn){
  const st = JSON.parse(fs.readFileSync(ton, 'utf8'));
  pruefe(st.stimmen.map(s => s.id).join() === 'alnilam,sadaltager,autonoe,leda', '4: stimmen.json nennt nicht die vier Stimmen');
  for (const s of st.stimmen){
    const v = JSON.parse(fs.readFileSync(path.join(WURZEL, 'ton', 'app', s.id, 'verzeichnis.json'), 'utf8'));
    const groesse = new Map();
    let falsch = 0;
    for (const [k, e] of Object.entries(v)){
      const d = path.join(WURZEL, 'ton', 'app', s.id, 'b' + String(e[0]).padStart(3, '0') + '.mp3');
      if (!groesse.has(d)) groesse.set(d, fs.existsSync(d) ? fs.statSync(d).size : -1);
      if (e[1] + e[2] > groesse.get(d)) falsch++;
    }
    pruefe(falsch === 0, '4: ' + s.id + ': ' + falsch + ' Einträge zeigen über ihr Bündel hinaus');
  }
}
console.log(`${gruen} grün, ${rot} rot`);
process.exit(rot ? 1 : 0);
