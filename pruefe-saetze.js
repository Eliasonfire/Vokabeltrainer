/* pruefe-saetze.js -- die Beispielsaetze mechanisch auf Kasusendungen pruefen
 *
 * Aufruf:  node pruefe-saetze.js            (nur die Befunde)
 *          node pruefe-saetze.js --alle     (jeden Satz mit voller Analyse)
 *
 * Anlass (28.07.2026): Beim Abzug der vollen arabicroots-Datenbank kam heraus,
 * dass die Datenbank ueberhaupt keine Beispielsaetze fuehrt - weder sentAr noch
 * Quranverse. Die 149 Saetze in vocab-data.js stammen also nicht von
 * arabicroots und auch nicht aus dem Unterricht, sondern sind in einer
 * frueheren Sitzung verfasst worden. Elias fuehrt "grammatikalisch korrekte
 * Beispielsaetze" im Ziel-Prompt ausdruecklich als offenen Wunsch.
 *
 * Dieses Skript prueft, was sich am Schriftbild pruefen laesst: traegt jedes
 * Wort die Endung, die seine Rolle im Satz verlangt? Die Rollenanalyse steht
 * in js/irab.js und wird von der App und von hier gemeinsam benutzt, damit es
 * nicht zwei auseinanderlaufende Fassungen gibt.
 *
 * Was das Skript NICHT kann und auch nicht behauptet: entscheiden, ob ein Satz
 * inhaltlich sinnvoll ist, ob die Wortwahl zum Kapitel passt, oder ob ein
 * Muttersprachler ihn so sagen wuerde. Es findet Kasusfehler, mehr nicht.
 * Die Saetze aus dem Lehrwerk (lehrbuch-saetze.js) laufen zur Kontrolle mit:
 * die stammen aus dem Buch und muessen sauber durchgehen - tun sie es nicht,
 * ist der Pruefer zu streng und nicht das Buch falsch. */
const fs = require('fs');
const path = require('path');
const { analysiereSatz, setzeLexikon, endungUnsichtbar,
        istJarrLamVoll, giltAlsVerb, rolleAnzeige, dhuKasus, DHU_VOLL } = require('./js/irab.js');

const P = __dirname + path.sep;
const { VOCAB_DATA } =
  (new Function(fs.readFileSync(P + 'vocab-data.js', 'utf8') + ';return {VOCAB_DATA};'))();
const { LEHRBUCH_SAETZE } =
  (new Function(fs.readFileSync(P + 'lehrbuch-saetze.js', 'utf8') + ';return {LEHRBUCH_SAETZE};'))();

/* ⛔ data/beispielsaetze.js MUSS hier mitgelesen werden.
   Am 19.08.2026 sind fuenf verfasste Saetze in die App gelangt, ohne dass
   diese Pruefung sie je gesehen haette: sie las nur vocab-data.js und
   lehrbuch-saetze.js. Die App liest aber drei Quellen — die dritte wird in
   js/buecher.js per saetzeNachtragen() an die Woerter gehaengt.

   Das ist [[pruefwerkzeug_laedt_mehr_als_die_app]] mit umgekehrtem Vorzeichen:
   die Pruefung sah WENIGER als die App und meldete trotzdem gruen. Und es
   waere kein Einzelfall geblieben — die Wartungsroutine schreibt kuenftig
   genau in diese Datei.

   ⚠️ Optional geladen: data/ ist per .gitignore lokal. Auf einem frisch
   geklonten Stand fehlt die Datei, dann bleibt die Quelle leer. */
let BEISPIELSAETZE = {};
try {
  const d = P + 'data' + path.sep + 'beispielsaetze.js';
  if (fs.existsSync(d))
    ({ BEISPIELSAETZE } = (new Function(fs.readFileSync(d, 'utf8') + ';return {BEISPIELSAETZE};'))());
} catch (e) { console.log('  data/beispielsaetze.js nicht lesbar: ' + e.message); }

/* ⛔⛔ Und die VIERTE Quelle (19.08.2026): data/fachbegriffe.js.
   Die fuenf Besitzendungen sind Karteikarten mit eigenem `sentAr`. js/kern.js
   schiebt sie in VOCAB_DATA, js/saetze.js liest `VOCAB_DATA.filter(w =>
   w.sentAr)` — in der App sind das echte Satzmodus-Saetze. Eine Pruefung, die
   sie nicht kennt, sieht wieder WENIGER als die App und meldet trotzdem
   gruen. [[pruefwerkzeug_laedt_mehr_als_die_app]] */
let FACHBEGRIFF_VOKABELN = [];
try {
  const d = P + 'data' + path.sep + 'fachbegriffe.js';
  if (fs.existsSync(d))
    ({ FACHBEGRIFF_VOKABELN } = (new Function(fs.readFileSync(d, 'utf8') + ';return {FACHBEGRIFF_VOKABELN};'))());
} catch (e) { console.log('  data/fachbegriffe.js nicht lesbar: ' + e.message); }
for (const v of FACHBEGRIFF_VOKABELN)
  if (v && v.sentAr && !BEISPIELSAETZE[v.id])
    BEISPIELSAETZE[v.id] = { sentAr: v.sentAr, sentDe: v.sentDe || '' };

const ALLE = process.argv.includes('--alle');

/* Wortarten aus dem vollen Datenabzug nachladen - erst damit kann die Analyse
   Verben von Nomen und Adjektive von Praedikaten unterscheiden. */
const fenster = {};
/* data/ ist per .gitignore lokal (der Vokabelabzug aus Elias' arabicroots-
   Zugang). Auf einem frisch geklonten Stand gibt es den Ordner nicht - dann
   laeuft die Pruefung ohne Wortarten weiter, statt mit einem Absturz zu
   enden. Ohne Lexikon kann die Analyse Verben nicht von Nomen trennen und
   meldet an den Stellen "unklar" statt zu raten; das ist der richtige
   Rueckfall. */
const datenOrdner = P + 'data';
if (fs.existsSync(datenOrdner)){
  for (const f of fs.readdirSync(datenOrdner)){
    if (!f.startsWith('vokabeln-')) continue;
    (new Function('window', fs.readFileSync(datenOrdner + path.sep + f, 'utf8')))(fenster);
  }
}
const wortschatz = Object.values(fenster.VOKABELN || {}).flat();

/* ⭐ DIE WORTGRUPPE „KORAN HÄUFIGSTE" (12.10.2026) — nur mit `--mit-koran`.

   Ihre Karten liegen nicht in data/, sondern in koran-haeufig-data.js, und sie
   tragen seit heute Wortart, Mehrzahl und Verbformen — also genau das, woraus
   setzeLexikon() das Lexikon baut, mit dem JEDER Satz zerlegt wird.

   ⛔ Bewusst ein Schalter und kein fester Teil des Laufs: in der App stehen die
   Karten nur dann in VOCAB_DATA, wenn er die Gruppe angehakt hat — und das hat er
   (Stand 11.10.2026) nicht. Der Lauf OHNE Schalter misst also weiter, was bei ihm
   gilt. MIT Schalter misst er, was gälte, sobald er anhakt: so lässt sich ein Satz
   zu einem Koranwort prüfen, und so zeigt sich vorher, ob die neuen Wörter die
   Zerlegung eines vorhandenen Satzes ändern. */
if (process.argv.includes('--mit-koran')){
  const koranDatei = P + 'koran-haeufig-data.js';
  if (fs.existsSync(koranDatei)){
    const liste = (new Function(fs.readFileSync(koranDatei, 'utf8')
      + '\nreturn (typeof KORAN_HAEUFIG !== "undefined" && Array.isArray(KORAN_HAEUFIG)) ? KORAN_HAEUFIG : [];'))();
    for (const e of liste) wortschatz.push(Object.assign({}, e, { book: 'koran-haeufig', chapter: e.kap }));
    console.log('  (mit den ' + liste.length + ' Karten der Gruppe „Koran häufigste" im Lexikon — so, als hätte er sie angehakt)');
  }
}

/* ⛔⛔ UND SEINE SELBST ANGELEGTEN WOERTER — sonst sieht diese Pruefung
   WENIGER als die App und meldet Fehler, die es nicht gibt.

   In der App laeuft setzeLexikon(VOCAB_DATA) (js/saetze.js:623, js/uebung.js:526),
   und VOCAB_DATA enthaelt die Woerter aus vt_personalVocab — js/kern.js:245
   schiebt sie hinein. Hier standen bis zum 20.08.2026 nur die Buchdateien.

   ⭐ Gemessen an einem echten Fehlalarm: der Satz «الْكِتَابُ لَكَ.» wurde als
   VERB gelesen, sobald bayna-yadayk-3 geladen war. Dort steht لَاكَ „kauen"
   mit dem Imperativ لُكْ — und ohne Vokalzeichen ist لُكْ von لَكَ nicht zu
   unterscheiden. Die App kennt لَكَ als genauen Lexikoneintrag und liest
   richtig; nur dieses Skript kannte es nicht.
   [[werkzeug_misst_kleineren_bestand]] [[skelettvergleich_wirft_information_weg]]

   ⚠️ Faellt die Datei aus, wird das GESAGT. Ein stiller Ausfall saehe genauso
   aus wie ein gruener Lauf. [[ausfall_ist_unsichtbar_gebaut]] */
try {
  const d = JSON.parse(fs.readFileSync(P + 'data' + path.sep + 'eigene-woerter.json', 'utf8'));
  const liste = Array.isArray(d.woerter) ? d.woerter : [];
  wortschatz.push(...liste);
  /* ⛔ UND in VOCAB_DATA — genau das tut js/kern.js:245 in der App.
     Der Lexikon-Vergleich weiter unten baut jeden Buchstand aus VOCAB_DATA
     auf; steckten die 14 nur im `wortschatz`, waere der erste Ladevorgang
     richtig und JEDER Vergleichsstand weiterhin blind. Ein halber Fix ist
     hier schlimmer als keiner, weil die Ausgabe gruen aussieht.
     [[zweiter_aufruf_ueberschreibt_still]] */
  const schon = new Set(VOCAB_DATA.map(w => String(w.id)));
  VOCAB_DATA.push(...liste.filter(w => !schon.has(String(w.id))));
  liste.forEach(v => {
    if (v && v.sentAr && !BEISPIELSAETZE[v.id])
      BEISPIELSAETZE[v.id] = { sentAr: v.sentAr, sentDe: v.sentDe || '' };
  });
  if (liste.length) console.log(`  ${liste.length} selbst angelegte Woerter mitgeladen (data/eigene-woerter.json).`);
} catch (e) {
  console.log('  ⚠️ data/eigene-woerter.json fehlt — seine selbst angelegten Woerter');
  console.log('     sind der Analyse UNBEKANNT. Sie entsteht bei');
  console.log('     node werkzeuge/vorrat.mjs --stand <datei> --app auto');
}

/* ⭐ DIE KALENDERKARTEN (23.10.2026) — data/kalender.js.
   Elias: „ich will auch die 7 wochentagen und alle monate als eigene vokabel".
   js/kern.js schiebt sie in der App IMMER in VOCAB_DATA (chapter 'personal'), also
   stehen sie in JEDEM Lexikon, und ihre Saetze (data/beispielsaetze.js, kal-…) sind
   immer sichtbar. Ohne diesen Block hiessen sie unten „Id, die in keinem Buch
   steht", und die Analyse kannte die Monatsnamen nicht — js/irab.js erkennt den
   Genitiv auf Fatha (Ramadana, Shabana) gerade an ihrer Grundform im Wortschatz.
   [[pruefwerkzeug_laedt_mehr_als_die_app]] mit umgekehrtem Vorzeichen. */
let KALENDER_VOKABELN = [];
try {
  const d = P + 'data' + path.sep + 'kalender.js';
  if (fs.existsSync(d))
    ({ KALENDER_VOKABELN } = (new Function(fs.readFileSync(d, 'utf8') + ';return {KALENDER_VOKABELN};'))());
} catch (e) { console.log('  data/kalender.js nicht lesbar: ' + e.message); }
{
  const schon = new Set(VOCAB_DATA.map(w => String(w.id)));
  const neu = KALENDER_VOKABELN.filter(w => w && w.id && !schon.has(String(w.id)));
  VOCAB_DATA.push(...neu);
  wortschatz.push(...neu);
  if (neu.length) console.log(`  ${neu.length} Kalenderkarten mitgeladen (data/kalender.js).`);
}

