/* data/eselsbruecken.js -- Eselsbruecken fuer die Buchvokabeln
   =============================================================

   WOZU DIESE DATEI UEBERHAUPT EXISTIERT

   Die 171 Lernwoerter aus vocab-data.js tragen ihre Eselsbruecke seit dem
   15.08.2026 im Feld `mnemo` direkt am Eintrag. Fuer die Buchvokabeln geht das
   nicht - und zwar aus zwei verschiedenen Gruenden, die beide zaehlen:

   ⛔ NICHT in data/vokabeln-*.js. Diese Dateien erzeugt
      werkzeuge/hole-vokabeln.mjs neu ("nicht von Hand aendern"). Ein `mnemo`
      dort waere beim naechsten Abzug spurlos weg - ohne Fehlermeldung, ohne
      dass es jemand merkt.

   ⛔ AUCH NICHT in vocab-data.js. Dort haengt LERNBESTAND_IDS (in js/kern.js)
      dran und steuert damit die Freischaltung der Kapitel. 140 neue Eintraege
      haetten die Nebenwirkung, dass diese Woerter als "kennt er schon" gelten.
      Das ist kein Schoenheitsfehler, sondern verschiebt Elias' Lernstand.

   Deshalb diese dritte Datei: eine reine Zuordnung id -> Text. Sie wird von
   eselsbrueckenNachtragen() (js/buecher.js) beim Einhaengen eines Buchs
   angewandt, und zwar NUR dort, wo noch keine Eselsbruecke steht. Vorhandenes
   gewinnt - genau wie bei einhaengen() selbst.

   ---------------------------------------------------------------------------
   WARUM DIESE DATEI IM REPO STEHEN DARF, data/vokabeln-*.js aber nicht

   Die .gitignore dieses Projekts trennt genau so: "Nur die kuratierten, selbst
   formulierten Regeln in grammar-data.js werden committet." Hier steht dieselbe
   Sorte Inhalt - selbst geschriebene Merktexte, keine Ausleitung aus Elias'
   bezahltem arabicroots-Zugang. Es ist keine Vokabelliste: ohne die Buchdatei
   danebengelegt sind das Zahlen und deutscher Fliesstext.

   ✅ ENTSCHIEDEN am 15.08.2026. Elias auf die Frage, ob die Datei ins
   oeffentliche Repo darf: "ja darf". Die .gitignore bleibt unveraendert.

   ⭐ Damit ist die Trennlinie bestaetigt und gilt allgemein fuer dieses Repo:
   selbst geschriebene, kuratierte Inhalte werden committet - Auszuege aus
   Elias' bezahltem arabicroots-Zugang nicht. Genau so steht es schon in der
   .gitignore bei grammar-data.js.

   ---------------------------------------------------------------------------
   WIE DIE TEXTE GEBAUT SIND (Stil bestaetigt von Elias am 15.08.2026 zum
   Geraetemuster von مِرْوَحَةٌ: "so eine hilfe finde ich hilfreicih")

   1. Wurzelfamilie  - das Wort an ein Wort haengen, das er SCHON HAT
   2. Gegenpaar      - heiss/kalt, nah/fern, alle/einige
   3. Wortmuster     - مَـ = Ort · مِـ = Werkzeug · فَعِيلٌ · مُفَعِّلٌ · أَفْعَلُ
   4. Klanghilfe     - nur wo nichts anderes traegt, und IMMER als solche
                       gekennzeichnet ("nur der Klang")

   ⛔ Querverweise gehen ausschliesslich auf Woerter aus vocab-data.js oder auf
   Woerter aus demselben Kapitel. Ein Verweis auf ein Wort, das Elias nicht hat,
   ist wertlos - er kann ihn nicht aufloesen.

   ⚠️ Max. 250 Zeichen je Text. Darueber wird der Kasten auf dem Handy zu hoch
   und die Karte muss gescrollt werden. Geprueft mit scratchpad/pruefe-mnemo.mjs.

   Koranstellen sind belegt, nicht aus dem Gedaechtnis zitiert:
   114:1 und 2:25 wurden mit `node werkzeuge/vers.mjs` nachgeschlagen. */

/* ⛔⛔ MERKHAKEN, DIE EINEN VORHANDENEN ERSETZEN — nur mit Elias' Wort
   ============================================================================
   `eselsbrueckenNachtragen()` in js/buecher.js traegt einen Text NUR nach, wo
   noch keiner steht (`if (w.mnemo) return;`), und das ist richtig: eine
   Buch-Eselsbruecke darf die handverlesene nicht ueberschreiben.

   Es gibt aber den umgekehrten Fall. Elias hat sich zwei Merkhaken selbst in
   die App geschrieben, die seine EIGENE Regel brechen — hoechstens vier
   arabische Woerter am Stueck, sonst ist das Zitat selbst neuer Stoff. Sie
   liegen in seinem Geraetespeicher (`vt_personalVocab`), wo kein Werkzeug
   herankommt; die kuerzeren Fassungen unten wuerden ohne diese Liste nie
   angewandt.

   Elias am 07.09.2026, auf die Frage ob kuerzen: „ja kürzern".

   ⛔ DIESE LISTE WAECHST NUR DURCH SEINE ENTSCHEIDUNG. Sie ueberschreibt
   selbst geschriebenen Text — was ich fuer verbesserungswuerdig halte, gehoert
   ihm vorgelegt, nicht hier eingetragen. Jeder Eintrag nennt den Grund und das
   Datum seiner Zustimmung.
   [[kennzeichen_mit_zwei_ursachen]] [[regel_gilt_nur_mit_begruendung]] */
const ESELSBRUECKEN_ERSATZ = {
  /* 105:1 — sieben Woerter am Stueck, seine Regel erlaubt vier. Gekuerzt auf
     den Teil, der das Wort traegt: كَيْفَ steht darin an dritter Stelle.
     Die deutsche Bedeutung bleibt vollstaendig, nur das arabische Zitat ist
     kuerzer. Zugestimmt am 07.09.2026. */
  'p_1787189022107':
    'Aus dem Vers, den du auswendig kannst: أَلَمْ تَرَ كَيْفَ فَعَلَ — „Siehst du '
    + 'nicht, WIE er verfuhr" (105:1, al-Fīl). Das كَيْفَ steht an dritter Stelle '
    + 'und fragt genau danach: nach dem WIE.',

  /* 67:26 — fuenf Woerter. Das قُلْ faellt weg; es gehoert zur Redeeinleitung
     und nicht zu dem, woran عِنْدَ haengt. Zugestimmt am 07.09.2026. */
  'p_1787190874749':
    'Du sprichst es in al-Mulk: إِنَّمَا الْعِلْمُ عِنْدَ اللَّهِ — „Nur Allah weiß '
    + 'darüber Bescheid", wörtlich „das Wissen ist BEI Allah" (67:26, der Vers '
    + 'beginnt mit قُلْ). Dasselbe عِنْدَ, dieselbe Bedeutung.',
};

