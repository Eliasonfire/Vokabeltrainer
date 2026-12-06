// Vorpruefung (ohne KI) fuer die Routine arabicroots-backfill-retry.
//
// Elias, 06.12.2026, auf die Frage, wie oft der Nachholer laufen soll:
// "Vorher nachsehen". Anlass: gemessen an den vier Wartungen vom 22.11. bis
// 06.12.2026 war jedes Mal nur der ERSTE Lauf im 24-Stunden-Fenster nuetzlich
// (Folge 34, 35, 36, 37); die rund 35 Laeufe danach starteten Claude und
// meldeten alle "nichts zu tun".
//
// run-routine.ps1 ruft dieses Skript vor claude auf:
//   Exit 0 = eine Folge ist noch zu bearbeiten -> claude startet
//   Exit 3 = alle Folgen haben einen Endstatus -> kein claude, keine Kosten
//   Exit 1 = Liste fehlt oder keine Tabelle gefunden -> auch kein claude,
//            aber "! Vorpruefung gescheitert" im Log
//
// Meine Entscheidung (nicht Elias'): ein Status, den das Skript NICHT kennt,
// zaehlt als offen. Lieber ein Lauf zu viel als eine Folge, die liegen bleibt.
//
// Was damit wegfaellt: Erscheint eine neue Folge MITTEN im Fenster, holt sie
// erst die naechste Wartung (Schritt 1 traegt sie als "offen" ein), nicht der
// naechste Stundenlauf. Die Wartung laeuft zweimal pro Woche.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Optionales erstes Argument: eine andere Datei, nur fuer den Stoertest.
const DATEI = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..', 'transcripts', 'backlog.md');

// Ein Status, der mit einem dieser Woerter beginnt, ist fuer DIESE Routine
// fertig: sie hat ihre Vorarbeit getan oder die Folge ist abgeschlossen.
const FERTIG = ['erledigt', 'ausgewertet', 'ausser wertung', 'roh vorhanden', 'rohmaterial da', 'vorbereitet'];

let text;
try { text = readFileSync(DATEI, 'utf8'); }
catch { console.log('backlog.md nicht lesbar'); process.exit(1); }

let inTabelle = false;
const folgen = [];
for (const zeile of text.split(/\r?\n/)) {
  const z = zeile.trim();
  if (!z.startsWith('|')) { inTabelle = false; continue; }
  const zellen = z.split('|').slice(1, -1).map(s => s.trim());
  if (/^folge$/i.test(zellen[0] || '') && /^status$/i.test(zellen[zellen.length - 1] || '')) { inTabelle = true; continue; }
  if (!inTabelle || !/^\d+$/.test(zellen[0] || '')) continue;
  folgen.push({ nr: zellen[0], status: zellen[zellen.length - 1] });
}

if (folgen.length === 0) { console.log('keine Folgentabelle in backlog.md gefunden'); process.exit(1); }

const sauber = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[*_`✅⛔⭐️]/g, '').trim().toLowerCase();
const offen = folgen.filter(f => !FERTIG.some(w => sauber(f.status).startsWith(w)));
const hoechste = Math.max(...folgen.map(f => Number(f.nr)));

if (offen.length === 0) {
  console.log(`nichts offen (${folgen.length} Folgen, hoechste ${hoechste})`);
  process.exit(3);
}
console.log(`offen: Folge ${offen.map(f => f.nr).join(', ')}`);
process.exit(0);
