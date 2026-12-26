#!/usr/bin/env node
/* ===================== Validierung vor jedem Push =====================
   Pflicht laut Vokabeltrainer-Goal-Prompt Abschnitt E.2: doppelte IDs, kaputte
   Referenzen und kaputtes JSON abfangen, BEVOR etwas auf `main` landet — die App
   liegt live auf GitHub Pages, ein kaputter Datenstand ist sofort öffentlich.

   Aufruf:  node validate.js
   Rückgabe: Exitcode 0 = sauber, 1 = mindestens ein Fehler.

   Bewusst ohne Abhängigkeiten (kein npm install nötig) und ohne Browser: die
   Datendateien werden in einer Node-Sandbox ausgeführt und danach geprüft.
   ===================================================================== */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const { execFileSync } = require('child_process');
const DIR = __dirname;
const errors = [];
const warnings = [];
const info = [];

function fail(msg){ errors.push(msg); }
function warn(msg){ warnings.push(msg); }
function note(msg){ info.push(msg); }

/* ---------- Ein Abschnitt, der allein scheitert (21.08.2026) ----------------

   ⛔ ANLASS, gemessen am selben Tag: ein ReferenceError mitten in einem
   try-Block, der 20 Pruefungen umspannt, hat ACHTZEHN davon stillgelegt — und
   validate.js meldete „1 Fehler". Ein einzelner gewoehnlich aussehender Befund
   statt „der halbe Lauf hat nicht stattgefunden".
   [[ausfall_ist_unsichtbar_gebaut]]

   `abschnitt()` gibt jedem Teil seinen eigenen Fang. Stuerzt einer ab, faellt
   NUR er aus, die uebrigen laufen weiter — und die Meldung nennt ihn beim
   Namen, statt die Ausnahme unter dem Namen einer anderen Pruefung
   auszugeben. [[kennzeichen_mit_zwei_ursachen]]

   ⚠️ Der Fang macht den Abschnitt NICHT harmlos: ein abgebrochener Abschnitt
   ist ein FEHLER, kein Hinweis. Wer ihn als Warnung fuehrte, haette am Ende
   einen gruenen Lauf ueber ungepruefte Dinge. */
function abschnitt(name, fn){
  try { fn(); }
  catch (e){
    fail(`Abschnitt „${name}" ist ABGEBROCHEN: ${e.message}. Seine Pruefungen sind `
       + 'AUSGEFALLEN, nicht bestanden — die uebrigen Abschnitte liefen weiter.');
  }
}

/* ---------- Datendateien in einer Sandbox laden ---------- */
const DATA_FILES = ['vocab-data.js', 'surah-data.js', 'grammar-data.js', 'quran-frequency-data.js', 'lehrbuch-saetze.js'];
let DATA = {};
try {
  let code = '';
  for (const f of DATA_FILES){
    const p = path.join(DIR, f);
    if (!fs.existsSync(p)) { fail(`Datendatei fehlt: ${f}`); continue; }
    code += fs.readFileSync(p, 'utf8') + '\n';
  }
  code += 'globalThis.__DATA = { VOCAB_DATA, SURAH_DATA, GRAMMAR_RULES, SENTENCE_TAGS, SATZ_THEMEN, QURAN_FREQ, QURAN_WORT, LEHRBUCH_SAETZE };';
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  DATA = ctx.__DATA;
} catch (e) {
  fail(`Datendateien nicht ausführbar (Syntaxfehler?): ${e.message}`);
}

const { VOCAB_DATA, SURAH_DATA, GRAMMAR_RULES, SENTENCE_TAGS, SATZ_THEMEN, QURAN_FREQ, QURAN_WORT, LEHRBUCH_SAETZE } = DATA;

/* ---------- 1. VOCAB_DATA ---------- */
if (!Array.isArray(VOCAB_DATA) || VOCAB_DATA.length === 0){
  fail('VOCAB_DATA fehlt oder ist leer.');
} else {
  const seen = new Map();
  VOCAB_DATA.forEach((w, i) => {
    const where = `VOCAB_DATA[${i}]`;
    if (w === null || typeof w !== 'object'){ fail(`${where} ist kein Objekt.`); return; }
    if (!w.id) fail(`${where} hat keine id.`);
    else if (seen.has(w.id)) fail(`Doppelte Vokabel-ID "${w.id}" (${where} und VOCAB_DATA[${seen.get(w.id)}]).`);
    else seen.set(w.id, i);

    if (!w.ar || String(w.ar).trim() === '') fail(`${where} (id ${w.id}): Feld "ar" fehlt oder ist leer.`);
    if (!w.de || String(w.de).trim() === '') fail(`${where} (id ${w.id}): Feld "de" fehlt oder ist leer.`);

    const ch = w.chapter;
    const chOk = ch === 'personal' || (Number.isInteger(ch) && ch >= 1 && ch <= 24);
    if (!chOk) fail(`${where} (id ${w.id}): ungültiges chapter "${ch}" (erlaubt: 1–24 oder "personal").`);

    if (w.box !== undefined && !(Number.isInteger(w.box) && w.box >= 1 && w.box <= 5))
      fail(`${where} (id ${w.id}): box "${w.box}" liegt außerhalb 1–5.`);

    if (w.sentDe && !w.sentAr) warn(`${where} (id ${w.id}): sentDe ohne sentAr.`);

    if (w.quran){
      const q = w.quran;
      if (!q.ar) fail(`${where} (id ${w.id}): quran.ar fehlt.`);
      if (!q.surah) fail(`${where} (id ${w.id}): quran.surah fehlt.`);
      if (q.ayah === undefined || q.ayah === null || q.ayah === '') fail(`${where} (id ${w.id}): quran.ayah fehlt.`);
    }
  });
  note(`VOCAB_DATA: ${VOCAB_DATA.length} Einträge, ${seen.size} eindeutige IDs.`);

  /* ⚠ SEINE EIGENEN WOERTER — der dritte Weg in den Bestand, seit 20.08.2026.
     js/kern.js:245 schiebt vt_personalVocab in VOCAB_DATA; strukturell gelten
     dort dieselben Regeln. Dieses Tor kannte sie nicht (grep auf
     'eigene-woerter' in validate.js: 0 Treffer).

     ⛔ ABSICHTLICH warn() statt fail(): validate.js ist das Tor VOR dem
     Veroeffentlichen, und data/ wird gar nicht ausgeliefert (.gitignore).
     Ein Fehler in einer nicht ausgelieferten Datei darf die Auslieferung von
     etwas Unbeteiligtem nicht blockieren. Sichtbar sein muss er trotzdem.

     ⭐ Am Tag des Einbaus waren alle vier Pruefungen sauber (0 ID-Dubletten,
     0 ungueltige chapter, 0 ohne id, 0 pl-ohne-sg). Die Wirkung ist heute
     NULL — das steht hier, damit spaeter niemand glaubt, hier sei ein Fehler
     behoben worden. [[zahlen_ohne_beleg]] */
  {
    const ew = path.join(DIR, 'data', 'eigene-woerter.json');
    if (fs.existsSync(ew)){
      try {
        const liste = (JSON.parse(fs.readFileSync(ew, 'utf8')).woerter) || [];
        let n = 0;
        liste.forEach(w => {
          if (!w || w.id == null || String(w.id) === ''){ warn('eigene-woerter.json: Eintrag ohne id.'); n++; return; }
          if (seen.has(w.id)){ warn(`eigene-woerter.json: id "${w.id}" gibt es schon in VOCAB_DATA — in der App gewinnt eine von beiden still.`); n++; }
          const ch = w.chapter;
          if (!(ch === 'personal' || (Number.isInteger(ch) && ch >= 1 && ch <= 24))){
            warn(`eigene-woerter.json (id ${w.id}): ungueltiges chapter "${ch}".`); n++; }
          if (w.pl && !w.sg){ warn(`eigene-woerter.json (id ${w.id}): pl ohne sg.`); n++; }
        });
        note(`data/eigene-woerter.json: ${liste.length} eigene Woerter geprueft, ${n} Hinweis(e).`);
      } catch (e) { warn('data/eigene-woerter.json nicht lesbar: ' + e.message); }
    } else {
      note('data/eigene-woerter.json fehlt — seine eigenen Woerter sind UNGEPRUEFT (auf einem frisch geklonten Stand normal).');
    }
  }

  /* ---------- 1b. Singular- und Pluralfeld ----------
     Am 29.07.26 nachgemessen, bevor diese Pruefung entstand: `sg` ist in ALLEN
     111 gefuellten Faellen wortgleich mit `ar` - das Feld traegt nirgends eine
     eigene Information. Deshalb ist keiner der beiden Faelle unten ein Fehler,
     der einen Push aufhalten duerfte; beide sind Hinweise auf eine Luecke im
     Abzug. Und beide bedeuten NICHT dasselbe:

       pl gefuellt, sg leer  -> harmlos. `ar` ist der Singular, `sg` waere nur
                                seine Wiederholung (so bei لَبَنٌ / أَلْبَان).
       sg gefuellt, pl leer  -> inhaltliche Luecke. Bei مِكْوَاةٌ „Buegeleisen"
                                gibt es sehr wohl einen Plural, arabicroots
                                liefert ihn nur nicht mit.

     Die fehlende Form wird NICHT ergaenzt: erfundene Grammatik verbietet E.1.
     Der Hinweis sagt, wo nachzuschlagen ist - mehr darf er nicht. */
  /* Im arabicroots-Abzug nachgeschlagen (19.08.2026, MCP search_vocabulary).
     Wer hier steht, hat auch DORT keinen Plural — es gibt also nichts
     nachzutragen, und selbst bilden verbietet E.1. Die Meldung bleibt
     trotzdem stehen: kommt spaeter ein Plural in den Abzug, faellt sie auf. */
  const ABZUG_OHNE_PLURAL = {
    '45841': 'مِكْوَاةٌ — arabicroots id 45841, madina-1 K6: plural ist dort NULL (19.08.2026 geprueft)',
  };

  const plOhneSg = VOCAB_DATA.filter(w => w && w.pl && !w.sg);
  const sgOhnePl = VOCAB_DATA.filter(w => w && w.sg && !w.pl);
  const sgUngleichAr = VOCAB_DATA.filter(w => w && w.sg && w.ar && w.sg !== w.ar);

  if (plOhneSg.length)
    warn(`${plOhneSg.length} Vokabel(n) mit Plural, aber ohne sg-Feld — unkritisch, "ar" ist dort der Singular: ${plOhneSg.slice(0,5).map(w => `${w.ar} (id ${w.id})`).join(', ')}${plOhneSg.length>5?' …':''}`);
  if (sgOhnePl.length)
    warn(`${sgOhnePl.length} Vokabel(n) mit sg-Feld, aber ohne Plural — ${sgOhnePl.every(w => ABZUG_OHNE_PLURAL[w.id]) ? 'im Abzug geprueft, dort ebenfalls keiner' : 'im Abzug nachsehen, nicht selbst bilden (E.1)'}: ${sgOhnePl.slice(0,5).map(w => `${w.ar} (id ${w.id})`).join(', ')}${sgOhnePl.length>5?' …':''}`);
  /* Kommt bisher nie vor. Traete es auf, stuende die Vokabel unter ihrem Plural
     und `w.sg || w.ar` in js/saetze.js suchte im Satz nach einer anderen Form
     als bisher - das gehoert gesehen, bevor es still das Verhalten aendert. */
  if (sgUngleichAr.length)
    warn(`${sgUngleichAr.length} Vokabel(n) mit sg ≠ ar (bisher gab es das nicht; js/saetze.js sucht dann eine andere Form im Satz): ${sgUngleichAr.slice(0,5).map(w => `${w.ar} → sg ${w.sg} (id ${w.id})`).join(', ')}`);

  /* ⛔ Ein `pl`, das gar kein Plural ist — gemessen am 20.08.2026.

     Die neun Zahlwoerter 50296-50304 tragen im Feld `pl` nicht den Plural,
     sondern die jeweils andere Genusform:

         50296  وَاحِدٌ    pl: وَاحِدَةٌ
         50297  ثَلَاثَةٌ  pl: ثَلَاثٌ
         …      bis 50304 عَشَرَةٌ  pl: عَشْرٌ

     Das ist kein Schreibfehler, sondern eine andere Beziehung: bei den
     Zahlen 3-10 richtet sich die Form gegenlaeufig nach dem Gezaehlten.
     Die App beschriftet das Feld aber an DREI Stellen woertlich mit
     "Plural" (js/kategorien.js:650 und :912, js/lernen.js:231), und
     `bauePluralKarte()` in js/kern.js:366 baut daraus eine eigene
     Lernkarte mit `de: w.de + " (Plural)"` — also "drei (Plural)".

     ⛔ Bis zum 16.09.2026 ABSICHTLICH warn() und ohne Korrektur: was dort
     statt "Plural" stehen soll, war seine Frage. [[sein_ist_nicht_wirken]]
     ✅ Dann auf seiner Seite beantwortet — „das auch" (= selbst mit den
     Woerterbuechern entscheiden). en.wiktionary, ثَلَاثَة: „f (masculine
     ثَلَاث)", die Zahlen drei bis neun „differ in gender from the modified
     noun". Seitdem heisst die Zeile „bei weiblichem Nomen" (plBeschriftung()
     in js/kern.js), und bauePluralKarte() baut fuer Zahlwoerter keine Karte.
     Diese Stelle prueft jetzt, dass beides noch WIRKT, statt die Frage zu
     wiederholen. [[erfundene_begruendung_schliesst_den_fall]]

     ⭐ Erkannt an der BEDEUTUNG, nicht an der Form. Der Formvergleich
     ("nur die Taa marbuta trennt sie") hatte 9 Kandidaten: 8 echt, dazu
     غُرْفَةٌ → غُرَفٌ falsch getroffen (echter gebrochener Plural) und
     ثَمَانِيَةٌ → ثَمَانٍ uebersehen. Ueber `de` sind es genau die neun, in
     beide Richtungen gegengeprueft. [[kandidatenliste_ist_keine_fehlerliste]] */
  const ZAHLWORT = /^(null|ein|eins|eine|zwei|drei|vier|fuenf|fünf|sechs|sieben|acht|neun|zehn|elf|zwoelf|zwölf)$/i;
  const istZahlwort = de => String(de || '').split('/').some(t => ZAHLWORT.test(t.trim()));
  const zahlMitPl = VOCAB_DATA.filter(w => w && w.pl && istZahlwort(w.de));
  {
    const kernText = fs.readFileSync(path.join(DIR, 'js', 'kern.js'), 'utf8');
    const anzeige = fs.readFileSync(path.join(DIR, 'js', 'lernen.js'), 'utf8')
                  + fs.readFileSync(path.join(DIR, 'js', 'kategorien.js'), 'utf8');
    const fehlt = [];
    if (!/function plBeschriftung\(/.test(kernText)) fehlt.push('plBeschriftung() in js/kern.js');
    if (!/istZahlwort\(w\)\) return null;/.test(kernText)) fehlt.push('bauePluralKarte() laesst Zahlwoerter aus');
    /* Jede Anzeige einzeln — eine Summe verdeckt eine fehlende Stelle. */
    if (!anzeige.includes("label:(typeof plBeschriftung === 'function' ? plBeschriftung(w)")) fehlt.push('Lernkarte (js/lernen.js)');
    /* Seit der Vokabelkarte Fassung A (24.11.2026, Commit 2661c2f) steht der Plural als Feld (.wk-feldname). */
    /* Seit Schritt 2 der Karte (24.11.2026) baut wkForm() das Feld; die Beschriftung kommt weiter aus plBeschriftung(w). */
    if (!anzeige.includes("wkFelder.push(wkForm(typeof plBeschriftung === 'function' ? plBeschriftung(w) : 'Plural', w.pl))")) fehlt.push('Wortkarte (js/kategorien.js)');
    if (!anzeige.includes("feld('wkPl', (typeof plBeschriftung === 'function'")) fehlt.push('Bearbeiten-Feld (js/kategorien.js)');
    if (zahlMitPl.length && fehlt.length)
      warn(`${zahlMitPl.length} Zahlwort(e) mit pl-Feld, aber die Beschriftung „bei weiblichem Nomen" wirkt nicht — `
        + `es fehlt: ${fehlt.join(' · ')}. Sonst steht dort wieder "Plural" (Elias 16.09.2026: „das auch").`);
  }
  note(`Zahlwoerter: ${VOCAB_DATA.filter(w => w && istZahlwort(w.de)).length} im Bestand, ${zahlMitPl.length} davon mit einem pl-Feld.`);
  note(`sg/pl: ${VOCAB_DATA.filter(w => w && w.sg && w.pl).length} Einträge mit beiden Formen, ${plOhneSg.length} nur Plural, ${sgOhnePl.length} nur Singular.`);

  /* ---------- 1c. Trennzeichen in Mehrfachformen ----------
     Manche Vokabeln haben zwei gueltige Plurale (بُيُوتٌ / أَبْيَاتٌ). arabicroots
     trennt sie im Abzug mit "|", in der App steht " / ". Beide muessen hier
     durchgehen, sonst schlaegt die Pruefung beim naechsten Abzug auf lauter
     korrekten Daten an. Geprueft wird nur, dass jede Teilform fuer sich etwas
     Arabisches enthaelt - ein Wert wie "بُيُوتٌ / " waere sonst unauffaellig.
     Stand 29.07.26: 7 Werte mit " / ", kein einziger mit "|". */
  const MEHRFACH = /\s*[|/]\s*/;
  const FORMFELDER = ['sg', 'pl', 'femSg', 'femPl'];
  let mehrfach = 0, mitPipe = 0;
  VOCAB_DATA.forEach((w, i) => {
    if (!w || typeof w !== 'object') return;
    FORMFELDER.forEach(f => {
      const v = w[f];
      if (typeof v !== 'string' || !MEHRFACH.test(v)) return;
      mehrfach++;
      if (v.includes('|')) mitPipe++;
      const teile = v.split(MEHRFACH);
      teile.forEach(teil => {
        if (!teil.trim()) fail(`VOCAB_DATA[${i}] (id ${w.id}): Feld "${f}" hat eine leere Teilform ("${v}").`);
        else if (!/[ء-ي]/.test(teil)) fail(`VOCAB_DATA[${i}] (id ${w.id}): Teilform "${teil}" in "${f}" enthält keine arabischen Buchstaben.`);
      });
    });
  });
  if (mitPipe)
    warn(`${mitPipe} Formfeld(er) trennen mit "|" statt " / ". Die App zeigt beides gleich an (formenAnzeige in js/kern.js) — in den Daten trotzdem vereinheitlichen, damit Suchen darüber nicht zwei Schreibweisen kennen müssen.`);
  if (mehrfach) note(`Mehrfachformen: ${mehrfach} Feld(er) mit zwei Formen, alle Teilformen gefüllt.`);
}