const BUCH_ESELSBRUECKEN = {

  /* ---------- Selbst angelegte Woerter (vt_personalVocab, 20.08.2026) ----------

     ⛔ Diese Ids sehen anders aus als die Buchvokabeln: `p_` plus Zeitstempel.
     Sie kommen aus addPersonalVocab() und stehen nur in Elias' localStorage;
     die Zuordnung hier erreicht sie seit js/buecher.js (Aufruf von
     eselsbrueckenNachtragen mit PERSONAL_VOCAB). Ohne diese Zeile waeren die
     Texte geschrieben und nie angezeigt worden.

     Nur die fuenf INHALTSWOERTER haben eine bekommen. Fuer die neun
     Funktionswoerter (لَكَ, فِيْهِ, كَيْفَ, بَعْدَ, عِنْدَ, أَمَامَ, لِمَن,
     حَالُكْ, لَكِ) waere eine Eselsbruecke gestellt: sie sind Grundwortschatz
     und lernen sich ueber den Gebrauch, nicht ueber ein Bild. */
  "p_1787183484954": "Dieselbe Form wie مَشْهُورٌ (berühmt), das du schon hast: مَفْعُولٌ, das Partizip Passiv — „das, was gemacht wurde\". ⭐ Und du kennst zwei weitere aus dem Unterricht: مَجْرُور und مَرْفُوع. مَكْسُورٌ ist also „das Gebrochene\". Wurzel ك س ر.",
  "p_1787185012359": "Die höfliche Anrede, dein „Herr X\". ⭐ Im Islam ist سَيِّدُنَا („unser Herr\") die Anrede für die Propheten — daher kennst du das Wort schon aus dem Mund anderer, auch ohne es gelernt zu haben. Die weibliche Form bildest du wie immer mit der تاء مَرْبُوطة: سَيِّدَةٌ.",
  "p_1787185031977": "Genau سَيِّدٌ plus تاء مَرْبُوطة — die Endung, die du als Fachbegriff schon hast. ⭐ Merke das Paar zusammen, dann hast du zwei Wörter für einen Preis: سَيِّدٌ für den Mann, سَيِّدَةٌ für die Frau. Dieselbe Regel wie bei كَبِيرٌ / كَبِيرَةٌ.",
  "p_1787189845886": "Du hast es auswendig, ohne es zu wissen: وَأَخْرَجَتِ الْأَرْضُ أَثْقَالَهَا — „und die Erde bringt ihre Lasten hervor\" (99:2, az-Zalzala). ⭐ أَخْرَجَ ist die verstärkte Form von خَرَجَ: „herausgehen\" wird zu „herausbringen\". Wurzel خ ر ج.",
  "p_1787191371934": "⚠️ Nicht mit مَكْسُورٌ verwechseln, das du am selben Tag angelegt hast: dort ist die Wurzel ك س ر (brechen), hier ك س ل. Der Unterschied steckt allein im letzten Buchstaben — ر gegen ل. ⭐ كَسْلَانُ hat die Form فَعْلَانُ, die im Arabischen einen Zustand beschreibt, der einen gerade befallen hat.",

  /* ---------- Madina 1, Kapitel 10 ---------- */

  "45899": "Gleiche Form wie جَمِيلٌ (schön) und قَصِيرٌ (kurz): فَعِيلٌ. Ein زَمِيلٌ ist der, der neben dir am selben مَكْتَبٌ (Schreibtisch) sitzt — Kollege oder Mitschüler. Plural زُمَلَاءُ.",

  "45900": "Die Wurzel ز و ج heißt „Paar“ — die Ehefrau ist die eine Hälfte davon. ⚠️ Das و in der Mitte bleibt stehen, der Plural hängt nur an: زَوْجَةٌ → زَوْجَاتٌ, wie سَيَّارَةٌ → سَيَّارَاتٌ und جَامِعَةٌ → جَامِعَاتٌ. Ein weiblicher Plural, der nichts umbaut.",

  "45901": "Zwischen وَلَدٌ (Junge) und بِنْتٌ (Tochter) steht طِفْلٌ: das Kind, ohne dass das Geschlecht mitgesagt wird. Genau dann brauchst du es. Plural أَطْفَالٌ.",

  "45902": "Eine Altersleiter, ganz aus Wörtern, die du hast: طِفْلٌ (Kind, dieses Kapitel), dann وَلَدٌ (Junge), dann فَتًى (junger Mann), dann رَجُلٌ (Mann). Vier Stufen, vier Vokabeln. Das ـً am Ende von فَتًى ist die Besonderheit — dazu der dritte Vorschlag.",

  /* ---------- Kapitel 11 ---------- */

  "45903": "⭐ Aus deiner Dua „Dua vergebung“: إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ — „Du bist verzeihend und liebst das Verzeihen“. تُحِبُّ ist genau dieses Verb in der Gegenwart: أَحَبَّ „er liebte“, تُحِبُّ „Du liebst“. Wer die Dua spricht, hat die Vokabel.",

  /* ---------- Kapitel 12 ---------- */

  "45904": "Du hast schon عَمٌّ (Onkel väterlicherseits). عَمَّةٌ ist dieselbe Wurzel ع م م plus ـة: seine Schwester, also die Tante von Vaters Seite. ⚠️ Nicht mit أُمٌّ (Mutter) verwechseln — die hat أ م م.",

  "45905": "Spiegelbild zu عَمَّةٌ: خَالٌ ist der Onkel von Mutters Seite, خَالَةٌ mit ـة seine Schwester. Merkregel für beide Paare: خ steht für Mutters Seite, ع für Vaters Seite. Vier Wörter, zwei Buchstaben.",

  "45906": "Das ـة macht aus der Gattung das einzelne Stück: شَجَرَةٌ ist EIN Baum. Dasselbe Muster kennst du von بَقَرَةٌ (Kuh) und بَيْضَةٌ (Ei). Plural أَشْجَارٌ.",

  "45907": "Ländername — hier trägt nur der Klang: „Suriya“. Wie أَلْمَانِيَا (Deutschland) und إِنْدُونِيسِيَا (Indonesien), die du schon hast, endet es auf ـِيَا.",

  "45908": "Du kennst مَدْرَسَةٌ (Schule) schon. مُتَوَسِّطَةٌ heißt „mittlere“ — in der Mitte steckt وَسَط. Also die Schule dazwischen: über der Grundschule, unter der ثَانَوِيَّةٌ (weiterführende Schule), die du auch hast.",

  "45909": "Muster مُفَعِّلٌ wie مُدَرِّسٌ (Lehrer) und مُؤَذِّنٌ (Gebetsrufer): مُـ am Anfang, Schadda in der Mitte — bei allen dreien die Person, die etwas regelmäßig tut. Der مُفَتِّشٌ ist der, der nachsieht.",

  "45910": "Gegenstück zu فَتًى (junger Mann): dieselbe Wurzel ف ت ي, mit ـة wird die junge Frau daraus. Genau wie bei عَمٌّ/عَمَّةٌ und خَالٌ/خَالَةٌ macht das ـة aus dem männlichen Wort das weibliche.",

  "45911": "Ländername, nur der Klang: „Malaysia“ ist hörbar drin. Wie أَلْمَانِيَا und سُورِيَا endet es auf ـِيَا. ⚠️ Achte auf das lange ـَا nach dem م — مَا, nicht مَ.",

  "45912": "مَـ am Anfang, ـة am Ende: dieselbe Form wie مَدْرَسَةٌ (Schule) und مَكْتَبَةٌ (Bibliothek) — ein Ort. Ein Königreich ist der Ort, über den ein König herrscht. Plural مَمَالِكُ, ohne Tanwin.",

  /* ---------- Kapitel 13 ---------- */

  "45913": "⭐ Überraschende Verwandtschaft: ضَيْفٌ (Gast) trägt dieselbe Wurzel ض ي ف wie مُضَافْ إِلَيْهِ aus deiner Grammatik. Ein Gast ist der Hinzugekommene — und genau das tut die Idafa: sie fügt hinzu.",

  "45914": "Kurzes Wort mit Sukun in der Mitte, gebaut wie نَجْمٌ (Stern) und لَحْمٌ (Fleisch), die du schon hast: Fatha, Sukun, Endung. Das حَقْلٌ ist das bestellte Feld. Plural حُقُولٌ.",

  "45915": "⭐ Belegt in 114:1 — قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ, „Sag: Ich nehme Zuflucht beim Herrn der Menschen“. Die letzte Sure trägt diesen Namen. النَّاسُ steht immer mit اَلْ und meint die Menschen als Ganzes.",

  "45916": "Das مَـ am Anfang zeigt den Ort: مَطْبَخٌ ist die Küche, مَكْتَبٌ das Büro, مَدْرَسَةٌ die Schule — und مَطْعَمٌ der Ort, an dem gegessen wird. Merk dir die Form, dann brauchst du das Wort nicht einzeln.",

  "45917": "Kennst du aus dem Deutschen als „Scheich“. Im Buch meint es zuerst schlicht den alten Mann — das Gegenstück zu فَتًى (junger Mann) aus Kapitel 10. Plural شُيُوخٌ.",

  "45918": "Im Buch steht das Wort in einer kleinen Familie (Kapitel 13, Seite 74): أَبُوهُنَّ الشَّيْخُ بِلَالٌ. أُمُّهُنَّ أُسْتَاذَتِي — „Ihr Vater ist Scheich Bilal. Ihre Mutter ist meine Professorin.“ Vater Scheich, Mutter Professorin: ein Haus, in dem beide Eltern Wissen weitergeben. Häng sie an den شَيْخٌ aus demselben Kapitel — die beiden gehören als Paar zusammen.",

  "45919": "⚠️ Der Plural passt nicht zum Singular: امْرَأَةٌ wird zu نِسَاءٌ — ein ganz anderes Wort. Das lernst du als Paar, Ableiten hilft hier nicht. Gegenstück ist رَجُلٌ (Mann), das du schon hast.",

  "45920": "Gegenstück zu زَوْجَةٌ (Ehefrau), gleiche Wurzel ز و ج. Der Plural ist أَزْوَاجٌ. ⚠️ Nicht mit زَمِيلٌ (Kollege) verwechseln — زَوْج hat das و in der Mitte.",

  /* ---------- Kapitel 14 ---------- */

  "45921": "Fremdwort mit vierbuchstabiger Wurzel د س ت ر — deshalb passt es in kein Muster, das du kennst. Klanghilfe, nur der Klang: „Dustur“. Die Verfassung ist das Papier, das über allem steht. Plural دَسَاتِيرُ.",

  "45922": "Die قِبْلَةٌ ist die Richtung, der du dich im Gebet zuwendest — zur كَعْبَةٌ (Kaaba), die du schon hast. ⚠️ Verwechslungsgefahr mit قَرِيبٌ (nah): beide beginnen mit ق, die Wurzeln sind aber ق ب ل und ق ر ب.",

  "45923": "Wieder das مَـ für den Ort, wie in مَدْرَسَةٌ und مَطْبَخٌ: مَحْكَمَةٌ ist der Ort, an dem geurteilt wird. Der Plural مَحَاكِمُ steht ohne Tanwin da — das ist kein Tippfehler, sondern gehört zu dieser Pluralform.",

  "45924": "Muster فَعِيلٌ wie جَمِيلٌ (schön), قَصِيرٌ (kurz) und مَرِيضٌ (krank), die du alle hast. Der حَفِيدٌ ist der Sohn deines اِبْنٌ (Sohn) — eine Generation weiter. Plural أَحْفَادٌ.",

  "45925": "Sprich es: ha-DII-qa — „hat ’ne Ecke\". Hinter jedem بَيْت hat einer ’ne Ecke حَدِيقَة, und dort läuft das مَاء.",

  "45926": "Einer der Monate des islamischen Kalenders — hier hilft nur der Klang: „Radschab“. ⚠️ Nicht mit رَجُلٌ (Mann) verwechseln, das du schon hast: رَجَب endet auf ب, رَجُل auf ل.",

  "45927": "Ländername mit اَلْ, wie الْيَابَانُ (Japan), الصِّينُ (China) und الْهِنْدُ (Indien) in deinem Bestand. Klanghilfe, nur der Klang: „al-Yunan“. ⚠️ اليُونَان und الْيَابَان beginnen beide mit الْيَ.",

  "45928": "⭐ Dieselbe Wurzel ط ي ر wie طَائِرٌ (Vogel), das du schon hast. Der مَطَارٌ ist der Ort, an dem geflogen wird — wieder das مَـ für den Ort, wie in مَطْبَخٌ (Küche) und مَدْرَسَةٌ (Schule).",

  "45929": "كُلِّيَّةٌ ist die Fakultät, الطِّبّ die Medizin — und darin steckt طَبِيبٌ (Arzt), das du schon hast. Wurzel ط ب ب mit doppeltem ب, daher die Schadda. Die Fakultät des Arztes.",

  "45930": "Zu أَلْمُهَنْدِسٌ (Ingenieur), das du schon hast: الهَنْدَسَة ist sein Fach. ⚠️ Falle: الْهِنْدُ (Indien) hat dieselben Buchstaben ه ن د und trotzdem nichts damit zu tun — hier trennen nur die Vokale.",

  "45931": "Darin steckt تَاجِرٌ (Händler), das du schon hast: التِّجَارَة ist der Handel, die Fakultät also die des Händlers. Gleiche Wurzel ت ج ر — in Kapitel 24 begegnet dir noch مَتْجَرٌ, der Ort des Handels.",

  "45932": "⭐ Dieselbe Wurzel ش ر ع wie شَارِعٌ (Straße), das du schon hast. Beides ist ein Weg: der شَارِع führt durch die Stadt, die شَرِيعَة durch das Recht. Die Wurzel hält beide zusammen.",

  "45933": "Muster فَعِيلٌ mit Schadda am Ende, wie غَنِيٌّ (reich), das du schon hast. Im selben Feld liegt رَسُولٌ (Gesandter) aus deinem Bestand — andere Wurzel, verwandter Sinn. Plural أَنْبِيَاءُ, ohne Tanwin.",

  /* ---------- Kapitel 15 ---------- */

  "45934": "Ein Satz aus deinem Buch, Madina 1, Kapitel 15, Seite 87. Die Frage: مَتَى ذَهَبَتْ؟ — „Wann ist sie gefahren?“ Die Antwort: ذَهَبَتْ قَبْلَ أُسْبُوعٍ. — „Sie ist vor einer Woche gefahren.“ Lern قَبْلَ أُسْبُوعٍ als festen Baustein. Stell dir vor, du fragst nach jemandem, der verreist ist, und bekommst genau diese zwei Wörter zur Antwort.",

  /* ---------- Kapitel 16 ---------- */

  "45935": "Kurzes Wort mit Sukūn wie نَجْمٌ (Stern), das du auch hast: nah-r, naǧ-m. Der Plural أَنْهَارٌ geht wie بَابٌ → أَبْوَابٌ: vorne ein أَ, vor dem letzten Buchstaben ein langes ā.",

  "45936": "Paar mit نَهْرٌ (Fluss) aus demselben Kapitel, beide kurz und mit Sukun gebaut: نَهْرٌ das süße Wasser, بَحْرٌ das große salzige. Plural بِحَارٌ.",

  "45937": "Vierbuchstabige Wurzel ف ن د ق, deshalb passt kein Muster, das du kennst. Klanghilfe, nur der Klang: „funduq“ klingt an „Fonda“ an, den Gasthof. Plural فَنَادِقُ, ohne Tanwin.",

  /* ---------- Kapitel 17 ---------- */

  "45938": "Muster فَعِيلٌ wie قَصِيرٌ (kurz) und جَمِيلٌ (schön). Inhaltlich gehört es zu فَقِيرٌ und غَنِيٌّ (arm/reich), die du hast: wer فَقِيرٌ ist, sucht رَخِيصٌ. Plural رِخَاصٌ.",

  /* ---------- Kapitel 18 ---------- */

  "45939": "Das Rad. Du hast schon دَرَّاجَةٌ (Fahrrad) und سَيَّارَةٌ (Auto) — beide fahren auf عَجَلَات. Merk dir das Wort über die Dinge, die du schon kennst, nicht über den Klang.",

  "45940": "⚠️ Zwei Plurale, beide richtig: سَنَوَاتٌ und سِنُونَ. Das ist selten genug, um es sich zu merken. Und bau dir die Zeitleiter, deren erste Stufe erst in Kapitel 22 dazukommt: دَقِيقَةٌ (Minute) → يَوْمٌ (Tag) → أُسْبُوعٌ (Woche) → سَنَةٌ (Jahr).",

  "45941": "⭐ Das مِـ am Anfang zeigt das Werkzeug — wie bei مِفْتَاحٌ (Schlüssel), مِلْعَقَةٌ (Löffel), مِكْوَاةٌ (Bügeleisen) und مِرْوَحَةٌ (Ventilator), die du alle schon hast. Das Lineal ist das Werkzeug für die Linie.",

  "45942": "Die Tafel im فَصْلٌ (Klassenzimmer), das du schon hast. Schadda auf dem بّ — sprich das ب doppelt. Merk sie zusammen mit مِسْطَرَةٌ (Lineal): beide gehören ins Klassenzimmer, beide tragen ein س.",

  "45943": "Die Einzelportion auf ـة, wie بَيْضَةٌ (Ei): eine von vielen. Eine رَكْعَة ist ein Durchgang im Gebet. Die Wurzel ر ك ع ist die der Verbeugung — du machst sie in jeder Rakʿa. Plural رَكَعَاتٌ.",

  /* ---------- Kapitel 19 ---------- */

  "45944": "Wurzel ك ل ل mit doppeltem ل, deshalb die Schadda. Gegenstück ist بَعْضٌ (einige) aus Kapitel 24 — lern die beiden als Paar. ⚠️ Nicht mit كَلْبٌ (Hund) verwechseln: كُلّ hat kein ب.",

  "45945": "Muster مُفْتَعِلٌ: مُـ am Anfang, ein ـتَـ eingeschoben. Wurzel خ ل ف. Wenn Dinge مُخْتَلِف sind, gehören sie gerade nicht zusammen — das ist der ganze Inhalt des Worts.",

  "45946": "Ländername, nur der Klang: „Uruubba“. ⚠️ Die Schadda auf dem بّ ist die Falle — doppeltes b. Reiht sich bei آسِيَا (Asien) aus Kapitel 21 ein.",

  "45947": "Das längste Wort des Kapitels, und nur Klang: „Yughuslafiya“. Zerleg es beim Lesen in drei Häppchen: يُو-غُوسْ-لَافِيَا. Der Staat existiert heute nicht mehr — das Wort steht so im Lehrbuch.",

  "45948": "⚠️ Falle: dieselbe Wurzel ث م ن wie ثَمَانِيَةٌ (acht) aus Kapitel 24 — mit dem Preis hat die Acht aber nichts zu tun. Merk sie über die Länge: ثَمَن kurz, ثَمَانِيَة lang. Plural أَثْمَانٌ.",

  "45949": "Die Hälfte. Häng es an die Zahlen aus Kapitel 24: die Hälfte von عَشَرَةٌ (zehn) ist خَمْسَةٌ (fünf). Kurzes Wort mit Sukun, Wurzel ن ص ف. Plural أَنْصَافٌ.",

  "45950": "Eine kleine Münzeinheit, wie bei uns der Cent. Klanghilfe, nur der Klang: „Qirsch“ — im Deutschen klingt der „Groschen“ ähnlich. Plural قُرُوشٌ.",

  "45951": "Muster فَاعِلٌ wie جَالِسٌ (sitzend) und وَاقِفٌ (stehend), die du hast: der im Zustand. Der رَاكِب ist der Aufsitzende — in der سَيَّارَةٌ (Auto) oder auf dem جَمَلٌ (Kamel). Plural رُكَّابٌ.",

  "45952": "Wurzel س أ ل. ⚠️ Die Schreibfalle ist das Hamza: im Singular sitzt es auf einem و (ؤ), im Plural أَسْئِلَةٌ auf einem ي (ئ). Dasselbe Wort, zwei Sitze.",

  /* ---------- Kapitel 20 ---------- */

  "45953": "⚠️⚠️ Sehr enge Falle: كَلِمَةٌ (Wort, ك ل م) und قَلَمٌ (Stift, ق ل م), das du schon hast. Ein einziger Punkt trennt ك von ق. Merksatz: Mit dem قَلَم schreibst du die كَلِمَة.",

  "45954": "⭐ Du hast schon حَرْفُ الْجَرِّ (Genitiv-Präposition) — dort steckt genau dieses Wort. حَرْفٌ ist der Buchstabe, in der Grammatik aber auch das Partikelwort. Plural حُرُوفٌ.",

  "45955": "⭐ Die Wurzel د ر س kennst du jetzt dreifach: مُدَرِّسٌ (Lehrer), مَدْرَسَةٌ (Schule) — und دَرْسٌ, die Lektion selbst. Der Lehrer gibt den Unterricht in der Schule. Drei Wörter, eine Wurzel.",

  /* ---------- Kapitel 21 ---------- */

  "45956": "Muster فَاعِلٌ wie وَاقِفٌ (stehend), das du hast — beide beginnen sogar mit وَا. Neben كَبِيرٌ (groß), aber وَاسِعٌ meint den Platz darin: eine غُرْفَةٌ ist وَاسِعَة, wenn viel hineinpasst.",

  "45957": "Nur der Klang: „Asiya“. Das آ am Anfang ist ein langes A mit Madda — dasselbe Zeichen wie in الْآنَ (jetzt), das du schon hast. Reiht sich bei أُورُوبَّا (Europa) ein.",

  /* ---------- Kapitel 22: die Farben ---------- */

  "45958": "⭐ Alle sechs Farben folgen einem Muster أَفْعَلُ: أَحْمَرُ · أَزْرَقُ · أَخْضَرُ · أَسْوَدُ · أَصْفَرُ · أَبْيَضُ. Keine trägt ein Tanwin. Lern sie als Block. ⚠️ حِمَارٌ (Esel) hat dieselben Buchstaben ح م ر.",

  "45959": "Aus dem Farbblock أَفْعَلُ. Klanghilfe, nur der Klang: „azraq“ — das Blau des بَحْرٌ (Meer) aus Kapitel 16. Plural زُرْقٌ, ohne das أَ am Anfang.",

  "45960": "Aus dem Farbblock أَفْعَلُ. Grün wie die شَجَرَةٌ (Baum) und das حَقْلٌ (Feld), beide aus diesem Buch. ⚠️ أَخْضَر und أَحْمَر sind gleich gebaut — achte auf den zweiten Buchstaben: خ gegen ح.",

  "45961": "Aus dem Farbblock أَفْعَلُ, Gegenstück zu أَبْيَضُ (weiß) — merk die beiden immer als Paar. Der Stein in der كَعْبَةٌ heißt الْحَجَر الْأَسْوَد, „der schwarze Stein“; حَجَرٌ und كَعْبَةٌ hast du beide schon.",

  "45962": "Aus dem Farbblock أَفْعَلُ. ⚠️ Verwechslungsgefahr mit عُصْفُورٌ (Spatz), das du schon hast: beide tragen ص und ف, sind aber verschiedene Wörter. Plural صُفْرٌ.",

  "45963": "⭐ Die stärkste Farbbrücke: أَبْيَضُ (weiß) und بَيْضَةٌ (Ei) teilen die Wurzel ب ي ض, und das Ei hast du schon. Ein Ei ist weiß. Gegenstück: أَسْوَدُ (schwarz). Plural بِيضٌ.",

  "45964": "Städtename ohne Tanwin — بَغْدَادُ endet auf ـُ. Klanghilfe, nur der Klang: „Baghdad“, das kennst du längst. Merk es neben الْقَاهِرَةُ (Kairo) aus deinem Bestand: beide Hauptstädte, beide ohne Tanwin.",

  "45965": "⭐ Wurzel ج د د — dieselbe wie in جَدِيدٌ (neu), das du schon hast. Merkbild: die neue Stadt am Meer. Schadda auf dem دّ, Endung ـُ ohne Tanwin wie bei den anderen Städtenamen hier.",

  "45966": "Du hast schon كُوبٌ (Tasse/Becher). Der فِنْجَان ist die kleine Tasse für شَايٌ (Tee) und قَهْوَةٌ (Kaffee) — beide hast du auch. Vierbuchstabige Wurzel, deshalb kein Muster. Plural فَنَاجِينُ.",

  "45967": "Muster فَعِيلَةٌ, Wurzel د ق ق mit doppeltem ق. Häng sie an deine Zeitleiter: دَقِيقَةٌ (Minute) → يَوْمٌ (Tag) → أُسْبُوعٌ (Woche, Kapitel 15) → سَنَةٌ (Jahr, Kapitel 18) — die beiden hinteren Stufen kommen erst noch. Plural دَقَائِقُ, ohne Tanwin.",

  "45968": "Eines der häufigsten Verben im Koran. Dieselbe Wurzel sprichst du in den Suren, die du auswendig kannst: قُلْ هُوَ ٱللَّهُ (112:1) und قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ (109:1) — قُلْ ist der Befehl „sag!“. Die Wurzel ق و ل hat ein و in der Mitte, das in قَالَ zum langen ـَا wird — deshalb siehst du das و dort gar nicht.",

  /* ---------- Kapitel 23 ---------- */

  "45969": "Nur der Klang: „Istanbul“. Ohne Tanwin, endet auf ـُ wie بَغْدَادُ und جُدَّةُ aus Kapitel 22. Zerleg es beim Lesen: إِسْـ طَنْـ بُولُ.",

  "45970": "Nur der Klang: „Waschintun“. ⚠️ Die Schreibfalle ist das ط, nicht ت — genau da verschreibt man sich. Ohne Tanwin, wie alle Städtenamen dieses Kapitels.",

  "45971": "⭐ Wurzel ط و ف — dieselben Buchstaben wie im طَوَاف, dem Umkreisen der كَعْبَةٌ, die du schon hast. Die Stadt الطَّائِف liegt nahe Mekka. Mit اَلْ und ohne Tanwin.",

  /* ---------- Kapitel 24: Pronomen ---------- */

  "50154": "Lern die Reihe als Block, nicht einzeln: أَنَا (ich) · نَحْنُ (wir) · أَنْتَ (du) · هُوَ (er) · هِيَ (sie). Fünf Wörter, ein Durchgang. Einzeln gelernt verwechselst du sie garantiert.",

  "50155": "Die Mehrzahl zu أَنَا (ich). Merk das Paar am Anfangsbuchstaben: أَنَا beginnt mit أ und meint einen, نَحْنُ beginnt mit ن und meint mehrere.",

  "50156": "„Du“ zu einem Mann. Beginnt wie أَنَا (ich) mit أَنْ — der Unterschied steckt ganz am Ende: أَنَا endet auf ـَا, أَنْتَ auf ـتَ. ⚠️ Genau dort passieren die Fehler.",

  "50157": "Paar mit هِيَ (sie): هُوَ hat das و und meint „er“, هِيَ hat das ي und meint „sie“. Merkbrücke über den Vokal — هُـ mit Damma männlich, هِـ mit Kasra weiblich. Dieselbe Trennung siehst du bei هَذَا und هَذِهِ.",

  "50158": "Gegenstück zu هُوَ (er): ي heißt sie, و heißt er. Wenn du unsicher bist, sprich es laut — هِيَ klingt schlank, wie das ي aussieht. Dasselbe ي steckt in هَذِهِ (diese), ebenfalls weiblich.",

  "50159": "Die Mehrzahl zu هُوَ (er): aus einem wird eine Gruppe. Merk die kurze Kette هُوَ → هُمْ, beide mit هُـ am Anfang. Das ـمْ am Ende steht für die Gruppe.",

  "50160": "⭐ Die Vierertafel, die alles ordnet — nah/fern gegen männlich/weiblich: هَذَا dieser (nah, m.) · هَذِهِ diese (nah, w.) · ذَلِكَ jener (fern, m.) · تِلْكَ jene (fern, w.). Nah beginnt mit هَـ, fern nicht.",

  "50161": "Weibliche Form zu هَذَا, beide „nah“. Erkennungszeichen ist das ذِهِ mit Kasra — schlank wie هِيَ (sie). Die Gegenstücke in der Ferne sind ذَلِكَ (m.) und تِلْكَ (w.).",

  "50162": "„Fern“ heißt hier: kein هَـ am Anfang. ذَلِكَ ist das ferne Gegenstück zu هَذَا (dieser). Verknüpf es mit بَعِيدٌ (fern) aus deinem Bestand — und هَذَا mit قَرِيبٌ (nah).",

  "50163": "Fern und weiblich, das Gegenstück zu هَذِهِ (diese). Die vier zusammen: هَذَا · هَذِهِ nah, ذَلِكَ · تِلْكَ fern. ⚠️ تِلْكَ beginnt mit ت, nicht mit ذ wie ذَلِكَ.",

  "50164": "Mehrzahl zu هَذَا und هَذِهِ — und wieder gilt: nah beginnt mit هَـ. Das Gegenstück in der Ferne ist أُولَئِكَ (jene). In deinen Daten steht هَؤُلَاءِ ohne Geschlechtsangabe, anders als im Singular.",

  "50165": "Fern und Mehrzahl, Gegenstück zu هَؤُلَاءِ (diese). ⚠️ Schreibfalle: nach أُو folgt ein لَـ, das ا wird nicht gesprochen. Die Endung ـئِكَ teilt es mit ذَلِكَ und تِلْكَ.",

  "50166": "Verbindet zwei Sätze: „der Mann, DER …“. Die Mehrzahl ٱلَّذِينَ steht in der Fātiḥah: صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ (1:7) — „den Weg derjenigen, denen Du Gunst erwiesen hast“. Merk die Schadda auf dem لّ.",

  /* ---------- Kapitel 24: Frage- und Funktionswörter ---------- */

  "50167": "Leitet eine Ja/Nein-Frage ein — dieselbe Aufgabe wie أَ, das du schon hast. Wie genau sich die beiden unterscheiden, ist in deinen Regeln noch offen. Fürs Lernen reicht: هَلْ steht als eigenes Wort davor, أَ klebt am Folgewort.",

  "50168": "⚠️⚠️ Die gefährlichste Verwechslung des Kapitels: مَنْ (wer) und مِنْ (von/aus), das du schon hast. Gleiche Buchstaben, nur der Vokal trennt sie — Fatha heißt wer, Kasra heißt von. Sprich beide beim Lernen laut mit.",

  "50169": "Häng es an die Fragewörter, die du schon hast: أَيْنَ (wo), مَا (was), لِمَاذَا (warum) — dazu jetzt مَتَى (wann) und مَنْ (wer). Lern sie als Kette ab: wer, was, wo, wann, warum.",

  "50170": "Fragt nach der Auswahl: nicht „was“, sondern „welches von diesen“. Verwandt im Schriftbild mit أَيْنَ (wo), das du hast — beide beginnen mit أَيْ. Die Schadda auf dem يّ ist das Erkennungszeichen.",

  "50171": "Kurzes Wort, große Wirkung: مَعَ heißt „zusammen mit“. Stell es zu den Präpositionen, die du schon hast — مِنْ (von), إِلَى (nach), فِي (in), عَلَى (auf). Dort gehört es hin.",

  "50201": "Der Gegensatz-Anschluss: „…, aber …“. ⚠️ Erkennungszeichen ist die Schadda auf dem نّ. Dieselbe Schadda trägt كَأَنَّ (als ob), das du in diesem Kapitel ebenfalls lernst — merk die beiden zusammen.",

  "50285": "Du kennst es aus dem Dialog von Kapitel 13 — dort hast du „Einige“ danebengeschrieben: بَعْضُهُمْ, einige von ihnen. Es steht immer vor dem, wovon es ein Teil ist: بَعْضُ الطُّلَّابِ, einige der Studenten. Gebaut wie eine Genitivverbindung: vorn ohne Tanwīn, das Wort dahinter im Genitiv.",

  "50287": "Zusammengesetzt aus كَـ („wie“) und أَنَّ — daher „als ob“. Trägt dieselbe Schadda wie لَكِنَّ (aber) aus demselben Kapitel. Beide schließen einen ganzen Satz an, kein einzelnes Wort.",

  "50289": "Steht IMMER hinter dem Wort, das es verstärkt: كَبِيرٌ جِدًّا heißt „sehr groß“. Erkennungszeichen sind das ـًا am Ende und die Schadda auf dem دّ. Genauso gebaut wie شُكْرًا (danke).",

  "50290": "Das ـًا am Ende hat es mit جِدًّا gemeinsam — beide sind feste Ausdrücke, die so und nicht anders stehen. شُكْرًا جَزِيلًا heißt „vielen Dank“; جَزِيلٌ (reichlich) lernst du in diesem Kapitel gleich mit.",

  /* ---------- Kapitel 24: Nomen und Adjektive ---------- */

  "50312": "Muster مُفْعِلٌ mit مُـ am Anfang, wie مُدَرِّسٌ (Lehrer) und مُؤَذِّنٌ (Gebetsrufer): die Person, die etwas tut. Wurzel س ل م — dieselben drei Buchstaben, die im Gruß السَّلَامُ عَلَيْكُمْ stecken.",

  "50338": "⭐ Doppelt verankert: die Wurzel ت ج ر kennst du von تَاجِرٌ (Händler), und das مَـ zeigt wieder den Ort — wie in مَطْبَخٌ und مَكْتَبٌ. Der مَتْجَر ist der Ort des Händlers. Gleiche Bedeutung wie دُكَّانٌ.",

  "50357": "Bild: der مُدَرِّس kommt غَضْبَان in den فَصْل — und mit einem Schlag ist es still. Das lange -aan am Ende ist das Grollen, das noch nachhallt.",

  "50358": "Muster فَاعِلٌ wie جَالِسٌ (sitzend), وَاقِفٌ (stehend) und طَالِبٌ (Student), die du alle hast: die Person im Zustand. عَاقِلٌ ist, wer seinen Verstand gebraucht.",

  "50387": "Wurzel ح ج ج mit doppeltem ج, deshalb die Schadda — genau wie bei حَارٌّ (heiß, ح ر ر) und حَادٌّ (scharf, ح د د), die du schon hast. Alle drei: Form فَاعِلٌ, zwei gleiche Buchstaben zusammengezogen.",

  "50466": "Verb mit Hamza in der Mitte: د أ ب. Genau das ist die Besonderheit — beim Sprechen setzt du in der Mitte kurz ab. Bedeutung: dranbleiben, ohne nachzulassen.",

  /* ---------- Kapitel 24: die Grammatikbegriffe ---------- */

  "50467": "⭐ Das kennst du halb: es gehört zu اِسْمٌ مَجْرُورٌ und مُضَافْ إِلَيْهِ aus deinem Bestand. Der مُبْتَدَأ ist „das Angefangene“ — er steht am Anfang des Nominalsatzes. Gleiche Wurzel ب د أ wie اِبْتِدَائِيٌّ.",

  "50468": "⭐ Merk die Dreiergruppe der Satzrollen zusammen: فَاعِلٌ (wer tut) · مَفْعُولٌ بِهِ (an wem getan wird) · مُبْتَدَأٌ (Anfang des Nominalsatzes). Alle drei aus diesem Kapitel — einzeln gelernt verwechselst du sie.",

  "50469": "Dieselbe Form فَاعِلٌ, die du von جَالِسٌ (sitzend) und طَالِبٌ (Student) kennst: der Handelnde. Hier ist es zugleich der Name der Satzrolle — der فَاعِل ist der, der tut. Gegenstück: مَفْعُولٌ بِهِ.",

  "50470": "⭐ Drei Kasusnamen, ein Muster مَفْعُولٌ: مَرْفُوعٌ (Nominativ) · مَنْصُوبٌ (Akkusativ) · مَجْرُورٌ (Genitiv). Das letzte hast du schon als اِسْمٌ مَجْرُورٌ. Lern sie als Dreierblock, nur die Wurzel wechselt.",

  "50471": "Der mittlere der drei Kasusnamen: مَرْفُوعٌ · مَنْصُوبٌ · مَجْرُورٌ. Alle drei nach dem Muster مَفْعُولٌ gebaut — wenn du eines erkennst, erkennst du alle. Wurzel hier: ن ص ب.",

  "50472": "Das kennst du schon halb: اِسْمٌ مَجْرُورٌ steht in deinem Bestand, حَرْفُ الْجَرِّ ebenso. Beide teilen die Wurzel ج ر ر mit doppeltem ر — daher die Schadda in الْجَرِّ. Der dritte im Bunde: مَرْفُوعٌ und مَنْصُوبٌ.",

  "50473": "⭐ Du hast schon مُضَافْ إِلَيْهِ (Besitzer). مُضَافٌ ist der andere Teil derselben Verbindung: das Besessene. Beide teilen die Wurzel ض ي ف mit ضَيْفٌ (Gast) aus Kapitel 13 — was hinzukommt, wird angefügt.",

  "50474": "Der Name der ganzen Konstruktion, die aus مُضَافٌ und مُضَافْ إِلَيْهِ besteht — beide hast du. Wurzel ض ي ف, dieselbe wie bei ضَيْفٌ (Gast): das Hinzugefügte.",

  "50428": "Das Wort, das ein Nomen näher beschreibt — بَيْتٌ كَبِيرٌ, „ein großes Haus“; beide Wörter hast du. Wurzel ن ع ت. ⚠️ Anders als فَاعِلٌ und مُبْتَدَأٌ ist das نَعْت keine Rolle im Satz, sondern eine Beigabe zum Nomen.",

  /* ---------- Kapitel 24: Länder und Zugehörigkeit ---------- */

  "50480": "Ländername, nur der Klang: „Faransa“. Reiht sich bei أَلْمَانِيَا (Deutschland) und إِنْجِلْتَرَا (England) ein, die du schon hast. ⚠️ Es endet auf ـَا, nicht auf ـِيَا wie أَلْمَانِيَا.",

  "50498": "⭐ Direkt aus الْيَابَانُ (Japan), das du schon hast: Land plus ـِيٌّ ergibt die Zugehörigkeit. Dasselbe siehst du bei إِنْجِلِيزِيَّةٌ (Englisch) und عَرَبِيَّةٌ (Arabisch) in deinem Bestand. Die Schadda gehört dazu.",

  "50503": "Gleiche Wurzel ب د أ wie مُبْتَدَأٌ aus diesem Kapitel — beides hat mit „Anfang“ zu tun. Die Endung ـِيٌّ macht daraus ein Eigenschaftswort, genau wie bei يَابَانِيٌّ (japanisch). Die اِبْتِدَائِيَّة ist die Grundschule.",

  /* ---------- Kapitel 24: Universität und Alltag ---------- */

  "50172": "„Gegenseitiges“ steckt schon in der deutschen Übersetzung — im Arabischen trägt es der Bau: das تَـ am Anfang und das ـَا in der Mitte. Wurzel ع ر ف. Nicht „kennen“, sondern einander kennenlernen.",

  "50173": "Ein Gespräch zwischen zweien, Wurzel ح و ر. Klanghilfe, nur der Klang: „hiwar“ — im Deutschen gibt es keinen Anknüpfungspunkt. Merk es neben تَعَارُفٌ aus demselben Kapitel: beim Kennenlernen führt man einen حِوَار.",

  "50174": "Muster مُفْعِلٌ mit مُـ, wie مُدَرِّسٌ (Lehrer) und مُسْلِمٌ (Muslim): die Person, die etwas tut. Der مُرْشِد ist der, der den Weg weist — dein Studienberater. Wurzel ر ش د.",

  "50175": "Endet auf ـة und meint eine Einrichtung, wie مَكْتَبَةٌ (Bibliothek) und جَامِعَةٌ (Universität), die du hast. Die عِمَادَة ist die Verwaltung einer Fakultät. ⚠️ Nicht mit عَمَّةٌ (Tante) verwechseln.",

  "50176": "Beginnt mit اِسْتِـ — dieselbe Silbe, die مُسْتَشْفًى (Krankenhaus) und مُسْتَوْصَفٌ (Klinik) aus deinem Bestand tragen. Das Formular ist das Blatt, das du in der عِمَادَةٌ (Dekanat) ausfüllst. Plural اِسْتِمَارَاتٌ.",

  "50177": "⚠️ Falle: Wurzel س ك ن — dieselben Buchstaben wie in سِكِّينٌ (Messer), das du schon hast. Mit dem Wohnen hat das Messer nichts zu tun, hier trennen nur die Vokale. إِسْكَان ist das Wohnungswesen.",

  "50178": "Muster فَعِيلٌ wie جَمِيلٌ (schön) und قَصِيرٌ (kurz). Du triffst es fast nur in einer Wendung: شُكْرًا جَزِيلًا, „vielen Dank“ — und شُكْرًا lernst du hier mit. ⚠️ جَزِيل und جَمِيل trennt ein Buchstabe.",

  "50179": "Wurzel ش ع ب. Singular mit Sukun (شُعْبَةٌ), Plural mit Fatha (شُعَبٌ) — das ist der ganze Unterschied im Schriftbild, und genau daran erkennst du ihn. Die شُعْبَة ist ein Teil einer كُلِّيَّة.",

  "50180": "⭐ Endet auf ـً ى — genauso wie مُسْتَشْفًى (Krankenhaus), das du schon hast, und beide beginnen mit مُسْتَـ. Wenn du eines schreiben kannst, kannst du das andere. Plural مُسْتَوَيَاتٌ.",

  "50181": "⭐ Vervollständigt deine Himmelsrichtungen: شَرْقٌ (Osten) und غَرْبٌ (Westen) hast du schon, jetzt kommt جَنُوبٌ (Süden) dazu. Wurzel ج ن ب. Merk alle drei an einer Karte, nicht einzeln.",

  "50182": "Muster مُفَعِّلٌ mit Schadda, wie مُدَرِّسٌ (Lehrer) und مُؤَذِّنٌ (Gebetsrufer), die du hast. Gut zu merken: Der مُؤَذِّن zum Fadschr kommt مُبَكِّرٌ — früh. Wurzel ب ك ر.",

  "50183": "Wurzel ف ط ر — dieselben drei Buchstaben stecken in عِيد الْفِطْر, dem Fest des Fastenbrechens. Das فَطُور ist die Mahlzeit, die das Fasten der Nacht bricht. Deshalb heißt es beides: Frühstück und Fastenbrechen.",

  "50184": "Muster فَاعِلَةٌ wie نَافِذَةٌ (Fenster), das du schon hast. Die deutsche Übersetzung „Vorgeschichte“ sagt schon alles: der Fall, der vorangegangen ist. Plural سَوَابِقُ, ohne Tanwin.",

  "50185": "Muster فَاعِلٌ wie جَالِسٌ (sitzend) und وَاقِفٌ (stehend). Inhaltlich steht es neben نَظِيفٌ (sauber) und gegen وَسِخٌ (schmutzig) — beide hast du schon. Plural أَطْهَارٌ.",

  "50186": "Sehr kurzes Wort mit Schadda: ف ذ ذ, zwei gleiche Buchstaben zusammengezogen — wie bei قِطٌّ (Katze) und حَارٌّ (heiß), die du hast. Bedeutung: einzeln, einzigartig. Plural أَفْذَاذٌ.",

  "50187": "Muster فَاعِلَةٌ wie نَافِذَةٌ (Fenster). Die خَاصِرَة ist die schmale Stelle zwischen Rippen und Hüfte. Reih sie bei deinen Körperteilen ein: أَنْفٌ, أُذُنٌ, عَيْنٌ, يَدٌ, رِجْلٌ — die hast du alle.",

  "50188": "Beginnt mit تَـ und hat ein ـِيـ vor der Endung — die Form für den Vorgang selbst. Das Gegenteil im Sinn ist مُبَكِّرٌ (früh) aus demselben Kapitel. Merk das Paar: zu früh gegen zu spät.",

  "50189": "Wurzel ه و ي. ⚠️ Sieht حِوَارٌ (Dialog) aus demselben Kapitel ähnlich, und beide sind neu — هِوَايَة beginnt mit هـ, حِوَار mit حـ. Zwei ganz verschiedene Wörter. Plural هِوَايَاتٌ.",

  "50190": "Wurzel ف ر ع. Der فَرْع ist der Zweig — am Baum (شَجَرَةٌ aus Kapitel 12) genauso wie bei einer Firma. Plural فُرُوعٌ, dasselbe Muster wie حُقُولٌ zu حَقْلٌ.",

  "50191": "Die Einzelportion auf ـة, wie بَيْضَةٌ (Ei) und شَجَرَةٌ (Baum): das ـة macht aus der Masse das einzelne Stück. Eine لُقْمَة ist ein Bissen Brot. Plural لُقَمٌ.",

  "50192": "Ein Wort ohne Brücke im Bestand — hier hilft nur Wiederholung, und das sage ich lieber, als etwas zu erfinden. Wurzel م ث ل, Bedeutung: einer Anweisung genau folgen. Endung ـَال wie bei إِسْكَانٌ aus diesem Kapitel.",

  "50193": "Wurzel ض ح ي — dieselben Buchstaben wie in عِيد الْأَضْحَى, dem Opferfest. Die أُضْحِيَة ist das Tier, das dabei geschlachtet wird. Wenn du das Fest kennst, kennst du das Wort. Plural أَضَاحِيُّ.",

  "50194": "Muster فَاعُولَةٌ. Klanghilfe, nur der Klang: „qarura“ — das rollende ر klingt wie eine Flasche, die über den Tisch rollt. Plural قَوَارِيرُ, ohne Tanwin.",

  "50195": "Muster فَاعِلٌ wie طَائِرٌ (Vogel), das du schon hast — beide mit dem ئ in der Mitte. ⚠️ Nicht mit سُؤَالٌ (Frage) aus Kapitel 19 verwechseln: die Wurzeln sind س ي ل und س أ ل, und das Hamza sitzt anders.",

  "50196": "⭐ Genau das, was du gerade tust. Beginnt mit اِسْتَـ — dieselbe Silbe wie مُسْتَشْفًى (Krankenhaus) und مُسْتَوًى (Niveau). Wurzel ذ ك ر, dieselben drei Buchstaben wie in ذِكْر, dem Gedenken.",

  "50197": "Wurzel ف ض ل — dieselben Buchstaben wie in فَضْل, „Vorzug, Güte“. ⚠️ Nicht mit فَصْلٌ (Klassenzimmer/Kapitel) verwechseln, das du schon hast: hier ض, dort ص. Ein Zahn Unterschied, zwei Wörter.",

  "p_1787184718572": "لِ + مَنْ — beide Teile hast du längst einzeln: لِ ist der fünfte Ḥarf ǧarr aus Folge 9 („gehört\"), مَنْ das Fragewort für Personen aus Folge 2. Zusammen fragt es nach dem Besitzer: لِمَنِ الْكِتَابُ؟ — „Wem gehört das Buch?\"",

  "p_1787185309933": "Du kennst den Vers auswendig: أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ — „Haben Wir dir nicht deine Brust aufgetan\" (94:1, aš-Šarḥ, erster Vers). Genau dieses لَكَ heißt „für dich\" — und im selben Vers steht صَدْرَكَ mit demselben كَ.",

  "p_1787185328882": "Genau لَكَ, nur mit Kasra statt Fatḥa — das ist der ganze Unterschied: لَكَ zu einem Mann, لَكِ zu einer Frau. ⭐ Das ist dieselbe Trennung wie bei ـكَ und ـكِ aus Folge 15, und wie bei أَنْتَ / أَنْتِ.",

  "p_1787188396011": "Ein Ẓarf und zugleich Muḍāf: das Wort danach steht im Genitiv. Dein eigener Satz zeigt es — الْمَكْتَبَةُ بَعْدَ الْمَسْجِدِ, „die Bibliothek ist nach der Moschee\". ⭐ Genau wie تَحْتَ, أَمَامَ und خَلْفَ aus Folge 12, die du schon hast.",

  "p_1787189022107": "Du kennst es aus dem Vers, den du auswendig kannst: أَلَمْ تَرَ كَيْفَ فَعَلَ — „Siehst du nicht, WIE er verfuhr\" (105:1, al-Fīl). Das كَيْفَ steht dort an dritter Stelle und fragt genau danach: nach dem WIE.",

  "p_1787189076593": "حَال („Zustand\") + كَ („dein\") — die Besitzendung aus Folge 15. ⭐ Und deine Regel possessiv-ist-idafa-01 aus Folge 16 sagt, warum: die Endung IST ein Muḍāf ilayh, das Wort davor also ein Muḍāf. Es ist eine Iḍāfa wie كِتَابُ الْمُدَرِّسِ, nur mit Endung statt zweitem Wort.",

  "p_1787189287368": "Eines der drei Ortswörter aus Folge 12, die du zusammen gelernt hast: تَحْتَ (unter), أَمَامَ (vor), خَلْفَ (hinter). ⭐ Merk sie als Trio — wer eines vergisst, holt es über die anderen zurück.",

  "p_1787189488747": "فِي + هُ, und die Regel für den Vokalwechsel hast du aus Folge 16: nach einem Kasra wird das هُ zu هِ. فِي endet auf Kasra — also فِيهِ, nicht fīhu. Dein Lehrer sagt dazu: „auf ein Kasra folgt nur schwer eine Ḍamma.\"",

  "p_1787190874749": "Du sprichst es in al-Mulk: إِنَّمَا الْعِلْمُ عِنْدَ اللَّهِ — „Nur Allah weiß darüber Bescheid\", wörtlich „das Wissen ist BEI Allah\" (67:26). Dasselbe عِنْدَ, dieselbe Bedeutung.",


  "46401": "In aš-Šarḥ, die du auswendig kannst, steht ٱلَّذِيٓ أَنقَضَ ظَهْرَكَ (94:3) — „die deinen Rücken niederdrückte“. Gemeint ist وِزْرَكَ, deine Last. Im Deutschen ist „Last“ weiblich, im Arabischen ist وِزْر männlich — deshalb الَّذِي. Wäre das Wort davor weiblich, stünde الَّتِي. ⭐ Das ist die ganze Regel: nicht ob Person oder Sache entscheidet, sondern allein das GESCHLECHT des Wortes davor.",

  "45972": "„Nazar“ kennst du, ohne es gelernt zu haben: so nennen Türken, Bosnier und viele Araber den Blick — vor allem den bösen Blick, vor dem man Zuflucht bei Allah sucht. Das ist dieses Wort. نَظَرَ ist das Verb dazu: er hat geblickt, hingeschaut.",
  "45973": "اِسْتَمَعَ ist das absichtliche Zuhören — die Vorsilbe اِسْتَـ heißt „von sich aus, gezielt\". Dieselbe Vorsilbe steckt in zwei Wörtern, die du schon hast: مُسْتَشْفًى (Krankenhaus) und مُسْتَوْصَفٌ (Klinik). Wer اِسْتَمَعَ sagt, hört nicht zufällig, sondern setzt sich hin und hört zu.",

  "45974": "Das Fest ʿĪd heißt wörtlich „das Wiederkehrende\" — und kommt von genau dieser Wurzel ع و د. أَعَادَ ist also „etwas wiederkommen lassen\", auf Deutsch: wiederholen. Jedes Jahr kehrt das Fest zurück; jedes Mal, wenn du eine Vokabel wiederholst, lässt du sie zurückkehren.",

  "45975": "Du kennst den Fachbegriff اِسْمُ الْإِشَارَة — das Hinweiswort (هَذَا, ذَلِكَ, هَذِهِ). Genau daher kommt أَشَارَ: es heißt „hinweisen, zeigen\". Ein اِسْمُ الْإِشَارَة ist das Wort, mit dem man zeigt.",

  "45976": "Sure asch-Scharḥ sagt zu dir: وَوَضَعْنَا عَنْكَ وِزْرَكَ — „und Wir haben dir deine Last abgenommen\" (94:2). Dort steht genau dein Verb: etwas ablegen, niederlegen. وَضَعَ ist das Hinlegen.",

  "45977": "Beim Aufrichten aus der Verbeugung im Gebet sagt man „samiʿa llāhu li-man ḥamidah\" — „Allah hört den, der Ihn lobt\". Das allererste Wort davon ist genau deine Vokabel: سَمِعَ.",

  "45978": "Das doppelte ت in رَتَّبَ ist eine شَدَّة — eines der fünf شَكْل aus deinen Regeln. Die شَدَّة macht aus einem einfachen Verb ein „mit Nachdruck\"-Verb: nicht nur hinlegen, sondern ordnen, sortieren, in eine Reihe bringen.",
  "45979": "تَبَادَلَ heißt „gegenseitig austauschen\" — und das Gegenseitige steckt im Bauplan: تَـ am Anfang plus ein langes ā in der Mitte bedeutet immer „miteinander, hin und her\". Zwei Leute tauschen Bilder aus, keiner tut es allein.",

  "45980": "أَجَابَ (antworten) und جَوَابٌ (Antwort) stehen im selben Kapitel und haben dieselbe Wurzel ج و ب. Das eine ist die Tat, das andere das Ergebnis. Wer das Paar zusammen lernt, hat zwei Vokabeln für eine.",

  "45981": "Al-Qurʾān, der Name des Buches selbst, kommt aus derselben Wurzel ق ر أ: das, was gelesen und vorgetragen wird. Und wer ihn vorträgt, heißt قَارِئ — der Titel der Koranrezitatoren.",

  "45982": "مَرَّ hat nur zwei sichtbare Buchstaben und eine شَدَّة, weil der zweite und dritte Wurzelbuchstabe derselbe sind (م ر ر). Genau so ist حَارٌّ (heiß) aus Kapitel 3 gebaut — zwei gleiche Buchstaben verschmelzen zu einem mit شَدَّة.",

  "45983": "Die Schrift, in der die meisten Qurʾān-Ausgaben gedruckt sind, heißt Nasḫ — benannt nach den Abschreibern, die den Text jahrhundertelang von Hand vervielfältigt haben. Das Verbalsubstantiv dazu steht auf dieser Karte: نَسْخٌ. Wenn du im Leser eine Ayah ansiehst, siehst du das Ergebnis von نَسَخَ.",

  "45984": "أَخٌ (Bruder) gehört zu den Wörtern, die sich verlängern, sobald etwas folgt: alleinstehend nur أَخٌ, in der Verbindung wird daraus aḫū. Genau dasselbe tut أَبٌ (Vater) aus Kapitel 6, das du schon hast — zwei Wörter, eine Besonderheit.",

  "45985": "Die Wurzel ص د ق heißt „wahrhaftig sein\". Abū Bakr trägt deshalb den Beinamen aṣ-Ṣiddīq — „der Wahrhaftige\". Ein صَدِيقٌ ist danach kein beliebiger Bekannter, sondern der, bei dem du dich auf die Wahrheit verlassen kannst.",

  "45986": "أُخْتٌ endet auf ein echtes ت, nicht auf die تَاء مَرْبُوطَة — obwohl das Wort weiblich ist. Genau dieselbe Ausnahme ist بِنْتٌ (Tochter) aus Kapitel 5, die du schon hast. Zwei weibliche Wörter ohne ة: merke sie als Paar.",

  "45987": "Einer der Namen Allahs ist al-Muṣawwir, „der Gestaltgebende\" — aus genau dieser Wurzel ص و ر. Eine صُورَةٌ ist eine Gestalt, ein Bild, eine Form. Wer das Bild sieht, sieht eine Gestalt.",

  "45988": "جَوَابٌ (Antwort) und أَجَابَ (antworten) stehen im selben Kapitel und teilen die Wurzel ج و ب. Frage und Antwort lernst du als Paar: سَأَلَ fragt, جَوَابٌ ist, was zurückkommt.",

  "45989": "Du kennst den Fachbegriff جُمْلَة فِعْلِيَّة — den Verbalsatz. Das erste Wort darin ist genau diese Vokabel: جُمْلَةٌ heißt Satz. Wenn dein Lehrer vom Verbalsatz spricht, hat er das Wort schon benutzt.",

  "45990": "Die Wurzel و ح د ist die Wurzel des Tauḥīd — des Bekenntnisses, dass Allah einer ist. Eine وَحْدَةٌ ist danach eine Einheit: das, was zusammengehört und eins ist. Im Buch ist es die Lektion, die eine Einheit bildet.",

  "45991": "Die Endung ـِيَّةٌ macht aus einem Ding eine Zugehörigkeit. Du hast das Muster schon dreimal: عَرَبِيَّةٌ (Arabisch), إِنْجِلِيزِيَّةٌ (Englisch), ثَانَوِيَّةٌ (weiterführende Schule). جِنْسِيَّةٌ ist genauso gebaut — die Zugehörigkeit zu einem Volk, also die Nationalität.",
  "45992": "Das مُـ am Wortanfang macht aus einer Tätigkeit den, der sie tut. Du hast das Muster schon mehrfach: مُدَرِّسٌ (Lehrer), مُدِيرٌ (Direktor), مُؤَذِّنٌ (Gebetsrufer). مُهَنْدِسٌ reiht sich ein — der, der die هَنْدَسَة, die Ingenieurskunst, betreibt.",

  "45993": "تَدْرِيبٌ ist eine Übung — gebaut nach dem Muster تَـ vorn, langes ī hinten. Genau so sind zwei Fachbegriffe gebaut, die du schon hast: تَشْكِيل (die Vokalzeichen) und تَقْدِيمٌ (die Voranstellung). Drei Wörter, ein Bauplan.",

  "45994": "Aus derselben Wurzel ع د د kommt عِدَّة, die Wartezeit der Frau nach einer Scheidung oder dem Tod ihres Mannes — die Tage, die man ZÄHLT. Ein عَدَدٌ ist die Zahl selbst, eine Anzahl.",

  "45995": "Das Muster مِفْعَال kennst du aus deinen Werkzeugen: مِفْتَاحٌ (Schlüssel) und مِرْحَاضٌ (Toilette). مِثَالٌ ist genauso gebaut — und tut dasselbe: es ist das Werkzeug, mit dem etwas gezeigt wird, ein Beispiel.",

  "45996": "رَقْمٌ ist die Ziffer, die Nummer — das Zeichen, das für eine Zahl steht. Du kennst die Ziffer صِفْرٌ (Null) bereits; das arabische Wort für Null ist über das Lateinische zu unserer „Ziffer\" geworden, und رَقْمٌ ist der Oberbegriff dafür.",

  "45997": "Die Wurzel ع ل م ist die Wurzel des Wissens, und du sprichst sie in jeder Fātiḥa: رَبِّ ٱلْعَٰلَمِينَ (1:2). Eine alte Erklärung sagt: die Welt heißt عَالَم, weil sie ein Zeichen ist, an dem man ihren Schöpfer erkennt (Ibn Kaṯīr zu 1:2). Eine عَلَامَةٌ ist genau das: das Zeichen, das wissen lässt.",

  "45998": "سَأَلَ (fragen) und أَجَابَ (antworten) sind das Paar, aus dem der ganze Unterricht besteht. Beide stehen in Kapitel 1. Der Lehrer fragt, der Schüler antwortet — und das Ergebnis heißt جَوَابٌ.",
  "45999": "تَوَضَّأَ ist das Verb zum Wuḍūʾ, der Gebetswaschung — das Wort, das du bei jedem Gebet brauchst. Die شَدَّة auf dem ض ist hörbar: ta-waḍ-ḍaʾa.",

  "46000": "Al-Kawṯar, die du auswendig kannst, sagt es als Befehl: فَصَلِّ لِرَبِّكَ — „so bete zu deinem Herrn“ (108:2). صَلِّ ist die Befehlsform genau dieses Verbs: صَلَّى „er betete“, صَلَاةٌ das Gebet selbst.",

  "46001": "Sure al-Fīl fragt, wie فَعَلَ رَبُّكَ — „wie dein Herr verfuhr\" mit den Leuten des Elefanten (105:1). Das Verb dort ist genau deine Vokabel. فَعَلَ heißt tun, machen.",
  "46002": "Eine أُسْرَةٌ ist die Familie — die Leute, die zusammengebunden sind. Die Wurzel أ س ر heißt „binden, fesseln\"; eine Familie ist das, was zusammenhält.",
  "46003": "Sure al-Iḫlāṣ sagt von Allah: لَمْ يَلِدْ وَلَمْ يُولَدْ — „Er hat nicht gezeugt und ist nicht gezeugt worden\" (112:3). Genau diese Wurzel و ل د steckt in وَالِدَةٌ: die, die geboren hat — die Mutter.",

  "46004": "Das doppelte د in جَدٌّ ist eine شَدَّة und muss hörbar sein: ǧadd. Dieselbe Doppelung am Wortende hast du bei قِطٌّ (Katze) und حَارٌّ (heiß) — beide aus deinen ersten Kapiteln.",

  "46005": "ابْنَةٌ ist die Tochter — dasselbe Wort wie ابْنٌ (Sohn) aus Kapitel 5, nur mit der تَاء مَرْبُوطَة. Du hast den Sohn schon; die Tochter ist ein Zeichen mehr.",

  "46006": "Die Wurzel des Wissens steckt darin — du sprichst sie in deiner Dua um Wissen: رَّبِّ زِدْنِي عِلْمًا (20:114). Ein مُعَلِّمٌ ist wörtlich „einer, der wissen lässt“. Das مُـ vorn macht aus der Tätigkeit den, der sie tut.",

  "46007": "Das Muster مِفْعَل steht im Arabischen für Geräte und Dinge, die man benutzt. Du hast die Gruppe schon: مِفْتَاحٌ (Schlüssel), مِكْوَاةٌ (Bügeleisen), مِلْعَقَةٌ (Löffel), مِرْوَحَةٌ (Ventilator). مِعْطَفٌ, der Mantel, gehört dort hinein — das Ding, das man umlegt.",

  "46008": "جَدَّةٌ ist die Großmutter — dasselbe Wort wie جَدٌّ (Großvater) aus demselben Kapitel, nur mit der تَاء مَرْبُوطَة. Dieselbe Regel wie bei وَالِدٌ / وَالِدَةٌ: ein Zeichen trennt die Geschlechter.",

  "46009": "Eine نَظَّارَةٌ ist das Gerät zum Schauen — von نَظَرَ (anschauen) aus Kapitel 1. Das Muster فَعَّالَة mit شَدَّة ist im Arabischen das Muster für Geräte, und du hast es schon dreimal: سَيَّارَةٌ (Auto), ثَلَّاجَةٌ (Kühlschrank), دَرَّاجَةٌ (Fahrrad).",

  "46010": "Sure al-Iḫlāṣ sagt von Allah: لَمْ يَلِدْ وَلَمْ يُولَدْ — „Er hat nicht gezeugt und ist nicht gezeugt worden\" (112:3). Genau diese Wurzel و ل د steckt in وَالِدٌ: der, der gezeugt hat — der Vater.",

  /* ---------- Bayna Yadayk 1, Kapitel 3 (20.09.2026) ----------
     Elias: „mach nur für kapitel 1-3". Gemessen: Kapitel 1 und 2 waren
     vollstaendig, Kapitel 3 hatte fuer alle 11 Woerter gar nichts. */
  "46011": "⭐ Die Wurzel س ك ن steht auf jeder deiner Karten: das Sukūn, das kleine Ruhezeichen über einem Buchstaben ohne Vokal. Wohnen heißt im Arabischen zur Ruhe kommen — und genau dieses Wort ist auch der Name des Zeichens.",
  "46012": "Merk das Paar immer zusammen: أَرَادَ (er wollte) und يُرِيدُ (er will). ⚠️ Die Gegenwartsform beginnt mit يُـ, nicht mit يَـ — wer nur die Vergangenheit lernt, erkennt die Gegenwart im Text nicht wieder.",
  "46013": "Das Wort zum Verb aus demselben Kapitel: سَكَنَ heißt wohnen, سَكَنٌ ist der Ort dafür. Beide von derselben Wurzel س ك ن — Ruhe. Dein Zuhause ist der Ort, an dem du zur Ruhe kommst.",
  "46014": "⭐ Bau dir die Leiter aus Wörtern, die du schon hast: مَدِينَةٌ (Stadt) · حَيٌّ (Viertel) · شَارِعٌ (Straße) · بَيْتٌ (Haus). Von groß nach klein — der حَيّ ist der Teil der Stadt, in dem deine Straße liegt.",
  "46015": "Die Wurzel ش ق ق meint teilen, abtrennen. Eine شَقَّة ist das abgeteilte Stück eines Hauses: im بَيْتٌ wohnen mehrere Familien, jede in ihrer eigenen Wohnung.",
  "46016": "Klanghilfe: si-TĀ-ra — mittendrin hörst du „Star“. Der Star steht hinter dem Vorhang, bis er aufgeht. Nur der Klang, verwandt sind die Wörter nicht.",
  "46017": "⭐ Die Wurzel س ج د kennst du von مَسْجِدٌ (Moschee), dem Ort des Niederwerfens. Die سَجَّادَة ist das, worauf du dich niederwirfst — der Gebetsteppich. Ein Wort, das du jeden Tag benutzt, ohne es gelernt zu haben.",
  "46018": "Stell es in die Küche, die du schon hast: im مَطْبَخٌ steht der فُرْن, daneben die ثَلَّاجَةٌ (Kühlschrank) und der قِدْرٌ (Kochtopf). Drei deiner Wörter, ein Raum — und der فُرْن ist der, der backt.",
  "46019": "Die Wurzel د و ر meint drehen. Die Treppe dreht sich von einem دَوْر zum nächsten — deshalb heißt das Stockwerk so. Dasselbe Wort steht auch für eine Runde und für die Rolle, die jemand spielt.",
  "46020": "⭐ Das Werkzeug-مِـ, das du schon von vielen Dingen kennst: مِفْتَاحٌ (Schlüssel) · مِكْوَاةٌ (Bügeleisen) · مِلْعَقَةٌ (Löffel) · مِرْوَحَةٌ (Ventilator). Die مِرْآة ist das Werkzeug zum Sehen, Wurzel ر أ ي.",
  "48611": "⭐ Das Gegenstück zu einem Wort, das du hast: die ثَلَّاجَةٌ macht kalt, der سَخَّان macht heiß. Beide tragen die Schadda in der Mitte — das Muster für ein Gerät, das immerzu dieselbe Arbeit tut.",

  "46021": "⭐ Die Adhkār an-nawm — die Bittgebete vor dem Schlafen — tragen dieses Wort im Namen: an-nawm ist der Schlaf, نَامَ das Verb dazu. Das masdar steht im Buch als نَوْمٌ, Wurzel ن و م.",

  "46022": "⭐ Der Bau istafʿala steckt in einem Wort, das du täglich hörst: al-Istighfār, das Bitten um Vergebung. اِسْتَيْقَظَ ist derselbe Bau aus der Wurzel ي ق ظ — sich selbst wach machen. Das masdar heißt اِسْتِيقَاظٌ.",

  "46023": "⭐ Der Madhhab — die Rechtsschule, von der du bei Fiqh-Fragen hörst — ist wörtlich „der Weg, den man geht“: Ort-مَـ auf der Wurzel ذ ه ب. Wer Madhhab kennt, kennt ذَهَبَ schon.",

  "46024": "Ein Bild aus deinem Bestand: in der غُرْفَةٌ liegt die سَجَّادَةٌ (Teppich) — und كَنَسَ ist, was du dort tust: fegen. ⚠️ Die Gegenwart nimmt ein u: يَكْنُسُ, deshalb lautet der Befehl اُكْنُسْ.",

  "46025": "⭐ Al-Ghusl — die große Waschung — ist genau diese Wurzel غ س ل. Und jeder Schritt im Wuḍūʾ heißt „waschen“: غَسَلَ. Ein Wort, das du längst benutzt, ohne es als Vokabel zu kennen.",

  "46026": "⭐ Das Gerät hast du schon: مِكْوَاةٌ, das Bügeleisen aus madina-1. كَوَى ist das Verb dazu — Wurzel ك و ي. Werkzeug und Tätigkeit aus einem Stamm.",

  "46027": "⭐ Die Schahāda — das Glaubensbekenntnis — kommt von dieser Wurzel ش ه د: bezeugen heißt, mit eigenen Augen gesehen haben. شَاهَدَ ist genau das: hinsehen, zusehen.",

  "46028": "⭐ As-Sāʿa — „die Stunde“ — ist im Islam der Name für den Tag der Auferstehung: die Stunde, die kommt. Dasselbe Wort steht bei dir für die Uhr an der Wand und für die Stunde auf ihr. Wurzel س و ع.",

  "46029": "⭐ Der Muṣḥaf — das Buch, in dem der Quran steht — kommt von derselben Wurzel ص ح ف: Blatt, Geschriebenes. Eine صَحِيفَةٌ ist das Blatt, das jeden Morgen neu kommt: die Zeitung.",

  "46030": "Das Wort hat in deinem Buch seinen festen Satz (Bayna Yadayk 1, Seite 82): لَا، أَذْهَبُ بِالْحَافِلَةِ — „Nein, ich fahre mit dem Bus.“ Merk dir den Bus gleich als Antwort auf die Frage, womit du zur Schule fährst: بِـ davor, Kasra am Ende.",

  "46031": "Die Wurzel ع ط ل meint außer Betrieb sein, stillstehen. Eine عُطْلَةٌ ist der Tag, an dem die مَدْرَسَةٌ stillsteht — Ferien. Dasselbe Bild wie im deutschen „Betriebsferien“.",

  "46032": "⛔ Kein arabisches Muster: تِلْفَازٌ ist „Television“ arabisiert. Die Buchstaben ت ل ف ز geben nichts her, was du woanders wiederfindest — merk es über den Klang „tilfāz“ und über sein Verb aus demselben Kapitel: شَاهَدَ.",

  "46033": "⭐ Die Wurzel ط ب ق meint übereinanderliegen, Schicht. Ein طَبَقٌ ist die flache Schicht, auf der das Essen liegt — der Teller. Ein Stapel Teller ist genau das Bild der Wurzel.",

  "46102": "Aus deiner Dua mit den Segenswünschen auf Muḥammad und Ibrāhīm, die zweite Hälfte: اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ — „O Allah, segne Muḥammad“. بَارِكْ ist die Befehlsform dieses Verbs, und gleich danach sagst du كَمَا بَارَكْتَ — „wie Du gesegnet hast“.",

  "46173": "Aus deiner Dua um Erleichterung: رَبِّ ٱشْرَحْ لِي صَدْرِي (20:25) — „Mein Herr, weite mir meine Brust“. Dieselbe Weite kennst du aus aš-Šarḥ: أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ (94:1).",

  "46320": "Aus deiner Dua beim Verlassen des Hauses, „… wa lā quwwata illā billāh“: وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ — „und keine Kraft außer durch Allah“. Das quwwata darin ist genau dieses Wort.",

  "46537": "Aus deiner Dua für das Herz: ثَبِّتْ قَلْبِي عَلَى دِينِكَ — „festige mein Herz auf Deiner Religion“. قَلْبِي ist dieses Wort mit ـِي („mein“); kurz davor sagst du den Plural الْقُلُوبِ, „die Herzen“.",

  "46547": "Aus deiner Dua um Erleichterung, direkt nach „weite mir meine Brust“: وَيَسِّرْ لِيٓ أَمْرِي (20:26) — „und mache mir meine Angelegenheit leicht“. أَمْرِي ist dieses Wort mit ـِي („mein“).",

  "46619": "Aus deiner Dua um Wissen, Sure Ṭā-Hā: „Mein Herr,“ زِدْنِي عِلْمًا (20:114) — „mehre mich an Wissen“. Das Wort steht dort mit Tanwīn-Fatḥa.",

  "48010": "Aus deiner Dua nach dem Salām, die du dir mit „wichtig!!!“ notiert hast: أَعِنِّي عَلَى ذِكْرِكَ — „hilf mir, Deiner zu gedenken“. ذِكْرِكَ ist dieses Wort mit ـِكَ („Dein“).",

  "46034": "⭐ Die Sunna beim Essen kennst du als Satz: كُلْ بِيَمِينِكَ — „iss mit deiner Rechten“. كُلْ ist genau der Befehl dieser Vokabel, أَكَلَ die Vergangenheit dazu. Wurzel أ ك ل.",

  "46035": "⭐ Das Wort steckt schon in deinem Bestand: ein طَالِبٌ (Student, madina-1 Kapitel 1) ist wörtlich einer, der verlangt — und der bekannte Ausdruck ṭalab al-ʿilm, das Streben nach Wissen, ist genau diese Wurzel ط ل ب. Wer طَالِبٌ kann, kann طَلَبَ.",

  "46036": "⭐ Al-Faḍl — Allahs Huld — und afḍal („besser, vorzüglicher“) kommen aus derselben Wurzel ف ض ل. فَضَّلَ heißt: etwas vorziehen, ihm den Vorzug geben. Das masdar steht im Buch als تَفْضِيلٌ.",

  "46037": "⭐ Zum Trinken gehört eine Sunna, die du kennst: im Sitzen und in drei Zügen. Das Wort dafür ist šurb — das masdar von شَرِبَ, im Buch als شُرْبٌ. Und شَرَابٌ (Getränk) aus demselben Kapitel ist dieselbe Wurzel ش ر ب.",

  "46038": "⭐ Die Wendung aus deiner Dua beim Verlassen des Hauses trägt genau dieses Wort: لاَ حَوْلَ وَلاَ قُوَّةَ — „keine Kraft zur Veränderung und keine Stärke außer durch Allah“. Ḥawl ist die Veränderung selbst; حَوَّلَ heißt umwandeln, ändern.",

  "46039": "⭐ Ḥalāl-Fleisch ist ein Ausdruck, den du täglich benutzt, und laḥm al-ḫinzīr — Schweinefleisch — der Begriff, mit dem das Verbot benannt wird. Beide Male steht dasselbe Wort: لَحْمٌ, Wurzel ل ح م.",

  "46040": "⭐ عِنَبٌ ist ein Sammelwort, kein Plural — und genau diese Sorte hast du schon dreimal: بَقَرٌ (Rinder) neben بَقَرَةٌ (eine Kuh), بَيْضٌ neben بَيْضَةٌ (ein Ei), دَجَاجٌ neben دَجَاجَةٌ (eine Henne). عِنَبٌ sind die Trauben als Ganzes.",

  "46041": "Hier trägt der Klang, und nur er: „salaṭa“ – Salat – salad. ⛔ Dahinter steckt kein arabisches Wortmuster, aus dem du etwas ableiten könntest — genauso wie bei تِلْفَازٌ aus Kapitel 4. Der Plural läuft dafür ganz regelmäßig: سَلَطَاتٌ.",

  "46042": "⭐ Der Plural verrät den Bau: مَوَائِدُ steht im Buch ohne Tanwīn — ein Diptot, genau wie مَسَاجِدُ (Moscheen), مَفَاتِيحُ (Schlüssel) und مَكَاتِبُ (Schreibtische) aus madina-1 Kapitel 1. Wer diese drei kann, kann مَوَائِدُ.",

  "46043": "⭐ In Quraysh, die du auswendig kannst, steht die Wurzel: أَطْعَمَهُم مِّن جُوعٍ — „Der ihnen Speise nach ihrem Hunger gegeben hat“ (106:4). Dort ist es der Hunger (ǧūʿ), bei dir der Hungrige: جَوْعَانُ.",

  "46044": "⭐ Das Maß beim Essen kennst du aus der Sunna: ein Drittel für die Speise, ein Drittel für das Getränk, ein Drittel für den Atem. Das Wort dafür ist šibaʿ, die Sättigung — und wer sie erreicht hat, ist شَبْعَانُ. Wurzel ش ب ع.",

  "46045": "⚠️ Zwei Wörter, die du einmal nebeneinander legen solltest: نَحِيفٌ (dünn) und نَظِيفٌ (sauber, madina-1 Kapitel 3). Sie unterscheiden sich in einem einzigen Buchstaben — ح gegen ظ. Wer sie einmal zusammen angesehen hat, verwechselt sie nie wieder.",

  "46046": "⭐ Al-Mīzān — die Waage, auf der am Tag des Gerichts gewogen wird — kommt aus derselben Wurzel و ز ن. Ein وَزْنٌ ist das, was auf ihr liegt: das Gewicht.",

  "46047": "⛔ Kein arabisches Muster und keine Wurzel: كِيلُو ist „Kilo“ mit arabischen Buchstaben. Merk es über den Klang — und darüber, dass es sich nie verändert, in welchem Fall es auch steht.",

  "46048": "⭐ Samn — das Butterschmalz, mit dem gekocht wird — kommt aus derselben Wurzel س م ن. Wer viel davon isst, wird سَمِينٌ: fett. Ein Wort, das du beim Kochen schon gehört hast, ohne es als Vokabel zu kennen.",

  "48614": "⭐ Verb und Ding stehen im selben Kapitel: شَرِبَ (trinken) und شَرَابٌ (Getränk), Wurzel ش ر ب. Und das Wort ist gewandert — der deutsche „Sirup“ und das englische „sherbet“ kommen von hier.",

  "48624": "⭐ Wāǧib — die Pflicht, das Wort aus dem Fiqh — ist dieselbe Wurzel و ج ب: fällig sein, feststehen. Eine وَجْبَةٌ ist die Mahlzeit, die zu ihrer festen Zeit fällig ist. Wer wāǧib kennt, kennt die Wurzel schon.",

  "kh-002": "⭐ Der Name steckt in den Wendungen, die du täglich sagst: al-ḥamdu lillāh (Alhamdulillah), in šāʾa llāh (Inschallah), subḥāna llāh, Allāhu akbar. ⚠️ Mit „li“ davor fällt das Alif weg: ٱلْحَمْدُ لِلَّهِ (1:2) — „das Lob gehört Allah“. Daran erkennst du den Namen auch ohne sein Alif.",

  "kh-004": "⭐ In aš-Šarḥ sprichst du es zweimal hintereinander: إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا (94:6) — „gewiss, mit der Erschwernis ist Erleichterung“. Das erste Wort ist deine Vokabel: sie stellt sich vor den Satz und sagt, dass er sicher gilt.",

  "kh-005": "⭐⭐ Vier Suren aus deinem auswendigen Bereich fangen mit dem Befehl dieses Verbs an: قُلْ هُوَ ٱللَّهُ أَحَدٌ (112:1), قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ (109:1), قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ (113:1) und قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ (114:1). قُلْ heißt „sag!“ — du sprichst es jeden Tag mehrfach.",

  "kh-009": "⭐ Der Schluss von an-Naṣr: إِنَّهُۥ كَانَ تَوَّابَۢا (110:3) — „gewiss, Er ist Reue-Annehmend“. كَانَ steht dort für ein „ist“, das schon immer galt. Sonst heißt es schlicht „er war“.",

  "kh-011": "⭐ Der zweite Vers der Fātiḥa: ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ (1:2) — „das Lob gehört Allah, dem Herrn der Welten“. رَبٌّ ist dort das dritte Wort — ohne Tanwīn, weil „der Welten“ daran hängt.",

  "kh-015": "⭐ Du sagst es jeden Tag: in šāʾa llāh (Inschallah) — „wenn Allah will“. Das erste Wort ist deine Vokabel: إِنْ heißt „wenn, falls“.",

  "kh-017": "⭐ Das Wort steht mitten im Glaubensbekenntnis. Aus deiner Dua „Mein Tashahud“: لاَ إِلَهَ إِلاَّ اللَّهُ — „kein Gott außer Allah“. إِلَّا ist genau dieses „außer“.",

  "kh-016": "⭐ Aus deiner Dua „Mein Tashahud“: أَشْهَدُ أَنْ لاَ إِلَهَ — „ich bezeuge, dass kein Gott …“. Das kleine Wort nach „ich bezeuge“ ist deine Vokabel: أَنْ heißt „dass“.",

  "kh-018": "⭐ Du kennst die Familie längst: Īmān (der Glaube) und Muʾmin (der Gläubige). إِيمَانٌ ist das Verbalnomen von آمَنَ — glauben heißt wörtlich: für sicher halten.",

  "kh-021": "⭐ Gleich der erste Vers von az-Zalzala nennt sie: إِذَا زُلْزِلَتِ ٱلْأَرْضُ زِلْزَالَهَا (99:1) — „wenn die Erde erschüttert wird durch ihr heftiges Beben“. ⚠️ Das Verb davor endet auf ت: أَرْضٌ ist weiblich, obwohl das Wort kein ة trägt.",

  "kh-022": "⭐ Du hörst es vor jedem Gemeinschaftsgebet, in der Iqāma: „qad qāmati ṣ-ṣalāh“ — das Gebet hat begonnen. قَدْ vor einem Verb der Vergangenheit heißt: es ist wirklich schon geschehen.",

  "kh-023": "⭐ An-Naṣr beginnt damit: إِذَا جَآءَ نَصْرُ ٱللَّهِ (110:1) — „wenn Allahs Hilfe kommt“. Az-Zalzala auch: إِذَا زُلْزِلَتِ ٱلْأَرْضُ (99:1). إِذَا ist das „wenn“, das sicher eintritt — „sobald“.",

  "kh-024": "⭐ Du kennst das Wort aus den Geschichten der Propheten: qawm Nūḥ, qawm Lūṭ, qawm ʿĀd — das Volk Nūḥs, das Volk Lūṭs, das Volk ʿĀd. Ein قَوْمٌ sind die Leute, die zusammengehören.",

  "kh-025": "⭐ Āyat al-Kursī — den „Vers des Thrones“ kannst du auswendig, und sein Name beginnt mit deiner Vokabel. Eine آيَةٌ ist ein Vers des Korans.",

  "kh-026": "⭐ Du kennst die Familie: ʿilm (Wissen), ʿālim (Gelehrter) und den Satz „Allāhu aʿlam“ — Allah weiß es am besten. عَلِمَ ist das Verb dazu, عِلْمٌ sein Verbalnomen.",

  "kh-027": "⭐ Aus deiner Dua „Mein Tashahud“: وَأَشْهَدُ أَنَّ مُحَمَّداً عَبْدُهُ — „und ich bezeuge, dass Muḥammad Sein Diener … ist“. Nach „ich bezeuge“ kommt deine Vokabel: أَنَّ heißt „dass“.",

  "kh-028": "⭐ Gleich im ersten Vers von al-Mulk: عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ (67:1) — „Er hat zu allem die Macht“, wörtlich „über jede Sache“. Dort steht كُلٌّ vor einem zweiten Nomen — so begegnet es dir am häufigsten.",

  "kh-029": "⭐ Al-Iḫlāṣ: لَمْ يَلِدْ وَلَمْ يُولَدْ (112:3) — „Er hat nicht gezeugt und ist nicht gezeugt worden“. Zweimal لَمْ, zweimal „nicht“ für etwas, das nie geschehen ist.",

  "kh-030": "⭐ Al-Fīl, zweimal: أَلَمْ يَجْعَلْ كَيْدَهُمْ (105:2) — „machte Er nicht ihre List zunichte?“ — und am Ende فَجَعَلَهُمْ كَعَصْفٍ مَّأْكُولِۭ (105:5) — „und Er machte sie wie abgefressene Halme“. جَعَلَ heißt: etwas zu etwas machen.",

  "kh-031": "⭐ At-Takāṯur: كَلَّا سَوْفَ تَعْلَمُونَ (102:3) — „Keineswegs! Ihr werdet es erfahren“ — und gleich darauf ثُمَّ كَلَّا سَوْفَ تَعْلَمُونَ (102:4): dasselbe noch einmal, mit deiner Vokabel davor — „dann“, „abermals“.",

  "kh-035": "⭐ In al-Mulk zweimal hintereinander: عَذَابَ ٱلسَّعِيرِ (67:5) — „die Strafe der Feuerglut“ — und عَذَابُ جَهَنَّمَ (67:6) — „die Strafe der Hölle“. Beide Male hängt an عَذَابٌ das, womit gestraft wird.",

  "kh-038": "⭐ Du benutzt das Wort längst auf Deutsch: „die Nafs“ — das eigene Ich mit seinen Wünschen, gegen das man ankämpft. نَفْسٌ ist die Seele, das Selbst.",

  "kh-039": "⭐ Sūrat al-Kāfirūn trägt das Wort im Namen und im ersten Vers: قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ (109:1) — „Sag: O ihr Ungläubigen“. Ein Kāfir ist, wer كَفَرَ tut: wer leugnet.",

  "kh-040": "⭐ Al-Mulk, erster Vers: عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ (67:1) — „Er hat zu allem die Macht“, wörtlich „über jede Sache mächtig“. Das dritte Wort ist deine Vokabel.",

  "kh-041": "⭐ Al-Mulk, die Klage der Leute des Feuers: نَسْمَعُ أَوْ نَعْقِلُ (67:10) — „(hätten wir nur) gehört oder begriffen“. Zwischen den zwei Verben steht deine Vokabel; das erste kennst du — سَمِعَ (hören).",

  "kh-042": "⭐ An-Naṣr, erster Vers: إِذَا جَآءَ نَصْرُ ٱللَّهِ (110:1) — „wenn Allahs Hilfe kommt“. Das zweite Wort ist deine Vokabel.",

  "kh-043": "⭐ Al-ʿAṣr: ٱلَّذِينَ ءَامَنُواْ وَعَمِلُواْ ٱلصَّٰلِحَٰتِ (103:3) — „diejenigen, die glauben und rechtschaffene Werke tun“. Glauben und Tun stehen dort nebeneinander; das zweite Verb ist deine Vokabel.",

  "kh-044": "⭐ Aus deiner „Dua nach Adhan“: آتِ مُحَمَّدًا الْوَسِيلَةَ — „gib Muḥammad die Wasīla“. Das erste Wort ist der Befehl deiner Vokabel: آتِ, „gib!“.",

  "kh-045": "⭐ Al-Fīl beginnt damit: أَلَمْ تَرَ كَيْفَ (105:1) — „hast du nicht gesehen, wie …“. tara ist die Gegenwart von رَأَى, nach لَمْ um den letzten Buchstaben gekürzt.",

  "kh-046": "⭐ Al-Mulk, die Frage der Wächter: أَلَمْ يَأْتِكُمْ نَذِيرٌ (67:8) — „kam nicht ein Warner zu euch?“. Darin steckt die Gegenwart يَأْتِي, nach لَمْ gekürzt und mit „zu euch“ als Endung.",

  "kh-048": "⭐ In Āyat al-Kursī: يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ (2:255) — „Er weiß, was vor ihnen liegt“, wörtlich: was zwischen ihren Händen ist. بَيْنَ heißt „zwischen“.",

  "kh-049": "⭐ Du kennst das Wort aus dem Alltag: „Das ist Haqq“ — das ist wahr, das steht jemandem zu. حَقٌّ heißt beides: Wahrheit und Recht. Al-Ḥaqq, der Wahre, ist auch einer der Namen Allahs.",

  "kh-054": "⭐ In al-Mulk: ٱلَّذِينَ مِن قَبْلِهِمْ (67:18) — „diejenigen, die vor ihnen waren“. قَبْلَ ist „vor“ in der Zeit.",

  "kh-051": "⭐ Es steckt in einem Wort, das du in az-Zalzala sprichst: يَوْمَئِذٍ تُحَدِّثُ أَخْبَارَهَا (99:4) — „an jenem Tag wird sie ihre Nachrichten erzählen“. Das erste Wort ist dein يَوْمٌ (Tag) und إِذْ in einem: der Tag, als …",

  "kh-052": "⭐⭐ Du sagst es jeden Tag: in šāʾa llāh (Inschallah) — „wenn Allah will“ — und mā šāʾa llāh (Maschallah) — „was Allah gewollt hat“. Das Verb in der Mitte ist شَاءَ.",

  "kh-055": "⭐ Ein Wort, das du auf Deutsch benutzt: der Muʾmin, die Muʾminūn — die Gläubigen. Du kennst es aus zwei Titeln: Amīr al-Muʾminīn (Fürst der Gläubigen) und Ummahāt al-Muʾminīn (Mütter der Gläubigen).",

  "kh-056": "⭐ In at-Takāthur: لَوْ تَعْلَمُونَ عِلْمَ ٱلْيَقِينِ (102:5) — „wenn ihr es nur mit dem Wissen der Gewißheit wüßtet“. لَوْ ist das „wenn“ für das, was nicht so ist: sie wissen es eben nicht.",

  "kh-058": "⭐ In al-Falaq: مِن شَرِّ مَا خَلَقَ (113:2) — „vor dem Übel dessen, was Er erschaffen hat“. Das letzte Wort ist deine Vokabel.",

  "kh-059": "⭐ Der erste Vers von al-Qadr: أَنزَلْنَٰهُ فِي لَيْلَةِ ٱلْقَدْرِ (97:1) — „Wir haben ihn in der Nacht der Bestimmung hinabgesandt“ — den Koran.",

  "kh-060": "⭐ Du kennst die Wendung: fī sabīli llāh — „auf dem Weg Allahs“. سَبِيلٌ ist der Weg.",

  "kh-061": "⭐ Al-Māʿūn beginnt damit: أَرَءَيْتَ ٱلَّذِي يُكَذِّبُ بِٱلدِّينِ (107:1) — „siehst du den, der das Gericht für Lüge erklärt?“ Das dritte Wort ist die Gegenwart deiner Vokabel.",

  "kh-062": "⭐⭐ Du machst es jeden Tag: Duʿāʾ. Das Bittgebet ist das Nomen zu diesem Verb — دَعَا heißt „rufen, anrufen, bitten“.",

  "kh-063": "⭐ Aus deiner Dua: وَيَسِّرْ لِيٓ أَمْرِي — „und mache mir meine Angelegenheit leicht“. Das letzte Wort ist deine Vokabel mit „mein“ daran.",

  "kh-064": "⭐ Du kennst das Nomen dazu: Taqwā — die Gottesfurcht, das Sich-Hüten vor dem, was Allah missfällt. اِتَّقَى ist das Verb.",

  "kh-105": "⭐ Einer der Namen Allahs: al-ʿAlīm, der Allwissende. In al-Mulk: إِنَّهُۥ عَلِيمُۢ بِذَاتِ ٱلصُّدُورِ (67:13) — „gewiß, Er weiß über das Innerste der Brüste Bescheid“.",

  "kh-067": "⭐ Im Koran steht es oft doppelt: baʿḍuhum … baʿḍ — „die einen … die anderen“, wörtlich: ein Teil von ihnen … ein Teil. بَعْضٌ heißt „einige; ein Teil“; wo du es zweimal kurz hintereinander hörst, heißt es „einander“.",

  "kh-068": "⭐ In al-Mulk: فَلَمَّا رَأَوْهُ زُلْفَةً (67:27) — „als sie es aber nahe sehen“. Mit fa- davor: fa-lammā — „und als …“.",

  "kh-069": "⭐⭐ Du sagst es in jedem Gebet im Tashahhud: السَّلاَمُ عَلَيْكَ أَيُّهَا النَّبِيُّ — „der Friede sei auf dir, o Prophet“.",

  "kh-071": "⭐⭐ Die Schahāda: lā ilāha illā llāh — „es gibt keinen Gott außer Allah“. Das zweite Wort ist deine Vokabel.",

  "kh-107": "⭐ Du benutzt das Wort auf Deutsch: die Dschanna — das Paradies. Wörtlich ist جَنَّةٌ ein Garten.",

  "kh-072": "⭐ In al-Masad: سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ (111:3) — „er wird einem Feuer voller Flammen ausgesetzt sein“.",

  "kh-073": "⭐⭐ Du sprichst es in jeder Rakʿa: غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ (1:7) — „nicht (den Weg) derer, die Zorn erregt haben“. غَيْرُ heißt wörtlich „anders als“.",

  "kh-074": "⭐⭐ Die Bitte in jeder Rakʿa: ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ (1:6) — „leite uns den geraden Weg“. Das erste Wort ist der Befehl deiner Vokabel mit „uns“ daran.",

  "kh-108": "⭐ Das Ende von al-Qadr: حَتَّىٰ مَطْلَعِ ٱلْفَجْرِ (97:5) — „bis zum Anbruch der Morgendämmerung“.",

  "kh-076": "⭐ In al-Mulk folgen zwei Fragen aufeinander: ءَأَمِنتُم (67:16) — „glaubt ihr euch sicher …?“ — und gleich danach أَمْ أَمِنتُم (67:17) — „oder glaubt ihr euch sicher …?“. Die zweite Frage beginnt mit أَمْ.",

  "kh-077": "⭐ Du kennst den Namen: Mūsā (Mose), ʿalayhi s-salām — der Prophet, der im Koran am häufigsten mit Namen genannt wird.",

  "kh-078": "⭐ Du kennst die Tābiʿūn — die Generation, die den Prophetengefährten folgte. اِتَّبَعَ ist das Verb dazu: folgen.",

  "kh-079": "⭐ In al-Mulk: مِّن دُونِ ٱلرَّحْمَٰنِ (67:20) — „außer dem Allerbarmer“, wörtlich: unterhalb des Allerbarmers. min dūni llāh — „anstelle Allahs“ — ist eine der häufigsten Wendungen im Koran.",

  "kh-080": "⭐ Du sagst es auf Deutsch: die Āḫira — das Jenseits, wörtlich „die Letzte“. Das ist die weibliche Form deiner Vokabel mit Artikel.",

  "kh-082": "⭐⭐ Aus deiner Dua: ثَبِّتْ قَلْبِي عَلَى دِينِكَ — „festige mein Herz auf Deiner Religion“. Das zweite Wort ist deine Vokabel mit „mein“ daran.",

  "kh-083": "⭐⭐ Du kennst es aus Namen: ʿAbdullāh — „Diener Allahs“ —, ʿAbd ar-Raḥmān — „Diener des Allerbarmers“. Das erste Wort ist deine Vokabel.",

  "kh-084": "⭐ In al-Fīl: وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ (105:3) — „und sandte gegen sie Vögel in aufeinanderfolgenden Schwärmen“. Das erste Wort ist deine Vokabel mit wa- davor.",

  "kh-085": "⭐ Du kennst es aus drei Wendungen: Ahl al-Bayt — die Angehörigen des Hauses (des Propheten) —, Ahl as-Sunna und Ahl al-Kitāb, die Leute der Schrift. أَهْلٌ sind die Leute, die zu etwas gehören.",

  "kh-086": "⭐ In Āyat al-Kursī: لَا تَأْخُذُهُۥ سِنَةٌ (2:255) — „Ihn überkommt kein Schlummer“, wörtlich: Schlummer nimmt Ihn nicht. Das mittlere Wort ist die Gegenwart deiner Vokabel.",

  "kh-087": "⭐ Ibrāhīm heißt Ḫalīlu llāh — der Freund Allahs —, weil Allah ihn sich zum Freund nahm: ittaḫadha. اِتَّخَذَ heißt „sich jemanden oder etwas nehmen, annehmen als …“.",

  "kh-088": "⭐ Du kennst den Schluss des Fastenverses: laʿallakum tattaqūn — „auf dass ihr gottesfürchtig werdet“. So enden viele Verse, etwa: laʿallakum tashkurūn — „auf dass ihr dankbar seid“.",

  "kh-089": "⭐ In al-Mulk: بَل لَّجُّواْ فِي عُتُوٍّ (67:21) — „aber nein! …“, und dann folgt, wie es wirklich ist. بَلْ wischt das Vorige weg und setzt das Richtige dagegen.",

  "kh-090": "⭐⭐ In jeder Rakʿa: إِيَّاكَ نَعْبُدُ (1:5) — „Dir allein dienen wir“. Das zweite Wort ist die Gegenwart deiner Vokabel: wir dienen.",

  "kh-092": "⭐⭐ Der Name einer Sure, die du auswendig kannst: al-Kāfirūn. قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ (109:1) — „sag: o ihr Ungläubigen“.",

  "kh-156": "⭐ In al-Mulk: نَذِيرٌ مُّبِينٌ (67:26) — „ein deutlicher Warner“.",

  "kh-094": "⭐⭐ Du sagst es bei jedem Gruß: as-salāmu ʿalaykum wa-raḥmatu llāh — „der Friede sei auf euch und die Barmherzigkeit Allahs“.",

  "kh-095": "⭐⭐ Das letzte Wort der Basmala: بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ (1:1) — „im Namen Allahs, des Allerbarmers, des Barmherzigen“.",

  "kh-096": "⭐ Du kennst das Nomen dazu: Ẓulm — Unrecht, Unterdrückung. Wer es tut, ist ein Ẓālim. ظَلَمَ ist das Verb: Unrecht tun.",

  "kh-098": "⭐ Dreimal hintereinander in aḍ-Ḍuḥā: وَوَجَدَكَ ضَآلًّا فَهَدَىٰ (93:7) — „und dich irregehend gefunden und dann rechtgeleitet“.",

  "kh-099": "⭐ In at-Tīn: فَلَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ (95:6) — „für sie wird es einen Lohn geben, der nicht aufhört“.",

  "kh-100": "⭐ Du kennst das Wort: ein Ẓālim ist einer, der Unrecht tut — ein Unterdrücker, ein Frevler.",

  "46549": "Gebaut wie كَبِيرٌ (groß), صَغِيرٌ (klein), قَرِيبٌ (nah) und بَعِيدٌ (fern) — alle vier hast du schon: Adjektive mit langem ī vor dem letzten Buchstaben. ضَعِيفٌ gehört in dieselbe Reihe und heißt schwach.",

  "50339": "Ein Ort auf مَـ: مَطْبَخٌ (Küche) ist der Ort, an dem gekocht wird, مَكْتَبٌ (Schreibtisch, Büro) der Ort, an dem geschrieben wird — beide hast du. مَلْعَبٌ ist der Ort, an dem gespielt wird: der Spiel- oder Sportplatz.",

  "46913": "نَصْرَانِيٌّ hat die Buchstaben ن ص ر wie naṣr in Sure an-Naṣr, die du auswendig kannst: إِذَا جَآءَ نَصْرُ ٱللَّهِ (110:1).",

  "47254": "Dienstag ist Tag drei: يَوْمُ الثُّلَاثَاءِ hat die Wurzel ث ل ث wie ثَلَاثَةٌ (drei), das du schon hast.",

  "kal-sonntag": "Die arabische Woche zählt ab Sonntag: يَوْمُ الْأَحَدِ heißt wörtlich „Tag des Einen“, also Tag eins. Das Wort kennst du aus al-Ikhlāṣ: قُلْ هُوَ ٱللَّهُ أَحَدٌ (112:1).",

  "kal-montag": "Montag ist Tag zwei: In يَوْمُ الِاثْنَيْنِ steckt die Zahl إِثْنَانِ (zwei), die du schon hast. Wörtlich heißt al-ithnayn „die zwei“.",

  "kal-mittwoch": "Mittwoch ist Tag vier: يَوْمُ الْأَرْبَعَاءِ hat die Wurzel ر ب ع wie أَرْبَعَةٌ (vier), das du schon hast.",

  "kal-donnerstag": "Donnerstag ist Tag fünf: يَوْمُ الْخَمِيسِ hat die Wurzel خ م س wie خَمْسَةٌ (fünf), das du schon hast.",

  "kal-freitag": "Freitag ist der Tag des Freitagsgebets, Ṣalāt al-Jumuʿa: Die Muslime kommen in der مَسْجِدٌ (Moschee) zum gemeinsamen صَلَاةٌ (Gebet) zusammen. Darum heißt er يَوْمُ الْجُمُعَةِ, der Tag der Versammlung.",

  "kal-samstag": "as-sabt klingt wie „Sabbat“: der Samstag, der Ruhetag der Juden. يَوْمُ السَّبْتِ ist der Samstag.",

  "kal-muharram": "Mit مُحَرَّمٌ beginnt das islamische Jahr: Der 1. Muharram ist das islamische Neujahr. Am 10. Muharram ist ʿĀshūrāʾ.",

  "kal-safar": "صَفَرٌ hat dieselben drei Buchstaben ص ف ر wie صِفْرٌ (Null), das du schon hast. Merk dir: Safar ist der 2. Monat.",

  "kal-rabi1": "Im Rabīʿ al-Awwal wurde der Prophet ﷺ geboren — sein Geburtsmonat ist der 3. Monat.",

  "kal-rabi2": "al-ākhir ist dasselbe Wort wie al-Ākhira, das Jenseits: آخِرٌ (letzter). رَبِيعٌ الْآخِرُ ist der letzte der zwei Rabīʿ, der 4. Monat.",

  "kal-jumada1": "Jumādā ist weiblich: darum heißt es al-ūlā (die erste) und nicht al-awwal wie bei رَبِيعٌ الْأَوَّلُ. جُمَادَى الْأُولَى ist die erste Jumādā, der 5. Monat.",

  "kal-jumada2": "al-ākhira kennst du: das Jenseits, die weibliche Form von آخِرٌ (letzter). جُمَادَى الْآخِرَةُ ist die letzte der zwei Jumādā, der 6. Monat.",

  "kal-shaban": "Shaʿbān ist der Monat direkt vor Ramadan: die Zeit, in der man sich auf das Fasten vorbereitet.",

  "kal-ramadan": "Der Fastenmonat: Im Ramadan fasten die Muslime von der Morgendämmerung bis zum Sonnenuntergang.",

  "kal-shawwal": "Am 1. Shawwāl ist ʿĪd al-Fiṭr, das Fest des Fastenbrechens: Shawwāl kommt direkt nach Ramadan.",

  "kal-dhulqada": "Einer der vier heiligen Monate, wie رَجَبٌ und مُحَرَّمٌ: In ihm war Kampf verboten.",

  "kal-dhulhijja": "Der Monat der Pilgerfahrt (Ḥajj): Am 9. ist der Tag von ʿArafa, am 10. ʿĪd al-Aḍḥā, das Opferfest.",
  /* Islamische Wörter (18.11.2026, data/kalender.js) — Rangfolge: islamischer Begriff zuerst, dann Wurzel/Muster. Kein Koranvers. */
  "isl-islam": "Du kennst السَّلَامُ عَلَيْكُمْ: الْإِسْلَامُ hat dieselbe Wurzel س ل م wie سَلَامٌ (Frieden). Islam ist die Hingabe an Allah.",
  "isl-muslima": "مُسْلِمٌ und ein ة dazu: مُسْلِمَةٌ. Das Ta marbuta macht aus dem Muslim die Muslimin.",
  "isl-quran": "الْقُرْآنُ kommt von قَرَأَ (lesen, vortragen): der Koran ist das, was vorgetragen wird.",
  "isl-allah": "Du sagst es jeden Tag: بِسْمِ اللَّهِ vor dem Essen, الْحَمْدُ لِلَّهِ danach.",
  "isl-iman": "Dieselbe Wurzel wie آمِينَ und أَمَانٌ (Sicherheit): wer glaubt, fühlt sich bei Allah sicher.",
  "isl-jahannam": "Das Gegenstück zur جَنَّةٌ (Paradies). جَنَّةٌ und جَهَنَّمُ beginnen beide mit ج.",
  "isl-salah": "Du hast schon صَلَّى (beten): صَلَاةٌ ist das Gebet selbst, dieselbe Wurzel ص ل و.",
  "isl-wudu": "Vor jedem Gebet: erst وُضُوءٌ, dann صَلَاةٌ. Das Wort hängt an وَضُؤَ (rein, hell sein).",
  "isl-siyam": "Das Verb صَامَ heißt fasten (die Karte ist jetzt freigeschaltet): صِيَامٌ ist das Fasten selbst.",
  "isl-eid-fitr": "فِطْرٌ wie in إِفْطَارٌ: das Fest, an dem das Fasten gebrochen wird, direkt nach dem Ramadan.",
  "isl-eid-adha": "أَضْحَى hängt an أُضْحِيَّةٌ (Opfertier): das Fest des Opfers, am 10. Dhul-Hijja.",
  "isl-hajj": "Der Monat ذُو الْحِجَّةِ trägt den Hadsch im Namen, dieselbe Wurzel ح ج ج.",
  "isl-iftar": "Wie bei عِيدُ الْفِطْرِ: فِطْرٌ ist das Brechen des Fastens, إِفْطَارٌ das Essen am Abend.",
  "isl-suhur": "سَحَرٌ ist die Zeit kurz vor der Morgendämmerung, سَحُورٌ das Essen in dieser Zeit.",
  "isl-zakat": "زَكَاةٌ heißt wörtlich Reinigung: die Abgabe reinigt dein Vermögen.",
  "isl-halal": "Das Gegenteil von حَرَامٌ: حَلَالٌ ist erlaubt, حَرَامٌ ist verboten.",
  "isl-haram": "Das Gegenteil von حَلَالٌ. Und in Mekka steht الْمَسْجِدُ الْحَرَامُ, die unantastbare Moschee.",
  "isl-adhan": "Der Muezzin heißt مُؤَذِّنٌ: er ruft den أَذَانٌ.",
  "isl-mumin": "Wer إِيمَانٌ hat, ist ein مُؤْمِنٌ, dieselbe Wurzel أ م ن.",
  "isl-subha": "سُبْحَانَ اللَّهِ zählst du an der سُبْحَةٌ, dieselbe Wurzel س ب ح.",
  "isl-sabr": "Du hast schon صَبَرَ (geduldig sein): صَبْرٌ ist die Geduld selbst.",
  "isl-maghfira": "Du sagst أَسْتَغْفِرُ اللَّهَ (ich bitte Allah um Vergebung): dieselbe Wurzel غ ف ر wie مَغْفِرَةٌ.",
  "isl-niyya": "Der bekannte Hadith beginnt: إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ — Taten zählen nach den Absichten.",
  "isl-qiyama": "قِيَامَةٌ kommt von قَامَ (aufstehen): am Tag des Gerichts stehen alle Menschen auf.",
  "isl-masa": "مَسَاءُ الْخَيْرِ heißt guten Abend, die Antwort ist مَسَاءُ النُّورِ.",
  "isl-s01": "هَيَّا ruft man, wenn es losgeht, wie im Adhan حَيَّ عَلَى الصَّلَاةِ.",
  "isl-s02": "أَقَامَ الصَّلَاةَ heißt das Gebet verrichten. Davon kommt die إِقَامَةُ, der zweite Ruf direkt vor dem Gebet.",
  "isl-s03": "وَقْتُ الصَّلَاةِ ist Zeit und Gebet als Genitivverbindung, wie بَيْتُ اللَّهِ.",
  "isl-s04": "Du sagst es nach dem Essen und nach dem Niesen.",
  "isl-s05": "Du sagst es bei jedem Plan für morgen: إِنْ (wenn) شَاءَ (er will) اللَّهُ.",
  "isl-s06": "Dieselbe Wurzel wie مُبَارَكٌ in عِيدٌ مُبَارَكٌ und wie بَرَكَةٌ (Segen).",
  "isl-s07": "Damit beginnt jedes Gebet und jeder Adhan.",
  "isl-s08": "أَتَوَضَّأُ ist das Verb zu وُضُوءٌ: ich mache Wudu.",
  "isl-s09": "Das ـْتُ am Ende heißt „ich habe“: تَوَضَّأْتُ, ich habe Wudu gemacht.",
  "isl-s10": "اقْتَرَبَ hat die Wurzel ق ر ب wie قَرِيبٌ (nah): die Gebetszeit ist nah gekommen.",
  "isl-s11": "قَدْ vor dem Perfekt heißt „schon“: قَدْ صَلَّيْتُ, ich habe schon gebetet.",
  "isl-s12": "Mit Fatha am Ende ist es „du“: صَلَّيْتَ. Mit Damma „ich“: صَلَّيْتُ.",
  "isl-s13": "انْتَظِرْ ist der Befehl zu انْتَظَرَ (warten): Warte!",
  "isl-s14": "يَجِبُ heißt es ist Pflicht. Davon kommt وَاجِبٌ (Pflicht).",
  "isl-s15": "ادْعُ ist der Befehl zu دَعَا. Davon kommt دُعَاءٌ (Bittgebet).",
  "isl-s16": "يُوجَدُ heißt es gibt, es befindet sich. Es kommt von وَجَدَ (finden).",
  "isl-s17": "أَذْهَبُ heißt ich gehe, von ذَهَبَ. إِلَى zeigt die Richtung.",
  "isl-s18": "Wie bei „Komm, lass uns beten“: هَيَّا بِنَا, nur mit Ziel: إِلَى الْمَسْجِدِ.",
  "isl-s19": "الْجُمُعَةُ hat die Wurzel ج م ع (sammeln): der Tag, an dem sich alle versammeln.",
  "isl-s20": "نَلْتَقِي heißt wir treffen uns, Wurzel ل ق ي wie لِقَاءٌ (Treffen).",
  "isl-s21": "تَأَخَّرَ hat die Wurzel أ خ ر wie آخِرٌ (letzter): ich bin als Letzter gekommen.",
  "isl-s22": "يُمْكِنُ heißt es ist möglich, Wurzel م ك ن wie مَكَانٌ (Ort).",
  "isl-s23": "يُمْكِنُنِي heißt ist es mir möglich: يُمْكِنُ und نِي (mir).",
  "isl-s24": "صَائِمٌ ist der Fastende, von صَامَ, wie صِيَامٌ.",
  "isl-s25": "Wie „Ich faste“, nur mit هَلْ und أَنْتَ.",
  "isl-s26": "لَا يَجُوزُ heißt es ist nicht erlaubt. Davon kommt جَوَازٌ (Erlaubnis, auch Reisepass).",
  "isl-s27": "أَوَّلُ heißt der erste, wie in رَبِيعٌ الْأَوَّلُ.",
  "isl-s28": "Wie عِيدٌ مُبَارَكٌ: مُبَارَكٌ heißt gesegnet.",
  "isl-s29": "مَتَى fragt nach der Zeit: wann? Beim Fasten die wichtigste Frage des Tages.",
  "isl-s30": "تَعَالَ heißt komm her! So ruft man jemanden zu sich, zum Beispiel zum Essen.",
  "isl-s31": "شُكْرًا heißt danke. Wofür, steht nach عَلَى.",
  "isl-s32": "Wie „Das ist haram“, nur als Frage mit هَلْ.",
  "isl-s33": "لَيْسَ heißt ist nicht. Danach steht der Akkusativ: حَلَالًا.",
  "isl-s34": "لَحْمُ الْخِنْزِيرِ ist Fleisch und Schwein als Genitivverbindung.",
  "isl-s35": "سَـ vor dem Verb heißt „wird“: سَيُعِينُكَ, er wird dir helfen.",
  "isl-s36": "Wer den Koran auswendig kann, heißt حَافِظٌ, dieselbe Wurzel ح ف ظ.",
  "46126": "Ein حَدِيثٌ erzählt, was der Prophet gesagt oder getan hat; die Mehrzahl ist أَحَادِيثُ.",
  "47658": "Du sagst es in jeder بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ: im Namen Allahs, des Allerbarmers, des Barmherzigen.",
  "47718": "Dieselbe Wurzel wie إِفْطَارٌ (Iftar), das du schon hast: أَفْطَرَ heißt, das Fasten brechen.",
  "47991": "Der Koran hat 114 Suren; die erste heißt سُورَةُ الْفَاتِحَةِ, die Eröffnende.",
  "isl-amin": "آمِينَ sagst du nach jedem Bittgebet und nach der Fatiha im Gebet: Allah, nimm es an.",
  "isl-khutba": "Die خُطْبَةُ الْجُمُعَةِ ist die Freitagspredigt: Der Imam spricht vor dem Gebet.",
  "isl-tawba": "تَوْبَةٌ ist die Umkehr zu Allah: Man bereut, was man getan hat, und kehrt zu Ihm zurück.",
  "isl-sunna": "Die سُنَّةٌ ist der Weg des Propheten: was er sagte, was er tat und was er gutgeheißen hat.",
  "isl-s37": "السَّلَامُ ist der Friede, und السَّلَامُ ist auch einer der Namen Allahs.",
  "isl-s38": "Die Antwort dreht den Gruß um: zuerst عَلَيْكُمُ, dann السَّلَامُ, und davor وَ (und).",
  "isl-s39": "بِسْمِ اللَّهِ sagst du vor dem Essen, vor dem Lesen und vor jeder Arbeit.",
  "isl-s40": "أَعْلَمُ heißt mehr wissend; die Wurzel ع ل م steckt auch in عِلْمٌ (Wissen).",
  "isl-s41": "Ein Satz ohne „bin“: أَنَا مُسْلِمٌ heißt wörtlich „ich Muslim“.",
  "isl-s42": "خَمْرٌ ist jedes Getränk, das berauscht; im Islam ist es حَرَامٌ (verboten).",
  "isl-s43": "لَا mit der Verbotsform heißt „tu nicht“: لَا تَنْسَ heißt vergiss nicht.",
  "isl-s44": "أَيْقِظْ ist die Befehlsform von أَيْقَظَ (wecken), dazu ـنِي: weck mich.",
  "isl-s45": "كَمْ heißt wie viel; كَمْ بَقِيَ heißt wörtlich: wie viel ist übrig geblieben?",
  "isl-s46": "Gebaut wie أَيْنَ يُمْكِنُ أَنْ أُصَلِّيَ, das du als Satzkarte schon hast.",
  "isl-s47": "نَسِيتُ ist نَسِيَ (vergessen) mit ـتُ am Ende: ich habe vergessen.",
  "isl-s48": "يَوْمُ الْجُمُعَةِ ist der Freitag: der Tag der Versammlung, von جَمَعَ (sammeln).",
  "isl-s49": "حَفِظْتُ ist حَفِظَ (auswendig lernen) mit ـتُ am Ende: ich habe auswendig gelernt.",
  "isl-s50": "أَسْتَغْفِرُ hat vorn اسْتَـ für um etwas bitten; غَفَرَ heißt vergeben: also um Vergebung bitten.",
  "isl-s51": "عَافَاكَ اللَّهُ heißt wörtlich: Allah gebe dir Wohlbefinden und Schutz.",
  "isl-s52": "جَزَاكَ ist جَزَى (belohnen) mit ـكَ am Ende: Er belohne dich.",
  "isl-s53": "Ein einziges Wort sagt dasselbe: أَسْلَمَ, er wurde Muslim.",
  "isl-s54": "مَتَى fragt nach der Zeit: wann? Gebaut wie مَتَى الْإِفْطَارُ, das du als Satzkarte hast.",
  "isl-s55": "بَعْدَ heißt nach, قَبْلَ heißt vor: wie in الْوُضُوءُ قَبْلَ الصَّلَاةِ.",
  "isl-s56": "حَانَ heißt: Die Zeit ist gekommen. حَانَ وَقْتُ الصَّلَاةِ sagt man auch fürs Gebet.",
  "isl-s57": "صَائِمٌ ist der Fastende: Muster فَاعِلٌ für den, der etwas tut, wie كَاتِبٌ (Schreiber).",
  "isl-s58": "دُعَاءٌ ist das Bittgebet, أَدْعُو heißt ich bitte: dieselbe Wurzel د ع و.",

  "46070": "Jede deiner Monatskarten trägt dieses Wort im Deutsch: „Ramadan (9. Monat)\". Den Fastenmonat nennt man شَهْرُ رَمَضَانَ — „der Monat Ramadan\".",

  "na-01": "⭐ Du sagst den Namen jeden Tag: Bismillāh, al-ḥamdu lillāh, in šāʾa llāh, Allāhu akbar. In jeder dieser Wendungen steckt Allāh.",

  "na-05": "⭐ Steckt im Glaubensbekenntnis: lā ilāha illā llāh — „es gibt keinen Gott außer Allah“. ilāh heißt „Gott, der angebetet wird“; Allāh ist Sein Eigenname.",

  "na-86": "⭐ In jeder Rakʿa: al-ḥamdu lillāhi rabbi l-ʿālamīn (1:2) — „Lob sei Allah, dem Herrn der Welten“.",

  "na-43": "⭐ Deine Dua „Auslöschende Vergebung“: إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ — „Du bist der Verzeihende, Du liebst das Verzeihen“.",

  "na-90": "⭐ Deine Heilungs-Dua: وَاشْفِ أَنْتَ الشَّافِي — „und heile, Du bist der Heilende“.",

  "na-35": "⭐ Nach dem Rukūʿ sagst du: samiʿa llāhu li-man ḥamidah — „Allah hört den, der Ihn lobt“. samiʿa = er hörte; as-Samīʿ = der Allhörende.",

  "na-44": "⭐ Steht direkt neben as-Samīʿ in deiner Abend-Dua: وَهُوَ السَّمِيعُ الْعَلِيمُ.",

  "na-23": "⭐ Wurzel ḥ-m-d wie in al-ḥamdu lillāh — und im Namen Muḥammad, „der viel Gelobte“.",

  "na-65": "⭐ Kommt in jedem Gebet direkt nach al-Ḥamīd: إِنَّكَ حَمِيدٌ مَجِيدٌ — das Ende der Segenswünsche auf den Propheten ﷺ.",

  "na-70": "⭐ In an-Nās (114:2), die du kannst: maliki n-nās — „dem König der Menschen“.",

  "na-52": "⭐ Nach dem Witr: سُبْحَانَ الْمَلِكِ الْقُدُّوسِ — „gepriesen sei der König, der Heilige“.",

  "na-30": "⭐ Dein eigener Name: ʿAbd ar-Raḥmān (Abdurahman) heißt „Diener des Allerbarmers“.",

  "na-31": "⭐ Steht in der Basmala gleich nach ar-Raḥmān: bismi llāhi r-raḥmāni r-raḥīm (1:1).",

  "na-47": "⭐ Nach jedem Gebet sagst du astaġfiru llāh — „ich bitte Allah um Vergebung“. Dieselbe Wurzel ġ-f-r: al-Ġafūr vergibt.",

  "na-13": "⭐ tawba = Reue, Umkehr. „tawba machen“ kennst du — at-Tawwāb nimmt sie immer wieder an.",

  "na-46": "⭐ Wie al-Ġafūr, aber Muster faʿʿāl mit Schadda: „der immer wieder vergibt“ — so wie at-Tawwāb immer wieder die Reue annimmt.",

  "na-29": "⭐ raʾfa ist die zarteste Form der Barmherzigkeit — noch sanfter als raḥma.",

  "na-78": "⭐ wudd heißt Liebe, Zuneigung — al-Wadūd ist der Liebevolle, der liebt und geliebt wird.",

  "na-58": "⭐ Karīm ist ein bekannter Vorname: „der Großzügige, Edle“.",

  "na-85": "⭐ ḥayāʾ = Schamgefühl. Der Prophet ﷺ sagte: Euer Herr ist ḥayiyy — Er schämt sich, die Hände leer zurückzuschicken, die Ihn bitten (Abū Dāwūd 1488).",

  "na-98": "⭐ Wurzel m-n-n wie mann (Gabe, Wohltat): al-Mannān beschenkt reich, ohne dass man es verdient hat.",

  "na-64": "⭐ ǧawāb = Antwort — dieselbe Wurzel ǧ-w-b: al-Muǧīb antwortet auf deine Dua und erhört sie.",

  "na-54": "⭐ qarīb = nah — ein Alltagswort: qarīb min … heißt „nah bei …“.",

  "na-81": "⭐ hiba = Geschenk. al-Wahhāb schenkt immer wieder, ohne etwas dafür zu wollen.",

  "na-32": "⭐ rizq = Versorgung, Lebensunterhalt — ar-Razzāq gibt sie, immer wieder (Muster faʿʿāl).",

  "na-97": "⭐ aʿṭā = er gab. Hadith: wa-llāhu l-muʿṭī wa-anā l-qāsim — „Allah gibt, und ich verteile“ (al-Buḫārī 71).",

  "na-24": "⭐ Im Thronvers (2:255), den du kannst: al-ḥayyu l-qayyūm.",

  "na-25": "⭐ Im Thronvers (2:255) direkt nach al-Ḥayy: al-ḥayyu l-qayyūm.",

  "na-79": "⭐ tawakkul = Vertrauen auf Allah. In deiner Dua beim Verlassen des Hauses: tawakkaltu ʿalā llāh.",

  "na-80": "⭐ walī = Schutzfreund, Vertrauter — awliyāʾ Allāh sind die „Freunde Allahs“.",

  "na-74": "⭐ naṣr = Hilfe, Sieg — an-Naṣr (110:1), die du kannst: iḏā ǧāʾa naṣru llāh.",

  "na-72": "⭐ Ende von al-Baqara, in deiner Dua: أَنتَ مَوْلَىٰنَا — „Du bist unser Schutzherr“.",

  "na-59": "⭐ In al-Mulk (67:14), die du kannst: wa-huwa l-laṭīfu l-ḫabīr.",

  "na-17": "⭐ ḥifẓ = Auswendiglernen und Bewahren. Ein Ḥāfiẓ bewahrt den Koran, al-Ḥafīẓ bewahrt alles.",

  "na-15": "⭐ Wer den Koran auswendig kann, heißt Ḥāfiẓ — dasselbe Wort: der Bewahrende.",

  "na-16": "⭐ ḥasbiya llāh — „Allah genügt mir“: ḥasb heißt genug. al-Ḥasīb genügt und rechnet ab.",

  "na-87": "⭐ rafīq heißt Begleiter, Weggefährte — und sanft. Hadith: Allah ist rafīq und liebt die Sanftheit (Muslim 2593).",

  "na-11": "⭐ birr = Güte, gutes Tun — birr al-wālidayn, die Güte zu den Eltern.",

  "na-82": "⭐ ǧamīl = schön, ein Alltagswort. Hadith: Allah ist schön und liebt die Schönheit (Muslim 91).",

  "na-83": "⭐ ǧūd = Freigebigkeit. Hadith: Allah ist ǧawād und liebt die Freigebigkeit (at-Tirmiḏī 2799).",

  "na-96": "⭐ iḥsān: „dass du Allah anbetest, als ob du Ihn siehst“ (Ḥadīṯ Ǧibrīl). Dieselbe Wurzel ḥ-s-n.",

  "na-94": "⭐ muqaddima = Einleitung, das Vordere. al-Muqaddim stellt voran, wen Er will.",

  "na-95": "⭐ āḫir = letzter. al-Muʾaḫḫir stellt zurück — Paar: anta l-muqaddimu wa-anta l-muʾaḫḫir.",

  "na-41": "⭐ In al-Mulk (67:2), die du kannst: wa-huwa l-ʿazīzu l-ġafūr.",

  "na-21": "⭐ ḥikma = Weisheit. ḥakīm heißt weise — und im Alltag auch der Arzt.",

  "na-22": "⭐ ḥilm = Nachsicht, Selbstbeherrschung — al-Ḥalīm straft nicht sofort.",

  "na-42": "⭐ Im Rukūʿ: subḥāna rabbiya l-ʿaẓīm — „gepriesen sei mein Herr, der Gewaltige“.",

  "na-45": "⭐ Im Thronvers (2:255) vor al-ʿAẓīm: wa-huwa l-ʿaliyyu l-ʿaẓīm.",

  "na-03": "⭐ Im Sujūd sagst du: subḥāna rabbiya l-aʿlā — „gepriesen sei mein Herr, der Höchste“.",

  "na-04": "⭐ Steigerung von karīm (großzügig): akram ist der Großzügigste — wie akbar von kabīr.",

  "na-57": "⭐ Allāhu akbar — akbar ist die Steigerung von kabīr.",

  "na-02": "⭐ Al-Ikhlāṣ (112:1), die du kannst: qul huwa llāhu aḥad.",

  "na-75": "⭐ wāḥid = eins — die erste Zahl, die du gelernt hast.",

  "na-39": "⭐ Al-Ikhlāṣ (112:2): allāhu ṣ-ṣamad.",

  "na-99": "⭐ Das Witr-Gebet, das du nachts betest — witr heißt ungerade. Hadith: Allah ist witr und liebt das Ungerade (al-Buḫārī 6410).",

  "na-06": "⭐ awwal = erster — ein Alltagswort: al-yawm al-awwal, der erste Tag.",

  "na-07": "⭐ āḫir = letzter — wie al-āḫira, das Jenseits, das zuletzt kommt.",

  "na-08": "⭐ ẓuhr = Mittag, wenn alles sichtbar ist; ẓahara = erscheinen. Über aẓ-Ẓāhir ist nichts.",

  "na-09": "⭐ baṭn = Bauch, das Innere — al-Bāṭin: Ihm ist nichts verborgen.",

  "na-19": "⭐ ḥaqq = Wahrheit, Recht. „ḥaqq“ sagt man auch für „stimmt, richtig“.",

  "na-20": "⭐ bayān = Klarheit — al-Mubīn ist der Offenkundige, der alles klar macht.",

  "na-27": "⭐ In deiner Abend-Dua: ḫalaqtanī — „Du hast mich erschaffen“. Wurzel ḫ-l-q.",

  "na-10": "⭐ bariyya = die Geschöpfe: al-Bāriʾ bringt sie hervor.",

  "na-67": "⭐ ṣūra = Bild, Gestalt — al-Muṣawwir gibt jedem Geschöpf seine Gestalt.",

  "na-28": "⭐ Wie al-Ḫāliq, aber Muster faʿʿāl mit Schadda: „der immer wieder erschafft“ — wie al-Ġaffār zu al-Ġafūr.",

  "na-34": "⭐ Nach dem Gebet sagst du: اللَّهُمَّ أَنْتَ السَّلاَمُ — „O Allah, Du bist der Friede“.",

  "na-60": "⭐ amn = Sicherheit, īmān = Glaube — al-Muʾmin gibt Sicherheit.",

  "na-73": "⭐ al-Muhaymin wacht über alles und bezeugt es — ein seltenes Wort, fast nur für Allah gebraucht.",

  "na-14": "⭐ ǧabīra heißt Schiene, ǧabara = einen Bruch richten. al-Ǧabbār bringt das Gebrochene wieder zurecht.",

  "na-62": "⭐ Wurzel k-b-r wie Allāhu akbar: al-Mutakabbir — Ihm allein steht Größe zu.",

  "na-88": "⭐ subḥāna llāh — „gepriesen sei Allah“: Wurzel s-b-ḥ. as-Subbūḥ ist frei von jedem Makel.",

  "na-12": "⭐ In al-Mulk (67:19), die du kannst: innahū bi-kulli šayʾin baṣīr.",

  "na-26": "⭐ In al-Mulk (67:14): wa-huwa l-laṭīfu l-ḫabīr.",

  "na-40": "⭐ Wie al-ʿAlīm, aber Muster fāʿil: ʿālim heißt Wissender, im Alltag der Gelehrte.",

  "na-38": "⭐ ašhadu an lā ilāha illā llāh — im Glaubensbekenntnis steckt š-h-d. aš-Šahīd ist Zeuge über alles.",

  "na-33": "⭐ murāqaba = Beobachtung: ar-Raqīb beobachtet alles, nichts entgeht Ihm.",

  "na-66": "⭐ muḥīṭ heißt Ozean — er umgibt das Land. al-Muḥīṭ umfasst alles.",

  "na-77": "⭐ Im Thronvers (2:255): wasiʿa kursiyyuhu s-samāwāti wa-l-arḍ — „Sein Schemel umfasst Himmel und Erde“.",

  "na-48": "⭐ ġaniyy = reich, Gegenteil von faqīr (arm). In deiner Ehegatten-Dua sagst du: … min ḫayrin faqīr. Er ist der Reiche.",

  "na-36": "⭐ šukr = Dank — šukran! aš-Šākir dankt schon für das kleinste Gute.",

  "na-37": "⭐ Muster faʿūl heißt „sehr viel“: aš-Šakūr belohnt Kleines mit sehr viel — wie al-Ġafūr sehr viel vergibt.",

  "na-50": "⭐ qudra = Macht, Fähigkeit. qādir ʿalā heißt „fähig zu“.",

  "na-53": "⭐ In al-Mulk (67:1): wa-huwa ʿalā kulli šayʾin qadīr.",

  "na-68": "⭐ Drei aus q-d-r: al-Qādir, al-Qadīr, al-Muqtadir — der dritte ist der längste und heißt „voller Macht“.",

  "na-55": "⭐ quwwa = Kraft. In deiner Dua beim Verlassen des Hauses: lā ḥawla wa-lā quwwata illā bi-llāh.",

  "na-63": "⭐ matīn heißt fest, solide — ein Seil ist matīn, wenn es nicht reißt.",

  "na-51": "⭐ al-Qāhira (Kairo) heißt „die Siegreiche“ — dieselbe Wurzel q-h-r.",

  "na-56": "⭐ Wie al-Qāhir, aber Muster faʿʿāl: der ALLES bezwingt.",

  "na-49": "⭐ Sure al-Fātiḥa heißt „die Öffnende“ — Wurzel f-t-ḥ. al-Fattāḥ öffnet die Türen.",

  "na-84": "⭐ ḥakam ist der Schiedsrichter — beim Fußball sagt man auf Arabisch ḥakam.",

  "na-89": "⭐ Deine Abend-Dua 1 heißt Sayyid al-Istiġfār — „der Herr der Vergebungsbitten“. sayyid = Herr.",

  "na-18": "⭐ ḥafiyy = zugewandt, voller Fürsorge — einer, der sich um dich kümmert und nachfragt.",

  "na-61": "⭐ In taʿālā hörst du ihn: Allāhu taʿālā — „Allah, der Erhabene“. al-Mutaʿāl ist erhaben über alles.",

  "na-69": "⭐ qūt = Nahrung, Lebensmittel — al-Muqīt gibt jedem seine Nahrung.",

  "na-71": "⭐ Wie al-Malik (König) aus deiner Witr-Dua, aber mit langem ī: malīk, der Herrscher.",

  "na-76": "⭐ mīrāṯ = Erbschaft — al-Wāriṯ bleibt, wenn alles vergangen ist, und erbt alles.",

  "na-91": "⭐ In deinem Tashahud: الطَّيِّبَاتُ لِلَّهِ — „die guten Worte gehören Allah“.",

  "na-92": "⭐ qabaḍa = greifen, festhalten; qabḍa ist die Faust. al-Qābiḍ hält zurück.",

  "na-93": "⭐ basaṭa = ausbreiten; bisāṭ ist der Teppich, der ausgebreitet wird. al-Bāsiṭ gibt reichlich.",

  "46155": "Du sagst es selbst: أَنَا صَائِمٌ, ich faste. صَامَ ist das Verb dazu: er fastete. Dieselbe Wurzel ص و م wie im صِيَام, dem Fasten im Ramadan.",

  "46235": "⭐ Wurzel أ ذ ن wie أَذَانٌ (Gebetsruf) und مُؤَذِّنٌ (Gebetsrufer): die مِئْذَنَة ist der Turm, von dem der أَذَان gerufen wird.",

  "46283": "Du sagst es jeden Tag: شُكْرًا, danke. شَكَرَ ist das Verb dazu: er dankte.",

  "46552": "⭐ Ein bekannter Begriff: جِهَادُ النَّفْسِ, der Kampf mit dem eigenen Ich. نَفْسٌ ist das Ich, die Seele, das Selbst.",

  "47016": "⭐ In al-Mulk, die du auswendig kannst (67:11): فَاعْتَرَفُوا بِذَنْبِهِمْ — sie bekennen ihre Sünde. Darin steckt genau ذَنْبٌ.",

  "47215": "⭐ الْجَنَّةُ ist das Paradies — der Begriff, den du aus jeder Predigt kennst. Wörtlich heißt es Garten.",

  "47216": "⭐ بَيْتُ الْمَقْدِسِ — Jerusalem, das Haus der Heiligkeit. Dieselbe Wurzel ق د س wie مُقَدَّسٌ, heilig.",

  "47223": "⭐ لَا إِلَهَ إِلَّا اللَّهُ — die Šahāda. Darin steht das Wort: es gibt keine Gottheit außer Allah.",

  "47858": "⭐ الصَّدَقَةُ ist die freiwillige Spende, neben der زَكَاةٌ (Zakat (Pflichtabgabe)), die du hast. Ḥadīth: Auch ein Lächeln ist صَدَقَةٌ.",

  "47944": "⭐ In al-Mulk, die du auswendig kannst (67:2): أَيُّكُمْ أَحْسَنُ عَمَلًا — wer von euch die besten Taten tut. أَحْسَن und حَسَنَة: dieselbe Wurzel ح س ن.",

  "48038": "Den Begriff Hijab kennst du auch aus dem Deutschen: حِجَابٌ ist die Bedeckung, das Kopftuch der Muslimin.",

  "50317": "Du kennst den Gruß صَبَاحُ الْخَيْرِ, guten Morgen — mit خَيْرٌ (besser; das Gute), das du schon hast.",

  "50385": "⭐ جِبْرِيلُ ist der bekannteste مَلَك: er brachte den Koran zum Propheten ﷺ.",

  "46049": "⭐ Beim Ḥaǧǧ lernst du die Bedingung al-istiṭāʿa: die Pilgerfahrt ist Pflicht für den, der dazu imstande ist. Genau das ist das masdar dieser Vokabel, اِسْتِطَاعَةٌ — das Können. Wurzel ط و ع.",

  "46050": "⭐ Aus Sure al-ʿAṣr, die du auswendig kannst: wa-ʿamilū ṣ-ṣāliḥāt — „und die rechtschaffenen Werke tun“ (103:3). Darin steckt عَمِلَ, und das masdar عَمَلٌ ist das Werk.",

  "46051": "⭐ Ein musāfir ist ein Reisender — und für ihn gibt es im Gebet eine eigene Erleichterung: er darf die Gebete verkürzen (qaṣr). Das masdar dieser Vokabel ist سَفَرٌ, die Reise: dieselbe Wurzel س ف ر.",

  "46052": "⭐ Die Wurzel hast du schon im ersten Kapitel: نَظَرَ heißt anschauen (bayna-yadayk-1 Kapitel 1). Wer wartet, schaut immer wieder hin, ob etwas kommt — اِنْتَظَرَ ist dasselbe ن ظ ر mit einem eingeschobenen ت.",

  "46053": "⭐ Neben dem Ḏikr steht der Tafakkur — das Nachdenken über die Schöpfung, ein Begriff aus jedem Vortrag über Gottesdienst. Darin steckt die Wurzel ف ك ر, und eine فِكْرَةٌ ist das, was dabei herauskommt: ein Gedanke, eine Idee.",

  "46054": "⭐ Im Bittgebet um Schutz, das der Prophet ﷺ oft sprach, steht al-kasal — die Faulheit: allāhumma innī aʿūḏu bika mina l-ʿaǧzi wa-l-kasal. Wer kasal hat, ist كَسْلَانُ. Wurzel ك س ل.",

  "46055": "⭐ Laylat al-Qadr — die Nacht der Bestimmung, aus Sure al-Qadr, die du auswendig kannst: fī laylati l-qadr (97:1). laylat ist eine Nacht, لَيْلٌ die Nacht allgemein.",

  "46056": "⭐ Der مُؤَذِّنٌ (Gebetsrufer, madina-1 Kapitel 7) weckt dich zum Faǧr — und der مُنَبِّهٌ auch. Beide haben dasselbe Muster: vorn مُـ, in der Mitte eine Schadda. Der eine ruft, der andere klingelt.",

  "46057": "⭐ Zwei der Namen Allahs stehen als Paar: al-Mubdiʾ und al-Muʿīd — der den Anfang macht und der zurückbringt. In al-Mubdiʾ steckt بَدَأَ, in al-Muʿīd أَعَادَ (wiederholen, bayna-yadayk-1 Kapitel 1).",

  "46058": "⭐ Sidrat al-Muntahā — der Lotosbaum am äußersten Ende, den der Prophet ﷺ auf der Himmelsreise sah. muntahā ist der Punkt, an dem alles zu Ende geht: dieselbe Wurzel ن ه ي wie اِنْتَهَى.",

  "46059": "⭐ Die Wurzel د ر س hast du dreimal: مَدْرَسَةٌ (Schule, madina-1 Kapitel 4) ist der Ort, an dem man lernt, مُدَرِّسٌ (Lehrer, madina-1 Kapitel 1) der, der unterrichtet, und دَرْسٌ (Lektion, madina-1 Kapitel 20) das, was man lernt.",

  "46060": "⭐ Du hast das Wort schon als Beruf: der مُدَرِّسٌ (Lehrer, madina-1 Kapitel 1) ist der, der دَرَّسَ — dieselbe Schadda auf dem ر, vorn nur das مُـ.",

  "46061": "⭐ kun fa-yakūn — „Sei!, und es ist“: so beschreibt der Qurʾān Allahs Befehl. كُنْ ist der Befehl dieser Vokabel, يَكُونُ ihre Gegenwart. Eine Wendung, zwei Formen.",

  "46062": "⭐ Ein Wort, das du im Alltag hörst: kāmil — vollständig, vollkommen. Dieselbe Wurzel ك م ل: أَكْمَلَ heißt etwas kāmil machen, also vervollständigen.",

  "46063": "⭐ Ṣaḥīḥ al-Buḫārī — die „richtige“, verlässliche Sammlung: ṣaḥīḥ heißt richtig, gesund. صَحَّحَ heißt etwas ṣaḥīḥ machen, also korrigieren. Wurzel ص ح ح.",

  "46064": "⭐ ʿĀm al-Fīl — das Jahr des Elefanten, in dem der Prophet ﷺ geboren wurde. Die Geschichte dazu kannst du auswendig: Sure al-Fīl (105). ʿām ist genau dieses Wort: عَامٌ, Jahr.",

  "46065": "⭐ Zwei Bedeutungen, ein Bild: eine حِصَّةٌ ist ein Anteil — und die Unterrichtsstunde ist der Anteil des Tages, der einem Fach gehört. Der Stundenplan, جَدْوَلٌ aus demselben Kapitel, teilt den Tag in solche Anteile.",

  "46066": "⭐ Du hast das Wort schon in festen Verbindungen: كُلِّيَّةُ الطِّبِّ (medizinische Fakultät) und كُلِّيَّةُ الشَّرِيعَةِ (Fakultät für islamisches Recht), madina-1 Kapitel 14. Hier steht es allein: كُلِّيَّةٌ.",

  "46067": "⭐ Auf jedem Gebetsplan steht es: waqt aṣ-ṣalāh, die Zeit des Gebets, und im Plural awqāt aṣ-ṣalāh, die Gebetszeiten. awqāt ist der Plural أَوْقَاتٌ dieses Worts.",

  "46068": "⭐ Tarāwīḥ — die Nachtgebete im Ramaḍān — haben ihren Namen von den Pausen: nach je vier رَكْعَةٌ (Gebetseinheit, madina-1 Kapitel 18) ruhte man aus. Dieselbe Wurzel ر و ح steckt in اِسْتِرَاحَةٌ, der Pause.",

  "46069": "⭐ Yawm al-Ḥisāb — der Tag der Abrechnung. ḥisāb ist das Rechnen, und ein حَاسُوبٌ ist wörtlich ein Rechner: dieselbe Wurzel ح س ب.",

  "46071": "⭐ al-Lawḥ al-Maḥfūẓ — die wohlverwahrte Tafel, auf der alles geschrieben steht. lawḥ ist die Tafel, لَوْحَةٌ eine Tafel oder Pinnwand: dieselbe Wurzel ل و ح.",

  "46072": "⭐ Ein جَدْوَلٌ ist ursprünglich ein kleiner Wasserlauf, ein Kanal, der durch das Feld läuft. Die Linien einer Tabelle sind solche Kanäle — und der Stundenplan ist eine Tabelle.",

  "46073": "⭐ Aus dem Tajwīd kennst du den Madd — das Dehnen eines langen Vokals. Dieselbe Wurzel م د د steckt in مَادَّةٌ, und das Wort zeigt den Madd gleich selbst: ein langes ā vor einer Schadda wird lang gezogen.",

  "46074": "⭐ Viele Moscheen haben ein „islamisches Kulturzentrum“ — al-markaz aṯ-ṯaqāfī al-islāmī. ṯaqāfī ist das Adjektiv zu ثَقَافَةٌ, Kultur. Wurzel ث ق ف.",

  "46075": "⭐ al-Ḫabīr ist einer der Namen Allahs — der Kundige, der um alles weiß. Dieselbe Wurzel خ ب ر: ein اِخْتِبَارٌ prüft, was jemand weiß.",

  "46076": "⭐ Das Labor ist der Ort des Prüfens: مُخْتَبَرٌ und اِخْتِبَارٌ (Test) aus demselben Kapitel haben dieselbe Wurzel خ ب ر. Wo man prüft, ist der مُخْتَبَرٌ.",

  "46077": "⭐ Vor dem Gebet sagt der إِمَامٌ (madina-1 Kapitel 2): sawwū ṣufūfakum — „richtet eure Reihen gerade“. ṣufūf ist der Plural صُفُوفٌ, und eine Reihe von Schülern ist eine Klasse: صَفٌّ."
};

