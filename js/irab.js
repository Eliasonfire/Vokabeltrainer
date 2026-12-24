/* irab.js -- إِعْراب: welche Rolle hat ein Wort im Satz, und welche Endung
   verlangt diese Rolle?
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum.
   Laeuft auch ausserhalb des Browsers (module.exports am Ende), damit
   pruefe-saetze.js dieselbe Logik benutzt und nicht eine zweite, abweichende.

   Umfang: genau das, was Madina Buch 1 behandelt und was in grammar-data.js
   belegt ist - Nominalsatz, حَرْف جَرّ, إِضافة, نَعْت, ظَرْف. Kein Verbalsatz,
   keine اِنَّ-Schwestern, kein Dual, kein gesunder Plural. Was die Analyse
   nicht sicher entscheiden kann, meldet sie als "unklar" statt zu raten:
   eine falsche Kasusangabe waere schlimmer als gar keine (E.1).

   Grundlage im Unterricht:
   - mubtada-khabar-01, nominalsatz-ohne-kopula-01  (beide مَرْفُوع)
   - harf-jarr-fi-ala-01, harf-jarr-min-ila-01, harf-jarr-li-01  (danach مَجْرُور)
   - idafa-01, idafa-zweitglied-01  (مُضَاف ohne Tanwin, مُضَاف إِلَيْه مَجْرُور)
   - nat-vier-bedingungen-01  (نَعْت folgt dem مَنْعُوت in Kasus, Zahl,
     Geschlecht und Bestimmtheit)
   - zuruf-makan-01  (ظَرْف, danach folgt ein مَجْرُور wie bei der Idafa) */

/* ⭐ Mit Endung seit dem 16.09.2026 — Elias' „ja" auf „Sollen Fachbegriffe mit
   Endung stehen … wie auf deiner Regelkarte?". Belege in seinem Material:
   مَرْفُوعٌ 8× · مَجْرُورٌ 22× · مَنْصُوبٌ 7×. Nur Anzeige: `.ar` wird nirgends
   verglichen (gesucht: kasusAr und die drei Formen als Vergleichswert). */
const KASUS = {
  raf:  { ar: 'مَرْفُوعٌ', de: 'Nominativ' },
  jarr: { ar: 'مَجْرُورٌ', de: 'Genitiv'   },
  nasb: { ar: 'مَنْصُوبٌ', de: 'Akkusativ' }
};

/* Die SECHS Praepositionen aus Madina 1, in der Reihenfolge des Lehrers.
   ⚠️ Bis zum 25.08.2026 stand hier "die fuenf" und بـ fehlte. Der Lehrer
   fuehrt es in Folge 17 (02:06) am Kapiteltext ein: بِخَيْرٍ sei aus بِـ,
   dem حَرْف جَرّ, plus خَيْر — siehe harf-jarr-bi-01.
   Wirksam wird der Eintrag nur beim NACKTEN بِ (istHarfJarr verlangt
   Laenge > 1, ein angeschriebenes بـ faellt also nicht darunter) und bei
   der Funktionsanzeige. Fuer das angeschriebene بِـ siehe weiter unten. */
/* ⭐ عن am 06.09.2026 ergaenzt (Elias: „عَنْ soll rein, mach das volle
   Programm"). Es fehlte hier als einziges der acht حُرُوف الْجَرّ, die sein
   Lehrer in der Musterloesung vom 01.09. auflistet — und ohne diesen Eintrag
   sagte die Funktionsanzeige zu عَنْ nur „Wort", ohne die Wirkung auf das
   naechste. /volles-programm A8. ⚠️ Ohne Vokalzeichen schreiben, wie die
   uebrigen: istInListe() vergleicht ueber ohneVokale(). */
const HURUF_JARR = ['في', 'على', 'إلى', 'الى', 'من', 'ل', 'ب', 'عن', 'منذ'];
/* Praeposition MIT angehaengtem Pronomen - فِيهِ, عَلَيْهَا, مِنْهُ. Das ist
   bereits ein vollstaendiges جَارّ وَمَجْرُور: das Pronomen IST der Genitiv,
   es folgt nichts mehr, und die Endung ist مَبْنِيّ, also keine Kasusendung.
 *
 * ⚠️ Warum das hier stehen muss (18.08.2026): Ohne diesen Fall zerlegte der
 * Erklaerer فِيهِ حَامِدٌ ("in ihm ist Hamid") als إِضافة und behauptete, فِيهِ
 * muesse Nominativ sein und حَامِدٌ Genitiv - beides falsch. Aufgefallen ist es
 * an einem Satz aus dem Lehrwerk (Madina 1, S. 61); die Kontrollgruppe in
 * pruefe-saetze.js ist genau dafuer da. Das war KEIN Fehler des Pruefskripts:
 * dieselbe Zerlegung haette Elias in der App zu sehen bekommen.
 *
 * Bewusst NICHT behauptet wird die Satzrolle. In فِيهِ حَامِدٌ ist فِيهِ ein
 * خَبَر مُقَدَّم, in الْبَيْتُ فِيهِ حَدِيقَةٌ dagegen nicht - am Schriftbild
 * ist das nicht zu entscheiden. Lieber keine Aussage als eine falsche.
 *
 * Aufgenommen sind nur Formen, die mit keinem Wort des Wortschatzes
 * zusammenfallen. لَهُ fehlt deshalb bewusst: das angeschriebene ل ist schon
 * bei hatAngeschriebenesJarr aus demselben Grund draussen. */
const JARR_MIT_PRONOMEN = [
  'فيه','فيها','فيهم','فيهما','فيك','فيكم','فينا',
  'عليه','عليها','عليهم','عليك','علينا',
  'إليه','اليه','إليها','اليها','إليك','اليك','إلينا','الينا',
  'منه','منها','منهم','منك',
  'به','بها','بهم'
];
/* ⛔ NICHT ueber kernWort vergleichen. Das stutzt ein fuehrendes و/ف als
   Anschlusspartikel weg, und bei فِيهِ ist das ف Teil des Wortes: kernWort
   liefert dort 'يه'. Der erste Entwurf am 18.08. tat genau das - die Zerlegung
   blieb unveraendert falsch, ohne jede Fehlermeldung. istInListe prueft beide
   Schreibweisen, ohne das Wort zu verstuemmeln. */
/* ⛔ 21.08.2026: DIE ANGESCHRIEBENEN لِـ UND بِـ, VOLL VOKALISIERT.

   pruefe-saetze.js meldete an zwei von Elias' eigenen Karten einen
   Kasusfehler, den es nicht gibt: الْكِتَابُ لَكَ. und الْحَقِيبَةُ لَكِ. — لَكَ galt
   als خَبَر und haette Damma tragen muessen. Ein Pronomen ist aber مَبْنِيّ
   und hat gar keine Kasusendung.

   Die Liste oben laesst لَهُ bewusst aus, weil das angeschriebene ل mit
   Woertern des Wortschatzes zusammenfaellt. Das gilt fuer den
   SKELETT-Vergleich (istInListe wirft die Harakat weg) — voll vokalisiert
   sind die Formen eindeutig. Gemessen ueber alle 4.604 Eintraege aller
   Buecher: die einzige echte Kollision ist لَهَا, das madina-3 als Verb
   fuehrt (Wurzel ل ه و) — mit derselben Vokalisierung. Deshalb steht لَهَا
   hier NICHT; diese Zweideutigkeit loest auch das Taschkil nicht auf.
   Ebenso draussen: لَكُنَّ und لَهُنَّ (Skelett wie لَكِنَّ, und der
   Femininplural kommt in madina-1 nicht vor).
   [[skelettvergleich_wirft_information_weg]] */
const JARR_LAM_VOLL = [
  'لِي', 'لَكَ', 'لَكِ', 'لَهُ', 'لَنَا', 'لَكُمْ', 'لَهُمْ',
  'بِي', 'بِكَ', 'بِكِ', 'بِنَا', 'بِكُمْ'
];
/* ⚠️ Exakter Vergleich der VOLLEN Schreibung — nicht ueber istInListe, das
   waere genau der Skelettvergleich, den diese Liste umgeht. NFC, damit eine
   zerlegte Schreibung nicht lautlos danebengeht. [[arabisch_vergleichen_nfc]] */
/* ⛔ ohneFragepartikel MUSS hier stehen. Das Buch schreibt auf Seite 65
   أَلَكَ أَخٌ يَا حَامِدُ؟ — mit der Fragepartikel أَ davor. Ohne sie
   abzuschneiden faellt لَكَ durch diese Liste und bekommt die naechste
   freie Nomen-Rolle: pruefe-saetze.js meldete am 25.08.2026 "أَلَكَ ist
   مُبْتَدَأ, das verlangt raf". Ein Pronomen ist مَبْنِيّ und hat gar keine
   Kasusendung. */
const ohneFragehamza = s => s.replace(/^\u0623[\u064B-\u0652]?/, '');
const istJarrLamVoll = w => JARR_LAM_VOLL.includes(
  ohneFragehamza(String(w).normalize('NFC').replace(/[.،؟!«»:؛]/g, ''))
    /* ⛔⛔ DIE FATHA DES وَ GEHT MIT (25.09.2026). Hier stand `/^[وف]/` — das
       schnitt nur den Buchstaben ab, die Fatha blieb vorn stehen, und aus وَلِي
       wurde „َلِي", das in der Liste nie vorkommt. Folge im Bestandssatz
       mb1-61-2 (Madina 1, S. 61) «… أُسَامَةُ، وَلِي أُخْتٌ …»: وَلِي galt als
       Nomen, und zwar als مُضَاف إِلَيْه von أُسَامَةُ mit erwartetem Genitiv.
       Verglichen wird die VOLLE Schreibung, وَلِيٌّ (mit Schadda) bleibt also
       ein Nomen. Die Fatha steht als \u-Folge. */
    .replace(/^[وف]\u064E?/, '').trim());
const istJarrMitPronomen = w => istInListe(w, JARR_MIT_PRONOMEN) || istJarrLamVoll(w);
/* Ortsangaben. Der Lehrer nennt sie ظَرْف und sagt ausdruecklich, sie
   funktionierten "wie ein مُضَاف" - das folgende Wort steht im Genitiv. */
/* ⚠️ مع am 20.08.2026 dazu. Es stand hier nicht, obwohl es genau dasselbe tut
   wie تحت: Zeit-/Ortsangabe, und das Wort danach wird مَجْرور. Aufgefallen
   beim Bauen der Funktionsanzeige — مَعَ bekam nur „Partikel“, während تَحْتَ
   beide Angaben bekam. Die Markierung zuruf-makan-01 an seinem Beispielsatz
   sagt dasselbe. */
/* ⚠️ بعد und قبل am 20.08.2026 dazu — Zeitangaben statt Ortsangaben, aber
   grammatisch dasselbe: ظَرْف, und das Wort danach wird مَجْرور. Aufgefallen,
   weil بَعْدَ in الْاِسْمُ بَعْدَ فِي مَجْرُورٌ als فِعْل gelesen wurde
   (بعد ist auch eine Verbwurzel). قبل gleich mit, damit das Paar nicht
   auseinanderfällt — sonst faellt es beim naechsten Satz einzeln auf. */
const ZURUF = ['تحت', 'أمام', 'امام', 'خلف', 'فوق', 'عند', 'بين', 'وراء', 'مع', 'بعد', 'قبل',
  /* ⛔ لَدَى „bei" (25.09.2026, Zerleger-Befund (e)): لَدَيْنَا galt als مُبْتَدَأ.
     Es steht für dasselbe wie عِنْدَ — in seinem Wortschatz nur im Quran-Teil
     als „bei / nahe". Beide Schreibungen: mit Pronomen wird aus ى ein ي
     (لَدَيْنَا, لَدَيْكَ), und ZARF_PRONOMEN schneidet nur das Pronomen ab. */
  'لدى', 'لدي'];
/* Rufpartikel. Sie war bis zum 18.08.2026 unbekannt, und ein unbekanntes Wort
   bekommt in dieser Zerlegung die naechste freie Nomen-Rolle — in
   «أَيْنَ أَبُوكَ يَا خَالِدُ؟» wurde يَا damit zum خَبَر ueber den Vater.
   Was danach kommt, ist der مُنَادَى: Damma OHNE Tanwin (ya-nida-01). */
const HURUF_NIDA = ['يا'];
const istHarfNida = w => istInListe(w, HURUF_NIDA);
/* حُرُوف مُشَبَّهَة بِالْفِعْل — إِنَّ und ihre Schwestern. Sie sind selbst مَبْنِيّ,
   ihr اِسْم steht im Akkusativ (meist als angehängtes Pronomen) und ihr خَبَر
   im Nominativ. ⚠️ Erkannt wird der ANFANG des Wortes, weil das Pronomen
   angehängt ist: لَكِنَّهُ, كَأَنَّهُ, إِنَّهَا. */
const INNA_SCHWESTERN = ['إن','ان','أن','لكن','كأن','لعل','ليت','لكنما','كأنما'];
function istSchwesterVonInna(w){
  const roh = ohneVokale(String(w).replace(/[.،؟!«»:؛]/g, '')).replace(/^[وف]/, '');
  /* Nur MIT angehängtem Pronomen: das nackte لَكِنْ ist eine schlichte
     Konjunktion und hat diese Wirkung nicht. */
  return INNA_SCHWESTERN.some(s => roh.length > s.length && roh.startsWith(s)
    && /^(ه|ها|هم|هن|ك|كم|ي|نا|هما|كما)$/.test(roh.slice(s.length)));
}
/* Woerter, die nie eine Kasusendung tragen. */
const INDEKLINABEL = ['هذا','هذه','ذلك','تلك','هو','هي','أنا','انا','أنت','انت',
                      'نحن','هم','ما','من','أين','اين','متى','كيف','هل','نعم','لا','بلى',
                      'و','ف','ثم','هناك','هنا','التي','الذي','الذين',
                      /* ⛔ Die PLURAL-Demonstrativa fehlten bis zum 20.08.2026.
                         هَؤُلَاءِ أَوْلَادٌ und أُولَئِكَ رِجَالٌ wurden deshalb als
                         Kasusfehler gemeldet („ist مُبْتَدَأ, das verlangt raf,
                         geschrieben steht aber Kasra") — dabei tragen sie wie
                         alle اِسْم إِشَارَة nie eine Kasusendung.
                         ⚠️ MIT Hamza schreiben: ohneVokale() entfernt nur die
                         Ḥarakāt, die Hamza bleibt stehen. Ein Eintrag „هولاء"
                         hätte nie getroffen. [[nomen_wird_zum_verb_gelesen]] */
                      'هؤلاء','أولئك','اولئك',
                      /* Adverbien: stehen immer auf Fatha und bekommen nie eine
                         Endung nach ihrer Satzrolle. */
                      'الآن','الان','اليوم','غدا','جدا','أيضا','ايضا','معا','دائما','أبدا',
                      'لماذا','ماذا','كم','أي','اي',
                      /* هَيَّا „los" (16.09.2026, Karte gram-hayya-bina, Satz aus Bayna
                         Yadayk 1A S. 32: هَيَّا بِنَا إِلَى الْمَسْجِدِ). Ein festes Aufrufwort,
                         das nie eine Kasusendung trägt. Ohne diesen Eintrag las die
                         Analyse es als مُبْتَدَأ — der Satzmodus hätte „Tippe alle
                         مُبْتَدَأٌ an" mit هَيَّا als Lösung gestellt. */
                      'أمس','يومئذ','حينئذ','عندئذ','آنذاك','كذلك','فقط','إذا','عندما','كلما','لولا','حيث',   /* 24.12.2026 */
                      'هيا',
                      /* لِمَنْ ist ein festes Fragewort (istifham-liman-01), kein
                         angeschriebenes لِ vor einem Nomen - sonst landet es in der
                         Unklar-Schublade. */
                      /* aw „oder", ammā / amā „was … betrifft", allā / alā „dass nicht"
                         (13.10.2026). Sie galten bis heute nur deshalb als unveraenderlich,
                         weil ihr Hamza-Alif als Fragepartikel abgeschnitten wurde und der
                         Rest zufaellig in dieser Liste steht (wa, mā, lā). Seit die
                         Fragepartikel nicht mehr vor Sukun oder Schadda abgetrennt wird
                         (vorsilbeAbtrennbar), stehen sie selbst hier — sonst verloeren
                         ihre Karten die Zeile, die sie heute zeigen. Als \u-Folgen
                         geschrieben, nicht getippt: Hamza-Alif + Waw · + Mim + Alif ·
                         + Lam + Alif. ⚠️ Das Verb alā („unterlassen", Bayna Yadayk 4)
                         hat dieselben Buchstaben; auf seiner Karte entscheidet die
                         Wortart (funktionenVon), im Satz die Verbpruefung davor. */
                      '\u0623\u0648', '\u0623\u0645\u0627', '\u0623\u0644\u0627',
                      'لمن'];

/* Dieselbe Zeile steht in saetze.js als `ohneTaschkil`, und das bleibt mit
   Absicht so: irab.js laeuft auch ausserhalb des Browsers (pruefe-saetze.js
   laedt es per require), wo es die uebrigen Module gar nicht gibt. Ein
   gemeinsamer Helfer in kern.js waere die schoenere Zeile Code und die
   schlechtere Loesung - er wuerde die Node-Nutzung brechen. */

/* Zweiter Fall derselben Regel, und der Beweis, dass der Absatz darueber kein
   Zierrat ist: Am 29.07.2026 wurde `formen()` aus js/kern.js hier aufgerufen -
   genau der "gemeinsame Helfer", vor dem oben gewarnt wird. Im Browser lief es,
   weil index.html kern.js vor irab.js laedt; `node pruefe-saetze.js` starb
   sofort mit "ReferenceError: formen is not defined". Aufgefallen ist es erst
   einem Pruefer, nicht dem Browsertest - der konnte es gar nicht sehen.
   Deshalb steht die Zerlegung hier noch einmal eigenstaendig. Sie muss
   inhaltlich mit formen() in js/kern.js uebereinstimmen; aendert sich eine der
   beiden, gehoert die andere mitgezogen. */
function einzelformen(wert){
  if (typeof wert !== 'string') return [];
  return wert.split(/\s*[|/]\s*/).map(s => s.trim()).filter(Boolean);
}
/* Demonstrativ- und Personalpronomen sind zwar unveraenderlich, aber sie sind
   das مُبْتَدَأ des Satzes - nicht das Wort dahinter. Der Lehrer sagt es
   ausdruecklich (nominalsatz-ohne-kopula-01): هَذَا بَيْتٌ heisst "DIES ist ein
   Haus", also هَذَا = Subjekt, بَيْتٌ = Aussage darueber.
   Fragewoerter gehoeren NICHT dazu: in أَيْنَ الْكَلْبُ؟ ist الْكَلْبُ das
   Subjekt, nicht أَيْنَ. */
/* ⭐ Am 24.08.2026 um die Dual- und die weiblichen Pluralformen ergaenzt
   (Folge 18, verb-madi-endungen-01). Vorher kannte die Liste nur SECHS der
   vierzehn Pronomen — bei هُمَا هُنَّ أَنْتِ أَنْتُمَا أَنْتُمْ أَنْتُنَّ haette die
   Infokarte „Wort" gesagt statt „Pronomen", und im Nominalsatz waeren sie
   nicht als مُبْتَدَأ erkannt worden.
   ⛔ Die Eintraege stehen OHNE Vokalzeichen (ohneVokale entfernt sie), aber MIT
   Hamza — und jeweils zusaetzlich ohne, so wie انت schon neben أنت stand. */
const PRONOMEN = ['هذا','هذه','ذلك','تلك','هو','هي','أنا','انا','أنت','انت','نحن','هم',
                  'هما','هن','أنتما','انتما','أنتم','انتم','أنتن','انتن'];

/* ⭐ DIE HINWEISWÖRTER FÜR ZWEI (16.09.2026). Elias wollte sie als Karteikarten
   („die brauche ich als neue karteikarten damit ich danach abgefragt werde");
   ihre Beispielsätze fangen mit ihnen an: ذَانِكَ مُحَمَّدٌ وَحَامِدٌ.
   ⛔ Ohne diese Liste las die Analyse das كَ der ENTFERNUNG als „dein" und
   meldete „ist مُبْتَدَأ, das verlangt raf, geschrieben steht aber Kasra". Elias
   dazu: „aber es gibt doch beides oder?" — ja: كَ „dein" (قَلَمُكَ) und كَ der
   Ferne (ذَلِكَ, تِلْكَ).
   ⚠️ NICHT in INDEKLINABEL: der Dual ändert sich (im Akkusativ und Genitiv
   anders), und „unveränderlich" wäre eine falsche Auskunft im Erklärer. Seine
   Musterlösung sagt zum Dual „lernen wir noch" — also wird hier nichts geprüft
   und nichts behauptet, genau wie bei ـانِ und ـَيْنِ weiter unten. */
const DUAL_HINWEIS = ['هذان','هاتان','ذانك','تانك'];

/* je Text einmal umgerechnet (23.12.2026) */
const ohneVokale = s => { const m = ohneVokale.m || (ohneVokale.m = new Map()); let r = m.get(s); if (r === undefined){ if (m.size > 60000) m.clear(); r = (s || '').replace(/[ً-ْٰـ]/g, ''); m.set(s, r); } return r; };

/* ---------- Skelettform fuer das Nachschlagen (C2, 18.08.2026) ------------

   Elias' Entscheidung: „اِبْنٌ bleibt, und ich mache den Vergleich fuer die
   Hamzatu-l-waṣl tolerant — dann ist die Frage fuer alle Woerter weg, nicht
   nur fuer dieses."

   Der Anlass war اِبْنٌ (vocab-data.js, wie der Madina-Schluessel) gegen ابْنٌ
   (arabicroots-Abzug, 2× in data/vokabeln-madina-1.js gemessen). Dieser
   Unterschied ist eine Kasra und faellt schon durch `ohneVokale` weg — im
   Browser nachgemessen: beide Schreibungen liefern bereits `noun`.

   Was NICHT wegfaellt, ist die eigentliche Hamzatu-l-waṣl **ٱ** (U+0671). Sie
   steht 18× in vocab-data.js und 24× in data/eselsbruecken-alt.js, praktisch
   immer in zitierten Koranversen — der Korantext schreibt sie so, die
   Lehrbuecher schreiben dasselbe Wort mit schlichtem ا. Fuer das Lexikon waren
   das bisher zwei verschiedene Woerter.

   ⚠️ Die Zeichenklasse steht als `\u`-Folgen und nicht als sichtbare Buchstaben.
   Am 18.08. hat eine sichtbar kopierte Klasse Zeichen fuer Zeichen gleich
   ausgesehen und andere Codepoints gehabt; das Werkzeug fand danach nichts mehr
   und meldete trotzdem Erfolg.

   ⛔ Bewusst NUR die Alif-Varianten. ى→ي und ة→ه wuerden weitere Woerter zu
   einer Skelettform zusammenziehen; wo zwei Wortarten dieselbe Form
   beanspruchen, meldet das Lexikon „mehrdeutig" und sagt dann GAR nichts mehr.
   Toleranz kostet hier Aussagen, deshalb so wenig wie noetig.

   ⚠️ Wird an drei Stellen gebraucht, und alle drei muessen dieselbe Funktion
   benutzen: beim AUFBAU von LEXIKON_ROH und bei den beiden Abfragen. Nimmt der
   Aufbau eine andere Normalisierung als die Abfrage, findet das Lexikon nichts
   mehr — ohne eine einzige Fehlermeldung. */
/* أ U+0623 · إ U+0625 · آ U+0622 · ٱ U+0671  werden alle zu  ا U+0627.
   Als \u-Folgen geschrieben: eine sichtbar kopierte Zeichenklasse sah am
   18.08.2026 Zeichen fuer Zeichen richtig aus und hatte andere Codepoints. */
const skelett = s => ohneVokale(s).replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');

/* ---------- Endung eines Wortes lesen ----------
   Zurueck kommt, was am Wortende steht: Damma/Dammatan (raf), Kasra/Kasratan
   (jarr), Fatha/Fathatan (nasb) - oder null, wenn das Wort unvokalisiert ist.
   Ein Schluss-Sukun oder ein stummes Alif zaehlt nicht als Kasusendung. */
/* Haengt ein Personalsuffix am Wort (اسْمُكِ, بَيْتُهُ, رَبِّي), steht die
   Kasusendung VOR dem Suffix - اسْمُكِ ist im Nominativ, die Kasra ganz
   hinten gehoert zum "dein". Ohne diese Abtrennung liest der Pruefer jedes
   Wort mit Suffix als Genitiv. */
const SUFFIXE = ['كَ','كِ','كُمْ','كُنَّ','هُ','هَا','هُمْ','هُنَّ','نَا','ي'];
/* ⛔ ـكُنَّ und ـهُنَّ — die zwei Endungen mit Schadda (v650, 05.10.2026).
   Gefunden an den ersten Buchsätzen mit „ihr" für mehrere Frauen (Madina 1,
   Lektion 13 Teil B, «بَيْتُهُنَّ قَرِيبٌ مِنَ الْمَدْرَسَةِ»): beide standen in der
   Liste oben und wurden trotzdem NIE erkannt, aus zwei Gründen zugleich.
   (1) In der Liste steht die Schadda VOR dem Fatha; ein Satz in NFC trägt sie
       dahinter — `endsWith` traf nie.
   (2) endung() nahm die Schadda heraus, BEVOR ohneSuffix() suchte — danach
       gab es am Wort nichts mehr, das auf ـهُنَّ enden konnte.
   Folge: بَيْتُهُنَّ galt als Wort ohne Besitzendung, sein Fatha am Schluss als
   Kasus („Endung passt nicht"), und hinter أَبُوهُنَّ wurde das nächste Nomen
   zum مُضَاف إِلَيْه statt zum خَبَر.
   Darum hier beide Zeichenfolgen, und endung() fragt diese zwei zuerst, solange
   die Schadda noch dasteht. Ohne Schadda zu vergleichen wäre falsch: dann
   endete auch أَنْ يَسْكُنَ („dass er wohnt") auf eine „Besitzendung".
   Eichfälle: EICH_K13B in pruefe-saetze.js. */
const SCHADDA_SUFFIXE = ['كُن', 'هُن'].flatMap(s => [s + 'َّ', s + 'َّ']);
function schaddaSuffixAb(w){
  for (const suf of SCHADDA_SUFFIXE)
    if (w.length > suf.length + 2 && w.endsWith(suf)) return w.slice(0, -suf.length);
  return null;
}
/* ⛔ Ein Wort mit Artikel trägt nie eine Besitzendung: das -ka in ash-shubbāka „das Fenster“, das -ki in as-samaki „der Fisch“ und das
   -hu in al-munabbihu „der Wecker“ gehören zum Wort (24.12.2026). Verben, die mit Alif und Lām beginnen, nimmt artikelWiderlegt() aus. */
