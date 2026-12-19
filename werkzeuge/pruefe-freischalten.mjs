#!/usr/bin/env node
/* pruefe-freischalten.mjs — jede Karte, die noch nicht dran ist, lässt sich freischalten und beginnt in Box 1 (19.12.2026)
 *
 *   node werkzeuge/pruefe-freischalten.mjs
 *
 * Elias, 12.12.2026: „In all meinen Vokabel-Apps muss nochmals wegen dem Freischalten-Knopf geguckt werden, weil manche
 * haben das irgendwie nicht. Man muss sie so direkt in Box 2 packen, obwohl man das Wort noch gar nicht kennt.“
 * Ursachen: kein Knopf auf Mehrzahl- und Gegenwartskarten, ohne Wirkung auf Dualkarten, Box 1 schaltete nicht frei.
 * Zweiter Teil (19.12.2026): auch neue Wörter in OFFENEN Kapiteln haben den Knopf, ebenso eigene Vokabeln und die
 * Mehrfachauswahl in der Liste. Das Wort bleibt in Box 1 und steht danach vor allen anderen neuen Wörtern, auch als
 * Quran-Wort oder Mehrzahl. Alte Freischaltungen (vor dem 19.12.2026) und die aus FREISCHALTEN_AUF_WUNSCH nicht.
 * In der laufenden App (werkzeuge/browser.mjs, leeres Profil, nie Elias' Lernstand). Aus Talib übernommen.
 */
import { oeffneApp } from './browser.mjs';