/* ---------- Korrigierte Schreibweisen ----------
 *
 * ⛔⛔ WOZU: Elias' eigene Vokabeln kommen aus dem arabicroots-Abzug
 * (`data/vokabeln-eigene.js`) bzw. aus seinem Gerätespeicher
 * (`data/eigene-woerter.json`). BEIDE werden bei jedem Abzug NEU
 * GESCHRIEBEN — eine dort eingetragene Korrektur wäre beim nächsten
 * `hole-vokabeln.mjs` spurlos weg, und das Werkzeug meldete Erfolg.
 *
 * `FELD_ERGAENZUNGEN` hilft hier nicht: es füllt nur LEERE Felder. Eine
 * Schreibweise, die schon dasteht, bleibt davon unberührt.
 *
 * ⭐ Deshalb dieselbe Bauform wie `ESELSBRUECKEN_ERSATZ` in
 * `data/eselsbruecken.js`: eine Liste hier, angewandt nach dem Laden.
 *
 * ⛔⛔ DIESE LISTE WÄCHST NUR DURCH ELIAS' ZUSTIMMUNG. Sie überschreibt
 * Text, den er selbst geschrieben oder bezahlt hat. Jeder Eintrag nennt
 * sein Wort, den Grund und das Datum. Goal E.1 („nicht selbst
 * vokalisieren") gilt hier besonders scharf.
 */