const mitArtikel = w => /^[وفبك]?[َِ]?(?:ال|للّ?)/.test(String(w).replace(/ْ/g, '')) && !artikelWiderlegt(w);
function hatSuffix(w){
  const rein = String(w).replace(/[.،؟!«»:؛]/g, '');
  if (mitArtikel(rein)) return false;
  if (schaddaSuffixAb(rein) !== null) return true;
  return SUFFIXE.some(suf => rein.length > suf.length + 2 && rein.endsWith(suf));
}
function ohneSuffix(w){
  for (const suf of SUFFIXE){
    if (w.length > suf.length + 2 && w.endsWith(suf)){
      /* Beim ي des Sprechers ('mein') verschmilzt die Kasusendung mit dem
         Suffix - رَبِّي und اسْمِي sehen im Nominativ, Genitiv und
         Akkusativ gleich aus. Da ist keine Endung mehr zu lesen. */
      if (suf === 'ي') return null;
      return w.slice(0, -suf.length);
    }
  }
  return w;
}

/* Wörter, deren End-ه zur Wurzel gehört und kein angehängtes „sein“ ist (siehe endung()). */
const H_IST_WURZEL = ['فواكه'];
function endung(wort){
  /* Die Schadda ist kein Kasuszeichen, steht in den Daten aber mal vor und mal
     hinter dem Vokal (عَمُّ liegt als Damma+Schadda vor). Solange sie drinsteht,
     findet eine Endungssuche "von hinten" bei jedem verdoppelten Konsonanten
     nichts - das hat den Pruefer bei عَمُّ und أُمُّ jedes Mal danebenliegen
     lassen. Also raus damit, bevor gelesen wird. */
  /* v650: erst die zwei Endungen mit Schadda (ـكُنَّ, ـهُنَّ) abnehmen, solange
     die Schadda noch dasteht — schaddaSuffixAb() oben. Für alles andere bleibt
     es bei der Reihenfolge von vorher: Schadda heraus, dann ohneSuffix(). */
  const roh = (wort || '').replace(/[.،؟!«»:؛]/g, '');
  const abSchadda = schaddaSuffixAb(roh);
  /* ⛔ Der Gottesname endet auf ه, trägt aber kein angehängtes Pronomen
     (11.10.2026, von pruefe-saetze.js am Lehrbuchsatz by1-32-1 «اللهُ أَكْبَرُ.»
     gefunden): ohneSuffix() nahm ـهُ als „sein" ab, und die Ḍamma des
     مُبْتَدَأ war weg — „Kasusendung fehlt". Mit Schadda geschrieben blieb
     sogar die Fatḥa des Lam als vermeintliche Endung stehen. */
  const gottesname = ['الله', 'والله', 'فالله'].includes(ohneVokale(roh));
  /* ⛔ Ebenso ein ه, das zur WURZEL gehört (01.12.2026): فَوَاكِهُ (Plural von فَاكِهَةٌ, Wurzel
     ف ك ه) verlor sein ـهُ als „sein“, und «الْفَوَاكِهُ حُلْوَةٌ» galt als Kasusfehler. Darum hatte
     die Karte „Obst (Plural)“ als einzige keinen Satz — Elias: „aber da fehtl dann doch einer“. */
  const hWurzel = H_IST_WURZEL.includes(ohneVokale(roh).replace(/^(وال|فال|بال|لل|ال|و|ف)/, ''));
  const w = abSchadda !== null ? abSchadda.replace(/ّ/g, '')
    : (gottesname || hWurzel || (mitArtikel(roh) && !/ي$/.test(roh))) ? roh.replace(/ّ/g, '') : ohneSuffix(roh.replace(/ّ/g, ''));
  if (w === null) return null;
  /* Ein Schluss-Alif gehoert nur zur Endung, wenn ein Fathatan davorsteht
     (كِتَابًا). Bei einfacher Fatha ist es ein langes aa und ueberhaupt keine
     Kasusendung - أَمْرِيكَا und أَلْمَانِيَا sind unveraenderlich. */
  if (/ً[اـ]?$/.test(w)) return { kasus:"nasb", tanwin:true, zeichen:"Fathatan" };
  const m = w.match(/([ٌٍَُِ])$/);
  if (!m) return null;
  const z = m[1];
  if (z === 'ُ') return { kasus:'raf',  tanwin:false, zeichen:'Damma' };
  if (z === 'ٌ') return { kasus:'raf',  tanwin:true,  zeichen:'Dammatan' };
  if (z === 'ِ') return { kasus:'jarr', tanwin:false, zeichen:'Kasra' };
  if (z === 'ٍ') return { kasus:'jarr', tanwin:true,  zeichen:'Kasratan' };
  if (z === 'َ') return { kasus:'nasb', tanwin:false, zeichen:'Fatha' };
  if (z === 'ً') return { kasus:'nasb', tanwin:true,  zeichen:'Fathatan' };
  return null;
}

/* ⛔⛔ OB DAS ال WIRKLICH DER ARTIKEL IST, STEHT IN DEN ZEICHEN (17.09.2026).

   Bis heute sah istBestimmt() nur die Buchstaben: وَالِدُ war „وَ + الـ + د" und
   galt als bestimmt. Folge in «وَالِدُ الطَّالِبِ مُهَنْدِسٌ.»: ein bestimmtes Wort
   kann kein مُضَاف sein, also wurde الطَّالِبِ zum نَعْت mit erwartetem
   Nominativ — ein Kasusfehler in einem richtigen Satz. Deshalb stehen die
   Sätze zu وَالِدٌ und وَالِدَةٌ in data/beispielsaetze.js bis heute ohne Iḍāfa.
   (Dort steht als Grund „das Muster فَاعِل hält es für ein Adjektiv" — gemessen
   war es der Artikel.)

   Gemessen am 17.09.2026 an allen Sätzen der App und allen Wortformen des
   vollen Abzugs, wie der Artikel geschrieben ist:
     - sein Alif trägt NIE ein Zeichen. Jedes ال mit Kasra auf dem Alif ist
       eine Verbform: اِلْبَسْ, اِلْزَمْ, اِلْتَفَتَ.
     - sein Lam trägt Sukun oder nichts; vor einem Sonnenbuchstaben trägt der
       Buchstabe danach Schadda (الطَّالِبُ). Einen Vokal auf dem Lam hat er nur
       in الِامْتِحَانُ — Kasra, weil ein Hamzat al-waṣl folgt.
     - وَالِدٌ, وَالٍ, بَالٌ, بَالَ, بَالِغٌ, كَالَ tragen einen Vokal auf dem Lam:
       dort ist و/ب/ك ein Wurzelbuchstabe und kein angehängtes Wort.
   ⚠️ Widerlegt wird nur, was die Zeichen WIDERLEGEN. Ein unvokalisiertes
   „والد" bleibt, wie es war — ohne Zeichen ist es nicht zu entscheiden.
   ⚠️ Die Buchstaben stehen als Zahlen, nicht als Zeichenklasse: eine sichtbar
   kopierte Klasse hatte am 18.08. andere Codepoints, als sie zeigte.
   [[skelettvergleich_wirft_information_weg]] */
const SONNENBUCHSTABEN = [0x062A, 0x062B, 0x062F, 0x0630, 0x0631, 0x0632, 0x0633,
  0x0634, 0x0635, 0x0636, 0x0637, 0x0638, 0x0644, 0x0646];   // ت ث د ذ ر ز س ش ص ض ط ظ ل ن
function artikelWiderlegt(w){
  /* Buchstaben mit ihren Zeichen: [{ n: Codepoint, z: [Zeichen] }] */
  const t = [];
  for (const ch of String(w || '')){
    const n = ch.charCodeAt(0);
    if ((n >= 0x064B && n <= 0x0652) || n === 0x0670){ if (t.length) t[t.length - 1].z.push(n); }
    else if (n !== 0x0640 && '.،؟!«»:؛'.indexOf(ch) < 0) t.push({ n, z: [] });
  }
  const istAlif = x => !!x && (x.n === 0x0627 || x.n === 0x0671);          // ا ٱ
  /* و ف ب ك davor: وَالْكِتَابُ, بِالْقَلَمِ — oder eben وَالِدٌ, بَالٌ */
  const i = (t.length >= 3 && [0x0648, 0x0641, 0x0628, 0x0643].includes(t[0].n)
             && istAlif(t[1]) && t[2].n === 0x0644) ? 1 : 0;
  if (!istAlif(t[i]) || !t[i + 1] || t[i + 1].n !== 0x0644) return false;   // kein ا + ل
  const alif = t[i].z, lam = t[i + 1].z, danach = t[i + 2];
  if (alif.includes(0x0650)) return true;                    // Kasra auf dem Alif: اِلْبَسْ
  if (lam.includes(0x0651)) return false;                    // Schadda auf dem Lam: الَّذِي
  if (lam.some(n => n !== 0x0652))                           // ein Vokal auf dem Lam: وَالِدٌ
    return !(lam.includes(0x0650) && istAlif(danach));       //   … außer الِامْتِحَانُ
  /* Sukun auf dem Lam, danach ein Sonnenbuchstabe OHNE Schadda: الْتَفَتَ
     mitten im Satz. Vor einem Sonnenbuchstaben verdoppelt der Artikel immer. */
  return lam.includes(0x0652) && !!danach && SONNENBUCHSTABEN.includes(danach.n)
         && !danach.z.includes(0x0651);
}
const istBestimmt = w => /^(ال|وال|فال|بال|كال|لل)/.test(ohneVokale(w).replace(/^[وف](?=ال)/, ''))
                      && !artikelWiderlegt(w);

/* Wortkern ohne Vokalzeichen, Satzzeichen und angeschriebenes وَ / فَ.
   Das و/ف darf NUR abgeschnitten werden, wenn danach noch ein brauchbares
   Wort steht: sonst wird aus فِي ("in") das Fragment ي, und die Praeposition
   ist nicht mehr erkennbar. Genau dieser Fehler hat den Pruefer bei jedem
   Satz mit فِي danebenliegen lassen. */
function kernWort(w){
  const roh = ohneVokale(w).replace(/[.،؟!«»:؛]/g, '');
  const gestutzt = roh.replace(/^[وف]/, '');
  return gestutzt.length >= 2 ? gestutzt : roh;
}
/* Beide Schreibweisen pruefen - وَهَذَا ist dasselbe Wort wie هَذَا. */
function istInListe(w, liste){
  const roh = ohneVokale(w).replace(/[.،؟!«»:؛]/g, '');
  return liste.includes(roh) || liste.includes(roh.replace(/^[وف]/, ''));
}
/* Nur die Form SELBST — ohne wa / fa abzutrennen. Fuer Karteikarten
   (funktionenVon, 13.10.2026): eine Karte ist ein Stichwort, an ihr haengt
   weder „und" noch die Fragepartikel. istInListe() oben ist fuer Woerter im
   SATZ gebaut (wa-hādhā ist dasselbe Wort wie hādhā) und machte aus der Karte
   wafiyy („worttreu") ein wa + fī mit der Zeile „Genitivpräposition". */
function istGenauInListe(w, liste){
  return liste.includes(ohneVokale(w).replace(/[.،؟!«»:؛]/g, ''));
}
/* ⭐⭐ PERSONALPRONOMEN kommt bewusst als eigene Bedingung dazu, statt seine
   Eintraege in INDEKLINABEL zu kopieren. Am 24.08.2026 war das die DRITTE
   Liste in dieser Datei, der dieselben sechs von vierzehn Pronomen fehlten —
   und der Kommentar bei هؤلاء beschreibt denselben Fehler vom 20.08. schon
   einmal. Beim dritten Mal aus demselben Grund gehoert die Regel hin, nicht
   der Eintrag: EIN PERSONALPRONOMEN IST IMMER مَبْنِيّ. Damit koennen die
   beiden Listen nie wieder auseinanderlaufen.
   [[allgemeine_regel_statt_listeneintrag]] · [[entscheidung_gilt_fuer_das_zweite_werkzeug]]
   ⚠️ PERSONALPRONOMEN steht weiter unten in der Datei. Das geht, weil dies
   eine Pfeilfunktion ist: ausgewertet wird erst beim Aufruf. */
const istIndeklinabelMitVorsilbe = w => INDEKLINABEL.includes(ohneFragepartikel(w))
                         || INDEKLINABEL.includes(ohneFragepartikel(w).replace(/^[وف]/, ""))
                         || istInListe(w, INDEKLINABEL)
                         || istInListe(w, PERSONALPRONOMEN);
/* ⛔ 13.10.2026: die vier Wege oben trennen eine Vorsilbe ab (Fragepartikel,
   wa, fa). Wo das nicht geht — der zweite Buchstabe traegt Sukun oder Schadda,
   siehe vorsilbeAbtrennbar() —, zaehlt nur die Form selbst. Sonst gilt wahm
   („Einbildung") als wa + hum und fahm („Verstehen") als fa + hum.
   ⚠️ Deshalb stehen aw, ammā und allā seit heute SELBST in INDEKLINABEL: bis
   dahin galten sie nur ueber das abgeschnittene Hamza-Alif als unveraenderlich
   (aw wurde zu wa, ammā zu mā, allā zu lā) — richtig aus Zufall. */
const istIndeklinabelGenau = w => {
  const roh = ohneVokale(w).replace(/[.،؟!«»:؛]/g, '');
  return INDEKLINABEL.includes(roh) || PERSONALPRONOMEN.includes(roh);
};
/* ⭐ al-yawmu MIT DAMMA IST DAS NOMEN, NICHT DAS ADVERB (23.10.2026, Regel von Claude).
   INDEKLINABEL fuehrt al-yawma („heute") als Adverb, und ohne Vokale ist jedes al-yawm
   dasselbe Wort. In «al-yawmu yawmu l-ahadi.» („Heute ist Sonntag.", kal-sonntag und
   47254) galt al-yawmu deshalb als unveraenderlich und yawmu als mubtada — Uebung 1
   haette yawmu als mubtada abgefragt. Ein Adverb steht aber auf Fatha; mit Artikel UND
   sichtbarer Damma oder Kasra ist es das gebeugte Nomen. Von den Eintraegen mit Artikel
   (al-ana, al-yawm, alladhi, allati, alladhina) betrifft das nur al-yawm: al-ana steht
   immer auf Fatha, die Relativwoerter enden nie auf Damma oder Kasra.
   ⚠️ Pfeilfunktion: istBestimmt() und endung() werden erst beim Aufruf gebraucht. */
const nomenStattAdverb = w => {
  if (!istBestimmt(w)) return false;
  const e = endung(w);
  return !!e && (e.kasus === 'raf' || e.kasus === 'jarr');
};
const istIndeklinabel = w => (vorsilbeAbtrennbar(w) ? istIndeklinabelMitVorsilbe(w)
                                                    : istIndeklinabelGenau(w))
                             && !nomenStattAdverb(w)
  /* kallā „keineswegs“ (mit Schadda; kilā „beide“ ist etwas anderes) */
  || /^كَل[\u064E\u0651]{2}ا[.،؟!]*$/.test(String(w || '').normalize('NFC'));

/* Wörter auf -an, die sagen, wie oder wie oft etwas geschieht: im Verbalsatz sind sie kein Objekt (24.12.2026,
   „er schickte den Jungen früh los“). kathīran min „viele von“ bleibt ein Objekt. */
const UMSTAND_AN = ['مبكرا', 'باكرا', 'كثيرا', 'قليلا', 'تقريبا', 'جيدا', 'سريعا', 'بطيئا', 'طويلا', 'حقا', 'فعلا', 'أحيانا', 'مجانا', 'حتما', 'مؤقتا', 'قريبا', 'بعيدا'];
const ROLLE_UMSTAND = 'Umstandsangabe (wie oder wie oft)';
const istUmstandAn = (w, danach) => /ًا?[.،؟!؛:]*$|ا\u064B[.،؟!؛:]*$/.test(String(w || '').normalize('NFC'))
  && UMSTAND_AN.includes(ohneVokale(String(w).replace(/[.،؟!«»:؛]/g, '')))
  && !/^من$/.test(ohneVokale(String(danach || '')).replace(/[.،؟!«»:؛]/g, ''));

/* Ein angeschriebenes لِلْ / بِالْ / كَالْ ist selbst ein حَرْف جَرّ - لِلطَّبِيبِ
   ist nicht "zufaellig Genitiv", sondern لِ + الطبيب.
   Ein einzelnes angeschriebenes ل bleibt bewusst aussen vor: وَلَدٌ und لَبَنٌ
   fangen genauso an, und ob das ل zum Wort gehoert oder eine Praeposition ist,
   entscheidet sich nicht am Schriftbild. Lieber keine Aussage als eine
   falsche. */
/* ⚠️ Mit artikelWiderlegt(): بَالٌ (Sinn), بَالِغٌ (erwachsen) und كَالَ (messen)
   fangen genauso an und haben keine Präposition (17.09.2026). */
const hatAngeschriebenesJarr = w => /^(لل|بال|كال)/.test(kernWort(w)) && !artikelWiderlegt(w);
/* أَيّ „welcher" ohne Vokale — siehe den Zweig istIndeklinabel in analysiereSatz. */
const istAyy = w => ['أي', 'اي'].includes(ohneVokale(String(w || '')).replace(/[.،؟!«»:؛]/g, ''));
/* ⛔ أَ + PERSONALPRONOMEN (25.09.2026). «أَهِيَ زَمِيلَتُكِ؟» (Madina 1, S. 63):
   أَهِيَ ist أَ + هِيَ, das مُبْتَدَأ — die Liste kannte es nicht, und das
   Nomen danach wurde zum مُبْتَدَأ. ohneFragepartikel() allein reicht nicht:
   es wirft die Vokale weg, und dann wäre أَهَمُّ („wichtiger") ein أَ + هُمْ.
   Deshalb nur mit der Fatha auf dem Hamza und ohne Schadda oder Tanwīn im
   Rest. Zeichen als \u-Folgen. */
const istFragePronomen = w => {
  const rein = String(w || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '');
  if (!/^\u0623\u064E./.test(rein)) return false;
  const rest = rein.slice(2);
  return !/[\u064B-\u064D\u0651]/.test(rest) && PRONOMEN.includes(ohneVokale(rest));
};
/* Relativwörter: was direkt danach kommt, gehört zum Relativsatz (siehe
   nachRelativ in analysiereSatz). */
const RELATIV = ['الذي', 'التي', 'الذين'];

/* مِنْ (von) und مَنْ (wer) sehen ohne Vokalzeichen gleich aus - der Lehrer
   macht daraus eine eigene Regel (min-man-unterscheiden-01). Hier steht das
   Vokalzeichen zur Verfuegung, also wird es auch benutzt. */
function istMinPraeposition(w){
  const roh = (w || '').replace(/[.،؟!«»:؛]/g, '');
  /* Nur das ganze Wort, nicht sein Anfang: مِنْدِيلٌ faengt genauso an
     und ist ein Tuch, keine Praeposition. */
  return /^[وف]?مِن[َْ]?$/.test(roh);   // Kasra am م = "von", Fatha waere "wer"
}
function istHarfJarr(w){
  if (istMinPraeposition(w)) return true;
  const k = kernWort(w);
  if (k === 'من') return false;    // unvokalisiert nicht entscheidbar
  return HURUF_JARR.includes(k) && k.length > 1;
}
/* Ein ظَرْف kann eine Besitzendung tragen: عِنْدِي, عِنْدَهُ, فَوْقَهُ, بَيْنَهُمْ.
   istInListe vergleicht das GANZE Wort, deshalb fiel عِنْدِي bis zum 19.08.2026
   durch und bekam die naechste freie Nomen-Rolle: in «عِنْدِي قَلَمٌ» stand
   عِنْدِي als مُبْتَدَأ da. Ein ظَرْف kann nie مُبْتَدَأ sein, es ist immer
   مَنْصُوب. In der laufenden App nachgemessen, nicht im Quelltext vermutet.
   ⛔ Nur die BEKANNTEN Pronomen-Endungen abschneiden, nicht "irgendetwas" -
   sonst traefe عَنْدَلِيب (Nachtigall) dieselbe Regel. Laengste zuerst, damit
   عندها nicht als عندهـ + a zerfaellt. */
const ZARF_PRONOMEN = /(ها|نا|كم|هم|كن|هن|ي|ك|ه)$/;
/* Traegt das ظَرْف schon eine Besitzendung? Dann ist seine Ergaenzung
   vergeben — das ـي in عِنْدِي IST der مُضَاف إِلَيْه. */
const zarfMitPronomen = w => {
  const roh = ohneFragepartikel(w).replace(/^[وف]/, '');
  const ohnePron = roh.replace(ZARF_PRONOMEN, '');
  return ohnePron !== roh && ZURUF.includes(ohnePron);
};
/* Weitere Ortsangaben (24.12.2026, Befund beim Gegenlesen: ḥawla, athnāʾa, khilāla, tujāha galten als Objekt oder Aussage). Nur mit
   Fatḥa ohne Artikel und ohne Tanwīn, sonst sind es gewöhnliche Nomen (dākhilun „eintretend“). */
const ZURUF_MIT_FATHA = ['حول', 'أثناء', 'خلال', 'تجاه', 'داخل', 'خارج', 'ضد', 'دون', 'بجانب'];
const ZURUF_FATHA_FORM = /^(?:[وف]َ)?(?:حَوْلَ|أَثْنَاءَ|خِلَالَ|تُجَاهَ|دَاخِلَ|خَارِجَ|ضِدَّ|ضِدَّ|دُونَ|بِجَانِبِ)$/;
const istZarfMitFatha = w => { const r = String(w || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '');
  return ZURUF_MIT_FATHA.includes(ohneVokale(r).replace(/^[وف](?=.{3})/, '')) && ZURUF_FATHA_FORM.test(r); };
const istZarf = w => {
  if (istZarfMitFatha(w)) return true;
  if (istInListe(w, ZURUF)) return true;
  const roh = ohneFragepartikel(w).replace(/^[وف]/, '');
  const ohnePron = roh.replace(ZARF_PRONOMEN, '');
  return ohnePron !== roh && ZURUF.includes(ohnePron);
};

/* الأَسْمَاءُ الخَمْسَةُ in ihrer إِضَافَة-Form. Ihre Kasusendung ist ein
 * BUCHSTABE (Wāw im Nominativ, Alif im Akkusativ, Yāʾ im Genitiv) und keine
 * Ḥaraka - `endung()` liest dort nichts.
 *
 * ⚠️ Warum das hier stehen muss (18.08.2026): Die Erkennung eines مُضَاف
 * verlangt `gelesen && !gelesen.tanwin`, also eine lesbare Endung. Bei أَبُو
 * ist `gelesen` null, der Erklaerer sah keine إِضَافَة - und verlangte in
 * مَاذَا قَالَ أَبُو بِلَالٍ؟ von بِلَالٍ einen Nominativ. Richtig ist Genitiv,
 * denn بِلَال ist das مُضَاف إِلَيْه. Beleg: Madina-Schluessel 3, Lektion 1,
 * S. 7 (asma-khamsa-vollstaendig-01).
 *
 * ⛔ Bewusst NUR أَب, أَخ und حَم. فُو/فَا/فِي und ذُو/ذَا/ذِي fehlen, weil sie
 * mit der Praeposition فِي und mit Formen von هَذَا zusammenfallen - eine
 * falsche Zerlegung waere schlimmer als eine fehlende. Lieber keine Aussage
 * als eine falsche, wie schon bei hatAngeschriebenesJarr.
 *
 * ⛔ Ebenfalls NICHT dabei: أَبِي/أَخِي als "mein Vater/Bruder". Dort steht das
 * Ich-Pronomen, und genau dann greifen die Sekundaerendungen nach dem Buch
 * NICHT ("und der مُضافٌ إليه nicht ein Pronomen der ersten Person Singular
 * ist"). Am Schriftbild ist أَبِي بِلَالٍ von أَبِي "mein Vater" nicht zu
 * unterscheiden - deshalb zaehlt hier nur, ob ein Nomen folgt; das prueft die
 * Bedingung an der Fundstelle ohnehin. */
const FUENF_NOMEN = ['أبو', 'أخو', 'حمو', 'أبا', 'أخا', 'حما', 'أبي', 'أخي', 'حمي'];
const istFuenfNomen = w => istInListe(w, FUENF_NOMEN);

/* ⭐ DHU / DHI („Besitzer von") — SATZROLLE UND FALL WIE BEI ABU UND AKHU (23.10.2026).
   Anlass: die Monatskarten Dhu l-Qada und Dhu l-Hijja (data/kalender.js; Elias am
   23.10.2026: „ich will auch die 7 wochentagen und alle monate als eigene vokabel").
   Ohne diese Zeilen las die Analyse dhi als „Yaa des Sprechers" und das Nomen
   dahinter als khabar — in «Muharramun bada dhi l-hijjati.» (kal-muharram) haette er
   gelernt, al-hijjati sei die Aussage und muesse Damma tragen.
   ⭐ Seit v710 zeigt die Analyse auch den FALL von dhu. In v709 stand er ohne
   Kasusaussage da („die Endung kommt erst im zweiten Buch"), weil die fuenf Nomen
   auf seinen Wunsch noch nicht im Satzmodus stehen (asma-khamsa-vollstaendig-01,
   Elias am 11.09.2026: „später wenn mein lehrer es aufgreift und das erklärt dann
   kann man das rein nehmen aber jetzt noch nicht"). Auf die Frage, ob die App die
   Endung von dhu schon jetzt erklaeren soll, Elias am 23.10.2026: „jetzt erklären".
   Seitdem gilt fuer dhu genau, was fuer abu und akhu gilt: die Rolle verlangt ihren
   Fall (erwartet), eine Haraka wird nicht gelesen, und endungUnsichtbar() weiter
   unten nennt den Grund — die Endung ist ein Buchstabe.
   ⛔ Die Regelkarte asma-khamsa-vollstaendig-01 bleibt AUSGEBLENDET: sein „jetzt
   erklären" galt der Endung von dhu, nicht der Karte. Und asma-khamsa-01 (sein
   Lehrer, Folge 16) nennt nur abu und akhu — die dhu-Saetze tragen sie deshalb nicht.
   ⛔ Trotzdem NICHT in FUENF_NOMEN: die Liste vergleicht ohne Vokalzeichen, und dha
   faellt mit dem Hinweiswort zusammen (man dha lladhi, 2:255) und bleibt draussen.
   Erkannt wird nur die VOLLE Schreibung dhu (Damma) und dhi (Kasra), als ganzes Wort.
   Zeichen an seinen Saetzen kal-dhulqada und kal-muharram gegengeprueft. */
const DHU_VOLL = ['ذُو', 'ذِي'];   // dhu · dhi
const SATZZEICHEN_RE = /[.،؟!«»:؛]/g;
const istDhu = w => DHU_VOLL.includes(String(w == null ? '' : w).normalize('NFC')
  .replace(SATZZEICHEN_RE, '').trim().replace(/^[وف]َ/, ''));

