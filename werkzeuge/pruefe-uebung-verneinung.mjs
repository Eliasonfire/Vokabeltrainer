#!/usr/bin/env node
/* pruefe-uebung-verneinung.mjs — Übung 20 „مَا / لَا — Verneinung einsetzen“ (17.12.2026)
 * ==========================================================================
 *
 *   node werkzeuge/pruefe-uebung-verneinung.mjs        Exit 0 = grün, 1 = Befund
 *
 * Elias, nachdem die Regel verb-verneinung-01 (Folge 40, 33:15; Schlüssel 2, L4 S. 18 und L11 S. 50)
 * eingebaut war, auf mein Beispiel (Satz zeigen, mā oder lā davor wählen): „Ja, bauen“.
 *
 * Gemessen in der laufenden App (unsichtbarer Edge, werkzeuge/browser.mjs, leeres Profil):
 *   V1  sk2-18-1 (Vergangenheit): genau eine Aufgabe, Lösung مَا, zur Wahl genau مَا und لَا.
 *   V2  sk2-50-1 (Gegenwart): genau eine Aufgabe, Lösung لَا.
 *   V3  sk2-129-1 (لَا، وَشُكْرًا — kein Verb dahinter): keine Aufgabe.
 *   V4  mb1-63-1 (مَا اسْمُكِ؟ — مَا als Fragewort): keine Aufgabe.
 *   V5  Die Übung nennt ihre Regel (verb-verneinung-01) und die Wahl steht so in deren Namen.
 *   V6  Kein Fehler im Browser.
 * Störtest: baue() ohne die Bedingung „Satz trägt verb-verneinung-01“ — V4 muss rot werden.
 */
import { oeffneApp } from './browser.mjs';

async function messen(stoeren) {
  const app = await oeffneApp();
  try {
    const d = await app.rechne(`(async () => {
      if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
      const m = UEBUNGEN.find(x => x.id === 'verneinung');
      if (!m) return { fehlt: true };
      let baue = m.baue.bind(m);
      if (${stoeren ? 'true' : 'false'}) {
        const alt = m.baue.toString();
        const neu = alt.replace("if (!tags.some(t => t.ruleId === 'verb-verneinung-01')) return [];", '');
        if (neu === alt) return { stoerungGriffNicht: true };
        baue = (0, eval)('(function ' + neu.replace(/^baue/, '') + ')').bind(m);
      }
      const satz = id => (SENT.list || []).find(s => s.id === id) || LEHRBUCH_SAETZE.find(s => s.id === id);
      const lauf = id => { const s = satz(id); if (!s) return null; return baue(analysiereSatz(s.sentAr), s).map(a => ({ loesung: a.loesung, wahl: a.optionen.map(o => o.wert) })); };
      const regel = GRAMMAR_RULES.find(r => r.id === 'verb-verneinung-01');
      const zuordnung = (typeof UEB_REGEL_JE_MODUS !== 'undefined') ? UEB_REGEL_JE_MODUS['verneinung'] : undefined;
      return { v18: lauf('sk2-18-1'), v50: lauf('sk2-50-1'), v129: lauf('sk2-129-1'), frage: lauf('mb1-63-1'),
               regelName: regel ? regel.name : null, zuordnung };
    })()`);
    return { d, fehler: app.fehler.slice() };
  } finally { await app.schliessen(); }
}

function befunde({ d, fehler }) {
  if (d.fehlt) return ['Übung „verneinung“ fehlt in UEBUNGEN'];
  if (d.stoerungGriffNicht) return ['Störung griff nicht: die Bedingung in baue() ist nicht mehr zu finden'];
  const b = [];
  const eins = (x, l) => Array.isArray(x) && x.length === 1 && x[0].loesung === l && x[0].wahl.length === 2;
  const MA = 'مَا', LA = 'لَا';
  if (!eins(d.v18, MA) || !d.v18[0].wahl.includes(LA)) b.push('V1  sk2-18-1: ' + JSON.stringify(d.v18));
  if (!eins(d.v50, LA) || !d.v50[0].wahl.includes(MA)) b.push('V2  sk2-50-1: ' + JSON.stringify(d.v50));
  if (!Array.isArray(d.v129) || d.v129.length) b.push('V3  sk2-129-1 (لَا، وَشُكْرًا) hat Aufgaben: ' + JSON.stringify(d.v129));
  if (!Array.isArray(d.frage) || d.frage.length) b.push('V4  mb1-63-1 (مَا als Fragewort) hat Aufgaben: ' + JSON.stringify(d.frage));
  if (!d.regelName || !d.regelName.includes(MA + ' vor der Vergangenheit') || !d.regelName.includes(LA + ' vor der Gegenwart'))
    b.push('V5  Regelname passt nicht: ' + d.regelName);
  if (d.zuordnung !== undefined && d.zuordnung !== 'verb-verneinung-01') b.push('V5  Regelzuordnung: ' + d.zuordnung);
  for (const f of fehler) b.push('V6  Fehler im Browser: ' + f);
  return b;
}

const echt = await messen(false);
const b = befunde(echt);
const stoer = await messen(true);
const sb = befunde(stoer);
const stoerRot = sb.some(x => x.startsWith('V4'));
console.log('Störtest (Bedingung „Satz trägt verb-verneinung-01“ entfernt): ' + (stoerRot ? 'rot wie verlangt' : 'NICHT rot geworden: ' + sb.join(' | ')));
for (const z of b) console.log('⛔ ' + z);
if (b.length || !stoerRot) process.exit(1);
console.log('✅ Übung 20 „Verneinung einsetzen“: مَا vor der Vergangenheit, لَا vor der Gegenwart, Fragewort und „Nein, danke“ bleiben draußen (V1–V6).');
