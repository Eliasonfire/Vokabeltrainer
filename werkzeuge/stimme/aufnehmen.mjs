/* Nimmt die Texte des Vokabeltrainers auf, die Talib nicht hat (01.12.2026).
   Elias (über die Talib-Sitzung, 01.12.2026): „gib auch vokabeltrainer die stimmen für die neuen vokabeln falls
   vokabeltrainer sie noch nicht hat.“ Auf die Frage, ob die übrigen Texte neu aufgenommen werden: „hat talib
   nicht bereits jene texte aufgenommen? wenn nicht dann lass sei aufnehmen“ (gemessen: Talib hat keinen davon).
   Bedingung: kostenlos. Kommt die Rechnung über die freie Million Zeichen im Monat, erst Elias fragen.

   ⛔ Talib (G:\1. Workspace\Arabisch-App) wird nur GELESEN: von dort kommen die geprüften Bausteine
   sprich/schluessel (werkzeuge/stimme/aufnehmen.mjs), pruefeAussprache (aussprache.mjs) und das Hören
   (laute.py, Python-Umgebung %USERPROFILE%\.talib\laut-venv). Geschrieben wird nur hier unter ton/.
   ⛔ Den Schlüssel in %USERPROFILE%\.talib\ legt Elias selbst an; ausgegeben wird er nie.

   Elias' Regeln aus Talib (stimmen-fertig.mjs), hier genauso:
   - dieselbe Stimme bis zu zweimal neu fragen, wenn die Prüfung einen Fehler findet (höchstens drei Fassungen);
   - sonst die richtige Fassung der anderen Stimme desselben Geschlechts;
   - sonst die dritte Stimme desselben Geschlechts (Fenrir m, Aoede w; Elias: „Aoede w & Fenrir m dritte stimme
     nimm“), auch wenn ihre Fassung die Prüfung nicht besteht;
   - sonst keine Aufnahme: die App spricht den Text mit der Gerätestimme („zur not“).

   Rohfassungen: ton/roh/<stimme>/<Schlüssel>[~2|~3].mp3, gehört in ton/roh/laute.tsv.
   Ergebnis: ton/neu/<stimme>/<Schlüssel>.mp3 (die gewählte Fassung, Byte für Byte), Bericht ton/roh/bericht.json.
   Danach: node werkzeuge/stimme/buendeln.mjs --schreiben, dann ausliefern.

   Zeichen: jede Anfrage wird VOR dem Abschicken gegen GRENZE gezählt und in ton/roh/verbrauch.json festgehalten
   (je Monat). Die Grenze ist das, was dieses Werkzeug im Monat höchstens verbrauchen darf: im Dezember 2026
   frei 1.000.000, davon laut Talib-Sitzung am 01.12.2026 schon 705.475 verbraucht, dazu ein Rand von 20.000 für
   Talib; ab Januar 2027 MONATS_GRENZE. Exitcode 3 = angehalten (Grenze oder zehn Fehler).
   Monatlich ruft es werkzeuge/stimme/monatsaufnahme.mjs auf (Windows-Aufgabe, siehe dort).

     node werkzeuge/stimme/aufnehmen.mjs                   zählt nur (nichts wird abgeschickt)
     node werkzeuge/stimme/aufnehmen.mjs --aufnehmen       nimmt auf, hört, prüft, wählt
     node werkzeuge/stimme/aufnehmen.mjs --aufnehmen --max=8   nur die ersten 8 Texte (Probe)
     node werkzeuge/stimme/aufnehmen.mjs --waehlen         nur hören, prüfen, wählen (ohne Abruf)
*/
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { sammleTexte, WURZEL } from './texte-sammeln.mjs';