/* kilā / kiltā „beide“ (20.12.2026, Karte gram-kila). Beide stehen nie allein: dahinter folgt immer ein bestimmtes Wort im
   Dual und im Genitiv, sie sind also immer مُضَاف. Ihr Alif trägt kein Zeichen, darum sah endung() nichts, und
   „kilā ṭ-ṭālibayni mujtahidun“ wurde zu مُبْتَدَأ + خَبَر + خَبَر. Nur die volle Schreibung: kallā („keineswegs“) hat
   dieselben Buchstaben. Vor angehängten Pronomen (kilāhumā) gilt das nicht, dort steht das zweite Glied schon am Wort.
   Beleg: Quran 18:33 (kiltā l-jannatayni), en.wiktionary كلا (pron, „both“). */
const KILA_VOLL = ['كِلَا', 'كِلْتَا'];
const istKila = w => KILA_VOLL.includes(String(w == null ? '' : w).normalize('NFC').replace(SATZZEICHEN_RE, '').trim().replace(/^[وف]َ/, ''));

/* Welcher Fall zu dhu / dhi gehoert. Die Endung ist der Buchstabe: Waw im Nominativ,
   Yaa im Genitiv (Madina-Schluessel 3, Lektion 1, S. 7 — dieselbe Regel steht in
   asma-khamsa-vollstaendig-01). Anders als bei abi („mein Vater") gibt es keine zweite
   Lesart: dhu ist immer marfu, dhi immer majrur. Null, wenn das Wort kein dhu ist.
   Gelesen von endungUnsichtbar() und von pruefe-saetze.js: dort muessen der Fall, den
   die Rolle verlangt, und der Fall des Buchstabens zusammenpassen (23.10.2026). */
const dhuKasus = w => !istDhu(w) ? null
  : (String(w).normalize('NFC').includes(DHU_VOLL[0].slice(-2)) ? 'raf' : 'jarr');
/* Der Name der Gruppe, so wie er in endungUnsichtbar() steht (per Skript aus dessen Text gezogen). */
const FUENF_NOMEN_NAME = 'الْأَسْمَاءُ الْخَمْسَةُ';

/* ⭐ MONATSNAMEN SIND EIGENNAMEN — UND DAMIT BESTIMMT (23.10.2026, Regel von Claude).
   «Rajabun qaribun.» (45926, „Rajab ist nah.") wurde bisher als EINE Wortgruppe
   gelesen: beide Woerter mit Tanwin, also qaribun ein nat — „ein naher Rajab". Ein
   Eigenname ist aber bestimmt, auch mit Tanwin; dann ist das unbestimmte Adjektiv
   danach die Aussage (khabar), genau wie nat-bestimmtheit-01 es verlangt. Und ein
   Eigenname ist nie mudaf: «Shabanu bada Rajabin.» galt als „mubtada (mudaf)", weil
   Shaban (mamnu min as-sarf) kein Tanwin traegt.
   ⛔ Bewusst eng: nur die einwortigen Monatsnamen aus data/kalender.js und seiner
   Karte Rajab, VOLL vokalisiert und ohne Fallendung verglichen. Nicht dabei: Muharram
   (auch „verboten", ein Adjektiv) und Rabi (auch „Fruehling") — die beiden sind nur mit
   ihrem Zusatz eindeutig (MONATS_PAARE darunter). Fuer ALLE Eigennamen gaelte dasselbe,
   dafuer fehlt aber eine Liste der Namen: eine offene Frage, keine stille Erweiterung.
   Zeichen als \u-Folgen, per Skript aus data/kalender.js und seinem Satz zu 45926. */
const MONATSNAMEN = [
  'صَفَر',                     // Safar
  'شَعْبَان',   // Shaban
  'رَمَضَان',   // Ramadan
  'شَوَّال',         // Shawwal
  'رَجَب',                     // Rajab
  'جُمَادَى'    // Jumada (steht nur mit Zusatz)
];
const istMonatsname = w => MONATSNAMEN.includes(String(w == null ? '' : w).normalize('NFC')
  .replace(SATZZEICHEN_RE, '').trim().replace(/^[وف]َ/, '')
  .replace(/ًا$/, '').replace(/[ً-ِ]$/, ''));
/* Die zweiteiligen Monatsnamen: Rabi al-Awwal / al-Akhir, Jumada al-Ula / al-Akhira.
   Der Zusatz ist ein nat des Namens — bestimmt wie der Name selbst, im selben Fall.
   Ohne diese Paare galt al-awwalu als khabar („Rabi ist der erste"), und in
   «… bada Rabiin al-awwali.» als khabar mit falscher Kasra.
   Als Skelett verglichen (skelett(): ohne Vokale, Alif-Varianten gleich). Die
   Nebenformen ath-thani / ath-thaniya fehlen: sie stehen in keiner seiner Karten. */
const MONATS_PAARE = [
  ['ربيع', 'الاول'],               // Rabi al-Awwal
  ['ربيع', 'الاخر'],               // Rabi al-Akhir
  ['جمادى', 'الاولى'],   // Jumada al-Ula
  ['جمادى', 'الاخرة']    // Jumada al-Akhira
];
const istMonatsZusatz = (vorher, wort) => {
  const putz = x => skelett(String(x == null ? '' : x).replace(SATZZEICHEN_RE, '').trim());
  const k = putz(vorher).replace(/^[وف](?=...)/, ''), z = putz(wort);
  return MONATS_PAARE.some(([a, b]) => a === k && b === z);
};
/* Rollennamen und Fachbegriff aus den Zeichen, die diese Datei schon benutzt (per
   Skript herausgezogen, nicht getippt): nat, und mamnu min as-sarf wie in
   funktionenVon() Punkt 5. */
const NAT_MONAT = 'نَعْت (Teil des Monatsnamens)';
/* Das Wort nach كَمْ: Einzahl, manṣūb (Folge 33, mansub-nach-kam-01). js/uebung.js erkennt die
   Rolle an genau diesem Text — Übung 6 und 7 fragen manṣūb nur hier ab, nicht beim Objekt. */
const ROLLE_NACH_KAM = 'nach كَمْ (Einzahl, manṣūb)';
const MAMNU = 'مَمْنُوع مِنَ الصَّرْف';

/* Verben, die in den Beispielsaetzen dieses Repos vorkommen. Ohne diese Liste
   haengt ihre Erkennung am geladenen Vokabelbestand — und der ist bei Elias
   kleiner als beim Pruefwerkzeug: am 18.08.2026 im laufenden Browser gemessen
   321 Eintraege mit 5 Verben, waehrend pruefe-saetze.js 4433 mit 1606 laedt.
   In «خَرَجَ الْمُدَرِّسُ مِنَ الْفَصْلِ» stand deshalb bei ihm خَرَجَ als
   مُبْتَدَأ und الْمُدَرِّسُ als مُضَاف إِلَيْه — „der Ausgang des Lehrers".
   ⛔ Nicht ueber ein Konsonantengeruest erweitern: مِنْ trifft dann مَنَّ,
   صِفْر trifft صَفَرَ, عَمِّي trifft عَمَّ. Jeder Eintrag hier ist an einem
   Satz nachgeschlagen. */
/* ⛔ أحب am 19.08.2026 dazu. Der Grund steht in pruefe-saetze.js selbst: ohne
   festen Eintrag haengt die Zerlegung an der BUCHAUSWAHL. Mit madina-1 sah die
   Pruefung أَحَبَّ als فِعْل und الْوَلَدُ als فَاعِل, ohne madina-1 wurde
   daraus مُبْتَدَأ + مُضَاف إِلَيْه — derselbe Satz, zwei Lehren, je nachdem
   welche Buecher Elias gerade angehakt hat. */
const VERBEN = ['خرج', 'ذهب', 'قال', 'أحب',
  /* ⛔ 21.08.2026, von pruefe-saetze.js an den letzten sechs Saetzen aus
     madina-1 Kapitel 24 gefunden: alle drei wurden je nach BUCHAUSWAHL
     anders gelesen — mit geladenem madina-1 als فِعل, ohne es als
     مُبْتَدَأ (مُضاف). Bei فَضَلَ schlug es bis in die
     Endungspruefung durch: الْمَالَ galt als نَعْت und haette raf verlangt.

     ⭐ Die Skelette دأب und فضل treffen auch Nomen — دَأْبٌ (Gewohnheit,
     madina-3 K29), فَضْلٌ (Gunst, madina-3 K22). Die brauchen KEINEN
     Eintrag in NICHT_VERB: sie tragen Tanwin, und traegtTanwin() faengt sie
     schon ab. Eine allgemeine Regel, die den Listeneintrag ueberfluessig
     macht. [[allgemeine_regel_statt_listeneintrag]] */
  'دأب', 'استذكر', 'فضل',
  /* ⛔ قرأ am 25.09.2026 dazu: «أَيُّ كِتَابٍ قَرَأْتَ؟» (Musterlösung Folge 19,
     S. 13, mf19-13-1). Der LEXIKON-VERGLEICH in pruefe-saetze.js: nur mit
     bayna-yadayk-1 galt قَرَأْتَ als فِعْل, ohne Buch als مُبْتَدَأ. */
  'قرأ',
  /* ⛔ جلس am 11.10.2026 dazu: «جَلَسَتِ الطَّالِبَةُ.» (Madina 1, Buchseite 66,
     mb1-66-1). Der LEXIKON-VERGLEICH in pruefe-saetze.js: nur mit madina-3
     galt جَلَسَتِ als فِعْل und الطَّالِبَةُ als فَاعِل, ohne das Buch als
     مُبْتَدَأ (مُضَاف) + مُضَاف إِلَيْه. Das Verb steht seit Kapitel 10 in
     seinen Übungen (جَلَسَ الْمُدَرِّسُ). */
  'جلس'];
/* Und die Gegenrichtung: der Vokabelabzug haelt diese vier fuer Verben, weil
   ihr Konsonantengeruest mit einem Verb zusammenfaellt. Im Satz sind sie
   keines — صِفْرٌ ist die Null, عَمِّي mein Onkel, جَرٍّ der Genitiv, لِ eine
   Praeposition. Ohne diese Liste macht die Zerlegung daraus einen Verbalsatz
   und das naechste Wort zum فَاعِل. */
const NICHT_VERB = ['صفر', 'عمي', 'جر', 'ل', 'فوق',
  /* ⛔ 19.08.2026, von pruefe-saetze.js an den neuen Kapitel-13/14-Sätzen
     gefunden: dieselben drei Wörter wurden je nach BUCHAUSWAHL anders
     gelesen. Gemessen im vollen Abzug:
       شيخ  bayna-yadayk-4 führt شَيخٌ als masdar des Verbs „alt werden“
       زوج  madina-3 führt زَوَّجَ „verheiraten“
       طب   madina-3 führt طِبْ als Imperativ von „gut sein“
     Im Satz sind alle drei Nomen: der Gelehrte, der Ehemann, die Medizin.
     Beide Schreibungen nötig — istInListe() trennt و und ف ab, aber NICHT
     den Artikel. */
  'شيخ', 'الشيخ', 'زوج', 'الزوج', 'طب', 'الطب',
  /* ⛔ 20.08.2026, von pruefe-saetze.js am neuen Satz هُمْ فِي الْبَيْتِ gefunden:
     mit geladenem madina-3 las die Zerlegung هُمْ als فِعْل, ohne es als
     مُبْتَدَأ. Ursache ist wieder der Skelettvergleich: هم fällt mit der Wurzel
     des Verbs هَمَّ (bekümmern) zusammen.
     هُمْ ist ein Personalpronomen und niemals ein Verb — und Elias schaltet
     genau diese Wörter gerade einzeln frei. Ein „فِعْل“ auf seiner Karte wäre
     eine falsche Lehre an einem Wort, das er neu lernt. */
  'هم',
  /* ⛔ 20.08.2026, zum zweiten Mal am selben Tag und aus demselben Grund:
     نهر fällt mit dem Verb نَهَرَ (anfahren, zurechtweisen) zusammen. In
     هَذَا نَهْرٌ كَبِيرٌ wurde نَهْرٌ mit geladenem madina-3 zum فِعْل und
     كَبِيرٌ gleich mit zum فَاعِل — aus einem Nominalsatz wurde ein
     Verbalsatz. Der Fluss ist ein Nomen. */
  'نهر',
  /* ⛔ 20.08.2026, der DRITTE Fall an einem Tag — nach هم und نهر jetzt فاعل.
     Das Muster ist immer dasselbe: ein Nomen, dessen Konsonantengeruest mit
     einer Verbwurzel zusammenfaellt (hier فَعَلَ, 'tun'). In
     الطَّالِبُ فَاعِلٌ wurde فَاعِلٌ zum فِعْل.
     ⚠️ Ausgerechnet bei diesem Wort ist die Verwechslung besonders schaedlich:
     فَاعِل IST der Fachbegriff fuer den Taeter eines Verbs. Wer ihn als Verb
     gelesen bekommt, lernt den Begriff falsch, den er gerade lernen will. */
  'فاعل',
  /* ⛔ 20.08.2026, der vierte Fall: طَالِبٌ faellt mit طَلَبَ (verlangen)
     zusammen. In كُلُّ طَالِبٍ فِي الْمَدْرَسَةِ wurde طَالِبٍ zum فَاعِل
     statt zum مُضَاف إِلَيْهِ — die إِضَافَة war damit unsichtbar, und die ist
     der ganze Grund fuer diesen Satz. طَالِبٌ steht seit Kapitel 1 als Nomen
     in seinem Bestand. */
  'طالب',
  /* ⛔ Und der eigentliche Taeter im selben Satz: كُلُّ faellt mit كَلَّ
     (ermueden) zusammen. Es wurde zum فِعْل — und ERST DADURCH wurde طَالِبٍ
     dahinter zum فَاعِل. Ich hatte zuerst nur طالب eingetragen und mich
     gewundert, warum sich nichts aendert: das zweite Wort war die FOLGE,
     nicht die Ursache. */
  'كل',
  /* ⛔ Die letzten beiden aus Kapitel 19/20, gefunden im selben Lauf:
     دَرْسٌ faellt mit دَرَسَ (lernen) zusammen, سُؤَالٌ mit سَأَلَ (fragen).
     ⚠️ Beide Male ist das Nomen von genau diesem Verb ABGELEITET — das ist
     kein Zufall, sondern der Normalfall im Arabischen. Deshalb wird diese
     Liste weiter wachsen, sooft neue Nomen in Beispielsaetze kommen.
     Der Artikel wird von istInListe NICHT abgetrennt: beide Formen noetig. */
  'درس', 'الدرس', 'سؤال',
  /* ⛔ DIE FARBEN AUS KAPITEL 22. Das Muster أَفْعَلُ ist zugleich eine
     Verbform (أَحْمَرَ „rot werden“), deshalb las der Zerleger
     الْكِتَابُ أَحْمَرُ als Verbalsatz.
     ⚠️ أزرق steht NICHT dabei: es wurde bereits richtig gelesen, und ein
     Eintrag ohne Befund waere ein Eintrag ohne Grund. */
  /* ⛔ MIT Hamza schreiben. ohneVokale() entfernt nur Ḥarakāt, das أ bleibt
     stehen — ein Eintrag „احمر“ trifft أَحْمَرُ also NIE. Die bisherigen
     Eintraege dieser Liste fangen alle ohne Hamza an, deshalb ist es nie
     aufgefallen; mein erster Versuch lag wirkungslos daneben und die Pruefung
     meldete unveraendert weiter. */
  'أحمر', 'أخضر', 'أسود', 'أصفر', 'أبيض',
  /* ⛔ بعد und قبل auch HIER, nicht nur in ZURUF. Die Verbpruefung kommt
     zuerst: solange بَعْدَ als فِعْل gilt, wird der ZURUF-Zweig gar nicht
     erreicht. Ich hatte es zuerst nur in ZURUF eingetragen und die Pruefung
     meldete unveraendert weiter — dieselbe Reihenfolge-Falle wie bei كُلُّ. */
  'بعد', 'قبل',
  /* ⛔ أكبر am 11.10.2026 dazu: «اللهُ أَكْبَرُ.» (Bayna Yadayk 1, Buchseite
     32, by1-32-1). Der LEXIKON-VERGLEICH in pruefe-saetze.js: mit
     bayna-yadayk-3 galt أَكْبَرُ als فِعْل, ohne das Buch als خَبَر. Derselbe
     Bau wie die Farben eine Zeile weiter oben (أَفْعَلُ) — und hier trennen
     nicht einmal die Vokale: die Steigerungsform „größer" und „ich werde
     alt" sind gleich geschrieben. In seinen Sätzen ist es die
     Steigerungsform. MIT Hamza, siehe oben. */
  'أكبر'];
/* Adjektive, die in den Beispielsaetzen vorkommen und deren Wortart nicht
   verlaesslich aus dem Lexikon kommt: كسلان und مجرور fehlen im kleinen
   Bestand ganz, حار steht im grossen ZWEIMAL (adjective und verb حَارَ) und
   welcher Eintrag gewinnt, entscheidet die Reihenfolge.
   ⛔ Nicht aufgenommen sind واحد und اثنان: der Abzug fuehrt sie als
   Adjektive, in «صِفْرٌ، وَاحِدٌ، اِثْنَانِ.» sind sie aber eine Aufzaehlung
   und kein نَعْت. */
/* ⛔ 20.08.2026: وَاسِعٌ (geraeumig) faengt mit einem و an, und der Zerleger
   hielt das fuer die Konjunktion „und“ — الْبَيْتُ وَاسِعٌ wurde ohne geladenes
   Buch zu „Anschluss mit و, Kasus nicht eindeutig“. Es ist kein Anschluss, es ist
   das Praedikat.
   ⚠️ istInListe() prueft beide Formen — mit und ohne fuehrendes و/ف —, deshalb
   genuegt der Eintrag mit و. Die weibliche Form braucht einen eigenen: die
   Liste vergleicht ganze Woerter, nicht Wortstaemme. */
/* ---------- Welche FUNKTION hat dieses Wort? (20.08.2026) ----------

   Elias: „ich würde auch gerne bei den infokarten, dass ihre funktion auch
   gezeigt wird also wie zb bei inda (bei) soll angezeigt werden das es orts-
   und zeitangabe ist aber auch das es ein genitivpräposition ist. so sollen
   alle infokarten ihre jeweilge funktion auch bekommen. natürlich können bei
   einigen auch mehr stehen, das ist dann auch okay“

   ⭐ Die Angaben kommen AUS DEN LISTEN, die dieser Datei ohnehin zugrunde
   liegen — nicht aus einer neuen Tabelle, die irgendwann auseinanderläuft.
   Was der Iʿrāb-Erklärer benutzt, um einen Satz zu zerlegen, ist genau das,
   was auf der Karte stehen soll.

   ⭐ ZU عِنْدَ, SEINEM BEISPIEL. Er wollte, dass dort „Orts- und Zeitangabe“
   UND die Genitivwirkung steht. Ich hatte zuerst eingewandt, sein Lehrer
   nenne تَحْتَ ausdrücklich KEIN حَرْف جَرّ — und lag damit daneben.
   Elias: „das stimmt nicht, orts und zeitangaben haben die selbe wirkung wie
   genitivpräpositionen. so soll das sein.“
   Er hat recht: der Lehrer bestreitet die WORTART, nicht die WIRKUNG. Auf der
   Karte steht deshalb beides — ظَرْف als Wortart und die Genitivwirkung
   ausdrücklich als „dieselbe Wirkung wie bei einer Genitivpräposition“.
   ⚠️ Was hier NICHT steht, wird auch nicht behauptet. Ein Nomen ohne
   Besonderheit bekommt genau eine Zeile: „Nomen“. */
const FRAGEWOERTER = ['ما','من','أين','اين','متى','كيف','هل','لماذا','ماذا','كم','أي','اي','لمن'];
const HINWEISWOERTER = ['هذا','هذه','ذلك','تلك','هؤلاء','أولئك','اولئك'];
/* ⭐ Am 24.08.2026 um هما, أنتما und أنتن ergaenzt (Folge 18). Ohne sie nennt
   die Infokarte bei diesen drei nur „Partikel" statt „ضَمِير — Personal-
   pronomen" — und pruefe-funktionen.js meldet das NICHT, weil es fragt, ob
   ueberhaupt eine Funktion dasteht, nicht ob die richtige.
   [[pruefung_fragt_einen_stellvertreter_ab]]
   ⚠️ Das ist die ZWEITE Pronomenliste; die erste (PRONOMEN, Zeile 165) steuert
   die Satzrolle. Wer nur eine ergaenzt, hat die halbe Wirkung.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]]
   ⚠️ Der Eintrag 'أنتِ' kann nie treffen: istInListe entfernt die Vokalzeichen
   nur am GEPRUEFTEN Wort, nicht an der Liste. Abgedeckt ist er durch 'أنت'.
   Bleibt stehen, weil er nicht schadet — aber er ist wirkungslos. */
const PERSONALPRONOMEN = ['أنا','انا','نحن','أنت','انت','أنتِ','هو','هي','هم','هن','أنتم','انتم',
                          'هما','أنتما','انتما','أنتن','انتن'];

function funktionenVon(w){
  if (!w || !w.ar) return [];
  const aus = [];
  const nenn = t => { if (aus.indexOf(t) < 0) aus.push(t); };
  const wort = String(w.ar).trim();

  /* ⛔⛔ DIE LISTEN FUEHREN NUR BUCHSTABEN — DIE KARTE WEISS MEHR (13.10.2026).

     Drei Regeln von Claude, nicht von Elias bestellt. Gefunden beim Nachmessen
     der Gruppe „Koran häufigste": 22 Karten aller Buecher zeigten eine Zeile,
     die zu einem ANDEREN Wort mit denselben Buchstaben gehoert —
       fahima („verstehen")    zeigte „Personalpronomen"        (fa + hum)
       qabila („akzeptieren")  zeigte „Zeit- oder Ortsangabe"   (qabla)
       kumm („Ärmel")          zeigte „Fragewort"               (kam)
       ahl („Leute")           zeigte „die Endung ändert sich nie" (a + hal)
       wafiyy („worttreu")     zeigte „Genitivpräposition"      (wa + fī)
     Auf einer Lernkarte ist das eine falsche Lehre.

     (K1) Eine Verbkarte zeigt nur „Verb" (weiter unten, hinter WORTART). Keine
          der Sonderrollen kann ein Verb sein, und „die Endung ändert sich nie"
          meint die Fallendung eines Nomens.
     (K2) Es zaehlt die Form der Karte selbst — istGenauInListe(), nicht
          istInListe(): an einem Stichwort haengt kein „und".
     (K3) Eine Nomen- oder Adjektivkarte mit Tanwin un / in ist beugbar. Sie
          bekommt aus den Listen nichts. (Tanwin an bleibt frei: ghadan,
          aydan … stehen als Adverbien in der Liste. Und ayy mit seinem Tanwin
          ist als Partikel gefuehrt — die Regel beruehrt es nicht.)

     ⚠️ Nur fuer die ANZEIGE auf der Karte. Die Satzzerlegung liest weiter mit
        istInListe() / istIndeklinabel(): dort steht wa-hum wirklich da.
     Bewacht von test-funktionsanzeige.mjs und pruefe-funktionen.js. */
  const beugbar = (w.type === 'noun' || w.type === 'adjective') && /[\u064C\u064D]/.test(wort);
  /* ⛔ `false` heisst hier „steht nicht in der Liste" — und genau das behauptete
     diese Zeile bis zum 09.09.2026 auch dann, wenn istInListe() gar nicht
     antworten konnte. Die Karte verliert dann still ihre Sonderrolle und faellt
     auf die blosse Wortart zurueck: عِنْدَ stuende nur noch als „Partikel" da,
     ohne „Zeit- oder Ortsangabe" und ohne die Wirkung auf das naechste Wort.
     Kein Fehler, kein leeres Feld — nur eine aermere Auskunft.
     [[vorgabewert_sieht_aus_wie_befund]]
     ⚠️ stillerFehler() fasst gleiche Meldungen zusammen und zaehlt sie, es
     wird hier also nichts geflutet, obwohl die Zeile je Wort mehrfach laeuft. */
  const drin = liste => {
    try { return !beugbar && istGenauInListe(wort, liste); }
    catch(e){ stillerFehler('irab.funktionenVon: Listenabgleich', e); return false; }
  };

  /* ⛔ مِنْ UND مَنْ SEHEN OHNE ḤARĀKĀT GLEICH AUS. istInListe() wirft die
     Vokalzeichen weg, und dadurch galt مَنْ (wer) als حَرْف جَرّ — auf einer
     Lernkarte wäre das eine falsche Lehre an genau dem Wort, das man
     verwechselt. Beim Fragewort ist die Fatḥa das einzige Unterscheidungs-
     merkmal, also muss sie hier gelesen werden. */
  const istFragewortMan = /^مَن/.test(wort);   /* مَنْ mit Fatḥa: wer */
  const istPraepositionMin = /^مِن/.test(wort); /* مِنْ mit Kasra: von */

  /* 1. Die Wortart — sie steht an jedem Datensatz und ist immer da. */
  const WORTART = { noun:'Nomen', verb:'Verb', adjective:'Adjektiv',
                    particle:'Partikel', adverb:'Adverb', expression:'Wendung',
                    /* 'phrase' (13.10.2026, von Claude): so heissen neun Wendungen im
                       Abzug von Madina 3 (Kapitel 21 bis 30). Ohne diesen Eintrag
                       stand auf ihrer Karte GAR KEINE Zeile — nicht einmal „Wort". */
                    phrase:'Wendung',
                    grammar:'Fachbegriff', vocab:'Wort' };
  /* (K1) — siehe oben. */
  if (w.type === 'verb') return [WORTART.verb];

  /* ⭐ al-yawm IST NICHT مَبْنِيّ (27.10.2026). Elias, Eingang unterwegs (Arabisches hier in
     Umschrift): „Die Karte sagt „mabnī – die Endung ändert sich nie“. Das stimmt für al-yawm
     nicht: Es ist muʿrab. In der Bedeutung „heute“ steht es als Zeitadverb (ẓarf zamān) im
     Akkusativ: al-yawma mit Fatha … Als „der Tag“ (Subjekt) wäre es al-yawmu mit Damma."
     Seine Karte sagt jetzt genau das, in zwei Zeilen statt der mabnī-Zeile.
     ⚠️ In INDEKLINABEL bleibt al-yawm stehen — die Liste trägt auch die Satzanalyse, und
     dort ist es eine eigene Frage an ihn (To-Do, Eingang 27.10.2026). Die Codepunkte stehen
     IN der Funktion: Prüfstände schneiden sie allein aus dem Quelltext.
     Bewacht von test-funktionsanzeige.mjs (B4). */
  const istAlYawm = wort.replace(/[ً-ْٰ]/g, '') === String.fromCodePoint(0x627, 0x644, 0x64A, 0x648, 0x645);
  if (istAlYawm){
    const ALYAWM = String.fromCodePoint(0x627, 0x644, 0x652, 0x64A, 0x64E, 0x648, 0x652, 0x645);
    nenn(String.fromCodePoint(0x638, 0x64E, 0x631, 0x652, 0x641, 0x20, 0x632, 0x64E, 0x645, 0x64E, 0x627, 0x646)
      + ' — als „heute“ im Akkusativ, mit Fatḥa: ' + ALYAWM + String.fromCodePoint(0x64E));
    nenn(String.fromCodePoint(0x645, 0x64F, 0x639, 0x652, 0x631, 0x64E, 0x628)
      + ' — als „der Tag“ (Subjekt) mit Ḍamma: ' + ALYAWM + String.fromCodePoint(0x64F));
  }

  /* 2. Die Sonderrollen. Sie kommen VOR die Wortart, wenn sie genauer sind:
     „Genitivpräposition“ sagt mehr als „Partikel“. */
  if (drin(HURUF_JARR) && !istFragewortMan) nenn('حَرْف جَرّ — Genitivpräposition');
  if (drin(ZURUF))            nenn('ظَرْف — Zeit- oder Ortsangabe');
  if (drin(HURUF_NIDA))       nenn('حَرْف نِدَاء — Rufpartikel');
  if (drin(HINWEISWOERTER))   nenn('اِسْم إِشَارَة — Hinweiswort');
  if (drin(PERSONALPRONOMEN)) nenn('ضَمِير — Personalpronomen');
  if (drin(FRAGEWOERTER) && !istPraepositionMin) nenn('اِسْم اِسْتِفْهَام — Fragewort');

  /* 3. Die WIRKUNG auf das nächste Wort — genau das, was Elias bei عِنْدَ
     sehen will. Präposition und Ortsangabe tun dasselbe, heissen aber
     verschieden; die Wirkung ist eine eigene Zeile. */
  /* ⭐ Elias am 20.08.2026, und er hat recht: „orts und zeitangaben haben die
     selbe wirkung wie genitivpräpositionen. so soll das sein.“ Ich hatte ihm
     zuerst widersprochen — zu Unrecht. Sein Lehrer sagt nicht, dass تَحْتَ
     anders WIRKT, sondern nur, dass es kein حَرْف جَرّ IST. Die Wirkung ist
     dieselbe, und genau das steht jetzt auf der Karte. */
  if (drin(ZURUF))
    nenn('Das Wort danach steht im Genitiv — dieselbe Wirkung wie bei einem Verhältniswort');
  else if (drin(HURUF_JARR) && !istFragewortMan)
    nenn('Das Wort danach steht im Genitiv');
  /* kilā / kiltā „beide“ (20.12.2026). Über die volle Form, kallā hat dieselben Buchstaben. */
  if (/^كِلْ?تَ?ا$|^كِلَا$/.test(wort.normalize('NFC')))
    nenn('Das Wort danach steht im Dual und im Genitiv (-ayni)');

  /* 4. Unveränderlich (مَبْنِيّ): keine Endung nach der Satzrolle.
     ⭐ Ueber istIndeklinabel(), NICHT ueber drin(INDEKLINABEL): sonst gilt die
     Regel „ein Personalpronomen ist immer مَبْنِيّ" nur in der Analyse und
     nicht in der Anzeige. Am 24.08.2026 stand bei هُمَا, هُنَّ, أَنْتُمَا,
     أَنْتُمْ und أَنْتُنَّ deshalb keine Zeile — bei den sechs alten schon.
     [[dieselbe_frage_zwei_antworten]] */
  /* ⚠️ Seit dem 13.10.2026 ueber die Form der Karte selbst (K2): beide Listen
     mit drin(), also ohne abgetrennte Vorsilbe. Die Regel „ein
     Personalpronomen ist immer unveraenderlich" bleibt dadurch erhalten. */
  const karteUnveraenderlich = !istAlYawm && (drin(INDEKLINABEL) || drin(PERSONALPRONOMEN));
  if (karteUnveraenderlich) nenn('مَبْنِيّ — die Endung ändert sich nie');

  /* 5. مَمْنُوع مِنَ الصَّرْف: unbestimmt und trotzdem ohne Tanwin.
     ⚠️ Gemessen statt gelistet — die Farben, die Städtenamen und غَضْبَانُ
     fallen alle darunter, und eine Liste davon wäre nie vollständig. */
  const ohneAl = !/^(اَ?ل|ال)/.test(wort);
  const endetAufDamma = /ُ\s*$/.test(wort);
  const hatTanwin = /[ًٌٍ]/.test(wort);
  /* ⚠️ Nur EIN Wort (23.10.2026): bei Jumada al-Akhira (kal-jumada2) endet die Karte auf
     Damma ohne Tanwin, „nie Kasra" stimmt aber nicht — al-akhira traegt im Genitiv
     Kasra. Ueber alle 4.687 Karten gemessen: die einzige Mehrwortkarte, die das traf. */
  if (ohneAl && endetAufDamma && !hatTanwin && !karteUnveraenderlich && !/\s/.test(wort)
      && (w.type === 'noun' || w.type === 'adjective'))
    /* Deutlicher seit 30.11.2026. Elias zum alten Wortlaut („nie Tanwīn, nie Kasra"): „was hat es
       damit auf sich? ich verstehe das gar nicht", dann: „ja machs deutlicher aber auch bei allen
       wörtern die da so ähnlich sind und das haben, auch bei talib". Die Zeile entsteht hier für
       JEDES solche Wort, also gilt der neue Satz für alle. Die Ausnahmen (al- davor, erstes Glied
       einer Genitivverbindung) stehen mit drin, damit er „fī l-masāǧidi" nicht für falsch hält. */
    nenn('مَمْنُوع مِنَ الصَّرْف — hinten nie die doppelte Endung (Tanwīn). Im Genitiv, z. B. nach fī, steht -a statt -i — außer mit al- davor oder in einer Genitivverbindung');

  /* 6. Zum Schluss die Wortart, falls noch nichts Genaueres dasteht. */
  const art = WORTART[w.type] === 'Wort' ? erschlosseneWortart(wort) : WORTART[w.type];
  if (art && !aus.length) nenn(art);
  else if (art && (w.type === 'noun' || w.type === 'verb' || w.type === 'adjective')) nenn(art);

  return aus;
}

