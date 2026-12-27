/* kern.js -- Konstanten, Speicher, Lernfortschritt, Streak, kleine Helfer
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== Vokabeltrainer - App-Logik ===================== */
/* Leitner-System: 7 Boxen. Box-Intervalle in Tagen bis zur naechsten Faelligkeit.
   ⭐ Box 6 (30 Tage) und Box 7 (60 Tage) seit v603, 25.09.2026. Elias: „lass uns
   box 6 einführen und box 7 auch. weil einige begriffe würde ich auch in box 7
   packen da bin ich mir sicher das ich sie auch in 60 tagen wieder richtig sagen
   werde." Grund aus der Rechnung davor: Box 5 war die Endstation und wuchs —
   200 sichere Wörter kosten dort 12,5 Plätze am Tag, in einer 30-Tage-Box 6,7,
   in einer 60-Tage-Box 3,3 (Vault „Vokabeltrainer-Arabisch", 25.09.2026).
   ⚠️ Die Trefferquote in Box 6 und 7 ist ANGENOMMEN (0,9 wie Box 5), nicht
   gemessen — die Wartung misst sie (Felder b6g/b6r/b7g/b7r in vt_quoteTage,
   siehe merkeQuote()). */
const INTERVALS = {1:0, 2:1, 3:3, 4:7, 5:16, 6:30, 7:60};
/* Die hoechste Box — aus INTERVALS abgeleitet, nicht getippt. Wer eine Box
   dazubaut, aendert nur die Zeile oben. */
const HOECHSTE_BOX = Math.max(...Object.keys(INTERVALS).map(Number));
/* Kapitelnamen: wo eine kuratierte Grammatikregel fuer das Kapitel existiert, ist der
   Name deren Thema (Kap. 2 = ذَلِكَ, belegt durch grammar-data.js `ismul-isara-dhalika-01`,
   Quelle Folge 02). Wo keine Regel vorliegt, beschreibt der Name den tatsaechlichen
   Wortschatz des Kapitels - nichts davon ist geraten.
   27.07.2026, nach Auswertung aller 13 Folgen: Kap. 3 und 9 tragen jetzt ihr
   Grammatikthema statt einer Wortschatz-Beschreibung. Kap. 3 = اَلْ mit Sonnen- und
   Mondbuchstaben (`al-tarif-01`, `schams-qamar-01`, Folge 02/03), Kap. 9 = نَعْت
   (`nat-vier-bedingungen-01`, Folge 13) - genau der Wechsel, den Abschnitt A.6 des
   Ziel-Prompts vorgesehen hat. Kap. 8 bleibt "Laender": die Regeln dort drehen sich
   um لِ, das Kapitel selbst fuehrt aber Laendernamen ein. */
const CHAPTER_NAMES = {
  1:"هَذَا (dies)", 2:"ذَلِكَ (jenes)", 3:"اَلْ (bestimmter Artikel)", 4:"Genitivpartikel", 5:"مُضَاف (Bezugswort)",
  6:"هَذِهِ (diese)", 7:"تِلْكَ (jene)", 8:"Länder", 9:"نَعْت (Adjektiv)",

  /* ---------- Kapitel 10 bis 23, ergaenzt am 30.07.2026 ----------
     Elias: "hier bei den weiterfuehrenden kapiteln kannst du gerne als
     ueberschrift das hinmachen was das kapitel behandelt. ansonsten weiss ich ja
     gar nicht wonach jenes kapitel sortiert ist." Vorher stand dort
     "Kap. 10 - Kapitel 10", was tatsaechlich nichts sagt.

     ⚠️ NICHTS DAVON IST GERATEN (E.1). Jeder Name ist die Kurzform des Satzes,
     mit dem der MADINA-SCHLUESSEL 1 die Lektion selbst eroeffnet ("In dieser
     Lektion geht es um das Folgende: ..."). Die Fundstelle steht je Zeile dabei;
     die Seitenzahlen kommen aus dem Inhaltsverzeichnis des Schluessels.
     Wo der Schluessel selbst sagt, dass es keinen neuen Stoff gibt
     (Wiederholung, Fortsetzung, Test), sagt der Name genau das - eine erfundene
     Ueberschrift waere dort schlimmer als "Kapitel 17". */
  10:"Besitz-Fürwörter (ـكَ, ـهُ, ـهَا, ـي)",   // Schl. 1 L10 S. 35
  11:"Wiederholung (nur zwei neue Wörter)",      // Schl. 1 L11 S. 39, wörtlich
  12:"أَنْتِ (weibliches „du“)",                  // Schl. 1 L12 S. 41
  13:"Plural von Nomen & Adjektiven",            // Schl. 1 L13 S. 44, Teil A
  14:"أَنْتُمْ (männlicher Plural)",               // Schl. 1 L14 S. 52
  15:"أَنْتُنَّ (weiblicher Plural)",              // Schl. 1 L15 S. 56
  16:"Rational / irrational",                    // Schl. 1 L16 S. 58
  17:"Fortsetzung von Kapitel 16",               // Schl. 1 L17 S. 60, wörtlich
  18:"Dual (ـانِ, genau zwei)",                   // Schl. 1 L18 S. 61
  19:"Zahlen 3–10 (männlich)",                   // Schl. 1 L19 S. 64
  20:"Zahlen 3–10 (weiblich)",                   // Schl. 1 L20 S. 67
  21:"Testlektion (nur neue Wörter)",            // Schl. 1 L21 S. 69, wörtlich
  22:"Wörter ohne Tanwīn",                       // Schl. 1 L22 S. 70
  23:"Genitiv & Diptota (Fatha statt Kasra)",    // Schl. 1 L23 S. 73

  /* Kapitel 24 ist bei arabicroots kein Lektionskapitel - Madina Buch 1 hat 23
     Lektionen (Madina-Schluessel 1). Es ist ein Anhang: Pronomen, Fragewoerter,
     Zahlen, Grammatik-Fachbegriffe und vermischter Wortschatz. Der Name ist am
     Inhalt abgelesen, nicht geraten - Elias hat am 30.07.26 die neun Zahlen
     daraus angefordert. */
  24:"Anhang (Pronomen, Zahlen, Fachbegriffe)", personal:"Eigene Vokabeln",

  /* Die arabischen Fachbegriffe seines Lehrers (data/fachbegriffe.js,
     17.08.2026). Eigenes Kapitel, NICHT 'personal' - siehe die Begruendung
     dort und bei istBekannt(). */
  grammar:"Fachbegriffe aus dem Unterricht"
};

/* Die kurze Herkunftszeile auf der Lernkarte und unter den Beispielsaetzen.
   Bewusst an EINER Stelle: die beiden Aufrufer schrieben bisher jeder fuer
   sich `chapter==='personal' ? 'Eigene Vokabel' : 'Kap. '+chapter`, und beim
   dritten Kapitelwert ('grammar') haette genau einer davon „Kap. grammar"
   angezeigt - ohne dass es irgendwo aufgefallen waere. */
function kapitelBeschriftung(w){
  if (!w) return '';
  /* Pluralkarten zuerst: bei ihnen ist die Herkunft die interessantere Angabe.
     „Kap. 1" stuende auf der Singularkarte genauso und sagte nicht, wovon der
     Plural ueberhaupt der Plural ist.

     ⭐ Das arabische Wort steht am ENDE der Zeile, nicht in der Mitte. In einem
     deutschen (linkslaeufigen) Satz bleibt ein arabischer Schluss dort, wo er
     hingehoert; steht Arabisches mittendrin, ordnet die Bidi-Regel den Rest
     darum herum um, und die Zeile kommt zerrissen an. Genau das ist am
     18.08.2026 bei der Unterzeile der Fachbegriffe passiert - dort half nur,
     den arabischen Teil ganz herauszunehmen.

     ⛔ Keine unsichtbaren Steuerzeichen (U+2068/U+2069) als Loesung. Die sieht
     man im Quelltext nicht, und was man nicht sieht, prueft man auch nicht. */
  /* ⭐ Davor die Art der Mehrzahl (19.10.2026), Elias: „bei den plural vokabeln sollte
     noch irgendwie gekennzeichnet werden ob sie regelmässig sind oder unregelmässig".
     Entschieden in pluralArtText() (js/uebung.js); fehlt sie, bleibt die alte Zeile. */
  if (w.istPlural && w.sgAr){
    const art = (typeof pluralArtText === 'function') ? pluralArtText(w.sgAr, w.ar) : '';
    return (art ? art + ' · ' : '') + `Plural von ${w.sgAr}`;
  }
  if (w.istDual && w.sgAr) return `Dual von ${w.sgAr}`;   // seit 20.11.2026
  if (w.istGegenwart && w.vgAr) return `Gegenwart von ${w.vgAr}`;   // seit 30.11.2026, aus Talib
  if (w.chapter === 'personal') return 'Eigene Vokabel';
  /* „Koran häufigste" (11.10.2026): der Platz nach Häufigkeit statt der Nummer des
     Stücks — „Kap. 2" hieße hier nur „irgendwo zwischen Platz 31 und 60". */
  if (w.book === 'koran-haeufig' && Number(w.koranRang) > 0) return `Koran · Platz ${w.koranRang}`;
  /* ⭐ Mit dem Buch, in Kurzform („BY1 · Kap. 1"). Elias am 24.09.2026: „hier
     steht kapitel 1 aber von was? von welchem buch? … sollte das auch immer
     dabei stehen aber halt in kurzform". buchKurz() steht in js/buecher.js. */
  const buch = (w.book && typeof buchKurz === 'function') ? buchKurz(w.book) : '';
  return buch ? `${buch} · Kap. ${w.chapter}` : `Kap. ${w.chapter}`;
}

/* ---------- Welche Kapitel kennt Elias? ----------
   Elias am 30.07.2026: "bei den wortfeldern sollen erstmal nur woerter von mir
   drinnen sein, die ich auch kenne. sprich bis jetzt woerter aus kapitel 1-9 und
   meine eigenen" - und gleich danach: "auch bei den eigenen kategorien sollen
   nur woerter sein die ich auch kenne."

   ⚠️ Die Liste ist NICHT geraten und nicht aus "1-9" abgeschrieben, sondern am
   30.07.2026 bei arabicroots abgefragt: `get_unlocked_chapters` gab genau
   madina-1-chapter-1 bis -9 zurueck, kein weiteres Buch. Das ist die
   maszgebliche Auskunft darueber, was er im Kurs schon hatte.

   Warum die Zahlen hier im Code stehen und nicht zur Laufzeit geholt werden: die
   App hat keinen Zugang zu arabicroots - sie ist ohne Backend gebaut und laeuft
   offline. Die Wartungsroutine darf `get_unlocked_chapters` aufrufen und traegt
   neue Freischaltungen hier nach.

   Ein Buch, das hier NICHT steht, wird auch nicht beschnitten: dann ist
   unbekannt, was freigeschaltet ist, und etwas zu verbergen waere schlimmer als
   zu viel zu zeigen. */
/* ⚠️ Diese Tabelle wird NICHT von selbst aktuell. Sie stand vom 30.07. bis zum
   17.08.2026 auf 1–9, waehrend arabicroots laengst 1–11 freigegeben hatte —
   Elias hat es gemerkt, nicht ich: "es wäre wichtig das er alle hat aber auch
   immer mehr unlockt mit den kapiteln die ich dann auch kann."
   Nachgefragt wird mit dem arabicroots-MCP:  get_unlocked_chapters
   Ein stehengebliebener Wert faellt hier nie durch eine Pruefung auf — er
   sieht schlicht wie eine bewusste Grenze aus. Siehe die Lehre zum
   eingefrorenen Feld. */
const FREIGESCHALTET = {
  // Stand: arabicroots + App-Auswahl, abgefragt am 27.12.2026
  'bayna-yadayk-1': [1,2,3,4,5,6,7,8,9,10],   // Elias am 05.10.2026 auf die Frage, ob Kapitel 5 noch stimmt: „nur bis 4“ — Kapitel 5 wieder zu
  'madina-1': [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24],   // Elias am 20.08.2026: „ich habe übrigens kapitel 12 freigeschaltet“
  'madina-2': [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]
};

/* Die Woerter, die Elias kennt. Drei Quellen, und die dritte ist der Grund,
   warum das nicht einfach "Kapitel 1 bis 9" heisst:

   1. die freigeschalteten Kapitel des aktiven Buchs (Tabelle oben)
   2. seine eigenen Vokabeln (chapter 'personal')
   3. der LERNBESTAND - alles, was in vocab-data.js steht

   ⚠️ Punkt 3 ist keine Bequemlichkeit, sondern behebt einen Widerspruch: Elias
   hat am 30.07.2026 die neun Zahlen aus Kapitel 24 ausdruecklich angefordert
   ("ja will sie drin haben"), und ebenso أَخٌ und أُخْتٌ aus dem
   Madina-Schluessel. Kapitel 24 ist NICHT freigeschaltet - ein reiner
   Kapitelfilter haette genau die Woerter wieder verschwinden lassen, um die er
   gebeten hat.

   vocab-data.js ist sein handverlesener Lernbestand (171 Woerter, Beispielsaetze,
   Koranbezuege). Was dort steht, kennt er - unabhaengig von der Kapitelnummer.
   Alles Weitere kommt aus dem arabicroots-Paket und ist Vorrat fuer spaeter. */
const LERNBESTAND_IDS = new Set(VOCAB_DATA.map(w => w.id));

/* ⚠️ Seit dem 11.08.2026 wird je WORT nach seinem eigenen Buch gefragt, nicht
   einmal nach "dem" aktiven Buch. Bei mehreren gewaehlten Buechern waere das
   sonst falsch in beide Richtungen: die Freischaltung von Madina 1 haette ueber
   Madina 2 entschieden, und ein Buch ohne hinterlegte Freischaltung haette die
   Einschraenkung fuer alle anderen aufgehoben. */
/* Die Regel als eigene Pruefung, damit sie auch dort gilt, wo nicht ueber eine
   Liste gegangen wird - vor allem in passtZurAuswahl() weiter unten. Vorher
   steckte sie nur im Filter von bekannteVokabeln(), und genau deshalb hat der
   Lernmodus sie nie angewandt. */
function istBekannt(w){
  if (!w) return false;
  /* ⭐ Eine Mehrzahlkarte gehört erst zu seinem Stand, wenn er ihre Einzahl kann
     (19.10.2026, pluralBereit() weiter unten). VOR 'personal': eine Mehrzahl
     seiner eigenen Wörter trägt deren Kapitel und käme sonst ungeprüft durch. */
  if (typeof pluralBereit === 'function' && !pluralBereit(w)) return false;
  if (w.chapter === 'personal') return true;
  /* ⭐ Die Fachbegriffe seines Lehrers liefen bis zum 20.08.2026 unter
     chapter 'grammar' und brauchten hier eine eigene Zeile. Jetzt sind sie
     chapter 'personal' und der Zweig darueber erledigt sie mit. */
  if (LERNBESTAND_IDS.has(w.id)) return true;
  /* ⭐⭐ EINZELN FREIGESCHALTETE WÖRTER — Elias am 20.08.2026:
     „ich will auch, dass ich wörter die in späteren kapiteln kommen ich
     vereinzelnd jetzt schon freischalte bzw mit ihnen jetzt schon lerne, weil
     teilweise benutzt mein lehrer begriffe die wir in späteren kapiteln finden
     oder auch das buch selbst. … ich möchte aber nur die vereinzelnen wörter
     haben ohne den rest des kapitels zu haben."

     Die Zeile steht VOR der eigenen Buchauswahl und vor FREIGESCHALTET,
     denn beide entscheiden über das KAPITEL. Ein einzeln freigeschaltetes
     Wort aus Kapitel 24 fällt sonst genau durch die Grenze, die es
     überspringen soll. Der Speicher liegt weiter unten bei BEKANNT. */
  if (typeof istEinzelnFrei === 'function' && istEinzelnFrei(w)) return true;
  /* ⭐ EINE BUCHKARTE, DIE FÜR EIN WORT DER GRUPPE „KORAN HÄUFIGSTE" STEHT (11.10.2026).
     Elias: „wörter die ich bereits kann sollen nicht doppelt kommen … sollen auf den
     selben stand gebracht werden". Für ein Wort, das er schon als Buchkarte hat,
     steht in der Gruppe diese Buchkarte (koranKartenEinordnen() in js/buecher.js).
     Hat sie Fortschritt, liegt ihr Kapitel aber nicht in seiner Auswahl, fiele sie
     hier durch die Kapitelgrenze — und der Gruppe fehlte das Wort. */
  if (typeof koranVertritt === 'function' && koranVertritt(w)) return true;

  /* ⭐⭐ SEINE EIGENE AUSWAHL GEHT VOR — am 19.08.2026 dazu.
     Elias: „die neuen vokabeln müssen auch automatisch in den satzmodus und in
     die kategorien direkt automatisch eingetragen werden … das muss auch immer
     automatisch passieren."

     Bis dahin entschied allein FREIGESCHALTET, eine von Hand gepflegte Zeile
     weiter oben. Gemessen am selben Tag: hakte er Kapitel 12 in der App an,
     waren die 9 Woerter zwar GELADEN (buchVokabeln), aber
       im Lernvorrat        0
       in bekannteVokabeln  0
       in den Wortfeldern   0
     Erst wenn die Routine gelaufen UND veroeffentlicht war, kamen sie an — bis
     zu dreieinhalb Tage spaeter.

     ⭐ Mit dieser Zeile wirkt sein Antippen SOFORT, und drei weitere Dinge
     kommen umsonst mit: Karteikarten, Kategorien und Wortfelder haengen alle
     an dieser einen Pruefung. Gemessen: die 9 Woerter ordnen sich von selbst
     ein (عَمَّةٌ → „Familie & Menschen", شَجَرَةٌ → „Natur & Wetter"), und von
     195 bekannten Woertern steht danach KEINES ohne Feld da.

     ⚠️ Nur wenn seine Liste fuer dieses Buch etwas enthaelt. Eine leere Liste
     heisst „nichts ausgewaehlt", nicht „alles gesperrt" — dann gilt weiter
     FREIGESCHALTET. Sonst raeumte ein versehentliches Abwaehlen den Lernvorrat
     leer. */
  const eigene = (typeof SETTINGS !== 'undefined') && SETTINGS.buecher && SETTINGS.buecher[w.book];
  if (Array.isArray(eigene) && eigene.length)
    return eigene.map(Number).includes(Number(w.chapter));

  const frei = FREIGESCHALTET[w.book];
  if (!frei) return true;                /* fuer dieses Buch ist nichts hinterlegt */
  return frei.includes(w.chapter);
}

function bekannteVokabeln(){
  const alle = (typeof buchVokabeln === 'function') ? buchVokabeln() : VOCAB_DATA;
  return alle.filter(istBekannt);
}

/* Für die Beschriftung: "Kapitel 1–9" statt einer Aufzählung, wenn die Kapitel
   lückenlos aufeinander folgen. */
function freigeschalteteBeschriftung(){
  /* ⚠️ Bei mehreren gewaehlten Buechern gibt es keinen einen Bereich mehr.
     "Kapitel 1–9" waere dann schlicht falsch - es stuende ueber einer Liste,
     die auch Woerter aus Madina 2 enthaelt. Lieber gar keine Beschriftung als
     eine, die eine Grenze behauptet, die es nicht gibt. */
  if (typeof aktiveBuecher === 'function' && aktiveBuecher().length > 1) return null;
  const buch = (typeof aktivesBuch === 'function') ? aktivesBuch() : 'madina-1';
  const frei = FREIGESCHALTET[buch];
  if (!frei || !frei.length) return null;
  const s = [...frei].sort((a,b)=>a-b);
  const lueckenlos = s.every((n,i)=> i===0 || n === s[i-1]+1);
  return lueckenlos && s.length > 1 ? `Kapitel ${s[0]}–${s[s.length-1]}` : `Kapitel ${s.join(', ')}`;
}

/* ---------- Das Ringprotokoll fuer geschluckte Fehler (09.09.2026) ----------

   ⛔⛔ DER ANLASS: „habe eben 5 wörter angehört und konfeti kam erst bei
   startseite, das soll aber doch kommen beim hörmodus" (Elias, 08.09.2026).
   Der Fehler steckte in einem leeren `catch {}` — und war deshalb auf seinem
   Geraet nicht auffindbar. Im Pruefbrowser lief alles.
   [[ausfall_ist_unsichtbar_gebaut]]

   ⭐ EIN gemeinsames Protokoll, nicht zehn einzelne. Ein Fehler, den man an
   zehn Stellen suchen muss, wird an neun davon nicht gesucht.

   ⛔ NUR IM ARBEITSSPEICHER. Es waere naheliegend, das in `localStorage` zu
   legen — und genau falsch: jedes `LS.set` meldet dem Geraeteabgleich eine
   Aenderung, und ein Fehler, der oft auftritt, schriebe dann im Sekundentakt
   nach Cloudflare. Am 09.09.2026 hat ein Sekundenzaehler auf diesem Weg
   750 von 1000 Schreibvorgaengen des Tageskontingents verbraucht. Ein
   Diagnosewerkzeug, das die Diagnose verfaelscht, ist keins.

   ⚠️ Es geht mit dem Neuladen verloren. Das ist Absicht und kein Mangel: was
   Elias meldet, meldet er aus der LAUFENDEN Sitzung heraus, mit einem
   Bildschirmfoto der Diagnosekarte. Ein dauerhaftes Protokoll waere ein
   zweiter Speicherschluessel mit allen Folgen und ohne zusaetzlichen Nutzen.

   ⚠️ Gleiche Fehler an gleicher Stelle werden GEZAEHLT, nicht angehaengt —
   ein Fehler in einer Schleife wuerde den Ring sonst in einer Sekunde mit
   sich selbst fuellen und alles andere hinausdruecken. */
const STILLE_FEHLER = [];
const STILLE_FEHLER_MAX = 30;

/* Meldet einen Fehler, der bewusst nicht weitergereicht wird.
   `wo` ist der Ort im Klartext ("hoeren: Sperrbildschirm"), `e` der Fehler.
   ⛔ Diese Funktion darf selbst NIE werfen — sie steht in jedem catch-Zweig
   der App, und ein Fehler hier wuerde den Zweig kippen, den sie retten soll.
   [[finally_schuetzt_nicht_vor_sich_selbst]] */
function stillerFehler(wo, e){
  try {
    const text = (e && (e.message || e.name)) ? String(e.message || e.name) : String(e);
    const treffer = STILLE_FEHLER.find(z => z.wo === wo && z.text === text);
    if (treffer){ treffer.mal++; treffer.uhr = new Date().toTimeString().slice(0,8); return; }
    STILLE_FEHLER.push({
      uhr:  new Date().toTimeString().slice(0,8),
      wo:   wo,
      text: text,
      mal:  1
    });
    if (STILLE_FEHLER.length > STILLE_FEHLER_MAX) STILLE_FEHLER.shift();
    /* Auf dem Rechner steht damit auch in der Konsole, was passiert ist —
       am Handy gibt es keine, dort traegt die Diagnosekarte. */
    if (typeof console !== 'undefined' && console.warn) console.warn('[still] ' + wo + ': ' + text);
  } catch (_){ /* ein Protokoll, das wirft, waere schlimmer als keins */ }
}

/* ---------- Und was NIEMAND abgefangen hat (09.09.2026) ----------

   ⛔⛔ Der Schlussstein der ganzen Aufraeumaktion. In dieser Nacht sind zwei
   Wege gefunden worden, auf denen ein Fehler still verschwindet — `catch {}`
   und `.catch(() => {})`. Beide sind jetzt zu. Der dritte Weg ist der, an dem
   ueberhaupt niemand steht: ein Fehler, den KEIN try umschliesst.

   Bis heute gab es dafuer nichts. Auf dem Rechner steht so etwas in der
   Konsole; auf Elias' Handy gibt es keine Konsole, und die App sieht danach
   einfach „kaputt" aus, ohne dass irgendwo etwas steht.
   [[ausfall_ist_unsichtbar_gebaut]] [[diagnose_statt_raten]]

   ⚠️ Es wird NICHTS unterdrueckt: kein preventDefault(), kein return true.
   Der Fehler nimmt seinen Weg wie bisher, er wird nur zusaetzlich notiert.
   Ein Protokoll, das nebenbei das Verhalten aendert, waere schlimmer als
   keines.

   ⚠️ `capture: true` nimmt auch die Ladefehler von <script>, <img> und <link>
   mit — die melden sich sonst nirgends. Genau die Sorte, die aus einer
   fehlenden Datei einen scheinbar grundlosen Ausfall macht.
   [[weissliste_kennt_die_endung_nicht]]

   ⛔ Die Reihenfolge zaehlt: das steht hier, gleich hinter `stillerFehler()`
   und damit VOR allen anderen Modulen. Ein Wachposten, der erst am Ende der
   Ladekette aufgestellt wird, verpasst genau die Fehler beim Laden. */
if (typeof window !== 'undefined'){
  window.addEventListener('error', (e) => {
    /* Ein Ladefehler traegt ein Element als Ziel, ein Skriptfehler nicht. */
    const ziel = e && e.target;
    if (ziel && ziel !== window && ziel.tagName){
      const quelle = ziel.src || ziel.href || '(ohne Adresse)';
      stillerFehler('Datei laedt nicht: ' + String(quelle).split('/').slice(-1)[0],
        new Error(ziel.tagName.toLowerCase()));
      return;
    }
    const wo = (e && e.filename) ? String(e.filename).split('/').slice(-1)[0] + ':' + e.lineno : 'unbekannte Stelle';
    stillerFehler('Unbehandelter Fehler in ' + wo, (e && (e.error || e.message)) || e);
  }, true);

  window.addEventListener('unhandledrejection', (e) => {
    const grund = e && e.reason;
    stillerFehler('Unbehandelte abgelehnte Zusage', (grund && (grund.message || grund)) || grund);
  });
}

/* Die Zeilen fuer die Diagnosekarte. Neueste zuerst — auf einem
   Bildschirmfoto ist oben, was zaehlt. */
function stilleFehlerZeilen(){
  return STILLE_FEHLER.slice().reverse().map(z =>
    '  ' + z.uhr + '  ' + z.wo + ': ' + z.text + (z.mal > 1 ? '  (' + z.mal + '×)' : ''));
}

/* ---------- Storage ---------- */
const LS = {
  get(key, fallback){ try{ const v = localStorage.getItem(key); return v?JSON.parse(v):fallback; }catch(e){ return fallback; } },
  /* Jede Aenderung wird dem Geraeteabgleich gemeldet (js/sync.js). Das
     geschieht bewusst HIER und nicht an den sechs Aufrufstellen: eine neue
     Speicherstelle waere sonst still vom Abgleich ausgenommen, ohne dass es
     jemandem auffiele. sync.js entscheidet selbst, welche Schluessel es
     betreffen. Der typeof-Test haelt die App lauffaehig, falls js/sync.js
     einmal nicht geladen ist. */
  /* ⛔⛔ DER TEUERSTE STILLE AUSFALL DER APP (09.09.2026).
     Hier stand ein leeres `catch(e){}` mit der Begruendung „voller oder
     gesperrter Speicher; der Abgleich unten laeuft trotzdem" — also mit
     Erklaerung, aber ohne ein Wort nach aussen. Diese Zeile ist der Weg, ueber
     den JEDE Aenderung gespeichert wird: Leitner-Boxen, bekannte Woerter,
     Notizen, Einstellungen. Scheitert sie, uebt Elias weiter und nichts davon
     bleibt — er merkt es beim naechsten Start.

     ⚠️ Und die alte Begruendung („der Abgleich unten laeuft trotzdem") stimmt
     nur halb: `syncGeaendert(key)` merkt den Schluessel vor, der Abgleich liest
     ihn danach aber wieder aus dem localStorage — also den ALTEN Wert. Ein
     gescheiterter Schreibvorgang wuerde so als „abgeglichen" durchgehen.

     ⭐ Das Verhalten bleibt unveraendert (die App laeuft weiter, der Abgleich
     wird gemeldet); dazu kommt nur die Meldung. Sie landet in der
     Diagnosekarte, die er als Bild schickt — die einzige Stelle, an der so
     etwas ueberhaupt sichtbar werden kann.
     [[ausfall_ist_unsichtbar_gebaut]] [[localstorage_kann_werfen]] */
  set(key, val){
    try{ localStorage.setItem(key, JSON.stringify(val)); }
    catch(e){
      if (typeof stillerFehler === 'function') stillerFehler('Speichern: ' + key, e);
    }
    if (typeof syncGeaendert === 'function') syncGeaendert(key);
  }
};

/* ---------- Der Lerntag beginnt um 8 Uhr morgens (08.09.2026) ----------

   Elias: "ja will ich am besten so um 8 uhr morgens"

   ⛔⛔ DAS IST DER TAGESBEGRIFF DER GANZEN APP — 32 Stellen haengen daran:
   die Leitner-Faelligkeit (`nextReview`), die Serie, der Uebungskalender, die
   Tagesquote, alle drei Tagesziele, die Feiern und die Zeitmessung.

   ⛔ Bis heute stand hier `d.toISOString()`, und das rechnet in **UTC**.
   Gemessen am 08.09.2026 um **00:52 MESZ**: geschrieben wurde der Tag
   "2026-09-07". Der Tag wechselte also um 2 Uhr nachts (Sommerzeit) bzw. um
   1 Uhr (Winterzeit) — nicht aus einer Entscheidung heraus, sondern als
   Nebenwirkung der Zeitzone. [[tagesbegriff_der_app_ist_utc]]

   ⭐ Warum 8 Uhr die richtige Wahl ist und nicht Mitternacht: Elias schlaeft
   von 6 bis 13/14 Uhr. Um 8 wechselt der Tag also **mitten in seinem Schlaf**
   — der Punkt, an dem garantiert keine Uebungssitzung auseinandergerissen
   wird. Bei Mitternacht waere genau das der Normalfall: Er uebt abends und
   nachts, und das Tagesziel spraenge ihm mitten in der Sitzung um.
   [[elias_schlafrhythmus]]

   ⚠️ ZWEI Aenderungen in einer: der 8-Stunden-Versatz UND die Umstellung von
   UTC auf ORTSZEIT. Beides gehoert zusammen — "8 Uhr morgens" ist eine Angabe
   in seiner Zeit, nicht in UTC.

   ⭐ Warum kein Datenumbau noetig war: `nextReview` wird nur als String mit
   `todayStr(0)` verglichen (js/kern.js:1742), und die Serie rechnet die
   Differenz zweier Werte derselben Funktion. Beide Seiten verschieben sich
   also gemeinsam. Umgestellt wurde ausserdem in der Stunde, in der alte und
   neue Rechnung **denselben** Wert liefern (01:0x MESZ → beide "2026-09-07"):
   der einzige Zeitpunkt, an dem der Wechsel keinen Tag doppelt zaehlt und
   keinen ueberspringt.

   ⚠️ `toISOString()` waere hier jetzt falsch — es wuerde den Versatz sofort
   wieder in UTC zurueckrechnen. Deshalb von Hand aus den lokalen Feldern. */
const TAG_BEGINN_STUNDE = 8;

function todayStr(offsetDays=0){
  const d = new Date();
  d.setHours(d.getHours() - TAG_BEGINN_STUNDE);   /* vor 8 Uhr zaehlt zum Vortag */
  d.setDate(d.getDate()+offsetDays);
  return d.getFullYear() + '-'
    + String(d.getMonth()+1).padStart(2,'0') + '-'
    + String(d.getDate()).padStart(2,'0');
}

/* Derselbe Tagesbegriff für einen gespeicherten ZEITPUNKT (ms), etwa die
   `zeit` eines Hakens (16.09.2026, für die Wiederholungsrunde in js/quran.js).
   Dieselbe Rechnung wie todayStr() — vor 8 Uhr zählt zum Vortag —, damit
   „heute abgehakt" und „heute gelesen" denselben Tag meinen. */
function lerntagVon(zeit){
  const d = new Date(Number(zeit));
  d.setHours(d.getHours() - TAG_BEGINN_STUNDE);
  return d.getFullYear() + '-'
    + String(d.getMonth()+1).padStart(2,'0') + '-'
    + String(d.getDate()).padStart(2,'0');
}

/* ---------- Eigene Vokabeln (lokal, nicht Teil von vocab-data.js) ---------- */
let PERSONAL_VOCAB = LS.get('vt_personalVocab', []);
function savePersonalVocab(){ LS.set('vt_personalVocab', PERSONAL_VOCAB); }
/* ⛔⛔ DIE AUSGEBLENDETEN UEBERSPRINGEN (07.09.2026)

   Bis heute stand hier `VOCAB_DATA.push(...PERSONAL_VOCAB)` ohne Filter — als
   einzige der drei 'personal'-Quellen (Fachbegriffe und vokabeln-eigene.js
   pruefen beide gegen vt_geloescht).

   Das war unauffaellig, solange das Loeschen die Liste selbst kuerzt. Der
   Geraeteabgleich vereinigt vt_personalVocab aber je Eintrag (js/sync.js:554),
   und eine Loeschung, die nur als ABWESENHEIT in der Liste steht, ueberlebt
   eine Vereinigung nicht: das andere Geraet kennt das Wort noch und bringt es
   zurueck. Genau daran haben sich die Dubletten-Meldung und der Tausch
   dahinter bei jedem Start wiederholt. [[bedingung_wird_durch_die_handlung_ungueltig]]

   ⚠️ Die Liste direkt aus dem Speicher, nicht ueber istGeloescht(): GELOESCHT
   ist ein `let` und wird erst weiter unten angelegt — derselbe Grund wie bei
   den Fachbegriffen. */
/* ⭐ Die Eselsbrücke einer hier entfernten Karte bleibt greifbar (23.09.2026):
   ihr Nachfolger aus dem Buch erbt sie (vorgaengerVon() weiter unten,
   vorschlagsListe() in js/lernen.js). Sonst stand „Fleisch" nach dem Tausch
   ohne eine einzige Eselsbrücke da. MUSS vor dem Block stehen — ein `const`
   ist vor seiner Zeile nicht einmal für `typeof` erreichbar. */
const ABGELOESTE_MNEMO = new Map();
{
  const wegRoh = LS.get('vt_geloescht', {});
  const weg = (wegRoh && typeof wegRoh === 'object' && !Array.isArray(wegRoh)) ? wegRoh : {};
  /* ⛔⛔ UND DIE EIGENEN AUS vocab-data.js — die VIERTE Quelle (23.09.2026)

     Elias, 02:53, mit dem Bild seiner Runde: „warum ist hier von 8? ich hatte
     von 10 eingestellt".

     laḥm „Fleisch" (59e30a8a) und muhandis „Ingenieur" (36e01b96) stehen in
     vocab-data.js mit chapter 'personal' — und seit dem 16./17.09.2026 in
     vt_geloescht, weil sie gegen die Karten aus dem Buch getauscht sind.
     Gefiltert wurde bis heute nur in den drei anderen Quellen (hier darunter,
     bei den Fachbegriffen und in js/buecher.js für vokabeln-eigene.js). Also
     standen beide bei JEDEM Start wieder da, bis tauscheDubletten() sie nach
     dem Laden der Bücher erneut tauschte — gemessen an seinem Gerätestand: die
     Stempel in vt_geloescht und vt_einzeln_frei erneuerten sich bei jedem Start
     (22.09. 17:53:56, 23.09. 02:53:51).
     In diesem Fenster gebaut, trug eine Runde „Fleisch" (nie beantwortet, fällig
     am selben Tag, also ganz vorn), und beim nächsten Öffnen fehlte die Karte:
     auf seinem Handy 10 → 8, im Nachbau mit seinem Stand 10 → 9.
     ⚠️ LERNBESTAND_IDS entsteht VORHER (oben, beim Laden) und behält die 171 —
     die Frischeprobe in CLAUDE.md vergleicht sie mit der Dateilänge.
     Geprüft von werkzeuge/pruefe-offene-runde.mjs. [[ausfall_ist_unsichtbar_gebaut]] */
  for (let i = VOCAB_DATA.length - 1; i >= 0; i--){
    const w = VOCAB_DATA[i];
    /* Seit 18.11.2026 jede Karte, nicht nur 'personal': Elias darf jede Vokabelkarte
       löschen („ich möchte die vokabelkarten auch löschen können …", „Ja, Arabisch auch").
       Gemessen: Buchkarte 45751 steht in vocab-data.js und kam nach dem Neuladen zurück.
       vt_geloescht schreibt nur loeschePersonalVocab(); ältere Einträge sind alle eigene Wörter. */
    if (w && weg[w.id] && weg[w.id].an){
      if (w.mnemo && typeof ABGELOESTE_MNEMO !== 'undefined') ABGELOESTE_MNEMO.set(String(w.id), w.mnemo);
      VOCAB_DATA.splice(i, 1);
    }
  }
  VOCAB_DATA.push(...PERSONAL_VOCAB.filter(w => !(w && weg[w.id] && weg[w.id].an)));
}

/* ---------- Fortschritt je GRAMMATIKREGEL (19.08.2026) ----------

   Elias: „vorallem aktuellere und die die ich noch nicht so gut kann wie
   andere." Bis heute war das nicht zu beantworten — PROGRESS zaehlt je
   Vokabel, zu einer Regel wurde gar nichts gemerkt.

   Aufbau: { <regel-id>: { gestellt, richtig, zuletzt } }. Mehr braucht es
   nicht; die Trefferquote ergibt sich daraus und altert nicht.

   ⚠️ Das galt bis zum 15.09.2026: „Gespeist wird das NUR aus dem
   Uebungsmodus „Welche Regel?"". Seit `uebungRegelVon()` (js/uebung.js) zahlt
   jede Aufgabe auf ihre Regel ein, deren gefragte Stelle eine EINDEUTIGE
   Markierung traegt — egal aus welchem Modus.

   ⭐ Gemessen am 15.09.2026 im laufenden Browser ueber alle 4602 Aufgaben:
   **1714 zaehlen** (315 mit eigener `regelId` aus „Welche Regel?", 1399 ueber
   die Markierung), **2888 nicht** — dort steht an der gefragten Stelle keine
   oder eine mehrdeutige.

   ⛔ Fuenf Modi zahlten am selben Tag fuenf Stunden lang auf GAR KEINE Regel
   ein: mubtada-khabar (415), jarr-paar (167), alle-majrur (121), nat (93) und
   idafa (56) sind auf Mehrfachauswahl umgestellt worden und tragen seitdem
   `ziele:[…]` statt `wortIdx` — uebungRegelVon() stieg bei fehlendem
   `wortIdx` sofort aus. 852 Aufgaben ohne Spur, ohne dass irgendetwas kaputt
   aussah. Behoben am 15.09.2026: die Funktion versteht jetzt `ziele` und
   verlangt, dass ALLE auf dieselbe Regel zeigen. Vorher 1431 (31,1 %),
   nachher 1714 (37,2 %) — davon mubtada-khabar 180, idafa 35, alle-majrur 32,
   jarr-paar 19, nat 17. Bewacht von `test-eindeutige-ziele.mjs`.
   [[zwischenstand_wird_nicht_mitgebaut]]

   ⚠️ Die restlichen 2888 sind KEIN Codefehler, sondern fehlende Markierungen
   im Material — eigener Punkt in der To-Do.

   ⭐ Am 19.08.2026 nachgemessen: dieser eine Modus erreicht **94 der 95
   Regeln**. Hier stand vorher 73, und das war der Stand VOR der
   Wortfolgen-Aenderung vom selben Tag (js/uebung.js: eine Markierung ueber
   mehrere Woerter wurde bis dahin uebersprungen, damit fielen 21 Regeln aus
   dem Modus heraus). 73 + 21 = 94 — die Zahl im Kommentar war also nicht
   falsch gemessen, sondern nur nicht mitgezogen worden. Genau daran erkennt
   man, warum eine Zahl im Kommentar ein Verfallsdatum braucht.

   Die eine fehlende ist `ta-marbuta-fem-01`: sie hat acht Markierungen und
   ist trotzdem `ausgeblendet` — Elias' Abbestellung vom 29.07. Wer die Zahlen
   liest, muss das wissen, sonst haelt er sie fuer ungeuebt. Die Ansicht in
   js/statistik.js sagt es deshalb ausdruecklich dazu. */
let REGEL_STAND = LS.get('vt_regelStand', {});
function merkeRegel(regelId, richtig){
  if (!regelId) return;
  const e = REGEL_STAND[regelId] || { gestellt:0, richtig:0, zuletzt:null };
  e.gestellt++;
  if (richtig) e.richtig++;
  e.zuletzt = todayStr(0);
  REGEL_STAND[regelId] = e;
  LS.set('vt_regelStand', REGEL_STAND);
  regelVormerken(regelId);
}

/* Regeln auffrischen (24.12.2026, Vorschlag 23; Elias: „dann mach das alles“): Wer eine Regel liest oder übt, bekommt nach 1, 3, 7
   und 16 Tagen zwei Fragen dazu (js/auffrischen.js). `af` = wie oft geschafft, `afAm` = der nächste Tag.
   Falsch heißt: morgen wieder. Nach vier Mal ist Schluss. */
const REGEL_ABSTAND = [1, 3, 7, 16];
function regelVormerken(regelId){
  const e = REGEL_STAND[regelId] || { gestellt:0, richtig:0, zuletzt:null };
  if (!regelId || e.af !== undefined) return;
  e.af = 0; e.afAm = todayStr(REGEL_ABSTAND[0]);
  REGEL_STAND[regelId] = e;
  LS.set('vt_regelStand', REGEL_STAND);
}
function regelAufgefrischt(regelId, gut){
  const e = REGEL_STAND[regelId];
  if (!e) return;
  e.af = gut ? Math.min(REGEL_ABSTAND.length, (Number(e.af) || 0) + 1) : 0;
  e.afAm = e.af >= REGEL_ABSTAND.length ? null : todayStr(REGEL_ABSTAND[e.af]);
  REGEL_STAND[regelId] = e;
  LS.set('vt_regelStand', REGEL_STAND);
}

/* ⛔⛔ FORTSCHRITT JE UEBUNGSMODUS (06.09.2026)
   ============================================
   Elias' Ziel: „komplett identische daten […] inklusive allen funktionen und
   aufgaben und lösungen usw, einfach alles".

   Gemessen war die Lage klar: von 4682 Uebungsaufgaben trugen nur die 315 aus
   „Welche Regel?" eine `regelId` und landeten ueber merkeRegel() in
   vt_regelStand. Die uebrigen **4367 Aufgaben aus zwoelf Modi hinterliessen
   keinerlei Spur** — nicht lokal, nicht im Abgleich, nirgends. Auf beiden
   Geraeten fehlte derselbe Stand, sie waren also formal identisch und
   inhaltlich beide leer.

   ⭐ Bewusst je MODUS, nicht je Aufgabe: 4682 Einzeleintraege waeren bei jedem
   Abgleich mitzuschleppen, und die Frage, die Elias interessiert, lautet
   „welche Uebungsart sitzt noch nicht" — nicht „welche der 599 Kasusfragen".
   Dieselbe Form wie vt_regelStand, damit auch derselbe Merge-Zweig greift
   (Maximum je Feld, juengstes Datum). */
let UEBUNG_STAND = LS.get('vt_uebungStand', {});
function merkeUebung(modusId, richtig){
  if (!modusId) return;
  const e = UEBUNG_STAND[modusId] || { gestellt:0, richtig:0, zuletzt:null };
  e.gestellt++;
  if (richtig) e.richtig++;
  e.zuletzt = todayStr(0);
  UEBUNG_STAND[modusId] = e;
  LS.set('vt_uebungStand', UEBUNG_STAND);
}

/* ⭐ v606 (25.09.2026): Zeit je Satzübung — für zwei gleich lange Teile.
   Elias: „ich möchte das beide teile ungefähr gleich zeitaufwändig sind
   deswegen guck welche modis man in welches teil packt". Bis heute wurde das
   nicht gemessen (vt_zeit kennt nur Karteikarten/Satzmodus/Hörmodus im
   Ganzen). Gezählt je Tag in vt_quoteTage: `zn_<Übung>` = Aufgaben,
   `zs_<Übung>` = Sekunden — der Abgleich führt jedes Feld einzeln zusammen
   (js/sync.js). Nur 1 bis 180 Sekunden: länger heißt weggelegt.
   Seit v628 (27.09.2026) kommt `sek` aus der Aufgabenuhr in js/zeitmessung.js:
   Pausen über 1 Minute und verborgene Zeit zählen nicht mehr mit. */
function merkeUebZeit(modusId, sek){
  if (!modusId || !(sek >= 1 && sek <= 180)) return;
  const t = todayStr(0);
  const e = QUOTE_TAGE[t] || { gestellt: 0, richtig: 0 };
  e['zn_' + modusId] = (e['zn_' + modusId] || 0) + 1;
  e['zs_' + modusId] = (e['zs_' + modusId] || 0) + Math.round(sek);
  QUOTE_TAGE[t] = e;
  try { LS.set('vt_quoteTage', QUOTE_TAGE); } catch (err) { /* privates Fenster */ }
}
/** Mittlere Sekunden je Aufgabe einer Übung in den letzten 28 Tagen — erst ab
    `mindestens` Antworten (Vorgabe 10), sonst null. */
function uebZeitGemessen(modusId, mindestens){
  const von = todayStr(-28);
  let n = 0, s = 0;
  for (const [t, e] of Object.entries(QUOTE_TAGE || {})){
    if (t < von || !e) continue;
    n += Number(e['zn_' + modusId]) || 0;
    s += Number(e['zs_' + modusId]) || 0;
  }
  return n >= (mindestens || 10) ? s / n : null;
}

/* ---------- ⭐⭐ TREFFERQUOTE JE TAG (07.09.2026) --------------------------

   Elias hat sich am 07.09.2026 entschieden, den Rauschversuch zu machen: „du
   hast recht, dann sollte ich das ausprobieren." Zwei Wochen mit weissem
   Rauschen lernen, zwei ohne, Trefferquoten vergleichen.

   ⛔⛔ DAS GEHT MIT DER HEUTIGEN STATISTIK NICHT. Sie ist eine Momentaufnahme:
   `vt_uebungStand` haelt je Modus eine Gesamtsumme, `vt_regelStand` je Regel.
   Aus einer Gesamtsumme laesst sich kein Zeitraum herausrechnen — und ein
   Gesamtstand taugt fuer den Versuch ohnehin nicht, weil sich der
   Lernfortschritt in die Messung mischt und den Effekt ueberdeckt.

   ⛔ UND ES LAESST SICH NICHT NACHTRAEGLICH FUELLEN. Genau wie beim
   Uebungskalender am 21.08.2026: die Daten gab es nie, sie muessen ab jetzt
   mitgeschrieben werden. Der Versuch kann also fruehestens ab heute beginnen —
   das ist eine ehrliche Grenze und keine Nachlaessigkeit. [[daten_ohne_zugang]]

   ⛔⛔ DIE KARTEIKARTEN ZAEHLEN MIT — aber in EIGENEN Feldern (07.09.2026).

   Hier stand bis dahin: „NUR ECHTE ABFRAGEN, keine Selbsteinschaetzung.
   Gezaehlt werden der Satzmodus und der Hoermodus, wo ‚richtig' objektiv
   feststeht. Die vier Bewertungsstufen der Karteikarte sind ein anderes Mass
   […]. Beides in einen Topf zu werfen ergaebe eine Zahl, die weder das eine
   noch das andere misst."

   Elias hat widersprochen: *„trefferquote sollte doch auch die karteikarten
   zählen weil der fortschritt da ist ja wirklich sehr wichtig."* Und er hat
   recht — die Karteikarten sind der Hauptteil seines Uebens; eine Quote, die
   den Hauptteil auslaesst, beschreibt nicht sein Lernen, sondern einen
   Nebenzweig davon. Ein Mass ist wertlos, wenn es das Wichtigste nicht misst.

   ⭐ Der Einwand war trotzdem richtig — deshalb kein „Topf", sondern ZWEI
   Paare in derselben Zeile:

     gestellt / richtig    Satzmodus + Hoermodus (objektiv geprueft)
     kGestellt / kRichtig  Karteikarten (seine eigene Bewertung)

   Die Anzeige addiert beide, der Rauschversuch kann die Reihen trennen — und
   es ist jederzeit nachvollziehbar, wie viel von welcher Sorte in einer Zahl
   steckt. Eine einzige Summe koennte man nie wieder auseinandernehmen.
   [[pruefung_fragt_einen_stellvertreter_ab]] · [[stand_besteht_aus_mehreren_zahlen]]

   ⚠️ Als „richtig" gilt bei der Karte dasselbe wie in der uebrigen Statistik:
   „gut" und „leicht" ja, „nochmal" und „schwer" nein (STUFEN in js/lernen.js).
   Keine zweite Grenze daneben, sonst zaehlten zwei Ansichten verschieden.

   ⚠️ Alte Tage haben die beiden k-Felder nicht. Sie fehlen dann schlicht und
   zaehlen als 0 — nachtragen laesst sich nichts, die Daten gab es nie.
   [[daten_ohne_zugang]]

   Form: { "2026-09-07": { gestellt: 20, richtig: 14, kGestellt: 60, kRichtig: 41 } } */
let QUOTE_TAGE = LS.get('vt_quoteTage', {});
/* ⭐⭐ Q3 (08.09.2026) — die Trefferquote JE WORT. Elias: „mach das."

   `QUOTE_TAGE` beantwortet „wie lief HEUTE", `WORT_QUOTE` beantwortet „wie
   laeuft DIESES WORT". Das ist der Unterschied zwischen einer Tagesform und
   einer Eigenschaft der Vokabel — und nur die zweite macht die
   INTERFERENZFRAGE entscheidbar: stoeren sich Woerter derselben Wurzel
   gegenseitig? Die Literatur steht dazu 7:7; an seinem eigenen Bestand ist es
   in vier Wochen messbar.

   ⛔ Wird NICHT angezeigt. Der ganze Wert liegt darin, dass es nichts kostet:
   keine Aufmerksamkeit, keine Zeit, ein paar KB. Wer es anzeigt, macht daraus
   eine weitere Zahl, die beim Ueben ablenkt.

   Aufbau `{ id: { g: gestellt, r: richtig } }` — kurze Namen, weil je Wort ein
   Eintrag entsteht und der Abgleich das Ganze uebertraegt. */
let WORT_QUOTE = LS.get('vt_wortQuote', {});
/* ⭐⭐ Q8 (08.09.2026) — die Zwangspause nach einer FALSCHEN Antwort.

   Elias: „mach das." Der Beleg steht in [[Lernen-mit-ADHS]], Teil 35.2:
   **d = 0,42** — die Verlangsamung nach einem Fehler, die Gesunde von selbst
   zeigen, bleibt bei ADHS aus; bei langen Abstaenden wird sogar beschleunigt.
   Wer nach dem Fehler sofort weiterklickt, sieht die Loesung nie an.

   ⚠️ Es widerspricht der Sofort-Rueckmeldung NICHT: die Information steht
   sofort da, nur das Weiterklicken wartet.

   ⛔ Er wird es SPUEREN, und das ist Absicht — eine Sperre, die man nicht
   merkt, wirkt auch nicht. Der Zaehler im Knopf macht sichtbar, dass es kein
   Haenger ist, sondern gewollt. */
/* ⛔ 3000 und nicht 2500: der Zaehler im Knopf zeigt aufgerundete Sekunden.
   Bei 2500 ms stuende dort zuerst eine „3", die es nie gab — eine Zahl, die
   sichtbar nicht stimmt, macht die ganze Sperre unglaubwuerdig. Drei Sekunden
   sind die Obergrenze aus Teil 35.2 und liegen damit im Vorschlag.
   [[zahlen_ohne_beleg]] */
const Q8_SPERRE_MS = 3000;

/** Sperrt einen Knopf bis `bis` (Zeitstempel) und zaehlt im Text herunter.
 *  Mehrfachaufruf ist harmlos: der laufende Timer wird am Knopf gemerkt. */
function q8Sperre(knopf, bis, text){
  if (!knopf) return;
  const beschriftung = text || knopf.dataset.q8Text || knopf.textContent;
  knopf.dataset.q8Text = beschriftung;
  if (knopf._q8) { clearInterval(knopf._q8); knopf._q8 = null; }
  const tick = () => {
    const rest = bis - Date.now();
    if (rest <= 0){
      knopf.disabled = false;
      knopf.classList.remove('q8-gesperrt');
      knopf.textContent = beschriftung;
      if (knopf._q8) { clearInterval(knopf._q8); knopf._q8 = null; }
      return;
    }
    knopf.disabled = true;
    knopf.classList.add('q8-gesperrt');
    knopf.textContent = beschriftung + ' (' + Math.ceil(rest / 1000) + ')';
  };
  tick();
  if (bis > Date.now()) knopf._q8 = setInterval(tick, 200);
}

function merkeQuote(richtig, art, wortId, info){
  /* ⭐ Q3: dieselbe Zaehlung je Wort, wenn der Aufrufer eines nennen kann.
     ⛔ Der Satzmodus nennt keines und soll auch keines nennen: eine Aufgabe
     dort haengt an einem SATZ, nicht an einer Vokabel. Eine erfundene
     Zuordnung waere schlimmer als keine. [[kann_ist_nicht_ist]] */
  if (wortId !== undefined && wortId !== null && wortId !== ''){
    const w = WORT_QUOTE[wortId] || { g: 0, r: 0 };
    w.g++; if (richtig) w.r++;
    WORT_QUOTE[wortId] = w;
    try { LS.set('vt_wortQuote', WORT_QUOTE); } catch (err) { /* privates Fenster */ }
  }
  const t = todayStr(0);
  const e = QUOTE_TAGE[t] || { gestellt: 0, richtig: 0 };
  if (art === 'karte'){
    e.kGestellt = (e.kGestellt || 0) + 1;
    if (richtig) e.kRichtig = (e.kRichtig || 0) + 1;
    /* ⭐ v603 (25.09.2026): dieselbe Antwort noch einmal JE BOX gezählt (Box
       VOR der Antwort). Die Trefferquote in Box 6 und 7 ist bisher nur
       angenommen (0,9) — versprochen war, sie zu messen. `b<Box>g/r` = alle
       Antworten aus dieser Box · `f<Box>g/r` = vorgezogene (noch nicht
       fällige) Karten · `v<Box>g/r` = Karten, die schon einmal vorgezogen
       waren, bei einer regulären Antwort — daran misst die Wartung, ob das
       Vorziehen beim Behalten hilft (Plan-Punkt d). Kurze Feldnamen, weil der
       Abgleich jedes Feld einzeln zusammenführt (js/sync.js, vt_quoteTage).
       Gelesen von werkzeuge/lernlast.mjs. */
    if (info && 'neu' in info) e.neu = (Number(e.neu) || 0) + (info.neu ? 1 : 0);   /* zum ersten Mal beantwortet: „Deine Woche“ (js/statistik.js) */
    const b = info ? Number(info.box) : 0;
    if (b >= 1){
      const zaehle = k => { e[k + 'g'] = (e[k + 'g'] || 0) + 1; if (richtig) e[k + 'r'] = (e[k + 'r'] || 0) + 1; };
      zaehle('b' + b);
      if (info.frueh) zaehle('f' + b);
      else if (info.markiert) zaehle('v' + b);
    }
  } else {
    e.gestellt++;
    if (richtig) e.richtig++;
    /* ⭐ 12.11.2026, Elias: „am besten trefferquote pro woche für sätze,
       karteikarten, und hören" — „für beide apps". Bis dahin zählten Satzmodus
       und Hörmodus zusammen in `gestellt`. Der Hörmodus zählt jetzt ZUSÄTZLICH
       in `hGestellt`/`hRichtig`; `gestellt` bleibt die Summe, damit ältere
       Werkzeuge und der Abgleich (Maximum je Feld, js/sync.js) unverändert
       stimmen. Sätze = gestellt − hGestellt, ab QUOTE_GETEILT_AB. */
    if (art === 'hoeren'){
      e.hGestellt = (e.hGestellt || 0) + 1;
      if (richtig) e.hRichtig = (e.hRichtig || 0) + 1;
    }
  }
  QUOTE_TAGE[t] = e;
  try { LS.set('vt_quoteTage', QUOTE_TAGE); } catch (err) { /* privates Fenster */ }
}

/** Die Trefferquote je Kalenderwoche, juengste zuletzt.
 *  @param {number} wochen  wie viele Wochen zurueck (einschliesslich der laufenden)
 *  @returns {Array<{von:string, bis:string, gestellt:number, richtig:number, quote:number|null}>}
 */
function quoteJeWoche(wochen){
  /* Ab diesem Tag zählt der Hörmodus getrennt (merkeQuote()). Morgen, nicht
     heute: die Einträge von heute enthalten schon gemischte Zahlen. Steht IN
     der Funktion, weil test-quote*.mjs einzelne Funktionen herauslöst. */
  const QUOTE_GETEILT_AB = '2026-11-13';
  const n = Number.isFinite(wochen) && wochen > 0 ? Math.round(wochen) : 8;
  const heute = todayStr(0);
  /* Montag als Wochenanfang — dieselbe Rechnung wie im Uebungskalender
     (`(getDay() + 6) % 7`), damit beide Ansichten dieselben Wochen zeigen.
     Zwei verschiedene Wochenanfaenge nebeneinander waeren eine stille Falle. */
  const wtag = (new Date(heute).getDay() + 6) % 7;
  const reihe = [];
  for (let w = n - 1; w >= 0; w--){
    const von = todayStr(-(wtag + w * 7));
    const bis = todayStr(-(wtag + w * 7) + 6);
    /* ⭐ Vier Zahlen statt zwei (07.09.2026): die geprueften Abfragen und die
       Karteikarten bleiben getrennt zaehlbar, `gestellt`/`richtig` sind ihre
       Summe. Wer nur die Quote will, nimmt `quote`; wer den Rauschversuch
       auswertet, kann die Karten herausrechnen. */
    let abfrage = 0, abfrageR = 0, karten = 0, kartenR = 0;
    /* ⭐ 12.11.2026: Sätze und Hören getrennt (Begründung in merkeQuote()).
       Tage VOR QUOTE_GETEILT_AB kennen nur die Summe beider — sie landen in
       `gemischt`, nicht geraten in einer der beiden Reihen. */
    let saetze = 0, saetzeR = 0, hoeren = 0, hoerenR = 0, gemischt = 0, gemischtR = 0;
    for (const [tag, e] of Object.entries(QUOTE_TAGE || {})){
      if (tag >= von && tag <= bis && e){
        abfrage  += e.gestellt  || 0;  abfrageR += e.richtig  || 0;
        karten   += e.kGestellt || 0;  kartenR  += e.kRichtig || 0;
        if (tag >= QUOTE_GETEILT_AB){
          const h = e.hGestellt || 0, hr = e.hRichtig || 0;
          hoeren += h; hoerenR += hr;
          saetze += Math.max(0, (e.gestellt || 0) - h); saetzeR += Math.max(0, (e.richtig || 0) - hr);
        } else { gemischt += e.gestellt || 0; gemischtR += e.richtig || 0; }
      }
    }
    const gestellt = abfrage + karten, richtig = abfrageR + kartenR;
    reihe.push({ von, bis, gestellt, richtig, abfrage, abfrageR, karten, kartenR,
      saetze, saetzeR, hoeren, hoerenR, gemischt, gemischtR,
      quote: gestellt ? Math.round(richtig / gestellt * 100) : null });
  }
  return reihe;
}

/* ---------- Fachbegriffe aus dem Unterricht (17.08.2026) ----------

   Elias: „die müssen inkludiert werden und als eigene vokabeln hinzugefügt
   werden. mach das alles für mich."

   Sie kommen hier dazu und nicht in vocab-data.js, weil diese Datei aus dem
   arabicroots-Abzug erzeugt wird - ein Eintrag von Hand darin waere beim
   naechsten Backfill still weg. Der Zeitpunkt ist bewusst VOR initProgress():
   die Funktion legt fuer jedes Wort ohne Eintrag eine Startbox an, und ohne
   sie taeuchten die fuenfzehn nie in „Jetzt lernen" auf.

   Der typeof-Test haelt die App lauffaehig, falls data/fachbegriffe.js einmal
   nicht geladen ist - dann fehlen fuenfzehn Vokabeln, statt dass gar nichts geht. */
if (typeof FACHBEGRIFF_VOKABELN !== 'undefined' && Array.isArray(FACHBEGRIFF_VOKABELN)){
  /* ⚠️ Die ausgeblendeten ueberspringen (18.08.2026). Die Liste wird hier
     DIREKT aus dem Speicher gelesen und nicht ueber istGeloescht(): GELOESCHT
     ist ein `let` und wird erst weiter unten angelegt - ein Zugriff hier waere
     in der zeitlichen Totzone und stuerzte ab. */
  const wegRoh = LS.get('vt_geloescht', {});
  const weg = (wegRoh && typeof wegRoh === 'object' && !Array.isArray(wegRoh)) ? wegRoh : {};

  /* ⛔⛔ EINMALIGE REPARATUR (16.09.2026): أَنْتِ WAR FÄLSCHLICH AUSGEBLENDET.
     Der Doppelt-Tausch (tauscheDublette, weiter unten) hielt am 08.09.2026 um
     02:16:35 die Karte gram-pron-anti „du (weiblich)" für dieselbe wie die
     Buchvokabel أَنْتَ „du (m.)" und blendete sie aus — gemessen an seinem
     abgeglichenen Stand, zusammen mit sechs RICHTIGEN Tauschen derselben
     Sekunde. Die Regel ist in dubGleich() behoben (mit Endung bei Partikeln);
     diese Zeilen holen die eine Karte zurück.
     ⚠️ HIER und nicht bei GELOESCHT weiter unten: die Zeile darunter hängt die
     Fachbegriffe schon ein. Stünde die Reparatur später, käme أَنْتِ erst beim
     ZWEITEN Start zurück.
     ⚠️ Nur, wenn sie VOR der Behebung ausgeblendet wurde. Blendet Elias sie
     danach selbst aus, ist das seine Entscheidung und bleibt stehen. Der neue
     Zeitstempel trägt das Zurückholen über den Geräteabgleich aufs andere Gerät. */
  const TAUSCH_REPARATUR = [{ id: 'gram-pron-anti', ausgeblendetVor: Date.parse('2026-09-16T21:00:00+02:00') }];
  let repariert = false;
  for (const r of TAUSCH_REPARATUR){
    const e = weg[r.id];
    if (e && e.an && Number(e.zeit) > 0 && Number(e.zeit) < r.ausgeblendetVor){
      weg[r.id] = { an: false, zeit: Date.now() };
      repariert = true;
    }
  }
  if (repariert) LS.set('vt_geloescht', weg);

  /* ⭐⭐ EIN FACHBEGRIFF, DER SCHON ALS BUCHVOKABEL EXISTIERT (22.09.2026)

     Elias mit dem Bild der Suche, auf der مُضَافٌ zweimal stand — einmal als
     „Eigene Vokabel", einmal als „Kap. 24":

       „es gibt zwei mudaf, ich möchte eigentlich nur eins haben. lass das in
        kapitel 24, mache es aber exakt so wie das meine eigene. also gleiche
        kiste, gleiche beschreibung und nennung und alles. es soll identisch
        sein und alles von eigene vokabel soll dorthin übernommen werden."
       „nimm die höhere box, sollte kapitel 24 höhere box haben"
       „danach kannst du eigene löschen sobald alles durch ist"

     ⭐ Das ist wortgleich seine GRUNDREGEL vom 16.09.2026, die weiter unten bei
     dubletteImBuch() steht: „sollte es jedoch um ein meine eigenen wörter
     handeln dann soll man das was im kapitel ist bevorzugen und auf den
     gleichen stand bringen mit den daten wie zb welche box sie drin sit."

     ⛔ WARUM HIER UND NICHT IN tauscheDublette():
     Der Tausch greift nur, wenn dubBedeutungGleich() die beiden für dasselbe
     hält — bei „der Besitz — das erste Wort der Genitivverbindung" gegen
     „(gr) Besitzobjekt (Mudaf)" tut es das nicht, und zu Recht: die Texte sind
     verschieden. Und ein Tausch läuft EINMAL; die Beschreibung käme aus
     vocab-data.js beim nächsten Start unverändert zurück, weil die Datei ein
     Abzug ist. Hier dagegen wird bei JEDEM Start neu gesetzt.
     [[einstellung_wirkt_nicht_weil_zurueckgelesen]]

     Was passiert: Der Fachbegriff wird NICHT eingehängt. Stattdessen bekommt
     die Buchvokabel seine Beschreibung und seine Eselsbrücke, wird einzeln
     freigeschaltet — und der Fortschritt wandert einmalig hinüber, nach der
     Grundregel „die höhere Box gewinnt".

     ⚠️ `buchTausch` kannte bisher nur werkzeuge/fachbegriffe-setzen.mjs, und
     zwar als WARNUNG („die App ersetzt ihn beim Start durch …"). Gelesen hat es
     in der App keine einzige Zeile. [[werkzeug_ohne_aufrufer]] */
  /* ⛔⛔ DIE ZUORDNUNG `buchTausch` WIRD HIER NICHT AUSGEFÜHRT — und der Grund
     ist gemessen, nicht vermutet.

     Mein erster Entwurf stand genau an dieser Stelle: Fachbegriff mit
     `buchTausch` nicht einhängen, stattdessen die Buchvokabel überschreiben.
     Der Ladetest in werkzeuge/pruefe-buchtausch.mjs hat ihn widerlegt — die
     Buchvokabel 50473 steht gar nicht in vocab-data.js, sondern in
     data/vokabeln-madina-1.js, und die lädt js/buecher.js erst später. Die
     Suche fand nichts, der Fachbegriff wurde ganz normal eingehängt, und alles
     blieb doppelt. Ohne den Ladetest hätte das wie eine Lösung ausgesehen.

     Ausgeführt wird es deshalb in js/buecher.js, direkt nach
     tauscheDubletten() — dort steht seit dem 07.09.2026 schon die passende
     Begründung: „HIER und nicht früher: der Tausch braucht den vollständigen
     Bestand." [[werkzeug_ohne_aufrufer]] · [[leere_liste_ist_keine_messung]] */
  /* ⛔⛔ UND NUR, WAS ER BESTELLT HAT (23.09.2026) — fachbegriffBestellt() direkt
     darunter. Diese Zeile ist die EINZIGE Tür aus der Datei in die App: was
     hier nicht durchgeht, ist in keiner Kartei, keinem Hörmodus, keiner Suche
     und keinem Satzmodus. Genau deshalb steht der Filter hier und nicht in den
     einzelnen Modi — am 22.09. (v566) stand er nur in passtZurAuswahl(), und
     derselbe Begriff kam einen Tag später im Hörmodus wieder. */
  VOCAB_DATA.push(...FACHBEGRIFF_VOKABELN.filter(w => fachbegriffBestellt(w) && !(weg[w.id] && weg[w.id].an)));
}

/* ⭐ DIE WOCHENTAGE UND DIE ISLAMISCHEN MONATE (23.10.2026) — data/kalender.js.
   Elias: „ich will auch die 7 wochentagen und alle monate als eigene vokabel" (seine Wahl
   im Auswahlfeld: „Islamische Monate"), dann: „die islamischen monat bitte auch dazu
   schreiben welcher im jahr dieser monat ist damit ich weiß weil ich weiß nicht wann
   welcher monat ist".
   Dieselbe Tür wie bei den Fachbegriffen darüber, und aus demselben Grund VOR
   initProgress(): ohne Startbox kämen sie nie in „Jetzt lernen". Was er ausgeblendet hat
   (vt_geloescht), bleibt draußen — direkt aus dem Speicher gelesen, weil GELOESCHT hier
   noch in der zeitlichen Totzone liegt (siehe oben).
   ⚠️ Die Kennungen kal-… bestehen nicht nur aus Ziffern: diese Karten gibt es bei
   arabicroots nicht. istArabicrootsWort() (js/lernen.js) und der Server
   (functions/api/arabicroots.js) nehmen nur Kennungen aus lauter Ziffern — die Karten
   zählen also bewusst nur hier. */
if (typeof KALENDER_VOKABELN !== 'undefined' && Array.isArray(KALENDER_VOKABELN)){
  const wegRoh = LS.get('vt_geloescht', {});
  const weg = (wegRoh && typeof wegRoh === 'object' && !Array.isArray(wegRoh)) ? wegRoh : {};
  VOCAB_DATA.push(...KALENDER_VOKABELN.filter(w => w && w.id && !(weg[w.id] && weg[w.id].an)));
}

/* ⛔⛔ HAT ELIAS DIESE KARTE BESTELLT? (23.09.2026)
   Elias um 15:08, zur Karte „Übereinstimmung“ im Hörmodus: „ich hattte
   spezifisch darum gebeten akkusativ, genitiv und nominativ und vielleicht noch
   eine hand voll weitere zu haben aber nicht solceh dinge. irgendjemand fügt
   sich dauerhaft hinzu und das will ich nicht.“
   Die Weißliste FACHBEGRIFF_AUFTRAG steht mit Begründung in data/fachbegriffe.js.
   ⚠️ Fehlt sie, gilt NICHTS als bestellt — lieber eine Karte zu wenig als eine,
   die er abbestellt hat. Beide stehen in derselben Datei; auseinanderlaufen
   können sie nur, wenn jemand die Liste löscht, und dann wird
   werkzeuge/pruefe-fachbegriff-auftrag.mjs rot. */
function fachbegriffBestellt(w){
  if (!w || typeof FACHBEGRIFF_AUFTRAG === 'undefined' || !FACHBEGRIFF_AUFTRAG) return false;
  return Object.prototype.hasOwnProperty.call(FACHBEGRIFF_AUFTRAG, String(w.id));
}

/* Seit wann gilt die Bestellung? Jeder Eintrag in FACHBEGRIFF_AUFTRAG trägt den
   Tag seiner Worte („22.09.2026 — „…"“; werkzeuge/pruefe-fachbegriff-auftrag.mjs
   verlangt ihn). Gebraucht von fachbegriffeMitBuchkarte(): was er an der
   Buchkarte VOR diesem Tag geändert hat, ersetzt die Bestellung, was danach
   kam, bleibt. Es zählt das erste Datum der Zeile. Ohne lesbaren Tag: null. */
function fachbegriffBestelltAm(id){
  if (typeof FACHBEGRIFF_AUFTRAG === 'undefined' || !FACHBEGRIFF_AUFTRAG) return null;
  if (!Object.prototype.hasOwnProperty.call(FACHBEGRIFF_AUFTRAG, String(id))) return null;
  const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(String(FACHBEGRIFF_AUFTRAG[String(id)] || ''));
  if (!m) return null;
  const t = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime();
  return Number.isFinite(t) ? t : null;
}

/* ---------- Pluralformen als eigene Karteikarten (18.08.2026) -------------

   Elias am 18.08. um 04:xx: „ich finde eigentlich, dass die plural formen
   eigene karteikarten bekommen sollten aber noch nicht jetzt, jetzt arbeite
   ich nicht mal mit ihnen und brauche sie deswegen noch nicht."
   Und um 06:0x, mitten in der Nachtschicht: „du kannst sie schonmal bauen."

   ⭐ Aus diesen zwei Saetzen zusammen folgt die Bauform: die Faehigkeit ist da,
   der Schalter steht auf AUS. Waere sie sofort an, staenden ueber Nacht 120
   zusaetzliche Karten in Kasten 1 - genau das, was er mit „brauche sie noch
   nicht" ausgeschlossen hat.

   Die Karten sind ABGELEITET, nicht gespeichert: sie entstehen bei jedem Start
   aus dem `pl`-Feld der Grundvokabel. Damit kann nichts veralten, wenn der
   arabicroots-Abzug einen Plural korrigiert.

   ⚠️ Die deutsche Seite bekommt „(Plural)" fest in den Text statt nur ein
   Abzeichen in der Oberflaeche. Grund: derselbe Text laeuft durch die
   Lernkarte, die Wortlisten, die Suche und den Hoermodus. Ein Abzeichen haette
   an jeder dieser Stellen einzeln nachgebaut werden muessen - und in der
   Abfragerichtung Deutsch→Arabisch waere aus „Haus" sonst بَيْتٌ statt بُيُوتٌ
   geworden, ohne dass die Karte etwas falsch macht.

   ⭐ Seit 20.10.2026 steht die deutsche MEHRZAHL da („Felder (Plural)"). Elias:
   „und bei den plural karten soll direkt der plural stehen also nicht ,,feld
   (plural)" sondern ,,felder (Plural)"". Gebildet wird sie weiter NICHT (das
   ginge nicht ohne Raten, Regel 6, Goal-Prompt E.1), sondern nachgeschlagen:
   deMehrzahl() unten fragt das Verzeichnis data/de-mehrzahl.js. Fehlt dort eine
   Teilbedeutung, bleibt die alte Form „Feld (Plural)".

   ⛔ Kein Beispielsatz, kein Koranbeleg, keine Eselsbruecke wird uebernommen -
   die stehen alle im Singular und waeren auf einer Pluralkarte irrefuehrend.
   (Notiz am Rande fuer spaeter: ein Teil der `alt2`-Eselsbruecken erklaert
   ohnehin nur den Plural. Genau die gehoerten HIERHER statt auf die
   Singularkarte. Das ist eine Einzelfallentscheidung je Text und deshalb
   nichts fuer einen Automatismus.) */
const PLURAL_MARKE = '#pl';
function istPluralKarte(id){
  return typeof id === 'string' && id.endsWith(PLURAL_MARKE);
}

/* ⭐⭐ EINE MEHRZAHL KOMMT ERST, WENN ER DIE EINZAHL KANN (19.10.2026)
   Elias, kurz hintereinander: „wir sollen jeden einzelnen plural als eigene vokabel
   behandeln weil sonst merke ich es mir nicht" und „ein plural sollte am besten auch
   immer einen festen platz bekommen von die singularvokabeln die ich bereits kenne".
   Seitdem gibt es ALLE Pluralkarten (pluralKartenStufe() unten) — aber eine Mehrzahl,
   deren Einzahl er noch nicht kann, gehört nicht zu seinem Stand: keine Runde, kein
   Hörmodus, keine Zählung. Deshalb steht diese Prüfung in istBekannt(), der Wissensgrenze,
   und wirkt über passtZurAuswahl() und bekannteVokabeln() überall zugleich.

   „Kennen" heißt hier: die Einzahl ist mindestens in Box 2. ⛔ Seit 27.10.2026 SEINE
   Entscheidung, nicht mehr meine Lesart: auf meine Frage „Die Mehrzahlkarte kommt erst,
   wenn die Einzahl in Box 2 liegt. Passt das?" schrieb Elias „ja passt". Gebaut hatte ich
   die Grenze am 19.10. aus seinem Satz zur Lerngruppe (25.09.2026): „… bis sie bei mir sitzen
   und ich sie in box 2 rein mache". Ebenso zählt eine Einzahl, die er mit „Kenne ich schon"
   abgelegt hat — das bleibt MEINE Lesart, seine Antwort galt der Box.
   Hat die Mehrzahlkarte selbst schon angefangen (beantwortet, in der Lerngruppe, über
   Box 1), bleibt sie, auch wenn die Einzahl zurückfällt: sein Fortschritt verschwindet nie.
   In die Runde kommt eine bereite Mehrzahl nur über den Mehrzahl-Platz in lerngruppeHeute().
   Bewacht von test-plural-platz.mjs. */
function pluralBereit(w){
  /* ⚠️ Die Marke '#pl' steht hier als Text, nicht über istPluralKarte(): Prüfstände laden
     js/kern.js oft nur bis zum ersten Fehler, danach steht PLURAL_MARKE in der Totzone — und
     istBekannt(), das jede Liste fragt, stürzte mit ab (gemessen 19.10.2026: fünf Übungen in
     werkzeuge/pruefe-hinweise.mjs bauten 0 Aufgaben). Dieselbe Marke wie PLURAL_MARKE;
     test-plural-platz.mjs (C4) hält beide gleich. */
  /* Die Dualkarte (…#du, seit 20.11.2026) wartet genauso auf ihre Einzahl. */
  const marke = (w && typeof w.id === 'string') ? (w.id.endsWith('#pl') ? '#pl' : (w.id.endsWith('#du') ? '#du' : (w.id.endsWith('#pr') ? '#pr' : null))) : null;
  if (!marke) return true;
  /* ⛔ try statt typeof: PROGRESS und BEKANNT sind `let` weiter unten. Vor ihrer Zeile
     wirft schon `typeof PROGRESS` (zeitliche Totzone, derselbe Fallstrick wie bei
     SETTINGS in wendePluralKartenAn). Bis dahin ist eine Mehrzahl nicht bereit. */
  try {
    /* ⭐ Von Hand freigeschaltet gilt auch hier (19.12.2026, aus Talib 56897c8). Elias, 12.12.2026: „In all meinen
       Vokabel-Apps muss nochmals wegen dem Freischalten-Knopf geguckt werden, weil manche haben das irgendwie nicht.
       Man muss sie so direkt in Box 2 packen, obwohl man das Wort noch gar nicht kennt.“ Mehrzahl- und
       Gegenwartskarten hatten den Knopf gar nicht (baueWortKarte), bei Dualkarten sagte er „freigeschaltet“ und diese
       Sperre hielt die Karte trotzdem zurück. Bewacht von werkzeuge/pruefe-freischalten.mjs. */
    if (typeof istEinzelnFrei === 'function' && istEinzelnFrei(w)) return true;
    const eigen = PROGRESS[w.id];
    if (eigen && (eigen.gruppe || (eigen.box || 1) > 1 || (eigen.correct || 0) + (eigen.wrong || 0) > 0)) return true;
    const sgId = String(w.plVon || w.dualVon || w.gwVon || w.id.slice(0, -marke.length));
    if (typeof kennErSchon === 'function' && kennErSchon({ id: sgId })) return true;
    const sg = PROGRESS[sgId];
    return !!sg && (sg.box || 1) >= 2;
  } catch (e){
    /* Gewollt still: PROGRESS oder BEKANNT stehen noch in der Totzone (beim Start, vor
       ihrer Zeile). Dann ist eine Mehrzahl nicht bereit — kein Messwert, ein Anfangszustand. */
    return false;
  }
}

/* Was die Sprachausgabe von einem Wort vorlesen soll.

   ⚠️ Sieben Woerter haben zwei Pluralformen, im Abzug mit Schraegstrich
   geschrieben („بُيُوتٌ / أَبْيَاتٌ"). Auf der Karte gehoeren beide hin - der
   Vorleser wuerde daraus aber einen Satz mit Trennzeichen machen. Er bekommt
   deshalb nur die erste Form.

   ⭐ Steht an EINER Stelle, weil vier Aufrufer sie brauchen (Lernkarte,
   Wortkarte, Hoermodus zweimal). Vorher schrieb jeder `w.sg || w.ar` fuer
   sich hin, und einer davon liess das `sg` sogar weg - solche Abweichungen
   faellt niemandem auf, solange kein Wort sie sichtbar macht. */
function sprechText(w){
  if (!w) return '';
  const roh = w.sg || w.ar || '';
  return roh.split('/')[0].trim() || roh;
}

/* Aus einer Grundvokabel die Pluralkarte bauen - oder null, wenn es keinen
   Plural gibt. Sieben Woerter haben zwei Pluralformen („بُيُوتٌ / أَبْيَاتٌ");
   die stehen bewusst zusammen auf EINER Karte. Zwei Karten daraus zu machen
   haette eine Reihenfolge behauptet, die im Abzug nicht steht. */
/* ⭐ ZAHLWÖRTER HABEN KEINEN PLURAL IM `pl`-FELD (16.09.2026).
   Bei وَاحِدٌ und ثَلَاثَةٌ … عَشَرَةٌ steht dort die Form des ANDEREN Geschlechts
   (وَاحِدَةٌ, ثَلَاثٌ, … عَشْرٌ). Auf seiner Seite gefragt „„Plural" steht an einer
   Zahl, wo keiner ist" — Elias: „das auch" (= selbst mit den Wörterbüchern
   entscheiden, wie zuvor „das mach selber mit den wörterbüchern.").
   Beleg en.wiktionary, ثَلَاثَة: „f (masculine ثَلَاث)" mit dem Hinweis, dass die
   Zahlen drei bis neun „differ in gender from the modified noun": die
   männliche Form steht beim weiblichen Nomen (ثَلَاثُ نِسَاءٍ), die weibliche beim
   männlichen (ثَلَاثَةُ رِجَالٍ). Bei وَاحِدٌ ist وَاحِدَةٌ ebenfalls die Form beim
   weiblichen Nomen. Deshalb heißt die Zeile bei allen neun „bei weiblichem
   Nomen" — das stimmt für beide Fälle —, und es gibt keine Pluralkarte
   „drei (Plural)". Erkannt an der BEDEUTUNG wie in validate.js (dort begründet:
   der Formvergleich traf غُرْفَةٌ → غُرَفٌ falsch). Bewacht von test-zahlwort-form.mjs. */
const ZAHLWORT_DE = /^(null|ein|eins|eine|zwei|drei|vier|fuenf|fünf|sechs|sieben|acht|neun|zehn|elf|zwoelf|zwölf)$/i;
function istZahlwort(w){
  return !!w && String(w.de || '').split('/').some(t => ZAHLWORT_DE.test(t.trim()));
}
function plBeschriftung(w){
  return istZahlwort(w) ? 'bei weiblichem Nomen' : 'Plural';
}

/* ---------- Mehrzahl auf der Lernkarte: „regelmäßig" — und der Klang als Maß (13.10.2026) ----------

   Elias, 12.10.2026: „lass uns auch überlegen wie ich in zukunft diese pluralformen mir
   einprägen kann weil teilweise sind sie sehr ähnlich zu den singularformen … oder sie
   sind wirklich nicht so nah und dann sind sie gefühlt wie neue wörter. also irgendwie
   brauche ich da eine lösung langfristig" — und auf den Vorschlag in drei Stufen: „hört
   sich gut an". Dazu: „man könnte auch ab box 4 den plural verlangen aber auch nur da
   wo es regelmässig ist" (das zweite Tippfeld, tippPluralDran() in js/lernen.js).

   Stufe 1: Die Rückseite der Lernkarte sagt bei einer regelmäßigen Mehrzahl
   „regelmäßig" (renderCard in js/lernen.js, seit 14.10.2026 ohne Schalter — Elias: „plural
   soll nciht hinter schaltern versteckt sein") und liest nur die Karten.
   ⛔ Vom 13. bis 15.10.2026 nannte sie bei jeder anderen Mehrzahl auch bis zu zwei ANDERE
   Karten von ihm mit gleich klingender Mehrzahl („Klingt wie", rijāl wie kibār und kilāb) —
   ebenso die Auflösung von Übung 18. Elias am 15.10.2026: „dieses klingt wie ist quatsch, das
   soll raus". Angezeigt wird es nirgends mehr. pluralKlangPartner() bleibt als MASS stehen:
   Teil C von werkzeuge/pruefe-plural.mjs findet damit Mehrzahlen, die wie keine andere seiner
   Karten klingen (Kandidaten für PLURAL_FERN); pluralMuster() ordnet in Übung 18 die falschen
   Antworten.

   ⛔ Was regelmäßig ist, steht an EINER Stelle: uebPluralArt() in js/uebung.js
   (Übung 16, dort begründet — streng, Zahlwörter ausgenommen). Hier wird nur gefragt.
   Fehlt die Funktion, gilt nichts als regelmäßig, und nichts bekommt einen Partner:
   lieber keine Zeile als eine zweite Regel für dieselbe Frage.

   „Derselbe Klang" ist MEINE Bauart (Claude, 13.10.2026), nicht sein Satz:
   Die Mehrzahl wird von links gelesen, die Vokalzeichen bleiben stehen, und jeder
   Buchstabe, der der nächste Wurzelbuchstabe ist (Feld `root`, mindestens drei), wird
   durch dessen Nummer ersetzt. Als derselbe Buchstabe gilt auch: beide sind
   Hamza-Formen; oder der Wurzelbuchstabe ist schwach (Waw, Ya, Alif, Alif maqsura),
   an seiner Stelle steht ein schwacher Buchstabe oder eine Hamza-Form, und die
   übrigen Wurzelbuchstaben folgen noch in ihrer Reihenfolge (aʿyād aus ʿ-w-d) — außer
   der Wurzelbuchstabe selbst steht später noch da (awlād aus w-l-d). Trägt
   der Buchstabe ein Schadda und der nächste Wurzelbuchstabe ist derselbe, zählen
   beide (asirra aus s-r-r). Alles andere bleibt, wie es dasteht. Sind am Ende nicht
   alle Wurzelbuchstaben verbraucht, gibt es kein Muster. Die Kasusendung am Schluss
   fällt weg. Gleiches Muster heißt gleiche Familie; eine Karte mit zwei Formen
   gehört zu beiden; dasselbe Wort auf zwei Karten ist kein Partner; regelmäßige
   Mehrzahlen und Zahlwörter sind nie Partner.
   Die Zeichen stehen als Codepunkte da, nicht als getippte Zeichen.
   Bewacht von test-plural-karte.mjs. */
const PL_Z = c => String.fromCodePoint(c);
const PL_ZEICHEN = new RegExp('[' + PL_Z(0x64B) + '-' + PL_Z(0x652) + PL_Z(0x670) + ']');
const PL_ZEICHEN_ALLE = new RegExp('[' + PL_Z(0x64B) + '-' + PL_Z(0x652) + PL_Z(0x670) + PL_Z(0x640) + ']', 'g');
const PL_ENDUNG = new RegExp('[' + PL_Z(0x64B) + '-' + PL_Z(0x650) + PL_Z(0x652) + ']+$');
const PL_HAMZA = [0x621, 0x622, 0x623, 0x624, 0x625, 0x626].map(PL_Z).join('');
const PL_SCHWACH = [0x648, 0x64A, 0x649, 0x627].map(PL_Z).join('');
const PL_SCHADDA = PL_Z(0x651);
const PL_ARTIKEL = new RegExp('^' + PL_Z(0x627) + PL_Z(0x644));
const plNackt = s => String(s || '').normalize('NFC').replace(PL_ZEICHEN_ALLE, '');

function pluralRegelmaessig(w){
  const art = (typeof uebPluralArt === 'function') ? uebPluralArt(w) : null;
  return art === 'm' || art === 'f';
}

function pluralMuster(form, root){
  const r = String(root || '').split(/\s+/).map(plNackt).filter(Boolean);
  if (r.length < 3) return null;
  const z = [...String(form || '').normalize('NFC')];
  const gleich = (c, w) => c === w || (PL_HAMZA.includes(c) && PL_HAMZA.includes(w));
  const restFolgt = (ab, ri) => {
    let j = ri;
    for (let i = ab; i < z.length && j < r.length; i++){
      if (PL_ZEICHEN.test(z[i])) continue;
      if (gleich(z[i], r[j])) j++;
    }
    return j === r.length;
  };
  /* Steht der schwache Wurzelbuchstabe SELBST später noch da (und der Rest folgt ihm), dann
     ist der Buchstabe hier nicht sein Stellvertreter, sondern eine Vorsilbe: in awlād aus
     w-l-d ist das Alif mit Hamza vorn die Vorsilbe, das Waw dahinter die Wurzel. Ohne diese
     Zeile bekäme awlād ein eigenes Muster statt des Musters von aqlām. */
  const stehtSpaeter = (ab, w, ri) => {
    for (let j = ab; j < z.length; j++) if (z[j] === w && restFolgt(j + 1, ri + 1)) return true;
    return false;
  };
  let ri = 0, aus = '';
  for (let i = 0; i < z.length; i++){
    const c = z[i];
    if (PL_ZEICHEN.test(c)){ aus += c; continue; }
    const w = ri < r.length ? r[ri] : null;
    if (w !== null && (gleich(c, w)
        || (PL_SCHWACH.includes(w) && (PL_SCHWACH.includes(c) || PL_HAMZA.includes(c))
            && !stehtSpaeter(i + 1, w, ri) && restFolgt(i + 1, ri + 1)))){
      let k = i + 1, schadda = false;
      while (k < z.length && PL_ZEICHEN.test(z[k])){ if (z[k] === PL_SCHADDA) schadda = true; k++; }
      if (schadda && ri + 1 < r.length && r[ri + 1] === w){ aus += String(ri + 1) + String(ri + 2); ri += 2; }
      else { aus += String(ri + 1); ri++; }
      continue;
    }
    aus += c;
  }
  return ri === r.length ? aus.replace(PL_ENDUNG, '') : null;
}

/* Bis zu `hoechstens` andere Karten von ihm mit demselben Klang, die mit dem höchsten
   Kasten zuerst (was er am besten kann, hilft am meisten); bei gleichem Kasten in der
   Reihenfolge des Bestands. → [{ karte, form, de, box }] */
function pluralKlangPartner(w, hoechstens){
  if (typeof uebPluralArt !== 'function') return [];
  if (!w || !w.pl || istZahlwort(w) || istPluralKarte(w.id) || pluralRegelmaessig(w)) return [];
  const eigene = formen(w.pl).map(f => pluralMuster(f, w.root)).filter(Boolean);
  if (!eigene.length) return [];
  const wort = k => plNackt(k.sg || k.ar).replace(PL_ARTIKEL, '');
  const stand = (typeof PROGRESS !== 'undefined' && PROGRESS) || {};
  const alle = (typeof bekannteVokabeln === 'function') ? bekannteVokabeln() : [];
  const treffer = [];
  for (const k of alle){
    if (!k || !k.pl || String(k.id) === String(w.id) || istZahlwort(k) || istPluralKarte(k.id) || pluralRegelmaessig(k)) continue;
    const form = formen(k.pl).find(f => eigene.includes(pluralMuster(f, k.root)));
    if (!form) continue;
    treffer.push({ karte: k, form, de: String(k.de || '').split('/')[0].trim(), box: (stand[k.id] && stand[k.id].box) || 0 });
  }
  treffer.sort((a, b) => b.box - a.box);
  const gesehen = new Set([wort(w)]), aus = [];
  for (const t of treffer){
    const g = wort(t.karte);
    if (gesehen.has(g)) continue;
    gesehen.add(g); aus.push(t);
    if (aus.length >= (hoechstens || 2)) break;
  }
  return aus;
}

/* ⭐ DIE DEUTSCHE MEHRZAHL AUF DER MEHRZAHLKARTE (20.10.2026).
   Elias um 02:23: „und bei den plural karten soll direkt der plural stehen also nicht
   ,,feld (plural)" sondern ,,felder (Plural)"".
   Jede Teilbedeutung (Trenner „/") wird im Verzeichnis DE_MEHRZAHL (data/de-mehrzahl.js)
   nachgeschlagen, genau so, wie sie dasteht. Fehlt EINE, gibt es null, und die Karte behält
   die alte Form — nie eine halb übersetzte Zeile. Ein Adjektiv bleibt immer, wie es ist: im
   Deutschen hat es ohne Nomen keine eigene Mehrzahl („die Häuser sind groß"); MEINE
   Entscheidung (Claude), ihm gesagt.
   Weil bauePluralKarte() das hier fragt, folgt die Mehrzahlkarte auch einer Änderung, die er
   an der Bedeutung der Einzahl macht (pluralKarteNachziehen() weiter unten) — sofern die neue
   Bedeutung im Verzeichnis steht. Bewacht von werkzeuge/pruefe-de-mehrzahl.mjs. */
function deMehrzahl(w){
  const de = String((w && w.de) || '');
  if (!de || !w || w.type === 'adjective') return null;
  if (typeof DE_MEHRZAHL !== 'object' || !DE_MEHRZAHL) return null;
  /* Eine GANZE Bedeutung kann eigens stehen, wenn ein Wort je nach Karte eine andere Mehrzahl
     hat: „Rat" (Versammlung) → „Räte", aber „Rat / Ratschlag" → „Ratschläge". */
  const ganz = (typeof DE_MEHRZAHL_GANZ === 'object' && DE_MEHRZAHL_GANZ) ? DE_MEHRZAHL_GANZ[de.trim().normalize('NFC')] : null;
  if (typeof ganz === 'string' && ganz) return ganz;
  const aus = [];
  for (const teil of de.split('/')){
    const wort = teil.trim(), schluessel = wort.normalize('NFC');
    const v = wort && Object.prototype.hasOwnProperty.call(DE_MEHRZAHL, schluessel) ? DE_MEHRZAHL[schluessel] : null;
    if (typeof v !== 'string' || !v) return null;
    aus.push(teil.replace(wort, () => v));
  }
  return aus.join('/');
}

/* ⭐ SATZ FÜR DIE MEHRZAHL- UND DUALKARTE (30.11.2026). Elias, mit Bild der Dualkarte „zwei Moscheen“:
   „hier fehlen eselsbrücken und beispielsatz. … alle dual und plural formen und generell alle vokabeln
   sollen volles programm bekommen.“ Gemessen an dem Abend: 114 Mehrzahl- und 117 Dualkarten in seiner
   Reichweite ohne Satz. Die Sätze stehen in data/beispielsaetze.js unter `<id>#pl` und `<id>#du` (die
   Eselsbrücken in data/eselsbruecken-alt.js unter derselben Kennung — vorschlagsListe() liest sie dort
   schon). Die Karten entstehen erst hier zur Laufzeit, darum holt sie ihren Satz selbst.
   Bewacht von werkzeuge/pruefe-karten-programm.mjs. */
function kartenSatz(id){
  const s = (typeof BEISPIELSAETZE !== 'undefined') && BEISPIELSAETZE[id];
  return (s && s.sentAr) ? { sentAr: s.sentAr, ...(s.sentDe ? { sentDe: s.sentDe } : {}) } : {};
}

/* Kennungen der Grundkarten, deren Mehrzahlkarte abgeschaltet ist — Begründung in bauePluralKarte(). */
const PLURAL_ABGESCHALTET = new Set([
  '45787', '45788', 'madina1-l3-maftuh', '45837', '45897',   /* kalt, heiß, offen, geschlossen, scharf: -ūna nur für Männer */
  '45880', '45956',   /* leicht (suhūl = Ebenen), geräumig (wusaʿāʾ, selten) */
  /* 01.12.2026, aus Talib: Formen ohne Satz (abwertend, sinnlos, kaum gebräuchlich, falsch vokalisiert).
     Elias: „abschalten in beiden arabisch apps“. Abgeglichen über die arabische Grundform; am 01.12. lag
     keines davon in seinen Kapiteln — abgeschaltet für später. NICHT 50404 دَاعِيَةٌ: hier steht die richtige
     Mehrzahl دُعَاةٌ (Talibs Grund war die falsche dawāʿin). */
  '50476', '47792', '47553', '47923', '49138', '50089', '48046', '47965', '49005'   /* feminin, Nichts, Ausweg (budd), Ausweg (maḥāla), Ruhm, Vornehme, bedingt, Spektrum, Muster */
]);
function bauePluralKarte(w){
  if (!w || !w.pl || istPluralKarte(w.id) || istZahlwort(w)) return null;
  /* ⛔ MEHRZAHLKARTE ABGESCHALTET (30.11.2026). Meine Frage: diese Mehrzahlformen sagt man kaum
     (bāridūna = „kalte Männer“; suhūl heißt eigentlich „Ebenen“) — abschalten? Elias: „Ja, abschalten“.
     Die Auswahl der 7 ist MEINE (Claude); Flanken und Gottheiten bleiben, wie vorgeschlagen.
     Mit typeof: Prüfstände schneiden diese Funktion allein aus dem Quelltext. */
  if (typeof PLURAL_ABGESCHALTET !== 'undefined' && PLURAL_ABGESCHALTET.has(String(w.id))) return null;
  /* Mit Abfrage: Prüfstände schneiden diese Funktion allein aus dem Quelltext. */
  const mehrzahl = typeof deMehrzahl === 'function' ? deMehrzahl(w) : null;
  return {
    id: w.id + PLURAL_MARKE,
    ar: w.pl,
    de: (mehrzahl || w.de || '') + ' (Plural)',
    /* ⛔ `book` MUSS mit. Ohne das Feld faellt jede Pluralkarte in
       passtZurAuswahl() durch:  `const kapitel = karte[w.book]` liefert bei
       undefined nichts, und `if (!Array.isArray(kapitel)) return false` wirft
       sie hinaus. Am 20.08.2026 im Browser gemessen: 192 Pluralkarten, alle
       bekannt und alle heute faellig, in dueWords() vollstaendig drin — und in
       currentPool() NULL. Sie erschienen in den Kategorien, aber nie in
       „Jetzt lernen"; der Schalter meldete „192 Pluralkarten sind
       dazugekommen — sie starten in Kasten 1", und keine einzige kam je dran.
       Genau der Fall, den der Kommentar in js/einstellungen.js zu verhindern
       glaubte. */
    book: w.book,
    chapter: w.chapter,
    type: w.type,
    gender: w.gender,
    root: w.root,
    /* Die Herkunft bleibt am Datensatz haengen: die Oberflaeche zeigt darueber
       „Plural von بَيْتٌ", und ein spaeterer Sprung zur Grundkarte braucht
       keine Zerlegung der Id. */
    istPlural: true,
    plVon: w.id,
    sgAr: w.ar,
    /* Die Mehrzahl eines einzeln geladenen Worts aus einem nicht gewählten Buch ist
       genauso einzeln geladen (einzelneAusAnderenBuechern() in js/buecher.js, 20.10.2026):
       sonst zeigte die Kapitelvorschau jenes Buchs nur ihr Kapitel, und buchVokabeln()
       ließe die Mehrzahl draußen, obwohl die Einzahl drin ist. */
    ...(w.einzelnGeladen === true ? { einzelnGeladen: true } : {}),
    ...(typeof kartenSatz === "function" ? kartenSatz(w.id + PLURAL_MARKE) : {})
  };
}

/* ⭐⭐ DUAL — BEREIT, ABER AUS (20.10.2026)
   Elias, 01:53: „es wäre auch wichtig, dass ich für alle wörter die dual formen habe." und 01:55:
   „du sollst es erstmal bereit machen aber ich will erstmal mich nur auf singular und plural
   konzentrieren". Deshalb gibt es hier die Formen und die Karte, aber dualKartenStufe() sagt
   false, und NICHTS ruft baueDualKarte() auf: keine Dualkarte in Runde, Liste, Suche oder
   Hörmodus, bis er „jetzt" sagt. Einschalten heißt dann: dualKartenStufe() → true und die Karten
   neben wendePluralKartenAn() einhängen (Fortschritt, Lerngruppe, Hörmodus wie bei der Mehrzahl).

   ⛔ DIE REGEL STEHT IN SEINEM BUCH, nicht in meinem Kopf: Madina-Schlüssel Band 2, Lektion 20,
   PDF-Seite 89 (gerendert und gelesen am 20.10.2026): „Die marfūʿ Endung im Dual ist (-āni), und die
   manṣūb und majrūr Endung ist (-aini)", mit riyālāni/riyālayni, kitābayni, yawmayni,
   mudarrisāni jadīdāni, ghurfatāni kabīratāni (die ta marbuta wird zum ta). Buch 1 bringt den
   Dual in Lektion 18 (Kapitelname oben).
   ⛔ NUR DER SICHERE FALL. Gebildet wird nur aus der unbestimmten Form auf -un (Tanwin Damma),
   ohne Artikel, ein Wort, Nomen oder Adjektiv. KEINE Form, wo die Schreibung am Ende kippt — die
   rate ich nicht: Alif maqṣūra (Endung ā), Alif oder Hamza am Ende (mamdūda und Hamza-Schreibung),
   Manqūṣ (Tanwin Kasra), Diptota ohne Tanwin, ab und akh (abawāni, akhawāni) und die Zahlwörter.
   MEINE Entscheidungen: die Schadda am letzten Buchstaben bleibt (ḥaqqun → ḥaqqāni); die deutsche
   Zeile heißt immer „zwei …“ (deDual unten, seit 20.12.2026).
   Bewacht von test-dual.mjs. */
const DUAL_MARKE = '#du';
const DUAL_Z = c => String.fromCodePoint(c);
const DUAL_ZEICHEN = new RegExp('[' + DUAL_Z(0x64B) + '-' + DUAL_Z(0x652) + DUAL_Z(0x670) + ']');
/* Gerüst ohne Zeichen: ab und akh mit jeder Hamza-Schreibung. */
const DUAL_UNSICHER = [[0x623, 0x628], [0x623, 0x62E], [0x627, 0x628], [0x627, 0x62E]].map(t => t.map(DUAL_Z).join(''));
/* Kennungen der Grundkarten, deren Dualkarte abgeschaltet ist — Begründung in dualPruefen(). */
const DUAL_ABGESCHALTET = new Set([
  'gram-kila',   /* „beide“ meint selbst schon zwei (20.12.2026) */
  '45781', '45782', '45849', '59e30a8a-e400-4380-8adf-89e811852a1d', '45801', '45803',   /* Zucker, Milch, Tee, Fleisch, Papier, Apfel */
  '45833', '45850', '45861', '50181', '45878', '45883', 'a540cdfa-cbaf-4d63-8250-b0b664d3b2b9',   /* Kaaba, Westen, Osten, Süden, Arabisch, Englisch, Null */
  'kal-muharram', 'kal-safar', 'kal-shawwal', '45926',   /* Monatsnamen */
  'isl-iman', 'isl-siyam', 'isl-hajj', 'isl-iftar', 'isl-suhur', 'isl-zakat', 'isl-halal', 'isl-haram',
  'isl-sabr', 'isl-maghfira', 'isl-niyya', 'isl-tawba', 'isl-sunna',
  '45920', '45944', '45948', '50285', '50172', '50177', '50178', '50183', '50184', '50186', '50188', '50192',   /* zawǧ (= Ehepaar), kull, ṯaman, baʿḍ, … */
  '46552', '50317', '47223',   /* nafs, ṣabāḥ, ilāh */
  /* 01.12.2026, aus Talib (Elias: „abschalten in beiden arabisch apps“), abgeglichen über die Grundform;
     am 01.12. keines in seinen Kapiteln. Golf, Karate, Software gibt es hier nicht. */
  '47824', '50024', '47512', '47320', '47792', '48610', '50485', '50495'   /* Ewigkeit, gute Dinge, Eden, bāl, Nichts, Reitkunst, Afghanistan, Hadramaut */,
  /* 20.12.2026, beim Durchgehen aller Dualkarten („wenn dual ist dann muss immer ,,zwei Erden" oder so stehen“): Stoffe,
     Sammelnamen, Zustände, Namen Allahs und Ordnungszahlen haben kein sinnvolles „zwei …“. Nach seiner Regel vom 30.11.,
     Auswahl von Claude; keine davon hatte einen Dual-Satz. */
  '46040', '48622', '48617', '48638', '48632', '46582', '46629', '46658', '46906', '48607', '48563', '48597', '48584', '48577',
  '48593', '48590', '48009', '48135', '48241', '48589', '48619', '48616', '48600', '48618', '48561', '46221', '46222', '46242',
  '46254', '46261', '46267', '46276', '46288', '46294', '46307', '46335', '46344', '46346', '46373', '46376', '46378', '46418',
  '46419', '46425', '46445', '46446', '46450', '46463', '46468', '46470', '46471', '46486', '46491', '46497', '46502', '46506',
  '50205', '50207', '50225', '50230', '50236', '50240', '50251', '47032', '47041', '47043', '47048', '47078', '47123', '47148',
  '47150', '47181', '47182', '47193', '47204', '47206', '47211', '47212', '47220', '47221', '47228', '47233', '47245', '47248',
  '47249', '47260', '47285', '47302', '47316', '47336', '47340', '47370', '47371', '47374', '47382', '48455', '47429', '47436',
  '47439', '47457', '47464', '47468', '48490', '48509', '48512', '47492', '47493', '47494', '48522', '47531', '47540', '47546',
  '47610', '47642', '47698', '47761', '47779', '47829', '47881', '47887', '47905', '47922', '47948', '50315', '50319', '50320',
  '50322', '50351', '50352', '50393', '50394', '50395', '50396', '50399', '50400', '50401', '50402', '50403', '50414', '47656',
  '46381', '46495', '46501', '50307', '50308', '50309', '47345', '47882', '48393', '50313', 'kh-028', 'kh-067', 'kh-070', 'kh-071',
  'kh-085', 'kh-094', 'kh-124', 'kh-136', 'kh-143', 'kh-144', 'kh-147', 'kh-149', 'kh-168', 'kh-173', 'kh-203', 'kh-207', 'kh-212', 'kh-223',
  'kh-227', 'kh-236', 'kh-266', 'kh-080', 'kh-095', 'kh-105', 'kh-123', 'kh-181', 'kh-186', 'kh-255', 'kh-265', 'kh-270', '46039', '46682',
  '46538', '46815', '46859', '46960', '47988', '47989', '48010', '48015', '48016', '48063', '48064', '48071', '48112', '48149',
  '48168', '48247', '48297', '48344', '48349', '48400', '49384', '49383', '48576', '48601', '48596', '47088', '47524', '47521',
  '47823', '47837', '47875', '47934', '48212', '48219', '46786', '50314', '46223', '46309', '46466', '46351', '46371', '47287',
  '47470', '47471', '46846', '46847', '46687', '46817', '50219', '47058', '47696', 'kh-101', 'kh-164', 'kh-264'
]);
function istDualKarte(id){
  return typeof id === 'string' && id.endsWith(DUAL_MARKE);
}
function dualKartenStufe(){
  /* „ich will erstmal mich nur auf singular und plural konzentrieren" (20.10.2026, 01:55).
     ⭐ SEIT 20.11.2026 AN. Nach Folge 33 (der Dual im Unterricht, Regel muthanna-bildung-01) auf
     meine Frage „Dual-Karten: 209 sind fertig, aber noch ausgeschaltet. Einschalten?": „ja".
     Eingehängt wie die Mehrzahl (wendeDualKartenAn unten): bereit erst, wenn die Einzahl in
     Box 2 liegt (pluralBereit), in die Runde nur über den Mehrzahl-Platz (lerngruppeHeute) —
     beides MEINE Übertragung seiner Mehrzahl-Entscheidungen auf den Dual. */
  return true;
}
/* Wie wendePluralKartenAn(): räumt die Dualkarten ab und baut sie frisch aus den Einzahlen. */
function wendeDualKartenAn(an){
  for (let i = VOCAB_DATA.length - 1; i >= 0; i--){
    if (istDualKarte(VOCAB_DATA[i].id)) VOCAB_DATA.splice(i, 1);
  }
  if (!an) return 0;
  const neu = [];
  VOCAB_DATA.forEach(w => {
    if (!w || w.istPlural || istDualKarte(w.id)) return;
    const k = baueDualKarte(w); if (k) neu.push(k);
  });
  VOCAB_DATA.push(...neu);
  return neu.length;
}
/* → { nom, gen } oder { grund }. Nur lesen, nichts schreiben. */
function dualPruefen(w){
  if (!w) return { grund: 'keine Karte' };
  const id = String(w.id || '');
  if (w.istPlural || id.endsWith('#pl') || istDualKarte(id)) return { grund: 'Mehrzahl- oder Dualkarte' };
  /* MEINE Entscheidung: die Fachbegriffe seines Lehrers (gram-…) sind Namen für Grammatik, keine
     zählbaren Dinge — gemessen am 20.10.2026 stand sonst „zwei Genitivverbindungen" in der Liste. */
  if (/^gram-/.test(id)) return { grund: 'Fachbegriff' };
  /* ⛔ DUAL ABGESCHALTET (30.11.2026). Meine Frage: diese Wörter haben im Arabischen keinen natürlichen
     Dual („zwei Milch“, „zwei Muharram“, „zwei Glauben“) — abschalten statt erfundener Sätze? Elias:
     „ja machen wir so, für beide arabisch apps“, und zu Sätzen dafür: „nein keine“. Gilt auch in Talib.
     Die Auswahl der 45 ist MEINE (Claude), ihm als Liste vorgelegt. Bewacht von
     werkzeuge/pruefe-karten-programm.mjs (Dualkarten ohne Satz müssen 0 sein). */
  /* Die Karten der Gruppe „Koran häufigste“ folgen den Buchkarten, die dasselbe Wort sind (`gleich`): sonst lief der Dual von
     kull dort weiter, obwohl er abgeschaltet ist (Elias, 20.12.2026, mit einem Bild genau dieser Karte). */
  if (typeof DUAL_ABGESCHALTET !== 'undefined' && (DUAL_ABGESCHALTET.has(id) || (Array.isArray(w.gleich) && w.gleich.some(g => DUAL_ABGESCHALTET.has(String(g)))))) return { grund: 'Dual im Arabischen unnatürlich (Elias, 30.11.2026)' };
  if (!['noun', 'adjective'].includes(w.type)) return { grund: 'kein Nomen oder Adjektiv' };
  if (typeof istZahlwort === 'function' && istZahlwort(w)) return { grund: 'Zahlwort' };
  const sg = String(w.sg || w.ar || '').normalize('NFC').trim();
  if (!sg || /[\s\/|]/.test(sg)) return { grund: 'mehrere Wörter oder Formen' };
  let i = sg.length;
  while (i > 0 && DUAL_ZEICHEN.test(sg[i - 1])) i--;
  const basis = sg.slice(0, i), zeichen = sg.slice(i);
  /* Ohne Tanwin auch jede Form mit Artikel (die trägt nie Tanwin) — eine eigene Prüfung auf ال
     schlösse dagegen Nomen wie iltizām aus, die selbst mit Alif und Lam beginnen. */
  if (!zeichen.includes(DUAL_Z(0x64C))) return { grund: 'ohne Tanwin Damma (Artikel, Manqūṣ, Diptoton, Endung ā)' };
  const geruest = basis.replace(new RegExp(DUAL_ZEICHEN.source, 'g'), '');
  if (DUAL_UNSICHER.includes(geruest)) return { grund: 'ab oder akh' };
  const letzter = geruest.slice(-1);
  if ([0x627, 0x649, 0x621, 0x623, 0x625, 0x624, 0x626, 0x622].map(DUAL_Z).includes(letzter)) return { grund: 'Alif oder Hamza am Ende' };
  let stamm = basis;
  if (letzter === DUAL_Z(0x629)) stamm = basis.slice(0, -1) + DUAL_Z(0x62A);
  if (zeichen.includes(DUAL_Z(0x651))) stamm += DUAL_Z(0x651);
  const fatha = DUAL_Z(0x64E);
  return {
    nom: (stamm + fatha + DUAL_Z(0x627) + DUAL_Z(0x646) + DUAL_Z(0x650)).normalize('NFC'),
    gen: (stamm + fatha + DUAL_Z(0x64A) + DUAL_Z(0x652) + DUAL_Z(0x646) + DUAL_Z(0x650)).normalize('NFC')
  };
}
function dualFormen(w){
  const r = dualPruefen(w);
  return r && r.nom ? r : null;
}
/* Der deutsche Text der Dualkarte: immer „zwei …“ (Elias, 20.12.2026: „wenn dual ist dann muss immer ,,zwei Erden" oder so stehen“).
   Zuerst der eigene Text (DE_DUAL, data/de-mehrzahl.js), sonst „zwei “ + Mehrzahl. Hat er die Bedeutung selbst geändert und
   beides fehlt, steht „zwei “ vor seinem Text. */
function deDual(w){
  const de = String((w && w.de) || '').trim(), schluessel = de.normalize('NFC');
  if (typeof DE_DUAL === 'object' && DE_DUAL && Object.prototype.hasOwnProperty.call(DE_DUAL, schluessel)) return DE_DUAL[schluessel];
  const mehrzahl = (/^[A-ZÄÖÜ]/.test(de) && typeof deMehrzahl === 'function') ? deMehrzahl(w) : null;
  return 'zwei ' + (mehrzahl || de);
}
function baueDualKarte(w){
  const f = dualFormen(w);
  if (!f) return null;
  const karte = {
    id: w.id + DUAL_MARKE,
    ar: f.nom,
    arGen: f.gen,
    de: deDual(w),
    book: w.book,
    chapter: w.chapter,
    type: w.type,
    gender: w.gender,
    root: w.root,
    istDual: true,
    dualVon: w.id,
    sgAr: w.ar,
    ...(typeof kartenSatz === "function" ? kartenSatz(w.id + DUAL_MARKE) : {})
  };
  if (w.einzelnGeladen === true) karte.einzelnGeladen = true;
  return karte;
}

/* ⭐ GEGENWARTSKARTEN (30.11.2026), übernommen aus Talib. Elias hier: „von talib die änderungen brauche ich auch
   für vokabeltrainer arabisch also vorallem das kleine plural zeichen usw.“, und auf die Liste der übrigen
   Unterschiede (darunter „Gegenwartskarten als eigene Karten“): „ausliefern und diese übernehmen“.
   In Talib entschieden: „wir sollten sie als eigene vokabeln anbieten“, „Wie Mehrzahl“ (immer an, ohne Schalter;
   die Karte kommt erst, wenn die Vergangenheit in Box 2 ist: pluralBereit), und „ich will aber nicht das es doppelt
   steht“ — die Bedeutung bleibt „besuchen“, die Zeit sagt das Abzeichen „Gegenwart“ (renderCard, js/lernen.js).
   Kennung = Kennung des Verbs + '#pr'. Gebaut nur, wo die Karte selbst die Vergangenheit zeigt (dieselbe Bedingung
   wie das Abzeichen „Vergangenheit“). Teilt sich den Tagesplatz der Mehrzahl- und Dualkarten (lerngruppeHeute) und
   fehlt überall, wo diese fehlen (Übungen, Wurzeln, Dubletten). */
const GEGENWART_MARKE = '#pr';
function istGegenwartKarte(id){
  return typeof id === 'string' && id.endsWith(GEGENWART_MARKE);
}
function baueGegenwartKarte(w){
  if (!w || w.type !== 'verb' || !w.past || !w.present) return null;
  const id = String(w.id || '');
  if (!id || id.includes('#') || w.istPlural || w.istDual) return null;
  const ar = String(w.ar || '');
  if (ar !== w.past && !ar.startsWith(w.past + ' ')) return null;
  const karte = {
    id: id + GEGENWART_MARKE,
    ar: String(w.present) + ar.slice(String(w.past).length),
    de: String(w.de || '').trim(),
    book: w.book,
    chapter: w.chapter,
    type: 'verb',
    gender: null,
    root: w.root,
    present: w.present,
    istGegenwart: true,
    gwVon: w.id,
    vgAr: ar,
    ...(typeof gegenwartSatz === 'function' ? gegenwartSatz(w) : {})
  };
  if (w.einzelnGeladen === true) karte.einzelnGeladen = true;
  return karte;
}
/* Beispielsatz der Gegenwartskarte (wie in Talib, Elias dort: „vergiss auch nicht bei den gegenwart formen ein
   beispielsatz zu machen und eselsbrücken“): zuerst der eigene Satz '<Verb>#pr' in data/beispielsaetze.js (wie
   '<id>#pl'/'<id>#du', kartenSatz oben); sonst der Satz des Verbs, wenn darin genau die Gegenwartsform steht (auch
   mit wa-/fa-, Vokalzeichen zählen nicht); sonst keiner — ein Satz mit der Vergangenheit erklärt die Gegenwart nicht. */
function gegenwartSatz(w){
  if (!w || !w.present) return {};
  const eigen = (typeof kartenSatz === 'function') ? kartenSatz(String(w.id) + GEGENWART_MARKE) : {};
  if (eigen.sentAr) return eigen;
  if (!w.sentAr) return {};
  const nackt = t => String(t || '').normalize('NFC').replace(/[ً-ْٰـ]/g, '');
  const p = nackt(w.present);
  if (!p || /\s/.test(p)) return {};
  const drin = nackt(w.sentAr).split(/[\s.,،؟!?:]+/).some(t => t === p || t === 'و' + p || t === 'ف' + p);
  return drin ? { sentAr: w.sentAr, ...(w.sentDe ? { sentDe: w.sentDe } : {}) } : {};
}
/* Wie wendeDualKartenAn(): räumt ab und baut frisch aus den Verben. */
function wendeGegenwartKartenAn(an){
  for (let i = VOCAB_DATA.length - 1; i >= 0; i--){
    if (istGegenwartKarte(VOCAB_DATA[i].id)) VOCAB_DATA.splice(i, 1);
  }
  if (!an) return 0;
  const neu = [];
  VOCAB_DATA.forEach(w => { const k = baueGegenwartKarte(w); if (k) neu.push(k); });
  VOCAB_DATA.push(...neu);
  return neu.length;
}

/* Schaltet die Pluralkarten an oder aus. Wird beim Start EINMAL aufgerufen und
   danach bei jedem Umlegen des Schalters.

   ⚠️ Beim Start liest der Aufrufer den Wert aus dem Speicher, NICHT aus
   SETTINGS: SETTINGS ist ein `let` und entsteht erst rund 270 Zeilen weiter
   unten. Derselbe Fallstrick hat am 18.08. schon die Fachbegriffe erwischt -
   ein Zugriff waere in der zeitlichen Totzone und stuerzte ab.

   Der Fortschritt der Pluralkarten bleibt beim Ausschalten stehen. initProgress
   loescht nichts, es traegt nur Fehlendes nach; wer die Karten wieder
   einschaltet, findet seine Kaesten so vor, wie er sie verlassen hat. */
function wendePluralKartenAn(an){
  const vorher = VOCAB_DATA.length;
  for (let i = VOCAB_DATA.length - 1; i >= 0; i--){
    if (istPluralKarte(VOCAB_DATA[i].id)) VOCAB_DATA.splice(i, 1);
  }
  if (an){
    /* 'fern' = nur die Karten aus PLURAL_FERN (siehe unten); true = alle. */
    const nur = an === 'fern' ? new Set(PLURAL_FERN) : null;
    const neu = [];
    VOCAB_DATA.forEach(w => {
      if (nur && !nur.has(String(w.id))) return;
      const p = bauePluralKarte(w); if (p) neu.push(p);
    });
    VOCAB_DATA.push(...neu);
  }
  return { vorher, nachher: VOCAB_DATA.length };
}

/* ---------- Nur die weit entfernten Mehrzahlen als eigene Karte (14.10.2026) ----------
   Elias am 12.10.2026 über die Pluralformen: „… oder sie sind wirklich nicht so nah und
   dann sind sie gefühlt wie neue wörter. also irgendwie brauche ich da eine lösung
   langfristig". Stufe 3 des Vorschlags vom 12.10. (Paket A3 der Übergabe vom 13.10.):
   die weit entfernten bekommen eine eigene Karte mit Eselsbrücke. Auf die Liste der
   acht und ihre Brücken am 14.10.2026: „ich bin mit deinen vorschlägen zufrieden, fang
   an zu arbeiten".

   ⚠️ Die AUSWAHL ist MEINE (Claude), gemessen am 13.10.2026 an seinem Stand: 126 seiner
   Karten haben eine nicht regelmäßige Mehrzahl, 30 davon keine andere Karte mit
   demselben Klang, und von diesen 30 sind diese acht wirklich weit von der Einzahl
   entfernt (Liste, sieben Grenzfälle und Gründe: To-Do Vokabeltrainer, Abschnitt 10 der
   Übergabe vom 13.10.2026). „Weit" erkennt keine Regel — deshalb eine Liste, und sie
   wächst nur auf sein Wort.

   Die Eselsbrücken stehen in data/eselsbruecken-alt.js unter `<id>#pl` und kommen über
   vorschlagsListe() (js/lernen.js) VOR den geerbten. Spiegel hat keine eigene: kein
   ehrlicher Aufhänger gefunden. Bewacht von test-plural-fern.mjs. */
/* 06.12.2026: Woche (45934), Hotel (45937), Prophet (45933) dazu. Elias auf meine Erklärung
   („bei drei von vier lohnt sich das“; Flughafen bleibt draußen, Mehrzahl nur mit -āt): „dann mach“. */
const PLURAL_FERN = ['45919', '45846', '45779', '45887', '45857', '45847', '45853', '46020', '45934', '45937', '45933'];

/* Welche Pluralkarten es gibt.
   ⭐⭐ SEIT 19.10.2026: ALLE, OHNE SCHALTER. Elias: „wir sollen jeden einzelnen plural als
   eigene vokabel behandeln weil sonst merke ich es mir nicht" — und schon am 14.10.:
   „plural soll nciht hinter schaltern versteckt sein". Der Schalter „Plural als eigene
   Karten" ist deshalb weg (index.html, js/einstellungen.js); SETTINGS.pluralKarten wird
   nicht mehr gelesen. WANN eine Mehrzahl drankommt, entscheiden pluralBereit() (erst,
   wenn er die Einzahl kann) und der Mehrzahl-Platz in lerngruppeHeute().
   Bis 18.10.2026 gab es ohne den Schalter nur die acht aus PLURAL_FERN ('fern', seit
   14.10.2026). wendePluralKartenAn() kennt 'fern' und false weiter — das braucht nur
   noch der Prüfstand. PLURAL_FERN bleibt die Liste der weit entfernten Mehrzahlen mit
   eigener Eselsbrücke. */
function pluralKartenStufe(){
  return true;
}

wendePluralKartenAn(pluralKartenStufe(LS.get('vt_settings', {}) || {}));
wendeDualKartenAn(dualKartenStufe());
wendeGegenwartKartenAn(true);

/* ---------- Was sich beim Anlegen SICHER ableiten lässt (20.08.2026) ----------

   Elias: „und wenn ich eigene arabische wörter mit deutscher übersetzung
   hinzufüge, dann soll ebenfalls für sie automatisch direkt ein eigener
   beispielsatz kommen ebenso wie auch drei vorschläge. ebenso wortwurzel und
   plural und so weiter, einfach alles um die karteikarte vollständig zu machen"

   ⛔ DIE APP HAT KEINE KI UND KEIN BACKEND. Von seiner Liste lässt sich hier
   genau EINES sicher erzeugen: der Beispielsatz. Wurzel, Plural und eine
   tragende Eselsbrücke sind ohne Morphologie und ohne Wissen nicht ableitbar
   — und eine geratene Wurzel stünde als Tatsache auf einer Lernkarte und
   meldete sich nie. Lieber ein leeres Feld als ein falsches.

   Der Satz folgt Madina 1, Kapitel 1–2 — also genau dem, was er kann:
     هَذَا كِتَابٌ.     (maskulin)
     هَذِهِ مَدْرَسَةٌ.   (feminin, erkennbar an der Tāʾ marbūṭa)

   ⚠️ ER GREIFT ABSICHTLICH NICHT IMMER. Kein Satz entsteht, wenn
     • das Wort mit dem Artikel steht (ال…) — dann wäre die Endung eine andere
       und der Satz hieße „dies ist DAS Buch", was fast nie gemeint ist;
     • es aus mehreren Wörtern besteht (Fachausdrücke wie اِسْمٌ مَجْرورٌ);
     • die deutsche Bedeutung eine Aufzählung ist („für / gehört") — dann ist es
       keine Sache, auf die man zeigen kann.
   In diesen Fällen bleibt das Feld leer, und die Wortkarte sagt ihm, dass
   etwas fehlt. Ein halbfalscher Satz wäre schlechter als keiner. */
const TA_MARBUTA = '\u0629';
function schablonenSatz(ar, de){
  const wort = String(ar || '').trim();
  const bed  = String(de || '').trim();
  if (!wort || !bed) return null;
  if (/\s/.test(wort)) return null;                         /* mehrere Wörter */
  if (/[\/,;()]/.test(bed)) return null;                    /* Aufzählung */
  /* Artikel erkennen: Alif+Lam am Anfang, auch mit Waṣla oder Hāraka dazwischen. */
  if (/^[\u0627\u0671][\u064b-\u0652]*\u0644/.test(wort)) return null;
  /* Ohne Tanwīn am Ende ist die Form nicht als unbestimmtes Nomen gesichert. */
  if (!/[\u064b\u064c\u064d]\s*$/.test(wort)) return null;
  const ohneEndung = wort.replace(/[\u064b-\u0652]+\s*$/, '');
  const fem = ohneEndung.slice(-1) === TA_MARBUTA;
  return {
    ar: (fem ? '\u0647\u064e\u0630\u0650\u0647\u0650' : '\u0647\u064e\u0630\u064e\u0627') + ' ' + wort + '.',
    /* ⛔ Das deutsche Geschlecht folgt NICHT dem arabischen. „eine Auto“ und
       „ein Schule“ wären genau der Fehler, den ein Lernender übernimmt. Aus dem
       arabischen Wort lässt sich das deutsche Genus nicht ableiten — wohl aber
       aus SEINER Übersetzung, wenn sie einen Artikel mitbringt:
         „das Buch“ → „ein Buch“ · „die Schule“ → „eine Schule“
       Steht keiner da („Fleisch“), bleibt der Satz artikellos — bei Stoffnamen
       ist das sogar das Richtige. */
    de: 'Das ist ' + bed.replace(/^(der|die|das)\s+/i, (m, a) =>
      (a.toLowerCase() === 'die' ? 'eine ' : 'ein ')) + '.'
  };
}

/* ---------- Ein Wort von Hand in eine Box legen (20.08.2026) ----------

   Elias: „ich schalte gerade ein paar wörter aus kapitel 24 frei die ich bereits
   sehr gut kann und will sie direkt in box 5 packen."

   ⛔ Die Logik steht HIER und nicht in der Wortkarte, weil es sie schon einmal
   gibt: die Mehrfachauswahl in der Wortliste (js/kategorien.js) verlegt genauso.
   Zwei Fassungen desselben Vorgangs würden irgendwann verschieden entscheiden —
   etwa beim Zeitstempel, den der Geräteabgleich braucht.

   Drei Dinge gehören untrennbar zusammen und sind einzeln je ein Fehler:
     1. `box`        — sonst passiert gar nichts
     2. `nextReview` — ohne sie steht das Wort in Box 5 und ist trotzdem heute
                        fällig, oder es verschwindet für immer
     3. `ts`         — ohne den Stempel gewinnt beim Abgleich die ältere Fassung
                        des anderen Geräts, und der Umzug ist morgen weg */
function verschiebeInBox(id, ziel){
  const z = Number(ziel);
  if (!INTERVALS[z]  && INTERVALS[z] !== 0) return false;
  if (!PROGRESS[id]) PROGRESS[id] = { box:1, nextReview: todayStr(0), correct:0, wrong:0 };
  if (PROGRESS[id].box === z) return false;
  PROGRESS[id].box = z;
  PROGRESS[id].nextReview = todayStr(INTERVALS[z]);
  PROGRESS[id].ts = Date.now();
  saveProgress();
  return true;
}

/* ⭐ NACH HINTEN LEGEN (26.11.2026). Elias, mit dem Bild der Wortkarte von سِتَارَةٌ (Box 3): „ich möchte
   vokabeln frei nach hinten packen so das ich sie ertsmal lange nicht sehen muss“. Auf die Frage, ob ein
   Knopf das Wort immer 60 Tage nach hinten legt oder ob er die Länge jedes Mal wählt (Beispiel 30, 60 oder
   90 Tage): „Länge selbst wählen“.
   Was passiert: `nextReview` = heute + die gewählten Tage. Die Box steigt auf die höchste, deren Abstand
   nicht länger ist (30 → Box 6, 60 und 90 → Box 7), fällt aber nie: ein Wort aus Box 7 bleibt in Box 7.
   Kommt es danach dran, läuft alles wie bei jeder anderen Karte (richtig → Box 7, falsch → zurück).
   Aus der Lerngruppe geht es heraus (wie nach „gut“ in stufeErgebnis(), js/lernen.js), sonst nähme es
   beim nächsten Rückfall in Box 1 sofort wieder einen Platz ein, ohne sich anzustellen.
   Drei Dinge wie in verschiebeInBox(): box, nextReview, ts. Bewacht von werkzeuge/pruefe-nach-hinten.mjs.

   ⛔⛔ GEÄNDERT AM 08.12.2026: DIE BOX BLEIBT. Elias von unterwegs (Eingang 07.12.2026): „Aktuell sortiert
   die Funktion die Vokabel einfach in eine Box ein. So soll sie nicht funktionieren.“ — „Die Vokabel soll
   nur später dran kommen (Fälligkeit um 30/60/90 Tage nach hinten), also jetzt nicht mehr angezeigt
   werden. Ihre Box bleibt dabei unverändert.“ — „Im Code prüfen, ob dieselbe Funktion auch im
   Arabisch-Trainer so gebaut ist, und dort gleich mitfixen.“ Und am 08.12. im Russisch-Chat: „die hinten
   boxen müssen bei beiden vokabeltrainern verbessert werden“. Also nur noch `nextReview` (und ts). Dazu
   `hintenBis` = derselbe Tag: Bis dahin zieht keine Runde die Karte auf einen freien Platz vor
   (vorziehVorrat() unten) — sonst käme ein Wort aus Box 2 oder 3 am nächsten Tag als „vorgezogen“ wieder,
   und seit „Immer weiterlernen“ (08.12.2026, startLearningSession()) erst recht. Ist der Tag erreicht, gilt
   die Karte wie jede andere. Die Lerngruppe verlässt sie weiter: deren andere Hälfte wird sonst ebenfalls
   vorgezogen. Gleich gebaut wie im Russisch-Trainer (dort zuerst, 08.12.2026). */
const NACH_HINTEN_TAGE = [30, 60, 90];
function legeNachHinten(id, tage){
  const n = Number(tage);
  if (!NACH_HINTEN_TAGE.includes(n)) return false;
  if (!PROGRESS[id]) PROGRESS[id] = { box:1, nextReview: todayStr(0), correct:0, wrong:0 };
  const p = PROGRESS[id];
  p.nextReview = todayStr(n);
  p.hintenBis = p.nextReview;
  delete p.gruppe; delete p.gruppeArt; delete p.zurueck;
  p.ts = Date.now();
  saveProgress();
  return true;
}
/** Liegt die Karte gerade „nach hinten“ (legeNachHinten)? Dann wird sie nicht vorgezogen. */
function istNachHinten(id, heute){
  const p = PROGRESS[id];
  return !!(p && p.hintenBis && String(p.hintenBis) > (heute || todayStr(0)));
}

function addPersonalVocab({ar, de, sentAr, sentDe, root, pl}){
  const w = { id:'p_'+Date.now(), ar, de, chapter:'personal', book:'personal', type:'noun' };
  if (sentAr) w.sentAr = sentAr;
  if (sentDe) w.sentDe = sentDe;
  if (root) w.root = root;
  if (pl)   w.pl   = pl;
  /* ⭐ Nur wenn er selbst keinen geschrieben hat — seiner geht immer vor. */
  if (!w.sentAr){
    const satz = schablonenSatz(ar, de);
    if (satz){ w.sentAr = satz.ar; w.sentDe = satz.de; w.satzAusSchablone = true; }
  }
  PERSONAL_VOCAB.push(w);
  savePersonalVocab();
  VOCAB_DATA.push(w);
  PROGRESS[w.id] = { box:1, nextReview: todayStr(0), correct:0, wrong:0 };
  saveProgress();
  return w;
}

/* ---------- Eigene Vokabel wieder loswerden (Elias, 18.08.2026) ----------

   „vorallem will ich auch die möglichkeit haben meine eigenen vokabeln auch
   wieder zu löschen. das kann ich aktuell nicht."

   Er hatte recht: es gab `addPersonalVocab`, aber kein Gegenstueck. Wer sich
   vertippte, hatte das Wort fuer immer im Stapel.

   ⚠️ An FUENF Stellen aufraeumen, nicht nur in der Liste. Ein Wort, das nur aus
   PERSONAL_VOCAB verschwindet, hinterlaesst einen Fortschrittseintrag (der in
   die Statistik zaehlt), eine Notiz, eine Markierung und womoeglich einen Chip
   in einer eigenen Kategorie - lauter Reste, die niemand mehr zuordnen kann,
   weil das Wort dazu fehlt.

   ⛔ NUR fuer eigene Vokabeln. Ein Wort aus dem arabicroots-Abzug zu loeschen
   waere sinnlos: der naechste Abzug brachte es zurueck. */
/* ---------- Ausgeblendete Fachbegriffe (18.08.2026) ----------

   Elias: „fachbegriffe möchte ich auch löschen können."

   ⚠️ Sie lassen sich nicht wie eigene Vokabeln loeschen: sie stehen in
   data/fachbegriffe.js, einer ausgelieferten Datei. Was dort steht, ist beim
   naechsten Laden wieder da. Deshalb eine Liste der Ids, die beim Einhaengen
   uebersprungen werden - das Loeschen ist aus seiner Sicht dasselbe, nur dass
   es die Datei nicht anfasst.

   Der Zeitstempel je Id ist wie bei BEKANNT: beim Geraeteabgleich muss auch das
   ZURUECKHOLEN ankommen, nicht nur das Loeschen. */
const GELOESCHT_SCHLUESSEL = 'vt_geloescht';
let GELOESCHT = LS.get(GELOESCHT_SCHLUESSEL, {});
if (!GELOESCHT || typeof GELOESCHT !== 'object' || Array.isArray(GELOESCHT)) GELOESCHT = {};
function istGeloescht(id){ const e = GELOESCHT[id]; return !!(e && e.an); }

/* ⭐ Was fehlt dieser Karte noch? Gibt die Feldnamen zurück, die eine
   vollständige Karteikarte ausmachen und hier leer sind. Die Wortkarte zeigt
   das an, damit ein Lücke nicht still bleibt — und damit er sieht, was er
   selbst nachtragen kann.

   ⛔ Wurzel und Plural stehen bewusst NICHT bei jedem Wort auf der Liste:
   Partikeln (لِ, يَا) haben keine, mehrteilige Fachausdrücke auch nicht, und
   ein Mangel, der keiner ist, wäre nur Rauschen. */
function wasFehlt(w){
  if (!w || w.istPlural || w.istDual || w.istGegenwart) return [];
  /* ⛔ DIE FÜNFZEHN FACHBEGRIFFE MELDEN NICHTS — bei ihnen ist das Fehlende
     eine ENTSCHEIDUNG, kein Mangel. Gemessen am 20.08.2026: ohne diese Zeile
     meldeten ALLE Fünfzehn „Noch offen“, die meisten dreifach.

     • Beispielsatz: In data/fachbegriffe.js steht ausdrücklich, dass ẓarf der
       EINZIGE ist, der einen bekommt — die übrigen Regeln sind über andere
       Sätze bereits erreichbar (3 bis 13 Markierungen). Ein zweiter Satz wäre
       Doppelung, und der Hinweis hier hätte mich beinahe dazu verleitet.
     • Wurzel: ـِي, ـكَ, ـهَا sind Endungen. Sie haben keine.
     • Plural: bei einem Grammatikbegriff sinnlos.

     Eine Kandidatenliste, die zu 100 % aus Fehlalarmen besteht, liest niemand
     mehr — auch die echten Treffer darin nicht. */
  if (w.book === 'grammar') return [];
  const fehlt = [];
  const einWort = !/\s/.test(String(w.ar || '').trim());
  if (!w.sentAr) fehlt.push('Beispielsatz');
  /* ⛔ KEINE WURZEL BEI PARTIKELN. Gemessen am 20.08.2026: von 40 gemeldeten
     Wörtern waren 13 Partikeln — نَعَمْ, لَا, مَا, وَ, مِنْ, إِلَى. Die haben
     keine Wurzel und werden auch nie eine bekommen. */
  /* ⚠️ `grammar` gehört dazu: darunter laufen bei den eigenen Vokabeln die
     Partikeln لِ und يَا sowie mehrteilige Fachausdrücke. Auch sie haben keine
     Wurzel. */
  if (einWort && !w.root && w.type !== 'particle' && w.type !== 'grammar') fehlt.push('Wurzel');
  /* ⛔ DER PLURAL IST KEINE PFLICHT und steht deshalb gar nicht mehr auf der
     Liste. Die übrigen 27 der 40 Meldungen waren genau das: سُكَّرٌ (Zucker),
     مَاءٌ (Wasser) — Stoffnamen, die im Arabischen keinen Plural bilden.
     validate.js sagt bei مِكْوَاةٌ selbst „im Abzug geprueft, dort ebenfalls
     keiner“. Ein Feld, das aus gutem Grund leer ist, gehört nicht auf eine
     Mängelliste. Wer einen Plural nachtragen will, kann es weiterhin — der
     Knopf führt ins Formular, in dem das Feld steht.

     ⭐ 40 Meldungen bei 196 Wörtern, davon 40 falsch: eine Liste, die zu 100 %
     aus Fehlalarmen besteht, liest niemand mehr — auch die echten Treffer
     darin nicht. */
  const merk = (typeof getNote === 'function') ? getNote(w.id) : '';
  const vor  = (typeof vorschlagsListe === 'function') ? vorschlagsListe(w).length : 0;
  if (!merk && !vor) fehlt.push('Eselsbrücke');
  return fehlt;
}

/* ⛔⛔ SELBST ANGELEGTES WORT DURCH DIE BUCHVOKABEL ERSETZEN (07.09.2026)
   ============================================================================
   Elias, nachdem ihm سَيِّدٌ als Dublette vorgelegt wurde:

     „wenn so ein fall kommt dann kannst du meine durch die im buch ersetzen.
      dieses eine wort soll dann schon voher einzeln freigeschalten sein und
      möglichst identisch durch meins ersetzt werden."

   Drei Auflagen stecken darin, und alle drei sind Bedingungen, nicht Beiwerk:

     1. die Buchvokabel wird VORHER einzeln freigeschaltet — sonst faellt das
        Wort aus seiner Reichweite, und die Dublette zu loeschen haette es ihm
        genommen statt es zu vereinheitlichen;
     2. `moeglichst identisch`: was an seiner Karte haengt (Fortschritt,
        Notiz, eigene Eselsbruecke, „kenne ich schon") wandert mit;
     3. erst danach wird die eigene entfernt.

   ⛔ Bis v517 stand hier „NUR WO DAS ZIEL NOCH LEER IST" — geprüft als „hat die
   Buchvokabel einen Eintrag?". Jede hat einen, also wanderte nie etwas. Seit dem
   16.09.2026 gilt Elias' Grundregel (Wortlaut bei hatFortschritt() unten): die
   Kapitelkarte bleibt und bekommt seinen Stand; haben beide Fortschritt, gewinnt
   die höhere Box. Zusammengezaehlt wird weiterhin nichts: zwei Karten sind zwei
   getrennte Uebungsgeschichten, und eine Summe behauptete Uebung, die so nie
   stattgefunden hat. [[zahlen_ohne_beleg]]

   ⚠️ Der Vergleich ist derselbe wie in pruefe-duplikate.js — NFC, Tatwil weg,
   Hamzah-Varianten gleich, die Endungs-Haraka ignoriert. Ein Skelettvergleich
   waere zu grob: مِنْ und مَنْ sehen darin gleich aus.
   [[skelettvergleich_wirft_information_weg]] [[arabisch_vergleichen_nfc]] */
const DUB_HARAKA_ENDE = /[\u064B-\u0652]$/;
/* \u26D4\u26D4 DIE LETZTE \u1E24ARAKA Z\u00C4HLT BEI PARTIKELN UND PRONOMEN (16.09.2026).
   Hier wurde sie IMMER weggeworfen \u2014 gedacht f\u00FCr Kasusendungen (\u0628\u064E\u064A\u0652\u062A\u064C/\u0628\u064E\u064A\u0652\u062A\u064F).
   Bei einem \u0645\u064E\u0628\u0652\u0646\u0650\u064A\u0651-Wort ist sie aber Teil des Wortes: \u0623\u064E\u0646\u0652\u062A\u064E \u201Edu (m.)" und
   \u0623\u064E\u0646\u0652\u062A\u0650 \u201Edu (w.)" unterscheiden sich NUR darin. Am 08.09.2026 um 02:16:35
   hat der Tausch deshalb seine Karte \u0623\u064E\u0646\u0652\u062A\u0650 gegen die Buchvokabel \u201Edu (m.)"
   getauscht und ausgeblendet \u2014 seitdem wurde \u0623\u064E\u0646\u0652\u062A\u0650 nie mehr abgefragt.
   Aufgefallen ist es, weil Elias mit der Seite \u201EPersonalpronomen" seiner
   Musterl\u00F6sung fragte: \u201Ehab ich von denen auch karteikarten die mich abfragen?"
   (Der Bedeutungsvergleich hat es nicht verhindert: \u201Edu" steckt in beiden.)
   Deshalb: ist eines der beiden W\u00F6rter eine Partikel (type 'particle' \u2014 so
   f\u00FChren Buch und Fachbegriffe die Pronomen), wird MIT Endung verglichen. */
function dubForm(x, endungBehalten){
  /* Je Wort einmal gerechnet: beim Start wird jede eigene Karte mit jeder Buchkarte verglichen, das waren über zwei Drittel der
     Startzeit (gemessen 23.12.2026). */
  const merk = endungBehalten ? (dubForm.mit || (dubForm.mit = new Map())) : (dubForm.ohne || (dubForm.ohne = new Map()));
  const da = merk.get(x);
  if (da !== undefined) return da;
  if (merk.size > 60000) merk.clear();
  const s = String(x == null ? '' : x).normalize('NFC')
    .replace(/\u0640/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .trim();
  const form = endungBehalten ? s : s.replace(DUB_HARAKA_ENDE, '');
  merk.set(x, form);
  return form;
}
/* ⛔⛔ DER ARTIKEL GEHÖRT NICHT ZUM WORT (16.09.2026)
   Seine eigene Karte أَلْمُهَنْدِسٌ „Ingenieur" (arabicroots, viermal beantwortet) und
   مُهَنْدِسٌ „Ingenieur" aus Bayna Yadayk 1 Kapitel 1 sind dasselbe Wort — der Vergleich
   sah zwei, weil vorne ال stand. Gemessen an seinem Stand vom 16.09., 21:58: genau
   dieses eine Paar kommt durch die Regel dazu, sonst keins.
   Erkannt wird nur der VOKALISIERTE Artikel: Sukun auf dem Lam (اَلْ, auch أَلْ wie
   in seiner Karte) oder Schadda auf dem Buchstaben danach (الشَّمْسُ → شَمْسُ; die
   Schadda gehört dort zum Artikel und fällt mit weg). Ein unvokalisiertes ال bleibt
   stehen — ohne Zeichen ist nicht zu sehen, ob ال Artikel oder Wortanfang ist.
   ⚠️ أَلْ ist auch der Anfang echter Wörter (أَلْوَانٌ „Farben", Wurzel ل و ن). Deshalb
   bleiben mindestens zwei Buchstaben übrig, und dubletteImBuch() prüft danach immer
   die BEDEUTUNG. Nicht bei Partikeln (الْآنَ, الَّذِي sind ganze Funktionswörter) und
   nicht bei Verben (اِلْتَقَى ist Stamm VIII) — das entscheiden die Aufrufer über
   `artikelWeg`. [[allgemeine_regel_statt_listeneintrag]] */
function dubOhneArtikel(x){
  const merk = dubOhneArtikel.m || (dubOhneArtikel.m = new Map()), da = merk.get(x);
  if (da !== undefined) return da;
  if (merk.size > 60000) merk.clear();
  const merke = form => { merk.set(x, form); return form; };
  const s = String(x == null ? '' : x).normalize('NFC').replace(/\u0640/g, '');
  const m = /^[\u0627\u0623\u0625\u0671][\u064E\u064F\u0650]?\u0644(\u0652?)([\u0621-\u064A])([\u064B-\u0652\u0670]*)/.exec(s);
  if (!m) return merke(s);
  const sonne = m[3].indexOf('\u0651') >= 0;
  if (!m[1] && !sonne) return merke(s);
  const rest = m[2] + m[3].replace('\u0651', '') + s.slice(m[0].length);
  return merke(rest.replace(/[\u064B-\u0652\u0670]/g, '').length >= 2 ? rest : s);
}
function dubGleich(a, b, endungBehalten, artikelWeg){
  const f = v => dubForm(artikelWeg ? dubOhneArtikel(v) : v, endungBehalten);
  const x = f(a); return x.length > 0 && x === f(b);
}

/* Trägt `w` die Bedeutung von `eigen`? Ein Teil der Angabe von `w` steckt in der
   von `eigen`, oder der Kopf von `eigen` steckt in einem Teil von `w`.
   ⛔ Der Kopf ohne Klammern: bei „(von) nach / danach" war er bis zum 16.09.2026
   LEER — und ein leerer Text steckt in jedem, die Prüfung sagte dann immer ja.
   Gemessen: 2 eigene Karten und 59 Buchkarten beginnen mit einer Klammer. */
function dubBedeutungGleich(eigen, w){
  const meineDe = String((eigen && eigen.de) || '').trim().toLowerCase();
  const kopf = meineDe.replace(/\([^)]*\)/g, ' ').split(/[\/;,(]/)[0].trim();
  return meineDe.length > 0 && String((w && w.de) || '').trim().toLowerCase().split(/[\/;,]/).some(t => {
    const a = t.trim();
    return a.length > 0 && (meineDe.includes(a) || (kopf.length > 0 && a.includes(kopf)));
  });
}

/* Findet die Buchvokabel, die dasselbe Wort UND dieselbe Bedeutung trägt.
   ⛔ Die Bedeutung zaehlt mit: ظَرْف (Fachbegriff) und ظَرْفٌ (Umschlag) haben
   dasselbe Schriftbild und sind zwei verschiedene Woerter. */
function dubletteImBuch(eigen){
  if (!eigen || !eigen.ar) return null;
  return VOCAB_DATA.find(w => {
    if (w === eigen || w.chapter === 'personal') return false;
    /* ⛔ Die Gruppe „Koran häufigste" ist KEIN Tauschziel (11.10.2026, MEINE Bauart).
       Gemessen an seinem Stand: fünf seiner eigenen Karten sind zugleich Wörter der
       Gruppe (ba'da, kayfa, 'inda und zwei Fachbegriffe), alle mit Fortschritt. Der
       Tausch hätte sie beim nächsten Start gelöscht und durch die kahle Karte der
       Gruppe ersetzt — und hakt er die Gruppe später ab, wären die fünf Wörter weg.
       Stattdessen steht SEINE Karte für das Wort, und die der Gruppe fällt aus:
       koranKartenEinordnen() in js/buecher.js. Nichts wird gelöscht. */
    if (w.book === 'koran-haeufig') return false;
    const endung = w.type === 'particle' || eigen.type === 'particle';
    const artikel = !endung && w.type !== 'verb' && eigen.type !== 'verb';
    return dubGleich(w.ar, eigen.ar, endung, artikel) && dubBedeutungGleich(eigen, w);
  }) || null;
}

/* ⛔⛔ DIE GRUNDREGEL: DIE KARTE MIT FORTSCHRITT BLEIBT (16.09.2026)
   Gefragt, ob seine eigene Karte أَلْمُهَنْدِسٌ gegen مُهَنْدِسٌ aus Bayna Yadayk 1
   getauscht werden soll — Elias, in drei Nachrichten:

     „das ist eine grundregel: wenn zwei identisch sind und eines davon aber
      fortschritt hat dann sollte man immer das behalten was fortschritt hat"
     „also wenn er hier um zwei vokabeln geht die beide in kapiteln vorkommen"
     „sollte es jedoch um ein meine eigenen wörter handeln dann soll man das was
      im kapitel ist bevorzugen und auf den gleichen stand bringen mit den daten
      wie zb welche box sie drin sit"

   Fortschritt heißt: eine Box über 1 (auch von Hand verlegt oder aus arabicroots
   mitgebracht) ODER mindestens eine Antwort, richtig oder falsch — أَلْمُهَنْدِسٌ
   steht in Box 1 und war viermal falsch, genau darüber hat er gesprochen.
   ⛔ Ein Eintrag allein ist KEIN Fortschritt: ergaenzeProgress() legt jeder Karte
   beim Start einen an (Box 1, nie beantwortet). Bis zum 16.09.2026 fragte der
   Tausch nur „gibt es einen Eintrag?" — und nahm den Stand deshalb NIE mit.
   Gemessen an seinem Gerät: لَحْمٌ „Fleisch" (eigene Karte, Box 4, 4 richtig) wurde
   am 16.09. um 21:57:54 gegen Bayna Yadayk 1 K5 getauscht und stand danach in Box 1.
   [[vorgabewert_sieht_aus_wie_befund]] */
function hatFortschritt(id){
  const p = PROGRESS[String(id)];
  return !!p && ((Number(p.box) || 1) > 1 || Number(p.correct) > 0 || Number(p.wrong) > 0);
}

/* Den Stand einer Karte auf eine andere bringen. Gibt zurück, was geschah.
   - Ziel ohne Fortschritt: es bekommt den Stand, samt Zeitstempel der letzten
     Antwort — ein NEUER Stempel schlüge beim Abgleich auch Antworten, die er auf
     dem anderen Gerät seither gegeben hat.
   - beide mit Fortschritt (`beideVergleichen`): die höhere Box gewinnt. So bleibt
     nach Satz 1 immer der größere Fortschritt, und nach Satz 3 bekommt die
     Kapitelkarte den Stand der eigenen, wo der weiter ist. Hier ein neuer Stempel,
     sonst holte der Abgleich den kleineren Stand vom anderen Gerät zurück.
     Zusammengezählt wird nie: eine Summe behauptete Übung, die so nie stattfand.
     ⭐ „Die höhere Box gewinnt" war am 17.09.2026 MEINE Deutung seiner
     Grundregel; seit dem 22.09.2026 ist es SEINE: auf „gewinnt die mit der
     höheren Box. Passt das?" antwortete Elias „ja".
   - sonst nichts. */
function uebertrageFortschritt(von, nach, beideVergleichen){
  const quelle = PROGRESS[String(von)];
  if (!quelle || !hatFortschritt(von)) return '';
  const kopie = Object.assign({}, quelle);
  delete kopie.uebertragen;
  if (!hatFortschritt(nach)){
    PROGRESS[String(nach)] = kopie; saveProgress();
    return 'Fortschritt';
  }
  if (beideVergleichen && (Number(quelle.box) || 1) > (Number(PROGRESS[String(nach)].box) || 1)){
    kopie.ts = Date.now();
    PROGRESS[String(nach)] = kopie; saveProgress();
    return 'Fortschritt (höhere Box)';
  }
  return '';
}

/* ⛔ Die weggenommene Karte behält einen LEEREN Eintrag mit Vermerk. Löschen hilft
   nicht: der Geräteabgleich vereinigt vt_progress je Eintrag und holt den alten
   Stand vom anderen Gerät zurück (so steht لَحْمٌ mit Box 4 heute noch im Abgleich,
   obwohl die Karte gelöscht ist). Stünde der alte Stand weiter da, nähme
   holeFortschrittNach() ihn bei jedem Start wieder — auch nachdem er die
   Kapitelkarte von Hand nach Box 1 gelegt hat. Der neue Stempel sorgt dafür, dass
   der leere Eintrag beim Abgleich gewinnt; leer (0/0, Box 1) auch, damit die
   Statistik nichts doppelt zählt. `uebertragen` sagt jedem, der vt_progress liest,
   wohin der Stand gegangen ist. */
function merkeUebertragen(von, nach, alt){
  if (!alt || !((Number(alt.box) || 1) > 1 || Number(alt.correct) > 0 || Number(alt.wrong) > 0)) return;
  PROGRESS[String(von)] = { box: 1, nextReview: alt.nextReview || '', correct: 0, wrong: 0, ts: Date.now(), uebertragen: String(nach) };
  saveProgress();
}

/* ⭐ Was bei DIESEM Start getauscht wurde: eigene Karte → Karte aus dem Buch
   (23.09.2026). Nur im Arbeitsspeicher. offeneRundeFortsetzen() in js/lernen.js
   setzt eine Runde damit fort, statt die getauschte Karte still wegzulassen —
   Elias hatte „von 10 eingestellt" und bekam 8. Ältere Tausche mit Stand findet
   es über `uebertragen` in vt_progress (merkeUebertragen() oben). */
const GETAUSCHT = new Map();

/* ⭐⭐ WER WURDE GEGEN DIESE KARTE GETAUSCHT? (23.09.2026)
   Gemessen im Nachbau mit seinem Stand (KV 02:55): vorschlaegeKnapp() meldet
   لَحْمٌ „Fleisch" (46039) und كَسْلَانُ „faul" (46054) mit NULL Vorschlägen —
   seine Diagnose vom 22.09. sagte „nur EIN Vorschlag". Beide sind Buchkarten,
   die eine eigene Karte ersetzt haben; deren Eselsbrücken (mnemo und
   data/eselsbruecken-alt.js, dort z. B. unter 59e30a8a-…) hängen an der ALTEN
   Kennung, und mitgenommen wurden beim Tausch nur SEINE Notizen (NOTES).
   Die Beziehung steht an zwei Stellen: GETAUSCHT (Tausch in diesem Lauf) und
   `uebertragen` im Fortschritt des Vorgängers (Tausch in einem früheren Lauf —
   seit v574 steht die alte Karte beim Start gar nicht mehr in VOCAB_DATA).
   Rückgabe: [{ id, mnemo }] — mnemo aus VOCAB_DATA oder ABGELOESTE_MNEMO. */
function vorgaengerVon(id){
  const k = String(id);
  const raus = [];
  const gesehen = new Set();
  const nimm = von => {
    von = String(von);
    if (von === k || gesehen.has(von)) return;
    gesehen.add(von);
    const alt = (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA))
      ? VOCAB_DATA.find(x => x && String(x.id) === von) : null;
    raus.push({ id: von, mnemo: (alt && alt.mnemo)
      || (typeof ABGELOESTE_MNEMO !== 'undefined' ? ABGELOESTE_MNEMO.get(von) : '') || '' });
  };
  for (const [von, nach] of GETAUSCHT) if (String(nach) === k) nimm(von);
  if (typeof PROGRESS !== 'undefined' && PROGRESS){
    for (const von in PROGRESS){
      const p = PROGRESS[von];
      if (p && p.uebertragen != null && String(p.uebertragen) === k) nimm(von);
    }
  }
  return raus;
}

/* Der Tausch selbst. Gibt zurueck, was geschehen ist — der Aufrufer soll es
   melden koennen; ein stiller Tausch waere genau die Sorte Aenderung, die
   niemand nachvollziehen kann. */
function tauscheDublette(eigen){
  const buch = dubletteImBuch(eigen);
  if (!buch) return null;
  const von = String(eigen.id), nach = String(buch.id);

  /* 1. Erst freischalten — vor allem anderen, damit ein Abbruch danach das
        Wort nicht aus der Reichweite nimmt. */
  if (typeof setzeEinzelnFrei === 'function') setzeEinzelnFrei(nach, true, true);

  /* 2. Mitnehmen, was an der eigenen Karte haengt. Der Fortschritt nach der
        Grundregel oben (uebertrageFortschritt); alles andere nur, wo das Ziel
        leer ist — zwei Texte lassen sich nicht zu einem vereinen. */
  const mit = [];
  const altStand = PROGRESS[von] ? Object.assign({}, PROGRESS[von]) : null;
  const fortschritt = uebertrageFortschritt(von, nach, true);
  if (fortschritt) mit.push(fortschritt);
  if (typeof NOTES !== 'undefined' && NOTES && NOTES[von] && !NOTES[nach]){
    NOTES[nach] = NOTES[von]; mit.push('Eselsbruecke');
    if (typeof saveNotes === 'function') saveNotes();
  }
  if (typeof NOTIZEN !== 'undefined' && NOTIZEN && NOTIZEN[von] && !NOTIZEN[nach]){
    NOTIZEN[nach] = NOTIZEN[von]; mit.push('Notiz');
    if (typeof saveNotizen === 'function') saveNotizen();
  }
  /* ⚠️ BEKANNT hat KEINE save-Funktion — es wird an zwei Stellen direkt ueber
     LS.set(BEKANNT_SCHLUESSEL, …) geschrieben. Mein erster Entwurf rief
     `saveBekannt()` hinter einem typeof-Guard: der Eintrag waere gesetzt und
     nie gespeichert worden, und der Guard haette es lautlos verschluckt.
     [[werkzeug_ohne_aufrufer]] */
  if (typeof BEKANNT !== 'undefined' && BEKANNT && BEKANNT[von] && !BEKANNT[nach]){
    BEKANNT[nach] = BEKANNT[von]; mit.push('kenne ich schon');
    LS.set(BEKANNT_SCHLUESSEL, BEKANNT);
  }

  /* 3. Und erst jetzt die eigene weg — mit Vermerk, siehe merkeUebertragen(). */
  const weg = loeschePersonalVocab(eigen.id);
  merkeUebertragen(von, nach, altStand);
  GETAUSCHT.set(von, nach);
  return { von, nach, wort: buch.ar, mitgenommen: mit, geloescht: !!weg };
}

/* ⛔⛔ NACHHOLEN: getauscht, aber der Stand blieb zurück (16.09.2026)
   Bis v517 nahm der Tausch den Fortschritt nur in eine Karte OHNE Eintrag mit —
   und jede Buchkarte hat beim Tausch schon einen (siehe hatFortschritt). An seinem
   Gerät gemessen, beide am 16.09.2026:
     لَحْمٌ „Fleisch"   eigene Karte Box 4 (4 richtig, 1 falsch) → Bayna Yadayk 1 K5, Box 1
     كَسْلَانُ „faul"   eigene Karte Box 1 (1 falsch)           → Bayna Yadayk 1 K6, Box 1
   Die eigenen Karten sind gelöscht, ihr Stand liegt aber noch in vt_progress (der
   Abgleich hat ihn zurückgeholt). Hier wird er nachgetragen — ⛔ NUR in eine Karte
   ohne jeden Fortschritt: hat er die Kapitelkarte seither beantwortet, ist das sein
   neuerer Stand, und ein alter darf ihn nie überschreiben. Danach der Vermerk,
   damit es genau einmal geschieht.
   Die Wörter selbst kommen aus den drei Quellen seiner eigenen Karten; eine
   gelöschte steht dort weiter (vokabeln-eigene.js und die Fachbegriffe sind
   Dateien, vt_personalVocab holt der Abgleich zurück). */
function holeFortschrittNach(){
  const quellen = [].concat(
    (typeof window !== 'undefined' && window && Array.isArray(window.EIGENE_VOKABELN)) ? window.EIGENE_VOKABELN : [],
    /* ⛔ Nur bestellte Fachbegriffe (23.09.2026) — ein ruhender ist keine
       seiner Karten und vererbt deshalb auch keinen Fortschritt. */
    (typeof FACHBEGRIFF_VOKABELN !== 'undefined' && Array.isArray(FACHBEGRIFF_VOKABELN)) ? FACHBEGRIFF_VOKABELN.filter(fachbegriffBestellt) : [],
    (typeof PERSONAL_VOCAB !== 'undefined' && Array.isArray(PERSONAL_VOCAB)) ? PERSONAL_VOCAB : []);
  const nachgeholt = [];
  const gesehen = new Set();
  for (const e of quellen){
    if (!e || !e.ar || gesehen.has(String(e.id))) continue;
    gesehen.add(String(e.id));
    const von = String(e.id);
    if (!istGeloescht(von)) continue;            /* noch da: das erledigt tauscheDublette() */
    const stand = PROGRESS[von];
    if (!stand || !hatFortschritt(von)) continue;   /* auch: schon übertragen, dann ist er leer */
    const buch = dubletteImBuch(Object.assign({}, e, { chapter: 'personal' }));
    if (!buch || hatFortschritt(buch.id)) continue;
    const alt = Object.assign({}, stand);
    if (uebertrageFortschritt(von, buch.id, false)){
      merkeUebertragen(von, buch.id, alt);
      nachgeholt.push({ von, nach: String(buch.id), wort: buch.ar });
    }
  }
  return nachgeholt;
}

/* Alle selbst angelegten Wörter durchgehen. Gibt die Liste der Tausche zurück
   und meldet sie — ein stiller Tausch löscht eine Karte, ohne dass Elias es
   erfährt.

   ⚠️ Über eine KOPIE der Liste: tauscheDublette() entfernt Einträge aus
   VOCAB_DATA, und wer währenddessen über das Original läuft, überspringt
   jeden zweiten Treffer. */
function tauscheDubletten(){
  const eigene = VOCAB_DATA.filter(w => w && w.chapter === 'personal').slice();
  const getauscht = [];
  for (const w of eigene){
    const r = tauscheDublette(w);
    if (r) getauscht.push(r);
  }
  /* Erst die frischen Tausche, dann das Nachholen: ein Tausch von eben trägt schon
     seinen Vermerk und wird dort übersprungen. */
  holeFortschrittNach();
  if (getauscht.length && typeof toast === 'function'){
    const namen = getauscht.map(r => r.wort).join(', ');
    const mitStand = getauscht.some(r => r.mitgenommen.some(m => m.indexOf('Fortschritt') === 0));
    toast(getauscht.length === 1
      ? namen + ' stand doppelt — deine Karte wurde durch die aus dem Buch ersetzt'
        + (mitStand ? ', dein Stand ist mitgewandert.' : '.')
      : getauscht.length + ' Wörter standen doppelt (' + namen + ') — deine Karten wurden durch die aus dem Buch ersetzt.');
  }
  return getauscht;
}

/* ⛔⛔ ZWEI KAPITELKARTEN FÜR DASSELBE WORT (16.09.2026)
   Satz 1 und 2 der Grundregel oben: stehen zwei gleiche Wörter in Kapiteln und hat
   eine davon Fortschritt, bleibt die — die ohne Fortschritt fällt beim Start aus
   VOCAB_DATA, so wie seit v512 أَخٌ/أُخْتٌ aus Bayna Yadayk (BUCHDUBLETTEN_AUSBLENDEN
   in js/buecher.js; diese Liste bleibt, sie ist seine Einzelentscheidung von vorher).
   Gleich heißt hier: dieselbe Form wie im Tausch oben UND dieselbe Bedeutung in
   einer der beiden Richtungen — keine der Karten ist „die eigene".
   ⛔ Haben BEIDE Fortschritt oder KEINE, sagt seine Regel nichts: dann bleiben
   beide stehen, hier wird nichts geraten. Keine hat: das entscheidet sich von
   selbst, sobald er eine davon beantwortet hat. Beide haben: das zeigt
   pruefe-duplikate.js auf seiner Seite als Frage.
   ⚠️ War die ausgeblendete Karte für ihn erreichbar, die bleibende aber nicht (ihr
   Kapitel ist nicht gewählt), wird die bleibende einzeln freigeschaltet — sonst
   nähme die Regel ihm das Wort, statt es zu vereinheitlichen (dieselbe Auflage wie
   beim Tausch, 07.09.2026).
   Gemessen am 16.09.2026 an seiner Auswahl (Madina 1 und Bayna Yadayk 1, beide ganz
   geladen): 0 Paare. Mit dem Quran-Buch wären es viele (بَيْتٌ, كِتَابٌ, رَجُلٌ …).
   Nach der Form vorsortiert, nicht jede mit jeder: mit allen Büchern sind es über
   4000 Karten. */
function blendeKapitelDublettenAus(){
  const gruppen = new Map();
  for (const w of VOCAB_DATA){
    if (!w || !w.ar || w.chapter === 'personal') continue;
    if (typeof istPluralKarte === 'function' && (istPluralKarte(w.id) || String(w.id).endsWith('#du') || String(w.id).endsWith('#pr'))) continue;
    const k = dubForm(dubOhneArtikel(w.ar), false);
    if (!k) continue;
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(w);
  }
  const gleichesWort = (a, b) => {
    const endung = a.type === 'particle' || b.type === 'particle';
    const artikel = !endung && a.type !== 'verb' && b.type !== 'verb';
    return dubGleich(a.ar, b.ar, endung, artikel) && (dubBedeutungGleich(a, b) || dubBedeutungGleich(b, a));
  };
  const weg = new Set();
  const bericht = [];
  for (const g of gruppen.values()){
    if (g.length < 2) continue;
    for (const w of g){
      if (hatFortschritt(w.id)) continue;
      const bleibt = g.find(v => String(v.id) !== String(w.id) && hatFortschritt(v.id) && gleichesWort(v, w));
      if (!bleibt) continue;
      if (typeof istBekannt === 'function' && istBekannt(w) && !istBekannt(bleibt) && typeof setzeEinzelnFrei === 'function')
        setzeEinzelnFrei(String(bleibt.id), true, true);
      weg.add(String(w.id));
      bericht.push({ weg: String(w.id), bleibt: String(bleibt.id), wort: bleibt.ar });
    }
  }
  if (weg.size) for (let i = VOCAB_DATA.length - 1; i >= 0; i--) if (weg.has(String(VOCAB_DATA[i].id))) VOCAB_DATA.splice(i, 1);
  return bericht;
}

function loeschePersonalVocab(id){
  const w = VOCAB_DATA.find(x => x.id === id);
  /* ⭐ Seit 18.11.2026 JEDE Karte außer Mehrzahlkarten. Elias: „ich möchte die
     vokabelkarten auch löschen können anstatt nur bearbeiten. füge auch einen löschen
     knopf hinzu" und „Ja, Arabisch auch". Buchkarten bleiben über vt_geloescht draußen
     (einhaengen() und einzelneAusAnderenBuechern() in js/buecher.js). Hier stand
     `w.chapter !== 'personal'`. */
  if (!w || w.istPlural || w.istDual || w.istGegenwart) return false;

  /* ⚠️ Seit C8 (18.08.2026) stehen unter 'personal' ZWEI Herkuenfte: was Elias
     hier im Trainer angelegt hat (PERSONAL_VOCAB im Geraetespeicher) und was er
     sich auf arabicroots eingetragen hat (data/vokabeln-eigene.js, erkennbar an
     `source:'personal_vocabulary'`). Nur das Erste laesst sich wirklich
     loeschen; das Zweite kommt aus einer Datei und wird - wie die Fachbegriffe -
     ausgeblendet.

     Ohne diese Unterscheidung waere das Loeschen eines arabicroots-Wortes eine
     Scheinfunktion: es verschwaende aus der Liste und stuende beim naechsten
     Start wieder da. Genau diese Art Fehler faellt niemandem auf, weil sie im
     Moment des Klickens richtig aussieht. */
  /* ⛔⛔ ZWEI FEHLER, BEIDE AM 07.09.2026 GEMESSEN — hier stand:

         const ausDatei = w.source === 'personal_vocabulary';
         if (w.chapter === 'personal' && !ausDatei) { … } else { GELOESCHT … }

     1. `source` RAET die Herkunft. Die fuenfzehn Fachbegriffe tragen
        `chapter:'personal'`, aber KEIN `source` — sie liefen also in den
        ersten Zweig, der sie aus PERSONAL_VOCAB filtert, wo sie nie standen.
        Ergebnis: nichts entfernt, nichts vermerkt, und beim naechsten Start
        stand das Wort wieder da. Der Kommentar darueber nannte die
        Fachbegriffe sogar — die Bedingung fragte sie nur nicht ab.
        [[kennzeichen_mit_zwei_ursachen]]

     2. Die Loeschung stand NUR als Abwesenheit in der Liste. Der
        Geraeteabgleich vereinigt vt_personalVocab je Eintrag — das andere
        Geraet kennt das Wort noch und bringt es zurueck.

     Deshalb jetzt: die Herkunft MESSEN (steht es wirklich in PERSONAL_VOCAB?)
     und den Vermerk IMMER setzen. Er ist auch fuer ein Wort aus dem
     Geraetespeicher richtig — vt_geloescht wird je Eintrag zusammengefuehrt
     (js/sync.js:411) und ueberlebt damit, was die Liste selbst nicht ueberlebt.
     [[leere_liste_ist_keine_messung]] */
  const imSpeicher = PERSONAL_VOCAB.some(x => String(x && x.id) === String(id));
  if (imSpeicher){
    PERSONAL_VOCAB = PERSONAL_VOCAB.filter(x => String(x.id) !== String(id));
    savePersonalVocab();
  }
  GELOESCHT[id] = { an: true, zeit: Date.now() };
  LS.set(GELOESCHT_SCHLUESSEL, GELOESCHT);

  const i = VOCAB_DATA.findIndex(x => x.id === id);
  if (i >= 0) VOCAB_DATA.splice(i, 1);

  delete PROGRESS[id];
  saveProgress();

  if (typeof NOTES !== 'undefined' && NOTES && NOTES[id] !== undefined){
    delete NOTES[id];
    if (typeof saveNotes === 'function') saveNotes();
  }
  if (typeof NOTIZEN !== 'undefined' && NOTIZEN && NOTIZEN[id] !== undefined){
    delete NOTIZEN[id];
    if (typeof saveNotizen === 'function') saveNotizen();
  }
  if (typeof BEKANNT !== 'undefined' && BEKANNT && BEKANNT[id] !== undefined){
    delete BEKANNT[id];
    LS.set(BEKANNT_SCHLUESSEL, BEKANNT);
  }
  if (typeof VORSCHLAG_WAHL !== 'undefined' && VORSCHLAG_WAHL && VORSCHLAG_WAHL[id] !== undefined){
    delete VORSCHLAG_WAHL[id];
    LS.set(VORSCHLAG_SCHLUESSEL, VORSCHLAG_WAHL);
  }
  if (typeof CUSTOM_CATS !== 'undefined' && Array.isArray(CUSTOM_CATS)){
    let beruehrt = false;
    CUSTOM_CATS.forEach(c => {
      const vorher = c.wordIds.length;
      c.wordIds = c.wordIds.filter(x => x !== id);
      if (c.wordIds.length !== vorher) beruehrt = true;
    });
    if (beruehrt && typeof saveCustomCats === 'function') saveCustomCats();
  }
  return true;
}

/* ---------- Vokabeln bearbeiten (Elias, 18.08.2026) ----------

   „ich will auch die vokabeln bearbeiten können, alle."

   ⭐ Zwei verschiedene Wege, und der Unterschied ist wichtig:

   - EIGENE Vokabeln stehen in `vt_personalVocab` und werden dort direkt
     geaendert. Sie gehoeren ihm, es gibt keine zweite Fassung.
   - BUCHVOKABELN kommen aus dem arabicroots-Abzug. Sie direkt zu aendern waere
     wirkungslos: `hole-vokabeln.mjs` schreibt vocab-data.js beim naechsten Lauf
     neu, und die Aenderung waere stillschweigend weg. Deshalb liegt seine
     Fassung DANEBEN, in `vt_wortAenderungen`, und wird beim Start darueber
     gelegt. Der Abzug bleibt der Abzug, seine Korrektur bleibt seine.

   Das ist dieselbe Trennung wie bei den Eselsbruecken: sein Text schlaegt den
   vorgeschlagenen, ohne ihn zu ueberschreiben. */
const AENDERUNGS_SCHLUESSEL = 'vt_wortAenderungen';
let WORT_AENDERUNGEN = LS.get(AENDERUNGS_SCHLUESSEL, {});
if (!WORT_AENDERUNGEN || typeof WORT_AENDERUNGEN !== 'object' || Array.isArray(WORT_AENDERUNGEN)) WORT_AENDERUNGEN = {};

/* Welche Felder er ueberhaupt anfassen darf. Bewusst eine feste Liste und kein
   Object.assign: sonst koennte ein alter oder kaputter Eintrag `id`, `chapter`
   oder `book` ueberschreiben und das Wort aus jeder Auswahl fallen lassen. */
const AENDERBAR = ['ar','de','sentAr','sentDe','pl','root','type'];

/* ⭐ WAS EINER MEHRZAHLKARTE SELBST GEHÖRT (20.10.2026).
   Elias um 02:24: „außerdem will ich auch direkt die pluralkarten bearbeiten können jedoch
   finde ich es gut das wenn ich eine karte in der bedeutung ändere das sich dann auch plural
   ändert also das die zusammenhängen".
   Nur diese drei Felder speichert eine Mehrzahlkarte unter ihrer eigenen Id. Alles andere
   leitet bauePluralKarte() bei jedem Start aus der Einzahl ab: die arabische Form IST das Feld
   `pl` der Einzahl (speicherePluralKartenAenderung() schreibt eine Änderung deshalb dorthin),
   Wurzel und Wortart sind die der Einzahl. MEINE Aufteilung (Claude), ihm im Bericht gesagt.
   Bewacht von werkzeuge/pruefe-bearbeiten.mjs (Teil „Mehrzahlkarte"). */
const MEHRZAHL_EIGENE = ['de', 'sentAr', 'sentDe'];

/* ⛔⛔ `type` kam am 20.08.2026 dazu, und zwar als BEHOBENER FEHLER, nicht als
   neue Funktion. Am Vortag entstand die Wortart-Auswahl im Bearbeitungsformular
   (`wkType` in js/kategorien.js); sie reichte `type` an speichereWortAenderung()
   weiter, aber die Liste hier kannte es nicht — also fiel der Wert still durch
   den Filter. Die App meldete „Gespeichert", der Speicher enthielt sechs Felder
   ohne `type`, und die Wortart blieb, was sie war.

   Im Browser gemessen: nach speichereWortAenderung(..., {type:'adjective'}) war
   `typeGewirkt: false`, während dieselbe Prüfung für `pl` `true` ergab — die
   Gegenprobe, dass nicht der Testaufbau schuld war.
   [[erfolgsmeldung_ohne_wirkung]]

   ⚠️ Anders als die sechs Textfelder ist `type` ein SCHLÜSSEL: ein erfundener
   Wert ließe das Wort aus jeder Kategorie und jeder Übung fallen. Deshalb
   unten die Prüfung gegen WORTARTEN — genau die Werte, die die Auswahl
   anbietet. */
const WORTARTEN = ['noun','verb','adjective','particle','adverb','expression','vocab','other'];

/* ⭐ Was VOR seiner Korrektur dastand — je Wort und Feld, einmal beim Laden
   gemerkt. Ohne das ist der Vorher-Wert unwiederbringlich: die Buchdateien
   führen `sentAr` und `sentDe` gar nicht, und `VOCAB_DATA` ist nach der
   nächsten Zeile bereits überschrieben.

   Gebraucht wird es für den Wartungs-Export in js/einstellungen.js: dort soll
   stehen, was er GEÄNDERT hat, nicht alle sieben Felder. Am 20.08.2026 zeigte
   der erste Entwurf bei jeder Korrektur auch Satz und Übersetzung mit, weil
   der Vergleichswert fehlte. [[eingefrorenes_feld_ist_kein_zustand]] */
const WORT_ORIGINAL = {};

function wendeWortAenderungenAn(){
  Object.keys(WORT_AENDERUNGEN).forEach(id => {
    /* Eine Mehrzahlkarte bekommt ihre Änderungen erst unten, NACH allen Einzahlen: ihre
       abgeleiteten Felder hängen an der schon geänderten Einzahl (20.10.2026). */
    if (istPluralKarte(id) || String(id).endsWith('#pr')) return;
    const w = VOCAB_DATA.find(x => x.id === id);
    if (!w) return;
    const a = WORT_AENDERUNGEN[id];
    if (!a || typeof a !== 'object' || a.verworfen) return;   /* zurückgesetzt, siehe verwirfWortAenderung() */
    AENDERBAR.forEach(f => {
      if (typeof a[f] !== 'string') return;
      /* ⭐ Ein leer gespeichertes Feld verdeckt nur, was er absichtlich geleert hat
         (`leerGewollt`, siehe speichereWortAenderung()). Sonst bleibt, was die Daten haben —
         so bekam „Zeit- oder Ortsangabe" ihren Satz zurück (26.10.2026). */
      if (a[f] === '' && !(Array.isArray(a.leerGewollt) && a.leerGewollt.includes(f))
          && String(w[f] == null ? '' : w[f]).trim() !== '') return;
      /* Nur beim ERSTEN Mal sichern — ein zweiter Lauf würde sonst den bereits
         geänderten Wert als Original festschreiben. */
      if (!WORT_ORIGINAL[id]) WORT_ORIGINAL[id] = {};
      if (!(f in WORT_ORIGINAL[id])) WORT_ORIGINAL[id][f] = w[f];
      w[f] = a[f];
    });
  });
  /* Jetzt die Mehrzahlkarten: neu ableiten aus den geänderten Einzahlen, dann seine eigenen
     Felder darauf. So stimmen sie auch nach einem Geräteabgleich sofort, nicht erst nach dem
     nächsten Start. `typeof`: Prüfstände schneiden diese Funktion allein aus dem Quelltext. */
  if (typeof wendePluralAenderungenAn === 'function') wendePluralAenderungenAn();
}

function speichereWortAenderung(id, felder){
  /* Eine Mehrzahlkarte speichert anders: ihre arabische Form gehört der Einzahl (20.10.2026). */
  if (istPluralKarte(id)) return speicherePluralKartenAenderung(id, felder);
  /* Eine Dualkarte wird aus der Einzahl gebaut und nicht selbst gespeichert (20.11.2026). */
  if (String(id).endsWith('#du') || String(id).endsWith('#pr')) return false;
  const w = VOCAB_DATA.find(x => x.id === id);
  if (!w) return false;
  const sauber = {};
  AENDERBAR.forEach(f => { if (typeof felder[f] === 'string') sauber[f] = felder[f].trim(); });
  if (!sauber.ar || !sauber.de) return false;      /* ohne die beiden ist es keine Vokabel */
  /* ⛔ Eine unbekannte Wortart wird VERWORFEN, nicht gespeichert: sie ließe das
     Wort aus jeder Kategorie und jeder Übung fallen, und niemand würde es
     melden. Der bisherige Wert bleibt dann stehen — das ist der harmlosere
     der beiden Fehler. */
  if (sauber.type !== undefined && !WORTARTEN.includes(sauber.type)) delete sauber.type;

  /* ⭐⭐ LEER HEISST NICHT „GELÖSCHT" (26.10.2026).
     Elias auf meinen Befund, dass „Zeit- oder Ortsangabe" (gram-zarf) keinen Beispielsatz
     zeigt: „Ja, die zwei Karten sollen ihren Beispielsatz wieder zeigen." (Die zweite, die
     Adjektiv-Karte gram-nat, steht in seiner App gar nicht: dort steht die Buchkarte 50428
     mit Satz — mein Irrtum, im eigenen Edge nachgemessen.)
     Das Formular schickt immer alle Felder mit (Kommentar weiter unten). Am 19.08.2026 hat er
     an gram-zarf nur das Tanwin ergänzt (werkzeuge/pruefe-eigene-vorrang.mjs), die damals
     leeren Satzfelder kamen als '' mit. Der Satz kam erst am 20.08. (v248), und
     wendeWortAenderungenAn() hielt das '' für seinen Willen.
     Darum wird ein leeres Feld nur gespeichert, wenn VORHER etwas darin stand: dann hat er
     es wirklich geleert, und `leerGewollt` hält das fest. Ein Feld, das schon leer war,
     bleibt draußen. Gemessen an seinem Stand (26.10.2026): 14 Bearbeitungen, 18 leere
     Felder, nur zwei davon verdeckten etwas — beide Satzfelder von gram-zarf.
     MEINE Bauart, nicht seine Vorgabe. Bewacht von test-leer-gewollt.mjs. */
  const geleert = AENDERBAR.filter(f => sauber[f] === '' && String(w[f] == null ? '' : w[f]).trim() !== '');
  AENDERBAR.forEach(f => { if (sauber[f] === '' && !geleert.includes(f)) delete sauber[f]; });

  /* ⛔⛔ JEDE ÄNDERUNG GEHT NACH vt_wortAenderungen — AUCH BEI DEN EIGENEN (24.09.2026)

     Elias um 04:46, mit dem Bild von صِفْرٌ „Null (0)": „ich wollte die klammer
     und zahl 0 entfernen und habs bearbeitet, hab dann neu geladen die app und
     es ist wieder da. meine bearbeitungen werden scheinbar nicht gespeichert
     oder so. das ist auch nicht zum ersten mal so. das sollst du fixen"

     Hier stand: `if (w.chapter === 'personal')` → NUR in PERSONAL_VOCAB, und nur,
     wenn das Wort dort steht. `chapter:'personal'` haben aber DREI Herkünfte,
     und nur eine davon steht in PERSONAL_VOCAB (in der App angelegt, `p_…`).
     Seine arabicroots-Eigenliste in vocab-data.js (dort steht „Null") und alle
     Fachbegriffe (seit dem 20.08.2026 ebenfalls 'personal') liefen in einen
     Zweig, der NICHTS schrieb: die Karte zeigte den neuen Text, der Toast sagte
     „Gespeichert", und der nächste Start brachte den alten zurück.
     [[erfolgsmeldung_ohne_wirkung]] [[kennzeichen_mit_zwei_ursachen]]

     Und selbst für die `p_…`-Wörter reichte die Liste allein nicht, zwei Wege:
     - data/feld-ausnahmen.js legt beim Start nachgeschlagene Werte auf LEERE
       oder von ihm BESTRITTENE Felder (bei zehn seiner Wörter die Wortart) —
       danach wendet diese Datei seine eigenen Änderungen an. Die lagen für
       `p_…` aber nicht in vt_wortAenderungen, also gewann die Nachtragung.
     - Der Geräteabgleich vereinigt vt_personalVocab je Eintrag, und bei
       gleicher Id bleibt die Fassung des EIGENEN Geräts (js/sync.js). Eine
       Änderung am Handy kam am Tablet nie an.
     vt_wortAenderungen hat beides nicht: angewandt NACH den Nachtragungen
     (hier und in js/buecher.js), abgeglichen je Wort, der jüngere Stand gewinnt.

     Gemessen im Nachbau mit seinem Gerätestand (KV 24.09., 04:47): je Herkunft
     ein Wort, alle sieben Felder geändert, neu geladen — vorher 15 von 35
     Feldern verloren (Null 7/7, Zeit- oder Ortsangabe 7/7, das `p_`-Wort die
     Wortart). Geprüft von werkzeuge/pruefe-bearbeiten.mjs.

     ⚠️ Die Herkunft wird GEMESSEN (steht die Id in PERSONAL_VOCAB?), nicht aus
     `chapter` geraten — dieselbe Lehre wie in loeschePersonalVocab(). Das
     `p_`-Wort bekommt die Änderung zusätzlich an sich selbst: vt_personalVocab
     bleibt so die Fassung, die er sieht, auch für alles, was die Liste direkt
     liest (Dubletten, Abgleich). */
  const eigen = PERSONAL_VOCAB.find(x => String(x && x.id) === String(id));
  if (eigen){
    AENDERBAR.forEach(f => { if (sauber[f] !== undefined) eigen[f] = sauber[f]; });
    savePersonalVocab();
  }
  /* Ein Vermerk „zurückgesetzt" (siehe verwirfWortAenderung) wird nicht
     fortgeschrieben: die neue Änderung beginnt neu. */
  const bisher = (WORT_AENDERUNGEN[id] && !WORT_AENDERUNGEN[id].verworfen) ? WORT_AENDERUNGEN[id] : {};
  /* Was er absichtlich leer will: das schon Vermerkte ohne die Felder, die er jetzt wieder
     füllt, dazu die gerade geleerten (siehe oben). */
  const schonLeer = Array.isArray(bisher.leerGewollt) ? bisher.leerGewollt : [];
  const leerGewollt = schonLeer.filter(f => !(typeof sauber[f] === 'string' && sauber[f] !== ''))
    .concat(geleert.filter(f => !schonLeer.includes(f)));
  if (leerGewollt.length || schonLeer.length) sauber.leerGewollt = leerGewollt;
  WORT_AENDERUNGEN[id] = Object.assign({}, bisher, sauber, { zeit: Date.now() });
  /* ⭐ Ändert sich die BEDEUTUNG der Einzahl, folgt ihr die Mehrzahlkarte wieder, auch wenn er
     dort vorher eine eigene Bedeutung eingetragen hatte (sein Satz von 02:24 bei MEHRZAHL_EIGENE).
     Verglichen wird mit dem, was gerade dasteht: das Formular schickt immer alle Felder mit, und
     eine Änderung nur am Satz darf seine Mehrzahl-Bedeutung nicht wegwerfen. */
  if (sauber.de !== undefined && sauber.de.normalize('NFC') !== String(w.de || '').trim().normalize('NFC')) mehrzahlBedeutungFreigeben(id);
  LS.set(AENDERUNGS_SCHLUESSEL, WORT_AENDERUNGEN);
  /* Auch hier den Vorher-Wert sichern, bevor überschrieben wird — sonst kennt
     der Export nur die Originale der Änderungen, die beim Laden schon dastanden. */
  AENDERBAR.forEach(f => {
    if (sauber[f] === undefined) return;
    if (!WORT_ORIGINAL[id]) WORT_ORIGINAL[id] = {};
    if (!(f in WORT_ORIGINAL[id])) WORT_ORIGINAL[id][f] = w[f];
    w[f] = sauber[f];
  });
  pluralKarteNachziehen(id);
  return true;
}

/* ⛔ DIE MEHRZAHL-KARTE FOLGT IHREM WORT, AUCH SOFORT (20.10.2026).
   Elias um 00:22, mit dem Bild von ustāḏ (Bayna Yadayk 1, Kap. 11): „ich habe das
   von lehrer in professor geändert, ändere den plural auch".
   Beim Start stimmte es schon: js/buecher.js baut mit wendePluralKartenAn() alle
   Mehrzahl-Karten NACH seinen Änderungen neu. Im laufenden Betrieb änderte
   speichereWortAenderung() aber nur das Wort selbst. Im Nachbau mit seinem
   Gerätestand gemessen: Einzahl „Professor PROBE", die Mehrzahl-Karte blieb bei
   „Professor (Plural)" stehen, bis die App neu startete.
   Übernommen wird, was bauePluralKarte() aus dem Wort ableitet. Danach kommen die
   Felder darauf, die er an der Mehrzahl-Karte selbst geändert hat (MEHRZAHL_EIGENE),
   denn seine eigene Änderung gewinnt. Eine NEUE Mehrzahl (vorher kein `pl`) bekommt
   ihre Karte erst beim nächsten Start, zusammen mit ihrem Fortschrittseintrag.
   ⛔ Seit 20.10.2026 (Mehrzahlkarten bearbeiten) SETZT die Funktion seine Felder, statt sie
   nur stehen zu lassen. Beim Start baut js/buecher.js die Karten frisch und ohne sie; was
   nur „stehen bleiben" sollte, war dann weg. Im eigenen Edge gemessen: Änderung an der
   Mehrzahlkarte gespeichert („PROBE-MEHRZAHL (Plural)"), nach dem Neustart stand wieder
   „Felder (Plural)" da. Darum ruft wendePluralAenderungenAn() sie für alle Karten.
   `nachId` (Map Id → Wort) ist freiwillig: dort reicht wendePluralAenderungenAn() sie
   durch, damit der Start nicht je Karte zweimal die ganze Liste durchsucht.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
function pluralKarteNachziehen(id, nachId){
  const suche = x => nachId ? nachId.get(String(x)) : VOCAB_DATA.find(v => String(v.id) === String(x));
  const w = suche(id), pk = suche(String(id) + PLURAL_MARKE);
  if (!w || !pk) return false;
  const neu = bauePluralKarte(w);
  if (!neu) return false;
  ['ar', 'type', 'root', 'sgAr'].forEach(f => { pk[f] = neu[f]; });
  const eigene = hatWortAenderung(pk.id) ? WORT_AENDERUNGEN[pk.id] : {};
  MEHRZAHL_EIGENE.forEach(f => {
    const selbst = typeof eigene[f] === 'string';
    /* Das „Original" einer Mehrzahlkarte ist, was sich aus der Einzahl ergibt, und das ändert
       sich mit ihr: darum jedes Mal neu. Gebraucht vom Wartungs-Export (js/einstellungen.js).
       `typeof`: in Prüfständen, die diese Funktion allein schneiden, gibt es WORT_ORIGINAL nicht. */
    if (selbst && typeof WORT_ORIGINAL === 'object' && WORT_ORIGINAL){
      if (!WORT_ORIGINAL[pk.id]) WORT_ORIGINAL[pk.id] = {};
      WORT_ORIGINAL[pk.id][f] = neu[f] || '';
    }
    if (selbst) pk[f] = eigene[f];
    else if (neu[f] !== undefined) pk[f] = neu[f];
    /* Ohne seinen eigenen hat eine Mehrzahlkarte keinen Beispielsatz (Kommentar bei PLURAL_MARKE). */
    else delete pk[f];
  });
  return true;
}

/* Alle Mehrzahlkarten aus ihren Einzahlen nachziehen, mit seinen eigenen Feldern darauf
   (20.10.2026). Aufrufer: wendeWortAenderungenAn() (Start und Geräteabgleich) und js/buecher.js
   direkt NACH wendePluralKartenAn(), das die Karten frisch und ohne seine Felder baut. Bewacht
   von validate.js (Startlauf-Nachträge) und werkzeuge/pruefe-bearbeiten.mjs. */
function wendePluralAenderungenAn(){
  const nachId = new Map(VOCAB_DATA.map(w => [String(w.id), w]));
  let n = 0;
  VOCAB_DATA.forEach(pk => {
    if (istPluralKarte(pk.id) && pk.plVon !== undefined && pluralKarteNachziehen(pk.plVon, nachId)) n++;
  });
  return n;
}

/* ⭐ EINE MEHRZAHLKARTE BEARBEITEN (20.10.2026). Sein Satz von 02:24 steht bei MEHRZAHL_EIGENE.
   Bis dahin hatte ihre Infokarte nur „Zur Grundvokabel", und eine Änderung wäre beim nächsten
   Start verloren gewesen (pluralKarteNachziehen()).
   - Die ARABISCHE Form ist das Feld `pl` der Einzahl. Eine Änderung hier geht dorthin, damit
     beide Karten dieselbe Mehrzahl zeigen: das Kästchen „Plural" auf der Einzahl und die
     Mehrzahlkarte selbst.
   - Bedeutung und Beispielsatz speichert die Mehrzahlkarte selbst, aber NUR, was sich von dem
     unterscheidet, was sich aus der Einzahl ergibt. Das Formular schickt immer alle Felder mit;
     sonst hinge nach einer bloßen Satzänderung auch die Bedeutung fest, und eine spätere
     Korrektur im Verzeichnis (data/de-mehrzahl.js) käme bei dieser Karte nie mehr an.
   - Was er leert oder auf den abgeleiteten Wert zurückstellt, fällt aus seinem Eintrag. Bleibt
     nichts, wird daraus ein Vermerk „zurückgesetzt" mit Zeit (Abgleich, siehe
     verwirfWortAenderung()). */
function speicherePluralKartenAenderung(id, felder){
  const pk = VOCAB_DATA.find(x => x.id === id);
  const sg = pk ? VOCAB_DATA.find(x => String(x.id) === String(pk.plVon)) : null;
  if (!pk || !sg) return false;
  const text = f => typeof felder[f] === 'string' ? felder[f].trim() : undefined;
  const ar = text('ar'), de = text('de');
  if (!ar || !de) return false;      /* ohne die beiden ist es keine Vokabel */
  const gleich = (a, b) => String(a == null ? '' : a).trim().normalize('NFC') === String(b == null ? '' : b).trim().normalize('NFC');
  if (!gleich(ar, sg.pl) && !speichereWortAenderung(sg.id, { ar: sg.ar, de: sg.de, pl: ar })) return false;
  const abgeleitet = bauePluralKarte(sg) || {};
  const bisher = hatWortAenderung(id) ? WORT_AENDERUNGEN[id] : {};
  const eigen = {};
  MEHRZAHL_EIGENE.forEach(f => {
    const v = f === 'de' ? de : text(f);
    /* Nicht mitgeschickt: dann bleibt, was er schon hatte. */
    if (v === undefined){ if (typeof bisher[f] === 'string') eigen[f] = bisher[f]; return; }
    if (v && !gleich(v, abgeleitet[f])) eigen[f] = v;
  });
  const jetzt = Date.now();
  if (Object.keys(eigen).length) WORT_AENDERUNGEN[id] = Object.assign(eigen, { zeit: jetzt });
  else if (hatWortAenderung(id)) WORT_AENDERUNGEN[id] = { verworfen: true, zeit: jetzt };
  LS.set(AENDERUNGS_SCHLUESSEL, WORT_AENDERUNGEN);
  pluralKarteNachziehen(sg.id);
  return true;
}

/* Seine eigene Bedeutung an der Mehrzahlkarte fällt weg, wenn sich die Bedeutung der Einzahl
   ändert; der Beispielsatz bleibt (Aufrufer: speichereWortAenderung(), verwirfWortAenderung()).
   Schreibt nur WORT_AENDERUNGEN; speichern und nachziehen tut der Aufrufer. */
function mehrzahlBedeutungFreigeben(sgId){
  const pkId = String(sgId) + PLURAL_MARKE;
  if (!hatWortAenderung(pkId) || typeof WORT_AENDERUNGEN[pkId].de !== 'string') return false;
  const rest = {};
  MEHRZAHL_EIGENE.forEach(f => { if (f !== 'de' && typeof WORT_AENDERUNGEN[pkId][f] === 'string') rest[f] = WORT_AENDERUNGEN[pkId][f]; });
  const jetzt = Date.now();
  WORT_AENDERUNGEN[pkId] = Object.keys(rest).length ? Object.assign(rest, { zeit: jetzt }) : { verworfen: true, zeit: jetzt };
  return true;
}

/* Hat er dieses Wort selbst geändert? Ein Vermerk „zurückgesetzt" zählt nicht:
   er trägt kein einziges Feld. Bei einer Mehrzahlkarte zählen nur ihre eigenen Felder. */
function hatWortAenderung(id){
  const a = WORT_AENDERUNGEN[id];
  const felder = istPluralKarte(id) ? MEHRZAHL_EIGENE : AENDERBAR;
  return !!(a && typeof a === 'object' && !a.verworfen && felder.some(f => typeof a[f] === 'string'));
}

/* Zurueck auf das Original - bei allem, dessen Original in einer Datei steht
   (Buch, arabicroots-Eigenliste, Fachbegriff). Ohne diesen Weg waere jede
   Korrektur eine Einbahnstrasse, derselbe Fehler wie beim „Kenne ich
   schon"-Knopf ohne seine Liste in den Einstellungen.

   ⛔⛔ ALS VERMERK MIT ZEIT, NICHT ALS LÖSCHEN (24.09.2026). Hier stand
   `delete WORT_AENDERUNGEN[id]`. Der Abgleich führt vt_wortAenderungen je Wort
   zusammen, und ein Eintrag, den nur das ANDERE Gerät noch hat, kommt dabei
   zurück — das Zurücksetzen am Handy hätte das Tablet beim nächsten Abgleich
   rückgängig gemacht. Eine Rücknahme ist ein fehlender Eintrag und verliert
   jeden „der neuere gewinnt"-Vergleich; mit Zeitpunkt gewinnt sie ihn.
   Dieselbe Bauform wie vt_bekannt und vt_geloescht. [[ausfall_ist_unsichtbar_gebaut]] */
function verwirfWortAenderung(id){
  if (!hatWortAenderung(id)) return false;
  const vorher = WORT_AENDERUNGEN[id];
  WORT_AENDERUNGEN[id] = { verworfen: true, zeit: Date.now() };
  /* Geht dabei die BEDEUTUNG einer Einzahl auf ihr Original zurück, folgt die Mehrzahlkarte
     wie beim Ändern (speichereWortAenderung(), 20.10.2026). */
  const original = WORT_ORIGINAL[id];
  if (!istPluralKarte(id) && typeof vorher.de === 'string' && original && 'de' in original
      && String(original.de || '').trim() !== vorher.de.trim()) mehrzahlBedeutungFreigeben(id);
  LS.set(AENDERUNGS_SCHLUESSEL, WORT_AENDERUNGEN);
  /* Eine Mehrzahlkarte zeigt sofort wieder, was sich aus der Einzahl ergibt; eine Einzahl
     selbst erst nach dem nächsten Start (Hinweis im Toast in js/kategorien.js). */
  pluralKarteNachziehen(istPluralKarte(id) ? id.slice(0, -PLURAL_MARKE.length) : id);
  return true;
}

/* ⚠️ Hier und nicht oben bei den Fachbegriffen: `WORT_AENDERUNGEN` ist ein
   `let` und liegt bis zu seiner Zeile in der zeitlichen Totzone - ein Aufruf
   davor stuerzte mit ReferenceError ab. Es genuegt, dass es VOR initProgress()
   steht (Zeile ~447), und das tut es. */
/* ⭐ ERST die nachgetragenen Werte aus data/feld-ausnahmen.js, DANN seine
   eigenen Änderungen. Die Reihenfolge entscheidet: was er selbst eingetippt
   hat, muss eine Nachtragung überschreiben können, nie umgekehrt. */
if (typeof wendeFeldErgaenzungenAn === 'function') wendeFeldErgaenzungenAn(VOCAB_DATA);
wendeWortAenderungenAn();

/* ---------- „Kenne ich schon" (17.08.2026) ----------

   Elias: „so sachen wie ja auf arabisch oder nein oder imam oder sowas was
   irgendwie selbstverständlich oder auch sehr einfach oder mit grundwissen ist
   brauche ich nicht wie moschee oder ja oder sowas halt."

   ⛔ Die Auswahl trifft ER. Hier steht bewusst KEINE Liste „zu leichter"
   Woerter von mir - was fuer ihn selbstverstaendlich ist, waere fuer einen
   anderen Lerner neu, und andersherum. Der Knopf auf der Lernkarte ist der
   einzige Weg hinein, die Liste in den Einstellungen der einzige hinaus.

   ⭐ Warum ein Zeitstempel je Wort und nicht einfach eine Id-Liste: Beim
   Geraeteabgleich muss auch das ZURUECKNEHMEN ankommen. Bei zwei nackten
   Listen waere die Vereinigung das Naheliegende - und die holt ein
   zurueckgenommenes Wort vom anderen Geraet sofort wieder herein, ohne dass
   irgendwo ein Fehler auftraete. Mit `{an:false, zeit:…}` bleibt die Ruecknahme
   eine Tatsache mit Datum, und die spaetere Entscheidung gewinnt. */
const BEKANNT_SCHLUESSEL = 'vt_bekannt';
let BEKANNT = LS.get(BEKANNT_SCHLUESSEL, {});
if (!BEKANNT || typeof BEKANNT !== 'object' || Array.isArray(BEKANNT)) BEKANNT = {};

function kennErSchon(w){
  if (!w) return false;
  const e = BEKANNT[w.id];
  return !!(e && e.an);
}

function setzeKennErSchon(id, an){
  BEKANNT[id] = { an: !!an, zeit: Date.now() };
  LS.set(BEKANNT_SCHLUESSEL, BEKANNT);
}

/* ---------- EINZELN FREIGESCHALTETE WÖRTER (20.08.2026) ----------
   Das Gegenstück zu „Kenne ich schon": dort nimmt er ein Wort aus dem Vorrat
   heraus, hier holt er eines hinein, das seine Kapitelgrenze noch gar nicht
   freigibt. Sein Beispiel: نَعْت (Adjektiv) und die Personalpronomen stehen im
   Buch erst in Kapitel 24, sein Lehrer benutzt sie aber jetzt schon.

   ⚠️ Dieselbe Form wie BEKANNT — `{an, zeit}` statt einer nackten Id-Liste,
   und aus demselben Grund: beim Geräteabgleich muss auch das ZURÜCKNEHMEN
   ankommen. Zwei nackte Listen würden vereinigt, und das Gerät, auf dem er ein
   Wort wieder zugemacht hat, bekäme es vom anderen still zurück.

   ⛔ Es wird KEIN Kapitel angefasst. Wer das ganze Kapitel will, hakt es in
   den Kategorien an; hier geht es ausdrücklich um einzelne Wörter. */
const EINZELN_SCHLUESSEL = 'vt_einzeln_frei';
let EINZELN = LS.get(EINZELN_SCHLUESSEL, {});
if (!EINZELN || typeof EINZELN !== 'object' || Array.isArray(EINZELN)) EINZELN = {};

/* ⭐ AUF SEINEN WUNSCH FREIGESCHALTET (16.09.2026). Elias ging seine
   Musterlösung (Grammatikabfrage Madina 1) durch und fragte bei jeder Wortliste:
   „hab ich die auch schon als karteikarten die mich abfragen? das sind auch
   wichtige vokabeln" — und zu den Hinweiswörtern: „die brauche ich als neue
   karteikarten damit ich danach abgefragt werde".
   Diese vier stehen als Buchvokabel in Madina 1, Kapitel 24, und waren bei ihm
   NICHT freigeschaltet (gemessen an seinem abgeglichenen Stand, 18:47): هَؤُلَاءِ
   50164 · أُولَئِكَ 50165 · مَتَى 50169 · أَيٌّ 50170. Ihre Schwestern هَذَا, ذَلِكَ,
   هَلْ … hatte er schon selbst freigeschaltet.
   ⛔ NUR WENN ER DAS WORT NIE ANGEFASST HAT (kein Eintrag). Sperrt er eines
   später selbst, steht dort `an:false` — und das bleibt so. Ohne Meldung beim
   Start: „ich möchte einfach beim starten der app nicht irgeneine
   benachrichtigung bekommen" (07.09.2026); erfahren hat er es im Chat.
   25.09.2026: تَعَارُفٌ 50172 „Kennenlernen" dazu — er hat es in Bayna Yadayk 1A
   rot unter den Titel der ersten Einheit geschrieben (neben „Begrüßen",
   gram-tahiyya). Meine Frage: „Die Karte gibt es schon … Soll ich sie
   freischalten?" — er: „ja". In seinem abgeglichenen Stand ohne Eintrag.
   13.10.2026: بَعْضٌ 50285 „einige / ein Teil von" dazu. Das Wort steht im Buch
   in Kapitel 13 (S. 68 unten: بَعْضُهُمْ), als Vokabel aber erst im Zusatzkapitel
   24. Elias am 12.10.2026 mit einem Bild der Stelle, an die er „Einige"
   geschrieben hat: „baad (einige) brauche ich auch als karteikarte aber guck
   erstmal wie es geschrieben und übersetzt wird". Auf meine Zeile „Die Karte
   gibt es schon im Buch, aber im Zusatzkapitel 24 … Sie muss nur freigeschaltet
   werden": „schalte frei". In seinem abgeglichenen Stand ohne Eintrag (gemessen
   13.10.2026, 00:27).
   20.10.2026: ضَعِيفٌ 46549 „schwach" dazu. Elias um 01:56, mit einem Bild aus
   seinem Buch, auf dem er „Schwach" und das Wort rot neben die gedruckte Mehrzahl
   geschrieben hat: „ich brauche daifun also schwach als vokabel". Die Karte steht
   in Bayna Yadayk 2, Kapitel 2 — das Buch hat er nicht gewählt. In seinem
   abgeglichenen Stand ohne Eintrag (KV gelesen 20.10.2026, 01:58: kein Eintrag in
   vt_einzeln_frei, keiner in vt_bekannt, kein eigenes Wort „schwach").
   20.10.2026: مَلْعَبٌ 50339 „Spielplatz / Sportplatz" dazu. Elias um 02:09, mit einem
   Bild aus seinem Buch („Spielplatz" rot über dem Wort): „spielplatz also al mulab
   brauche ich auch als vokabel." Die Karte steht in Madina 2, Kapitel 32 — das Buch hat
   er nicht gewählt. Im selben Stand ohne Eintrag und ohne eigenes Wort.
   ⚠️ Beide Bücher hat er NICHT gewählt. Dass ein solches Wort überhaupt in der App
   ankommt, macht erst einzelneAusAnderenBuechern() in js/buecher.js (20.10.2026).
   23.10.2026: naṣrāniyyun 46913 „Christ" (Mehrzahl naṣārā) dazu. Elias, mit einem Bild
   des Wortes: „christlich will ich auch als eigene vokabel aufnehmen", danach mit einem
   Bild aus seinem Buch (Wort und Mehrzahl, rot darunter „Christ…"): „guck mal was
   christlich ist". Die Karte steht in Bayna Yadayk 2, Kapitel 13 — das Buch hat er nicht
   gewählt. arabicroots und arabdict sagen „Christ"; für das Eigenschaftswort „christlich"
   nennt arabdict ein anderes Wort (masīḥiyyun) — so hat er es im Chat erfahren. In seinem
   abgeglichenen Stand (KV 23.10.2026, 21:06) kein Eintrag in vt_einzeln_frei und
   vt_bekannt, kein eigenes Wort mit „Christ"; in vt_progress ein unbewerteter Eintrag.
   23.10.2026: يَوْمُ الثُّلَاثَاءِ 47254 „Dienstag" dazu. Elias: „ich will auch die 7
   wochentagen und alle monate als eigene vokabel". Dienstag ist der einzige Wochentag, den
   arabicroots führt (Madina 3, Kapitel 12 — das Buch hat er nicht gewählt); die anderen
   sechs stehen als eigene Karten in data/kalender.js. Im abgeglichenen Stand (KV 23.10.2026,
   21:29) kein Eintrag in vt_einzeln_frei, vt_bekannt, vt_geloescht, vt_wortAenderungen,
   kein eigenes Wort mit einem Wochentag; in vt_progress ein unbewerteter Eintrag.
   26.10.2026: shahr 46070 „Monat" dazu. Elias, mit einem Bild des Wortes (al-shahr, daneben
   rot von Hand „Monat"): „monat brauche ich auch als vokabel". Die Karte steht in Bayna
   Yadayk 1, Kapitel 7 — das Buch hat er gewählt, aber nur Kapitel 1–4. In seinem
   abgeglichenen Stand (KV 26.10.2026, geändert 16:11 UTC) kein Eintrag in vt_einzeln_frei,
   vt_bekannt, vt_geloescht, vt_wortAenderungen, kein eigenes Wort „Monat"; in vt_progress
   ein unbewerteter Eintrag. Satz, drei Eselsbrücken und Markierungen kamen im selben Zug. */
/* 18.11.2026 dazu: 13 Buchkarten aus Elias' Liste der islamischen Wörter („für die arabisch app
   brauche ich auch die die wir gesagt hatte", „ich brauche auch morgen und abend als vokabel") —
   Muslim, fasten, Seele, Sünde, Hidschab, Mekka, Morgen, Gottheit, Paradies, gute Tat, Engel,
   heilig, Almosen. Statt einer zweiten Karte (A13); die übrigen stehen in data/kalender.js. */
const FREISCHALTEN_AUF_WUNSCH = ['50164', '50165', '50169', '50170', '50172', '50285', '46549', '50339', '46913', '47254', '46070',
  '50312', '46155', '46552', '47016', '48038', '50317', '47223', '47215', '47944', '50385', '47216', '47858',
  /* 18.11.2026, abends — Elias (Russisch-Sitzung, weitergegeben): „auch arabisch soll die haben“ (deren 32 neue Karten).
     Vorhandene Buchkarten statt neuer: Sure, barmherzig, das Fasten brechen, Hadith. Minarett und danken
     stehen in Madina 2 — freigeschaltet, aber nicht in seiner Buchauswahl (Abzug .stand-app.json vom
     15.11.: madina-1 + bayna-yadayk-1), im Probe-Browser also nicht bekannt; deshalb auch sie einzeln. */
  '47991', '47658', '47718', '46126', '46235', '46283'];
/* ⛔ Mekka (50486) wieder heraus (18.11.2026, 13:20). Elias: „die vokabel mekka selbst kannst auch aus
   beiden apps raus machen". Sie stand von v773 bis v774 in der Liste oben. Die Liste allein streichen
   reicht nicht: auf seinen Geräten steht der Eintrag schon in EINZELN. Deshalb wird er einmal
   zurückgenommen — nur, wenn ihn v773 gesetzt hat (Zeitstempel zwischen v773 und dieser Fassung).
   Schaltet Elias Mekka später selbst frei, ist der Stempel neuer und bleibt stehen.
   [[ausfall_ist_unsichtbar_gebaut]] Eine Rücknahme braucht einen Zeitpunkt. */
const ZURUECKNEHMEN_AUF_WUNSCH = [{ id: '50486', gesetztAb: Date.parse('2026-11-18T08:00:00+01:00'), gesetztBis: Date.parse('2026-11-18T13:20:00+01:00') }];
{
  let neu = false;
  for (const r of ZURUECKNEHMEN_AUF_WUNSCH){
    const e = EINZELN[r.id];
    if (e && e.an && Number(e.zeit) >= r.gesetztAb && Number(e.zeit) < r.gesetztBis){ EINZELN[r.id] = { an: false, zeit: Date.now() }; neu = true; }
  }
  for (const id of FREISCHALTEN_AUF_WUNSCH)
    /* liste: kam aus dieser Liste, nicht von seinem Knopf; zählt darum nicht als vorgeholt() (unten). */
    if (!EINZELN[id]){ EINZELN[id] = { an: true, zeit: Date.now(), liste: true }; neu = true; }
  if (neu) LS.set(EINZELN_SCHLUESSEL, EINZELN);
}

function istEinzelnFrei(w){
  if (!w) return false;
  const e = EINZELN[w.id !== undefined ? w.id : w];
  return !!(e && e.an);
}

/* vonSelbst: die App schaltet frei, nicht sein Knopf; so ein Wort springt nicht vor (vorgeholt() unten). */
function setzeEinzelnFrei(id, an, vonSelbst){
  EINZELN[id] = vonSelbst ? { an: !!an, zeit: Date.now(), liste: true } : { an: !!an, zeit: Date.now() };
  LS.set(EINZELN_SCHLUESSEL, EINZELN);
}

/* ⭐ JEDES NEUE WORT LÄSST SICH FREISCHALTEN, auch wenn sein Kapitel offen ist (19.12.2026, wie Talib 5024409).
   Elias, 12.12.2026: „In all meinen Vokabel-Apps muss nochmals wegen dem Freischalten-Knopf geguckt werden, weil
   manche haben das irgendwie nicht. Man muss sie so direkt in Box 2 packen, obwohl man das Wort noch gar nicht
   kennt.“ Neu heißt: nie beantwortet, Box 1. Das Wort bleibt in Box 1 und kommt als nächstes neues Wort dran
   (neueZuerst(), ankunftMs(), lerngruppeHeute()). Bewacht von werkzeuge/pruefe-freischalten.mjs.
   VORHOLEN_AB: erst seit diesem Tag heißt der Knopf auch „als Nächstes“. Was er vorher freigeschaltet hat, behält
   seinen Platz in der Reihe — sonst stünden alte Freischaltungen auf einmal vor den Wörtern aus seinem Unterricht. */
const VORHOLEN_AB = Date.parse('2026-12-19T00:00:00+01:00');
function nochNeu(w){
  const p = w && PROGRESS[w.id];
  return !!w && (!p || (nieAbgefragt(w) && (Number(p.box) || 1) < 2));
}
function vorgeholt(w){
  const e = w && EINZELN[w.id];
  return !!(e && e.an && !e.liste && Number(e.zeit) >= VORHOLEN_AB) && nochNeu(w);
}
/* Wäre das Wort ohne seine Einzel-Freischaltung zu? istBekannt() sagt dann schon Ja. */
function kapitelIstZu(w){
  const e = w && EINZELN[w.id];
  if (!e || !e.an) return !istBekannt(w);
  EINZELN[w.id] = { an: false, zeit: e.zeit };
  try { return !istBekannt(w); } finally { EINZELN[w.id] = e; }
}
function brauchtFreischalten(w){
  return !!w && (!istBekannt(w) || (nochNeu(w) && !vorgeholt(w) && !kapitelIstZu(w)));
}

/* Für die Liste in den Einstellungen — wie bei bekannteMarkierungen() über
   VOCAB_DATA und nicht über buchVokabeln(), sonst wäre ein Wort aus einem
   abgewählten Buch unsichtbar UND weiterhin freigeschaltet. */
function einzelnFreigeschaltete(){
  return Object.keys(EINZELN)
    .filter(id => EINZELN[id] && EINZELN[id].an)
    .map(id => VOCAB_DATA.find(w => String(w.id) === String(id)))
    .filter(w => w && kapitelIstZu(w))   /* nur vorgeholt (Kapitel offen): gehört nicht unter „obwohl das Kapitel noch zu ist“ */
    .sort((a,b) => (EINZELN[b.id].zeit || 0) - (EINZELN[a.id].zeit || 0));
}
/* ⛔⛔ DIE GEGENRICHTUNG — und der Grund, warum es sie geben MUSS (07.09.2026)

   Elias: „ich habe testweise mal aladhi zu gemacht und es ist verschwunden,
   ich will das es wieder zurück kommt und ich möchte wissen was das für eine
   einstellungn ist und warum man die dann nicht wieder aufmachen kann“

   ⭐ Ueber der Liste in js/einstellungen.js steht seit dem 20.08.2026, sie sei
   der Rueckweg, damit der Knopf in der Wortkarte „keine Einbahnstrasse“ ist.
   Sie war dann selbst eine: „Wieder zumachen“ nimmt das Wort aus GENAU DER
   Liste, in der der Rueckweg stehen muesste. Die Handlung macht ihre eigene
   Bedingung ungueltig. [[bedingung_wird_durch_die_handlung_ungueltig]]

   ⭐ Die Daten trugen den Rueckweg die ganze Zeit: setzeEinzelnFrei(id,false)
   LOESCHT den Eintrag nicht, es setzt `an:false`. Es fehlte allein die
   Anzeige. Verloren war nie etwas — es war nur nirgends zu sehen, und das ist
   fuer den, der davorsitzt, dasselbe. [[daten_ohne_zugang]] */
function einzelnZugemachte(){
  return Object.keys(EINZELN)
    .filter(id => EINZELN[id] && !EINZELN[id].an)
    .map(id => VOCAB_DATA.find(w => String(w.id) === String(id)))
    .filter(w => w && !istBekannt(w))   /* Kapitel offen: es ist gar nicht zu */
    .sort((a,b) => (EINZELN[b.id].zeit || 0) - (EINZELN[a.id].zeit || 0));
}

/* Die Woerter hinter den Markierungen - fuer die Liste in den Einstellungen.
   ⚠️ Ueber VOCAB_DATA und nicht ueber buchVokabeln(): ein ausgeblendetes Wort
   aus einem gerade abgewaehlten Buch waere sonst unsichtbar UND weiterhin
   ausgeblendet. Genau die Falle, gegen die die Liste ueberhaupt gebaut ist. */
function bekannteMarkierungen(){
  return Object.keys(BEKANNT)
    .filter(id => BEKANNT[id] && BEKANNT[id].an)
    .map(id => VOCAB_DATA.find(w => w.id === id))
    .filter(Boolean)
    .sort((a,b) => (BEKANNT[b.id].zeit || 0) - (BEKANNT[a.id].zeit || 0));
}

/* ---------- Welcher Eselsbruecken-Vorschlag gilt (18.08.2026) ----------

   Elias: „wenn ich einen anderen vorschlag durchlese und der gut ist, ihn aber
   nicht speichere dann wird der ursprüngliche vorschlag wieder angezeigt. ich
   will aber erstmal noch nicht speichern. die vorschläge sollten mir bei der
   karte das anzeigen die ich auch ausgewählt habe auch wenn ich nicht
   gespeichert habe."

   Vorher war das Blaettern rein fluechtig: `VORSCHLAG_NR` lebte nur, solange
   das Notizfenster offen war, und die Karte zeigte danach wieder `w.mnemo`.
   Wer den dritten Vorschlag gut fand, hatte nur die Wahl zwischen „uebernehmen
   und speichern" und „vergessen".

   ⛔ Das ist AUSDRUECKLICH keine Uebernahme. Punkt 8 (10.08.2026) bleibt
   unangetastet: gespeichert wird nur, was er selbst ins Feld schreibt und mit
   „Speichern" bestaetigt. Hier wird lediglich gemerkt, WELCHEN der vorgelegten
   Texte er sehen will - `vt_notes` wird nicht angefasst, der Text bleibt als
   „Vorschlag:" beschriftet, und der Punkt auf der Vorderseite geht nicht an.

   ⭐ Gespeichert wird die NUMMER, nicht der Text. Wird eine Eselsbruecke in
   data/eselsbruecken-alt.js spaeter verbessert, sieht er die verbesserte
   Fassung - beim Text stuende seine alte Kopie fuer immer da, ohne dass es je
   auffiele. Zeitstempel wie bei BEKANNT, damit der Geraeteabgleich je Wort die
   spaetere Entscheidung nehmen kann. */
const VORSCHLAG_SCHLUESSEL = 'vt_vorschlagNr';
let VORSCHLAG_WAHL = LS.get(VORSCHLAG_SCHLUESSEL, {});
if (!VORSCHLAG_WAHL || typeof VORSCHLAG_WAHL !== 'object' || Array.isArray(VORSCHLAG_WAHL)) VORSCHLAG_WAHL = {};

/* ⚠️ `anzahl` ist Pflicht und wird geprueft: die Liste kann schrumpfen, wenn
   ein Wort seine Alternativen verliert. Eine Nummer ins Leere wuerde sonst
   einen leeren Vorschlagskasten zeigen - sichtbar kaputt, aber ohne Fehler. */
function gewaehlterVorschlag(id, anzahl){
  const e = VORSCHLAG_WAHL[id];
  const nr = (e && typeof e.nr === 'number') ? e.nr : 0;
  return (nr > 0 && nr < anzahl) ? nr : 0;
}

function setzeGewaehltenVorschlag(id, nr){
  VORSCHLAG_WAHL[id] = { nr: Number(nr) || 0, zeit: Date.now() };
  LS.set(VORSCHLAG_SCHLUESSEL, VORSCHLAG_WAHL);
}

/* ---------- Verworfene Vorschlaege (Elias, 19.08.2026) ----------

   "wenn ich vorschlaege finde die ich gar nicht gut finde ... das ich da auch
   einen knopf habe der aussagt, dass dieser vorschlag entfernt und verbessert
   bzw ausgetauscht werden muss durch einen besseren."

   Aufbau: { wortId: { nummer: { text, zeit } } }

   ⭐ Der TEXT wird mitgespeichert, nicht nur die Nummer. data/eselsbruecken-alt.js
   kann sich aendern; eine gespeicherte 2 zeigte dann auf einen anderen
   Vorschlag als den, den er abgelehnt hat. Der Text ueberlebt das.

   ⚠️ Verworfen heisst NICHT versteckt. Der Vorschlag bleibt sichtbar und
   traegt eine Marke — sonst verschwaende beim Verwerfen des letzten
   Vorschlags der ganze Kasten, und er saehe nicht mehr, was er abgelehnt
   hat. */
const VORSCHLAG_WEG_SCHLUESSEL = 'vt_vorschlagWeg';
let VORSCHLAG_WEG = LS.get(VORSCHLAG_WEG_SCHLUESSEL, {});
if (!VORSCHLAG_WEG || typeof VORSCHLAG_WEG !== 'object' || Array.isArray(VORSCHLAG_WEG)) VORSCHLAG_WEG = {};

/* ⛔⛔ DIE ABLEHNUNG HAENGT AM TEXT, NICHT AN DER NUMMER (09.09.2026).

   Der Kommentar zwei Absaetze weiter oben sagt es seit dem 19.08. selbst:
   „eine gespeicherte 2 zeigte dann auf einen anderen Vorschlag als den, den er
   abgelehnt hat. Der Text ueberlebt das." Gespeichert wird der Text seitdem
   auch — nur GELESEN wurde er nie. [[eingefrorenes_feld_ist_kein_zustand]]

   ⭐ Aufgefallen an seinen echten Daten (09.09., 08:15): `vorschlaege-holen.mjs`
   holte den abgeglichenen Stand aus dem KV. Achtzehn Woerter tragen
   Ablehnungen, ALLE vom 24./25.08.2026 — und bei jeder einzelnen meldete das
   Werkzeug: „An Nr. 1 steht heute etwas anderes, die Liste hat sich
   geaendert." Seitdem sind Eselsbruecken dazugekommen und umsortiert worden.

   ⛔ Die Folge war beidseitig falsch:
     · ein Vorschlag, den er NIE gesehen hat, trug seine Marke „taugt nicht"
     · ein Vorschlag, den er WIRKLICH abgelehnt hat, stand wieder blank da

   Jetzt gilt die Ablehnung genau dann, wenn der gespeicherte Text mit dem
   heutigen uebereinstimmt. Passt er nicht, ist die Marke gegenstandslos —
   und das ist die ehrliche Antwort, nicht das Festhalten an einer Nummer.

   ⚠️ `text` fehlt bei ganz alten Eintraegen. Dann bleibt es bei der Nummer:
   lieber eine Marke zu viel als eine Ablehnung stillschweigend wegwerfen. */
function istVorschlagVerworfen(id, nr, text){
  const e = VORSCHLAG_WEG[id];
  if (!e) return false;
  const eintrag = e[String(nr)];

  /* Ohne Text gefragt (alte Aufrufer): es bleibt bei der Nummer. */
  if (text === undefined || text === null) return !!eintrag;

  const kurz = String(text).slice(0, 400);
  /* 1. Steht an DIESER Nummer genau dieser Text? Der Normalfall. */
  if (eintrag && typeof eintrag === 'object' && eintrag.text
      && String(eintrag.text).slice(0, 400) === kurz) return true;

  /* ⭐ 2. WANDERT DIE MARKE MIT (09.09.2026). Hat er denselben Text unter einer
     ANDEREN Nummer abgelehnt, gilt die Ablehnung trotzdem — sie gehoert dem
     Text, nicht der Stelle. Ohne diesen Schritt waere seine Arbeit vom August
     bei jeder Umsortierung weg, und er muesste alles noch einmal durchgehen.
     [[erledigt_heisst_nicht_wertlos]] */
  for (const k of Object.keys(e)){
    const x = e[k];
    if (x && typeof x === 'object' && x.text && String(x.text).slice(0, 400) === kurz) return true;
  }

  /* 3. Ein alter Eintrag OHNE Text an dieser Nummer: dann bleibt die Nummer
     das einzige Kennzeichen. Lieber eine Marke zu viel als eine Ablehnung
     stillschweigend wegwerfen. */
  if (eintrag && (typeof eintrag !== 'object' || !eintrag.text)) return true;
  return false;
}

/* Welche Ablehnungen zeigen ins Leere, weil der Text sich geaendert hat?
   ⭐ Fuer die Diagnosekarte: sie sind der Grund, warum eine Marke verschwindet,
   die er gesetzt hat — ohne diese Zahl sieht es aus wie ein Fehler. */
function vorschlaegeVerwaisteMarken(){
  let gesamt = 0, verwaist = 0;
  const woerter = (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA)) ? VOCAB_DATA : [];
  for (const w of woerter){
    const e = VORSCHLAG_WEG[w.id];
    if (!e) continue;
    const liste = (typeof vorschlagsListe === 'function') ? vorschlagsListe(w) : [];
    for (const nr of Object.keys(e)){
      gesamt++;
      const heute = liste[Number(nr)];
      if (heute === undefined || !istVorschlagVerworfen(w.id, nr, heute)) verwaist++;
    }
  }
  return { gesamt, verwaist };
}

/* Nochmal derselbe Knopf nimmt die Ablehnung zurueck — ohne das kaeme er aus
   einem Fehlgriff nicht mehr heraus. Gibt zurueck, ob es jetzt verworfen ist.

   ⛔⛔ EIN TIPPEN, NICHT ZWEI (v650, 05.10.2026). Elias, wörtlich: „bei dem
   knopf taugt nicht bitte ersetzten da muss ich immer zwei mal drauf drücken
   bis er wirklicih das macht, das soll nur einmal sein".

   Ursache: Die ANZEIGE des Knopfs fragt seit dem 09.09.2026 nach dem TEXT
   (istVorschlagVerworfen() oben) — dieser Schalter schaltete aber weiter nach
   der NUMMER. Stand an der Nummer noch die Ablehnung eines ALTEN Textes (der
   Vorschlag ist inzwischen ersetzt worden), dann zeigte der Knopf „Taugt nicht
   — bitte ersetzen", das erste Tippen löschte nur den alten Eintrag — auf dem
   Bildschirm änderte sich nichts —, und erst das zweite lehnte den neuen Text
   ab. Getroffen hat das genau die Wörter, an denen er schon einmal abgelehnt
   hatte und deren Vorschläge danach ersetzt wurden: am 05.10.2026 waren das
   30 Wörter mit 64 Einträgen, an ALLEN 64 Stellen stand ein neuer Text.
   Dieselbe Sorte Fehler wie am 09.09.: eine Regel an zwei Stellen, nur an
   einer nachgezogen. [[entscheidung_gilt_fuer_das_zweite_werkzeug]]

   Jetzt entscheidet hier dieselbe Frage wie bei der Anzeige:
     · gilt DIESER Text als abgelehnt → zurücknehmen: jeder Eintrag, der ihn
       trägt (auch unter einer anderen Nummer — die Marke wandert mit dem
       Text), und ein alter Eintrag ohne Text an dieser Nummer;
     · sonst → ablehnen. Ein alter Eintrag an der Nummer wird überschrieben;
       nach zwei Tippern war das auch bisher das Ergebnis.
   Ohne Text gefragt (alte Aufrufer) bleibt es beim Umschalten nach Nummer.
   Bewacht von test-taugt-nicht.mjs. */
function schalteVorschlagWeg(id, nr, text){
  const schl = String(nr);
  const e = VORSCHLAG_WEG[id] || {};
  if (text === undefined || text === null){
    if (e[schl]) delete e[schl];
    else e[schl] = { text: '', zeit: Date.now() };
  } else {
    const kurz = String(text).slice(0, 400);
    if (istVorschlagVerworfen(id, nr, text)){
      for (const k of Object.keys(e)){
        const x = e[k];
        const mitText = !!(x && typeof x === 'object' && x.text);
        if ((mitText && String(x.text).slice(0, 400) === kurz) || (k === schl && !mitText)) delete e[k];
      }
    } else {
      e[schl] = { text: kurz, zeit: Date.now() };
    }
  }
  if (Object.keys(e).length) VORSCHLAG_WEG[id] = e; else delete VORSCHLAG_WEG[id];
  LS.set(VORSCHLAG_WEG_SCHLUESSEL, VORSCHLAG_WEG);
  return istVorschlagVerworfen(id, nr, text);
}

/* ---------- Welche Woerter sind AUFGEBRAUCHT? (09.09.2026) ----------

   ⛔⛔ DER ANLASS, in seinen Worten: „bei dem wort stern da habe ich alle 3
   vorschläge damals schon als unbrauchbar markiert. scheinbar hast du alle
   eselsbrücken gemacht aber sie nicht ersetzt bzw live gemacht."

   Er hat recht, und die Ursache ist nicht Faulheit, sondern eine LUECKE:
   `vt_vorschlagWeg` steht ausschliesslich in SEINEM Browser. Ich kann von
   hier aus nicht sehen, welche Vorschlaege er abgelehnt hat — also erfahre
   ich auch nie, fuer welches Wort eine neue Eselsbruecke faellig ist. Er
   lehnt ab, und niemand hoert es. [[einzeln_frei_ist_nur_im_browser]]

   ⭐ Deshalb zaehlt die App es jetzt selbst und zeigt es in der Diagnosekarte
   — dem einen Weg, auf dem sein Geraet uns etwas sagen kann. Ein
   Bildschirmfoto genuegt dann. [[diagnose_statt_raten]]

   ⚠️ AUFGEBRAUCHT heisst: JEDER vorhandene Vorschlag ist abgelehnt. Ein Wort
   mit drei Vorschlaegen, von denen zwei abgelehnt sind, steht NICHT hier —
   dort gibt es ja noch einen, den er nehmen koennte.

   ⚠️ Gezaehlt wird gegen die Zahl der Vorschlaege, die es HEUTE gibt, nicht
   gegen die von damals. Kommt eine vierte dazu, faellt das Wort von selbst
   aus der Liste — genau das ist die erwuenschte Wirkung. */
function vorschlaegeAufgebraucht(){
  const raus = [];
  const woerter = (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA)) ? VOCAB_DATA : [];
  for (const w of woerter){
    const abgelehnt = VORSCHLAG_WEG[w.id];
    if (!abgelehnt) continue;
    const liste = (typeof vorschlagsListe === 'function') ? vorschlagsListe(w) : [];
    if (!liste.length) continue;
    /* ⛔ Mit dem TEXT gefragt, nicht nur mit der Nummer (09.09.2026). Sonst
       gilt ein Wort als aufgebraucht, obwohl die drei abgelehnten Texte von
       damals gar nicht mehr in der Liste stehen. */
    let alle = true;
    for (let i = 0; i < liste.length; i++)
      if (!istVorschlagVerworfen(w.id, i, liste[i])) { alle = false; break; }
    if (alle) raus.push({ id: w.id, ar: w.ar, de: w.de, anzahl: liste.length });
  }
  return raus;
}

/* Wie viele Ablehnungen es ueberhaupt gibt — die Zahl daneben verhindert den
   Fehlschluss „keine aufgebrauchten Woerter, also hat er nie abgelehnt".
   [[leere_liste_ist_keine_messung]] */
function vorschlaegeAbgelehntGesamt(){
  let n = 0;
  for (const id of Object.keys(VORSCHLAG_WEG)) n += Object.keys(VORSCHLAG_WEG[id] || {}).length;
  return { woerter: Object.keys(VORSCHLAG_WEG).length, ablehnungen: n };
}

/* ---------- Die Vorwarnung (09.09.2026) ----------

   ⭐ Gemessen am selben Abend: von Elias' 335 aktiven Woertern hat KEINES nur
   einen Vorschlag — aber 78 von 521 im ganzen Bestand. Alle 78 liegen in
   Kapiteln, die noch nicht freigeschaltet sind. Sobald das naechste Kapitel
   aufgeht, ist der Stern-Fall vorprogrammiert: er lehnt den einen ab, und es
   bleibt nichts.

   ⛔ Ein node-Pruefer kann das NICHT sehen. `vocab-data.js` kennt 171 Woerter,
   die Buchvokabeln liegen im arabicroots-Abzug und duerfen nicht ins Repo.
   Gemessen werden kann es nur DORT, wo die Daten sind — also hier.
   [[werkzeug_misst_kleineren_bestand]]

   ⚠️ „Knapp" heisst weniger als ZWEI. Bei genau einem gibt es keinen zweiten
   Weg, wenn ihm der erste nicht taugt — und der Knopf verspricht dann auch
   keinen Ersatz mehr (siehe zeigeVorschlag() in js/lernen.js). */
function vorschlaegeKnapp(){
  const raus = [];
  const woerter = (typeof bekannteVokabeln === 'function') ? bekannteVokabeln() : [];
  for (const w of woerter){
    const n = (typeof vorschlagsListe === 'function') ? vorschlagsListe(w).length : 2;
    if (n < 2) raus.push({ id: w.id, ar: w.ar, de: w.de, anzahl: n });
  }
  return raus;
}

/* Fortschritt initialisieren: Startbox aus Arabic-Roots-Daten importieren.
   WICHTIG: Laeuft NICHT nur beim allerersten Start. Frueher stieg die Funktion bei
   vorhandenem Speicherstand sofort aus - Vokabeln, die spaeter zu VOCAB_DATA
   dazukamen (neu freigeschaltete Kapitel, Backfill), bekamen dadurch nie einen
   PROGRESS-Eintrag und tauchten nie in "Jetzt lernen" auf, obwohl sie in den
   Kategorien sichtbar waren. Jetzt werden fehlende Eintraege bei jedem Start
   nachgetragen, ohne bestehenden Fortschritt anzufassen. */
function initProgress(){
  let progress = LS.get('vt_progress', null);
  let changed = false;
  if (!progress){ progress = {}; changed = true; }
  VOCAB_DATA.forEach(w=>{
    if (!progress[w.id]){
      progress[w.id] = { box: w.box || 1, nextReview: todayStr(0), correct:0, wrong:0 };
      changed = true;
    }
  });
  if (changed) LS.set('vt_progress', progress);
  return progress;
}
let PROGRESS = initProgress();
function saveProgress(){ LS.set('vt_progress', PROGRESS); }

/* ⭐⭐ EIN FACHBEGRIFF, DER SCHON ALS BUCHVOKABEL EXISTIERT (22.09.2026)

   Elias mit dem Bild seiner Suche, auf der مُضَافٌ zweimal stand — einmal als
   „Eigene Vokabel", einmal als „Kap. 24":

     „es gibt zwei mudaf, ich möchte eigentlich nur eins haben. lass das in
      kapitel 24, mache es aber exakt so wie das meine eigene. also gleiche
      kiste, gleiche beschreibung und nennung und alles. es soll identisch sein
      und alles von eigene vokabel soll dorthin übernommen werden."
     „nimm die höhere box, sollte kapitel 24 höhere box haben"
     „danach kannst du eigene löschen sobald alles durch ist"

   ⭐ Das ist wortgleich seine GRUNDREGEL vom 16.09.2026 (siehe dubletteImBuch
   weiter oben): „sollte es jedoch um ein meine eigenen wörter handeln dann soll
   man das was im kapitel ist bevorzugen und auf den gleichen stand bringen mit
   den daten wie zb welche box sie drin sit."

   ⚠️ Warum nicht über tauscheDublette(): der greift nur, wenn
   dubBedeutungGleich() die beiden für dasselbe hält. „der Besitz — das erste
   Wort der Genitivverbindung" gegen „(gr) Besitzobjekt (Mudaf)" ist es nicht,
   und das ist richtig so — die Texte SIND verschieden. `buchTausch` ist die
   ausdrückliche Zuordnung für genau diesen Fall.

   ⛔ AUFGERUFEN WIRD DAS IN js/buecher.js, nach dem Einhängen der Bücher. Vorher
   gibt es die Buchvokabel nicht: sie steht in data/vokabeln-madina-1.js, nicht
   in vocab-data.js. */
function fachbegriffeMitBuchkarte(){
  if (typeof FACHBEGRIFF_VOKABELN === 'undefined' || !Array.isArray(FACHBEGRIFF_VOKABELN)) return [];
  /* ⛔ Nur bestellte (23.09.2026): ein ruhender Fachbegriff darf auch keine
     Buchkarte umschreiben oder freischalten. */
  const mitZuordnung = FACHBEGRIFF_VOKABELN.filter(f => f && f.buchTausch && fachbegriffBestellt(f));
  if (!mitZuordnung.length) return [];

  const nachId = new Map(VOCAB_DATA.map(w => [String(w.id), w]));
  const erledigt = [];
  for (const f of mitZuordnung){
    const ziel = nachId.get(String(f.buchTausch));
    if (!ziel) continue;                    // Buch nicht geladen — beim nächsten Mal
    const eigen = nachId.get(String(f.id));

    /* „gleiche beschreibung und nennung und alles" — seine Worte. Die
       Buchfassung wird ÜBERSCHRIEBEN, nicht ergänzt: er hat ausdrücklich seine
       Beschreibung verlangt, nicht beide nebeneinander. */
    /* ⛔⛔ AUSSER ER HAT DIE BUCHKARTE DANACH SELBST GEÄNDERT (24.09.2026).
       Diese Funktion läuft bei JEDEM Start und NACH wendeWortAenderungenAn() in
       js/buecher.js. Ohne diese Bedingung überschrieb sie auch eine Änderung,
       die er an der Buchkarte gemacht hat — „meine bearbeitungen werden
       scheinbar nicht gespeichert" (Elias, 24.09.2026, 04:46), nur auf einem
       dritten Weg.
       ⚠️ Warum mit Datum und nicht einfach „seine Änderung gewinnt": an 50473
       und 50474 liegen seine Änderungen vom 21.08.2026 („(gr) Besitzobjekt",
       „(gr) Genitivverbindung"). Am 22.09. hat er für genau diesen Fall
       ausdrücklich die Beschreibung des Fachbegriffs verlangt — sein späteres
       Wort schlägt sein früheres. Was er NACH der Bestellung ändert, ist wieder
       sein späteres Wort und bleibt stehen. Der Tag der Bestellung steht vorn
       in FACHBEGRIFF_AUFTRAG (data/fachbegriffe.js); fehlt er, gewinnt seine
       Änderung — sein getippter Text ist der sicherere Irrtum. */
    const seine = (typeof WORT_AENDERUNGEN !== 'undefined') ? WORT_AENDERUNGEN[String(ziel.id)] : null;
    const bestelltAm = fachbegriffBestelltAm(f.id);
    const selbstDanach = !!(seine && !seine.verworfen && typeof seine.de === 'string'
      && (bestelltAm === null || Number(seine.zeit) >= bestelltAm));
    if (f.de && !selbstDanach) ziel.de = f.de;
    if (f.mnemo && !ziel.mnemo) ziel.mnemo = f.mnemo;
    if (f.regel && !ziel.regel) ziel.regel = f.regel;
    /* ⚠️ `book` bleibt, wie es ist. Daran hängen der Fachbegriff-Takt im
       Lernmodus, der Hörmodus und die Zählung in pruefe-oberflaeche.js; ein
       Wort, das plötzlich `book:'grammar'` trüge, tauchte an drei Stellen auf,
       an denen es vorher nicht war. */

    /* Erreichbar machen, auch wenn Kapitel 24 nicht freigeschaltet ist — sonst
       verschwände das Wort ganz, statt einmal statt zweimal dazustehen. */
    if (typeof setzeEinzelnFrei === 'function') setzeEinzelnFrei(String(ziel.id), true, true);
    /* Die höhere Box gewinnt. uebertrageFortschritt() entscheidet das selbst —
       es überträgt nur, wenn die Quelle wirklich weiter ist. */
    if (eigen || (typeof PROGRESS !== 'undefined' && PROGRESS[String(f.id)])){
      try {
        const alt = PROGRESS[String(f.id)] ? Object.assign({}, PROGRESS[String(f.id)]) : null;
        uebertrageFortschritt(String(f.id), String(ziel.id), true);
        /* ⛔⛔ UND DANACH DEN ALTEN STAND LEEREN, mit Vermerk (24.09.2026) — wie
           tauscheDublette() es seit dem 16.09. tut. Bis heute fehlte das hier:
           der Stand des Fachbegriffs blieb stehen, und diese Funktion läuft bei
           JEDEM Start. Beantwortete er die Buchkarte falsch (Box 3 → 1), holte
           der nächste Start die alte Box 3 zurück — „die höhere Box gewinnt"
           gegen seine eigene Antwort. Gemessen an seinem Stand (KV 04:47):
           gram-mudaf trägt noch Box 3 (2 richtig, 2 falsch) neben 50473 Box 3.
           Geprüft vom Ladetest in werkzeuge/pruefe-buchtausch.mjs (zwei Starts
           mit einer falschen Antwort dazwischen). */
        merkeUebertragen(String(f.id), String(ziel.id), alt);
      }
      catch(e){
        /* Ein einzelner Stand darf den Start nicht verhindern: das Wort ist
           auch ohne übertragene Box da, nur in Box 1. Stumm bleibt es
           trotzdem nicht — sonst wäre genau das ein stiller Fehler.
           [[ausfall_ist_unsichtbar_gebaut]] */
        console.warn('[fachbegriff] Fortschritt ' + f.id + ' → ' + ziel.id + ' nicht übertragen:', e && e.message);
      }
    }
    /* Und erst jetzt die doppelte Karte aus dem Bestand nehmen. */
    const i = VOCAB_DATA.findIndex(w => String(w.id) === String(f.id));
    if (i >= 0) VOCAB_DATA.splice(i, 1);
    GETAUSCHT.set(String(f.id), String(ziel.id));   /* für eine fortgesetzte Runde, siehe oben */
    erledigt.push({ von: String(f.id), nach: String(ziel.id), wort: ziel.ar });
  }
  return erledigt;
}

/* ---------- Lernstand fuer NACHTRAEGLICH entstandene Karten (21.08.2026) ----

   `initProgress()` laeuft beim Laden, `setzeBuch()` fuellt nach jedem
   geladenen Buch nach. Was danach noch entsteht, hat niemanden mehr: die
   PLURALKARTEN, die `wendePluralKartenAn()` am Ende des Startlaufs anlegt.

   ⚠️ Und das faellt nicht auf: `dueWords()` filtert mit `PROGRESS[w.id] && …`.
   Eine Karte ohne Eintrag verschwindet LAUTLOS aus jeder Lernrunde — keine
   Meldung, keine Luecke, sie ist einfach nicht dabei.
   [[ausfall_ist_unsichtbar_gebaut]]

   ⛔⛔ DIE ZAHL IST GEMESSEN, UND MEINE ERSTE ANNAHME WAR FALSCH. Ich hatte
   hier zuerst geschrieben, ohne diesen Aufruf verloeren „155 von 326" Woertern
   ihren Eintrag. Der Stoertest hat das WIDERLEGT: `setzeBuch()` deckt die
   Buchvokabeln laengst ab. Richtig ist:

     Stoerung: Aufruf stillgelegt, Pluralkarten AN, vt_progress geleert
     Ergebnis: 518 Karten, davon 70 ohne Lernstand — ALLE 70 Pluralkarten,
               dueWords() 448 statt 518.

   ⭐ Haette ich den Stoertest weggelassen, staende hier eine erfundene
   Begruendung — und eine erfundene wird nie wieder geprueft, weil sie ja
   plausibel klingt. [[erfundene_begruendung_schliesst_den_fall]]

   ⚠️ Ergaenzt die LEBENDE Liste, statt sie neu aus dem Speicher zu lesen: ein
   `PROGRESS = initProgress()` wuerde alles verwerfen, was seit dem Start im
   Arbeitsspeicher steht und noch nicht gesichert ist. */
function ergaenzeProgress(){
  let neu = 0;
  VOCAB_DATA.forEach(w=>{
    if (PROGRESS[w.id]) return;
    PROGRESS[w.id] = { box: w.box || 1, nextReview: todayStr(0), correct:0, wrong:0 };
    neu++;
  });
  if (neu) saveProgress();
  return neu;
}

let SETTINGS = Object.assign(
  /* showVerbFormen steht bewusst auf FALSE. Die vier Verbformen waren am
     29.07.2026 auf Elias' Wunsch dazugekommen, und am 30.07. hat er sie so
     wieder abbestellt: "du solltest da die 4 zeitformen nicht zeigen. die
     sollen da raus." Der Schalter bleibt, damit er sie holen kann, wenn er
     sie braucht - aber der Standard ist aus.

     showQuran genauso, seit dem 31.07.2026: "blende die quran bezuege in der
     app aus". Betroffen ist der KURATIERTE Beleg (das Feld `quran` an einer
     Vokabel, ein Vers, in dem genau dieses Wort vorkommt) - nicht der
     Quran-Leser und nicht die Haeufigkeitsangabe aus dem Quranic Arabic
     Corpus; das sind eigene Sachen mit eigenen Namen in der Oberflaeche.
     Die Belege bleiben in vocab-data.js stehen, sie werden nur nicht
     angezeigt: geprueft und belegt ist Arbeit, die man nicht wegwirft, nur
     weil sie gerade nicht auf dem Bildschirm sein soll. */
  /* pluralKarten steht aus demselben Grund auf FALSE wie showVerbFormen: Elias
     hat die Pluralkarten am 18.08.2026 ausdruecklich bestellt UND ausdruecklich
     noch nicht in Betrieb genommen („brauche sie deswegen noch nicht" /
     „du kannst sie schonmal bauen"). Der Schalter liegt in den Einstellungen
     unter „Lernkarte". */
  /* ⭐ tagesDeckel: wie viele fällige Karten HEUTE angeboten werden (0 = alle).
     Die 10 ist keine runde Zahl, sondern gerechnet: 171 Lernwörter durch die
     16 Tage von Box 5 ergeben **10,7** Karten je Tag im Gleichgewicht. Bei
     20 dauert eine Runde nach Elias' eigener Schätzung „durchschnittlich 15
     min" — „fünf Minuten fängt man an, fünfzehn schiebt man auf".
     ⚠️ Mit 0 ist der Deckel aus; dann ist die Runde alles, was fällig ist.

     ⛔ `sessionSize` ist am 22.09.2026 ERSATZLOS weggefallen (Elias: „ja" auf
     „Sie ändert nichts, solange ‚Karten pro Tag' nicht größer ist — bei dir
     stehen beide auf 10. Raus oder bleiben?"). Zwei Zahlen für dieselbe Frage
     waren eine zu viel: der Deckel schnitt zuerst, die Rundengröße kam nie zum
     Zug. Jetzt entscheidet allein der Deckel, wie lang ein Tag wird.
     ⚠️ In alten `vt_settings` liegt der Schlüssel noch — er wird nicht mehr
     gelesen und bewusst nicht gelöscht: fremde Daten anzufassen kostet mehr,
     als ein totes Feld wiegt. [[werkzeug_ohne_aufrufer]] */
  /* ⭐ hoerZiel: das Tagesziel im Hörmodus, seit dem 08.09.2026 einstellbar.
     Elias: „ich will auch einstellen, was mein tagesziel beim hörmodus ist in
     den einstellungen und ich will erstmal nur 5 wörter machen als tagesziel."

     ⚠️ Die 5 ist bewusst KLEINER als die alte feste 10. Der Grund kommt aus
     der ADHS-Recherche vom 07.09.2026: Hulme u. a. 2019 fanden **keine
     Schwelle** an Wortkontakten, ab der ein Wort sitzt — der Zusammenhang ist
     linear, jeder Kontakt trägt seinen Anteil. Damit ist die Tageszahl keine
     Lern-, sondern eine Gewohnheitsentscheidung: sie muss so klein sein, dass
     sie am schlechten Tag noch zustande kommt. [[vokabeln_sind_der_teuerste_teil]]

     ⛔ Kein „Aus" in der Auswahl, anders als beim tagesDeckel. Der Hörmodus
     hat keinen Vorrat, der leer werden könnte — ohne Zahl gäbe es wieder kein
     sichtbares Ende, und genau das hatte Elias am 17.08.2026 beanstandet
     („aktuell sieht es aus als gäbe es da kein ende"). */
  { pluralKarten:false, showVerbFormen:false, gegenwartMitVergangenheit:false, showQuran:false, tagesDeckel:10, hoerZiel:5, voiceURI:null, direction:'ar-de', selectedChapters:[], grammarHighlight:true },
  LS.get('vt_settings', {})
);
/* ---------- Zeitstempel JE EINSTELLUNG (17.08.2026) ----------

   Elias: "lernrichtung ist bei mir wieder von arabisch zu deutsch automatisch
   gewechselt, das ist ein echtes problem. ich will gemischt haben."

   ⛔ Die Ursache war der Abgleich, und sie ist am Datenstand belegt: im KV lag
   `direction: "mixed"` mit Stempel **16.08. 23:42**, auf dem Handy stand
   „gemischt", auf dem Tablet „ar-de". `vt_settings` wurde bis dahin als EIN
   BLOCK zusammengefuehrt - der juengere Stempel gewinnt und bringt ALLE seine
   Werte mit.

   ⭐ Der Haken daran: In `SETTINGS` liegen auch Buch- und Kapitelauswahl. Ein
   Tippen auf einen Kapitel-Chip stempelt damit den **ganzen** Block frisch -
   und dieser frische Stempel verteidigt anschliessend eine ALTE Lernrichtung
   gegen die neuere vom anderen Geraet. Kein Fehler in der Richtungslogik, kein
   Fehler beim Speichern: eine Einstellung wird von einer voellig anderen
   ueberfahren, nur weil sie zufaellig im selben JSON steht.

   Deshalb bekommt jedes Feld seinen eigenen Stempel, und der Abgleich mischt
   feldweise - genau wie er den Fortschritt wortweise mischt. */
const SETTINGS_FELD_SCHLUESSEL = 'vt_settingsFeld';

function settingsFeldStempel(){
  let karte = {};
  try { karte = JSON.parse(localStorage.getItem(SETTINGS_FELD_SCHLUESSEL) || '{}'); }
  catch (e){ karte = {}; }
  if (karte && Object.keys(karte).length) return karte;

  /* ⚠️ Erstbelegung, und sie ist keine Kosmetik. Ohne Startwert haben beide
     Geraete fuer jedes Feld die Stempelzeit 0 - dann gewinnt bei jedem
     Vergleich das Lokale, und der feldweise Abgleich taete gar nichts. Genau
     das war am 17.08.2026 zu sehen: `direction` stand im KV richtig auf
     "mixed", die Stempelkarte war aber leer, weil Elias' Umstellung auf dem
     Geraet keinen Unterschied erzeugt hatte (dort stand der Wert schon so).

     Als Startwert dient der alte BLOCK-Stempel: er sagt zwar nur, wann
     irgendetwas an den Einstellungen zuletzt geschrieben wurde, ist aber die
     einzige echte Zeitangabe, die es fuer diesen Stand gibt. Ab der ersten
     bewussten Aenderung ueberschreibt saveSettings() ihn feldgenau. */
  let block = 0;
  try {
    const s = JSON.parse(localStorage.getItem('vt_syncStempel') || '{}');
    block = s['vt_settings'] || 0;
  } catch (e){ /* kaputte Stempelkarte: dann gilt 0, also kein Block */ }
  if (!block) return {};                    /* nie abgeglichen: nichts zu erben */
  const gesetzt = {};
  Object.keys(SETTINGS).forEach(f => { gesetzt[f] = block; });
  try { localStorage.setItem(SETTINGS_FELD_SCHLUESSEL, JSON.stringify(gesetzt)); } catch (e){ /* privates Fenster */ }
  return gesetzt;
}

function saveSettings(){
  /* Nur die WIRKLICH geaenderten Felder stempeln. Wer alle stempelt, hat den
     Blockfehler nur eine Ebene tiefer wiederholt. */
  let alt = {};
  try { alt = JSON.parse(localStorage.getItem('vt_settings') || '{}'); } catch (e){ /* kaputtes JSON: dann gilt {} */ }
  /* v654: ein Kapitel, das eben dazugekommen ist, bekommt seinen Zeitpunkt —
     „die aktuellsten zuerst", siehe kapitelSeitMs() weiter unten. VOR dem
     Stempeln, damit das Feld `kapitelSeit` als geändert mitgeht. */
  if (typeof kapitelNeuAngehakt === 'function') kapitelNeuAngehakt(alt);
  const stempel = settingsFeldStempel();
  const jetzt = Date.now();
  Object.keys(SETTINGS).forEach(f => {
    if (JSON.stringify(SETTINGS[f]) !== JSON.stringify(alt[f])) stempel[f] = jetzt;
  });
  try { localStorage.setItem(SETTINGS_FELD_SCHLUESSEL, JSON.stringify(stempel)); } catch (e){ /* privates Fenster */ }
  LS.set('vt_settings', SETTINGS);
}

/* Nach einem Abgleich mit einem anderen Geraet steht der neue Stand zwar im
   localStorage, aber PROGRESS und SETTINGS haelt die App im Arbeitsspeicher.
   Ohne dieses Neueinlesen wuerde der naechste lokale Schreibvorgang das gerade
   Geholte sofort wieder ueberschreiben - der Abgleich saehe aus, als haette er
   nicht stattgefunden. Aufgerufen von js/sync.js. */
function ladeStandNeu(){
  PROGRESS = initProgress();
  const frisch = LS.get('vt_settings', null);
  if (frisch) Object.assign(SETTINGS, frisch);
  /* ⚠️ BEKANNT liegt als Variable im Speicher, nicht nur im localStorage. Ohne
     dieses Nachlesen haette der Abgleich die Markierungen zwar geholt, die
     laufende Seite arbeitete aber weiter mit dem alten Stand - und der naechste
     Griff an den Knopf schriebe ihn zurueck. Dieselbe Falle wie bei SETTINGS
     eine Zeile darueber. */
  const bekanntFrisch = LS.get(BEKANNT_SCHLUESSEL, null);
  if (bekanntFrisch && typeof bekanntFrisch === 'object' && !Array.isArray(bekanntFrisch)){
    BEKANNT = bekanntFrisch;
  }
  /* Dieselbe Falle wie eine Zeile darueber, aus demselben Grund. */
  const wahlFrisch = LS.get(VORSCHLAG_SCHLUESSEL, null);
  if (wahlFrisch && typeof wahlFrisch === 'object' && !Array.isArray(wahlFrisch)){
    VORSCHLAG_WAHL = wahlFrisch;
  }
  /* Seine Korrekturen ebenso - und danach neu ueberlegen, sonst zeigt die
     laufende Seite weiter den Text aus dem Abzug. */
  const aendFrisch = LS.get(AENDERUNGS_SCHLUESSEL, null);
  if (aendFrisch && typeof aendFrisch === 'object' && !Array.isArray(aendFrisch)){
    WORT_AENDERUNGEN = aendFrisch;
    wendeWortAenderungenAn();
  }
  /* ⛔⛔ DIE LISTEN UND DIE QURAN-HAKEN EBENSO (06.09.2026).
     PERSONAL_VOCAB, CUSTOM_CATS und die drei Quran-Speicher liegen genauso als
     Variablen im Speicher wie BEKANNT darueber. Ohne dieses Nachlesen holt der
     Abgleich sie zwar, die laufende Seite arbeitet aber weiter mit dem alten
     Stand — und der naechste Schreibvorgang macht das Geholte wieder zunichte.

     ⚠️ Das ist der ZWEITE Weg, auf dem Elias' Sure az-Zalzala verschwinden
     konnte. Der erste war der Blockersatz im Abgleich (v355); dieser hier
     haette ihn auch danach noch verschwinden lassen. Ein behobener Weg reicht
     nicht, wenn zwei zum selben Verlust fuehren.
     [[fehler_trifft_mehr_als_gemeldet]] */
  const pvFrisch = LS.get('vt_personalVocab', null);
  if (Array.isArray(pvFrisch)) PERSONAL_VOCAB = pvFrisch;
  const usFrisch = LS.get('vt_uebungStand', null);
  if (usFrisch && typeof usFrisch === 'object' && !Array.isArray(usFrisch)) UEBUNG_STAND = usFrisch;
  const ccFrisch = LS.get('vt_customCats', null);
  if (Array.isArray(ccFrisch)) CUSTOM_CATS = ccFrisch;
  /* ⛔⛔ DIE DREI VOM 07.09.2026 — und sie waeren beinahe genau in dieselbe
     Falle gelaufen wie oben beschrieben. `LAUT_STAND` und `QUOTE_TAGE` stehen
     im Abgleich, aber ohne dieses Nachlesen arbeitete die laufende Seite
     weiter mit dem alten Stand — und der naechste `saveLautStand()` bzw.
     `merkeQuote()` schriebe das Geholte wieder weg.

     ⚠️ Gefunden hat es nicht der Abgleich-Pruefer (der war gruen), sondern
     ein Blick auf die Zeile darueber: `UEBUNG_STAND` wird nachgelesen, meine
     drei neuen nicht. Ein gruener Pruefer ist kein Beweis fuer das, was er
     nicht prueft. [[einstellung_wirkt_nicht_weil_zurueckgelesen]] */
  const lsFrisch = LS.get('vt_lautStand', null);
  if (lsFrisch && typeof lsFrisch === 'object' && !Array.isArray(lsFrisch)) LAUT_STAND = lsFrisch;
  const lrFrisch = LS.get('vt_lautRunde', null);
  if (Number.isFinite(lrFrisch)) LAUT_RUNDE = lrFrisch;
  const qtFrisch = LS.get('vt_quoteTage', null);
  if (qtFrisch && typeof qtFrisch === 'object' && !Array.isArray(qtFrisch)) QUOTE_TAGE = qtFrisch;
  /* ⛔ Dieselbe Zeile fuer WORT_QUOTE. Ohne sie arbeitet die laufende Seite
     nach dem Abgleich mit dem alten Stand weiter und schreibt ihn beim
     naechsten Mal zurueck — das Geholte waere weg.
     [[einstellung_wirkt_nicht_weil_zurueckgelesen]] */
  const wqFrisch = LS.get('vt_wortQuote', null);
  if (wqFrisch && typeof wqFrisch === 'object' && !Array.isArray(wqFrisch)) WORT_QUOTE = wqFrisch;
  if (typeof ladeQuranStandNeu === 'function') ladeQuranStandNeu();

  if (typeof renderHome === 'function') renderHome();
  if (typeof renderCategories === 'function') renderCategories();
  /* ⚠️ Auch den Einstellungs-Bildschirm nachziehen (17.08.2026). Ohne das zeigt
     das Auswahlfeld weiter den alten Wert, obwohl SETTINGS schon den neuen
     traegt - und der naechste Griff dorthin schreibt den angezeigten, also
     falschen, Wert zurueck. Genau so haette sich die Lernrichtung selbst nach
     dem Merge wieder umgestellt. */
  if (typeof renderSettings === 'function' &&
      document.getElementById('screen-settings') &&
      document.getElementById('screen-settings').classList.contains('active')) renderSettings();
  /* ⛔⛔ UND DEN BILDSCHIRM, AUF DEM ELIAS GERADE STEHT (06.09.2026)
     ================================================================
     Sein Ziel: „das was auf dem einen gerät passiert auch auf dem anderen
     sofort passiert […] einfach alles". Bis hierher wurden nur Startseite,
     Kategorien, Einstellungen und die Surenliste nachgezogen — steht er auf
     der Statistik, im Satzmodus oder auf einer Lernkarte, sah er weiter den
     alten Stand, obwohl die Daten laengst da waren.

     ⚠️ Jede dieser Funktionen wird ueber `typeof` geprueft: die Module werden
     einzeln geladen, und ein fehlendes darf den Rest nicht mitnehmen.

     ⛔ NICHT nachgezogen wird eine LAUFENDE Uebungs- oder Lernrunde. Ihre
     Aufgabenliste ist Sitzungszustand, kein gespeicherter Stand — sie mitten
     im Beantworten auszutauschen waere kein Abgleich, sondern ein Sprung.
     Die naechste Runde baut ohnehin aus den frischen Daten. */
  const sichtbar = id => {
    const el = document.getElementById(id);
    return el && el.classList.contains('active');
  };
  if (typeof renderStats === 'function' && sichtbar('screen-home')) renderStats();
  if (typeof renderRegelStand === 'function' && sichtbar('screen-home')) renderRegelStand();
  if (typeof renderUebungskalender === 'function' && sichtbar('screen-home')) renderUebungskalender();
  if (typeof renderUebungStand === 'function' && sichtbar('screen-home')) renderUebungStand();
  /* Der Satzmodus: die Themenleiste haengt an den Markierungen, der Satz
     selbst an den Wortdaten. */
  if (sichtbar('screen-sentences')){
    if (typeof renderSentence === 'function') renderSentence();
  }
  /* Die Regelsammlung (11.09.2026): Schalter, Notizen und Papierkorb kommen
     über vt_regeln — die Liste liest den Speicher selbst, muss aber neu
     gezeichnet werden. */
  if (typeof renderRegeln === 'function' && sichtbar('screen-regeln')) renderRegeln();
  /* ⛔ Die Lernkarte wird NICHT neu gezeichnet, und das ist Absicht: sie traegt
     eine offene Frage. Ein Neuzeichnen mitten im Ueberlegen waere kein
     Abgleich, sondern ein Sprung — und ein Umdrehen der Karte gaebe die
     Antwort preis. Die naechste Karte baut ohnehin aus den frischen Daten.

     ⚠️ Der Wurzelbaum ebenso wenig: js/wurzel.js hat gar keine
     render-Funktion, die von aussen aufrufbar waere (gemessen 06.09.2026 —
     alle Funktionen dort heissen wz*). Wer hier eine erfindet, baut einen
     Aufruf ins Leere, und niemand merkt es. [[werkzeug_ohne_aufrufer]] */

  if (typeof passeRundeAnAuswahlAn === 'function') passeRundeAnAuswahlAn();
}

/* Eigene Eselsbruecken pro Vokabel (arabicroots-Paritaet D): { [vokabelId]: Text }.
   Bewusst getrennt von PROGRESS - beim "Fortschritt zuruecksetzen" soll das,
   was Elias sich selbst ausgedacht hat, nicht mit weggeworfen werden. */
let NOTES = LS.get('vt_notes', {});
function saveNotes(){ LS.set('vt_notes', NOTES); }

/* ⭐ LAUT MITSPRECHEN — welche Karte wann zuletzt dran war.
   ================================================================
   Elias am 07.09.2026: „das ist gut, dass sollte man einbauen. am besten aber
   sind das immer wieder andere wörter und nicht immer die selben die man laut
   und leise sagen soll."

   ⛔⛔ DASS DIE MARKIERUNG WANDERT, IST KEINE VERFEINERUNG. Der
   Produktionseffekt (MacLeod u. a., JEP:LMC) ist ein ITEM-Effekt: es
   profitieren die Wörter, die laut gelesen wurden, nicht der Lernende
   allgemein. Bliebe die Markierung fest, profitierten immer dieselben Wörter
   und die anderen nie — und ein festes Zeichen würde mit der Zeit zum Merkmal
   des Wortes statt zur Aufforderung.

   ⛔ Und die naheliegende Variante wäre die falsche: eine Sprechaufforderung
   auf JEDER Karte. Der Effekt entsteht aus dem Kontrast; wird alles laut
   gelesen, verschwindet er. Deshalb etwa die Hälfte je Runde — so war die
   Aufteilung in den Experimenten.

   `LAUT_STAND[id]` ist die Nummer der Runde, in der das Wort zuletzt markiert
   war. Wer nie dran war, fehlt hier und kommt zuerst. Das ergibt ein Reihum,
   kein Zufall: bei Zufall kann ein Wort über Wochen nie drankommen. */
let LAUT_STAND = LS.get('vt_lautStand', {});
let LAUT_RUNDE = LS.get('vt_lautRunde', 0);
function saveLautStand(){ LS.set('vt_lautStand', LAUT_STAND); LS.set('vt_lautRunde', LAUT_RUNDE); }
function getNote(id){ return (NOTES[id] || '').trim(); }
function setNote(id, text){
  const t = (text || '').trim();
  if (t) NOTES[id] = t; else delete NOTES[id];
  saveNotes();
}

/* ---------- Eigene Notizen pro Vokabel (20.08.2026) ----------

   Elias: „ich will am besten eine notiz funktion haben ähnlich wie die
   vorschlag funktion … ich wollte eben zu ‚die Besitzendung mein‘ als notiz
   dazu schreiben, dass es das vorherige buchstaben mit einem kasrah macht
   statt dummah, jedoch habe ich aktuell kein feld dafür."

   ⛔ BEWUSST GETRENNT VON `vt_notes` (der Eselsbruecke), obwohl beide „Notiz"
   heissen koennten. Zwei Gruende, und beide sind ihm im Gebrauch anzumerken:

   1. Die Eselsbruecke hat einen VORSCHLAG dahinter — ein leeres Feld dort holt
      den Vorschlag zurueck. Eine Grammatiknotiz hat keinen Vorschlag; ein
      leeres Feld bedeutet dort schlicht „keine Notiz".
   2. Die Eselsbruecke beantwortet „wie merke ich mir das Wort", die Notiz
      „was tut dieses Wort". Sein Beispiel — die Kasrah statt der Dammah — ist
      eine Regel und keine Merkhilfe. In dasselbe Feld gequetscht wuerde eines
      von beiden das andere verdraengen.

   Wie NOTES nicht an PROGRESS haengend: „Fortschritt zuruecksetzen" wirft
   nicht weg, was er selbst geschrieben hat. */
const NOTIZ_SCHLUESSEL = 'vt_notizen';
let NOTIZEN = LS.get(NOTIZ_SCHLUESSEL, {});
function saveNotizen(){ LS.set(NOTIZ_SCHLUESSEL, NOTIZEN); }
function getNotiz(id){ return (NOTIZEN[id] || '').trim(); }
function setNotiz(id, text){
  const t = (text || '').trim();
  if (t) NOTIZEN[id] = t; else delete NOTIZEN[id];
  saveNotizen();
}

let CUSTOM_CATS = LS.get('vt_customCats', []);
function saveCustomCats(){ LS.set('vt_customCats', CUSTOM_CATS); }

/* Die App in zwei Fenstern (24.12.2026, aus Talib). Jedes Fenster hält den Lernstand im Arbeitsspeicher und schreibt ihn als Ganzes
   zurück; das zweite überschrieb darum, was im ersten gelernt wurde (gemessen: 5 Karten weg). Der Browser meldet jedem
   anderen Fenster jede Änderung am Speicher („storage“): genau dieser eine Eintrag wird sofort neu gelesen, die Seite
   kurz danach neu gezeichnet. ⛔ Wer einen neuen Eintrag als Variable im Speicher hält und ganz zurückschreibt, trägt ihn
   hier ein. */
function fremdLeser(){
  const o = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  const l = v => Array.isArray(v) ? v : [];
  const haken = () => { if (typeof ladeQuranStandNeu === 'function') ladeQuranStandNeu(); };
  return {
    vt_progress: () => { PROGRESS = initProgress(); },
    vt_settings: v => { Object.assign(SETTINGS, o(v)); },
    vt_feiern: v => { FEIERN = o(v); },
    vt_personalVocab: v => { PERSONAL_VOCAB = l(v); },
    vt_regelStand: v => { REGEL_STAND = o(v); },
    vt_uebungStand: v => { UEBUNG_STAND = o(v); },
    vt_quoteTage: v => { QUOTE_TAGE = o(v); },
    vt_wortQuote: v => { WORT_QUOTE = o(v); },
    vt_geloescht: v => { GELOESCHT = o(v); },
    vt_wortAenderungen: v => { WORT_AENDERUNGEN = o(v); wendeWortAenderungenAn(); },
    vt_bekannt: v => { BEKANNT = o(v); },
    vt_einzeln_frei: v => { EINZELN = o(v); },
    vt_vorschlagNr: v => { VORSCHLAG_WAHL = o(v); },
    vt_vorschlagWeg: v => { VORSCHLAG_WEG = o(v); },
    vt_notes: v => { NOTES = o(v); },
    vt_lautStand: v => { LAUT_STAND = o(v); },
    vt_lautRunde: v => { LAUT_RUNDE = Number(v) || 0; },
    vt_notizen: v => { NOTIZEN = o(v); },
    vt_customCats: v => { CUSTOM_CATS = l(v); },
    vt_lesestand: v => { LESESTAND = v || null; },
    vt_suraGelesen: v => { WDH = o(v); },
    vt_suraGelesenZeit: v => { WDH_ZEIT = o(v); },
    vt_hifz: haken, vt_hifzVerse: haken, vt_quranFav: haken
  };
}
let FREMD_UHR = null;
function fremdesFensterSchrieb(schluessel){
  const lies = fremdLeser()[schluessel];
  if (lies) lies(LS.get(schluessel, null));
  if (!/^(vt|tb)_/.test(String(schluessel))) return;
  clearTimeout(FREMD_UHR);
  FREMD_UHR = setTimeout(() => {
    const da = name => { const s = document.getElementById('screen-' + name); return !!s && s.classList.contains('active'); };
    zeigeSerie(serieAnzeigeZahl());
    if (typeof zeigePunkteOben === 'function') zeigePunkteOben();
    if (da('home') && typeof renderHome === 'function') renderHome();
    if (da('settings') && typeof renderSettings === 'function') renderSettings();
    if ((da('home') || da('statistik')) && typeof renderStats === 'function') renderStats();
  }, 250);
}
if (typeof window !== 'undefined' && window.addEventListener){
  window.addEventListener('storage', e => {
    if (e.storageArea && e.storageArea !== localStorage) return;
    /* Alles gelöscht (Zurücksetzen im anderen Fenster): neu laden, sonst schriebe dieses hier den alten Stand zurück. */
    if (e.key === null){ location.reload(); return; }
    fremdesFensterSchrieb(e.key);
  });
  /* Über „Zurück“ aus dem Gedächtnis des Browsers geholt: in der Zwischenzeit kamen keine Meldungen an. */
  window.addEventListener('pageshow', e => { if (e.persisted) Object.keys(fremdLeser()).forEach(fremdesFensterSchrieb); });
}

/* ---------- Streak ---------- */
/* Ein verpasster Tag hat die Serie bisher hart auf 1 zurueckgesetzt. Wer nach
   vierzig Tagen einmal krank ist oder eine Klausur schreibt, faengt bei null
   an - das bestraft das Leben, nicht die Nachlaessigkeit. Deshalb ein
   Gnadentag: EIN uebersprungener Tag laesst die Serie stehen, statt sie zu
   loeschen. Sie waechst an so einem Tag aber auch nicht - gezaehlt wird nur der
   Tag, an dem wieder gelernt wird.

   ⭐ Bis zum 14.09.2026 war der naechste Gnadentag erst nach SIEBEN Tagen
   wieder zu haben. Diese Sperre stand seit dem 29.07.2026 hier, und sie war
   meine eigene Ableitung — begruendet mit „sonst waere es kein Gnadentag mehr,
   sondern jeder zweite Tag frei". Elias hat sie nie verlangt und nie gesehen.
   Sein Wunsch vom 14.09.2026 (ueber `05 - Eingang unterwegs`) nennt keine
   Einschraenkung: die Serie soll nicht abreissen, wenn er einen Tag aussetzt
   und am naechsten weiterlernt. Auf die Wahl zwischen „Sperre bleibt: 1x pro
   Woche", „1x pro Monat" und „Sperre weg: gilt immer" — mit der Folge im Text,
   dass dauerhaft jeder zweite Tag die Serie wachsen laesst — hat er
   **„Sperre weg: gilt immer"** gewaehlt. Die alte Begruendung steht hier nur
   noch als historische Angabe: sie ist gehoert und ueberstimmt worden.
   ⛔ Nicht „aus Vernunft" wieder einbauen.
   [[antwort_auf_meine_frage_ist_keine_freigabe]] [[regel_gilt_nur_mit_begruendung]]

   ⛔ FOLGE weiter unten: `uebungstageAusSerieErgaenzen()` hat sich auf genau
   diese Sperre gestuetzt („in den letzten acht Uebungstagen kann hoechstens
   einer liegen"). Ohne sie traegt die Rueckrechnung Tage als geuebt ein, an
   denen nichts war. Im selben Zug mitgeaendert.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]]

   ⭐ Der Tag beginnt um 8 Uhr, nicht um Mitternacht — Elias am 14.09.2026:
   „und die frist soll dann ab 8 uhr laufen". Dafuer war nichts zu tun:
   touchStreak() rechnet ausschliesslich ueber todayStr(), und das zieht
   TAG_BEGINN_STUNDE ab (oben, Zeile ~396). Die 8-Uhr-Grenze gilt also
   automatisch mit. Es steht hier, damit die Frage beim naechsten Lesen nicht
   erneut aufkommt — und weil „gilt schon" ohne die Stelle daneben eine blosse
   Behauptung waere.

   ⚠️ Gerechnet wird in Lerntagen von 8 bis 8 Uhr, nicht mit einer rollenden
   Stoppuhr. Der verziehene Abstand ist deshalb nicht genau 48 Stunden, sondern
   liegt je nach Uhrzeit zwischen gut 24 und knapp 72. Beispiel: letzte Karte
   Dienstag 7:59 gehoert noch zum Montags-Lerntag, die naechste Mittwoch 8:00
   zum Mittwochs-Lerntag — ein ausgelassener Tag bei nur 24 Stunden Abstand.
   Fuer den Alltag ist die Tagesrechnung die freundlichere, weil sie sich nach
   dem Tag richtet und nicht nach der Uhrzeit der letzten Karte. */
/* ⭐⭐ EIN TAG ZÄHLT ERST AB DEM HALBEN TAGESZIEL (24.11.2026). Elias, wörtlich: „lasse bei den flammen erst der
   tag als ,,gelernt" markiert werden bei den flammen wenn die hälfte durch geklickt ist an karten die man täglich
   lernen möchte. mach das für alle drei apps also vokabeltrainer und talib“.
   Damit ist seine Antwort vom 14.09.2026 („nein ist gut so“, eine Karte genügt; siehe lernen.js bei touchStreak())
   von ihm selbst abgelöst. „Karten, die man täglich lernen möchte“ = „Karten pro Tag“ (tagesDeckel()), gezählt
   wird in vt_uebungstage (tagZaehlen()). Die Hälfte wird aufgerundet: bei 15 sind es 8.
   ⚠️ MEINE Entscheidung: ohne Tagesziel („Karten pro Tag“ aus) gibt es keine Hälfte; dann zählt der Tag wie
   bisher mit der ersten Karte. Ein Tag unter der Hälfte gilt wie ein ausgelassener Tag (Gnadentag-Regel unten).
   Bewacht von test-serie-haelfte.mjs. */
function serieSchwelle(){
  const d = (typeof tagesDeckel === 'function') ? Number(tagesDeckel()) || 0 : 0;
  return d > 0 ? Math.ceil(d / 2) : 0;
}
function touchStreak(){
  let s = LS.get('vt_streak', {count:0,last:null,gnadeAm:null});
  const t = todayStr(0), y = todayStr(-1), vy = todayStr(-2);
  const schwelle = serieSchwelle();
  if (schwelle > 0 && s.last !== t){
    const heuteZahl = Number(getUebungstage()[t]) || 0;
    if (heuteZahl < schwelle) return s;      /* noch nicht die Hälfte: der Tag zählt noch nicht */
  }
  const vorher = s.count;
  if (s.last === t) { /* schon heute gezaehlt */ }
  else if (s.last === y) { s.count += 1; s.last = t; }
  /* Der letzte Tag liegt in der Zukunft (24.12.2026, aus Talib): die Uhr ging vor, oder man ist über die Zeitzonen
     zurückgereist. Verpasst ist dabei nichts, die Serie bleibt und zählt ab heute weiter. */
  else if (s.last > t) { s.last = t; }
  else if (s.last === vy) {
    /* Genau ein Tag ausgelassen: Serie bleibt stehen. Ohne Sperrfrist — siehe
       oben, Elias' Entscheidung vom 14.09.2026. `gnadeAm` wird weiter gesetzt:
       der Uebungskalender braucht es, um den ausgelassenen Tag zu erkennen.
       ⭐ 26.10.2026, Elias: „und wenn ich mal einen tag lang nicht übe dann soll
       meine tage streak wie gehabt nicht abreisen aber er soll an diesem tag auch
       nicht weiter hoch gehen, nur wenn ich wirklich gelernt habe. ich möchte bei
       den streak tagen wirklich nur die tage sehen die ich auch wirklich geübt
       habe". Das galt schon: `+= 1` zählt HEUTE, den ausgelassenen Tag nicht.
       Gemessen mit seinem Stand (KV, 26.10.2026): Serie 40 = genau seine
       Übungstage seit dem 13.09. (43 Kalendertage; ausgelassen 20.09., 25.09.,
       27.09.). Missverständlich war nur diese Meldung — bis v719 „die Serie zählt
       trotzdem weiter", das klang, als zähle der ausgelassene Tag mit.
       Bewacht von test-serie-toleranztag.mjs, Fall 1 und 1b. */
    s.count += 1; s.last = t; s.gnadeAm = t;
    toast('Gestern ausgelassen: Die Serie reißt nicht ab, aber der Tag zählt nicht mit.');
  }
  else { s.count = 1; s.last = t; }
  LS.set('vt_streak', s);
  if (s.count !== vorher){
    const badge = document.getElementById('streakBadge');
    zeigeSerie(s.count);
    if (badge && !REDUCED_MOTION){
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    }
    /* Serien-Meilenstein (js/feier.js). Elias' ausdruecklicher Wunsch: "Wenn man
       zum Beispiel eine Woche lang dauerhaft gelernt hat, dann kommt zum
       Beispiel Konfetti."
       Nur INNERHALB dieses Zweigs, also nur wenn die Serie sich heute wirklich
       geaendert hat - sonst feuerte der Meilenstein bei jeder Karte des siebten
       Tages neu. Die Einmaligkeit steckt zusaetzlich in feiere() selbst; hier
       stehen also zwei Sperren hintereinander, und das ist Absicht. */
    if (typeof feiere === 'function' && typeof SERIE_MEILEN !== 'undefined'
        && SERIE_MEILEN.includes(s.count))
      feiere('serie-meilenstein', { tage: s.count });
  }
  return s;
}
/* Die Flamme oben in der Leiste. Die EINE Stelle, die Zahl und Aussehen setzt — touchStreak() und renderHome() rufen
   sie. Sie brennt immer und zeigt mindestens 1; „leer“ (grau, ohne Zahl) steht nur in der Seite, bis das Skript hinter
   der Leiste die Zahl einträgt. Bis 22.12.2026 war sie bei Serie 0 grau und ohne Zahl. Bewacht von
   test-serie-flamme.mjs. */
function zeigeSerie(anzahl){
  const badge = document.getElementById('streakBadge');
  const zahl = document.getElementById('streakCount');
  const n = Math.max(1, Math.floor(Number(anzahl) || 0));
  if (zahl) zahl.textContent = String(n);
  if (badge) badge.classList.remove('leer');
}
/* Die Zahl, die die Flamme zeigt: die Serie, aber mindestens 1. Elias, 22.12.2026: „ich will das in all meinen apps die flamme immer mindestens auf 1 ist auch wenn ich nichts
   geübt habe und das wenn meine zeit abgelaufen ist und ich nichts gelernt habe das die flamme wieder runter geht beim
   nächsten mal öffenen all meiner apps“.
   Abgelaufen ist die Zeit genau dann, wenn touchStreak() neu bei 1 anfinge: ein ausgelassener Tag ist verziehen (Elias,
   14.09.2026), ab zwei steht 1 da. Am Speicher ändert die Anzeige nichts. Dieselbe Grenze steht im Skript hinter der
   Leiste (Werkzeuge/kopfleiste-sofort.py). */
const SERIE_AUS_AB = 2;
function serieAnzeigeZahl(){
  const s = getStreak() || {};
  const n = Math.max(1, Math.floor(Number(s.count) || 0));
  const tagNr = t => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : NaN; };
  const fehlend = tagNr(todayStr(0)) - tagNr(s.last) - 1;
  return fehlend >= SERIE_AUS_AB ? 1 : n;
}
/* Eine installierte App wird beim Öffnen oft nur wieder nach vorn geholt, nicht neu geladen. */
document.addEventListener('visibilitychange', () => { if (!document.hidden) zeigeSerie(serieAnzeigeZahl()); });
/* ⛔ Hier stand bis zum 14.09.2026 `gnadeVerfuegbar(s, heute)` — die Pruefung
   auf sieben Tage Abstand zum letzten Gnadentag. Sie ist ersatzlos entfallen,
   weil Elias die Sperrfrist aufgehoben hat (Begruendung oben bei
   touchStreak()). Nicht als „tote" Funktion stehengelassen: ein Rest, den
   niemand mehr aufruft, sieht beim naechsten Lesen wie ein Versehen aus und
   wird entweder wieder angeschlossen oder als Fehler gemeldet.
   [[funktion_als_referenz_sieht_tot_aus]] */
function getStreak(){ return LS.get('vt_streak', {count:0,last:null,gnadeAm:null}); }

/* ---------- Uebungstage: der Kalender hinter der Serie (21.08.2026) --------

   Elias: „bei der 8 tage streak faende ich es gut wenn da so eine art kalender
   ist der mir zeigt an welchem datum ich so geuebt habe und wann nicht und wie
   lange das schon so geht."

   ⛔ DIE DATEN DAFUER GAB ES NICHT. `vt_streak` merkt sich nur {count, last,
   gnadeAm}, und PROGRESS haelt je Wort {box, nextReview, correct, wrong} —
   nirgends steht, an WELCHEM Tag geuebt wurde. Ein Kalender laesst sich daraus
   nicht rueckwirkend fuellen, er muss ab jetzt mitschreiben.
   [[daten_ohne_zugang]]

   Form: { "2026-08-21": 34 } — Datum zu Anzahl beantworteter Karten. Ein Wert
   von 0 heisst „an diesem Tag wurde geuebt, die Anzahl ist unbekannt": genau
   das kommt aus der Rueckrechnung unten und wird in der Anzeige auch anders
   gezeichnet, damit eine erschlossene Angabe nicht wie eine gemessene aussieht.
   [[zahlen_ohne_beleg]] */
function getUebungstage(){ return LS.get('vt_uebungstage', {}); }

function tagZaehlen(){
  const tage = getUebungstage();
  const t = todayStr(0);
  tage[t] = (tage[t] || 0) + 1;
  LS.set('vt_uebungstage', tage);
  return tage;
}

/* ⭐ Was sich aus der laufenden Serie SICHER erschliessen laesst — einmalig,
   damit der Kalender nicht bei null anfaengt.

   ⛔ Und zwar hoechstens ACHT Uebungstage zurueck, nicht `count` Tage. Grund:
   die Serie kennt einen Gnadentag (ein ausgelassener Tag laesst sie stehen),
   und gespeichert ist nur der LETZTE davon. Weiter zurueck waeren es
   moeglicherweise mehrere unbekannte Luecken, und dann traege der Kalender
   Tage ein, an denen niemand geuebt hat.
   [[kennzeichen_mit_zwei_ursachen]] [[begrenzung_haelt_messung_nicht_stand]]

   ⛔⛔ NACHGEZOGEN am 14.09.2026, und das ist der Kern der Sache. Hier stand:
   „In den letzten acht Uebungstagen kann hoechstens einer liegen — die Gnade
   ist erst nach sieben Tagen wieder zu haben —, und den kenne ich aus
   `gnadeAm`." Genau diese Annahme ist mit Elias' Entscheidung weggefallen:
   ohne Sperrfrist koennen in acht Tagen bis zu VIER Gnadentage liegen, und
   `gnadeAm` kennt nur den letzten. Der Kalender haette die uebrigen drei als
   geuebt eingetragen — eine erfundene Angabe ueber Tage, an denen nichts war,
   also genau das, was dieser Kommentar verhindern wollte.

   ⭐ Neue Grenze, und sie ist exakt statt vorsichtig: Zwischen `gnadeAm` und
   `s.last` liegt sicher keine Luecke — haette es dort eine gegeben, stuende
   `gnadeAm` spaeter. Der Tag VOR `gnadeAm` ist sicher ausgelassen. Und alles
   davor ist unbekannt. Also wird bis dorthin eingetragen und dann abgebrochen,
   statt den einen Tag zu ueberspringen und weiterzulaufen. Ohne `gnadeAm` gab
   es nie eine Gnade, die Serie ist lueckenlos, und es bleibt bei den acht.
   [[zahlen_ohne_beleg]] */
function uebungstageAusSerieErgaenzen(){
  const tage = getUebungstage();
  const s = getStreak();
  if (!s.last || !s.count) return tage;
  const ausgelassen = s.gnadeAm
    ? new Date(new Date(s.gnadeAm).getTime() - 86400000).toISOString().slice(0, 10)
    : null;
  let d = new Date(s.last), offen = Math.min(s.count, 8), geaendert = false;
  while (offen > 0){
    const tag = d.toISOString().slice(0, 10);
    /* ⛔ Abbrechen, nicht ueberspringen: hinter dem ausgelassenen Tag koennen
       ohne Sperrfrist weitere liegen, die hier niemand kennt. */
    if (tag === ausgelassen) break;
    if (tage[tag] === undefined){ tage[tag] = 0; geaendert = true; }
    offen--;
    d = new Date(d.getTime() - 86400000);
  }
  if (geaendert) LS.set('vt_uebungstage', tage);
  return tage;
}

/* ---------- Vocab helpers ---------- */
function byId(id){ return VOCAB_DATA.find(w=>w.id===id); }

/* Fisher-Yates, arbeitet auf einer Kopie. */
function shuffle(arr){
  const a = arr.slice();
  for (let i=a.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Erst mischen, dann stabil nach Box sortieren: Die Leitner-Prioritaet (niedrige
   Box zuerst) bleibt erhalten, aber innerhalb einer Box ist die Reihenfolge
   zufaellig. Ohne das Mischen kam die Sitzung in VOCAB_DATA-Reihenfolge heraus -
   da alle Woerter anfangs in derselben Box liegen, bestand eine 20er-Runde
   ausschliesslich aus Kapitel 1. */
function dueWords(){
  const t = todayStr(0);
  const due = VOCAB_DATA.filter(w => PROGRESS[w.id] && PROGRESS[w.id].nextReview <= t);
  /* Zuerst das, was am laengsten ueberfaellig ist, danach die niedrige Box.
     Vorher entschied allein die Box - eine Karte aus Box 4, die seit zwei
     Wochen faellig ist, kam damit hinter jede frische Box-1-Karte, obwohl
     genau sie am ehesten vergessen wird. Innerhalb desselben Faelligkeitstags
     bleibt es beim Zufall (Fisher-Yates vorher), sonst bestuende eine
     20er-Runde wieder nur aus Kapitel 1. */
  return shuffle(due).sort((a,b)=>
    (PROGRESS[a.id].nextReview < PROGRESS[b.id].nextReview ? -1 :
     PROGRESS[a.id].nextReview > PROGRESS[b.id].nextReview ?  1 : 0)
    || PROGRESS[a.id].box - PROGRESS[b.id].box);
}

/* ---------- Wortfelder statt Wurzeln ----------
   Ersetzt seit dem 29.07.2026 die Wurzelliste im Kategorien-Bildschirm. Elias:
   "3 random arabische Buchstaben machen fuer mich als Wortstamm keinen Sinn."
   Die Tabelle steht in wortfelder-data.js, dort auch die Begruendung, warum
   das keine erfundene Sprachinformation ist.

   Ein Wort kann in mehreren Feldern liegen - ausdruecklich gewuenscht. */

/* Nur Tatweel und Leerraum weg - die Vokalzeichen bleiben AUSDRUECKLICH stehen.
   Sie wegzuwerfen war der erste Versuch und ein Fehler, der beim Nachmessen am
   29.07.2026 auffiel: ohne Taschkil ist مِنْ min ("von") nicht mehr von مَنْ man
   ("wer") zu unterscheiden, und beide sind Partikeln - der Wortart-Filter
   trennt sie also auch nicht. مَنْ landete dadurch unter den
   Genitivpraepositionen. Deshalb wird hier buchstabengenau verglichen, und
   Schreibvarianten stehen einzeln in der Tabelle. */
function wortfeldForm(s){
  return String(s || '').replace(/ـ/g, '').trim();
}

/* Die deutsche Uebersetzung in einzelne Woerter zerlegen. Bewusst ueber die
   Zeichenklasse und nicht ueber \b: \w kennt kein ä, ö, ü, ß, und "Füße"
   haette damit Wortgrenzen mitten im Wort. */
const WORTFELD_TRENNER = /[^A-Za-zÀ-ÿ]+/;

/* Verglichen wird nur GANZ oder mit ausdruecklichem Stern am Anfang.
   Ein Versuch, deutsche Komposita ueber die Wortendung mitzunehmen ("Klassen-
   zimmer" zu "Zimmer"), stand hier kurz und wurde nach der Messung wieder
   entfernt: er zog "durchbohren" zu Ohren, "unterdruecken" und "druecken" zu
   Ruecken, "staubsaugen" und "saugen" zu Augen, "gottesfuerchtiger" zu Tiger.
   Auch eine Mindestlaenge half nicht - "praktisch" endet auf "tisch". Eine
   falsche Einordnung ist schlimmer als eine fehlende, weil man ihr glaubt;
   Komposita gehoeren deshalb ausgeschrieben in die Tabelle. */
function wortfeldTreffer(text, woerter){
  /* Seit 23.12.2026 werden die Suchwörter eines Feldes und der Text der letzten Karte nur einmal zerlegt: die Wortfelder fragen
     jede Karte hintereinander nach jedem Feld. Verglichen wird wie vorher, ganz oder mit Stern am Ende. */
  const m = wortfeldTreffer;
  if (!m.felder) m.felder = new WeakMap();
  let f = m.felder.get(woerter);
  if (!f || f.zahl !== woerter.length){
    const klein = woerter.map(roh => roh.toLowerCase());
    f = { zahl: woerter.length, ganz: new Set(klein.filter(x => !x.endsWith('*'))), anfang: klein.filter(x => x.endsWith('*')).map(x => x.slice(0, -1)) };
    m.felder.set(woerter, f);
  }
  const t = String(text || '');
  if (m.text !== t){ m.text = t; m.teile = t.toLowerCase().split(WORTFELD_TRENNER).filter(Boolean); }
  return m.teile.some(x => f.ganz.has(x) || f.anfang.some(a => x.startsWith(a)));
}

/* Steht dieses Wort buchstabengenau in einer Formenliste? */
function istEineDerFormen(w, formen){
  const form = wortfeldForm(w.sg || w.ar);
  return formen.some(f => wortfeldForm(f) === form);
}

/* Ein Feld kann mehrere Merkmale nennen; sie wirken als ODER. Gebraucht seit
   dem 29.07.2026 fuer „Adverbien": die Wortart deckt nur einen Teil ab, أَيْضاً
   „auch" steht im Abzug als `vocab` und waere sonst durchgefallen. */
function passtInsFeld(w, feld){
  /* Zwei Arten von Sperren, beide kippen einen Treffer unabhaengig davon,
     wodurch er zustande kam:
     `nicht`       - deutsche Doppeldeutigkeit ("ich weiss nicht" ist keine Farbe)
     `nichtFormen` - einzelne Woerter, die die Wortart des Abzugs falsch einordnet.
                     Siehe die Begruendung zu تَحْتَ und هُنَا in wortfelder-data.js:
                     Elias' Unterricht nennt sie Nomen, der Abzug nennt sie
                     Partikeln. Der Abzug bleibt unangetastet, die Ansicht folgt
                     dem Unterricht. */
  if (feld.nicht && wortfeldTreffer(w.de, feld.nicht)) return false;
  if (feld.nichtFormen && istEineDerFormen(w, feld.nichtFormen)) return false;

  if (feld.typ){
    const typen = Array.isArray(feld.typ) ? feld.typ : [feld.typ];
    if (typen.includes(w.type)) return true;
  }
  /* `formen` nimmt Partikeln UND Grammatik-Eintraege: لِ steht im Abzug als
     `grammar`, ist aber dieselbe Genitivpraeposition wie فِي. Ein Nomen kann
     hier nicht hineinrutschen, weil buchstabengenau mit Taschkil verglichen
     wird. */
  if (feld.formen && ['particle', 'grammar'].includes(w.type)
      && istEineDerFormen(w, feld.formen)) return true;

  if (feld.woerter && wortfeldTreffer(w.de, feld.woerter)) return true;
  return false;
}

const OHNE_WORTFELD = 'Noch ohne Wortfeld';

function wortfelder(){
  /* Nur die Woerter, die Elias kennt - seine Vorgabe vom 30.07.2026. Vorher stand
     hier buchVokabeln(), also alle 24 Kapitel des geladenen Buchs; unter "Tiere"
     standen dadurch Tiere aus Kapiteln, die er im Kurs noch nicht hatte. */
  const quelle = (typeof bekannteVokabeln === 'function') ? bekannteVokabeln()
               : (typeof buchVokabeln === 'function') ? buchVokabeln() : VOCAB_DATA;
  const tabelle = (typeof WORTFELDER !== 'undefined') ? WORTFELDER : [];
  const map = {};
  const rest = [];
  quelle.forEach(w => {
    let getroffen = false;
    tabelle.forEach(feld => {
      if (!passtInsFeld(w, feld)) return;
      (map[feld.name] = map[feld.name] || []).push(w.id);
      getroffen = true;
    });
    if (!getroffen) rest.push(w.id);
  });
  /* Der Rest steht bewusst mit drin und bewusst ganz unten: eine Vokabel darf
     durch diese Ansicht nicht unauffindbar werden. */
  if (rest.length) map[OHNE_WORTFELD] = rest;
  return map;
}
/* Gehoert diese Vokabel zur aktuellen Auswahl aus Buch und Kapiteln?

   Steht bewusst als EIGENE Funktion und nicht mehr nur in currentPool():
   dieselbe Frage muss auch eine LAUFENDE Runde beantworten koennen.

   ⚠️ Elias am 30.07.2026: "ich habe gerade ein bisschen die vokabelkarteien
   gemacht und sehe hier woerter die erst in spaeteren kapiteln haetten dran
   kommen sollen, obwohl ich nur kapitel 1-9 ausgewaehlt habe."
   Nachgestellt und bestaetigt: der Filter selbst rechnete richtig, aber eine
   schon LAUFENDE Runde behielt ihre Woerter. Wer mitten in einer Runde die
   Kapitel umstellt, lernte weiter Kapitel 13, 16, 18, 24 - im Browser gemessen.
   Die Runde wird jetzt mitgezogen, siehe passeRundeAnAuswahlAn() in
   js/lernen.js.

   Seit dem 11.08.2026 koennen MEHRERE Lehrwerke gleichzeitig gewaehlt sein,
   jedes mit seiner eigenen Kapitelauswahl (js/buecher.js). Der Buchfilter
   bleibt trotzdem noetig: ohne ihn mischten sich alle geladenen Buecher in
   eine Runde, auch die abgewaehlten - und die Kapitelnummern darunter meinen
   in jedem Buch etwas anderes.

   Eigene Vokabeln laufen bewusst in jeder Auswahl mit. Sie gehoeren zu keinem
   Buch, deshalb entscheidet ueber sie ein eigener Schalter - und zwar mit
   genau der Bedeutung, die der alte 'personal'-Eintrag in selectedChapters
   hatte: solange nirgends eingeengt wurde, sind sie dabei; sobald irgendwo
   Kapitel gewaehlt sind, nur noch wenn ihr Schalter an ist. */
/* Hängt dieser Fachbegriff an einer Regel, die Elias von den Karteikarten
   gestrichen hat? Die Begründung steht unten in passtZurAuswahl().

   ⛔ Gelesen wird `nichtAufKarteikarten`, NICHT `ausgeblendet`. Das sind zwei
   verschiedene Entscheidungen, und Elias hat sie am 19.08.2026 ausdrücklich
   getrennt: „genau die regeln die ich eben bearbeitet habe galten nur den
   karteikarten … seperat mache ich das mit dem satzmodus bzw uebungsmodus."
   Wer hier das falsche Feld liest, nimmt ihm Wörter aus dem Satzmodus, die er
   dort behalten wollte. [[zwei_stellen_eine_entscheidung]]

   ⚠️ Nur Fachbegriffe (`book:'grammar'`). Eine gewöhnliche Buchvokabel trägt
   kein `regel`-Feld, aber die Einschränkung steht trotzdem da: sie sagt dem
   nächsten Leser, worauf sich das hier bezieht. */
function fachbegriffFolgtRegel(w){
  if (!w || w.book !== 'grammar' || !w.regel) return false;
  if (typeof GRAMMAR_RULES === 'undefined' || !Array.isArray(GRAMMAR_RULES)) return false;
  const r = GRAMMAR_RULES.find(x => x && x.id === w.regel);
  return !!(r && r.nichtAufKarteikarten);
}

function passtZurAuswahl(w){
  /* ⚠️ Seit dem 17.08.2026 steht die WISSENSGRENZE vor der Auswahl. Elias:
     "die wurzeln, hörmodus und so die sollen je nach meinem wissensstand (also
     den kapiteln) sich erweitern oder begrenzen. die sollen daran verknüpft
     sein."

     Vorher entschieden hier nur Buch und Kapitel-Chips. Mit "Alle" angehakt
     kamen deshalb alle 311 Woerter des geladenen Buchs in die Kartei - im
     Browser gemessen, davon **140 ausserhalb seines Lernbestands**, allein
     Kapitel 24 mit 67. Die Chips sind eine Einengung von Hand; sie waren nie
     als Wissensgrenze gedacht, haben sie aber faktisch ersetzt.

     Diese eine Zeile wirkt auf ALLES, was ueber currentPool() laeuft: faellige
     Karten und - ueber passeRundeAnAuswahlAn() - auch
     eine schon laufende Runde. */
  if (typeof istBekannt === 'function' && !istBekannt(w)) return false;
  /* ⛔ „Kenne ich schon" steht GANZ VORNE, vor jedem anderen Ja. Weiter unten
     geben mehrere Zweige ein bedingungsloses `return true` zurueck (eigene
     Vokabeln, Fachbegriffe) - stuende die Pruefung dahinter, waere sie fuer
     genau die Woerter wirkungslos, ohne dass es je auffiele. */
  if (typeof kennErSchon === 'function' && kennErSchon(w)) return false;
  /* ⛔⛔ EIN FACHBEGRIFF FOLGT SEINER REGEL (22.09.2026).

     Elias an drei Karteikarten hintereinander — Verbalsatz, Sonnenbuchstaben,
     Hamzat al-waṣl —: „woher kommt diese vokabel, ich weiß nicht ob es sich
     lohnt die zu lernen. woher ist sie?" und zur dritten knapp „das auch".

     Alle drei hingen an einer Regel, die er am 19.08.2026 SELBST von den
     Karteikarten gestrichen hatte. Zu den Sonnenbuchstaben wörtlich: „diese
     sachen koennen auch noch im satzmodus gerne bleiben auch das mit sonne und
     mond ABER NICHT BEI DEN KARTEIKARTEN als erklaerung." Die Regel verschwand
     daraufhin; der Fachbegriff dazu blieb — und der ist selbst eine Karteikarte.
     Seine Entscheidung wurde also durch die Hintertür wieder aufgehoben.

     ⭐ Gemessen am selben Abend: 13 der 61 Fachbegriffe hängen an einer solchen
     Regel. Deshalb steht hier eine ABLEITUNG und keine Liste mit dreizehn
     Kennungen: er hat drei Einzelfälle genannt, die Ursache ist bei allen
     dieselbe, und ein vierzehnter Fall fiele sonst wieder durch.
     [[allgemeine_regel_statt_listeneintrag]] · [[wirkung_an_der_quelle_stilllegen]]

     ⛔⛔ ÜBERHOLT AM 23.09.2026, 15:08 — und zwar gegen diese Ableitung:
     „Das Wort bleibt vollständig in der App: Satzmodus, Suche, Hörmodus" stand
     hier. Einen Tag später sah er مُطَابَقَة im Hörmodus: „das ist keine vokabel
     die ich lernen möchte … ich hattte spezifisch darum gebeten akkusativ,
     genitiv und nominativ und vielleicht noch eine hand voll weitere zu haben
     aber nicht solceh dinge." Die Ableitung hatte ausgerechnet diese drei
     erwischt und مُطَابَقَة durchgelassen — sie hing an einem Merkmal (Regel
     von den Karteikarten gestrichen), das mit seinem Grund („habe ich nicht in
     Auftrag gegeben") nur zufällig bei den drei Beispielen zusammenfiel.
     Seitdem entscheidet VOR allem anderen fachbegriffBestellt(): ein nicht
     bestellter Fachbegriff kommt gar nicht erst in VOCAB_DATA.
     ⚠️ Die Ableitung bleibt trotzdem stehen: sie trifft jetzt nur noch
     bestellte Begriffe, und dort genau einen sichtbar — gram-marfu, dessen
     Kapitel-24-Zwilling 50470 „(gr) im Nominativ" schon in der Kartei steht.
     Ohne sie stünde Nominativ dort zweimal. Wer sie entfernt, muss vorher
     gram-marfu einer Buchkarte zuordnen (`buchTausch`, seine Grundregel vom
     16.09.2026) — sonst steht es doppelt. werkzeuge/pruefe-fachbegriff-auftrag.mjs
     meldet jeden bestellten Begriff, den sie aus der Kartei nimmt. */
  if (typeof fachbegriffFolgtRegel === 'function' && fachbegriffFolgtRegel(w)) return false;
  /* ⭐ Steht die Karte für ein Wort der Gruppe „Koran häufigste", das er dort gewählt
     hat, gehört sie in seine Auswahl — auch wenn ihr eigenes Kapitel nicht angehakt
     ist (11.10.2026, Begründung bei koranVertritt() in js/buecher.js). Nach „Kenne ich
     schon" und nach der Fachbegriff-Regel: beide sind seine Absagen und gehen vor. */
  if (typeof koranVertritt === 'function' && koranVertritt(w)) return true;
  /* ⛔⛔ HIER STAND EIN BEDINGUNGSLOSES `return true` FUER EINZELN
     FREIGESCHALTETE WOERTER — und das war zu viel. (07.09.2026)

     Elias: „ich habe eben nur kapitel 1 ausgewählt weil ich was gucken wollte
     bei den karteikarten und habe die seite neu geladen und app geschlossen
     udn wieder geöffnet und trotzdem kommt eine kartei aus kapitel 24. ja ich
     habe kapitel 24 nicht aktiv angehabt, es ist eine ausnahme freigeschaltete
     vokabel aber sie sollte so wie meine eigenen hinzugefügten vokabeln
     behandelt werden solange ich nicht wirklich bis an das kapitel angekommen
     bin beziehungsweise es freigeschalten habe“

     ⭐ Die alte Begruendung („sonst waere das Freischalten wirkungslos“) war
     richtig und ist es weiter — sie rechtfertigt nur kein `return true` VOR
     dem Kapitelfilter. Beides zusammen geht: der Filter entscheidet zuerst,
     und erst wenn er das Wort ablehnt, greift die Regel fuer die eigenen
     Woerter ein Stueck weiter unten. Damit ist ein einzeln freigeschaltetes
     Wort aus einem GEWAEHLTEN Kapitel weiter ganz normal dabei.

     ⚠️ Die Wissensgrenze in istBekannt() (Zeile 165) bleibt unberuehrt: das
     Wort gilt weiter als gekonnt und zaehlt in Statistik und Wortfeldern mit.
     Es faellt nur aus einer Auswahl heraus, in der er es nicht sehen will —
     das sind zwei verschiedene Fragen, und genau ihre Vermischung war der
     Fehler. [[sein_ist_nicht_wirken]] */
  const karte = (SETTINGS.buecher && typeof SETTINGS.buecher === 'object')
    ? SETTINGS.buecher : { 'madina-1': [] };
  /* ⚠️ Hier stand bis zum 20.08.2026 ein eigener Zweig fuer die Fachbegriffe
     mit der Begruendung „Nicht hinter Eigene verstecken". Elias hat das an
     diesem Tag ausdruecklich umgedreht: „ich möchte das all diese begriffe und
     zukünftige einfach als meine eigenen begriffe gelten. sie sollen alle unter
     eigene vokabeln sein."
     ⛔ Das hat eine Folge, die er kennen muss: sie haengen jetzt am
     „Eigene"-Chip. Solange er KEIN Kapitel eingeengt hat, laufen sie wie bisher
     immer mit; hat er eingeengt und „Eigene" nicht angehakt, sind sie weg. */
  if (w.chapter === 'personal'){
    const eng = (typeof irgendwoEingeengt === 'function') ? irgendwoEingeengt() : false;
    return !eng || !!SETTINGS.eigeneGewaehlt;
  }
  /* ⭐ Dieselbe Regel wie fuer 'personal' vier Zeilen weiter oben — bewusst
     woertlich dieselbe, denn Elias hat genau das verlangt: „sie sollte so wie
     meine eigenen hinzugefügten vokabeln behandelt werden“. Solange nirgends
     eingeengt ist, laeuft das Wort mit; sobald er Kapitel gewaehlt hat, nur
     noch ueber den „Eigene“-Chip. */
  const wieEigene = () => {
    if (!(typeof istEinzelnFrei === 'function' && istEinzelnFrei(w))) return false;
    const eng = (typeof irgendwoEingeengt === 'function') ? irgendwoEingeengt() : false;
    return !eng || !!SETTINGS.eigeneGewaehlt;
  };

  const kapitel = karte[w.book];
  if (!Array.isArray(kapitel)) return wieEigene();    /* Buch nicht gewaehlt */
  if (kapitel.length && kapitel.indexOf(w.chapter) < 0) return wieEigene();
  return true;
}

/* „Nur falsche Wörter üben" (weakWords, pruefeNurFalscheModus, der Knopf auf
   der Startseite) ist seit v591 raus. Elias am 24.09.2026: „nur falsche wörter
   üben kann weg aus der app, hat keinen nutzen". */
function currentPool(){
  return dueWords().filter(passtZurAuswahl);
}

/* ⭐⭐ DER TAGESDECKEL — „heute 10, der Rest wartet" statt „312 fällig"
   ================================================================
   Elias am 07.09.2026 zum Vorschlag: „das ist gut". Und sein eigenes Argument
   dafür, aus dem Kommentarfaden davor: „wenn die runden durchschnittlich 15
   min dauern und ich dann weiß das sie wirklich ewig dauern dann ist doch auch
   nicht gut oder."

   Der Rückstand verschwindet nicht — er hört nur auf, als Zahl im Weg zu
   stehen. Bei ADHS ist die typische Verlaufsform nicht Nachlassen, sondern
   **Abbruch**; Anki-Nutzer steigen ab etwa 200–300 offenen Karten aus.

   ⛔⛔ DIE ZUSAMMENSETZUNG IST DIE EIGENTLICHE ARBEIT, NICHT DIE ZAHL.
   Eine reine Sortierung nach Fälligkeit funktioniert hier NICHT: Box 1 hat
   Intervall 0, ihre Wörter sind also JEDEN Tag fällig (gemessen 06.09.2026:
   80 von 171). Sie würden alle Plätze dauerhaft belegen, und Box 4 und 5
   (zusammen 70 Wörter) kämen nie dran — sie verfielen still, während die
   Anzeige „alles erledigt" zeigt. Genau die Sorte Ausfall, die sich nie meldet.
   [[ausfall_ist_unsichtbar_gebaut]]

   Deshalb eine feste Quote: ein Teil der Plätze gehört den Wiederholungen aus
   Box 2–5, der Rest dem Stau in Box 1. Fehlt eine Seite, füllt die andere auf —
   ein leerer Platz wäre schlechter als ein Platz aus der falschen Gruppe.

   ⚠️ Die Sortierung stimmt schon (`dueWords()`: am längsten überfällig zuerst,
   dann niedrige Box). Der Deckel schneidet also oben ab, nicht irgendwo.

   ⛔ Und er verstellt die WAHRHEIT nicht: `currentPool()` bleibt ungedeckelt.
   Wer wissen will, wie viel wirklich offen ist — die Statistik —, fragt
   weiter dort. */
const DECKEL_AUS = 0;
/* ⭐⭐ SEIT 25.09.2026 FÜNF ZU FÜNF (vorher 4 von 10 für Box 1, seit 07.09.).
   Elias zum Plan „5 an Box 1, 5 an Box 2 bis 5; ein Box-1-Platz immer für das
   Wort, das du am längsten falsch hattest; die anderen zuerst neue, dann
   weitere falsche; angefangene Runde nach derselben Regel auffüllen": „das
   klingt gut. mach das".
   Gemessen vorher (24.09., sein Stand): morgen 211 fällig, davon Box 1: 159
   (61 nie beantwortet) — die 4 Box-1-Plätze gingen komplett an neue Karten,
   rund 100 falsch beantwortete kamen wochenlang nicht dran. Die Wiederholungen
   behalten 5 feste Plätze (Box 5 allein braucht bei ihm ≈ 3,7 am Tag).

   ⭐⭐ SEIT v603 (25.09.2026) EIN DRITTEL — als UNTERGRENZE. Elias zum Plan
   „Box 1 fest ein Drittel, je 10 Karten ein Platz fürs am längsten falsche
   Wort, sonst neue zuerst; Wiederholungen nach Verspätung, keine festen Plätze
   je Box": „lass uns box 6 einführen und box 7 auch … und ja vorerst bleibe
   ich bei 15 karten". Mehr als ein Drittel bekommt Box 1 nur, wenn an dem Tag
   weniger Wiederholungen fällig sind als Plätze da sind — und auch dann erst
   NACH den noch nicht fälligen Box-2/3-Karten (seine Idee, siehe
   vorziehVorrat()). Gerechnet (Leitner-Modell mit seinen gemessenen Quoten,
   scratchpad/box-sim13.mjs): Box 1 GENAU ein Drittel und freie Plätze leer
   ließe nach 4 Monaten 187 neue Wörter liegen, mit Weitergabe an Box 1 35. */
const DECKEL_ANTEIL_BOX1 = 1 / 3;

function tagesDeckel(){
  const d = SETTINGS && SETTINGS.tagesDeckel;
  return Number.isFinite(d) && d > 0 ? d : DECKEL_AUS;
}

/* ⭐⭐ NEUE VOKABELN ZUERST (16.09.2026)
   ================================================================
   Gemessen an seinem Stand um 20:21: die zwölf Karten dieses Abends standen
   hinter 170 älteren Box-1-Karten — bei 4 Box-1-Plätzen je Runde etwa 43
   Runden, bevor die erste kam. Gefragt: „Sollen Karten, die noch nie abgefragt
   wurden, früher drankommen?" — Elias: „ja", und gleich danach als Regel:
   „generell wenn neue vokabeln kommen vorallem bei neuem kapiteln oder büchern
   dann bekomen die immer den vorzug weil das sind die mit denen ich arbeiten
   werde".

   „Neu" heißt: ein Fortschrittseintrag, der noch NIE beantwortet wurde (weder
   richtig noch falsch). Unter ihnen zuerst die jüngsten: `nextReview` ist bei
   einer nie beantworteten Karte der Tag, an dem sie zu ihm kam — ein neues
   Kapitel geht so auch vor neuen Karten, die schon länger unbeantwortet liegen.
   Gleicher Tag: die Mischung aus dueWords() bleibt (sort ist stabil).
   ⛔ In der Tagesration NUR innerhalb der Box-1-Plätze. Die Wiederholungen aus
   Box 2–5 behalten ihren Anteil — ohne sie verfielen Box 4 und 5 still (siehe
   oben); „Vorzug" heißt vor den ALTEN Box-1-Karten, nicht vor dem Behalten. */
function nieAbgefragt(w){
  const p = w && PROGRESS[w.id];
  return !!p && !(Number(p.correct) > 0) && !(Number(p.wrong) > 0);
}
/* ⛔⛔ KENNT ER ES — ODER HAT ER ES WENIGSTENS SCHON GESEHEN? (20.10.2026)
   Elias, mit einem Bild der Hörfrage „schmerzhaft" (alīm, aus „Koran häufigste"): „die vokabel hab
   ich noch nie gesehen. du sollst sichergehen, dass ich wirklich nur die vokabeln dran genommen
   werden auch an plurals die ich bereits kenne oder zumindest mal gesehen habe. beim hören sind
   einige diesbezüglich falsch".
   „Bekannt" (istBekannt() oben) heißt nur: das Wort liegt in seiner Auswahl, die Lernkarte darf es
   ihm vorstellen. Gesehen hat er es erst, wenn er es auf einer Lernkarte bewertet hat — oder es
   steht über Box 1 (eine Antwort, die Box-Reihe der Infokarte oder ein mitgebrachter Stand). Die
   Infokarte eines neuen Wortes und die Übung in der Mitte der Runde schreiben nichts (answer() in
   js/lernen.js); gezählt wird die Abfrage am Ende derselben Runde.
   MEINE Grenze, nicht sein Satz: ein Wort, das schon in der Lerngruppe steht (p.gruppe), aber noch
   keine Antwort hat, gilt NICHT als gesehen — vielleicht hat er die Runde vor dieser Karte beendet.
   Gemessen am 20.10.2026 (sein Stand, 05:15): 0 solche Wörter im Hörvorrat.
   Bewacht von werkzeuge/pruefe-hoer-auswahl.mjs. */
function schonGesehen(w){
  /* ⭐ Was er ganz ans Ende gestellt hat (ganzHinten() unten), gilt hier als NICHT gesehen —
     dann nehmen es Hörmodus, Übungen, Satzmodus und Wurzelübung nicht, die alle hier fragen.
     Elias (26.10.2026) auf meinen Hinweis, Übungen und Satzmodus nähmen nur gesehene Wörter und
     „Ingenieursfakultät" könne dort noch vorkommen: „mach da auch weg". Den Hörmodus (gleiche
     Grenze, im selben Bericht zuerst genannt) zähle ich dazu — MEINE Lesart seines „auch". */
  if (typeof ganzHinten === 'function' && ganzHinten(w)) return false;
  const p = w && PROGRESS[w.id];
  return !!p && (Number(p.correct) > 0 || Number(p.wrong) > 0 || (Number(p.box) || 1) >= 2);
}
/* ⭐⭐ GANZ ANS ENDE (26.10.2026) — Elias, mit dem Bild seiner Suche (die drei Fakultäten aus
   Madina 1, Kapitel 14): „diese 3 wörter will ich jetzt nicht lernen. packe sie ganz ans ende der
   liste damit ich diese wörter von den 3 büchern am letzten lerne".
   Die drei Karten: 45929 medizinische Fakultät, 45930 Ingenieursfakultät, 45931 Wirtschaftsfakultät.
   Sie kommen HINTER jede andere Box-1-Karte, neue wie schon begonnene, auch hinter die Gruppe
   „Koran häufigste" (neueZuerst() unten). Weg sind sie nicht: ist sonst nichts mehr da, kommen sie
   dran — er will sie zuletzt lernen, nicht nie.
   ⚠️ 45930 stand bei ihm seit dem 23.10. in der Lerngruppe (2× falsch; gemessen an seinem Stand von
   26.10., 19:01). Ein Mitglied bleibt, bis er es mit „gut" beantwortet — darum zählt eine Karte
   dieser Liste nicht als Gruppenwort (istGruppenwort() unten), sonst käme sie weiter jeden 2. Tag.
   Sein Fortschritt bleibt unberührt: kein Code schreibt dafür in seinen Stand.
   MEINE Bauart, nicht seine Vorgabe: die Liste steht im Code (wie FREISCHALTEN_AUF_WUNSCH) und wird
   nur auf seinen Wunsch erweitert. Kommen die drei am Ende doch dran, zählen sie nicht als
   Gruppenwort und können dann täglich kommen statt jeden 2. Tag. Bewacht von test-ganz-hinten.mjs. */
function ganzHinten(w){
  /* Holt er eine davon selbst mit „Freischalten“ nach vorn, gilt das (19.12.2026). */
  if (typeof vorgeholt === 'function' && vorgeholt(w)) return false;
  return !!w && ['45929', '45930', '45931'].includes(String(w.id));
}
function neueZuerst(liste){
  const neu = [], rest = [];
  for (const w of liste) (nieAbgefragt(w) ? neu : rest).push(w);
  const tag = w => String((PROGRESS[w.id] && PROGRESS[w.id].nextReview) || '');
  /* v654: nach der Ankunft der Karte bei ihm, die jüngste zuerst — das ist der
     Tag des Eintrags ODER, wenn später, der Zeitpunkt, zu dem er ihr Kapitel
     freigeschaltet hat (ankunftMs() unten). Der typeof-Test hält Prüfstände
     lauffähig, die nur diese Funktion aus dem Quelltext schneiden. */
  const anVon = (typeof ankunftMs === 'function') ? ankunftMs : (w => Date.parse(tag(w) + 'T00:00:00') || 0);
  /* Je Karte einmal ausgerechnet, nicht bei jedem Vergleich (23.12.2026). */
  const anW = new Map(neu.map(w => [w, anVon(w)])), an = w => anW.get(w);
  const jeKarte = f => { const m = new Map(); return w => { let r = m.get(w); if (r === undefined) m.set(w, r = f(w)); return r; }; };
  /* Bei gleicher Ankunft (der Zeitpunkt des Freischaltens ist unbekannt): im
     selben Buch das SPÄTER angehakte Kapitel zuerst — kapitelRang() unten. */
  /* ⚠️ Erst nach dem Buch, dann nach dem Rang: ein Vergleich, der nur im
     selben Buch entscheidet und zwischen zwei Büchern „gleich" sagt, ist
     keine Ordnung — das Sortieren ließe dann stehen, was es umstellen soll
     (im Prüfstand gemessen: 10, 12, 11 blieb 10, 12, 11). */
  const mitRang = typeof kapitelRang === 'function';
  /* ⭐ DIE GRUPPE „KORAN HÄUFIGSTE" (11.10.2026) — zwei Regeln, von zwei Leuten:
     - Untereinander nach Häufigkeit, das häufigste zuerst. Das ist SEIN Satz: „und da
       sollen erstmal die wörter kommen die am häufigsten sind". `koranRang` trägt
       jede Karte der Gruppe (koranKarten() in js/buecher.js).
     - HINTER den übrigen neuen Karten. Das war zuerst MEINE Ableitung: hakt er
       die Gruppe an, bekommen bis zu 255 Karten den Tag von heute, und nach der
       Regel darüber („jüngste Ankunft zuerst") kämen sie alle VOR den neuen
       Wörtern aus seinem Unterricht. Seine Regel vom 16.09. nennt aber ihren Grund —
       „weil das sind die mit denen ich arbeiten werde" —, und das sind die
       Unterrichtswörter.
       ⭐ Seit dem 11.10.2026 ist es SEINE Entscheidung. Meine Frage an ihn, mit
       diesem Beispiel: „Bei dir warten 75 neue Wörter aus dem Unterricht. So wie
       es jetzt gebaut ist, kommen die zuerst, das erste Koranwort käme in rund
       drei Wochen. Soll stattdessen jeden Tag ein Platz für ein Koranwort frei
       sein?" — Elias: „Nein, Unterricht zuerst". ⛔ Also keinen täglichen Platz
       für ein Koranwort einbauen, solange er es nicht anders sagt.
       ⭐⭐ Am 19.10.2026 hat er es anders gesagt: „ich möchte übrigens einen slot in
       meinen 15 vokabeln für die häufigsten koranwörter haben damit ich immer
       stück für stück neue koranwörter lerne." Dieser EINE Platz steht in
       lerngruppeHeute() unten (der Koran-Platz); diese Ordnung hier bleibt für
       alle anderen Plätze, also weiter Unterricht zuerst.
     ⚠️ Erst „Gruppe ja/nein", dann innerhalb: sonst wäre es keine Ordnung (siehe
     die Warnung zum Buch darüber). Der Buchname steht hier als Text, weil
     Prüfstände nur diese Funktion aus dem Quelltext schneiden (KORAN_BUCH steht
     in js/buecher.js). */
  /* Was er mit „Freischalten“ vorgeholt hat, steht vor allen anderen neuen Wörtern (vorgeholt() oben, 19.12.2026). */
  const vor = (typeof vorgeholt === 'function') ? vorgeholt : (() => false);
  const koran = jeKarte(w => !!w && w.book === 'koran-haeufig');
  /* Gleiche Ankunft in zwei Büchern: in der Reihenfolge der Bücher (bis 20.12.2026 nach dem Alphabet der Kennungen). */
  const raenge = (typeof buchRaenge === 'function') ? buchRaenge() : new Map();
  const buchRang = w => { const n = raenge.get(w.book); return n === undefined ? 99 : n; };
  neu.sort((a, b) => {
    const va = vor(a), vb = vor(b);
    if (va !== vb) return va ? -1 : 1;
    if (va) return (Number(EINZELN[b.id].zeit) || 0) - (Number(EINZELN[a.id].zeit) || 0);
    const ka = koran(a), kb = koran(b);
    if (ka !== kb) return ka ? 1 : -1;
    if (ka) return (Number(a.koranRang) || 0) - (Number(b.koranRang) || 0);
    return (an(b) - an(a))
      || (mitRang ? ((buchRang(a) - buchRang(b)) || String(a.book).localeCompare(String(b.book)) || (kapitelRang(b) - kapitelRang(a))) : 0);
  });
  /* ⭐ Ganz ans Ende (ganzHinten() oben): hinter alle neuen UND alle schon begonnenen
     Box-1-Karten. Der typeof-Test hält Prüfstände lauffähig, die nur diese Funktion schneiden. */
  const hinten = (typeof ganzHinten === 'function') ? ganzHinten : (() => false);
  const alle = neu.concat(rest);
  return alle.filter(w => !hinten(w)).concat(alle.filter(hinten));
}

/* ⭐⭐ DIE AKTUELLSTEN KAPITEL ZUERST (v654, 05.10.2026)
   ================================================================
   Gemessen an seinem Stand am 05.10.2026: der Eintrag einer Karte entsteht,
   sobald ihr Buch geladen ist — für ALLE Kapitel, auch die noch nicht
   freigeschalteten. `nextReview` einer nie bewerteten Karte ist deshalb der
   Tag der Anlage, nicht der Tag, an dem er das Kapitel freigeschaltet hat:
   alle 88 nie bewerteten Karten von Madina 1 trugen 2026-08-11, alle 218 von
   Bayna Yadayk 1 trugen 2026-08-29. Das am 04.10. freigeschaltete Kapitel 13
   von Madina 1 stand damit HINTER 52 neuen Wörtern aus Bayna Yadayk — gegen
   seine Regel vom 16.09. (oben bei nieAbgefragt()).
   Meine Frage an ihn, mit diesem Beispiel: „Sollen die Wörter aus Kapitel 13
   zuerst kommen?" — Elias: „zu erst die. immer die aktuellsten und dann die
   zweit aktuellsten usw."

   Also: neue Wörter in der Reihenfolge, in der er ihre Kapitel freigeschaltet
   hat — das zuletzt freigeschaltete zuerst. Dafür wird der Zeitpunkt je
   Kapitel festgehalten: `SETTINGS.kapitelSeit` = { Buch: { Kapitel: ms } },
   mit `_seit` = seit wann überhaupt mitgeschrieben wird. Er steht in den
   Einstellungen, weil die feldweise abgeglichen werden und eine ältere
   App-Fassung auf dem anderen Gerät ein unbekanntes Feld mitträgt (ein eigener
   Abgleich-Schlüssel ginge dort beim Ablegen verloren).

   ⚠️ MEINE Bauart, nicht seine Vorgabe:
   - Wann ein Kapitel freigeschaltet wurde, das schon VOR dem Mitschreiben
     gewählt war, weiß die App nicht (Wert 0). Für vier davon ist es gemessen:
     KAPITEL_SEIT_GEMESSEN — der Augenblick, in dem die Routine „neue Kapitel"
     sein Häkchen zum ersten Mal sah (Automation/.state/neue-kapitel.json,
     gelesen am 05.10.2026). Für alle übrigen gilt wie bisher der Tag des
     Eintrags.
   - Hakt er ein Kapitel ab und später wieder an, zählt das spätere Anhaken:
     dann arbeitet er wieder damit.
   - Eigene Vokabeln und einzeln freigeschaltete Karten haben kein Kapitel in
     seiner Auswahl; für sie bleibt der Tag des Eintrags (bei einer eigenen
     Vokabel ist das der Tag, an dem er sie angelegt hat).
   Geprüft von test-kapitel-zuerst.mjs, mit Störtests. */
const KAPITEL_SEIT_GEMESSEN = {
  'madina-1':       { 13: 1791136763384 },                                       /* 04.10.2026, 19:59 */
  'bayna-yadayk-1': { 3: 1790092438635, 4: 1790187420558, 5: 1790722887307 }     /* 22.09., 23.09., 30.09.2026 */
};
/** Seit wann das Kapitel dieser Karte freigeschaltet ist (ms), 0 = unbekannt. */
function kapitelSeitMs(w){
  if (!w || w.book == null || w.chapter == null) return 0;
  const buch = String(w.book), kap = String(w.chapter);
  const s = (typeof SETTINGS !== 'undefined' && SETTINGS && SETTINGS.kapitelSeit) ? SETTINGS.kapitelSeit[buch] : null;
  const gemerkt = Number(s && s[kap]) || 0;
  if (gemerkt > 0) return gemerkt;
  const g = KAPITEL_SEIT_GEMESSEN[buch];
  return Number(g && g[kap]) || 0;
}
/** An welcher Stelle seiner Auswahl das Kapitel dieser Karte steht (−1 = nicht
    gewählt). Die Liste hält die Reihenfolge des Anhakens — am 06.10.2026 im
    Quelltext nachgelesen: der Klick auf einen Kapitel-Chip (js/navigation.js,
    `data-chfilter`) hängt ein neu angehaktes Kapitel HINTEN an und nimmt ein
    abgehaktes heraus; alle übrigen Stellen lesen die Liste nur (indexOf,
    length), sortiert wird sie nirgends. In seinem Stand steht Madina 1 als
    [1,2,3,4,5,7,6,8,…], Kapitel 7 also vor 6. Damit gilt „die aktuellsten
    zuerst" auch für die Kapitel, deren Zeitpunkt unbekannt ist: Madina 12 vor
    11 vor 10.
    ⚠️ „Alle" leert die Liste (leer = alle Kapitel, kapitelAuswahl() in
    js/buecher.js). Dann gibt es keine Reihenfolge des Anhakens: jede Karte
    bekommt −1, und die Karten bleiben untereinander, wie sie ankommen. */
function kapitelRang(w){
  const l = (typeof SETTINGS !== 'undefined' && SETTINGS && SETTINGS.buecher && w) ? SETTINGS.buecher[String(w.book)] : null;
  return Array.isArray(l) ? l.map(String).indexOf(String(w.chapter)) : -1;
}
/** Wann eine nie bewertete Karte zu ihm kam: der Tag ihres Eintrags oder, wenn
    später, das Freischalten ihres Kapitels. */
function ankunftMs(w){
  const p = w && PROGRESS[w.id];
  const eintrag = Date.parse(String((p && p.nextReview) || '') + 'T00:00:00') || 0;
  return Math.max(eintrag, kapitelSeitMs(w));
}
/** Beim Speichern der Einstellungen: ein Kapitel, das HIER eben dazugekommen
    ist, bekommt den Zeitpunkt von jetzt. `alt` = der bisher gespeicherte
    Stand. Ohne ihn (erster Start) gibt es nichts zu vergleichen. */
function kapitelNeuAngehakt(alt){
  const vorher = (alt && alt.buecher && typeof alt.buecher === 'object') ? alt.buecher : null;
  const jetztB = SETTINGS && SETTINGS.buecher;
  if (!vorher || !jetztB || typeof jetztB !== 'object') return;
  const jetzt = Date.now();
  for (const buch of Object.keys(jetztB)){
    if (!Array.isArray(jetztB[buch])) continue;
    const war = new Set((Array.isArray(vorher[buch]) ? vorher[buch] : []).map(String));
    for (const kap of jetztB[buch]){
      if (war.has(String(kap))) continue;
      const ganz = (SETTINGS.kapitelSeit && typeof SETTINGS.kapitelSeit === 'object') ? SETTINGS.kapitelSeit : {};
      const jeBuch = Object.assign({}, ganz[buch]);
      jeBuch[String(kap)] = jetzt;
      SETTINGS.kapitelSeit = Object.assign({}, ganz, { [buch]: jeBuch });
    }
  }
}
/** Nach dem Abgleich (gleicheAb() in js/sync.js): gewählte Kapitel ohne
    Zeitpunkt nachtragen. Beim ALLERERSTEN Mal sind das die Kapitel von vor dem
    Mitschreiben — sie bekommen 0 („unbekannt"), nicht jetzt: sonst gälten alle
    auf einmal als eben freigeschaltet. Danach heißt ein fehlender Zeitpunkt:
    auf einem Gerät mit älterer App-Fassung angehakt — dann zählt jetzt.
    ⛔ Erst nach dem Zusammenführen, damit die Auswahl des anderen Geräts
    schon da ist. @returns {boolean} true, wenn etwas nachgetragen wurde. */
function kapitelSeitNachziehen(){
  const b = SETTINGS && SETTINGS.buecher;
  if (!b || typeof b !== 'object') return false;
  const alt = (SETTINGS.kapitelSeit && typeof SETTINGS.kapitelSeit === 'object') ? SETTINGS.kapitelSeit : {};
  const erstesMal = !(Number(alt._seit) > 0);
  const jetzt = Date.now();
  const neu = JSON.parse(JSON.stringify(alt));
  let geaendert = false;
  for (const buch of Object.keys(b)){
    if (!Array.isArray(b[buch])) continue;
    for (const kap of b[buch]){
      const k = String(kap);
      if (neu[buch] && typeof neu[buch] === 'object' && Object.prototype.hasOwnProperty.call(neu[buch], k)) continue;
      if (!neu[buch] || typeof neu[buch] !== 'object') neu[buch] = {};
      neu[buch][k] = erstesMal ? 0 : jetzt;
      geaendert = true;
    }
  }
  if (erstesMal){ neu._seit = jetzt; geaendert = true; }
  if (!geaendert) return false;
  SETTINGS.kapitelSeit = neu;
  saveSettings();
  return true;
}

/* ⭐⭐ WIE SPÄT IST EINE WIEDERHOLUNG — gemessen an IHREM Abstand (v603)
   ================================================================
   Elias hat am 25.09.2026 den Plan freigegeben: „Wiederholungen nach
   Verspätung, KEINE festen Plätze je Box" (seine Antwort: „lass uns box 6
   einführen und box 7 auch …"). Zwei Tage zu spät ist für ein Box-2-Wort
   (Abstand 1 Tag) das Doppelte seines Abstands, für ein Box-7-Wort (60 Tage)
   fast nichts. Nach dem reinen Datum (dueWords()) stünden die großen Boxen
   vorn, bloß weil sie viele sind. Gerechnet vorher: feste Plätze je Box
   bringen nichts (scratchpad/box-sim7.mjs, box-sim9.mjs).
   0 = heute fällig · 1 = einen ganzen Abstand zu spät. */
function tageZwischen(von, bis){
  const a = new Date(String(von || '') + 'T00:00:00');
  const b = new Date(String(bis || '') + 'T00:00:00');
  if (isNaN(a) || isNaN(b)) return 0;
  return Math.round((b - a) / 86400000);
}
function verspaetung(w, heute){
  const p = PROGRESS[w.id];
  if (!p) return 0;
  return Math.max(0, tageZwischen(p.nextReview, heute)) / (INTERVALS[p.box] || 1);
}

/* ⭐⭐ FREIE PLÄTZE — noch nicht fällige Karten, die einspringen (v603)
   ================================================================
   Elias, wörtlich: „wie wäre es die freien plätze den vokabeln aus box 2 udn 3
   zu geben? weil ich finde man sollte diese mehr fördern weil die gerade an
   diesem anfangstadium sind … sollte der fall eintreten das wirklich keine
   wörter mehr in box 2 und 3 sind dann kann man sie natürlich mit box 1 wörter
   auffülllen", und zur letzten Stufe: „wenn das der fall sein sollte dann
   einfach box 4-7".
   Frei ist ein Platz, wenn an dem Tag weniger Wiederholungen fällig sind als
   Plätze da sind. Reihenfolge in tagesAuswahl(): (1) Box 2/3, (2) mehr Box 1
   (ab v604: die andere Hälfte der Lerngruppe), (3) Box 4–7 — je die am
   ehesten fälligen zuerst. Was eine vorgezogene Karte bei der Antwort
   bewirkt, steht bei stufeErgebnis() in js/lernen.js.
   ⛔ Nur Karten in SEINER Auswahl (passtZurAuswahl) — dieselbe Grenze wie
   beim Fälligen. `ohne` = Ids, die schon in der Runde stehen. */
function vorziehVorrat(ohne){
  const heute = todayStr(0);
  const weg = ohne instanceof Set ? ohne : new Set((ohne || []).map(String));
  return VOCAB_DATA.filter(w => {
    const p = PROGRESS[w.id];
    return !!p && (p.box || 1) > 1 && String(p.nextReview || '') > heute
      && !weg.has(String(w.id)) && passtZurAuswahl(w)
      /* 08.12.2026: was Elias „nach hinten“ gelegt hat, wird nie vorgezogen (legeNachHinten()). */
      && !(typeof istNachHinten === 'function' && istNachHinten(w.id, heute));
  }).sort((a, b) => String(PROGRESS[a.id].nextReview).localeCompare(String(PROGRESS[b.id].nextReview))
    || (PROGRESS[a.id].box - PROGRESS[b.id].box));
}

/* Ist das Tagesziel heute noch offen? Nur dann springen noch nicht fällige
   Karten ein. ⚠️ MEINE Grenze (v603), nicht seine Vorgabe: nach dem Ziel ist
   eine weitere Runde freiwillig und besteht wie bisher nur aus Fälligem —
   sonst gäbe es nie mehr „Alles erledigt", und jede Zusatzrunde zöge Karten
   vor, die erst in Wochen dran wären. Deckel „Aus": nichts vorziehen. */
function zielHeuteOffen(){
  const deckel = tagesDeckel();
  if (!deckel) return false;
  const tage = (typeof getUebungstage === 'function') ? (getUebungstage() || {}) : {};
  return (Number(tage[todayStr(0)]) || 0) < deckel;
}

/* ⭐⭐ DIE LERNGRUPPE (v604, 25.09.2026) — Box 1 = Schlange + Lerngruppe
   ================================================================
   Elias, wörtlich: „ich will auf jeden fall B machen, das finde ich eine sehr
   gute idee." Gruppengröße = 2 × Box-1-Plätze (10 Karten → 6 Wörter, 15 → 10,
   20 → 14; sein „klingt gut."), jeden Tag kommt die Hälfte, also jedes Wort
   jeden 2. Tag. Die Plätze: 2/3 neue Wörter (aktuelle Kapitel, neueste
   zuerst), 1/3 frühere (das am längsten falsche zuerst) — sein „bedeutet bei
   10 wörtern pro tag wären das 4 neue vokabeln von den aktuellen kapiteln und
   2 aus den früheren sehe ich das richtig?". Ein Wort, das aus Box 2 oder
   höher zurückfällt, nimmt den nächsten freien Platz, egal welcher Art: „ein
   wort was in box 1 zurück fällt muss ganz vorne in die schlage weil das kann
   man eher zurück holen sag ich". Ist eine Schlange leer, füllt die andere
   auf. Box-2/3-Wörter kommen nie in die Gruppe.
   Gespeichert je Wort im Fortschritt (wird mit abgeglichen): `gruppe` =
   Beitrittstag, `gruppeArt` = 'neu'|'frueher', `zurueck` = Tag des Rückfalls.
   Ein Mitglied bleibt, bis er es mit „gut" (→ Box 2) oder „leicht" (→ Box 3)
   beantwortet; „nochmal"/„schwer" = in GRUPPE_ABSTAND Tagen wieder
   (stufeErgebnis() in js/lernen.js). Aufgenommen wird erst beim BAU einer
   Runde (lerngruppeAufnehmen()), nie bei der Anzeige. */
const GRUPPE_ABSTAND = 2;
function istGruppenwort(w){
  const p = w && PROGRESS[w.id];
  /* Was er ganz ans Ende gestellt hat, ist kein Mitglied (ganzHinten() bei neueZuerst()). */
  if (typeof ganzHinten === 'function' && ganzHinten(w)) return false;
  return !!(p && p.gruppe && (p.box || 1) <= 1);
}
/** Alle Mitglieder der Lerngruppe in seiner Auswahl. */
function lerngruppe(){
  return VOCAB_DATA.filter(w => istGruppenwort(w) && passtZurAuswahl(w));
}
/** Nimmt die Box-1-Wörter einer frisch gebauten Runde in die Gruppe auf. */
function lerngruppeAufnehmen(worte){
  if (!tagesDeckel()) return 0;
  const heute = todayStr(0);
  let n = 0;
  for (const w of worte || []){
    const p = w && PROGRESS[w.id];
    if (!p || (p.box || 1) > 1 || p.gruppe) continue;
    p.gruppe = heute;
    p.gruppeArt = nieAbgefragt(w) ? 'neu' : 'frueher';
    delete p.zurueck;
    p.ts = Date.now();
    n++;
  }
  if (n) saveProgress();
  return n;
}

/* ⭐⭐ EINMALIGER SCHRITT (v653, 05.10.2026): 20 nur angetippte Karten zurück auf „neu"
   ================================================================
   Elias am 05.10.2026, 00:55, mit dem Bild der Karte „Gast" (Madina 1, Kapitel
   13): „das ist aus m1 kap13 das hat keine introduction bekommen. warum? das für
   mich komplett neues wort", und: „warum ist das in box 2? ich bin mir recht
   sicher das ich das nicht darein gepackt habe. wie auch das ist aus kapitel 13
   ich hatte das nie zuvor."
   Gemessen an seinem abgeglichenen Stand: 20 Karten aus Kapitel 10 bis 13 von
   Madina 1 trugen 1 bis 2 Antworten vom 01. bis 06.09.2026 (teils im
   3-Sekunden-Takt) und seither keine. Wer einmal bewertet ist, gilt nie mehr
   als neu (nieAbgefragt() oben) und bekommt keine Einführung
   (ersterTagAnordnen() in js/lernen.js).
   Meine Frage an ihn: „Soll ich die 20 nur angetippten Wörter (zum Beispiel
   Gast, Feld, Restaurant) wieder auf „neu" stellen, damit sie mit Einführung
   kommen?" — er: „ja".

   ⛔ Sein Ja gilt für GENAU diese 20 Kennungen und GENAU dieses eine. Kein
   anderer Eintrag wird hier je angefasst; die Liste wird nicht verlängert.

   Was „neu" heißt — gemessen, nicht gewählt: der Eintrag, den die Karte hätte,
   wäre sie nie bewertet worden. Box 1, 0 richtig, 0 falsch und der Tag, den am
   05.10.2026 alle 88 nie bewerteten Karten von Madina 1 in seinem Stand trugen
   (NEU_STELLEN_TAG). Der Eintrag wird GANZ ersetzt: `gruppe`, `gruppeArt` und
   `zurueck` fallen weg, sonst käme das Wort als „früheres" ohne Einführung in
   die Lerngruppe.

   ⚠️ Alles Weitere ist MEINE Bauart, nicht seine Vorgabe:
   - NACH dem Zusammenführen mit dem Server, nie vorher (der Aufruf steht in
     gleicheAb(), js/sync.js). Ein Gerät mit altem Stand setzte sonst mit
     seinem frischen Stempel zurück, was er auf dem anderen Gerät inzwischen
     MIT Einführung gelernt hat. Auf dem PC (dort gibt es keinen Abgleich)
     läuft der Schritt deshalb nie.
   - Der Vermerk `neuGestellt` am Eintrag reist mit dem Abgleich — vt_progress
     wird je Wort zusammengeführt, der neue `ts` gewinnt — und sagt dem zweiten
     Gerät: schon geschehen. Bewusst KEIN eigener Abgleich-Schlüssel:
     functions/api/stand.js ERSETZT den ganzen Stand, und eine ältere
     App-Fassung auf dem anderen Gerät würfe einen neuen Schlüssel beim Ablegen
     weg — das erste Gerät setzte danach ein zweites Mal zurück.
   - `vorher` hält fest, was dastand. So bleibt der Schritt nachlesbar und
     umkehrbar.
   - Nur solange die Karte in Box 1 oder 2 sitzt. Steht sie beim Lauf höher,
     hat er sie inzwischen wirklich gelernt; dann bleibt sie, wie sie ist.
   - Eine Karte, die in einer heute offenen Runde noch kommt, wartet bis nach
     der Runde: mitten in der Runde gäbe es für sie keine Einführung mehr, und
     ihre nächste Antwort machte sie gleich wieder zu einer „schon bewerteten".
   - Je Gerät EIN Durchgang. Danach steht NEU_STELLEN_MERKER, und der Schritt
     tut nichts mehr. Ohne den Merker bliebe er scharf für jeden späteren
     Eintrag ohne Vermerk — etwa den Stand einer eigenen Vokabel, der durch
     einen Tausch auf eine dieser Karten wandert (uebertrageFortschritt()).
   Geprüft von test-neu-stellen.mjs, mit Störtests. */
const NEU_STELLEN_IDS = ['45899', '45900', '45901', '45902', '45903', '45904', '45905', '45906', '45907', '45908',
  '45909', '45910', '45911', '45912', '45913', '45914', '45915', '45916', '45917', '45920'];
const NEU_STELLEN_TAG = '2026-08-11';
/* ⛔ Gehört dem Gerät und wird NICHT abgeglichen (nicht in SYNC_SCHLUESSEL):
   er sagt nur „dieses Gerät hat seinen Durchgang gehabt". */
const NEU_STELLEN_MERKER = 'vt_neuGestellt';

/** Welche Karten in einer heute offenen Runde noch kommen — im Arbeitsspeicher
    (SESSION, js/lernen.js) oder gesichert (vt_offeneRunde). */
function neuStellenInOffenerRunde(){
  const offen = new Set();
  if (typeof SESSION !== 'undefined' && SESSION && Array.isArray(SESSION.words) && SESSION.words.length && !SESSION.fertig)
    SESSION.words.slice(Math.max(0, Number(SESSION.idx) || 0)).forEach(w => offen.add(String(w && w.id)));
  const g = LS.get('vt_offeneRunde', null);
  if (g && Array.isArray(g.ids) && typeof g.idx === 'number' && g.tag === todayStr(0))
    g.ids.slice(Math.max(0, g.idx)).forEach(id => offen.add(String(id)));
  return offen;
}

/** Der Durchgang. Liest und schreibt den Lernstand im Speicher des Geräts —
    genau dort hat das Zusammenführen eben den abgeglichenen Stand abgelegt —
    und zieht PROGRESS im Arbeitsspeicher für die geänderten Karten nach.
    @returns {boolean} true, wenn am Lernstand etwas geändert wurde. */
function neuStellenEinmalig(){
  let merker = null;
  try { merker = JSON.parse(localStorage.getItem(NEU_STELLEN_MERKER) || 'null'); }
  catch (e){ merker = null; }
  if (merker && merker.fertig) return false;

  let stand = null;
  try { stand = JSON.parse(localStorage.getItem('vt_progress') || 'null'); }
  catch (e){
    if (typeof stillerFehler === 'function') stillerFehler('Neu stellen: Lernstand unlesbar', e);
    return false;
  }
  if (!stand || typeof stand !== 'object' || Array.isArray(stand)) return false;

  const offen = neuStellenInOffenerRunde();
  const jetzt = Date.now();
  const gestellt = [], wartet = [], gelassen = {};
  for (const id of NEU_STELLEN_IDS){
    const p = stand[id];
    if (!p || typeof p !== 'object'){ gelassen[id] = 'kein Eintrag'; continue; }
    /* Schon geschehen — hier oder auf dem anderen Gerät. Was danach an
       Antworten dazukam, ist MIT Einführung gelernt und bleibt. */
    if (p.neuGestellt) continue;
    if (!(Number(p.correct) > 0) && !(Number(p.wrong) > 0)){ gelassen[id] = 'nie bewertet'; continue; }
    if ((Number(p.box) || 1) > 2){ gelassen[id] = 'Box ' + p.box; continue; }
    if (offen.has(id)){ wartet.push(id); continue; }
    const vorher = Object.assign({}, p);
    delete vorher.vorher;
    stand[id] = { box: 1, nextReview: NEU_STELLEN_TAG, correct: 0, wrong: 0, ts: jetzt, neuGestellt: jetzt, vorher };
    gestellt.push(id);
  }

  if (gestellt.length){
    const neu = JSON.stringify(stand);
    try { localStorage.setItem('vt_progress', neu); }
    catch (e){
      /* Voller oder gesperrter Speicher: nichts ist geschehen, nichts wird
         gemerkt — der nächste Abgleich versucht es wieder. */
      if (typeof stillerFehler === 'function') stillerFehler('Neu stellen: Speichern', e);
      return false;
    }
    if (localStorage.getItem('vt_progress') !== neu) return false;
    if (typeof PROGRESS !== 'undefined' && PROGRESS)
      for (const id of gestellt) PROGRESS[id] = stand[id];
    /* Dem Abgleich melden wie jede andere Änderung am Lernstand (Stempel,
       „etwas ist offen", Takt). Bewusst nicht über LS.set(): die verschluckt
       einen Schreibfehler, und der Merker unten stünde dann zu Unrecht. */
    if (typeof syncGeaendert === 'function') syncGeaendert('vt_progress');
  }

  if (gestellt.length || !wartet.length){
    const bisher = (merker && Array.isArray(merker.gestellt)) ? merker.gestellt : [];
    LS.set(NEU_STELLEN_MERKER, {
      fertig: wartet.length ? 0 : jetzt,
      zeit: jetzt,
      gestellt: bisher.concat(gestellt),
      gelassen,
      wartet
    });
  }
  return gestellt.length > 0;
}

/* Der Box-1-Teil einer Runde mit Lerngruppe: fällige Mitglieder (die am
   längsten fälligen zuerst) und — nur wenn `beitritt` erlaubt ist, also beim
   Bau einer Runde fürs Tagesziel — neue Mitglieder bis zur Gruppengröße.
   Neu aufgenommen werden nur so viele, wie heute Box-1-Plätze frei sind: so
   füllt sich eine leere Gruppe über zwei Tage, und die Hälften wechseln sich
   von selbst ab. `extra` = fällige Mitglieder über die Plätze hinaus (nach
   einem ausgelassenen Tag), `andere` = die andere Hälfte (noch nicht fällig).

   ⭐⭐ DER KORAN-PLATZ (19.10.2026)
   Elias: „ich möchte übrigens einen slot in meinen 15 vokabeln für die
   häufigsten koranwörter haben damit ich immer stück für stück neue
   koranwörter lerne." Und, als ich ihm sagte, dass die Gruppe „Koran
   häufigste" bei ihm nicht angehakt ist: „ich hacke sie jezt an". Sein
   „Nein, Unterricht zuerst" vom 11.10.2026 (bei neueZuerst() oben) gilt
   damit für EINEN Platz nicht mehr; alle anderen Plätze bleiben dabei.

   So ist es gebaut — MEINE Lesart seines Satzes:
   · Seine 15 sind die Runde des Tages. Neue Wörter kommen dort nur über die
     Lerngruppe (bei 15: 5 Plätze am Tag, die zwei Hälften der Gruppe wechseln
     sich ab). „Ein Platz in meinen 15" heißt deshalb: an jedem Tag ein
     Koranwort unter den Gruppenwörtern. Dafür braucht die Gruppe ZWEI
     (KORAN_PLAETZE), je Hälfte eines.
   · Ist heute kein Koranwort fällig und stehen weniger als zwei in der Gruppe,
     steht beim Aufnehmen das häufigste neue Koranwort VORNE (neueZuerst()
     ordnet die Gruppe nach Rang). Höchstens eines am Tag. Es nimmt nur einen
     FREIEN Platz — aus der Gruppe gedrängt wird niemand — und zählt zu den
     Plätzen für neue Wörter wie jedes andere.
   · Kennt er ein Koranwort schon aus seinen Büchern, steht dafür seine
     Buchkarte (koranKartenEinordnen() in js/buecher.js): nichts kommt doppelt.
   · Ohne Haken bei der Gruppe gibt es keine Kandidaten — dann ändert sich nichts.
   Die beiden Namen stehen IN der Funktion: Prüfstände schneiden sie einzeln
   aus dem Quelltext (test-tagesdeckel.mjs). Bewacht von test-koran-platz.mjs.

   ⭐⭐ DER MEHRZAHL-PLATZ (19.10.2026)
   Elias: „wir sollen jeden einzelnen plural als eigene vokabel behandeln weil
   sonst merke ich es mir nicht" und gleich danach „ein plural sollte am besten
   auch immer einen festen platz bekommen von die singularvokabeln die ich
   bereits kenne".
   MEINE Lesart, wie beim Koran-Platz: zwei Plätze (PLURAL_PLAETZE), je Hälfte
   einer, also an jedem Tag eine Mehrzahl unter den Gruppenwörtern.
   · Eine Mehrzahl kommt NUR über diesen Platz in die Gruppe, nie auf einen Platz
     des Unterrichts — sonst stünden 174 Mehrzahlen vor seinen neuen Wörtern.
     Ausnahme: eine Mehrzahl, die aus Box 2 zurückgefallen ist, geht wie jedes
     Wort ganz nach vorn (sein Satz vom 25.09.2026, zurueckW unten).
   · In der Runde steht ohnehin nur eine bereite Mehrzahl: die Einzahl ist
     mindestens in Box 2 (pluralBereit() bei istPluralKarte()).
   · Welche zuerst: die, deren Einzahl er am sichersten kann (höchste Box) —
     MEINE Entscheidung; bei Gleichstand das frühere Kapitel, dann die Kennung.
     Fest, nicht die Mischung des Pools: sonst zeigte die Startseite eine andere
     Mehrzahl als die Runde, die „Jetzt lernen" danach baut (gesehen in der
     Probe am 19.10.2026: zwei Ladevorgänge, zwei verschiedene Mehrzahlen).
   · Ist heute eine Mehrzahl fällig oder stehen schon zwei in der Gruppe, kommt
     keine dazu. Auch sie nimmt nur einen FREIEN Platz und zählt zu den Plätzen
     für neue Wörter: von den sieben gehen dann bis zu zwei an Koranwörter, bis
     zu zwei an Mehrzahlen und der Rest an den Unterricht.
   Bewacht von test-plural-platz.mjs. */
function lerngruppeHeute(pool, neu, gruppe, platz1, beitritt){
  const KORAN_PLAETZE = 2;
  const koranwort = w => !!w && w.book === 'koran-haeufig';
  const PLURAL_PLAETZE = 2;
  const pluralwort = w => !!w && typeof istPluralKarte === 'function' && (istPluralKarte(String(w.id)) || String(w.id).endsWith('#du') || String(w.id).endsWith('#pr'));   // Dual und Gegenwart teilen den Platz (20.11.2026)
  const G = 2 * platz1;
  const p = w => PROGRESS[w.id] || {};
  const nachTermin = (a, b) => String(p(a).nextReview || '').localeCompare(String(p(b).nextReview || ''));
  const mitglieder = gruppe.filter(istGruppenwort);
  const imPool = new Set(pool);
  const faellig = pool.filter(istGruppenwort).sort(nachTermin);
  const andere = mitglieder.filter(w => !imPool.has(w)).sort(nachTermin);
  let neuDazu = [];
  if (beitritt){
    const kand = neu.filter(w => !istGruppenwort(w));
    const zurueckW = kand.filter(w => p(w).zurueck).sort((a, b) => String(p(a).zurueck).localeCompare(String(p(b).zurueck)));
    /* Der Mehrzahl-Platz (Begründung über der Funktion): Mehrzahlen nur hier, die
       sicherste Einzahl zuerst, eine am Tag. */
    const sgBox = w => (PROGRESS[String(w.plVon || w.dualVon || w.gwVon || '')] || {}).box || 1;
    /* Mit „Freischalten“ vorgeholt: vor allen anderen neuen Wörtern, auch eine Mehrzahl (19.12.2026, vorgeholt()). */
    const gewollt = w => typeof vorgeholt === 'function' && vorgeholt(w);
    /* Einmal gebaut statt bei jedem Vergleich; ordnet genau wie localeCompare('…', 'de', { numeric: true }) (23.12.2026). */
    const nachNummer = new Intl.Collator('de', { numeric: true }).compare;
    const plW = kand.filter(w => pluralwort(w) && !p(w).zurueck && !gewollt(w)).sort((a, b) => (sgBox(b) - sgBox(a))
      || ((Number(a.chapter) || 0) - (Number(b.chapter) || 0))
      || nachNummer(String(a.id), String(b.id)));
    let neuW = kand.filter(w => !p(w).zurueck && nieAbgefragt(w) && (!pluralwort(w) || gewollt(w)));
    if (plW.length && !faellig.some(pluralwort) && mitglieder.filter(pluralwort).length < PLURAL_PLAETZE)
      neuW = [plW[0]].concat(neuW);
    /* Der Koran-Platz (Begründung über der Funktion): heute kein fälliges
       Koranwort und weniger als KORAN_PLAETZE in der Gruppe → das häufigste
       neue Koranwort vorne. Nur eines. */
    if (!faellig.some(koranwort) && mitglieder.filter(koranwort).length < KORAN_PLAETZE){
      const k = neuW.find(koranwort);
      if (k) neuW = [k].concat(neuW.filter(w => w !== k));
    }
    neuW = neuW.filter(gewollt).concat(neuW.filter(w => !gewollt(w)));
    const frW = kand.filter(w => !p(w).zurueck && !nieAbgefragt(w) && !pluralwort(w));
    const neuPl = Math.round(G * 2 / 3);
    const alsNeu = mitglieder.filter(w => p(w).gruppeArt === 'neu').length;
    let neuFrei = Math.max(0, neuPl - alsNeu);
    let frFrei = Math.max(0, (G - neuPl) - (mitglieder.length - alsNeu));
    const reihe = [];
    for (const w of zurueckW){
      if (frFrei > 0){ frFrei--; reihe.push(w); } else if (neuFrei > 0){ neuFrei--; reihe.push(w); }
    }
    const nN = Math.min(neuFrei, neuW.length), nF = Math.min(frFrei, frW.length);
    reihe.push(...neuW.slice(0, nN), ...frW.slice(0, nF));
    reihe.push(...neuW.slice(nN).concat(frW.slice(nF)).slice(0, (neuFrei - nN) + (frFrei - nF)));
    const heuteFrei = Math.max(0, platz1 - faellig.length);
    neuDazu = reihe.slice(0, Math.min(heuteFrei, Math.max(0, G - mitglieder.length)));
  }
  return { heute: faellig.slice(0, platz1).concat(neuDazu), extra: faellig.slice(platz1), andere };
}

/**
 * Die Tagesration aus einem bereits sortierten Pool.
 * @param {Array} pool     Ergebnis von currentPool() (nur Fälliges), Reihenfolge zählt
 * @param {number} deckel  0 = kein Deckel, dann kommt der Pool unverändert zurück
 * @param {Array} [vorrat] noch nicht fällige Karten (vorziehVorrat()) für freie
 *   Plätze. Ohne ihn bleibt es beim Fälligen — so zählen die Feier „alles
 *   fällig" und die Tagesziele weiter nur, was wirklich dran ist. Mit ihm (=
 *   eine Runde fürs Tagesziel) nimmt die Lerngruppe auch neue Mitglieder auf.
 * @param {Array} [gruppe] die Mitglieder der Lerngruppe (lerngruppe()). Ohne
 *   sie gilt der Box-1-Teil von v603 (je 10 Karten ein Platz fürs am längsten
 *   falsche Wort, sonst neue zuerst).
 */
function tagesAuswahl(pool, deckel, vorrat, gruppe){
  if (!Array.isArray(pool)) return [];
  if (!deckel) return pool;
  const box = w => (PROGRESS[w.id] && PROGRESS[w.id].box) || 1;
  const heute = todayStr(0);
  const mitVorrat = Array.isArray(vorrat);
  /* Neue Vokabeln vor den alten Box-1-Karten — neueZuerst() oben. */
  const neu = neueZuerst(pool.filter(w => box(w) <= 1));
  /* Wiederholungen: die gemessen an ihrem Abstand spätesten zuerst
     (verspaetung() oben), bei Gleichstand die niedrigere Box, sonst die
     Mischung aus dueWords(). */
  const wdh = pool.filter(w => box(w) > 1)
    .map((w, i) => ({ w, i, v: verspaetung(w, heute), b: box(w) }))
    .sort((a, b) => (b.v - a.v) || (a.b - b.b) || (a.i - b.i))
    .map(x => x.w);
  const platz1 = Math.min(deckel, Math.round(deckel * DECKEL_ANTEIL_BOX1));

  /* Wer heute aus Box 1 kommt (`box1`) und wer auf freie Plätze einspringen
     darf (`box1Extra`, `fruehGruppe`). */
  let box1, box1Extra, fruehGruppe = [];
  if (Array.isArray(gruppe)){
    const g = lerngruppeHeute(pool, neu, gruppe, platz1, mitVorrat);
    box1 = g.heute; box1Extra = g.extra; fruehGruppe = mitVorrat ? g.andere : [];
  } else {
    /* ⭐ Ohne Lerngruppe (v603): Box-1-Plätze für die Wörter, die er am
       längsten falsch hatte (seit 25.09.2026): die ersten schon beantworteten
       Box-1-Karten in Pool-Reihenfolge — die warten am längsten. Neue Karten
       behalten die übrigen Plätze zuerst (neueZuerst), danach weitere falsche.
       ⭐ WIE VIELE (25.09.2026, 01:1x): einer je 10 Karten, gerundet wie die
       Aufteilung — bei 10 einer, bei 15 und 20 zwei. Elias fragte „wollen wir 1
       oder 2 wörter machen bei 15?"; auf „1 oder 2 bei 20?": „2", auf meine
       Empfehlung „2 bei 15": „ja". */
    const platzFalsch = Math.max(1, Math.round(deckel / 10));
    const altFalsch = neu.filter(w => !nieAbgefragt(w)).slice(0, platzFalsch);
    const reihe = altFalsch.concat(neu.filter(w => !altFalsch.includes(w)));
    box1 = reihe.slice(0, platz1); box1Extra = reihe.slice(platz1);
  }

  /* Hat Box 1 zu wenig, bekommen die Wiederholungen den Rest. */
  const platzNeu = Math.min(platz1, box1.length);
  let platzWdh = deckel - platzNeu;
  /* Freie Plätze (weniger Wiederholungen fällig als Plätze) in SEINER
     Reihenfolge: Box 2/3 vorgezogen → mehr Box 1 (mit Lerngruppe: weitere
     fällige Mitglieder, dann die andere Hälfte) → Box 4–7 vorgezogen. Ohne
     `vorrat` gehen sie wie vor v603 an Box 1. */
  let frei = Math.max(0, platzWdh - wdh.length);
  platzWdh = Math.min(platzWdh, wdh.length);
  const imPool = new Set(pool);
  const vorr = mitVorrat ? vorrat.filter(w => !imPool.has(w)) : [];
  const frueh23 = vorr.filter(w => box(w) <= 3), frueh47 = vorr.filter(w => box(w) > 3);
  const n23 = Math.min(frei, frueh23.length); frei -= n23;
  const nExtra = Math.min(frei, box1Extra.length); frei -= nExtra;
  const nAndere = Math.min(frei, fruehGruppe.length); frei -= nAndere;
  const n47 = Math.min(frei, frueh47.length); frei -= n47;
  /* ⭐ BIS ZUM PENSUM AUFFÜLLEN (12.11.2026). Gemessen an seinem Russisch-Stand:
     Pensum 10, Runde 7 — alle sieben Wörter der Lerngruppe, keine
     Wiederholungen, kein Vorrat, und die Gruppe nahm niemanden mehr auf. Gefragt:
     „Soll die Runde in beiden Apps mit neuen Wörtern bis 10 aufgefüllt werden?"
     — Elias: „Ja, bis 10 auffüllen". Also bekommen übrige Plätze die nächsten
     Box-1-Wörter außerhalb der Gruppe (neue zuerst, neueZuerst()); sie treten
     beim Bau der Runde der Gruppe bei (lerngruppeAufnehmen()). Nur in der Runde
     fürs Tagesziel (mit Vorrat) — tagesPool() zählt weiter nur Fälliges. */
  const schonDrin = new Set(box1.slice(0, platzNeu).concat(box1Extra.slice(0, nExtra)));
  const auffuellen = (mitVorrat && frei > 0)
    ? neu.filter(w => !schonDrin.has(w) && !istGruppenwort(w)
        /* ⛔ Keine Mehrzahl-Karten: die kommen nur über ihren eigenen Platz, eine am
           Tag (lerngruppeHeute(), test-plural-platz.mjs P9). */
        && !(typeof istPluralKarte === 'function' && (istPluralKarte(String(w.id)) || String(w.id).endsWith('#du') || String(w.id).endsWith('#pr')))).slice(0, frei) : [];

  const gewaehlt = new Set(box1.slice(0, platzNeu).concat(box1Extra.slice(0, nExtra), wdh.slice(0, platzWdh), auffuellen));
  /* ⛔ Die Reihenfolge des Pools wiederherstellen. Ohne das kämen erst alle
     Box-1-Karten und dann alle Wiederholungen — und der Fachbegriff-Takt in
     `fachbegriffTakt()` würde auf eine sortierte statt gemischte Liste
     treffen. Die vorgezogenen Karten kommen dahinter: sie sind die Zugabe. */
  return pool.filter(w => gewaehlt.has(w))
    .concat(frueh23.slice(0, n23), fruehGruppe.slice(0, nAndere), frueh47.slice(0, n47));
}

/** Was heute fällig drankommt — gedeckelt, OHNE vorgezogene Karten und ohne
    neue Gruppenmitglieder. Für die Feier „alles fällig" und die Tagesziele:
    die zählen nur Fälliges. */
function tagesPool(){
  return tagesAuswahl(currentPool(), tagesDeckel(), undefined, lerngruppe());
}

/** Die Runde, wie „Jetzt lernen" sie baut und die Startseite sie zeigt (v603):
    das Fällige nach tagesAuswahl() und — solange das Tagesziel offen ist —
    freie Plätze mit noch nicht fälligen Karten (vorziehVorrat()) und neue
    Mitglieder der Lerngruppe (v604). */
function tagesRunde(){
  const r = tagesRest();
  return tagesAuswahl(currentPool(), r ? r.fehlt : tagesDeckel(), !zielHeuteOffen() ? undefined : r && r.erster ? [] : vorziehVorrat(), lerngruppe());
}

/* Nur noch die fehlenden Karten (24.12.2026). Elias: „mach 11 bis 13 und 15“, zu: Nach der kleinen ersten Runde (5 von 10
   geschafft) bot die Startseite wieder 10 an, davon fünf gerade gewusste. Gilt am allerersten Lerntag und am ersten Tag nach
   einer Pause (dort nach „5 Karten zum Aufwärmen“), sobald etwas, aber nicht alles geschafft ist. An allen anderen Tagen
   bleibt die Runde so groß wie das Tagesziel. Am ersten Tag kommen keine gerade gelernten Wörter als Füllung dazu ([]).
   Gerechnet nur aus vt_uebungstage. Bewacht von test-wiederkommen.mjs. */
function tagesRest(){
  const ziel = tagesDeckel(), heute = todayStr(0);
  const stand = Number((getUebungstage() || {})[heute]) || 0;
  if (!(ziel > 0 && stand > 0 && stand < ziel)) return null;
  const vorher = letzterUebungstag(true);
  if (vorher && tageBisHeute(vorher) < PAUSE_AB_TAGEN) return null;
  return { stand, ziel, fehlt: ziel - stand, erster: !vorher };
}
/* Der letzte Tag, an dem geübt wurde (JJJJ-MM-TT) oder null; vorHeute lässt den heutigen aus. */
function letzterUebungstag(vorHeute){
  const heute = todayStr(0);
  let l = null;
  for (const t in (getUebungstage() || {})) if ((vorHeute ? t < heute : t <= heute) && (!l || t > l)) l = t;
  return l;
}
function tageBisHeute(tag){ return Math.max(0, Math.round((new Date(todayStr(0)) - new Date(tag)) / 86400000)); }

/* Die längste Serie. Eine Stelle für die Startseite (nach einer Pause) und den Wochen-Balken in js/statistik.js; sie behält
   die gespeicherte Serie, auch wenn sie abgelaufen ist. */
function rekordTage(){
  let laengste = 0, lauf = 0, vorher = null;
  for (const t of Object.keys(getUebungstage() || {}).sort()){
    lauf = (vorher && (new Date(t) - new Date(vorher)) === 86400000) ? lauf + 1 : 1;
    if (lauf > laengste) laengste = lauf;
    vorher = t;
  }
  return Math.max(laengste, serieAnzeigeZahl(), Number(getStreak().count) || 0);
}

/* „Erst 5 Karten zum Aufwärmen“, nur am ersten Tag nach einer Pause: Wörter, die schon gut saßen (höchste Box zuerst),
   erst die fälligen, dann die nächsten. Sie zählen wie jede Karte für das Tagesziel. */
const AUFWAERMEN_KARTEN = 5;
function aufwaermRunde(){
  const gut = w => { const p = PROGRESS[w.id]; return !!p && (p.box || 1) > 1 && Number(p.correct) > 0 && !String(w.id).includes('#'); };
  const guete = w => PROGRESS[w.id].box * 1000 + Number(PROGRESS[w.id].correct) - (Number(PROGRESS[w.id].wrong) || 0);
  const faellig = currentPool().filter(gut).sort((a, b) => guete(b) - guete(a));
  return faellig.concat(vorziehVorrat(faellig.map(w => w.id)).filter(gut)).slice(0, AUFWAERMEN_KARTEN);
}

/* ⭐ WIEDEREINSTIEG NACH EINER PAUSE (B2, 07.09.2026)
   ================================================================
   Elias zum Vorschlag: „klingt gut".

   Nach zwei Wochen Pause zeigt die App den ganzen Berg — und das ist genau der
   Moment, in dem jemand aufhört. Bei ADHS ist die typische Verlaufsform nicht
   Nachlassen, sondern **Abbruch**; die Zahl trifft dann auf eine gut
   beschriebene Scham-Schleife.

   ⛔ Der Punkt hängt an B1 und wäre ohne ihn wirkungslos: erst der Tagesdeckel
   macht aus „312 fällig" ein „heute 10". Was hier dazukommt, ist, dass beim
   Wiedereinstieg auch die **Wartezahl** verschwindet — für einen Tag reicht
   „heute 10", ohne dass daneben steht, wie tief das Loch ist.

   ⚠️ Verschwiegen wird nichts: die Statistik führt den Bestand unverändert,
   und ab dem zweiten Tag steht die Zahl wieder da. Es ist eine Frage des
   Zeitpunkts, nicht der Wahrheit. */
const PAUSE_AB_TAGEN = 7;

/** Tage seit der letzten Übung. `null`, wenn noch nie geübt wurde. */
function pauseInTagen(){
  let s;
  /* ⛔ `null` bedeutet hier „noch nie geübt" — und genau das behauptete diese
     Zeile bis zum 09.09.2026 auch dann, wenn `getStreak()` gar nicht antworten
     KONNTE. Wer seit Wochen übt, bekäme lautlos die Auskunft eines Anfängers.
     Die Rückgabe bleibt (der Aufrufer kennt nur diese beiden Fälle), aber der
     Ausfall wird gemeldet. [[vorgabewert_sieht_aus_wie_befund]] */
  try { s = getStreak(); } catch (e) { stillerFehler('kern.pauseInTagen', e); return null; }
  /* Auch ein Tag, an dem das Tagesziel nicht ganz geschafft wurde, ist ein Übungstag (24.12.2026): die Serie kennt ihn nicht. */
  const geuebt = letzterUebungstag();
  const zuletzt = [s && s.last, geuebt].filter(Boolean).sort().pop();
  if (!zuletzt) return null;
  const heute = new Date(todayStr(0)), letzte = new Date(zuletzt);
  if (isNaN(heute) || isNaN(letzte)) return null;
  return Math.max(0, Math.round((heute - letzte) / 86400000));
}

/** Ist das hier ein Wiedereinstieg — also lag eine längere Pause dazwischen? */
function istWiedereinstieg(){
  const t = pauseInTagen();
  return t !== null && t >= PAUSE_AB_TAGEN;
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* ---------- Arabisch mitten im deutschen Fliesstext lesbar machen ----------

   Elias am 16.08.2026 zum Vorschlagstext auf der Lernkarte: "es ist so klein
   und deswegen kann ich es schlecht lesen und muss immer nah ran gehen und
   mich behuemen ... unten beim beispielsatz da hast du das arabische auch viel
   groesser als das deutsche, das kann man gut lesen."

   ⭐ Das ist kein Versehen im CSS, sondern eine Eigenart der Schrift: bei
   GLEICHER Punktgroesse traegt Naskh viel weniger Hoehe als die Lateinschrift,
   und die Harakat teilen sich diese Hoehe auch noch. Deshalb rechnet die ganze
   App Arabisch ueberall mit `--ar-faktor` (steht auf 2) hoch - `.example-ar`,
   `.wl-ar`, `.hl-ar` und ein Dutzend weitere Stellen.

   Nur im Fliesstext ging das bisher nicht: dort stecken beide Schriften in
   EINEM Textknoten, und `font-size` gilt immer fuer das ganze Element. Genau
   das loest diese Funktion - die arabischen Laeufe bekommen beim Anzeigen
   einen eigenen Span und damit dieselbe Regel wie ueberall sonst.

   Der gespeicherte Text aendert sich nicht. Es ist reine Darstellung, und der
   Rueckweg ist `textContent` statt `innerHTML`.

   ⚠️ ZUSAMMENHAENGENDE arabische Woerter bleiben EIN Lauf, samt der
   Leerzeichen dazwischen. Zerlegte man هَذَا وَلَدٌ in zwei Spans, laege
   zwischen ihnen ein deutsches Leerzeichen - halb so breit wie die Schrift
   daneben, und der Satz sieht aus, als klebten die Woerter aneinander.

   ⚠️ KEIN `dir="rtl"` am Span. Der Bidi-Algorithmus des Browsers dreht einen
   arabischen Lauf von selbst richtig herum; ein gesetztes `dir` wuerde
   zusaetzlich die angrenzenden Satzzeichen an sich ziehen (die Klammer nach
   قَرِيبٌ landete dann auf der falschen Seite). */
const AR_BEREICH = '\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF';
const AR_LAUF = new RegExp(
  '[' + AR_BEREICH + ']+(?:[ \\u00A0\\u200E\\u200F]+[' + AR_BEREICH + ']+)*', 'g');

/* ⭐ Der Klassenname ist seit dem 06.09.2026 ein Parameter. Der Uebungsmodus
   braucht dieselbe Zerlegung, aber eine eigene Klasse: dort werden die
   arabischen Stuecke groesser gesetzt UND nach dem Beantworten antippbar
   (js/uebung.js, `ar-wort`).

   ⛔ Beim ersten Anlauf stand dort eine ZWEITE, eigene Fassung mit demselben
   Namen `AR_LAUF` — die App warf „Identifier 'AR_LAUF' has already been
   declared" und js/uebung.js lud gar nicht mehr. `node --check` sieht das
   nicht, weil es je Datei prueft; gefunden hat es erst die Browser-Konsole.
   Aus dem Fehler wurde die bessere Loesung: eine Funktion, zwei Klassen.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
function arabischHervorheben(text, klasse){
  /* Erst maskieren, dann verpacken - nie umgekehrt. Der Kasten zeigt auch
     Elias' EIGENE Notizen an, also fremden Text im HTML-Zusammenhang. */
  const k = klasse || 'mn-ar';
  return escapeHtml(text).replace(AR_LAUF, lauf => `<span class="${k}" lang="ar">${lauf}</span>`);
}

/* Manche Vokabeln haben zwei gueltige Plurale: بُيُوتٌ / أَبْيَاتٌ. arabicroots
   trennt sie im Abzug mit "|", in der App steht " / ". Beide Schreibweisen
   muessen ueberall gleich behandelt werden - bisher nirgends:
   - die Lernkarte zeigte den Rohwert, ein "|" waere also sichtbar geblieben
   - js/irab.js legte "بُيُوتٌ / أَبْيَاتٌ" als EINEN Lexikoneintrag ab, der auf
     kein einzelnes Wort im Satz passt. Die 7 doppelten Plurale waren fuer die
     Satzanalyse damit unsichtbar.
   `formen()` gibt die Einzelformen, `formenAnzeige()` die vereinheitlichte
   Schreibweise fuer die Anzeige. */
const FORM_TRENNER = /\s*[|/]\s*/;
function formen(wert){
  if (typeof wert !== 'string') return [];
  return wert.split(FORM_TRENNER).map(s => s.trim()).filter(Boolean);
}
function formenAnzeige(wert){ return formen(wert).join(' / '); }

/* ---------- Kein Briefing beim Start (07.09.2026) --------------------------

   Elias mit Bild einer Meldung, die bei jedem Laden kam: „ich möchte einfach
   beim starten der app nicht irgeneine benachrichtigung bekommen oder eine
   checkliste was gemacht wurde. ich habe nichts gedrückt oder gemacht und
   trotzdem wird mir was angezeigt woran ich nicht mal interesse habe. wenn ich
   ein wort verändere und dann dort steht ,,gespeichert“ oder so dann ist das
   gut zu wissen aber nicht am anfang vom start der app wie ein briefing was
   alles passiert ist und was verändert wurde usw“

   ⭐ Die Trennlinie steht damit in SEINEN Worten und ist keine Zahl, die ich
   raten muesste: hat er die App angefasst, ist eine Rueckmeldung die Antwort
   auf seine Handlung. Hat er sie nicht angefasst, ist sie ein Briefing.

   ⛔ Deshalb ein RIEGEL an der einen Stelle, durch die alle 66 Aufrufe gehen,
   und keine Liste einzelner Fundstellen. Eine Liste erwischt nur, was heute da
   ist — beim naechsten neuen Hinweis faengt es von vorn an.
   [[allgemeine_regel_statt_listeneintrag]]

   ⚠️ `pointerdown` und nicht `click`: es feuert VOR click. Ein Hinweis, den
   sein eigener Tipp ausloest, kaeme sonst eine Wimpernschlaglaenge zu frueh
   und wuerde vom Riegel verschluckt — genau die Sorte Fehler, die man nur
   einmal pro hundert Tipps sieht und nie wiederfindet.

   `once:true` an allen dreien: der erste Eingriff hebt auf, danach kosten sie
   nichts mehr. `capture:true`, damit ein Element, das das Ereignis abfaengt,
   den Riegel nicht offen laesst. */
let TOAST_FREI = false;
for (const ereignis of ['pointerdown', 'keydown', 'touchstart']){
  document.addEventListener(ereignis, () => { TOAST_FREI = true; },
    { once: true, capture: true, passive: true });
}

function toast(msg){
  if (!TOAST_FREI) return;          /* Startphase: Elias hat nichts getan. */
  const el = document.getElementById('toast');
  /* Liegt unten eine feste Knopfzeile (Satzmodus, Wurzeln), steht die Meldung darüber, nicht auf den Knöpfen (24.12.2026). */
  const leiste = document.querySelectorAll ? [...document.querySelectorAll('.ueb-fuss, .sent-nav, .wz-nav')].find(x => x.getClientRects && x.getClientRects().length) : null;
  if (el.style) el.style.bottom = leiste ? Math.max(104, Math.round(window.innerHeight - leiste.getBoundingClientRect().top + 8)) + 'px' : '';
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t);
  /* ⭐ Die Zeit wächst mit der Länge (v575, 23.09.2026). Bis dahin stand jede
     Meldung 2,2 Sekunden — auch der Weg zur arabischen Stimme mit rund 300
     Zeichen, in dem seit v575 der entscheidende Satz („Arabisch testen") erst
     an zweiter Stelle steht. Kurze Meldungen (bis ~50 Zeichen) bleiben bei
     2,2 Sekunden; länger als 12 Sekunden steht keine. Die Meldung fängt keine
     Berührung ab (pointer-events:none), längeres Stehen blockiert also nichts.
     (Meine Begründung, keine Vorgabe von Elias.) */
  const dauer = Math.min(12000, Math.max(2200, String(msg || '').length * 45));
  /* Eine lange Meldung bricht in mehrere Zeilen um — in der Pillenform wurde
     daraus ein Oval, an dessen Rand die Zeilen hingen (im Nachbau v575
     gesehen, 448 px breit). Lange Meldungen bekommen deshalb einen Kasten. */
  el.classList.toggle('lang', String(msg || '').length > 60);
  toast._t = setTimeout(()=>el.classList.remove('show'), dauer);
}


/* ---------- Die Hoehe der Topbar messen, statt sie zu raten (05.09.2026) -----

   Elias mit Tablet-Bild: „Beim Tablet ist generell die obere leiste(n)
   verbuggt." Auf dem Bild lagen App-Kopfzeile, Bildschirm-Kopfzeile und ein
   Listeneintrag uebereinander.

   Ab 700 px Breite steht die Topbar `position:absolute` (index.html), ist also
   aus dem Fluss — den Platz muss `main` als `padding-top` selbst freihalten.
   Dort stand eine feste Zahl: 88 px im 700er-Block, 96 px im 1024er. Gemessen
   war die Leiste bei 1280x800 aber 89 px hoch.

   ⛔ Die Zahl KANN nicht stimmen, egal welche man einsetzt: in die Hoehe gehen
   `--safe-top` (Geraet), `--sp-3`/`--sp-4` (Breakpoint) und die Schriftgroesse
   ein. Eine feste Zahl ist hier eine Annahme, die als Layout getarnt ist.
   [[vor_dem_eintragen_messen]]

   Die 7 px Differenz waren genau der Streifen, durch den die Liste lief:
   `.screen-header` klebt `position:sticky` an der PADDING-Box des Scrollports,
   also bei 96 statt bei 89. Derselbe Fehler ist am 20.08.2026 schon einmal
   fuers Handy behoben worden. [[sticky_klebt_an_padding_box]]

   ⚠️ ResizeObserver statt `resize`-Ereignis: die Leiste aendert ihre Hoehe auch
   ohne Fensteraenderung — wenn Schriften nachladen, wenn der Streak-Zaehler
   zweistellig wird, wenn der Nutzer die Systemschrift vergroessert. Ein
   `resize`-Zuhoerer bekaeme davon nichts mit.

   ⚠️ Auch unter 700 px gesetzt, obwohl das CSS die Variable dort nicht braucht:
   ein Wert, der nur in einem Breakpoint gepflegt wird, ist beim Wechsel ueber
   die Grenze veraltet. */
function topbarHoeheMessen(){
  const leiste = document.querySelector('.topbar');
  if (!leiste) return;
  const setzen = () => {
    const h = Math.ceil(leiste.getBoundingClientRect().height);
    /* 0 kommt vor, solange der Bildschirm noch nicht gezeigt wird — dann
       stehen liesse man `main` ohne jeden Abstand unter die Leiste rutschen.
       [[breite_null_ist_kein_layout]] */
    if (h > 0) document.documentElement.style.setProperty('--topbar-h', h + 'px');
  };
  setzen();
  if (typeof ResizeObserver === 'function') new ResizeObserver(setzen).observe(leiste);
  /* Schriften aendern die Hoehe nach dem ersten Anstrich noch einmal. */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setzen);
}
/* ⛔ Sofort messen, wenn das Dokument schon steht — und sonst beim Ereignis.
   Der Rueckfallwert im CSS ist eine gemessene Zahl, aber er gilt nur, solange
   `--topbar-h` fehlt; jede Millisekunde darin ist eine Millisekunde, in der
   die Polsterung raten muss. Am 09.09.2026 hat genau diese Luecke 14 px
   ausgemacht. [[breite_null_ist_kein_layout]] */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', topbarHoeheMessen);
else topbarHoeheMessen();
