/* Baut die Bündel der vier Stimmen für den Vokabeltrainer (30.11.2026).
   Elias, 26.11.2026: „kannst du die gebündelten stimmen auch in mein vokabeltrainer arabisch rein machen
   jetzt schon? oder geht nicht?“

   Quellen je Stimme und Text, in dieser Reihenfolge:
   1. eine eigene Aufnahme des Vokabeltrainers: ton/neu/<stimme>/<Schlüssel>.mp3 (für Texte, die Talib nicht hat;
      entstehen erst auf Elias' Wort, siehe werkzeuge/stimme/LIESMICH.md);
   2. die fertige, geprüfte Aufnahme aus Talib: G:\1. Workspace\Arabisch-App\ton\app\<stimme>\ (nur GELESEN —
      Talib wird von hier aus nie verändert). Dort ist der Ersatz bei einer fehlerhaften Aufnahme (andere Stimme
      desselben Geschlechts, dann eine dritte) schon entschieden.
   Gleicher Text = gleicher Schlüssel in beiden Apps (werkzeuge/stimme/ton-schluessel.mjs).

   Ergebnis: ton/app/<stimme>/b001.mp3 … (BUENDEL Aufnahmen hintereinander, in der Reihenfolge der Texte),
   ton/app/<stimme>/verzeichnis.json { Schlüssel: [Bündel, Anfang, Länge] } und ton/app/stimmen.json. Eine Aufnahme
   bleibt Byte für Byte dieselbe Datei; das Werkzeug liest nach dem Schreiben jede wieder heraus und vergleicht.
   Gebündelt wird, weil Cloudflare Pages kostenlos 20.000 Dateien erlaubt.
   ⚠️ ton/ steht nicht in Git (zu groß); veroeffentlichen.mjs nimmt genau die Dateien aus den Verzeichnissen mit.

     node werkzeuge/stimme/buendeln.mjs            zählt nur (was käme woher)
     node werkzeuge/stimme/buendeln.mjs --schreiben

   ⛔ Seit dem 26.12.2026 entsteht alles zuerst in ton/app.neu und wird erst nach der Gegenprobe getauscht. Hat eine
   Stimme danach deutlich weniger Aufnahmen als jetzt, wird nichts geschrieben. Anlass: In Talib waren die vier Stimmen
   an diesem Tag 80 Minuten weg; ein Bündeln hier hätte in der Zeit fast alle Aufnahmen verloren, ohne Meldung.
   Absichtlich weniger: --weniger.
*/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { sammleTexte, WURZEL } from './texte-sammeln.mjs';

export const VIER = [
  { id: 'alnilam', name: 'Alnilam', geschlecht: 'm' },
  { id: 'sadaltager', name: 'Sadaltager', geschlecht: 'm' },
  { id: 'autonoe', name: 'Autonoe', geschlecht: 'w' },
  { id: 'leda', name: 'Leda', geschlecht: 'w' },
];
const BUENDEL = 40;
const TALIB = path.resolve(WURZEL, '..', 'Arabisch-App', 'ton', 'app');
const ZIEL = path.join(WURZEL, 'ton', 'app');
const NEU = path.join(WURZEL, 'ton', 'neu');
const SCHREIBEN = process.argv.includes('--schreiben');

const { woerter, saetze } = sammleTexte();
const texte = [...woerter.keys(), ...saetze.keys().filter(k => !woerter.has(k))];

/* Talib-Bündel lesen: je Datei einmal. */
const talibDatei = new Map();
function ausTalib(stimme, e){
  const datei = path.join(TALIB, stimme, 'b' + String(e[0]).padStart(3, '0') + '.mp3');
  if (!talibDatei.has(datei)) talibDatei.set(datei, fs.readFileSync(datei));
  return talibDatei.get(datei).subarray(e[1], e[1] + e[2]);
}