const TALIB = path.resolve(WURZEL, '..', 'Arabisch-App');
const T = (p) => pathToFileURL(path.join(TALIB, 'werkzeuge', 'stimme', p)).href;
const { schluessel, schreibe, ende } = await import(T('aufnehmen.mjs'));
/* ⛔ NICHT Talibs sprich(): seit Talib c5e7ab5 (01.12.2026) bucht es jede Google-Anfrage in Talibs ton/verbrauch.json
   und zählt sie gegen Talibs Grenze — dieses Werkzeug schriebe damit in Talib, und der Vokabeltrainer verbrauchte
   Talibs Anteil. Darum hier dieselbe Anfrage (Google Chirp 3 HD, wie Talib), gebucht nur in ton/roh/verbrauch.json. */
const warte = (ms) => new Promise(f => setTimeout(f, ms));
async function sprich(text, stimme, key){
  text = text.replace(/\s*\|\s*/g, '، ');          // zwei Formen einer Mehrzahl: mit kurzer Pause gesprochen (wie Talib)
  for (let versuch = 1; ; versuch++){
    const antwort = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Goog-Api-Key': key },
      body: JSON.stringify({ input: { text }, voice: { languageCode: 'ar-XA', name: 'ar-XA-Chirp3-HD-' + stimme }, audioConfig: { audioEncoding: 'MP3' } }),
    });
    if (antwort.ok){
      const mp3 = Buffer.from((await antwort.json()).audioContent || '', 'base64');
      if (mp3.length < 500) throw new Error('Antwort ohne Ton (' + mp3.length + ' Byte)');
      return mp3;
    }
    const grund = (await antwort.text()).slice(0, 300);
    if ((antwort.status === 429 || antwort.status >= 500) && versuch < 6){ await warte(2000 * versuch * versuch); continue; }
    throw new Error('Google antwortet ' + antwort.status + ': ' + grund);
  }
}
const { pruefeAussprache } = await import(T('aussprache.mjs'));

const ARG = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
/* Je Monat. Dezember 2026: der Rest neben Talibs gemessenem Verbrauch. Ab Januar 2027 gehören dem Vokabeltrainer
   höchstens MONATS_GRENZE Zeichen, der Rest der freien Million Talib (Festlegung von Claude, 01.12.2026, der
   Talib-Sitzung mitgeteilt; ein Monat braucht hier nur neue Sätze und Karten, also wenige tausend Zeichen). */
const MONAT = new Date().toISOString().slice(0, 7);
const MONATS_GRENZE = 30_000;
const GRENZE = MONAT === '2026-12' ? 1_000_000 - 705_475 - 20_000 : MONATS_GRENZE;
const FASSUNGEN = 3;
const VIER = [
  { id: 'alnilam', name: 'Alnilam', g: 'm' }, { id: 'sadaltager', name: 'Sadaltager', g: 'm' },
  { id: 'autonoe', name: 'Autonoe', g: 'w' }, { id: 'leda', name: 'Leda', g: 'w' },
];
const DRITTE = { m: { id: 'fenrir', name: 'Fenrir', g: 'm' }, w: { id: 'aoede', name: 'Aoede', g: 'w' } };
const ROH = path.join(WURZEL, 'ton', 'roh');
const NEU = path.join(WURZEL, 'ton', 'neu');
const TABELLE = path.join(ROH, 'laute.tsv');
const VERBRAUCH = path.join(ROH, 'verbrauch.json');
const PY = path.join(os.homedir(), '.talib', 'laut-venv', 'Scripts', 'python.exe');
const fassung = (st, s, n) => path.join(ROH, st.id, s + (n > 1 ? '~' + n : '') + '.mp3');

/* Welche Texte fehlen: weder eigene Aufnahme (ton/neu) noch Talib-Aufnahme, je Stimme. */
const { woerter, saetze } = sammleTexte();
const texte = new Map([...woerter, ...[...saetze].filter(([k]) => !woerter.has(k))]);
const fehlt = new Set();
for (const st of VIER){
  const v = path.join(TALIB, 'ton', 'app', st.id, 'verzeichnis.json');
  const talib = fs.existsSync(v) ? JSON.parse(fs.readFileSync(v, 'utf8')) : {};
  for (const k of texte.keys()) if (!talib[k]) fehlt.add(k);
}
let liste = [...fehlt];
if (ARG.max) liste = liste.slice(0, Number(ARG.max));
const zeichen = (k) => texte.get(k).text.length;
console.log(`${texte.size} Texte, ohne Talib-Aufnahme ${fehlt.size}; jetzt ${liste.length} (${liste.reduce((a, k) => a + zeichen(k), 0)} Zeichen je Stimme)`);

