/* deploy-ordner.mjs — .deploy füllen, ohne den Ordner vorher zu löschen: nur Geändertes schreiben, Überzähliges entfernen.
   Bis 26.12.2026 wurde .deploy bei jedem Upload gelöscht und neu gebaut. Google Drive hebt jede gelöschte Datei
   30 Tage im Papierkorb auf, und das zählt auf den Speicher (Elias, 26.12.2026: „wir müssen auch meinen drive aufräumen“).
   Der Beleg .hochgeladen.json geht als Erstes weg: Bis der Upload gelingt, gilt der Ordner nicht als oben.
   Störprobe: node werkzeuge/deploy-ordner.mjs */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';

const pfad = (ziel, rel) => path.join(ziel, rel.replace(/\//g, path.sep));

/* dateien: Liste der Namen (mit /). inhaltVon(rel) liefert Text oder Buffer. */
export function fuelleOrdner(ziel, dateien, inhaltVon){
  fs.mkdirSync(ziel, { recursive: true });
  fs.rmSync(path.join(ziel, '.hochgeladen.json'), { force: true });
  let neu = 0, gleich = 0, weg = 0;
  for (const rel of dateien){
    const nach = pfad(ziel, rel), roh = inhaltVon(rel), soll = Buffer.isBuffer(roh) ? roh : Buffer.from(roh);
    const da = fs.statSync(nach, { throwIfNoEntry: false });
    if (da && da.isFile() && da.size === soll.length && fs.readFileSync(nach).equals(soll)) { gleich++; continue; }
    if (da && !da.isFile()) fs.rmSync(nach, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(nach), { recursive: true });
    fs.writeFileSync(nach, soll); neu++;
  }
  /* Was nicht in der Liste steht, darf nicht mit hoch. Ohne Unterschied von Groß- und Kleinschreibung wäre das unter Windows falsch: genau vergleichen. */
  const soll = new Set(dateien);
  const geh = (ordner, vorne) => {
    for (const e of fs.readdirSync(ordner, { withFileTypes: true })){
      const rel = vorne + e.name, voll = path.join(ordner, e.name);
      if (e.isDirectory()) { geh(voll, rel + '/'); if (!fs.readdirSync(voll).length) fs.rmdirSync(voll); }
      else if (!soll.has(rel)) { fs.rmSync(voll, { force: true }); weg++; }
    }
  };
  geh(ziel, '');
  /* Am Ende nachzählen: jede Datei der Liste liegt da. */
  const fehlt = dateien.filter(rel => !fs.existsSync(pfad(ziel, rel)));
  if (fehlt.length) throw new Error(fehlt.length + ' Datei(en) fehlen im Ordner: ' + fehlt.slice(0, 5).join(', '));
  return { neu, gleich, weg };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href){
  const w = fs.mkdtempSync(path.join(os.tmpdir(), 'deploy-')), z = path.join(w, 'ziel'); let rot = 0;
  const sag = (gut, t) => { if (!gut) rot++; console.log((gut ? '  ✔ ' : '  ✘ ') + t); };
  const inhalt = { 'a.js': 'eins', 'js/b.js': 'zwei', 'ton/c.bin': Buffer.from([0, 255, 13, 10]) };
  const bau = () => fuelleOrdner(z, Object.keys(inhalt), k => inhalt[k]);
  try {
    let r = bau(); sag(r.neu === 3 && r.weg === 0, 'leerer Ordner: alle drei geschrieben');
    const zeit = fs.statSync(path.join(z, 'a.js')).mtimeMs;
    fs.writeFileSync(path.join(z, '.hochgeladen.json'), '{}');
    r = bau(); sag(r.neu === 0 && r.gleich === 3 && fs.statSync(path.join(z, 'a.js')).mtimeMs === zeit, 'nichts geändert: nichts geschrieben');
    sag(!fs.existsSync(path.join(z, '.hochgeladen.json')), 'der Beleg vom letzten Upload ist weg');
    inhalt['a.js'] = 'EINS'; r = bau(); sag(r.neu === 1 && fs.readFileSync(path.join(z, 'a.js'), 'utf8') === 'EINS', 'gleich lang, anderer Inhalt: nur diese eine Datei neu');
    delete inhalt['js/b.js']; fs.writeFileSync(path.join(z, 'geheim.txt'), 'x'); r = bau();
    sag(r.weg === 2 && !fs.existsSync(path.join(z, 'js')) && !fs.existsSync(path.join(z, 'geheim.txt')), 'Überzähliges und leerer Ordner sind weg');
    sag(fs.readFileSync(path.join(z, 'ton', 'c.bin')).equals(inhalt['ton/c.bin']), 'Tondatei Byte für Byte gleich');
  } finally { fs.rmSync(w, { recursive: true, force: true }); }
  console.log(rot ? '✘ ' + rot + ' gescheitert' : '✔ Ordner füllen: alles grün'); process.exitCode = rot ? 1 : 0;
}
