#!/usr/bin/env node
/* ===================== Vollstaendigkeit der Vokalisierung =====================
   Elias' Vorgabe vom 29.07.2026, woertlich:

     "Grundsaetzlich alle arabischen Woerter sollen mit Vokalisationen und
      Taschkil sein. Es gibt auch noch andere Woerter denen es an Vokalisationen
      und evtl an Taschkil fehlt. Alle sollen das immer haben. Vielleicht kann
      man spaeter Schritt fuer Schritt, wenn ich viel besser geworden bin, die
      Taschkil/Vokalisationen schrittweise rausnehmen, aber fuer jetzt wo ich
      noch nicht gut bin brauche ich alle Taschkil/Vokalisationen."

   WARUM ES DAS GIBT, obwohl es schon `pruefe-saetze.js` gibt:
   Dieses andere Skript meldet "N Saetze mit mindestens einem unvokalisierten
   Wort" — das heisst aber nur "hier ist keine KASUSENDUNG sichtbar", und bei
   هَذَا (unveraenderlich) oder الْمُسْتَشْفَى (Alif maqsura) ist genau das
   korrekt. Ob einem Wort MITTEN DRIN eine Haraka fehlt, hat bisher nichts
   geprueft. Wer die alte Zahl als Mass fuer Elias' Vorgabe nimmt, misst das
   Falsche.

   Aufruf:   node pruefe-taschkil.js
             node pruefe-taschkil.js --alle       jeden Befund einzeln
             node pruefe-taschkil.js --buecher    dazu die data/vokabeln-*.js
             node pruefe-taschkil.js --json       am Ende alle Befunde als eine Zeile
                                                  (fuer werkzeuge/pruefe-plural.mjs)
   Rueckgabe: 0 = alles vokalisiert, 1 = mindestens eine Luecke IM REPO.
   Die Buchdateien faerben den Rueckgabewert nicht — Begruendung unten beim
   Abschnitt "Die acht Buchdateien". Ihr Umfang steht aber in JEDEM Lauf in
   der Ausgabe, damit ein gruenes Ergebnis nicht mehr nach "alles geprueft"
   aussieht, als nur drei von elf Dateien angesehen wurden.

   ⚠️ Das Skript findet LUECKEN, es fuellt sie nicht. Eine Haraka ohne Beleg aus
   dem Madina-Schluessel oder dem Lehrbuch ist genauso erfunden wie eine
   erfundene Regel (Goal-Prompt E.1). Was hier gemeldet wird, gehoert belegt
   nachgetragen oder Elias vorgelegt — nicht geraten.
   ===================================================================== */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DIR = __dirname;
const ALLE = process.argv.includes('--alle');
const BUECHER = process.argv.includes('--buecher');

/* ---------- Zeichenklassen ----------
   Der Vorrat ist am 29.07.2026 aus vocab-data.js ausgezaehlt, nicht geraten:
   1462 Fatha, 681 Kasra, 608 Dammatan, 409 Sukun, 334 Damma, 161 Schadda,
   5 Fathatan, 3 Kasratan. Mehr Vokalzeichen kommen dort nicht vor. */
const HARAKA   = /[ً-ُِْٰ]/;   // Fathatan..Kasra, Damma, Sukun, Alif chanjariyya
const SCHADDA  = 'ّ';
const KONSONANT = /[ء-غف-ي]/;
const TATWEEL  = 'ـ';

/* Buchstaben, die als LANGER VOKAL keine eigene Haraka brauchen.
   ا nach Fatha (بَاب), و nach Damma (بُيُوت), ي nach Kasra (كَبِير) — der
   Vokal steht am Buchstaben DAVOR. Ein Sukun darauf ist erlaubt, aber nicht
   verlangt. */
const VOKALTRAEGER = { 'ا': 'َ', 'و': 'ُ', 'ي': 'ِ' };

/* Zeichen, die von sich aus nie eine Haraka tragen. */
const OHNE_HARAKA = new Set([
  'آ',   // آ  Alif madda - traegt das Madda schon in sich
  'ى',   // ى  Alif maqsura - immer am Wortende, nie vokalisiert
  'ٰ'    // ٰ  Alif chanjariyya
]);

/* ---------- Ausnahmen mit Grund ----------
   Jede einzeln begruendet. Eine Ausnahmeliste ohne Gruende wird mit der Zeit
   zum Muellplatz fuer alles, was nicht durchgeht. */