fs.mkdirSync(ROH, { recursive: true });
let verbrauch = fs.existsSync(VERBRAUCH) ? JSON.parse(fs.readFileSync(VERBRAUCH, 'utf8')) : null;
if (!verbrauch || verbrauch.monat !== MONAT) verbrauch = { zeichen: 0, anfragen: 0, monat: MONAT };   // neuer Monat, neues Kontingent
console.log(`verbraucht von diesem Werkzeug: ${verbrauch.zeichen} von höchstens ${GRENZE} Zeichen`);
if (!ARG.aufnehmen && !ARG.waehlen){ await ende(0); }

/* Eine Runde Aufträge [stimme, schlüssel, fassung] abarbeiten, drei gleichzeitig. Hält vor der Grenze an. */
let angehalten = false;
async function runde(auftraege, titel){
  const summe = auftraege.reduce((a, [, k]) => a + zeichen(k), 0);
  console.log(`${titel}: ${auftraege.length} Aufnahmen, ${summe} Zeichen`);
  const key = schluessel('google');
  let i = 0, fehler = 0, fertig = 0;
  const arbeiter = async () => {
    while (i < auftraege.length && !angehalten){
      const [st, k, n] = auftraege[i++];
      if (verbrauch.zeichen + zeichen(k) > GRENZE){ angehalten = true; break; }
      verbrauch.zeichen += zeichen(k); verbrauch.anfragen++;
      try { schreibe(fassung(st, k, n), await sprich(texte.get(k).text, st.name, key)); fertig++; }
      catch (e){ console.error('✗ ' + st.name + ' ' + k + ': ' + e.message); if (++fehler >= 10){ angehalten = true; console.error('⛔ zehn Fehler, Abbruch'); } }
      if (fertig % 200 === 0 && fertig) fs.writeFileSync(VERBRAUCH, JSON.stringify(verbrauch) + '\n');
    }
  };
  await Promise.all([arbeiter(), arbeiter(), arbeiter()]);
  fs.writeFileSync(VERBRAUCH, JSON.stringify(verbrauch) + '\n');
  console.log(`  fertig ${fertig}, Fehler ${fehler}, verbraucht jetzt ${verbrauch.zeichen}`);
  if (angehalten) console.error('⛔ ANGEHALTEN — die Zeichengrenze oder zu viele Fehler. Nichts weiter abgeschickt; erst Elias fragen.');
}