const ABLAUF = stoer => `(async () => {
  const warte = ms => new Promise(f => setTimeout(f, ms)), stoer = ${JSON.stringify(stoer)};
  if (typeof STARTBESTAND_BEREIT !== 'undefined') await STARTBESTAND_BEREIT;
  if (stoer === 'sperre'){ const echt = window.pluralBereit; window.pluralBereit = w => { const f = window.istEinzelnFrei; window.istEinzelnFrei = () => false; try { return echt(w); } finally { window.istEinzelnFrei = f; } }; }
  if (stoer === 'knopf'){ const echt = window.baueWortKarte; window.baueWortKarte = w => (w.istPlural || w.istGegenwart) ? echt(w).replace(/data-wkeinzeln/g, 'data-weg') : echt(w); }
  if (stoer === 'reihe') window.vorgeholt = () => false;
  if (stoer === 'offen') window.brauchtFreischalten = w => !istBekannt(w);
  const art = w => w.istGegenwart ? 'gegenwart' : w.istDual ? 'dual' : w.istPlural ? 'mehrzahl' : 'grund';
  const zu = VOCAB_DATA.filter(w => !istBekannt(w)), aus = { arten: {}, ohneKnopf: {}, weg: {} };
  for (const w of zu){ const a = art(w); aus.arten[a] = (aus.arten[a] || 0) + 1; if (!/data-wkeinzeln="1"/.test(baueWortKarte(w))) aus.ohneKnopf[a] = (aus.ohneKnopf[a] || 0) + 1; }
  for (const a of Object.keys(aus.arten)){
    const [w, v] = zu.filter(x => art(x) === a); if (!v) continue;
    zeigeWortKarte(w.id); await warte(120);
    const k = document.querySelector('#wortKarte [data-wkeinzeln="1"]'); if (k) k.click(); await warte(80);
    const x = { knopf: !!k, frei: istBekannt(w), box: (PROGRESS[w.id] || { box: 1 }).box, zurueck: !!document.querySelector('#wortKarte [data-wkeinzeln="0"]') };
    const z = document.querySelector('#wortKarte [data-wkeinzeln="0"]'); if (z) z.click(); await warte(80); x.wiederZu = !istBekannt(w);
    zeigeWortKarte(v.id); await warte(80); document.querySelector('#wortKarte [data-wkbox="1"]').click(); await warte(80);
    aus.weg[a] = { ...x, box1Frei: istBekannt(v), box1: (PROGRESS[v.id] || { box: 1 }).box };
  }
  /* --- zweiter Teil: offene Kapitel --- */
  const offen = VOCAB_DATA.filter(w => istBekannt(w) && nochNeu(w) && !istEinzelnFrei(w));
  const o = aus.offen = { zahl: offen.length, ohneKnopf: offen.filter(w => !/data-wkeinzeln="1"/.test(baueWortKarte(w))).length };
  const gelernt = VOCAB_DATA.find(w => istBekannt(w) && art(w) === 'grund' && !istEinzelnFrei(w));
  const pool = () => VOCAB_DATA.filter(w => passtZurAuswahl(w) && nochNeu(w));
  const erstes = (p, w) => { const n = neueZuerst(p), g = lerngruppeHeute(n, n, [], 8, true).heute; return { sort: n.indexOf(w), gruppe: g.indexOf(w) }; };
  const letzt = neueZuerst(pool()).filter(w => art(w) === 'grund' && !ganzHinten(w)).pop();
  o.vorher = erstes(pool(), letzt);
  zeigeWortKarte(letzt.id); await warte(100);
  const kn = document.querySelector('#wortKarte [data-wkeinzeln="1"]'); o.text = kn ? kn.textContent.trim() : ''; if (kn) kn.click(); await warte(80);
  o.nachher = erstes(pool(), letzt); o.box = (PROGRESS[letzt.id] || { box: 1 }).box; o.karte = document.getElementById('wortKarte').textContent.includes('Kommt als nächstes neues Wort dran');
  o.liste = einzelnFreigeschaltete().includes(letzt);
  const z2 = document.querySelector('#wortKarte [data-wkeinzeln="0"]'); if (z2) z2.click(); await warte(80);
  o.zurueck = { ...erstes(pool(), letzt), bekannt: istBekannt(letzt), zugemacht: einzelnZugemachte().includes(letzt) };
  /* Quran-Wort und Mehrzahl */
  const q = { ...letzt, book: 'koran-haeufig', koranRang: 999 }; setzeEinzelnFrei(letzt.id, true);
  o.quran = erstes(pool().filter(w => w !== letzt).concat(q), q); setzeEinzelnFrei(letzt.id, false);
  const pl = VOCAB_DATA.find(w => w.istPlural && !istBekannt(w)); setzeEinzelnFrei(pl.id, true); o.mehrzahl = erstes(pool().includes(pl) ? pool() : pool().concat(pl), pl); setzeEinzelnFrei(pl.id, false);
  /* alte Freischaltung und die aus der Wunschliste behalten ihren Platz */
  EINZELN[letzt.id] = { an: true, zeit: Date.parse('2026-12-01T12:00:00') }; o.alt = { v: vorgeholt(letzt), ...erstes(pool(), letzt) };
  EINZELN[letzt.id] = { an: true, zeit: Date.now(), liste: true }; o.wunsch = vorgeholt(letzt); delete EINZELN[letzt.id];
  o.wunschliste = FREISCHALTEN_AUF_WUNSCH.filter(id => vorgeholt(byId(id) || null)).length;
  /* schon beantwortet: kein Knopf */
  const sich = PROGRESS[gelernt.id]; PROGRESS[gelernt.id] = { box: 3, nextReview: todayStr(0), correct: 2, wrong: 0 };
  o.beantwortet = /data-wkeinzeln/.test(baueWortKarte(gelernt)); if (sich) PROGRESS[gelernt.id] = sich; else delete PROGRESS[gelernt.id];
  /* eigene Vokabel */
  o.eigene = /data-wkeinzeln="1"/.test(baueWortKarte({ id: 'p-probe', ar: letzt.ar, de: 'Probe', chapter: 'personal', book: 'eigene', type: 'noun' }));
  /* Mehrfachauswahl */
  const drei = offen.filter(w => !vorgeholt(w)).slice(0, 3); BOX_AUSWAHL.clear(); drei.forEach(w => BOX_AUSWAHL.add(String(w.id))); zeichneBoxAuswahl();
  const bf = document.getElementById('btnBoxFreischalten'); o.mehr = { text: bf.textContent, da: !bf.classList.contains('hidden') }; bf.click(); await warte(80);
  o.mehr.vor = drei.filter(vorgeholt).length; o.mehr.box1 = drei.every(w => ((PROGRESS[w.id] || { box: 1 }).box) === 1);
  return aus;
})()`;