/* ---------- 2. CHAPTER_NAMES aus js/kern.js gegen die Daten prüfen ---------- */
/* Lag bis zum 28.07.26 in app.js; seit der Aufteilung nach E.7 in js/kern.js. */
const KERN_DATEI = 'js/kern.js';
try {
  const appSrc = fs.readFileSync(path.join(DIR, KERN_DATEI), 'utf8');
  const m = appSrc.match(/const\s+CHAPTER_NAMES\s*=\s*(\{[\s\S]*?\});/);
  if (!m){
    warn(`CHAPTER_NAMES in ${KERN_DATEI} nicht gefunden — Kapitelnamen konnten nicht geprüft werden.`);
  } else {
    const names = new Function('return ' + m[1])();
    const used = new Set(VOCAB_DATA ? VOCAB_DATA.map(w => w.chapter) : []);
    used.forEach(ch => {
      if (names[ch] === undefined) fail(`CHAPTER_NAMES hat keinen Namen für Kapitel "${ch}", das in VOCAB_DATA vorkommt.`);
      else if (/^Kapitel\s*\d+$/.test(String(names[ch]))) fail(`CHAPTER_NAMES["${ch}"] ist noch ein Platzhalter ("${names[ch]}").`);
    });
    note(`CHAPTER_NAMES: ${used.size} benutzte Kapitel, alle benannt.`);
  }
} catch (e) {
  fail(`${KERN_DATEI} nicht lesbar: ${e.message}`);
}

/* ---------- 2b. Jede js/-Datei muss auch eingebunden und gecacht sein ----------
   Nach der Aufteilung in Module ist der wahrscheinlichste Fehler nicht mehr ein
   Syntaxfehler, sondern eine neue Datei, die jemand anzulegen vergisst zu
   verlinken - oder die in index.html steht, aber nicht in der ASSETS-Liste des
   Service Workers. Das faellt online nicht auf und bricht erst offline. */
/* ⛔⛔ OHNE KOMMENTARE SUCHEN (09.09.2026).
   Bis heute lief die Suche auf dem ROHTEXT. Ein auskommentiertes
   `<!-- <script src="js/foo.js"></script> -->` oder eine auskommentierte Zeile
   in der ASSETS-Liste haette den Test zufriedengestellt — die Datei waere als
   „eingebunden" gemeldet worden und beim Nutzer nie geladen. Das ist genau der
   Fall, den es hier schon einmal gab: 36 gruene Pruefer, und die Datei lud gar
   nicht.
   ⚠️ Der Dateiname steht in index.html in einem ATTRIBUT und in sw.js in einem
   STRING — beides muss stehen bleiben, deshalb wird nur der Kommentar
   entfernt, nicht die Texte. [[stichworttreffer_im_kommentar]] */
