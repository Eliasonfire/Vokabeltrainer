// pruefe-vorbauen.mjs — die Satzübungen entstehen im Hintergrund, und zwar genau dieselben wie beim direkten Bauen (24.12.2026)
//
// Elias, 24.12.2026, zu 7,6 Sekunden beim Öffnen des Satzmodus in Talib: „geht es noch schneller?“ Seitdem baut
// uebungenVorbauPlanen() (js/uebung.js) die Aufgaben vor, während die Startseite offen ist. Geprüft wird in der laufenden App:
// gleiches Ergebnis, veralteter Vorbau fliegt weg, kurze Schritte, nichts läuft in der Lernrunde. Mit Störproben.
// Aufruf: node werkzeuge/pruefe-vorbauen.mjs   Ausgang 0 = alles richtig

import { oeffneApp } from './browser.mjs';

let ok = 0, schlecht = 0;
const fall = (was, b, dazu = '') => { if (b) { ok++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + (dazu ? ' — ' + dazu : '')); } };

const SEITE = async stoer => {
  const warte = ms => new Promise(f => setTimeout(f, ms)), aus = {};
  const bis = async (tu, ms = 30000) => { const t = performance.now(); while (!tu()){ if (performance.now() - t > ms) return false; await warte(10); } return true; };
  await STARTBESTAND_BEREIT;
  for (const b of BUECHER.slice(0, 4)) await setzeBuch(b.slug, true).catch(() => 0);
  window.speakArabic = () => {}; HTMLMediaElement.prototype.play = () => Promise.resolve();
  /* Jeder Bau bekommt seinen eigenen festen Zufall, nur während seiner Schritte; dabei wird die Dauer jedes Schritts gemessen. */
  const echterBau = window.uebungenBau, zufall = Math.random;
  let gebaut = 0, dauer = [], rest = 0;
  window.uebungenBau = (...a) => {
    const bau = echterBau(...a), schritt = bau.schritt; let z = 77; gebaut++; bau.schritte = 0;
    const fest = () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    bau.schritt = () => { bau.schritte++; Math.random = fest; const t = performance.now(), liste = SENT.list; try { return schritt(); } finally { Math.random = zufall; dauer.push(performance.now() - t); if ((typeof uebungAblenker === 'function' && uebungAblenker.erlaubt) || geschichteWahl.bau || SENT.list !== liste) rest++; } };
    return bau;
  };
  const text = n => JSON.stringify(Object.entries(n).map(([k, l]) => [k, l.map(a => { const x = { ...a }; delete x.modus; x.satz = a.satz && a.satz.id; return x; })]),
    (k, v) => v instanceof Set ? [...v] : v instanceof RegExp ? String(v) : v);
  const direkt = () => { clearTimeout(UEB_VORBAU.uhr); UEB_VORBAU.bau = null; UEB_CACHE = {}; SATZ_THEMA = 'alle'; SENT.list = satzListe('alle'); return text(uebungenAufbauen()); };
  const leer = () => { clearTimeout(UEB_VORBAU.uhr); UEB_VORBAU.bau = null; UEB_VORBAU.warOffen = false; UEB_CACHE = {}; };
  VOCAB_DATA.forEach((w, i) => { if (i % 2) PROGRESS[w.id] = { box: 1 + i % 6, correct: 3, wrong: 0, nextReview: '2027-01-02' }; });
  if (stoer === 'stand') window.uebungenStand = () => 'immer gleich';
  if (stoer === 'zufall'){ const e = window.uebungenVorbauWeiter; window.uebungenVorbauWeiter = bau => { Object.values(bau.nachModus)[0].push({ falsch: 1 }); e(bau); }; }
  UEB_VORBAU.warten = 20;

  /* 1. Von selbst auf der Startseite, dasselbe wie direkt */
  direkt();   /* einmal zum Aufwärmen: manche Zufallswerte merkt sich die App beim ersten Bau */
  const soll = direkt(); leer(); dauer = []; gebaut = 0;
  showScreen('home');
  aus.fertig = await bis(() => UEB_CACHE.nachModus);
  aus.geprueft = UEB_CACHE.geprueft; aus.schritte = dauer.length; aus.laengster = Math.max(...dauer); aus.rest = rest;
  aus.aufgaben = Object.values(UEB_CACHE.nachModus || {}).reduce((s, l) => s + l.length, 0);
  aus.gleich = text(UEB_CACHE.nachModus || {}) === soll;
  /* 2. Öffnen nimmt den Vorbau */
  const vorher = gebaut; showScreen('sentences'); await warte(200);
  aus.genommen = gebaut === vorher && UEB_CACHE.geprueft === true && !!UEB.modus;

  /* 3. Mittendrin geöffnet: der Rest kommt in einem Zug, ohne neuen Bau */
  showScreen('ueben'); leer(); gebaut = 0; uebungenVorbauPlanen();
  await bis(() => UEB_VORBAU.bau && UEB_VORBAU.bau.schritte > 60);
  aus.mitten = !!UEB_VORBAU.bau;
  SENT.list = satzListe('alle'); const halb = text(uebungenAufbauen());
  aus.halbGleich = halb === soll && gebaut === 1;

  /* 4. In der Lernrunde läuft nichts, danach geht es weiter */
  leer(); showScreen('home'); uebungenVorbauPlanen();
  await bis(() => UEB_VORBAU.bau && UEB_VORBAU.bau.schritte > 60);
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-learn')); await warte(80);
  const n = UEB_VORBAU.bau ? UEB_VORBAU.bau.schritte : -1; await warte(400);
  aus.lernruhe = !!UEB_VORBAU.bau && UEB_VORBAU.bau.schritte === n;
  gebaut = 0; showScreen('home'); aus.weiter = await bis(() => UEB_CACHE.nachModus) && gebaut === 0 && text(UEB_CACHE.nachModus) === soll;

  /* 5. Danach ändert sich etwas: der Vorbau gilt nicht mehr. Karten ohne eigenen Satz, damit die Satzliste gleich bleibt. */
  const ohne = VOCAB_DATA.filter(w => !w.sentAr && !schonGesehen(w) && istBekannt(w));
  const liste = satzListe('alle').map(s => s.id).join();
  let k = 0; for (const w of ohne){ PROGRESS[w.id] = { box: 3, correct: 3, wrong: 0, nextReview: '2027-01-02' }; if (satzListe('alle').map(s => s.id).join() !== liste) delete PROGRESS[w.id]; else if (++k >= 40) break; }
  /* Hat jede Karte einen Satz (Russisch), ändert sich stattdessen ein Wort. */
  if (!k){ WORT_AENDERUNGEN.probe = { de: 'Probe' }; aus.wort = true; }
  aus.neueKarten = k;
  SENT.list = satzListe('alle'); gebaut = 0; const nach = text(uebungenAufbauen()); const neuGebaut = gebaut;
  aus.verworfen = neuGebaut === 1 && nach === direkt();
  /* 6. Auch eine ausgeblendete Regel */
  leer(); showScreen('home'); await bis(() => UEB_CACHE.nachModus);
  const regel = GRAMMAR_RULES.find(r => !regelAusgeblendet(r) && !uebungKeineRegel(r) && text(UEB_CACHE.nachModus).includes('"' + r.id + '"'));
  regelSatzSetzen(regel.id, false);
  SENT.list = satzListe('alle'); const ohneRegel = text(uebungenAufbauen());
  aus.regel = ohneRegel === direkt();
  regelSatzSetzen(regel.id, true);
  return aus;
};