const app = await oeffneApp(), r = {};
try { for (const s of ['', 'sperre', 'knopf', 'reihe', 'offen']){ await app.laden(); r[s] = await app.rechne(ABLAUF(s)); } } finally { await app.schliessen(); }
let schlecht = 0;
const fall = (was, b, dazu) => { if (!b) schlecht++; console.log((b ? '  ✔ ' : '  ✘ ') + was + (b ? '' : ' — ' + JSON.stringify(dazu))); };
const e = r[''];
fall('es gibt wartende Mehrzahl-, Dual- und Gegenwartskarten: ' + JSON.stringify(e.arten), ['mehrzahl', 'dual', 'gegenwart'].every(a => e.arten[a] > 5), e.arten);
fall('jede wartende Karte hat den Knopf', !Object.keys(e.ohneKnopf).length, e.ohneKnopf);
for (const [a, x] of Object.entries(e.weg)){
  fall(`${a}: der Knopf schaltet frei, die Karte steht in Box 1, und es lässt sich zurücknehmen`, x.knopf && x.frei && x.box === 1 && x.zurueck && x.wiederZu, x);
  fall(`${a}: ein Tipp auf Box 1 schaltet ebenso frei`, x.box1Frei && x.box1 === 1, x);
}
const o = e.offen;
fall(`offene Kapitel: ${o.zahl} neue Karten, jede hat den Knopf „Freischalten“`, o.zahl > 100 && !o.ohneKnopf && o.text === 'Freischalten', o);
fall(`danach steht das Wort vorn (vorher Platz ${o.vorher.sort + 1}), bleibt in Box 1, und die Karte sagt es`, o.vorher.sort > 5 && o.nachher.sort === 0 && o.nachher.gruppe === 0 && o.box === 1 && o.karte, o);
fall('es steht nicht in der Liste „obwohl das Kapitel noch zu ist“', !o.liste, o.liste);
fall('zurückgenommen steht es wieder hinten, bleibt bekannt und gilt nicht als zugemacht', o.zurueck.sort === o.vorher.sort && o.zurueck.bekannt && !o.zurueck.zugemacht, o.zurueck);
fall('auch ein Quran-Wort und eine Mehrzahl kommen dann zuerst', o.quran.sort === 0 && o.quran.gruppe === 0 && o.mehrzahl.sort === 0 && o.mehrzahl.gruppe === 0, [o.quran, o.mehrzahl]);
fall('alte Freischaltungen und die Wunschliste springen nicht vor', !o.alt.v && o.alt.sort > 0 && !o.wunsch && !o.wunschliste, [o.alt, o.wunsch, o.wunschliste]);
fall('ein schon beantwortetes Wort hat keinen Knopf, eine neue eigene Vokabel hat ihn', !o.beantwortet && o.eigene, [o.beantwortet, o.eigene]);
fall('mehrere markierte auf einmal: „' + o.mehr.text + '“', o.mehr.da && o.mehr.text === '3 freischalten' && o.mehr.vor === 3 && o.mehr.box1, o.mehr);
fall('keine Fehler im Browser', !app.fehler.length, app.fehler.slice(0, 2));
fall('Störprobe: zählt das Freischalten bei Dualkarten nicht, fällt es auf', !r.sperre.weg.dual.frei, r.sperre.weg.dual);
fall('Störprobe: ohne Knopf an der Mehrzahlkarte fällt es auf', r.knopf.ohneKnopf.mehrzahl > 5, r.knopf.ohneKnopf);
fall('Störprobe: wirkt das Vorholen nicht, fällt es auf', r.reihe.offen.nachher.sort > 0, r.reihe.offen.nachher);
fall('Störprobe: ohne Knopf in offenen Kapiteln fällt es auf', r.offen.offen.ohneKnopf > 100, r.offen.offen.ohneKnopf);
console.log('pruefe-freischalten: ' + (schlecht ? 'ROT' : 'grün'));
setTimeout(() => process.exit(schlecht ? 1 : 0), 200);