const AUSNAHMEN = [
  {
    /* ⭐ Artikel اَلْ direkt vor einem Hamzat al-waṣl: الانفِطَار, الانشِقَاق.
       Das لام trägt dort im Mushaf-Druck kein Zeichen — die beiden Alif
       stoßen unmittelbar aufeinander, und der Artikel wird mit dem folgenden
       Wort zusammengezogen.

       ⛔ BELEGT, NICHT ANGENOMMEN (07.09.2026, auf Elias' Ansage „vergleiche
       mehrere und ich bin mir sicher du wirst sicherlich aufs richtige
       treffen"). Vier Quellen:

         alquran.cloud, Ausgabe quran-simple ..... سُورَةُ الانشِقَاقِ
         alquran.cloud, Ausgabe quran-uthmani .... سُورَةُ الانشِقَاقِ
         alquran.cloud, Surenliste ............... سُورَةُ الانفِطَارِ
         Elias' surah-data.js .................... الانشِقَاق · الانفِطَار

       Alle vier schreiben das لام ohne Zeichen — Zeichen für Zeichen gleich.
       Der Befund war also die übliche Schreibung, kein Mangel.

       ⚠️ ENG GEFASST: nur das لام des Artikels, und nur wenn unmittelbar ein
       Alif folgt. Wörter, die den Artikel MIT Sukūn schreiben (الْاِمْتِثَالُ
       in seinem eigenen Bestand), werden weiter geprüft — dort steht ein
       Zeichen, das dieses Muster gar nicht erreicht.

       ⚠️ Bei denselben vier Suren waren 58 und 60 SEHR WOHL Lücken und sind
       am 07.09.2026 gefüllt worden: الْمُجَادِلَة (Kasra — die streitende
       Frau, ar.wikipedia nennt sie „أظهر") und الْمُمْتَحَنَة (Fatḥa — nach
       Ibn Ḥajar die bekannte Schreibweise). Ein Muster, das auch diese zwei
       verschluckt hätte, wäre zu breit gewesen. */
    name: 'لام des Artikels vor Hamzat al-wasl (Mushaf-Schreibung, belegt)',
    /* ⛔ BEIDE Stellen: das لام (Position 1) UND das Hamzat al-wasl des
       Wortes dahinter (Position 2). Die erste Fassung deckte nur das لام ab,
       woraufhin der Pruefer eine Stelle weiterrueckte und dasselbe Wort
       erneut meldete — in allen vier Quellen tragen beide kein Zeichen. */
    trifft: (wort, i) => (i === 1 || i === 2)
      && wort[0] === 'ا' && wort[1] === 'ل' && wort[2] === 'ا'
  },
  {
    /* ⭐ أَيْضاً im ABZUG — die App zeigt es korrigiert.
     *
     * Elias am 07.09.2026, nachdem beide Schreibungen gegenübergestellt waren:
     *
     *   „du kannst auch statt tanween fatha auf dem alif es aufs dad packen,
     *    sieht sogar sicherlich besser aus"
     *
     * Umgesetzt in `SCHREIBWEISEN` (data/eselsbruecken.js), angewandt von
     * `schreibweisenErsetzen()` in js/buecher.js. Die App zeigt seitdem
     * أَيْضًا — Tanwīn auf dem ض, wie bei جِدًّا und شُكْرًا.
     *
     * ⛔ DIESER PRÜFER MISST ABER DIE DATEIEN, nicht die App. In
     * `data/vokabeln-eigene.js` steht weiter die alte Schreibung, und dort
     * darf sie auch stehen bleiben: die Datei wird bei jedem
     * `hole-vokabeln.mjs` neu geschrieben, eine Korrektur wäre spurlos weg.
     * Ohne diese Ausnahme meldete der Lauf also eine Stelle, die in der App
     * längst richtig ist. [[pruefserver_ist_nicht_die_app]]
     *
     * ⚠️ ENG: nur der Konsonant unmittelbar vor einem abschließenden اً.
     * شُكْرًا und جِدًّا (Tanwīn VOR dem Alif) erreichen dieses Muster nicht
     * und werden weiter geprüft. */
    name: 'أَيْضاً im Abzug — die App korrigiert es zu أَيْضًا (Elias 07.09.2026)',
    trifft: (wort, i) => wort[i + 1] === 'ا'
      && wort[i + 2] === 'ً'
      && i + 3 === wort.length
  },
  {
    /* Das Alif von اَلْ traegt im Buchdruck oft kein Zeichen: الْبَيْتُ statt
       اَلْبَيْتُ. Beide Schreibweisen kommen in Elias' Material vor, und der
       Madina-Schluessel selbst ist darin nicht einheitlich. Das ist deshalb
       KEINE Luecke, die man ihm melden darf - es waere Rauschen ueber hunderte
       Woerter. */
    name: 'Alif des Artikels اَلْ ohne Fatha',
    trifft: (wort, i) => i === 0 && wort[0] === 'ا' && wort[1] === 'ل'
  },
  {
    /* ⭐ Dasselbe Alif HINTER einer einbuchstabigen Präposition oder Konjunktion
       (25.09.2026): بِالْحَافِلَةِ, كَالْ…, فَالْ… — Hamzat al-wasl, beim Lesen
       stumm, trägt kein Zeichen. Gefunden an seinem Buchsatz „Nein, ich fahre
       mit dem Bus" (Bayna Yadayk 1, S. 82); vorher galt nur das Alif am
       Wortanfang als Artikel. */
    name: 'Alif des Artikels hinter بِ/وَ/فَ/كَ ohne Zeichen',
    trifft: (wort, i) => i === 2 && /[بوفك]/.test(wort[0]) && /[َِ]/.test(wort[1])
      && wort[2] === 'ا' && wort[3] === 'ل'
  },
  {
    /* ⭐ Das لام des Artikels vor einem SONNENBUCHSTABEN traegt richtigerweise
       kein Zeichen - es wird nicht gesprochen, der folgende Buchstabe bekommt
       stattdessen eine Schadda: الشَّمْس, السَّمَاء, الطَّبِيب.

       Das ist genau die Regel `schams-qamar-01` aus Elias' Unterricht (Folge
       02/03) und damit korrekte Schreibung, keine Luecke.

       ⚠️ Diese Ausnahme ist beim ERSTEN Lauf dieses Skripts entstanden: es
       meldete 69 Befunde, und alle 69 waren dieser Fall. Ohne die Ausnahme
       haette Elias eine Liste mit 69 Nicht-Problemen bekommen - und beim
       naechsten Mal dem Skript nicht mehr geglaubt. Ein Pruefer, der
       Fehlalarme liefert, ist schlimmer als keiner. */
    name: 'لام des Artikels vor Sonnenbuchstabe (richtig so)',
    trifft: (wort, i) => {
      /* Das لام des Artikels steht nicht immer an Stelle 1. Bei angeschriebenem
         لِ verschmelzen لِ und اَلْ zu لِلـ (`lil-verschmelzung-01`), dann sitzt
         es an Stelle 2: لِلتَّاجِرِ. Beim ersten Bau war nur Stelle 1 geprueft,
         und لِلتَّاجِرِ und لِلطَّبِيبِ standen faelschlich in der Fehlerliste. */
      if (wort[i] !== 'ل') return false;
      const davor = wort.slice(0, i).replace(new RegExp(`[${'ًٌٍَُِّْٰ'}]`, 'g'), '');
      /* ⭐ 06.12.2026: auch hinter angeschriebenem وَ/فَ/بِ/كَ (وَالشَّايُ, Dualkarte 45806#du) —
         das Alif davor deckt schon „Alif des Artikels hinter بِ/وَ/فَ/كَ ohne Zeichen“ ab, nur das
         Lam stand bis dahin als Lücke in der Liste. */
      if (davor !== 'ا' && davor !== 'ل' && davor !== 'لل' && davor !== ''
          && !/^[وفبك]ا$/.test(davor)) return false;
      /* Naechster Buchstabe nach dem Lam - traegt er eine Schadda? */
      let j = i + 1;
      while (j < wort.length && (HARAKA.test(wort[j]) || wort[j] === SCHADDA)) j++;
      let k = j + 1;
      while (k < wort.length && (HARAKA.test(wort[k]) || wort[k] === SCHADDA)){
        if (wort[k] === SCHADDA) return true;
        k++;
      }
      return false;
    }
  },
  {
    /* لَفْظُ الْجَلَالَةِ - der Gottesname اللّٰه hat eine eigene, feststehende
       Schreibung: das erste لام traegt kein Zeichen, das zweite eine Schadda
       mit dem kleinen Alif darueber. Die App hat dazu eine eigene Regel
       (`lafz-al-jalala-01`). Das ist keine Luecke und darf nicht "korrigiert"
       werden - an einem Gottesnamen wird nicht herumgebastelt. */
    name: 'Gottesname اللّٰه (eigene Schreibung)',
    trifft: (wort) => /^(وَ|فَ|بِ|لِ|تَ)?ال[لّ]/.test(wort) && /لل/.test(wort.replace(/[ًٌٍَُِّْٰ]/g, ''))
  },
  {
    /* ⛔⛔ HAMZAT AL-WASL MITTEN IM SATZ — stumm, richtig so (17.09.2026).
       Elias hat die Taschkīl-Fragen am 16.09.2026 übergeben („ja" auf „Meintest
       du die auch?"). Nachgesehen statt geraten, in dieser Reihenfolge:

         sein Buch, S. 42 (PDF 55, 500 dpi):  اِسْمُ التاجرِ … وٱسْمُ الطبيب
         sein Buch, S. 63 (PDF 84, 600 dpi):  ما ٱسْمُكِ ؟
         sein Lehrer (hamzatul-wasl-01, Folge 02): „Bleibst du bei ihm stehen,
           liest du es wie ein ganz normales Alif. Liest du weiter, überspringst du es."
         ar.wikipedia „همزة الوصل": „تكتب ٱ أو أَلِفًا بلا همزة، وتثبت لفظًا في حال
           الابتداء، أما في حال الوصل فإنها تسقط"

       Das Buch setzt die Kasra also genau dort, wo man das Wort ANFÄNGT, und
       die Wasla dort, wo man weiterliest. Von den zehn Befunden am 16.09. standen
       sieben mitten im Satz (مَا اسْمُكِ، أَخٌ اسْمُهُ، هَذِهِ امْرَأَةٌ …) — dort
       wäre eine Kasra falsch, nicht fehlend.
       ⚠️ ENG: nur die Nomen, die ar.wikipedia als Hamzat-al-wasl-Nomen aufzählt
       (اسم، است، ابن، ابنة، اثنان، اثنتان، امرؤ، امرأة، ايمن/ايم), erkannt am
       Anfang des Schriftbilds. Ein Hamzat al-qaṭʿ, dem das Hamza-Zeichen fehlt
       (انْسَان statt إِنْسَان), soll weiter auffallen — auch mitten im Satz. */
    name: 'Hamzat al-wasl mitten im Satz (beim Weiterlesen stumm, richtig so)',
    keineFrage: true,
    trifft: (wort, i, eintrag, kontext) => i === 0 && wort[0] === 'ا'
      && !!kontext && kontext.satzanfang === false && istWaslNomen(wort),
    nurMelden: true
  },
  {
    /* ⭐ Hamzat al-wasl HINTER dem Artikel, dessen Lam die Kasra trägt:
       الِامْتِثَالُ, الِامْتِحَانِ. Nach اَلْ wird immer weitergelesen, das Alif
       fällt weg, und die Kasra auf dem Lam trägt den Übergang (li-mtiḥān).
       Genau so steht es im Koran 49:11 (`node werkzeuge/vers.mjs 49:11`):
       بِئْسَ ٱلِٱسْمُ ٱلْفُسُوقُ — Kasra auf dem Lam, das zweite Alif ohne Kasra.
       ⚠️ Nur wenn die Kasra WIRKLICH auf dem Lam steht; الاِمْتِحَانُ (Kasra
       auf dem Alif) erreicht dieses Muster gar nicht, weil das Alif dort ein
       Zeichen trägt. */
    name: 'Hamzat al-wasl hinter dem Artikel mit Kasra (الِامْتِحَانُ, stumm, richtig so)',
    keineFrage: true,
    trifft: (wort, i) => wort[i] === 'ا'
      && /^(?:(?:[\u0648\u0641\u0628\u0643\u0644][\u064E\u0650]?)?\u0627\u0644\u0650|\u0644\u0650\u0644\u0650)$/.test(wort.slice(0, i)),
      /* \u2B50 06.12.2026: dazu \u0644\u0650\u0644\u0650 \u2014 \u0644\u0650 + \u0627\u0644\u0650\u0640 verschmilzt zu \u0644\u0650\u0644\u0650 (lil-verschmelzung-01), das Alif
         des Artikels f\u00E4llt dabei weg: \u0644\u0650\u0644\u0650\u0627\u0633\u0652\u0645\u0650 (Dualkarte 50428#du). Dieselbe Kasra auf dem Lam. */
    nurMelden: true
  },
  {
    /* Hamzat al-wasl in اِبْنٌ, اِسْمٌ, اِسْتَمَعَ: der Abzug laesst die Kasra
       teils weg. ⚠️ Elias hat am 29.07.2026 fuer اِبْنٌ ausdruecklich MIT Kasra
       entschieden, diese Ausnahme gilt deshalb NICHT generell - sie ist hier
       nur eingetragen, damit die Meldung als eigene Gruppe erscheint statt in
       der Hauptliste unterzugehen. Siehe `nurMelden`.
       ⭐ Seit dem 17.09.2026 heißt die Gruppe „am Satzanfang": mitten im Satz
       ist die fehlende Kasra richtig (Ausnahme darüber). Was hier steht, BEGINNT
       einen Satz oder steht allein — dort druckt sein Buch die Kasra (S. 42). */
    name: 'Hamzat al-wasl am Satzanfang ohne Kasra',
    trifft: (wort, i) => i === 0 && wort[0] === 'ا' && wort[1] !== 'ل',
    nurMelden: true
  },
  {
    name: 'Alif al-fariqa nach der Verbendung ـُوا (stumm, richtig so)',
    keineFrage: true,   /* kein Mangel - zaehlt nicht als Frage an Elias */
    /* ⭐ Am 24.08.2026 dazu, als ذَهَبُوا aus Folge 18 gemeldet wurde. Das
       Alif hinter der Pluralendung ـُوا wird nie gesprochen und traegt nie
       ein Zeichen — genau wie das Alif nach Tanwin Fath eine Ausnahme
       darueber. Es haette sonst bei JEDER Pluralform eines Verbs gemeldet
       werden muessen: ذَهَبُوا, كَتَبُوا, قَالُوا.
       [[allgemeine_regel_statt_listeneintrag]]

       ⚠️ Eng gefasst: nur ا ganz am Ende, direkt hinter و, und davor muss
       eine Damma stehen. Ohne die Damma-Bedingung traefe es auch أُولَئِكَ
       und jedes Nomen auf ـوا. */
    trifft: (wort, i) => {
      if (wort[i] !== String.fromCharCode(0x627)) return false;   /* ا */
      if (i !== wort.length - 1) return false;
      if (wort.charCodeAt(i - 1) !== 0x648) return false;         /* و davor */
      /* Vor dem و muss die Damma stehen — sie macht die Pluralendung aus. */
      for (let j = i - 2; j >= 0; j--){
        const c = wort.charCodeAt(j);
        if (c === 0x64F) return true;                 /* ُ gefunden */
        if (c >= 0x64B && c <= 0x652) continue;       /* andere Haraka/Schadda */
        if (c === 0x670) continue;                    /* Dolch-Alif */
        return false;
      }
      return false;
    }
  },
  {
    /* ⭐ Das Alif nach einem Tanwin Fath ist STUMM (Alif at-tanwin): شُكْرًا,
       جَزِيلًا, جِدًّا. Es wird nicht gesprochen und traegt deshalb weder Haraka
       noch Sukun - "Endung fehlt" ist dort keine Luecke, sondern die Regel.

       Gefunden am 20.08.2026, als data/beispielsaetze.js zum ersten Mal
       mitgeprueft wurde: von 432 Woertern dieser Quelle tragen 4 ein Tanwin
       Fath, und 3 davon standen als "Endung fehlt" in der Liste.

       ⛔ Ein Wort zur Schreibung, weil es KEINE Fehlerfrage ist, sondern eine
       Konventionsfrage - und die beiden Konventionen stehen in diesem Repo
       nebeneinander (gemessen am 20.08.2026):

         data/beispielsaetze.js   ـًا  (Tanwin VOR dem Alif)   2 Woerter
         vocab-data.js            ـاً  (Tanwin AUF dem Alif)   1 Wort (أَيْضاً)
         lehrbuch-saetze.js       gar kein Tanwin Fath          0 von 193

       Beide sind uebliche Schreibungen. Diese Ausnahme deckt nur die erste ab;
       bei der zweiten steht der KONSONANT ohne Zeichen (ض in أَيْضاً), und das
       ist eine echte Luecke, die weiter gemeldet wird.

       ⚠️ Deshalb nurMelden: der Fall bekommt einen eigenen Namen statt unter
       "Endung fehlt" zu stehen - er verschwindet aber nicht. Eine Ausnahme,
       die einen Befund still schluckt, macht den Pruefer blind.
       [[pruefwerkzeug_mit_eingebauter_antwort]] */
    name: 'Alif at-tanwin nach Tanwin Fath (stumm, richtig so)',
    keineFrage: true,   /* kein Mangel - zaehlt nicht als Frage an Elias */
    /* ⚠️ Zwischen Tanwin und Alif kann eine Schadda stehen: جِدًّا ist
       064b 0651 0627, also Tanwin, Schadda, Alif. Eine Bedingung, die nur
       wort[i-1] ansieht, greift dort NICHT — genau so ist die erste Fassung
       dieser Ausnahme an جِدًّا vorbeigelaufen, waehrend شُكْرًا sie traf.
       Gleiches Schriftbild, andere Codepoints.
       [[zeichenklasse_nie_sichtbar_kopieren]]

       ⭐ Nachgemessen, bevor ich die Reihenfolge fuer falsch hielt: der GANZE
       Bestand schreibt Haraka VOR Schadda — 278 Mal gegen 0 (lehrbuch-saetze
       34, vocab-data 156, beispielsaetze 88). Die Reihenfolge in جِدًّا ist
       also die hiesige Konvention und kein Tippfehler. */
    trifft: (wort, i) => {
      if (wort[i] !== String.fromCharCode(0x627)) return false;   /* ا */
      if (i !== wort.length - 1) return false;
      for (let j = i - 1; j >= 0; j--){
        const c = wort.charCodeAt(j);
        if (c === 0x64B) return true;                 /* ً gefunden */
        if (c >= 0x64C && c <= 0x652) continue;       /* andere Haraka/Schadda */
        if (c === 0x670) continue;                    /* Dolch-Alif */
        return false;                                 /* Konsonant: Schluss */
      }
      return false;
    },
    nurMelden: true
  },
  {
    /* ⭐ Ein Fachbegriff wird in der ZITIERFORM genannt, also ohne Endung:
       مُضَاف, نَعْت, ظَرْف, شَكْل, مَجْرُور. „Endung fehlt" ist dort kein
       Mangel, sondern die uebliche Nennform — genau die, in der Elias' Lehrer
       sie ausspricht.

       ⛔ Nicht geraten, sondern im eigenen Bestand nachgeschlagen
       (20.08.2026, ueber vocab-data.js, grammar-data.js und die Buchdateien):

         مُضَاف    6×  neben مُضَافٌ 2×
         نَعْت     5×  neben نَعْتٌ  2×
         ظَرْف     3×  neben ظَرْفٌ  2×
         مَرْفُوع  1×  neben مَرْفُوعٌ 1×
         شَكْل     1×  neben شَكْلٌ  2×

       Beide Formen stehen also nebeneinander im Material. Die endungslose ist
       damit belegt und keine Nachlaessigkeit. [[zitierform_ist_nicht_satzkontext]]

       ⚠️ Die Ausnahme haengt an der HERKUNFT, nicht am Wort: nur Eintraege
       aus data/fachbegriffe.js (`gram-`-Kennung). Dasselbe Wort in einem SATZ
       braucht seine Endung weiter, und dort wird sie weiter gemeldet.

       ⛔ Sie deckt AUSDRUECKLICH NICHT die Faelle „Haraka fehlt" ab — إِضافة,
       تاء, مَرْبُوطة, مَقْصورة haben eine Luecke MITTEN im Wort, und das ist
       keine Nennform, sondern eine echte Luecke. Die bleiben in der
       Hauptliste. */
    /* ⛔⛔ SEIT DEM 16.09.2026 NICHT MEHR „richtig so". Elias um 18:53:56 auf
       „Sollen Fachbegriffe mit Endung stehen, also حَرْفُ جَرٍّ statt حَرْف جَرّ,
       so wie auf deiner Regelkarte?": „ja". Die 15 Karten, deren Form MIT
       Endung in seinem Material steht, tragen sie seitdem (data/fachbegriffe.js).
       Was hier noch auftaucht, hat KEINEN Beleg für die Endung — keine Frage an
       Elias (er hat entschieden), sondern eine offene Belegsuche für die Wartung.
       ⚠️ Die Ausnahme bleibt deshalb bestehen, nur ihr Name sagt jetzt die
       Wahrheit: vorher stand hier „(ohne Endung, richtig so)". */
    name: 'Fachbegriff noch ohne Endung — Endung gewünscht (16.09.2026), Beleg fehlt',
    /* ⛔⛔ SEIT DEM 23.09.2026 KEIN „[kein Mangel]" MEHR. Hier stand
       `keineFrage: true` („keine Frage an Elias — er hat entschieden, der Beleg
       fehlt"), und genau das Etikett machte die Belegsuche unmöglich:
       werkzeuge/fachbegriffe-nachschlagen.mjs liest nur Gruppen OHNE
       „[kein Mangel]" (dort Z. ~397) und meldete deshalb „0 offene Wörter" —
       die „offene Belegsuche für die Wartung" hatte keinen Weg in die Wartung.
       Und die Warteseite zählte die Gruppe ebenfalls nicht mit. Gefunden über
       den Befund eines Helfers (Block 02:50, C2). [[werkzeug_ohne_aufrufer]] */
    /* ⚠️ „letzter Buchstabe" heißt: danach kommen nur noch Zeichen, kein
       Buchstabe. Hier stand `i === wort.length - 1` — das traf nur, wenn der
       letzte Buchstabe GAR KEIN Zeichen trägt. Bei مَدّ (gram-madd, 11.09.2026)
       steht hinter dem د eine Shadda, und die Nennform landete unter „Endung
       fehlt", obwohl sie genauso belegt ist wie مُضَاف. */
    trifft: (wort, i, eintrag) =>
      !!eintrag && typeof eintrag.id === 'string'
      && eintrag.id.indexOf('gram-') === 0
      && wort.slice(i + 1).replace(/[ً-ْٰ]/g, '') === '',
    nurMelden: true
  }
];

/* ---------- Woerter aus einem Feld holen ---------- */
function woerterAus(text){
  return String(text || '')
    .split(/[\s.،؟!«»:؛/]+/)
    .map(w => w.replace(new RegExp(TATWEEL, 'g'), '').trim())
    .filter(w => KONSONANT.test(w));
}

/* Dieselben Woerter, dazu: BEGINNT das Wort einen Satz? (17.09.2026)
   Wahr fuer das erste Wort eines Feldes und fuer jedes Wort hinter einem
   Satzzeichen, an dem man stehenbleibt (. ؟ ! ? : ؛). Das Komma zaehlt nicht —
   dort liest man weiter. Gebraucht fuer die Hamzat al-wasl: am Satzanfang
   druckt sein Buch die Kasra, mitten im Satz nicht (siehe AUSNAHMEN).
   ⚠️ Dieselbe Zerlegung und derselbe Filter wie woerterAus() — die Zaehlung
   der geprueften Woerter darf sich dadurch nicht aendern. */
