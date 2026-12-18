// test-einblenden-ohne-flackern.mjs — kein Einblenden ohne festen Anfang (18.12.2026)
//
// Elias, mit einem Bild der Koran-Einstellungen: „wenn ich hier die eintsellungen öffne dann fackert es so ein paar mal,
// das muss in allen apps gefixt werden“.
// Übernommen aus Arabisch-App (Talib), dort auch werkzeuge/flackern-messen.mjs. Ursache: beginnt eine Animation unsichtbar (opacity:0) und nennt weder
// `backwards` noch `both`, zeigt der Browser das Fenster zwei bis drei Bilder lang fertig, dann verschwindet es und
// blendet neu ein. Dieser Test liest das ganze Stylesheet: jede Regel, die eine solche Bewegung einmalig abspielt, muss
// ihren Anfang festhalten.
// Aufruf: node test-einblenden-ohne-flackern.mjs [--liste]   Exit 0 = alles richtig

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEITE = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html'), 'utf8');

/** Alle Stellen mit `animation:` auf eine unsichtbar beginnende Bewegung ohne festgehaltenen Anfang. */
export function offen(seite){
  const css = seite.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  const unsichtbar = new Set();
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g))
    if (/(?:^|[\s,}])(?:from|0%)\s*(?:,[^{]*)?\{[^}]*opacity:\s*0(?:[;}\s]|\.0*[;}\s])/.test(m[2])) unsichtbar.add(m[1]);
  const funde = [];
  for (const m of css.matchAll(/animation:\s*([^;}]+)/g)){
    for (const teil of m[1].split(/,(?![^()]*\))/)){
      const name = [...unsichtbar].find(n => new RegExp('(^|\\s)' + n + '(\\s|$)').test(teil.trim()));
      if (!name || /\b(both|backwards|infinite)\b/.test(teil)) continue;
      funde.push({ zeile: css.slice(0, m.index).split('\n').length, name, text: teil.trim() });
    }
  }
  return { funde, unsichtbar: [...unsichtbar] };
}

const { funde, unsichtbar } = offen(SEITE);
if (process.argv.includes('--liste')){
  console.log('beginnen unsichtbar: ' + unsichtbar.join(', '));
  for (const f of funde) console.log(`index.html:${f.zeile}  ${f.text}`);
  process.exit(0);
}
let ok = 0, schlecht = 0;
const fall = (was, b, g) => { if (b) { ok++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + '   gemessen: ' + g); } };
console.log('test-einblenden-ohne-flackern.mjs\n');
fall('der Test kennt die Bewegungen, die unsichtbar beginnen (auch klappAuf)', unsichtbar.length >= 3 && unsichtbar.includes('klappAuf'), unsichtbar.join(','));
fall('jede davon hält ihren Anfang fest (backwards oder both)', !funde.length, funde.map(f => f.zeile + ' ' + f.text).join(' | '));
fall('das Koran-Menü ist dabei', /\.quran-ansicht\{[^}]*animation:klappAuf[^;]*\b(backwards|both)\b/.test(SEITE), 'fehlt');
const verdorben = SEITE.replace(/(\.quran-ansicht\{[^}]*animation:klappAuf[^;]*?)\s+(backwards|both)/, '$1');
fall('STÖRPROBE — ohne festen Anfang fällt das Menü auf', verdorben !== SEITE && offen(verdorben).funde.some(f => f.name === 'klappAuf'), 'nicht bemerkt');
fall('STÖRPROBE — eine neue Regel fällt auf', offen(SEITE.replace('</style>', '.neu{animation:fadeIn .2s ease;}</style>')).funde.some(f => f.name === 'fadeIn'), 'nicht bemerkt');
console.log('\n' + (schlecht ? '✘ ' + schlecht + ' falsch' : '✅ alle ' + ok + ' Fälle richtig'));
process.exitCode = schlecht ? 1 : 0;
