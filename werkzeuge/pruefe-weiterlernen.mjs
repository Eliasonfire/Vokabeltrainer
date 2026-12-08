#!/usr/bin/env node
/* pruefe-weiterlernen.mjs — „Jetzt lernen“ startet immer eine Runde (08.12.2026)
 * ==========================================================================
 *
 *   node werkzeuge/pruefe-weiterlernen.mjs
 *
 * Bewacht Elias' Satz (Eingang unterwegs 06.12. und 07.12.2026, dort „WICHTIG, GANZ OBEN“):
 * „Man soll immer lernen können, auch wenn heute nichts mehr fällig ist.“ Am 07.12., 03:24 kam auf
 * seinem Android bei „0 Karten heute fällig“ nur „Nichts fällig – schau später wieder vorbei.“
 * Am 08.12.2026 an seinem echten Stand nachgestellt: nach drei Runden war tagesRunde() leer.
 * Gebaut in startLearningSession() (js/lernen.js, „IMMER WEITERLERNEN“).
 *
 * In der laufenden App (unsichtbarer Edge, werkzeuge/browser.mjs) wird ein Stand gebaut, in dem
 * nichts fällig ist: jede Karte in Box 2–7 mit Fälligkeit in der Zukunft, das Tagesziel erreicht.
 *   L1  Der Stand ist wirklich leer: tagesRunde() gibt 0 Karten (sonst prüft der Rest nichts).
 *   L2  „Jetzt lernen“ (startLearningSession) baut trotzdem eine Runde mit mindestens 1 Karte,
 *       zeigt die Lernseite und keinen Hinweis „Nichts fällig“.
 *   L3  Die Startseite bleibt ehrlich: tagesPool() zählt weiter 0 Fällige.
 *   L4  Kein Fehler im Browser.
 * Störtest: dieselbe Messung mit startLearningSession() ohne den Abschnitt „IMMER WEITERLERNEN“.
 * L2 muss rot werden.
 */
import { oeffneApp } from './browser.mjs';

async function messen(stoeren) {
  const app = await oeffneApp();
  try {
    const d = await app.rechne(`(async () => {
      if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
      if (${stoeren ? 'true' : 'false'}) {
        const alt = startLearningSession.toString();
        const neu = alt.replace(/if \\(!words\\.length && typeof tagesAuswahl[\\s\\S]*?lerngruppe\\(\\) : undefined\\);/, '');
        if (neu === alt) return { stoerungGriffNicht: true };
        startLearningSession = (0, eval)('(' + neu + ')');
      }
      const morgen = todayStr(1), heute = todayStr(0);
      let i = 0;
      for (const w of VOCAB_DATA) {
        const box = 2 + (i++ % 6);
        PROGRESS[w.id] = Object.assign({}, PROGRESS[w.id] || {}, { box, nextReview: todayStr(INTERVALS[box] || 3) > morgen ? todayStr(INTERVALS[box] || 3) : morgen, gruppe: undefined, gruppeArt: undefined });
      }
      if (typeof saveProgress === 'function') saveProgress();
      const t = getUebungstage() || {}; t[heute] = Math.max(Number(t[heute]) || 0, tagesDeckel() || 10);
      localStorage.setItem('vt_uebungstage', JSON.stringify(t));
      let hinweis = null; const altToast = window.toast; window.toast = x => { hinweis = x; };
      const vorher = tagesRunde().length, pool = tagesPool().length;
      SESSION.words = []; SESSION.fertig = false;
      startLearningSession();
      window.toast = altToast;
      return { vorher, pool, karten: SESSION.words.length, hinweis, bildschirm: document.querySelector('.screen.active')?.id };
    })()`);
    return { d, fehler: app.fehler.slice() };
  } finally { await app.schliessen(); }
}

function befunde({ d, fehler }) {
  const b = [];
  if (d.stoerungGriffNicht) return ['Störung griff nicht: der Abschnitt „IMMER WEITERLERNEN“ ist nicht mehr zu finden'];
  if (d.vorher !== 0) b.push('L1  der Prüfstand ist nicht leer: tagesRunde() = ' + d.vorher + ' (dann prüft L2 nichts)');
  if (!(d.karten > 0) || d.bildschirm !== 'screen-learn' || /Nichts fällig/.test(d.hinweis || ''))
    b.push('L2  „Jetzt lernen“ bei 0 Fälligen: ' + d.karten + ' Karten, Bildschirm ' + d.bildschirm + (d.hinweis ? ', Hinweis „' + d.hinweis + '“' : ''));
  if (d.pool !== 0) b.push('L3  tagesPool() zählt ' + d.pool + ' Fällige, obwohl nichts fällig ist');
  for (const f of fehler) b.push('L4  Fehler im Browser: ' + f);
  return b;
}

const echt = await messen(false);
const b = befunde(echt);
console.log('  nichts fällig (tagesRunde ' + echt.d.vorher + ') → „Jetzt lernen“ baut ' + echt.d.karten + ' Karten, Bildschirm ' + echt.d.bildschirm);
const stoer = await messen(true);
const sb = befunde(stoer);
const stoerRot = sb.some(x => x.startsWith('L2'));
console.log('Störtest (Abschnitt „IMMER WEITERLERNEN“ entfernt): ' + (stoerRot ? 'rot wie verlangt' : 'NICHT rot geworden: ' + sb.join(' | ')));
for (const z of b) console.log('⛔ ' + z);
if (b.length || !stoerRot) process.exit(1);
console.log('✅ „Jetzt lernen“ startet auch bei 0 fälligen Karten eine Runde (L1–L4).');