const bericht = {};
const stimmen = [];
const fingerabdruck = crypto.createHash('sha256');
for (const st of VIER){
  const talibVerz = fs.existsSync(path.join(TALIB, st.id, 'verzeichnis.json'))
    ? JSON.parse(fs.readFileSync(path.join(TALIB, st.id, 'verzeichnis.json'), 'utf8')) : {};
  const stuecke = [];
  let eigen = 0, talib = 0, ohne = 0;
  for (const k of texte){
    const neu = path.join(NEU, st.id, k + '.mp3');
    if (fs.existsSync(neu)){ stuecke.push([k, fs.readFileSync(neu)]); eigen++; continue; }
    if (talibVerz[k]){ stuecke.push([k, Buffer.from(ausTalib(st.id, talibVerz[k]))]); talib++; continue; }
    ohne++;
  }
  talibDatei.clear();
  bericht[st.id] = { eigen, talib, ohne, buendel: Math.ceil(stuecke.length / BUENDEL),
    mb: +(stuecke.reduce((a, [, b]) => a + b.length, 0) / 1e6).toFixed(1) };
  for (const [k, b] of stuecke){ fingerabdruck.update(st.id + k); fingerabdruck.update(b); }
  stimmen.push({ st, stuecke });
}
const stand = fingerabdruck.digest('hex').slice(0, 12);
console.log(JSON.stringify({ texte: texte.length, woerter: woerter.size, saetze: saetze.size, stand, bericht }, null, 1));

const NEUBAU = ZIEL + '.neu', ALT = ZIEL + '.alt';
if (SCHREIBEN){
  /* Abgebrochener Tausch: der alte Stand liegt noch in ton/app.alt und kommt zurück. */
  if (!fs.existsSync(ZIEL) && fs.existsSync(ALT)) fs.renameSync(ALT, ZIEL);
  for (const { st, stuecke } of stimmen){
    const jetzt = path.join(ZIEL, st.id, 'verzeichnis.json');
    const vorher = fs.existsSync(jetzt) ? Object.keys(JSON.parse(fs.readFileSync(jetzt, 'utf8'))).length : 0;
    if ((!stuecke.length || stuecke.length < vorher * 0.9) && !process.argv.includes('--weniger')){
      console.error('⛔ ' + st.id + ': nur ' + stuecke.length + ' Aufnahmen, jetzt sind es ' + vorher + '. Nichts geschrieben. Fehlen die Stimmen in Talib (Arabisch-App/ton/app)?');
      process.exit(1);
    }
  }
  fs.rmSync(NEUBAU, { recursive: true, force: true });
  for (const { st, stuecke } of stimmen){
    const ordner = path.join(NEUBAU, st.id);
    fs.mkdirSync(ordner, { recursive: true });
    const verz = {};
    for (let i = 0; i * BUENDEL < stuecke.length; i++){
      const teil = stuecke.slice(i * BUENDEL, (i + 1) * BUENDEL);
      let anfang = 0;
      for (const [k, b] of teil){ verz[k] = [i + 1, anfang, b.length]; anfang += b.length; }
      fs.writeFileSync(path.join(ordner, 'b' + String(i + 1).padStart(3, '0') + '.mp3'), Buffer.concat(teil.map(([, b]) => b)));
    }
    fs.writeFileSync(path.join(ordner, 'verzeichnis.json'), JSON.stringify(verz));
    /* Gegenprobe: jede Aufnahme wieder herausschneiden und vergleichen. */
    const gelesen = new Map();
    let falsch = 0;
    for (const [k, b] of stuecke){
      const e = verz[k];
      const d = path.join(ordner, 'b' + String(e[0]).padStart(3, '0') + '.mp3');
      if (!gelesen.has(d)) gelesen.set(d, fs.readFileSync(d));
      if (!gelesen.get(d).subarray(e[1], e[1] + e[2]).equals(b)) falsch++;
    }
    if (falsch){ console.error(st.id + ': ' + falsch + ' Aufnahmen weichen nach dem Schreiben ab'); process.exit(1); }
  }
  fs.writeFileSync(path.join(NEUBAU, 'stimmen.json'), JSON.stringify({ stand, buendel: BUENDEL, stimmen: VIER }));
  fs.rmSync(ALT, { recursive: true, force: true });
  if (fs.existsSync(ZIEL)) fs.renameSync(ZIEL, ALT);
  fs.renameSync(NEUBAU, ZIEL);
  fs.rmSync(ALT, { recursive: true, force: true });
  console.log('geschrieben: ton/app (Gegenprobe Byte für Byte: 0 Abweichungen)');
}
