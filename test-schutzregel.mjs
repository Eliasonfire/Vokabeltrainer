// Schutzregel gegen fremden Code (werkzeuge/csp-bauen.mjs, 24.12.2026). Elias zu Nummer 22: „ansosten mach alle anderen
// punkte“. Geprüft: Regel passt zur Seite, steht vor dem ersten Skript, erlaubt keinen beliebigen Code, und nichts in der
// App braucht, was sie verbietet. Aufruf: node test-schutzregel.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const W = path.dirname(fileURLToPath(import.meta.url)), lies = f => fs.readFileSync(path.join(W, f), 'utf8');
let gut = 0, schlecht = 0;
const pruefe = (was, ok, gemessen) => { if (ok) { gut++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + '   gemessen: ' + gemessen); } };
const html = lies('index.html'), js = fs.readdirSync(path.join(W, 'js')).map(f => [f, lies('js/' + f)]);
const l = spawnSync(process.execPath, [path.join(W, 'werkzeuge/csp-bauen.mjs')], { encoding: 'utf8' });
pruefe('die Regel passt zu den Skripten in index.html', l.status === 0, (l.stdout + l.stderr).trim().slice(0, 300));
const regel = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/) || [])[1] || '';
pruefe('sie steht vor dem ersten Skript', html.indexOf('Content-Security-Policy') > 0 && html.indexOf('Content-Security-Policy') < html.search(/<script\b/i), html.indexOf('Content-Security-Policy'));
const skript = (regel.match(/script-src ([^;]*)/) || [])[1] || '';
pruefe('Skripte: nur eigene Dateien und Fingerabdrücke', /^'self'( 'sha256-[A-Za-z0-9+/=]{44}')+$/.test(skript), skript);
/* Attribute wie onclick="…" liefen mit dieser Regel nicht mehr. */
const attr = [['index.html', html], ...js].filter(([, t]) => /<[a-z][^<>]*\son[a-z]+\s*=\s*["'\\]/i.test(t.replace(/<!--[\s\S]*?-->/g, '')));
pruefe('kein onclick="…" oder Ähnliches in der Seite und in den Programmen', attr.length === 0, attr.map(a => a[0]).join(', '));
const eval_ = js.filter(([, t]) => /(^|[^.\w])(eval|new Function)\s*\(/.test(t.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
pruefe('kein eval() und kein new Function()', eval_.length === 0, eval_.map(a => a[0]).join(', '));
console.log(schlecht ? '✘ ' + gut + ' bestanden, ' + schlecht + ' gescheitert' : '\n' + gut + ' richtig, 0 falsch');
process.exit(schlecht ? 1 : 0);
