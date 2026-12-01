/* Prüft am Monatsende, ob jeder Text des Vokabeltrainers eine Aufnahme hat, und lässt das Fehlende aufnehmen
   (01.12.2026). Läuft als Windows-Aufgabe „Vokabeltrainer Stimmen (monatlich)“ (Automation\register-tasks.ps1),
   ohne KI.

   Elias, 01.12.2026, zu „Später neue Texte … brauchen eine eigene Aufnahme“: „einmal am ende des monats soll das
   aufgenommen werden. ein prüfer soll das kontrollieren und beauftragen“.

   Ablauf:
   1. Zählen (buendeln.mjs ohne Schalter): Texte je Stimme ohne Aufnahme, und ob die Bündel noch dem Stand
      entsprechen (Talib kann inzwischen Texte aufgenommen haben, die der Vokabeltrainer übernimmt).
      Nichts zu tun → Ende, nur ins Protokoll.
   2. Fehlt eine Aufnahme: aufnehmen.mjs --aufnehmen (Elias' Regeln aus Talib; hält an der Monatsgrenze an,
      Exitcode 3 → Befund).
   3. buendeln.mjs --schreiben, dann validate.js, pruefe-hoer-ton.mjs, test-ton-sofort.mjs. Rot → Befund, nicht
      hochladen.
   4. Hochladen (veroeffentlichen.mjs --mit-daten, dann pruefe-ausgeliefert.mjs) — nur, wenn an keiner Datei in
      Git etwas offen ist; sonst ginge halbe Arbeit mit hinaus. Dann Befund statt Hochladen.
      Kein Commit nötig: ton/ steht nicht in Git, und die App lädt neue Bündel über den Stand in
      ton/app/stimmen.json (js/sprachausgabe.js), ohne neue CACHE_NAME.
   Befunde gehen über Automation\melde-aufgabe.mjs in die Warteschlange, nicht an Elias.
   Seine eigenen Wörter kommen aus data/eigene-woerter.json; die schreibt die Wartung (Mi/So) aus dem Abgleich.

     node werkzeuge/stimme/monatsaufnahme.mjs            ganzer Lauf
     node werkzeuge/stimme/monatsaufnahme.mjs --trocken  nur zählen und sagen, was zu tun wäre
*/
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LOG = path.resolve(W, '..', 'Automation', 'logs', 'vokabeltrainer-stimmen.log');
const MELDE = path.resolve(W, '..', 'Automation', 'melde-aufgabe.mjs');
const ROUTINE = 'vokabeltrainer-stimmen';
const TROCKEN = process.argv.includes('--trocken');

function log(t){
  const z = new Date().toLocaleString('de-DE') + '  ' + t;
  console.log(z);
  try { fs.mkdirSync(path.dirname(LOG), { recursive: true }); fs.appendFileSync(LOG, z + '\n'); } catch (e){ /* Protokoll ist Beigabe */ }
}
function lauf(datei, args = [], zeit = 3 * 3600 * 1000){
  const r = spawnSync(process.execPath, [datei, ...args], { cwd: W, encoding: 'utf8', timeout: zeit, maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status, text: (r.stdout || '') + (r.stderr || '') };
}
function melden(bewertung, grund){
  log('MELDUNG ' + bewertung + ': ' + grund);
  if (TROCKEN) return;
  spawnSync(process.execPath, [MELDE, '--routine', ROUTINE, '--bewertung', bewertung, '--grund', grund, '--log', LOG], { encoding: 'utf8' });
}
function zaehlen(){
  const r = lauf('werkzeuge/stimme/buendeln.mjs', [], 20 * 60 * 1000);
  const j = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1));
  const ohne = Math.max(...Object.values(j.bericht).map(b => b.ohne));
  /* ⛔ Verglichen wird mit dem AUSGELIEFERTEN Stand, nicht mit ton/app/stimmen.json. Erster echter Lauf
     (01.12.2026, 23:19): gebündelt, Hochladen scheiterte — danach hieß es „Bündel aktuell“, und der nächste
     Monat hätte nie nachgeladen. */
  let stand = null;
  try { stand = JSON.parse(fs.readFileSync(AUSGELIEFERT, 'utf8')).stand; } catch (e){ /* noch nie über diesen Weg ausgeliefert */ }
  return { ohne, neuerStand: j.stand !== stand, stand: j.stand, texte: j.texte };
}
const AUSGELIEFERT = path.join(W, 'ton', 'roh', 'ausgeliefert.json');
const schwanz = (t) => String(t || '').trim().split('\n').slice(-12).join(' ⏎ ').slice(0, 1500);