function woerterMitSatzanfang(text){
  const aus = [];
  let anfang = true;
  for (const teil of String(text || '').split(/([\s.،؟!«»:؛/]+)/)){
    if (/^[\s.،؟!«»:؛/]+$/.test(teil)){
      if (/[.؟!?:؛]/.test(teil)) anfang = true;
      continue;
    }
    const wort = teil.replace(new RegExp(TATWEEL, 'g'), '').trim();
    if (!KONSONANT.test(wort)) continue;
    aus.push({ wort, satzanfang: anfang });
    anfang = false;
  }
  return aus;
}

/* Die Nomen mit Hamzat al-wasl, wie ar.wikipedia „همزة الوصل" sie aufzaehlt:
   اسم، است، ابن، ابنة، اثنان، اثنتان، امرؤ، امرأة، ايمن الله، ايم الله —
   verglichen am Anfang des Schriftbilds, also auch mit Endung (اسْمُهُ, ابْنَتِي). */
function istWaslNomen(wort){
  const skelett = String(wort || '').normalize('NFC').replace(/[\u064B-\u0652\u0670]/g, '');
  return /^(اسم|است|ابن|اثن|امرأ|امرؤ|ايم)/.test(skelett);
}

/* Fehlt an Stelle i eine Haraka? Gibt null zurueck, wenn alles in Ordnung ist,
   sonst einen Grund im Klartext. */
function luecke(wort, i){
  const c = wort[i];
  if (!KONSONANT.test(c)) return null;
  if (OHNE_HARAKA.has(c)) return null;

  /* Was folgt? Schadda und Haraka duerfen in beliebiger Reihenfolge stehen. */
  let j = i + 1, hatHaraka = false, hatSchadda = false;
  while (j < wort.length && (HARAKA.test(wort[j]) || wort[j] === SCHADDA)){
    if (wort[j] === SCHADDA) hatSchadda = true; else hatHaraka = true;
    j++;
  }
  if (hatHaraka) return null;

  /* Langer Vokal: ا و ي nach der passenden Haraka am Buchstaben davor.
     ⛔ NICHT mit Schadda und nicht ي vor ا (seit v632). يّ/وّ ist ein doppelter
     Konsonant und braucht einen eigenen Vokal (كُرْسِيٌّ, عَدُوٌّ), und ي nach
     Kasra vor ا ist Konsonant (قِيَامَةٌ) — beides wie in der strengen
     Namensrunde (nameLuecke). Bis v631 galt يّ nach Kasra als langer Vokal, und
     die Zeile `if (hatSchadda) return null;` liess JEDES يّ/وّ ohne Vokal durch
     (ihr Kommentar sprach von „Sukun auf dem Traeger" — ein Sukun ist aber eine
     Haraka und kommt hier gar nicht an). Gemessen vor der Aenderung (Helfer E,
     29.09.2026): im normalen Lauf 0 neue Befunde, mit --buecher hoechstens 26
     neue „Endung fehlt" in den Buchabzuegen (by-4 20, madina-3 2, quran 4). */
  const erwartet = VOKALTRAEGER[c];
  if (erwartet && !hatSchadda){
    /* Was steht am vorigen Konsonanten? */
    let k = i - 1;
    while (k >= 0 && (HARAKA.test(wort[k]) || wort[k] === SCHADDA)) k--;
    const davor = wort.slice(k + 1, i);
    if (davor.includes(erwartet) && !(c === 'ي' && wort[j] === 'ا')) return null;
  }

  /* Letzter Buchstabe ohne Endung: bei einem Satz ist das die fehlende
     Kasusendung, die `pruefe-saetze.js` schon behandelt - hier trotzdem
     melden, aber als eigene Gruppe. */
  const istLetzter = j >= wort.length;
  return istLetzter ? 'Endung fehlt' : 'Haraka fehlt';
}

/* ---------- Datendateien laden ---------- */
let VOCAB_DATA = null, LEHRBUCH_SAETZE = null, SURAH_DATA = null,
    GRAMMAR_RULES = null;
try {
  let code = '';
  for (const f of ['vocab-data.js', 'lehrbuch-saetze.js', 'surah-data.js',
                   'grammar-data.js'])
    code += fs.readFileSync(path.join(DIR, f), 'utf8') + '\n';
  code += 'globalThis.__D = { VOCAB_DATA, LEHRBUCH_SAETZE, SURAH_DATA, GRAMMAR_RULES };';
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  ({ VOCAB_DATA, LEHRBUCH_SAETZE, SURAH_DATA, GRAMMAR_RULES } = ctx.__D);
} catch (e) {
  console.error('Datendateien nicht ausfuehrbar: ' + e.message);
  process.exit(1);
}

/* `quran.ar` ist AUSGENOMMEN: Uthmani folgt eigenen Schreibregeln (ٱ, kleine
   Zeichen, Rezitationsmarken) und ist keine Vorlage fuer Elias' Schreibung. */
const FELDER = ['ar', 'sg', 'pl', 'femSg', 'femPl', 'sentAr'];

const befunde = [];
let woerterGeprueft = 0;

function pruefeEintrag(eintrag, quelle, ziel = befunde){
  let gezaehlt = 0;
  FELDER.forEach(feld => {
    const wert = eintrag[feld];
    if (typeof wert !== 'string' || !wert.trim()) return;
    woerterMitSatzanfang(wert).forEach(({ wort, satzanfang }) => {
      gezaehlt++;
      for (let i = 0; i < wort.length; i++){
        const grund = luecke(wort, i);
        if (!grund) continue;
        /* ⚠️ Dritter Parameter seit dem 20.08.2026: manche Ausnahmen haengen
           nicht am Wort, sondern am EINTRAG (siehe „Zitierform eines
           Fachbegriffs"). Die aelteren vier ignorieren ihn.
           Vierter seit dem 17.09.2026: steht das Wort am Satzanfang? */
        const ausnahme = AUSNAHMEN.find(a => a.trifft(wort, i, eintrag, { satzanfang, feld }));
        if (ausnahme && !ausnahme.nurMelden) continue;
        ziel.push({
          quelle, id: eintrag.id, feld, wort,
          stelle: i, zeichen: wort[i], grund,
          gruppe: ausnahme ? ausnahme.name : grund
        });
        break;                      // ein Befund je Wort reicht
      }
    });
  });
  return gezaehlt;
}

/* ⭐ WAS DIE APP ZEIGT, NICHT NUR WAS IN DER DATEI STEHT (17.09.2026).
   Seine eigenen Vokabeln kommen aus dem arabicroots-Abzug und aus seinem Gerät;
   beide werden neu geschrieben, eine Korrektur dort wäre weg. Deshalb korrigiert
   die App sie beim Start über SCHREIBWEISEN (data/eselsbruecken.js,
   schreibweisenErsetzen() in js/buecher.js). Dieser Prüfer las nur die Datei und
   hätte jede solche Korrektur weiter als Lücke gemeldet — für أَيْضاً stand
   dafür eine eigene Ausnahme oben, die ein zweites Wort nicht mehr kennt.
   ⛔ Die Funktion wird aus js/buecher.js GESCHNITTEN, nicht nachgebaut.
   Angewandt auf die Quellen, die die App damit korrigiert: vocab-data.js,
   vokabeln-eigene.js, eigene-woerter.json. [[pruefserver_ist_nicht_die_app]] */
const wieInDerApp = (() => {
  try {
    const SCHREIBWEISEN = (new Function(fs.readFileSync(path.join(DIR, 'data', 'eselsbruecken.js'), 'utf8')
      + '\n;return typeof SCHREIBWEISEN !== "undefined" ? SCHREIBWEISEN : {};'))();
    const bj = fs.readFileSync(path.join(DIR, 'js', 'buecher.js'), 'utf8');
    const auf = bj.indexOf('function schreibweisenErsetzen(');
    const zu = auf < 0 ? -1 : bj.indexOf('\n}', auf);
    if (auf < 0 || zu < 0) throw new Error('schreibweisenErsetzen() nicht in js/buecher.js');
    const ersetze = new Function('VOCAB_DATA', 'SCHREIBWEISEN', bj.slice(auf, zu + 2) + '\nreturn schreibweisenErsetzen();');
    return (w) => {
      if (!w || !SCHREIBWEISEN[String(w.id)]) return w;
      const kopie = Object.assign({}, w);
      ersetze([kopie], SCHREIBWEISEN);
      return kopie;
    };
  } catch (e) {
    console.log('  ⚠️ SCHREIBWEISEN nicht anwendbar (' + e.message + ') — was die App korrigiert, zählt hier als Lücke.');
    return (w) => w;
  }
})();

VOCAB_DATA.forEach(w => { woerterGeprueft += pruefeEintrag(wieInDerApp(w), 'vocab-data.js'); });
(LEHRBUCH_SAETZE || []).forEach(s => { woerterGeprueft += pruefeEintrag(s, 'lehrbuch-saetze.js'); });

/* ⛔⛔ DIE DRITTE SATZQUELLE — data/beispielsaetze.js.
   Am 20.08.2026 nachgezaehlt: 148 Saetze stehen dort und NIRGENDS sonst.
   Keiner davon war je auf Taschkil geprueft.

   ⭐ Und das ausgerechnet bei der Quelle, wo ein Fehler am wahrscheinlichsten
   ist: die 148 Saetze sind von MIR verfasst, nicht aus dem Lehrwerk
   abgeschrieben. lehrbuch-saetze.js traegt den Wortlaut des Buches, vocab-data.js
   den arabicroots-Abzug — beide sind gegengelesen. Diese hier nicht.

   ⚠️ Die 14 selbst angelegten Woerter helfen hier nicht aus: in
   data/eigene-woerter.json hat KEINES ein sentAr (gemessen: 0 von 14). Ihre
   Saetze stehen ausschliesslich hier. Der Block weiter unten prueft also ihre
   Wortfelder, nicht ihre Saetze.

   Derselbe Mangel steckte in pruefe-markierungen.js (Commit 937b1e3, dort
   33,2 % aller Markierungen blind). Zwei Werkzeuge, ein Loch, verschiedene
   Dateinamen. [[entscheidung_gilt_fuer_das_zweite_werkzeug]] [[dritte_satzquelle]] */
let beispielAnzahl = 0;
try {
  const bs = path.join(DIR, 'data', 'beispielsaetze.js');
  if (fs.existsSync(bs)){
    const { BEISPIELSAETZE } =
      (new Function(fs.readFileSync(bs, 'utf8') + ';return {BEISPIELSAETZE};'))();
    for (const k of Object.keys(BEISPIELSAETZE || {})){
      const s = BEISPIELSAETZE[k];
      if (!s || !s.sentAr) continue;
      woerterGeprueft += pruefeEintrag({ id: k, sentAr: s.sentAr },
                                       'data/beispielsaetze.js');
      beispielAnzahl++;
    }
  } else {
    console.log('  ⚠️ data/beispielsaetze.js fehlt — 148 verfasste Saetze sind');
    console.log('     damit UNGEPRUEFT. Ein gruener Lauf sieht genauso aus.');
  }
} catch (e) {
  console.log('  ⚠️ data/beispielsaetze.js nicht lesbar: ' + e.message);
  console.log('     Die verfassten Saetze sind damit UNGEPRUEFT.');
}

/* ⛔⛔ DIE VIERTE QUELLE — data/fachbegriffe.js, der Fachbegriff-Weg.
   Am 20.08.2026 nachgezaehlt: 15 Fachbegriffe, **0 davon** stehen in
   vocab-data.js. Alle 21 arabischen Felder waren ungeprueft.

   ⛔ Und das ist der peinliche Teil: der Block direkt darueber ist am selben
   Tag entstanden, eine Stunde vorher. Ich habe dort die DRITTE Quelle
   nachgetragen und die vierte liegen lassen — obwohl ich sie im
   Schwesterwerkzeug pruefe-markierungen.js im selben Zug beide ergaenzt
   hatte. Sechster Fall derselben Klasse an einem Tag.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]]

   ⭐ Sie gehoeren hierher, weil sie in der App echte Karteikarten sind:
   js/kern.js schiebt sie in VOCAB_DATA, und ihre Vokalisierung stammt aus
   dem Unterricht bzw. von mir — also aus derselben Ecke wie die verfassten
   Saetze, nicht aus einem gegengelesenen Abzug. */
let fachAnzahl = 0;
/* ⛔ Seit dem 23.09.2026 nur die BESTELLTEN (FACHBEGRIFF_AUFTRAG). Elias:
   „ich hattte spezifisch darum gebeten akkusativ, genitiv und nominativ und
   vielleicht noch eine hand voll weitere zu haben aber nicht solceh dinge."
   Ein ruhender Begriff ist keine Karte mehr — eine Taschkīl-Frage dazu wäre
   eine Frage zu einem Wort, das er gerade abbestellt hat. Bestellt er ihn
   wieder, wird er hier von selbst wieder geprüft. */
let fachRuhend = 0;
try {
  const fb = path.join(DIR, 'data', 'fachbegriffe.js');
  if (fs.existsSync(fb)){
    const { FACHBEGRIFF_VOKABELN, FACHBEGRIFF_AUFTRAG } =
      (new Function(fs.readFileSync(fb, 'utf8') + ';return {FACHBEGRIFF_VOKABELN, FACHBEGRIFF_AUFTRAG: (typeof FACHBEGRIFF_AUFTRAG !== "undefined") ? FACHBEGRIFF_AUFTRAG : null};'))();
    for (const w of (FACHBEGRIFF_VOKABELN || [])){
      if (!w) continue;
      if (FACHBEGRIFF_AUFTRAG && !Object.prototype.hasOwnProperty.call(FACHBEGRIFF_AUFTRAG, String(w.id))){ fachRuhend++; continue; }
      woerterGeprueft += pruefeEintrag(w, 'data/fachbegriffe.js');
      fachAnzahl++;
    }
    if (fachRuhend) console.log('  ℹ ' + fachRuhend + ' ruhende Fachbegriffe nicht geprüft (nicht bestellt, keine Karte — FACHBEGRIFF_AUFTRAG).');
  } else {
    console.log('  ⚠️ data/fachbegriffe.js fehlt — 15 Fachbegriffe sind UNGEPRUEFT.');
  }
} catch (e) {
  console.log('  ⚠️ data/fachbegriffe.js nicht lesbar: ' + e.message);
  console.log('     Die Fachbegriffe sind damit UNGEPRUEFT.');
}