/* ---------- „Wort" ist keine Wortart (20.08.2026) ----------

   Elias, mit einem Bildschirmfoto von لَحْمٌ: „anstatt bei solchen wörtern
   einfach nur wort zu schreiben, schreibe lieber Nomen oder so hin".

   Der Grund liegt daran, wie eigene Vokabeln entstehen: beim Anlegen bekommen
   sie `type:'vocab'`, weil das Formular nie nach der Wortart gefragt hat. Fünf
   seiner Vokabeln tragen ihn — لَحْمٌ, صِفْرٌ, أَلْمُهَنْدِسٌ, إِثْنَانِ,
   أَيْضاً. „Wort" ist dabei keine Auskunft, sondern das Eingeständnis, dass
   keine da ist.

   ⛔ HIER WIRD NICHT GERATEN. Abgeleitet wird nur aus Endungen, bei denen die
   arabische Grammatik keine zweite Möglichkeit lässt:

     Tanwīn (ً ٌ ٍ)   Ein Verb bekommt nie Tanwīn, eine Partikel auch nicht.
                      Was Tanwīn trägt, ist ein اِسْم.
     ـَانِ / ـَيْنِ    Dualendung — die gibt es nur am Nomen.
     ـُونَ / ـِينَ     Gesunder Maskulinplural — dito.
                      ⚠️ NICHT ـَاتٌ: das faellt schon unter Tanwin, und ohne
                      Tanwin waere ـات auch eine Verbform (كَتَبَات gibt es
                      nicht, aber بَنَات und بَاتَ sehen zerlegt gleich aus).

   Trifft keine davon zu, bleibt es bei „Wort" — lieber die ehrliche Leerstelle
   als eine erfundene Wortart auf einer Lernkarte.
   [[nomen_wird_zum_verb_gelesen]] · [[zahlen_ohne_beleg]]

   ⭐ Der eigentliche Weg ist trotzdem, dass ER die Wortart setzt: dafür steht
   sie seit heute im Bearbeitungsformular der Wortkarte. Diese Ableitung ist
   nur da, damit die fünf bestehenden Karten nicht bis dahin „Wort" sagen. */
function erschlosseneWortart(wort){
  const rein = String(wort || '').replace(/[.،؟!«»:؛\s]/g, '');
  if (/[ًٌٍ]/.test(rein)) return 'Nomen';        /* Tanwin */
  if (/(َانِ|َيْنِ)$/.test(rein)) return 'Nomen';  /* ـَانِ ـَيْنِ */
  if (/(ُونَ|ِينَ)$/.test(rein)) return 'Nomen';        /* ـُونَ ـِينَ */
  return 'Wort';
}
const ADJEKTIVE = ['حار', 'كسلان', 'مجرور', 'واسع', 'واسعة', 'الواسع', 'الواسعة',
  /* ⛔ وَاحِدٌ „ein einziger" HINTER DEM NOMEN (25.09.2026). Im Bestandssatz
     mb1-61-2 «لِي أَخٌ وَاحِدٌ …» galt وَاحِدٌ als zweites خَبَر: sein Wortschatz
     führt es als Nomen „eins". Hinter dem Gezählten ist die Eins aber ein نَعْت —
     sie stimmt in allen vier Dingen mit ihm überein (nat-vier-bedingungen-01:
     Kasus, Bestimmtheit, Geschlecht, Zahl), gedruckt als أَخٌ وَاحِدٌ /
     أُخْتٌ وَاحِدَةٌ. Am Satzanfang (وَاحِدٌ مِنْهُمْ) greift das nicht: der
     نَعْت-Zweig verlangt ein Wort davor. */
  'واحد', 'واحدة', 'الواحد', 'الواحدة'];
/* ⛔⛔ DIE VOLL VOKALISIERTE FORM SCHLAEGT ALLES (20.08.2026). شُكْرًا steht als
   `expression` im Wortschatz — trotzdem galt es als Verb, sobald madina-2
   geladen war: ueber das Skelett شكر traf es شَكَرَ (danken). Dieselbe Klasse
   wie هُمْ, نَهْرٌ, فَاعِلٌ vorher, aber diesmal ist die Loesung allgemein statt
   ein weiterer Listeneintrag: steht das Wort GENAU SO im Lexikon und ist dort
   kein Verb, dann ist es keines. Die Harakat sind die Information, die der
   Skelettvergleich wegwirft. [[skelettvergleich_wirft_information_weg]]

   ⚠️ `wortartGenau` fragt NUR die exakte Form ab, nie das Skelett — sonst
   waere nichts gewonnen. */
function wortartGenau(w){
  if (!LEXIKON) return null;
  const genau = String(w).replace(/[.،؟!«»:؛]/g, '').trim();
  for (const v of [genau, genau.replace(/^[وف][َُِ]?/, '')])
    if (LEXIKON.has(v)) return LEXIKON.get(v);
  return null;
}
/* ⛔⛔ EIN VERB TRAEGT NIE TANWIN (20.08.2026). Das ist die allgemeine Fassung
   dessen, was NICHT_VERB bisher Wort fuer Wort nachtrug: شُكْرًا galt als
   فِعْل, sobald madina-2 geladen war, weil sein Skelett شكر das Verb شَكَرَ
   trifft. Tanwin ist ein Kennzeichen des اِسْم — kein Verb hat je eines.

   ⭐ Eine Regel statt eines Listeneintrags: sie greift auch fuer jedes
   kuenftige مَصْدَر, das mit seinem Verb zusammenfaellt, und die musste bisher
   jedes einzeln gemeldet und nachgetragen werden.
   [[nomen_wird_zum_verb_gelesen]] · [[skelettvergleich_wirft_information_weg]] */
const traegtTanwin = w => /[ًٌٍ]/.test(String(w));
/* ⛔⛔ EINE KONJUGIERTE MAADII-FORM IST AUCH EIN VERB (24.08.2026, Folge 18).

   Gemessen: von den vierzehn Formen, die der Lehrer vorgesagt hat, erkannte
   giltAlsVerb() genau EINE — die Grundform ذَهَبَ. Die anderen elf galten als
   اِسْم, und der Erklaerer verlangte von ihnen eine Kasusendung. Auf einer
   Lernkarte waere das eine falsche Lehre an genau dem Stoff, den Elias
   gerade lernt.

   ⭐ Die Regel arbeitet auf dem SKELETT und schneidet die Endung ab. Sie ist
   trotzdem sicher, weil der REST ein bekanntes Verb sein muss: aus ذهبتما
   wird ذهب, und nur weil ذهب im Lexikon als Verb steht, gilt die Form.
   Ein Nomen kann so nicht hineinrutschen — und Tanwin faellt eine Zeile
   weiter oben ohnehin schon durch.
   [[allgemeine_regel_statt_listeneintrag]] · [[skelettvergleich_wirft_information_weg]]

   ⚠️ Die laengeren Endungen stehen VORN: sonst schneidet ت schon bei ذهبتما
   zu, und der Rest waere ذهبتم statt ذهب. */
const MADI_ENDUNGEN = ['تموا', 'تما', 'تن', 'تم', 'نا', 'وا', 'تا', 'ت', 'ن', 'ا'];
function istMadiForm(w){
  const skelett = ohneVokale(String(w)).replace(/[.،؟!«»:؛]/g, '').trim();
  for (const e of MADI_ENDUNGEN){
    if (!skelett.endsWith(e)) continue;
    const stamm = skelett.slice(0, -e.length);
    /* Drei Radikale sind das Mindeste — kuerzer koennte alles sein. */
    if (stamm.length < 3) continue;
    if (istInListe(stamm, VERBEN)) return true;
    if (LEXIKON){
      /* Die Verbformen ohne Zeichen einmal je Lexikon gesammelt statt jedes Mal das ganze Lexikon durchzugehen (23.12.2026). */
      const f = istMadiForm;
      if (f.lexikon !== LEXIKON || f.zahl !== LEXIKON.size){
        f.lexikon = LEXIKON; f.zahl = LEXIKON.size; f.verben = new Set();
        for (const [form, art] of LEXIKON) if (art === 'verb') f.verben.add(ohneVokale(form));
      }
      if (f.verben.has(stamm)) return true;
    }
  }
  return false;
}
/* ⛔⛔ EINE PRÄSENSFORM IST AUCH EIN VERB (25.09.2026, Bayna Yadayk 1, Kap. 4).

   Gemessen mit seiner Auswahl: in «مَتَى تَسْتَيْقِظُ؟» und «وَمَتَى تَذْهَبُ إِلَى
   الْمَدْرَسَةِ؟» (by1-82-1, by1-82-5) stand das Verb als مُبْتَدَأ da, in
   «هَلْ تَنَامُ بَعْدَ الصَّلَاةِ؟» sogar als مُبْتَدَأ (مُضَاف). Der Wortschatz führt
   nur die Form mit ي (يَذْهَبُ) — die Form für „du", „ich", „wir" traf nichts.

   ⭐ Dieselbe Art Regel wie istMadiForm: die Vorsilbe (أ ت ي ن) wird gegen
   ي getauscht, und nur wenn DAS die Präsensform eines bekannten Verbs ist,
   gilt das Wort. ⛔ Verglichen wird MIT Vokalzeichen, nicht am Skelett: der
   Elativ أَكْبَرُ „größer" hat dasselbe Gerüst wie „ich werde alt" — die
   Vokale trennen, was das Gerüst zusammenwirft.
   [[skelettvergleich_wirft_information_weg]] · [[allgemeine_regel_statt_listeneintrag]]

   Die Endung des Modus (ـُ, ـَ, ـْ) zählt nicht mit; die Endungen der Personen
   (ـُونَ, ـِينَ, ـَانِ, ـُوا, ـْنَ, ـِي, ـَا) werden probeweise abgeschnitten. */
const MUDARI_VORSILBE = /^[أتين]/;   // أ ت ي ن
const MUDARI_ENDUNGEN = ['ون', 'ين', 'ان', 'وا', 'ن', 'ي', 'ا'];
const ohneEndvokal = s => String(s).replace(/[ً-ْ]+$/, '');
function mudariStamm(form){
  const f = ohneEndvokal(String(form || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '').trim());
  return MUDARI_VORSILBE.test(f) ? f.slice(1) : null;
}
/* Ohne geladenes Buch kennt die Zerlegung nur diese — sonst hinge sie an
   seiner Buchauswahl, und Lehrbuchsätze erscheinen in JEDER Auswahl (siehe
   VERBEN oben). Jede Form ist an einem Satz nachgeschlagen: يَذْهَبُ by1-82-5
   und -6, يَسْتَيْقِظُ by1-82-1 und -2, يَنَامُ by1-82-3, يَفْعَلُ by1-82-4
   (Präsensformen aus dem Wortschatz von Bayna Yadayk 1, Kap. 2 und 4).
   25.09.2026 (v607) dazu: يُصَلِّي by1-48-1 (Buchseite 48) und يَسْكُنُ by1-56-1
   (Buchseite 56, dort als تَسْكُنُ und أَسْكُنُ) — beide in seinem Wortschatz
   (bayna-yadayk-1: صَلَّى, سَكَنَ). Gefunden vom LEXIKON-VERGLEICH in
   pruefe-saetze.js: ohne dieses Buch galten sie als خَبَر bzw. مُبْتَدَأ.
   25.09.2026 (v610) dazu, für die Sätze von Buchseite 84, 85, 108 (by1-84-4
   bis by1-108-1): يَكْنُسُ, يَغْسِلُ, يَكْوِي, يَقْرَأُ — alle vier in seinem
   Wortschatz (bayna-yadayk-1, Kap. 4: كَنَسَ, غَسَلَ, كَوَى, قَرَأَ).
   25.09.2026 (v619) dazu: يَتَوَضَّأُ by1-102-1 (Buchseite 102, dort als
   وَيَتَوَضَّأُ) — mit seinem Buch schon فِعْل, ohne galt es als „Anschluss mit
   وَ" (LEXIKON-VERGLEICH in pruefe-saetze.js). */
const VERBEN_MUDARI = ['يَذْهَبُ', 'يَسْتَيْقِظُ', 'يَنَامُ', 'يَفْعَلُ', 'يُصَلِّي', 'يَسْكُنُ',
                       'يَكْنُسُ', 'يَغْسِلُ', 'يَكْوِي', 'يَقْرَأُ', 'يَتَوَضَّأُ'];
const VERBEN_MUDARI_STAEMME = new Set(VERBEN_MUDARI.map(mudariStamm).filter(Boolean));
function istMudariForm(w){
  const rein = String(w || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '').trim();
  const bekannt = s => VERBEN_MUDARI_STAEMME.has(s) || !!(LEXIKON_MUDARI && LEXIKON_MUDARI.has(s));
  const ohneWa = rein.replace(/^[وف][َ]?/, '');
  const formen = [rein, ohneWa];
  /* ⛔ DAS FUTUR سَـ (25.09.2026, Zerleger-Befund (a)). سَأَكْنُسُ, سَتَفْعَلُ,
     سَيَقْرَأُ (Bayna Yadayk 1, Buchseiten 84 und 108) galten als Nomen und
     damit als مُبْتَدَأ: die Vorsilbe stand VOR dem أ ت ي ن. Das سَـ mit Fatha
     wird probeweise abgeschnitten — gezählt wird die Form nur, wenn der Rest
     die Präsensform eines bekannten Verbs ist, genau wie ohne سَـ. Ein Nomen
     wie سَيِّدُ fällt schon an der Länge des Stamms durch. */
  if (/^سَ[أتين]/.test(ohneWa)) formen.push(ohneWa.slice(2));
  for (const form of formen){
    const kern = ohneEndvokal(form);
    if (!MUDARI_VORSILBE.test(kern) || ohneVokale(kern).length < 3) continue;
    if (bekannt(kern.slice(1))) return true;
    for (const e of MUDARI_ENDUNGEN){
      if (!kern.endsWith(e)) continue;
      const stamm = ohneEndvokal(kern.slice(0, -e.length));
      if (ohneVokale(stamm).length >= 3 && bekannt(stamm.slice(1))) return true;
    }
  }
  return false;
}
/* Endet das Wort auf Ḍamma, ohne eine der zwei Verbformen zu sein, die auf Ḍamma
   enden können? (Begründung bei giltAlsVerb.) In NFC steht das Ḍamma VOR einem
   Schadda (عَلِيُّ = ي + ُ + ّ) — deshalb erst das Schadda am Ende abnehmen. */
function endetAufDammaOhneVerbform(w){
  const t = String(w || '').normalize('NFC').replace(/[^ء-ْ]+$/, '').replace(/ّ$/, '');
  if (!t.endsWith('ُ')) return false;               // kein Ḍamma am Ende
  if (t.endsWith('ْتُ')) return false;    // ـْتُ — „ich" der Vergangenheit
  /* وَ / فَ vorn, danach das سَ der Zukunft (سَيَغْسِلُ) — ohne den zweiten
     Schritt galten sieben Futur-Sätze als Nomen (pruefe-saetze.js, Eichfall
     „Futur", sofort rot). */
  const kern = t.replace(/^[وف]َ/, '').replace(/^سَ/, '');
  return !/^[أنيت]/.test(kern);      // أ ن ي ت — Gegenwart
}

/* ⭐ لَا + GEGENWART (01.12.2026). In «لَا أَشْرَبُ الْخَمْرَ» („Ich trinke keinen Alkohol“, isl-s42)
   galt أَشْرَبُ als مُبْتَدَأ und الْخَمْرَ als خَبَر ✘: das Verb „trinken“ steht in keinem seiner Bücher,
   istMudariForm() kennt den Stamm also nicht. Elias auf die Frage, ob das behoben wird (01.12.2026):
   „Ja, beheben“. Die Regel statt eines Eintrags in VERBEN_MUDARI: direkt hinter dem verneinenden لَا
   (nicht hinter «لَا،») ist ein Wort, das wie die Gegenwart gebaut ist — أ ت ي ن mit Fatḥa oder Ḍamma
   vorn, blankes Ḍamma oder ـُونَ am Ende, kein Tanwīn, kein Artikel, mindestens vier Buchstaben —
   ein فِعْل مُضَارِع. Ein Nomen stünde dort nach dem لَا der Gattung auf Fatḥa (لَا إِلَهَ), nicht auf Ḍamma.
   Bewusst NICHT ـِينَ (auch „lā muslimīna“) und nicht ـَانِ. */
function gegenwartNachLa(woerter, i){
  if (!i || i < 1) return false;
  const vor = String(woerter[i - 1] || '');
  if (/[،؛:.؟!]$/.test(vor) || ohneVokale(vor.replace(/[.،؟!«»:؛]/g, '')) !== 'لا') return false;
  const w = String(woerter[i] || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '').trim();
  if (traegtTanwin(w) || istBestimmt(w)) return false;
  if (!/^[أتين][َُ]/.test(w) || ohneVokale(w).length < 4) return false;
  return /[^ُ]ُ$/.test(w) || /ُونَ$/.test(w);
}

/* ⭐ Verb vor einem Nominativ (19.12.2026): Endet ein Wort ohne Artikel auf Fatḥa ohne Tanwīn und das nächste auf
   Ḍamma, ist es die „er“-Form der Vergangenheit (darasa al-ṭālibu), auch wenn die Karte des Verbs nicht geladen ist
   oder ein Nomen gleich geschrieben wird. Ebenso qabila („annehmen“) und baʿuda („sich entfernen“), die ohne
   Vokalzeichen wie qabla und baʿda aussehen: ein Ẓarf hat dahinter nie einen Nominativ. */
function verbVorNominativ(woerter, i){
  const w = String(woerter[i] || ''), n = String(woerter[i + 1] || '');
  if (!n || /[.،؟!«»:؛]$/.test(w) || i > 0 && /[^.،؟!«»:؛]$/.test(String(woerter[i - 1]))) return false;
  const rein = w.replace(/[.،؟!«»:؛]/g, '').normalize('NFC');
  const g = endung(w), h = endung(n);
  if (!g || g.kasus !== 'nasb' || g.tanwin || !h || h.kasus !== 'raf') return false;
  if (istBestimmt(w) || istIndeklinabel(w) || istHarfJarr(w) || istSchwesterVonInna(w) || istLaysa(rein)) return false;
  if (istZarf(w) && !/[\u0650\u064F]/.test(rein.slice(2, -1))) return false;      /* echtes Ẓarf: kein i oder u in der Mitte */
  return ohneVokale(rein).length >= 3;
}

/* لَيْسَ / لَيْسَتْ, auch mit وَ/فَ davor (Regel jumla-laysa-01, Schlüssel 2, L2, S. 7). */
function istLaysa(rein){
  return /^[وف]?ليست?$/.test(ohneVokale(rein));
}

const giltAlsVerb = w => {
  if (traegtTanwin(w)) return false;
  /* ⛔⛔ EIN PERSONALPRONOMEN IST NIE EIN VERB (06.09.2026).

     هم stand als EINZELNER Eintrag in NICHT_VERB — nachgetragen am 20.08.,
     weil sein Skelett هم das Verb هَمَّ (bekuemmern) aus madina-3 trifft. Die
     elf anderen Pronomen standen dort nie, und in der To-Do wartete seitdem
     „NICHT_VERB braucht هُنَّ und أَنْتُمْ".

     Gemessen am 06.09.2026 mit madina-1 und madina-2 geladen: alle zwoelf
     liefern schon `false` (Eichung: ذَهَبَ liefert `true`, der Test kann also
     scheitern). Sie sind aber nur deshalb sicher, weil in DIESEN beiden
     Buechern kein Verb mit ihrem Skelett steht — `wortart()` eine Zeile
     tiefer vergleicht ohne Vokalzeichen. Mit einem weiteren Buch faellt
     jederzeit das naechste um, und es meldet sich nicht.

     Also die Regel statt des dreizehnten Listeneintrags. Sie steht VOR dem
     Lexikonvergleich, damit kein geladenes Buch sie ueberstimmt.
     ⚠️ PERSONALPRONOMEN wird erst hier unten deklariert — das geht, weil
     diese Funktion erst zur Laufzeit aufgerufen wird.
     [[allgemeine_regel_statt_listeneintrag]] · [[nomen_wird_zum_verb_gelesen]] */
  if (istInListe(w, PERSONALPRONOMEN)) return false;
  /* ⛔⛔ EIN WORT MIT ARTIKEL IST NIE EIN VERB (17.09.2026).

     In SEINEM Stand (madina-1 + bayna-yadayk-1) stand in
     «دَأَبَ الطَّالِبُ عَلَى الْعَمَلِ.» das letzte Wort als فِعْل da: wortart()
     schneidet zum Nachschlagen den Artikel ab, und عمل traf das Verb عَمِلَ.
     Mit madina-2 kippte الْعِلْمُ (عَلِمَ), mit madina-3 الْمَالَ (مَالَ), und
     mit madina-3 oder bayna-yadayk-3 im Lehrbuchsatz mb1-63-3 وَالْحَمْدُ (حَمِدَ).
     Dieselbe Art Regel wie Tanwīn und Pronomen: eine allgemeine statt des
     nächsten Listeneintrags. Verbformen mit ال vorn (اِلْتَفَتَ, اِلْبَسْ)
     scheitert sie nicht — die widerlegt artikelWiderlegt() am Kasra des Alifs.
     [[allgemeine_regel_statt_listeneintrag]] · [[nomen_wird_zum_verb_gelesen]] */
  if (istBestimmt(w)) return false;
  /* ⛔⛔ EIN WORT AUF ḌAMMA OHNE VERBFORM IST KEIN VERB (04.10.2026).

     Im Lehrbuchsatz mb1-68-5 «… وَمُوسَى وَعَبْدُ اللهِ.» stand وَعَبْدُ mit
     madina-2 als فِعْل da und اللهِ als فَاعِل: wortart() vergleicht ohne
     Vokalzeichen, und عبد traf das Verb عَبَدَ. Dieselbe Art Regel wie Tanwīn,
     Pronomen und Artikel — eine allgemeine statt des nächsten Eintrags in
     NICHT_VERB: auf Ḍamma endet ein Verb nur in zwei Formen, und beide
     erkennt man am Wort selbst — die Gegenwart beginnt mit أ ن ي ت
     (يَذْهَبُ), und „ich" der Vergangenheit endet auf ـْتُ (ذَهَبْتُ). Alles
     andere auf Ḍamma ist ein Nomen im رَفْع. Bewusst NUR Ḍamma: auf Kasra
     endet auch ein Befehl vor dem Artikel (قُلِ الْحَقَّ).
     [[allgemeine_regel_statt_listeneintrag]] · [[nomen_wird_zum_verb_gelesen]] */
  if (endetAufDammaOhneVerbform(w)) return false;
  const genau = wortartGenau(w);
  if (genau && genau !== 'verb') return false;
  if (istInListe(w, NICHT_VERB)) return false;
  return wortart(w) === 'verb' || istInListe(w, VERBEN) || istMadiForm(w) || istMudariForm(w);
};