function hoeren(){
  const dateien = [];
  for (const st of [...VIER, ...Object.values(DRITTE)]) for (const k of liste) for (let n = 1; n <= FASSUNGEN; n++){
    const p = fassung(st, k, n); if (fs.existsSync(p)) dateien.push(p);
  }
  const l = path.join(ROH, 'laute-liste.txt');
  fs.writeFileSync(l, dateien.join('\n') + '\n');
  const r = spawnSync(PY, [path.join(TALIB, 'werkzeuge', 'stimme', 'laute.py'), l, TABELLE],
    { stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0){ console.error('⛔ laute.py endete mit ' + r.status); process.exit(1); }
  const laute = new Map();
  for (const z of fs.readFileSync(TABELLE, 'utf8').split('\n')){
    const [p, groesse, la] = z.split('\t');
    if (p && fs.existsSync(p) && String(fs.statSync(p).size) === groesse) laute.set(p, la ?? '');
  }
  return laute;
}
function lage(st, k, laute){
  const fassungen = [];
  for (let n = 1; n <= FASSUNGEN; n++){
    const p = fassung(st, k, n);
    if (!fs.existsSync(p)) continue;
    const la = laute.get(p);
    fassungen.push({ n, p, ...(la !== undefined ? pruefeAussprache(texte.get(k).text, la) : { befunde: ['nicht gehört'] }) });
  }
  return { fassungen, gut: fassungen.find(f => !f.befunde.length) || null };
}

if (ARG.aufnehmen){
  await runde(VIER.flatMap(st => liste.filter(k => !fs.existsSync(fassung(st, k, 1))).map(k => [st, k, 1])), 'Runde 1 (vier Stimmen)');
  for (let n = 2; n <= FASSUNGEN && !angehalten; n++){
    const laute = hoeren();
    const auftraege = [];
    for (const st of VIER) for (const k of liste){
      const e = lage(st, k, laute);
      if (!e.gut && e.fassungen.length && e.fassungen.length < n) auftraege.push([st, k, n]);
    }
    if (!auftraege.length) break;
    await runde(auftraege, `Runde ${n} (neu fragen, wo die Prüfung einen Fehler fand)`);
  }
  if (!angehalten){
    const laute = hoeren();
    const auftraege = [];
    for (const g of ['m', 'w']) for (const k of liste){
      if (VIER.filter(st => st.g === g).some(st => lage(st, k, laute).gut)) continue;
      if (!fs.existsSync(fassung(DRITTE[g], k, 1))) auftraege.push([DRITTE[g], k, 1]);
    }
    if (auftraege.length) await runde(auftraege, 'Dritte Stimme (beide Stimmen eines Geschlechts fehlerhaft)');
  }
}

/* Wählen und nach ton/neu legen */
const laute = hoeren();
const zahl = {}, geraet = [];
for (const st of VIER){
  zahl[st.name] = { eigene: 0, neuGefragt: 0, andere: 0, dritte: 0, geraet: 0, ohneAufnahme: 0 };
  const partner = VIER.find(v => v.g === st.g && v !== st);
  for (const k of liste){
    const e = lage(st, k, laute);
    if (!e.fassungen.length){ zahl[st.name].ohneAufnahme++; continue; }
    let q = null;
    if (e.gut){ q = e.gut; zahl[st.name][e.gut.n === 1 ? 'eigene' : 'neuGefragt']++; }
    else if (lage(partner, k, laute).gut){ q = lage(partner, k, laute).gut; zahl[st.name].andere++; }
    else { const d = lage(DRITTE[st.g], k, laute); if (d.gut || d.fassungen[0]){ q = d.gut || d.fassungen[0]; zahl[st.name].dritte++; } }
    const ziel = path.join(NEU, st.id, k + '.mp3');
    if (!q){ zahl[st.name].geraet++; geraet.push({ stimme: st.name, schluessel: k, text: texte.get(k).text, befunde: e.fassungen.map(f => f.befunde.join('+') || 'ok') });
      if (fs.existsSync(ziel)) fs.rmSync(ziel); continue; }
    const b = fs.readFileSync(q.p);
    if (!fs.existsSync(ziel) || !fs.readFileSync(ziel).equals(b)) schreibe(ziel, b);
  }
}
console.log('\nJe Stimme:');
for (const [n, z] of Object.entries(zahl)) console.log(`  ${n.padEnd(11)} richtig ${z.eigene} · nach Neufragen ${z.neuGefragt} · andere Stimme ${z.andere} · dritte ${z.dritte} · Gerätestimme ${z.geraet} · noch nicht aufgenommen ${z.ohneAufnahme}`);
fs.writeFileSync(path.join(ROH, 'bericht.json'), JSON.stringify({ stand: new Date().toISOString(), verbrauch, zahl, geraet }, null, 1) + '\n');
console.log(`ton/roh/bericht.json geschrieben; verbraucht ${verbrauch.zeichen} Zeichen`);
await ende(angehalten ? 3 : 0);