setzeLexikon(wortschatz);
console.log(wortschatz.length
  ? `Wortarten aus ${wortschatz.length} Vokabeln geladen.`
  : 'Kein Vokabelabzug unter data/ - Analyse laeuft ohne Wortarten (Verben und Adjektive werden dann nicht erkannt).');

/* Ein paar von Elias' eigenen Eintraegen sind keine arabischen Saetze, sondern
   Erklaerungen ueber die Sprache: «فِي الْبَيْتِ»: «الْبَيْتِ» اسْمٌ مَجْرُورٌ.
   Darin steht ein Wort als Zitat, nicht in seiner Satzrolle - eine
   Kasusanalyse waere hier sinnlos. Erkennbar an den arabischen
   Anfuehrungszeichen. */
/* Metasprache: Saetze, die ueber Sprache reden statt etwas zu sagen. Am
   18.08.2026 um den Doppelpunkt erweitert. Nachgemessen: von 208 Beispielsaetzen
   tragen genau 6 einen, und alle 6 sind Aufzaehlungen oder Zitate
   («كِتَابٌ، قَلَمٌ: اِثْنَانِ.»). Kein echter Satz benutzt ihn. Eine
   Kasusanalyse einer Aufzaehlung ist keine Aussage ueber die Daten. */
const istMetasprache = ar => /[«»:]/.test(ar || '') || istAufzaehlung(ar);

/* Reine Aufzaehlungen — «صِفْرٌ، وَاحِدٌ، اِثْنَانِ.» ist die Zahlenreihe, kein
   Satz. Erkennungsmerkmal: fast jedes Wort endet auf ein Komma. Zweiseitig
   geeicht am 18.08.2026 ueber alle 208 Beispielsaetze: erkannt werden genau 7,
   und alle 7 sind Zahlenreihen. Saetze, die ein Komma nur als Satzzeichen
   fuehren — «أَهَذَا كِتَابٌ؟ نَعَمْ، هَذَا كِتَابٌ.» — bleiben drin. */
function istAufzaehlung(ar){
  const w = String(ar || '').trim().split(/\s+/).filter(Boolean);
  if (w.length < 2) return false;
  return w.filter(x => /،$/.test(x)).length >= w.length - 1;
}

const quellen = [
  { name: 'Beispielsaetze aus vocab-data.js (verfasst, nicht belegt)',
    saetze: VOCAB_DATA.filter(v=>v.sentAr && !istMetasprache(v.sentAr))
                      .map(v=>({ id:v.id, ar:v.sentAr, de:v.sentDe })) },
  { name: 'Saetze aus dem Lehrwerk (Kontrollgruppe, muessen sauber sein)',
    saetze: LEHRBUCH_SAETZE.map(s=>({ id:s.id, ar:s.sentAr, de:s.sentDe, seite:s.seite })) },
  { name: 'Beispielsaetze aus data/beispielsaetze.js (verfasst, fuer Buchvokabeln)',
    saetze: Object.entries(BEISPIELSAETZE)
                  .filter(([, s]) => s && s.sentAr && !istMetasprache(s.sentAr))
                  .map(([id, s]) => ({ id, ar: s.sentAr, de: s.sentDe })) },
  /* ⭐ 08.11.2026: die Hoersaetze (hoersaetze-data.js), Elias: „der Hörmodus soll jetzt auch
     kleinere einfache sätze machen die vorallem im alltag gebrauchbar sind". Verfasst, also
     gilt dieselbe Bedingung wie oben: richtig muessen sie sein. Liegt im Repo, nicht in data/. */
  { name: 'Hoersaetze aus hoersaetze-data.js (verfasst, fuer den Hoermodus)',
    saetze: (() => { try {
      return (new Function(fs.readFileSync(P + 'hoersaetze-data.js', 'utf8') + ';return HOER_SAETZE;'))()
        .map(s => ({ id: 'hs:' + s.k, ar: s.ar, de: s.de }));
    } catch (e) { console.log('  hoersaetze-data.js nicht lesbar: ' + e.message); return []; } })() }
];

/* ---------- Satzlaenge (Elias' Punkt 16 vom 04.08.2026) ----------
 *
 * "Die Beispiel Saetze sollen relativ kurz gehalten sein."
 *
 * "Kurz" braucht einen Massstab, und der wird hier NICHT erfunden: die
 * Kontrollgruppe aus dem Lehrwerk liefert ihn. Das sind belegte Saetze aus dem
 * Buch, mit dem Elias lernt - laenger als die duerfen die verfassten nicht
 * sein, kuerzer gern.
 *
 * Gemessen am 04.08.2026, bevor irgendetwas geaendert wurde:
 *
 *   verfasst    155 Saetze   Median 4   Mittel 3,7   max 6
 *   Lehrbuch     27 Saetze   Median 5   Mittel 4,9   max 8
 *
 * Die verfassten Saetze waren also bereits KUERZER als die des Lehrwerks, in
 * jedem Kennwert. Kein einziger lag ueber dem laengsten Buchsatz. Deshalb wurde
 * kein Satz umgeschrieben - es gab nichts zu kuerzen, und Elias hatte die 155
 * Saetze am 29.07.2026 bewusst behalten. Was fehlte, war die Zusicherung, dass
 * es so bleibt. Genau die steht jetzt hier.
 *
 * Die Regelerklaerungen in Metasprache («…») zaehlen nicht mit: sie erklaeren
 * eine Regel und duerfen dafuer laenger sein. */
function wortzahl(satz){ return String(satz || '').trim().split(/\s+/).filter(Boolean).length; }
function kennwerte(saetze){
  const n = saetze.map(wortzahl).sort((a, b) => a - b);
  if (!n.length) return null;
  return { anzahl:n.length, min:n[0], median:n[Math.floor(n.length/2)],
           mittel:(n.reduce((a,b)=>a+b,0)/n.length), max:n[n.length-1] };
}

console.log('\n=== Satzlaenge (Woerter) ===');
const eigeneSaetze = VOCAB_DATA.filter(v=>v.sentAr && !istMetasprache(v.sentAr)).map(v=>v.sentAr);
const buchSaetze   = LEHRBUCH_SAETZE.map(s=>s.sentAr);
const kEigen = kennwerte(eigeneSaetze), kBuch = kennwerte(buchSaetze);
const zeile = (name, k) => console.log(
  `  ${name.padEnd(34)} n=${String(k.anzahl).padStart(4)}   Median ${k.median}   ` +
  `Mittel ${k.mittel.toFixed(1)}   max ${k.max}`);
zeile('verfasst (vocab-data.js)', kEigen);
zeile('Lehrwerk (belegt, Massstab)', kBuch);

const zuLang = VOCAB_DATA.filter(v =>
  v.sentAr && !istMetasprache(v.sentAr) && wortzahl(v.sentAr) > kBuch.max);
if (zuLang.length){
  console.log(`\n  ⚠ ${zuLang.length} verfasste(r) Satz/Saetze laenger als der laengste Buchsatz (${kBuch.max} Woerter):`);
  zuLang.forEach(v => console.log(`     ${v.id}  ${wortzahl(v.sentAr)} Woerter  ${v.sentAr}`));
  console.log('  Kuerzen - oder begruenden, warum dieser Satz laenger sein muss.');
} else {
  console.log(`\n  ok  Kein verfasster Satz laenger als der laengste Buchsatz (${kBuch.max} Woerter).`);
}
if (kEigen.median > kBuch.median){
  console.log(`  ⚠ Der Median der verfassten Saetze (${kEigen.median}) liegt ueber dem des Lehrwerks (${kBuch.median}).`);
}

/* ⛔ Ab dem 21.08.2026 werden die Befunde ALLER Quellen zusammengezaehlt.
   Vorher hing der Exitcode nur an der Eichung ganz unten (`if (schief)`):
   ein echter Kasusfehler in einem Beispielsatz wurde gemeldet und dann
   fallengelassen. Dabei steht dieses Skript im Nachtschicht-Skill als
   Pflichtpruefung neben validate.js.
   [[pruefwerkzeug_mit_eingebauter_antwort]] [[ausfall_ist_unsichtbar_gebaut]] */
let gesamtFehler = 0, gesamtUnklar = 0, gesamtGeprueft = 0;

for (const q of quellen){
  console.log(`\n=== ${q.name} ===`);
  let geprueft = 0, mitFehler = 0, unklar = 0;
  const unsichtbarGesamt = [];
  const befunde = [];

  for (const s of q.saetze){
    const teile = analysiereSatz(s.ar);
    /* dhu / dhi (js/irab.js, seit v710): die Endung ist ein Buchstabe, `stimmt` bleibt dort
       null. Deshalb hier der Vergleich: verlangt die Rolle einen anderen Fall als der
       Buchstabe (dhu nach einer Praeposition), ist der Satz falsch vokalisiert. */
    const fehler = teile.filter(t => t.stimmt === false
      || (t.erwartet && dhuKasus(t.wort) && dhuKasus(t.wort) !== t.erwartet));
    /* „keine Endung zu lesen" hat zwei ganz verschiedene Gruende. Bis zum
       18.08.2026 standen beide in einer Zahl, und die klang wie ein Mangel. */
    const ohneEndung = teile.filter(t => t.erwartet && !t.gelesen);
    const offen      = ohneEndung.filter(t => !endungUnsichtbar(t.wort));
    const unsichtbar = ohneEndung.filter(t => endungUnsichtbar(t.wort));
    if (unsichtbar.length) unsichtbarGesamt.push(...unsichtbar.map(t => t.wort + '  — ' + endungUnsichtbar(t.wort)));
    geprueft++;
    if (offen.length) unklar++;
    if (fehler.length){
      mitFehler++;
      befunde.push({ s, fehler, teile });
    }
    if (ALLE){
      console.log(`\n${s.id}  ${s.ar}`);
      teile.forEach(t => console.log(
        `   ${t.wort.padEnd(16)} ${String(t.rolle).padEnd(30)} ` +
        `erwartet ${t.erwartet || '-'}  gelesen ${t.gelesen ? t.gelesen.zeichen : '-'}` +
        `${t.stimmt === false ? '   <-- passt nicht' : ''}`));
    }
  }

  console.log(`${geprueft} Saetze geprueft, ${mitFehler} mit mindestens einer unpassenden Endung, ` +
              `${unklar} mit einem Wort, dessen Kasusendung fehlt, obwohl sie sichtbar sein muesste.`);
  gesamtGeprueft += geprueft; gesamtFehler += mitFehler; gesamtUnklar += unklar;
  if (unsichtbarGesamt.length){
    const einmalig = [...new Set(unsichtbarGesamt)];
    console.log(`  dazu ${unsichtbarGesamt.length} Wort/Woerter, deren Endung nach arabischer Regel ` +
                `gar nicht sichtbar ist — KEIN Mangel:`);
    einmalig.forEach(x => console.log('     ' + x));
  }
  if (!wortschatz.length && mitFehler){
    console.log('ACHTUNG: ohne Wortarten sind diese Befunde nicht belastbar - ein Verb am');
    console.log('Satzanfang wird dann als Nomen gelesen. Erst `node werkzeuge/hole-vokabeln.mjs`');
    console.log('laufen lassen, dann noch einmal pruefen.');
  }

  if (!ALLE && befunde.length){
    console.log('');
    befunde.forEach(b=>{
      const wo = b.s.seite ? ` (Buch S. ${b.s.seite})` : '';
      console.log(`  ${b.s.id}${wo}  ${b.s.ar}`);
      console.log(`     ${b.s.de || ''}`);
      b.fehler.forEach(f => console.log(
        `     ${f.wort}  ist ${f.rolle}, das verlangt ${f.erwartet}, ` +
        /* dhu / dhi haben kein gelesenes Zeichen — dort spricht der Buchstabe (dhuKasus). */
        `geschrieben steht aber ${f.gelesen ? f.gelesen.zeichen : 'der Buchstabe für ' + dhuKasus(f.wort)}`));
      console.log('');
    });
  }
}