try {
  const vorher = zaehlen();
  log(`Gezählt: ${vorher.texte} Texte, ohne Aufnahme (höchstens je Stimme) ${vorher.ohne}, Bündel ${vorher.neuerStand ? 'NICHT aktuell' : 'aktuell'}`);
  if (!vorher.ohne && !vorher.neuerStand){ log('Nichts zu tun.'); process.exit(0); }
  if (TROCKEN){ log('TROCKEN: würde ' + (vorher.ohne ? 'aufnehmen, ' : '') + 'bündeln, prüfen und hochladen.'); process.exit(0); }

  if (vorher.ohne){
    const a = lauf('werkzeuge/stimme/aufnehmen.mjs', ['--aufnehmen']);
    log('aufnehmen.mjs Exit ' + a.code + ': ' + (a.text.match(/verbraucht \d+ Zeichen/) || ['?'])[0]);
    if (a.code === 3) melden('ACHTUNG', 'Vokabeltrainer-Stimmen: Monatsgrenze erreicht oder zu viele Fehler, nicht alles aufgenommen (Protokoll). Mehr Zeichen nur auf Elias\' Wort.');
    else if (a.code !== 0){ log(schwanz(a.text)); melden('FEHLER', 'Vokabeltrainer-Stimmen: aufnehmen.mjs endete mit ' + a.code); process.exit(1); }
  }
  const b = lauf('werkzeuge/stimme/buendeln.mjs', ['--schreiben'], 30 * 60 * 1000);
  if (b.code !== 0 || !/0 Abweichungen/.test(b.text)){ melden('FEHLER', 'Vokabeltrainer-Stimmen: buendeln.mjs rot (Exit ' + b.code + ')'); process.exit(1); }
  for (const p of ['validate.js', 'werkzeuge/pruefe-hoer-ton.mjs', 'test-ton-sofort.mjs']){
    const r = lauf(p, [], 20 * 60 * 1000);
    if (r.code !== 0){ melden('FEHLER', 'Vokabeltrainer-Stimmen: ' + p + ' rot nach dem Bündeln, nicht hochgeladen'); process.exit(1); }
  }
  const nachher = zaehlen();
  log(`Gebündelt: ohne Aufnahme ${nachher.ohne}`);

  const offen = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: W, encoding: 'utf8' });
  if (offen.status !== 0 || offen.stdout.trim()){
    melden('ACHTUNG', 'Vokabeltrainer-Stimmen: neu gebündelt, aber NICHT hochgeladen, weil in Git Dateien offen sind (halbe Arbeit ginge mit). Nach dem Commit: node werkzeuge/veroeffentlichen.mjs --mit-daten');
    process.exit(0);
  }
  /* Ein zweiter Versuch: am 01.12.2026 scheiterte der erste Upload, derselbe Befehl lief gleich danach durch. */
  let v = lauf('werkzeuge/veroeffentlichen.mjs', ['--mit-daten']);
  if (v.code !== 0){ log('veroeffentlichen.mjs Exit ' + v.code + ', zweiter Versuch: ' + schwanz(v.text)); v = lauf('werkzeuge/veroeffentlichen.mjs', ['--mit-daten']); }
  if (v.code !== 0){ log(schwanz(v.text)); melden('FEHLER', 'Vokabeltrainer-Stimmen: veroeffentlichen.mjs endete zweimal mit ' + v.code + ' (Ausgabe im Protokoll)'); process.exit(1); }
  const g = lauf('werkzeuge/pruefe-ausgeliefert.mjs', [], 20 * 60 * 1000);
  if (g.code !== 0){ log(schwanz(g.text)); melden('FEHLER', 'Vokabeltrainer-Stimmen: hochgeladen, aber pruefe-ausgeliefert.mjs rot'); process.exit(1); }
  fs.writeFileSync(AUSGELIEFERT, JSON.stringify({ stand: nachher.stand, zeit: new Date().toISOString() }) + '\n');
  log('Hochgeladen und geprüft (Stand ' + nachher.stand + ').' + (nachher.ohne ? ' Noch ohne Aufnahme: ' + nachher.ohne : ''));
  process.exit(0);
} catch (e){
  melden('FEHLER', 'Vokabeltrainer-Stimmen: Lauf abgestürzt: ' + String(e && e.message || e).slice(0, 200));
  process.exit(1);
}