/* ⭐ DIE FÜNFTE QUELLE — data/kalender.js, die Kalenderkarten (Weg 6, 23.10.2026).
   Wie die Fachbegriffe echte Karteikarten: js/kern.js schiebt sie in VOCAB_DATA. Ihr
   Arabisch stammt aus den Beugungstabellen von en.wiktionary, nicht aus einem
   gegengelesenen Abzug — also aus derselben Ecke wie die Fachbegriffe. Ihre Sätze stehen
   in data/beispielsaetze.js und laufen oben schon mit. */
try {
  const kd = path.join(DIR, 'data', 'kalender.js');
  if (fs.existsSync(kd)){
    const { KALENDER_VOKABELN } = (new Function(fs.readFileSync(kd, 'utf8') + ';return {KALENDER_VOKABELN};'))();
    for (const w of (KALENDER_VOKABELN || [])){
      if (w) woerterGeprueft += pruefeEintrag(w, 'data/kalender.js');
    }
  } else {
    console.log('  ⚠️ data/kalender.js fehlt — die 17 Kalenderkarten sind UNGEPRUEFT.');
  }
} catch (e) {
  console.log('  ⚠️ data/kalender.js nicht lesbar: ' + e.message);
  console.log('     Die Kalenderkarten sind damit UNGEPRUEFT.');
}

/* Surentitel, seit 04.08.2026 (Elias' Punkt 5). Geprueft wird NUR
   `arTaschkil` - das Feld `ar` daneben ist absichtlich unvokalisiert, es ist
   der Suchname und die Rueckfallebene. Deshalb eine eigene Runde mit eigenem
   Feld statt surah-data.js in FELDER aufzunehmen: sonst meldete das Skript
   114 Luecken, die keine sind. */
/* ---------- Grammatikregeln, seit 18.08.2026 ----------
 *
 * ⭐ Warum das ueberhaupt dazukam: Ein Pruefagent hat am 18.08.2026 in
 * `nakira-marifa-01` neun unvokalisierte Woerter gefunden - in gewoehnlichen
 * Beispiellisten, direkt neben vollvokalisiertem Buchzitat im selben Satz. Der
 * Fehler war unsichtbar, obwohl es dieses Skript gibt: grammar-data.js stand
 * einfach nicht in seinem Geltungsbereich. **Ein Pruefskript, das die Datei
 * nicht kennt, ist kein Schutz - es ist eine Beruhigung.**
 *
 * ⚠️ NUR "Haraka fehlt" wird gemeldet, "Endung fehlt" NICHT. Grund: Der
 * Bestand zitiert Fachbegriffe in der Pausalform ohne Kasusendung
 * (مُبْتَدَأ, خَبَر, ظَرْف, نَعْت) - gemessen in 19,5 % der arabischen Woerter
 * der 73 Unterrichtsregeln. Das ist Hauskonvention, kein Mangel. Wuerde die
 * Endung mitgemeldet, kaeme eine dreistellige Zahl von Nichtbefunden heraus -
 * und eine Meldung, die immer erscheint, liest bald niemand mehr.
 */
const REGEL_FELDER = ['name', 'shortExplanation'];
const HARAKA_IRGENDEINE = /[ً-ْٰ]/;

/* ⚠️ GEMESSEN am 18.08.2026, bevor der Massstab festgelegt wurde - genau das
 * war noetig, denn der erste Entwurf war unbrauchbar:
 *
 *   Massstab "irgendwo fehlt eine Haraka"      -> 223 Meldungen in 61 von 84 Regeln
 *   Massstab "Wortkoerper voellig unvokalisiert" ->  41 Meldungen
 *   Ein-Buchstabe-Token (Buchstabenzitate)      ->  48, muessen raus
 *
 * Die 223 waren zum groessten Teil keine Fehler: Der ganze Bestand schreibt
 * lange Vokale ohne Haraka davor (حُروف statt حُرُوف) - in 63 verschiedenen
 * Woertern, teils in Regeln, die genau davon handeln. Das ist Hauskonvention.
 * Eine Meldung, die bei 61 von 84 Regeln anschlaegt, wird nicht gelesen; sie
 * haette die Pruefung wertlos gemacht, statt sie einzufuehren.
 *
 * Gemeldet wird deshalb nur der eindeutige Fall: ein Wort, dessen Koerper
 * KEIN EINZIGES Vokalzeichen traegt. Das war der Befund vom 18.08. (بيتٌ،
 * قلمٌ، رجلٌ، بنتٌ in nakira-marifa-01) und er ist ohne Auslegung erkennbar.
 */
const REGEL_AUSNAHMEN = [
  { name: 'Buchstabenzitat',
    /* "ة", "ت", "و" - ein einzelner Buchstabe wird als Buchstabe genannt, nicht
       als Wort. Er kann gar keine Haraka tragen. 48 Vorkommen. */
    trifft: w => [...w].filter(c => KONSONANT.test(c)).length < 2 },
  { name: 'Lafz al-Jalala',
    /* الله / اللهِ wird herkoemmlich ohne vollstaendige Vokalisierung
       geschrieben; so steht es auch in den Lehrbuchsaetzen. */
    trifft: w => /^ا?ل?ل[هﻪ]/.test(w.replace(HARAKA_IRGENDEINE, '')) },
  { name: 'Artikel als Zitat',
    /* "اَلْ" / "الْ" - der Artikel wird als Baustein genannt. Sein Sukun sitzt
       auf dem letzten Zeichen, das der Koerper-Test nicht ansieht. */
    trifft: w => w.replace(HARAKA_IRGENDEINE, '') === 'ال' },
  { name: 'Endungszitat',
    /* „Adjektive auf ـانُ", „die auf ـان (Alif + Nun) enden" — zitiert wird eine
       ENDUNG, erkennbar am Tatweel davor. Ihr Koerper ist nur ein
       Dehnungsbuchstabe (Alif, Waw, Ya, Alif maqsura), und der traegt nie ein
       Vokalzeichen. Gemessen am 17.09.2026: genau die zwei Meldungen „انُ · ان"
       in adjektive-an-ohne-tanwin-01, beide keine Luecke.
       ⚠️ Nur mit Tatweel UND reinem Dehnungskoerper: „ان" ohne Tatweel und ein
       ganzes Wort hinter einem Tatweel bleiben Befund (eicheRegelAusnahmen). */
    trifft: (w, wert) => {
      const koerper = [...w.replace(new RegExp(HARAKA_IRGENDEINE.source, 'g'), '')].slice(0, -1);
      return koerper.length > 0 && String(wert || '').includes(TATWEEL + w)
        && koerper.every(c => [0x0627, 0x0648, 0x064A, 0x0649].includes(c.charCodeAt(0)));
    } },
];

/* Eichung der Regel-Ausnahme „Endungszitat" — beide Richtungen. Arabisch aus
   Codepoints, nicht kopiert. [[zeichenklasse_nie_sichtbar_kopieren]] */
function eicheRegelAusnahmen(){
  const z = (...c) => String.fromCharCode(...c);
  const AN = z(0x0627, 0x0646), AN_U = z(0x0627, 0x0646, 0x064F);       // ان · انُ
  const KITAB = z(0x0643, 0x062A, 0x0627, 0x0628);                        // كتاب
  const endung = REGEL_AUSNAHMEN.find(a => a.name === 'Endungszitat');
  const faelle = [
    ['„auf ـانُ" ist Endungszitat', AN_U, 'Adjektive auf ' + TATWEEL + AN_U + ' ohne Tanwin', true],
    ['„auf ـان (Alif + Nun)" ist Endungszitat', AN, 'die auf ' + TATWEEL + AN + ' (Alif + Nun) enden', true],
    ['„ان" OHNE Tatweel bleibt Befund', AN, 'das Wort ' + AN + ' steht allein', false],
    ['ganzes Wort hinter Tatweel bleibt Befund', KITAB, 'ein ' + TATWEEL + KITAB + ' ohne Zeichen', false],
  ];
  let kaputt = 0;
  console.log('\n=== Eichung (Endungszitat in Regeltexten) ===');
  for (const [was, w, wert, soll] of faelle){
    const ist = !!(endung && endung.trifft(w, wert));
    if (ist !== soll){ kaputt++; console.log('  ⛔  ' + was + ' — ergab ' + ist); }
    else console.log('  ok   ' + was);
  }
  return kaputt;
}