/* ===================== Lexikon-Vergleich =====================
   ⛔ Der Befund vom 18.08.2026: dieses Werkzeug laedt data/vokabeln-*.js
   VOLLSTAENDIG (4433 Eintraege, 1606 Verben). Die App laedt nur, was Elias
   freigeschaltet hat — im Browser gemessen 321 Eintraege mit 5 Verben. Die
   Zerlegung haengt daran, und 9 der 208 Saetze kamen dadurch verschieden
   heraus. Jedes "0 Fehler" oben galt fuer einen Zustand, den es bei ihm nicht
   gibt.

   Deshalb laeuft hier zum Schluss beides gegeneinander. Das kleine Lexikon ist
   vocab-data.js allein — der unguenstigste Fall, also die richtige Untergrenze
   ([[milder-bezugspunkt-verdeckt-mangel]]). */
/* ⛔⛔ 17.09.2026: NUR BUCHAUSWAHLEN, IN DENEN DER SATZ BEI IHM ERSCHEINT.

   Bis heute verglich dieser Abschnitt „vocab-data.js + EIN Buch" gegen
   „vocab-data.js allein" und zeigte je Stand sechs Saetze, dann „… und 11
   weitere". Zwei Fehler steckten darin, beide am selben Abend gemessen:
     1. Ein Satz zu einer Buchvokabel erscheint in der App NUR, wenn sein Buch
        geladen ist (js/buecher.js, saetzeNachtragen). Sechzehn Verbsaetze aus
        Bayna Yadayk 1 standen deshalb seit Wochen als „anders" da — verglichen
        mit einem Stand OHNE ihr Buch, den es fuer sie gar nicht gibt. Darunter,
        im abgeschnittenen Rest, der eine echte Fehler: الْعَمَلِ als Verb in
        SEINEM Stand (madina-1 + bayna-yadayk-1). Weil die Liste als „bekannt"
        galt, las niemand nach.
     2. Den Stand „eigenes Buch + ein weiteres" prueften wir nie. Meine
        Korrektur fuer جَدُّ (46004) beruhte am selben Abend genau auf dem
        Scheinstand „vocab-data + madina-2" und war unnoetig: in JEDEM Stand
        mit bayna-yadayk-1 las der Erklaerer es richtig.
   Jetzt: je Satz seine Heimat — ein Buch, oder „immer" (vocab-data.js, seine
   eigenen Woerter, Fachbegriffe, Lehrbuch, laengere Saetze). Verglichen wird
   die Heimat gegen „Heimat + je ein weiteres Buch", jede Abweichung ganz.
   ⛔ SCHWER und damit rot: ein Wort wechselt zwischen فِعْل und Nicht-Verb, oder
   ein Kasusbefund kommt oder geht — dann lehrt die App je nach Buchhaken
   etwas anderes, und eines davon ist falsch.
   Leicht (nur angezeigt): eine Rolle wird mit mehr Wissen genauer, z. B.
   „Anschluss mit وَ" → خَبَر.
   ⚠️ Das Lexikon enthaelt die Fachbegriffe: js/kern.js schiebt sie in der App
   in VOCAB_DATA, der alte Vergleich kannte sie nicht.
   [[app_auswahl_entscheidet]] · [[fehler_trifft_mehr_als_gemeldet]] */
