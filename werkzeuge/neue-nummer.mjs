/* neue-nummer.mjs — Sperre beim Hochladen: Hat sich eine Datei geändert, braucht CACHE_NAME in sw.js eine neue Nummer.
   Seit 26.12.2026 öffnet die App sofort aus dem Vorrat auf dem Gerät (sw.js, SOFORT; Elias: „das ist richtig dringend“).
   Ohne neue Nummer käme eine Änderung deshalb auf keinem Gerät mehr an, und niemand würde es merken.
   Verglichen wird mit .hochgeladen-nummer.json: je Datei der Fingerabdruck beim letzten Upload.
   Störprobe: node werkzeuge/neue-nummer.mjs */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const BELEG = '.hochgeladen-nummer.json';
function stand(wurzel, namen){
  const nummer = (fs.readFileSync(path.join(wurzel, 'sw.js'), 'utf8').match(/const\s+CACHE_NAME\s*=\s*['"]([^'"]+)['"]/) || [])[1];
  const drucke = {};
  /* functions/ läuft auf dem Server und liegt nie im Vorrat. */
  for (const rel of [...namen].sort()) if (!rel.startsWith('functions/') && !rel.startsWith('_'))
    drucke[rel] = createHash('sha256').update(fs.readFileSync(path.join(wurzel, rel))).digest('hex').slice(0, 16);
  return { nummer, drucke };
}
/* Liefert den Grund der Ablehnung oder '' */
export function nummerFehlt(wurzel, namen){
  const f = path.join(wurzel, BELEG), jetzt = stand(wurzel, namen);
  if (!jetzt.nummer) return 'CACHE_NAME steht nicht in sw.js';
  if (!fs.existsSync(f)) return '';
  const alt = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (alt.nummer !== jetzt.nummer) return '';
  const anders = [...new Set([...Object.keys(alt.drucke), ...Object.keys(jetzt.drucke)])].filter(k => alt.drucke[k] !== jetzt.drucke[k]);
  return anders.length ? jetzt.nummer + ' ist schon hochgeladen, aber ' + anders.length + ' Datei(en) haben sich geändert: ' + anders.slice(0, 5).join(', ') + '. In sw.js die Nummer erhöhen.' : '';
}
export function nummerMerken(wurzel, namen){ fs.writeFileSync(path.join(wurzel, BELEG), JSON.stringify(stand(wurzel, namen)) + '\n'); }

if (import.meta.url === pathToFileURL(process.argv[1] || '').href){
  const w = fs.mkdtempSync(path.join(os.tmpdir(), 'nummer-')), n = ['sw.js', 'a.js']; let rot = 0;
  const sag = (gut, t) => { if (!gut) rot++; console.log((gut ? '  ✔ ' : '  ✘ ') + t); };
  const setze = (nr, a) => { fs.writeFileSync(path.join(w, 'sw.js'), "const CACHE_NAME = 'x-v" + nr + "';"); fs.writeFileSync(path.join(w, 'a.js'), a); };
  try {
    setze(1, 'eins'); sag(nummerFehlt(w, n) === '', 'erster Upload ohne Beleg geht durch'); nummerMerken(w, n);
    sag(nummerFehlt(w, n) === '', 'nichts geändert: noch einmal hochladen ist erlaubt');
    setze(1, 'zwei'); sag(/a\.js/.test(nummerFehlt(w, n)), 'Datei geändert, Nummer gleich: abgelehnt');
    setze(2, 'zwei'); sag(nummerFehlt(w, n) === '', 'Datei geändert, neue Nummer: geht durch');
  } finally { fs.rmSync(w, { recursive: true, force: true }); }
  console.log(rot ? '✘ ' + rot + ' gescheitert' : '✔ Hochlade-Sperre: alles grün'); process.exit(rot ? 1 : 0);
}