/* Warum bei manchen Woertern KEINE Kasusendung zu lesen ist — und das kein
   Mangel ist, sondern die Regel. Zwei Faelle, beide in dieser Datei schon
   behandelt, hier nur benannt:
     ـِي   das Possessiv-Yāʾ verschmilzt mit der Endung (siehe ohneSuffix())
     أَبُو  die fuenf Nomen tragen ihre Endung als BUCHSTABEN (siehe FUENF_NOMEN)
   Gibt den Grund zurueck oder null. */
function endungUnsichtbar(w){
  /* dhu / dhi (DHU_VOLL oben, seit v710): VOR dem Yaa des Sprechers weiter unten — dhi
     endet auf Yaa und bekaeme sonst dessen Grund. Mit dem Buchstaben und seinem Fall,
     denn bei dhu ist er eindeutig (dhuKasus oben). */
  if (istDhu(w)) return FUENF_NOMEN_NAME + ' (Endung ist ein Buchstabe: '
    + (dhuKasus(w) === 'raf' ? 'Wāw = Nominativ' : 'Yāʾ = Genitiv') + ')';
  const rein = String(w).replace(/[.،؟!«»:؛]/g, '');
  const ohne = ohneVokale(rein).replace(/^[و]/, '');
  /* Die fuenf Nomen — auch mit angehaengtem Pronomen: أَبُوكَ ist أبو + كَ,
     und die Liste kennt nur die nackte Form. */
  if (istFuenfNomen(rein)) return 'الْأَسْمَاءُ الْخَمْسَةُ (Endung ist ein Buchstabe)';
  for (const n of FUENF_NOMEN)
    if (ohne.startsWith(n) && ohne.length > n.length)
      return 'الْأَسْمَاءُ الْخَمْسَةُ (Endung ist ein Buchstabe)';
  /* Das Yāʾ des Sprechers. Die Ausnahmen sind Woerter, deren Yāʾ zum Wort
     gehoert — sie stehen ohnehin schon in INDEKLINABEL bzw. HURUF_JARR, aber
     eine Auskunft, die von der Reihenfolge der Pruefungen abhaengt, ist keine.
     ⚠️ Zwei Zeichen reichen: لِي ist ohne Vokale nur لي. */
  if (ohne.length >= 2 && ohne.endsWith('ي')
      && !['في','التي','الذي','الذين','هي','اي','الي'].includes(ohne))
    return 'Yāʾ des Sprechers (Endung verschmilzt)';
  /* اِسْم مَقْصُور: endet auf أَلِف مَقْصُورة und aendert sich in keinem Fall —
     الْمُسْتَشْفَى sieht im rafʿ, naṣb und jarr gleich aus. */
  if (ohne.endsWith('ى')) return 'اِسْم مَقْصُور (unveränderlich)';
  if (/ٍ$/.test(rein)) return 'اِسْم مَنْقُوص (endet im Nominativ und im Genitiv auf -in)';
  /* Fremde Ortsnamen auf Alif: أَمْرِيكَا, أَلْمَانِيَا, سُوِيسْرَا. Steht so
     schon weiter oben in dieser Datei, dort aber nur fuer die Endungspruefung. */
  if (ohne.endsWith('ا')) return 'endet auf Alif (unveränderlich)';
  return null;
}

/* Ein vorangestelltes Fragepartikel-أ gehoert nicht zum Wort: أَهَذَا ist
   أ + هَذَا und damit genauso unveraenderlich wie هَذَا allein. */
function ohneFragepartikel(w){
  /* Kann das Hamza-Alif gar nicht die Fragepartikel sein (13.10.2026, siehe
     fragepartikelMoeglich() direkt darunter), bleibt die Form ganz. */
  if (!fragepartikelMoeglich(w))
    return ohneVokale(w).replace(/[.،؟!«»:؛]/g, '');
  const roh = ohneVokale(w).replace(/[.،؟!«»:؛]/g, '');
  return /^أ./.test(roh) ? roh.slice(1) : roh;
}

/* ⛔ KEIN ARABISCHES WORT BEGINNT MIT SUKUN ODER SCHADDA (13.10.2026).

   Das ist eine Regel von Claude, nicht von Elias bestellt — gefunden beim
   Nachmessen der Funktionsanzeige fuer die Gruppe „Koran häufigste".

   Vor einem Wort kann ein einzelner Buchstabe stehen, der nicht zu ihm
   gehoert: die Fragepartikel (Hamza-Alif mit Fatha) oder der Anschluss wa / fa.
   Dahinter beginnt dann ein eigenes Wort. Traegt der ZWEITE Buchstabe ein Sukun
   oder ein Schadda, kann dort kein Wort beginnen — der erste Buchstabe gehoert
   also zum Wort selbst.

   Anlass: ahl („Leute", Hamza-Alif, dann Ha mit Sukun) wurde als Fragepartikel
   + hal gelesen und galt als unveraenderlich. Auf der Infokarte stand deshalb
   „die Endung ändert sich nie" — bei einem Nomen mit Tanwin. Dasselbe bei wahm
   („Einbildung": wa + hum) und fahm („Verstehen": fa + hum).

   ⚠️ Ohne Vokalzeichen ist nichts zu lesen: dann bleibt es beim Abtrennen wie
   bisher. Die Regel sperrt nur, wo das Zeichen wirklich dasteht.
   ⚠️ NFC: dort steht der Vokal VOR dem Schadda (Fatha, dann Schadda), deshalb
   werden alle Zeichen des zweiten Buchstabens gelesen, nicht nur das erste.
   Zeichen als \u-Folgen. */
function vorsilbeAbtrennbar(w){
  const rein = String(w == null ? '' : w).normalize('NFC')
    .replace(/[.،؟!«»:؛]/g, '');
  const m = rein.match(
    /^[^\u064B-\u0652\u0670\u0640][\u064B-\u0652\u0670\u0640]*[^\u064B-\u0652\u0670\u0640]([\u064B-\u0652\u0670]*)/);
  return !(m && /[\u0651\u0652]/.test(m[1]));
}
/* Kann das fuehrende Hamza-Alif die Fragepartikel sein? Drei Gruende dagegen,
   jeder am Schriftbild zu lesen (13.10.2026, Regel von Claude):
     (a) das Hamza traegt Damma, Kasra oder Sukun — die Fragepartikel hat Fatha;
     (b) der Buchstabe danach traegt Sukun oder Schadda — siehe oben;
     (c) das Wort traegt Tanwin un oder in — das ist ein beugbares Nomen, und
         kein Wort der Liste INDEKLINABEL steht hinter der Fragepartikel mit
         diesem Zeichen da. (Tanwin an bleibt erlaubt: ghadan, aydan … stehen
         in der Liste.)
   ⚠️ Was das NICHT faengt: ahamm („wichtiger") gegen a + hum, amina („sicher
      sein") gegen a + mina. Dort stehen dieselben Buchstaben mit anderen
      Vokalen, und die Liste fuehrt keine Vokale. Fuer die Karte loest es die
      Wortart (funktionenVon), fuer den Satz das Lexikon. */
function fragepartikelMoeglich(w){
  const rein = String(w == null ? '' : w).normalize('NFC')
    .replace(/[.،؟!«»:؛]/g, '');
  if (/^\u0623[\u064F\u0650\u0652]/.test(rein)) return false;
  if (/[\u064C\u064D]/.test(rein)) return false;
  return vorsilbeAbtrennbar(rein);
}

/* ---------- Wortart aus dem Wortschatz ----------
   Ob ein Wort Verb, Nomen oder Adjektiv ist, steht nicht im Schriftbild -
   خَرَجَ und حَجَرٌ sehen strukturell gleich aus. Die arabicroots-Daten fuehren
   die Wortart aber mit (2115 Nomen, 1606 Verben, 506 Adjektive), und damit
   laesst sich beides sauber trennen:
     - ein Verb bekommt gar keine Kasusendung, es ist مَبْنِيّ
     - ein Adjektiv direkt hinter einem Nomen ist ein نَعْت und uebernimmt
       dessen Kasus (nat-vier-bedingungen-01)
   Ohne Lexikon arbeitet die Analyse weiter, nur eben ohne diese beiden
   Unterscheidungen - sie meldet dann "unklar" statt zu raten. */
let LEXIKON = null;         // genau vokalisierte Form -> Wortart
let LEXIKON_ROH = null;     // Form ohne Vokalzeichen -> Wortart oder "mehrdeutig"
let LEXIKON_GRUND = null;   // Formen ohne Vokalzeichen, ohne die Dualkarten (dualWortart)
let LEXIKON_MUDARI = null;  // Präsensformen der Verben ohne Vorsilbe und Endvokal (istMudariForm)
function setzeLexikon(eintraege){
  const z = lexikonLeer();
  lexikonFuellen(z, eintraege);
  lexikonNehmen(z);
}
/* Dasselbe in Teilen, für das Vorbauen im Hintergrund (uebungenBau in js/uebung.js, 24.12.2026): gefüllt wird ein eigenes
   Verzeichnis, gültig wird es erst als Ganzes. */
function lexikonLeer(){ return { genau: new Map(), roh: new Map(), mudari: new Set(), grund: new Map() }; }
function lexikonNehmen(z){ LEXIKON = z.genau; LEXIKON_ROH = z.roh; LEXIKON_MUDARI = z.mudari; LEXIKON_GRUND = z.grund; }
function lexikonFuellen(z, eintraege){
  const putz = x => String(x).replace(/[.،؟!«»:؛]/g, '').trim();
  const merke = (form, typ, istGrundform) => {
    if (!form) return;
    const genau = putz(form);
    if (!genau) return;
    if (!z.genau.has(genau)) z.genau.set(genau, typ);
    const roh = skelett(genau);
    /* Ohne Vokalzeichen faellt عَمٌّ (Onkel) mit عَمَّ (verbreitete sich)
       zusammen. Wo zwei Wortarten dieselbe Skelettform beanspruchen, wird
       KEINE gemeldet - lieber "unbekannt" als eine falsche Kasusaussage.
       Aber: die Grundform eines Eintrags wiegt schwerer als eine seiner
       Nebenformen. قَرِيبٌ ist als Grundform ein Adjektiv; dass zufaellig
       auch ein Plural eines anderen Nomens so aussieht, darf das nicht
       ueberdecken. */
    const da = z.roh.get(roh);
    if (!da){ z.roh.set(roh, { typ, grund: !!istGrundform }); return; }
    if (da.typ === typ) { da.grund = da.grund || !!istGrundform; return; }
    if (istGrundform && !da.grund){ z.roh.set(roh, { typ, grund:true }); return; }
    if (!istGrundform && da.grund) return;
    z.roh.set(roh, { typ: 'mehrdeutig', grund: true });
  };
  for (const v of eintraege || []){
    if (!v.istDual) [v.ar, v.sg, v.pl, v.femSg, v.femPl].forEach(f => einzelformen(f).forEach(einzel => {
      const roh = skelett(putz(einzel)).replace(/^ال/, '');
      if (!z.grund.has(roh)) z.grund.set(roh, v.type);
    }));
    merke(v.ar, v.type, true);
    /* Doppelformen einzeln merken - sonst steht "بُيُوتٌ / أَبْيَاتٌ" als EIN
       Eintrag im Lexikon und passt auf kein Wort im Satz. */
    [v.sg, v.pl, v.femSg, v.femPl, v.past, v.present, v.imperative]
      .forEach(f => einzelformen(f).forEach(einzel => merke(einzel, v.type, false)));
    /* ⛔⛔ DIE GRUNDFORM (masdar) EINES VERBS IST EIN NOMEN (25.09.2026).
       Sie stand hier mit der Wortart ihres Eintrags, also als „verb". Gefunden
       vom LEXIKON-VERGLEICH in pruefe-saetze.js am Lehrbuchsatz by1-85-1
       «كَمْ أَفْرَادُ الْأُسْرَةِ؟» (Bayna Yadayk 1, Buchseite 85): mit madina-3
       galt أَفْرَادُ als فِعْل und الْأُسْرَةِ als فَاعِل — madina-3 führt das Verb
       أَفْرَدَ mit der Grundform إِفْرَاد, ohne Vokale dasselbe Gerüst.
       Derselbe Fehler steht schon als Listeneintrag in NICHT_VERB (شيخ,
       19.08.2026: „masdar des Verbs alt werden"). Die allgemeine Regel statt
       des nächsten Eintrags: ein masdar ist ein Nomen, nie ein Verb.
       [[allgemeine_regel_statt_listeneintrag]] · [[skelettvergleich_wirft_information_weg]] */
    einzelformen(v.masdar).forEach(einzel => merke(einzel, v.type === 'verb' ? 'noun' : v.type, false));
    if (v.type === 'verb') einzelformen(v.present).forEach(f => {
      const stamm = mudariStamm(f);
      if (stamm) z.mudari.add(stamm);
    });
  }
}
/* ⭐ IST DAS WORT EIN DUAL? (20.12.2026) Gibt die Wortart der Einzahl zurück, sonst null.
   Ein Dual verliert als erstes Glied sein Nūn, er steht mit -āni / -ayni also nie als مُضَاف da. Und sein Fall steckt im
   Alif oder Yāʾ, nicht in der Kasra am Ende (Regel muthanna-bildung-01). Bis heute galt beides nicht: „masjidāni
   ṣaghīrāni“ (zwei kleine Moscheen) war eine Genitivverbindung, und Übung 7 verlangte „Kasra“.
   ⛔ Die Endung allein reicht nicht: al-yābāni (Japan), dukkāni (Laden), ʿayni (Auge) enden genauso. Sie stehen selbst im
   Wortschatz. Ein Dual steht dort nur mit seiner Einzahl (sayyāra → sayyāratāni), die Dualkarten zählen nicht. */
const DUAL_OHNE_EINZAHL = ['اثنان', 'اثنين', 'اثنتان', 'اثنتين'];
function dualWortart(w){
  const genau = String(w == null ? '' : w).normalize('NFC').replace(/[.،؟!«»:؛]/g, '').trim();
  if (!/َ(?:ا|يْ)نِ$/.test(genau) || !LEXIKON_GRUND) return null;
  const roh = skelett(genau), formen = [...new Set([roh, roh.replace(/^[وف]/, ''), roh.replace(/^[وفبلك]?ال/, ''),
    roh.replace(/^[وف]?لل/, ''), roh.replace(/^[وف]?[بلك]/, '')])];
  if (formen.some(f => DUAL_OHNE_EINZAHL.includes(f))) return 'noun';
  if (formen.some(f => LEXIKON_GRUND.has(f))) return null;
  for (const f of formen){
    const stamm = f.slice(0, -2);
    if (stamm.length < 2) continue;
    for (const einzahl of [stamm, stamm.replace(/ت$/, 'ة')])
      if (LEXIKON_GRUND.has(einzahl) && LEXIKON_GRUND.get(einzahl) !== 'verb') return LEXIKON_GRUND.get(einzahl);
  }
  return null;
}
/* Steht das Wort als Ganzes im Wortschatz? Dann faengt es nicht mit einer
   angeschriebenen Praeposition an. */
function LEXIKON_hat(w){
  if (!LEXIKON) return false;
  const genau = String(w).replace(/[.،؟!«»:؛]/g, '').trim();
  return LEXIKON.has(genau) || (LEXIKON_ROH && LEXIKON_ROH.has(skelett(genau)));
}
const LEXIKON_ohneWa = w => !!LEXIKON && wortart(String(w).replace(/^وَ/, '')) === 'adjective';
const LEXIKON_genau = w => !!LEXIKON && LEXIKON.has(String(w || '').trim());

/* ⭐ DER GENITIV AUF FATHA — mamnu min as-sarf (23.10.2026).
   Seine Karte sagt es schon („nie Tanwin, nie Kasra", funktionenVon Punkt 5; Regel
   mamnu-min-as-sarf-01): ein solches Wort steht im Genitiv auf Fatha. «Ramadanu bada
   Shabana.» und «Shawwalun bada Ramadana.» (kal-ramadan, kal-shawwal) wurden deshalb
   als Kasusfehler gemeldet. Elias am 23.10.2026 auf die Frage, ob die Monatssaetze die
   Reihenfolge zeigen sollen (dafuer muesse die Erklaerung erweitert werden): „wir
   gehen nach deiner empfehlung".
   ⭐ Erkannt am WORTSCHATZ: ein mamnu steht dort mit seiner Grundform ohne Tanwin auf
   blankem Damma (Ramadanu, Shabanu — auch Mehrzahlen wie masajidu). Verglichen wird
   die VOLLE Schreibung, Damma statt Fatha — kein Skelett, also keine Verwechslung.
   ⛔ Haengt am Wortschatz. Die Monatskarten stehen in der App IMMER darin (chapter
   'personal', js/kern.js), ihre Saetze werden also in jeder Buchauswahl gleich
   zerlegt. Fuer ein Wort aus einem Buch meldet der LEXIKON-VERGLEICH in
   pruefe-saetze.js jede Abhaengigkeit als schwer.
   ⛔ Gegenprobe in pruefe-saetze.js (EICH_KAL): ein Wort, dessen Grundform Tanwin
   traegt (Muharramun), wird mit Fatha nach bada weiter als Fehler gemeldet. */
function genitivMitFatha(w){
  if (!LEXIKON) return false;
  const rein = String(w == null ? '' : w).normalize('NFC').replace(SATZZEICHEN_RE, '').trim();
  if (!/َ$/.test(rein) || istBestimmt(rein) || hatSuffix(rein)) return false;
  return [rein, rein.replace(/^[وف]َ/, '')].some(f => {
    const typ = LEXIKON.get(f.slice(0, -1) + 'ُ');
    return typ === 'noun' || typ === 'adjective';
  });
}

/* ⛔⛔ وَالِدِي IST NICHT وَ + الِدِي (25.09.2026). Mitten im Satz galt jedes
   Wort mit و vorn als „Anschluss mit وَ", wenn es nicht als Ganzes im
   Wortschatz stand — und وَالِدِي, وَالِدُهُ, وَالِدَتُهُ stehen dort nie so, nur
   وَالِدٌ/وَالِدَةٌ. Gefunden an den Sätzen aus Bayna Yadayk 1 (Buchseiten 28,
   30, 32, 38: هَذَا وَالِدِي عَدْنَانُ, هَذَا وَالِدُهُ عَبْدُ اللهِ, يَا وَالِدِي), die
   deshalb nicht in die App kamen. Ohne Buch galt sogar وَاجِبٌ als Anschluss
   (Satz 50192).
   ⭐ Entschieden wird an der SCHRIFT, nicht am Wortschatz — sonst hinge es an
   seiner Buchauswahl: nach وَ + ا kann das Wort nur zweierlei sein, und beides
   schließt ein Vokal auf dem nächsten Buchstaben aus. Das Lām des Artikels
   trägt nie einen Vokal (وَالْبَيْتِ, وَالشَّمْسُ), und nach einem Hamzat-waṣl
   trägt der nächste Buchstabe Sukūn (وَاسْمُهُ, وَابْنُهُ). Trägt er also Fatha,
   Damma oder Kasra (وَالِدٌ, وَاحِدٌ, وَاجِبٌ, وَاسِعٌ), gehört das و zum Wort.
   Ein Wort mit Hamza (وَأَنَا) schreibt أ, nicht ا — es fällt gar nicht darunter.
   ⚠️ Schadda oder Sukūn dahinter: bleibt beim Alten. Zeichen als \u-Folgen.
   [[allgemeine_regel_statt_listeneintrag]] · [[app_auswahl_entscheidet]] */
function waGehoertZumWort(w){
  const rein = String(w || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '').trim();
  return /^وَ?ا[ب-غف-ي][َُِ](?![ّْ])/.test(rein);
}

/* Ein Nomen mit Artikel, das keine Endung zeigt (auf Alif, Yāʾ oder ى). */
function artikelNomenObjekt(w){
  const r = String(w || '').replace(/[.،؟!«»:؛]/g, '');
  if (!istBestimmt(r) || wortart(r) !== 'noun') return false;
  const e = endung(r);
  return !e || !e.kasus;
}

/* ---------- Ein مُضَاف إِلَيْه steht im Genitiv — sonst war es keines (20.08.2026) ----------

   بَغْدَادُ مَدِينَةٌ كَبِيرَةٌ wurde als doppelter Kasusfehler gemeldet: بَغْدَادُ
   endet auf Ḍamma OHNE Tanwīn, und genau daran erkennt die مُضَاف-Regel sonst
   das Erstglied einer Genitivverbindung. Also galt مَدِينَةٌ als مُضَاف إِلَيْه
   und hätte im Genitiv stehen müssen. Richtig ist: بَغْدَادُ ist
   مَمْنُوع مِنَ الصَّرْف, sein blankes Ḍamma ist der Nominativ.

   ⭐ Entschieden wird am FOLGENDEN Wort, und zwar rein an der Form: ein
   مُضَاف إِلَيْه trägt Genitiv. Steht dort ein Tanwīn im Nominativ oder
   Akkusativ, ist eine Iḍāfa ausgeschlossen — كِتَابُ وَلَدٍ hat Tanwīn Kasra
   und bleibt eine, بَغْدَادُ مَدِينَةٌ hat Tanwīn Ḍamma und ist keine.

   ⛔ BEWUSST OHNE LEXIKON. Mein erster Entwurf las im Wortschatz nach, ob die
   Grundform schon ohne Tanwīn steht. Das funktionierte — aber nur, solange das
   Buch geladen war: der Lexikon-Vergleich in pruefe-saetze.js zeigte für
   dieselben vier Sätze „mit Buch: مُبْتَدَأ | ohne: مُبْتَدَأ (مُضَاف)". Eine
   Analyse, die von seiner Buchauswahl abhängt, ist keine.
   [[app_auswahl_entscheidet]] · [[dieselbe_frage_zwei_antworten]]

   ⛔ Auch keine Liste der Ortsnamen: die wäre nie vollständig — die Farben,
   غَضْبَانُ, die Elative und alle Eigennamen fallen darunter. */
/* ⭐ نَعْت DES مُضَاف, hinter dem مُضَاف إِلَيْه (17.09.2026).

   حَقِيبَةُ الطَّالِبِ الْجَمِيلَةُ — „die schöne Tasche des Studenten". Bisher galt
   jedes Adjektiv hinter dem مُضَاف إِلَيْه als dessen نَعْت, verlangte Genitiv
   und meldete die richtige Ḍamma als „passt nicht".

   Beleg: nat-wen-beschreibt-01 (Folge 14, 21:15; Schlüssel 3, L1, S. 15). Der
   Lehrer: هُوَ اِبْنُ الْمُدِيرِ الْجَدِيدِ „Sohn des neuen Direktors", weil
   الْجَدِيدِ wie الْمُدِيرِ مَجْرُور ist — mit الْجَدِيدُ (مَرْفُوع) „beschreibt es
   den Sohn". „Man muss immer gucken, wer beschreibt wen." Die ENDUNG entscheidet.

   ⛔ Deshalb eng: nur wenn das Wort sichtbar im Kasus des مُضَاف steht, NICHT im
   Genitiv, und im Geschlecht (ة oder nicht) zum مُضَاف passt. Steht es in einem
   dritten Kasus oder passt das Geschlecht nicht, bleibt es نَعْت des مُضَاف
   إِلَيْه — und ein Fehler wird weiter gemeldet (Eichung in pruefe-saetze.js). */