console.log(String.fromCharCode(10) + '=== LEXIKON-VERGLEICH: sieht Elias in jeder Buchauswahl dieselbe Zerlegung? ===');
let lexikonSchwer = 0;
{
  /* ⭐ 12.10.2026: DIE WORTGRUPPE „KORAN HÄUFIGSTE" IST HIER EIN BUCH WIE DIE ANDEREN.
     Seit heute tragen 15 ihrer Karten einen Satz (data/beispielsaetze.js, kh-…).
     Ohne diesen Eintrag meldete der Vergleich sie als „Id, die in keinem Buch
     steht — sie erscheinen nie": das stimmte nicht (sie erscheinen, sobald er die
     Gruppe anhakt, js/buecher.js haengt ihre Karten wie ein Buch ein), und vor
     allem fielen sie damit aus dem Vergleich heraus. Jetzt gilt fuer sie dasselbe
     wie fuer jeden Buchsatz: Heimat = die Gruppe, verglichen gegen „Gruppe + je
     ein weiteres Buch". Und jeder ANDERE Satz wird zusaetzlich mit der Gruppe im
     Lexikon zerlegt — so faellt auf, wenn ein Koranwort die Zerlegung eines
     vorhandenen Satzes aendert, bevor er die Gruppe anhakt. */
  const KORAN_GRUPPE = 'koran-haeufig';
  const buchKarten = Object.assign({}, fenster.VOKABELN || {});
  {
    const koranDatei = P + 'koran-haeufig-data.js';
    if (fs.existsSync(koranDatei)){
      const liste = (new Function(fs.readFileSync(koranDatei, 'utf8')
        + '\nreturn (typeof KORAN_HAEUFIG !== "undefined" && Array.isArray(KORAN_HAEUFIG)) ? KORAN_HAEUFIG : [];'))();
      if (liste.length) buchKarten[KORAN_GRUPPE] = liste.map(e => Object.assign({}, e, { book: KORAN_GRUPPE, chapter: e.kap }));
    }
  }
  const BUECHER = Object.keys(buchKarten);
  const buchVon = new Map();
  for (const b of BUECHER) for (const w of buchKarten[b])
    if (!buchVon.has(String(w.id))) buchVon.set(String(w.id), b);
  const immerIds = new Set(VOCAB_DATA.map(w => String(w.id)));
  for (const w of FACHBEGRIFF_VOKABELN) if (w) immerIds.add(String(w.id));
  /* quellen[0] vocab-data.js und quellen[1] Lehrbuch sind immer da; in
     quellen[2] (data/beispielsaetze.js) haengt es an der Id. */
  const alleSaetze = [];
  quellen.forEach((q, qi) => q.saetze.forEach(s => {
    const id = String(s.id);
    /* hs: = Hoersatz (hoersaetze-data.js) — haengt an keiner Karte, sondern an seinem Hoervorrat. */
    /* <id>#pl / <id>#du (30.11.2026): Sätze der Mehrzahl- und Dualkarten. Die Karte entsteht zur Laufzeit aus der
       Grundkarte (kartenSatz() in js/kern.js) und gehört deshalb in deren Buch. */
    const grundId = id.replace(/#(pl|du|pr)$/, '');   /* #pr = Gegenwartskarte (30.11.2026), gehört wie #pl/#du ins Buch des Verbs */
    const heimat = (qi < 2 || immerIds.has(id) || immerIds.has(grundId) || id.startsWith('satz-lang-') || id.startsWith('hs:')) ? null : (buchVon.get(id) || buchVon.get(grundId) || 'verwaist');
    alleSaetze.push(Object.assign({}, s, { heimat }));
  }));
  const lexikonFuer = buecher => {
    const lex = VOCAB_DATA.slice();
    const ids = new Set(lex.map(w => String(w.id)));
    const dazu = w => { if (w && !ids.has(String(w.id))){ ids.add(String(w.id)); lex.push(w); } };
    FACHBEGRIFF_VOKABELN.forEach(dazu);
    for (const b of buecher) (buchKarten[b] || []).forEach(dazu);
    return lex;
  };
  /* فِعْل als Zeichenfolge aus Codepoints — nie sichtbar kopiert, siehe js/irab.js */
  const VERB = String.fromCharCode(0x0641, 0x0650, 0x0639, 0x0652, 0x0644);
  const befunde = [];
  let vergleiche = 0;
  for (const heimat of [null].concat(BUECHER)){
    const gruppe = alleSaetze.filter(s => s.heimat === heimat);
    if (!gruppe.length) continue;
    const eigen = heimat ? [heimat] : [];
    setzeLexikon(lexikonFuer(eigen));
    const grund = gruppe.map(s => analysiereSatz(s.ar));
    for (const weiteres of BUECHER){
      if (weiteres === heimat) continue;
      setzeLexikon(lexikonFuer(eigen.concat(weiteres)));
      gruppe.forEach((s, i) => {
        vergleiche++;
        const r = analysiereSatz(s.ar);
        const d = grund[i].map((t, k) => [t, r[k]]).filter(([a, b]) => b && a.rolle !== b.rolle);
        if (!d.length) return;
        const schwer = d.some(([a, b]) => (a.rolle === VERB) !== (b.rolle === VERB)
                                        || (a.stimmt === false) !== (b.stimmt === false));
        befunde.push({ s, weiteres, d, schwer });
      });
    }
  }
  lexikonSchwer = befunde.filter(b => b.schwer).length;
  const verwaist = alleSaetze.filter(s => s.heimat === 'verwaist');
  console.log(`  ${alleSaetze.length} Saetze (${alleSaetze.filter(s => !s.heimat).length} immer sichtbar, `
    + `${alleSaetze.length - alleSaetze.filter(s => !s.heimat).length - verwaist.length} an ihr Buch gebunden), `
    + `${vergleiche} Vergleiche → ${befunde.length} Abweichung(en), davon ${lexikonSchwer} schwer.`);
  for (const b of befunde){
    console.log(`  ${b.schwer ? '⛔' : '· '} ${b.s.id}  [${b.s.heimat || 'immer'} + ${b.weiteres}]  ${b.s.ar}`);
    for (const [a, c] of b.d)
      console.log('        ' + a.wort.padEnd(14) + 'ohne: ' + String(a.rolle).padEnd(30) + (a.stimmt === false ? '✘ ' : '  ')
        + '| mit ' + b.weiteres + ': ' + c.rolle + (c.stimmt === false ? ' ✘' : ''));
  }
  if (verwaist.length)
    console.log('  ⚠ ' + verwaist.length + ' Satz/Saetze zu einer Id, die in keinem Buch steht — sie erscheinen nie: '
      + verwaist.map(s => s.id).join(', '));
  if (!befunde.length)
    console.log('  ok  Jeder Satz wird in jeder Buchauswahl, in der er erscheint, gleich zerlegt.');
  else if (!lexikonSchwer)
    console.log('  ok  Keine schwere Abweichung — die obigen werden mit mehr Buechern nur genauer.');
  /* Das Lexikon so zuruecklassen, wie der Rest der Datei es erwartet. */
  setzeLexikon(wortschatz);
}

/* ==========================================================================
   EICHUNG: taugen die beiden Handlisten in js/irab.js noch?

   ⛔ JARR_LAM_VOLL und VERBEN entscheiden ueber die Zerlegung und werden von
   Hand gepflegt. Faellt eine Zeile heraus oder verrutscht ein Zeichen,
   meldet niemand etwas — die Saetze werden nur wieder falsch gelesen. Am
   21.08.2026 stand فَضَلَ nicht in VERBEN, und الْمَالَ galt daraufhin als
   نَعْت statt als مَفْعُول بِهِ.

   ⭐ Geprueft wird die ECHTE, geladene Funktion aus js/irab.js, nicht eine
   nachgebaute Kopie — sonst eicht sich der Test an sich selbst.
   Jeder Fall traegt seine Begruendung; die NEIN-Faelle sind die wichtigen.
   ========================================================================== */
{
  const EICH_JARR = [
    ['\u0644\u064E\u0643\u064E.', true,  'lakа mit Punkt — der am 21.08. gemeldete Fall'],
    ['\u0644\u064E\u0643\u0650',  true,  'laki, weiblich'],
    ['\u0648\u0644\u064E\u0647\u064F', true, 'wa-lahu — das Anschluss-Waw wird abgeschnitten'],
    ['\u0628\u0650\u0643\u064E',  true,  'bika — das angeschriebene bi zaehlt mit'],
    ['\u0644\u064E\u0647\u064E\u0627', false, 'laha — madina-3 fuehrt es als VERB, gleiche Vokalisierung'],
    ['\u0644\u064E\u0643\u0650\u0646\u0651\u064E', false, 'lakinna (aber) — Schwester von inna, kein jarr'],
    ['\u0644\u0643', false, 'ohne Harakat — der Skelettvergleich darf NICHT greifen'],
    ['\u0627\u0644\u0652\u0643\u0650\u062A\u064E\u0627\u0628\u064F', false, 'ein gewoehnliches Nomen']
  ];
  const EICH_VERB = [
    ['\u062F\u064E\u0623\u064E\u0628\u064E', true,  'daaba — madina-1 K24, am 21.08. nachgetragen'],
    ['\u0641\u064E\u0636\u064E\u0644\u064E', true,  'fadala — dito'],
    ['\u0627\u0650\u0633\u062A\u064E\u0630\u0652\u0643\u064E\u0631\u064E', true, 'istadhkara — Form X'],
    ['\u0641\u064E\u0636\u0652\u0644\u064C', false, 'fadlun (Gunst) — Tanwin, also nie ein Verb'],
    ['\u062F\u064E\u0623\u0652\u0628\u064C', false, 'dabun (Gewohnheit) — dito'],
    ['\u0627\u0644\u0652\u0643\u0650\u062A\u064E\u0627\u0628\u064F', false, 'ein gewoehnliches Nomen']
  ];

  let schief = 0;
  const eiche = (liste, fn, name) => {
    const falsch = liste.filter(([w, soll]) => fn(w) !== soll);
    if (falsch.length){
      schief += falsch.length;
      console.log('  ⛔ ' + name + ': ' + falsch.length + ' von ' + liste.length + ' Eichfaellen falsch.');
      falsch.forEach(([w, soll, warum]) =>
        console.log('     ' + w + '  ist ' + fn(w) + ', soll ' + soll + '  — ' + warum));
    } else {
      console.log('  ok ' + name + ': ' + liste.length + ' von ' + liste.length + ' Eichfaellen richtig.');
    }
  };

  console.log('');
  console.log('=== EICHUNG der Handlisten in js/irab.js ===');
  eiche(EICH_JARR, istJarrLamVoll, 'JARR_LAM_VOLL (لَكَ ist kein خَبَر)');

  /* ⛔⛔ OHNE LEXIKON PRUEFEN — sonst misst dieser Test nichts.
     Erster Anlauf am 21.08.2026: فَضَلَ aus VERBEN entfernt, und die Eichung
     blieb GRUEN. giltAlsVerb fragt zuerst `wortart(w)`, und dieses Skript
     hat 4.447 Vokabeln geladen — darunter فَضَلَ. Die Liste wurde also gar
     nicht befragt. Genau davor soll sie aber schuetzen: sie traegt die
     Faelle, in denen das Lexikon NICHT geladen ist, weil Elias das Buch
     abgewaehlt hat. [[pruefwerkzeug_mit_eingebauter_antwort]]
     [[app_auswahl_entscheidet]] */
  setzeLexikon(null);
  eiche(EICH_VERB, giltAlsVerb,    'VERBEN + traegtTanwin (ohne Lexikon)');
  /* ⛔⛔ DIE REGELN VOM 17.09.2026 — jede mit einem Fall, an dem sie scheitern kann.

     Artikel: MIT einem Mini-Lexikon, in dem das Verb steht. Ohne Lexikon waere
     al-amali auch ohne die Regel kein Verb, und der Test maesse nichts — die
     Falle vom 21.08. oben, nur andersherum. Deshalb die Gegenprobe amila: sie
     zeigt, dass das Mini-Lexikon ueberhaupt wirkt.
     Saetze: geprueft wird nur ASCII (erwartet/stimmt), keine arabischen
     Rollennamen — ein Vergleich mit kopiertem Arabisch kann an der Reihenfolge
     der Zeichen scheitern, ohne dass es jemand sieht.
     [[pruefwerkzeug_mit_eingebauter_antwort]] */
  const mitLexikon = (eintraege, fn) => { setzeLexikon(eintraege); try { return fn(); } finally { setzeLexikon(null); } };
  const EICH_ARTIKEL = [
    /* [Wort, Verb im Mini-Lexikon, soll giltAlsVerb, warum] */
    ['\u0627\u0644\u0652\u0639\u064E\u0645\u064E\u0644\u0650.', '\u0639\u064E\u0645\u0650\u0644\u064E', false, 'al-amali (50466, in SEINEM Stand als Verb gelesen) — Artikel, also nie ein Verb'],
    ['\u0639\u064E\u0645\u0650\u0644\u064E', '\u0639\u064E\u0645\u0650\u0644\u064E', true, 'Gegenprobe: amila selbst bleibt ein Verb — das Mini-Lexikon wirkt'],
    ['\u0648\u064E\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F', '\u062D\u064E\u0645\u0650\u062F\u064E', false, 'wa-l-hamdu (mb1-63-3, mit madina-3 als Verb gelesen)'],
    ['\u0627\u0650\u0644\u0652\u062A\u064E\u0641\u064E\u062A\u064E', '\u0627\u0650\u0644\u0652\u062A\u064E\u0641\u064E\u062A\u064E', true, 'Form VIII mit al- vorn: Kasra auf dem Alif, kein Artikel'],
    ['\u0627\u0644\u0652\u062A\u064E\u0641\u064E\u062A\u064E', '\u0627\u0650\u0644\u0652\u062A\u064E\u0641\u064E\u062A\u064E', true, 'dasselbe mitten im Satz ohne Kasra: Sonnenbuchstabe ta ohne Schadda, kein Artikel']
  ];
  eiche(EICH_ARTIKEL.map(([w, , soll, warum]) => [w, soll, warum]),
        w => { const e = EICH_ARTIKEL.find(x => x[0] === w); return mitLexikon([{ ar: e[1], type: 'verb' }], () => giltAlsVerb(e[0])); },
        'Artikel ist kein Verb (mit Mini-Lexikon)');
  /* ⛔⛔ DER masdar IST EIN NOMEN (25.09.2026, js/irab.js setzeLexikon).
     Mit madina-3 galt أَفْرَادُ im Lehrbuchsatz by1-85-1 als Verb: madina-3
     führt أَفْرَدَ mit der Grundform إِفْرَاد, und die stand mit der Wortart
     ihres Eintrags im Lexikon. Wieder mit Mini-Lexikon und Gegenprobe (das
     Verb selbst bleibt eines), sonst misst der Fall nichts. Störtest: mit der
     alten irab.js ist der erste Fall `true` (gemessen 25.09.2026). */
  const EICH_MASDAR = [
    /* [Wort, soll giltAlsVerb, warum] — Mini-Lexikon: afrada, masdar ifrad */
    ['أَفْرَادُ', false, 'afradu (by1-85-1, mit madina-3 als Verb gelesen) — Plural von fard, nicht der masdar ifrad'],
    ['أَفْرَدَ', true, 'Gegenprobe: afrada selbst bleibt ein Verb — das Mini-Lexikon wirkt']
  ];
  const MINI_MASDAR = [{ ar: 'أَفْرَدَ', type: 'verb',
                         masdar: 'إِفْرَاد' }];
  eiche(EICH_MASDAR, w => mitLexikon(MINI_MASDAR, () => giltAlsVerb(w)),
        'masdar ist kein Verb (mit Mini-Lexikon)');
  const EICH_SATZ = [
    /* [Satz, Pruefung an analysiereSatz(), warum] */
    ['\u0648\u064E\u0627\u0644\u0650\u062F\u064F \u0627\u0644\u0637\u064E\u0651\u0627\u0644\u0650\u0628\u0650 \u0645\u064F\u0647\u064E\u0646\u0652\u062F\u0650\u0633\u064C.', r => r[1].erwartet === 'jarr' && r[1].stimmt === true,
      'walidu — das wa ist Wurzelbuchstabe, nicht wa + Artikel: at-talibi ist mudaf ilayh'],
    ['\u0622\u0645\u0650\u0646\u064E\u0629\u064F \u0648\u064E\u0641\u064E\u0627\u0637\u0650\u0645\u064E\u0629\u064F \u0641\u0650\u064A \u0627\u0644\u0652\u0628\u064E\u064A\u0652\u062A\u0650.', r => r[1].erwartet !== 'jarr' && r[1].stimmt !== false,
      'Name + wa + Name — keine Idafa, wa-fatimatu ist ein neues Glied'],
    ['\u0643\u0650\u062A\u064E\u0627\u0628\u064F \u0627\u0644\u0637\u064E\u0651\u0627\u0644\u0650\u0628\u064F.', r => r[1].stimmt === false,
      'Gegenprobe: der falsche Nominativ im mudaf ilayh wird WEITER gemeldet (die wa-Regel ist bewusst eng)']
  ];
  eiche(EICH_SATZ.map(([satz, , warum]) => [satz, true, warum]),
        satz => EICH_SATZ.find(e => e[0] === satz)[1](analysiereSatz(satz)),
        'Satzrollen: walid und Name + wa + Name');

  /* ⭐ Drei Lesefehler, die die Sätze von Kapitel 13 sichtbar machten (04.10.2026,
     v649): das Hinweiswort der Mehrzahl ist مُبْتَدَأ wie هَذَا (vorher hieß es nur
     „unveränderlich", und das Nomen dahinter galt als مُبْتَدَأ — Übung 1 hätte es
     so gewertet); ein Wort auf Ḍamma ohne Verbform ist kein Verb, auch wenn ein
     geladenes Buch ein Verb mit demselben Gerüst führt; direkt nach يَا steht der
     Angerufene, nie ein نَعْت. Zwei Gegenproben halten die Ḍamma-Regel eng.
     Mit der Fassung von v648 gemessen: die Fälle 1, 2, 3 und 6 werden rot.
     [Satz, Mini-Lexikon oder null, Prüfung an analysiereSatz(), warum] */
  const EICH_K13 = [
    ['هَؤُلَاءِ طُلَّابٌ.', null, r => /^مُبْتَدَأ/.test(r[0].rolle) && r[1].rolle === 'خَبَر',
      'haulai ist mubtada, das Nomen dahinter khabar — wie bei hadha'],
    ['أُولَئِكَ رِجَالٌ.', null, r => /^مُبْتَدَأ/.test(r[0].rolle) && r[1].rolle === 'خَبَر',
      'ulaika ebenso'],
    ['هَذَا مُوسَى وَعَبْدُ اللهِ.', [{ ar: 'عَبَدَ', type: 'verb', de: 'anbeten' }], r => r[2].rolle !== 'فِعْل',
      'wa-abdu auf Damma ist kein Verb, auch wenn das Lexikon abada kennt'],
    ['ذَهَبَ الطَّالِبُ.', [{ ar: 'ذَهَبَ', type: 'verb', de: 'gehen' }], r => r[0].rolle === 'فِعْل',
      'Gegenprobe: das echte Verb auf Fatha bleibt Verb'],
    ['سَيَذْهَبُ الطَّالِبُ.', [{ ar: 'ذَهَبَ', type: 'verb', de: 'gehen' }], r => r[0].rolle === 'فِعْل',
      'Gegenprobe: die Zukunft auf Damma bleibt Verb (sa + Gegenwart)'],
    ['أَيْنَ أَبْنَاؤُكَ يَا عَلِيُّ؟', [{ ar: 'عَلِيٌّ', type: 'adjective', de: 'erhaben' }], r => r[3].rolle === 'مُنَادَى',
      'nach ya steht der Angerufene, auch wenn das Lexikon das Wort als Adjektiv fuehrt']
  ];
  eiche(EICH_K13.map(([satz, , , warum]) => [satz, true, warum]),
        satz => { const e = EICH_K13.find(x => x[0] === satz); return e[1] ? mitLexikon(e[1], () => e[2](analysiereSatz(satz))) : e[2](analysiereSatz(satz)); },
        'Kapitel 13: Hinweiswort der Mehrzahl, Nomen auf Damma, Angerufener');

  /* ⭐ Kapitel 13 Teil B (v650, 05.10.2026) — zwei Regeln in js/irab.js:
     (1) ـكُنَّ und ـهُنَّ sind Besitzendungen, in beiden Zeichenfolgen
         (schaddaSuffixAb); vorher wurden sie nie erkannt.
     (2) Eine Besitzendung macht das Wort BESTIMMT: ein unbestimmtes Adjektiv
         dahinter ist die Aussage (خَبَر), eines mit Artikel ein نَعْت.
     Gemessen mit dem Zerleger von v649: die Fälle 1 bis 7 fallen durch, die
     zwei Gegenproben bestehen. Das Mini-Lexikon macht die Fälle unabhängig
     davon, welche Bücher geladen sind. */
  const ADJ_K13B = [{ ar: 'قَرِيبٌ', type: 'adjective', de: 'nah' }, { ar: 'جَدِيدٌ', type: 'adjective', de: 'neu' }];
  const EICH_K13B = [
    ['بَيْتُهُنَّ قَرِيبٌ مِنَ الْمَدْرَسَةِ.', ADJ_K13B, r => /^مُبْتَدَأ/.test(r[0].rolle) && r[0].stimmt === true && r[1].rolle === 'خَبَر',
      'baytuhunna: die Endung -hunna wird abgenommen (Damma davor = raf), nah ist die Aussage'],
    ['بَيْتُهُنَّ قَرِيبٌ.', ADJ_K13B, r => /^مُبْتَدَأ/.test(r[0].rolle) && r[0].stimmt === true && r[1].rolle === 'خَبَر',
      'dasselbe mit der Schadda VOR dem Fatha (nicht NFC) — beide Zeichenfolgen gelten'],
    ['أَبُوهُنَّ الشَّيْخُ بِلَالٌ.', null, r => /^مُبْتَدَأ/.test(r[0].rolle) && r[1].rolle === 'خَبَر',
      'hinter abuhunna steht die Aussage, kein mudaf ilayh — die Endung ist schon der Besitzer'],
    ['هَؤُلَاءِ طَبِيبَاتٌ. أَزْوَاجُهُنَّ مُدَرِّسُونَ.', null, r => r[2].stimmt === true && r[3].rolle === 'خَبَر',
      'azwajuhunna: Endung passt, die Lehrer sind die Aussage'],
    ['كِتَابُكُنَّ جَدِيدٌ.', ADJ_K13B, r => /^مُبْتَدَأ/.test(r[0].rolle) && r[0].stimmt !== false && r[1].rolle === 'خَبَر',
      'die zweite Endung mit Schadda, -kunna'],
    ['بَيْتُهُ قَرِيبٌ.', ADJ_K13B, r => r[1].rolle === 'خَبَر',
      'auch mit -hu: unbestimmtes Adjektiv hinter einem Wort mit Besitzendung ist die Aussage'],
    ['بَيْتُهُ الْجَدِيدُ قَرِيبٌ.', ADJ_K13B, r => /^نَعْت/.test(r[1].rolle) && r[2].rolle === 'خَبَر',
      'Adjektiv MIT Artikel hinter der Besitzendung ist nat, das unbestimmte danach die Aussage'],
    ['هَذَا بَيْتٌ قَرِيبٌ.', ADJ_K13B, r => /^نَعْت/.test(r[2].rolle),
      'Gegenprobe: unbestimmt hinter unbestimmt bleibt nat'],
    ['الْبَيْتُ الْقَرِيبُ جَدِيدٌ.', ADJ_K13B, r => /^نَعْت/.test(r[1].rolle) && r[2].rolle === 'خَبَر',
      'Gegenprobe: bestimmt hinter bestimmt bleibt nat']
  ];
  eiche(EICH_K13B.map(([satz, , , warum]) => [satz, true, warum]),
        satz => { const e = EICH_K13B.find(x => x[0] === satz); return e[1] ? mitLexikon(e[1], () => e[2](analysiereSatz(satz))) : e[2](analysiereSatz(satz)); },
        'Kapitel 13 Teil B: Besitzendung mit Schadda, Bestimmtheit durch Besitzendung');

  /* ⭐ نَعْت des مُضَاف hinter dem مُضَاف إِلَيْه (17.09.2026, js/irab.js
     mudafFuerNat). Beleg nat-wen-beschreibt-01: „Man muss immer gucken, wer
     beschreibt wen" — die Endung entscheidet. Zwei Gegenproben halten die
     Regel eng: im Genitiv bleibt es نَعْت des مُضَاف إِلَيْه, und ein
     männliches Adjektiv im Nominativ hinter einem weiblichen مُضَاف bleibt ein
     gemeldeter Fehler. Arabisch aus Codepoints. [[zeichenklasse_nie_sichtbar_kopieren]] */
  {
    const z = (...c) => String.fromCharCode(...c);
    const HAQIBATU = z(0x062D,0x064E,0x0642,0x0650,0x064A,0x0628,0x064E,0x0629,0x064F);
    const ATTALIBI = z(0x0627,0x0644,0x0637,0x064E,0x0651,0x0627,0x0644,0x0650,0x0628,0x0650);
    const JAMILATU = z(0x0627,0x0644,0x0652,0x062C,0x064E,0x0645,0x0650,0x064A,0x0644,0x064E,0x0629,0x064F);
    const JAMILATI = z(0x0627,0x0644,0x0652,0x062C,0x064E,0x0645,0x0650,0x064A,0x0644,0x064E,0x0629,0x0650);
    const JADIDU   = z(0x0627,0x0644,0x0652,0x062C,0x064E,0x062F,0x0650,0x064A,0x062F,0x064F);
    const ALA_MAKTABI = z(0x0639,0x064E,0x0644,0x064E,0x0649, 0x20, 0x0627,0x0644,0x0652,0x0645,0x064E,0x0643,0x0652,0x062A,0x064E,0x0628,0x0650);
    const HUWA_IBNU_MUDIRI = z(0x0647,0x064F,0x0648,0x064E, 0x20, 0x0627,0x0650,0x0628,0x0652,0x0646,0x064F, 0x20,
                               0x0627,0x0644,0x0652,0x0645,0x064F,0x062F,0x0650,0x064A,0x0631,0x0650);
    const s = (...w) => w.join(' ') + '.';
    const EICH_NAT = [
      [s(HAQIBATU, ATTALIBI, JAMILATU, ALA_MAKTABI), r => r[2].rolle === 'نَعْت (zum مُضَاف davor)' && r[2].stimmt === true,
        'haqibatu t-talibi l-jamilatu — Nominativ + ة wie der مُضَاف: die schöne Tasche des Studenten'],
      [s(HUWA_IBNU_MUDIRI, JADIDU), r => r[3].erwartet === 'raf' && r[3].stimmt === true,
        'das Beispiel des Lehrers (Folge 14): ibnu l-mudiri l-jadidu — beschreibt den Sohn'],
      [s(HAQIBATU, ATTALIBI, JAMILATI, ALA_MAKTABI), r => r[2].erwartet === 'jarr' && !/zum/.test(r[2].rolle),
        'Gegenprobe: im Genitiv bleibt es نَعْت des مُضَاف إِلَيْه'],
      [s(HAQIBATU, ATTALIBI, JADIDU, ALA_MAKTABI), r => r[2].stimmt === false,
        'Gegenprobe: männlich im Nominativ hinter weiblichem مُضَاف — weiter ein Fehler']
    ];
    eiche(EICH_NAT.map(([satz, , warum]) => [satz, true, warum]),
          satz => EICH_NAT.find(e => e[0] === satz)[1](analysiereSatz(satz)),
          'نَعْت des مُضَاف hinter dem مُضَاف إِلَيْه');
  }
  /* ⛔⛔ وَ ALS WURZELBUCHSTABE MITTEN IM SATZ und يَا VOR EINEM مُضَاف
     (25.09.2026, js/irab.js waGehoertZumWort und der مُنَادَى-Zweig). OHNE
     Lexikon geprüft: die Regel liest die Schrift, nicht den Wortschatz — sonst
     hinge die Zerlegung an seiner Buchauswahl. Zwei Gegenproben halten die
     Regeln eng. Störtest: mit der irab.js von vor dieser Änderung sind die
     Fälle 4, 7 und 8 falsch (gemessen 25.09.2026, scratchpad eich-c-probe.mjs;
     damals 1, 4 und 5 — seit dem 30.09. stehen drei Fälle davor). Die Fälle 1
     und 2 (وَ + Artikel ist kein نَعْت) sind mit der irab.js vor dem 30.09.2026
     beide „نَعْت" (gemessen), Fall 3 ist ihre Gegenprobe.
     Arabisch aus Codepoints. [[zeichenklasse_nie_sichtbar_kopieren]] */
  {
    const z = (...c) => String.fromCharCode(...c);
    const HADHA      = z(0x0647,0x064E,0x0630,0x064E,0x0627);
    const WALIDUHU   = z(0x0648,0x064E,0x0627,0x0644,0x0650,0x062F,0x064F,0x0647,0x064F);
    const MUDARRISUN = z(0x0645,0x064F,0x062F,0x064E,0x0631,0x0651,0x0650,0x0633,0x064C);
    const WASMUHU    = z(0x0648,0x064E,0x0627,0x0633,0x0652,0x0645,0x064F,0x0647,0x064F);
    const KHALIDUN   = z(0x062E,0x064E,0x0627,0x0644,0x0650,0x062F,0x064C);
    const KHALIDU    = z(0x062E,0x064E,0x0627,0x0644,0x0650,0x062F,0x064F);
    const YA         = z(0x064A,0x064E,0x0627);
    const WALIDI     = z(0x0648,0x064E,0x0627,0x0644,0x0650,0x062F,0x0650,0x064A);
    const ABDA       = z(0x0639,0x064E,0x0628,0x0652,0x062F,0x064E);
    const ALLAHI     = z(0x0627,0x0644,0x0644,0x0651,0x064E,0x0647,0x0650);
    /* 30.09.2026: وَ + Nomen mit اَلْ hinter einem bestimmten Nomen ist kein نَعْت. */
    const ALKITABU   = z(0x0627,0x0644,0x0652,0x0643,0x0650,0x062A,0x064E,0x0627,0x0628,0x064F);
    const FI         = z(0x0641,0x0650,0x064A);
    const ALBAYTI    = z(0x0627,0x0644,0x0652,0x0628,0x064E,0x064A,0x0652,0x062A,0x0650);
    const WALMASJIDI = z(0x0648,0x064E,0x0627,0x0644,0x0652,0x0645,0x064E,0x0633,0x0652,0x062C,0x0650,0x062F,0x0650);
    const DHAHABA    = z(0x0630,0x064E,0x0647,0x064E,0x0628,0x064E);
    const ALWALADU   = z(0x0627,0x0644,0x0652,0x0648,0x064E,0x0644,0x064E,0x062F,0x064F);
    const WALBINTU   = z(0x0648,0x064E,0x0627,0x0644,0x0652,0x0628,0x0650,0x0646,0x0652,0x062A,0x064F);
    const ALMADINATI = z(0x0627,0x0644,0x0652,0x0645,0x064E,0x062F,0x0650,0x064A,0x0646,0x064E,0x0629,0x0650);
    const ALMUNAWWARATI = z(0x0627,0x0644,0x0652,0x0645,0x064F,0x0646,0x064E,0x0648,0x0651,0x064E,0x0631,0x064E,0x0629,0x0650);
    const s = (...w) => w.join(' ') + '.';
    const EICH_WAW = [
      [s(ALKITABU, FI, ALBAYTI, WALMASJIDI), r => /^Anschluss mit/.test(r[3].rolle) && r[3].erwartet === null,
        'fi l-bayti wa-l-masjidi — waw + Artikel hinter einem Genitiv ist Anschluss, kein نَعْت (Befund 25.09.2026)'],
      [s(DHAHABA, ALWALADU, WALBINTU), r => /^Anschluss mit/.test(r[2].rolle),
        'dhahaba l-waladu wa-l-bintu — auch hinter dem فَاعِل kein نَعْت'],
      [s(FI, ALMADINATI, ALMUNAWWARATI), r => /^نَعْت/.test(r[2].rolle),
        'Gegenprobe: al-madinati l-munawwarati bleibt نَعْت (zwei bestimmte Nomen ohne waw)'],
      [s(HADHA, WALIDUHU), r => r[1].erwartet === 'raf' && r[1].stimmt === true,
        'hadha waliduhu (BY1 Buchseite 38) — das waw gehoert zum Wort: خَبَر im Nominativ, kein Anschluss'],
      [s(HADHA, MUDARRISUN, WASMUHU, KHALIDUN), r => r[2].erwartet === null,
        'Gegenprobe: wa-smuhu (Sukun nach dem Alif) bleibt Anschluss mit waw, ohne Kasusaussage'],
      [s(YA, KHALIDU), r => r[1].erwartet === 'raf' && r[1].stimmt === true,
        'Gegenprobe: ya khalidu — ya-nida-01 gilt weiter (Damma ohne Tanwin)'],
      [s(YA, WALIDI), r => r[1].erwartet === null,
        'ya walidi (BY1 Buchseite 32) — mit Besitzendung keine Kasusaussage, ya-nida-01 belegt nur den Namen'],
      [s(YA, ABDA, ALLAHI), r => r[1].erwartet === null && r[1].stimmt !== false,
        'ya abda llahi — der angerufene مُضَاف steht nicht auf Damma: kein gemeldeter Fehler mehr']
    ];
    eiche(EICH_WAW.map(([satz, , warum]) => [satz, true, warum]),
          satz => EICH_WAW.find(e => e[0] === satz)[1](analysiereSatz(satz)),
          'waw als Wurzelbuchstabe, ya vor مُضَاف (ohne Lexikon)');
  }
  /* ⛔⛔ FUTUR سَـ, OBJEKT MIT FATHA NACH DEM VERB, NAME VOR ARTIKEL+FATHA,
     يَا NACH DEM VERB (25.09.2026, Zerleger-Befunde (a) und (b) aus den Sätzen
     von Bayna Yadayk 1, Kap. 4). OHNE Lexikon — gebraucht wird nur يَفْعَلُ aus
     VERBEN_MUDARI. Störtest: mit der irab.js von vor diesem Tag sind die Fälle
     1, 3 und 6 falsch; Fall 7 war mit (a), aber ohne !nachNida falsch
     (طَارِقُ als فَاعِل). Gemessen 25.09.2026, scratchpad eich-ab-probe.mjs. */
  {
    const z = (...c) => String.fromCharCode(...c);
    const SATAFALU = z(0x0633,0x064E,0x062A,0x064E,0x0641,0x0652,0x0639,0x064E,0x0644,0x064F);
    const SAYYIDU  = z(0x0633,0x064E,0x064A,0x0651,0x0650,0x062F,0x064F);
    const YAFALU   = z(0x064A,0x064E,0x0641,0x0652,0x0639,0x064E,0x0644,0x064F);
    const ALWAJIBA = z(0x0627,0x0644,0x0652,0x0648,0x064E,0x0627,0x062C,0x0650,0x0628,0x064E);
    const ALWALADU = z(0x0627,0x0644,0x0652,0x0648,0x064E,0x0644,0x064E,0x062F,0x064F);
    const AHMADU   = z(0x0623,0x064E,0x062D,0x0652,0x0645,0x064E,0x062F,0x064F);
    const MADHA    = z(0x0645,0x064E,0x0627,0x0630,0x064E,0x0627);
    const YA       = z(0x064A,0x064E,0x0627);
    const TARIQU   = z(0x0637,0x064E,0x0627,0x0631,0x0650,0x0642,0x064F);
    const KHALIDU  = z(0x062E,0x064E,0x0627,0x0644,0x0650,0x062F,0x064F);
    const MINI_HAMADA = [{ ar: z(0x062D,0x064E,0x0645,0x064E,0x062F,0x064E), type: 'verb',
                           present: z(0x064A,0x064E,0x062D,0x0652,0x0645,0x064E,0x062F,0x064F),
                           imperative: z(0x0627,0x0650,0x062D,0x0652,0x0645,0x064E,0x062F,0x0652) }];
    const s = (...w) => w.join(' ') + '.';
    const EICH_VERBSATZ = [
      ['satafalu (Futur)', () => giltAlsVerb(SATAFALU) === true,
        'sa- vor dem Praesens (BY1 Buchseite 84) — ein Verb, kein مُبْتَدَأ'],
      ['sayyidu', () => giltAlsVerb(SAYYIDU) === false,
        'Gegenprobe: sayyidu faengt mit sa + ya an und bleibt ein Nomen'],
      ['yafalu l-wajiba', () => { const r = analysiereSatz(s(YAFALU, ALWAJIBA)); return r[1].erwartet === 'nasb' && r[1].stimmt === true; },
        'Fatha direkt nach dem Verb: das Objekt, kein فَاعِل (yaghsilu l-malabisa, BY1)'],
      ['yafalu l-waladu l-wajiba', () => { const r = analysiereSatz(s(YAFALU, ALWALADU, ALWAJIBA)); return r[1].erwartet === 'raf' && r[1].stimmt === true && r[2].erwartet === 'nasb' && r[2].stimmt === true; },
        'Gegenprobe: mit Damma bleibt das erste Nomen der فَاعِل'],
      ['yafalu l-wajiba l-waladu', () => { const r = analysiereSatz(s(YAFALU, ALWAJIBA, ALWALADU)); return r[2].erwartet === 'raf' && r[2].stimmt === true; },
        'Objekt vor dem Taeter: das Nomen im Nominativ danach ist der فَاعِل, kein Fehler'],
      ['yafalu ahmadu l-wajiba', () => { const r = analysiereSatz(s(YAFALU, AHMADU, ALWAJIBA)); return r[1].erwartet === 'raf' && r[1].stimmt === true && r[2].erwartet === 'nasb' && r[2].stimmt === true; },
        'Name ohne Tanwin vor Artikel + Fatha ist kein مُضَاف (yusalli ahmadu l-fajra, BY1)'],
      ['madha satafalu ya tariqu', () => { const r = analysiereSatz(MADHA + ' ' + SATAFALU + ' ' + YA + ' ' + TARIQU + '؟'); const v = analysiereSatz(s(YA, KHALIDU)); return r[3].rolle === v[1].rolle && r[3].stimmt === true; },
        'nach Verb + ya: der Angerufene ist مُنَادَى wie in ya khalidu, nicht فَاعِل'],
      /* Nach يَا nie ein Verb (25.09.2026, by1-84-7: mit bayna-yadayk-3 galt
         أَحْمَدُ als فِعْل). Mini-Lexikon mit حَمَدَ; die Gegenprobe zeigt, dass es
         wirkt — für sich allein IST أَحْمَدُ dann ein Verb („ich lobe"). Störtest:
         mit der irab.js vor dieser Regel ist Fall 9 falsch. */
      ['ahmadu allein (Mini-Lexikon)', () => mitLexikon(MINI_HAMADA, () => giltAlsVerb(AHMADU)) === true,
        'Gegenprobe: mit hamada im Lexikon ist ahmadu fuer sich ein Verb'],
      ['ya ahmadu (Mini-Lexikon)', () => mitLexikon(MINI_HAMADA, () => { const r = analysiereSatz(s(YA, AHMADU)); return r[1].erwartet === 'raf' && r[1].stimmt === true; }),
        'nach ya der Angerufene, auch wenn das Wort sonst ein Verb sein kann']
    ];
    eiche(EICH_VERBSATZ.map(([n, , warum]) => [n, true, warum]),
          n => EICH_VERBSATZ.find(e => e[0] === n)[1](),
          'Futur, Objekt nach dem Verb, ya nach dem Verb (ohne Lexikon, Fall 8-9 mit Mini-Lexikon)');
  }
  /* ⛔ أَيّ NACH PRÄPOSITION, NACH كَمْ, لَدَى (25.09.2026, Zerleger-Befund (e),
     Sätze von Bayna Yadayk 1, Buchseite 58). OHNE Lexikon. Störtest: mit der
     irab.js von vor dieser Änderung sind alle drei falsch (أَيِّ „unveränderlich",
     طَالِبًا مَفْعُول مُطْلَق mit nasb, لَدَيْنَا مُبْتَدَأ). Gemessen 25.09.2026,
     scratchpad eich-e-probe.mjs. Fall 2 ist der Satz seiner Karte gram-frage-kam. */
  {
    const z = (...c) => String.fromCharCode(...c);
    const FI        = z(0x0641,0x0650,0x064A);
    const AYYI      = z(0x0623,0x064E,0x064A,0x0650,0x0651);
    const DAWRIN    = z(0x062F,0x064E,0x0648,0x0652,0x0631,0x064D);
    const KAM       = z(0x0643,0x064E,0x0645,0x0652);
    const TALIBAN   = z(0x0637,0x064E,0x0627,0x0644,0x0650,0x0628,0x064B,0x0627);
    const ALFASLI   = z(0x0627,0x0644,0x0652,0x0641,0x064E,0x0635,0x0652,0x0644,0x0650);
    const LADAYNA   = z(0x0644,0x064E,0x062F,0x064E,0x064A,0x0652,0x0646,0x064E,0x0627);
    const SHAQQATUN = z(0x0634,0x064E,0x0642,0x0651,0x064E,0x0629,0x064C);
    const EICH_E = [
      ['fi ayyi dawrin', () => { const r = analysiereSatz(FI + ' ' + AYYI + ' ' + DAWRIN + '؟'); return r[1].erwartet === 'jarr' && r[1].stimmt === true && r[2].erwartet === 'jarr' && r[2].stimmt === true; },
        'ayy nach fi steht im Genitiv und ist مُضَاف, nicht unveraenderlich'],
      /* ⭐ Seit 20.11.2026 gelernt (Folge 33, 28:39, mansub-nach-kam-01): nach كَمْ manṣūb.
         Vorher hieß der Fall „keine Rolle und kein Kasus". Fall 3 ist Madina 1, S. 101. */
      ['kam taliban fi l-fasli', () => { const r = analysiereSatz(KAM + ' ' + TALIBAN + ' ' + FI + ' ' + ALFASLI + '؟'); return r[1].erwartet === 'nasb' && r[1].stimmt === true && !/مُطْلَق/.test(r[1].rolle); },
        'nach kam manṣūb (Folge 33, mansub-nach-kam-01), nicht مَفْعُول مُطْلَق'],
      ['kam taliban jadidan', () => { const r = analysiereSatz(KAM + ' ' + TALIBAN + ' ' + z(0x062C,0x064E,0x062F,0x0650,0x064A,0x062F,0x064B,0x0627) + ' ' + FI + ' ' + ALFASLI + '؟'); return r[2].erwartet === 'nasb' && r[2].stimmt === true && /نَعْت/.test(r[2].rolle); },
        'das Adjektiv nach dem Wort nach kam ist sein نَعْت, manṣūb — kein خَبَر'],
      ['ladayna shaqqatun', () => { const r = analysiereSatz(LADAYNA + ' ' + SHAQQATUN + '.'); return r[0].erwartet === null && r[1].erwartet === 'raf' && r[1].stimmt === true; },
        'ladayna ist ein ظَرْف wie indana, kein مُبْتَدَأ']
    ];
    eiche(EICH_E.map(([n, , warum]) => [n, true, warum]),
          n => EICH_E.find(e => e[0] === n)[1](),
          'ayy nach Praeposition, nach kam, ladaa (ohne Lexikon)');
  }
  /* ⛔⛔ NEUER SATZTEIL, وَاحِدٌ ALS نَعْت, KOMMA TRENNT, وَلِي, أَ + PRONOMEN,
     SATZENDE NACH VERB (25.09.2026, js/irab.js — Bestandssatz mb1-61-2, Madina 1,
     S. 61, und die Kandidaten von S. 56 und 63). OHNE Lexikon. Störtest: mit der
     irab.js von vor dieser Änderung sind die Fälle 1, 2, 3 und 7 falsch
     (gemessen 25.09.2026, scratchpad stoertest-teil.mjs). Die Gegenproben 4–6
     halten die Regeln eng. Arabisch aus Codepoints. */
  {
    const z = (...c) => String.fromCharCode(...c);
    const LI         = z(0x0644,0x0650,0x064A);
    const AKHUN      = z(0x0623,0x064E,0x062E,0x064C);
    const WAHIDUN    = z(0x0648,0x064E,0x0627,0x062D,0x0650,0x062F,0x064C);
    const ISMUHU     = z(0x0627,0x0633,0x0652,0x0645,0x064F,0x0647,0x064F);
    const USAMATU_K  = z(0x0623,0x064F,0x0633,0x064E,0x0627,0x0645,0x064E,0x0629,0x064F,0x060C);
    const WALI       = z(0x0648,0x064E,0x0644,0x0650,0x064A);
    const UKHTUN     = z(0x0623,0x064F,0x062E,0x0652,0x062A,0x064C);
    const WAHIDATUN  = z(0x0648,0x064E,0x0627,0x062D,0x0650,0x062F,0x064E,0x0629,0x064C);
    const ISMUHA     = z(0x0627,0x0633,0x0652,0x0645,0x064F,0x0647,0x064E,0x0627);
    const SUADU      = z(0x0633,0x064F,0x0639,0x064E,0x0627,0x062F,0x064F);
    const HAMZATU_K  = z(0x062D,0x064E,0x0645,0x0652,0x0632,0x064E,0x0629,0x064F,0x060C);
    const INDAHU     = z(0x0639,0x0650,0x0646,0x0652,0x062F,0x064E,0x0647,0x064F);
    const SAYYARATUN = z(0x0633,0x064E,0x064A,0x064E,0x0651,0x0627,0x0631,0x064E,0x0629,0x064C);
    const AHIYA      = z(0x0623,0x064E,0x0647,0x0650,0x064A,0x064E);
    const ZAMILATUKI = z(0x0632,0x064E,0x0645,0x0650,0x064A,0x0644,0x064E,0x062A,0x064F,0x0643,0x0650);
    const ALFATATU   = z(0x0627,0x0644,0x0652,0x0641,0x064E,0x062A,0x064E,0x0627,0x0629,0x064F);
    const ALLATI     = z(0x0627,0x0644,0x064E,0x0651,0x062A,0x0650,0x064A);
    const MAAKI      = z(0x0645,0x064E,0x0639,0x064E,0x0643,0x0650);
    const TALIBATUN  = z(0x0637,0x064E,0x0627,0x0644,0x0650,0x0628,0x064E,0x0629,0x064C);
    const KITABU     = z(0x0643,0x0650,0x062A,0x064E,0x0627,0x0628,0x064F);
    const ATTALIBI   = z(0x0627,0x0644,0x0637,0x064E,0x0651,0x0627,0x0644,0x0650,0x0628,0x0650);
    const JADIDUN    = z(0x062C,0x064E,0x062F,0x0650,0x064A,0x062F,0x064C);
    const SIFRUN_K   = z(0x0635,0x0650,0x0641,0x0652,0x0631,0x064C,0x060C);
    const MADHA      = z(0x0645,0x064E,0x0627,0x0630,0x064E,0x0627);
    const TAFALU     = z(0x062A,0x064E,0x0641,0x0652,0x0639,0x064E,0x0644,0x064F);
    const ANA        = z(0x0623,0x064E,0x0646,0x064E,0x0627);
    const TALIBUN    = z(0x0637,0x064E,0x0627,0x0644,0x0650,0x0628,0x064C);
    const LAYSA      = z(0x0644,0x064E,0x064A,0x0652,0x0633,0x064E);
    const ALBAYTU    = z(0x0627,0x0644,0x0652,0x0628,0x064E,0x064A,0x0652,0x062A,0x064F);
    const BIJADIDIN  = z(0x0628,0x0650,0x062C,0x064E,0x062F,0x0650,0x064A,0x062F,0x064D);
    const JADIDAN    = z(0x062C,0x064E,0x062F,0x0650,0x064A,0x062F,0x064B,0x0627);
    const s = (...w) => w.join(' ') + '.';
    const rollen = r => r.map(t => t.rolle);
    const EICH_TEIL = [
      ['mb1-61-2', () => { const r = rollen(analysiereSatz(s(LI, AKHUN, WAHIDUN, ISMUHU, USAMATU_K, WALI, UKHTUN, WAHIDATUN, ISMUHA, SUADU)));
          return /^نَعْت/.test(r[2]) && r[3] === 'مُبْتَدَأ' && r[4] === 'خَبَر' && /^جَارّ وَمَجْرُور/.test(r[5])
              && r[6] === 'مُبْتَدَأ' && /^نَعْت/.test(r[7]) && r[8] === 'مُبْتَدَأ' && r[9] === 'خَبَر'; },
        'li akhun wahidun smuhu usamatu, wa-li ukhtun wahidatun smuha suadu (mb1-61-2): wahid ist نَعْت, ismuhu beginnt einen neuen Satzteil, Usama ist kein مُضَاف, wa-li ist جَارّ وَمَجْرُور'],
      ['hamzatu, indahu sayyaratun', () => { const r = rollen(analysiereSatz(s(HAMZATU_K, INDAHU, SAYYARATUN)));
          return r[0] === 'مُبْتَدَأ' && r[2] === 'مُبْتَدَأ'; },
        'Name vor Komma ist kein مُضَاف; nach inda-hu ist das Nomen im Nominativ das مُبْتَدَأ (Madina 1, S. 56)'],
      ['a-hiya zamilatuki', () => { const r = rollen(analysiereSatz(AHIYA + ' ' + ZAMILATUKI + '؟'));
          return r[0] === 'مُبْتَدَأ (unveränderlich)' && r[1] === 'خَبَر'; },
        'a + hiya ist das مُبْتَدَأ, das Nomen danach das خَبَر (Madina 1, S. 63)'],
      ['al-fatatu llati maaki talibatun', () => { const r = rollen(analysiereSatz(s(ALFATATU, ALLATI, MAAKI, TALIBATUN)));
          return r[3] === 'خَبَر'; },
        'Gegenprobe: nach dem Relativsatz (allati maaki) bleibt das Nomen das خَبَر'],
      ['kitabu t-talibi jadidun', () => { const r = rollen(analysiereSatz(s(KITABU, ATTALIBI, JADIDUN)));
          return /\(مُضَاف\)$/.test(r[0]) && r[2] === 'خَبَر'; },
        'Gegenprobe: ohne Komma bleibt die إضافة, das Adjektiv danach das خَبَر'],
      ['sifrun, wahidun', () => { const r = rollen(analysiereSatz(s(SIFRUN_K, WAHIDUN)));
          return !/^نَعْت/.test(r[1]); },
        'Gegenprobe: nach einem Komma ist wahid kein نَعْت (Aufzaehlung)'],
      ['madha tafalu? ana talibun', () => { const r = rollen(analysiereSatz(MADHA + ' ' + TAFALU + '؟ ' + s(ANA, TALIBUN)));
          return r[1] === 'فِعْل' && r[2] === 'مُبْتَدَأ (unveränderlich)' && r[3] === 'خَبَر'; },
        'nach einem Verb am Satzende beginnt ein neuer Satz: talibun ist خَبَر, nicht فَاعِل'],
      /* laysa (09.11.2026, Regel jumla-laysa-01, Madina-Schlüssel 2, L2, S. 7 mit Fußnote).
         Störtest 09.11.2026: mit der irab.js ohne istLaysa() sind beide rot. */
      ['laysa l-baytu bi-jadidin', () => { const t = analysiereSatz(s(LAYSA, ALBAYTU, BIJADIDIN));
          return t[0].rolle === 'لَيْسَ (مَبْنِيّ)' && t[1].rolle === 'اِسْمُ لَيْسَ' && t[1].stimmt === true
              && /^خَبَرُ لَيْسَ/.test(t[2].rolle) && t[2].stimmt === true; },
        'laysa: al-baytu ist اِسْمُ لَيْسَ (raf), bi-jadidin ist خَبَرُ لَيْسَ (majrur durch bi)'],
      ['laysa l-baytu jadidan', () => { const t = analysiereSatz(s(LAYSA, ALBAYTU, JADIDAN));
          return t[2].rolle === 'خَبَرُ لَيْسَ' && t[2].erwartet === 'nasb' && t[2].stimmt === true; },
        'laysa ohne bi: das خَبَرُ لَيْسَ ist mansub (Fußnote im Schlüssel)']
    ];
    eiche(EICH_TEIL.map(([n, , warum]) => [n, true, warum]),
          n => EICH_TEIL.find(e => e[0] === n)[1](),
          'neuer Satzteil, wahid als نَعْت, Komma trennt, wa-li, a + Pronomen, Satzende nach Verb (ohne Lexikon)');
  }

  /* ⭐ DIE KALENDERSAETZE (23.10.2026) — fuenf Regeln in js/irab.js, jede mit einem
     Fall, an dem sie scheitern kann. Die Saetze kommen aus data/beispielsaetze.js
     (kal-…, 45926), nicht getippt; die beiden Gegenproben werden per Code daraus
     gebaut (ein Zeichen getauscht). Stoertest am 23.10.2026, 22:4x: mit der irab.js
     von HEAD (9fea7a7) sind die sieben Faelle rot und die zwei Gegenproben gruen,
     mit der neuen alle neun gruen.
     ⭐ v710 (23.10.2026, Elias: „jetzt erklären"): dhu / dhi tragen ihren Fall wie abu
     und akhu; der Buchstabe sagt, welcher es sein muss (dhuKasus). Drei Faelle dazu
     (kal-dhulhijja, dhu nach bada, dha bleibt draussen). */
  {
    const satz = id => { const s = BEISPIELSAETZE[id] || VOCAB_DATA.find(v => String(v.id) === id); return s ? s.sentAr : ''; };
    const MUBTADA = 'مُبْتَدَأ';
    const KHABAR  = 'خَبَر';
    const NAT     = 'نَعْت';
    const MUDAF   = '(مُضَاف)';
    const ILAYH   = 'مُضَاف إِلَيْه';
    const MINI_MONATE = ['kal-shaban', 'kal-ramadan', 'kal-muharram', 'kal-safar']
      .map(id => KALENDER_VOKABELN.find(w => w.id === id)).filter(Boolean);
    /* Gegenprobe Genitiv auf Fatha: Muharramin -> Muharrama (Tanwin Kasra gegen Fatha) */
    const safarFalsch = satz('kal-safar').replace('ٍ.', 'َ.');
    /* Gegenprobe Adverb: al-yawmu -> al-yawma (erste Damma des Satzes gegen Fatha) */
    const yawmaSatz = satz('kal-sonntag').replace(/^(\S*?)ُ/, '$1َ');
    const EICH_KAL = [
      ['kal-sonntag', () => { const r = analysiereSatz(satz('kal-sonntag'));
          return r[0].rolle === MUBTADA && r[1].rolle === KHABAR + ' ' + MUDAF && r[2].rolle === ILAYH; },
        'al-yawmu yawmu l-ahadi: al-yawmu ist mubtada (nicht das Adverb), yawmu khabar und mudaf'],
      /* Mit Mini-Lexikon: der Fehler zeigt sich nur, wenn qaribun als Adjektiv bekannt
         ist (ohne Lexikon war es auch vorher schon khabar — Stoertest 23.10.2026). */
      ['45926', () => mitLexikon([{ ar: satz('45926').split(/\s+/)[1].replace(/[.]/g, ''), type: 'adjective' }], () => {
          const r = analysiereSatz(satz('45926'));
          return r[0].rolle === MUBTADA && r[1].rolle === KHABAR; }),
        'Rajabun qaribun: der Monatsname ist bestimmt, qaribun also khabar und kein nat'],
      ['kal-rabi2', () => { const r = analysiereSatz(satz('kal-rabi2'));
          return r[1].rolle.startsWith(NAT) && r[4].rolle.startsWith(NAT) && r[4].erwartet === 'jarr' && r[4].stimmt === true; },
        'Rabiun al-akhiru bada Rabiin al-awwali: beide Zusaetze sind nat im Fall des Namens'],
      ['kal-jumada2', () => { const r = analysiereSatz(satz('kal-jumada2'));
          return r[1].rolle.startsWith(NAT) && r[4].rolle.startsWith(NAT) && r[4].erwartet === 'jarr'; },
        'Jumada al-akhiratu bada Jumada l-ula: al-ula ist nat (vorher mubtada)'],
      ['kal-dhulqada', () => { const r = analysiereSatz(satz('kal-dhulqada'));
          return r[0].rolle === MUBTADA + ' ' + MUDAF && r[0].erwartet === 'raf' && dhuKasus(r[0].wort) === 'raf'
            && /Nominativ/.test(endungUnsichtbar(r[0].wort) || '') && r[1].rolle === ILAYH && r[1].stimmt === true; },
        'Dhu l-qadati: dhu ist mubtada und mudaf, marfu — die Endung ist das Waw (seit v710), al-qadati mudaf ilayh'],
      ['kal-muharram', () => { const r = analysiereSatz(satz('kal-muharram'));
          return r[2].rolle.includes(MUDAF) && r[2].erwartet === 'jarr' && dhuKasus(r[2].wort) === 'jarr'
            && /Genitiv/.test(endungUnsichtbar(r[2].wort) || '') && r[3].rolle === ILAYH && r[3].stimmt === true; },
        'bada dhi l-hijjati: dhi ist mudaf und majrur (Yaa), al-hijjati mudaf ilayh (vorher khabar mit falscher Kasra)'],
      ['kal-dhulhijja', () => { const r = analysiereSatz(satz('kal-dhulhijja'));
          return r[0].erwartet === 'raf' && dhuKasus(r[0].wort) === 'raf'
            && r[3].erwartet === 'jarr' && dhuKasus(r[3].wort) === 'jarr' && r[4].rolle === ILAYH && r[4].stimmt === true; },
        'Dhu l-hijjati bada dhi l-qadati: dhu marfu (Waw), dhi nach bada majrur (Yaa)'],
      ['Gegenprobe dhu nach bada', () => { const falsch = satz('kal-muharram').replace(DHU_VOLL[1], DHU_VOLL[0]);
          const r = analysiereSatz(falsch);
          return falsch !== satz('kal-muharram') && r[2].erwartet === 'jarr' && dhuKasus(r[2].wort) === 'raf'; },
        'Gegenprobe: dhu (Waw) nach bada passt nicht zum Genitiv — der Satzpruefer zaehlt das als Fehler'],
      ['Gegenprobe dha', () => { const dha = DHU_VOLL[0].slice(0, 1) + 'َا';
          return dhuKasus(dha) === null && !/Buchstabe/.test(endungUnsichtbar(dha) || ''); },
        'Gegenprobe: dha (Hinweiswort, 2:255) bekommt keinen Fall der fuenf Nomen'],
      ['kal-ramadan', () => mitLexikon(MINI_MONATE, () => { const r = analysiereSatz(satz('kal-ramadan'));
          return r[0].rolle === MUBTADA && r[2].erwartet === 'jarr' && r[2].stimmt === true; }),
        'Ramadanu bada Shabana: Ramadanu ist kein mudaf vor bada, Shabana Genitiv auf Fatha (mamnu min as-sarf)'],
      ['Gegenprobe Muharrama', () => mitLexikon(MINI_MONATE, () => { const r = analysiereSatz(safarFalsch);
          return safarFalsch !== satz('kal-safar') && r[2].stimmt === false; }),
        'Gegenprobe: Muharram traegt in seiner Grundform Tanwin — mit Fatha nach bada bleibt es ein Fehler'],
      ['Gegenprobe al-yawma', () => { const r = analysiereSatz(yawmaSatz);
          return yawmaSatz !== satz('kal-sonntag') && /^ظَرْف/.test(r[0].rolle); },
        'Gegenprobe: al-yawma auf Fatha ist die Zeitangabe „heute“ (Akkusativ), nicht der Satzgegenstand']
    ];
    eiche(EICH_KAL.map(([n, , warum]) => [n, true, warum]),
          n => { try { return EICH_KAL.find(e => e[0] === n)[1](); } catch (e) { return false; } },
          'Kalendersaetze: al-yawmu, Monatsname, Monatszusatz, dhu mit Fall aus dem Buchstaben, Genitiv auf Fatha (Fall 2, 7, 8 mit Mini-Lexikon)');
  }
  /* ⭐ لَا النَّافِيَة لِلْجِنْس (30.11.2026). Elias, nachdem die Šahāda falsch zerlegt wurde:
     „behebe es in talib und vokabeltrainer arabisch". Fall 2 mit Mini-Lexikon, in dem إِلَّا ein
     Verb ist — so stand es mit bayna-yadayk-4 im LEXIKON-VERGLEICH. Die Gegenproben halten fest,
     dass لَا vor einem Verb und vor Tanwīn NICHT zur Gattungsverneinung wird. */
  {
    const SHAHADA = 'لَا إِلَهَ إِلَّا اللَّهُ.';
    const LA_J = 'لَا النَّافِيَة لِلْجِنْس (مَبْنِيّ)';
    const EICH_LA = [
      ['Shahada', () => { const r = analysiereSatz(SHAHADA);
          return r[0].rolle === LA_J && r[1].rolle.startsWith('اِسْمُ لَا') && r[1].stimmt === true
            && /أَدَاة اسْتِثْنَاء/.test(r[2].rolle) && r[3].erwartet === 'raf' && r[3].stimmt === true; },
        'la ilaha illa llah: la der Gattung, ilaha ihr Nomen auf Fatha, illa Partikel, Allahu badal im Nominativ'],
      ['Shahada mit illa als Verb im Lexikon', () => mitLexikon([{ ar: 'إِلَّا', type: 'verb' }], () => {
          const r = analysiereSatz(SHAHADA); return /أَدَاة اسْتِثْنَاء/.test(r[2].rolle) && r[3].stimmt === true; }),
        'auch wenn ein Buch ein Verb mit dem Geruest von illa hat, bleibt illa eine Partikel'],
      ['Gegenprobe la vor Verb', () => { const r = analysiereSatz('لَا أَشْرَبُ.'); return r[0].rolle !== LA_J; },
        'la vor einem Verb (la ashrabu) verneint keine Gattung'],
      ['Gegenprobe la vor Tanwin', () => { const r = analysiereSatz('لَا رَجُلًا.'); return r[0].rolle !== LA_J; },
        'la vor einem Nomen mit Tanwin ist keine Gattungsverneinung'],
      /* Zwei Fälle aus der Talib-Sitzung, hier nachgemessen am 30.11.2026 (vorher beide falsch). */
      ['Gegenprobe la, laysa', () => { const r = analysiereSatz('لَا، لَيْسَ هَذَا قَلَمِي.'); return r[0].rolle !== LA_J && /لَيْسَ/.test(r[1].rolle); },
        'la mit Komma (Antwort Nein) vor laysa ist keine Gattungsverneinung, laysa bleibt laysa'],
      ['illa ohne la der Gattung', () => { const r = analysiereSatz('مَا فِي الْبَيْتِ إِلَّا الْجَدُّ.'); return r[4].stimmt !== false && !/نَعْت/.test(r[4].rolle); },
        'nach illa ohne la der Gattung ist das Nomen kein naat des Wortes vor illa'],
      /* 01.12.2026, isl-s42 „Ich trinke keinen Alkohol“ — vorher أَشْرَبُ = مُبْتَدَأ, الْخَمْرَ = خَبَر ✘.
         Elias: „Ja, beheben“. gegenwartNachLa() in js/irab.js. */
      ['la + Gegenwart ohne Buchverb', () => mitLexikon([], () => { const r = analysiereSatz('لَا أَشْرَبُ الْخَمْرَ'); return r[1].rolle === 'فِعْل' && /مَفْعُول/.test(r[2].rolle) && r[2].stimmt !== false; }),
        'la ashrabu al-khamra: ashrabu ist ein Verb der Gegenwart, al-khamra sein Objekt, auch ohne trinken im Wortschatz'],
      ['Gegenprobe la vor Tanwin bleibt Nomen', () => { const r = analysiereSatz('لَا أَحَدٌ هُنَا.'); return r[1].rolle !== 'فِعْل'; },
        'ein Wort mit Tanwin hinter la wird nicht zum Verb']
    ];
    eiche(EICH_LA.map(([n, , warum]) => [n, true, warum]),
          n => { try { return EICH_LA.find(e => e[0] === n)[1](); } catch (e) { return false; } },
          'la der Gattungsverneinung: Shahada, illa als Partikel, Gegenproben Verb und Tanwin');
  }
  setzeLexikon(wortschatz);

  /* ⭐ rolleAnzeige (17.09.2026): die Rollen im Iʿrāb-Erklärer mit belegter
     Endung. NUR Anzeige — geprüft über ALLE Rollen aus vocab-data.js und dem
     Lehrbuch: (1) das Skelett bleibt gleich, es kommen nur Vokalzeichen dazu;
     (2) nie zweimal dasselbe Zeichen hintereinander (مُضَافٌٌ — so sähe es aus,
     wenn die Wortgrenze fehlt); (3) zweimal angewandt = einmal angewandt;
     (4) überhaupt etwas geändert (sonst prüft 1–3 nichts). */
  {
    const HAR = c => { const n = c.charCodeAt(0); return (n >= 0x064B && n <= 0x0652) || n === 0x0670; };
    const skel = s => [...s].filter(c => !HAR(c)).join('');
    const rollen = new Set();
    VOCAB_DATA.filter(w => w.sentAr).map(w => w.sentAr).concat(buchSaetze)
      .forEach(s => analysiereSatz(s).forEach(t => rollen.add(t.rolle)));
    let kaputt = 0, geaendert = 0;
    for (const r of rollen){
      const a = rolleAnzeige(r);
      if (a !== r) geaendert++;
      const doppelt = [...a].some((c, i) => i > 0 && HAR(c) && c === a[i - 1]);
      if (skel(a) !== skel(r) || doppelt || rolleAnzeige(a) !== a){
        kaputt++;
        console.log('  ⛔ rolleAnzeige: ' + r + ' → ' + a);
      }
    }
    console.log('\n=== Eichung rolleAnzeige: ' + rollen.size + ' Rollen, ' + geaendert + ' mit Endung, ' + kaputt + ' kaputt ===');
    if (kaputt || !geaendert) schief++;
  }
  if (schief) process.exitCode = 1;
}

/* ---------- Schlussurteil ueber ALLE Abschnitte ----------

   ⛔ Bis zum 21.08.2026 endete das Skript mit dem EICHUNGSergebnis
   ("6 von 6 Eichfaellen richtig"). Wer nur das Ende liest — und genau das
   tut werkzeuge/alle-pruefer.mjs —, sah ein Teilergebnis statt des
   Gesamtbildes. [[erfolgsmeldung_ohne_wirkung]]

   ⚠️ ZWEI DINGE ZAEHLEN BEWUSST NICHT MIT:
     - die LEICHTEN Lexikon-Unterschiede: eine Rolle wird mit mehr Buechern
       genauer („Anschluss mit وَ" → خَبَر). Die SCHWEREN zaehlen seit dem
       17.09.2026 mit — ein Wort wechselt zwischen Verb und Nicht-Verb, oder
       ein Kasusbefund kommt oder geht: dann lehrt die App je nach Buchhaken
       etwas anderes. [[app_auswahl_entscheidet]]
     - die unsichtbaren Endungen: die Ausgabe nennt sie ausdruecklich
       "KEIN Mangel" (Yāʾ des Sprechers und Verwandtes). */
const schluss = [];
if (gesamtFehler || gesamtUnklar)
  schluss.push(`⛔ ${gesamtFehler} Satz/Saetze mit unpassender Endung, ${gesamtUnklar} mit fehlender `
    + `Kasusendung (von ${gesamtGeprueft} geprueften). Nicht pushen, bevor das geklaert ist.`);
if (lexikonSchwer)
  schluss.push(`⛔ ${lexikonSchwer} schwere Lexikon-Abweichung(en): je nach Buchauswahl eine andere `
    + 'Zerlegung (Abschnitt LEXIKON-VERGLEICH). Nicht pushen, bevor das geklaert ist.');
if (!schluss.length)
  schluss.push(`✅ Alle ${gesamtGeprueft} geprueften Saetze sind kasusrein und in jeder Buchauswahl gleich zerlegt `
    + '(unsichtbare Endungen und leichte Lexikon-Unterschiede zaehlen bewusst nicht mit).');
console.log(String.fromCharCode(10) + schluss.join(String.fromCharCode(10)));
if (gesamtFehler || gesamtUnklar || lexikonSchwer) process.exitCode = 1;