const regelBefunde = [];
let regelWoerter = 0, regelAusgenommen = 0;
(GRAMMAR_RULES || []).forEach(r => {
  REGEL_FELDER.forEach(feld => {
    const wert = r[feld];
    if (typeof wert !== 'string' || !wert.trim()) return;
    woerterAus(wert).forEach(rohwort => {
      /* ⚠️ woerterAus trennt nicht an Klammern und ASCII-Komma - in deutschem
         Fliesstext stehen arabische Woerter aber genau so: "(في)" und "جر,".
         Ohne diesen Schritt melden sie eine Luecke, die nur ein Satzzeichen ist.
         Nicht in woerterAus selbst geaendert: dort haengen die anderen Runden
         dran, und die sind an ihren Zahlen geeicht. */
      const wort = rohwort.replace(/^[\s(«"'‹„]+|[\s),.;:!?«»"'›“]+$/g, '');
      if (!wort) return;
      regelWoerter++;
      const a = REGEL_AUSNAHMEN.find(x => x.trifft(wort, wert));
      if (a) { regelAusgenommen++; return; }
      /* Der Koerper ist alles ausser dem letzten Zeichen: die Kasusendung
         allein macht ein Wort nicht vokalisiert. */
      if (HARAKA_IRGENDEINE.test(wort.slice(0, -1))) return;
      regelBefunde.push({
        quelle: 'grammar-data.js', id: r.id, feld, wort,
        grund: 'Wortkoerper ohne jedes Vokalzeichen',
      });
    });
  });
});

/* ---------- ⭐⭐ Regelnamen streng, seit 29.09.2026 (v630) ----------
 *
 * Elias um 05:30:42, mit einem Bild vom Satz-Modus (Antwortknöpfe mit den
 * Regelnamen تَقْديم · مُبْتَدَأ وخَبَر · بَدَل · جُمْلة اسْمِيّة / جُمْلة فِعْلِيّة):
 *
 *   „hier fehlen jede menge taschkil, die sollten hinzugefügt werden. guck wörterbuch"
 *
 * Die Runde darüber meldet nur Wörter GANZ ohne Zeichen — für die Erklärtexte
 * bewusst locker (Begründung dort). Der NAME ist aber das, was er als
 * Antwortknopf, als „Warum?" und als Kartentitel sieht, und dort fehlten
 * Zeichen mitten im Wort, ohne dass irgendetwas rot wurde. Gemessen vor der
 * Änderung: 59 von 153 Wörtern in 39 Regeln, 22 davon mit Lücke im Wort.
 * Seitdem wird der Name so streng geprüft wie eine Vokabel, und eine Lücke im
 * Wort macht den Lauf rot.
 *
 * ⚠️ Zwei Unterschiede zu luecke():
 *   1. Schadda ohne Vokal ist immer eine Lücke. luecke() lässt يّ nach Kasra als
 *      langen Vokal durch — die Schadda macht es aber zum doppelten Konsonanten
 *      (-iyya), der einen eigenen Vokal braucht. So rutschten اسْمِيّة und
 *      شَمْسِيّة durch. luecke() selbst bleibt, wie es ist: die Vokabelrunde ist
 *      an ihren Zahlen geeicht (offener Punkt in der To-Do, 29.09.2026).
 *   2. Das ل des Artikels braucht vor einem Mondbuchstaben sein Sukūn (الْجَرِّ);
 *      vor einem Sonnenbuchstaben trägt der Buchstabe danach die Schadda (اَلشَّمْسُ).
 *
 * „Endung fehlt" wird GEZÄHLT, nicht gemeldet: für تَاء, أَلِف, مُزْدَوِجَة und
 * كَسْرَة steht die Form mit Endung in keiner Quelle, sie zu setzen wäre erfunden
 * (E.1). Gesetzt wurden Endungen nur, wo die Form mit Endung in seinem Material
 * oder bei arabdict steht (Elias 16.09.2026: Fachbegriffe mit Endung).
 */
/* Wörter im Namen, deren Schreibung keine zwei Quellen belegen: sie stehen als
   „offen (Frage an Elias)" statt als Befund. Eintrag: [Skelett ohne و davor, Grund].
   Zurzeit LEER.
   ⭐ 29.09.2026 — اسمية und قمرية standen hier: nur en.wiktionary schrieb sie
   vollständig (arabdict: kein Eintrag bzw. قُمْرِيَّة „Turteltaube", ar.wiktionary:
   nichts), offen seit 11.09.2026. Auf „Soll ich sie trotzdem so übernehmen, wie
   Wiktionary sie schreibt?" Elias um 06:09:33: „ja" → v631. Das Alif von اسْمِيَّة
   bleibt in der Wortgruppe ohne Kasra: Hamzat al-wasl mitten im Satz (sein
   Madina-Buch S. 42, [[taschkil-immer-vollstaendig]]). */
const NAME_OFFEN = new Map([]);
/* Alle Klassen aus Codepoints gebaut, nicht kopiert. [[zeichenklasse_nie_sichtbar_kopieren]] */
const zc = (...c) => String.fromCharCode(...c);
/* „?", „*" (Markdown-Fettdruck) und „”" seit v632: die Erklärtexte haben sie, die Namen nicht.
   Ohne sie hing „**" am Wort, und der letzte Buchstabe galt als Wortinneres. */
const TRENNER_NAME = new RegExp('([\\s.' + zc(0x60C, 0x61F) + '!?*' + zc(0xAB, 0xBB) + ':' + zc(0x61B)
  + '/+=()\\[\\],;"\'' + zc(0x201E, 0x201C, 0x201D, 0x2039, 0x203A, 0x2013, 0x2014) + '-]+)');
const NAME_ZEICHEN = new RegExp('[' + zc(0x64B) + '-' + zc(0x652, 0x670) + ']', 'g');
const NAME_WAW_VORNE = new RegExp('^' + zc(0x648) + '(?=...)');

/* Seit v632 (Erklärtexte) kennt die Funktion fünf Fälle mehr — alle aus den Texten
   gemessen, jeder in eicheRegelnamen() mit einem Fall belegt:
     Artikel nach Präfix (بِالْ, وَالْ) und in لِلْ (das Alif fällt weg: لِلطَّبِيبِ) ·
     Hamzat al-wasl nach dem Artikel (الاسْتِعْلَاءُ) und nach einem Präfix (لِالْتِقَاءِ) ·
     Tanwin auf dem Alif (بَيْتاً — so im Sharḥ-Madīnah-Zitat) ·
     ي nach Kasra VOR ا ist Konsonant und braucht einen Vokal (قِيَامَة, أَلْمَانِيَا). */
const WASL_PRAEFIX = new Set([zc(0x628), zc(0x648), zc(0x641), zc(0x643), zc(0x644)]);   /* بِ وَ فَ كَ لِ */
const istZeichenN = ch => HARAKA.test(ch) || ch === SCHADDA;
function artikelLam(w){
  const alif = zc(0x627), lam = zc(0x644);
  if (w[0] === alif) return w[1] === lam ? 1 : (w[1] === zc(0x64E) && w[2] === lam ? 2 : -1);
  if (WASL_PRAEFIX.has(w[0])){
    let j = 1, kasra = false;
    while (j < w.length && istZeichenN(w[j])){ if (w[j] === zc(0x650)) kasra = true; j++; }
    if (w[j] === alif && w[j + 1] === lam && j + 2 < w.length) return j + 1;
    if (w[0] === lam && kasra && w[j] === lam && j + 1 < w.length) return j;
  }
  return -1;
}
function nameLuecke(w, i, mitte){
  const c = w[i];
  if (!KONSONANT.test(c) || OHNE_HARAKA.has(c)) return null;
  let j = i + 1, h = false, s = false;
  while (j < w.length && istZeichenN(w[j])){ if (w[j] === SCHADDA) s = true; else h = true; j++; }
  if (h || j >= w.length) return null;               /* die Endung zaehlt extra */
  if (s) return 'Schadda ohne Vokal';
  const alif = zc(0x627);
  const erwartet = VOKALTRAEGER[c];
  if (erwartet){
    let k = i - 1;
    while (k >= 0 && istZeichenN(w[k])) k--;
    if (k >= 0 && w.slice(k + 1, i).includes(erwartet) && !(c === zc(0x64A) && w[j] === alif)) return null;
  }
  if (w[j] === alif && w[j + 1] === zc(0x64B) && j + 2 >= w.length) return null;   /* بَيْتاً */
  const al = artikelLam(w);
  if (c === alif && i > 0){
    let k = i - 1; while (k >= 0 && istZeichenN(w[k])) k--;
    if (k === al || (k === 0 && WASL_PRAEFIX.has(w[0]))) return null;              /* Hamzat al-wasl */
  }
  if (i === 0 && al > 0 && c === alif) return null;     /* Alif des Artikels */
  if (i === al){
    if (w[al + 1] === alif) return null;                /* vor Hamzat al-wasl */
    for (let m = al + 2; m < w.length && istZeichenN(w[m]); m++)
      if (w[m] === SCHADDA) return null;                /* Sonnenbuchstabe */
    return 'Sukun am Lam des Artikels fehlt';
  }
  if (i === 0 && c === alif) return mitte ? null : 'Hamzat al-wasl am Anfang ohne Kasra';
  return 'Haraka fehlt';
}

function regelnameWoerter(text){
  const aus = [];
  let vorigesArabisch = false;
  for (const teil of String(text || '').split(TRENNER_NAME)){
    if (!teil) continue;
    if (TRENNER_NAME.test(teil)){ if (/\S/.test(teil)) vorigesArabisch = false; continue; }
    const arabisch = KONSONANT.test(teil);
    if (arabisch) aus.push({ wort: teil, mitte: vorigesArabisch, zitat: teil.includes(TATWEEL) });
    vorigesArabisch = arabisch;
  }
  return aus;
}

function pruefeRegelnamen(regeln, feld = 'name'){
  const befunde = [], offen = [];
  let woerter = 0, ohneEndung = 0;
  for (const r of regeln || []){
    for (const { wort, mitte, zitat } of regelnameWoerter(r[feld])){
      if (zitat || REGEL_AUSNAHMEN.some(a => a.trifft(wort, r[feld]))) continue;
      woerter++;
      const letzter = wort[wort.length - 1];
      if (KONSONANT.test(letzter) && !OHNE_HARAKA.has(letzter) && !VOKALTRAEGER[letzter]) ohneEndung++;
      for (let i = 0; i < wort.length; i++){
        const grund = nameLuecke(wort, i, mitte);
        if (!grund) continue;
        const kern = wort.normalize('NFC').replace(NAME_ZEICHEN, '').replace(NAME_WAW_VORNE, '');
        (NAME_OFFEN.has(kern) ? offen : befunde).push({ id: r.id, wort, stelle: i, grund, offen: NAME_OFFEN.get(kern) });
        break;
      }
    }
  }
  return { befunde, offen, woerter, ohneEndung };
}
const namenStreng = pruefeRegelnamen(GRAMMAR_RULES);
/* ⭐ Erklärtexte streng, seit 29.09.2026 (v632). Derselbe Auftrag wie bei den Namen —
   Elias 05:30:42 „hier fehlen jede menge taschkil, die sollten hinzugefügt werden. guck
   wörterbuch" —, und am selben Abend (22:35) gab er den Rest der Nacht frei. Die
   „Hauskonvention" vom 18.08. (lange Vokale ohne Haraka davor, حُروف) ist damit aufgehoben:
   gemessen vorher 310 von 1155 Wörtern mit Lücke, 158 davon im Wort; gesetzt nur mit Beleg
   (Scratchpad 026478c9 erklaer-vorschlag.mjs / erklaer-setzen.mjs). Endungen zählen wie bei
   den Namen nur mit: in Zitaten des Lehrers und der Bücher bleibt der Wortlaut, und eine
   Endung ohne Beleg wird nicht gesetzt. */
const texteStreng = pruefeRegelnamen(GRAMMAR_RULES, 'shortExplanation');

/* Eichung der strengen Namensrunde — beide Richtungen, Arabisch aus Codepoints. */
function eicheRegelnamen(){
  const z = (...c) => String.fromCharCode(...c);
  const faelle = [
    ['ل ohne Fatha vor ة (جُمْلة) ist Lücke', z(0x62C, 0x64F, 0x645, 0x652, 0x644, 0x629), false, true],
    ['جُمْلَة ist vollständig', z(0x62C, 0x64F, 0x645, 0x652, 0x644, 0x64E, 0x629), false, false],
    ['يّ ohne Vokal (شَمْسِيّة) ist Lücke', z(0x634, 0x64E, 0x645, 0x652, 0x633, 0x650, 0x64A, 0x651, 0x629), false, true],
    ['شَمْسِيَّة ist vollständig', z(0x634, 0x64E, 0x645, 0x652, 0x633, 0x650, 0x64A, 0x64E, 0x651, 0x629), false, false],
    ['Artikel-ل ohne Sukun vor Mondbuchstabe (الجَرِّ) ist Lücke', z(0x627, 0x644, 0x62C, 0x64E, 0x631, 0x650, 0x651), false, true],
    ['الْجَرِّ ist vollständig', z(0x627, 0x644, 0x652, 0x62C, 0x64E, 0x631, 0x650, 0x651), false, false],
    ['Artikel vor Sonnenbuchstabe (اَلشَّمْسُ) ist vollständig', z(0x627, 0x64E, 0x644, 0x634, 0x64E, 0x651, 0x645, 0x652, 0x633, 0x64F), false, false],
    ['Hamzat al-wasl mitten in der Wortgruppe (اسْمِيَّة) ist vollständig', z(0x627, 0x633, 0x652, 0x645, 0x650, 0x64A, 0x64E, 0x651, 0x629), true, false],
    /* seit v632 (Erklärtexte) */
    ['Damma vor و fehlt (حُروف) ist Lücke', z(0x62D, 0x64F, 0x631, 0x648, 0x641), false, true],
    ['ي nach Kasra vor ا ohne Vokal (الْقِيامَة) ist Lücke', z(0x627, 0x644, 0x652, 0x642, 0x650, 0x64A, 0x627, 0x645, 0x64E, 0x629), false, true],
    ['Wasl-Alif nach Präfix (بِالْفَتْحَةِ) ist vollständig', z(0x628, 0x650, 0x627, 0x644, 0x652, 0x641, 0x64E, 0x62A, 0x652, 0x62D, 0x64E, 0x629, 0x650), false, false],
    ['Wasl-Alif nach dem Artikel (الاسْتِعْلَاءُ) ist vollständig', z(0x627, 0x644, 0x627, 0x633, 0x652, 0x62A, 0x650, 0x639, 0x652, 0x644, 0x64E, 0x627, 0x621, 0x64F), false, false],
    ['Artikel in لِلْ vor Sonnenbuchstabe (لِلطَّبِيبِ) ist vollständig', z(0x644, 0x650, 0x644, 0x637, 0x64E, 0x651, 0x628, 0x650, 0x64A, 0x628, 0x650), false, false],
    ['Tanwin auf dem Alif (بَيْتاً) ist vollständig', z(0x628, 0x64E, 0x64A, 0x652, 0x62A, 0x627, 0x64B), false, false],
  ];
  let kaputt = 0;
  console.log('\n=== Eichung (Regelnamen streng) ===');
  for (const [was, w, mitte, soll] of faelle){
    let ist = false;
    for (let i = 0; i < w.length; i++) if (nameLuecke(w, i, mitte)){ ist = true; break; }
    if (ist !== soll){ kaputt++; console.log('  ⛔  ' + was + ' — ergab ' + ist); }
    else console.log('  ok   ' + was);
  }
  return kaputt;
}

/* Aus Codepoints gebaut, nicht kopiert: gleiches Schriftbild bei anderen
   Codepoints waere hier nicht zu sehen und wuerde die Pruefung still
   verfehlen. [[zeichenklasse_nie_sichtbar_kopieren]] */
const IHFA_NUN = 'ن';
const IHFA_MIM = 'م';
const IHFA_BA  = 'ب';
const IQLAB_BA = 'ب';
const IHFA_BUCHSTABEN = 'تثجدذزسشصضطظفقك';

const SURAH_FELDER = ['arTaschkil'];
(SURAH_DATA || []).forEach(s => {
  SURAH_FELDER.forEach(feld => {
    const wert = s[feld];
    if (typeof wert !== 'string' || !wert.trim()) return;
    woerterAus(wert).forEach(wort => {
      woerterGeprueft++;
      for (let i = 0; i < wort.length; i++){
        const grund = luecke(wort, i);
        if (!grund) continue;
        /* Ein Surentitel steht fuer sich und traegt deshalb KEINE Kasusendung
           (Pausalform). "Endung fehlt" ist hier also kein Befund, sondern die
           richtige Schreibung — genau darum wird die Endung beim Holen ja
           entfernt, siehe werkzeuge/surennamen-holen.mjs. Ohne diese Zeile
           meldete das Skript 48 Luecken, die keine sind. */
        if (grund === 'Endung fehlt') continue;
        /* Die Muqattaʿat-Suren heissen nach den Buchstaben selbst (طه, يسٓ, صٓ,
           قٓ). Buchstabennamen tragen keine Harakat - auch die Quelle liefert
           sie ohne, und der Korantext schreibt sie ebenso. Kein Befund. */
        if (/^[طيصقنهرالمكعسحدذ]{1,3}[ٓ]?$/.test(wort)) continue;
        /* ⭐ Ein Nun ohne Zeichen VOR einem Ihfa-Buchstaben ist in der
           uthmani-Schreibung richtig, nicht luecken haft: das Nun wird dort
           verborgen gesprochen und traegt deshalb kein Sukun. Dasselbe gilt
           fuer das Mim vor Ba (Ihfa schafawi).

           ⛔ BELEGT AUS DEM KORANTEXT SELBST, nicht angenommen:
             8:1   يَسْـَٔلُونَكَ عَنِ ٱلْأَنفَالِ   -- Nun vor Fa, kein Sukun
             8:1   إِن كُنتُم مُّؤْمِنِينَ           -- Nun vor Ta, kein Sukun
             60:1  إِلَيْهِم بِٱلْمَوَدَّةِ          -- Mim vor Ba, kein Sukun

           Ohne diese Zeile meldete das Skript 6 Surennamen als Luecke, die in
           der Quelle korrekt geschrieben sind: \u0627\u0644\u0623\u0646\u0641\u0627\u0644 und funf weitere.
           [[zwei_rechtschreibungen_ein_text]] */
        if (grund !== 'Endung fehlt'){
          const naechster = wort.slice(i + 1).replace(/[\u064B-\u0652\u0670]/g, '')[0];
          if (wort[i] === IHFA_NUN && naechster && IHFA_BUCHSTABEN.includes(naechster)) continue;
          /* Iqlab: Nun vor Ba wird zu einem Mim und traegt statt eines Sukun
             das kleine Mim U+06E2 -- oder im Surennamen gar nichts.
             Beleg 2:33  أَنۢبِئْهُم  = U+0646 U+06E2 U+0628, kein Sukun.
             ⭐ Gegenprobe, damit die Regel nicht zu breit wird: vor einem
             IZHAR-Buchstaben steht das Sukun sehr wohl --
             6:99  مِنْهُ  und  يَنْعِهِ  tragen es. */
          if (wort[i] === IHFA_NUN && naechster === IQLAB_BA) continue;
          if (wort[i] === IHFA_MIM && naechster === IHFA_BA) continue;
        }
        const ausnahme = AUSNAHMEN.find(a => a.trifft(wort, i));
        if (ausnahme && !ausnahme.nurMelden) continue;
        befunde.push({
          quelle: 'surah-data.js', id: s.id, feld, wort,
          stelle: i, zeichen: wort[i], grund,
          gruppe: ausnahme ? ausnahme.name : grund
        });
        break;
      }
    });
  });
});

/* ---------- Die acht Buchdateien: der Bestand, den das GERAET hat ----------
   Gefunden am 10.08.2026 bei Elias' Punkt 11 ("Schweiz hat kein Taschkil").
   Bis dahin las dieses Skript genau drei Dateien — vocab-data.js,
   lehrbuch-saetze.js, surah-data.js. Auf Elias' Geraet kommen aber alle
   Kapitel ab 10 und alle sieben anderen Lehrwerke aus `data/vokabeln-*.js`;
   allein bei Madina 1 sind davon 140 Eintraege neu. "Der Pruefer ist gruen"
   hat also ueber einen anderen Bestand geurteilt als den, den Elias vor sich
   hat — und genau diese stille Luecke erzeugt eine Meldung wie seine.

   Warum die Buchbefunde den Rueckgabewert NICHT rot faerben:
   Die Dateien sind Elias' bezahlter arabicroots-Abzug. Sie liegen nicht im
   Repo (AGB Ziffer 9), sie sind nicht unsere Daten, und eine fehlende Haraka
   darin darf nicht selbst ergaenzt werden — das waere erfunden (E.1). Ein
   Tor, das man nicht passieren kann, ist kein Tor, sondern kaputt. Also:
   berichten statt sperren.

   Geprueft wird der ROHBESTAND der Dateien, nicht das Ergebnis von
   `einhaengen()`. Das ist Absicht und deckt mehr ab, nicht weniger: der
   Zusammenbau verwirft nur schlechtere Schreibungen und fuellt leere Felder,
   er erfindet nie eine Haraka. Jede Zeichenfolge, die aufs Geraet kommt,
   steht also schon hier. */
let eigeneAnzahl = 0;   // fuer den Geltungsbereich-Satz weiter unten
const BUCH_DIR = path.join(DIR, 'data');
const buchBefunde = [];
/* ⭐ --json (14.10.2026): am Ende EINE Zeile „@@TASCHKIL-BEFUNDE@@{…}" mit allen Befunden.
   Für werkzeuge/pruefe-plural.mjs — der zählt die Lücken in der Mehrzahl SEINER Karten,
   ohne die Erkennung hier nachzubauen. fs.writeSync, weil console.log bei process.exit()
   in eine Pipe nicht sicher ankommt. Steht hier, weil erst ab hier beide Listen da sind;
   ein Abbruch weiter oben (Daten nicht ladbar) liefert keine Zeile, und das merkt der Leser. */
if (process.argv.includes('--json')) process.on('exit', () => {
  fs.writeSync(1, '\n@@TASCHKIL-BEFUNDE@@' + JSON.stringify({ befunde, buchBefunde }) + '\n');
});
let buchWoerter = 0, buchEintraege = 0;
let buchDateien = [];
try {
  buchDateien = fs.readdirSync(BUCH_DIR).filter(f => /^vokabeln-.*\.js$/.test(f)).sort();
} catch { /* kein data/ — frischer Klon, siehe Ausgabe unten */ }

buchDateien.forEach(f => {
  let liste = null;
  try {
    const ctx = { window: {} };
    vm.createContext(ctx);
    /* ⛔ `vokabeln-eigene.js` schreibt NICHT nach window.VOKABELN, sondern nach
       window.EIGENE_VOKABELN — bewusst, damit die eigenen Vokabeln in der
       Buchauswahl nicht als achtes Buch erscheinen (siehe Kopf jener Datei).
       Bis zum 20.08.2026 meldete dieses Skript deshalb nur
       „kein VOKABELN gefunden" und ueberging SEINE elf Vokabeln stillschweigend
       — ausgerechnet die, bei denen die Vokalisierung von ihm selbst kommt und
       am ehesten Luecken hat. [[dritte_satzquelle]] */
    vm.runInContext(fs.readFileSync(path.join(BUCH_DIR, f), 'utf8') +
      '\nglobalThis.__V = (typeof VOKABELN !== "undefined") ? VOKABELN' +
      ' : (window.VOKABELN || window.EIGENE_VOKABELN' +
      ' || (typeof FACHBEGRIFF_VOKABELN !== "undefined" ? FACHBEGRIFF_VOKABELN : null));',
      ctx, { filename: f });
    liste = Array.isArray(ctx.__V) ? ctx.__V
          : (ctx.__V ? Object.values(ctx.__V).flat() : null);
  } catch (e) {
    console.error(`  ! ${f} nicht ausfuehrbar: ${e.message}`);
    return;
  }
  if (!liste) { console.error(`  ! ${f}: kein VOKABELN gefunden`); return; }
  /* ⭐⭐ vokabeln-eigene.js ist KEIN Abzug — es sind Elias' eigene Vokabeln,
     und die Vokalisierung darin stammt von ihm selbst. Die Begruendung, warum
     die uebrigen Buchdateien den Rueckgabewert nicht faerben ("fremde Daten,
     duerfen nicht selbst vokalisiert werden"), trifft auf sie nicht zu: er
     KANN sie aendern, und niemand sonst tut es.

     Bis zum 20.08.2026 fielen sie mit dem Abzug in dieselbe Gruppe. Gemessen
     hat das genau einen Befund verschluckt, den kein anderes Werkzeug sieht:
     إِلَيهِ in „مُضَافْ إِلَيهِ" — dem ي fehlt das Sukun.
     [[regel_gilt_nur_mit_begruendung]] */
  const eigene = f === 'vokabeln-eigene.js';
  if (eigene) eigeneAnzahl = liste.length;
  buchEintraege += eigene ? 0 : liste.length;
  liste.forEach(w => {
    const n = pruefeEintrag(eigene ? wieInDerApp(w) : w, eigene ? 'data/' + f : f, eigene ? befunde : buchBefunde);
    if (eigene) woerterGeprueft += n; else buchWoerter += n;
  });
});

/* ⭐ DIE WORTGRUPPE „KORAN HÄUFIGSTE" (12.10.2026) — ein Buch, das NICHT in data/ liegt.

   koran-haeufig-data.js wird aus werkzeuge/koran-haeufig-liste.txt und
   werkzeuge/koran-haeufig-felder.txt erzeugt und liegt im Repo. Bis heute sah dieses
   Werkzeug die 255 Karten nie: es liest data/vokabeln-*.js, und dort steht die Gruppe
   absichtlich nicht (Begründung in js/buecher.js). Mit den Feldern des vollen
   Programms tragen die Karten jetzt Mehrzahl und Verbformen — also genau die Zeichen,
   für die es dieses Werkzeug gibt.

   ⛔ Die Befunde zählen wie die des Lernbestands (`befunde`), nicht wie die der
   Abzüge: es sind keine fremden Daten. Ich habe sie geschrieben, und ich kann sie
   ändern — in der Liste und in der Felder-Datei, nie in der erzeugten Datei. */
let koranEintraege = 0;
{
  const datei = path.join(DIR, 'koran-haeufig-data.js');
  if (fs.existsSync(datei)){
    try {
      const ctx = {};
      vm.createContext(ctx);
      vm.runInContext(fs.readFileSync(datei, 'utf8') + '\nglobalThis.__K = (typeof KORAN_HAEUFIG !== "undefined") ? KORAN_HAEUFIG : null;', ctx, { filename: 'koran-haeufig-data.js' });
      if (Array.isArray(ctx.__K)){
        koranEintraege = ctx.__K.length;
        ctx.__K.forEach(w => {
          woerterGeprueft += pruefeEintrag(w, 'koran-haeufig-data.js', befunde);
          /* Die vier Verbformen stehen nicht in FELDER (dort: ar, sg, pl, femSg, femPl, sentAr) —
             für die Abzüge ist das eine alte Lücke, die hier nicht mit aufgemacht wird. Für die
             Karten der Gruppe werden sie geprüft: jede Form einzeln, als wäre sie die Vorderseite. */
          ['past', 'present', 'imperative', 'masdar'].forEach(f => {
            if (typeof w[f] === 'string' && w[f].trim())
              woerterGeprueft += pruefeEintrag({ id: w.id, ar: w[f], type: w.type }, 'koran-haeufig-data.js (' + f + ')', befunde);
          });
        });
      } else console.error('  ! koran-haeufig-data.js: kein KORAN_HAEUFIG gefunden');
    } catch (e) {
      console.error(`  ! koran-haeufig-data.js nicht ausfuehrbar: ${e.message}`);
    }
  }
}

/* ⛔⛔ SEINE SELBST ANGELEGTEN WOERTER — der vierte Weg in den Bestand.

   `addPersonalVocab()` legt sie in vt_personalVocab ab, also nur im
   localStorage; js/kern.js:245 schiebt sie beim Start in VOCAB_DATA. Sie sind
   damit voll im Lernbestand — und ausgerechnet bei ihnen kommt die
   Vokalisierung von IHM selbst, hat also am ehesten Luecken.

   Seit dem 20.08.2026 holt `vorrat.mjs --stand … --app auto` sie aus dem
   Geraeteabgleich nach data/eigene-woerter.json. Ohne diese Zeilen hier
   pruefte dieses Skript 189 Woerter, waehrend vorrat.mjs 203 mass.

   ⚠️ Geprueft wird mit pruefeEintrag(), der ECHTEN Funktion — ein Nachbau der
   Luecken-Erkennung waere genau der Fehler, den dieses Repo schon dreimal
   gesehen hat. [[handliste_neben_echter_quelle]] */
let selbstAnzahl = 0;
try {
  const d = JSON.parse(fs.readFileSync(path.join(DIR, 'data', 'eigene-woerter.json'), 'utf8'));
  const liste = Array.isArray(d.woerter) ? d.woerter : [];
  liste.forEach(w => { woerterGeprueft += pruefeEintrag(wieInDerApp(w), 'data/eigene-woerter.json'); });
  selbstAnzahl = liste.length;
} catch (e) {
  /* ⛔ Nicht schweigen. Fehlt die Datei, sind 14 Woerter UNGEPRUEFT, und ein
     gruener Lauf saehe genauso aus wie einer, der sie geprueft hat.
     [[ausfall_ist_unsichtbar_gebaut]] */
  console.log('  ⚠️ data/eigene-woerter.json fehlt — seine selbst angelegten');
  console.log('     Woerter sind NICHT geprueft. Sie entsteht bei');
  console.log('     node werkzeuge/vorrat.mjs --stand <datei> --app auto');
}

/* ⛔ Ein Wort kann in ZWEI Dateien stehen: Elias' eigene Vokabeln liegen
   sowohl in vocab-data.js (sein Lernbestand) als auch in
   data/vokabeln-eigene.js (der Abzug). Ohne diesen Schritt zaehlt derselbe
   Befund doppelt — am 20.08.2026 gemessen: 16 statt 14, und die zwei
   Ueberzaehligen waren الإِسْمُ und أَيْضاً.
   Eindeutig ist ein Befund durch id + Feld + Stelle.
   [[kandidatenliste_ist_keine_fehlerliste]] */
{
  const gesehen = new Set();
  for (let i = befunde.length - 1; i >= 0; i--){
    const b = befunde[i];
    const schluessel = String(b.id) + '|' + b.feld + '|' + b.stelle + '|' + b.wort;
    if (gesehen.has(schluessel)) befunde.splice(i, 1);
    else gesehen.add(schluessel);
  }
}

/* ⛔⛔ DIE GEPFLEGTE FASSUNG GEWINNT — der Schritt, den die Entdopplung darueber
   nicht schafft.

   Sie vergleicht id + Feld + Stelle + WORT. Steht dasselbe Wort in beiden
   Dateien unterschiedlich vokalisiert, sind das fuer sie zwei Befunde:

     data/vokabeln-eigene.js   مُضَافْ إِلَيهِ     (Roh-Abzug, Sukun fehlt)
     vocab-data.js             مُضَافْ إِلَيْهِ    (gepflegt, korrekt)

   Gemeldet wurde daraufhin die rohe Form — ein Befund, den Elias NIE beheben
   koennte: die App liest fuer dieses Wort ausschliesslich die gepflegte Fassung
   (js/buecher.js:538 ueberspringt jedes eigene Wort, dessen id schon in
   VOCAB_DATA steht), und hole-vokabeln.mjs schreibt den Abzug bei jeder Wartung
   neu. Eine Korrektur darin waere beim naechsten Lauf weg.

   ⚠️ Nur Woerter, die in BEIDEN stehen. Ein eigenes Wort, das noch nicht in
   vocab-data.js gepflegt ist, wird von der App sehr wohl aus dem Abzug gelesen —
   dort ist der Befund echt und bleibt stehen.
   [[pruefwerkzeug_laedt_mehr_als_die_app]] [[zwei_rechtschreibungen_ein_text]] */
{
  /* ⛔ NICHT nach der id filtern — das war am 20.08.2026 der erste Entwurf,
     und er verschluckte ZWEI ECHTE Befunde. أَيْضاً und الإِسْمُ stehen in beiden
     Dateien BUCHSTABENGLEICH; ihre Luecke ist also auch in vocab-data.js echt.
     Nur bei إِلَيهِ unterscheidet sich die Schreibung. Gemessen mit Codepoints,
     nicht nach Augenschein. [[entwurf_zu_grob]] [[zeichenklasse_nie_sichtbar_kopieren]]

     Der richtige Massstab ist das GEMELDETE WORT: kommt es in der gepflegten
     Fassung genauso vor, gilt der Befund dort auch. Kommt es nicht vor, hat
     die gepflegte Fassung es anders (richtig) — dann ist es ein Abzugs-Artefakt.
     ⚠️ NFC, sonst scheitert der Vergleich lautlos. [[arabisch_vergleichen_nfc]] */
  const nfc = s => String(s == null ? '' : s).normalize('NFC');
  const gepflegt = new Map((VOCAB_DATA || []).map(w => [String(w.id), w]));
  const vorher = befunde.length;
  for (let i = befunde.length - 1; i >= 0; i--){
    const b = befunde[i];
    if (!String(b.quelle || '').includes('vokabeln-eigene.js')) continue;
    const v = gepflegt.get(String(b.id));
    if (!v) continue;                       // nur im Abzug — dort liest die App ihn
    if (!nfc(v[b.feld]).includes(nfc(b.wort))) befunde.splice(i, 1);
  }
  if (vorher !== befunde.length)
    console.log('  (' + (vorher - befunde.length) + ' Befund(e) aus dem Roh-Abzug verworfen —'
      + ' das Wort liegt in vocab-data.js gepflegt vor)');
}

/* ---------- Ausgabe ---------- */
console.log('--- Vollstaendigkeit der Vokalisierung ---');
console.log(`${woerterGeprueft} arabische Woerter geprueft ` +
            `(Felder: ${FELDER.join(', ')}; quran.ar ausgenommen).`);

/* Der Geltungsbereich kommt IMMER mit — auch und gerade im gruenen Fall.
   Ein "alles vokalisiert" ohne diesen Satz war die eigentliche Falle. */
console.log(`
Geltungsbereich: vocab-data.js, lehrbuch-saetze.js, surah-data.js` +
            ` und data/vokabeln-eigene.js (${VOCAB_DATA.length} Lernwoerter + ${eigeneAnzahl} eigene`
            + (selbstAnzahl ? ` + ${selbstAnzahl} selbst angelegte` : ' + 0 selbst angelegte ⚠️') + `).`);

/* Die Regeln bekommen eine eigene Zeile mit eigener Zahl - nicht in die Summe
   oben gemischt. Sonst waere nach dem naechsten gruenen Lauf wieder unklar,
   ob sie ueberhaupt geprueft wurden. */
console.log(`Dazu grammar-data.js: ${(GRAMMAR_RULES || []).length} Regeln, ` +
            `${regelWoerter} arabische Woerter in ${REGEL_FELDER.join(' + ')}, ` +
            `${regelBefunde.length} Luecken` +
            ` (Zitierform ohne Kasusendung zaehlt NICHT als Luecke).`);
if (regelBefunde.length){
  const nachRegel = {};
  for (const b of regelBefunde) (nachRegel[b.id] = nachRegel[b.id] || []).push(b.wort);
  console.log('=== Regeln mit unvokalisierten Woertern: ' +
              Object.keys(nachRegel).length + ' ===');
  for (const [id, w] of Object.entries(nachRegel)){
    console.log(`  ${id}: ${[...new Set(w)].join(' · ')}`);
  }
  console.log('  ⚠️ Nicht selbst vokalisieren (E.1) - die Form im vorhandenen');
  console.log('     Bestand nachschlagen: vocab-data.js und lehrbuch-saetze.js');
  console.log('     kennen die meisten dieser Woerter voll vokalisiert.');
}
console.log(`Dazu die Regelnamen streng (seit v630): ${namenStreng.woerter} Woerter, ` +
            `${namenStreng.befunde.length} mit Luecke im Wort, ${namenStreng.offen.length} offen (Frage an Elias), ` +
            `${namenStreng.ohneEndung} ohne Endung (gezaehlt, kein Befund — ohne Beleg nicht zu setzen).`);
for (const b of namenStreng.befunde)
  console.log(`  ⛔ ${b.id}: ${b.wort}  Stelle ${b.stelle} — ${b.grund}`);
for (const b of namenStreng.offen)
  console.log(`  offen  ${b.id}: ${b.wort} — ${b.offen}`);
console.log(`Und die Erklaertexte streng (seit v632): ${texteStreng.woerter} Woerter, ` +
            `${texteStreng.befunde.length} mit Luecke im Wort, ` +
            `${texteStreng.ohneEndung} ohne Endung (gezaehlt, kein Befund — Zitate bleiben, ohne Beleg nicht zu setzen).`);
for (const b of texteStreng.befunde)
  console.log(`  ⛔ ${b.id}: ${b.wort}  Stelle ${b.stelle} — ${b.grund}`);
if (!buchDateien.length){
  console.log('Die acht data/vokabeln-*.js liegen hier nicht — auf Elias\' Geraet' +
              ' kommen von dort alle Kapitel ab 10 und sieben weitere Lehrwerke.' +
              ' Dieser Lauf sagt also NICHTS ueber deren Vokalisierung.');
} else {
  console.log(`Dazu ${buchDateien.length} Buchdateien mit ${buchEintraege} Eintraegen` +
              ` und ${buchWoerter} arabischen Woertern: ${buchBefunde.length} Luecken.` +
              ' Sie zaehlen NICHT zum Rueckgabewert (fremde Daten, nicht selbst' +
              ' zu vokalisieren) — mit --buecher stehen sie unten aufgeschluesselt.');
}

function zeigeBuchBericht(){
  if (!BUECHER || !buchBefunde.length) return;
  const nachBuch = {};
  buchBefunde.forEach(b => (nachBuch[b.gruppe] = nachBuch[b.gruppe] || []).push(b));
  console.log('\n--- Buchdateien (Bericht, kein Tor) ---');
  Object.entries(nachBuch).sort((a, b) => b[1].length - a[1].length)
    .forEach(([gruppe, liste]) => {
      const jeDatei = {};
      liste.forEach(b => jeDatei[b.quelle] = (jeDatei[b.quelle] || 0) + 1);
      console.log(`\n=== ${gruppe}: ${liste.length} ===`);
      console.log('  je Datei: ' + Object.entries(jeDatei)
        .sort((a, b) => b[1] - a[1])
        .map(([d, n]) => `${d.replace(/^vokabeln-|\.js$/g, '')} ${n}`).join(', '));
      (ALLE ? liste : liste.slice(0, 8)).forEach(b => console.log(
        `  ${b.wort.padEnd(18)} Stelle ${String(b.stelle).padStart(2)} ` +
        `(${b.zeichen})  ${b.feld}  id ${b.id}`));
      if (!ALLE && liste.length > 8)
        console.log(`  … ${liste.length - 8} weitere (--alle zeigt sie)`);
    });
  console.log('\n⚠️  Diese Luecken sind NICHT hier zu schliessen. Die Dateien sind' +
              '\n   Elias\' arabicroots-Abzug; eine selbst gesetzte Haraka waere' +
              '\n   erfunden (E.1). Belegen oder Elias vorlegen.');
  console.log('⚠️  "Endung fehlt" ist in einer Vokabelliste meist KEIN Fehler: das' +
              '\n   Stichwort steht in Pausalform, wie im Woerterbuch. Aussagekraeftig' +
              '\n   sind "Haraka fehlt" und die Hamzat-al-wasl-Gruppe.');
}

const waslEichung = eicheWaslGruppen() + eicheRegelAusnahmen() + eicheRegelnamen() + eicheVokaltraeger();
if (!befunde.length){
  console.log('\nKeine Luecke in den Repo-Dateien — dort ist alles vokalisiert.' +
    (buchBefunde.length ? ` (Die Buchdateien haben ${buchBefunde.length}.)` : ''));
  zeigeBuchBericht();
  process.exit(waslEichung || namenStreng.befunde.length || texteStreng.befunde.length ? 1 : 0);
}

/* Nach Gruppe zusammenfassen, damit ein systematischer Fall nicht als
   hundert Einzelbefunde erscheint. */
/* ⛔ Nicht jede Gruppe ist eine FRAGE an Elias. Am 20.08.2026 stand auf
   seiner Seite „35 Taschkīl-Fragen“ — darin 12, die ausdruecklich als
   „richtig so“ gekennzeichnet sind. Eine Kandidatenliste, die als Fragenzahl
   auftritt, macht ihm die Arbeit SCHWERER statt leichter — und genau das
   widerspricht seinem Auftrag. [[kandidatenliste_ist_keine_fehlerliste]]

   Deshalb tragen solche Gruppen in der Ausgabe das Praefix „[kein Mangel] “.
   Ein PRAEFIX, weil wartet-auf-elias.mjs die Zeile zeichenweise zerlegt und
   ein Praefix eindeutiger zu treffen ist als ein Wort mitten im Namen.

   ⚠ Nicht jede Ausnahme mit nurMelden gehoert dazu: „Hamzat al-wasl am
   Wortanfang ohne Kasra“ ist eine ECHTE Frage — Elias hat fuer اِبْنٌ
   ausdruecklich MIT Kasra entschieden. Deshalb ein eigenes Merkmal
   (keineFrage) statt nurMelden mitzubenutzen. */
const KEINE_FRAGE = new Set(AUSNAHMEN.filter(a => a.keineFrage).map(a => a.name));
const gruppenTitel = g => (KEINE_FRAGE.has(g) ? '[kein Mangel] ' : '') + g;

const nachGruppe = {};
befunde.forEach(b => (nachGruppe[b.gruppe] = nachGruppe[b.gruppe] || []).push(b));

/* ---------- Belege von aussen, falls jemand sie geholt hat ----------
   ⭐ Gefuellt von `node werkzeuge/aussenbelege.mjs`. Fehlt die Datei, aendert
   sich nichts — das Werkzeug misst, und ein Messwerkzeug darf an einer Zugabe
   nicht scheitern. Es holt auch nichts selbst: es laeuft in Routinen, und ein
   Netzaufruf mitten in einer Pruefung waere eine Abhaengigkeit, die niemand
   erwartet.
   ⛔ Ein Beleg ist keine Antwort. Die Haraka kommt aus der Quelle, samt
   Fundstelle; ob sie die richtige ist, entscheidet Elias. E.1 bleibt. */
let TASCHKIL_BELEG = {};
try {
  const p = require('path').join(__dirname, 'data', 'aussenbelege.json');
  TASCHKIL_BELEG = JSON.parse(require('fs').readFileSync(p, 'utf8')).taschkil || {};
} catch { /* keine da */ }
const belegFuer = (b) => TASCHKIL_BELEG[b.id + '|' + b.feld + '|' + b.stelle];

/* ---------- Der beste Beleg ist sein EIGENER Bestand (09.09.2026) ----------

   ⛔⛔ „Haraka fehlt: اسْمُ Stelle 0" sagt nicht, WAS dort stehen soll — und
   selbst setzen darf ich sie nicht (E.1). Aber oft steht die Antwort schon im
   Bestand: dasselbe Wort, an anderer Stelle, vollstaendig vokalisiert.

   Gemessen an diesem Tag: das Skelett اسم kommt im Wortschatz als اِسْمٌ und
   اِسْمُ vor — mit Kasra auf dem Alif. Gemeldet wird اسْمُ aus einem
   BEISPIELSATZ, also ohne. Dieselbe Vokabel, zwei Schreibweisen im selben
   Datenbestand. [[zwei_rechtschreibungen_ein_text]] [[dieselbe_frage_zwei_antworten]]

   ⭐ Das ist kein Urteil und keine Reparatur — es ist die Frage, die Elias
   beantworten muss, in einer Form, die er in zwei Sekunden entscheiden kann:
   „so oder so?" statt „hier fehlt etwas".
   [[mein_entwurf_ist_zu_grob]] */
const nachSkelett = new Map();
{
  const ohneH = (s) => String(s || '').replace(/[ً-ْٰـ]/g, '');
  const dazu = (t) => {
    const form = String(t || '').trim();
    if (!form || !/[ء-ي]/.test(form)) return;
    const k = ohneH(form);
    if (!nachSkelett.has(k)) nachSkelett.set(k, new Set());
    nachSkelett.get(k).add(form);
  };
  for (const w of (VOCAB_DATA || []))
    for (const feld of ['ar', 'pl', 'sg']) String(w[feld] || '').split(/[\s\/،.؟!]+/).forEach(dazu);
  /* ⭐ UND die Buchabzuege — das ist arabicroots' eigene Vokalisierung und
     damit der beste Beleg, den es hier gibt. Ohne sie fand der Vergleich nur
     drei Stellen; die Woerter mit Besitzendung (اسْمُكِ, اسْمِي …) stehen nur
     dort. ⚠️ Sie liegen lokal und nicht im Repo (AGB 3.7/9) — fehlen sie,
     faellt der Vergleich still weg, und das steht dann in der Ausgabe.
     [[werkzeug_misst_kleineren_bestand]] */
  try {
    const dir = path.join(DIR, 'data');
    for (const f of fs.readdirSync(dir).filter(x => /^vokabeln-.*\.js$/.test(x))){
      const win = {};
      try { (new Function('window', fs.readFileSync(path.join(dir, f), 'utf8')))(win); } catch (e){ continue; }
      for (const liste of Object.values(win.VOKABELN || {}))
        for (const w of (liste || []))
          for (const feld of ['ar', 'pl', 'sg', 'sentAr'])
            String(w[feld] || '').split(/[\s\/،.؟!]+/).forEach(dazu);
    }
  } catch (e){ /* ohne Abzuege: der Vergleich ist dann kleiner, siehe Ausgabe */ }
}
/* Andere Schreibweisen desselben Wortes — die eigene nicht mitgezaehlt. */
const andereFormen = (wort) => {
  const ohneH = (s) => String(s || '').replace(/[ً-ْٰـ]/g, '');
  const s = nachSkelett.get(ohneH(wort));
  return s ? [...s].filter(f => f !== wort) : [];
};

/* ⭐⭐ WIE VIELE FRAGEN SIND ES WIRKLICH? (09.09.2026)
 *
 * „9 Befunde" klingt nach neun Entscheidungen. Tatsaechlich sind acht davon
 * dasselbe Wort mit anderen Endungen — اسْمُ · اسْمُكِ · اسْمِي · اسْمُهُ ·
 * اسْمُهَا — und der Befund steht bei allen an Stelle 0 auf demselben
 * Buchstaben. Wer das eine beantwortet, hat alle acht beantwortet.
 *
 * ⛔ Das ist BEWUSST keine Wurzelanalyse. Gebuendelt wird rein mechanisch:
 * gleiche Stelle, gleicher Buchstabe, und das kuerzere Skelett ist der ANFANG
 * des laengeren. Damit ist es buchstaeblich derselbe Buchstabe an derselben
 * Stelle desselben Wortanfangs — eine Aussage ueber Zeichen, nicht ueber
 * Sprache. E.1 bleibt unberuehrt: was dort stehen SOLL, entscheidet Elias.
 * [[skelettvergleich_wirft_information_weg]] [[sammelaussage_einzeln_belegen]]
 */
function buendel(liste){
  /* ⛔ Die Zeichenklasse aus Codepunkten, nicht abgeschrieben: 064B–0652 sind
     die Ḥarakāt bis Sukūn, 0670 das hochgestellte Alif, 0640 das Tatweel.
     Sie muss sich genauso verhalten wie die zwei bestehenden `ohneH` weiter
     oben — deshalb steht sie im Stoertest daneben.
     [[zeichenklasse_nie_sichtbar_kopieren]] */
  const z = (c) => String.fromCharCode(c);
  const WEG = new RegExp('[' + z(0x64B) + '-' + z(0x652) + z(0x670) + z(0x640) + ']', 'g');
  const skelett = (s) => String(s || '').replace(WEG, '');
  const eintraege = liste.map(b => ({ b, sk: skelett(b.wort) }))
    .sort((x, y) => x.sk.length - y.sk.length || x.sk.localeCompare(y.sk));
  const gruppen = [];
  for (const e of eintraege){
    const passt = gruppen.find(g => g.stelle === e.b.stelle && g.zeichen === e.b.zeichen
      && e.sk.startsWith(g.anfang));
    if (passt){ passt.n++; if (passt.beispiele.length < 4) passt.beispiele.push(e.b.wort); }
    else gruppen.push({ anfang: e.sk, stelle: e.b.stelle, zeichen: e.b.zeichen,
                        n: 1, beispiele: [e.b.wort] });
  }
  return gruppen;
}

Object.entries(nachGruppe)
  .sort((a, b) => b[1].length - a[1].length)
  .forEach(([gruppe, liste]) => {
    console.log(`\n=== ${gruppenTitel(gruppe)}: ${liste.length} ===`);
    const zeigen = ALLE ? liste : liste.slice(0, 12);
    zeigen.forEach(b => {
      const bl = belegFuer(b);
      const eigen = andereFormen(b.wort);
      console.log(
      `  ${b.wort.padEnd(18)} Stelle ${String(b.stelle).padStart(2)} ` +
      `(${b.zeichen})  ${b.feld}  id ${b.id}` +
      (eigen.length ? `\n      ↳ DEIN Bestand schreibt dasselbe Wort als ${eigen.join(' · ')}` : '') +
      (bl ? `\n      ↳ en.wiktionary fuehrt ${bl.form}` : ''));
    });
    if (!ALLE && liste.length > zeigen.length)
      console.log(`  … ${liste.length - zeigen.length} weitere (--alle zeigt sie)`);
    const b = buendel(liste);
    if (b.length < liste.length){
      console.log(`  ⭐ ${liste.length} Befunde, aber nur ${b.length} Frage(n) —`
        + ` gleicher Wortanfang, gleiche Stelle, gleicher Buchstabe:`);
      for (const g of b)
        console.log(`       ${g.anfang.padEnd(14)} Stelle ${String(g.stelle).padStart(2)}`
          + ` (${g.zeichen})  ${g.n}×  ${g.beispiele.join(' · ')}`);
    }
  });

/* ---------- ⛔ STOERTEST fuer die Buendelung ----------
   Sie ist neu (09.09.2026) und trifft eine Aussage, die Arbeit spart: „9
   Befunde, aber nur 2 Fragen". Waere sie zu grosszuegig, verschwaende sie acht
   Entscheidungen in einer — deshalb muss sie beweisen, dass sie NICHT
   buendelt, wo es nicht zusammengehoert. [[stoertest_muss_wirkung_nachweisen]] */
{
  console.log('\n=== Stoertest (Buendelung) ===');
  let stoer = 0;
  const sP = (was, ist, soll) => {
    if (ist !== soll){ stoer++; console.log('  ⛔  ' + was + ': ' + JSON.stringify(ist)
      + ' statt ' + JSON.stringify(soll)); }
    else console.log('  ok   ' + was);
  };
  const z = (c) => String.fromCharCode(c);
  const ALIF = z(0x627), SIN = z(0x633), MIM = z(0x645), KAF = z(0x643), SUKUN = z(0x652);
  const B = (wort, stelle, zeichen) => ({ wort, stelle, zeichen, feld: 'ar', id: 'probe' });
  const stamm = ALIF + SIN + MIM;                       // اسم
  sP('gleicher Anfang, gleiche Stelle, gleicher Buchstabe: EINE Frage',
    buendel([B(stamm, 0, ALIF), B(stamm + SUKUN + KAF, 0, ALIF)]).length, 1);
  sP('andere Stelle: ZWEI Fragen',
    buendel([B(stamm, 0, ALIF), B(stamm + KAF, 2, MIM)]).length, 2);
  sP('anderer Buchstabe: ZWEI Fragen',
    buendel([B(stamm, 0, ALIF), B(stamm + KAF, 0, SIN)]).length, 2);
  sP('anderer Wortanfang: ZWEI Fragen',
    buendel([B(stamm, 0, ALIF), B(ALIF + MIM + SIN, 0, ALIF)]).length, 2);
  sP('Harakat spielen fuer den Anfang keine Rolle',
    buendel([B(stamm, 0, ALIF), B(ALIF + SUKUN + SIN + SUKUN + MIM, 0, ALIF)]).length, 1);
  sP('eine leere Liste gibt keine Frage', buendel([]).length, 0);
  if (stoer){
    console.log('\n⛔ ' + stoer + ' Stoertest(s) gescheitert — die Buendelung oben ist NICHT');
    console.log('   belastbar. Die Zahl „X Befunde, aber nur Y Fragen" nicht benutzen.');
  }
}

/* ⛔ Eichung Hamzat al-wasl im Satz (17.09.2026): die Ausnahmen „mitten im Satz"
   und „hinter dem Artikel" machen Befunde zu „kein Mangel". Eine Ausnahme, die zu
   viel schluckt, macht den Prüfer still — deshalb muss jede Grenze hier sichtbar
   halten: Satzanfang bleibt Mangel, ein fehlendes Hamza (انْسَانٌ) bleibt Mangel,
   eine Kasra auf dem Alif erreicht das Muster gar nicht.
   Exit 1, wenn eine Grenze kippt — das ist dann ein Werkzeugfehler, kein Befund. */
/* ⚠️ Als Funktion und VOR dem frühen Ausstieg aufgerufen (weiter oben): ohne
   Befunde endet das Skript dort mit Exit 0 — eine Eichung dahinter liefe genau
   dann nie, wenn die Ausnahmen alles geschluckt haben. */
function eicheWaslGruppen(){
  let waslEichung = 0;
  console.log('\n=== Eichung (Hamzat al-wasl im Satz) ===');
  const gruppenVon = (eintrag) => {
    const aus = [];
    pruefeEintrag(Object.assign({ id: 'eichung' }, eintrag), 'eichung', aus);
    return aus.map(b => b.wort + ' → ' + b.gruppe);
  };
  const MITTEN = 'Hamzat al-wasl mitten im Satz (beim Weiterlesen stumm, richtig so)';
  const ANFANG = 'Hamzat al-wasl am Satzanfang ohne Kasra';
  const ARTIKEL = 'Hamzat al-wasl hinter dem Artikel mit Kasra (الِامْتِحَانُ, stumm, richtig so)';
  const fall = (was, eintrag, wort, gruppe) => {
    const g = gruppenVon(eintrag);
    const soll = wort.normalize('NFC') + ' → ' + gruppe;
    const ok = gruppe === null ? !g.some(x => x.startsWith(wort.normalize('NFC') + ' → ')) : g.includes(soll);
    if (!ok){ waslEichung++; console.log('  ⛔  ' + was + ': ' + JSON.stringify(g)); }
    else console.log('  ok   ' + was);
  };
  fall('Buch S. 63: مَا اسْمُكِ — mitten im Satz, kein Mangel', { sentAr: 'مَا اسْمُكِ؟ اِسْمِي آمِنَةُ.' }, 'اسْمُكِ', MITTEN);
  fall('nach „؟" beginnt ein Satz: اسْمِي ohne Kasra ist Mangel', { sentAr: 'مَا اسْمُكِ؟ اسْمِي آمِنَةُ.' }, 'اسْمِي', ANFANG);
  fall('das Komma ist kein Satzende', { sentAr: 'لِي أَخٌ اسْمُهُ حَامِدٌ، اسْمُهُ جَمِيلٌ.' }, 'اسْمُهُ', MITTEN);
  fall('ein Wort allein (Kartenfeld) steht am Anfang', { ar: 'اسْمٌ' }, 'اسْمٌ', ANFANG);
  fall('fehlendes Hamza-Zeichen mitten im Satz bleibt Mangel (انْسَانٌ ist kein Wasl-Nomen)', { sentAr: 'هُوَ انْسَانٌ.' }, 'انْسَانٌ', ANFANG);
  fall('Koran 49:11: الِاسْمُ — Kasra auf dem Lam, kein Mangel', { sentAr: 'بِئْسَ الِاسْمُ.' }, 'الِاسْمُ', ARTIKEL);
  fall('الاِمْتِحَانُ (Kasra auf dem Alif) — gar kein Befund', { sentAr: 'هَذَا الاِمْتِحَانُ.' }, 'الاِمْتِحَانُ', null);
  fall('الْامْتِحَانُ (Sukun auf dem Lam, Alif ohne Zeichen) bleibt Mangel — dort fehlt der Übergangsvokal', { sentAr: 'هَذَا الْامْتِحَانُ.' }, 'الْامْتِحَانُ', 'Haraka fehlt');
  if (waslEichung) console.log('\n⛔ ' + waslEichung + ' Eichfall/-fälle gekippt — die Gruppen zur Hamzat al-wasl sind NICHT belastbar.');
  return waslEichung;
}

/* Eichung der Vokalträger in luecke() (seit v632) — beide Richtungen, Arabisch aus Codepoints.
   يّ/وّ ohne Vokal ist KEIN langer Vokal, und ي vor ا ist Konsonant. */
function eicheVokaltraeger(){
  let kippt = 0;
  console.log('\n=== Eichung (Vokalträger mit Schadda, ي vor ا) ===');
  const fall = (was, ar, gruppe) => {
    const wort = ar.normalize('NFC');
    const aus = [];
    pruefeEintrag({ id: 'eichung', ar: wort }, 'eichung', aus);
    const g = aus.map(b => b.wort + ' → ' + b.gruppe);
    const ok = gruppe === null ? !g.some(x => x.startsWith(wort + ' → ')) : g.includes(wort + ' → ' + gruppe);
    if (!ok){ kippt++; console.log('  ⛔  ' + was + ': ' + JSON.stringify(g)); }
    else console.log('  ok   ' + was);
  };
  fall('كُرْسِيّ — Schadda ohne Vokal am Ende ist eine fehlende Endung',
       zc(0x643, 0x64F, 0x631, 0x652, 0x633, 0x650, 0x64A, 0x651), 'Endung fehlt');
  fall('كُرْسِيٌّ — vollständig',
       zc(0x643, 0x64F, 0x631, 0x652, 0x633, 0x650, 0x64A, 0x651, 0x64C), null);
  fall('عَدُوّ — auch وّ nach Ḍamma ist kein langer Vokal',
       zc(0x639, 0x64E, 0x62F, 0x64F, 0x648, 0x651), 'Endung fehlt');
  fall('قِيامَةٌ — ي vor ا braucht einen Vokal',
       zc(0x642, 0x650, 0x64A, 0x627, 0x645, 0x64E, 0x629, 0x64C), 'Haraka fehlt');
  fall('قِيَامَةٌ — vollständig',
       zc(0x642, 0x650, 0x64A, 0x64E, 0x627, 0x645, 0x64E, 0x629, 0x64C), null);
  fall('كَبِيرٌ — ي nach Kasra bleibt langer Vokal',
       zc(0x643, 0x64E, 0x628, 0x650, 0x64A, 0x631, 0x64C), null);
  if (kippt) console.log('\n⛔ ' + kippt + ' Eichfall/-fälle gekippt — die Vokalträger-Prüfung ist NICHT belastbar.');
  return kippt;
}

const woerter = new Set(befunde.map(b => b.wort));
/* ⭐ Die dritte Zahl ist die, nach der Elias fragt: wie oft muss er wirklich
   entscheiden? Gebuendelt wird je Abschnitt, denn zwei Abschnitte stellen
   verschiedene Fragen — „Haraka fehlt" und „Endung fehlt" gehen nicht zusammen,
   auch wenn dasselbe Wort darin steht. */
/* ⛔ Seit dem 23.09.2026 zählen „[kein Mangel]"-Gruppen weder als Frage noch
   für den Rückgabewert. Vorher endete der Prüfer mit 1, auch wenn NUR solche
   Gruppen übrig waren — gegen seinen eigenen Kopf („1 = mindestens eine Lücke
   IM REPO"), und die „N Frage(n)" zählten Fälle mit, die „richtig so" sind.
   (Befund eines Helfers, Block 02:50, C2.) */
const fragen = Object.entries(nachGruppe).filter(([g]) => !KEINE_FRAGE.has(g))
  .reduce((a, [, l]) => a + buendel(l).length, 0);
const ohneMangel = Object.entries(nachGruppe).filter(([g]) => KEINE_FRAGE.has(g))
  .reduce((a, [, l]) => a + l.length, 0);
console.log(`\n${befunde.length} Befunde in ${woerter.size} verschiedenen Woertern`
  + ` — gebuendelt sind es ${fragen} Frage(n)` + (ohneMangel ? `; ${ohneMangel} Befunde davon sind kein Mangel.` : '.'));
/* ⚠️ Der Skelettvergleich kennt keine Bedeutung: أَلِف, أَلْفٌ und أَلَّفَ
   haben dasselbe Skelett und sind drei verschiedene Woerter. Die Zeile ist ein
   Hinweis zum Nachsehen, kein Urteil. [[skelettvergleich_wirft_information_weg]] */
console.log('\n⭐ „DEIN Bestand schreibt …" vergleicht ueber das SKELETT (ohne Harakat).');
console.log('   Meist ist es dasselbe Wort — bei أَلِف/أَلْفٌ/أَلَّفَ aber nicht. Ansehen,');
console.log('   nicht uebernehmen.');
console.log('⚠️  Nicht selbst vokalisieren: Beleg aus dem Madina-Schluessel oder');
console.log('   dem Lehrbuch holen, sonst Elias vorlegen (E.1 gilt auch fuer Harakat).');

zeigeBuchBericht();
process.exit(befunde.length > ohneMangel || waslEichung || namenStreng.befunde.length || texteStreng.befunde.length ? 1 : 0);