const SCHREIBWEISEN = {
  /* أَيْضاً → أَيْضًا, das Tanwīn wandert vom Alif auf das ض.
   *
   * Elias am 07.09.2026, nachdem beide Schreibungen gegenübergestellt waren
   * (arabdict schreibt wie er, Reverso und en.wiktionary anders):
   *
   *   „du kannst auch statt tanween fatha auf dem alif es aufs dad packen,
   *    sieht sogar sicherlich besser aus"
   *
   * ⭐ Damit ist das Wort auch mit seinen eigenen Nachbarn einheitlich:
   * جِدًّا und شُكْرًا in `lehrbuch-saetze.js` tragen das Tanwīn ebenfalls
   * auf dem Konsonanten. Seine eigene Eselsbrücke stellt die drei
   * nebeneinander — sie passte vorher nicht zur Schreibung.
   *
   * ⚠️ Zwei Felder, nicht eines: das Wort steht in `ar` UND im Beispielsatz
   * `sentAr` derselben Karte. Nur `ar` zu ändern hieße, dass Karte und Satz
   * verschieden schreiben. */
  '0e23a52d-e2f5-4a57-9082-58eb9f362d88': {
    ar: 'أَيْضًا',
    sentArVon: 'أَيْضاً',
    sentArNach: 'أَيْضًا',
    grund: 'Elias 07.09.2026: „es aufs dad packen, sieht sogar sicherlich besser aus"',
  },

  /* ⭐ 17.09.2026 — zwei Taschkīl-Fragen, die Elias am 16.09.2026 übergeben hat
   * (auf „Auf deinem Foto war darunter auch „Taschkīl-Fragen" zu sehen. Meintest
   * du die auch?": „ja"). Beide Wörter stehen in SEINEN Listen (arabicroots bzw.
   * Gerät), deshalb hier und nicht in der Datei.
   *
   * الإِسْمُ „Nomen": das Hamza-Zeichen unter dem Alif gehört nicht zu اسم — es ist
   * eines der Nomen mit Hamzat al-wasl (ar.wikipedia „همزة الوصل"). Hinter dem
   * Artikel fällt das Alif weg, und der Lam trägt die Kasra: so im Koran 49:11
   * (بِئْسَ ٱلِٱسْمُ) und so schreibt sein arabicroots-Abzug genau diesen Fall in
   * الِامْتِثَالُ (50192) und الِامْتِحَانِ (50196). Satz hat die Karte keinen. */
  '65699a81-0913-4e3c-9d5d-fa750d972779': {
    ar: 'الِاسْمُ',
    grund: 'Taschkīl-Frage, übergeben 16.09.2026 („ja"); Koran 49:11 ٱلِٱسْمُ, Abzug الِامْتِثَالُ/الِامْتِحَانِ',
  },

  /* لِمَن „(für) wem/wen": dem ن fehlte das Sukun. Sein Buch druckt لِمَنْ
   * (lehrbuch-saetze.js mb1-43-1, S. 43, und mb1-51-1). Der Beispielsatz der
   * Karte schreibt schon لِمَنِ الْكِتَابُ؟ — die Kasra dort ist der Hilfsvokal vor
   * dem Artikel und bleibt. */
  'p_1787184718572': {
    ar: 'لِمَنْ',
    grund: 'Taschkīl-Frage, übergeben 16.09.2026 („ja"); Buch S. 43 لِمَنْ',
  },

  /* al-yawm „heute" (Madina 1, Kapitel 9, Karte 48402): mit Fatḥa am Ende statt Ḍamma.
   * Elias, Eingang unterwegs vom 27.10.2026, 02:40 (Arabisches hier in Umschrift):
   * „In der Bedeutung „heute“ steht es als Zeitadverb (ẓarf zamān) im Akkusativ: al-yawma
   * mit Fatha (wie im Beispielsatz al-mudarrisu hunā l-yawma). Als „der Tag“ (Subjekt) wäre
   * es al-yawmu mit Damma." Auftrag: „Grammatik-Hinweis der Karte korrigieren und
   * Standardform für „heute“ auf al-yawma setzen." Dazu sein Lehrer, Folge 30, 9:28 (Regel
   * zarf-al-yawma-heute-01): mit Fatḥa heißt es „heute". Der Beispielsatz der Karte schreibt
   * schon al-yawma. Das Arabische über Codepunkte, nicht von Hand getippt. */
  '48402': {
    ar: String.fromCodePoint(0x627, 0x644, 0x652, 0x64A, 0x64E, 0x648, 0x652, 0x645, 0x64E),
    grund: 'Elias 27.10.2026 (Eingang unterwegs): „Standardform für „heute“ auf al-yawma setzen" — Satz der Karte und sein Lehrer (Folge 30, 9:28) mit Fatḥa',
  },

  /* Vier Schreibfehler im arabicroots-Abzug, gefunden beim Durchsehen der Wurzeln. Elias, 20.12.2026, auf die Frage
   * „Soll ich die vier arabischen Wörter so berichtigen?“, jede Schreibung alt und neu gezeigt: „Ja, alle vier“. */
  '46539': {
    ar: 'مَحَلٌّ',
    grund: 'Elias 20.12.2026 („Ja, alle vier“): „Laden“: Schadda fehlte; arabdict, Mehrzahl der Karte maḥallāt, Wurzel ḥ-l-l',
  },
  '47169': {
    ar: 'حَكَّ',
    grund: 'Elias 20.12.2026 („Ja, alle vier“): „kratzen; reiben“: Schadda fehlte; arabdict, Gegenwart der Karte yaḥukku, Wurzel ḥ-k-k',
  },
  '49396': {
    ar: 'جِدَارٌ',
    grund: 'Elias 20.12.2026 („Ja, alle vier“): „Mauer / Wand“: letzter Buchstabe Hamza statt Rāʾ; arabdict, Wurzel der Karte j-d-r, Madina 3 (47301) schreibt es so',
  },
  '49711': {
    ar: 'لَزِجَة',
    grund: 'Elias 20.12.2026 („Ja, alle vier“): „klebrig“: Yāʾ statt Jīm; arabdict lazij, Wurzel der Karte l-z-j; weibliche Endung der Karte bleibt',
  },

  /* Dieselbe Art Fehler in der Gegenwart. Elias, 20.12.2026, auf „Soll ich bei „fortsetzen“ die fehlende Schadda ergänzen?“: „Ja, ergänzen“. */
  '46637': {
    present: 'يَسْتَمِرُّ',
    grund: 'Elias 20.12.2026 („Ja, ergänzen“): „fortsetzen“, Gegenwart ohne Schadda; arabdict yastamirru, Wurzel der Karte m-r-r',
  },
};
