// pruefe-satz-probe.mjs — gleich nach dem Start geöffnet zeigt der Satzmodus sofort eine Aufgabe, der Rest kommt nach (24.12.2026)
//
// Elias, 24.12.2026, zu 9 bis 10 Sekunden beim Öffnen gleich nach dem Start in Talib: „wäre gut wenn man das noch weiter nach unten kriegen
// kann bis auf 5 sec“. Seitdem baut uebungenProbe() (js/uebung.js) zuerst nur einige Sätze; uebungenNachholen() holt den Rest in den
// Pausen nach, uebungErgaenzen() ergänzt die Liste. Hier im echten Browser: nichts fehlt, nichts doppelt, jede Übung einmal je Durchgang.
// Aufruf: node werkzeuge/pruefe-satz-probe.mjs   Exit 0 = alles richtig

import { oeffneApp } from './browser.mjs';

let ok = 0, schlecht = 0;
const fall = (was, b, dazu = '') => { if (b) { ok++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + (dazu ? ' — ' + dazu : '')); } };

const SEITE = async stoer => {
  const warte = ms => new Promise(f => setTimeout(f, ms)), aus = {};
  const bis = async (tu, ms = 30000) => { const t = performance.now(); while (!tu()){ if (performance.now() - t > ms) return false; await warte(10); } return true; };
  await STARTBESTAND_BEREIT;
  for (const b of BUECHER.slice(0, 4)) await setzeBuch(b.slug, true).catch(() => 0);
  window.speakArabic = () => {}; HTMLMediaElement.prototype.play = () => Promise.resolve();
  VOCAB_DATA.forEach((w, i) => { if (i % 2) PROGRESS[w.id] = { box: 1 + i % 6, correct: 3, wrong: 0, nextReview: '2027-01-02' }; });
  /* Die Pausen des Browsers lassen sich anhalten: so lange fehlt der Rest. */
  const echtePause = window.uebungenPause, wartend = []; let halt = true;
  window.uebungenPause = tu => { if (halt) wartend.push(tu); else echtePause(tu); };
  const los = () => { halt = false; wartend.splice(0).forEach(tu => echtePause(tu)); };
  const leer = () => { clearTimeout(UEB_VORBAU.uhr); wartend.length = 0; halt = true; UEB_VORBAU.bau = null; UEB_VORBAU.nachholen = false; UEB_VORBAU.warOffen = false; UEB_CACHE = {}; UEB.modus = null; UEB.vorlaeufig = false; };
  if (stoer === 'schon'){ const e = window.uebungGemischteListe; window.uebungGemischteListe = n => e(n); }
  if (stoer === 'vergessen') window.uebungErgaenzen = () => { UEB.vorlaeufig = false; };
  /* Eine Aufgabe ohne ihren Zufall: Übung, Satz, Stelle, Lösung. */
  const kern = a => [a.modus.id, a.satz && a.satz.id, a.wortIdx, a.wortIdxBis, (a.ziele || []).join('.'), String(a.loesung), a.geschichte || ''].join('|');
  const alleKerne = n => Object.values(n).flat().map(kern);
  /* Wie viele Aufgaben nur auf einer Seite stehen. Bis zu drei sind Zufall: auch zweimal direkt gebaut fehlt mal eine (w0483, gemessen am 24.12.2026). */
  const anders = (x, y) => { const z = new Map(); x.forEach(k => z.set(k, (z.get(k) || 0) + 1)); y.forEach(k => z.set(k, (z.get(k) || 0) - 1)); return [...z.values()].reduce((s, v) => s + Math.abs(v), 0); };
  const stand = () => document.getElementById('uebStand').textContent;
  const zahlen = () => [...document.querySelectorAll('#uebBlatt .zeile .n')].map(x => x.textContent);

  /* 1. Sofort eine Aufgabe, ohne den ganzen Bau */
  leer(); showScreen('home'); clearTimeout(UEB_VORBAU.uhr);
  showScreen('sentences');
  const heute = satzTeilIds();
  aus.sofort = UEB.modus === 'gemischt' && UEB.vorlaeufig && UEB.liste.length > 3 && !UEB_CACHE.nachModus;
  aus.nurHeute = UEB.liste.every(a => heute.has(a.modus.id) && !a.modus.reihenfolge);
  aus.standOffen = stand().includes('…') && zahlen().length > 10 && zahlen().every(z => z === '…');
  aus.kurzeListe = UEB.liste.length;

  /* 2. Drei Aufgaben beantwortet, eine davon falsch, dann kommt der Rest */
  UEB.gestellt = 0; const dran = [uebungAktuell()];
  for (let k = 0; k < 2; k++){ UEB.beantwortet = true; uebungWeiter(); dran.push(uebungAktuell()); }
  const noch = { ...uebungAktuell(), nochmal: 1 }; UEB.liste.splice(UEB.idx + 3, 0, noch);
  const text = document.getElementById('uebSatz').innerHTML;
  los(); aus.fertig = await bis(() => UEB_CACHE.nachModus);
  aus.bleibt = UEB.idx === 2 && dran.every((a, i) => UEB.liste[i] === a) && document.getElementById('uebSatz').innerHTML === text;
  aus.nochmal = UEB.liste[5] === noch;
  const ohneNoch = UEB.liste.filter(a => a !== noch), kerne = ohneNoch.map(kern);
  const voll = satzTeilAuswahl(UEB_CACHE.nachModus), soll = Object.entries(voll).reduce((s, [id, l]) => s + (UEBUNGEN.find(m => m.id === id).reihenfolge ? l.length : uebungAnzahl(l)), 0);
  aus.zahlIst = ohneNoch.length; aus.zahlSoll = soll;
  aus.doppelt = ohneNoch.length - new Set(ohneNoch).size;
  aus.standDa = stand().includes('/ ' + UEB.liste.length + ' ') || stand().replace(/\s/g, ' ').includes('/ ' + UEB.liste.length + ' ');
  aus.zahlenDa = zahlen().every(z => /^\d+$/.test(z));
  /* Erster Durchgang: jede Übung genau einmal, kein Satz zweimal (die Geschichte darf, sie hat ihre feste Reihe) */
  const arten = Object.entries(voll).filter(([, l]) => l.length).length, erste = ohneNoch.slice(0, arten);
  aus.arten = arten; aus.jedeEinmal = new Set(erste.map(a => a.modus.id)).size === arten;
  const mitReihe = UEBUNGEN.filter(m => m.reihenfolge && (voll[m.id] || []).length);
  aus.geschichte = mitReihe.length > 0 && mitReihe.every(m => { const l = ohneNoch.filter(a => a.modus === m); return l.length === voll[m.id].length && l.filter((a, i) => a !== voll[m.id][i]).length <= l.length / 50; });   /* bis 2 %: ein Satz, der im Durchgang schon dran war, tauscht den Platz (auch ohne Probe, gemessen in Russisch: 4 von 473) */
  aus.aufgaben = Object.values(UEB_CACHE.nachModus).reduce((s, l) => s + l.length, 0);

  /* 3. Alles zusammen ist dasselbe wie beim direkten Bauen */
  const mitProbe = alleKerne(UEB_CACHE.nachModus);
  leer(); SATZ_THEMA = 'alle'; SENT.list = satzListe('alle'); aus.anders = anders(alleKerne(uebungenAufbauen()), mitProbe); aus.gleich = aus.anders <= 3;

  /* 4. Eine andere Übung gewählt, bevor der Rest da ist: sie bekommt alle ihre Aufgaben */
  leer(); showScreen('sentences'); const wahl = UEBUNGEN.filter(m => !m.reihenfolge && (UEB_VORBAU.bau.nachModus[m.id] || 0) && (voll[m.id] || []).length)[0].id; uebungStarten(wahl);
  aus.andere = UEB.modus === wahl && !UEB.vorlaeufig && !!UEB_CACHE.nachModus && UEB.liste.length === uebungAnzahl(UEB_CACHE.nachModus[wahl]);
  /* 5. Die kurze Liste ist zu Ende, bevor der Rest da ist: es geht weiter */
  showScreen('home'); leer(); showScreen('sentences'); UEB.idx = UEB.liste.length - 1; const vor = UEB.liste.length; UEB.beantwortet = true; uebungWeiter();
  aus.weiter = UEB.modus === 'gemischt' && UEB.idx === vor && UEB.liste.length > vor && !!uebungAktuell();
  /* 6. Halb vorgebaut geöffnet: der Bau geht weiter, statt neu zu beginnen */
  showScreen('home'); leer(); SENT.list = satzListe('alle'); const bau = uebungenBauHolen(); for (let i = 0; i < 200; i++) bau.schritt();
  showScreen('sentences'); aus.halb = UEB_VORBAU.bau === bau && UEB.vorlaeufig; los(); await bis(() => UEB_CACHE.nachModus);
  aus.halbGleich = anders(alleKerne(UEB_CACHE.nachModus), mitProbe) <= 3 && UEB_CACHE.nachModus === bau.nachModus;
  /* 7. Weggegangen, bevor der Rest da ist: in der Lernrunde ruht er, zurück im Satzmodus kommt er */
  showScreen('home'); leer(); showScreen('sentences'); document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-learn'));
  los(); await warte(300); aus.ruht = !UEB_CACHE.nachModus; showScreen('sentences'); aus.zurueck = await bis(() => UEB_CACHE.nachModus) && !UEB.vorlaeufig;
  /* 8. Die erste Aufgabe ist nicht immer dieselbe Übung */
  const erst = new Map(); for (let k = 0; k < 40; k++){ halt = true; UEB.modus = null; const p = uebungGemischteListe(uebungenProbe())[0]; erst.set(p.modus.id, (erst.get(p.modus.id) || 0) + 1); }
  aus.erste = [...erst];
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
  const r = await lauf(), s1 = await lauf('schon'), s2 = await lauf('vergessen');
  const alles = JSON.stringify(r);
  fall(`sofort steht eine Aufgabe da (${r.kurzeListe} in der kurzen Liste), nur Übungen von heute`, r.sofort && r.nurHeute, alles);
  fall('solange der Rest fehlt, steht statt der Zahlen „…“', r.standOffen);
  fall('der Rest kommt nach, die offene Aufgabe bleibt stehen', r.fertig && r.bleibt, alles);
  fall('eine falsche Aufgabe behält ihren Platz', r.nochmal);
  fall(`danach ist die Liste ganz: ${r.zahlIst} von ${r.zahlSoll}, keine doppelt`, r.doppelt === 0 && Math.abs(r.zahlIst - r.zahlSoll) <= 3 && r.zahlSoll > 100, alles);
  fall('die Zahlen stehen da', r.standDa && r.zahlenDa);
  fall(`im ersten Durchgang kommt jede der ${r.arten} Übungen genau einmal`, r.jedeEinmal && r.arten > 2);
  fall('die Geschichte bleibt in ihrer Reihenfolge', r.geschichte);
  fall(`alle ${r.aufgaben} Aufgaben sind dieselben wie beim direkten Bauen`, r.gleich && r.aufgaben > 1000);
  fall('andere Übung gewählt: sie ist sofort ganz', r.andere, alles);
  fall('kurze Liste zu Ende: es geht weiter', r.weiter);
  fall('halb vorgebaut geöffnet: der Bau geht weiter', r.halb && r.halbGleich);
  fall('in der Lernrunde ruht der Rest, zurück im Satzmodus kommt er', r.ruht && r.zurueck);
  fall(`die erste Aufgabe wechselt (${r.erste.length} verschiedene Übungen bei 40 Mal)`, r.erste.length >= 3, JSON.stringify(r.erste));
  fall('keine Meldung im Browser', !r.fehler.length, r.fehler.join(' | ').slice(0, 200));
  console.log('\nGegenprobe: mit Absicht kaputt gemacht');
  fall('würde das schon Gezeigte nicht mitgezählt, fiele es auf', !s1.jedeEinmal || s1.doppelt > 0);
  fall('bliebe die Liste kurz, fiele es auf', Math.abs(s2.zahlIst - s2.zahlSoll) > 3);
} catch (f) { schlecht++; console.log('⛔ pruefe-satz-probe: ' + f.message); }
console.log(schlecht ? `\n⛔ ${schlecht} falsch, ${ok} richtig` : `\n✅ pruefe-satz-probe: alle ${ok} richtig`);
process.exit(schlecht ? 1 : 0);