async function lauf(stoer = ''){
  const app = await oeffneApp({ breite: 375, hoehe: 700 });
  try {
    await app.laden();
    const r = await app.rechne('(' + SEITE + ')(' + JSON.stringify(stoer) + ')');
    return { ...r, fehler: (app.fehler || []).filter(f => !/404/.test(f)) };
  } finally { await app.schliessen(); }
}
try {
  const r = await lauf();
  fall(`auf der Startseite entstehen ${r.aufgaben} Aufgaben von selbst`, r.fertig && r.aufgaben > 1000 && r.geprueft === false, JSON.stringify(r));
  fall('sie sind genau dieselben wie beim direkten Bauen', r.gleich);
  fall('der Satzmodus nimmt sie, ohne neu zu bauen', r.genommen);
  fall('mittendrin geöffnet: der Rest wird fertig, das Ergebnis ist dasselbe', r.mitten && r.halbGleich);
  fall('in der Lernrunde ruht der Bau, danach geht er weiter', r.lernruhe && r.weiter, JSON.stringify([r.lernruhe, r.weiter]));
  fall(`${r.schritte} Schritte, der längste ${Math.round(r.laengster)} ms (höchstens 100)`, r.schritte > 500 && r.laengster <= 100);
  fall('zwischen den Schritten bleibt nichts Gemerktes stehen', r.rest === 0);
  fall(`${r.wort ? 'ein Wort geändert' : r.neueKarten + ' neue Wörter gesehen'}: der Vorbau wird verworfen`, r.verworfen);
  fall('Regel ausgeblendet: der Vorbau wird verworfen', r.regel);
  fall('keine Meldung im Browser', !r.fehler.length, r.fehler.join(' | ').slice(0, 200));
  console.log('\nGegenprobe: mit Absicht kaputt gemacht');
  const s1 = await lauf('stand'); fall('ohne den Stand fiele der veraltete Vorbau auf', !s1.verworfen);
  const s2 = await lauf('zufall'); fall('ein anderes Ergebnis im Hintergrund fiele auf', !s2.gleich);
} catch (f) { schlecht++; console.log('⛔ pruefe-vorbauen: ' + f.message); }
console.log(schlecht ? `\n⛔ ${schlecht} falsch, ${ok} richtig` : `\n✅ pruefe-vorbauen: alle ${ok} richtig`);
process.exit(schlecht ? 1 : 0);
