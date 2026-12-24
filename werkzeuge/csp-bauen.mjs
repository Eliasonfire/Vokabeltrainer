// Schutzregel der Seite (Content-Security-Policy) in index.html: Es laufen nur die Programme dieser App, dazu genau die
// Skripte, die in index.html selbst stehen (je ein Fingerabdruck). Fremder Code, der in eine Notiz oder einen Lernstand
// gerät, wird vom Browser nicht ausgeführt. Elias zu Nummer 22 („Dazu bekommt die Seite Regeln, damit kein fremder Code
// darin laufen kann“, für alle Apps), 24.12.2026: „ansosten mach alle anderen punkte“.
// Aufruf: node werkzeuge/csp-bauen.mjs [--schreiben]     Ohne Schalter: Exit 1, wenn die Regel nicht zur Seite passt.
// ⚠️ Nach jeder Änderung an einem Skript INNERHALB von index.html neu schreiben. Zwei Fingerabdrücke je Skript, wenn die
// Auslieferung Kommentare entfernt (werkzeuge/auslieferform.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lies = f => fs.readFileSync(path.join(W, f), 'utf8');
const seite = lies('index.html');
/* Der Browser rechnet mit einfachen Zeilenenden. */
const skripte = t => [...t.replace(/\r\n/g, '\n').matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
const formen = [seite], af = path.join(W, 'werkzeuge', 'auslieferform.mjs');
if (fs.existsSync(af)) formen.push((await import(pathToFileURL(af).href)).auslieferform('index.html', Buffer.from(seite)).toString('utf8'));
const drucke = [...new Set(formen.flatMap(skripte).map(s => "'sha256-" + createHash('sha256').update(s, 'utf8').digest('base64') + "'"))];
/* Fremde Adressen nur, wo die App sie wirklich abruft: Rezitation und Wortzeiten von Quran.com. */
const programme = fs.readdirSync(path.join(W, 'js')).map(f => lies('js/' + f)).join('\n');
const ton = ['verses.quran.com', 'mirrors.quranicaudio.com'].filter(h => programme.includes(h)).map(h => 'https://' + h);
const netz = [...(programme.includes('https://api.quran.com') ? ['https://api.quran.com'] : []), ...ton];
const regel = ["default-src 'self'", "script-src 'self' " + drucke.join(' '), "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self' data:", ['media-src \'self\' data: blob:', ...ton].join(' '), ["connect-src 'self' data: blob:", ...netz].join(' '),
  "object-src 'none'", "base-uri 'none'", "form-action 'self'"].join('; ');
const zeile = '<meta http-equiv="Content-Security-Policy" content="' + regel + '">';
const ALT = /<meta http-equiv="Content-Security-Policy"[^>]*>/;
if (process.argv.includes('--schreiben')) {
  const nl = seite.includes('\r\n') ? '\r\n' : '\n';
  const neu = ALT.test(seite) ? seite.replace(ALT, () => zeile) : seite.replace('<meta charset="UTF-8">', m => m + nl + zeile);
  if (!neu.includes(zeile)) throw new Error('<meta charset="UTF-8"> nicht gefunden');
  if (neu !== seite) fs.writeFileSync(path.join(W, 'index.html'), neu);
  console.log('geschrieben: ' + drucke.length + ' Fingerabdrücke, Adressen: ' + (netz.join(' ') || 'keine'));
} else {
  const da = (seite.match(ALT) || [''])[0];
  if (da !== zeile) { console.log('✘ Die Schutzregel in index.html passt nicht zu den Skripten: node werkzeuge/csp-bauen.mjs --schreiben'); process.exit(1); }
  console.log('✔ Schutzregel passt: ' + drucke.length + ' Fingerabdrücke');
}