function mudafFuerNat(out, wort, gelesen){
  if (!gelesen || !gelesen.kasus || gelesen.kasus === 'jarr' || !out.length) return null;
  const ilayh = out[out.length - 1];
  if (!ilayh || ilayh.rolle !== 'مُضَاف إِلَيْه') return null;
  let k = out.length - 2;
  while (k >= 0 && /^unveränderlich \(im /.test(out[k].rolle)) k--;
  const mudaf = out[k];
  if (mudaf && istKila(mudaf.wort)) return null;   /* Das Wort hinter der Kette ist die Aussage: „beide Studenten sind fleißig“. */
  if (!mudaf || !mudaf.erwartet || !/\(مُضَاف\)$/.test(String(mudaf.rolle))) return null;
  if (gelesen.kasus !== mudaf.erwartet) return null;
  const endetTa = w => kernWort(w).charCodeAt(kernWort(w).length - 1) === 0x0629;
  if (endetTa(wort) !== endetTa(mudaf.wort)) return null;
  return mudaf;
}

function schliesstIdafaAus(naechstes){
  if (!naechstes) return false;
  const w = String(naechstes).replace(/[.،؟!«»:؛]/g, '').trim();
  /* Tanwin Dammatan (ٌ) oder Fathatan (ً) am Wortende = raf oder nasb.
     Beides kann kein مُضَاف إِلَيْه sein. Tanwin Kasratan (ٍ) darf stehen. */
  if (/[ًٌ]ا?$/.test(w)) return true;
  /* Ein Dual auf -āni steht im Nominativ, als zweites Glied hieße er -ayni (20.12.2026). */
  if (/َانِ$/.test(w) && dualWortart(w)) return true;
  /* ⛔ „NAME + وَ + NAME" (17.09.2026). In آمِنَةُ وَفَاطِمَةُ trägt keiner der
     beiden Namen Tanwīn — also galt آمِنَةُ als مُضَاف und وَفَاطِمَةُ als
     مُضَاف إِلَيْه mit erwartetem Genitiv. Deshalb steht auf der Karte هَاتَانِ
     heute «طَالِبَةٌ وَمُدَرِّسَةٌ» statt der beiden Namen (data/fachbegriffe.js).
     Ein مُضَاف إِلَيْه endet nie auf blankem Ḍamma: im Genitiv steht Kasra, beim
     Wort ohne Tanwīn Fatḥa. Steht also ein وَ vorn und Ḍamma hinten, ist das وَ
     das Bindewort und das Wort ein neues Glied, kein Genitiv.
     ⚠️ Bewusst NUR mit وَ vorn. Ohne diese Bedingung meldete die Prüfung den
     Schreibfehler كِتَابُ الطَّالِبُ nicht mehr — der Satz würde still zu
     „مُبْتَدَأ + خَبَر", und der falsche Nominativ sähe richtig aus.
     [[pruefwerkzeug_mit_eingebauter_antwort]] */
  const e = endung(w);
  /* ⛔ MIT ARTIKEL UND FATHA NIE مُضَاف إِلَيْه (25.09.2026). In
     «يُصَلِّي أَحْمَدُ الْفَجْرَ فِي الْبَيْتِ.» (Bayna Yadayk 1, Kap. 4) galt der
     Name أَحْمَدُ als مُضَاف — Ḍamma ohne Tanwīn, wie bei jedem مَمْنُوع مِنَ
     الصَّرْف — und الْفَجْرَ als مُضَاف إِلَيْه mit falscher Fatha. Mit Artikel
     steht der Genitiv aber IMMER auf Kasra, auch bei diesen Wörtern; Fatha
     schließt ihn aus. ⚠️ Bewusst nur Fatha: mit Ḍamma (كِتَابُ الطَّالِبُ) soll
     der Schreibfehler weiter als solcher gemeldet werden (Gegenprobe in
     pruefe-saetze.js, EICH_SATZ). */
  if (e && e.kasus === 'nasb' && !e.tanwin && istBestimmt(w)) return true;
  /* ⭐ VOR EINEM ZARF AUF FATHA KEINE IDAFA (23.10.2026, Regel von Claude). In
     «Shabanu bada Rajabin.» (kal-shaban) galt Shabanu als mudaf: blankes Damma
     (mamnu min as-sarf), und bada traegt kein Tanwin. Ein zarf auf Fatha steht aber
     im Akkusativ und kann nie mudaf ilayh sein — der stuende im Genitiv. */
  if (e && e.kasus === 'nasb' && !e.tanwin && istZarf(w)) return true;
  return !!(e && e.kasus === 'raf' && !e.tanwin && ohneVokale(w).charCodeAt(0) === 0x0648);   // و
}

function wortart(w){
  if (!LEXIKON) return null;
  const genau = String(w).replace(/[.،؟!«»:؛]/g, '').trim();
  /* Erst die vollstaendig vokalisierte Form - die ist eindeutig. */
  for (const v of [genau, genau.replace(/^[وف][َُِ]?/, '')]){
    if (LEXIKON.has(v)) return LEXIKON.get(v);
  }
  const roh = skelett(genau);
  /* ⛔ DAS TANWĪN-ALIF GEHOERT NICHT ZUM WORT (20.08.2026). Tanwīn Fatḥa wird
     als ـًا geschrieben; das Skelett von جَزِيلًا ist deshalb „جزيلا", das der
     Lexikonform جَزِيلٌ aber „جزيل" — die beiden trafen einander nie. Folge:
     in شُكْرًا جَزِيلًا galt جَزِيلًا nicht als Adjektiv, fiel aus dem نَعْت-Zweig
     und wurde als خَبَر mit Nominativ-Erwartung gemeldet.
     ⚠️ Nur am WORTENDE und nur nach einem Konsonanten abschneiden, sonst
     verliert دُنْيَا oder فَتَى seinen letzten Buchstaben. */
  /* ⛔⛔ NUR bei tatsächlich vorhandenem Tanwīn Fatḥa im ORIGINAL. Mein erster
     Entwurf schnitt jedes End-Alif nach einem Konsonanten ab — und erzeugte
     damit sofort drei Fehltreffer, die der Lexikon-Vergleich aufdeckte:
     شُكْرًا wurde zu شكر und traf das Verb شَكَرَ aus madina-2, جِدًّا wurde zu
     جد und traf جَدَّ, أَنَا wurde zu ان. Alle drei galten damit als فِعْل,
     und die ganze Satzzerlegung kippte — aber nur, wenn madina-2 geladen war.
     [[skelettvergleich_wirft_information_weg]] */
  const ohneTanwinAlif = /ًا?$/.test(genau) && /ا$/.test(roh)
    ? roh.slice(0, -1) : roh;
  for (const v of [roh, ohneTanwinAlif, roh.replace(/^[وف]/, ''), roh.replace(/^[وف]?ال/, '')]){
    const t = LEXIKON_ROH && LEXIKON_ROH.get(v);
    if (t && t.typ !== 'mehrdeutig') return t.typ;
    if (t) return null;
  }
  return dualWortart(genau);   /* „zwei kleine“ ist ein Adjektiv wie „klein“ */
}

/* ---------- Analyse eines Satzes ----------
   Rueckgabe: je Wort { wort, rolle, erwartet, gelesen, stimmt } - `erwartet`
   und `stimmt` sind null, wo die Analyse die Rolle nicht sicher kennt. */
const INNA_ALLEIN = /^(?:[وف]َ)?(?:إِنَّ|إِنَّ|أَنَّ|أَنَّ|ل(?:َا|ٰ|َٰ|َ)كِنَّ|ل(?:َا|ٰ|َٰ|َ)كِنَّ|كَأَنَّ|كَأَنَّ|لَعَلَّ|لَعَلَّ|لَيْتَ)$/;
/* kāna „sein (Vergangenheit)“ und seine Schwestern (24.12.2026, Befund beim Gegenlesen). Sie haben kein Objekt: das Wort im Nominativ
   ist ihr ism, das im Akkusativ ihr khabar (en.wikipedia „ʾIʿrab“, eigene Regel kana-khabar). Vorher stand die Aussage als mafʿūl
   bihi da, 21 von 43 Sätzen. Bewacht von test-satzanalyse.mjs. */
const KANA_FORM = /^(?:[وف]َ)?(?:كَانَ|كَانَتْ|كَانَتِ|كَانَا|كَانُوا|كُنْتُ|كُنْتَ|كُنْتِ|كُنَّا|كُنْتُمْ|[يتن]َكُونُ|أَكُونُ|صَارَ|صَارَتْ|صَارَتِ|صَارُوا|[يت]َصِيرُ|أَصْبَحَ|أَصْبَحَتْ|أَصْبَحَتِ|أَصْبَحُوا|[يت]ُصْبِحُ|ظَلَّ|ظَلَّ|ظَلَّتْ|ظَلَّتْ|[يت]َظَلُّ|بَاتَ|بَاتَتْ|أَمْسَى|زَالَ|زَالَتْ|يَزَالُ|تَزَالُ)$/;
const istKana = (w, davor) => { const r = String(w || '').normalize('NFC').replace(/[.،؟!«»:؛]/g, '');
  return KANA_FORM.test(r) && (!/زَ?ال/.test(ohneVokale(r)) || ['ما', 'لا'].includes(ohneVokale(String(davor || '')))); };
/* Zahlen 11 bis 99: das Gezählte steht in der Einzahl und im Akkusativ (tamyīz); der erste Teil von „elf“ bis „neunzehn“ ist fest. */
const ZEHNER = ['عشرون', 'عشرين', 'ثلاثون', 'ثلاثين', 'أربعون', 'أربعين', 'خمسون', 'خمسين', 'ستون', 'ستين', 'سبعون', 'سبعين', 'ثمانون', 'ثمانين', 'تسعون', 'تسعين'];
const EINER_VOR_ZEHN = ['أحد', 'إحدى', 'اثنا', 'اثنتا', 'اثني', 'اثنتي', 'ثلاثة', 'ثلاث', 'أربعة', 'أربع', 'خمسة', 'خمس', 'ستة', 'ست', 'سبعة', 'سبع', 'ثمانية', 'ثماني', 'تسعة', 'تسع'];
const zahlRoh = w => ohneVokale(String(w || '').replace(/[.،؟!«»:؛]/g, '')).replace(/^[وف](?=.{3})/, '');
const istZehn = w => ['عشر', 'عشرة'].includes(zahlRoh(w));
const istElfBisNeunzehn = (woerter, i) => !!woerter[i + 1] && EINER_VOR_ZEHN.includes(zahlRoh(woerter[i])) && istZehn(woerter[i + 1]);

function analysiereSatz(satz){
  const woerter = String(satz || '')
    .split(/\s+/)
    .map(w => w.trim())
    .filter(Boolean);

  const out = [];
  let vorherJarr = false;      // das Wort davor war Praeposition oder Zarf
  let vorherMudaf = false;     // das Wort davor war ein مُضَاف
  let ersteRolleVergeben = false;
  let nachNida = false;   /* steht das naechste Wort hinter يا? */
  /* Der Index des مَفْعُول مُطْلَق — sein نَعْت steht UNMITTELBAR
     dahinter (شُكْرًا جَزِيلًا).
     ⛔ Als Index und nicht als Flag: ein Flag ueberlebte das يَا in
     شُكْرًا يَا مُدَرِّسُ, und der مُنَادَى wurde zum نَعْت erklaert. */
  let mafulIndex = -2;
  let kamIndex = -2;           // Stelle des Wortes nach كَمْ (mansub-nach-kam-01)
  let nachVerb = false;   /* steht das naechste Wort hinter einem Verb? */
  /* Das Objekt kam VOR einem genannten Täter (Befund (b) unten): ein Nomen im
     Nominativ danach ist dann der فَاعِل, kein zweites Objekt. */
  let taeterOffen = false;
  /* ⛔ Am 19.08.2026 ergaenzt. Bis dahin kannte die Zerlegung im Verbalsatz nur
     فِعْل und فَاعِل — jedes weitere Nomen fiel in den Schlusszweig und wurde
     zu خَبَر mit erwartetem raf. Bei أَحَبَّ الْوَلَدُ أُمَّهُ meldete die
     Pruefung deshalb „ist خَبَر, das verlangt raf, geschrieben steht aber
     Fatha" — und der Satz war richtig, die Erklaerung falsch.
     Das faellt jetzt ins Gewicht: Elias faengt in madina-1 Kapitel 11 die
     Verben an, und im vollen Abzug stehen 1.606 davon. */
  let imVerbalsatz = false;
  let letzterKasus = null;        // Kasus des zuletzt bewerteten Nomens
  let letzteBestimmtheit = null;  // und ob es bestimmt war - fuers نَعْت
  /* ⭐⭐ WANN EIN SATZTEIL FERTIG IST (25.09.2026, Bestandssatz mb1-61-2).
     «لِي أَخٌ وَاحِدٌ اسْمُهُ أُسَامَةُ، وَلِي أُخْتٌ وَاحِدَةٌ اسْمُهَا سُعَادُ.»
     (Madina 1, S. 61) galt ab dem zweiten Wort als EIN Satz: وَاحِدٌ, اسْمُهُ,
     أُسَامَةُ, أُخْتٌ … alle خَبَر. Ein Nominalsatz hat aber ein مُبْتَدَأ und
     sein خَبَر; ist beides da, fängt mit dem nächsten Nomen im Nominativ ein
     neuer Satzteil an (اسْمُهُ أُسَامَةُ — wie der Satz für sich allein).
     · khabarDa: der laufende Satzteil hat sein خَبَر — ein Nomen als خَبَر,
       ein جَارّ وَمَجْرُور / ظَرْف hinter dem مُبْتَدَأ, oder einer DAVOR (لِي أَخٌ:
       لِي ist das vorangestellte خَبَر).
     · shibhVorher: ein solcher stand VOR dem مُبْتَدَأ.
     · nachRelativ: nach الَّذِي/الَّتِي gehört der nächste جَارّ وَمَجْرُور zum
       Relativsatz (الْفَتَاةُ الَّتِي مَعَكِ), nicht zum Hauptsatz.
     ⚠️ Nur Zustand — gelesen wird er in den zwei Zweigen „neuer Satzteil"
     weiter unten. Eichung und Störtest: pruefe-saetze.js (EICH_TEIL). */
  let khabarDa = false, shibhVorher = false, nachRelativ = false;
  let nachLaysa = null;   /* 'ism' | 'khabar' — siehe istLaysa() */
  let nachInna = false;     /* hinter inna oder einer Schwester steht das ism im Akkusativ */
  let kanaSatz = false;   /* das Verb des Satzes ist kāna oder eine Schwester: siehe istKana() */
  /* لَا النَّافِيَةُ لِلْجِنْسِ (30.11.2026) — siehe den Zweig unten. laJinsImSatz merkt sich,
     dass im laufenden Satz eine stand: dann ist das Nomen hinter إِلَّا ein بَدَل im Nominativ. */
  let nachLaJins = false, laJinsImSatz = false, nachIlla = false;
  const shibhFertig = () => {
    if (nachRelativ){ nachRelativ = false; return; }
    if (ersteRolleVergeben) khabarDa = true; else shibhVorher = true;
  };
  /* ⛔ SATZENDE AUCH IN DEN ZWEIGEN MIT FRÜHEM return (25.09.2026). Das
     Zurücksetzen steht am Ende der Schleife — ein Satz, der auf ظَرْف oder
     Verb endet (… الَّتِي مَعَكِ؟ / … ذَهَبَ؟), kam dort nie an: im Bestandssatz
     mb1-63-4 galt أَهِيَ im zweiten Satz deshalb nicht als مُبْتَدَأ, und nach
     einem Verb am Satzende blieb der nächste Satz ein Verbalsatz. */
  const neuerSatz = () => {
    ersteRolleVergeben = false; letzterKasus = null; letzteBestimmtheit = null;
    vorherJarr = false; vorherMudaf = false; nachVerb = false; nachNida = false; kanaSatz = false; nachInna = false;
    taeterOffen = false; imVerbalsatz = false;
    khabarDa = false; shibhVorher = false; nachRelativ = false;
    nachLaysa = null;
    nachLaJins = false; laJinsImSatz = false; nachIlla = false;
  };

  woerter.forEach((wort, i)=>{
    const rein = wort.replace(/[.،؟!«»:؛]/g, '');
    const satzende = /[.؟!]$/.test(wort);
    /* Ein نَعْت steht unmittelbar hinter seinem Wort; ein Komma oder
       Doppelpunkt dazwischen trennt (25.09.2026) — «صِفْرٌ، وَاحِدٌ، اِثْنَانِ.»
       zählt auf, وَاحِدٌ beschreibt dort nicht صِفْرٌ. */
    const nachKomma = i > 0 && /[،؛:]$/.test(woerter[i-1]);
    const gelesen = endung(wort);
    /* Dual und gesunder Plural haben eigene Endungen (ـانِ, ـَيْنِ, ـُونَ,
       ـِينَ) und kommen in Madina 1 noch nicht vor. Darueber wird hier
       nichts behauptet. */
    /* Nach NFC steht das Schadda hinter dem Vokal: jāddūna, ʿādiyyūna wurden sonst nicht als Mehrzahl erkannt (24.12.2026). */
    const dualOderPlural = /(انِ|َيْنِ|ُ\u0651?ونَ|ِ\u0651?ينَ)$/.test(wort.replace(/[.،؟!«»:؛]/g, ''));
    let rolle = null, erwartet = null;
    let angerufen = false;   // steht das Wort direkt hinter يَا? (مُضَاف-Fall unten)
    /* ⛔ AN DER STELLE DES NAMENS KEIN VERB AUS EINEM FREMDEN BUCH (25.09.2026).
       Der LEXIKON-VERGLEICH in pruefe-saetze.js fand es an den neuen Buchsätzen:
       mit Bayna Yadayk 3 galt أَحْمَدُ in «هَذَا عَمُّهُ أَحْمَدُ، …» als Verb
       („ich lobe", حَمِدَ), mit Madina 2 عَبْدُ in «وَهَذَا ابْنُهُ عَبْدُ اللهِ.»
       (عَبَدَ „dienen") — und das Wort danach wurde zum فَاعِل. Direkt hinter
       „sein Onkel", „sein Sohn" (خَبَر mit Besitzendung, Nominalsatz, kein
       Komma) kann ein Wort mit blankem Ḍamma nur dann ein Verb sein, wenn es
       ein Präsens der 3. Person ist (يَـ/تَـ …, „er/sie tut"): eine
       Vergangenheitsform endet nie auf Ḍamma, und „ich …" (أَـ) oder „wir …"
       (نَـ) passt nicht zu „das ist sein Onkel". Wie !nachNida: die Stellung
       entscheidet, nicht das Wörterbuch. */
    const kannNurNameSein = () => !imVerbalsatz && i > 0 && !nachKomma && out.length
      && out[out.length - 1].rolle === 'خَبَر' && hatSuffix(woerter[i-1])
      && !!gelesen && gelesen.kasus === 'raf' && !gelesen.tanwin
      && !/^[يت]/.test(ohneVokale(rein).replace(/^[وف](?=[يت])/, ''));

    if (istInListe(wort, DUAL_HINWEIS)){
      /* Hinweiswort für zwei (DUAL_HINWEIS oben): am Satzanfang das مُبْتَدَأ,
         aber ohne Kasusprüfung — und es beginnt einen neuen Satzteil wie هَذَا. */
      rolle = !ersteRolleVergeben ? 'مُبْتَدَأ (Dual)' : 'Dual';
      ersteRolleVergeben = true;
      vorherJarr = false; vorherMudaf = false;
      letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen:null, stimmt:null });
      if (satzende){ ersteRolleVergeben = false; khabarDa = false; shibhVorher = false; nachRelativ = false; }
      return;
    } else if (/^[لبك][َِ]?هٰ?َ?ٰ?ذ[َِ]?[اه]ِ?$/.test(rein) && woerter[i + 1] && !satzende){
      /* „für diesen Stamm“: li- steht vor dem Hinweiswort, das Nomen dahinter ist kein Besitzer (24.12.2026). */
      rolle = 'حَرْف جَرّ + Hinweiswort';
      vorherJarr = true; vorherMudaf = false; letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen:null, stimmt:null });
      return;
    } else if (/^(?:لَمَّا|لَمَّا|مَهْمَا)$/.test(rein.normalize('NFC'))){
      rolle = 'unveränderlich'; vorherJarr = false; vorherMudaf = false; letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen:null, stimmt:null });
      return;
    } else if (istElfBisNeunzehn(woerter, i) || (i > 0 && istElfBisNeunzehn(woerter, i - 1))){
      /* „elf“ bis „neunzehn“ sind ein Ausdruck aus zwei Wörtern, die App nennt dafür keinen Fall (24.12.2026). Er kann der Täter sein. */
      rolle = 'Zahl aus zwei Wörtern';
      if (nachVerb) nachVerb = false; else if (!ersteRolleVergeben) khabarDa = shibhVorher;
      ersteRolleVergeben = true; vorherJarr = false; vorherMudaf = false; letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      if (satzende) neuerSatz();
      return;
    } else if (i > 0 && gelesen && gelesen.kasus === 'nasb' && gelesen.tanwin && !/[،؛:.؟!]$/.test(woerter[i - 1])
               && (istZehn(woerter[i - 1]) && i > 1 && istElfBisNeunzehn(woerter, i - 2) || ZEHNER.includes(zahlRoh(woerter[i - 1])))){
      rolle = 'تَمْيِيز (das Gezählte)'; erwartet = 'nasb';
      letzterKasus = null; letzteBestimmtheit = null; vorherMudaf = false;
      out.push({ wort, rein, rolle, erwartet, gelesen, stimmt:true });
      if (satzende) neuerSatz();
      return;
    } else if (ohneVokale(rein).replace(/^[وف](?=.{3})/, '') === 'حتى' && !(woerter[i + 1] && !/[،؛:]$/.test(wort) && !giltAlsVerb(woerter[i + 1]) && (endung(woerter[i + 1]) || {}).kasus === 'jarr')){
      /* ḥattā vor einem Verb („damit, bis“) setzt keinen Genitiv; nur vor einem Nomen im Genitiv ist es ein Verhältniswort. */
      rolle = 'unveränderlich';
      out.push({ wort, rein, rolle, erwartet:null, gelesen:null, stimmt:null });
      letzterKasus = null; letzteBestimmtheit = null;
      return;
    } else if (ohneVokale(rein).replace(/^[وف](?=.{3})/, '') === 'حتى'){
      rolle = 'حَرْف جَرّ'; vorherJarr = true; vorherMudaf = false;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (istJarrMitPronomen(wort)){
      /* Vollstaendige Einheit: das Pronomen ist der Genitiv, es folgt nichts.
         Deshalb wird vorherJarr NICHT gesetzt - das naechste Wort haengt nicht
         an dieser Praeposition. */
      rolle = 'جَارّ وَمَجْرُور (مَبْنِيّ)';
      vorherJarr = false; vorherMudaf = false;
      shibhFertig();
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      if (satzende){ ersteRolleVergeben = false; letzterKasus = null; khabarDa = false; shibhVorher = false; nachRelativ = false; }
      return;
    } else if (istHarfJarr(wort)){
      /* ⛔ EIN ZITIERTES WORT (20.08.2026). Steht schon eine jarr-Erwartung
         offen und das nächste Wort ist selbst eine Präposition, wird sie
         ZITIERT, nicht gebraucht: الْاِسْمُ بَعْدَ فِي مَجْرُورٌ — „das Nomen nach
         ‚fī‘". Ein Partikel ist مَبْنِيّ und kann gar nicht im Genitiv stehen.

         ⚠️ Und die Kette bricht hier ab: مَجْرُورٌ ist das خَبَر des Satzes.
         Vorher wurde sein Ḍammatan als Fehler gemeldet — ausgerechnet in dem
         Satz, der diese Regel erklärt. */
      if (vorherJarr){
        rolle = 'zitiertes Wort (مَبْنِيّ)';
        vorherJarr = false; vorherMudaf = false;
        letzterKasus = null; letzteBestimmtheit = null;
        out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
        return;
      }
      rolle = 'حَرْف جَرّ';
      vorherJarr = true; vorherMudaf = false;
      /* Das خَبَر von لَيْسَ mit بِـ ist das مَجْرُور dahinter (siehe istLaysa). */
      if (nachLaysa === 'khabar') nachLaysa = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (ohneVokale(rein) === 'لا' && i + 1 < woerter.length && (() => {
      const n = woerter[i + 1], g = endung(n);
      /* Nicht hinter «لَا،» (Antwort „Nein, …") und nicht vor لَيْسَ oder einem Verb: die „er"-Form
         der Vergangenheit endet auch auf Fatḥa ohne Tanwīn. Gemeldet von der Talib-Sitzung, hier
         nachgemessen am 30.11.2026: «لَا، لَيْسَ هَذَا قَلَمِي» wurde zu lā der Gattung + ism lā (laysa). */
      if (/[،؛:]$/.test(wort) || istLaysa(n.replace(/[.،؟!«»:؛]/g, '')) || giltAlsVerb(n)) return false;
      return !istBestimmt(n) && !istIndeklinabel(n) && !!g && g.kasus === 'nasb' && !g.tanwin;
    })()){
      /* ⭐ لَا النَّافِيَةُ لِلْجِنْسِ — „es gibt überhaupt kein …" (30.11.2026).
         Befund: «لَا إِلَهَ إِلَّا اللَّهُ» wurde als مُبْتَدَأ (مُضَاف) mit falscher Endung
         zerlegt, und je nach Buchauswahl galt إِلَّا als Verb (LEXIKON-VERGLEICH in
         pruefe-saetze.js). Elias darauf: „behebe es in talib und vokabeltrainer arabisch".
         Die Regel (Grammatik-Allgemeingut, MEINE Fassung, nicht aus seinen Unterlagen
         belegt): لَا vor einem unbestimmten Nomen OHNE Tanwīn mit Fatḥa verneint die ganze
         Gattung; das Nomen ist اِسْمُ لَا, مَبْنِيّ auf Fatḥa (an der Stelle eines Akkusativs),
         das خَبَر steht im Nominativ. Erkannt wird sie nur an genau dieser Form — لَا vor
         einem Verb (لَا أَشْرَبُ) oder vor Tanwīn bleibt, wie es war. */
      rolle = 'لَا النَّافِيَة لِلْجِنْس (مَبْنِيّ)';
      nachLaJins = true; laJinsImSatz = true;
      ersteRolleVergeben = true; imVerbalsatz = false; nachVerb = false;
      vorherJarr = false; vorherMudaf = false;
      letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (nachLaJins){
      rolle = 'اِسْمُ لَا (مَبْنِيّ عَلَى الْفَتْح)'; erwartet = 'nasb';
      nachLaJins = false;
      letzterKasus = 'nasb'; letzteBestimmtheit = false;
      out.push({ wort, rein, rolle, erwartet, gelesen,
                 stimmt: gelesen && gelesen.kasus ? gelesen.kasus === erwartet : null });
      if (satzende){ neuerSatz(); }
      return;
    } else if (['إلا', 'الا'].includes(ohneVokale(rein))){
      /* إِلَّا „außer" ist eine Partikel (مَبْنِيّ), nie ein Verb und nie ein مُضَاف إِلَيْه —
         beides kam je nach Buchauswahl heraus. Nach لَا der Gattung ist das Nomen dahinter
         ein بَدَل im Nominativ (vom weggelassenen خَبَر „vorhanden"): «لَا إِلَهَ إِلَّا اللَّهُ». */
      rolle = 'إِلَّا — أَدَاة اسْتِثْنَاء (مَبْنِيّ)';
      nachIlla = laJinsImSatz;
      vorherJarr = false; vorherMudaf = false;
      /* Ohne لَا der Gattung richtet sich das Nomen dahinter nach seiner Stelle im Satz: in
         «مَا فِي الْبَيْتِ إِلَّا الْجَدُّ» ist الْجَدُّ kein نَعْت von الْبَيْتِ (gemessen 30.11.2026: „نَعْت ✘"). */
      letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (nachIlla){
      rolle = 'بَدَل (مَرْفُوع)'; erwartet = 'raf';
      nachIlla = false; khabarDa = true;
      if (gelesen && gelesen.kasus){ letzterKasus = gelesen.kasus; }
      letzteBestimmtheit = istBestimmt(wort);
      out.push({ wort, rein, rolle, erwartet, gelesen,
                 stimmt: gelesen && gelesen.kasus ? gelesen.kasus === erwartet : null });
      if (satzende){ neuerSatz(); }
      return;
    } else if (istLaysa(rein)){
      /* ⭐ لَيْسَ „IST NICHT" (09.11.2026). Elias' Regel jumla-laysa-01, Quelle
         der deutsche Madina-Schlüssel Band 2, Lektion 2, S. 7: laysa steht in
         einem Nominalsatz; das مُبْتَدَأ heißt dann اِسْمُ لَيْسَ (marfūʿ), das
         خَبَر heißt خَبَرُ لَيْسَ — mit بِـ davor ist es majrūr (لَيْسَ الْبَيْتُ
         بِجَدِيدٍ), ohne بِـ manṣūb (Fußnote dort: لَيْسَ الْبَيْتُ جَدِيدًا).
         Vorher hing die Zerlegung an der Buchauswahl: ohne madina-2 galt لَيْسَ
         als مُبْتَدَأ (مُضَاف) und الْبَيْتُ als مُضَاف إِلَيْه, mit madina-2 als
         فِعْل und فَاعِل (gefunden vom LEXIKON-VERGLEICH in pruefe-saetze.js am
         Satz sk2-7-1). Hier keine Fachbezeichnung für laysa selbst — die nennt
         die Stelle im Schlüssel nicht. */
      rolle = 'لَيْسَ (مَبْنِيّ)';
      nachLaysa = 'ism';
      ersteRolleVergeben = true; imVerbalsatz = false; nachVerb = false;
      vorherJarr = false; vorherMudaf = false;
      letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (nachLaysa && !vorherJarr && !istIndeklinabel(wort)){
      if (nachLaysa === 'ism'){
        rolle = 'اِسْمُ لَيْسَ'; erwartet = 'raf'; nachLaysa = 'khabar';
      } else {
        /* Mit angeschriebenem بِـ (بِجَدِيدٍ) majrūr, sonst manṣūb (Schlüssel 2, S. 7). */
        const mitBi = /^بِ/.test(wort) && ohneVokale(rein).length > 2;
        rolle = mitBi ? 'خَبَرُ لَيْسَ (mit بِـ)' : 'خَبَرُ لَيْسَ';
        erwartet = mitBi ? 'jarr' : 'nasb'; nachLaysa = null; khabarDa = true;
      }
      if (gelesen && gelesen.kasus){ letzterKasus = gelesen.kasus; }
      letzteBestimmtheit = istBestimmt(wort);
      out.push({ wort, rein, rolle, erwartet, gelesen,
                 stimmt: erwartet && gelesen && gelesen.kasus ? gelesen.kasus === erwartet : null });
      if (satzende){ neuerSatz(); }
      return;
    } else if (!nachNida && !kannNurNameSein() && !istFragePronomen(wort) && !istZarfMitFatha(wort) && (istKana(wort, woerter[i - 1]) || giltAlsVerb(wort) || gegenwartNachLa(woerter, i) || verbVorNominativ(woerter, i))){
      /* ⛔ !istFragePronomen (04.10.2026): أَ + Personalpronomen ist nie ein Verb.
         Gefunden vom LEXIKON-VERGLEICH am ersten Satz mit هُمْ hinter der
         Fragepartikel, «أَهُمْ مُجْتَهِدُونَ؟» (mb1-68-2, Madina 1, S. 68): mit
         madina-3 galt أَهُمْ als فِعْل und مُجْتَهِدُونَ als فَاعِل — dort steht ein
         Verb mit demselben Gerüst. Die Prüfung selbst ist streng (Fatha auf dem
         Hamza, kein Schadda und kein Tanwīn im Rest, siehe istFragePronomen):
         «أَهُمُّ» („ich habe vor") trägt ein Schadda und bleibt ein Verb. */
      /* ⛔ !nachNida (25.09.2026): direkt nach يَا steht der Angerufene, nie ein
         Verb. Gefunden vom LEXIKON-VERGLEICH an «وَمَاذَا سَتَفْعَلُ يَا أَحْمَدُ؟»
         (by1-84-7): mit bayna-yadayk-3 galt أَحْمَدُ als فِعْل — dort steht حَمَدَ
         „loben" (Imperativ اِحْمَدْ, Präsens يَحْمَدُ), und أَحْمَدُ IST auch „ich
         lobe". Welches von beiden, entscheidet nur die Stellung. */
      /* Verben sind مَبْنِيّ - ihre Endung ist keine Kasusendung und wird
         hier nicht bewertet. Nach einem Verb faengt der Satz strukturell neu
         an, das folgende Wort ist فَاعِل und steht im Nominativ. */
      rolle = 'فِعْل';
      kanaSatz = istKana(wort, woerter[i - 1]);
      letzterKasus = null; letzteBestimmtheit = null;   /* was dahinter steht, beschreibt nicht das Wort vor dem Verb */
      vorherJarr = false; vorherMudaf = false; ersteRolleVergeben = false;
      nachVerb = true; imVerbalsatz = true; taeterOffen = false;
      khabarDa = false; shibhVorher = false; nachRelativ = false;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      if (satzende) neuerSatz();
      return;
    } else if (istHarfNida(wort)){
      rolle = 'حَرْف نِدَاء';
      nachNida = true;
      vorherJarr = false; vorherMudaf = false;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (INNA_ALLEIN.test(rein.normalize('NFC')) && woerter[i + 1] && !giltAlsVerb(woerter[i + 1])){
      /* inna, anna, lākinna, ka-anna, laʿalla, layta vor einem Nomen: es ist ihr ism und steht im Akkusativ, die Aussage danach im Nominativ. */
      rolle = 'حَرْف مُشَبَّه بِالْفِعْل (مَبْنِيّ)';
      ersteRolleVergeben = true; imVerbalsatz = false; nachVerb = false; kanaSatz = false; nachInna = true;
      vorherJarr = false; vorherMudaf = false; letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen:null, stimmt:null });
      return;
    } else if (istSchwesterVonInna(wort)){
      /* ⛔ إِنَّ UND IHRE SCHWESTERN mit angehängtem Pronomen (20.08.2026).
         لَكِنَّهُ جَمِيلٌ und كَأَنَّهُ مُدَرِّسٌ wurden als Kasusfehler gemeldet:
         das Wort endet auf Fatḥa, galt aber als خَبَر bzw. مُبْتَدَأ und hätte
         damit Ḍamma tragen müssen.

         Richtig ist: لَكِنَّ, كَأَنَّ, إِنَّ, أَنَّ, لَعَلَّ, لَيْتَ sind حُرُوف مُشَبَّهَة
         بِالْفِعْل. Sie selbst sind مَبْنِيّ; das angehängte Pronomen ist ihr
         اِسْم im Akkusativ, und was danach folgt, ist ihr خَبَر — und das ist
         مَرْفُوع. Genau deshalb steht danach جَمِيلٌ mit Ḍamma. */
      rolle = 'حَرْف مُشَبَّه بِالْفِعْل (مَبْنِيّ)';
      /* Das folgende Wort ist das خَبَر und steht im Nominativ. Der übliche
         خَبَر-Zweig am Ende tut genau das — also nur dafür sorgen, dass es
         nicht als مُبْتَدَأ gelesen wird. */
      ersteRolleVergeben = true;
      vorherJarr = false; vorherMudaf = false;
      letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (istIndeklinabel(wort) && !(vorherJarr && istAyy(wort))){
      /* ⛔ أَيّ NACH EINER PRÄPOSITION (25.09.2026, Zerleger-Befund (e)): in
         فِي أَيِّ … steht es sichtbar im Genitiv und ist مُضَاف — es ist KEIN
         unveränderliches Wort, seine Endung wechselt (أَيُّ, أَيَّ, أَيِّ). Dort
         läuft es jetzt durch den Zweig „nach حَرْف جَرّ" und die مُضَاف-Erkennung.
         Nur dort: am Satzanfang (أَيُّ كِتَابٍ هَذَا؟) bleibt es beim Alten. */
      /* Steht ein Pronomen am Anfang, ist es das Subjekt - dann wird das
         folgende Nomen zur Aussage darueber und nicht selbst zum Subjekt. */
      const istPronomen = istInListe(wort, PRONOMEN) || istInListe(wort, HINWEISWOERTER) || istFragePronomen(wort);
      /* ⛔ !vorherJarr (20.12.2026): in „fī hādhā l-bayti ghurfatāni“ steht hādhā nach fī, es kann nicht das Subjekt sein.
         Das ist erst „zwei Zimmer“, bis dahin galt es als Aussage. */
      if (istPronomen && !ersteRolleVergeben && !(vorherJarr && i > 0 && istHarfJarr(woerter[i-1]))){
        rolle = 'مُبْتَدَأ (unveränderlich)';
        ersteRolleVergeben = true;
        khabarDa = shibhVorher; shibhVorher = false;
      } else if (khabarDa && !imVerbalsatz && istInListe(wort, PERSONALPRONOMEN)
                 && (nachKomma || /^[وف]/.test(ohneVokale(rein)))){
        /* ⭐ NEUER SATZTEIL (3): PERSONALPRONOMEN NACH KOMMA ODER وَ (25.09.2026).
           «هَذَا عَمُّهُ أَحْمَدُ، هُوَ مُهَنْدِسٌ.» (Bayna Yadayk 1, S. 48): der
           erste Satzteil ist fertig (هَذَا + عَمُّهُ), und هُوَ fängt den zweiten an
           — „er ist Ingenieur". Vorher hieß es nur „unveränderlich", und Übung 1
           („Tippe alle مُبْتَدَأٌ an") hätte هُوَ als falsch gewertet. Wie die zwei
           Zweige „neuer Satzteil" unten: nur wenn der Satzteil sein خَبَر schon
           hat, nie im Verbalsatz, und nur hinter Komma oder mit وَ/فَ davor —
           «الْمُدَرِّسُ هُوَ …» ohne Komma bleibt, wie es war. Nur Personalpronomen:
           ein Hinweiswort (… وَذَلِكَ الْبَيْتُ …) ist ein anderer Fall.
           Vorher/nachher über alle 553 Sätze: genau einer ändert sich, und
           richtig — «السَّبُّورَةُ أَمَامَ الطَّالِبِ وَهِيَ خَلْفَ الْمُدَرِّسِ.»:
           وَهِيَ „und sie" ist das مُبْتَدَأ des zweiten Satzteils. */
        rolle = 'مُبْتَدَأ (unveränderlich)';
        khabarDa = false; shibhVorher = false;
      } else {
        /* al-yawma „heute“ ist eine Zeitangabe im Akkusativ, keine unveränderliche Form (al-yawmu „der Tag“). */
        rolle = /^الْيَوْمَ$/.test(rein.normalize('NFC')) ? 'ظَرْف (Zeit-/Ortsangabe)' : 'unveränderlich';
      }
      if (istInListe(wort, RELATIV)) nachRelativ = true;
      /* ⛔ أَيُّ IST IMMER مُضَاف (20.08.2026). In أَيُّ كِتَابٍ هَذَا؟ galt كِتَابٍ
         als مُبْتَدَأ und damit sein Kasra als Fehler. Das Fragewort أَيّ steht
         aber nie allein: es bildet mit dem folgenden Nomen eine Iḍāfa, und
         dessen Genitiv ist genau richtig. Die مُضَاف-Erkennung weiter unten
         greift hier nicht, weil sie Wörter mit „unveränderlich" in der Rolle
         überspringt — deshalb hier von Hand. */
      if (/^أَ?يُّ/.test(wort) || /^اي/.test(ohneVokale(rein))){
        const naechst = woerter[i+1];
        if (naechst && !satzende && !istHarfJarr(naechst) && !istIndeklinabel(naechst)){
          rolle += ' (مُضَاف)';
          vorherMudaf = true;
        }
      }
      /* Ein Demonstrativpronomen faengt einen neuen Satzteil an: was danach
         kommt, beschreibt nicht mehr das Wort davor. Ohne dieses
         Zuruecksetzen galt in هَذَا الْبَيْتُ لِلتَّاجِرِ وَذَلِكَ الْبَيْتُ das zweite
         الْبَيْتُ als نَعْت zu لِلتَّاجِرِ und damit als Kasusfehler. */
      letzterKasus = null; letzteBestimmtheit = null;
    } else if (istZarf(wort)){
      /* ⛔ 25.09.2026: hieß hier „(Ortsangabe)" — auch bei بَعْدَ الصَّلَاةِ „nach
         dem Gebet" und عِنْدَ الْفَجْرِ „bei Tagesanbruch", die eine ZEIT nennen.
         Jetzt wie der Name seiner Karte zarf-01 (grammar-data.js). Jeder Leser
         prüft nur `startsWith('ظَرْف')`. */
      rolle = 'ظَرْف (Zeit-/Ortsangabe)';
      /* ⛔ Nur ein ظَرْف OHNE Besitzendung zieht das naechste Wort in den
         Genitiv. عِنْدِي hat seine Ergaenzung schon; in «عِنْدِي قَلَمٌ» steht
         قَلَمٌ mit Tanwin-Damma, also im Nominativ. Am 19.08.2026 in der
         laufenden App gemessen. */
      vorherJarr = !zarfMitPronomen(wort); vorherMudaf = false;
      if (!vorherJarr) shibhFertig();   // عِنْدَهُ: schon vollständig
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      if (satzende) neuerSatz();
      return;
    } else if (vorherJarr && (istHarfJarr(wort) || istZarf(wort))){
      /* ⛔ EIN حَرْف JARR KANN NICHT SELBST IM GENITIV STEHEN (20.08.2026).
         In الْاِسْمُ بَعْدَ فِي مَجْرُورٌ steht فِي nach dem ظَرْف بَعْدَ — aber es
         wird ZITIERT, nicht gebraucht. Ein Partikel ist مَبْنِيّ und trägt nie
         eine Kasusendung.

         ⚠️ Und weil das Zitat die Kette unterbricht, erlischt die Erwartung
         auch für das ÜBERNÄCHSTE Wort: مَجْرُورٌ ist das خَبَر des Satzes und
         steht zu Recht im Nominativ. Vorher wurde sein Ḍammatan als Fehler
         gemeldet — in einem Satz, der genau diese Regel erklärt. */
      rolle = 'zitiertes Wort (مَبْنِيّ)';
      vorherJarr = false;
      letzterKasus = null; letzteBestimmtheit = null;
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (vorherJarr){
      rolle = 'nach حَرْف جَرّ / ظَرْف';
      erwartet = 'jarr';
      vorherJarr = false;
      shibhFertig();
    } else if (vorherMudaf && istIndeklinabel(wort)){
      /* اسْمُ هَذَا الْوَلَدِ - zwischen مُضَاف und مُضَاف إِلَيْه kann ein
         Demonstrativpronomen stehen. Es traegt selbst keine Endung, die
         Erwartung an das folgende Nomen bleibt bestehen. */
      rolle = 'unveränderlich (im مُضَاف إِلَيْه)';
      out.push({ wort, rein, rolle, erwartet:null, gelesen, stimmt:null });
      return;
    } else if (vorherMudaf){
      rolle = 'مُضَاف إِلَيْه';
      erwartet = 'jarr';
      vorherMudaf = false;
    } else if (hatAngeschriebenesJarr(wort)){
      rolle = 'nach angeschriebenem حَرْف جَرّ';
      erwartet = 'jarr';
      shibhFertig();
    } else if (/^لِ/.test(wort) && !LEXIKON_hat(wort)){
      /* Ein Lam mit Kasra am Wortanfang ist meistens die Praeposition
         (لِخَالِدٍ), manchmal aber der erste Wurzelbuchstabe (لِسَانٌ).
         Am Schriftbild ist das nicht zu entscheiden - also keine
         Kasusaussage statt einer falschen. */
      rolle = 'nicht sicher';
    } else if (/^بِ/.test(wort) && !LEXIKON_hat(wort)){
      /* Dasselbe fuer das angeschriebene بِـ, seit Folge 17 die sechste
         Praeposition. بِخَيْرٍ ist بِ + خَيْرٍ — aber بِنْتٌ, بِئْرٌ,
         بِسَاطٌ, بِرٌّ und بِنْصَرٌ fangen genauso an und sind gewoehnliche
         Nomen. Ueber alle 4.631 Eintraege gemessen: 26 Woerter beginnen
         mit بِ, die Mehrzahl davon Nomen. Also keine Kasusaussage.
         ⛔ Verlockend waere gewesen, hier erwartet='jarr' zu setzen und
         die Bedingung um "endet auf Kasra" zu ergaenzen — dann kann die
         Pruefung aber gar nicht mehr schlecht ausfallen: sie prueft dann
         das, was sie selbst vorausgesetzt hat.
         [[pruefwerkzeug_mit_eingebauter_antwort]] */
      rolle = 'nicht sicher';
    } else if (i === mafulIndex + 1 && letzterKasus && !istBestimmt(wort)){
      /* شُكْرًا جَزِيلًا — das zweite Wort ist نَعْت zum مَفْعُول مُطْلَق und
         stimmt mit ihm in Kasus und Unbestimmtheit überein. Ein خَبَر kann es
         nicht sein: dazu fehlt ein مُبْتَدَأ. */
      rolle = 'نَعْت (zum مَفْعُول مُطْلَق)';
      erwartet = letzterKasus;
    } else if (i === kamIndex + 1 && letzterKasus && !istBestimmt(wort) && gelesen && gelesen.kasus === letzterKasus){
      /* كَمْ طَالِبًا جَدِيدًا (Madina 1, S. 101): نَعْت zum Wort nach كَمْ, im selben Fall
         und unbestimmt (nat-vier-bedingungen-01). Nur wenn die Endung es auch zeigt —
         sonst ist es der Anfang eines neuen Satzteils. */
      rolle = 'نَعْت (zum Wort nach كَمْ)';
      erwartet = letzterKasus;
    } else if (i > 0 && letzterKasus === 'jarr' && !nachKomma && !nachNida && out.length
               && out[out.length - 1].rolle === 'مُضَاف إِلَيْه' && !istBestimmt(woerter[i - 1])
               && !istBestimmt(wort) && gelesen && gelesen.kasus === 'jarr'){
      /* فِيهِ عَشَرَةُ طُلَّابٍ جُدُدٍ (Madina 1, S. 105; 24.11.2026): ein unbestimmtes Wort
         mit sichtbarem Genitiv direkt hinter einem unbestimmten مُضَاف إِلَيْه ist dessen
         نَعْت — ein خَبَر steht nie im Genitiv, und mit Tanwīn endet die Verbindung, das
         Wort kann also kein weiterer مُضَاف إِلَيْه sein. Ohne diesen Zweig galt جُدُدٍ als
         خَبَر, sobald جُدُدٌ nicht im geladenen Wortschatz stand. Der Lehrer (Folge 34,
         12:15): „ashratu, Mudaf, Tullabin, Mudaf ilayhi, Jududun, Na't". Nur wenn die
         Endung es zeigt, wie beim Zweig nach كَمْ. */
      rolle = 'نَعْت (Adjektiv zum Wort davor)';
      erwartet = 'jarr';
    } else if (i > 0 && letzterKasus && !nachKomma && istMonatsZusatz(woerter[i - 1], wort)){
      /* Der Zusatz eines zweiteiligen Monatsnamens (MONATS_PAARE oben): nat des Namens,
         im selben Fall — Rabiun al-awwalu, bada Rabiin al-awwali. */
      rolle = NAT_MONAT;
      erwartet = letzterKasus;
    } else if ((istInListe(wort, ADJEKTIVE) || wortart(wort) === 'adjective') && letzterKasus && !nachKomma
               /* „Deutschland ist meine Heimat“ (waṭanī): das -ī ist „mein“, kein Eigenschaftswort. */
               && !(satzende && !khabarDa && !imVerbalsatz && /[^\u0651]ِي$/.test(rein) && !/ّ/.test(rein.slice(-3)) && !LEXIKON_genau(rein))
               /* „Der Arzt rettete den Kranken“: im Verbalsatz ist es dann das Objekt (24.12.2026). */
               && !(imVerbalsatz && letzterKasus !== 'nasb' && !dualOderPlural && (istBestimmt(wort) || kanaSatz) && gelesen && gelesen.kasus === 'nasb')
               && !nachNida && istBestimmt(wort) === (letzteBestimmtheit || hatSuffix(woerter[i - 1] || ''))){
      /* ⛔ Die Besitzendung macht das Wort davor BESTIMMT (v650, 05.10.2026).
         Gefunden an «بَيْتُهُنَّ قَرِيبٌ مِنَ الْمَدْرَسَةِ» (mb1-74-4, Madina 1,
         S. 74): قَرِيبٌ galt als نَعْت zu بَيْتُهُنَّ, weil nur der Artikel als
         „bestimmt" zählte — „ihr Haus" ist aber bestimmt, „nah" unbestimmt,
         also ist „nah" die Aussage (خَبَر) und kein Adjektiv zum Haus. Dieselbe
         Regel wie zwei Absätze tiefer (nat-bestimmtheit-01), nur dass sie die
         Besitzendung bisher nicht kannte; mit ـهُ, ـهُمْ, ـكَ und ـِي war es
         genauso falsch. Umgekehrt wird ein Adjektiv MIT Artikel hinter einem
         Wort mit Besitzendung jetzt zum نَعْت («بَيْتُهُ الْجَدِيدُ»).
         Eichfälle: EICH_K13B in pruefe-saetze.js. */
      /* ⛔ !nachNida (04.10.2026): direkt nach يَا steht der Angerufene, nie ein
         نَعْت. In mb1-72-10 «أَيْنَ أَبْنَاؤُكَ يَا عَلِيُّ؟» wurde der Name mit
         geladenem Quran-Wortschatz zum Adjektiv des Wortes davor (dort steht
         عَلِيّ „erhaben" als Adjektiv) — ohne ihn war er مُنَادَى. Dieselbe
         Stellungsregel wie beim Verb-Zweig oben und bei den zwei Zweigen
         hinter einem Verb. */
      /* نَعْت: ein Adjektiv direkt hinter seinem مَنْعُوت stimmt in Kasus,
         Zahl, Geschlecht UND Bestimmtheit mit ihm ueberein - so unterscheidet
         der Lehrer Wortgruppe von Satz (nat-bestimmtheit-01). Stimmt die
         Bestimmtheit nicht ueberein, ist es kein نَعْت, sondern ein خَبَر. */
      /* „sauber und warm“: das zweite Eigenschaftswort hängt mit wa- am ersten. */
      rolle = /^وَ/.test(rein) && !LEXIKON_genau(rein) && LEXIKON_ohneWa(rein) ? 'مَعْطُوف (mit وَ angehängt)' : 'نَعْت (Adjektiv zum Wort davor)';
      erwartet = letzterKasus;
      const zumMudaf = mudafFuerNat(out, wort, gelesen);
      if (zumMudaf){ rolle = 'نَعْت (zum مُضَاف davor)'; erwartet = zumMudaf.erwartet; }
    } else if (letzterKasus && letzteBestimmtheit && istBestimmt(wort) && !nachKomma
               /* Im Verbalsatz ist ein NOMEN mit Artikel hinter dem Täter das Objekt, auch wenn man seine Endung nicht liest
                  („Der Junge öffnete das Fenster“, ash-shubbāka: das -ka sieht aus wie „dein“). Befund vom 24.12.2026. */
               && !(imVerbalsatz && !dualOderPlural && artikelNomenObjekt(wort))
               /* „Er gab dem Jungen den Schlüssel“: das zweite Nomen ist ein zweites Objekt. */
               && !(imVerbalsatz && wortart(wort) === 'noun' && out.length && out[out.length - 1].rolle === 'مَفْعُول بِهِ')
               /* „Das Ziel des Mannes ist die Stadt“: das letzte Wort im Nominativ ist die Aussage, sonst hätte der Satz keine. */
               && !(satzende && !khabarDa && !imVerbalsatz && !dualOderPlural && wortart(wort) === 'noun' && gelesen && gelesen.kasus === 'raf' && letzterKasus !== 'nasb'
                    && !out.some(o => istInListe(o.wort, HINWEISWOERTER)))
               && !(imVerbalsatz && gelesen && gelesen.kasus
                    && gelesen.kasus !== letzterKasus)
               && !(/^و[َ]?/.test(wort) && !LEXIKON_hat(wort) && !waGehoertZumWort(wort))){
      /* ⛔ 30.09.2026: die letzte Bedingung ist neu. Ein نَعْت traegt nie ein
         angeschriebenes وَ — فِي الْبَيْتِ وَالْمَسْجِدِ und ذَهَبَ الْوَلَدُ وَالْبِنْتُ
         galten als „نَعْت (richtet sich nach dem Wort davor)". Mit وَ vorn ist es
         ein Anschluss (Zweig darunter, ohne Kasusaussage). Ein bekanntes
         ADJEKTIV mit وَ (قَدِيمٌ وَثَقِيلٌ) faengt der Zweig darueber weiter ab.
         Gemessen: in seinen 560 Saetzen kam der Fall nicht vor (0 Aenderungen). */
      /* ⛔ 21.08.2026: die zweite Bedingung ist neu. Ohne sie galt الْمَالَ in
         فَضَلَ الْعِلْمُ الْمَالَ als نَعْت zu الْعِلْمُ und haette raf verlangt —
         obwohl sichtbar Fatha dasteht. Ein نَعْت stimmt aber im KASUS mit
         seinem Bezugswort ueberein; weicht der gelesene Kasus ab, ist es
         keines, und im Verbalsatz ist es dann das Objekt. Dieselbe Umkehrung
         wie beim مُبْتَدَأ weiter unten: die Endung schliesst die Rolle aus.
         ⚠️ Nur im Verbalsatz — im Nominalsatz waere die Alternative das خَبَر,
         und dessen raf faellt mit dem des مُبْتَدَأ zusammen. Dort traegt die
         Abweichung also keine Aussage. */
      /* Zwei bestimmte Nomen hintereinander: das zweite beschreibt das erste
         und stimmt mit ihm ueberein - الْمَدِينَةِ الْمُنَوَّرَةِ. Das gilt auch,
         wenn das Wort nicht im Wortschatz steht und die Wortart deshalb
         unbekannt ist; die Uebereinstimmung in der Bestimmtheit reicht
         (nat-vier-bedingungen-01). Ohne diesen Zweig galt الْمُنَوَّرَةِ als
         خَبَر und damit als Kasusfehler im Lehrbuchsatz. */
      rolle = 'نَعْت (richtet sich nach dem Wort davor)';
      erwartet = letzterKasus;
      const zumMudaf = mudafFuerNat(out, wort, gelesen);
      if (zumMudaf){ rolle = 'نَعْت (zum مُضَاف davor)'; erwartet = zumMudaf.erwartet; }
    } else if (/^و[َ]?/.test(wort) && ersteRolleVergeben && !LEXIKON_hat(wort) && !waGehoertZumWort(wort)){
      /* Nur wenn das Wort als Ganzes NICHT im Wortschatz steht. Sonst gilt
         وَسِخٌ (schmutzig) als وَ + سِخ, und ein richtiger خَبَر faellt aus der
         Pruefung heraus. */
      /* Ein angeschriebenes وَ kann zweierlei sein, und am Schriftbild ist
         nicht zu entscheiden was:
           فِي الْبَيْتِ وَالْمَسْجِدِ    -> Anschluss, Genitiv wie davor
           … أَمَامَ الْمَسْجِدِ وَبَيْتُ … -> neuer Satzteil, Nominativ
         Beides waere hier zu begruenden, also wird keine Endung behauptet.
         Das Wort steht trotzdem in der Liste, damit die Zerlegung vollstaendig
         bleibt. */
      rolle = 'Anschluss mit وَ (Kasus nicht eindeutig)';
      /* Kein vorzeitiges Ende: das Wort kann trotzdem ein مُضَاف sein
         (وَبَيْتُ الطَّبِيبِ), und dann haengt die Endung des naechsten
         Wortes daran. */
    } else if (nachInna){
      rolle = 'اِسْمُ إِنَّ'; erwartet = 'nasb'; nachInna = false;
    } else if (imVerbalsatz && !kanaSatz && !nachNida && istUmstandAn(wort, woerter[i+1])){
      /* „er verdient viel Geld“ (mālan kathīran): hinter einem unbestimmten Objekt beschreibt es dieses. */
      const davor = out[out.length - 1];
      rolle = davor && davor.rolle === 'مَفْعُول بِهِ' && davor.gelesen && davor.gelesen.tanwin && !['مبكرا', 'باكرا', 'تقريبا'].includes(ohneVokale(rein))
        ? 'نَعْت (Adjektiv zum Wort davor)' : ROLLE_UMSTAND;
      erwartet = 'nasb';
    } else if (nachVerb && !nachNida && gelesen && gelesen.kasus === 'nasb' && !dualOderPlural){
      /* ⛔⛔ DER فَاعِل IST IMMER مَرْفُوع — MIT SICHTBARER FATHA IST ES DAS OBJEKT
         (25.09.2026, Zerleger-Befund (b)). يَغْسِلُ الْمَلَابِسَ, يُصَلِّي الْفَجْرَ,
         يَقْرَأُ صَحِيفَةً (Bayna Yadayk 1, Buchseiten 84 und 108): das erste Nomen
         nach dem Verb galt immer als فَاعِل und seine richtige Fatha als
         Kasusfehler. Der Täter steckt hier im Verb (er wäscht), das Nomen ist
         das Objekt. Dieselbe Umkehrung wie beim مُبْتَدَأ weiter unten: die
         Endung, die dasteht, SCHLIESST die Rolle aus. Folgt doch noch ein
         Nomen im Nominativ (Objekt vor dem Täter), ist DAS der فَاعِل —
         siehe taeterOffen im Zweig imVerbalsatz. */
      rolle = 'مَفْعُول بِهِ';
      erwartet = 'nasb';
      nachVerb = false; taeterOffen = true;
      ersteRolleVergeben = true;
    } else if (nachVerb && !nachNida){
      /* ⛔ !nachNida (25.09.2026): in «مَاذَا سَتَفْعَلُ يَا طَارِقُ؟» wurde der
         Angerufene zum فَاعِل — dieser Zweig stand vor dem مُنَادَى-Zweig. Der
         Täter bleibt offen und kann nach dem Angerufenen noch kommen. */
      /* Das Subjekt eines Verbalsatzes. Belegt in Schluessel 2, Lektion 5,
         S. 24: «Das Subjekt eines Verbalsatzes wird fā'il genannt ... Der
         fā'il ist marfū'.» */
      rolle = 'فَاعِل';
      erwartet = 'raf';
      nachVerb = false;
      ersteRolleVergeben = true;
    } else if (nachNida){
      /* Der Angerufene steht auf Damma und ohne Tanwin — genau der Fall, den
         Elias' Regel ya-nida-01 am Namen ياسِرُ zeigt. */
      rolle = 'مُنَادَى';
      /* ⛔⛔ MIT ANGEHÄNGTEM PRONOMEN KEINE KASUSAUSSAGE (25.09.2026). يَا وَالِدِي
         (Bayna Yadayk 1, Buchseite 32) bekam hier „raf" — der Angerufene mit
         Besitzendung ist aber ein مُضَاف und steht nicht auf Damma. Seine Regel
         ya-nida-01 belegt nur den Namen und das einzelne Nomen (يَا خَالِدُ,
         يَا وَلَدُ); für den Rest steht in seinem Stoff nichts. Also keine
         Kasusaussage statt einer falschen — Übung 6 fragt sonst „raf" ab.
         Sichtbar wurde es mit waGehoertZumWort(): vorher galt وَالِدِي als
         „Anschluss mit وَ". Dasselbe für den مُضَاف davor (يَا عَبْدَ اللَّهِ),
         unten bei der مُضَاف-Erkennung. */
      erwartet = hatSuffix(wort) ? null : 'raf';
      angerufen = true;
      nachNida = false;
    } else if (i > 0 && kernWort(woerter[i-1]) === 'كم' && gelesen && gelesen.kasus === 'nasb' && gelesen.tanwin){
      /* ⛔ NACH كَمْ (25.09.2026, Zerleger-Befund (e)): كَمْ غُرْفَةً wurde zum
         مَفْعُول مُطْلَق „(Verb mitgedacht)" — falsch. Richtig heißt die Rolle
         تَمْيِيز, und die steht in keiner seiner Regeln (grammar-data.js,
         regelsammlung-data.js: 0 Treffer). Also keine falsche Rolle und keine
         Kasusaussage, wie beim Dual: „noch nicht geprüft".
         ⭐ SEIT 20.11.2026 GEPRÜFT: Sein Lehrer hat es in Folge 33 unterrichtet (28:39,
         „Kam macht den Ism danach manṣūb … im Singular"), Regel mansub-nach-kam-01.
         Elias: „diese regel für akkusativ also mansub brauche ich und die soll auch im
         satzmodus irgendwie vor kommen". Den Fachnamen tamyīz nennt der Lehrer nicht —
         die Rolle heißt deshalb nach seinem Wort (ROLLE_NACH_KAM). Ein Adjektiv direkt
         danach ist sein نَعْت (كَمْ طَالِبًا جَدِيدًا, Madina 1 S. 101), kein خَبَر. */
      rolle = ROLLE_NACH_KAM;
      erwartet = 'nasb';
      kamIndex = i;
      ersteRolleVergeben = true;
    } else if (!ersteRolleVergeben && gelesen && gelesen.kasus === 'nasb' && gelesen.tanwin){
      /* ⛔ EIN مُبْتَدَأ IST IMMER مَرْفُوع (20.08.2026). Steht das erste Wort mit
         Tanwīn Fatḥa da, kann es keines sein — es ist ein مَفْعُول مُطْلَق zu
         einem gedachten Verb. شُكْرًا جَزِيلًا heißt vollständig
         أَشْكُرُكَ شُكْرًا جَزِيلًا, deshalb der Akkusativ, und جَزِيلًا folgt als
         نَعْت in Kasus und Unbestimmtheit.

         ⭐ Das ist keine Vermutung über die Bedeutung, sondern eine Umkehrung:
         die Endung, die dasteht, SCHLIESST das مُبْتَدَأ aus. Vorher meldete
         die Prüfung hier zwei Fehler in einem Satz, den Elias täglich sagt. */
      rolle = 'مَفْعُول مُطْلَق (Verb mitgedacht)';
      erwartet = 'nasb';
      ersteRolleVergeben = true;
      /* Was danach folgt, ist sein نَعْت und steht im selben Kasus — nicht ein
         خَبَر, den es hier gar nicht gibt. Ohne dieses Flag hing die Erkennung
         am Lexikon (`wortart(جَزِيلًا)==='adjective'`) und fiel mit der
         Buchauswahl aus. */
      mafulIndex = i;
    } else if (!ersteRolleVergeben){
      rolle = 'مُبْتَدَأ';
      erwartet = 'raf';
      ersteRolleVergeben = true;
      khabarDa = shibhVorher; shibhVorher = false;
    } else if (!imVerbalsatz && i > 0 && gelesen && gelesen.kasus === 'raf' && gelesen.tanwin && !dualOderPlural
               && (istJarrMitPronomen(woerter[i-1]) || zarfMitPronomen(woerter[i-1]))
               && !(i > 1 && istInListe(woerter[i-2], RELATIV))){
      /* ⭐ NEUER SATZTEIL (1): لَهُ أَخٌ MITTEN IM SATZ (25.09.2026). Am Satzanfang
         ist in «لِي أَخٌ» das Nomen das مُبْتَدَأ — dasselbe gilt mitten im Satz:
         in «… وَلِي أُخْتٌ …» (mb1-61-2), «زَمِيلِي لَهُ أَخٌ» und «حَمْزَةُ،
         عِنْدَهُ سَيَّارَةٌ» (Madina 1, S. 58 und 56) steht nach dem جَارّ وَمَجْرُور
         ein unbestimmtes Nomen im Nominativ: das مُبْتَدَأ eines eigenen
         Satzteils, das جَارّ وَمَجْرُور davor ist sein خَبَر. Vorher galt es als
         zweites خَبَر des ersten مُبْتَدَأ.
         ⚠️ Eng: nur mit sichtbarem Tanwīn Ḍamma, nur direkt nach dem جَارّ
         وَمَجْرُور oder ظَرْف mit Pronomen, nicht im Verbalsatz und nicht im
         Relativsatz (الَّتِي مَعَكِ طَالِبَةٌ bleibt خَبَر). */
      rolle = 'مُبْتَدَأ';
      erwartet = 'raf';
      khabarDa = true; shibhVorher = false;
    } else if (!imVerbalsatz && khabarDa && i > 0 && !istIndeklinabel(woerter[i-1])
               && (istBestimmt(wort) || hatSuffix(wort)) && !dualOderPlural
               && !(gelesen && gelesen.kasus && gelesen.kasus !== 'raf')){
      /* ⭐ NEUER SATZTEIL (2): اسْمُهُ أُسَامَةُ HINTER EINEM FERTIGEN SATZ
         (25.09.2026). Hat der Satzteil sein مُبْتَدَأ UND sein خَبَر, ist ein
         bestimmtes Nomen im Nominativ (Artikel oder Besitzendung), das kein
         نَعْت sein kann, das مُبْتَدَأ des nächsten: in mb1-61-2 «لِي أَخٌ وَاحِدٌ
         اسْمُهُ أُسَامَةُ» — „ich habe einen Bruder, sein Name ist Usāma".
         ⚠️ Nicht direkt nach einem unveränderlichen Wort (وَذَلِكَ الْبَيْتُ …
         bleibt beim Alten), nicht im Verbalsatz, und nie gegen eine sichtbare
         Endung: Kasra oder Fatha schließen das مُبْتَدَأ aus. */
      rolle = 'مُبْتَدَأ';
      erwartet = 'raf';
      khabarDa = false; shibhVorher = false;
    } else if (!imVerbalsatz && i > 0 && !nachKomma
               && /^ال/.test(ohneVokale(rein)) && !artikelWiderlegt(wort)
               && ((istInListe(woerter[i-1], HINWEISWOERTER) && !dualOderPlural
                    && !(gelesen && gelesen.kasus && gelesen.kasus !== 'raf'))
                   /* „diese beiden Lineale“ genauso (20.12.2026) */
                   || (istInListe(woerter[i-1], DUAL_HINWEIS) && dualOderPlural && dualWortart(wort)))){
      /* ⭐ HINWEISWORT + NOMEN MIT اَلْ IST NOCH KEIN SATZ (25.09.2026). In
         «هَذَا الرَّجُلُ فَقِيرٌ.» stand الرَّجُلُ als zweites خَبَر — und Übung 1
         („Tippe alle خَبَرٌ an") verlangte es in 22 Kartensätzen als Aussage.
         Sein Lehrer (Folge 09, 24:42, Regel hadha-al-kein-satz-01): „Steht nach
         هَذَا / هَذِهِ ein Nomen mit اَلْ, ist das noch kein vollständiger Satz,
         sondern nur die Wortgruppe »dieses Haus« … Es muss ein Prädikat folgen".
         Seine Zusatzregel badal-01 (Sharḥ Madīnah L8 S. 12) nennt die Rolle
         بَدَل — den Begriff hat sein Lehrer noch nicht gebracht. Deshalb hier
         OHNE Fachbegriff, nur was die Regel seines Lehrers sagt.
         Kasus wie das Hinweiswort am Satzanfang: Nominativ.
         ⚠️ Nur mit Artikel — der Name hinter einem Familienwort (هَذَا أَخِي
         عِيسَى) hat seinen eigenen Zweig direkt darunter. Nicht im Verbalsatz,
         nicht hinter einem Komma, nie gegen eine sichtbare Kasra oder Fatha. */
      rolle = 'gehört zum Hinweiswort davor (Wortgruppe, die Aussage folgt)';
      erwartet = 'raf';
    } else if (!imVerbalsatz && i > 0 && !nachKomma
               && out.length && out[out.length - 1].rolle === 'خَبَر' && hatSuffix(woerter[i-1])
               && !hatSuffix(wort) && !istBestimmt(wort) && !dualOderPlural
               && !istInListe(wort, ADJEKTIVE) && wortart(wort) !== 'adjective'
               && !(gelesen && gelesen.kasus && gelesen.kasus !== 'raf')){
      /* ⭐ DER NAME HINTER „MEIN VATER", „SEIN ONKEL" (25.09.2026). In
         «هَذَا وَالِدُهُ عَدْنَانُ.» (Bayna Yadayk 1, S. 38) stand der Name als
         zweites خَبَر — „das ist sein Vater, ist Adnan". Er ist aber keine
         zweite Aussage: er nennt, WER der Vater ist, und steht deshalb im
         selben Fall wie das Wort davor (hier das خَبَر, also Nominativ).
         Elias hatte am 25.09. zuerst „vorerst draußen" gesagt, dann zu meinem
         „Sätze mit Namen nach „Bruder" oder „Vater": Die bleiben draußen":
         „aber eigentlich ist das sogar auch okay weil wir bearbeiten das ja
         gerade". Die Fachrolle (بَدَل, badal-01) hat sein Lehrer noch nicht
         gebracht — also wie beim Hinweiswort oben OHNE Fachbegriff.
         Eng gefasst — vorher/nachher über alle 553 Sätze der App gemessen: der
         Zweig traf keinen einzigen, erst die neuen Buchsätze. Nur direkt
         hinter einem خَبَر mit Besitzendung (وَالِدُهُ, أَخِي, عَمُّهُ,
         ابْنُهُ), nur ein Wort ohne Artikel und ohne Besitzendung, kein
         Adjektiv, nicht im Verbalsatz, nicht hinter einem Komma, und nie gegen
         eine sichtbare Kasra oder Fatha. Ist der Name selbst ein مُضَاف
         (عَبْدُ اللهِ), hängt die Erkennung unten „(مُضَاف)" an wie bei jedem Nomen.
         ⚠️ Ein Name MIT Artikel (عَمُّهُ الْعَبَّاسُ) fällt NICHT hierunter — er
         liefe in „neuer Satzteil (2)" und würde مُبْتَدَأ; solche Sätze sind
         nicht im Satzvorrat. Bewacht von werkzeuge/pruefe-satzmodus-aktuell.mjs
         (Teil I: nie zwei خَبَر hintereinander). */
      rolle = 'gehört zum Wort davor (der Name dazu)';
      erwartet = 'raf';
    } else if (imVerbalsatz){
      /* Im Verbalsatz gibt es kein خَبَر. Steht nach فِعْل und فَاعِل noch ein
         Nomen, ist es das Objekt — مَفْعُول بِهِ, und das ist مَنْصُوب.
         ⚠️ Bewusst nur EIN Zweig statt einer Zaehlung: mehrere Objekte und
         Umstandsangaben (مَفْعُول فِيهِ, حَال) haengen an Wissen, das hier
         nicht steht. Lieber die eine belegte Rolle richtig als drei geraten. */
      rolle = 'مَفْعُول بِهِ';
      erwartet = 'nasb';
      /* Objekt vor dem Täter (Befund (b) oben): das Nomen im Nominativ ist der
         فَاعِل, sonst meldete die Prüfung einen richtigen Satz als Fehler. */
      if (taeterOffen && gelesen && gelesen.kasus === 'raf' && !dualOderPlural){
        rolle = 'فَاعِل'; erwartet = 'raf';
      }
      taeterOffen = false;
    } else if (khabarDa && dualOderPlural && /انِ$/.test(rein) && !istBestimmt(wort) && out.length && /^مُبْتَدَأ/.test(out[out.length - 1].rolle)
               && /انِ$/.test(out[out.length - 1].rein) && !istBestimmt(out[out.length - 1].wort)){
      /* „In der Geschichte gibt es zwei seltsame Wesen“: die Aussage steht schon vorn, das zweite Wort beschreibt das erste. */
      rolle = 'نَعْت (Adjektiv zum Wort davor)';
      erwartet = 'raf';
    } else {
      rolle = 'خَبَر';
      erwartet = 'raf';
      khabarDa = true;
    }

    if (kanaSatz && /^(فَاعِل|مَفْعُول بِهِ)$/.test(rolle)) {
      if (rolle === 'فَاعِل') rolle = 'اِسْمُ كَانَ';
      else if (!khabarDa){ rolle = 'خَبَرُ كَانَ'; khabarDa = true; }
      else { rolle = 'ظَرْف (Zeit-/Ortsangabe)'; erwartet = null; }   /* „gestern Abend“ hinter der Aussage */
    }

    /* مُضَاف erkennen: ein bestimmtes oder endungsloses Nomen ohne Tanwin,
       auf das direkt ein weiteres Nomen folgt (idafa-erkennen-01). Nur wenn
       das naechste Wort kein Satzzeichen beendet und keine Praeposition ist. */
    const naechstes = woerter[i+1];
    if (!String(rolle).includes('unveränderlich') && !hatSuffix(wort)
        && !satzende && naechstes && !istHarfJarr(naechstes)
        /* ⛔ Ein Komma trennt: مُضَاف und مُضَاف إِلَيْه stehen unmittelbar
           hintereinander (25.09.2026). In «… أُسَامَةُ، وَلِي …» (mb1-61-2) und
           «حَمْزَةُ، عِنْدَهُ سَيَّارَةٌ» galt der Name ohne Tanwīn als مُضَاف. */
        && !/[،؛:]$/.test(wort)
        /* اسْمُ هَذَا الْوَلَدِ: zwischen مُضَاف und مُضَاف إِلَيْه darf ein
           Demonstrativpronomen stehen - dann folgt das Nomen erst danach. */
        && (!istIndeklinabel(naechstes)
            || (istInListe(naechstes, ['هذا','هذه','ذلك','تلك']) && woerter[i+2]))
        /* Entweder eine lesbare Endung ohne Tanwin - oder eines der fuenf
           Nomen, deren Endung ein Buchstabe ist und die `endung()` deshalb
           gar nicht sieht. */
        && ((gelesen && !gelesen.tanwin) || (istFuenfNomen(wort) && !(gelesen && gelesen.tanwin)) || istDhu(wort) || istKila(wort))
        /* ⛔ Trägt das folgende Wort Tanwīn im Nominativ oder Akkusativ, kann
           es kein مُضَاف إِلَيْه sein — dann war auch das Wort davor kein مُضَاف,
           sondern ein مَمْنُوع مِنَ الصَّرْف (20.08.2026). */
        && !schliesstIdafaAus(naechstes)
        /* Ein Monatsname ist ein Eigenname und nie mudaf (MONATSNAMEN oben). */
        && !istBestimmt(wort) && !istMonatsname(wort)
        /* Ein Dual mit seinem Nūn ist nie مُضَاف (dualWortart oben). */
        && !dualWortart(wort)){
      /* Ein مُضَاف kann selbst im Genitiv stehen: عَلى مَكْتَبِ الْمُدَرِّسِ.
         Die Bedingung \"nicht im Genitiv\" hat genau diese Verkettung
         verworfen (harf-jarr-idafa-01). */
      rolle += ' (مُضَاف)';
      vorherMudaf = true;
      /* Der angerufene مُضَاف (يَا عَبْدَ اللَّهِ) — siehe مُنَادَى oben. */
      if (angerufen) erwartet = null;
    }

    /* dhu / dhi behalten ihren Fall wie abu und akhu (DHU_VOLL oben). Bis v709 stand hier
       erwartet = null mit dem Zusatz „die Endung kommt erst im zweiten Buch" — Elias am
       23.10.2026: „jetzt erklären". */
    /* Ein Monatsname zaehlt als bestimmt (MONATSNAMEN oben). */
    if (erwartet){ letzterKasus = erwartet; letzteBestimmtheit = istBestimmt(wort) || istMonatsname(wort); }
    /* Nach einem Punkt, Frage- oder Ausrufezeichen faengt ein neuer Satz an:
       in مَا اسْمُكِ؟ اسْمِي آمِنَةُ. ist اسْمِي wieder ein مُبْتَدَأ und nicht der
       خَبَر des vorigen Satzes. Ohne dieses Zuruecksetzen liefen die Rollen
       ueber die Satzgrenze hinweg weiter. */
    if (satzende){
      ersteRolleVergeben = false;
      letzterKasus = null; letzteBestimmtheit = null;
      vorherJarr = false; vorherMudaf = false; nachVerb = false; nachNida = false;
      taeterOffen = false; kanaSatz = false;
      khabarDa = false; shibhVorher = false; nachRelativ = false;
      /* ⛔ Muss mit zurueckgesetzt werden, sonst gilt der naechste Satz
         weiterhin als Verbalsatz und sein Praedikat wird zum مَفْعُول بِهِ. */
      imVerbalsatz = false;
    }
    /* Der Genitiv auf Fatha eines mamnu min as-sarf (genitivMitFatha unten): die Fatha
       IST hier der Genitiv. `gelesen.zeichen` bleibt, was dasteht (Fatha) — Uebung 9
       fragt das Zeichen ab, und die Aufloesung nennt den Grund aus der Rolle. */
    let gelesenEff = gelesen;
    if (erwartet === 'jarr' && gelesen && gelesen.kasus === 'nasb' && !gelesen.tanwin
        && !dualOderPlural && genitivMitFatha(wort)){
      gelesenEff = { kasus: 'jarr', tanwin: false, zeichen: gelesen.zeichen };
      rolle += ' (' + MAMNU + ': Genitiv mit Fatha)';
    }
/* nādin „Verein“, qāḍin „Richter“, ʿālin „hoch“ (اِسْم مَنْقُوص): die Karte selbst endet auf -in, im Nominativ wie im Genitiv (24.12.2026). */
    const manqus = erwartet === 'raf' && gelesen && gelesen.zeichen === 'Kasratan' && LEXIKON_genau(rein);
    if (manqus) gelesenEff = null;
    const stimmt = (erwartet && gelesenEff && !dualOderPlural) ? (gelesenEff.kasus === erwartet) : null;
    out.push(manqus ? { wort, rein, rolle, erwartet, gelesen: null, stimmt, manqus: true } : { wort, rein, rolle, erwartet, gelesen: gelesenEff, stimmt });
  });

  return out;
}

/* ⭐ Die Rolle ZUM ANZEIGEN — mit Endung, wo sein Material sie belegt
   (17.09.2026). Elias am 16.09.2026, 18:53:56, auf „Sollen Fachbegriffe mit
   Endung stehen, also حَرْفُ جَرٍّ statt حَرْف جَرّ, so wie auf deiner
   Regelkarte?": „ja" — für die ganze App. Satzmodus (v505) und Karten (v506)
   haben es schon, der Iʿrāb-Erklärer zeigte die Rollen noch ohne.

   ⛔ NUR ANZEIGE. `t.rolle` bleibt, wie es ist: js/uebung.js vergleicht es
   wörtlich (=== 'خَبَر', === 'حَرْف جَرّ', startsWith('مُضَاف إِلَيْه')).
   Wer die Rolle selbst umschreibt, legt still drei Übungen lahm.

   Belegt = so geschrieben in seiner Musterlösung (regelsammlung-data.js) oder
   in grammar-data.js, gezählt am 17.09.2026 (scratchpad rollen-belege.cjs):
     خَبَرٌ · مُبْتَدَأٌ · نَعْتٌ · مُضَافٌ · مُضَافٌ إِلَيْهِ · حَرْفُ جَرٍّ ·
     فَاعِلٌ · مَفْعُولٌ بِهِ
   Ohne Beleg bleiben (dort nur ohne Endung oder gar nicht): ظَرْف, فِعْل,
   مُنَادَى, حَرْف نِدَاء, جَارّ وَمَجْرُور, مَبْنِيّ, مَفْعُول مُطْلَق.
   Längere Wendungen zuerst, und ein Wort nur, wo KEIN Vokalzeichen folgt —
   sonst würde aus مُضَافٌ beim nächsten Schritt مُضَافٌٌ. */
const ROLLE_MIT_ENDUNG = [
  ['مُضَاف إِلَيْه', 'مُضَافٌ إِلَيْهِ'],
  ['حَرْف جَرّ', 'حَرْفُ جَرٍّ'],
  ['مَفْعُول بِهِ', 'مَفْعُولٌ بِهِ'],
  ['مُبْتَدَأ', 'مُبْتَدَأٌ'],
  ['خَبَر', 'خَبَرٌ'],
  ['نَعْت', 'نَعْتٌ'],
  ['فَاعِل', 'فَاعِلٌ'],
  ['مُضَاف', 'مُضَافٌ']
];
function rolleAnzeige(rolle){
  let s = String(rolle == null ? '' : rolle);
  const istZeichen = c => { const n = c ? c.charCodeAt(0) : 0; return (n >= 0x064B && n <= 0x0652) || n === 0x0670; };
  for (const [ohne, mit] of ROLLE_MIT_ENDUNG){
    let aus = '', i = 0, k;
    while ((k = s.indexOf(ohne, i)) >= 0){
      const danach = s[k + ohne.length];
      aus += s.slice(i, k) + (istZeichen(danach) ? ohne : mit);
      i = k + ohne.length;
    }
    s = aus + s.slice(i);
  }
  return s;
}

/* Kurzfassung fuer die Anzeige: nur die Woerter, deren Rolle eine Endung
   verlangt, mit arabischem und deutschem Namen des Kasus. */
function irabZeilen(satz){
  return analysiereSatz(satz).map(t => ({
    wort: t.wort,
    rolle: t.rolle,
    kasusAr: t.erwartet ? KASUS[t.erwartet].ar : null,
    kasusDe: t.erwartet ? KASUS[t.erwartet].de : null,
    gelesen: t.gelesen ? t.gelesen.zeichen : null,
    stimmt: t.stimmt
  }));
}

if (typeof module !== 'undefined' && module.exports){
  /* ⭐ istJarrLamVoll und giltAlsVerb sind mit exportiert, damit
     pruefe-saetze.js sie EICHEN kann — an der echten, geladenen Funktion
     statt an einer nachgebauten Kopie. [[handliste_neben_echter_quelle]] */
  module.exports = { analysiereSatz, irabZeilen, endung, setzeLexikon, wortart, KASUS,
                     endungUnsichtbar, istJarrLamVoll, giltAlsVerb, rolleAnzeige,
                     istDhu, dhuKasus, DHU_VOLL, dualWortart, istKila };
}
