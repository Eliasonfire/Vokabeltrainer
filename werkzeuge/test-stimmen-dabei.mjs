/* Die vier Vorlesestimmen gehen nicht still verloren (26.12.2026).
   Anlass: In Talib fehlten sie an diesem Tag 80 Minuten online. Das Bündeln hatte den alten Stand zuerst gelöscht und war
   dann abgebrochen, und das Hochladen meldete „Success“. Hier steckte dieselbe Lücke, dazu eine zweite: Bündeln, während
   Talib keine Stimmen hat, hätte fast alle Aufnahmen verloren.
   Geprüft an Kopien der echten Werkzeuge in einem Wegwerfordner; hochgeladen wird dabei nichts.
   Aufruf: node werkzeuge/test-stimmen-dabei.mjs   Exit 0 = alles richtig */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
let schlecht = 0;
const fall = (was, gut, dazu) => { console.log((gut ? '  ✔ ' : '  ✘ ') + was + (gut || dazu === undefined ? '' : ' — ' + String(dazu).slice(0, 400))); if (!gut) schlecht++; };
const O = fs.mkdtempSync(path.join(os.tmpdir(), 'vt-stimmen-'));
const V = path.join(O, 'Vokabeltrainer'), T = path.join(O, 'Arabisch-App', 'ton', 'app'), APP = path.join(V, 'ton', 'app');
const VIER = ['alnilam', 'sadaltager', 'autonoe', 'leda'];
const schreib = (d, t) => { fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, t); };
const lauf = (datei, ...a) => { const r = spawnSync(process.execPath, [path.join(V, 'werkzeuge', datei), ...a], { cwd: V, encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };
const zahl = id => Object.keys(JSON.parse(fs.readFileSync(path.join(APP, id, 'verzeichnis.json'), 'utf8'))).length;
try {
  /* ---- Bündeln: 100 erfundene Texte, je Aufnahme 4 Byte ---- */
  fs.mkdirSync(path.join(V, 'werkzeuge', 'stimme'), { recursive: true });
  fs.copyFileSync(path.join(HIER, 'stimme', 'buendeln.mjs'), path.join(V, 'werkzeuge', 'stimme', 'buendeln.mjs'));
  schreib(path.join(V, 'werkzeuge', 'stimme', 'texte-sammeln.mjs'),
    "import path from 'node:path'; import { fileURLToPath } from 'node:url';\n" +
    "export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');\n" +
    "export const sammleTexte = () => ({ woerter: new Map(Array.from({ length: 100 }, (_, i) => ['k' + i, 1])), saetze: new Map() });\n");
  const talib = n => { fs.rmSync(T, { recursive: true, force: true }); for (const id of VIER) {
    schreib(path.join(T, id, 'b001.mp3'), Buffer.alloc(400, id.length));
    schreib(path.join(T, id, 'verzeichnis.json'), JSON.stringify(Object.fromEntries(Array.from({ length: n }, (_, i) => ['k' + i, [1, i * 4, 4]]))));
  } };
  const bau = (...a) => lauf('stimme/buendeln.mjs', '--schreiben', ...a);
  const nebenbei = () => fs.existsSync(APP + '.neu') || fs.existsSync(APP + '.alt');
  talib(100); let r = bau();
  fall('Bündeln schreibt vier Stimmen und räumt hinter sich auf', r.code === 0 && VIER.every(id => zahl(id) === 100) && !nebenbei(), r.text);
  talib(95); r = bau(); fall('ein paar Aufnahmen weniger sind erlaubt', r.code === 0 && zahl('leda') === 95, r.text);
  fs.rmSync(T, { recursive: true, force: true }); r = bau();
  fall('Talib ohne Stimmen: Abbruch, der alte Stand bleibt', r.code === 1 && /Nichts geschrieben/.test(r.text) && VIER.every(id => zahl(id) === 95), r.text);
  talib(50); r = bau(); fall('nur die Hälfte: Abbruch, der alte Stand bleibt', r.code === 1 && zahl('leda') === 95, r.text);
  talib(100); fs.rmSync(path.join(T, 'leda', 'b001.mp3')); r = bau();
  fall('Bündel in Talib fehlt: Abbruch, der alte Stand bleibt', r.code !== 0 && VIER.every(id => zahl(id) === 95), r.text);
  talib(50); r = bau('--weniger'); fall('--weniger: nur mit Absicht', r.code === 0 && zahl('leda') === 50, r.text);
  fs.renameSync(APP, APP + '.alt'); talib(10); r = bau();
  fall('abgebrochener Tausch: der alte Stand kommt zurück', r.code === 1 && fs.existsSync(APP) && zahl('leda') === 50, r.text);

  /* ---- Hochladen: --pruefen lädt nichts hoch ---- */
  for (const f of fs.readdirSync(HIER).filter(f => f.endsWith('.mjs'))) fs.copyFileSync(path.join(HIER, f), path.join(V, 'werkzeuge', f));
  schreib(path.join(V, 'index.html'), '<html></html>'); schreib(path.join(V, 'manifest.json'), '{}'); schreib(path.join(V, 'sw.js'), 'const ASSETS = [\n];');
  fs.mkdirSync(path.join(V, 'data'), { recursive: true }); fs.mkdirSync(path.join(V, 'functions'), { recursive: true });
  const hoch = (...a) => lauf('veroeffentlichen.mjs', '--pruefen', '--mit-daten', ...a);
  const satz = /von 4 Stimmen\. Nichts wird hochgeladen/;
  const weiter = r => /=== Cloudflare Pages/.test(r.text) && !satz.test(r.text);
  const stimmen = (n, texte) => { fs.rmSync(APP, { recursive: true, force: true }); for (const id of VIER) {
    schreib(path.join(APP, id, 'b001.mp3'), 'x'); schreib(path.join(APP, id, 'verzeichnis.json'), JSON.stringify(Object.fromEntries(Array.from({ length: texte }, (_, i) => ['k' + i, [1, 0, 1]])))); }
    schreib(path.join(APP, 'stimmen.json'), JSON.stringify({ stimmen: VIER.slice(0, n).map(id => ({ id })) })); };
  fs.rmSync(APP, { recursive: true, force: true });
  r = hoch(); fall('ohne ton/app: Abbruch', r.code === 1 && satz.test(r.text), r.text);
  r = hoch('--ohne-stimmen'); fall('--ohne-stimmen: nur mit Absicht', weiter(r), r.text);
  stimmen(3, 2000); r = hoch(); fall('drei Stimmen: Abbruch', r.code === 1 && satz.test(r.text), r.text);
  stimmen(4, 5); r = hoch(); fall('vier fast leere Stimmen: Abbruch', r.code === 1 && satz.test(r.text), r.text);
  stimmen(4, 2000); r = hoch(); fall('vier volle Stimmen: kein Abbruch', weiter(r), r.text);
  schreib(path.join(APP, 'stimmen.json'), JSON.stringify({ stimmen: [] })); r = hoch(); fall('Aus-Schalter (leere Liste) geht weiter', weiter(r), r.text);
} finally { fs.rmSync(O, { recursive: true, force: true }); }
console.log(schlecht ? '\n✘ ' + schlecht + ' falsch' : '\n✔ alles richtig');
process.exit(schlecht ? 1 : 0);
