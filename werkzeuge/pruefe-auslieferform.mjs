#!/usr/bin/env node
/* pruefe-auslieferform.mjs — ist der Code ohne Kommentare noch DERSELBE Code?

   werkzeuge/auslieferform.mjs nimmt beim Ausliefern die Kommentare heraus
   (16.12.2026, Elias: „fix all das"). Ein Fehler darin wäre still: eine Zeichenkette,
   die wie ein Kommentar aussieht („https://…"), oder ein Regex-Literal, das als
   Kommentaranfang gilt, und die App liefe mit halbem Code.

   Darum vergleicht dieser Prüfer jede JS-Datei (und jedes eingebettete Skript in
   index.html) zweimal durch esbuild, ohne Leerraum gedruckt: Original gegen
   ausgelieferte Form. Gleich heißt: kein Zeichen Code ist anders.

   ⚠️ esbuild ist hier NICHT installiert; benutzt wird die vorhandene Kopie in
   G:\1. Workspace\Parfum-Website\node_modules. Fehlt sie, ist der Prüfer ROT
   (Exit 1), nicht still grün. [[gruener_pruefer_beweist_nur_geprueftes]]

   Störtest: eine Form, die eine Zeile Code mit wegnimmt, muss als abweichend
   auffallen (Exit 1, wenn nicht). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { jsOhneKommentare, htmlOhneKommentare } from './auslieferform.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESBUILD = 'G:/1. Workspace/Parfum-Website/node_modules/esbuild';
let esbuild;
try { esbuild = createRequire(import.meta.url)(ESBUILD); }
catch (e) { console.log('⛔ esbuild nicht gefunden unter ' + ESBUILD + ' — dieser Prüfer misst nichts.'); process.exit(1); }

const gleichCode = (a, b) => {
  const f = s => esbuild.transformSync(s, { loader: 'js', minifyWhitespace: true, legalComments: 'none' }).code;
  return f(a) === f(b);
};

/* Störtest zuerst: eine Form, die Code verliert, MUSS auffallen. */
const probe = 'const a = 1; // eins\nconst b = "x//y"; /* zwei */\nconst c = /\\/\\//.test(b);\n';
if (!gleichCode(probe, jsOhneKommentare(probe))) { console.log('⛔ Probe: die echte Form gilt als abweichend — Prüfer kaputt.'); process.exit(1); }
if (gleichCode(probe, probe.replace('const c', '// const c'))) { console.log('⛔ Störtest: eine verlorene Zeile fällt nicht auf.'); process.exit(1); }

const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const dateien = new Set([...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]));
dateien.add('sw.js');
for (const f of fs.readdirSync(path.join(REPO, 'js'))) if (f.endsWith('.js')) dateien.add('js/' + f);
const sw = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8');
for (const m of sw.matchAll(/'\.\/([^']+\.js)'/g)) dateien.add(m[1]);

let geprueft = 0, roh = 0, aus = 0;
const fehler = [];
for (const f of [...dateien].sort()) {
  const p = path.join(REPO, f);
  if (!fs.existsSync(p)) continue;
  const alt = fs.readFileSync(p, 'utf8');
  const neu = jsOhneKommentare(alt);
  roh += Buffer.byteLength(alt); aus += Buffer.byteLength(neu);
  try { new vm.Script(neu, { filename: f }); } catch (e) { fehler.push(f + ': ' + e.message); continue; }
  try { if (!gleichCode(alt, neu)) fehler.push(f + ': Code weicht ab'); } catch (e) { fehler.push(f + ': esbuild ' + e.message.split('\n')[0]); }
  geprueft++;
}
/* index.html: dieselben Skriptblöcke in derselben Zahl, jeder mit gleichem Code. */
const blöcke = s => [...s.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
const hAlt = blöcke(html), hNeu = blöcke(htmlOhneKommentare(html));
if (hAlt.length !== hNeu.length) fehler.push(`index.html: ${hAlt.length} Skriptblöcke vorher, ${hNeu.length} nachher`);
else hAlt.forEach((b, i) => { if (!gleichCode(b, hNeu[i])) fehler.push('index.html: Skriptblock ' + (i + 1) + ' weicht ab'); });
const scriptTags = s => (s.match(/<script\b/gi) || []).length, ids = s => (s.match(/\bid="/g) || []).length;
if (scriptTags(html) !== scriptTags(htmlOhneKommentare(html))) fehler.push('index.html: Zahl der <script> weicht ab');
if (ids(html) < ids(htmlOhneKommentare(html))) fehler.push('index.html: mehr id= als vorher (Kommentar falsch geschnitten?)');
roh += Buffer.byteLength(html); aus += Buffer.byteLength(htmlOhneKommentare(html));

const mb = n => (n / 1048576).toFixed(2) + ' MB';
console.log(`${geprueft} JS-Dateien und index.html (${hAlt.length} eingebettete Skripte) geprüft: ${mb(roh)} → ${mb(aus)} ohne Kommentare.`);
if (fehler.length) { console.log('⛔ ' + fehler.length + ' Abweichung(en):\n  ' + fehler.join('\n  ')); process.exit(1); }
console.log('✅ Ohne Kommentare ist jeder Code derselbe (esbuild, ohne Leerraum verglichen; Störtest rot wie erwartet).');