const ohneHtmlKommentare = (s) => s.replace(/<!--[\s\S]*?-->/g, ' ');
const ohneJsKommentare = (s) => s
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .split('\n').map(z => {
    /* Zeilenkommentar nur, wenn das `//` nicht in einem String steht — grob,
       aber hier reicht es: die ASSETS-Liste enthaelt keine `//` in Strings. */
    const i = z.indexOf('//');
    if (i < 0) return z;
    const davor = z.slice(0, i);
    const hoch = (davor.match(/'/g) || []).length, doppel = (davor.match(/"/g) || []).length;
    return (hoch % 2 || doppel % 2) ? z : davor;
  }).join('\n');
/* ⛔⛔ NICHT IM TEXT SUCHEN, SONDERN DIE LISTEN AUSLESEN.
   Der erste Reparaturversuch blendete nur die Kommentare aus — und die
   Fehlereinspritzung zeigte sofort, dass das NICHT reicht: `js/kern.js` steht
   in index.html noch an SIEBEN weiteren Stellen, in CSS- und JS-Kommentaren
   INNERHALB der Datei („das Wandern steht in js/kern.js bei LAUT_STAND"). Ein
   auskommentiertes <script> blieb damit unbemerkt.
   Jetzt werden die beiden Listen wirklich gelesen: die `src`-Werte aller
   <script>-Tags, und die Zeichenketten in der ASSETS-Liste von sw.js.
   [[stichworttreffer_im_kommentar]] [[stoertest_muss_wirkung_nachweisen]] */
const skriptQuellen = (html) => new Set(
  [...ohneHtmlKommentare(html).matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
    .map(m => m[1].replace(/^\.\//, '')));
const assetListe = (sw) => {
  const auf = sw.indexOf('const ASSETS');
  const zu = auf < 0 ? -1 : sw.indexOf('];', auf);
  if (auf < 0 || zu < 0) return null;                 // Aufbau geaendert — sagen, nicht raten
  return new Set([...ohneJsKommentare(sw.slice(auf, zu)).matchAll(/["']([^"']+)["']/g)]
    .map(m => m[1].replace(/^\.\//, '')));
};
const fehlerVorherModule = errors.length;
try {
  const dateien = fs.readdirSync(path.join(DIR, 'js')).filter(f => f.endsWith('.js')).sort();
  const geladen = skriptQuellen(fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'));
  const gecacht = assetListe(fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8'));
  if (!gecacht) fail('sw.js: die ASSETS-Liste ist nicht mehr als `const ASSETS = [ … ];` zu finden — die Offline-Pruefung faellt aus.');
  dateien.forEach(f => {
    if (!geladen.has(`js/${f}`)) fail(`js/${f} liegt im Ordner, wird aber von keinem <script src> in index.html geladen.`);
    if (gecacht && !gecacht.has(`js/${f}`)) fail(`js/${f} fehlt in der ASSETS-Liste von sw.js — offline nicht verfügbar.`);
  });
  /* ⛔ Die gruene Zeile NUR, wenn hier auch nichts gescheitert ist. Beim ersten
     Anlauf stand „alle eingebunden und im Offline-Cache" direkt neben einem
     FEHLER derselben Pruefung — die beruhigende Zeile liest man zuerst.
     [[widerspruch_liegt_in_der_beschriftung]] */
  if (errors.length === fehlerVorherModule)
    note(`js/: ${dateien.length} Module, alle eingebunden und im Offline-Cache `
      + `(${geladen.size} <script src>, ${gecacht ? gecacht.size : '?'} ASSETS-Eintraege).`);
  /* ⛔ Gegenprobe: greifen die beiden Auslesefunktionen ueberhaupt? Ohne sie
     waere „alle eingebunden" auch dann gruen, wenn sie leere Mengen liefern —
     dann naemlich waere jede Datei ein Befund … oder, bei einem Denkfehler
     andersherum, keine. */
  const pHtml = '<!-- <script src="js/aus.js"></script> --><script src="./js/da.js"></script>';
  const pSw = "const ASSETS = [\n  './js/da.js',\n  // './js/aus.js',\n];";
  const a = skriptQuellen(pHtml), b = assetListe(pSw);
  if (a.has('js/aus.js'))  fail('validate.js: ein auskommentiertes <script> wird noch mitgezaehlt.');
  if (!a.has('js/da.js'))  fail('validate.js: ein echtes <script src> wird NICHT gefunden.');
  if (!b || b.has('js/aus.js')) fail('validate.js: ein auskommentierter ASSETS-Eintrag wird noch mitgezaehlt.');
  if (!b.has('js/da.js'))  fail('validate.js: ein echter ASSETS-Eintrag wird NICHT gefunden.');
} catch (e) {
  fail(`js/-Ordner nicht lesbar: ${e.message}`);
}

/* ---------- 2c. Laedt js/irab.js noch ausserhalb des Browsers? ----------
   Am 29.07.26 wurde hier eine Luecke sichtbar, die teuer haette werden koennen:
   `js/irab.js` bekam einen Aufruf von `formen()` aus `js/kern.js`. Im Browser
   ging das gut, weil index.html kern.js vorher laedt - und genau das prueft der
   Block darueber ja auch ab. `node pruefe-saetze.js` aber laedt irab.js per
   require ALLEIN und starb sofort mit "ReferenceError: formen is not defined".
   validate.js meldete trotzdem "Push ist in Ordnung".

   Das ist der schlimmste Fehlertyp fuer dieses Skript: Es hat seine Zusage
   gegeben, waehrend das zweite Pflichtskript des Projekts komplett tot war. Die
   Verdrahtungspruefung oben kann das strukturell nicht sehen - sie vergleicht
   Dateilisten, sie fuehrt nichts aus.

   Deshalb hier der einzige Test in dieser Datei, der Code wirklich AUSFUEHRT:
   irab.js wird in einer leeren Sandbox geladen, so wie Node es tut. Faellt es
   dort auf die Nase, ist das ein FEHLER und kein Hinweis. Der Kopfkommentar von
   irab.js (Z. 46-58) erklaert, warum diese Eigenstaendigkeit Absicht ist. */
try {
  const irabSrc = fs.readFileSync(path.join(DIR, 'js', 'irab.js'), 'utf8');
  const sandbox = { module: { exports: {} }, exports: {}, require, console };
  vm.createContext(sandbox);
  vm.runInContext(irabSrc, sandbox);
  /* Nicht nur laden, sondern die Funktion auch benutzen - der Fehler von damals
     steckte im Rumpf von setzeLexikon und waere beim blossen Laden unbemerkt
     geblieben. Ein Eintrag mit Doppelform trifft genau die betroffene Zeile. */
  if (typeof sandbox.setzeLexikon === 'function'){
    sandbox.setzeLexikon([
      { ar: 'بَيْتٌ', type: 'noun', pl: 'بُيُوتٌ / أَبْيَاتٌ', sg: null, femSg: null, femPl: null }
    ]);
    note('js/irab.js: laedt und laeuft auch ohne Browser (setzeLexikon getestet).');
  } else {
    fail('js/irab.js laedt zwar, stellt aber kein setzeLexikon bereit — pruefe-saetze.js braucht es.');
  }
} catch (e) {
  fail(`js/irab.js laeuft ausserhalb des Browsers nicht mehr: ${e.message}. `
     + `Ursache ist fast immer ein Aufruf in ein anderes Modul (z.B. js/kern.js), `
     + `das Node nie laedt — siehe Kopfkommentar von irab.js. node pruefe-saetze.js waere damit tot.`);
}

/* ---------- 3. GRAMMAR_RULES ---------- */
const RULE_COLORS = ['mubtada', 'idafa', 'nasab', 'fem', 'other'];
if (!Array.isArray(GRAMMAR_RULES)){
  fail('GRAMMAR_RULES fehlt oder ist kein Array.');
} else {
  const ruleIds = new Set();
  GRAMMAR_RULES.forEach((r, i) => {
    const where = `GRAMMAR_RULES[${i}]`;
    if (!r.id) fail(`${where} hat keine id.`);
    else if (ruleIds.has(r.id)) fail(`Doppelte Regel-ID "${r.id}".`);
    else ruleIds.add(r.id);
    if (!r.name) fail(`${where} (${r.id}): name fehlt.`);
    if (!r.shortExplanation) fail(`${where} (${r.id}): shortExplanation fehlt.`);
    if (!RULE_COLORS.includes(r.color)) fail(`${where} (${r.id}): unbekannte color "${r.color}" (erlaubt: ${RULE_COLORS.join(', ')}).`);
    /* Quellenpflicht aus Goal-Prompt E.1 — ohne belegbare Quelle darf keine Regel rein.
       ⭐ Seit dem 18.08.2026 gibt es ZWEI erlaubte Quellenarten, nicht mehr nur eine:
          - der Unterricht  -> `source` mit Video und Zeitmarke (der Normalfall)
          - ein Lehrbuch    -> `ergaenzung: true` + `buchQuelle` + `kapitel`
       Anlass war Elias' Freigabe von Block B ("wenn das aus den büchern ist dann
       kannst du das machen"): elf Lücken werden aus Sharḥ Madīnah und Bayna Yadayk
       geschlossen. Die haben naturgemäß KEINE Videofundstelle — eine zu erfinden
       wäre genau das, was E.1 verbietet. Die Pflicht bleibt also bestehen, sie
       kennt nur einen zweiten Beleg-Typ. Ohne beides fällt die Regel weiterhin durch. */
    /* Die deutschen Madina-Schluessel am 18.08.2026 ergaenzt. Sie sind seit
       dem 29.07.2026 Elias' Goldstandard ("sie sind der goldene standart und
       sollte auch so angesehen werden") und standen trotzdem nicht in dieser
       Liste - die erste Regel daraus fiel deshalb durch. */
    const BUCHWERKE = ['sharh-madinah-1', 'bayna-yadayk-2',
                       'madina-schluessel-1', 'madina-schluessel-2', 'madina-schluessel-3'];
    if (r.ergaenzung){
      if (r.source) fail(`${where} (${r.id}): hat ergaenzung:true UND source — eine Regel ist entweder aus dem Unterricht oder aus dem Buch, nicht beides.`);
      if (!r.buchQuelle) fail(`${where} (${r.id}): ergaenzung:true, aber buchQuelle fehlt (Quellenpflicht E.1).`);
      else {
        const wb = `${where} (${r.id}): buchQuelle`;
        if (!BUCHWERKE.includes(r.buchQuelle.werk)) fail(`${wb}.werk "${r.buchQuelle.werk}" unbekannt (erlaubt: ${BUCHWERKE.join(', ')}).`);
        if (!Number.isInteger(r.buchQuelle.lektion) || r.buchQuelle.lektion < 1) fail(`${wb}.lektion fehlt oder ist keine Zahl.`);
        if (!Number.isInteger(r.buchQuelle.seite) || r.buchQuelle.seite < 1) fail(`${wb}.seite fehlt oder ist keine Zahl.`);
      }
      /* `kapitel` ersetzt hier `source.chapter` — ohne das weiss die Oberflaeche nicht,
         wo die Regel hingehoert, und sie taucht in keiner Kapitelauswahl auf. */
      if (!Number.isInteger(r.kapitel)) fail(`${where} (${r.id}): ergaenzung:true, aber kapitel fehlt oder ist keine Zahl.`);
    } else if (!r.source) {
      fail(`${where} (${r.id}): source fehlt (Quellenpflicht E.1).`);
    } else {
      if (!r.source.video) fail(`${where} (${r.id}): source.video fehlt.`);
      if (!r.source.approxTimestamp) fail(`${where} (${r.id}): source.approxTimestamp fehlt.`);
      if (r.source.chapter === undefined) fail(`${where} (${r.id}): source.chapter fehlt.`);
    }
    if (r.buchQuelle && !r.ergaenzung) fail(`${where} (${r.id}): buchQuelle ohne ergaenzung:true — dann waere die Herkunft in der App nicht gekennzeichnet.`);
    /* source2 ist FREIWILLIG — der gedruckte Zweitbeleg aus einem der deutschen
       Madina-Schluessel. Er steht nur an Regeln, bei denen Buch und Unterricht
       dasselbe sagen; wo sie abweichen, entscheidet Elias und es bleibt leer.
       Wenn das Feld aber da ist, muss es vollstaendig und plausibel sein —
       eine halbe Fundstelle ist schlimmer als keine, weil man ihr glaubt. */
    if (r.source2 !== undefined){
      const w2 = `${where} (${r.id}): source2`;
      if (typeof r.source2 !== 'object' || r.source2 === null) fail(`${w2} ist kein Objekt.`);
      else {
        const { schluessel, lektion, seite } = r.source2;
        if (![1,2,3].includes(schluessel)) fail(`${w2}.schluessel muss 1, 2 oder 3 sein (ist: ${schluessel}).`);
        /* Lektionszahl je Band: Schluessel 1 hat 23, Band 2 hat 31, Band 3 hat 34. */
        const maxLektion = { 1: 23, 2: 31, 3: 34 }[schluessel];
        if (!Number.isInteger(lektion) || lektion < 1 || (maxLektion && lektion > maxLektion))
          fail(`${w2}.lektion "${lektion}" liegt ausserhalb von 1-${maxLektion} (Schluessel ${schluessel}).`);
        /* Seitenzahl je Band: 73, 141, 272 Seiten. */
        const maxSeite = { 1: 73, 2: 141, 3: 272 }[schluessel];
        if (!Number.isInteger(seite) || seite < 1 || (maxSeite && seite > maxSeite))
          fail(`${w2}.seite "${seite}" liegt ausserhalb von 1-${maxSeite} (Schluessel ${schluessel}).`);
      }
    }
  });
  const mitBuch   = GRAMMAR_RULES.filter(r => r.source2).length;
  const ausBuch   = GRAMMAR_RULES.filter(r => r.ergaenzung).length;
  const ausLehrer = GRAMMAR_RULES.length - ausBuch;
  /* Die beiden Herkuenfte werden GETRENNT genannt. Eine Sammelzahl "alle mit
     Quelle" wuerde verdecken, dass elf davon nicht vom Lehrer stammen — und
     genau das will Elias bei der Regelfreigabe sehen. */
  note(`GRAMMAR_RULES: ${GRAMMAR_RULES.length} Regeln — ${ausLehrer} aus dem Unterricht, `
     + `${ausBuch} aus den Lehrbuechern (gekennzeichnet); ${mitBuch} mit gedrucktem Zweitbeleg.`);

  /* ---------- 4. SENTENCE_TAGS: Referenzen in beide Richtungen ---------- */
  if (SENTENCE_TAGS && typeof SENTENCE_TAGS === 'object' && Array.isArray(VOCAB_DATA)){
    /* Markierungen duerfen an ALLEN DREI Satzquellen haengen: an den
       arabicroots-Vokabeln, an den Saetzen aus dem Lehrwerk — und seit dem
       19.08.2026 an den verfassten Saetzen in data/beispielsaetze.js.

       ⛔ Die dritte fehlte hier, und das war kein Formfehler: die fuenf an dem
       Tag verfassten Saetze haengen an BUCHVOKABELN (madina-1, Kapitel 10/11).
       Deren Kennungen stehen nicht in vocab-data.js, also meldete diese
       Pruefung "unbekannte Vokabel-ID" und verhinderte jede Markierung an
       ihnen. Ohne Markierung kein Thema und keine Uebungsaufgabe.

       ⚠️ Geprueft wird gegen die Kennungen in beispielsaetze.js selbst, nicht
       gegen den Buchabzug: der darf nach den AGB nicht ins Repo, und eine
       Pruefung, die ohne ihn nicht laeuft, waere auf einem frischen Klon rot.
       [[vorabpruefung_kennt_ihr_tor_nicht]] — genau umgekehrt aufgetreten:
       markierung-setzen.mjs sagte "tragbar", dieses Tor sagte nein. */
    /* ⚠️ `DIR`, nicht `P` — validate.js kennt kein P. Der erste Anlauf schrieb
       `P + 'data'`, warf einen ReferenceError, und das try/catch schluckte ihn:
       die Quelle blieb leer und die Pruefung meldete weiter "unbekannte
       Vokabel-ID". Ein Fangnetz, das ALLES faengt, versteckt auch den eigenen
       Tippfehler — deshalb wird der Fehler jetzt genannt. */
    let VERFASSTE_SAETZE = {};
    {
      const d = path.join(DIR, 'data', 'beispielsaetze.js');
      if (fs.existsSync(d)){
        try {
          VERFASSTE_SAETZE = (new Function(fs.readFileSync(d, 'utf8')
            + ';return typeof BEISPIELSAETZE!=="undefined"?BEISPIELSAETZE:{};'))();
        } catch (e) { fail('data/beispielsaetze.js nicht lesbar: ' + e.message); }
      }
    }
    /* ⛔⛔ VIERTE SATZQUELLE (19.08.2026): data/fachbegriffe.js.
       Die fuenf Besitzendungen sind Karteikarten MIT eigenem Satz. Weil
       js/kern.js sie in VOCAB_DATA schiebt und js/saetze.js
       `VOCAB_DATA.filter(w => w.sentAr)` liest, sind ihre Saetze in der
       laufenden App echte Satzmodus-Saetze — dieses Tor hier kannte sie nicht
       und haette jede Markierung an ihnen als "unbekannte Vokabel-ID"
       zurueckgewiesen. Genau die Luecke, an der am selben Tag schon
       data/beispielsaetze.js haengengeblieben ist. [[dritte_satzquelle]] */
    let FACHBEGRIFFE = [];
    {
      const d = path.join(DIR, 'data', 'fachbegriffe.js');
      if (fs.existsSync(d)){
        try {
          FACHBEGRIFFE = (new Function(fs.readFileSync(d, 'utf8')
            + ';return typeof FACHBEGRIFF_VOKABELN!=="undefined"?FACHBEGRIFF_VOKABELN:[];'))();
        } catch (e) { fail('data/fachbegriffe.js nicht lesbar: ' + e.message); }
      }
    }
    const alleSaetze = VOCAB_DATA
      .concat(Array.isArray(LEHRBUCH_SAETZE) ? LEHRBUCH_SAETZE : [])
      .concat(FACHBEGRIFFE.filter(w => w && w.sentAr))
      .concat(Object.entries(VERFASSTE_SAETZE)
        .filter(([, s]) => s && s.sentAr)
        .map(([id, s]) => ({ id, sentAr: s.sentAr, sentDe: s.sentDe })));
    const vocabById = new Map(alleSaetze.map(w => [String(w.id), w]));
    let tagCount = 0;
    const leer = [];
    Object.entries(SENTENCE_TAGS).forEach(([vocabId, tags]) => {
      const w = vocabById.get(String(vocabId));
      if (!w){ fail(`SENTENCE_TAGS verweist auf unbekannte Vokabel-ID "${vocabId}".`); return; }
      if (!Array.isArray(tags)){ fail(`SENTENCE_TAGS["${vocabId}"] ist kein Array.`); return; }
      /* Leergebliebene Eintraege stammen aus dem Markierungs-Audit vom 28.07.26:
         wurden ALLE Markierungen eines Satzes entfernt, blieb der Schluessel mit
         leerem Array zurueck. Schadet nichts, laesst aber jede Zaehlung ueber
         Object.keys(SENTENCE_TAGS) zu hoch ausfallen.

         ✅ Am 15.08.2026 aufgeraeumt: die letzten zwei (45878, 45883) sind
         entfernt, die Warnung feuert seitdem nicht mehr. Sie bleibt trotzdem
         stehen - der naechste Audit erzeugt dieselben Reste wieder, und dann
         soll es auffallen statt still in der Zaehlung zu verschwinden. */
      if (!tags.length){ leer.push(vocabId); return; }
      tags.forEach((t, j) => {
        tagCount++;
        if (!ruleIds.has(t.ruleId)) fail(`SENTENCE_TAGS["${vocabId}"][${j}] verweist auf unbekannte Regel "${t.ruleId}".`);
        if (!t.matchText) fail(`SENTENCE_TAGS["${vocabId}"][${j}]: matchText fehlt.`);
        else if (!w.sentAr) fail(`SENTENCE_TAGS["${vocabId}"][${j}]: Vokabel hat keinen Beispielsatz (sentAr), Markierung liefe ins Leere.`);
        else if (!w.sentAr.includes(t.matchText)) fail(`SENTENCE_TAGS["${vocabId}"][${j}]: matchText "${t.matchText}" kommt im Satz nicht vor.`);
      });
    });
    if (leer.length)
      warn(`${leer.length} Satz-Schlüssel in SENTENCE_TAGS haben ein leeres Array (id ${leer.join(', ')}) — Rest des Markierungs-Audits, verfälscht jede Zählung über Object.keys().`);
    note(`SENTENCE_TAGS: ${tagCount} Markierungen auf ${Object.keys(SENTENCE_TAGS).length - leer.length} Sätzen, alle Referenzen auflösbar.`);
  }
}

/* ---------- 5. SURAH_DATA ---------- */
if (!Array.isArray(SURAH_DATA)){
  fail('SURAH_DATA fehlt oder ist kein Array.');
} else {
  if (SURAH_DATA.length !== 114) fail(`SURAH_DATA hat ${SURAH_DATA.length} Einträge, erwartet sind 114.`);
  const ids = new Set();
  SURAH_DATA.forEach((s, i) => {
    if (ids.has(s.id)) fail(`Doppelte Suren-ID ${s.id}.`);
    ids.add(s.id);
    if (!Number.isInteger(s.id) || s.id < 1 || s.id > 114) fail(`SURAH_DATA[${i}]: ungültige id "${s.id}".`);
    if (!s.name) fail(`SURAH_DATA[${i}] (${s.id}): name fehlt.`);
    if (!s.ar) fail(`SURAH_DATA[${i}] (${s.id}): ar fehlt.`);
    if (!Number.isInteger(s.verses) || s.verses < 1) fail(`SURAH_DATA[${i}] (${s.id}): verses ungültig.`);
  });
  note(`SURAH_DATA: ${SURAH_DATA.length} Suren.`);
}

/* ---------- 6. QURAN_FREQ ---------- */
if (!QURAN_FREQ || typeof QURAN_FREQ !== 'object'){
  fail('QURAN_FREQ fehlt oder ist kein Objekt.');
} else {
  let roots = 0, stellen = 0;
  /* Kompaktes Format seit der Erweiterung auf alle acht Lehrwerke:
     QURAN_FREQ[Wurzel] = [Anzahl, [[Sure, Vers], ...]]. */
  Object.entries(QURAN_FREQ).forEach(([root, f]) => {
    roots++;
    if (!Array.isArray(f) || f.length !== 2){
      fail(`QURAN_FREQ["${root}"]: erwartet [Anzahl, Verse].`); return;
    }
    const [anzahl, verse] = f;
    if (typeof anzahl !== 'number' || anzahl < 1)
      fail(`QURAN_FREQ["${root}"]: Anzahl ist keine positive Zahl.`);
    if (!Array.isArray(verse)){ fail(`QURAN_FREQ["${root}"]: Versliste ist kein Array.`); return; }
    if (verse.length > anzahl)
      fail(`QURAN_FREQ["${root}"]: mehr Fundstellen (${verse.length}) als Vorkommen (${anzahl}).`);
    verse.forEach((v, j) => {
      stellen++;
      if (!Array.isArray(v) || v.length !== 2){
        fail(`QURAN_FREQ["${root}"][${j}]: erwartet [Sure, Vers].`); return;
      }
      if (v[0] < 1 || v[0] > 114)
        fail(`QURAN_FREQ["${root}"][${j}]: Sure ${v[0]} liegt ausserhalb 1-114.`);
      if (v[1] < 1)
        fail(`QURAN_FREQ["${root}"][${j}]: Vers ${v[1]} ist keine gueltige Nummer.`);
    });
  });
  note(`QURAN_FREQ: ${roots} Wurzeln, ${stellen} Fundstellen.`);
  /* Die Wortzahlen sind eine zweite, unabhaengige Tabelle in derselben Datei. */
  if (QURAN_WORT && typeof QURAN_WORT === "object"){
    const schlecht = Object.entries(QURAN_WORT).filter(([,n]) => typeof n !== "number" || n < 1);
    if (schlecht.length) fail(`QURAN_WORT: ${schlecht.length} Eintraege ohne positive Zahl (z.B. "${schlecht[0][0]}").`);
    else note(`QURAN_WORT: ${Object.keys(QURAN_WORT).length} Woerter mit eindeutiger Zahl.`);
  }
}

/* ---------- 7. Dateien, auf die index.html und sw.js verweisen ---------- */
try {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]);
  scripts.forEach(src => {
    if (/^https?:/.test(src)) return;
    if (!fs.existsSync(path.join(DIR, src))) fail(`index.html lädt "${src}", die Datei existiert aber nicht.`);
  });
  note(`index.html: ${scripts.length} Skript-Einbindungen geprüft.`);
} catch (e) {
  fail(`index.html nicht lesbar: ${e.message}`);
}

/* ⛔⛔ ACHTUNG, DIESER `try` UMSPANNT 20 PRUEFUNGEN.

   Am 21.08.2026 selbst hineingelaufen: ein `ReferenceError` in einer davon
   ergab die Meldung

       FEHLER sw.js nicht lesbar: ohneKommentare is not defined

   Zwei Dinge sind daran falsch, und beide sind teuer:

   1. Der NAME log. Die Ausnahme kam aus der Startlauf-Pruefung, nicht aus
      sw.js. Wer der Meldung folgt, sucht in der falschen Datei.
      [[kennzeichen_mit_zwei_ursachen]]

   2. Schlimmer: ab dem Wurf lief KEINE der restlichen Pruefungen mehr — und
      validate.js meldete trotzdem nur „1 Fehler". Neunzehn ausgefallene
      Pruefungen sahen aus wie ein einzelner gewoehnlicher Befund.
      [[ausfall_ist_unsichtbar_gebaut]]

   Der Faenger unten sagt das jetzt. Ein Block sauber in zwanzig eigene `try`
   zu zerlegen waere richtiger, ist aber ein Umbau; die Meldung zu berichtigen
   kostet nichts und nimmt der Falle die Zaehne. */
/* ⚠️ Die Zahl ist GEMESSEN, nicht geschaetzt, und sie veraltet, sobald jemand
   eine Pruefung in diesen Block legt. Neu auszaehlen mit
       sed -n '<von>,<bis>p' validate.js | grep -c "fail(\|warn(\|note("
   ueber genau diesen try-Block. Im Stoertest am 21.08.2026 liefen davon nur
   ZWEI, als die Ausnahme in der Mitte kam — die anderen achtzehn fielen
   lautlos aus. [[eingefrorenes_feld_ist_kein_zustand]] */
const SW_BLOCK_PRUEFUNGEN = 20;
const swVorher = errors.length + warnings.length + info.length;
try {
  const sw = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
  const cacheName = sw.match(/const\s+CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
  if (!cacheName) fail('sw.js: CACHE_NAME nicht gefunden.');
  else note(`sw.js: CACHE_NAME = ${cacheName[1]}`);
  /* ⛔⛔ `\];` UND NICHT `\]` — am 21.08.2026 teuer gelernt.
     Das Muster war nicht-gierig und endete am ERSTEN `]`. Ein Kommentar
     mitten in der Liste, der eckige Klammern enthielt, schnitt sie damit
     stillschweigend ab: alles darunter war fuer diese Pruefung nicht
     vorhanden. Sie meldete daraufhin eine Schriftdatei als fehlend, die
     zwei Zeilen weiter sauber eingetragen war — und haette umgekehrt echte
     Luecken darunter nie gefunden. Eine Pruefung, die nur die halbe Liste
     sieht, ist schlimmer als keine. */
  const assetsBlock = sw.match(/const\s+ASSETS\s*=\s*\[([\s\S]*?)\];/);
  if (assetsBlock){
    const assets = [...assetsBlock[1].matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]);
    /* Gegenprobe gegen genau diesen Fall: die Liste hat seit jeher deutlich
       mehr als 30 Eintraege. Bricht das Muster wieder ab, faellt es hier auf
       und nicht erst an einer falschen Einzelmeldung. */
    if (assets.length < 30)
      fail(`sw.js: nur ${assets.length} ASSETS gelesen — das Muster hat die Liste`
        + ' vermutlich zu frueh abgeschnitten (eckige Klammer in einem Kommentar?).');
    assets.forEach(a => {
      if (a === './') return;
      const p = path.join(DIR, a.replace(/^\.\//, ''));
      if (!fs.existsSync(p)) fail(`sw.js cacht "${a}", die Datei existiert aber nicht.`);
    });
    /* Umgekehrt: liegt eine eingebundene Datei NICHT im Cache, funktioniert offline nur die Hälfte. */
    const scriptsInHtml = [...fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
      .matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]).filter(s => !/^https?:/.test(s));
    scriptsInHtml.forEach(s => {
      if (!assets.some(a => a.replace(/^\.\//, '') === s)) warn(`"${s}" wird von index.html geladen, steht aber nicht in ASSETS von sw.js (offline nicht verfügbar).`);
    });

    /* ⛔ Bis zum 21.08.2026 wurden NUR <script src> geprueft. Fonts,
       Stylesheets, Bilder und url() im CSS blieben aussen vor — und ihr
       Ausfall waere still: die App startet offline, aber das arabische
       Schriftbild fehlt, weil der Font auf eine Ersatzschrift zurueckfaellt.
       Keine Fehlermeldung, nur ein anderes Aussehen.
       [[testkasten_erbt_falschen_font]] [[ausfall_ist_unsichtbar_gebaut]] */
    const htmlRoh = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
    const weitere = [
      ['<link href>', [...htmlRoh.matchAll(/<link[^>]+href="([^"]+)"/g)].map(m => m[1])],
      ['<img src>',   [...htmlRoh.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m => m[1])],
      ['url() im CSS', [...htmlRoh.matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)].map(m => m[1])]
    ];
    let weitereGeprueft = 0;
    for (const [art, liste] of weitere){
      const lokal = [...new Set(liste
        .filter(s => !/^(https?:|data:|#)/.test(s))
        .map(s => s.replace(/^\.\//, '').split('?')[0]))];
      weitereGeprueft += lokal.length;
      lokal.forEach(s => {
        if (!assets.some(a => a.replace(/^\.\//, '') === s))
          warn(`${art}: "${s}" wird von index.html geladen, steht aber nicht in ASSETS von sw.js (offline nicht verfügbar).`);
      });
    }
    /* ---------- Die Auslieferstrategie selbst ----------

       Drei Eigenschaften, die niemand prüfte und die jede einzelne schon
       Arbeit gekostet haben. Der Wortlaut der Meldungen nennt den Grund mit —
       ein Wächter, dessen Grund man nicht kennt, wird weggeklickt.
       [[regel_gilt_nur_mit_begruendung]] */
    const fehlerVorher = errors.length;
    /* ---------- Wer traegt den Lernstand nachtraeglich nach? (21.08.2026) ----

       ⛔ ANLASS und WARUM DIE PRUEFUNG HIER STEHT und nicht im Browser.

       Eine Karte ohne Eintrag in PROGRESS verschwindet lautlos aus dueWords() —
       die App sieht nicht kaputt aus, sie ist nur kleiner. Nachtraeglich
       entstehen Karten genau einmal: `wendePluralKartenAn()` legt am Ende des
       Startlaufs die Pluralkarten an. Danach muss `ergaenzeProgress()` laufen.

       Der naheliegende Waechter waere im Browser: „hat jede Karte einen
       Eintrag?" Der funktioniert NICHT, und das ist gemessen. PROGRESS steht
       im localStorage und wird ueber Laeufe hinweg voller — er misst also die
       Vorgeschichte des Pruefstands, nicht die App:

         gleicher Quelltext, Aufruf stillgelegt, aber vt_progress gefuellt
           -> „4461 Karten, alle mit Eintrag"      gruen
         gleicher Quelltext, Aufruf stillgelegt, vt_progress geleert
           -> 518 Karten, 70 ohne Eintrag, dueWords() 448 statt 518
         und NACH dem Prueflauf, der selbst alle Buecher laedt
           -> 4653 Karten, 4205 ohne Eintrag — und der Lauf meldet 0 Fehler

       ⭐ Was fehlen kann, ist nicht der Zustand, sondern der AUFRUF. Und den
       sieht man im Quelltext, nicht zur Laufzeit.
       [[werkzeug_ohne_aufrufer]] [[eingefrorenes_feld_ist_kein_zustand]]

       ⚠️ IHRE GRENZE, gemessen und nicht geschaetzt. Stoertest mit drei Faellen:

         Aufruf ganz entfernt           -> exit 1, richtige Meldung   ✅
         Aufruf VOR den Pluralkarten    -> exit 1, richtige Meldung   ✅
         Aufruf da, aber tot gestellt
         (`if (false && …) ergaenz…()`) -> exit 0                     ⛔ nicht erkannt

       Der dritte Fall bleibt offen: die Pruefung sieht, DASS der Aufruf
       dasteht, nicht ob er laufen kann. Wer eine Bedingung davorsetzt, muss
       selbst wissen, was er tut. Das hier ist ein Waechter gegen Loeschen und
       Verschieben, nicht gegen Stilllegen — und dieser Satz steht hier, damit
       niemand ihm mehr zutraut. [[begrenzung_haelt_messung_nicht_stand]] */
    /* ⛔ Kommentare weg, sonst zaehlt die Erklaerung als Aufruf. Genau das ist
       am 21.08.2026 in werkzeuge/wartet-auf-elias.mjs passiert.
       [[stichworttreffer_im_kommentar]]

       ⚠️ Steht AUSSERHALB der Bloecke, die es benutzen — inzwischen sind es
       zwei. Als es noch im ersten Block stand, stuerzte der zweite mit
       „ohneKommentare is not defined" ab, und der Fang weiter unten machte
       daraus die Meldung „sw.js nicht lesbar". Eine Ausnahme, die unter dem
       Namen einer anderen Pruefung erscheint, schickt die Suche in die falsche
       Datei. [[kennzeichen_mit_zwei_ursachen]] */
    const ohneKommentare = t => t
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/(^|[^:])\/\/[^\n]*/g, '$1');

    abschnitt('Startlauf-Nachtraege', () => {
      const kernRoh = fs.readFileSync(path.join(DIR, 'js', 'kern.js'), 'utf8');
      const buchRoh = fs.readFileSync(path.join(DIR, 'js', 'buecher.js'), 'utf8');

      /* ⭐ EINE TABELLE, NICHT EIN SONDERFALL. Der erste Entwurf sicherte nur
         `ergaenzeProgress`. Gemessen sind es aber SECHS Funktionen, die alle
         dasselbe tun: nachtragen, was beim Laden noch nicht dastand. Jede
         einzelne ist schon ausgefallen oder waere es beinahe — drei davon
         stehen mit genau dieser Begruendung als Kommentar im Startlauf.
         Einen Waechter nur fuer die zuletzt gefundene zu bauen hiesse, beim
         naechsten Mal dieselbe Nacht noch einmal zu haben.
         [[entscheidung_gilt_fuer_das_zweite_werkzeug]] [[allgemeine_regel_statt_listeneintrag]]

         ⚠️ `wendeFeldErgaenzungenAn` wird in data/feld-ausnahmen.js deklariert,
         nicht in js/. Deshalb steht `wo` als Feld in der Tabelle und wird nicht
         geraten — meine erste Messung hat es genau deshalb uebersehen. */
      const NACHTRAG = [
        { name:'ergaenzeProgress', wo:'js/kern.js', nach:'wendePluralKartenAn',
          folge:'dann stehen 70 von 192 Pluralkarten ohne Lernstand da und fallen lautlos aus '
              + 'jeder Lernrunde — dueWords() lieferte 448 statt 518 (gemessen 21.08.2026)' },
        { name:'wendeWortAenderungenAn', wo:'js/kern.js', nach:'wendeFeldErgaenzungenAn',
          folge:'dann kommen Elias’ eigene Korrekturen an Buchvokabeln beim Neustart nie an. '
              + 'Die App meldet „Gespeichert", und beim naechsten Start steht der alte Text '
              + 'wieder da (sein Fehlerbericht vom 21.08.2026, 05:31)' },
        { name:'wendeFeldErgaenzungenAn', wo:'data/feld-ausnahmen.js', nach:null,
          folge:'dann bleiben nachgetragene Felder aus data/feld-ausnahmen.js bei allen '
              + 'Buchvokabeln wirkungslos — heute 0 Eintraege, ab dem ersten still' },
        { name:'wendePluralKartenAn', wo:'js/kern.js', nach:null,
          folge:'dann entstehen die Pluralkarten nur aus den Woertern, die schon beim Laden '
              + 'dastanden: 120 statt 190 (gemessen 18.08.2026)' },
        /* Die siebte seit 20.10.2026 (Mehrzahlkarten bearbeiten, Elias um 02:24). */
        { name:'wendePluralAenderungenAn', wo:'js/kern.js', nach:'wendePluralKartenAn',
          folge:'dann sind Elias’ Änderungen an Mehrzahlkarten nach jedem Neustart weg: '
              + 'wendePluralKartenAn() baut die Karten frisch und ohne sie (im eigenen Edge '
              + 'gemessen 20.10.2026: „PROBE-MEHRZAHL (Plural)" gespeichert, danach „Felder (Plural)")' },
        { name:'eselsbrueckenNachtragen', wo:'js/buecher.js', nach:null,
          folge:'dann bekommen die selbst angelegten Woerter keine Eselsbruecke — geschrieben, '
              + 'gespeichert, ausgeliefert und nie angewandt (20.08.2026)' },
        { name:'saetzeNachtragen', wo:'js/buecher.js', nach:null,
          folge:'dasselbe eine Zeile daneben, fuer die Beispielsaetze (20.08.2026)' }
      ];

      const buch  = ohneKommentare(buchRoh);
      const iDom  = buch.indexOf("addEventListener('DOMContentLoaded'");
      if (iDom < 0){
        fail('js/buecher.js hat keinen DOMContentLoaded-Block mehr — dort haengt der '
           + 'ganze Startlauf (Buecher laden, Pluralkarten, Nachtraege).');
      } else {
        const start = buch.slice(iDom);
        /* ⛔ WORTGRENZE, und zwar als BEFUND aus dem eigenen Stoertest. Der
           erste Entwurf suchte schlicht `name\s*\(`. Im Stoertest wurde der
           Aufruf zu `__weg_ergaenzeProgress(` umbenannt — und die Pruefung
           blieb gruen, weil der alte Name als TEILKETTE darin steckt. Alle
           sechs Faelle liefen so durch.

           Ein Waechter, der einen umbenannten Aufruf fuer den echten haelt,
           haette beim ersten Umbau still geschwiegen — also genau dann, wenn er
           gebraucht wird. [[stoertest_muss_wirkung_nachweisen]] */
        const stelle = n => start.search(new RegExp('(?<![\\w$])' + n + '\\s*\\('));
        const gefunden = [];
        for (const e of NACHTRAG){
          /* Erst: gibt es die Funktion ueberhaupt noch? */
          const quelle = ohneKommentare(fs.readFileSync(path.join(DIR, e.wo), 'utf8'));
          if (!new RegExp('function\\s+' + e.name + '\\s*\\(').test(quelle)){
            fail(`${e.wo} hat kein ${e.name}() mehr — ${e.folge}.`);
            continue;
          }
          const i = stelle(e.name);
          if (i < 0){
            fail(`${e.name}() wird im Startlauf von js/buecher.js NICHT aufgerufen — ${e.folge}.`);
            continue;
          }
          if (e.nach){
            const j = stelle(e.nach);
            if (j >= 0 && i < j){
              fail(`${e.name}() steht im Startlauf VOR ${e.nach}(). Die Reihenfolge ist keine `
                 + `Geschmackssache: ${e.folge}.`);
              continue;
            }
          }
          gefunden.push(e.name);
        }
        if (gefunden.length === NACHTRAG.length)
          note(`Startlauf: alle ${NACHTRAG.length} Nachtrags-Funktionen werden aufgerufen, `
             + 'jede in der richtigen Reihenfolge.');
      }
    });

    /* ---------- Der Rollhinweis auf der Kartenrueckseite (21.08.2026) --------

       ⛔ ANLASS: Elias' eigener Fehlerbericht von 05:11, mit Bild. „da wurde
       einfach der beispielsatz bzw alles unter vorschlag abgeschnitten."
       Gemessen ueber alle 326 Karten: der Beispielsatz war auf 284 von 317
       Karten unter der Kante. Die Rueckseite ROLLTE die ganze Zeit — nur sagte
       das nichts.

       Faellt die Verdrahtung wieder aus, kommt genau dieser Fehler zurueck,
       und zwar STILL: die Karte rollt weiter, der Verlauf erscheint nur nicht
       mehr. Niemand meldet das ausser Elias, und der hat es schon einmal
       gemeldet. [[ausfall_ist_unsichtbar_gebaut]]

       ⛔ REFERENZEN ZAEHLEN MIT. `addEventListener('scroll', aktualisiereMehr-
       Hinweis, …)` uebergibt die Funktion OHNE Klammern. Wer nur `name(` sucht,
       haelt diesen dritten Weg fuer tot und verlangt drei Klammer-Aufrufe, die
       es nie geben wird. [[funktion_als_referenz_sieht_tot_aus]] */
    abschnitt('Rollhinweis auf der Kartenrueckseite', () => {
      const lernRoh = ohneKommentare(fs.readFileSync(path.join(DIR, 'js', 'lernen.js'), 'utf8'));
      const htmlRoh = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
      const NAME = 'aktualisiereMehrHinweis';
      const rollFehler = [];

      if (!new RegExp('function\\s+' + NAME + '\\s*\\(').test(lernRoh))
        rollFehler.push(`js/lernen.js hat kein ${NAME}() mehr`);
      else {
        const mitKlammer = (lernRoh.match(new RegExp('(?<![\\w$])' + NAME + '\\s*\\(', 'g')) || []).length - 1;
        const alsReferenz = new RegExp("addEventListener\\(\\s*'scroll'\\s*,\\s*" + NAME).test(lernRoh);
        /* Zwei Klammer-Aufrufe: einer am Ende von renderCard, einer beim
           Umdrehen. Beide sind noetig — der Hinweis haengt an ZWEI Bedingungen
           (gedreht UND es geht weiter), und Umdrehen loest kein scroll aus. */
        if (mitKlammer < 2)
          rollFehler.push(`${NAME}() wird nur ${mitKlammer}× aufgerufen, gebraucht werden zwei `
            + '(Ende von renderCard und beim Umdrehen)');
        if (!alsReferenz)
          rollFehler.push(`${NAME} haengt an keinem scroll-Ereignis mehr — dann bleibt der `
            + 'Verlauf stehen, auch wenn man schon unten ist');
      }
      if (!/scrollTop\s*=\s*0/.test(lernRoh))
        rollFehler.push('renderCard() setzt den Rollstand nicht mehr zurueck — nachgemessen: '
          + 'nach 200 px Rollen stand die deutsche Antwort der NAECHSTEN Karte 129 px '
          + 'oberhalb der Kartenkante, also ausser Sicht');
      if (!htmlRoh.includes('id="cardMehrHinweis"'))
        rollFehler.push('index.html hat kein Element mit id="cardMehrHinweis"');
      if (!/\.mehr-hinweis\s*\{/.test(htmlRoh))
        rollFehler.push('index.html hat keine CSS-Regel .mehr-hinweis — dann ist der Streifen '
          + 'ein unsichtbares leeres div, und niemand sieht, dass es weitergeht');

      if (rollFehler.length)
        rollFehler.forEach(f => fail('Rollhinweis auf der Kartenrueckseite: ' + f + '. '
          + 'Damit kommt Elias’ Meldung vom 21.08.2026 zurueck, und zwar still.'));
      else
        note('Rollhinweis: Funktion, zwei Aufrufe, scroll-Ereignis, Rollstand-Ruecksetzung '
           + 'und Markup/CSS sind da.');
    });

    /* ---------- Der Beispielsatz klebt unten (05.09.2026) -------------------

       ⛔ ANLASS: Elias' zweiter Bericht zu demselben Bild-Fehler, 2 Wochen nach
       dem ersten. 05.09.2026, 02:26, Karte حَقِيبَةٌ: „hier ist das beispielsatz
       einfach abgeschnitten ab da ... ich glaube das ist aber das einzige."

       Es war nicht das einzige. Bei 375x812 ueber alle 203 Karten mit Satz
       gemessen: der arabische Satz war auf 119 ganz zu sehen, die deutsche
       Uebersetzung auf 86. Nach der sticky-Regel: 203 und 203.

       ⛔ WARUM DIE KARTE NICHT EINFACH HOEHER WIRD — durchgemessen, nicht
       vermutet: ab min-height 520px liegen die Bewertungsknoepfe unter der
       Navigationsleiste (787 > 746). Erst ab 640px passt der Inhalt, dann sind
       die Knoepfe 161 px zu tief. Wer diesen Pruefer anschlagen sieht und die
       Karte vergroessern will, hat den Weg schon gemessen bekommen.

       ⚠️ EHRLICH: Das hier ist ein STELLVERTRETER. Ob der Satz wirklich
       sichtbar IST, entscheidet das Layout, und Layout gibt es unter node
       nicht. Geprueft wird deshalb, dass die Regel und die Reihenfolge da sind
       — faellt eine davon weg, ist der alte Zustand zurueck.
       [[pruefung_fragt_einen_stellvertreter_ab]] */
    abschnitt('Beispielsatz auf der Karteikarte', () => {
      const htmlRoh = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
      /* Ohne Kommentare suchen — der Erklaertext ueber der Regel NENNT
         `position:sticky`, und ein Treffer darin waere ein Fehlalarm.
         [[stichworttreffer_im_kommentar]] */
      const css = htmlRoh.replace(/\/\*[\s\S]*?\*\//g, ' ');
      const satzFehler = [];

      /* ⛔ UMGEDREHT AM 06.09.2026. Bis gestern verlangte dieser Pruefer
         `position:sticky` — Elias hat den klebenden Satz zurueckgewiesen:
         "der beispielsatz soll nicht fixiert sein, er soll unter dem vorschlag
          sein damit ich runter scrollen kann normal".
         Jetzt wird das Gegenteil geprueft: dass die Regel NICHT wiederkommt.
         Ein Pruefer, der eine zurueckgenommene Entscheidung weiter einfordert,
         ist schlimmer als keiner — er baut sie beim naechsten Aufraeumen
         wieder ein. [[regel_gilt_nur_mit_begruendung]] */
      const klebt = /\.flashcard-back\s+\.example-box\s*\{([^}]*)\}/.exec(css);
      if (klebt && /position\s*:\s*sticky/.test(klebt[1]))
        satzFehler.push('".flashcard-back .example-box" ist wieder position:sticky. '
          + 'Elias hat das am 06.09.2026 ausdruecklich zurueckgewiesen — der Satz soll '
          + 'UNTER dem Vorschlag stehen und mitrollen, nicht darueber kleben');

      /* Elias' Anordnung vom 21.08.2026: „sollst es so lassen also vorschläge
         oben und satz unten." Die Reihenfolge im Markup ist die Anzeige-
         reihenfolge — wer sie tauscht, bricht seine Vorgabe still. */
      const iNote = htmlRoh.indexOf('id="cardNoteBox"');
      const iSatz = htmlRoh.indexOf('id="cardSentenceBox"');
      if (iNote < 0 || iSatz < 0)
        satzFehler.push('cardNoteBox oder cardSentenceBox fehlt in index.html');
      else if (iSatz < iNote)
        satzFehler.push('der Beispielsatz steht im Markup VOR der Eselsbruecke — Elias am '
          + '21.08.2026: „sollst es so lassen also vorschläge oben und satz unten"');

      if (!/id="cardSentenceDe"/.test(htmlRoh))
        satzFehler.push('index.html hat kein Element mit id="cardSentenceDe" — dann fehlt '
          + 'die deutsche Uebersetzung des Beispielsatzes ganz');

      if (satzFehler.length)
        satzFehler.forEach(f => fail('Beispielsatz auf der Karteikarte: ' + f + '.'));
      else
        note('Beispielsatz: rollt normal mit (kein sticky), steht hinter der Eselsbruecke, '
           + 'deutsche Zeile vorhanden.');
    });

    /* ---------- Die obere Leiste auf dem Tablet (05.09.2026) ---------------

       ⛔ ANLASS: Elias mit Tablet-Bild: „Beim Tablet ist generell die obere
       leiste(n) verbuggt." Darauf lagen App-Kopfzeile, Bildschirm-Kopfzeile
       und ein Listeneintrag uebereinander.

       Zwei Ursachen, beide im Breakpoint ab 700 px:
       1. `.topbar{position:absolute}` OHNE z-index — bei gleichem z-index
          entscheidet die DOM-Reihenfolge, und `main` steht danach. Gemessen
          bei 1280x800, scrollTop 400: elementFromPoint(640,20) lieferte
          `.list-row-eigen`, also den durchlaufenden Listeneintrag.
       2. `main{padding-top}` war eine feste Zahl (88 bzw. 96 px) fuer eine
          Leiste, die gemessen 89 px hoch war. Die Differenz ist der Streifen,
          durch den die Liste lief — `.screen-header` klebt sticky an der
          PADDING-Box.

       ⛔ Eine feste Zahl KANN hier nicht stimmen: --safe-top, die Abstands-
       Token des Breakpoints und die Schriftgroesse gehen in die Hoehe ein.
       Deshalb misst topbarHoeheMessen() (js/kern.js) und setzt --topbar-h.
       Wer die Variable durch eine Zahl ersetzt, baut den Fehler wieder ein —
       genau das ist am 20.08. schon einmal passiert, als der Fix fuers Handy
       im Tablet-Block nicht mitkam. [[regel_wirkt_ueber_die_grenze]] */
    abschnitt('Obere Leiste auf dem Tablet', () => {
      const htmlRoh = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
      const kernRoh = ohneKommentare(fs.readFileSync(path.join(DIR, 'js', 'kern.js'), 'utf8'));
      const leisteFehler = [];

      /* ⛔ OHNE KOMMENTARE SUCHEN — im ersten Lauf meldete dieser Pruefer
         „main{padding-top:var(--sp-1)` blieb oberhalb jedes“ als Fehler. Das
         steht in einem ERKLAERTEXT ueber `main`, der beschreibt, warum dort
         frueher ein 4-px-Streifen offen blieb. Ein Kommentar beschreibt die
         Absicht, das Markup die Wirkung — wer beide durchsucht, findet
         Vergangenheit und haelt sie fuer Gegenwart.
         [[stichworttreffer_im_kommentar]] · [[kommentar_beschreibt_absicht_markup_wirkung]] */
      const css = htmlRoh.replace(/\/\*[\s\S]*?\*\//g, ' ');

      /* Die absolute Topbar steht nur im Breakpoint — dort auch suchen. */
      const abs = /\.topbar\s*\{[^}]*position\s*:\s*absolute[^}]*\}/.exec(css);
      if (!abs)
        leisteFehler.push('keine .topbar-Regel mit position:absolute gefunden — wenn die '
          + 'Leiste wieder im Fluss steht, sind die padding-top-Regeln unten sinnlos');
      else {
        if (!/z-index\s*:\s*\d/.test(abs[0]))
          leisteFehler.push('die absolut gesetzte .topbar hat keinen z-index — dann liegt '
            + 'der durchrollende Listeneintrag ueber ihr, nicht darunter');
        if (!/background/.test(abs[0]))
          leisteFehler.push('die absolut gesetzte .topbar hat keinen Hintergrund — dann '
            + 'scheint der Inhalt durch sie hindurch');
      }

      /* Jede main-Regel mit padding-top MUSS die gemessene Variable nehmen. */
      const padRegeln = css.match(/main\s*\{[^}]*padding-top\s*:[^;}]+/g) || [];
      padRegeln.forEach(reg => {
        const wert = /padding-top\s*:\s*([^;}]+)/.exec(reg)[1].trim();
        if (!/var\(\s*--topbar-h/.test(wert))
          leisteFehler.push('main{padding-top:' + wert + '} ist eine feste Zahl — die Hoehe '
            + 'der Leiste haengt an --safe-top, den Abstands-Token und der Schriftgroesse '
            + 'und kann nicht im Stylesheet stehen. Erwartet: var(--topbar-h, <Rueckfall>)');
      });
      if (!padRegeln.length)
        leisteFehler.push('keine main{padding-top}-Regel mehr — dann rutscht der Inhalt '
          + 'auf dem Tablet unter die absolut gesetzte Leiste');

      /* Und die Messung selbst. */
      if (!/function\s+topbarHoeheMessen\s*\(/.test(kernRoh))
        leisteFehler.push('js/kern.js hat kein topbarHoeheMessen() mehr');
      else {
        if (!/DOMContentLoaded['"]\s*,\s*topbarHoeheMessen/.test(kernRoh))
          leisteFehler.push('topbarHoeheMessen wird nicht mehr bei DOMContentLoaded '
            + 'aufgerufen — dann bleibt --topbar-h leer und der Rueckfallwert gilt');
        if (!/ResizeObserver/.test(kernRoh))
          leisteFehler.push('topbarHoeheMessen misst nur einmal (kein ResizeObserver) — die '
            + 'Leiste aendert ihre Hoehe auch ohne Fensteraenderung, etwa wenn Schriften '
            + 'nachladen oder der Streak zweistellig wird');
      }

      if (leisteFehler.length)
        leisteFehler.forEach(f => fail('Obere Leiste auf dem Tablet: ' + f + '. '
          + 'Damit kommt Elias’ Meldung vom 05.09.2026 zurueck.'));
      else
        note('Obere Leiste: .topbar mit z-index und Hintergrund, ' + padRegeln.length
           + ' main{padding-top} ueber --topbar-h, Messung mit ResizeObserver verdrahtet.');
    });

    /* ---------- Der Geraeteabgleich in beide Richtungen (05.09.2026) -------

       ⛔ ANLASS: Elias mit zwei Bildern desselben Augenblicks — Handy
       138/24/13/34/44, Tablet 166/14/23/37/13. „Auf meinem Tablet und Handy
       wird mir nicht die gleichen Vokabeln in den jeweiligen Boxen angezeigt …
       ich will das mein Tablet und Handy synchron sind und das immer."

       Der Abgleich war nur zur HAELFTE verdrahtet: `visibilitychange` schickte
       beim Weglegen, holte beim Zurueckkommen aber nichts — geholt wurde allein
       bei DOMContentLoaded. Eine installierte PWA bleibt auf Android tagelang
       geladen; wer zwischen den Geraeten wechselt, ohne die App zu beenden,
       sieht dort weiter den alten Stand.

       ⭐ Und der Ausfall war unsichtbar: die Statuszeile steht in den
       EINSTELLUNGEN, wo niemand nachsieht, ob etwas funktioniert, von dem er
       annimmt, dass es funktioniert. Deshalb prueft dieser Abschnitt auch das
       Warnband auf dem Startbildschirm. [[ausfall_ist_unsichtbar_gebaut]] */
    abschnitt('Geraeteabgleich', () => {
      const syncRoh  = ohneKommentare(fs.readFileSync(path.join(DIR, 'js', 'sync.js'), 'utf8'));
      const htmlRoh  = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
      const cssOhne  = htmlRoh.replace(/\/\*[\s\S]*?\*\//g, ' ');
      const syncFehler = [];

      const hoerer = /visibilitychange['"]\s*,\s*\(\s*\)\s*=>\s*\{([\s\S]*?)\n\}\);/.exec(syncRoh);
      if (!hoerer)
        syncFehler.push('kein visibilitychange-Hoerer mehr in js/sync.js — dann wird nur noch '
          + 'beim Neustart der App abgeglichen, und eine installierte PWA startet selten neu');
      else {
        if (!/schickeZumServer/.test(hoerer[1]))
          syncFehler.push('der visibilitychange-Hoerer schickt beim Weglegen nichts mehr');
        if (!/gleicheAb/.test(hoerer[1]))
          syncFehler.push('der visibilitychange-Hoerer HOLT beim Zurueckkommen nichts — genau '
            + 'das war Elias’ Fehler vom 05.09.2026: Handy und Tablet liefen auseinander, '
            + 'weil nur beim Weglegen gesendet wurde');
      }

      /* Holen ist billig (100.000 Lesevorgaenge/Tag), Ablegen nicht (1.000).
         Ohne diese Bedingung koennte man beim Zurueckkommen nicht abgleichen. */
      if (!/nutzlastVergleich\(/.test(syncRoh))
        syncFehler.push('gleicheAb() vergleicht vor dem Ablegen nicht mehr mit dem geholten '
          + 'Stand — dann schreibt jeder Abgleich, und das KV-Kontingent (1.000/Tag) traegt '
          + 'den Abgleich beim Zurueckkommen nicht');

      /* ⛔⛔ UND DER VERGLEICH MUSS ZWEI FRAGEN TRENNEN (09.09.2026).
         »Ist ueberhaupt etwas offen?« ist nicht »muss JETZT geschrieben werden?«.
         js/zeitmessung.js schreibt vt_zeit alle FUENF Sekunden; zaehlte der Wert
         beim Schreib-Vergleich mit, waere jeder Takt ein Schreibvorgang — bis zu
         60 in der Stunde je Geraet. Genau so lief das Kontingent am 08.09.2026
         leer, und die Reparatur am Lesestand allein hat es nicht aufgehalten:
         der TAKT rief gleicheAb ohnehin, und dort war er wieder ein Grund.
         Geprueft wird die Wirkung — ein Vergleich MIT und einer OHNE die stillen
         Schluessel. Der Nachweis dazu: werkzeuge/pruefe-schreibanlass.mjs */
      else if (!/nutzlastVergleich\([^,)]+,\s*false\)/.test(syncRoh)
            || !/nutzlastVergleich\([^,)]+,\s*true\)/.test(syncRoh))
        syncFehler.push('gleicheAb() unterscheidet nicht mehr zwischen »ist etwas offen?« '
          + 'und »muss JETZT geschrieben werden?« — dann ist jede Regung des Zeitzaehlers '
          + 'wieder ein Schreibvorgang');

      if (!/SYNC_STILLE_SCHLUESSEL\s*=\s*\[[^\]]*'vt_zeit'/.test(syncRoh))
        syncFehler.push("vt_zeit steht nicht mehr in SYNC_STILLE_SCHLUESSEL — der Zeitzaehler "
          + 'tickt alle fuenf Sekunden und stiesse damit wieder bei jedem Tick einen '
          + 'Abgleich an');

      /* Das Warnband — der Grund, warum der Fehler ueberhaupt auffaellt. */
      if (!/function\s+zeigeAbgleichWarnung\s*\(/.test(syncRoh))
        syncFehler.push('js/sync.js hat kein zeigeAbgleichWarnung() mehr');
      else if (!/\.erfolg/.test(syncRoh))
        syncFehler.push('der Status fuehrt kein `erfolg`-Feld mehr — dann haengt die Warnung '
          + 'am letzten VERSUCH statt am letzten Erfolg, und ein stuendlich scheiternder '
          + 'Abgleich sieht taeglich frisch aus');
      if (!/id="syncWarnung"/.test(htmlRoh))
        syncFehler.push('index.html hat kein Element mit id="syncWarnung"');
      if (!/\.sync-warnung\s*\{/.test(cssOhne))
        syncFehler.push('index.html hat keine CSS-Regel .sync-warnung — dann ist das Band ein '
          + 'unsichtbares div [[klasse_ohne_css_regel]]');
      /* Ein <use> auf ein Symbol, das es nicht gibt, zeichnet nichts und meldet
         nichts. Genau das stand hier im ersten Entwurf (#ic-cloud-off). */
      const band = /id="syncWarnung"[\s\S]{0,300}?<\/div>/.exec(htmlRoh);
      if (band){
        const ikone = /href="#(ic-[a-z-]+)"/.exec(band[0]);
        if (ikone && !new RegExp('id="' + ikone[1] + '"').test(htmlRoh))
          syncFehler.push('das Warnband verweist auf das Symbol #' + ikone[1]
            + ', das es im Sprite nicht gibt — ein solches <use> zeichnet nichts und '
            + 'meldet auch nichts [[bild_ohne_fehlermeldung_falsch]]');
      }

      if (syncFehler.length)
        syncFehler.forEach(f => fail('Geraeteabgleich: ' + f + '. '
          + 'Damit laufen Handy und Tablet wieder still auseinander.'));
      else
        note('Geraeteabgleich: holt beim Zurueckkommen und schickt beim Weglegen, legt nur bei '
           + 'Unterschied ab, Warnband auf dem Startbildschirm ist verdrahtet.');
    });

    abschnitt('Auslieferstrategie des Service Workers', () => {
    const swRoh = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
    const fetchBlock = swRoh.slice(swRoh.indexOf("addEventListener('fetch'"));
    if (fetchBlock){
      /* Seit 15.12.2026 (ZEITGRENZE in sw.js): der Netzabruf steht in
         ausDemNetz(), und ein Fenster, das nach der Zeitgrenze schon aus dem
         Vorrat startet, holt den Rest von dort (Zeile mit AUS_DEM_VORRAT.has).
         Diese eine Zeile ist bewusst „Vorrat zuerst“ und zählt hier nicht mit;
         für jeden ANDEREN Abruf gilt weiter: Netz zuerst. */
      let ohneVorratsZweig = fetchBlock.replace(/^.*AUS_DEM_VORRAT\.has[\s\S]*?\n\s*return;\n\s*\}\n/m, '');
      /* Seit 26.12.2026 über https sofort aus dem Vorrat (SOFORT in sw.js; Elias: „all meine apps extrem langsam auf
         gehen das erste mal … das ist richtig dringend“). Die Sorge von damals (tagelang eine alte Fassung) trägt jetzt
         der Wechsel in js/init.js: Nur wenn er dasteht, zählt der Zweig SOFORT hier nicht mit. Das Verhalten misst
         test-schneller-start.mjs. */
      const initRoh = fs.readFileSync(path.join(DIR, 'js', 'init.js'), 'utf8');
      if (/'controllerchange'/.test(initRoh) && /location\.reload\(\)/.test(initRoh) && /nachsehen=1/.test(initRoh)
          && /skipWaiting\(\)/.test(swRoh) && fs.existsSync(path.join(DIR, 'test-schneller-start.mjs')))
        ohneVorratsZweig = ohneVorratsZweig.replace(/^\s*if \(SOFORT &&[\s\S]*?\n\s*return;\n\s*\}\n/m, '');
      const netzStellen = [ohneVorratsZweig.indexOf('fetch(new Request'), ohneVorratsZweig.search(/ausDemNetz\(e\.request, lauf[,)]/)].filter(i => i !== -1);
      const iNetz  = netzStellen.length ? Math.min(...netzStellen) : -1;
      const iCache = ohneVorratsZweig.indexOf('caches.match');
      if (!/ZEITGRENZE_MS\s*=\s*\d+/.test(fetchBlock) || !/zuSpaet/.test(fetchBlock))
        fail('sw.js hat keine ZEITGRENZE mehr. Dann wartet die App auf schwachem Netz auf jede '
           + 'Datei, obwohl alle im Vorrat liegen — gemessen 36 s bei 500 kbit/s, 144 s bei '
           + '120 kbit/s (15.12.2026, Elias: „bei wenig internet oder kaum lädt das einfach nicht“).');
      if (iNetz === -1 || (iCache !== -1 && iCache < iNetz))
        fail('sw.js liefert nicht mehr NETZ ZUERST. Dann sieht Elias tagelang eine alte '
           + 'Fassung und meldet Fehler, die laengst behoben sind (18.08.2026). Das Ritual '
           + '"SW abmelden + Caches leeren" wurde nur deshalb abgeschafft.');
      if (!/pathname\.startsWith\('\/api\/'\)/.test(fetchBlock))
        fail('sw.js nimmt /api/ nicht mehr vom Caching aus. Dann bekommt das Geraet beim '
           + 'naechsten Start den Stand von gestern und laedt ihn als "aktuell" wieder hoch — '
           + 'der Geraeteabgleich zerstoert die Arbeit, die er schuetzen soll.');
      if (!/cache:\s*'reload'/.test(fetchBlock))
        fail("sw.js setzt kein cache: 'reload'. Dann darf der BROWSER-Cache antworten, "
           + 'und "Netz zuerst" nuetzt nichts.');
      /* ⛔ NUR wenn wirklich alle drei stehen. Der erste Anlauf setzte diese
         Zeile UNBEDINGT - dann stand im Stoertest die gruene Meldung neben dem
         roten Befund. Genau der Fehler, der eine Stunde vorher in
         pruefe-datumsangaben.mjs behoben wurde, sofort wieder gemacht.
         [[widerspruch_liegt_in_der_beschriftung]] */
      if (errors.length === fehlerVorher)
        note('sw.js: Netz zuerst, /api/ ausgenommen, cache: reload — alle drei gesetzt.');
    } else {
      fail('sw.js hat keinen fetch-Handler mehr — die App waere nicht mehr offlinefaehig.');
    }
    });

    note(`sw.js: ${assets.length} Cache-Einträge geprüft, dagegen ${scriptsInHtml.length} Skripte `
      + `und ${weitereGeprueft} weitere Verweise aus index.html (Stylesheets, Bilder, url()).`);

    /* ⛔⛔ node --check auf jede ausgelieferte .js-Datei.

       Am 19.08.2026 hat eine Textänderung ein Anführungszeichen falsch
       maskiert: `data/eselsbruecken.js` und `vocab-data.js` waren beide
       syntaktisch kaputt — und validate.js meldete "Alles sauber". Die App
       hätte beim Laden die Hälfte ihrer Daten verloren, und zwar STILL:
       ein Skript, das nicht parst, wirft im Browser und der Rest läuft weiter.

       Dieselbe Lücke stand schon einmal im Gedächtnis: ein Kommentar-Einschub
       hinter dem Kommentarende wurde zu nacktem Code — "node --check findet
       es, validate.js nicht". Jetzt findet validate.js es auch.

       ⚠️ Und genau daran ist dieser Block beim Schreiben selbst gescheitert:
       die Zeichenfolge Stern-Schrägstrich stand im Kommentartext und hat den
       Kommentar vorzeitig geschlossen. Sie steht hier deshalb nirgends
       ausgeschrieben. */
    const kaputt = [];
    assets.filter(a => a.endsWith('.js')).forEach(a => {
      const p = path.join(DIR, a.replace(/^\.\//, ''));
      if (!fs.existsSync(p)) return;
      /* ⛔ Die richtige Betriebsart WAEHLEN, nicht annehmen. `node --check`
         nimmt bei einer .js-Datei CommonJS an und meldet ESM-Syntaxfehler
         NICHT — am 21.08.2026 an den Pages Functions gemessen: exit 0 bei
         nachweislich kaputter Datei. Heute enthaelt keine der ausgelieferten
         Dateien `export`/`import` (nachgezaehlt: 0 von 35), aber sobald eine
         es tut, waere die Pruefung dort still blind.
         [[stoertest_muss_wirkung_nachweisen]] */
      const roh = fs.readFileSync(p, 'utf8');
      const istModul = /^\s*(export|import)\s/m.test(roh);
      try {
        if (istModul) execFileSync(process.execPath, ['--input-type=module', '--check'],
                                   { input: roh, stdio: ['pipe', 'pipe', 'pipe'] });
        else execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' });
      }
      catch (e) {
        const roh = String(e.stderr || '').split(/\r?\n/);
        const zeile = roh.find(z => /Error/.test(z)) || 'Parserfehler';
        kaputt.push(`${a}: ${zeile.trim()}`);
      }
    });
    if (kaputt.length) kaputt.forEach(k => fail(`Syntaxfehler in ausgelieferter Datei — ${k}`));
    else note(`Syntax: alle ${assets.filter(a => a.endsWith('.js')).length} ausgelieferten .js-Dateien parsen.`);
  }
} catch (e) {
  /* ⛔ Diese Meldung hiess bis zum 21.08.2026 „sw.js nicht lesbar" — und war
     damit in den meisten Faellen falsch. Sie sagt jetzt, was wirklich passiert
     ist: der Block ist abgebrochen, und alles danach ist AUSGEFALLEN, nicht
     bestanden. Die Begruendung steht oben am `try`. */
  const gelaufen = errors.length + warnings.length + info.length - swVorher;
  fail(`Der Block um sw.js ist ABGEBROCHEN: ${e.message}`);
  fail(`⛔ Deshalb sind von ${SW_BLOCK_PRUEFUNGEN} Pruefungen in diesem Block nur ${gelaufen} `
     + 'gelaufen — die uebrigen sind AUSGEFALLEN, nicht bestanden. Dazu gehoeren die '
     + 'Cache-Liste, die Auslieferstrategie des Service Workers, die Syntaxpruefung der '
     + 'ausgelieferten Dateien, die Startlauf-Nachtraege und der Rollhinweis. '
     + 'Die Meldung darueber nennt die STELLE des Absturzes, nicht unbedingt sw.js.');
}

/* ---------- 7b. Die Pages Functions ----------

   ⛔ `node --check` oben laeuft nur ueber die ASSETS aus sw.js — also ueber
   das, was der BROWSER laedt. Die Functions unter `functions/` laufen
   SERVERSEITIG und stehen in keinem Cache: bis zum 21.08.2026 sah niemand
   in sie hinein.

   Ein Syntaxfehler dort legt den GERAETEABGLEICH lahm (/api/stand). Elias
   merkt das nur, wenn er zwei Geraete benutzt — dann bleibt sein Lernstand
   auf einem haengen und kommt nie beim anderen an, ohne jede Meldung.
   [[ausfall_ist_unsichtbar_gebaut]]

   `werkzeuge/veroeffentlichen.mjs` liefert sie aus und prueft, dass
   _middleware.js dabei ist — aber nicht, ob sie parst. */
{
  const fnWurzel = path.join(DIR, 'functions');
  if (!fs.existsSync(fnWurzel)){
    warn('functions/ fehlt — dann gibt es keinen Geraeteabgleich (/api/stand).');
  } else {
    const gefunden = [];
    (function sammle(ordner, rel){
      for (const e of fs.readdirSync(ordner, { withFileTypes: true })){
        const voll = path.join(ordner, e.name);
        const r = rel + '/' + e.name;
        if (e.isDirectory()) sammle(voll, r);
        else if (e.name.endsWith('.js')) gefunden.push({ voll, r });
      }
    })(fnWurzel, 'functions');

    const kaputtFn = [];
    for (const g of gefunden){
      /* ⛔ NICHT `--check <datei>`: bei einer .js-Datei nimmt node CommonJS an
         und meldet einen Syntaxfehler in ESM-Code NICHT — am 21.08.2026
         gemessen, exit 0 bei nachweislich kaputter Datei. Als .mjs oder ueber
         `--input-type=module` erkennt er ihn (exit 1). Pages Functions sind
         immer ESM. [[stoertest_muss_wirkung_nachweisen]] */
      try { execFileSync(process.execPath, ['--input-type=module', '--check'],
                         { input: fs.readFileSync(g.voll), stdio: ['pipe', 'pipe', 'pipe'] }); }
      catch (e){
        const zeile = String(e.stderr || '').split(/\r?\n/).find(x => /Error/.test(x)) || 'Parserfehler';
        kaputtFn.push(`${g.r}: ${zeile.trim()}`);
      }
    }
    if (kaputtFn.length)
      kaputtFn.forEach(k => fail(`Syntaxfehler in einer Pages Function — ${k}. `
        + 'Das legt den Geraeteabgleich lahm, und zwar ohne Meldung.'));
    else if (!gefunden.length) warn('functions/ ist leer — kein Geraeteabgleich.');
    else note(`Pages Functions: ${gefunden.length} Datei(en) parsen `
      + `(${gefunden.map(g => g.r.replace('functions/', '')).join(', ')}).`);
  }
}

/* ---------- 8. manifest.json muss gültiges JSON sein ---------- */
/* ⛔ DIESELBE ENTSCHEIDUNG WIE BEI DEN MODULEN, zweite Stelle: die gruene
   Zeile nur, wenn hier auch nichts gescheitert ist. Ohne sie stand eben
   „display=browser, 3 Symbol(e) vorhanden" als ok-Zeile direkt neben dem
   FEHLER derselben Pruefung. [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
const fehlerVorherManifest = errors.length;
try {
  const raw = fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8');
  const mf = JSON.parse(raw);
  if (!mf.name) warn('manifest.json: "name" fehlt.');
  if (!mf.start_url) warn('manifest.json: "start_url" fehlt.');
  /* ⛔⛔ Drei Angaben, die entscheiden, ob die App eine APP bleibt (09.09.2026).
     Geprueft wurden bisher nur `name` und `start_url` — und beide nur auf
     Vorhandensein, nicht darauf, ob sie irgendwohin zeigen.

       display: "standalone"  faellt das weg, oeffnet sich die App als
                              Browser-Tab mit Adresszeile. Das sieht Elias
                              sofort, aber niemand koennte sagen warum.
       icons[].src            zeigt eine Datei ins Leere, fehlt das Symbol auf
                              dem Startbildschirm — lautlos, denn ein fehlendes
                              Bild meldet sich nie. [[bild_ohne_fehlermeldung_falsch]]
       start_url              dasselbe: eine Datei, die es nicht gibt, faellt
                              erst beim Start von der Kachel auf.

     ⚠️ Die Pfade sind relativ zum Ordner der manifest.json — hier also zum
     Projektordner. `./` wird abgeschnitten, sonst sucht `existsSync` daneben. */
  const relativ = (p) => path.join(DIR, String(p).replace(/^\.\//, '').split(/[?#]/)[0]);
  if (mf.display !== 'standalone')
    fail(`manifest.json: "display" ist "${mf.display}" statt "standalone" — die App oeffnet sich dann als Browser-Tab.`);
  if (mf.start_url && !fs.existsSync(relativ(mf.start_url)))
    fail(`manifest.json: "start_url" zeigt auf ${mf.start_url}, und die Datei gibt es nicht.`);
  const iconListe = Array.isArray(mf.icons) ? mf.icons : [];
  if (!iconListe.length) fail('manifest.json: keine "icons" — auf dem Startbildschirm bleibt die Kachel leer.');
  for (const ic of iconListe)
    if (!ic.src || !fs.existsSync(relativ(ic.src)))
      fail(`manifest.json: Symbol "${ic.src}" gibt es nicht — die Kachel bleibt leer.`);
  /* Gegenprobe: der Pfadumbau muss einen echten Pfad finden UND einen
     erfundenen verfehlen. Sonst waere „alle Symbole da" bedeutungslos. */
  if (!fs.existsSync(relativ('./index.html')) || fs.existsSync(relativ('./gibt-es-nicht.svg')))
    fail('validate.js: die Pfadpruefung der manifest.json misst nicht.');
  if (errors.length === fehlerVorherManifest)
    note(`manifest.json: gültiges JSON, display=${mf.display}, ${iconListe.length} Symbol(e) vorhanden.`);
} catch (e) {
  fail(`manifest.json ist kein gültiges JSON: ${e.message}`);
}

/* ---------- 7b. DER TAGESBEGRIFF KOMMT AUS EINER HAND -----------------------
 *
 * ⛔⛔ `todayStr()` in js/kern.js ist der Tagesbegriff der GANZEN App: Leitner-
 * Fälligkeit, Serie, Übungskalender, Tagesquote, drei Tagesziele, Feiern,
 * Zeitmessung — 32 Stellen hängen daran. Der Tag beginnt dort um **8 Uhr**,
 * und zwar aus einem Grund: Elias schläft von 6 bis 13/14 Uhr, um 8 wechselt
 * der Tag also mitten im Schlaf. Bei Mitternacht spränge ihm das Tagesziel
 * regelmäßig mitten in der Abendsitzung um. [[tagesbegriff_der_app_ist_utc]]
 *
 * Wer irgendwo sonst ein frisches „heute" baut — `new Date().toISOString()
 * .slice(0,10)` oder `toDateString()` —, bekommt den MITTERNACHTS-Tag zurück.
 * Das sieht identisch aus und ist acht Stunden verschoben; auffallen würde es
 * nur an einem Zähler, der nachts umspringt.
 *
 * ⚠️ EINE Ausnahme, und sie ist keine Nachlässigkeit: der Tageszähler der
 * KV-Schreibvorgänge in js/sync.js zählt gegen Cloudflares Kontingent, und das
 * läuft nach UTC. Dort wäre der 8-Uhr-Tag falsch. Sie steht namentlich unten.
 */
const fehlerVorherTag = errors.length;
try {
  const AUSNAHME = {
    'sync.js': 'Tageszaehler der KV-Schreibvorgaenge — er zaehlt gegen Cloudflares '
      + 'Kontingent, und das laeuft nach UTC. Der 8-Uhr-Tag waere hier falsch.',
  };
  const FRISCH = /new Date\(\s*\)\s*\.(?:toISOString\(\)\s*\.slice\(\s*0\s*,\s*10\s*\)|toDateString\(\))/;
  let gefunden = 0;
  for (const datei of fs.readdirSync(path.join(DIR, 'js')).filter(f => f.endsWith('.js'))){
    const roh = fs.readFileSync(path.join(DIR, 'js', datei), 'utf8');
    const ohneKomm = roh.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');
    ohneKomm.split('\n').forEach((z, i) => {
      if (!FRISCH.test(z)) return;
      gefunden++;
      if (AUSNAHME[datei]) return;
      fail(`js/${datei}:${i + 1} baut ein eigenes „heute" statt todayStr() — das waere der `
        + `Mitternachts-Tag, acht Stunden neben dem Tagesbegriff der App.`);
    });
  }
  /* Gegenprobe: das Muster muss ueberhaupt etwas finden koennen — sonst waere
     „keine Stelle" nur die Aussage, dass die Suche nicht laeuft. */
  if (!FRISCH.test("const heute = new Date().toISOString().slice(0, 10);"))
    fail('validate.js: das Muster fuer den Tagesbegriff trifft nicht einmal das eigene Beispiel.');
  if (FRISCH.test('const x = todayStr();'))
    fail('validate.js: das Muster fuer den Tagesbegriff trifft zu viel.');
  if (errors.length === fehlerVorherTag)
    note(`Tagesbegriff: ${gefunden} eigene „heute"-Berechnung(en), alle benannt ausgenommen `
      + `(${Object.keys(AUSNAHME).join(', ')}).`);
} catch (e) {
  fail(`Tagesbegriff nicht pruefbar: ${e.message}`);
}

/* ---------- 7c. DIE LEISTE UND IHRE TABELLE MUESSEN ZUSAMMENPASSEN ---------
 *
 * ⛔⛔ Der Kommentar ueber `navMap` in js/navigation.js sagt es selbst: „Steht
 * hier ein Reiter, den es nicht (mehr) gibt, leuchtet GAR KEINER — der Aufruf
 * `querySelectorAll('.nav-btn[data-nav=…]')` findet dann nichts und schweigt
 * dazu. Kein Fehler in der Konsole, nur eine Leiste, die tot aussieht."
 *
 * Genau diese Zusicherung hat bis zum 09.09.2026 niemand nachgemessen. Sie ist
 * die klassische Zwei-Stellen-Entscheidung: die Tabelle steht in js/, die
 * Knoepfe in index.html, und beide koennen einzeln geaendert werden.
 * [[entscheidung_gilt_fuer_das_zweite_werkzeug]] [[ausfall_ist_unsichtbar_gebaut]]
 *
 * Beide Richtungen zaehlen:
 *   - ein WERT der Tabelle ohne Knopf  → beim Wechsel leuchtet nichts
 *   - ein KNOPF ohne Wert              → ein Reiter, der nie leuchten kann
 *
 * ⚠️ Verglichen wird gegen `.nav-btn`, nicht gegen jedes `data-nav`: die
 * Kacheln des Startbildschirms tragen dasselbe Attribut, gehoeren aber nicht
 * zur Leiste. Am 09.09.2026 nachgezaehlt: 8 Elemente mit `data-nav`, davon 5
 * in der Leiste. Wer alle vergleicht, meldet drei Fehler, die keine sind.
 */
const fehlerVorherNav = errors.length;
try {
  const navSrc = fs.readFileSync(path.join(DIR, 'js', 'navigation.js'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, ' ');                    // Kommentare raus
  const m = navSrc.match(/const navMap\s*=\s*\{([\s\S]*?)\}/);
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const knoepfe = new Set([...html.matchAll(/<button[^>]*\bclass="[^"]*\bnav-btn\b[^"]*"[^>]*\bdata-nav="([a-z-]+)"/gi)]
    .map(x => x[1]));
  if (!m) fail('js/navigation.js: `navMap` nicht gefunden — die Leiste kann nicht mehr geprueft werden.');
  else if (!knoepfe.size) fail('index.html: kein einziger `.nav-btn` mit `data-nav` gefunden — die Leiste fehlt oder heisst anders.');
  else {
    const werte = new Set([...m[1].matchAll(/:\s*'([a-z-]+)'/g)].map(x => x[1]));
    for (const w of werte)
      if (!knoepfe.has(w)) fail(`js/navigation.js: navMap zeigt auf "${w}", aber die Leiste hat keinen solchen Knopf — beim Wechsel dorthin leuchtet GAR KEINER.`);
    for (const k of knoepfe)
      if (!werte.has(k)) fail(`index.html: der Leistenknopf "${k}" kommt in navMap nicht vor — er kann nie leuchten.`);
    /* ⛔⛔ UND JEDES data-nav MUSS IRGENDWOHIN FUEHREN.
       Der Klickfänger in js/navigation.js schickt JEDEN `[data-nav]`-Wert an
       `showScreen(target)` — bis auf 'learn-entry', das einen eigenen Zweig
       hat. Ein Tippfehler im Attribut landet also beim Rückfall und öffnet
       stillschweigend die Startseite: kein Fehler, keine Meldung, nur ein
       Knopf, der etwas anderes tut, als draufsteht.
       Am 09.09.2026 nachgezählt: 8 Werte, 10 Bildschirme, ein Sonderfall.
       [[ausfall_ist_unsichtbar_gebaut]] */
    const SONDERFALL = new Set(['learn-entry']);
    const schirme = new Set([...html.matchAll(/id="screen-([a-z-]+)"/gi)].map(x => x[1]));
    const alleNav = new Set([...html.matchAll(/\bdata-nav="([a-z-]+)"/gi)].map(x => x[1]));
    if (!schirme.size) fail('index.html: kein einziges `id="screen-…"` gefunden — die Bildschirmpruefung faellt aus.');
    for (const n of alleNav)
      if (!schirme.has(n) && !SONDERFALL.has(n))
        fail(`index.html: data-nav="${n}" ist weder ein Bildschirm noch ein Sonderfall — der Knopf faellt still auf die Startseite zurueck.`);
    /* Ein Sonderfall ohne Zweig im Quelltext waere derselbe stille Rückfall. */
    for (const s of SONDERFALL)
      if (!navSrc.includes(`'${s}'`))
        fail(`js/navigation.js: der Sonderfall "${s}" hat keinen eigenen Zweig mehr — er faellt still auf die Startseite.`);
    if (errors.length === fehlerVorherNav)
      note(`Leiste: ${knoepfe.size} Knoepfe, ${werte.size} Ziele in navMap, `
        + `${alleNav.size} data-nav-Werte auf ${schirme.size} Bildschirme (+${SONDERFALL.size} Sonderfall) — alles passt.`);
  }
} catch (e) {
  fail(`Leiste nicht pruefbar: ${e.message}`);
}

/* ---------- 8a. DER WEG, AUF DEM EINE NEUE FASSUNG BEI IHM ANKOMMT ---------
 *
 * ⛔⛔ Die wichtigste Regel dieses Projekts lautet „⭐⭐ Alte Fassung beim
 * Nutzer" — jede Meldung an Elias beginnt mit „App schliessen und neu
 * oeffnen". Der Grund dafuer steht in DREI Zeilen von sw.js, und keine davon
 * wurde je von einem Werkzeug angesehen (am 09.09.2026 nachgemessen: weder
 * `skipWaiting` noch `clients.claim` noch `caches.delete` kommt in irgendeinem
 * Pruefer vor).
 *
 *   self.skipWaiting()   ohne sie WARTET die neue Fassung, bis alle Tabs zu
 *                        sind. Dann hilft auch Neuladen nicht, und die
 *                        Anweisung „schliess die App und oeffne sie neu" wird
 *                        zu einem Rat, der nicht mehr stimmt.
 *   self.clients.claim() ohne sie bedient die ALTE Fassung die schon offene
 *                        Seite weiter — der Nutzer hat aktualisiert und sieht
 *                        trotzdem von gestern.
 *   caches.delete(alt)   ohne sie bleibt jede alte Fassung im Speicher liegen.
 *
 * ⭐ Das ist die Sorte Zeile, die beim Aufraeumen faellt, weil sie nirgends
 * gebraucht aussieht — und deren Fehlen erst WOCHEN spaeter auffaellt, an
 * einem Fehler, den es im Code laengst nicht mehr gibt.
 * [[alte_fassung_beim_nutzer]] [[deploy_meldet_erfolg_ohne_produktion]]
 *
 * ⚠️ Ohne Kommentare gesucht: eine auskommentierte Zeile wirkt nicht.
 */
const fehlerVorherSw = errors.length;
try {
  const swCode = ohneJsKommentare(fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8'));
  const SW_PFLICHT = [
    [/self\.skipWaiting\s*\(/, 'self.skipWaiting()',
      'eine neue Fassung wartet dann, bis ALLE Tabs zu sind'],
    [/self\.clients\.claim\s*\(/, 'self.clients.claim()',
      'die alte Fassung bedient die offene Seite weiter'],
    [/caches\.delete\s*\(/, 'caches.delete() im activate',
      'jede alte Fassung bleibt im Speicher liegen'],
  ];
  for (const [re, was, folge] of SW_PFLICHT)
    if (!re.test(swCode)) fail(`sw.js: ${was} fehlt — ${folge}. Elias saehe weiter die alte Fassung.`);
  /* Gegenprobe: die Muster duerfen nicht auf einen leeren Text passen. */
  if (SW_PFLICHT.some(([re]) => re.test('const x = 1;')))
    fail('validate.js: die sw.js-Muster passen auf beliebigen Text — sie pruefen nichts.');
  if (errors.length === fehlerVorherSw)
    note('sw.js: der Weg zur neuen Fassung ist offen (skipWaiting, clients.claim, alte Caches werden geloescht).');
} catch (e) {
  fail(`sw.js nicht lesbar: ${e.message}`);
}

/* ---------- 8b. Der KOPF von index.html: vier Zeilen, die alles tragen ------
 *
 * ⛔⛔ Am 09.09.2026 kam heraus, dass `<meta name="darkreader-lock">` seit dem
 * 08.09. dasteht und KEIN Pruefer sie je angesehen hat. Danach dieselbe Frage
 * an den restlichen Kopf gestellt: von neun Angaben dort waren SIEBEN von
 * keinem Werkzeug erwaehnt. Vier davon tragen etwas, das ohne sie lautlos
 * kaputtgeht — und keine davon meldet sich, wenn sie fehlt:
 *
 *   charset=UTF-8      ohne sie wird aus jedem arabischen Wort Buchstabensalat
 *   dir="ltr"          kippt das auf "rtl", spiegelt sich die GANZE Oberflaeche
 *                      — und genau das ist die Richtungsfrage dieses Tages
 *   viewport           ohne sie ist die App am Handy unbrauchbar klein
 *   rel="manifest"     ohne sie laesst sie sich nicht mehr als App ablegen
 *
 * ⚠️ `apple-touch-icon` und `description` stehen bewusst NICHT hier: das eine
 * gilt fuer iOS (er hat ein Samsung), das andere fuer Suchmaschinen (die Seite
 * liegt hinter einem Login). Eine Pruefung, die alles einsammelt, was dasteht,
 * meldet spaeter Dinge, die niemanden stoeren. [[kandidatenliste_ist_keine_fehlerliste]]
 *
 * ⚠️ Ohne HTML-Kommentare gesucht — ein auskommentiertes Meta ist wirkungslos,
 * steht aber im Rohtext. [[stichworttreffer_im_kommentar]] */
try {
  const kopf = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
    .slice(0, 8000).replace(/<!--[\s\S]*?-->/g, ' ');
  const KOPF_PFLICHT = [
    [/<meta[^>]*charset\s*=\s*["']?utf-8/i, 'charset=UTF-8', 'arabische Schrift wird zu Buchstabensalat'],
    [/<html[^>]*\bdir\s*=\s*["']ltr["']/i, 'dir="ltr" am <html>', 'die ganze Oberflaeche spiegelt sich'],
    [/<meta[^>]*name=["']viewport["']/i, 'viewport', 'am Handy unbrauchbar klein'],
    [/<link[^>]*rel=["']manifest["']/i, 'rel="manifest"', 'nicht mehr als App ablegbar'],
  ];
  let fehltImKopf = 0;
  for (const [re, was, folge] of KOPF_PFLICHT)
    if (!re.test(kopf)){ fehltImKopf++; fail(`index.html: ${was} fehlt im Kopf — ${folge}.`); }
  /* ⛔ Gegenprobe: kann diese Pruefung ueberhaupt rot werden? Ohne sie waere
     „alles da" auch dann gruen, wenn ein Muster nie passt.
     [[stoertest_muss_wirkung_nachweisen]] */
  const leer = '<html><head></head>';
  const trifftNichts = KOPF_PFLICHT.filter(([re]) => re.test(leer)).length;
  if (trifftNichts) fail(`validate.js: ${trifftNichts} Kopf-Muster passen auf einen leeren Kopf — sie pruefen nichts.`);
  if (!fehltImKopf && !trifftNichts)
    note(`index.html: alle ${KOPF_PFLICHT.length} tragenden Kopfzeilen da (charset, dir, viewport, manifest).`);
} catch (e) {
  fail(`index.html nicht lesbar: ${e.message}`);
}

/* ---------- 9. Wortfelder ----------
   Bewusst nur ein HINWEIS und niemals ein Fehler: ein frischer Abzug von
   arabicroots bringt zwangslaeufig Woerter mit, fuer die noch kein deutsches
   Suchwort in wortfelder-data.js steht. Das darf keinen Push aufhalten — die
   Woerter sind in der App auffindbar, nur nicht einsortiert. Die Messung selbst
   steht in pruefe-wortfelder.js, damit sie nicht zweimal existiert und
   auseinanderlaeuft.

   Gemeldet wird ausschliesslich der LERNBESTAND (vocab-data.js). Die Buchabzuege
   unter data/ liegen wegen der arabicroots-AGB nicht im Repo, und ihre Zahlen
   waeren hier auch keine Auskunft: Elias lernt mit den 169. */
try {
  const wf = require('./pruefe-wortfelder.js');
  wf.tabellenFehler.forEach(m => fail(`wortfelder-data.js: ${m}`));
  const lern = wf.ohneFeld.find(g => g.quelle.startsWith('vocab-data.js'));
  const nomen = lern ? lern.woerter.filter(w => w.type === 'noun') : [];
  if (nomen.length)
    warn(`${nomen.length} Nomen im Lernbestand stehen in keinem Bedeutungsfeld — deutsches Suchwort in wortfelder-data.js ergaenzen (node pruefe-wortfelder.js --alle): ${nomen.slice(0,5).map(w => `${w.ar} (${w.de})`).join(', ')}${nomen.length>5?' …':''}`);
  note(`Wortfelder: ${wf.WORTFELDER.length} Felder, ${lern ? lern.woerter.length : 0} von ${VOCAB_DATA ? VOCAB_DATA.length : 0} Lernwoertern nur mit Wortart (davon ${nomen.length} Nomen).`);
} catch (e) {
  warn(`Wortfelder nicht messbar: ${e.message}`);
}

/* ---------- 10. Satzmodus-Kategorien ----------
   Elias am 19.08.2026: „man müsste auch da eine routine einführen, dass das
   immer aktuell bleibt … sogar eben ist naat dazu kommen eine neue
   grammatikregel die ich in der app üben sollte."

   Am selben Tag gemessen: 45 der 95 Regeln fielen durch JEDE Kategorie in
   SATZ_THEMEN und waren nur ueber „Alle" erreichbar. Das war niemandem
   aufgefallen, weil nichts danach gefragt hat.

   ⚠️ Es trifft mehr als den Filter: js/uebung.js waehlt mit derselben
   Tabelle die ABLENKER im Uebungsmodus. Eine Regel ohne Kategorie bekommt
   zufaellige statt thematisch naher.

   ⚠️ Nur ein HINWEIS, nie ein Fehler: die Regel ist ueber „Alle" weiter da,
   nur nicht gezielt uebbar. Das haelt keine Auslieferung auf.

   ⛔ ZWEI Regeln stehen ABSICHTLICH ohne Kategorie: ya-nida-01 und badal-01
   passen in keine Gruppe, ohne dass man eine erfindet. Wer eine davon doch
   einsortiert, nimmt sie hier aus der Liste.

   ⭐ Bis zum 06.09.2026 standen hier SIEBEN — die fünf Weiblichkeits-Regeln
   waren dabei, weil Elias am 29.07.2026 zu einem Reiter dafür gesagt hatte:
   „das will ich glaube ich nicht". Am 06.09. sagt er „mach eine", nachdem die
   Zwischenprüfung seines Lehrers Weiblichkeit (التأنيث) als eigenen
   Prüfungspunkt gefordert hat. Der Reiter ist zurück, die Ausnahme weg.

   ⚠️ DIESE LISTE MUSS MITWANDERN. Bliebe sie stehen, zählte der Prüfer die
   fünf weiter als „absichtlich draußen" und meldete 93 statt 98 einsortierte
   Regeln — grün und falsch. Eine Ausnahmeliste ist die Stelle, an der eine
   zurückgenommene Entscheidung am längsten weiterlebt.
   [[eingefrorenes_feld_ist_kein_zustand]] */
const THEMENLOS_GEWOLLT = new Set([
  'ya-nida-01', 'badal-01',
]);
try {
  const themen = (typeof SATZ_THEMEN !== 'undefined' ? SATZ_THEMEN : []).filter(x => x.muster);
  if (!themen.length) warn('SATZ_THEMEN nicht lesbar — Kategorien ungeprueft.');
  else {
    const ohne = GRAMMAR_RULES.filter(r => !THEMENLOS_GEWOLLT.has(r.id) && !themen.some(x => x.muster.test(r.id)));
    if (ohne.length)
      warn(`${ohne.length} Regel(n) fallen durch jede Satzmodus-Kategorie und sind nur ueber „Alle" erreichbar — Muster in SATZ_THEMEN ergaenzen: ${ohne.slice(0,6).map(r => r.id).join(', ')}${ohne.length>6?' …':''}`);
    note(`SATZ_THEMEN: ${themen.length} Kategorien, ${GRAMMAR_RULES.length - ohne.length - THEMENLOS_GEWOLLT.size} von ${GRAMMAR_RULES.length} Regeln einsortiert, ${THEMENLOS_GEWOLLT.size} absichtlich ohne.`);
  }
} catch (e) {
  warn(`Satzmodus-Kategorien nicht messbar: ${e.message}`);
}

/* ---------- Bleibt jede Kategorie besetzt? (Elias, Nachtplan 5 und 13) ----------

   Seine Worte: "man muesste auch da eine routine einfuehren, dass das immer
   aktuell bleibt mit den verwendeten vokabeln und den moeglichen kategorien".

   ⛔ Die Pruefung oben sieht nur die andere Richtung: Regeln, die durch JEDE
   Kategorie fallen. Die Gegenrichtung fehlte — eine Kategorie, auf deren
   Muster keine Regel mehr passt, bleibt als Reiter stehen und fuehrt ins
   Leere. Elias hat am 19.08.2026 achtundzwanzig Regeln von den Karteikarten
   genommen; bei jeder weiteren Runde kann eine Kategorie leerlaufen.

   ⚠️ Gezaehlt wird, was im Satzmodus WIRKLICH erreichbar ist — also nur
   Regeln mit mindestens einer Markierung. Eine Kategorie mit fuenf Regeln,
   von denen keine markiert ist, zeigt dem Nutzer trotzdem nichts an.
   Das ist derselbe Unterschied wie in [[daten_ohne_zugang]]: vorhanden ist
   nicht dasselbe wie erreichbar.

   Schwelle 2, gemessen am 19.08.2026: die kleinste Kategorie ist "Wortarten"
   mit 3 markierten Regeln, die groesste "Genitiv" mit 11. Eine Kategorie mit
   nur einer Regel ist kein Reiter mehr, sondern ein Umweg. */
try {
  const themen = (typeof SATZ_THEMEN !== 'undefined' ? SATZ_THEMEN : []).filter(x => x.muster);
  const markiert = new Set();
  Object.values(SENTENCE_TAGS || {}).forEach(l => l.forEach(x => markiert.add(x.ruleId)));
  const duenn = [];
  themen.forEach(t => {
    const n = GRAMMAR_RULES.filter(r => t.muster.test(r.id) && markiert.has(r.id)).length;
    if (n < 2) duenn.push(`${t.name} (${n})`);
  });
  if (duenn.length)
    warn(`${duenn.length} Satzmodus-Kategorie(n) haben weniger als 2 erreichbare Regeln und `
       + `laufen ins Leere: ${duenn.join(', ')} — Muster erweitern oder Kategorie entfernen.`);
  else {
    const zahlen = themen.map(t => GRAMMAR_RULES.filter(r => t.muster.test(r.id) && markiert.has(r.id)).length);
    note(`Satzmodus-Kategorien: alle ${themen.length} besetzt, `
       + `${Math.min(...zahlen)}–${Math.max(...zahlen)} erreichbare Regeln je Kategorie.`);
  }
} catch (e) {
  warn(`Kategoriebesetzung nicht messbar: ${e.message}`);
}

/* ---------- 11. WURZELN ----------
   Eine Wurzelangabe behauptet: diese drei (selten vier) Konsonanten stecken in
   diesem Wort. Beides ist nachpruefbar -- die Form und der Inhalt. Bis zum
   20.08.2026 hat das niemand gemessen; 145 der 171 Woerter tragen eine Wurzel.

   ⛔ DIE SCHADDA VERDOPPELT, SIE LOESCHT NICHT.
   Der erste Lauf meldete acht Woerter als falsch -- qitt, harr, 'amm, umm,
   batta, hadd, sitta -- und alle acht sind Verdopplungswurzeln: das doppelte
   Radikal steht als Schadda, nicht als zwei Buchstaben. Wer die Schadda mit den
   uebrigen Zeichen wegwirft, macht aus q-t-t ein q-t und findet die Wurzel
   nicht mehr. Ein Fehler des Werkzeugs, kein Fehler der Daten.

   ⚠️ Schwache Wurzeln: bei Waw/Ya/Alif verschwindet ein Radikal im Wort
   (q-w-l -> qala). Deshalb ein zweiter Anlauf ohne die schwachen Radikale --
   und beides wird GETRENNT gezaehlt, damit die Lockerung sichtbar bleibt. */
try {
  const nfcW = x => String(x).normalize('NFC');
  const buchst = x => nfcW(x)
    .replace(/([ء-ي])[ً-ِ]*ّ/g, '$1$1')
    .replace(/[ً-ٰٓـۖ-ۭ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[^ء-ي]/g, '');
  const SCHWACH = new Set(['و', 'ي', 'ا']);
  const drin = (wort, rad) => {
    let i = 0;
    for (const r of rad){ const p = wort.indexOf(r, i); if (p < 0) return false; i = p + 1; }
    return true;
  };
  /* ⛔ Zwei echte Sonderfaelle des Arabischen, namentlich und mit Grund --
     nicht stumm gefiltert. Beide Wurzelangaben sind RICHTIG, das Wort zeigt sie
     nur nicht mehr:
       45802  ماء (Wasser)  m-w-h   das Ha ist verschwunden (ma' < mawah)
       45853  فم  (Mund)    f-m     zweiradikalig, urspruenglich f-w-h */
  const WURZEL_SONDERFALL = new Set(['45802', '45853']);
  let wOk = 0, wStreng = 0, wSchwach = 0, wSonder = 0;
  const wBefunde = [];
  /* ⭐ Dazu die Kalenderkarten (data/kalender.js, Weg 6, 23.10.2026). Ihre Wurzel steht nur,
     wo eine Quelle sie nennt (11 von 17) — ob sie im Wort steckt, misst diese Schleife. */
  let KALENDER = [];
  {
    const d = path.join(DIR, 'data', 'kalender.js');
    if (fs.existsSync(d)){
      try {
        KALENDER = (new Function(fs.readFileSync(d, 'utf8')
          + ';return typeof KALENDER_VOKABELN!=="undefined"?KALENDER_VOKABELN:[];'))();
      } catch (e) { fail('data/kalender.js nicht lesbar: ' + e.message); }
    }
  }
  for (const w of VOCAB_DATA.concat(KALENDER)){
    if (!w.root) continue;
    if (WURZEL_SONDERFALL.has(String(w.id))){ wSonder++; continue; }
    const rad = nfcW(w.root).split(/\s+/).filter(Boolean).map(buchst);
    if (rad.length < 3 || rad.length > 4 || rad.some(r => r.length !== 1)){
      wBefunde.push(`${w.ar} (${w.de}): Wurzel "${w.root}" hat nicht drei oder vier Buchstaben`);
      continue;
    }
    const wort = buchst(w.ar);
    if (drin(wort, rad)){ wOk++; wStreng++; continue; }
    const fest = rad.filter(r => !SCHWACH.has(r));
    if (fest.length && drin(wort, fest)){ wOk++; wSchwach++; continue; }
    wBefunde.push(`${w.ar} (${w.de}): die Wurzel ${w.root} steckt nicht im Wort`);
  }
  if (wBefunde.length)
    warn(`${wBefunde.length} Wurzelangabe(n) gehen nicht auf: ${wBefunde.slice(0,4).join(' | ')}${wBefunde.length>4?' …':''}`);
  else
    note(`Wurzeln: ${wOk} gehen auf (${wStreng} streng, ${wSchwach} erst ohne die schwachen Radikale), ${wSonder} benannte Sonderfaelle`);
} catch (e){
  warn(`Wurzeln nicht messbar: ${e.message}`);
}

/* ---------- 12. QURAN-FUNDSTELLEN ----------
   QURAN_FREQ[wurzel] = [anzahl, [[sure,vers], …]] -- die App zeigt daraus
   „dieses Wort kommt N-mal im Koran vor" und listet Fundstellen. Der Abschnitt
   oben zaehlt sie nur; ob es die genannten Verse ueberhaupt GIBT, hat bis zum
   20.08.2026 niemand geprueft.

   ⛔ Was hier NICHT geprueft wird: ob die Wurzel im genannten Vers wirklich
   steckt. Dafuer braeuchte es eine morphologische Analyse -- die Buchstaben
   stehen im Wort oft nicht nebeneinander. Ein Skelettvergleich erzeugte
   massenhaft Fehltreffer und damit eine Liste, die niemand liest.
   Gemessen wird deshalb nur, was sich sicher messen laesst:
     1. gibt es jede Fundstelle?
     2. ist die Zahl mindestens so gross wie die Liste? (Sie ist gekappt --
        bei أبد stehen 10 Stellen bei 28 Vorkommen.)

   ⚠️ Laedt quran-text.js (2,3 MB). Gemessen: 0,12 s, gegen 2,1 s Gesamtlauf. */
try {
  const qtPfad = path.join(DIR, 'quran-text.js');
  if (!fs.existsSync(qtPfad)) {
    warn('quran-text.js fehlt — Fundstellen der Quranhaeufigkeit ungeprueft.');
  } else {
    const { QURAN_TEXT } = (new Function(fs.readFileSync(qtPfad, 'utf8')
      + ';return {QURAN_TEXT};'))();
    const versDa = (s, v) => {
      const a = QURAN_TEXT[s];
      return !!(a && a[v - 1]);
    };
    /* Eichung an drei bekannten Stellen -- schlaegt sie fehl, wird gar nicht
       gemessen. QURAN_TEXT ist Sure 1-basiert, Vers 0-basiert. */
    const eichOk = versDa(1, 1) && versDa(112, 1) && versDa(2, 255);
    if (!eichOk) {
      warn('QURAN_TEXT liest sich nicht wie erwartet — Fundstellen ungeprueft.');
    } else {
      let fStellen = 0, fFehlt = 0, fZuKlein = 0;
      const fBefunde = [];
      for (const [wurzel, wert] of Object.entries(QURAN_FREQ || {})) {
        const [anzahl, liste] = Array.isArray(wert) ? wert : [wert, []];
        if (!Array.isArray(liste)) continue;
        if (typeof anzahl === 'number' && liste.length > anzahl) {
          fZuKlein++;
          fBefunde.push(`${wurzel}: Zahl ${anzahl}, aber ${liste.length} Fundstellen gelistet`);
        }
        for (const [s, v] of liste) {
          fStellen++;
          if (!versDa(s, v)) {
            fFehlt++;
            if (fBefunde.length < 5) fBefunde.push(`${wurzel}: ${s}:${v} gibt es nicht`);
          }
        }
      }
      if (fBefunde.length)
        warn(`Quranhaeufigkeit: ${fFehlt} Fundstelle(n) gibt es nicht, ${fZuKlein} Zahl(en) kleiner als die Liste — ${fBefunde.slice(0,4).join(' | ')}`);
      else
        note(`Quranhaeufigkeit: alle ${fStellen} Fundstellen existieren, keine Zahl kleiner als ihre Liste.`);
    }
  }
} catch (e) {
  warn(`Quran-Fundstellen nicht messbar: ${e.message}`);
}

/* ---------- Ausgabe ---------- */
console.log('--- Validierung Vokabeltrainer ---');
info.forEach(m => console.log('  ok   ' + m));
warnings.forEach(m => console.log('  warn ' + m));
if (errors.length){
  console.log('');
  errors.forEach(m => console.log('  FEHLER ' + m));
  console.log(`\n${errors.length} Fehler — NICHT pushen.`);
  process.exit(1);
}
/* ⛔ Die Zahl der Pruefungen gehoert in die Schlusszeile. Bis zum 21.08.2026
   stand dort nur „Alles sauber (3 Hinweise)" — waere `info` leer gewesen,
   haette derselbe Satz dagestanden. Eine Zahl, die man mit dem erwarteten
   Umfang vergleichen kann, ist die billigste Eichung, die es gibt.
   [[leere_liste_ist_keine_messung]] */
const geprueft = info.length + warnings.length;
console.log(`\nAlles sauber: ${geprueft} Pruefungen gelaufen`
  + (warnings.length ? `, ${warnings.length} Hinweis${warnings.length===1?'':'e'}` : '')
  + ' — Push ist in Ordnung.');
/* Eine Gesamtpruefung, die NICHTS geprueft hat, ist kein Erfolg. */
if (!geprueft) console.log('⛔ …aber es waren NULL — hier wurde nichts geprueft.');
process.exit(0);
