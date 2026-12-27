/* data/eselsbruecken-alt.js -- zusaetzliche Eselsbruecken je Wort
   ===============================================================

   WOZU

   Elias am 16.08.2026: "so einen knopf hat der einen neuen vorschlag von dir
   machen lässt, jedoch den alten noch speichert und man auswählen kann ob der
   neue besser ist oder ob man den alten wieder zurück haben will."

   ⛔ Die App kann nichts ERZEUGEN - sie hat keine KI und kein Backend. Der
   Knopf blaettert deshalb durch einen VORRAT, der hier liegt. Von aussen
   fuehlt sich das gleich an, funktioniert aber offline und kostet nichts.

   AUFBAU

   ESELSBRUECKEN_ALT[<id>] = [ "zweiter Vorschlag", "dritter Vorschlag", ... ]

   Der ERSTE Vorschlag steht in `w.mnemo` und wird hier NICHT wiederholt.

   ⭐⭐ DIE RANGFOLGE - am 17.08.2026 von Elias selbst korrigiert

   Zuerst stand hier "Wurzel zuerst, dann Koran". Nach dem Ansehen der ersten
   Beispiele sagte er: "wurzeln ist okay aber zündet bei mir jetzt nicht so
   sehr wie die anderen ... aber kann man schon machen." Also:

     1. Bekannter islamischer BEGRIFF oder eine Wendung - das Staerkste.
        بَيْتُ اللهِ, أَهْلُ الْبَيْتِ, الْفَاتِحَة, أَبْوَابُ الْجَنَّةِ.
        Ein Vers ist dafuer NICHT noetig ("ja genau" zu أَهْلُ الْبَيْتِ).
     2. Ein Vers aus seinem AUSWENDIGEN Bereich - oder eine Stelle aus einer
        Dua, die er kann (data/duas.json, seit v633 am 30.09.2026; er:
        "die duas kannst du für vorschläge nutzen um bessere zu machen …",
        "alle dua fotos kann ich 100%"). Zwei bis vier Woerter, WOERTLICH aus
        `texte` - pruefe-eselsbruecken.js, Abschnitt 9. Kandidaten:
        node werkzeuge/anker.mjs <Kapitel>.
     3. Muster oder Wurzel - aber nur MIT ANHANG.

   ⭐⭐ Der Unterschied ist nicht "Wurzel gegen Begriff", sondern ob am anderen
   Ende etwas haengt, das er schon hat. Zu مِفْتَاحٌ hat er BEIDE Fassungen mit
   "beide sind sehr gut" bewertet - und eine davon war reine Musterarbeit
   ("Werkzeug-مِـ wie مِكْوَاةٌ, مِرْوَحَةٌ, مِلْعَقَةٌ - alle hast du").
   Drei eigene Vokabeln am selben Muster zuenden; "Wurzel س ج د" allein nicht.

   ⛔⛔ KORANSTELLEN NUR AUS DEM AUSWENDIGEN BEREICH

   Elias am 17.08.2026: "wenn du mit quran sachen kommst dann am besten mit den
   suren die ganz am ende sind bis sura duha weil ich die bis dahin auswendig
   kenne oder sura mulk und fatiha natürlich auch noch."

       Sure 1 (الفاتحة)  ·  Sure 67 (الملك)  ·  Sure 93 bis 114

   ⛔⛔ SEIT DEM 30.09.2026 GILT SEIN NEUER BEREICH: nur seine Haken
   (data/auswendig.json — 17 Suren und Vers 2:255) plus Sure 93 und 94. Er:
   "mach wirklich nur die die ich abgehackt habe und zusaätzlich sura scharh
   und duha. ansonsten kenne ich wirklihc keine weiteren außer die zwei und
   alle die ich abgehackt habe" — und "alle eselsbrücken die andere suren
   inkludiren als die die ich kenne müssen geändert werden". Die Liste oben
   ist damit Geschichte; 96, 98, 100, 101 und 104 zaehlen nicht mehr. Am
   selben Tag umgebaut: 40 Texte in dieser Datei (plus 19 in den anderen
   drei), dazu Surennamen und Koranwortlaut ohne Versangabe. Der Bereich
   kommt aus werkzeuge/auswendig.js, nicht aus diesem Kommentar.

   Ein Vers ausserhalb davon ist als Merkhaken wertlos - er ist dann selbst
   neuer Stoff. Das hat die erste Fassung dieser Datei weitgehend entwertet:
   von 13 belegten Stellen lagen nur 96:4 und 106:3 im Bereich.

   Gemessen am 17.08.2026 ueber QURAN_TEXT: von den 26 Woertern aus Kapitel 1
   kommen **7** wirklich in seinem Bereich vor. ⚠️ Die Wurzelsuche liefert dabei
   Fehltreffer - تَجْرِي (98:8) hat die Wurzel ج ر ي, nicht ت ج ر, und أَدْرَاكَ
   ist nicht د ي ك. Jeder Treffer wurde am Original nachgeschlagen.

   Belegt mit `node werkzeuge/vers.mjs`: 96:4 · 96:19 · 98:1 · 106:3 · 107:1 ·
   110:1 · 112:3.

   ⚠️ Wo kein Anker aus seinem Bereich existiert, steht KEIN Vers - dann lieber
   ein bekannter Begriff oder ein Muster mit seinen eigenen Woertern.

   STAND: Kapitel 1 vollstaendig (26 Woerter, je 2 Alternativen). */

const ESELSBRUECKEN_ALT = {

  /* ---------- Selbst angelegte Woerter (20.08.2026) ---------- */
  "p_1787183484954": [
    "⭐ Die Ḥaraka, die du auf jeder Karteikarte siehst, heißt كَسْرَة — von derselben Wurzel ك س ر. Sie ist der Strich, der den Vokal nach unten „bricht\". Wer كَسْرَة sagt, hat مَكْسُورٌ schon halb im Mund.",
    "Das Gegenstück im Deutschen ist zweiteilig: „kaputt\" und „zerbrochen\". مَكْسُورٌ ist das zweite — ein Partizip, kein Zustandswort. Etwas ist مَكْسُورٌ, weil jemand oder etwas es gebrochen HAT.",
  ],
  "p_1787185012359": [
    "Die Form فَيْعِلٌ mit dem doppelten ي in der Mitte: سَيِّد. Die Wurzel ist س و د — das و wird im Wort zu ي. ⭐ Dasselbe passiert bei سَيِّدَةٌ.",
    "Im Deutschen sagst du „Herr\" auch dann, wenn du niemanden besitzt. Genauso سَيِّدٌ: es ist die höfliche Anrede, nicht der Herr über Diener.",
  ],
  "p_1787185031977": [
    "Wenn du سَيِّدٌ kannst, kannst du سَيِّدَةٌ — die تاء مَرْبُوطة ist im Arabischen der Normalweg zur weiblichen Form. ⭐ Sprich sie am Wortende als kurzes „a\", nicht als „t\": sayyida.",
    "Merke dir das Paar an einer Tür: an der einen steht سَيِّدٌ, an der anderen سَيِّدَةٌ. Dasselbe ة, das du bei تاء مَرْبُوطة gelernt hast.",
  ],
  "p_1787189845886": [
    "Die Wurzel خ ر ج steckt im مَخْرَج, dem „Ausgang\". ⭐ Im Tajwīd sind die مَخَارِج الْحُرُوف die Stellen im Mund, an denen ein Buchstabe HERAUSKOMMT — dieselbe Wurzel, derselbe Gedanke.",
    "Das Gegenteil ist دَخَلَ (hineingehen). ⭐ Ein Buchstabe Unterschied am Anfang, und die Richtung dreht sich um: خ hinaus, د hinein.",
  ],
  "p_1787191371934": [
    "Die Form فَعْلَانُ beschreibt einen Zustand, in dem du GERADE bist — nicht eine Eigenschaft, die du immer hast. ⭐ Wer كَسْلَانُ ist, ist heute faul, nicht sein Leben lang.",
    "⚠️ Achte auf die Endung: كَسْلَانُ trägt ein Ḍamma ohne Tanwīn, obwohl es unbestimmt ist. Das ist kein Tippfehler — Wörter dieser Form gehören zu denen, die kein Tanwīn annehmen.",
  ],

  /* بَيْتٌ - Haus */
  '45751': [
    'Du sprichst es in Quraysh mit: فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ — „So sollen sie dem Herrn dieses Hauses dienen“ (106:3). Gemeint ist die كَعْبَةٌ, das Wort ist dasselbe wie für dein Haus.',
    'أَهْلُ الْبَيْتِ — „die Leute des Hauses“ — kennst du als feststehenden Ausdruck für die Familie des Propheten ﷺ. Dasselbe بَيْت, nur mit Artikel. Wer den Ausdruck kennt, hat die Vokabel schon im Kopf.'
  ],

  /* مَسْجِدٌ - Moschee */
  '45752': [
    'Du kennst zwei davon beim Namen: الْمَسْجِدُ الْحَرَامُ und الْمَسْجِدُ الْأَقْصَىٰ. Das Wort ist jedes Mal dasselbe, nur die Beschreibung dahinter wechselt.',
    '⭐ Der Prophet ﷺ sagte: وَجُعِلَتْ لِيَ الْأَرْضُ — „und die Erde wurde mir gemacht“ — مَسْجِدًا وَطَهُورًا, „zum Ort der Niederwerfung und zur Reinigung“ (Buḫārī). Deshalb darfst du überall beten: مَسْجِد heißt wörtlich nur „Ort der سُجُود“. Das مَـ macht aus der Handlung einen Ort, wie bei مَكْتَبٌ und مَدْرَسَةٌ.'
  ],

  /* بَابٌ - Tür */
  '45753': [
    'أَبْوَابُ الْجَنَّةِ — die Tore des Paradieses, acht an der Zahl. Ein Begriff, den du kennst, und die Vokabel steckt mitten drin.',
    'Wer die Tür bewacht, heißt بَوَّاب — der Pförtner. Dieselbe Wurzel, und ein Beruf, den es in jedem größeren arabischen Haus gibt: die Tür und ihr Mann tragen denselben Namen.'
  ],

  /* كِتَابٌ - Buch */
  '45754': [
    'Juden und Christen heißen im Islam أَهْلُ الْكِتَابِ — „die Leute der Schrift“. Dasselbe Wort, das bei dir schlicht „Buch“ heißt: die Schrift ist das Buch, das sie bekommen haben.',
    'Muster فِعَال — dieselbe Form wie حِمَارٌ (Esel) und حِصَانٌ (Pferd) aus diesem Kapitel. Drei Wörter, ein Rhythmus: ki-tāb, ḥi-mār, ḥi-ṣān.'
  ],

  /* قَلَمٌ - Stift */
  '45755': [
    'Nach einem Hadith ist der قَلَم das Erste, was Allah erschuf; Er befahl ihm zu schreiben, und er schrieb, was bis zum Jüngsten Tag geschieht (Abū Dāwūd, Tirmiḏī). Der Stift steht am Anfang von allem.',
    'تَقْلِيمُ الْأَظْفَارِ, das Schneiden der Nägel, gehört zu den fünf Dingen der فِطْرَة — und es ist dieselbe Wurzel ق ل م: zuschneiden. Ein Rohr wurde zugeschnitten, damit man damit schreiben konnte; daher heißt der Stift قَلَم. (Buḫārī und Muslim.)'
  ],

  /* مِفْتَاحٌ - Schlüssel */
  '45756': [
    'Wurzel ف ت ح = öffnen — dieselbe wie in الْفَاتِحَة, der „Eröffnenden", die du in jedem Gebet sprichst. Der مِفْتَاح ist das Ding zum Öffnen.',
    'Und in an-Naṣr, die du auswendig kannst: نَصْرُ اللهِ وَالْفَتْحُ (110:1). الْفَتْح ist die Öffnung, مِفْتَاح das Werkzeug dazu — dieselbe Wurzel, zwei Rollen.'
  ],

  /* مَكْتَبٌ - Schreibtisch / Büro / Amt */
  '45757': [
    'Drei Orte mit مَـ, die du alle hast: مَسْجِدٌ (Ort der Niederwerfung), مَكْتَبٌ (Ort des Schreibens), مَدْرَسَةٌ (Ort des Lernens). Wer das Muster einmal sieht, erkennt es überall.',
    'مَكْتَبٌ und مَكْتَبَةٌ trennt nur das ة am Ende — Büro gegen Bibliothek. Genau wie bei مُدَرِّسٌ und مُدَرِّسَةٌ: das ة macht den Unterschied, nicht die Wurzel.'
  ],

  /* سَرِيرٌ - Bett */
  '45758': [
    'Muster فَعِيل — dieselbe Form wie طَبِيبٌ (Arzt) und جَمِيلٌ (schön) aus deinem Bestand. Sprich alle drei hintereinander: sa-rīr, ṭa-bīb, ǧa-mīl.',
    'Dieselbe Wurzel س ر ر trägt سُرُور, die Freude, und سِرّ, das Geheimnis. Das Bett ist der Ort, an den man sich zurückzieht und zur Ruhe kommt — daher der Name. (Aus den Wörterbüchern, nicht aus dem Unterricht.)',
    'Zwei Möbel, ein Bauprinzip: سَرِيرٌ und كُرْسِيٌّ hast du beide, beide tragen ein langes ī vor der letzten Silbe, und beide sagen, was man darauf tut — auf dem einen liegt man, auf dem anderen sitzt man. Wer sie als Paar lernt, verwechselt sie nicht mit مَكْتَبٌ, dem dritten Möbel in deiner Liste.'
  ],

  /* كُرْسِيٌّ - Stuhl */
  '45759': [
    'Du kennst den Namen آيَةُ الْكُرْسِيِّ, den Thronvers — genau dieses Wort steht darin. Was dort der Thron ist, ist hier der ganz gewöhnliche Stuhl.',
    'Das doppelte ي am Ende ist kein Zierrat, es ist eine Silbe: kur-siyy, mit hörbarem Nachschlag. Wer kur-si sagt, lässt sie weg — und genau daran hört man, ob jemand das Wort gelesen oder gehört hat.',
    'Denk ihn dir als Teil deiner Zimmereinrichtung, nicht als Einzelwort: مَكْتَبٌ zum Arbeiten, كُرْسِيٌّ zum Sitzen, سَرِيرٌ zum Schlafen. Alle drei stehen in deinem Bestand, und alle drei kommen im Buch im selben Zusammenhang vor — ein Wort davon ruft die anderen mit auf.'
  ],

  /* نَجْمٌ - Stern */
  '45760': [
    'Dein eigener Beispielsatz hängt drei Vokabeln aneinander: هَذَا نَجْمٌ بَعِيدٌ — „dies ist ein ferner Stern" — فِي السَّمَاءِ. نَجْمٌ, بَعِيدٌ und سَمَاءٌ hast du alle drei, dazu هَذَا aus Kapitel 1 und فِي mit seinem Genitiv. Ein Satz, und der Stern steht nicht mehr allein.',
    '⭐ Nimm den Plural als Bauplan mit, nicht als Extrakarte: نَجْمٌ → نُجُومٌ. Dasselbe Muster tragen بَيْتٌ → بُيُوتٌ und عَيْنٌ → عُيُونٌ, die du beide hast — kurzer Vokal vorne, langes ū hinten. Drei Wörter, ein Plural, und du musst ihn nur einmal lernen.',
    '⭐ Das Wort steht in deiner eigenen Grammatikregel als DAS Beispiel für Sonnenbuchstaben (Kapitel 3, حُروف شَمْسِيّة): نَجْمٌ wird mit Artikel zu اَلنَّجْمُ — an-nadschmu, nicht „al-nadschmu". Das ن schluckt das لْ und bekommt dafür ein Schadda. ⭐ Und genau so hörst du es am Ende von at-Takāṯur, die du auswendig kannst: عَنِ ٱلنَّعِيمِ (102:8) — geschrieben mit ل, gesprochen ʿani-n-naʿīm. Dasselbe ن, derselbe Sonnenbuchstabe.'
  ],

  /* طَبِيبٌ - Arzt */
  '45761': [
    'Muster فَعِيل, und damit hast du schon ein halbes Kapitel: كَبِيرٌ, صَغِيرٌ, قَصِيرٌ, جَمِيلٌ, نَظِيفٌ. ⭐ Bei diesen fünf beschreibt das Muster eine Eigenschaft, bei طَبِيبٌ und وَزِيرٌ einen Menschen. Dieselbe Form, zwei Aufgaben — du erkennst sie am Rhythmus, nicht an der Bedeutung.',
    '⚠️ Das ط ist der satte, dunkle t-Laut, nicht das leichte ت — im Arabischen zwei Buchstaben, keine Schreibvarianten. Sprich طَبِيبٌ einmal übertrieben mit rundem Mund. Denselben Unterschied hörst du zwischen طَالِبٌ und تَاجِرٌ, die du beide hast.'
  ],

  /* وَلَدٌ - Junge */
  '45762': [
    'Aus al-Ikhlāṣ, die du in jedem Gebet sprechen kannst: لَمْ يَلِدْ وَلَمْ يُولَدْ — „Er hat nicht gezeugt und ist nicht gezeugt worden" (112:3). Dieselbe Wurzel و ل د; ein وَلَد ist ein Geborener.',
    'Und dieselbe Wurzel steckt in الْوَالِدَيْنِ, den Eltern — der Begriff aus بِرُّ الْوَالِدَيْنِ. وَلَدٌ ist der Geborene, وَالِد der, von dem er kommt.'
  ],

  /* طَالِبٌ - Student */
  '45763': [
    'Wurzel ط ل ب = suchen. Im Islamunterricht heißt der Lernende deshalb طَالِبُ عِلْمٍ — „einer, der Wissen sucht". Das Wort beschreibt die Haltung, nicht den Schulplatz.',
    'Muster فَاعِل, der Handelnde — genau wie تَاجِرٌ (Händler), جَالِسٌ (sitzend) und وَاقِفٌ (stehend) aus deinen Vokabeln. Vier Wörter, ein Bauplan.'
  ],

  /* رَجُلٌ - Mann */
  '45764': [
    'Im Ḥadīth von den Sieben, die Allah in Seinen Schatten nimmt, beginnt fast jede Zeile mit رَجُلٌ — „ein Mann, der …“. Einer davon ist «رَجُلٌ قَلْبُهُ مُعَلَّقٌ بِالْمَسَاجِدِ», dessen Herz an den Moscheen hängt. Wer den Ḥadīth einmal gehört hat, hat das Wort siebenmal gehört. (Buḫārī und Muslim.)',
    '⚠️ Dieselben drei Buchstaben ر ج ل tragen auch رِجْلٌ (Bein). Nur die Vokale trennen sie: ra-ǧul mit u in der Mitte, riǧl ohne. Immer laut sprechen.'
  ],

  /* تَاجِرٌ - Händler */
  '45765': [
    'Die Wurzel ت ج ر steckt in تِجَارَة, dem Handel — ein Wort, das du aus dem Alltag kennst. Der تَاجِر ist der Mensch dazu.',
    'Muster فَاعِل wie طَالِبٌ (Student), جَالِسٌ (sitzend), وَاقِفٌ (stehend). Wer فَاعِل sieht, fragt: Wer tut das gerade?'
  ],

  /* كَلْبٌ - Hund */
  '45766': [
    'Ein Hadith erzählt von einem Mann, der einem durstigen كَلْب in seinem Schuh Wasser aus einem Brunnen holte — und Allah vergab ihm dafür (Buḫārī und Muslim). Ein Hund, und eine ganze Vergebung.',
    '⚠️ Klangfalle: „kalb" klingt wie das deutsche „Kalb", heißt aber Hund. Das Rind heißt بَقَرَةٌ — auch in deinen Vokabeln.'
  ],

  /* قِطٌّ - Katze */
  '45767': [
    'Merke sie mit den anderen Tieren aus Kapitel 1 zusammen: كَلْبٌ (Hund), قِطٌّ (Katze), حِمَارٌ (Esel), حِصَانٌ (Pferd), جَمَلٌ (Kamel), دِيكٌ (Hahn). Sechs auf einmal statt sechsmal einzeln.',
    'Das doppelte ط am Ende (Schadda) ist das Auffällige — sprich es wirklich doppelt: qiṭṭ, nicht qiṭ. Dieselbe Verdopplung wie in طَبِيبٌ mit ط ب ب.'
  ],

  /* حِمَارٌ - Esel */
  '45768': [
    'Muster فِعَال — genau wie كِتَابٌ (Buch) und حِصَانٌ (Pferd), beide aus diesem Kapitel. Der Rhythmus ist derselbe: ki-tāb, ḥi-mār, ḥi-ṣān.',
    '⚠️ Esel und Pferd fangen beide mit حِـ an. Der Unterschied sitzt in der Mitte: م beim Esel (حِمَار), ص beim Pferd (حِصَان). Und im Plural trennen sich die beiden vollends: حُمُرٌ gegen أَحْصِنَةٌ.'
  ],

  /* حِصَانٌ - Pferd */
  '45769': [
    'Wurzel ح ص ن = befestigen, schützen — ein حِصْن ist eine Festung. Das Pferd war der Schutz des Reiters.',
    'Muster فِعَال wie كِتَابٌ (Buch) und حِمَارٌ (Esel). ⚠️ Gegen den Esel abgrenzen: م in der Mitte ist der Esel, ص das Pferd.'
  ],

  /* جَمَلٌ - Kamel */
  '45770': [
    'Zwei deiner Wörter teilen ج م ل: جَمَلٌ (Kamel) und جَمِيلٌ (schön). Für den Beduinen war das Kamel das schönste Tier — ob das sprachlich zusammengehört, wird nicht behauptet, als Merkhaken hält es trotzdem.',
    '⭐ Das deutsche „Kamel“ ist dasselbe Wort: es kam über das Griechische aus genau dieser semitischen Wurzel — ǧamal, Kamel. Wer „Kamel“ sagt, sagt schon fast جَمَلٌ.'
  ],

  /* دِيكٌ - Hahn */
  '45771': [
    'Immer als Paar lernen: دِيكٌ ist der Hahn, دَجَاجَةٌ die Henne — beide hast du. Beide beginnen mit د, und das ة am Ende macht die Henne weiblich.',
    'Ein kurzes Wort mit langem ī in der Mitte, wie سَرِيرٌ und طَبِيبٌ. Sprich es lang: dīk, nicht dik.'
  ],

  /* مُدَرِّسٌ - Lehrer */
  '45772': [
    'Wurzel د ر س steckt auch in مَدْرَسَةٌ, der Schule — dem Ort, an dem der مُدَرِّس steht. Ein Wortpaar, das sich gegenseitig hält.',
    'Muster مُفَعِّل, und du hast drei davon: مُدَرِّسٌ (Lehrer), مُمَرِّضَةٌ (Krankenschwester), مُؤَذِّنٌ (Gebetsrufer). Alle drei sind Berufe, alle drei haben ein مُـ vorne und eine شَدَّة auf dem mittleren Buchstaben. Sprich es hörbar doppelt: mu-dar-ris.'
  ],

  /* مِنْدِيلٌ - Tuch */
  '45773': [
    'Drei Geräte mit مِـ aus deinem Bestand: مِفْتَاحٌ (Schlüssel), مِكْوَاةٌ (Bügeleisen), مِلْعَقَةٌ (Löffel). Das Tuch gehört dazu. ⚠️ مِـ heißt Gerät, مَـ heißt Ort — ein Vokalzeichen entscheidet.',
    'Sprich es in zwei Stücken, dann sitzt die Schreibung: مِنْ + دِيل. Das erste Stück ist genau der Ḥarf ǧarr مِنْ, den du aus deinen Regeln kennst, samt Sukūn auf dem ن. ⚠️ Mit der Präposition hat das Tuch nichts zu tun — das ist nur ein Griff, um die Buchstabenfolge zu behalten.'
  ],

  /* نَعَمْ - ja */
  '45774': [
    'نَعَمْ und لَا gehören zusammen wie Frage und Gegenfrage — und لَا kennst du aus لَا إِلَٰهَ إِلَّا اللهُ. Wer das eine hat, soll das andere gleich mitnehmen.',
    'Endet auf ein Sukūn über dem م — deshalb bricht das Wort hinten ab: na-ʿam, nicht na-ʿa-mu. Genau dieses harte Ende macht es unverwechselbar.'
  ],

  /* لَا - nein */
  '45775': [
    'Du sprichst es täglich als erstes Wort des Glaubensbekenntnisses: لَا إِلَٰهَ إِلَّا اللهُ. Dasselbe لَا, dieselbe Bedeutung — die Verneinung von allem, was danach kommt.',
    'Zwei Zeichen, ein Laut: das ل mit dem أَلِف. Kürzer geht ein Wort nicht. Immer im Paar mit نَعَمْ üben.'
  ],

  /* أَ - Fragepartikel */
  '45776': [
    'Genau diese Partikel eröffnet al-Māʿūn, die du auswendig kannst: أَرَأَيْتَ — „Siehst du …?" (107:1). Ohne das أَ vorne wäre رَأَيْتَ nur „du hast gesehen".',
    '⚠️ Gegen مَا abgrenzen, das du auch hast: أَ fragt nach ja oder nein, مَا nach der Sache. أَهَذَا بَيْتٌ؟ — „Ist das ein Haus?" gegen مَا هَذَا؟ — „Was ist das?"'
  ],

  /* ===================== Kapitel 1, Nachzügler ===================== */

  /* مَا - was */
  '45777': [
    'Al-Qadr, die du auswendig kannst, fragt zweimal mit diesem Wort: وَمَآ أَدْرَىٰكَ — „und was lässt dich wissen“ — مَا لَيْلَةُ ٱلْقَدْرِ, „was die Nacht der Bestimmung ist“ (97:2). Und in az-Zalzala fragt der Mensch: مَا لَهَا — „was ist mit ihr?“ (99:3). Wenn dir das Wort nicht einfällt, sprich einen der beiden Verse innerlich an.',
    'Sortiere deine Fragewörter in zwei Sorten, dann verwechselst du nie wieder: مَا (was) und aus deinen Regeln مَنْ (wer), أَيْنَ (wo), لِمَنْ (wem gehört) fragen nach einer SACHE oder PERSON — die Antwort ist ein Wort. أَ und هَلْ fragen nach JA ODER NEIN. Der Unterschied liegt nicht am Wort, sondern an der Art der Antwort.'
  ],

  /* وَ - und */
  '45778': [
    'Zähl die Suren, die du auswendig kannst und die mit genau diesem Buchstaben anfangen: وَٱلضُّحَىٰ (93:1), وَٱلْعَصْرِ (103:1), وَٱلتِّينِ (95:1). ⚠️ Dort heißt وَ aber nicht „und", sondern ist das Schwur-Wāw: „bei der Morgenhelle". Dasselbe Zeichen, zwei Aufgaben — und beide begegnen dir längst.',
    'وَ wird NIE getrennt geschrieben, es klebt am folgenden Wort: قَلَمٌ وَكِتَابٌ, niemals وَ كِتَابٌ. Das ist keine Schreibmarotte, sondern die Art dieser kurzen حُرُوف — dasselbe tut لِ aus deinen Regeln, das mit اَلْ sogar zu لِلـ verschmilzt.'
  ],

  /* ===================== Kapitel 2 ===================== */

  /* إِمَامٌ - Imam */
  '45779': [
    'إِمَامُ الْمَسْجِدِ — das ist genau die إِضَافَة, die du gerade gelernt hast: das erste Wort ohne اَلْ und ohne Tanwīn (إِمَامُ), das zweite bestimmt und im Genitiv (الْمَسْجِدِ). Eine Vokabel und eine Regel im selben Ausdruck, und مَسْجِدٌ hast du seit Kapitel 1.',
    'Der إِمَام ist der, der vorne steht — im Gebet buchstäblich. Wer hinter ihm steht, heißt مَأْمُوم. Zwei Rollen aus demselben Stamm أ م م: der Führende und der Geführte, und du bist jeden Freitag einer von beiden.'
  ],

  /* حَجَرٌ - Stein */
  '45780': [
    'Sūrat al-Fīl kannst du auswendig, und das Wort steht mitten darin: تَرْمِيهِم بِحِجَارَةٍ (105:4) — „sie bewarfen sie mit Steinen“. Eine Sure, die du jederzeit im Kopf hast.',
    'Über den Schwarzen Stein ist überliefert, er sei aus dem Paradies gekommen und «أَشَدُّ بَيَاضًا مِنَ اللَّبَنِ» — weißer als Milch. In diesem einen Satz stecken zwei deiner Vokabeln: الْحَجَر und اللَّبَن. (Tirmiḏī.)'
  ],

  /* سُكَّرٌ - Zucker */
  '45781': [
    'Das doppelte ك ist eine شَدَّة — eines der fünf شَكْل aus deinen Regeln. Sprich es hörbar: suk-kar, nicht su-kar. Eine شَدَّة ist im Arabischen nie Zierde; sie zählt wie ein eigener Buchstabe, und wer sie weglässt, spricht ein anderes Wort.',
    'Stell dir deine anderen Wörter mit شَدَّة daneben: قِطٌّ (Katze), كُرْسِيٌّ (Stuhl), تُفَّاحٌ (Apfel), حَمَّامٌ (Badezimmer), سَيَّارَةٌ (Auto). Sprich sie hintereinander — du hörst denselben Doppelschlag in der Mitte, und سُكَّرٌ reiht sich ein, statt allein zu stehen.'
  ],

  /* لَبَنٌ - Milch */
  '45782': [
    'In der Nacht der Himmelfahrt wurden dem Propheten ﷺ zwei Becher gereicht, Wein und Milch. Er nahm die Milch, und Jibrīl sagte: «اخْتَرْتَ الْفِطْرَةَ» — „du hast die Fiṭra gewählt“. لَبَن ist das Wort in dieser Geschichte. (Buḫārī und Muslim.)',
    'Für Milch allein ist ein eigenes Bittgebet überliefert, für kein anderes Getränk: «اللَّهُمَّ بَارِكْ لَنَا فِيهِ» — „o Allah, segne es uns“ — «وَزِدْنَا مِنْهُ», „und gib uns mehr davon“. Wer es einmal spricht, hat لَبَن verankert. (Abū Dāwūd und Tirmiḏī.)'
  ],

  /* ===================== Kapitel 3 — Eigenschaften =====================
     Fast das ganze Kapitel besteht aus Gegenpaaren in der Form فَعِيل. Der
     erste Vorschlag nennt bei den meisten schon das Gegenwort; die
     Alternativen gehen deshalb bewusst woanders hin: Vers, Muster, Plural,
     Aussprache. */

  /* غَنِيٌّ - reich */
  '45783': [
    'Sūrat aḍ-Ḍuḥā kannst du auswendig, und dein ganzes Gegenpaar steht dort in EINEM Vers: وَوَجَدَكَ عَآئِلًا فَأَغْنَىٰ (93:8) — „und dich arm gefunden und dann reich gemacht". فَأَغْنَىٰ trägt genau deine Wurzel غ ن ي. ⚠️ Für „arm" steht dort عَآئِلًا und nicht فَقِيرًا — dieselbe Aussage, ein anderes Wort.',
    'Sieh dir das Muster an, dann hast du halb Kapitel 3 geschenkt: غَنِيّ, فَقِير, كَبِير, صَغِير, قَرِيب, بَعِيد, جَدِيد, نَظِيف, ثَقِيل, جَمِيل — alle in der Form فَعِيل. Drei Wurzelbuchstaben, davor ein a, dazwischen ein langes ī vor dem letzten. Wer die Wurzel kennt, kann das Adjektiv bilden, ohne es je gesehen zu haben.'
  ],

  /* فَقِيرٌ - arm */
  '45784': [
    'Die فُقَرَاء stehen an erster Stelle der acht Gruppen, denen die Zakāh zusteht — den Begriff hörst du in jedem Ramadan. Nimm den Plural gleich mit: فَقِيرٌ → فُقَرَاءُ. ⚠️ Am Ende steht ein ـُ und KEIN Tanwīn — das ist kein Tippfehler, sondern eine eigene Wortsorte, die dir später als Regel begegnet.',
    'Die beiden gehören zusammen wie zwei Seiten einer Münze, und der Unterschied liegt nicht im Besitz: غَنِيّ ist der, der auf niemanden angewiesen ist, فَقِير der, der angewiesen ist. Deshalb heißt الْغَنِيّ auch ein Name Allahs, aber الْفَقِير nie.',
    '⭐ Eine Stelle aus deinem auswendigen Bereich, und sie trifft genau das Gegenpaar: وَوَجَدَكَ عَآئِلًا فَأَغْنَىٰ — «und dich arm gefunden und dann reich gemacht» (93:8, aḍ-Ḍuḥā). Das Wort dort ist عَآئِلًا, nicht فَقِير — aber فَأَغْنَىٰ ist dieselbe Wurzel wie dein غَنِيٌّ. Wer den Vers kann, hat das Paar arm/reich schon im Ohr, und فَقِيرٌ hängt sich daran.',
    '⭐ Aus deiner Dua „Auch für Ehegatten“: مِنْ خَيْرٍ فَقِيرٌ (28:24) — „…was Du an Gutem zu mir herabgesandt hast, dessen bin ich bedürftig“. Mūsā sagt es im Schatten, und das letzte Wort ist genau deine Vokabel, mit Tanwīn wie im Vokabelheft.'
  ],

  /* طَوِيلٌ - lang / groß */
  '45785': [
    'Die Doppelbedeutung ist selbst der Haken: طَوِيل ist lang in der ZEIT und im RAUM. Deshalb ist ein Mensch طَوِيل („groß“) und eine Straße ebenso („lang“). Deutsch braucht zwei Wörter, Arabisch kommt mit einem aus — such also nicht nach einem zweiten.',
    'Der Prophet ﷺ sagte seinen Frauen, die mit der längsten Hand — أَطْوَلُكُنَّ يَدًا — werde ihm zuerst folgen; gemeint war die freigebigste. Dieselbe Wurzel ط و ل, und يَد steht gleich daneben. (Buḫārī und Muslim.)'
  ],

  /* قَصِيرٌ - kurz */
  '45786': [
    "Sprich es laut: ka-SIIR — genauso endet صَغِيرٌ (klein), das du sicher kannst. Beide sagen „wenig davon\": صَغِيرٌ wenig Fläche, قَصِيرٌ wenig Länge.",
    "Bild: dein قَلَمٌ nach dem zehnten Spitzen. Er war كَبِيرٌ, jetzt ist er قَصِيرٌ — ein Stummel zwischen zwei Fingern.",
  ],

  /* بَارِدٌ - kalt */
  '45787': [
    '⚠️ Der Fallstrick steckt im Vokal: بَارِدٌ hat KEIN langes ī wie die Adjektive daneben (كَبِيرٌ, صَغِيرٌ, قَصِيرٌ), sondern ein langes ā gleich vorne — bā-rid. Wer es nach dem Muster der anderen bildet, sagt بَرِيد, und das heißt „Post". Ein Vokal an der falschen Stelle ergibt ein anderes Wort.',
    'Das Wort trägt mehr als Temperatur: بَارِدٌ heißt auch „kühl" im Sinn von unaufgeregt. ⚠️ Für dich zählt zunächst nur die Temperatur — merk dir aber, dass ein arabisches Adjektiv selten genau ein deutsches Wort abdeckt. Dieselbe Weite hat طَوِيلٌ, das du hast: lang in der Zeit UND im Raum.'
  ],

  /* حَارٌّ - heiß */
  '45788': [
    'Die شَدَّة ist hier kein Zierrat, sondern der halbe Wortstamm: die Wurzel ist ح ر ر, und die beiden ر sind auf ein Zeichen zusammengefallen. Genau dasselbe siehst du bei قِطٌّ (ط ط) und أُمٌّ (م م), die du beide hast. Wer die شَدَّة verschluckt, verschluckt einen Wurzelbuchstaben.',
    'Zwei Sätze aus deinen eigenen Vokabeln halten das Paar: الشَّايُ حَارٌّ und الْمَاءُ بَارِدٌ. Tee heiß, Wasser kalt. Sag sie einmal hintereinander laut — dann hast du zwei Adjektive, zwei Nomen und die Wortstellung des Nominalsatzes in einem Zug.'
  ],

  /* جَالِسٌ - sitzend */
  '45789': [
    'Im Gebet wechseln sich genau diese beiden Haltungen ab: قِيَام, das Stehen, und جُلُوس, das Sitzen zwischen den Niederwerfungen. جَالِس ist der Sitzende dieser Haltung — jeden Tag siebzehnmal geübt, nur ohne den Namen.',
    'Das erste Wort, das man in jedem arabischen Haus hört: اِجْلِسْ — „setz dich!". Dieselbe Wurzel, dieselbe Bedeutung, nur als Aufforderung. Wer اِجْلِسْ versteht, versteht جَالِس ohne Umweg.'
  ],

  /* وَاقِفٌ - stehend */
  '45790': [
    'Beim Koranlesen begegnet dir das Wort ständig: die Pausenzeichen heißen وَقْف — die Stelle, an der man stehen bleibt. Dieselbe Wurzel و ق ف. Und ein وَقْف ist auch die Stiftung, die „stehen bleibt", weil sie nie verkauft wird. Ein Stamm, drei Bedeutungen, alle mit „anhalten und bleiben".',
    'Achte auf den ersten Buchstaben: و am Wortanfang ist selten und macht das Wort unverwechselbar. Zusammen mit وَرَقٌ (Papier) und وَسِخٌ (schmutzig) aus deinen Vokabeln hast du drei davon — sprich sie hintereinander, dann sitzt der weiche w-Anlaut.'
  ],

  /* جَدِيدٌ - neu */
  '45791': [
    '⚠️ Die Wurzel ist ج د د mit doppeltem د — im Wort selbst siehst du nur einen, weil das lange ī dazwischensteht. Genau dasselbe hat طَبِيبٌ (ط ب ب), das du schon hast: zwei gleiche Wurzelbuchstaben, vom Muster فَعِيل auseinandergezogen. Wer das einmal sieht, sucht die Wurzel nicht mehr im Schriftbild.',
    'Setz es an die Wörter, an denen du es brauchst: بَيْتٌ جَدِيدٌ, مَدْرَسَةٌ جَدِيدَةٌ, قَلَمٌ جَدِيدٌ. ⭐ Nur beim zweiten kommt das ة dazu, weil مَدْرَسَةٌ weiblich ist. Drei eigene Vokabeln, ein Adjektiv — und die Angleichung übt sich von selbst mit.'
  ],

  /* قَدِيمٌ - alt */
  '45792': [
    'قَدَم ist der Fuß, تَقَدَّمَ heißt voranschreiten — dieselbe Wurzel ق د م. Was VORANGEGANGEN ist, ist alt. Damit hast du auch مُقَدِّمَة (die Einleitung, das Vorangestellte) mit einem Schlag verstanden.',
    '⚠️ Nicht mit كَبِير verwechseln. Beide heißen im Deutschen manchmal „alt“, meinen aber Verschiedenes: قَدِيم ist alt im Sinne von LANGE DA, كَبِير ist groß und bei Menschen „älter“ im Sinne von größer. Ein alter Stein ist قَدِيم, ein großer Stein كَبِير.'
  ],

  /* قَرِيبٌ - nah */
  '45793': [
    'Das Opfer heißt قُرْبَان — dieselbe Wurzel ق ر ب: das, womit man sich Allah NÄHERT. Im Türkischen wurde daraus „Kurban“, daher „Kurban Bayramı“ für das Opferfest. Wer nah sein will, bringt ein قُرْبَان.',
    'Dieselbe Wurzel trägt أَقْرَب („näher“) und قَرِيب im Sinne von „Verwandter“ — wer nah ist, im Raum wie in der Familie. Im Deutschen sagt man „ein naher Angehöriger“ und meint dasselbe.'
  ],

  /* بَعِيدٌ - fern */
  '45794': [
    '⭐ Im Satz trägt das Wort meistens die weibliche Form, weil die Orte, die weit weg sind, oft weiblich sind: الْمَدْرَسَةُ بَعِيدَةٌ, الْحَدِيقَةُ بَعِيدَةٌ. Bei مَسْجِدٌ und سُوقٌ dagegen ohne ة. ⚠️ Nicht das Adjektiv entscheidet über die Endung, sondern das Wort davor.',
    'Merke es an einer Bewegung statt an einem Klang: was قَرِيبٌ ist, erreichst du zu Fuß; wofür du die سَيَّارَةٌ brauchst, ist بَعِيدٌ. Alle drei Wörter hast du — und damit einen Unterschied, den du jeden Tag erlebst, statt einer Klanghilfe.'
  ],

  /* نَظِيفٌ - sauber */
  '45795': [
    'نَظَافَة (Reinlichkeit) ist ein Begriff, den du aus dem Glauben kennst — die Wurzel ن ظ ف steckt in beiden. Das Adjektiv beschreibt den Zustand, das Nomen benennt ihn. Wer die Wurzel hat, hat beide Wörter.',
    'Dein eigener Satz verbindet zwei Vokabeln: هَذَا الْمِنْدِيلُ نَظِيفٌ — dieses Tuch ist sauber. Und das Gegenwort steht ebenso griffbereit: هَذَا الْكَلْبُ وَسِخٌ. Zwei Sätze, vier Vokabeln, ein Gegensatz.'
  ],

  /* وَسِخٌ - schmutzig */
  '45796': [
    'Ein Bild aus deinem eigenen Buch: الْقَمِيصُ وَسِخٌ — „Das Hemd ist schmutzig“ (Madina 1, Seite 15). Stell dir genau dieses Hemd vor: du willst los, ziehst es an, und vorne prangt ein Fleck. Bei وَسِخٌ siehst du ab jetzt das fleckige Hemd vor dir — ein Gegenstand, kein abstraktes Wort.',
    'Ein Bild aus deinem Alltag: Vor jedem Gebet machst du Wuḍūʾ. Was vom Tag وَسِخٌ geworden ist — Hände, Gesicht, Füße —, wäscht das Wasser ab. Denk bei dem Wort an deine Hände unter dem Wasserhahn vor dem Gebet, fünfmal am Tag.'
  ],

  /* صَغِيرٌ - klein */
  '45797': [
    'Die Sünden werden in zwei Gruppen geteilt: كَبَائِر, die großen, und صَغَائِر, die kleinen. Der Gegensatz, den du im Deutschen als „groß und klein“ lernst, ist im Glauben ein feststehendes Begriffspaar — كَبِير und صَغِير sind seine Bausteine.',
    '⚠️ Wenn das beschriebene Wort weiblich ist, bekommt das Adjektiv eine تاء مَرْبُوطة: بِنْتٌ صَغِيرَةٌ, nicht بِنْتٌ صَغِيرٌ. Das ist die Regel نَعْت — vier Dinge müssen übereinstimmen, und das Geschlecht ist eines davon.'
  ],

  /* كَبِيرٌ - groß */
  '45798': [
    'In Sūrat al-Mulk, die du auswendig kannst, steht das Wort unverändert: وَأَجْرٌ كَبِيرٌ (67:12) — „und großer Lohn". Genau deine Vokabel, genau diese Form, mit Tanwīn wie im Buch. Es lohnt sich, den Vers einmal daraufhin zu lesen: du kennst ihn längst, nur nicht als Vokabel.',
    'Von derselben Wurzel kommt تَكْبِير — das Sprechen von اللهُ أَكْبَر. Und der Vergleich أَكْبَر („größer") ist dasselbe Muster أَفْعَل wie أَصْغَر bei صَغِير. Drei Wörter, eine Wurzel ك ب ر, und eines davon sagst du jeden Tag.'
  ],

  /* خَفِيفٌ - leicht */
  '45799': [
    'Dieselbe Wurzel steht in einer Regel, unter der du selbst betest: wer die Leute im Gebet leitet, soll es leicht machen — فَلْيُخَفِّفْ. Ein Imam, der kurz macht, macht es خَفِيف. (Buḫārī und Muslim.)',
    'Sprich beide laut: خَفِيف läuft durch, die Luft hört nie auf — خ und ف sind Reibelaute ohne Verschluss. ثَقِيل stoppt hart, das ق setzt tief im Rachen ab. Den Unterschied hörst du selbst, du musst ihn dir nicht merken.'
  ],

  /* ثَقِيلٌ - schwer */
  '45800': [
    'Az-Zalzala, die du auswendig kannst, hat deine Wurzel schon im zweiten Vers: وَأَخْرَجَتِ ٱلْأَرْضُ أَثْقَالَهَا — „und die Erde bringt ihre Lasten hervor“ (99:2). أَثْقَال sind die schweren Dinge, die sie in sich trägt — ثَقِيل ist, was so viel wiegt.',
    'Von derselben Wurzel ث ق ل kommt مِثْقَال, das Gewichtsmaß. Und das مِـ davor ist dasselbe wie in مِفْتَاحٌ (Schlüssel) und مِنْدِيلٌ (Tuch), die du hast: مِـ macht aus einer Handlung ein WERKZEUG oder ein Maß. Ein Muster, das dir immer wieder begegnet.'
  ],

  /* وَرَقٌ - Papier */
  '45801': [
    'Ein وَرَق ist auch das Blatt am Baum — Blatt Papier und Blatt am Baum sind dasselbe Wort, weil es dasselbe Bild ist: etwas Dünnes, Flaches. Wer das einmal so sieht, verwechselt es nie mit كِتَابٌ.',
    'Merke es über den Schreibtisch, den du komplett auf Arabisch hast: auf dem مَكْتَب liegen قَلَم und وَرَق, daneben das كِتَاب. Vier Wörter, ein Bild — und drei davon brauchst du in jeder Unterrichtsstunde.'
  ],

  /* مَاءٌ - Wasser */
  '45802': [
    'Es gibt eine Stelle aus deinem auswendigen Bereich, und sie ist eindringlicher als die bekannte: أَصْبَحَ مَآؤُكُمْ غَوْرًا — „wenn euer Wasser versickert wäre" (67:30, Sūrat al-Mulk). مَآؤُكُمْ ist dein Wort mit „euer" daran. Der Vers endet mit بِمَآءٍ مَّعِينٍ, „mit hervorquellendem Wasser".',
    '⚠️ Das Wort ist kürzer, als es aussieht: م + ا + ء, drei Zeichen. Die Wurzel م و ه sieht man ihm nicht mehr an — das و ist im langen ā verschwunden. Solche Wörter nennt man später „schwach"; fürs Erste reicht: مَاء ist eine Ausnahme und muss auswendig gelernt werden, nicht hergeleitet.'
  ],

  /* تُفَّاحٌ - Apfel */
  '45803': [
    'Ordne es in die Gruppe ein, statt es allein zu lernen: تُفَّاحٌ ist eine فَاكِهَة (Obst, Kapitel 9), er ist حُلْو (süß, dieses Kapitel), und dazu passen لَحْمٌ (Fleisch) und لَبَنٌ (Milch) aus deinen übrigen Wörtern. Ein Essenstisch aus fünf Vokabeln, die du alle hast — leichter als fünf einzelne Karten.',
    'Die شَدَّة auf dem ف ist Pflicht: tuf-fāḥ, nicht tu-fāḥ. Deine anderen Wörter mit doppeltem Mittelbuchstaben: سُكَّرٌ (Zucker), دُكَّانٌ (Geschäft), حَمَّامٌ (Badezimmer). Sprich sie hintereinander — es ist immer derselbe kurze Stau in der Mitte des Wortes.'
  ],

  /* دُكَّانٌ - Geschäft */
  '45804': [
    'Das Wort ist weit gereist: von Marokko bis Pakistan heißt der Laden دُكَّان — in Urdu geschrieben wie im Arabischen. Wer je einen Basar gesehen hat, hat das Bild schon; es fehlt nur der Name.',
    'Das doppelte ك ist kein Schmuck, es ist die Aussprache: duk-kān, mit Halt auf dem ك. Ohne den Halt wird ein anderes Wort daraus. Sprich es zweimal langsam, dann sitzt es.'
  ],

  /* جَمِيلٌ - schön */
  '45805': [
    'Von derselben Wurzel ج م ل kommt جَمَال, die Schönheit — das Nomen zum Adjektiv. Und im selben Hadith stehen beide: إِنَّ اللهَ جَمِيلٌ, und Er liebt الْجَمَال. Ein Satz, zwei Wortformen, eine Wurzel.',
    'Bauform فَعِيل — fünfzehn Adjektive dieser Form stehen schon in deinem Bestand, unter anderem كَبِيرٌ، صَغِيرٌ، جَدِيدٌ، قَدِيمٌ. جَمِيلٌ ist keine neue Form, nur eine neue Bedeutung in einer Form, die du längst erkennst. ⚠️ Beim weiblichen Wort kommt eine تاء مَرْبُوطة dazu: جَمِيلَةٌ.'
  ],

  /* حُلْوٌ - süß */
  '45806': [
    '⭐ Aus dem Ḥadīth stammt der Begriff „Süße des Glaubens“ — ḥalāwat al-īmān: „Drei Dinge — wer sie in sich hat, findet die Süße des Glaubens“ (Buḫārī und Muslim). ḥalāwa ist das Hauptwort, die Süße; حُلْوٌ ist das Adjektiv dazu, süß. Fällt in einem Vortrag ḥalāwat al-īmān, hörst du dein Wort schon mit: ḥ-l-w.',
    'Deine eigenen Sätze bringen es dreimal: الشَّايُ حُلْوٌ (der Tee), تُفَّاحٌ حُلْوٌ (der Apfel), لَبَنٌ حُلْوٌ (die Milch). Immer dasselbe Adjektiv an einem anderen Nomen. Sprich alle drei — dann hast du das Wort in drei Zusammenhängen statt einmal auf einer Karte.'
  ],

  /* مَرِيضٌ - krank */
  '45807': [
    'مَرَض ist die Krankheit selbst, مَرِيض der Kranke, مُمَرِّضَة die Pflegerin — drei Wörter aus der Wurzel م ر ض, und zwei davon hast du schon. Dazu passt مُسْتَشْفًى (Krankenhaus) aus einer anderen Wurzel: der Ort, an dem der مَرِيض Heilung sucht.',
    '⚠️ Nicht mit طَبِيبٌ verwechseln, das du auch hast: der مَرِيض ist der, dem etwas fehlt, der طَبِيب der, der es behebt. Beide Wörter beschreiben einen Menschen über seinen Zustand oder sein Tun — im Arabischen sagt die Wortform, welches von beidem gemeint ist.'
  ],

  /* ===================== Kapitel 4 — Präpositionen, Länder, Orte ===== */

  /* مِنْ - von / aus */
  '45808': [
    '⚠️ Die wichtigste Verwechslung im ganzen Kapitel: مِنْ („von") und مَنْ („wer?") sehen ohne Taschkīl gleich aus. Dein Lehrer gibt dafür den Trick: beides ausprobieren, und was Sinn ergibt, ist richtig. „Von verließ das Klassenzimmer" ergibt keinen — also ist es die Frage مَنْ خَرَجَ.',
    'مِنَ الْبَيْتِ statt مِنْ الْبَيْتِ: trifft das Sukūn auf مِنْ das Sukūn des Artikels, wird aus dem Sukūn ein Kasra. Das ist kein Sonderfall des Wortes, sondern eine Ausspracheregel — man kann zwei stumme Konsonanten nicht hintereinander sprechen. Sag es einmal laut, dann hörst du, warum.'
  ],

  /* إِلَى - nach / zu */
  '45809': [
    'Der letzte Vers der Fātiḥa und Sūrat al-Mulk sind voll davon: صِرَٰطَ ٱلَّذِينَ (1:7) folgt die Richtung, und in 67:15 heißt es وَإِلَيْهِ ٱلنُّشُورُ — „und zu Ihm ist die Auferstehung". إِلَيْهِ ist dein إِلَى mit „ihm" daran. Sechsmal allein in al-Mulk.',
    'Das Paar arbeitet mit einem Satz zusammen, den du selbst hast: مِنَ الْبَيْتِ إِلَى الْجَامِعَةِ — vom Haus zur Universität. ⚠️ Nach BEIDEN steht Genitiv, deshalb الْبَيْتِ und الْجَامِعَةِ mit Kasra. Herkunft und Ziel wechseln die Bedeutung, nicht den Fall.'
  ],

  /* أَيْنَ - wo */
  '45810': [
    '⚠️ Nicht mit مِنْ أَيْنَ verwechseln, das du im selben Kapitel triffst: أَيْنَ fragt „wo?“ (der Ort selbst), مِنْ أَيْنَ fragt „woher?“ (die Herkunft). Ein Wort davor, und die Frage kippt. Die Eselsbrücke steckt in مِنْ selbst: es heißt „von“ — und „von wo“ ist „woher“.',
    'Merke die Antwortform mit: auf أَيْنَ folgt kein Verb, sondern gleich das Gesuchte — أَيْنَ الْمِفْتَاحُ؟ ist ein vollständiger Satz aus zwei Wörtern. Das Deutsche braucht ein „ist“, das Arabische nicht. Dieselbe Regel wie bei هَذَا بَيْتٌ.'
  ],

  /* عَلَى - auf */
  '45811': [
    'Du sprichst es in jedem Gebet: أَنْعَمْتَ عَلَيْهِمْ (1:7) — „denen Du Gunst erwiesen hast". عَلَيْهِمْ ist dein عَلَى mit „ihnen" daran, und genau diese Form kommt in der Fātiḥa zweimal vor. In Sūrat al-Mulk steht es sechsmal.',
    '⚠️ Am Ende steht eine أَلِف مَقْصورة — das ى ohne Punkte, gesprochen wie langes ā: ʿalā. Sobald ein Anhängsel kommt, verwandelt es sich in ein echtes ي: عَلَى → عَلَيْهِ. Dasselbe passiert bei إِلَى → إِلَيْهِ. Zwei Wörter, eine Verwandlung.'
  ],

  /* فِي - in */
  '45812': [
    'Zwei Buchstaben, und dahinter steht immer Genitiv: فِي الْبَيْتِ, فِي الْمَكْتَبِ, فِي السَّمَاءِ. Genau das meint der Fachbegriff حَرْفُ الْجَرِّ, den dein Lehrer benutzt — die Partikel zieht das Nomen in den Genitiv. فِي ist das einfachste Beispiel dafür, das es gibt.',
    'Sortiere die Ortswörter nach dem Bild, dann verwechselst du sie nie: فِي ist DRIN, عَلَى ist DRAUF, تَحْتَ ist DRUNTER. Alle drei hast du. Und تَحْتَ ist trotzdem etwas anderes — dein Lehrer stellt ausdrücklich klar, dass es kein حَرْف جَرّ ist, sondern eine ظَرْف.'
  ],

  /* الْفِلِيبِّينُ - Philippinen */
  '45813': [
    'Der Artikel ist Teil des Namens und fällt nie weg: es heißt الْفِلِيبِّين, nicht فِلِيبِّين. Dasselbe gilt für الْيَابَان, الصِّين, الْهِنْد — alle vier Länder dieses Kapitels tragen ihn fest. Wer den Artikel weglässt, sagt keinen Ländernamen.',
    'Das doppelte ب ist die einzige Stolperstelle: al-Fi-lib-bīn. Vergleiche mit deinen anderen Wörtern, bei denen eine شَدَّة den Rhythmus macht — سُكَّرٌ, دُكَّانٌ, حَمَّامٌ. Immer derselbe kurze Stau in der Mitte.'
  ],

  /* الْيَابَانُ - Japan */
  '45814': [
    'Die Regel dahinter öffnet dir viele Namen: das deutsche J wird im Arabischen zu ي. Deshalb الْيَابَان für Japan — und deshalb heißt Josef يُوسُف und Jesus عِيسَى. Wenn dir ein Name fremd vorkommt, probier das J-zu-ي zurück.',
    'Länder lernst du am besten als Gruppe, weil sie im selben Satzmuster stehen: هَذَا الطَّالِبُ مِنَ الْيَابَانِ. Setz die vier Länder dieses Kapitels reihum ein — الْيَابَان, الصِّين, الْهِنْد, الْفِلِيبِّين. Ein Satz, vier Vokabeln, und nebenbei übst du مِنْ mit Genitiv.'
  ],

  /* الصِّينُ - China */
  '45815': [
    'Hier hörst du eine Regel in einem Wort, das du sowieso lernst: ص ist ein Sonnenbuchstabe, deshalb wird اَلْصِّين zu aṣ-Ṣīn — das ل verschwindet im Klang, das ص verdoppelt sich. Sprich es einmal falsch (al-Ṣīn) und einmal richtig (aṣ-Ṣīn), dann sitzt der Unterschied.',
    '⚠️ Das ص ist der dunkle, satte s-Laut, nicht das leichte س aus سُوقٌ. Dieselbe Unterscheidung wie bei قَصِيرٌ aus Kapitel 3. Zwei Buchstaben, die im Deutschen beide „s" heißen und im Arabischen zwei verschiedene Wörter machen können.'
  ],

  /* الْهِنْدُ - Indien */
  '45816': [
    'Der Klang trägt fast von selbst: al-Hind — darin steckt, was du aus „Hindu“ und „Hindi“ kennst. ⚠️ Achte nur auf das ه: das ist der gehauchte h-Laut, nicht das kratzige ح aus حَمَّامٌ. Beide heißen im Deutschen „h“, im Arabischen sind es zwei Buchstaben.',
    '⚠️ Das الْـ gehört zum Namen und fällt nie weg — das Land heißt الْهِنْدُ, niemals هِنْدٌ. Ohne Artikel ist هِنْد ein Frauenname; mit Artikel ist es das Land. Genauso trägst du den Artikel bei الْيَابَانُ und الصِّينُ mit. Merke: bei diesen Ländernamen ist الْـ kein Zusatz, sondern Teil des Wortes.'
  ],

  /* مَدْرَسَةٌ - Schule */
  '45817': [
    'Die Mehrzahl verrät die ganze Gruppe: مَدْرَسَةٌ → مَدَارِسُ, und genauso مَكْتَبٌ → مَكَاتِبُ, مَسْجِدٌ → مَسَاجِدُ, مَطْبَخٌ → مَطَابِخُ. Vier Orte, ein Bruchmuster مَفَاعِل. ⭐ Und alle vier enden ohne Tanwīn — das ist المَمْنُوعُ مِنَ الصَّرْفِ, die Regel steht in deiner App.',
    'Das مَـ macht aus einer Handlung einen ORT — und du hast die ganze Reihe: مَسْجِدٌ (Ort der Niederwerfung), مَكْتَبٌ (Ort des Schreibens), مَطْبَخٌ (Ort des Kochens), مَدْرَسَةٌ (Ort des Lernens). ⚠️ Bei مَدْرَسَة kommt eine تاء مَرْبُوطة dazu — deshalb ist sie weiblich, und Adjektive brauchen ein ة: مَدْرَسَةٌ نَظِيفَةٌ.'
  ],

  /* سُوقٌ - Markt */
  '45818': [
    'Der Plural ist أَسْوَاقٌ. Gebaut wie die Plurale, die du schon hast: بَابٌ → أَبْوَابٌ und قَلَمٌ → أَقْلَامٌ. Ein أَ vorn, ein langes ā in der Mitte — dasselbe Muster dreimal.',
    'Setz das Wort in einen Satz, den du selbst bauen kannst: التَّاجِرُ فِي السُّوقِ — der Händler ist auf dem Markt. تَاجِرٌ steht in Kapitel 1, und die beiden gehören inhaltlich zusammen. Ein Satz hält zwei Vokabeln.'
  ],

  /* جَامِعَةٌ - Universität */
  '45819': [
    'Die Wurzel ج م ع („sammeln") trägt drei Wörter, die du kennst: الْجُمُعَة ist der Tag der Versammlung, der جَامِع die Freitagsmoschee, in der sich alle versammeln — und die جَامِعَة der Ort, an dem sich alle Fächer versammeln. Ein Stamm, drei Versammlungen.',
    'Das Gebet in der Gemeinschaft heißt صَلَاةُ الْجَمَاعَةِ — dieselbe Wurzel ج م ع, „versammeln“. Die جَمَاعَة ist die versammelte Gruppe, die جَامِعَة der Ort, an dem sich die Studierenden versammeln.'
  ],

  /* مُدِيرٌ - Direktor */
  '45820': [
    'Die Wurzel د و ر hat mit Drehen und Kreisen zu tun — der مُدِير ist der, um den sich der Betrieb dreht. ⭐ Von derselben Wurzel kommt دَار, das Haus im Sinne von „Anwesen“, und دَوْر, die Runde oder Rolle. Wer die Wurzel hat, erkennt sie in allen dreien wieder.',
    'Das مُـ am Anfang ist ein Bauteil, kein Zufall: es macht aus einer Handlung den Menschen, der sie tut. Du hast schon zwei davon — مُؤَذِّنٌ (der ruft) und مُمَرِّضَةٌ (die pflegt). مُدِيرٌ reiht sich ein: der, der leitet. ⭐ Ab jetzt liest du bei jedem مُـ mit: „der, der …“'
  ],

  /* غُرْفَةٌ - Zimmer */
  '45821': [
    '⭐ Die Vokabel schenkt dir sofort einen zweiten Ausdruck: فِي الْغُرْفَةِ — „im Zimmer". Nach فِي steht Genitiv, und weil das Wort ein ة trägt, hörst du die Kasra deutlich. Dein Ḥarf ǧarr und deine neue Vokabel in einem Atemzug.',
    'Der Plural steht nicht im Wort: غُرْفَةٌ → غُرَفٌ. ⚠️ Raten hilft hier nicht — sieh dir deine drei Karten aus Kapitel 4 nebeneinander an, alle drei mit ة, alle drei anders im Plural: غُرْفَةٌ → غُرَفٌ (das ة fällt weg, die Vokale rutschen), مَدْرَسَةٌ → مَدَارِسُ (das ة fällt weg, dafür kommt eine Silbe dazu), جَامِعَةٌ → جَامِعَاتٌ (aus dem ة wird ات). Das ة sagt dir also, dass es weiblich ist — über den Plural sagt es nichts.'
  ],

  /* حَمَّامٌ - Badezimmer */
  '45822': [
    'Das Wort ist auch im Deutschen angekommen: der Hammam, das Dampfbad. Wer es einmal so eingeordnet hat, braucht keine weitere Brücke — nur die Aussprache: das doppelte م muss man hören, ḥam-mām.',
    '⚠️ Der erste Buchstabe ist ح, der kratzige Kehllaut, nicht das gehauchte ه aus الْهِنْد. Übe die beiden im Paar: ḥammām gegen al-Hind. Im Deutschen klingt beides wie „h", im Arabischen sind es zwei Buchstaben und zwei Wörter.'
  ],

  /* مَطْبَخٌ - Küche */
  '45823': [
    'Du gehst in den مَطْبَخٌ, weil du Hunger hast — und Quraysh, die du auswendig kannst, nennt Den, der satt macht: ٱلَّذِيٓ أَطۡعَمَهُم مِّن جُوعٖ (106:4), „Der ihnen Speise gab nach ihrem Hunger“. Sprich den Vers beim nächsten Gang in die Küche leise mit, dann hängt das Wort an einer Sure, die du schon im Kopf hast.',
    'Im Ramaḍān ist der مَطْبَخٌ kurz vor dem Maghrib der vollste Raum im Haus: der Tisch fürs Ifṭār wird gedeckt, alle stehen herum und warten auf den Adhān. Häng das Wort an genau dieses Bild — die Küche ist der Raum, in dem der Fastentag endet.'
  ],

  /* سَمَاءٌ - Himmel */
  '45824': [
    'In Sūrat al-Mulk, die du auswendig kannst, steht das Wort gleich mehrfach — am schönsten in 67:5: زَيَّنَّا ٱلسَّمَآءَ ٱلدُّنْيَا, „Wir haben den untersten Himmel geschmückt“, nämlich بِمَصَٰبِيحَ, mit Lampen. Und in 67:16 fragt der Vers nach مَّن فِي ٱلسَّمَآءِ. Sechs Stellen allein in dieser einen Sure.',
    '⚠️ سَمَاءٌ ist weiblich, obwohl es keine تاء مَرْبُوطة trägt — dieselbe Sorte Wort wie بِنْتٌ, يَدٌ und عَيْنٌ, die du alle hast. Deshalb heißt es الدُّنْيَا und nicht الْأَدْنَى daneben: das Adjektiv richtet sich nach dem Geschlecht, nicht nach der Endung.',
    'Aus deiner Dua „Abend Dua 3“, die du dreimal sagst: nichts schadet „auf der Erde“ وَلاَ فِي السَّمَاءِ — „noch im Himmel“. Wer sie dreimal am Abend sagt, sagt dreimal deine Vokabel.'
  ],

  /* فَصْلٌ - Klassenzimmer / Kapitel */
  '45825': [
    'Ein فَصْل ist ein abgetrennter Teil — deshalb heißt dasselbe Wort Klassenzimmer UND Kapitel. Die Wurzel ف ص ل bedeutet trennen. Auch die Jahreszeit heißt so: ein فَصْل des Jahres. Drei Bedeutungen, ein einziges Bild.',
    'Das Trennende steckt auch im Satzzeichen: ein Komma heißt فَاصِلَة, „die Trennerin“ — von derselben Wurzel. Wo im Deutschen drei verschiedene Wörter stehen (Klasse, Kapitel, Komma), steht im Arabischen dreimal ف ص ل. Wer die Wurzel hat, braucht die drei Vokabeln nicht einzeln.'
  ],

  /* مِرْحَاضٌ - Toilette */
  '45826': [
    'Werkzeug- und Ort-مِـ wie bei مِفْتَاحٌ (Schlüssel) und مِنْدِيلٌ (Tuch), die du hast: erst مِـ, dann die Wurzel, dann ein langes ā vor dem letzten Buchstaben. Die Wurzel ر ح ض heißt waschen — der مِرْحَاض ist der Ort zum Waschen.',
    'Der praktische Satz steht schon bei dir: أَيْنَ الْمِرْحَاضُ؟ — „Wo ist die Toilette?" Das ist die Sorte Satz, die man auf einer Reise wirklich braucht, und er besteht aus zwei Vokabeln, die du beide in diesem Kapitel lernst. Sprich ihn ein paarmal, dann sitzt er.'
  ],

  /* ===================== Kapitel 5 — Familie, Orte, Hinweiswörter ==== */

  /* رَسُولٌ - Gesandter */
  '45827': [
    'In al-Fīl, die du auswendig kannst, steckt die Wurzel im Verb: وَأَرْسَلَ عَلَيْهِمْ طَيْرًا — „und Er sandte gegen sie Vögel“ (105:3). Ein رَسُول ist der Gesandte: der, den man SENDET.',
    'Die Wurzel ر س ل heißt senden und trägt eine ganze Familie: رَسُول der Gesandte, رِسَالَة die Botschaft, أَرْسَلَ „er sandte“. Wer eines davon erkennt, erkennt die anderen mit.',
    '⭐ Aus deiner Dua „Mein Tashahud“, ganz am Ende: عَبْدُهُ وَرَسُولُهُ — „sein Diener und sein Gesandter“. Zweimal dieselbe Endung ـُهُ („sein“), und das zweite Wort ist deine Vokabel.'
  ],

  /* تَحْتَ - unter */
  '45828': [
    '⭐ Ein Satz, den viele kennen: „Das Paradies liegt unter den Füßen der Mütter.“ Im Hadith heißt es über die Mutter: فَإِنَّ الْجَنَّةَ تَحْتَ رِجْلَيْهَا — „denn das Paradies ist unter ihren Füßen“ (Nasāʾī). Das „unter“ darin ist dein تَحْتَ.',
    '⚠️ Der Fachbegriff dazu ist ظَرْف, und dein Lehrer stellt ausdrücklich klar: تَحْتَ ist KEIN حَرْفُ الْجَرِّ, obwohl das Wort danach genauso in den Genitiv kommt — تَحْتَ الْمَكْتَبِ. Es wirkt wie eine Genitivpartikel, gehört aber in eine eigene Kategorie. Das ist der Unterschied, den man kennen muss.'
  ],

  /* عَمٌّ - Onkel väterlicherseits */
  '45829': [
    'Der Trick gegen das Verwechseln liegt im Klang: „ʿamm" ist kurz und hart, „chāl" weich und lang. Sprich beide direkt hintereinander — ʿamm, chāl — dann trennt sich das Paar von selbst. Beide stehen in demselben Kapitel wie ابْنٌ und بِنْتٌ: die Verwandtschaftswörter kommen zusammen und lernen sich zusammen.',
    'Die شَدَّة verrät die Wurzel: ع م م, zwei م, im Singular zu einem zusammengezogen. Im Plural rücken sie auseinander: عَمٌّ → أَعْمَامٌ. Dasselbe siehst du bei أُمٌّ → أُمَّهَاتٌ und bei قِطٌّ. ⚠️ Und der Plural folgt dem Muster أَفْعَال, das du von أَبْوَابٌ und أَقْلَامٌ kennst.'
  ],

  /* اِبْنٌ - Sohn */
  '45830': [
    'Die Hamzat al-waṣl ist hier zum Anfassen — und du sprichst sie täglich: عِيسَى ابْنُ مَرْيَمَ. Allein steht اِبْن mit dem اِ, mitten in der Verbindung verschwindet es und man hört nur „…bnu…“. Genau die Regel هَمْزَةُ الوَصْل aus deinem Unterricht, an einem Namen, den du seit jeher kennst.',
    'Die Wurzel ب ن ي heißt bauen — Kinder bauen die Familie weiter. ⚠️ Achte auf den Unterschied zum Gegenstück: اِبْنٌ (Sohn) hat die Wurzel ب ن ي, بِنْتٌ (Tochter) die Wurzel ب ن ت. Die Plurale gehen deshalb auseinander: أَبْنَاءٌ gegen بَنَاتٌ.'
  ],

  /* شَارِعٌ - Straße */
  '45831': [
    'Die Wurzel ش ر ع steckt auch in شَرِيعَة — und das Bild ist dasselbe: ein Weg, den man geht. Die Straße ist der Weg unter den Füßen, die Scharia der Weg des Lebens. Wer die Wurzel einmal so gesehen hat, hat zwei Wörter statt einem.',
    'Muster فَاعِل wie جَالِسٌ, وَاقِفٌ, طَالِبٌ, تَاجِرٌ — alle vier hast du. ⚠️ Der Plural bricht auf zu شَوَارِعُ, mit einem و, das im Singular gar nicht vorkommt. Sprich beide: shā-riʿ, sha-wā-riʿ.'
  ],

  /* سَيَّارَةٌ - Auto */
  '45832': [
    'Drei deiner Wörter folgen demselben Maschinenmuster فَعَّالَة: سَيَّارَةٌ (Auto), ثَلَّاجَةٌ (Kühlschrank), دَرَّاجَةٌ (Fahrrad). Immer eine شَدَّة in der Mitte und eine تاء مَرْبُوطة am Ende. Das Muster heißt so viel wie „das, was viel tut" — die سَيَّارَة ist „die viel Fahrende".',
    'Die Wurzel س ي ر heißt gehen und reisen — daher سَيْر (der Gang) und سِيرَة, die Lebensbeschreibung: der Weg, den einer gegangen ist. السِّيرَة النَّبَوِيَّة, die Prophetenbiographie, ist derselbe Stamm. Ein Auto und eine Lebensgeschichte aus einer Wurzel — das vergisst man nicht.'
  ],

  /* كَعْبَةٌ - Kaaba */
  '45833': [
    'Nimm die Verbindung, die du schon hast: بَيْتُ اللهِ — das Haus Allahs — ist die كَعْبَة. Damit hängen zwei Vokabeln aneinander (بَيْتٌ aus Kapitel 1 und كَعْبَةٌ hier), und beide an einem Begriff, den du seit jeher kennst.',
    'Die Wurzel ك ع ب hat mit „Würfel" zu tun — daher der Name für den würfelförmigen Bau. ⚠️ Und das Wort ist weiblich (تاء مَرْبُوطة): deshalb heißt es هَذِهِ الْكَعْبَةُ قَدِيمَةٌ mit ة am Adjektiv, nicht قَدِيمٌ. Ein gutes Beispiel für die vier Bedingungen des نَعْت.'
  ],

  /* هُنَا - hier */
  '45834': [
    'Denk es dir als Zeigefinger: هُنَا zeigt auf den Boden vor dir, هُنَاكَ zeigt weg. Der Unterschied ist EIN Buchstabe, das كَ am Ende. Genau dieselbe Nah-Fern-Ordnung hast du bei den Hinweiswörtern aus deinen Regeln: هَذَا für Nahes, ذَلِكَ für Fernes.',
    '⚠️ In deinem Unterricht zählt هُنَا als Nomen, nicht als Partikel — die App zeigt es anders, aber der Unterricht hat Vorrang. Das ist derselbe Fall wie bei تَحْتَ: Wörter, die wie kleine Partikeln aussehen und grammatisch Nomen sind.'
  ],

  /* خَالٌ - Onkel mütterlicherseits */
  '45835': [
    'Die Wurzel خ و ل trägt ein و in der Mitte, und im Plural kommt es zurück: خَالٌ → أَخْوَالٌ. Sein Gegenstück geht im Gleichschritt: عَمٌّ → أَعْمَامٌ. Dasselbe Muster أَفْعَال kennst du von أَبْوَابٌ und أَقْلَامٌ — die beiden Onkel sind also auch grammatisch ein Paar.',
    'Diesen Unterschied gibt es im Deutschen nicht, und genau deshalb muss man ihn bewusst lernen: خَال ist der Bruder der MUTTER, عَمّ der Bruder des VATERS. Eine Eselsbrücke, die trägt: das خ von خَال und das م von أُمّ liegen beide auf der Mutterseite — عَمّ dagegen hat kein خ und gehört zum Vater.'
  ],

  /* هُنَاكَ - dort */
  '45836': [
    'Das كَ am Ende ist derselbe Zeigefinger, den du bei ذَلِكَ siehst — auch dort steht ein كَ für die Ferne. Sammle die Ferne-Wörter: هُنَاكَ (dort), ذَلِكَ (jenes), تِلْكَ (jene). Alle drei tragen dasselbe كَ, alle drei zeigen weg.',
    'Übe es im Satzpaar, dann ist der Abstand hörbar: الْمُدَرِّسُ هُنَا الْآنَ gegen الْمَكْتَبَةُ هُنَاكَ. Beide Sätze kommen ohne „ist" aus — das ist die Regel des Nominalsatzes, die du schon hast, und hier arbeitet sie mit einem Ortswort statt einem Adjektiv.'
  ],

  /* مُغْلَقٌ - geschlossen */
  '45837': [
    'Das Muster ist der Gewinn: مُفْعَل ist das PASSIVE Partizip — etwas, das geschlossen WURDE. Vergleiche es mit مُدَرِّس (der lehrt, aktiv) und مُدِير (der leitet, aktiv), die du beide hast. Ein مُـ am Anfang, und der Unterschied steckt allein in den Vokalen dazwischen.',
    'Das Gegenteil kennst du über die Wurzel, auch wenn das Wort noch nicht in deinen Vokabeln steht: مَفْتُوح („offen") kommt von ف ت ح — genau der Wurzel deines مِفْتَاحٌ (Schlüssel). Der Schlüssel öffnet, مُغْلَق ist zu. Ein Bild, und du musst dir nur eine Wurzel merken.'
  ],

  /* بِنْتٌ - Tochter / Mädchen */
  '45838': [
    '⚠️ Die Ausnahme, die man sich merken muss: بِنْتٌ endet auf ein normales ت mit Sukūn, NICHT auf die تاء مَرْبُوطة ة, die sonst weibliche Wörter kennzeichnet. Das Wort ist trotzdem weiblich — dein Lehrer nennt solche Fälle مؤنث بلا تاء, „weiblich ohne Tāʾ“.',
    'Und die Folge daraus siehst du am Adjektiv: بِنْتٌ صَغِيرَةٌ ist richtig, بِنْتٌ صَغِيرٌ nicht. Obwohl das Nomen selbst kein ة trägt, muss das Adjektiv eines bekommen — es richtet sich nach dem Geschlecht, nicht nach der Schreibung. Genau das ist die zweite der vier Bedingungen des نَعْت.'
  ],

  /* اِسْمٌ - Name */
  '45839': [
    'Die Namen Allahs heißen أَسْمَاءُ اللَّهِ الْحُسْنَى — „die schönsten Namen Allahs“. Dort steht der Plural deines Wortes: أَسْمَاء. ⚠️ Im Plural ist das اِ verschwunden, vorne steht ein festes أَ — der Plural hat keine Hamzat al-waṣl.',
    'اِسْم ist außerdem einer der drei Fachbegriffe für die Wortarten aus deinem Unterricht: اِسْم – فِعْل – حَرْف. Alles, was kein Verb und keine Partikel ist, ist ein اِسْم. Damit hat dein Vokabelwort „Name“ gleichzeitig eine grammatische Bedeutung — merke beide zusammen.',
    'Aus deiner Dua „Abend Dua 3“, die du dreimal sagst: „…mit dessen Namen nichts schadet“ — dort steht مَعَ اسْمِهِ, „mit Seinem Namen“. اسْمِهِ ist dein اِسْم mit ـِهِ („sein“) daran; das Alif am Anfang sprichst du dort nicht mit.'
  ],

  /* حَقِيبَةٌ - Tasche / Rucksack */
  '45840': [
    'Im ganzen Wortschatz gibt es genau ein zweites Wort mit diesem Rhythmus: مَدِينَةٌ, ma-dī-na, der Name des Lehrbuchs. حَقِيبَةٌ läuft gleich — ḥa-qī-ba, kurz–lang–kurz, hinten das ة.',
    'Setz sie zu dem, was hineingehört — alles aus deinem Bestand: كِتَابٌ, قَلَمٌ, وَرَقٌ, مِنْدِيلٌ. ⭐ Pack die حَقِيبَة in Gedanken und benenne dabei jedes Stück. Vier Vokabeln an einer fünften aufgehängt halten länger als fünf einzelne Karten.'
  ],

  /* ===================== Kapitel 6 — Haushalt, Familie, Körper ====== */

  /* مِكْوَاةٌ - Bügeleisen */
  '45841': [
    'Dein Lehrbuch fragt (Bayna Yadayk 1, Seite 85): مَنْ سَيَكْوِي الْمَلَابِسَ؟ — „Wer wird die Kleidung bügeln?“ Die Kandidaten stehen im selben Kapitel wie die مِكْوَاةٌ: أُمٌّ, أَبٌ, أَخٌ, أُخْتٌ. Stell dir vor, wie die Familie überlegt, wer heute dran ist. Wer am Ende das Bügeleisen in der Hand hält, an dem hängt das Wort.',
    'Dein eigener Beispielsatz malt ein schiefes Bild: eine مِكْوَاةٌ جَدِيدَةٌ فِي الْمَطْبَخِ — ein neues Bügeleisen in der Küche. Da gehört es eigentlich nicht hin, neben قِدْرٌ (Kochtopf) und ثَلَّاجَةٌ (Kühlschrank). Gerade weil das Bild nicht passt, bleibt es hängen: das Bügeleisen, das sich in die Küche verirrt hat.'
  ],

  /* بَقَرَةٌ - Kuh */
  '45842': [
    'Beim Opfern darf sich eine Gruppe von sieben Personen eine بَقَرَة teilen — so steht es bei Muslim. Ein Tier, sieben Anteile.',
    '⚠️ Die تاء مَرْبُوطة macht hier nicht nur „weiblich", sondern das EINZELNE Stück: بَقَرٌ ist das Rindvieh als Gattung, بَقَرَةٌ die eine Kuh. Dasselbe Paar siehst du bei حَجَرٌ → حِجَارَةٌ mitgedacht. Merke: das ة kann auch „eine einzelne davon" heißen.'
  ],

  /* دَرَّاجَةٌ - Fahrrad */
  '45843': [
    'Sprich es langsam: dar-rā-dscha. Das ر wird doppelt gesprochen — zwei r für zwei Räder. Mehr musst du dir nicht merken: doppeltes r, zwei Räder, Fahrrad.',
    'Dein eigener Satz hält es fest: هَذِهِ دَرَّاجَةٌ جَدِيدَةٌ وَسَرِيعَةٌ — „Dies ist ein neues und schnelles Fahrrad.“ Drei Wörter hintereinander enden auf ة: das Fahrrad ist weiblich, und „neu“ und „schnell“ ziehen mit. Wer den Satz im Ohr hat, hat Wort und Geschlecht zugleich.'
  ],

  /* مِلْعَقَةٌ - Löffel */
  '45844': [
    '⚠️ Das Wort ist weiblich, erkennbar an der تَاء مَرْبُوطَة. Sein Adjektiv braucht deshalb auch eine: مِلْعَقَةٌ صَغِيرَةٌ, nicht صَغِيرٌ. Genau die erste der vier Bedingungen des نَعْت, die dein Lehrer durchgeht.',
    'Das Wort sagt selbst, wozu es da ist: ل ع ق ist das Lecken, مِلْعَقَة das Gerät dafür. Kein Bild, keine Eselsbrücke im engeren Sinn — die Bedeutung steht im Wort.'
  ],

  /* فَلَّاحٌ - Bauer */
  '45845': [
    'Du hörst die Wurzel fünfmal am Tag: حَيَّ عَلَى الْفَلَاحِ im Adhān — „auf zum Erfolg". Dieselbe Wurzel ف ل ح steckt im فَلَّاح. Der Bauer pflügt, und wer pflügt, hat Erfolg — das Bild trägt beide Bedeutungen.',
    'Muster فَعَّال für Berufe: der, der etwas VIEL tut. ⚠️ Nicht mit dem Maschinenmuster فَعَّالَة verwechseln — der Unterschied ist nur die تاء مَرْبُوطة: فَلَّاحٌ ist ein Mensch, ثَلَّاجَةٌ ein Gerät. Ein Buchstabe entscheidet, ob es jemand oder etwas ist.'
  ],

  /* أُمٌّ - Mutter */
  '45846': [
    'Der bekannteste Ausdruck damit ist einer, den du kennst: أُمُّ الْقُرَى, „die Mutter der Städte“ — Mekka. Und die Fātiḥa heißt أُمُّ الْكِتَابِ, die Mutter des Buches. „Mutter“ heißt im Arabischen also auch „Ursprung, Hauptsache“. Beides sind إِضَافَة-Verbindungen, wie du sie gerade lernst.',
    '⭐ Die Wurzel أ م م heißt „vorangehen“ — und daraus kommt إِمَامٌ, das du auch hast: der, der vorangeht. Die Mutter ist die Erste, der Imam steht vorn, أَمَامَ heißt „vor“. Ein Bild trägt drei Wörter: was am Anfang steht.'
  ],

  /* أَبٌ - Vater */
  '45847': [
    'In Sūrat al-Masad, die du auswendig kannst, steht das Wort als Namensteil: أَبِي لَهَبٍ (111:1) — „Abū Lahab". Das أَبِي ist dein أَبٌ im Genitiv, weil es Teil einer إِضَافَة ist. Ein Vers, den du sowieso sprichst, mit deiner Vokabel darin.',
    '⚠️ Zwei Wörter deiner Liste verhalten sich gleich und gehören zusammen gelernt: أَبٌ und أَخٌ verlängern sich zu أَبُو und أَخُو, sobald etwas folgt — أَبُو بَكْرٍ, أَخُو مُحَمَّدٍ. Allein stehen sie kurz, in einer إِضَافَة werden sie lang. Das ist keine Ausnahme, das ist ihre Art.'
  ],

  /* ثَلَّاجَةٌ - Kühlschrank */
  '45848': [
    'Der Gegensatz macht es greifbar: بَارِدٌ (kalt) und حَارٌّ (heiß) stehen in Kapitel 3. Die ثَلَّاجَة ist das Gerät, das بَارِد macht — und der Satz الْمَاءُ بَارِدٌ passt unmittelbar dazu.',
    '⚠️ Die شَدَّة auf dem ل muss hörbar sein: ṯal-lā-ǧa, nicht ṯa-lā-ǧa. Dieselbe Doppelung übst du bei فَلَّاحٌ (Bauer) und حَمَّامٌ (Badezimmer) — beide hast du.'
  ],

  /* شَايٌ - Tee */
  '45849': [
    'Das Wort ist in fast allen Sprachen ähnlich — Tee, chai, شَاي. ⚠️ Achte auf die Endung: شَايٌ endet auf ي mit Tanwīn, nicht auf ة. Es ist männlich, deshalb heißt es الشَّايُ حَارٌّ und nicht حَارَّةٌ.',
    'Die Getränke stehen bei dir über die Kapitel verstreut: لَبَنٌ (K2), مَاءٌ (K3), شَايٌ und قَهْوَةٌ (K6). Bau daraus einen Satz mit deinen Adjektiven: شَايٌ حَارٌّ, مَاءٌ بَارِدٌ, لَبَنٌ حُلْوٌ. Vier Getränke, drei Eigenschaften — und du übst nebenbei die Angleichung.'
  ],

  /* غَرْبٌ - Westen */
  '45850': [
    'Das Gebet trägt das Wort: الْمَغْرِب ist der Ort und die Zeit des Sonnenuntergangs, also des Westens — dieselbe Wurzel غ ر ب. Wenn du an Maghrib denkst, hast du die Himmelsrichtung. ⭐ Und der Staat Marokko heißt الْمَغْرِب, weil er ganz im Westen liegt.',
    'Merke das Paar über die Sonne: die Sonne kommt aus dem شَرْق (Osten) — dieselbe Wurzel wie in إِشْرَاق, dem Aufgehen — und geht im غَرْب unter. Zwei Wörter, eine Bewegung über den Himmel. Beide hast du als Vokabel.'
  ],

  /* قَهْوَةٌ - Kaffee */
  '45851': [
    '⚠️ Der zweite Buchstabe ist ه, der gehauchte Laut, nicht das kratzige ح: qah-wa. Sprich es einmal übertrieben mit Ausatmen in der Mitte. Wer stattdessen ح sagt, sagt ein anderes Wort — dieselbe Falle wie bei حَمَّامٌ gegen الْهِنْد.',
    'Das Wort ist weiblich (تاء مَرْبُوطة), also: قَهْوَةٌ حَارَّةٌ mit ة am Adjektiv. Vergleiche mit شَايٌ حَارٌّ ohne ة — dasselbe Adjektiv, zwei Formen, weil die Getränke verschiedenes Geschlecht haben. Ein Paar, an dem man die Regel نَعْت sofort sieht.'
  ],

  /* أَنْفٌ - Nase */
  '45852': [
    'Die Nase hört mit ف auf, und mit genau diesem ف fängt فَمٌ (Mund) an: أَنْفٌ → فَمٌ. So sitzen die beiden auch im Gesicht — die Nase direkt über dem Mund, und das ف ist die Stelle, an der sie sich berühren. Lies beide als eine Kette.',
    '⚠️ Nicht mit أُذُنٌ (Ohr) verwechseln: beide fangen mit أ an, beide haben ein ن, beide sitzen am Kopf. Der Unterschied ist, wo das ن steht — bei der Nase in der Mitte (أ ن ف), beim Ohr am Ende (أ ذ ن). Die Nase sitzt mitten im Gesicht, ihr ن mitten im Wort.'
  ],

  /* فَمٌ - Mund */
  '45853': [
    'فَمٌ und يَدٌ sind die beiden kürzesten Wörter im ganzen Bestand: zwei Buchstaben und ein Tanwīn. Kurze Wörter für Dinge, die man ständig braucht — das ist in jeder Sprache so, und es hilft beim Wiedererkennen.',
    'Merke es in der Wuḍūʾ-Gruppe mit أَنْفٌ (Nase): beim Waschen kommen Mund und Nase direkt nacheinander. Zwei Vokabeln, eine Handbewegung, die du ohnehin jeden Tag machst.'
  ],

  /* قِدْرٌ - Kochtopf */
  '45854': [
    '⭐ Die Wurzel ق د ر trägt eine der bekanntesten Suren, die du auswendig kannst: لَيْلَةِ ٱلْقَدْرِ (97:1) — die Nacht der Bestimmung. Ein قَدَر ist ein Maß, eine Bestimmung; ein قِدْر ist das Gefäß mit einem bestimmten Maß. Küchentopf und Schicksal aus derselben Wurzel — das vergisst man nicht.',
    '⚠️ Der Stolperstein sitzt beim Nachbarwort: قِدْرٌ (Kochtopf) hat ق د ر, قَدِيمٌ (alt) hat ق د م. Zwei Wörter, die ersten beiden Buchstaben gleich, und nur der letzte entscheidet — ر oder م. Beide hast du als Vokabel; prüf beim Lesen immer den Schluss, nicht den Anfang.'
  ],

  /* أُذُنٌ - Ohr */
  '45855': [
    '⭐ Die stärkste Verknüpfung deiner ganzen Liste: أُذُنٌ (Ohr) und مُؤَذِّنٌ (Gebetsrufer) haben dieselbe Wurzel أ ذ ن. Der Muezzin ruft in die Ohren. Und derselbe Stamm heißt auch „Erlaubnis“ — in Sūrat al-Qadr steht بِإِذْنِ رَبِّهِم (97:4), „mit der Erlaubnis ihres Herrn“. Wer zuhört, gehorcht.',
    '⚠️ Zwei Wörter, ein Zeichen Unterschied: أَذَان ist der Gebetsruf, آذَان sind die Ohren. Der einzige Unterschied ist die Madda ـآ am Anfang — ein kleiner Bogen über dem Alif. Wer ihn übersieht, ruft die Ohren zum Gebet. Beide gehören zur selben Wurzel: der Ruf und das, was ihn hört.'
  ],

  /* عَيْنٌ - Auge */
  '45856': [
    'In Sūrat at-Takāthur, die du auswendig kannst, steht dein Wort wörtlich: عَيْنَ ٱلْيَقِينِ (102:7) — „mit dem Auge der Gewissheit". Eine إِضَافَة, wie du sie gerade lernst: erstes Wort ohne Tanwīn, zweites im Genitiv.',
    'عَيْنٌ heißt Auge UND Quelle — beides Stellen, aus denen Wasser kommt. ⭐ Genau das steht am Ende von 67:30, das du kennst: بِمَآءٍ مَّعِينٍ, „mit hervorquellendem Wasser". Dieselbe Wurzel ع ي ن. Ein Wort, zwei Bilder, und der Koran benutzt beide.'
  ],

  /* يَدٌ - Hand */
  '45857': [
    'Sūrat al-Masad beginnt damit, und du kannst sie auswendig: تَبَّتْ يَدَآ أَبِي لَهَبٍ (111:1) — „zugrunde gehen sollen die Hände Abū Lahabs“. يَدَا ist der Dual, also genau ZWEI Hände. Dein Wort, dein Vers, und nebenbei die Dualform.',
    'Über das Geben heißt es: «الْيَدُ الْعُلْيَا» — die obere Hand — «خَيْرٌ مِنَ الْيَدِ السُّفْلَى», besser als die untere; die gebende besser als die nehmende. Zweimal dasselbe Wort in einem Satz, den man nicht vergisst. (Buḫārī und Muslim.)'
  ],

  /* رِجْلٌ - Bein / Fuß */
  '45858': [
    '⚠️ Dein wichtigster Verwechslungsfall überhaupt: رِجْلٌ (Bein) und رَجُلٌ (Mann) bestehen aus denselben drei Buchstaben ر ج ل. Nur die Vokale trennen sie: RIDSCH-l gegen RA-DSCHUL. Deshalb immer laut sprechen, nie nur lesen — ohne Taschkīl sieht man den Unterschied nicht.',
    '⭐ Eine Regel, die dir vier Vokabeln auf einmal einordnet: Körperteile, die es zweimal gibt, sind im Arabischen weiblich. رِجْلٌ, يَدٌ, عَيْنٌ und أُذُنٌ — alle vier hast du, keines trägt eine تاء مَرْبُوطة, und alle vier sind trotzdem weiblich. Dieselbe Sorte Wort wie بِنْتٌ.'
  ],

  /* سَرِيعٌ - schnell */
  '45859': [
    'Fast Food heißt auf Arabisch الْوَجَبَاتُ السَّرِيعَةُ — „die schnellen Mahlzeiten“. Dort steht deine Vokabel in der weiblichen Form, denn ein Plural von Sachen wird wie ein weibliches Wort behandelt.',
    'Von derselben Wurzel س ر ع kommt أَسْرَعَ (sich beeilen) und سُرْعَة (die Geschwindigkeit) — das Wort, das auf Verkehrsschildern steht. Wer die Wurzel hat, liest auch das Schild.'
  ],

  /* نَافِذَةٌ - Fenster */
  '45860': [
    'Die Wurzel ن ف ذ heißt durchdringen — ein Fenster ist die Stelle, durch die Licht und Luft DURCHGEHEN. ⭐ Von derselben Wurzel kommt نُفُوذ, der Einfluss: etwas, das durchdringt. Bild und Wort passen so genau zusammen, dass man es nicht mehr auswendig lernen muss.',
    'Dieselbe Wurzel steckt in تَنْفِيذ, der „Durchführung“: einen Plan تَنْفِيذ heißt, ihn durchgehen zu lassen. Wer das Wort in den Nachrichten hört, hört das Fenster mit.'
  ],

  /* شَرْقٌ - Osten */
  '45861': [
    "Die Sonne steigt im شَرْق über den مَسْجِد. Wer zum Morgengebet geht, hat sie im Rücken — sie kommt aus dem شَرْق.",
    "Merk es an der Gebetsrichtung: von Deutschland aus liegt die كَعْبَةٌ im شَرْق. Jedes Mal, wenn du dich zum Gebet drehst, drehst du dich Richtung شَرْق.",
  ],

  /* أَخٌ - Bruder. ⚠️ Die beiden letzten Woerter dieses Kapitels tragen KEINE
     Zahl als Id, sondern einen sprechenden Schluessel - sie stammen aus dem
     Madina-Schluessel und nicht aus dem arabicroots-Abzug. */
  'madina1-l6-ach': [
    '⚠️ أَبٌ und أَخٌ verhalten sich gleich und gehören zusammen gelernt: beide verlängern sich, sobald etwas folgt — أَبُو بَكْرٍ, أَخُو مُحَمَّدٍ. Allein stehen sie kurz (أَبٌ, أَخٌ), in einer إِضَافَة werden sie lang. Wer eines kann, kann beide.',
    'Der Begriff, der es festhält, ist einer, den du oft hörst: أَخٌ فِي الْإِسْلَام, der Bruder im Islam — und die Anrede يَا أَخِي, „o mein Bruder". Das يَا davor ist die Rufpartikel aus deinen Regeln, das ـِي am Ende heißt „mein". Ein Ausdruck, drei Bausteine.'
  ],

  /* أُخْتٌ - Schwester */
  'madina1-l6-ucht': [
    '⚠️ Wie بِنْتٌ endet auch أُخْتٌ auf ein echtes ت mit Sukūn, NICHT auf die تاء مَرْبُوطة ة. Beide sind weiblich, ohne es zu zeigen — dein Lehrer nennt solche Wörter مؤنث بلا تاء. Merke die zwei als Paar, dann ist die Ausnahme nur einmal zu lernen.',
    'Der Unterschied zum Bruder steckt allein im Vokal und im ت: أَخٌ mit Fatḥah, أُخْتٌ mit Ḍammah. Sprich sie hintereinander — ach, ucht. Und die Anrede läuft parallel: يَا أَخِي für den Bruder, يَا أُخْتِي für die Schwester.'
  ],

  /* ===================== Kapitel 7 — Tiere und Berufe =============== */

  /* نَاقَةٌ - Kamelstute */
  '45862': [
    '⚠️ Der Punkt ist nicht das Tier, sondern das Geschlecht: جَمَلٌ ist das männliche Kamel, نَاقَةٌ das weibliche. Dieselbe Ordnung hast du bei دِيكٌ (Hahn) und دَجَاجَةٌ (Henne). Im Deutschen sagt man „Kamel" für beide — im Arabischen sind es zwei Vokabeln, und du hast beide.',
    'Die تاء مَرْبُوطة macht hier das WEIBLICHE Tier, nicht das einzelne Stück. ⚠️ Vergleiche mit بَقَرَةٌ und بَطَّةٌ, wo dasselbe ة das Einzeltier aus der Art heraushebt (بَقَرٌ ist das Rindvieh, بَقَرَةٌ die eine Kuh). Dasselbe Zeichen, zwei Aufgaben — hinsehen, welche gemeint ist.',
    'Nimm sie über die Wurzel: ن و ق. Aus derselben Wurzel kommt أَنِيقٌ, «gepflegt, elegant» — die نَاقَة galt als das schöne, sorgsam gehaltene Tier. ⚠️ Das ist eine Wörterbuchangabe, kein Beleg aus deinem Unterricht; nimm sie nur, wenn sie dir hilft.'
  ],

  /* بَطَّةٌ - Ente */
  '45863': [
    'Die شَدَّة verrät die Wurzel ب ط ط: zwei ط, im Singular zusammengezogen. Dasselbe siehst du bei قِطٌّ (Katze), عَمٌّ (Onkel) und أُمٌّ (Mutter) — alle vier hast du. Sprich sie hintereinander, dann hörst du den Doppelschlag am Wortende.',
    'Bau dir den Hof aus deinen eigenen Vokabeln: بَطَّةٌ (Ente), دَجَاجَةٌ (Henne), دِيكٌ (Hahn), بَقَرَةٌ (Kuh), حِمَارٌ (Esel), حِصَانٌ (Pferd), جَمَلٌ (Kamel). Sieben Tiere, die du alle hast — als Bild eines Hofes leichter zu behalten als sieben einzelne Karten.'
  ],

  /* مُمَرِّضَةٌ - Krankenschwester */
  '45864': [
    'Drei Wörter aus der Wurzel م ر ض, und der Weg ist logisch: مَرَض ist die Krankheit, مَرِيض der Kranke, مُمَرِّضَة die, die ihn pflegt. ⚠️ Und das Muster مُفَعِّل beschreibt den, der etwas AKTIV tut — dieselbe Form wie مُدَرِّسٌ (Lehrer) und مُؤَذِّنٌ (Gebetsrufer), die du beide hast.',
    'Die männliche Form heißt مُمَرِّضٌ, ohne das ة — und beides gibt es. ⚠️ Bei Berufen entscheidet die تاء مَرْبُوطة über das Geschlecht der Person, nicht über die Sache: مُدَرِّسٌ / مُدَرِّسَةٌ, مُمَرِّضٌ / مُمَرِّضَةٌ. Ein Zeichen, und der Beruf wechselt die Person.'
  ],

  /* بَيْضَةٌ - Ei */
  '45865': [
    "بَيْضَةٌ und بَيْتٌ fangen gleich an: بَيْ. Und genau das ist es — die بَيْضَةٌ ist das بَيْت des Kükens, seine erste Wohnung.",
    "Bild: der دِيكٌ kräht auf dem Hof, im Stroh darunter liegt eine بَيْضَةٌ. Hahn und Ei, dasselbe Bild, zwei Wörter.",
  ],

  /* مُؤَذِّنٌ - Gebetsrufer */
  '45866': [
    'In Sūrat al-Qadr, die du auswendig kannst, steht die Wurzel: بِإِذْنِ رَبِّهِم (97:4) — „mit der Erlaubnis ihres Herrn". Dieselbe Wurzel أ ذ ن wie in أُذُنٌ (Ohr) und أَذَان (Gebetsruf). Hören, erlauben, rufen — ein Stamm, drei Bedeutungen, alle mit „Ohr" im Kern.',
    'Muster مُفَعِّل für den, der etwas aktiv tut: مُؤَذِّنٌ, مُدَرِّسٌ, مُمَرِّضَةٌ — alle drei hast du. ⚠️ Die Hamzah sitzt auf einem و: مُؤَذِّن. Das ist keine Laune, sondern folgt der Aussprache; sprich es langsam: mu-ʾadh-dhin, mit hörbarer شَدَّة auf dem ذ.'
  ],

  /* دَجَاجَةٌ - Henne */
  '45867': [
    'Merke es im Paar mit دِيكٌ (Hahn), das du auch hast: دِيك männlich, دَجَاجَة weiblich. ⚠️ Und in der Küche begegnet dir دَجَاج als Sammelwort für Hühnerfleisch — ohne das ة. Wer im arabischen Restaurant دَجَاج liest, weiß jetzt, was kommt.',
    'Das doppelte د der Wurzel د ج ج hörst du nicht sofort, weil ein langes ā dazwischen liegt: da-ǧā-ǧa. Sprich es einmal Silbe für Silbe. ⚠️ Nicht mit دَرَّاجَةٌ (Fahrrad) verwechseln — beide fangen mit د an und haben ein ā in der Mitte, aber dort steht ein ر.'
  ],

  /* ===================== Kapitel 8 — Länder und Dinge =============== */

  /* أَمْرِيكَا - Amerika */
  '45868': [
    '⚠️ Ländernamen aus fremden Sprachen haben KEINE arabische Wurzel — sie sind nur nachgeschrieben. Such also nicht nach einer Bedeutung, sondern achte auf die Buchstabenfolge: أَمْرِيكَا, mit ر vor dem ي. Das ist die einzige Stelle, an der man stolpert.',
    'Diese Ländergruppe trägt KEINEN Artikel: أَمْرِيكَا, أَلْمَانِيَا, إِنْجِلْتَرَا, سُوِيسْرَا. Die andere Gruppe trägt ihn fest: الْيَابَان, الصِّين, الْهِنْد, الْعِرَاق, الْفِلِيبِّين. ⚠️ Es gibt keine Regel dafür — merke sie in zwei Haufen, mit und ohne اَلْ.'
  ],

  /* سِكِّينٌ - Messer */
  '45869': [
    '⭐ In Sūrat al-Māʿūn, die du auswendig kannst, steht ein Wort mit derselben Wurzel س ك ن: طَعَامِ ٱلْمِسْكِينِ (107:3) — „die Speisung des Armen". Der مِسْكِين ist der, der still bleibt; سَكِينَة ist die innere Ruhe. Der Merkhaken zum Messer ist frei gewählt, die Wurzelverwandtschaft der beiden anderen nicht.',
    'Das doppelte ك muss man hören: sik-kīn. ⚠️ Der Plural bricht auf zu سَكَاكِينُ — dasselbe Muster wie دُكَّانٌ → دَكَاكِينُ, das du schon hast. Beide haben eine شَدَّة im Singular und verlieren sie im Plural, dafür kommt ein langes ī vor dem letzten Buchstaben.'
  ],

  /* أَلْمَانِيَا - Deutschland */
  '45870': [
    'Dein eigenes Land — das sitzt am schnellsten, wenn du den Satz einmal sagst: أَنَا مِنْ أَلْمَانِيَا. Damit übst du gleich مِنْ mit seinem Genitiv und hast einen Satz, den du auf Arabisch wirklich brauchen wirst.',
    '⚠️ Nicht mit dem Artikel versehen: es heißt أَلْمَانِيَا, nicht الْأَلْمَانِيَا. Das أَ am Anfang gehört zum Namen und ist KEIN اَلْ. Genau dieselbe Falle wie bei أَمْرِيكَا. Zum Vergleich: الْعِرَاق trägt den Artikel wirklich, und dort verschmilzt er im Klang.'
  ],

  /* إِنْجِلْتَرَا - England */
  '45871': [
    'Zwei deiner Vokabeln teilen den Anfang: إِنْجِلْتَرَا (England) und إِنْجِلِيزِيَّةٌ (Englisch). Lern sie als Paar — Land und Sprache, dieselbe Anfangssilbe إِنْجـ. ⚠️ Und die Sprache trägt die Endung ـِيَّة, die aus einem Namen eine Zugehörigkeit macht.',
    'Die Endung ـِيَّة ist ein Muster, das dir überall begegnet, und du hast drei davon: إِنْجِلِيزِيَّةٌ (Englisch), عَرَبِيَّةٌ (Arabisch), ثَانَوِيَّةٌ (weiterführende Schule). Immer ein ي mit شَدَّة und eine تاء مَرْبُوطة. Wer das Muster kennt, bildet neue Sprachnamen selbst.'
  ],

  /* الْعِرَاقُ - Irak */
  '45872': [
    'Der Artikel gehört fest zum Namen, wie bei الصِّين, الْهِنْد, الْيَابَان und الْفِلِيبِّين — vier Länder, die du schon hast. ⚠️ Und ع ist ein Mondbuchstabe, deshalb hörst du das ل: al-ʿIrāq, nicht aʿ-ʿIrāq. Vergleiche mit الصِّين, wo das ل verschwindet, weil ص ein Sonnenbuchstabe ist.',
    '⚠️ Der erste Buchstabe ist ع, der tiefe Kehllaut — nicht أ. Sprich beide hintereinander: al-ʿIrāq gegen أَلْمَانِيَا. Im Deutschen klingt der Anfang von „Irak" wie ein normales i; im Arabischen ist es ein eigener Buchstabe, den man üben muss.'
  ],

  /* سُوِيسْرَا - Schweiz */
  '45873': [
    'Nimm es zur Ländergruppe ohne Artikel: سُوِيسْرَا, أَمْرِيكَا, أَلْمَانِيَا, إِنْجِلْتَرَا. Vier Namen, die aus fremden Sprachen kommen und deshalb weder Wurzel noch اَلْ haben. ⚠️ Die Stolperstelle ist das و in der Mitte — es steht für „w", nicht für ein langes u.',
    'Übe alle Länder in einem Satzmuster, statt sie einzeln abzufragen: هَذَا الطَّالِبُ مِنْ سُوِيسْرَا. Setz reihum ein anderes Land ein — du hast neun davon. Ein Satz, neun Vokabeln, und nebenbei sitzt مِنْ.'
  ],

  /* مُسْتَشْفًى - Krankenhaus */
  '45874': [
    '⭐ Das Muster ist der ganze Gewinn: مُسْتَفْعَل, und das سْتَـ in der Mitte heißt „nach etwas SUCHEN". Die Wurzel ش ف ي ist Heilung — das Krankenhaus ist der Ort, an dem man Heilung sucht. Wenn dir dieses سْتَـ wieder begegnet, weißt du schon die halbe Bedeutung.',
    '⚠️ Am Ende steht eine أَلِف مَقْصورة — das ى ohne Punkte, gesprochen wie langes ā: mus-tasch-fā. Genau der Fachbegriff, den du gelernt hast. Und im Plural wird daraus wieder ein echtes ي: مُسْتَشْفَيَاتٌ. Dasselbe Verhalten wie bei عَلَى → عَلَيْهِ.',
    'مُسْتَشْفًى ist ein ORT, und du hast schon einen: مَكْتَبٌ, das Büro — der Ort des Schreibens (ك ت ب). Genauso ist مُسْتَشْفًى der Ort des Heilung-Suchens (ش ف ي). Arabisch baut Orte aus der Wurzel, statt ein neues Wort zu erfinden: wer die Wurzel kennt, errät den Ort.'
  ],

  /* ===================== Kapitel 9 — Sprache, Stadt, Alltag ========= */

  /* فَاكِهَةٌ - Obst */
  '45875': [
    'Im Koran steht فَاكِهَة für die Früchte des Paradieses — ein Wort, das immer im Zusammenhang mit Belohnung fällt. ⚠️ Der Plural ist فَوَاكِهُ, mit einem و, das im Singular fehlt: fa-wā-kih. Dasselbe Muster wie نَافِذَةٌ → نَوَافِذُ, das du auch hast.',
    'Setz es über dein تُفَّاحٌ (Apfel): der Apfel ist die Sorte, das Obst der Oberbegriff. Dasselbe Verhältnis hast du zweimal in diesem Kapitel — عُصْفُورٌ (Spatz) steht unter طَائِرٌ (Vogel). Oberbegriff und Beispiel zusammen zu lernen ist leichter als jedes für sich.'
  ],

  /* عُصْفُورٌ - Spatz */
  '45876': [
    '⭐ Sūrat al-Fīl, die du auswendig kannst, endet mit deiner Wurzel: كَعَصْفٍ مَّأْكُولٍ (105:5) — „wie abgefressene Halme“. عَصْف sind die zerfressenen Blätter; dieselbe Wurzel ع ص ف trägt عَاصِفَة, den Sturm, und deinen عُصْفُور. Alles, was klein, leicht und weggeweht ist.',
    'Stell die drei Vögel deines Wortschatzes nebeneinander: دَجَاجَةٌ (Henne) und بَطَّةٌ (Ente) leben beim Menschen, der عُصْفُور fliegt frei. ⚠️ Und er ist das längste der drei Wörter — fünf Buchstaben, zwei lange Vokale: ʿuṣ-fūr. Sprich ihn gedehnt, dann sitzt er.'
  ],

  /* طَائِرٌ - Vogel */
  '45877': [
    'In derselben Sure steht das Wort selbst: وَأَرْسَلَ عَلَيْهِمْ طَيْرًا (105:3) — „und Er sandte gegen sie Vögel". طَيْر ist die Sammelform, طَائِر der einzelne Vogel. Wer al-Fīl spricht, hat zwei Vokabeln dieses Kapitels auf einmal: den Vogel und den Spatz.',
    'Muster فَاعِل — „der Fliegende", von der Wurzel ط ي ر (fliegen). Dieselbe Form wie جَالِسٌ (sitzend), وَاقِفٌ (stehend), شَارِعٌ (Straße), die du alle hast. ⚠️ Die Hamzah auf dem أ steht dort, weil ein schwacher Wurzelbuchstabe ي in der Mitte sitzt — dasselbe siehst du bei نَافِذَة nicht, weil deren Wurzel stark ist.'
  ],

  /* عَرَبِيَّةٌ - Arabisch */
  '45878': [
    'Die Endung ـِيَّة macht aus einem Namen eine Zugehörigkeit, und du hast drei Beispiele: عَرَبِيَّةٌ (arabisch), إِنْجِلِيزِيَّةٌ (englisch), ثَانَوِيَّةٌ (die zweite Stufe). Immer ein ي mit شَدَّة, dann eine تاء مَرْبُوطة. Wer das Muster hat, bildet jede weitere Sprache selbst.',
    'Zusammen mit لُغَةٌ (Sprache) ergibt es اللُّغَةُ الْعَرَبِيَّةُ — genau das, was du gerade lernst. ⚠️ Und es ist eine Wortgruppe mit نَعْت, keine إِضَافَة: BEIDE Wörter tragen اَلْ, und beide stehen im selben Fall. Bei einer إِضَافَة hätte nur das zweite den Artikel.'
  ],

  /* لُغَةٌ - Sprache */
  '45879': [
    'Merke es nie allein, sondern als Wortgruppe: اللُّغَةُ الْعَرَبِيَّةُ, die arabische Sprache. Beide Wörter hast du in diesem Kapitel — zusammen sind sie ein Ausdruck, den du täglich brauchst, einzeln zwei Karteikarten.',
    '⚠️ Das erste ل wird verschluckt, weil ل ein Sonnenbuchstabe ist: geschrieben اَللُّغَة, gesprochen al-lugha mit doppeltem l. Dasselbe hörst du bei اللَّبَن und اللهُ. Ein guter Ort, um die Sonnenbuchstaben-Regel an einem Wort zu prüfen, das du oft sagst.'
  ],

  /* سَهْلٌ - leicht */
  '45880': [
    'Das Gegenpaar arbeitet auch im Klang: „sahl" ist kurz und weich, „ṣaʿb" hart und stockend. Sprich beide hintereinander, dann trägt dich der Laut. ⚠️ Und pass auf die zweite Bedeutung auf: سَهْل heißt auch die Ebene, das flache Land — was eben ist, ist leicht zu gehen.',
    'Beide sind kurze Adjektive nach dem Muster فَعْل, nicht فَعِيل wie das halbe Kapitel 3. ⚠️ Ihre Plurale gehen trotzdem denselben Weg: سَهْلٌ → سُهُولٌ und صَعْبٌ → صِعَابٌ. Sprich alle vier, dann hörst du, dass die Plurale länger sind als die Singulare.'
  ],

  /* مُجْتَهِدٌ - fleißig */
  '45881': [
    '⭐ Die Wurzel ج ه د kennst du längst — aus جِهَاد (Anstrengung) und اِجْتِهَاد (das eigenständige Bemühen um ein Urteil). Der مُجْتَهِد ist wörtlich „der, der sich müht". Ein Wort, das im Glauben und im Klassenzimmer dasselbe meint.',
    'Muster مُفْتَعِل mit einem eingeschobenen ت — vergleiche مُجْتَهِد mit اِجْتِهَاد: derselbe Baustein. ⚠️ Nicht mit مُفَعِّل verwechseln (مُدَرِّس, مُؤَذِّن, مُمَرِّضَة), das eine شَدَّة hat statt eines ت. Zwei Muster, beide mit مُـ, beide „der, der etwas tut".'
  ],

  /* مَشْهُورٌ - berühmt */
  '45882': [
    'In Sūrat al-Qadr, die du auswendig kannst, steht die Wurzel: خَيْرٌ مِّنْ أَلْفِ شَهْرٍ (97:3) — „besser als tausend Monate". شَهْر ist der Monat, und ش ه ر ist dieselbe Wurzel wie in مَشْهُور: was in aller Munde ist, ist bekannt gemacht.',
    'Muster مَفْعُول, das PASSIVE Partizip: „bekannt GEMACHT". ⚠️ Vergleiche mit مُغْلَقٌ (geschlossen), das du hast — auch ein Passiv, aber nach dem Muster مُفْعَل. Zwei Wege zu derselben Idee; am Muster erkennst du, dass etwas mit dem Wort geschieht, nicht dass es selbst handelt.'
  ],

  /* إِنْجِلِيزِيَّةٌ - Englisch */
  '45883': [
    'Land und Sprache gehören zusammen: إِنْجِلْتَرَا (England) und إِنْجِلِيزِيَّةٌ (Englisch), beide hast du. Die Endung ـِيَّة macht aus dem Ort die Sprache — genau wie bei عَرَبِيَّةٌ. Zwei Karten, ein Gedanke.',
    'Sprich es in Silben, dann verliert es den Schrecken: in-ǧi-lī-ziy-ya. ⚠️ Das ي vor der Endung trägt eine شَدَّة und muss doppelt klingen. Dasselbe gilt für عَرَبِيَّة und ثَانَوِيَّة — bei allen drei liegt die Betonung auf dieser doppelten Silbe.'
  ],

  /* صَعْبٌ - schwierig */
  '45884': [
    '⚠️ Zwei schwere Laute in einem kurzen Wort: ص ist der dunkle s-Laut, ع der tiefe Kehllaut. Sprich es einmal übertrieben — ṣaʿb. Genau diese beiden Buchstaben machen das Wort schwierig, und das ist die Eselsbrücke.',
    'Gegenpaar mit سَهْلٌ, und beide beschreiben nicht nur Aufgaben: صَعْب ist auch das schwer Zugängliche, سَهْل die Ebene. Nimm dazu deinen eigenen Satzbau: اللُّغَةُ الْعَرَبِيَّةُ سَهْلَةٌ — mit ة, weil لُغَة weiblich ist. Ein Satz, an dem du das نَعْت gleich mitübst.'
  ],

  /* مَدِينَةٌ - Stadt */
  '45885': [
    '⭐ Dein ganzes Lehrbuch heißt danach: الْمَدِينَة, die Stadt des Propheten — und die Madina-Bücher sind nach ihr benannt. Ein Wort, das auf dem Umschlag steht, den du jeden Tag ansiehst.',
    '⭐ Du benutzt das Wort schon, ohne es zu merken: die Suren werden in مَكِّيَّة und مَدَنِيَّة eingeteilt — die aus Mekka und die aus Medina. مَدَنِيّ heißt „zur Stadt gehörig“, und daher kommt auch „zivil“ im Sinne von „städtisch“. Wer die Sureneinteilung kennt, kennt die Vokabel längst.'
  ],

  /* الْقَاهِرَةُ - Kairo */
  '45886': [
    '⭐ In Sūrat aḍ-Ḍuḥā, die du auswendig kannst, steht die Wurzel als Verb: فَلَا تَقْهَرْ (93:9) — „so unterjoche sie nicht", über die Waise. Dieselbe Wurzel ق ه ر trägt الْقَهَّار, einen der Namen Allahs, und den Namen der Stadt: الْقَاهِرَة, „die Bezwingerin".',
    '⚠️ Der Artikel gehört fest zum Namen. Genauso bei drei weiteren Ortsnamen, die du hast: الْكُوَيْتُ, الْعِرَاقُ, الْهِنْدُ. Man sagt nie قَاهِرَة allein — so wenig wie عِرَاق allein.'
  ],

  /* يَوْمٌ - Tag */
  '45887': [
    'Du sprichst es in jedem Gebet: مَٰلِكِ يَوْمِ ٱلدِّينِ (1:4) — „dem Herrscher am Tag des Gerichts“. Das ist zugleich eine إِضَافَة in einer إِضَافَة: مَالِكِ zu يَوْمِ, und يَوْمِ zu الدِّينِ. Deine Vokabel steht mitten in einem Satz, den du auswendig kannst.',
    '⭐ In den kurzen Suren, die du auswendig kannst, hörst du يَوْمَئِذٍ ständig — „an jenem Tag“. Es steckt in 99:4, 99:6 und 102:8, und es ist nichts anderes als dein Wort mit einem Anhängsel. Wer die Suren spricht, hat die Vokabel schon oft gesagt.'
  ],

  /* لِمَاذَا - warum */
  '45888': [
    'Zerlegen ist hier die ganze Eselsbrücke: لِـ („für") + مَاذَا („was") = „wofür?", also warum. Beide Teile kennst du — لِ aus deinen Regeln und مَا als eigene Vokabel. Ein zusammengesetztes Wort, das man nicht auswendig lernen muss, wenn man es einmal auseinandergenommen hat.',
    'Sortiere es zu den Fragewörtern, die du schon hast: مَا (was), أَيْنَ (wo), لِمَاذَا (warum) — dazu aus deinen Regeln مَنْ (wer), هَلْ und أَ (ja/nein). ⚠️ Alle außer هَلْ und أَ verlangen eine Antwort mit Inhalt, nicht mit ja oder nein.'
  ],

  /* كُوبٌ - Tasse / Becher */
  '45889': [
    'Bau den Tisch aus deinen Vokabeln: ein كُوب (Becher) mit شَاي oder قَهْوَة oder مَاء darin, dazu مِلْعَقَة (Löffel) und سُكَّر (Zucker). Sechs Wörter, eine Szene — und alle sechs hast du.',
    '⭐ Häng die Vokabel an eine Sunna, die du ohnehin befolgst: im Sitzen trinken, mit der rechten Hand, in drei Zügen. Jedes Mal, wenn du den Becher ansetzt, ist das die Gelegenheit, كُوب zu denken. Eine Vokabel, die dreimal am Tag von selbst abgefragt wird.'
  ],

  /* مَكْتَبَةٌ - Bibliothek */
  '45890': [
    '⭐ Drei Wörter, eine Wurzel ك ت ب, und du hast alle drei: كِتَابٌ (das Buch), مَكْتَبٌ (der Schreibtisch, der Ort des Schreibens), مَكْتَبَةٌ (die Bibliothek, der Ort der Bücher). Das مَـ macht den Ort, die تاء مَرْبُوطة macht daraus die Sammlung.',
    'مَكْتُوب — „es steht geschrieben“: so sagt man, wenn etwas kommen sollte, wie es kam. Dieselbe Wurzel ك ت ب: das Geschriebene heißt مَكْتُوب, der Ort der Bücher مَكْتَبَةٌ.'
  ],

  /* الْآنَ - jetzt */
  '45891': [
    'Das Madda-Alif آ ist die eigentliche Vokabel: es steht für zwei Alif hintereinander und wird lang gesprochen — al-ān. Dasselbe Zeichen steht mitten in الْقُرْآن, das du täglich schreibst und sprichst. Einmal bewusst ansehen, dann erkennst du es überall.',
    'الْآنَ hörst du nie ohne اَلْ. Es gibt kein blankes آن für „jetzt“ — das Wort kommt immer im Ganzen. Deshalb lohnt es sich, es als ein einziges Stück zu lernen: al-ān, nicht al + ān.'
  ],

  /* مُسْتَوْصَفٌ - Klinik */
  '45892': [
    'Zwei Wörter, ein Bauplan مُسْتَفْعَل, und beide hast du: مُسْتَشْفًى (Krankenhaus, wo man Heilung SUCHT) und مُسْتَوْصَف (Klinik, wo man eine Beschreibung SUCHT, also eine Verschreibung). Das سْتَـ in der Mitte heißt immer „nach etwas suchen“ — merk dir den Baustein, nicht die zwei Wörter.',
    'Die Wurzel و ص ف heißt beschreiben — daher وَصْف (die Beschreibung) und صِفَة (die Eigenschaft). In der Klinik beschreibt der Arzt, was fehlt, und schreibt danach das Mittel auf: der Ort ist nach dieser Handlung benannt.'
  ],

  /* مِرْوَحَةٌ - Ventilator */
  '45893': [
    'Werkzeug-مِـ, und du hast die ganze Reihe: مِفْتَاحٌ (Schlüssel), مِكْوَاةٌ (Bügeleisen), مِلْعَقَةٌ (Löffel), مِرْوَحَةٌ (Ventilator). Immer مِـ, dann die Wurzel, dann das Gerät. Wenn dir ein neues Ding mit مِـ begegnet, kennst du schon die halbe Bedeutung.',
    '⭐ Die Wurzel ر و ح trägt رِيح (Wind) und رُوح (Geist, Seele) — und in Sūrat al-Qadr steht وَٱلرُّوحُ (97:4), „und der Geist". Der Ventilator macht Wind aus derselben Wurzel, aus der der Geist kommt. Ein Bild, das größer ist als das Gerät.'
  ],

  /* الْكُوَيْتُ - Kuwait */
  '45894': [
    'Zwei Nachbarländer, beide mit Artikel: الْكُوَيْتُ und الْعِرَاقُ, die du beide hast. ⚠️ Bei beiden ist der erste Buchstabe ein Mondbuchstabe (ك und ع), deshalb hörst du das ل: al-Kuwait, al-ʿIrāq. Bei الصِّين dagegen verschwindet es.',
    'Der Name selbst ist eine Verkleinerung — „das kleine Fort". ⚠️ Für dich zählt vor allem die Schreibung: الْكُوَيْت hat ein و UND ein ي hintereinander, gesprochen „uway". Sprich es langsam: al-Ku-wayt.'
  ],

  /* ثَانَوِيَّةٌ - weiterführende Schule */
  '45895': [
    'Die Zahl steckt drin: ث ن ي ist die Wurzel von „zwei" — dieselbe wie in إِثْنَانِ, das du als eigene Vokabel hast. Die ثَانَوِيَّة ist die ZWEITE Stufe nach der مَدْرَسَة. Und ثَانِي heißt schlicht „der zweite".',
    'Wieder die Endung ـِيَّة, die du von عَرَبِيَّةٌ und إِنْجِلِيزِيَّةٌ kennst — sie macht aus einer Grundbedeutung eine Zugehörigkeit. ⚠️ Sprich die doppelte Silbe: thā-na-wiy-ya. Drei Wörter, ein Muster; wer eines kann, kann alle drei.'
  ],

  /* وَزِيرٌ - Minister */
  '45896': [
    'Zwei Chefs, ein Ausklang: der مُدِيرٌ (Direktor) leitet die Schule, der وَزِيرٌ ein ganzes Ministerium. Beide enden auf ـِيرٌ — den kleineren Chef hast du schon, häng den größeren daran.',
    'Muster فَعِيل wie كَبِيرٌ, قَرِيبٌ, سَرِيعٌ. ⚠️ Der Plural bricht auf zu وُزَرَاءُ — dasselbe Muster wie فَقِيرٌ → فُقَرَاءُ und غَنِيٌّ → أَغْنِيَاءُ, die du beide hast. Alle drei enden auf ـُ ohne Tanwīn.'
  ],

  /* حَادٌّ - scharf */
  '45897': [
    /* ⛔ Ersetzt am 30.09.2026: Elias hat den Vorschlag davor („Die شَدَّة ist der
       halbe Wortstamm …") in der App mit „Taugt nicht" abgelehnt — er stand in
       data/abgelehnt.json und trotzdem noch hier. Gefunden von
       pruefe-eselsbruecken.js, Abschnitt 8, im Lauf „neue Kapitel". */
    'Das Wort meint nicht nur Messer: ein scharfer Ton, ein spitzer Winkel (zāwiya ḥādda) und ein scharfer Blick heißen im Arabischen alle حَادٌّ. Merk es als „spitz, schneidend" — dann passt es überall dort, wo du es später wieder triffst.',
    'Von derselben Wurzel kommt حَدِيد (Eisen) und حَدّ, die Grenze. Was scharf ist, hat eine Kante. ⚠️ Und es passt zu deinem سِكِّينٌ (Messer): سِكِّينٌ حَادٌّ, ein scharfes Messer. Zwei Vokabeln, ein Satz.'
  ],

  /* إِنْدُونِيسِيَا - Indonesien */
  '45898': [
    'Sprich es in Silben, dann ist es leicht: in-dū-nī-si-yā. ⚠️ Kein Artikel, wie bei أَمْرِيكَا, أَلْمَانِيَا, إِنْجِلْتَرَا und سُوِيسْرَا — die fremden Namen tragen keinen. Merke die Länder in zwei Haufen: mit اَلْ und ohne.',
    'Ordne es zu den asiatischen Ländern, die du hast: الْيَابَانُ (Japan), الصِّينُ (China), الْهِنْدُ (Indien), الْفِلِيبِّينُ (Philippinen), إِنْدُونِيسِيَا. ⭐ Und merke dabei mit: Indonesien ist das Land mit den meisten Muslimen der Welt.'
  ],

  /* الْيَوْمُ - heute */
  '48402': [
    'Der Artikel macht den Unterschied: يَوْمٌ ist „ein Tag“, الْيَوْمُ ist „der Tag“ — und damit „heute“. Genau dieselbe Verschiebung gibt es im Deutschen bei „heute“ und „am Tage“. Zwei Vokabeln, die zusammengehören und einzeln nur halb so viel wert sind.',
    '⚠️ Als Zeitangabe wechselt die Endung auf ein Fatḥah: الْيَوْمَ statt الْيَوْمُ. Das ist kein Tippfehler — Zeitangaben stehen im Akkusativ. Dir muss das noch nicht erklärt sein; merk dir vorerst nur, dass die Endung wechselt, sobald das Wort sagt, WANN etwas ist.'
  ],

  /* ===================== Eigene Vokabeln ============================
     Elias' selbst angelegte Wörter: Zahlen, Grammatikbegriffe und ein paar
     Einzelstücke. ⚠️ Die Schreibungen stammen von IHM und werden hier nicht
     angefasst — auch dort nicht, wo sie fehlerhaft aussehen (أَلْمُهَنْدِسٌ
     mit أَلْ statt الْـ, مُضَافْ إِلَيْهِ mit Sukūn auf dem ف). Das gehört auf
     die Liste für ihn, nicht in eine stille Korrektur. */

  /* لَحْمٌ - Fleisch */
  '59e30a8a-e400-4380-8adf-89e811852a1d': [
    'Der Begriff aus dem Glauben trägt es: لَحْم حَلَال — das erlaubte Fleisch. Wer nach Halal-Fleisch fragt, sagt genau dein Wort. ⚠️ Und die Wurzel ل ح م steckt auch in لَحْمَة, dem Zusammenhalt: was zusammengewachsen ist. Fleisch und Verbundenheit aus einem Stamm.',
    'Setz es an den Tisch, den du schon hast: لَحْمٌ (Fleisch), تُفَّاحٌ (Apfel), فَاكِهَةٌ (Obst), لَبَنٌ (Milch), سُكَّرٌ (Zucker), مَاءٌ (Wasser). Sechs Wörter, eine Mahlzeit — und zu jedem hast du ein Adjektiv aus Kapitel 3.'
  ],

  /* لِ - für / gehört */
  '0f311405-7349-450c-885e-e3abefb6fbf3': [
    '⭐ Du sprichst es im zweiten Vers der Fātiḥa: ٱلْحَمْدُ لِلَّهِ (1:2) — „(alles) Lob gehört Allah". Das لِلَّهِ ist dein لِ + اللهُ, und genau daran siehst du die Regel: لِ + اَلْ verschmilzt zu لِلـ. Ein Vers, den du täglich sprichst, mit deiner Vokabel und ihrer Regel darin.',
    '⚠️ Vor einem Eigennamen wird NICHT verschmolzen: لِمُحَمَّدٍ, nicht لِلْمُحَمَّدٍ. Die Regel لِ + اَلْ = لِلـ gilt nur, wenn das Wort wirklich einen Artikel trägt. Und nach لِ steht immer Genitiv — es ist ein حَرْفُ الْجَرِّ, wie du selbst notiert hast.'
  ],

  /* أَيْضاً - auch / ebenfalls */
  '0e23a52d-e2f5-4a57-9082-58eb9f362d88': [
    'أَيْضاً trägt das Tanwīn ـاً, obwohl es kein Nomen ist, das man beugt — es ist erstarrt in dieser Form. Dieselbe Endung siehst du bei جِدًّا („sehr“) und شُكْرًا („danke“). Drei kleine Wörter mit demselben Schwanz; wer eines schreibt, schreibt alle drei richtig.',
    'Merke die Stellung mit: أَيْضاً steht meist ganz am Ende, dort wo auch الْيَوْمَ und الْآنَ landen. Drei Wörter, die um dieselbe Stelle konkurrieren — wer eines davon platzieren kann, kann alle drei.'
  ],

  /* اِسْمٌ مَجْرُورٌ - Nomen im Genitiv */
  '397cfa89-5bc0-4ce7-ae45-30fe8ea64fe2': [
    'Merke es NIE einzeln, sondern immer als Zweiergespann: erst der حَرْفُ الْجَرِّ, dann das اِسْمٌ مَجْرُورٌ. فِي الْبَيْتِ, مِنَ الْمَسْجِدِ, عَلَى الْمَكْتَبِ — dreimal dasselbe Muster mit deinen eigenen Vokabeln. Die Partikel zieht, das Nomen folgt.',
    'Das Anzeichen ist sichtbar: مَجْرُور heißt Kasra ـِ am Ende, oder zwei Kasra ـٍ beim unbestimmten Wort. ⚠️ Und drei Dinge lösen es aus, nicht nur eines: ein حَرْف جَرّ, eine إِضَافَة, oder eine ظَرْف wie تَحْتَ. Wer die drei Auslöser kennt, erkennt den Fall am Satz statt an der Endung.'
  ],

  /* أَلْمُهَنْدِسٌ - Ingenieur */
  '36e01b96-9367-4f09-acaf-31a82bdcf061': [
    '⚠️ Das Wort ist länger gebaut als die anderen Berufe: die Wurzel hat VIER Buchstaben, ه ن د س. Deshalb passt es nicht zu مُدَرِّس und مُؤَذِّن, die drei haben — dort steht eine شَدَّة, hier nicht. Sprich es in Silben: mu-han-dis.',
    'Die Berufe deiner Liste als Gruppe: مُدَرِّسٌ (Lehrer), مُدِيرٌ (Direktor), مُمَرِّضَةٌ (Krankenschwester), مُؤَذِّنٌ (Gebetsrufer), طَبِيبٌ (Arzt), تَاجِرٌ (Händler), فَلَّاحٌ (Bauer), وَزِيرٌ (Minister) — und der Ingenieur dazu. Alle fangen mit مُـ an oder folgen einem eigenen Berufsmuster.'
  ],

  /* الإِسْمُ - Nomen */
  '65699a81-0913-4e3c-9d5d-fa750d972779': [
    'Es ist eines von genau DREI Wörtern, die es im Arabischen überhaupt gibt: اِسْم (Nomen), فِعْل (Verb), حَرْف (Partikel). Alles, was kein Verb und keine Partikel ist, ist automatisch ein اِسْم — auch Adjektive und Zahlen. Drei Kästen, mehr braucht die Wortartenlehre nicht.',
    'Dasselbe Wort ist deine Vokabel „Name" aus Kapitel 5 — اِسْمٌ. Grammatik und Alltag fallen hier zusammen: ein Nomen ist der NAME einer Sache. Wer das einmal sieht, muss nur ein Wort lernen statt zwei.'
  ],

  /* يَا - Rufpartikel */
  '69179bbf-faa9-4b2a-859c-9e5f3d76b98c': [
    'Du hörst es in jeder Anrede: يَا أَخِي („o mein Bruder"), يَا اللهُ, يَا مُحَمَّدُ. Das يَا macht aus einem Namen einen Anruf — im Deutschen fällt es meist weg, im Arabischen steht es fast immer da.',
    '⚠️ Nach يَا verliert der Name sein Tanwīn: يَا مُحَمَّدُ, nicht يَا مُحَمَّدٌ. Das ist kein Zufall — die Rufform hat ihre eigene Endung. Merke fürs Erste nur: nach يَا wird es kürzer, nicht länger.',
    'Deine Dua für das Herz beginnt damit: يَا مُقَلِّبَ الْقُلُوبِ — „o Du, der die Herzen wendet“. Mit يَا rufst du jemanden an, hier Allah — wie das deutsche „o …“.'
  ],

  /* مُضَافْ إِلَيْهِ - Besitzer */
  'c73787a3-8f9c-4033-b1ff-5644f34995d3': [
    'Die Reihenfolge ist im Deutschen umgekehrt, und genau daran verrutscht es: كِتَابُ اللهِ heißt „das Buch Allahs" — das ERSTE Wort ist der Besitz, das ZWEITE der Besitzer. Im Deutschen steht der Besitzer hinten mit „-s" oder „von", im Arabischen ebenfalls hinten, aber im Genitiv.',
    'Woran du den مُضَاف إِلَيْهِ erkennst: er steht im Genitiv und darf einen Artikel tragen — الْمَسْجِدِ in بَابُ الْمَسْجِدِ. Der مُضَاف davor darf beides NICHT: kein اَلْ, kein Tanwīn. ⚠️ Zwei Wörter, zwei entgegengesetzte Regeln — deshalb immer als Paar prüfen.'
  ],

  /* إِثْنَانِ - Zwei */
  'd3cca272-90df-4963-a3dd-2653d009a77d': [
    'Die Endung ـَانِ ist der Dual — die eigene Form für GENAU ZWEI, die es im Deutschen nicht gibt. ⭐ Du hast sie schon gelesen: يَدَا أَبِي لَهَبٍ (111:1) sind genau zwei Hände. Wer إِثْنَانِ kann, erkennt die Zweizahl überall am ـَانِ.',
    'Dieselbe Wurzel ث ن ي steckt in ثَانَوِيَّةٌ (weiterführende Schule), das du als Vokabel hast — die ZWEITE Schulstufe. Und ثَانِي heißt „der zweite". Eine Wurzel, drei Wörter, und alle mit „zwei" im Kern.'
  ],

  /* صِفْرٌ - Null */
  'a540cdfa-cbaf-4d63-8250-b0b664d3b2b9': [
    'Das Wort bedeutet ursprünglich „leer" — und genau das ist die Null: die leere Stelle. Wer das Bild hat, braucht die Klanghilfe nicht mehr. ⚠️ Und sprich das ص als dunklen s-Laut, nicht als leichtes س: ṣifr.',
    'Nimm die Zahlen als Reihe statt einzeln — sprich sie einmal am Stück: صِفْر, وَاحِد, إِثْنَانِ, ثَلَاثَة, أَرْبَعَة, خَمْسَة, سِتَّة, سَبْعَة, ثَمَانِيَة, تِسْعَة, عَشَرَة. Elf Wörter, die du alle hast. Eine Reihe lernt sich als Melodie, einzelne Karten nicht.'
  ],

  /* حَرْفُ الْجَرِّ - Genitiv-Präposition */
  'c623f2fb-57a5-48b6-b176-55df461b2ada': [
    'Der Name erklärt sich selbst, wenn man ihn zerlegt: حَرْف heißt Partikel, und اَلْجَرّ kommt von مَجْرُور, dem Genitiv. Ein حَرْفُ الْجَرِّ ist also wörtlich „die Partikel des Ziehens" — sie zieht das folgende Nomen in den Genitiv. Merksatz deines Lehrers: der ḥarf al-jarr macht sein Nomen zu majrūr.',
    'Du hast fünf davon als eigene Vokabeln: مِنْ (von), إِلَى (zu), فِي (in), عَلَى (auf), لِ (für). ⚠️ تَحْتَ gehört NICHT dazu, auch wenn es genauso wirkt — dein Lehrer stellt das ausdrücklich klar; das ist eine ظَرْف. Fünf Partikeln und eine Ausnahme, die man kennen muss.'
  ],

  /* وَاحِدٌ - eins */
  '50296': [
    'Du sprichst die Wurzel in Sūrat al-Ikhlāṣ, die du auswendig kannst: قُلْ هُوَ ٱللَّهُ أَحَدٌ (112:1). أَحَد und وَاحِد kommen beide von و ح د — und daher auch تَوْحِيد, das Bekenntnis zur Einheit. Die Eins ist die Zahl, die im Glauben ganz oben steht.',
    'Muster فَاعِل wie جَالِسٌ, وَاقِفٌ, طَائِرٌ, شَارِعٌ — alle hast du. ⚠️ Und die Zahl verhält sich wie ein Adjektiv: sie steht HINTER dem Gezählten und richtet sich nach ihm — كِتَابٌ وَاحِدٌ, „ein Buch". Das ist bei den anderen Zahlen anders, deshalb hier merken.'
  ],

  /* ثَلَاثَةٌ - drei */
  '50297': [
    '⭐ Drei ist die Zahl der Wurzelbuchstaben — jedes arabische Wort, das du lernst, steht auf ثَلَاثَة Buchstaben. Wer die Drei sagt, sagt zugleich das Grundprinzip der Sprache. Ein Merkhaken, der bei jeder neuen Vokabel wieder auftaucht.',
    '⚠️ Achte auf die تاء مَرْبُوطة am Ende: ثَلَاثَةٌ hat sie, obwohl damit männliche Dinge gezählt werden. Das ist die berühmte Umkehrung bei den Zahlen 3 bis 10 — sie steht in deinem Lehrbuch als eigene Lektion. Fürs Erste nur merken: die Endung sieht weiblich aus und ist es nicht.'
  ],

  /* أَرْبَعَةٌ - vier */
  '50298': [
    '⭐ Drei deiner fünf Gebete haben vier Rakʿas: الظُّهْر, الْعَصْر und الْعِشَاء. Die Vier betest du also dreimal am Tag — nur الْفَجْر und الْمَغْرِب weichen davon ab. Wer أَرْبَعَةٌ hört, denkt an diese drei Gebete.',
    '⭐ الْخُلَفَاءُ الرَّاشِدُونَ, die rechtgeleiteten Kalifen, sind vier: Abū Bakr, ʿUmar, ʿUṯmān und ʿAlī. Vier Namen, die du ohnehin in einem Atemzug sagst — zähl sie an den Fingern ab, und beim vierten, ʿAlī, bist du bei أَرْبَعَةٌ.'
  ],

  /* خَمْسَةٌ - fünf */
  '50299': [
    '⭐ Die Fünf ist im Islam überall: الصَّلَوَاتُ الْخَمْسُ, die fünf Gebete, und أَرْكَانُ الْإِسْلَام, die fünf Säulen. Du zählst sie ohnehin jeden Tag — jetzt hast du das Wort dazu.',
    '⚠️ Verwechslungsgefahr im Klang mit خَمِيس (Donnerstag), das wörtlich „der fünfte" ist — der fünfte Tag der Woche, wenn man am Sonntag anfängt. Zahl und Wochentag aus derselben Wurzel: wer die Fünf hat, versteht auch den Donnerstag.'
  ],

  /* سِتَّةٌ - sechs */
  '50300': [
    '⭐ أَرْكَانُ الْإِيمَان, die Glaubensartikel, sind سِتَّة — sechs. Damit hast du die Zahl an einem Begriff, den du kennst, statt an einer Klanghilfe. Und die fünf Säulen daneben geben dir gleich die Fünf mit.',
    'Die شَدَّة auf dem ت ist Pflicht: sit-ta. ⚠️ Die Wurzel ist eigentlich س د س — daher سُدُس, das Sechstel, und سَادِس, „der sechste". Das د ist im gesprochenen Wort zum ت geworden; deshalb sieht die Zahl anders aus als ihre Verwandten.'
  ],

  /* سَبْعَةٌ - sieben */
  '50301': [
    '⭐ In Sūrat al-Mulk, die du auswendig kannst, steht die Zahl gleich im dritten Vers: خَلَقَ سَبْعَ سَمَٰوَٰتٍ (67:3) — „Der sieben Himmel erschaffen hat". Deine Zahl und deine Vokabel سَمَاءٌ in einem Halbvers, den du sprichst.',
    '⚠️ Beachte die Form: im Vers steht سَبْعَ ohne تاء مَرْبُوطة, in deiner Vokabel سَبْعَةٌ mit. Beides ist richtig — die Endung richtet sich nach dem, was gezählt wird. سَمَاوَات ist weiblich, deshalb fällt das ة weg. Genau die Umkehrung, die dein Lehrbuch in einer eigenen Lektion behandelt.'
  ],

  /* ثَمَانِيَةٌ - acht */
  '50302': [
    'Die Wurzel ث م ن trägt ثُمُن, das Achtel, und ثَمِين, „wertvoll". ⚠️ Und sie ist die einzige der kleinen Zahlen mit einem langen ā in der Mitte: tha-mā-ni-ya, vier Silben. Die längste Zahl der Reihe — das allein macht sie unverwechselbar.',
    'Merke sie im Paar mit سَبْعَة: sieben und acht liegen im Zählen nebeneinander und klingen völlig verschieden — sab-ʿa gegen tha-mā-ni-ya. Wer beide hintereinander spricht, verwechselt sie nicht mehr.'
  ],

  /* تِسْعَةٌ - neun */
  '50303': [
    'Kurz vor der Zehn und ihr im Bau sehr ähnlich: تِسْعَة und عَشَرَة teilen sich das ع. ⚠️ Sprich beide hintereinander — tis-ʿa, ʿa-scha-ra. Beim einen steht das ع in der Mitte, beim anderen am Anfang.',
    'Die Zahl begegnet dir in تَاسِع, „der neunte", und in تِسْعِين, „neunzig". Dieselbe Bildung wie bei den anderen: aus der Grundzahl wird mit dem Muster فَاعِل die Ordnungszahl. ⭐ Vergleiche mit وَاحِد, das selbst schon diesem Muster folgt.'
  ],

  /* عَشَرَةٌ - zehn */
  '50304': [
    '⭐ Die Wurzel ع ش ر kennst du aus dem Kalender: عَاشُورَاء ist der ZEHNTE Tag des Muḥarram, und die ersten zehn Tage von Dhū l-Ḥiddscha heißen الْعَشْر. Dazu عُشْر, das Zehntel. Die Zehn steht im Glaubensjahr an mehreren Stellen.',
    'Sie ist die Grenze der kleinen Zahlen: ab elf ändert sich der Bau vollständig. ⚠️ Bis dahin gilt die Umkehrung mit der تاء مَرْبُوطة, die du bei ثَلَاثَة bis عَشَرَة siehst — zehn Zahlen, eine Regel, und du hast alle zehn als Vokabel.'
  ],

  /* ===================== Die Fachbegriffe aus dem Unterricht =========
     Zu data/fachbegriffe.js (17.08.2026). Der erste Vorschlag steht dort im
     Feld `mnemo`; hier stehen die zwei Alternativen dazu. Alle Aussagen sind
     aus seinen eigenen 73 Regeln in grammar-data.js belegt. */

  /* مُضَاف - der Besitz, erstes Wort */
  'gram-mudaf': [
    'So erkennst du ihn beim Lesen, ohne die Regel aufzusagen: ein Nomen OHNE Tanwīn, direkt gefolgt von einem zweiten Nomen — das ist eine إِضَافَة, und das erste ist der مُضَاف. Sieh dir بَابُ الْمَسْجِدِ an: بَابُ hat kein Tanwīn, obwohl es unbestimmt aussieht. Genau das ist das Zeichen.',
    '⚠️ Der مُضَاف kann jeden Fall annehmen — er bekommt ihn aus dem Satz, nicht aus der Verbindung: كِتَابُ اللهِ im Grundfall, aber عَلَى مَكْتَبِ الْمُدَرِّسِ mit Kasra nach dem حَرْف جَرّ. Nur اَلْ und Tanwīn sind ihm verboten; die Endung selbst ist frei.'
  ],

  /* مَجْرُور - Genitiv */
  'gram-majrur': [
    'Drei Dinge lösen den Genitiv aus, und nur drei — merke sie als Liste, dann erkennst du den Fall am SATZ statt an der Endung: (1) ein حَرْفُ الْجَرِّ davor, (2) eine إِضَافَة, (3) eine ظَرْف wie تَحْتَ. Alle drei hast du als eigene Fachbegriffe.',
    'Das Anzeichen ist sichtbar und leicht zu prüfen: Kasra ـِ beim bestimmten Wort, zwei Kasra ـٍ beim unbestimmten. فِي الْبَيْتِ gegen فِي بَيْتٍ. ⚠️ Es gibt Wörter, die stattdessen ein Fatḥah bekommen — die begegnen dir später als eigene Regel; wundere dich vorerst nicht darüber.'
  ],

  /* مَرْفُوع - Nominativ */
  'gram-marfu': [
    'Das Anzeichen: Ḍammah ـُ beim bestimmten Wort, zwei Ḍammah ـٌ beim unbestimmten. اَلْبَيْتُ gegen بَيْتٌ. ⚠️ Und die Probe dazu lautet „wer oder was?“ — was diese Frage beantwortet, steht im مَرْفُوع.',
    'Der Name sagt, was passiert: رَفْع heißt „heben“. Der Grundfall ist der gehobene — die Ḍammah ist der Vokal, der oben steht. Dieselbe Wurzel ر ف ع steckt in الرَّفِيع (der Erhabene). Drei Fälle, drei Bewegungen: heben (رَفْع), ziehen (جَرّ), aufstellen (نَصْب).'
  ],

  /* نَعْت - Adjektiv */
  'gram-nat': [
    'Vier Bedingungen, und du prüfst sie an einem Beispiel schneller als du sie aufzählst: بِنْتٌ صَغِيرَةٌ. Geschlecht (beide weiblich), Bestimmtheit (beide unbestimmt), Fall (beide Ḍammah), Zahl (beide Einzahl). Stimmt eines nicht, ist es kein نَعْت.',
    '⚠️ Genau hier entscheidet sich, ob ein SATZ dasteht oder nur eine Wortgruppe: اَلْبَيْتُ جَمِيلٌ heißt „das Haus ist schön" — eine Aussage. اَلْبَيْتُ الْجَمِيلُ heißt nur „das schöne Haus" — kein Satz, nur eine Benennung. Der Unterschied ist ein einziges اَلْ.'
  ],

  /* إِضَافَة - Genitivverbindung */
  'gram-idafa': [
    '⚠️ Das zweite Glied darf KEIN Adjektiv sein — nur ein Nomen. كِتَابُ اللهِ geht, كِتَابُ الْجَمِيلِ als „das schöne Buch" nicht. Wer ein Adjektiv anhängen will, braucht ein نَعْت, keine إِضَافَة. Zwei Regeln, die gleich aussehen und Verschiedenes tun.',
    'Die Verbindung lässt sich verketten: بَابُ بَيْتِ الْمُدَرِّسِ — „die Tür des Hauses des Lehrers". Das mittlere Wort ist gleichzeitig مُضَاف إِلَيْهِ zum ersten und مُضَاف zum letzten. ⚠️ Nur das LETZTE Glied darf اَلْ tragen; alle davor stehen nackt.'
  ],

  /* ظَرْف - Zeit-/Ortsangabe */
  'gram-zarf': [
    'Du hast schon zwei davon als Vokabeln: تَحْتَ (unter) und die Ortsangaben aus deinen Regeln أَمَامَ (vor) und خَلْفَ (hinter). Alle drei setzen das folgende Nomen in den Genitiv — تَحْتَ الْمَكْتَبِ, أَمَامَ الْمَسْجِدِ, خَلْفَ الْمَدْرَسَةِ.',
    '⚠️ Der Punkt, den dein Lehrer ausdrücklich betont: تَحْتَ zählt NICHT zu den حُرُوف الْجَرّ, obwohl es genauso wirkt. Es ist eine eigene Kategorie. Merke es als Ausnahme, sonst zählst du beim Aufsagen der Genitivpartikeln eine zu viel.'
  ],

  /* شَكْل - Vokalzeichen */
  'gram-schakl': [
    'Fünf Stück, und du kennst sie alle vom Sehen: فَتْحة (der Strich oben, a), كَسْرة (der Strich unten, i), ضَمّة (das Häkchen oben, u), سُكون (der kleine Kreis, kein Vokal), شَدّة (die Verdopplung). Zähl sie einmal an einem Wort ab, das du kennst — مُدَرِّسٌ hat vier davon.',
    '⚠️ Einzahl und Gesamtheit heißen verschieden: EIN Zeichen ist ein شَكْل, ALLE zusammen heißen تَشْكيل. Wenn jemand sagt „schreib es mit Taschkīl", meint er die vollständige Vokalisierung — nicht ein einzelnes Zeichen.'
  ],

  /* اِسْمُ الْإِشَارَة - Hinweiswort */
  'gram-ismul-isara': [
    'Vier Stück, geordnet nach zwei Fragen — nah oder fern, männlich oder weiblich: هَذَا (nah, m), هَذِهِ (nah, w), ذَلِكَ (fern, m), تِلْكَ (fern, w). ⚠️ Das كَ in ذَلِكَ und تِلْكَ ist der Zeigefinger in die Ferne, genau wie in هُنَاكَ, das du als Vokabel hast.',
    '⚠️ Ein اِسْمُ الْإِشَارَة plus Nomen ergibt noch KEINEN Satz, sobald das Nomen ein اَلْ trägt: هَذَا بَيْتٌ ist „dies ist ein Haus" — eine Aussage. هَذَا الْبَيْتُ ist nur „dieses Haus" — kein Satz. Derselbe Unterschied wie beim نَعْت, und er hängt wieder an einem einzigen اَلْ.'
  ],

  /* تاء مَرْبُوطة - weibliche Endung */
  'gram-ta-marbuta': [
    '⚠️ Der Umkehrschluss stimmt NICHT: ein ة bedeutet weiblich, aber weiblich bedeutet nicht immer ة. Drei deiner Vokabeln beweisen es — بِنْتٌ (Tochter), أُخْتٌ (Schwester) und سُوقٌ (Markt) sind weiblich und tragen keines. Dein Lehrer nennt sie مؤنث بلا تاء.',
    'Sie kann noch mehr als „weiblich": bei Tieren und Sachen trennt sie das EINZELNE Stück von der Menge — بَقَرٌ ist das Rindvieh, بَقَرَةٌ die eine Kuh; دَجَاجٌ ist Hühnerfleisch, دَجَاجَةٌ die eine Henne. ⚠️ Und nicht jedes Wort lässt sich damit weiblich machen; das geht nur, wo es ein Gegenstück gibt.'
  ],

  /* ===================== Kapitel 10 und 11 (Buchabzug) ==============
     ⭐ Diese fünf sind KEINE Vorratsarbeit für später: Kapitel 10 und 11 sind
     seit dem 17.08.2026 freigeschaltet, die Wörter stehen also schon in seiner
     Kartei. Gefunden hat sie `pruefe-eselsbruecken.js` Abschnitt 6 — der Punkt,
     der den Dauerauftrag „auch die nachfolgenden Kapitel" maschinell wach hält.
     ⚠️ Für keines der fünf gibt es eine Koranstelle in seinem auswendigen
     Bereich; die einzige Kandidatin (93:5 für ف ت ي) ist فَتَرْضَىٰ und gehört
     zur Wurzel ر ض ي. Also Begriff und Muster statt Vers. */

  /* زَمِيلٌ - Kollege / Mitschüler */
  '45899': [
    'Der Plural lohnt sich, weil du das Muster schon dreimal hast: زَمِيلٌ → زُمَلَاءُ, wie فَقِيرٌ → فُقَرَاءُ, غَنِيٌّ → أَغْنِيَاءُ und وَزِيرٌ → وُزَرَاءُ. ⚠️ Alle vier enden auf ـُ **ohne Tanwīn** — das ist kein Tippfehler, sondern eine eigene Wortsorte.',
    '⚠️ Ein زَمِيل ist an einen ORT gebunden, nicht an Freundschaft: der, der in derselben مَدْرَسَة, derselben جَامِعَة oder am selben مَكْتَب sitzt. Alle drei Orte hast du als Vokabel. Wer den Ort mitdenkt, trifft die Bedeutung genauer als mit „Freund".'
  ],

  /* زَوْجَةٌ - Ehefrau */
  '45900': [
    '⭐ Die Wurzel ز و ج heißt „Paar" — deshalb heißen die Frauen des Propheten أَزْوَاجُ النَّبِيِّ, und sie tragen den Titel أُمَّهَاتُ الْمُؤْمِنِينَ, „Mütter der Gläubigen". Das أُمَّهَات darin ist der Plural von أُمّ, den du als Vokabel hast. Ein Begriff, zwei bekannte Wörter.',
    'Die تاء مَرْبُوطة macht aus dem Mann die Frau, und du hast das Muster schon: مُدَرِّسٌ → مُدَرِّسَةٌ, مُمَرِّضٌ → مُمَرِّضَةٌ. Und genau dieses ة steht auch am Ende von زَوْجَةٌ. ⚠️ Merke aber: das ة ist hier eine echte Geschlechtsendung — bei بَقَرَة oder بَطَّة trennt dasselbe Zeichen nur das Einzeltier von der Art.'
  ],

  /* طِفْلٌ - Kind */
  '45901': [
    '⭐ Die Wurzel ط ف ل trägt das Kleine und Zarte — davon kommt auch طُفُولَة, die Kindheit. Ein Wort für den Menschen, eines für den Lebensabschnitt, dieselben drei Buchstaben. ⚠️ Nicht mit ط ب ب von طَبِيبٌ verwechseln, das du auch hast: dort steht ب an zweiter Stelle, hier ف.',
    'Setz es in die Familie, die du schon vollständig hast: أَبٌ, أُمٌّ, اِبْنٌ, بِنْتٌ, أَخٌ, أُخْتٌ, عَمٌّ, خَالٌ. Alle acht sagen, WER jemand ist; طِفْلٌ sagt nur, WIE ALT — und lässt das Geschlecht offen. ⚠️ Achte auf das ط: der satte, dunkle t-Laut, nicht das leichte ت aus بِنْتٌ.'
  ],

  /* فَتًى - junger Mann */
  '45902': [
    'Dieselben Buchstaben ف ت ي trägt die فَتْوَى, das Rechtsgutachten — ein Wort, das auch im Deutschen bekannt ist. Mit dem jungen Mann hat es inhaltlich nichts zu tun; als Klanghaken hält es: fa-tan, fat-wā.',
    '⚠️ Am Ende steht eine أَلِف مَقْصورة — das ى ohne Punkte, gesprochen wie ein kurzes a mit Tanwīn: fa-tan. Genau der Fachbegriff, den du gelernt hast, und dasselbe Wortende wie bei مُسْتَشْفًى. Die weibliche Form dazu lernst du im nächsten Kapitel — dort wird aus dem ى ein echtes ت.'
  ],

  /* أَحَبَّ - lieben */
  '45903': [
    '⭐ Die Wurzel ح ب ب trägt Wörter, die du täglich hörst: مَحَبَّة (Liebe), حَبِيب (der Geliebte) — und der Prophet ﷺ heißt الْحَبِيب. Dazu der Anfang eines bekannten Hadith: أَحَبُّ الْأَعْمَالِ إِلَى اللهِ, „die beliebtesten Taten bei Allah". Ein Stamm, vier Anläufe, ihn zu behalten.',
    '⚠️ Das ist ein VERB und verhält sich anders als deine übrigen Wörter: أَحَبَّ heißt „er liebte", die Grundform steht also schon in der Vergangenheit und in der dritten Person. Das „er" steckt im Wort — genau wie bei خَرَجَ und ذَهَبَ aus deinen Regeln. Und die شَدَّة auf dem بّ zeigt die beiden ب der Wurzel.'
  ],

  /* أَلِف مَقْصورة - das ى am Wortende */
  'gram-alif-maqsura': [
    'Du hast vier Wörter damit: عَلَى (auf), إِلَى (zu), مُسْتَشْفًى (Krankenhaus) und den Plural مَرْضَى (Kranke). ⚠️ Alle vier enden auf ein langes ā, obwohl dort ein ى steht. Sprich sie hintereinander, dann trennt sich das Schriftbild vom Klang.',
    '⚠️ Sobald etwas angehängt wird, verwandelt sich das ى in ein echtes ي: عَلَى → عَلَيْهِ, إِلَى → إِلَيْهِ, مُسْتَشْفًى → مُسْتَشْفَيَاتٌ. Daran erkennst du, dass es nie ein bloßes Alif war — der Buchstabe darunter ist ein ي, das nur allein am Wortende seine Punkte verliert.'
  ],

  /* ══════ Kapitel 12 ══════ */

  /* عَمَّةٌ - Tante väterlicherseits */
  '45904': [
    '⭐ Der Prophet ﷺ hatte berühmte أَعْمَام — حَمْزَة und الْعَبَّاس — und ihre Schwester صَفِيَّة بِنْت عَبْد الْمُطَّلِب war seine عَمَّة, die Mutter von الزُّبَيْر. Die Namen kennst du; das Verwandtschaftswort steckt zwischen ihnen.',
    'Der Ausdruck, den du am häufigsten hören wirst, ist ابْنُ الْعَمِّ und بِنْتُ الْعَمِّ — Cousin und Cousine von Vaters Seite. Das عَمّ sitzt mitten im Ausdruck, und mit ـة wird die Schwester des Vaters selbst daraus.'
  ],

  /* خَالَةٌ - Tante mütterlicherseits */
  '45905': [
    '⭐ Ein Hadith trägt das Wort und seine Bedeutung zugleich: الْخَالَةُ بِمَنْزِلَةِ الْأُمِّ — „die Tante mütterlicherseits steht an der Stelle der Mutter" (Buḫārī). Wer den Satz einmal gehört hat, weiß auch, welche Seite gemeint ist.',
    'Sprich die beiden Tanten laut nebeneinander: ʿam-ma gegen ḫā-la. Die eine hat eine شَدَّة und ist kurz und hart, die andere ein langes ـَا und fließt. Der Klang trennt sie zuverlässiger als die Bedeutung.'
  ],

  /* شَجَرَةٌ - Baum */
  '45906': [
    '⭐ Zwei Bäume kennst du beim Namen: سِدْرَةُ الْمُنْتَهَىٰ, der Lotusbaum an der äußersten Grenze, und شَجَرَةُ الزَّقُّومِ, der Baum der Höllenspeise. Beide Male steht dasselbe schlichte Wort für „Baum" davor.',
    '⭐ Der Treueid von al-Ḥudaybiya heißt بَيْعَةُ الرِّضْوَانِ — geleistet unter einem Baum. Und in einem Hadith vergleicht der Prophet ﷺ den Muslim mit einer شَجَرَة, deren Blätter nicht abfallen: der Dattelpalme (Buḫārī).'
  ],

  /* سُورِيَا - Syrien */
  '45907': [
    '⭐ Dasselbe Land heißt im Arabischen auch الشَّام — das Gebiet, für das der Prophet ﷺ ausdrücklich um Segen bat: اللَّهُمَّ بَارِكْ لَنَا — „O Allah, segne uns“ — فِي شَامِنَا. دِمَشْق mit der Umayyaden-Moschee liegt dort.',
    '⚠️ Verwechslungsfalle: سُورِيَا hat mit سُورَة nichts zu tun. Ländernamen sind entlehnt und haben gar keine arabische Wurzel — die Angabe س و ر ist nur eine Hilfszeile in der Datenbank. Hier trägt allein der Klang.'
  ],

  /* مَدْرَسَةٌ مُتَوَسِّطَةٌ - Mittelschule */
  '45908': [
    '⭐ Dasselbe Wort steckt im Namen des Mittelmeers: الْبَحْرُ الْأَبْيَضُ الْمُتَوَسِّطُ — das „mittlere" Meer zwischen den Kontinenten. Und die صَلَاةٌ وُسْطَىٰ, das mittlere Gebet, trägt dieselbe Wurzel و س ط.',
    'Achte auf das ـة am Ende von مُتَوَسِّطَةٌ: es steht dort nur, weil مَدْرَسَةٌ weiblich ist. Genau deine Regel zur Übereinstimmung — das Adjektiv richtet sich nach dem Nomen. Bei einem männlichen Wort hieße es مُتَوَسِّطٌ.'
  ],

  /* مُفَتِّشٌ - Inspektor */
  '45909': [
    'Das Wort für „Durchsuchung" heißt تَفْتِيشٌ und steht an jedem Sicherheitsschalter eines arabischen Flughafens. Der مُفَتِّشٌ ist der Mann, der das tut — Wurzel und Beruf hängen unmittelbar zusammen.',
    '⚠️ Ein einziger Buchstabe trennt zwei Welten: ف ت ح ist öffnen und trägt مِفْتَاحٌ und الْفَاتِحَة, die du beide kennst. ف ت ش mit ش ist durchsuchen. Wer das ش überliest, macht aus dem Inspektor einen Schlüssel.'
  ],

  /* فَتَاةٌ - junge Frau */
  '45910': [
    '⚠️ Hier wird sichtbar, was in فَتًى versteckt lag: das ى am Ende war nie ein bloßes Alif. Sobald ـة angehängt wird, tritt ein langes ـَا hervor — fa-tan wird zu fa-tāh. Genau der Vorgang, den deine Regel zur أَلِف مَقْصورة beschreibt.',
    'Vier Paare gehen alle gleich: عَمٌّ/عَمَّةٌ, خَالٌ/خَالَةٌ, زَوْجٌ/زَوْجَةٌ (von diesem Paar hast du bisher nur die Frau, der Mann kommt in Kapitel 13) und فَتًى/فَتَاةٌ. Sprich sie als Paare statt als acht einzelne Wörter — dann lernst du sie in vier Portionen.'
  ],

  /* مَالِيزِيَا - Malaysia */
  '45911': [
    'Neben إِنْدُونِيسِيَا aus Kapitel 9 das zweite südostasiatische Land in deiner Liste, und wie dieses mit muslimischer Mehrheit. Beide enden auf ـِيَا, beide sind reine Lautschriften.',
    '⚠️ Vier Silben, und die erste ist schon lang: mā-lī-zi-yā. Das ـَا direkt nach dem م wird gern verschluckt; wer „Maliziya" liest, schreibt es hinterher auch so. Dehne die erste Silbe bewusst.'
  ],

  /* مَمْلَكَةٌ - Königreich */
  '45912': [
    '⭐ Die Wurzel م ل ك sprichst du in jedem Gebet und in jedem Schutzgebet: مَالِكِ يَوْمِ الدِّينِ (1:4) und مَلِكِ النَّاسِ (114:2). Der مَلِك ist der König — die مَمْلَكَة ist das Gebiet, über das er herrscht.',
    '⭐ Und du kennst das Wort aus dem Namen eines Landes: الْمَمْلَكَةُ الْعَرَبِيَّةُ السُّعُودِيَّةُ, das Königreich Saudi-Arabien. Es steht ganz vorn, noch vor der Herkunftsangabe.'
  ],

  /* ══════ Kapitel 13 ══════ */

  /* ضَيْفٌ - Gast */
  '45913': [
    '⭐ Ein Hadith, der das Wort trägt: مَنْ كَانَ يُؤْمِنُ بِاللَّهِ — „Wer an Allah glaubt“ — وَالْيَوْمِ الْآخِرِ — „und an den Jüngsten Tag“ — فَلْيُكْرِمْ ضَيْفَهُ — „der ehre seinen Gast" (Buḫārī und Muslim). إِكْرَامُ الضَّيْفِ ist daraus ein feststehender Begriff geworden.',
    '⭐ Wie lange ist man Gast? Der Prophet ﷺ sagte: الضِّيَافَةُ ثَلَاثَةُ أَيَّامٍ — „die Bewirtung dauert drei Tage“ (Buḫārī). ضِيَافَة, die Bewirtung, kommt von derselben Wurzel wie ضَيْف.'
  ],

  /* حَقْلٌ - Feld */
  '45914': [
    'Im Plural begegnet dir das Wort in den Nachrichten: حُقُولُ النِّفْطِ, die Ölfelder. Dieselbe Vokabel, nur größer gedacht — aus dem bestellten Acker wird das Fördergebiet.',
    'Der Bau ist derselbe wie bei بَيْتٌ und عَيْنٌ aus deinen ersten Kapiteln: Fatḥa, dann Sukūn, dann die Endung — ḥaq-l, bay-t, ʿay-n. Ein einsilbiges Wort mit ruhendem Mittelbuchstaben; der Plural dehnt sich dann auf حُقُولٌ.'
  ],

  /* النَّاسُ - die Leute */
  '45915': [
    '⭐ In der letzten Sure steht das Wort fünfmal, in sechs Versen: بِرَبِّ النَّاسِ · مَلِكِ النَّاسِ · إِلَٰهِ النَّاسِ · فِي صُدُورِ النَّاسِ · وَالنَّاسِ. Du sprichst es jedes Mal, wenn du Zuflucht suchst.',
    '⚠️ النَّاس ist ein Sammelwort: die Form ist Einzahl, gemeint sind alle. Deshalb siehst du es fast immer mit اَلْ und nie mit Tanwīn — ein einzelner „Mensch" heißt رَجُلٌ oder إِنْسَانٌ, nicht نَاس.'
  ],

  /* مَطْعَمٌ - Restaurant */
  '45916': [
    '⭐ Die Wurzel ط ع م steht zweimal in deinem auswendigen Bereich: الَّذِي أَطْعَمَهُم مِّن جُوعٍ (106:4) und طَعَامِ الْمِسْكِينِ (107:3). Der مَطْعَم ist genau der Ort, an dem das geschieht.',
    'Halte die beiden Wörter auseinander: طَعَامٌ ist das Essen selbst, مَطْعَمٌ der Ort dafür. Das مَـ macht den Unterschied — dieselbe Verwandlung wie bei مَطْبَخٌ (Küche) und مَكْتَبَةٌ (Bibliothek), die du beide hast.'
  ],

  /* شَيْخٌ - alter Mann / Gelehrter */
  '45917': [
    '⭐ Im Wissen ist der شَيْخ der Lehrer, von dem man überliefert; شَيْخُ الْإِسْلَامِ ist ein Ehrentitel. Das Wort meint beides zugleich — alt an Jahren und alt im Wissen —, und beide Bedeutungen stammen aus derselben Vorstellung.',
    'Sein Gegenstück im Buch ist فَتًى, der junge Mann aus Kapitel 10. Das Alterspaar lohnt sich zusammen: fa-tan gegen šay-ḫ. Plural شُيُوخٌ, daneben gebräuchlich مَشَايِخُ.'
  ],

  /* أُسْتَاذَةٌ - Professorin */
  '45918': [
    '⚠️ Dieses Wort ist aus dem Persischen entlehnt und passt in kein arabisches Wurzelmuster — die Angabe أ س ت ذ ist nur eine Hilfszeile. Bei Lehnwörtern trägt der Klang, nicht die Ableitung: us-tā-ḏa.',
    '⭐ Das Wort ist eine Anrede, kein bloßer Beruf: Wer bei jemandem lernt, spricht ihn mit „Ustādh“ an, eine Frau mit „Ustādha“ — und genau das ist أُسْتَاذَةٌ. Das Buch übersetzt „Professorin“; Bayna Yadayk 1 gibt die männliche Form أُسْتَاذٌ (Kapitel 11) schlicht mit „Lehrer“ wieder. Denk also an die Frau, bei der man lernt und die man so anspricht.'
  ],

  /* امْرَأَةٌ - Frau */
  '45919': [
    '⭐ Belegt in al-Masad, die du auswendig kannst: وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ — „und seine Frau, die Brennholzträgerin" (111:4). Dort steht das Wort schon mit Anhang: امْرَأَتُهُ, „seine Frau".',
    '⚠️ Das Alif am Anfang ist ein Hilfsalif und verschwindet mit dem Artikel: امْرَأَةٌ allein, aber الْمَرْأَةُ mit اَلْ. Wer das nicht weiß, sucht die bestimmte Form vergeblich unter dem ا — sie steht unter dem م.'
  ],

  /* زَوْجٌ - Ehemann */
  '45920': [
    '⭐ Die Wurzel trägt das Wort für die Ehe selbst: الزَّوَاج, und der Ehevertrag heißt عَقْدُ الزَّوَاجِ. Wer heiratet, wird zum زَوْج — Wort und Lebensereignis hängen unmittelbar zusammen.',
    '⚠️ زَوْجٌ heißt eigentlich „einer von einem Paar", nicht „Mann". Deshalb konnte es klassisch beide Seiten meinen. Heute gilt die einfache Regel: ohne ـة er, mit ـة sie — زَوْجٌ und زَوْجَةٌ, die du aus Kapitel 10 schon hast.'
  ],

  /* ══════ Kapitel 14 ══════ */

  /* دُسْتُورٌ - Verfassung */
  '45921': [
    'Aus demselben Kapitel kommt مَحْكَمَةٌ dazu — und beide Wörter treffen sich in einem festen Begriff: الْمَحْكَمَةُ الدُّسْتُورِيَّةُ, das Verfassungsgericht. Zwei neue Vokabeln, ein Ausdruck.',
    'Der Plural دَسَاتِيرُ folgt derselben Form wie فَنَادِقُ von فُنْدُقٌ aus Kapitel 16: vier Wurzelbuchstaben, langes ـِيـ vor dem Ende, und kein Tanwīn. Merk dir die beiden Fremdwörter als Paar, dann stimmt auch der Plural.'
  ],

  /* قِبْلَةٌ - Gebetsrichtung */
  '45922': [
    '⭐ Die Wurzel ق ب ل meint das Zuwenden, und du kennst sie aus mehreren Wörtern: اِسْتَقْبَلَ (empfangen, sich jemandem zuwenden) und مُسْتَقْبَل (Zukunft — das, was auf einen zukommt). Die قِبْلَة ist die Richtung, der man sich zuwendet.',
    '⭐ Der Begriff تَحْوِيلُ الْقِبْلَةِ steht für ein bekanntes Ereignis: die Wende von Jerusalem zur كَعْبَة, die du aus Kapitel 5 hast. Wer das Ereignis kennt, hat auch das Wort.'
  ],

  /* مَحْكَمَةٌ - Gericht */
  '45923': [
    '⭐ Die Wurzel ح ك م trägt zwei der schönen Namen: الْحَكِيمُ (der Allweise) und الْحَكَمُ (der Richtende). Ein Urteil heißt حُكْمٌ — und die مَحْكَمَة ist der Ort, an dem eines gefällt wird.',
    'Der Plural مَحَاكِمُ steht ohne Tanwīn, genau wie مَمَالِكُ von مَمْلَكَةٌ aus Kapitel 12. Beide Wörter beginnen mit مَـ, beide bilden denselben Plural, beide verlieren dabei das Tanwīn. Ein Muster für zwei Vokabeln.'
  ],

  /* حَفِيدٌ - Enkel */
  '45924': [
    '⭐ Die berühmtesten أَحْفَاد der islamischen Geschichte sind الْحَسَن und الْحُسَيْن, die Enkel des Propheten ﷺ über فَاطِمَة. Wenn du an die beiden denkst, hast du das Wort.',
    'Bau die Leiter aus Wörtern, die du hast: أَبٌ (Vater, Kapitel 6) → اِبْنٌ (Sohn) → حَفِيدٌ (Enkel). Drei Generationen, drei Vokabeln — und nur die letzte ist neu.'
  ],

  /* حَدِيقَةٌ - Garten */
  '45925': [
    '⚠️ Im Deutschen heißen beide „Garten", im Arabischen nicht: حَدِيقَةٌ ist der Garten vor dem Haus oder der Park in der Stadt, جَنَّةٌ der Garten des Paradieses. Wer das trennt, verwechselt sie nie wieder.',
    'Der Plural حَدَائِقُ geht wie حَقَائِبُ von حَقِيبَةٌ aus Kapitel 5 — dieselbe Form, dasselbe fehlende Tanwīn. Und weil die Singulare sich schon ähneln, lohnt es sich, die Plurale gleich mitzunehmen.'
  ],

  /* رَجَبٌ - Rajab (Monat) */
  '45926': [
    '⭐ رَجَب ist einer der أَشْهُرٌ حُرُمٌ, der vier heiligen Monate, in denen der Kampf verboten war — zusammen mit ذُو الْقَعْدَةِ, ذُو الْحِجَّةِ und مُحَرَّم. Damit steht das Wort in einer Reihe, die du schon kennst.',
    'Am leichtesten über die Reihenfolge: رَجَب, dann شَعْبَان, dann رَمَضَان. Der dritte ist dir vertraut — zähl von ihm zwei zurück, dann steht رَجَب da.'
  ],

  /* اليُونَانُ - Griechenland */
  '45927': [
    'Das Fach, das über Jahrhunderte ins Arabische übersetzt wurde, heißt الْفَلْسَفَةُ الْيُونَانِيَّةُ — die griechische Philosophie. Die Zugehörigkeitsform يُونَانِيّ begegnet dir häufiger als der Ländername selbst.',
    '⚠️ Nah dran und doch etwas ganz anderes: يُونُس ﷺ, der Prophet Jonas. Beide fangen mit يُو an, sonst haben sie nichts miteinander zu tun. Merk dir das ausdrücklich als Falle, sonst baust du sie dir später selbst.'
  ],

  /* مَطَارٌ - Flughafen */
  '45928': [
    '⭐ Belegt in al-Fīl, die du auswendig kannst: وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ — „und Er sandte gegen sie Vögel in Schwärmen" (105:3). طَيْر und مَطَار teilen die Wurzel ط ي ر; der Flughafen ist der Ort des Fliegens.',
    'Im Alltag begegnet dir die Wurzel als طَيَرَان, das Fliegen: شَرِكَةُ طَيَرَانٍ ist eine Fluggesellschaft. Wer ein Ticket bucht, liest beide Wörter auf demselben Blatt.'
  ],

  /* كُلِّيَّةُ الطِّبِّ - medizinische Fakultät */
  '45929': [
    '⭐ الطِّبُّ النَّبَوِيُّ — die prophetische Medizin — ist ein feststehender Begriff und Buchtitel. Darin steht genau dieses Wort für Medizin, und darin steckt طَبِيبٌ (Arzt) aus Kapitel 1.',
    '⚠️ Achte auf die Vokale von كُلِّيَّة: mit Šadda auf dem لّ ist es die Fakultät, von كُلّ (alles, Kapitel 19) — die Gesamtheit eines Fachs. Ohne Šadda und anders vokalisiert wäre كُلْيَة die Niere. Gleiche Buchstaben, zwei Welten.'
  ],

  /* كُلِّيَّةُ الهَنْدَسَةِ - Ingenieursfakultät */
  '45930': [
    'Ein Fach, zwei deutsche Wörter: هَنْدَسَة heißt sowohl Ingenieurwesen als auch Geometrie. Der Bogen dazwischen ist das Messen und Berechnen — die الْهَنْدَسَةُ الْمِعْمَارِيَّةُ ist die Architektur.',
    '⚠️ Das Wort ist wie دُسْتُورٌ aus diesem Kapitel entlehnt und hat keine echte arabische Wurzel. Deshalb hilft kein Muster, und deshalb sieht es الْهِنْد (Indien) so verwirrend ähnlich, ohne verwandt zu sein.'
  ],

  /* كُلِّيَّةُ التِّجَارَةِ - Wirtschaftsfakultät */
  '45931': [
    '⭐ Ein bekannter Hadith gibt dem Wort ein Gesicht: التَّاجِرُ الصَّدُوقُ الْأَمِينُ — „der ehrliche, treue Händler“ — مَعَ النَّبِيِّينَ وَالصِّدِّيقِينَ وَالشُّهَدَاءِ — „ist mit den Propheten, den Wahrhaftigen und den Märtyrern" (Tirmiḏī).',
    'Drei Wörter aus einem Stamm, verteilt über dein Buch: تَاجِرٌ (Händler, Kapitel 1), التِّجَارَة (der Handel, hier) und مَتْجَرٌ (der Laden, Kapitel 24). Der Stamm ت ج ر hält sie zusammen.'
  ],

  /* كُلِّيَّةُ الشَّرِيعَةِ - Fakultät für islamisches Recht */
  '45932': [
    '⭐ Die Grundbedeutung macht das Wort anschaulich: eine شَرِيعَة war ursprünglich der Weg hinunter zur Wasserstelle — der Zugang zu dem, wovon man lebt. Genau dieses Bild trägt der Begriff bis heute.',
    '⚠️ Nicht dasselbe wie فِقْه: die شَرِيعَة ist das Offenbarte, der فِقْه das daraus erarbeitete Verständnis der Gelehrten. Die Fakultät heißt nach dem Ersten, gelehrt wird beides.'
  ],

  /* نَبِيٌّ - Prophet */
  '45933': [
    '⭐ Du kennst den Titel als feststehenden Ausdruck: خَاتَمُ النَّبِيِّينَ — „das Siegel der Propheten". Darin steht der Plural des Wortes, und der Ausdruck sagt dir zugleich, dass nach ihm ﷺ keiner mehr kam.',
    '⚠️ نَبِيٌّ und رَسُولٌ (Kapitel 5) sind nicht dasselbe: jeder رَسُول ist ein نَبِيّ, aber nicht jeder نَبِيّ ist ein رَسُول. Der Unterschied liegt in der Sendung mit einer eigenen Botschaft.',
    'Du sprichst es in jedem Gebet, in deiner Dua „Mein Tashahud“: السَّلاَمُ عَلَيْكَ أَيُّهَا النَّبِيُّ — „Friede sei mit dir, o Prophet“. Mit Artikel und Šadda auf dem ي: an-nabiyyu.'
  ],

  /* ══════ Kapitel 15 ══════ */

  /* أُسْبُوعٌ - Woche */
  '45934': [
    '⭐ Eine Woche ist der Weg von einem يَوْمُ الْجُمُعَةِ zum nächsten: Einmal in der Woche kommen alle in der مَسْجِدٌ zum Freitagsgebet zusammen. Wer jeden Freitag hingeht, zählt seine Zeit schon in Wochen.',
    'Bau dir eine Zeitleiter aus Wörtern, die du schon hast: سَاعَةٌ (Stunde, Bayna Yadayk 1) → يَوْمٌ (Tag, Kapitel 9) → أُسْبُوعٌ (Woche). Jede Stufe fasst die vorige zusammen — die Woche ist die nächste Sprosse nach dem Tag.'
  ],

  /* ══════ Kapitel 16 ══════ */

  /* نَهْرٌ - Fluss */
  '45935': [
    '⭐ In deinem auswendigen Bereich stehen dieselben drei Buchstaben mit einer ganz anderen Bedeutung: وَأَمَّا السَّائِلَ فَلَا تَنْهَرْ — „und was den Bettler angeht, so fahre ihn nicht an" (93:10). ⚠️ Kein Fluss weit und breit; merk dir beides nebeneinander, dann stolperst du später nicht.',
    '⭐ Der Fluss, den du beim Namen kennst, ist الْكَوْثَر: إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ (108:1). Über das Bild des Flusses im Paradies hast du das Wort, ohne es einzeln lernen zu müssen.'
  ],

  /* بَحْرٌ - Meer */
  '45936': [
    '⭐ Ein Land trägt den Dual dieses Wortes im Namen: الْبَحْرَيْن — „die zwei Meere“. Die Endung ـَيْن zeigt: genau zwei. Wer das Land kennt, hat die Vokabel und den Dual gleich mit.',
    'Aus Kapitel 12 kennst du schon einen Ausdruck damit: الْبَحْرُ الْأَبْيَضُ الْمُتَوَسِّطُ, das Mittelmeer. Dort steht بَحْر an erster Stelle — du hast das Wort also gelesen, bevor es als Vokabel drankam.'
  ],

  /* فُنْدُقٌ - Hotel */
  '45937': [
    'Das Wort ist über das Griechische ins Arabische gekommen, aus einem Ausdruck für die Herberge des Fremden — dieselbe Wurzel des Wortes, aus dem im Italienischen „fondaco", das Handelshaus, wurde. Deshalb passt es in kein arabisches Muster.',
    'Der Plural فَنَادِقُ geht wie دَسَاتِيرُ von دُسْتُورٌ aus Kapitel 14: vier Wurzelbuchstaben, langer Vokal vor dem Ende, kein Tanwīn. Zwei Lehnwörter, ein Pluralbau.'
  ],

  /* ══════ Kapitel 17 ══════ */

  /* رَخِيصٌ - billig */
  '45938': [
    '⭐ Aus derselben Wurzel ر خ ص kommt رُخْصَةٌ, die Erleichterung — der Reisende darf das Gebet kürzen, der Kranke darf sitzen. Beides meint dasselbe: etwas ist leichter zu haben als sonst.',
    'Sein Gegenstück ist غَالٍ (teuer) aus madina-2. Adjektivpaare lernt man am besten zu zweit — رَخِيص und غَالٍ gehören auf dieselbe Karteikarte im Kopf.'
  ],

  /* ══════ Kapitel 18 ══════ */

  /* عَجَلَةٌ - Rad */
  '45939': [
    '⭐ Dieselbe Wurzel trägt die Eile — und einen Satz, den du kennst: الْعَجَلَةُ مِنَ الشَّيْطَانِ, „die Eile ist vom Satan". Ein Rad ist genau das, was schnell macht; Wort und Sprichwort hängen zusammen.',
    '⚠️ Drei Wörter, drei Buchstaben ع ج ل: عَجَلَة das Rad, عَجَلَة die Eile — und عِجْل das Kalb, aus der Geschichte des goldenen Kalbes. Nur die Vokale trennen sie.'
  ],

  /* سَنَةٌ - Jahr */
  '45940': [
    '⚠️ Ein Buchstabe Unterschied im Klang, Welten im Sinn: سَنَةٌ ist das Jahr, السُّنَّة der Weg des Propheten ﷺ. Die Šadda auf dem نّ macht den ganzen Unterschied — sprich beide laut hintereinander.',
    '⭐ Ein Jahr, das du beim Namen kennst: عَامُ الْفِيلِ, das Jahr des Elefanten, in dem der Prophet ﷺ geboren wurde. Dort steht عَام, das gleichbedeutende Wort — سَنَة und عَام wechseln sich ab.'
  ],

  /* مِسْطَرَةٌ - Lineal */
  '45941': [
    'Die Wurzel س ط ر ist die der Zeile: ein سَطْر ist eine geschriebene Zeile, im Plural سُطُور. Das Lineal zieht genau das: die Zeile.',
    'Zwei Werkzeuge desselben Tisches: مِسْطَرَةٌ zieht die Linie, قَلَمٌ (Kapitel 1) schreibt darauf. Beide beginnen mit dem Werkzeug-Zeichen, das du schon von مِفْتَاحٌ kennst.'
  ],

  /* سَبُّورَةٌ - Tafel */
  '45942': [
    'Nimm das Klassenzimmer als Ganzes: im فَصْلٌ (Kapitel 4) hängt die سَبُّورَةٌ, auf dem Tisch liegen مِسْطَرَةٌ, قَلَمٌ und كِتَابٌ. Fünf Wörter, ein Raum — so merkt man sie besser als einzeln.',
    '⚠️ Die Šadda auf dem بّ trägt die Bedeutung nicht, aber die Aussprache: sab-bū-ra, mit hörbar doppeltem b und langem ū. Wer sie überspringt, sagt „sabūra" und schreibt es hinterher auch so.'
  ],

  /* رَكْعَةٌ - Gebetseinheit */
  '45943': [
    '⭐ Du zählst dieses Wort jeden Tag siebzehnmal: zwei رَكَعَات im الْفَجْر, vier im الظُّهْر, vier im الْعَصْر, drei im الْمَغْرِب und vier im الْعِشَاء. Die Vokabel ist längst Teil deines Tages.',
    'Die Wurzel ر ك ع ist die der Verbeugung: الرُّكُوع ist die Verbeugung selbst, الرَّاكِع der, der sie vollzieht. Eine رَكْعَة heißt nach der Bewegung, die in ihr steckt.'
  ],

  /* ══════ Kapitel 19 ══════ */

  /* كُلٌّ - alle / jeder */
  '45944': [
    '⭐ Gleich im ersten Vers von al-Mulk: عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ — „Er hat zu allem die Macht“, wörtlich „über jede Sache“ (67:1). Dort steht كُلّ genau in seiner häufigsten Rolle: vor einem zweiten Nomen.',
    'Aus derselben Wurzel kommt ein Wort aus Kapitel 14: كُلِّيَّةٌ, die Fakultät — die „Gesamtheit" eines Fachs. Wer كُلّ kennt, versteht auch, warum die Fakultät so heißt.'
  ],

  /* مُخْتَلِفٌ - unterschiedlich */
  '45945': [
    '⭐ Dieselbe Wurzel خ ل ف trägt ein Wort, das du längst kennst: خَلِيفَةٌ, der Nachfolger — und الْخُلَفَاءُ الرَّاشِدُونَ, die rechtgeleiteten Kalifen. Wer nachfolgt, kommt hinterher; was مُخْتَلِف ist, weicht ab.',
    'Der Begriff الِاخْتِلَافُ ist derselbe Bau wie مُخْتَلِف und meint die Meinungsverschiedenheit der Gelehrten — ein Wort, das dir in jedem Fiqh-Buch begegnet. Das eingeschobene ـتَـ erkennst du in beiden.'
  ],

  /* أُورُوبَّا - Europa */
  '45946': [
    '⚠️ Achtung, dieser Ländername endet ANDERS als die übrigen: أَلْمَانِيَا, سُورِيَا und آسِيَا (Kapitel 21) enden auf ـِيَا, أُورُوبَّا dagegen auf ـَّا mit Šadda. Genau da schreibt man sich falsch.',
    'أَلْمَانِيَا aus Kapitel 8 liegt in أُورُوبَّا — Land und Erdteil in einem Satz. Wenn du die beiden zusammen sprichst, hängt der neue Name am alten.'
  ],

  /* يُوغُوسْلَافِيَا - Jugoslawien */
  '45947': [
    'Das غ ist hier der Schlüssel: das Arabische hat kein g, und für ein fremdes g steht meist غ ein — wie in غَانَا. Wer das weiß, liest jeden fremden Namen mit غ richtig.',
    'Ein Land, das es nicht mehr gibt — das Lehrbuch ist an dieser Stelle älter als die Landkarte. Merk es dir als das lange Wort mit den drei Häppchen يُو-غُوسْ-لَافِيَا; die Bedeutung musst du nur einmal einordnen.'
  ],

  /* ثَمَنٌ - Preis */
  '45948': [
    'Aus derselben Wurzel kommt ثَمِينٌ, „wertvoll" — was einen Preis hat, ist etwas wert. Über diesen Bogen hängt der Preis an einer Bedeutung statt an einem Klang.',
    'Häng ihn an Kapitel 17: ein ثَمَن ist entweder رَخِيصٌ (billig) oder غَالٍ (teuer). Drei Wörter, ein Satz — und du hast den ganzen Einkauf beisammen.'
  ],

  /* نِصْفٌ - Hälfte */
  '45949': [
    '⭐ Ein bekannter Hadith trägt das Wort: مَنْ تَزَوَّجَ — „Wer heiratet“ — فَقَدِ اسْتَكْمَلَ نِصْفَ الدِّينِ — „hat die Hälfte der Religion vervollständigt". Darin steckt auch زَوْج aus Kapitel 13.',
    'Und im Gebet begegnet dir die Hälfte praktisch: der Reisende betet statt vier nur zwei رَكَعَات — die Hälfte. Das ist die رُخْصَة, die Erleichterung, die du bei رَخِيصٌ in Kapitel 17 kennengelernt hast.'
  ],

  /* قِرْشٌ - Geldeinheit */
  '45950': [
    '⚠️ Dasselbe Wort, ganz andere Welt: قِرْشٌ heißt im heutigen Arabisch auch „Hai". Wer den Fisch dazudenkt, vergisst die Münze nicht mehr — und stutzt später nicht, wenn sie im Meer auftaucht.',
    'Die Größenordnung merkt man sich am besten praktisch: hundert قُرُوش machen ein جُنَيْه oder einen رِيَال. Der قِرْش ist also das Kleingeld, nicht der Schein.'
  ],

  /* رَاكِبٌ - Passagier */
  '45951': [
    '⚠️ Ein Buchstabe trennt zwei Wörter aus benachbarten Kapiteln: رَكْعَةٌ (Gebetseinheit, Kapitel 18) hat ع am Ende, رَاكِبٌ (Passagier) hat ب. Sprich beide laut, dann trennst du sie dauerhaft.',
    'Aus derselben Wurzel ر ك ب kommt الرُّكُوبُ, das Auf- und Mitfahren, und مَرْكَبَةٌ, das Fahrzeug. Der رَاكِب ist der, der aufsitzt — ob auf dem جَمَلٌ aus Kapitel 1 oder im Bus.'
  ],

  /* سُؤَالٌ - Frage */
  '45952': [
    '⭐ Dieselbe Wurzel س أ ل steht in aḍ-Ḍuḥā, die du auswendig kannst: وَأَمَّا السَّائِلَ فَلَا تَنْهَرْ — „und was den Bittenden angeht, so fahre ihn nicht an" (93:10). Der السَّائِل ist der Fragende und Bittende.',
    'Das Gegenstück heißt جَوَابٌ (Antwort) und steht in Bayna Yadayk 1. سُؤَال und جَوَاب gehören auf dieselbe Karte — im Unterricht kommen sie ohnehin immer zu zweit.'
  ],

  /* ══════ Kapitel 20 ══════ */

  /* كَلِمَةٌ - Wort */
  '45953': [
    '⭐ Der stärkste Anker überhaupt: كَلِمَةُ التَّوْحِيدِ — „das Wort des Tauḥīd", also لَا إِلَٰهَ إِلَّا اللهُ. Ein Satz, den du täglich sprichst, und das Wort für „Wort" steht davor.',
    'Die Wurzel ك ل م trägt eine ganze Familie: تَكَلَّمَ (sprechen), كَلَامٌ (Rede) — und عِلْمُ الْكَلَامِ, die islamische Theologie. Alle vier meinen dasselbe Grundbild: das gesprochene Wort.'
  ],

  /* حَرْفٌ - Buchstabe */
  '45954': [
    '⭐⭐ Das Wort ist einer der drei Grundbegriffe deiner Grammatik: أَقْسَامُ الْكَلِمَةِ sind اِسْمٌ, فِعْلٌ und حَرْفٌ. Im Buchstabensinn ist ein حَرْف ein Zeichen, im Grammatiksinn das Partikelwort — dieselbe Vokabel in zwei Rollen.',
    '⭐ Den Plural kennst du aus deinen Regeln: الْحُرُوفُ الشَّمْسِيَّةُ und الْحُرُوفُ الْقَمَرِيَّةُ — die Sonnen- und die Mondbuchstaben. Dort steht der Plural حُرُوف.'
  ],

  /* دَرْسٌ - Unterricht; Lektion */
  '45955': [
    '⭐ Dein Lehrbuch trägt das Wort im Titel: دُرُوسُ اللُّغَةِ الْعَرَبِيَّةِ — „Lektionen der arabischen Sprache". Das ist der Plural von دَرْس, und er steht auf dem Umschlag, den du jeden Tag ansiehst.',
    'Vier Wörter aus einer Wurzel د ر س: دَرْسٌ (Lektion), مُدَرِّسٌ (Lehrer, Kapitel 1), مَدْرَسَةٌ (Schule, Kapitel 4) und دِرَاسَةٌ (das Studium). Sprich sie hintereinander, dann hörst du den gemeinsamen Kern.'
  ],

  /* ══════ Kapitel 21 ══════ */

  /* وَاسِعٌ - geräumig */
  '45956': [
    '⭐ الْوَاسِعُ ist einer der schönen Namen — meist zusammen mit dem nächsten gesprochen: وَاسِعٌ عَلِيمٌ, „allumfassend und allwissend". Was وَاسِع ist, umfasst viel.',
    '⚠️ Ein Buchstabe trennt es von einem Wort aus Kapitel 12: و س ع ist weit, و س ط ist mittig — وَاسِعٌ gegen مُتَوَسِّطٌ. Das ع gegen das ط, sonst nichts.'
  ],

  /* آسِيَا - Asien */
  '45957': [
    '⭐ Das آ am Anfang ist ein langes A mit Madda — dasselbe Zeichen, das du in الْقُرْآن jeden Tag siehst. Wenn du es dort erkennst, erkennst du es auch hier.',
    'Zwei Länder deiner Liste liegen in آسِيَا: إِنْدُونِيسِيَا aus Kapitel 9 und مَالِيزِيَا aus Kapitel 11. Der Erdteil sammelt ein, was du schon einzeln kennst.'
  ],

  /* ══════ Kapitel 22 ══════ */

  /* أَحْمَرُ - rot */
  '45958': [
    '⭐ Ein Meer trägt die Farbe im Namen: الْبَحْرُ الْأَحْمَرُ, das Rote Meer, an dessen Ufer جُدَّة aus diesem Kapitel liegt. Und بَحْر hast du aus Kapitel 16.',
    'Die weibliche Form geht bei allen Farben gleich: حَمْرَاءُ, بَيْضَاءُ, سَوْدَاءُ, خَضْرَاءُ — Muster فَعْلَاءُ, und wie die männliche Form ohne Tanwīn. Lern das Paar أَحْمَرُ / حَمْرَاءُ, dann hast du die Regel für alle sechs.'
  ],

  /* أَزْرَقُ - blau */
  '45959': [
    '⭐ Zwei Flüsse treffen sich in Khartum und tragen zwei deiner Farben: النِّيلُ الْأَزْرَقُ und النِّيلُ الْأَبْيَضُ, der Blaue und der Weiße Nil. Dazu نَهْر aus Kapitel 16 — drei Vokabeln in einem Bild.',
    'Weibliche Form زَرْقَاءُ, Plural زُرْقٌ. ⚠️ Achte auf das ق am Ende, nicht ك: زُرْقَة ist das Blau, und der Buchstabe bleibt in allen Formen erhalten.'
  ],

  /* أَخْضَرُ - grün */
  '45960': [
    '⭐ Ein Name, der „der Grüne“ heißt: الْخَضِرُ. Nach einem Hadith setzte er sich auf kahlen Boden, und hinter ihm wurde es grün — daher der Name (Buḫārī). Dieselbe Wurzel خ ض ر.',
    'Grün ist die حَدِيقَةٌ aus Kapitel 14 und das حَقْلٌ aus Kapitel 13. ⚠️ Und achte auf den zweiten Buchstaben: أَخْضَرُ hat خ, أَحْمَرُ hat ح — im Schriftbild trennt sie nur der Punkt.'
  ],

  /* أَسْوَدُ - schwarz */
  '45961': [
    '⭐ Aus der Abschiedspredigt, in der beide Farben nebeneinander stehen: وَلَا لِأَبْيَضَ عَلَىٰ أَسْوَدَ — „und kein Weißer über einen Schwarzen“ — إِلَّا بِالتَّقْوَىٰ — „außer durch Gottesfurcht". Ein Satz, zwei Vokabeln.',
    'Weibliche Form سَوْدَاءُ, Plural سُودٌ. ⚠️ Das و in der Mitte ist stumm — gesprochen as-wad, nicht as-uu-wad. Genau wie bei أَبْيَضُ das ي: ab-yaḍ.'
  ],

  /* أَصْفَرُ - gelb */
  '45962': [
    '⭐ Die Alhambra in Granada heißt الْحَمْرَاءُ, „die Rote“. Genau so bildest du die weibliche Farbe: أَحْمَرُ → حَمْرَاءُ, und bei deinem Wort أَصْفَرُ → صَفْرَاءُ. Ein Palast, und das Muster sitzt.',
    '⚠️ Dieselben drei Buchstaben ص ف ر tragen صِفْرٌ, die Null — und genau dieses arabische Wort wurde im Deutschen zur „Ziffer". Ein Wort, das du längst benutzt, ohne es zu wissen.'
  ],

  /* أَبْيَضُ - weiß */
  '45963': [
    '⭐ Aus Kapitel 12 kennst du schon einen langen Ausdruck damit: الْبَحْرُ الْأَبْيَضُ الْمُتَوَسِّطُ, das Mittelmeer — wörtlich „das weiße mittlere Meer". Die Farbe stand dort, bevor sie Vokabel wurde.',
    '⭐ Und ein Zeichen von Mūsā ﷺ heißt يَدٌ بَيْضَاءُ, „eine weiße Hand" — seine Hand, die leuchtend weiß hervorkam. Dort steht die weibliche Form بَيْضَاءُ.'
  ],

  /* بَغْدَادُ - Bagdad */
  '45964': [
    '⭐ Ihr alter Beiname war دَارُ السَّلَامِ, „Haus des Friedens", und dort stand بَيْتُ الْحِكْمَةِ, das Haus der Weisheit — die Übersetzerakademie der عَبَّاسِيُّون. Die Stadt hängt an einer Geschichte, nicht an einem Klang.',
    '⚠️ Kein Tanwīn, Endung schlicht ـُ. Das gilt für fast alle fremden Orts- und Ländernamen: بَغْدَادُ und جُدَّةُ hier, إِسْطَنْبُولُ und وَاشِنْطُنُ in Kapitel 23. Wer da ein Tanwīn setzt, verrät sich sofort.'
  ],

  /* جُدَّةُ - Jeddah */
  '45965': [
    '⭐ Die Hafenstadt, über die die Pilger nach Mekka kommen — und sie liegt am الْبَحْر الْأَحْمَر, der Farbe aus diesem Kapitel. Wer an den Weg zum حَجّ denkt, hat die Stadt.',
    '⚠️ Drei Wörter aus denselben Buchstaben ج د د, nur die Vokale trennen sie: جُدَّةُ (die Stadt), جَدِيدٌ (neu, Kapitel 3) und جَدٌّ (Großvater). Dazu جِدًّا, „sehr", das dir in Kapitel 24 begegnet. Sprich sie hintereinander.'
  ],

  /* فِنْجَانٌ - Teetasse */
  '45966': [
    'Der Plural فَنَاجِينُ folgt genau dem Bau von فَنَادِقُ (Kapitel 16) und دَسَاتِيرُ (Kapitel 14): vier Wurzelbuchstaben, langer Vokal vor dem Ende, kein Tanwīn. Drei Lehnwörter, ein Pluralmuster.',
    'Der Unterschied zu كُوبٌ aus Kapitel 9 ist die Größe und der Inhalt: der كُوب ist der Becher, der فِنْجَان die kleine Tasse für قَهْوَةٌ und شَايٌ — beide aus Kapitel 6.'
  ],

  /* دَقِيقَةٌ - Minute */
  '45967': [
    '⚠️ Dasselbe Wort heißt auch „fein" und, als دَقِيق, sogar „Mehl" — das feine Gemahlene. Die Minute ist die feine Unterteilung der Stunde; ein Bild trägt beide Bedeutungen.',
    'Bau die Leiter mit den Wörtern, die du hast: دَقِيقَةٌ (Minute) → سَاعَةٌ (Stunde, Bayna Yadayk 1) → يَوْمٌ (Tag) → أُسْبُوعٌ (Woche, Kapitel 15) → سَنَةٌ (Jahr, Kapitel 18). Fünf Stufen, eine Reihe.'
  ],

  /* قَالَ - sagen */
  '45968': [
    '⭐⭐ Drei Suren aus deinem auswendigen Bereich fangen mit dem Befehl dieses Verbs an: قُلْ هُوَ اللَّهُ أَحَدٌ (112:1), قُلْ يَا أَيُّهَا الْكَافِرُونَ (109:1) und قُلْ أَعُوذُ بِرَبِّ النَّاسِ (114:1). Du sprichst قُلْ jeden Tag mehrfach.',
    '⚠️ Ein hohles Verb: die Wurzel ق و ل hat ein و in der Mitte, das im Wort verschwindet. قَالَ ist „er sagte", aber قُلْتُ ist „ich sagte" — das lange ـَا fällt weg, sobald eine Endung mit Sukūn folgt.'
  ],

  /* ══════ Kapitel 23 ══════ */

  /* إِسْطَنْبُولُ - Istanbul */
  '45969': [
    '⭐ Ihr früherer Name war الْقُسْطَنْطِينِيَّةُ, Konstantinopel — die Stadt, deren Eroberung in einem bekannten Hadith angekündigt wurde: لَتُفْتَحَنَّ الْقُسْطَنْطِينِيَّةُ. Damit hängt der Name an einem Ereignis.',
    '⚠️ Das ط, nicht ت — dieselbe Falle wie bei وَاشِنْطُنُ im selben Kapitel und bei أَرِسْطُو (Aristoteles). Ein fremdes hartes t wird im Arabischen regelmäßig zum ط.'
  ],

  /* وَاشِنْطُنُ - Washington */
  '45970': [
    'Zwei fremde Laute auf einmal: das anlautende و steht für ein W, das das Arabische sonst nicht kennt, und das ط für das harte t. Wer beide Regeln hat, schreibt jeden fremden Namen sicherer.',
    'Merk es als Paar mit إِسْطَنْبُولُ aus demselben Kapitel: beide tragen ط, beide enden ohne Tanwīn auf ـُ. Zwei Städte, eine Schreibregel.'
  ],

  /* الطَّائِفُ - Taif */
  '45971': [
    '⭐ Die Stadt aus der Sīra: dorthin ging der Prophet ﷺ, als Mekka sich verschloss, und wurde abgewiesen — dort sprach er das Bittgebet, das viele auswendig kennen. Der Name hängt an einem Ereignis, nicht an einem Klang.',
    'الطَّائِف ist ein Partizip: „der Umherziehende", von der Wurzel ط و ف — dieselbe wie im طَوَاف um die كَعْبَةٌ aus Kapitel 5. Und الطَّائِفَةُ, die Gruppe, gehört ebenfalls dazu.'
  ],

  /* --- Die fuenf Besitzendungen, je zwei weitere Wege (19.08.2026) --- */
  /* ـِي - die Besitzendung „mein“ — 1. Person */
  'gram-suffix-i': [
    'Im Koran hörst du sie am Ende von al-Kāfirūn: لَكُمْ دِينُكُمْ وَلِيَ دِينِ (109:6). ⭐ Und dort siehst du zugleich, was dein Lehrer über den Sprachgebrauch sagt: beim letzten Wort ist das Yāʾ weggelassen, geblieben ist nur die Kasra. Genau das meint er mit „sie behalten nur die Kasra“.',
    'Die Endung ist keine neue Grammatik: كِتَابِي ist eine إِضَافَة in einem einzigen Wort — das Nomen ist مُضَاف, die Endung ist مُضَاف إِلَيْهِ. Du kennst das aus Kapitel 5, hier steht es nur zusammengeschrieben.'
  ],

  /* ـكَ - die Besitzendung „dein“ — zu einem Mann */
  'gram-suffix-ka': [
    'Im Koran gleich im ersten Vers von aš-Šarḥ: أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ (94:1) — „deine Brust“. Dieselbe Endung an einem Nomen; du sprichst sie im Gebet, ohne darüber nachzudenken.',
    'Merke sie zusammen mit ihrer Ausnahme: normalerweise hängt sie direkt an, aber bei „Vater“ und „Bruder“ schiebt sich erst ein Wāw dazwischen — Seite 65 fragt أَبُوكَ „dein Vater“, nicht die erwartete Form ohne Wāw.'
  ],

  /* ـكِ - die Besitzendung „dein“ — zu einer Frau */
  'gram-suffix-ki': [
    'Hier steht bewusst KEIN Vers: In dem Bereich, den du auswendig kannst, kommt diese Endung nicht vor. Nimm stattdessen das Paar aus dem Buch — dieselbe Frage einmal an einen Mann, einmal an eine Frau, und nur der Vokal am Ende unterscheidet sie.',
    'Ein Zeichen, das man beim Schreiben leicht weglässt, entscheidet hier über die Bedeutung. Wer اسْمُكِ ohne die Kasra schreibt, hat aus der Frau einen Mann gemacht — gerade diese Endung ist ein Grund, das Taschīl mitzuschreiben.'
  ],

  /* ـهُ - die Besitzendung „sein“ */
  'gram-suffix-hu': [
    'Im Koran in al-Masad: مَآ أَغْنَىٰ عَنْهُ مَالُهُۥ — „sein Besitz hat ihm nicht genützt“ (111:2). مَالُهُۥ ist „sein Besitz“: die Endung hängt am Nomen und sagt „ihm gehörend“ — und in عَنْهُ steht sie gleich noch einmal, an einer Partikel.',
    '⚠️ Eine Falle, die du auf Seite 61 selbst schon gelesen hast: nach einer Kasra wird aus ـهُ ein هِ. Deshalb heißt es dort فِيهِ und nicht die Form mit Ḍamma. Der Vokal davor zieht den Vokal danach zu sich.'
  ],

  /* ـهَا - die Besitzendung „ihr“ */
  'gram-suffix-ha': [
    'Im Koran in az-Zalzalah: وَأَخْرَجَتِ ٱلْأَرْضُ أَثْقَالَهَا (99:2) — „ihre Lasten“. Die Erde ist im Arabischen weiblich, deshalb ـهَا.',
    'Sie ist die einzige der fünf, die zwei Buchstaben lang ist — und die einzige, die sich nach einer Kasra NICHT ändert. Auf Seite 61 steht فِيهَا „in ihr“ mit Kasra davor, und das Alif bleibt stehen.'
  ],
  /* ------------------------------------------------------------------------
     KAPITEL 24 - EINZELN FREIGESCHALTET (20.08.2026)

     Elias schaltet seit dem 20.08. einzelne Woerter aus spaeteren Kapiteln
     frei, ohne das Kapitel zu oeffnen. Gemessen an dem Tag: alle 67 Woerter
     aus Kapitel 24 hatten genau EINEN Vorschlag. Hier kommen die zwei
     weiteren fuer die sieben, die er namentlich genannt hat.

     ⛔ Die Koranstellen stammen ausschliesslich aus dem, was er auswendig
     kann - Faatiha, al-Mulk und die Suren 93-114. Jede Stelle ist gegen
     quran-text.js geprueft; أَنْتَ und نَعْت kommen dort nicht vor und
     bekommen deshalb keinen Koranbezug, sondern eine Bruecke zum Stoff.
     ------------------------------------------------------------------------ */

  /* أَنَا - ich (madina-1, Kapitel 24) */
  '50154': [
    'Aus al-Kāfirūn, die du auswendig kannst: وَلَا أَنَا عَابِدٌ — „und ich bin kein Diener“ — مَا عَبَدْتُمْ, „dessen, dem ihr dient“ (109:4). Dasselbe أَنَا wie in أَنَا مُدَرِّسٌ, nur mit einer gewichtigeren Aussage dahinter. ⚠️ Im Muṣḥaf steht dort ein kleines Alif über dem Wort — gesprochen wird es kurz, geschrieben lang.',
    'Und in al-Mulk: وَإِنَّمَا أَنَا نَذِيرٌ مُبِينٌ — „ich bin nur ein deutlicher Warner" (67:26). Merk dir die Bauform: أَنَا + ein Nomen, fertig ist der Satz. Genau so baust du أَنَا مُدَرِّسٌ — im Arabischen steht zwischen beiden kein „bin".'
  ],

  /* نَحْنُ - wir (madina-1, Kapitel 24) */
  '50155': [
    'Das ن am Anfang ist das Zeichen für „wir" in der ganzen Sprache — نَحْنُ trägt es, und jedes Verb, das „wir" tut, beginnt ebenfalls damit. Wer das ن hört, weiß: es geht um mehrere, und ich bin dabei.',
    'Häng es an deinen Satz: نَحْنُ فِي الْمَسْجِدِ. Beachte, dass kein „sind" dasteht — im Arabischen genügen zwei Teile, das Pronomen und der Ort. ⚠️ فِي zieht den Genitiv nach sich, deshalb الْمَسْجِدِ mit Kasra und nicht الْمَسْجِدُ.'
  ],

  /* أَنْتَ - du, m. (madina-1, Kapitel 24) */
  '50156': [
    '⭐ Die Brücke zu dem, was du gerade gelernt hast: أَنْتَ und أَنْتِ aus Kapitel 12 sind bis auf den letzten Vokal dasselbe Wort. Fatḥa ـتَ heißt „du" zu einem Mann, Kasra ـتِ zu einer Frau. Ein einziges Zeichen trennt die beiden, und es steht ganz am Ende.',
    'Dein Satz zeigt gleich zwei Dinge auf einmal: أَنْتَ طَالِبٌ جَدِيدٌ. Das جَدِيدٌ hängt an طَالِبٌ und folgt ihm in Unbestimmtheit, Kasus und Geschlecht — das ist das نَعْت, das dein Lehrer meint.'
  ],

  /* هُوَ - er (madina-1, Kapitel 24) */
  '50157': [
    '⭐ Das kennst du längst auswendig: قُلْ هُوَ اللَّهُ أَحَدٌ — „Sag: Er ist Allah, ein Einziger" (112:1). Der erste Vers von al-Ikhlāṣ ist zugleich das klarste Beispiel für هُوَ am Satzanfang.',
    'In al-Mulk gleich mehrfach: قُلْ هُوَ الَّذِي أَنْشَأَكُمْ — „Sag: Er ist es, der euch erschaffen hat" (67:23). Immer dieselbe Stelle im Satz: هُوَ steht vorn und wird danach näher bestimmt. Genau so in هُوَ طَبِيبٌ.'
  ],

  /* هِيَ - sie, Sg. (madina-1, Kapitel 24) */
  '50158': [
    '⭐ Aus al-Qadr, die du auswendig kannst: سَلَامٌ هِيَ — „Frieden ist sie“ — حَتَّى مَطْلَعِ الْفَجْرِ, „bis zum Anbruch der Morgenröte“ (97:5). Das هِيَ meint dort die Nacht, لَيْلَة — ein weibliches Wort, deshalb هِيَ und nicht هُوَ.',
    'Dein Satz macht es sichtbar: هِيَ مُدَرِّسَةٌ. Die تاء مربوطة am Ende zeigt dasselbe an wie das هِيَ davor — beides weiblich. ⚠️ Bei هُوَ مُدَرِّسٌ fällt beides zusammen weg. Das Geschlecht steht nie nur an einer Stelle.'
  ],

  /* هُمْ - sie, Pl. m. (madina-1, Kapitel 24) */
  '50159': [
    '⭐ Aus al-Māʿūn, die du auswendig kannst: الَّذِينَ هُمْ — „die, welche“ — عَنْ صَلَاتِهِمْ سَاهُونَ, „ihr Gebet vernachlässigen“ (107:5). Dort steht هُمْ für eine Gruppe von Menschen, genau wie in deinem Satz.',
    'Als Endung hängt es an Wörtern, die du auswendig kannst: كَيْدَهُمْ — „ihre List“ (105:2) — und أَطْعَمَهُم, „Er gab ihnen zu essen“ (106:4). Dasselbe هُمْ, nur angeklebt: am Nomen heißt es „ihr“, am Verb „sie“ oder „ihnen“.'
  ],

  /* نَعْتٌ - Attribut / Adjektiv (madina-1, Kapitel 24) */
  '50428': [
    'Der Begriff steht in deinem eigenen Satz drin: الْجَدِيدُ نَعْتٌ لِلْكِتَابِ — „‚Neu‘ ist ein Attribut zum Buch." ⚠️ لِ und der Artikel اَلْ verschmelzen zu لِلْـ: das Alif fällt weg, das Lām bleibt doppelt stehen.',
    'Die vier Bedingungen, die dein Lehrer nennt, kannst du an einem Beispiel abzählen: بَيْتٌ كَبِيرٌ. Beide unbestimmt, beide Nominativ, beide männlich, beide Einzahl — stimmt eines nicht, ist es kein نَعْت mehr, sondern ein eigener Satz.'
  ],

  /* ---------- Elias' selbst angelegte Funktionswörter (20.08.2026) ----------

     ⛔ Bis heute stand im Kopf von data/eselsbruecken.js, für diese neun wäre
     eine Eselsbrücke „gestellt“ — sie seien Grundwortschatz und lernten sich
     über den Gebrauch. Elias hat das am 20.08. verworfen: „ich brauche für
     absolut jedes wort drei eselsbrücken.“

     ⭐ Die Quranbelege sind AUSGEZÄHLT, nicht erinnert: ein Skript hat Sure 1,
     67 und 93–114 — also nur, was er auswendig kann — nach dem entvokalisierten
     Wort durchsucht. Vier der neun haben dort einen Beleg (لِمَنْ 98:8,
     لَكَ 93:4+94:1, بَعْدَ 95:7+98:4, كَيْفَ 67:17+105:1, عِنْدَ 67:26+98:8);
     فِيهِ, أَمَامَ und حَال kommen dort NICHT vor und knüpfen deshalb an den
     Unterricht und an seine eigenen Sätze an. [[quranbezug_nur_auswendiges]] */

  /* لِمَن - (für) wem/wen (selbst angelegt) */
  'p_1787184718572': [
    'Die Antwort auf لِمَنْ kommt mit demselben لِـ zurück: لَكَ „für dich“, لَهُ „für ihn“. Beides sprichst du in Suren, die du auswendig kannst: أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ (94:1) und وَلَمْ يَكُن لَّهُۥ (112:4).',
    '⚠️ Merk dir die Endung mit: لِمَنْ hat ein Sukūn. Trifft es auf die Hamzat al-waṣl von الْ, wird daraus ein Kasra — لِمَنِ الْكِتَابُ؟, nicht لِمَنْ الْكِتَابُ. Das ist dieselbe Regel wie bei مِنَ الْبَيْتِ, die du aus Folge 5 kennst.'
  ],

  /* لَكَ - für dich (m.) (selbst angelegt) */
  'p_1787185309933': [
    'لِ + كَ, und beide Teile hast du: لِ ist der Ḥarf ǧarr des Besitzes (Folge 9), كَ die Besitzendung „dein" für einen Mann (Folge 15). ⭐ Das لِ wechselt dabei von Kasra zu Fatḥa — لَكَ, nicht لِكَ. Vor einem angehängten Pronomen ist das immer so.',
    'Und ein zweiter Vers aus deinem Bereich: خَيْرٌ لَّكَ مِنَ الْأُولَىٰ — „Und das Jenseits ist wahrlich besser für dich als das Diesseits" (93:4, aḍ-Ḍuḥā).',
    'Aus deiner Dua „Abend Dua 1“: أَبُوءُ لَكَ بِنِعْمَتِكَ — „ich bekenne vor Dir Deine Gnade“. لَكَ steht dort mitten in einem Satz, den du jeden Abend sprichst.'
  ],

  /* لَكِ - für dich (w.) (selbst angelegt) */
  'p_1787185328882': [
    'Merk das Paar zusammen, dann hast du zwei Wörter für einen Preis. Eselsbrücke für die Richtung: das **i** in Kasra passt zum **i** in „sie" — لَكِ geht an eine Frau.',
    '⚠️ Ohne Taschkīl sehen لَكَ und لَكِ gleich aus (لك). Genau davor warnt deine Regel taschkil-kontext-01 aus Folge 9: das Vokalzeichen ist hier nicht Zierrat, sondern der ganze Unterschied.'
  ],

  /* بَعْدَ - nach / danach (selbst angelegt) */
  'p_1787188396011': [
    'Du kennst es aus deiner „Dua nach Aufstehen“: Allah hat uns lebendig gemacht — بَعْدَ مَا أَمَاتَنَا, „nachdem Er uns sterben ließ“. بَعْدَ مَا heißt „nachdem“ — genau dein Wort, mit einem مَا dahinter.',
    'Und in at-Tīn, vorletzter Vers: فَمَا يُكَذِّبُكَ بَعْدُ بِالدِّينِ (95:7). ⚠️ Hier steht بَعْدُ mit Ḍamma — weil kein Wort folgt, auf das es zeigt. Mit folgendem Wort: Fatḥa. Ohne: Ḍamma.'
  ],

  /* كَيْفَ - wie (selbst angelegt) */
  'p_1787189022107': [
    'Ein zweites Mal in al-Mulk, die du ebenfalls kannst: فَسَتَعْلَمُونَ كَيْفَ نَذِيرِ — „Dann werdet ihr erfahren, WIE Meine Warnung ist" (67:17).',
    'Der Alltagssatz, der es festnagelt: كَيْفَ حَالُكَ؟ — „Wie geht es dir?", wörtlich „wie ist dein Zustand?". Damit hast du كَيْفَ und حَال in einem Satz.'
  ],

  /* حَالُكْ - dein Zustand (selbst angelegt) */
  'p_1787189076593': [
    'Es kommt fast nur mit كَيْفَ vor: كَيْفَ حَالُكَ؟ — „Wie geht es dir?" Lern die beiden als ein Stück, dann hast du eine ganze Begrüßung statt zwei loser Vokabeln.',
    '⚠️ Deine Karte trägt die Pausalform حَالُكْ mit Sukūn — so sagt man es, wenn man danach aufhört zu sprechen. Im Satz steht حَالُكَ mit Fatḥa. Dasselbe Wort, zwei Sprechlagen; die Karte zeigt die eine, dein Beispielsatz die andere.'
  ],

  /* أَمَامَ - vor / davor (selbst angelegt) */
  'p_1787189287368': [
    'أَمَامَ und خَلْفَ sind ein Gegensatzpaar: davor und dahinter. Der Satz deines Lehrers hat beide: „Die Tafel ist أَمَامَ dem Studenten und sie ist خَلْفَ dem Lehrer."',
    '⚠️ Es endet IMMER auf Fatḥa — أَمَامَ, nie أَمَامُ. Das Ẓarf ist selbst manṣūb, und das Wort danach steht im Genitiv: أَمَامَ الطَّالِبِ. Zwei Endungen in einem Ausdruck, beide fest.'
  ],

  /* فِيهِ - darin / in ihm (selbst angelegt) */
  'p_1787189488747': [
    'Dein eigener Satz zeigt es im Gebrauch: الْبَيْتُ كَبِيرٌ، وَفِيهِ غُرْفَةٌ — „Das Haus ist groß, und darin ist ein Zimmer." ⭐ Beachte den Bau: der Ǧārr wa maǧrūr steht vorn, das Mubtadaʾ غُرْفَةٌ folgt.',
    'فِي ist der allererste Ḥarf ǧarr, den du gelernt hast (Folge 4, zusammen mit عَلَى). Alles, was du über فِي weißt, gilt auch hier — nur dass statt eines Nomens ein angehängtes Pronomen folgt.'
  ],

  /* عِنْدَ - bei (selbst angelegt) */
  'p_1787190874749': [
    'Und im Thronvers, mit Endung: مَنْ ذَا الَّذِي — „wer ist es, der“ — يَشْفَعُ عِنْدَهُ, „bei Ihm Fürsprache einlegt“ (2:255). عِنْدَهُ ist dein عِنْدَ mit der Endung ـهُ, „ihm“. Geschrieben wie im Vers davor in al-Mulk, ohne die Zusatzzeichen des Korantextes.',
    '⭐ Der Unterschied zu لِ, den dein Lehrer in Folge 15 ausdrücklich „eine wichtige Regel" nennt: لِ ist für Untrennbares (dein Bruder, dein Name), عِنْدَ für Trennbares (das Buch, das gerade bei dir liegt). Beide heißen auf Deutsch „ich habe" — austauschbar sind sie nicht.'
  ],

  'gram-pron-huwa': [
    'لَا إِلَهَ إِلَّا هُوَ — die Wendung, die du am häufigsten von allen hörst. Dasselbe هُوَ, und es steht dort für Allah: „Es gibt keinen Gott außer Ihm.“ Wer diesen Satz kann, kann das Wort.',
    'هُوَ ist die Form, in der ein Verb im Wörterbuch steht. Wenn du ذَهَبَ nachschlägst, findest du wörtlich „er ging“ — nicht „gehen“. Deshalb ist هُوَ ذَهَبَ der Ausgangspunkt: von hier aus baust du alle dreizehn anderen, indem du hinten etwas anhängst.'
  ],

  'gram-pron-huma-m': [
    'Den Dual erkennst du am Alif — und du benutzt ihn längst: رَكْعَتَانِ, zwei Rakʿas. Genau dieses ـَانِ macht aus einer zwei. Bei هُمَا steckt das Alif am Ende des Pronomens, und dasselbe Alif hängst du ans Verb: ذَهَبَا.',
    'Zwei sind nie „Plural“ im Arabischen: هُمَا ist genau zwei, هُمْ ist ab drei. Im Deutschen gibt es dafür kein eigenes Wort, deshalb muss man es sich als eigene Stufe merken — Singular, Dual, Plural. Dein Lehrer sagt jedes Mal die drei in dieser Reihenfolge auf.'
  ],

  'gram-pron-hum': [
    'ٱلَّذِينَ هُمْ يُرَآءُونَ — der Vers direkt danach in al-Māʿūn (107:6), und wieder steht هُمْ als eigenes Wort mitten im Satz: „die, die gesehen werden wollen“. Zweimal hintereinander dieselbe Bauform — so prägt es sich ein.',
    'Das م ist im Arabischen durchgängig das Zeichen des männlichen Plurals, und du sprichst es täglich in der Fātiḥa: أَنْعَمْتَ عَلَيْهِمْ — „denen Du Gunst erwiesen hast“. Dasselbe مْ steckt in هُمْ, in أَنْتُمْ und in عَلَيْكُمْ.'
  ],

  'gram-pron-hiya': [
    'Warum ist es in سُورَةُ الْقَدْرِ weiblich? Weil der Vers von لَيْلَة spricht, der Nacht — und لَيْلَة trägt die تَاء مَرْبُوطَة, ist also weiblich. هِيَ bezieht sich immer auf ein weibliches Wort, auch wenn es kein Mensch ist.',
    'هُوَ und هِيَ unterscheiden sich in einem Buchstaben: و für ihn, ي für sie. Genauso beim Verb — ذَهَبَ ohne alles für ihn, ذَهَبَتْ mit dem تْ für sie. Ein Zeichen macht den Unterschied, auf beiden Seiten.'
  ],

  'gram-pron-hunna': [
    'م für die Männer, ن für die Frauen — diese eine Regel trägt vier Wörter auf einmal: هُمْ und هُنَّ, أَنْتُمْ und أَنْتُنَّ. Wenn du dir merkst, dass das ن weiblich ist, hast du die Hälfte der Tabelle.',
    'Das ن bleibt nicht im Pronomen stehen, es wandert ins Verb: هُنَّ ذَهَبْنَ. Achte auf die Schadda — sie steht im Pronomen (هُنَّ), aber nicht in der Verbendung (ذَهَبْنَ).'
  ],

  'gram-pron-anta': [
    'اللَّهُمَّ أَنْتَ السَّلَامُ — das sprichst du nach jedem Gebet. Genau dieses أَنْتَ, und es ist die Anrede an Allah: „O Allah, Du bist der Friede.“ Wer das Gebet beendet, hat das Wort schon gesagt.',
    'أَنْتَ und أَنْتِ trennt ein einziges Zeichen: die Fatḥa oben spricht einen Mann an, die Kasra unten eine Frau. Und dasselbe Zeichen entscheidet beim Verb — ذَهَبْتَ gegen ذَهَبْتِ.'
  ],

  'gram-pron-antuma': [
    'أَنْتُمَا ist أَنْتُمْ mit dem Dual-Alif am Ende — dasselbe Alif wie bei هُمَا und bei رَكْعَتَانِ. Wo ein Alif hinten steht, sind genau zwei gemeint.',
    'Das ist die einzige Stelle der ganzen Tabelle, an der du nichts Zusätzliches lernen musst: أَنْتُمَا ذَهَبْتُمَا gilt für zwei Männer und für zwei Frauen. Vierzehn Pronomen, aber nur dreizehn verschiedene Verbformen — hier fällt eine weg.'
  ],

  'gram-pron-antum': [
    'السَّلَامُ عَلَيْكُمْ — du sagst es jeden Tag. Das كُمْ darin ist dasselbe مْ wie in أَنْتُمْ: die Anrede an mehrere Männer. Wer grüßen kann, hat die Endung schon im Ohr.',
    'لَكُمْ دِينُكُمْ — der letzte Vers von سُورَةُ الْكَافِرُونَ (109:6), die du auswendig kannst. Zweimal dasselbe كُمْ in vier Wörtern: „Euch eure Religion.“'
  ],

  'gram-pron-anti': [
    'Die Kasra ist im Arabischen das weibliche Zeichen der Anrede, und du kennst sie schon von der Besitzendung: اسْمُكِ heißt „dein Name“ zu einer Frau gesagt, اسْمُكَ zu einem Mann. Dasselbe Paar findest du bei أَنْتِ und أَنْتَ wieder.',
    'Bei أَنْتِ ذَهَبْتِ steht die Kasra zweimal — einmal am Pronomen, einmal am Verb. Das ist kein Zufall: die zweite Person nimmt ihre Endung direkt mit, und bei ihr ist es eben die Kasra.'
  ],

  'gram-pron-antunna': [
    'Stell die vier Anredeformen nebeneinander, dann siehst du das System: أَنْتَ ein Mann, أَنْتِ eine Frau, أَنْتُمْ mehrere Männer, أَنْتُنَّ mehrere Frauen. Das م ist männlich, das ن weiblich — genau wie bei هُمْ und هُنَّ.',
    'Die Schadda auf dem ن hat أَنْتُنَّ mit هُنَّ gemeinsam, und beide behalten sie auch im Verb: هُنَّ ذَهَبْنَ ohne, أَنْتُنَّ ذَهَبْتُنَّ mit. Merk dir die beiden als Paar — das ن gehört den Frauen.'
  ],

  'gram-pron-ana': [
    'وَلِيَ دِينِ — der Schluss von سُورَةُ الْكَافِرُونَ, die du auswendig kannst: „und mir meine Religion“. Dieselbe Sure sagt in Vers 4 أَنَا, und beide Male geht es um dasselbe Ich, das sich abgrenzt.',
    'أَنَا ist die eine Stelle, an der der Trick deines Lehrers NICHT greift: das Pronomen endet auf Alif, die Verbform aber auf ـْتُ. Merk dir stattdessen das Schlusspaar der Tabelle zusammen — أَنَا ذَهَبْتُ und نَحْنُ ذَهَبْنَا stehen immer nebeneinander.'
  ],

  'gram-pron-nahnu': [
    'إِيَّاكَ نَعْبُدُ — aus der Fātiḥa, die du in jedem Gebet sprichst: „Dir allein dienen wir.“ Das نَ vorn am Verb ist genau dieses „wir“. In der Vergangenheit steht dasselbe ن hinten statt vorn: نَحْنُ ذَهَبْنَا.',
    'نَا ist auch die Besitzendung für „unser“, und die kennst du aus dem Bittgebet: رَبَّنَا — „unser Herr“. Dasselbe نَا hängst du ans Verb. Und pass auf den Unterschied zu هُنَّ auf: ذَهَبْنَا mit Alif heißt „wir“, ذَهَبْنَ ohne Alif heißt „die Frauen“.'
  ],

  '46401': [
    'Das ت in الَّتِي ist dasselbe ت wie in der تَاء مَرْبُوطَة — wo das Wort weiblich ist, steht ein ت. Und wo keins steht, steht الَّذِي: الْكِتَابُ الَّذِي (كِتَاب männlich) gegen السَّيَّارَةُ الَّتِي (سَيَّارَة weiblich).',
    'Aus deinem Lektionstext: وَمَنْ هَذِهِ الْفَتَاةُ — „und wer ist dieses Mädchen“ — الَّتِي مَعَكِ؟ فَتَاة ist weiblich, also الَّتِي. Dein Lehrer geht in Folge 17 ab 32:06 zehn solcher Sätze durch: „muessen wir jetzt entscheiden, kommt الَّذِي rein, welche fuer maennliche Begriffe ist, oder الَّتِي rein fuer weibliche Begriffe.“'
  ],

  'gram-khayr': [
    'فَمَنْ يَعْمَلْ مِثْقَالَ ذَرَّةٍ — „wer im Gewicht eines Stäubchens" — خَيْرًا يَرَهُ — „Gutes tut, wird es sehen." Aus سُورَةُ الزَّلْزَلَة (99:7). ⭐ Achte auf die Endung: hier steht خَيْرًا mit Fatḥatān, also مَنْصُوب — es ist das, was getan wird, das Objekt von يَعْمَلْ. Dasselbe Wort, ein anderer Fall: das ist der Beweis, dass خَيْر ein اِسْم ist und keine Partikel.',
    'جَزَاكَ اللهُ خَيْرًا — die Formel, mit der man sich auf Arabisch bedankt: „möge Allah dir Gutes vergelten." ⭐ Wieder خَيْرًا مَنْصُوب, und aus demselben Grund: es ist das, was vergolten wird. Du hörst das Wort in dieser Wendung öfter als in jedem Satz aus dem Buch — und es steht dort in genau der Form, die du dir merken sollst.',
    'Aus deiner Dua „Auch für Ehegatten“: أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ (28:24) — „was Du an Gutem zu mir herabgesandt hast“. Hier steht خَيْر ohne Vergleich: nicht „besser“, sondern „das Gute“ selbst.'
  ],

  'gram-mawsul-alladhi': [
    'أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ · فَذَٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ — die ersten beiden Verse von سُورَةُ الْمَاعُون (107:1–2). ⭐ Zweimal hintereinander dasselbe الَّذِي, beide Male „derjenige, der …". Und im zweiten Vers steht ذَٰلِكَ direkt davor: ذَٰلِكَ zeigt hin, الَّذِي schließt an — das Hinweiswort und das Verbindungswort in einem Atemzug.',
    'الَّذِي يُوَسْوِسُ — „der einflüstert" — فِي صُدُورِ النَّاسِ — „in die Brüste der Menschen": der vorletzte Vers des Qurʾān (114:5). ⭐ Hier bezieht sich الَّذِي nicht auf einen Menschen, sondern auf الْوَسْوَاسِ aus dem Vers davor (114:4) — ein männliches Wort. Genau das ist die Regel: nicht ob Person oder Sache entscheidet zwischen الَّذِي und الَّتِي, sondern allein das Geschlecht des Wortes davor.'
  ],

  'gram-zarf-maa': [
    'مَعَ gehört zu den ظُرُوف, und die sehen alle gleich aus: تَحْتَ (unter) · أَمَامَ (vor) · خَلْفَ (hinter) · فَوْقَ (über) · عِنْدَ (bei). ⭐ Alle enden auf Fatḥa, und alle machen das folgende Wort مَجْرُور, ohne selbst ein حَرْف جَرّ zu sein. Fünf davon hast du schon — مَعَ ist das sechste am selben Muster.',
    'مَعَ steht fast nie allein: meistens hängt eine Besitzendung dran, und die kennst du alle einzeln als Karteikarte — مَعِي (mit mir) · مَعَكَ (mit dir, zu einem Mann) · مَعَكِ (mit dir, zu einer Frau) · مَعَهُ (mit ihm) · مَعَهَا (mit ihr). ⭐ Genau so steht es in deinem eigenen Beispielsatz: الْفَتَاةُ الَّتِي مَعَكِ — „das Mädchen, das bei dir ist". Nomen + Endung, also مُضَاف und مُضَاف إِلَيْهِ in einem Wort.'
  ],

  'gram-harf-an': [
    'ثُمَّ لَتُسْأَلُنَّ يَوْمَئِذٍ — „Dann werdet ihr an jenem Tag gefragt" — عَنِ النَّعِيمِ — „nach der Wonne". Der Schlussvers von سُورَةُ التَّكَاثُر (102:8), die du auswendig kannst. ⭐ Zwei Dinge auf einmal: النَّعِيمِ endet auf Kasra, weil عَنْ es مَجْرُور macht — und عَنْ selbst wird zu عَنِ, weil das nächste Wort mit اَلْ beginnt. Dieselbe Verbindung steht in سُورَةُ الْمَاعُون: عَنْ صَلَاتِهِمْ (107:5).',
    'عَنْ ist der achte im Bund. Dein Lehrer listet in der Musterlösung unter „nenne alle, die du bisher gelernt hast" acht حُرُوف الْجَرّ auf: مِنْ (aus/von) · إِلَى (zu/nach) · عَنْ (von/über) · عَلَى (auf) · فِي (in) · und dazu die drei, die am nächsten Wort kleben. ⭐ Alle acht tun dasselbe: sie machen das folgende Nomen مَجْرُور. Sieben davon standen in dieser App — عَنْ war das einzige, das fehlte.'
  ],

  /* ===== Pluralkarten: der gesunde Maskulinplural auf ـُونَ =====
     ⛔ Am 09.09.2026 gemessen: 122 Woerter haben eine Pluralkarte, und bei
     103 davon sprach KEIN geerbter Text vom Plural — sie erklaerten die
     Bedeutung, waehrend die Karte nach der Form fragt.
     ⭐ Diese 16 Texte stehen VOR den geerbten (js/lernen.js nimmt eigene
     Eintraege zuerst). Sie behaupten nichts: fuer jedes einzelne Wort wurde
     nachgerechnet, dass der Plural exakt „Singular ohne Tanwin + ـُونَ" ist —
     16 von 16. Die Beispiele sind seine eigenen Woerter, keine fremden.
     [[eselsbruecken_an_bekanntes_anknuepfen]] [[regeln_selbst_auswerten]] */
  '45772#pl': [   /* مُدَرِّسٌ → مُدَرِّسُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an مُدَرِّسٌ hängt sich nur ـُونَ — مُدَرِّسُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel بَارِدٌ → بَارِدُونَ und جَالِسٌ → جَالِسُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45787#pl': [   /* بَارِدٌ → بَارِدُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an بَارِدٌ hängt sich nur ـُونَ — بَارِدُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel جَالِسٌ → جَالِسُونَ und وَاقِفٌ → وَاقِفُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45789#pl': [   /* جَالِسٌ → جَالِسُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an جَالِسٌ hängt sich nur ـُونَ — جَالِسُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel وَاقِفٌ → وَاقِفُونَ und قَرِيبٌ → قَرِيبُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45790#pl': [   /* وَاقِفٌ → وَاقِفُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an وَاقِفٌ hängt sich nur ـُونَ — وَاقِفُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel قَرِيبٌ → قَرِيبُونَ und بَعِيدٌ → بَعِيدُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45793#pl': [   /* قَرِيبٌ → قَرِيبُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an قَرِيبٌ hängt sich nur ـُونَ — قَرِيبُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel بَعِيدٌ → بَعِيدُونَ und نَظِيفٌ → نَظِيفُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45794#pl': [   /* بَعِيدٌ → بَعِيدُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an بَعِيدٌ hängt sich nur ـُونَ — بَعِيدُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel نَظِيفٌ → نَظِيفُونَ und وَسِخٌ → وَسِخُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45795#pl': [   /* نَظِيفٌ → نَظِيفُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an نَظِيفٌ hängt sich nur ـُونَ — نَظِيفُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel وَسِخٌ → وَسِخُونَ und جَمِيلٌ → جَمِيلُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45796#pl': [   /* وَسِخٌ → وَسِخُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an وَسِخٌ hängt sich nur ـُونَ — وَسِخُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel جَمِيلٌ → جَمِيلُونَ und حُلْوٌ → حُلْوُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45805#pl': [   /* جَمِيلٌ → جَمِيلُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an جَمِيلٌ hängt sich nur ـُونَ — جَمِيلُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel حُلْوٌ → حُلْوُونَ und مُدِيرٌ → مُدِيرُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45806#pl': [   /* حُلْوٌ → حُلْوُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an حُلْوٌ hängt sich nur ـُونَ — حُلْوُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel مُدِيرٌ → مُدِيرُونَ und مُغْلَقٌ → مُغْلَقُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45820#pl': [   /* مُدِيرٌ → مُدِيرُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an مُدِيرٌ hängt sich nur ـُونَ — مُدِيرُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel مُغْلَقٌ → مُغْلَقُونَ und فَلَّاحٌ → فَلَّاحُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45837#pl': [   /* مُغْلَقٌ → مُغْلَقُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an مُغْلَقٌ hängt sich nur ـُونَ — مُغْلَقُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel فَلَّاحٌ → فَلَّاحُونَ und مُؤَذِّنٌ → مُؤَذِّنُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45845#pl': [   /* فَلَّاحٌ → فَلَّاحُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an فَلَّاحٌ hängt sich nur ـُونَ — فَلَّاحُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel مُؤَذِّنٌ → مُؤَذِّنُونَ und مُجْتَهِدٌ → مُجْتَهِدُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45866#pl': [   /* مُؤَذِّنٌ → مُؤَذِّنُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an مُؤَذِّنٌ hängt sich nur ـُونَ — مُؤَذِّنُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel مُجْتَهِدٌ → مُجْتَهِدُونَ und مَشْهُورٌ → مَشْهُورُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45881#pl': [   /* مُجْتَهِدٌ → مُجْتَهِدُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an مُجْتَهِدٌ hängt sich nur ـُونَ — مُجْتَهِدُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel مَشْهُورٌ → مَشْهُورُونَ und مُدَرِّسٌ → مُدَرِّسُونَ. Wer den Singular kann, kann diesen Plural.'
  ],
  '45882#pl': [   /* مَشْهُورٌ → مَشْهُورُونَ */
    '⭐ Dieser Plural ist kein neues Wort: an مَشْهُورٌ hängt sich nur ـُونَ — مَشْهُورُونَ. Umgestellt wird nichts, nur das Tanwin des Singulars fällt weg. ⚠️ 17 deiner Wörter machen das genau so, zum Beispiel مُدَرِّسٌ → مُدَرِّسُونَ und بَارِدٌ → بَارِدُونَ. Wer den Singular kann, kann diesen Plural.'
  ],

  /* ===== Pluralkarten: die Endung ـَات =====
     ⛔ Drei Sorten, jede Zeichen fuer Zeichen nachgerechnet (09.09.2026):
     8 Woerter mit ة, an dessen Stelle ات tritt · 2 ohne ة, wo ـَات angehaengt wird ·
     5, bei denen das Muster NICHT traegt (سَمَاءٌ, بِنْتٌ, أُمٌّ, مُسْتَشْفًى, أُخْتٌ).
     ⭐ Die dritte Sorte bekommt KEINEN Mustertext, sondern die Warnung davor —
     das ist die Stelle, an der man sich sonst verrechnet.
     [[regeln_selbst_auswerten]] [[eselsbruecken_an_bekanntes_anknuepfen]] */
  '45819#pl': [   /* جَامِعَةٌ → جَامِعَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — جَامِعَةٌ → جَامِعَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel سَيَّارَةٌ → سَيَّارَاتٌ und دَرَّاجَةٌ → دَرَّاجَاتٌ.'
  ],
  '45832#pl': [   /* سَيَّارَةٌ → سَيَّارَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — سَيَّارَةٌ → سَيَّارَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel دَرَّاجَةٌ → دَرَّاجَاتٌ und ثَلَّاجَةٌ → ثَلَّاجَاتٌ.'
  ],
  '45843#pl': [   /* دَرَّاجَةٌ → دَرَّاجَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — دَرَّاجَةٌ → دَرَّاجَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel ثَلَّاجَةٌ → ثَلَّاجَاتٌ und مُمَرِّضَةٌ → مُمَرِّضَاتٌ.'
  ],
  '45848#pl': [   /* ثَلَّاجَةٌ → ثَلَّاجَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — ثَلَّاجَةٌ → ثَلَّاجَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel مُمَرِّضَةٌ → مُمَرِّضَاتٌ und لُغَةٌ → لُغَاتٌ.'
  ],
  '45864#pl': [   /* مُمَرِّضَةٌ → مُمَرِّضَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — مُمَرِّضَةٌ → مُمَرِّضَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel لُغَةٌ → لُغَاتٌ und مَكْتَبَةٌ → مَكْتَبَاتٌ.'
  ],
  '45879#pl': [   /* لُغَةٌ → لُغَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — لُغَةٌ → لُغَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel مَكْتَبَةٌ → مَكْتَبَاتٌ und ثَانَوِيَّةٌ → ثَانَوِيَّاتٌ.'
  ],
  '45890#pl': [   /* مَكْتَبَةٌ → مَكْتَبَاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — مَكْتَبَةٌ → مَكْتَبَاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel ثَانَوِيَّةٌ → ثَانَوِيَّاتٌ und جَامِعَةٌ → جَامِعَاتٌ.'
  ],
  '45895#pl': [   /* ثَانَوِيَّةٌ → ثَانَوِيَّاتٌ */
    '⭐ Hier musst du nichts umbauen: das ة des Singulars macht Platz, ات tritt an seine Stelle — ثَانَوِيَّةٌ → ثَانَوِيَّاتٌ. ⚠️ 8 deiner Wörter mit ة gehen genau so, zum Beispiel جَامِعَةٌ → جَامِعَاتٌ und سَيَّارَةٌ → سَيَّارَاتٌ.'
  ],
  '45822#pl': [   /* حَمَّامٌ → حَمَّامَاتٌ */
    '⭐ Der Singular bleibt ganz stehen, ـَات kommt einfach dahinter: حَمَّامٌ → حَمَّامَاتٌ. ⚠️ Bei deinen Wörtern mit ة macht dieselbe Endung etwas anderes — dort tritt ات an die Stelle des ة (جَامِعَةٌ → جَامِعَاتٌ). Gleiche Endung, zwei Wege dorthin.'
  ],
  '45892#pl': [   /* مُسْتَوْصَفٌ → مُسْتَوْصَفَاتٌ */
    '⭐ Der Singular bleibt ganz stehen, ـَات kommt einfach dahinter: مُسْتَوْصَفٌ → مُسْتَوْصَفَاتٌ. ⚠️ Bei deinen Wörtern mit ة macht dieselbe Endung etwas anderes — dort tritt ات an die Stelle des ة (سَيَّارَةٌ → سَيَّارَاتٌ). Gleiche Endung, zwei Wege dorthin.'
  ],
  '45824#pl': [   /* سَمَاءٌ → سَمَاوَاتٌ */
    '⚠️ Hier trägt das Muster NICHT. Bei deinen anderen ـَات-Wörtern tritt ات einfach an die Stelle des ة (جَامِعَةٌ → جَامِعَاتٌ) — سَمَاءٌ → سَمَاوَاتٌ geht diesen Weg nicht: die Form ändert sich davor. ⭐ Genau deshalb ist dieses Wort einzeln zu merken, und genau deshalb steht es hier.'
  ],
  '45838#pl': [   /* بِنْتٌ → بَنَاتٌ */
    '⚠️ Hier trägt das Muster NICHT. Bei deinen anderen ـَات-Wörtern tritt ات einfach an die Stelle des ة (سَيَّارَةٌ → سَيَّارَاتٌ) — بِنْتٌ → بَنَاتٌ geht diesen Weg nicht: die Form ändert sich davor. ⭐ Genau deshalb ist dieses Wort einzeln zu merken, und genau deshalb steht es hier.'
  ],
  '45846#pl': [   /* أُمٌّ → أُمَّهَاتٌ */
    'أُمٌّ → أُمَّهَاتٌ. Dein Aufhänger: Ummahāt al-Muʾminīn — „die Mütter der Gläubigen“.',
    '⚠️ Hier trägt das Muster NICHT. Bei deinen anderen ـَات-Wörtern tritt ات einfach an die Stelle des ة (دَرَّاجَةٌ → دَرَّاجَاتٌ) — أُمٌّ → أُمَّهَاتٌ geht diesen Weg nicht: die Form ändert sich davor. ⭐ Genau deshalb ist dieses Wort einzeln zu merken, und genau deshalb steht es hier.'
  ],
  '45874#pl': [   /* مُسْتَشْفًى → مُسْتَشْفَيَاتٌ */
    '⚠️ Hier trägt das Muster NICHT. Bei deinen anderen ـَات-Wörtern tritt ات einfach an die Stelle des ة (ثَلَّاجَةٌ → ثَلَّاجَاتٌ) — مُسْتَشْفًى → مُسْتَشْفَيَاتٌ geht diesen Weg nicht: die Form ändert sich davor. ⭐ Genau deshalb ist dieses Wort einzeln zu merken, und genau deshalb steht es hier.'
  ],
  'madina1-l6-ucht#pl': [   /* أُخْتٌ → أَخَوَاتٌ */
    '⚠️ Hier trägt das Muster NICHT. Bei deinen anderen ـَات-Wörtern tritt ات einfach an die Stelle des ة (مُمَرِّضَةٌ → مُمَرِّضَاتٌ) — أُخْتٌ → أَخَوَاتٌ geht diesen Weg nicht: die Form ändert sich davor. ⭐ Genau deshalb ist dieses Wort einzeln zu merken, und genau deshalb steht es hier.'
  ],

  /* ===== Pluralkarten: die gebrochenen Plurale =====
     ⛔ KEINE Wurzelableitung — bei schwachen Radikalen ginge sie schief
     (طَوِيل hat vier Buchstaben, die Wurzel drei). Geprueft wurde die FORM
     DES PLURALS gegen eine Schablone, Zeichen fuer Zeichen; nur was passt,
     hat einen Text bekommen, und der Text sagt genau das Gemessene.
     Gruppen ab drei Woertern (09.09.2026): فِعَال 11 · أَفْعَال 12 · فُعُول 9 · فُعُل 5
     [[regeln_selbst_auswerten]] [[skelettvergleich_wirft_information_weg]] */
  '45764#pl': [   /* فِعَال: رَجُلٌ → رِجَالٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — رَجُلٌ → رِجَالٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel كَلْبٌ → كِلَابٌ und جَمَلٌ → جِمَالٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45766#pl': [   /* فِعَال: كَلْبٌ → كِلَابٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — كَلْبٌ → كِلَابٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel جَمَلٌ → جِمَالٌ und طَوِيلٌ → طِوَالٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45770#pl': [   /* فِعَال: جَمَلٌ → جِمَالٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — جَمَلٌ → جِمَالٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel طَوِيلٌ → طِوَالٌ und قَصِيرٌ → قِصَارٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45785#pl': [   /* فِعَال: طَوِيلٌ → طِوَالٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — طَوِيلٌ → طِوَالٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel قَصِيرٌ → قِصَارٌ und صَغِيرٌ → صِغَارٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45786#pl': [   /* فِعَال: قَصِيرٌ → قِصَارٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — قَصِيرٌ → قِصَارٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel صَغِيرٌ → صِغَارٌ und كَبِيرٌ → كِبَارٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45797#pl': [   /* فِعَال: صَغِيرٌ → صِغَارٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — صَغِيرٌ → صِغَارٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel كَبِيرٌ → كِبَارٌ und خَفِيفٌ → خِفَافٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45798#pl': [   /* فِعَال: كَبِيرٌ → كِبَارٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — كَبِيرٌ → كِبَارٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel خَفِيفٌ → خِفَافٌ und ثَقِيلٌ → ثِقَالٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45799#pl': [   /* فِعَال: خَفِيفٌ → خِفَافٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — خَفِيفٌ → خِفَافٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel ثَقِيلٌ → ثِقَالٌ und سَرِيعٌ → سِرَاعٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45800#pl': [   /* فِعَال: ثَقِيلٌ → ثِقَالٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — ثَقِيلٌ → ثِقَالٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel سَرِيعٌ → سِرَاعٌ und صَعْبٌ → صِعَابٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45859#pl': [   /* فِعَال: سَرِيعٌ → سِرَاعٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — سَرِيعٌ → سِرَاعٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel صَعْبٌ → صِعَابٌ und رَجُلٌ → رِجَالٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45884#pl': [   /* فِعَال: صَعْبٌ → صِعَابٌ */
    '⭐ Die Form heißt فِعَال: erster Buchstabe mit Kasra, dann ein ا vor dem letzten — صَعْبٌ → صِعَابٌ. ⚠️ 11 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel رَجُلٌ → رِجَالٌ und كَلْبٌ → كِلَابٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45753#pl': [   /* أَفْعَال: بَابٌ → أَبْوَابٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — بَابٌ → أَبْوَابٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel قَلَمٌ → أَقْلَامٌ und وَلَدٌ → أَوْلَادٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45755#pl': [   /* أَفْعَال: قَلَمٌ → أَقْلَامٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — قَلَمٌ → أَقْلَامٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel وَلَدٌ → أَوْلَادٌ und لَبَنٌ → أَلْبَانٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45762#pl': [   /* أَفْعَال: وَلَدٌ → أَوْلَادٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — وَلَدٌ → أَوْلَادٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel لَبَنٌ → أَلْبَانٌ und وَرَقٌ → أَوْرَاقٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45782#pl': [   /* أَفْعَال: لَبَنٌ → أَلْبَانٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — لَبَنٌ → أَلْبَانٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel وَرَقٌ → أَوْرَاقٌ und سُوقٌ → أَسْوَاقٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45801#pl': [   /* أَفْعَال: وَرَقٌ → أَوْرَاقٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — وَرَقٌ → أَوْرَاقٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel سُوقٌ → أَسْوَاقٌ und عَمٌّ → أَعْمَامٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45818#pl': [   /* أَفْعَال: سُوقٌ → أَسْوَاقٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — سُوقٌ → أَسْوَاقٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel عَمٌّ → أَعْمَامٌ und اِبْنٌ → أَبْنَاءٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45829#pl': [   /* أَفْعَال: عَمٌّ → أَعْمَامٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — عَمٌّ → أَعْمَامٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel اِبْنٌ → أَبْنَاءٌ und خَالٌ → أَخْوَالٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45830#pl': [   /* أَفْعَال: اِبْنٌ → أَبْنَاءٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — اِبْنٌ → أَبْنَاءٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel خَالٌ → أَخْوَالٌ und اِسْمٌ → أَسْمَاءٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45835#pl': [   /* أَفْعَال: خَالٌ → أَخْوَالٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — خَالٌ → أَخْوَالٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel اِسْمٌ → أَسْمَاءٌ und فَمٌ → أَفْوَاهٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45839#pl': [   /* أَفْعَال: اِسْمٌ → أَسْمَاءٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — اِسْمٌ → أَسْمَاءٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel فَمٌ → أَفْوَاهٌ und كُوبٌ → أَكْوَابٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45853#pl': [   /* أَفْعَال: فَمٌ → أَفْوَاهٌ */
    'فَمٌ → أَفْوَاهٌ. Dasselbe Muster wie أَبْوَابٌ (Türen) und أَقْلَامٌ (Stifte) — nur tauchen das w und das h erst in der Mehrzahl auf.',
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — فَمٌ → أَفْوَاهٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel كُوبٌ → أَكْوَابٌ und بَابٌ → أَبْوَابٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45889#pl': [   /* أَفْعَال: كُوبٌ → أَكْوَابٌ */
    '⭐ Die Form heißt أَفْعَال: vorne kommt ein أَ dazu, und vor den letzten Buchstaben ein ا — كُوبٌ → أَكْوَابٌ. ⚠️ 12 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel بَابٌ → أَبْوَابٌ und قَلَمٌ → أَقْلَامٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45751#pl': [   /* فُعُول: بَيْتٌ → بُيُوتٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — بَيْتٌ → بُيُوتٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel نَجْمٌ → نُجُومٌ und دِيكٌ → دُيُوكٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45760#pl': [   /* فُعُول: نَجْمٌ → نُجُومٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — نَجْمٌ → نُجُومٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel دِيكٌ → دُيُوكٌ und فَصْلٌ → فُصُولٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45771#pl': [   /* فُعُول: دِيكٌ → دُيُوكٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — دِيكٌ → دُيُوكٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel فَصْلٌ → فُصُولٌ und أَنْفٌ → أُنُوفٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45825#pl': [   /* فُعُول: فَصْلٌ → فُصُولٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — فَصْلٌ → فُصُولٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel أَنْفٌ → أُنُوفٌ und قِدْرٌ → قُدُورٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45852#pl': [   /* فُعُول: أَنْفٌ → أُنُوفٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — أَنْفٌ → أُنُوفٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel قِدْرٌ → قُدُورٌ und عَيْنٌ → عُيُونٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45854#pl': [   /* فُعُول: قِدْرٌ → قُدُورٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — قِدْرٌ → قُدُورٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel عَيْنٌ → عُيُونٌ und طَائِرٌ → طُيُورٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45856#pl': [   /* فُعُول: عَيْنٌ → عُيُونٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — عَيْنٌ → عُيُونٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel طَائِرٌ → طُيُورٌ und سَهْلٌ → سُهُولٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45877#pl': [   /* فُعُول: طَائِرٌ → طُيُورٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — طَائِرٌ → طُيُورٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel سَهْلٌ → سُهُولٌ und بَيْتٌ → بُيُوتٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45880#pl': [   /* فُعُول: سَهْلٌ → سُهُولٌ */
    '⭐ Die Form heißt فُعُول: zweimal Damma, dann ein و vor dem letzten Buchstaben — سَهْلٌ → سُهُولٌ. ⚠️ 9 deiner Wörter bilden den Plural nach genau dieser Form, zum Beispiel بَيْتٌ → بُيُوتٌ und نَجْمٌ → نُجُومٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45754#pl': [   /* فُعُل: كِتَابٌ → كُتُبٌ */
    '⭐ Die Form heißt فُعُل: der lange Vokal in der Mitte fällt weg (ا), übrig bleiben drei Buchstaben mit zweimal Damma — كِتَابٌ → كُتُبٌ. ⚠️ 5 deiner Wörter bilden den Plural nach dieser Form, zum Beispiel حِمَارٌ → حُمُرٌ und جَدِيدٌ → جُدُدٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45768#pl': [   /* فُعُل: حِمَارٌ → حُمُرٌ */
    '⭐ Die Form heißt فُعُل: der lange Vokal in der Mitte fällt weg (ا), übrig bleiben drei Buchstaben mit zweimal Damma — حِمَارٌ → حُمُرٌ. ⚠️ 5 deiner Wörter bilden den Plural nach dieser Form, zum Beispiel جَدِيدٌ → جُدُدٌ und رَسُولٌ → رُسُلٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45791#pl': [   /* فُعُل: جَدِيدٌ → جُدُدٌ */
    '⭐ Die Form heißt فُعُل: der lange Vokal in der Mitte fällt weg (ي), übrig bleiben drei Buchstaben mit zweimal Damma — جَدِيدٌ → جُدُدٌ. ⚠️ 5 deiner Wörter bilden den Plural nach dieser Form, zum Beispiel رَسُولٌ → رُسُلٌ und مَدِينَةٌ → مُدُنٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45827#pl': [   /* فُعُل: رَسُولٌ → رُسُلٌ */
    '⭐ Die Form heißt فُعُل: der lange Vokal in der Mitte fällt weg (و), übrig bleiben drei Buchstaben mit zweimal Damma — رَسُولٌ → رُسُلٌ. ⚠️ 5 deiner Wörter bilden den Plural nach dieser Form, zum Beispiel مَدِينَةٌ → مُدُنٌ und كِتَابٌ → كُتُبٌ. Wer eines davon sieht, kennt die anderen.'
  ],
  '45885#pl': [   /* فُعُل: مَدِينَةٌ → مُدُنٌ */
    '⭐ Die Form heißt فُعُل: der lange Vokal (ي) UND das ة fallen weg, übrig bleiben drei Buchstaben mit zweimal Damma — مَدِينَةٌ → مُدُنٌ. ⚠️ 5 deiner Wörter bilden den Plural nach dieser Form, zum Beispiel كِتَابٌ → كُتُبٌ und حِمَارٌ → حُمُرٌ. Wer eines davon sieht, kennt die anderen.'
  ],

  /* ===== Pluralkarten: die Formen mit مَـ =====
     Gemessen am 09.09.2026: مَفَاعِل 6 · مَفَاعِيل 3.
     ⛔ Getrennt gezaehlt, weil beide mit مَـ anfangen: eine erste Fassung
     schrieb „alle deine Plurale mit مَـ" und behauptete damit zehn, wo die
     Schablone sechs traf. Jeder Text nennt nur die Zahl SEINER Gruppe.
     ⭐ Zweite gemessene Aussage: der Schluss traegt ein einfaches Damma und
     kein Tanwin — مَمْنُوع مِنَ الصَّرْف, dieselbe Kategorie wie in js/irab.js.
     [[sammelaussage_einzeln_belegen]] [[regeln_selbst_auswerten]] */
  '45752#pl': [   /* مَسْجِدٌ → مَسَاجِدُ */
    '⭐ Die Form heißt مَفَاعِل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مَسْجِدٌ → مَسَاجِدُ. Genauso مَكْتَبٌ → مَكَاتِبُ und مَدْرَسَةٌ → مَدَارِسُ (6 Wörter bei dir, dazu 3 mit einem ي mehr). ⚠️ Sieh dir das ENDE an: مَسَاجِدُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45757#pl': [   /* مَكْتَبٌ → مَكَاتِبُ */
    '⭐ Die Form heißt مَفَاعِل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مَكْتَبٌ → مَكَاتِبُ. Genauso مَدْرَسَةٌ → مَدَارِسُ und مَطْبَخٌ → مَطَابِخُ (6 Wörter bei dir, dazu 3 mit einem ي mehr). ⚠️ Sieh dir das ENDE an: مَكَاتِبُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45817#pl': [   /* مَدْرَسَةٌ → مَدَارِسُ */
    '⭐ Die Form heißt مَفَاعِل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مَدْرَسَةٌ → مَدَارِسُ. Genauso مَطْبَخٌ → مَطَابِخُ und مِلْعَقَةٌ → مَلَاعِقُ (6 Wörter bei dir, dazu 3 mit einem ي mehr). ⚠️ Sieh dir das ENDE an: مَدَارِسُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45823#pl': [   /* مَطْبَخٌ → مَطَابِخُ */
    '⭐ Die Form heißt مَفَاعِل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مَطْبَخٌ → مَطَابِخُ. Genauso مِلْعَقَةٌ → مَلَاعِقُ und مِرْوَحَةٌ → مَرَاوِحُ (6 Wörter bei dir, dazu 3 mit einem ي mehr). ⚠️ Sieh dir das ENDE an: مَطَابِخُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45844#pl': [   /* مِلْعَقَةٌ → مَلَاعِقُ */
    '⭐ Die Form heißt مَفَاعِل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مِلْعَقَةٌ → مَلَاعِقُ. Genauso مِرْوَحَةٌ → مَرَاوِحُ und مَسْجِدٌ → مَسَاجِدُ (6 Wörter bei dir, dazu 3 mit einem ي mehr). ⚠️ Sieh dir das ENDE an: مَلَاعِقُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45893#pl': [   /* مِرْوَحَةٌ → مَرَاوِحُ */
    '⭐ Die Form heißt مَفَاعِل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مِرْوَحَةٌ → مَرَاوِحُ. Genauso مَسْجِدٌ → مَسَاجِدُ und مَكْتَبٌ → مَكَاتِبُ (6 Wörter bei dir, dazu 3 mit einem ي mehr). ⚠️ Sieh dir das ENDE an: مَرَاوِحُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45756#pl': [   /* مِفْتَاحٌ → مَفَاتِيحُ */
    '⭐ Die Form heißt مَفَاعِيل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مِفْتَاحٌ → مَفَاتِيحُ. Genauso مِنْدِيلٌ → مَنَادِيلُ und مِرْحَاضٌ → مَرَاحِيضُ (3 Wörter bei dir; die anderen 6 dieser Art haben ein ي weniger). ⚠️ Sieh dir das ENDE an: مَفَاتِيحُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45773#pl': [   /* مِنْدِيلٌ → مَنَادِيلُ */
    '⭐ Die Form heißt مَفَاعِيل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مِنْدِيلٌ → مَنَادِيلُ. Genauso مِرْحَاضٌ → مَرَاحِيضُ und مِفْتَاحٌ → مَفَاتِيحُ (3 Wörter bei dir; die anderen 6 dieser Art haben ein ي weniger). ⚠️ Sieh dir das ENDE an: مَنَادِيلُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],
  '45826#pl': [   /* مِرْحَاضٌ → مَرَاحِيضُ */
    '⭐ Die Form heißt مَفَاعِيل: das مَ bleibt vorn, dahinter kommt ein ا, und vor dem Schluss steht ein Kasra — مِرْحَاضٌ → مَرَاحِيضُ. Genauso مِفْتَاحٌ → مَفَاتِيحُ und مِنْدِيلٌ → مَنَادِيلُ (3 Wörter bei dir; die anderen 6 dieser Art haben ein ي weniger). ⚠️ Sieh dir das ENDE an: مَرَاحِيضُ trägt ein einfaches Damma, KEIN Tanwin. Diese Pluralform ist مَمْنُوع مِنَ الصَّرْف — sie bekommt nie ein ـٌ.'
  ],

  'gram-mubtada': [
    '⭐ Der kürzeste Nominalsatz, den du kennst, steht im Gebet: اللَّهُ أَكْبَرُ. اللَّهُ ist der مُبْتَدَأ — das, worum es geht; أَكْبَرُ ist das, was darüber gesagt wird. Kein Verb, und trotzdem ein vollständiger Satz.',
    'Auch die Fātiḥa fängt so an: الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ (1:2). الْحَمْدُ ist der مُبْتَدَأ und trägt deshalb ein Damma. ⭐ Die Frage beim Lesen lautet immer gleich: Worüber wird hier geredet? Die Antwort ist der مُبْتَدَأ.'
  ],

  'gram-khabar': [
    'Die Schahāda ist ein Nominalsatz: مُحَمَّدٌ رَسُولُ اللَّهِ. مُحَمَّدٌ ist der مُبْتَدَأ, رَسُولُ اللَّهِ ist der خَبَر — das, was über ihn ausgesagt wird. Streich den خَبَر weg, und es bleibt nur ein Name übrig, kein Satz.',
    'Zwei Wörter, ein ganzer Satz: اللَّهُ الصَّمَدُ (112:2), aus einer Sure, die du auswendig kannst. الصَّمَدُ ist der خَبَر. ⭐ Sieh auf die Endungen: beide Wörter tragen ein Damma.'
  ],

  'gram-mansub': [
    'Die Namen der drei Fälle sind alle nach demselben Muster gebaut: مَرْفُوع, مَنْصُوب, مَجْرُور. ⭐ Du kennst das Muster schon von مَشْهُورٌ (berühmt) und von deinem eigenen Wort مَكْسُورٌ (kaputt), und deine Karte اِسْمٌ مَجْرُورٌ trägt es im Namen. Ein Muster, und die halbe Grammatikliste liest sich von selbst.',
    'Ein مَنْصُوب zum Anfassen: إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ (108:1). الْكَوْثَرَ endet auf Fatha, weil es das ist, was gegeben wurde. Wen oder was? Genau danach fragt der Akkusativ.'
  ],

  'gram-harf': [
    'Der Satz, mit dem du jede Sure beginnst, fängt mit einem حَرْف an: بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. Das بِ ist ein حَرْف — allein bedeutet es nichts, erst am Wort wird es zu „im, mit". Genau das macht ein حَرْف aus: es steht nie für sich.',
    'Vier deiner Karten sind حَرْف, und alle vier haben dasselbe Problem: فِي, عَلَى, مِنْ, إِلَى lassen sich einzeln kaum übersetzen. ⭐ Das ist der Test: Kannst du ein Wort allein hinstellen, ist es اِسْم oder فِعْل. Braucht es einen Nachbarn, ist es حَرْف.'
  ],

  'gram-fil': [
    'In jeder Rakʿa sprichst du einen Befehl: ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ — „leite uns den geraden Weg“ (1:6). ٱهْدِنَا ist ein فِعْل — ein Befehl ist immer ein فِعْل. ⭐ Und al-Falaq hat die Vergangenheit: مِن شَرِّ مَا خَلَقَ — خَلَقَ, „er erschuf“ (113:2).',
    'In قُلْ أَعُوذُ بِرَبِّ النَّاسِ (114:1) stehen zwei فِعْل direkt nebeneinander: قُلْ ist der Befehl „sag", أَعُوذُ die Gegenwart „ich nehme Zuflucht". ⭐ Daran erkennst du ein فِعْل: es hat eine Zeit. Ein اِسْم hat keine.'
  ],

  'gram-madd': [
    'Vier deiner Karten zeigen den مَدّ im Schriftbild: كِتَابٌ, بَابٌ, مَاءٌ, سَمَاءٌ. Überall steht ein ا hinter einer Fatha, und überall liest du das a lang. ⭐ Das ا ist hier kein eigener Laut, es ist die Dehnung des Vokals davor.',
    'سُورَةُ النَّاس, die du auswendig kannst, hämmert es ein: النَّاسِ steht in jedem Vers, und jedes Mal ziehst du das a in die Länge — an-nās. Das ا nach der Fatha ist der مَدّ.'
  ],

  'gram-mutabaqa': [
    'An zwei deiner Karten siehst du es nebeneinander: مُدَرِّسٌ جَدِيدٌ (ein neuer Lehrer), aber مَدْرَسَةٌ جَدِيدَةٌ (eine neue Schule). Dasselbe Eigenschaftswort, zweimal anders geschrieben — weil مَدْرَسَةٌ die Tāʾ marbūṭa trägt. Das ist مُطَابَقَة: das zweite Wort zieht mit.',
    'Auch im Quran: وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ (111:4). حَمَّالَةَ trägt die Tāʾ marbūṭa, weil von einer Frau die Rede ist. ⭐ Wer das Geschlecht des ersten Worts kennt, weiß schon, wie das zweite endet.'
  ],

  'gram-madi': [
    'Ein Vers zeigt den Baukasten deines Lehrers in einer Zeile: تَبَّتْ يَدَا أَبِي لَهَبٍ — und am Versende noch einmal وَتَبَّ (111:1). Zweimal dasselbe Verb im مَاضِي: einmal mit der Endung ـتْ, einmal ohne. Der Stamm bleibt, nur die Endung wechselt.',
    'Das Musterwort für „Verb" steht selbst im مَاضِي: كَيْفَ فَعَلَ رَبُّكَ (105:1) — „wie dein Herr verfuhr". فَعَلَ ist erledigt, vorbei; genau das heißt اَلْمَاضِي.'
  ],

  'gram-tanwin': [
    'Die kürzeste Sure, die du kannst, zeigt beides in zwei Versen: أَحَدٌ (112:1) endet auf zwei Damma — das ist التَّنْوِينُ, du hörst -un. Im Vers danach steht الصَّمَدُ (112:2) mit nur einem Damma. ⭐ Der Unterschied ist das الْ.',
    'Zähl deine Karten durch: بَيْتٌ, كِتَابٌ, قَلَمٌ, رَجُلٌ — fast alle enden auf zwei Damma. Setz الْ davor, und das zweite fällt weg: وَالْقَلَمُ trägt nur noch eins. التَّنْوِينُ und der Artikel vertragen sich nicht.'
  ],

  'gram-kasra': [
    'In قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ (113:1) steht sie dreimal: unter dem بِ, unter dem ب von رَبِّ und am Ende von الْفَلَقِ. ⭐ Das ist der Zusammenhang, den du dir hier merken kannst: steht ein حَرْفُ الْجَرِّ davor, endet das Wort danach auf كَسْرَة.',
    'Du liest sie längst, ohne sie zu benennen: das i in مِنْ, in فِي, in بِنْتٌ, in رِجْلٌ ist jedes Mal eine كَسْرَة. ⭐ Merk dir die Richtung: Damma und Fatha stehen oben, die كَسْرَة als einzige unten.'
  ],

  'gram-taschkil': [
    'Zähl es an einem einzigen deiner Wörter ab: مُدَرِّسٌ trägt ein Damma, eine Fatha, eine Schadda mit Kasra und am Ende das Tanwīn-Damma. Nimm alles davon weg, und es bleibt ein nacktes Gerüst aus vier Buchstaben übrig. Was du weggenommen hast, war تَشْكِيل.',
    'Der Quran ist der einzige arabische Text, der durchgehend تَشْكِيل trägt — deshalb kannst du سُورَةُ الْإِخْلَاص laut lesen, auch wenn du nicht jedes Wort kennst. In einer arabischen Zeitung steht nichts davon; dort muss man die Wörter schon können.'
  ],

  'gram-hamzat-wasl': [
    'Du sprichst sie in al-Iḫlāṣ: قُلْ هُوَ ٱللَّهُ أَحَدٌ (112:1). Geschrieben steht ٱللَّهُ mit Alif, gesprochen wird huwa-llāhu — kein a vor dem l. Das Alif steht noch da, gehört wird es nicht. Das ist die هَمْزَة وَصْل.',
    'Zwei deiner Karten fangen damit an: اِسْمٌ und اِبْنٌ. Sprichst du sie allein, hörst du das i am Anfang; steht ein Wort davor, fällt es weg. ⭐ Daran erkennst du die هَمْزَة وَصْل: sie ist eine Anlaufhilfe, kein eigener Laut.'
  ],

  'gram-jumla-filiya': [
    'سُورَةُ النَّصْر fängt genau so an: إِذَا جَاءَ نَصْرُ اللَّهِ (110:1) — erst جَاءَ (kam), dann نَصْرُ اللَّهِ (Allahs Hilfe). Im Deutschen ginge diese Reihenfolge nicht. ⭐ Steht das Verb vorn, ist es eine جُمْلَة فِعْلِيَّة.',
    'Zwei Suren, die du kannst, machen den Unterschied auf: In سُورَةُ الْإِخْلَاص folgt auf قُلْ der Satz هُوَ اللَّهُ أَحَدٌ — ein Nomen zuerst, also جُمْلَة اِسْمِيَّة. سُورَةُ النَّصْر dagegen setzt إِذَا جَاءَ an den Anfang — ein Verb, also جُمْلَة فِعْلِيَّة. Das erste Wort entscheidet.'
  ],

  'gram-taqdim': [
    'Die Fātiḥa führt es vor: إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ (1:5). Nicht „wir dienen Dir", sondern „Dir allein dienen wir" — das إِيَّاكَ steht vor dem Verb, und genau deshalb heißt es „allein". Das ist تَقْدِيم: was vorn steht, ist betont.',
    '⭐ Dieselbe Wurzel ق د م steckt in قَدِيمٌ (alt), das du schon hast: was قَدِيم ist, liegt weit vorn in der Zeit. تَقْدِيم ist genau das — etwas nach vorne stellen.'
  ],

  'gram-irab': [
    '⭐ Dieselbe Wurzel ع ر ب wie in عَرَبِيَّةٌ (arabisch), das du schon hast. إِعْرَاب heißt so viel wie „deutlich machen" — und deutlich wird durch die Endung, welche Rolle ein Wort im Satz hat. Ohne sie sieht man es dem Wort nicht an.',
    'Du hast zwei إِعْرَاب-Karten, ohne es zu merken: حَرْفُ الْجَرِّ und اِسْمٌ مَجْرُورٌ. Die erste ist der Auslöser, die zweite das Ergebnis — und das Ergebnis liest man am Wortende ab. Genau das ist إِعْرَاب.'
  ],

  /* ⭐ Die vier Hinweiswörter für zwei (16.09.2026, aus seiner Musterlösung).
     Arabisch nur, was in seinem Material steht: هَذَا, هَذِهِ, ذَلِكَ, تِلْكَ, هُمَا,
     كَ — und die vier Wörter selbst. Die Zerlegung („vorne das hā weg, hinten
     das kāf dran") ist am Schriftbild der Paare abzulesen, nicht erfunden. */
  'gram-isara-hadhani': [
    'Zwei in der Nähe, männlich: هَذَانِ. Die Idee „zwei" kennst du schon von deiner Pronomen-Karte هُمَا (sie beide) — hier zeigt man mit dem Finger auf die beiden.',
    '⭐ Stell dir هَذَا vor und verdopple es: aus „dieser" wird „diese beiden". Deine Musterlösung schreibt sie untereinander: هَذَا, هَذِهِ, هَذَانِ.'
  ],

  'gram-isara-hatani': [
    'Das weibliche Paar in der Nähe: هَاتَانِ. Wie هَذِهِ zeigt es auf Nahes und Weibliches — nur eben auf zwei.',
    '⭐ Merk dir das t: هَاتَانِ (nah) und تَانِكَ (fern) sind beide weiblich, beide für zwei, und in beiden steckt tā.'
  ],

  'gram-isara-dhanika': [
    'Das كَ am Ende heißt: weiter weg — wie bei ذَلِكَ und تِلْكَ. ذَانِكَ ist das männliche Paar in der Ferne.',
    '⭐ هَذَانِ und ذَانِكَ sind Zwillinge, nah und fern: nimm vom ersten das hā vorne weg und häng hinten das كَ der Ferne an.'
  ],

  'gram-isara-tanika': [
    'Das weibliche Paar in der Ferne: تَانِكَ. Es endet wie تِلْكَ auf كَ, das Zeichen der Entfernung.',
    '⭐ هَاتَانِ und تَانِكَ sind Zwillinge, nah und fern: nimm vom nahen das hā vorne weg und häng hinten كَ an — schon ist es fern.'
  ],

  /* ⭐ Fragewörter aus seiner Musterlösung (16.09.2026). Arabisch nur aus seinem
     Material: istifham-madha-01, die Karte f19-fragen, lehrbuch-saetze.js. */
  'gram-frage-madha': [
    'مَاذَا ist dasselbe wie مَا هَذَا — so erklärt es Sharḥ Madīnah. Es fragt nach Sachen, nicht nach Personen: für Personen nimmst du مَنْ.',
    '⭐ Frag nach dem Tisch: مَاذَا عَلَى الْمَكْتَبِ؟ Die Antwort ist eine Sache, الْقَلَمُ. Wäre die Antwort ein Mensch, hieße die Frage مَنْ.'
  ],

  'gram-frage-kam': [
    'كَمْ fragt nach einer Zahl: wie viele? Die Antwort ist eine Menge — so wie auf deiner Karte: كَمْ طَالِبًا فِي الْفَصْلِ؟',
    '⭐ Sieh dir das Beispiel genau an: nach كَمْ steht طَالِبًا mit Fatḥatān, nicht طَالِبٌ.'
  ],

  'gram-frage-min-ayna': [
    'مِنْ heißt von oder aus, أَيْنَ heißt wo. Zusammen fragst du, woher jemand kommt: مِنْ أَيْنَ أَنْتَ؟ Die Antwort in deinem Buch: أَنَا مِنَ الْيَابَانِ.',
    '⭐ Das Gegenstück zu إِلَى أَيْنَ: مِنْ أَيْنَ fragt, wo etwas herkommt, إِلَى أَيْنَ, wo es hingeht.'
  ],

  'gram-frage-ila-ayna': [
    'إِلَى heißt zu oder nach, أَيْنَ heißt wo. Zusammen fragst du nach dem Ziel: إِلَى أَيْنَ ذَهَبَ مُحَمَّدٌ؟ Wohin ging Muḥammad?',
    '⭐ Das Gegenstück zu مِنْ أَيْنَ: mit مِنْ fragst du nach dem Start, mit إِلَى nach dem Ziel — أَيْنَ bleibt dasselbe.'
  ],

  /* ⭐ Weiblichkeit und zwei Präpositionen aus seiner Musterlösung (16.09.2026,
     „ja beides als karteikarten machen"). Der Vers 105:5 steht wörtlich wie in
     quran-text.js (node werkzeuge/vers.mjs 105:5), samt dessen Übersetzung. */
  'gram-fem-hamra': [
    'Nicht jedes weibliche Wort endet auf ة: حَمْرَاءُ (rot, weiblich) endet auf Alif und Hamza. Deine Musterlösung nennt das als weiteres Zeichen.',
    '⭐ Sieh auf das Ende: حَمْرَاءُ trägt ein einfaches Damma, kein Tanwīn.'
  ],

  'gram-fem-kubra': [
    'Das ى am Ende von كُبْرَى macht das Wort weiblich — dasselbe ى, das du als أَلِف مَقْصورة kennst, hier als Zeichen für weiblich.',
    '⭐ Drei Zeichen für weiblich nennt deine Musterlösung: ة wie in طَالِبَةٌ, Alif und Hamza wie in حَمْرَاءُ, und ى wie in كُبْرَى.'
  ],

  'gram-harf-bi': [
    'Mit بِ beginnst du jede Sure: بِسْمِ اللَّهِ — im Namen Allahs. Das بِ klebt vorne am Wort und heißt hier „im“.',
    '⭐ Nach بِ steht das Wort im Genitiv: بِخَيْرٍ mit zwei Kasras, weil خَيْر hier unbestimmt ist — so erklärt es dein Lehrer in Folge 17.'
  ],

  'gram-harf-ka': [
    'كَ heißt wie und klebt vorne am Wort: كَالْمُدَرِّسِ — wie der Lehrer. Das Wort danach steht im Genitiv.',
    '⭐ In al-Fīl, die du auswendig kannst: فَجَعَلَهُمْ كَعَصْفٍ مَّأْكُولِۭ — „und sie so wie abgefressene Halme machte“ (105:5). Das كَ vor عَصْفٍ heißt wie.'
  ],

  /* أَوْلَادٌ „Kinder" — aus Bayna Yadayk 1A, S. 33, rot mit der Übersetzung seines
     Lehrers (16.09.2026). Vers wörtlich aus quran-text.js (node werkzeuge/vers.mjs 112:3). */
  'gram-awlad': [
    '⭐ In al-Ikhlāṣ, die du auswendig kannst: لَمْ يَلِدْ وَلَمْ يُولَدْ — „Er hat nicht gezeugt und ist nicht gezeugt worden“ (112:3). Darin steckt dieselbe Wurzel و ل د wie in وَلَدٌ und seiner Mehrzahl أَوْلَادٌ.',
    'Aus وَلَدٌ wird أَوْلَادٌ: vorne kommt أَ dazu und in der Mitte ein ا. Genauso wird aus بَابٌ (Tür) أَبْوَابٌ (Türen).'
  ],

  /* هَيَّا بِنَا „Los geht's" — Bayna Yadayk 1A S. 32/33, Schadda von Elias im Video
     nachgehört (Folge 20, 22:10). */
  'gram-hayya-bina': [
    'Das بِ kennst du schon als eigene Karte: بِ heißt mit. هَيَّا بِنَا heißt also wörtlich etwa „los, mit uns“ – gemeint ist: Los geht\'s, wir gehen zusammen.',
    'Hör auf das Schadda: هَيَّا wird mit doppeltem y gesprochen, „hayyā“ – so sagt es dein Lehrer in Folge 20 bei 22:10. Die Kasra gehört zu بِ: „bi-nā“.'
  ],

  /* تَحِيَّةٌ „Begrüßen" — Bayna Yadayk 1A, Titelseite der Einheit 1 (PDF 23), rot
     von Elias (25.09.2026). Erster Dialog S. 2 (PDF 24) gelesen: er beginnt mit
     «السَّلامُ عَلَيْكُم». Vers wörtlich aus quran-text.js (node werkzeuge/vers.mjs 67:2).
     „Ursprünglich der Wunsch nach Leben": so erklären die alten Wörterbücher
     التحية (أصلها الدعاء بالحياة). */
  'gram-tahiyya': [
    '⭐ Ganz vorne in deinem Buch: التَّحِيَّةُ ist das erste Wort im Titel der ersten Einheit von Bayna Yadayk, über den zwei Händen, die sich begrüßen – darunter hast du „Begrüßen“ geschrieben. Die erste تَحِيَّةٌ, die du dort lernst, ist السَّلَامُ عَلَيْكُمْ.',
    'Die Wurzel ح ي ي heißt leben – dieselbe wie in al-Mulk, die du auswendig kannst: خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ (67:2), den Tod und das Leben. Eine تَحِيَّةٌ war ursprünglich der Wunsch, dass der andere lange lebt.'
  ],

  /* الْحَيَاةُ الْيَوْمِيَّةُ „Der Alltag" — Bayna Yadayk 1A, Titelseite der Einheit 4
     (PDF 103), rot von Elias (25.09.2026). Vers wörtlich aus quran-text.js (67:2).
     عَرَبِيَّةٌ 45878, إِنْجِلِيزِيَّةٌ 45883, ثَانَوِيَّةٌ 45895, يَوْمٌ 45887 — alle in
     vocab-data.js, also seine Karten. */
  'gram-hayat-yawmiyya': [
    '⭐ In al-Mulk, die du auswendig kannst: خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ – der den Tod und das Leben erschaffen hat (67:2). ٱلْحَيَوٰةَ ist dasselbe Wort wie الْحَيَاةُ, im Quran nur anders geschrieben.',
    'Aus يَوْمٌ (Tag) wird mit der Endung „-iyya“ das Eigenschaftswort الْيَوْمِيَّةُ, also täglich. Dieselbe Endung kennst du aus deinen Wörtern عَرَبِيَّةٌ (Arabisch), إِنْجِلِيزِيَّةٌ (Englisch) und ثَانَوِيَّةٌ (weiterführende Schule).'
  ],

  'gram-huruf-schamsiya': [
    'Zwei deiner Länderkarten stehen sich direkt gegenüber: الصِّينُ liest du aṣ-ṣīn — das l ist weg, dafür sitzt eine Schadda auf dem ص. الْهِنْدُ liest du al-hind, mit hörbarem l und einem Sukūn auf dem ل. ⭐ ص gehört zu den حُرُوف شَمْسِيَّة, ه nicht.',
    'سُورَةُ النَّاس sagt es in jedem Vers: geschrieben steht النَّاسِ, gesprochen an-nās. Das ن schluckt das l und trägt dafür eine Schadda — ein Sonnenbuchstabe, und die Schrift zeigt es selbst.'
  ],

  '45972': [
    'Schauen hat im Arabischen eine Richtung: نَظَرَ إِلَى — „schauen zu“. Dein Satz zeigt es: نَظَرَ الطَّالِبُ إِلَى النَّجْمِ, „Der Student schaute zum Stern.“ Lern das Verb gleich mit seinem إِلَى, dann sitzen Bedeutung und Bau zusammen.',
    'Ohr und Auge, beide aus Kapitel 1 von Bayna Yadayk: اِسْتَمَعَ ist zuhören, نَظَرَ ist hinschauen. Im Unterricht kommt erst das eine, dann das andere — hör zu, dann schau ins Buch.'
  ],

  '45973': [
    'Das Paar im selben Kapitel ist der ganze Trick: سَمِعَ passiert dir, اِسْتَمَعَ tust du. Auf Deutsch genau der Unterschied zwischen „hören" und „zuhören".',
    'Der Verbalsubstantiv heißt اِسْتِمَاعٌ. Es ist dasselbe Muster wie bei den beiden Krankenhaus-Wörtern oben, nur ohne das مُـ davor: erst das Alif, dann س ت, dann die drei Wurzelbuchstaben س م ع.'
  ],

  '45974': [
    'Der Verbalsubstantiv ist إِعَادَةٌ („Wiederholung") — er endet auf die تَاء مَرْبُوطَة, die du aus deinen Regeln kennst. Merke das Paar zusammen: أَعَادَ tut es, إِعَادَةٌ ist es.',
    '⚠️ Die Gegenwartsform ist يُعِيدُ, nicht „يَعْوُدُ" — das و der Wurzel wird zum langen ī. Genau dasselbe passiert bei أَجَابَ → يُجِيبُ (antworten) aus demselben Kapitel. Zwei Verben, dieselbe Verwandlung.'
  ],

  '45975': [
    'Der Verbalsubstantiv إِشَارَةٌ steckt wörtlich im Fachbegriff, den du schon im Kopf hast. Wenn du also اِسْمُ الْإِشَارَة sagst, hast du das Wort für „Zeichen, Hinweis" bereits ausgesprochen.',
    '⚠️ Gegenwartsform يُشِيرُ — das و der Wurzel ش و ر wird zum langen ī, wie bei أَعَادَ → يُعِيدُ und أَجَابَ → يُجِيبُ aus demselben Kapitel. Drei Verben, dieselbe Regel: das و in der Mitte verschwindet in einem langen Vokal.'
  ],

  '45976': [
    '⚠️ Ein Buchstabe trennt es von تَوَضَّأَ (Wudu machen) aus Kapitel 2: وَضَعَ hat ein ع am Ende, تَوَضَّأَ ein أ. Legen gegen Waschen — beide fangen mit و ض an, und genau das verwechselt man.',
    'Der Befehl ist ضَعْ! („leg hin!") — kürzer als jeder andere Befehl in diesem Kapitel, weil das و am Anfang ganz wegfällt. Merke: bei Verben, die mit و beginnen, fällt es im Befehl weg.'
  ],

  '45977': [
    'Das Ohr heißt أُذُنٌ (Kapitel 6), das Hören سَمِعَ. Beides gehört zusammen und kommt aus zwei verschiedenen Wurzeln — merke sie als Paar, dann fragt keines nach dem anderen.',
    'Der Befehl اِسْمَعْ! („hör!") steht in demselben Kapitel wie اِقْرَأْ! („lies!") und اُنْظُرْ! („schau!"). Drei Befehle, die dein Lehrer im Unterricht dauernd braucht — lerne sie als Dreiergruppe.'
  ],

  '45978': [
    'Der Verbalsubstantiv heißt تَرْتِيبٌ — Ordnung, Reihenfolge. Genauso gebaut sind zwei Fachbegriffe, die du schon hast: تَشْكِيل (die Vokalzeichen) und تَقْدِيمٌ (die Voranstellung). Drei Wörter, ein Bauplan — تَـ vorn, langes ī hinten.',
    '⚠️ Sprich die شَدَّة hörbar: rat-taba, nicht ra-taba. Dieselbe Doppelung übst du schon bei قِطٌّ (Katze), حَمَّامٌ (Badezimmer) und سَيَّارَةٌ (Auto) — alle drei hast du.'
  ],

  '45979': [
    'Die Wurzel ب د ل steckt auch in البَدَل, dem Ersatzwort, das dir dein Grammatikstoff schon gebracht hat: ein Wort tritt an die Stelle eines anderen. Austauschen heißt: das eine tritt an die Stelle des anderen.',
    'Merke es am Kapitelbild: تَبَادَلَ steht dort zwischen رَتَّبَ (ordnen) und أَجَابَ (antworten) — alle drei sind Dinge, die man im Unterricht zu zweit tut. Tauschen, ordnen, antworten.'
  ],

  '45980': [
    'Die Gegenrichtung heißt سَأَلَ (fragen) — auch das steht in Kapitel 1. سَأَلَ und أَجَابَ sind der ganze Unterricht: der Lehrer fragt, der Schüler antwortet.',
    '⚠️ Gegenwartsform يُجِيبُ — das و der Wurzel wird zum langen ī, genau wie bei أَعَادَ → يُعِيدُ und أَشَارَ → يُشِيرُ. Drei Verben desselben Bautyps in einem Kapitel; wer einen kann, kann alle drei.'
  ],

  '45981': [
    'Der Verbalsubstantiv heißt قِرَاءَةٌ — das ist das Wort für „Lesung, Rezitation". Wenn jemand von der Qirāʾa des Quran spricht, spricht er von deinem Verb.',
    '⚠️ Am Ende steht ein أ, kein ع: قَرَأَ. Genauso gebaut ist سَأَلَ (fragen) aus demselben Kapitel — beide enden auf ein Hamza, und beide bekommen im Befehl das Verbindungs-Alif: اِقْرَأْ, اِسْأَلْ.'
  ],

  '45982': [
    'Der Verbalsubstantiv ist مُرُورٌ — das Wort, das auf arabischen Verkehrsschildern steht: Durchgangsverkehr, das Vorbeiziehen. Wer vorbeigeht, macht مُرُورٌ.',
    'Merke es über den Weg: der شَارِعٌ (Straße) aus Kapitel 5 ist der Ort, an dem man vorbeigeht. مَرَّ الرَّجُلُ فِي الشَّارِعِ — der Mann ging auf der Straße vorbei.'
  ],

  '45983': [
    'Drei Verben aus demselben Kapitel sind genau so gebaut: قَرَأَ (lesen), سَمِعَ (hören), سَأَلَ (fragen). Alle vier haben drei Buchstaben, alle vier setzen im Befehl vorne ein Verbindungs-Alif und hinten ein Sukūn — aus نَسَخَ wird اِنْسَخْ.',
    'Kapitel 1 von Bayna Yadayk ist das Kapitel der Arbeitsanweisungen: نَظَرَ (schauen), اِسْتَمَعَ (zuhören), أَعَادَ (wiederholen), قَرَأَ (lesen) — im Buch stehen sie als Befehl über den Übungen. نَسَخَ gehört in dieselbe Reihe und heißt dort: schreib es ab, denk dir nichts aus.'
  ],

  '45984': [
    'Der Plural ist إِخْوَةٌ („Brüder, Geschwister"). In der Anrede „yā iḫwa" steckt genau diese Form — das Wort, mit dem Muslime einander ansprechen.',
    '⚠️ Das Gegenpaar ist أُخْتٌ (Schwester) aus demselben Kapitel. Der Unterschied ist nur der Vokal und das ت: aḫ für den Bruder, uḫt für die Schwester.'
  ],

  '45985': [
    'Das Muster فَعِيلٌ kennst du aus einer ganzen Reihe deiner Wörter: قَصِيرٌ (kurz), طَوِيلٌ (lang), كَبِيرٌ (groß), مَرِيضٌ (krank). صَدِيقٌ reiht sich genau dort ein — langes ī vor dem letzten Buchstaben.',
    'Auch die Ṣadaqa, die freiwillige Gabe, kommt aus dieser Wurzel: sie beweist, dass der Glaube echt ist. Freund, Wahrhaftigkeit und Ṣadaqa gehören zusammen.'
  ],

  '45986': [
    'Der Plural heißt أَخَوَاتٌ und zeigt, was im Singular versteckt ist: die Wurzel hat ein و in der Mitte (أ خ و), das nur im Plural wieder auftaucht.',
    '⚠️ Gegenpaar zu أَخٌ (Bruder) aus demselben Kapitel: derselbe Anfang, anderer Vokal. aḫ — uḫt.'
  ],

  '45987': [
    'Auch die Abschnitte des Quran heißen sūra — dasselbe Schriftbild, aber eine andere Wurzel und eine andere Bedeutung. ⚠️ صُورَةٌ ist das Bild, nicht die Sure; verlass dich auf die Ḥarakāt, nicht auf das Aussehen.',
    'Der Plural ist صُوَرٌ. Merke ihn über das Wort, das du schon hast: غُرْفَةٌ (Zimmer) → غُرَفٌ. Dasselbe Spiel — die تَاء مَرْبُوطَة fällt weg, dazwischen kommt ein a.'
  ],

  '45988': [
    'Das Bittgebet, das erhört wird, heißt mustaǧāb — aus derselben Wurzel. Allah antwortet dem, der ruft; das ist die stärkste Form von جَوَابٌ.',
    'Der Plural ist أَجْوِبَةٌ. Es ist dasselbe Muster wie bei أَعْدَادٌ (Zahlen) und أَرْقَامٌ (Nummern) aus demselben Kapitel — alle drei beginnen mit أَ.'
  ],

  '45989': [
    'Der Gegenbegriff ist der Nominalsatz — und auch er fängt mit جُمْلَة an. Merke: alles, was in deiner Grammatik „Satz" heißt, beginnt mit diesem Wort.',
    'Der Plural ist جُمَلٌ. Dasselbe Muster wie غُرْفَةٌ → غُرَفٌ (Zimmer) aus Kapitel 4: die تَاء مَرْبُوطَة fällt weg, dazwischen ein a.'
  ],

  '45990': [
    'Aus derselben Wurzel kommt وَاحِدٌ (eins), das du in deinen Zahlwörtern schon hast. Eins und Einheit — dasselbe و ح د, einmal als Zahl, einmal als Abschnitt.',
    'Merke die Reihenfolge deiner Bücher darüber: jede وَحْدَةٌ ist ein Kapitel, und du stehst gerade in der ersten und zweiten. Das Wort beschreibt genau das, worin du es findest.'
  ],

  '45991': [
    'Die Wurzel ج ن س heißt „Art, Gattung". Eine جِنْسِيَّةٌ sagt also, zu welcher Gruppe jemand gehört — nicht, wo er gerade ist.',
    'Die Frage dazu hast du schon als Fachbegriff: مِنْ أَيْنَ (woher?). Die Antwort darauf ist die جِنْسِيَّةٌ.'
  ],

  '45992': [
    '⚠️ Du hast dir dasselbe Wort schon einmal selbst angelegt, als „أَلْمُهَنْدِسٌ — Ingenieur". Jetzt kommt es als Buchvokabel dazu, in der Schreibung des Buches: مُهَنْدِسٌ, ohne Artikel und ohne Tanwīn-Konflikt.',
    'Der Plural ist مُهَنْدِسُونَ — der gesunde männliche Plural auf ـُونَ. Dasselbe passiert bei مُعَلِّمٌ → مُعَلِّمُونَ aus Kapitel 2: beide sind Berufe, beide bilden den Plural auf diese Weise.'
  ],

  '45993': [
    'Die Wurzel د ر ب steckt im Wort für „einüben, trainieren". Ein تَدْرِيبٌ ist nicht der Stoff, sondern das Üben daran — genau das, was hinter jedem Kapitel im Buch steht.',
    '⚠️ Nicht mit مُدَرِّسٌ (Lehrer) verwechseln: das kommt von د ر س (lernen, unterrichten), تَدْرِيبٌ von د ر ب (üben). Ein Buchstabe, zwei verschiedene Welten.'
  ],

  '45994': [
    'Die Zahlwörter hast du schon: وَاحِدٌ, إِثْنَانِ, ثَلَاثَةٌ und die übrigen. Alle zusammen sind أَعْدَادٌ — der Plural von عَدَدٌ.',
    '⚠️ Unterscheide عَدَدٌ (die Zahl als Menge) von رَقْمٌ (die Nummer als Ziffer) aus demselben Kapitel. Wie viele? — عَدَدٌ. Welche Nummer? — رَقْمٌ.'
  ],

  '45995': [
    'Die Wurzel م ث ل heißt „gleichen, ähneln". Ein مِثَالٌ ist das, was der Sache gleicht — deshalb heißt „zum Beispiel" auf Arabisch maṯalan.',
    'Der Plural ist أَمْثِلَةٌ, wie أَجْوِبَةٌ (Antworten) aus demselben Kapitel: أَ vorn, تَاء مَرْبُوطَة hinten. Zwei Plurale, ein Muster.'
  ],

  '45996': [
    '⚠️ Nicht mit عَدَدٌ (Zahl, Anzahl) aus demselben Kapitel verwechseln. رَقْمٌ ist das geschriebene Zeichen, عَدَدٌ die Menge dahinter. Deine Hausnummer ist ein رَقْمٌ; wie viele Häuser in der Straße stehen, ist ein عَدَدٌ.',
    'Der Plural ist أَرْقَامٌ. Dasselbe Muster wie أَعْدَادٌ (Zahlen) — beide Wörter aus diesem Kapitel bilden ihren Plural mit أَ vorn und langem ā.'
  ],

  '45997': [
    'Aus derselben Wurzel kommt مُعَلِّمٌ (Lehrer) aus Kapitel 2 — der, der wissen lässt. Zeichen und Lehrer tun dasselbe: sie machen etwas erkennbar.',
    'Der Plural ist عَلَامَاتٌ, der gesunde weibliche Plural auf ـَاتٌ. Genauso bildet نَظَّارَةٌ → نَظَّارَاتٌ (Brillen) aus Kapitel 2 seinen Plural.'
  ],

  '45998': [
    'Das Bittgebet heißt masʾala, wenn man um etwas bittet — auch das kommt von س أ ل. Fragen und Bitten sind im Arabischen dieselbe Bewegung: man wendet sich an jemanden.',
    '⚠️ In der Mitte steht ein Hamza: سَأَلَ. Genauso bei قَرَأَ (lesen) aus demselben Kapitel, nur dort am Ende. Beide bekommen im Befehl das Verbindungs-Alif: اِسْأَلْ, اِقْرَأْ.'
  ],

  '45999': [
    '⚠️ Ein Buchstabe trennt es von وَضَعَ (hinlegen) aus Kapitel 1: تَوَضَّأَ endet auf أ, وَضَعَ auf ع. Waschen gegen Legen — beide tragen و ض am Anfang der Wurzel, und genau das verwechselt man.',
    'Die Reihenfolge ist auch die Reihenfolge im Buch: erst تَوَضَّأَ, dann صَلَّى. Erst waschen, dann beten — die beiden Verben aus Kapitel 2 stehen in der Ordnung, in der man sie tut.'
  ],

  '46000': [
    'Die شَدَّة auf dem ل ist hörbar: ṣal-lā. Dieselbe Doppelung übst du bei ثَلَّاجَةٌ (Kühlschrank) und فَلَّاحٌ (Bauer) aus Kapitel 6 — beide hast du schon.',
    '⚠️ Das Wort endet auf أَلِف مَقْصورة, das ى, das wie langes ā gesprochen wird — ein Fachbegriff, den du schon kennst. Deshalb صَلَّى und nicht „صَلَّا".'
  ],

  '46001': [
    'Du hast den Fachbegriff فِعْلٌ (Verb) schon — und er kommt aus derselben Wurzel ف ع ل. Ein Verb ist im Arabischen wörtlich „ein Tun". Wer فَعَلَ kennt, versteht, warum das Verb so heißt.',
    '⭐ فَعَلَ ist zugleich das Musterwort der arabischen Grammatik: an ihm werden alle Verbformen vorgeführt (فَعَلَ, يَفْعَلُ, اِفْعَلْ). Deshalb ist es das eine Verb, das man nie wieder vergisst — es ist die Schablone selbst.'
  ],

  '46002': [
    'Kapitel 2 besteht fast nur aus dieser einen أُسْرَةٌ: وَالِدٌ (Vater), وَالِدَةٌ (Mutter), جَدٌّ (Großvater), جَدَّةٌ (Großmutter), ابْنَةٌ (Tochter). Lerne das Wort als Überschrift über die anderen, dann trägt es sie mit.',
    'Der Plural ist أُسَرٌ. Dasselbe Muster wie غُرْفَةٌ → غُرَفٌ (Zimmer) aus Kapitel 4: die تَاء مَرْبُوطَة fällt weg, dazwischen kommt ein a.'
  ],

  '46003': [
    'Du hast schon أُمٌّ (Mutter) aus Kapitel 6. ⚠️ Es ist nicht dasselbe Wort: أُمٌّ ist die Anrede und das alltägliche Wort, وَالِدَةٌ die genauere Bezeichnung „die Gebärende". Beide stehen jetzt in deinem Bestand.',
    'Das Gegenstück ist وَالِدٌ (Vater) aus demselben Kapitel — dasselbe Wort, nur ohne تَاء مَرْبُوطَة. Ein Zeichen Unterschied, ein Elternteil Unterschied.'
  ],

  '46004': [
    'Der Plural ist أَجْدَادٌ („Vorfahren") — nicht nur die Großväter, sondern die Ahnen überhaupt. Gebaut wie أَرْقَامٌ (Nummern) und أَعْدَادٌ (Zahlen): أَ vorn, langes ā hinten.',
    'Das Gegenstück ist جَدَّةٌ (Großmutter) aus demselben Kapitel — dasselbe Wort mit تَاء مَرْبُوطَة. Wie bei وَالِدٌ / وَالِدَةٌ trennt nur ein Zeichen die beiden.'
  ],

  '46005': [
    '⚠️ Du hast auch بِنْتٌ (Tochter / Mädchen) aus Kapitel 5 — dieselbe Wurzel, anderes Wort. بِنْتٌ ist das alltägliche „Mädchen", ابْنَةٌ die Tochter in der Familienaufzählung. Beide sind richtig.',
    'Der Plural ist بَنَاتٌ und gilt für beide Formen. Merke also drei Wörter mit einem Plural: ابْنٌ, ابْنَةٌ, بِنْتٌ — eine Wurzel ب ن ي, eine Familie.'
  ],

  '46006': [
    'Das Muster مُفَعِّل hast du schon dreimal: مُدَرِّسٌ (Lehrer), مُمَرِّضَةٌ (Krankenschwester), مُؤَذِّنٌ (Gebetsrufer). Alle drei tragen die شَدَّة auf dem mittleren Buchstaben — مُعَلِّمٌ reiht sich genau ein.',
    '⚠️ مُدَرِّسٌ und مُعَلِّمٌ heißen beide „Lehrer". Der Unterschied liegt in der Wurzel: د ر س ist das Unterrichten des Stoffs, ع ل م das Weitergeben von Wissen. Dein Buch benutzt beide.'
  ],

  '46007': [
    'Die Wurzel ع ط ف heißt „biegen, zuwenden". Ein مِعْطَفٌ ist das, was man um sich schlägt. ⚠️ Beginne nicht mit مَـ, sondern mit مِـ — der Kasra macht aus dem Ort ein Gerät.',
    'Der Plural ist مَعَاطِفُ und trägt kein Tanwīn — er gehört zu den Wörtern, die nur zwei Fälle kennen. Merke ihn zusammen mit مَعَاطِفُ als Ausnahme, nicht als Regel.'
  ],

  '46008': [
    'Die شَدَّة auf dem د bleibt auch hier hörbar: ǧad-da. Vergleiche قِطٌّ (Katze) und حَمَّامٌ (Badezimmer) — die Doppelung wird nie verschluckt.',
    'Der Plural ist جَدَّاتٌ, der gesunde weibliche Plural auf ـَاتٌ — wie وَالِدَاتٌ (Mütter) aus demselben Kapitel. Weibliche Verwandtschaftswörter bilden ihn fast immer so.'
  ],

  '46009': [
    'Merke das Paar über die Tat: نَظَرَ ist das Schauen, نَظَّارَةٌ das, womit man schaut. Wer eines behält, hat das andere mit.',
    'Der Plural ist نَظَّارَاتٌ — der gesunde weibliche Plural auf ـَاتٌ, wie عَلَامَاتٌ (Zeichen) aus Kapitel 1. Beide Wörter enden auf تَاء مَرْبُوطَة und bilden ihn deshalb so.'
  ],

  '46010': [
    'Du hast schon أَبٌ (Vater) aus Kapitel 6. ⚠️ Es ist nicht dasselbe Wort: أَبٌ ist die Anrede und das alltägliche Wort, وَالِدٌ die genauere Bezeichnung. Beide stehen jetzt in deinem Bestand.',
    'Aus derselben Wurzel kommt وَلَدٌ (Junge) aus Kapitel 1, das du schon lange hast. ⚠️ Nur die Ḥarakāt trennen sie: وَالِدٌ mit langem ā ist der Vater, وَلَدٌ ohne ist der Junge.'
  ],

  /* ---------- Madina 1, Kapitel 24: die zweite Eselsbruecke (20.09.2026) ----------
     Seine Diagnosekarte meldete „nur EIN Vorschlag (naechster Stern-Fall):
     22 Woerter". Gemessen waren es 60 im ganzen Kapitel — die 22 sind die,
     die er freigeschaltet hat. Hier bekommen alle 60 einen zweiten Weg,
     damit kein Wort aufgebraucht ist, wenn er einen davon wegwirft. */
  '50160': [
    'Du hast es auswendig, ohne es zu wissen: in سُورَةُ الْمُلْك fragen sie „مَتَىٰ هَٰذَا ٱلْوَعْدُ" (67:25) — „wann kommt dieses Versprechen?". Im Koranschriftbild steht ein winziges senkrechtes Alif über dem هَٰـ, auf deiner Karte ein normales هَذَا. Dasselbe Wort.',
  ],

  '50161': [
    'Schau deine zwei Sätze nebeneinander an: هَذَا كِتَابٌ جَدِيدٌ und هَذِهِ مَدْرَسَةٌ جَدِيدَةٌ. Im zweiten trägt JEDES Wort das weibliche ـة am Ende — auch das Hinweiswort davor ändert sich mit. Wenn du das ة siehst, weißt du, welches der beiden dran ist.',
  ],

  '50162': [
    '⭐ Ein einziger Buchstabe trennt nah von fern: das لـ. هَذَا und هَذِهِ (nah) haben keins, ذَلِكَ und تِلْكَ (fern) haben eins mitten drin. Merk dir das لـ als den langen Weg in die Ferne — dann musst du nicht vier Wörter einzeln lernen, sondern nur auf einen Buchstaben achten.',
  ],

  '50163': [
    'Das ت am Anfang ist dein Hinweis: derselbe Buchstabe, der bei مَدْرَسَةٌ und غُرْفَةٌ hinten steht und „weiblich" bedeutet, steht bei تِلْكَ ganz vorn. Von den vier Hinweiswörtern ist es das einzige mit ت — deshalb ist es auch das einzige, das du an einem Buchstaben erkennst.',
  ],

  '50164': [
    'Klanghilfe, nur der Klang: „haaulaai" ist von allen vieren das längste Wort — viele Leute, viele Silben. Und dein eigener Satz zeigt, wofür es steht: هَؤُلَاءِ أَوْلَادٌ, „das sind Jungen". Es zeigt nie auf eine Sache, immer auf mehrere.',
  ],

  '50165': [
    'Das ـكَ am Ende ist das Zeichen für „du“ — dasselbe ـكَ wie in مَا وَدَّعَكَ رَبُّكَ, „dein Herr hat sich nicht von dir verabschiedet“ (93:3). In أُولَئِكَ richtet es den Hinweis an den, mit dem man spricht: „jene dort — schau!“'
  ],

  '50166': [
    '⭐ Der erste Vers von سُورَةُ الْمُلْك beginnt damit: ٱلَّذِي خَلَقَ ٱلْمَوْتَ (67:2) — „Der den Tod erschaffen hat". Hier siehst du die Einzahl, in der Fātiḥah die Mehrzahl ٱلَّذِينَ. Ein Wort, das immer einen ganzen Satz anhängt, statt nur ein Wort zu nennen.',
  ],

  '50167': [
    'Es steht in deiner auswendigen Sure: هَلْ تَرَىٰ مِن فُطُورٍ (67:3) — „siehst du irgendwelche Risse?". Eine Frage, auf die nur ja oder nein passt. Und weil du den Vers schon kannst, hast du auch die Stellung: هَلْ steht ganz vorn, der Rest folgt unverändert.',
  ],

  '50168': [
    'Auch das steht in الْمُلْك: أَلَا يَعْلَمُ مَنْ خَلَقَ (67:14) — „sollte Der, Der erschaffen hat, nicht Bescheid wissen?". Sprich den Vers laut mit, dann hörst du das kurze offene „a" von مَنْ. Genau dieser Laut trennt es von مِنْ (von, aus), das du schon hast.',
  ],

  '50169': [
    'Sag dir den Vers vor, den du kannst: مَتَىٰ هَٰذَا ٱلْوَعْدُ (67:25) — „wann kommt dieses Versprechen?". Da stehen gleich zwei Wörter aus diesem Kapitel nebeneinander, مَتَىٰ und هَٰذَا. Ein Vers, zwei Vokabeln.',
  ],

  '50170': [
    '⭐ In سُورَةُ الْمُلْك steht der Sinn schon drin: لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ (67:2) — „damit Er prüfe, WER VON EUCH das Beste tut". Nicht „was", sondern „welcher von mehreren" — und genau das ist der Unterschied zu مَا (was), das du schon hast.',
  ],

  '50171': [
    'Du kennst den Satz auswendig: فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا (94:5) — „mit der Erschwernis ist Erleichterung". Das مَعَ heißt dort genau das, was es auf deiner Karte heißt: zusammen mit. Ein Wort, das du nie wieder nachschlagen musst, wenn du den Vers sprichst.',
  ],

  '50172': [
    'Die Szene dazu kennst du: zwei Leute treffen sich zum ersten Mal, jeder sagt seinen Namen, jeder erfährt etwas über den anderen. Für genau diese Runde gibt es im Arabischen ein eigenes Wort — تَعَارُفٌ. Deutsch braucht dafür drei Wörter: „gegenseitiges Kennenlernen".',
  ],

  '50173': [
    'Der Unterschied zu einem Wort, das du schon hast: ein سُؤَالٌ (Frage, Kapitel 19) geht in eine Richtung, ein حِوَارٌ geht hin und her. Frage, Antwort, Rückfrage — erst dann ist es ein حِوَار.',
  ],

  '50174': [
    'Bau dir die Szene aus zwei Wörtern dieses Kapitels: du sitzt in der عِمَادَةٌ (Dekanat), und der مُرْشِدٌ sagt dir, welches Fach du nehmen sollst. Er ist der, der den Weg weist — im Deutschen am ehesten der Wegweiser in Person.',
  ],

  '50175': [
    'Klanghilfe, nur der Klang: „ʿimaada" — und dieselbe Wurzel steckt in „ʿamuud", der Säule. Das Dekanat ist die tragende Stelle einer Fakultät: dort werden die اِسْتِمَارَاتٌ (Formulare) aus diesem Kapitel abgegeben.',
  ],

  '50176': [
    '⭐ Zwei Wörter dieses Kapitels beginnen mit derselben Silbe: اِسْتِمَارَةٌ und اِسْتَذْكَرَ. Diese Silbe اِسْتَـ heißt so viel wie „sich etwas holen" — beim Formular holst du dir eine Auskunft, beim Lernen holst du dir das Gedächtnis zurück. Merk die beiden zusammen.',
  ],

  '50177': [
    '⭐ Die Wurzel س ك ن siehst du auf jeder deiner Karten: das Sukūn, das kleine Ruhezeichen über einem Buchstaben ohne Vokal, kommt von denselben drei Buchstaben. Ruhe — und إِسْكَانٌ ist, jemandem einen Ort zu geben, an dem er zur Ruhe kommt: Wohnen.',
  ],

  '50178': [
    'Muster فَعِيلٌ, und du hast davon schon viele: سَرِيعٌ (schnell), نَظِيفٌ (sauber), مَرِيضٌ (krank). Immer eine Eigenschaft, immer derselbe lange ـِيـ-Ton in der Mitte. جَزِيلٌ reiht sich da ein und heißt: reichlich, in großer Menge.',
  ],

  '50179': [
    'Zwei Wörter dieses Kapitels sagen fast dasselbe und werden trotzdem verschieden benutzt: شُعْبَةٌ ist die Abteilung INNERHALB einer Einrichtung, فَرْعٌ die Filiale AUSSERHALB. Lern sie als Paar, dann verwechselst du sie nicht mehr.',
  ],

  '50180': [
    'Nimm es persönlich, dann sitzt es: dein مُسْتَوًى ist die Stufe, auf der du gerade lernst — Madina 1, Kapitel 24. Jede Stufe hat ihren Stoff, und das Wort dafür brauchst du in jeder Schule und an jeder Universität.',
  ],

  '50181': [
    '⭐ Der Anker, den du jeden Tag benutzt: von Deutschland aus liegt die قِبْلَةٌ (Gebetsrichtung, Kapitel 14) ungefähr im Südosten — also im جَنُوب-Osten. Wenn du dich zum Gebet hinstellst, zeigst du grob in die Richtung, die dieses Wort benennt.',
  ],

  '50182': [
    'Merk es als Gegensatzpaar mit تَأْخِيرٌ (Verspätung) aus demselben Kapitel: das eine ist zu früh, das andere zu spät. Dein Satz gibt das Beispiel: الْفَطُورُ مُبَكِّرٌ — das Frühstück ist früh. Zwei Wörter, eine Zeitachse.',
  ],

  '50183': [
    '⭐⭐ Dasselbe Schriftbild steht in deiner auswendigen Sure: هَلْ تَرَىٰ مِن فُطُورٍ (67:3) — dort heißt فُطُور aber „Risse, Spalten". ⚠️ Nicht verwechseln: beide kommen von ف ط ر, „aufbrechen". Der Himmel bricht auf, das Fasten bricht ab — und was das Fasten bricht, ist das فَطُور.',
  ],

  '50184': [
    'Das ـة macht hier aus der Sache den EINEN Fall, genau wie bei لُقْمَةٌ (der einzelne Bissen) aus demselben Kapitel. Eine سَابِقَةٌ ist der eine Vorfall, der vorher schon einmal so entschieden wurde — deutsch: der Präzedenzfall.',
  ],

  '50185': [
    '⭐ Du kennst die Sache aus dem Gebet: ohne Ṭahāra, die rituelle Reinheit, kein Gebet. طَاهِرٌ ist das dazugehörige Eigenschaftswort — rein. Dein Satz sagt es über den Ort: الْمَسْجِدُ طَاهِرٌ, die Moschee ist rein.',
  ],

  '50186': [
    'Der Vergleich mit einem Wort, das du hast: وَاحِدٌ heißt schlicht „eins" — einer von vielen. فَذٌّ heißt: einer, und zwar so, dass es keinen zweiten gibt. Das kurze, harte Wort passt zur Bedeutung: es ist selbst so knapp, wie es klingt.',
  ],

  '50187': [
    'Bild aus deinem eigenen Satz: der طَبِيبٌ (Arzt, Kapitel 1) legt die Hand seitlich an den Kranken — auf die خَاصِرَة. Die Wurzel خ ص ر meint schmal sein, und die Taille ist die schmalste Stelle des Körpers.',
  ],

  '50188': [
    '⭐ Die Wurzel ا خ ر steckt in einem Wort, das du aus dem Glauben kennst: die Āchira, das Letzte, das Jenseits. Was zuletzt kommt, kommt spät — und تَأْخِيرٌ ist genau das: etwas spät machen, Verspätung.',
  ],

  '50189': [
    'Die Szene aus diesem Kapitel: in der اِسْتِمَارَةٌ (Formular) gibt es eine Zeile für deine هِوَايَةٌ. Die Wurzel meint eine Neigung — das, wozu es dich zieht, wenn du frei hast. Genau das schreibst du dort hinein.',
  ],

  '50190': [
    'Zwei Wörter desselben Kapitels teilen sich die Idee: شُعْبَةٌ ist die Abteilung drinnen, فَرْعٌ der Zweig nach draußen. Am Baum ist der فَرْع der Ast, bei einer Firma die Niederlassung in einer anderen Stadt — dieselbe Vorstellung.',
  ],

  '50191': [
    'Merk es an einer Szene aus diesem Kapitel: die erste لُقْمَةٌ des فَطُورٌ (Frühstück). Ein Bissen, nicht eine Mahlzeit — das ـة am Ende macht aus dem Essen das einzelne Stück, genau wie bei بَيْضَةٌ (Ei) das einzelne Ei.',
  ],

  '50192': [
    'Die Wurzel م ث ل ist die von „mithl": gleich, ebenso. Wer eine Anweisung befolgt, macht es GENAU SO, wie es gesagt wurde — er bildet sie nach. Daher اِمْتِثَالٌ: Befolgung. Ein Wort, das du eher liest als sprichst.',
  ],

  '50193': [
    'Die Geschichte dahinter kennst du: statt des Sohnes wurde ein Tier angenommen — daran erinnert das Fest, und die أُضْحِيَةٌ ist genau dieses Tier. Nicht irgendein Schaf, sondern das eine, das an diesem Tag geschlachtet wird.',
  ],

  '50194': [
    'Stell es zu den Gefäßen, die du schon hast: كُوبٌ (Trinkglas) und فِنْجَانٌ (Teetasse, Kapitel 22). Die قَارُورَةٌ ist das kleine Fläschchen mit Hals — im Labor der Kolben, im Alltag das Parfümfläschchen.',
  ],

  '50195': [
    '⚠️⚠️ Dieselbe Schreibung steht in einer Sure, die du auswendig kannst: وَأَمَّا ٱلسَّآئِلَ فَلَا تَنْهَرْ (93:10). Dort ist aber der BITTENDE gemeint, nicht die Flüssigkeit — zwei verschiedene Wurzeln, س أ ل und س ي ل. Merk dir gerade das: gleich aussehen heißt nicht gleich sein.',
  ],

  '50196': [
    '⭐ Die Wurzel ذ ك ر sprichst du in einer Sure, die du auswendig kannst: وَرَفَعْنَا لَكَ ذِكْرَكَ (94:4) — „und Wir haben dir dein Ansehen erhöht". Dieselben drei Buchstaben tragen das Erinnern, das Gedenken — und اِسْتَذْكَرَ heißt: sich etwas ins Gedächtnis zurückholen.',
  ],

  '50197': [
    'Du hörst die Wurzel in „afḍal" — besser, vorzüglicher. Dein eigener Satz sagt, worum es geht: فَضَلَ الْعِلْمُ الْمَالَ, das Wissen übertrifft das Vermögen. Ein Satz, den du dir als ganzen merken kannst; die Vokabel kommt dann von allein mit.',
  ],

  '50201': [
    'Der Vergleich mit dem, was du schon hast: وَ hängt zwei Gleiche aneinander, لَكِنَّ stellt das Zweite GEGEN das Erste. Dein Satz zeigt es: الْبَيْتُ صَغِيرٌ لَكِنَّهُ جَمِيلٌ — klein, und trotzdem schön. Deutsch „aber", und wie im Deutschen kommt danach die Überraschung.',
  ],

  '50285': [
    '⚠️ Nicht mit بَعِيدٌ (fern) verwechseln, das du schon hast — beide fangen gleich an. بَعِيدٌ hat ein langes ī und endet auf د: weit weg. بَعْضٌ ist kurz und endet auf ض: nur ein Teil.',
    'Die Endung dahinter kennst du aus demselben Dialog: أَسْمَاؤُهُمْ, ihre Namen — und genauso بَعْضُهُمْ, wörtlich „ihr Teil“, also einige von ihnen. Dein Buch: بَعْضُهُمْ مِنَ الصِّينِ, einige von ihnen sind aus China.'
  ],

  '50287': [
    'Bild statt Regel: jemand tritt auf wie ein Lehrer, ist aber keiner — كَأَنَّهُ مُدَرِّسٌ. Dein eigener Satz. Du benutzt es immer dann, wenn etwas nur SO AUSSIEHT wie das Genannte. Deutsch: „als ob".',
  ],

  '50289': [
    '⭐ Der Unterschied zum Deutschen ist die eigentliche Lernarbeit: im Deutschen wird aus „groß" das Wort „größer", im Arabischen bleibt كَبِيرٌ unverändert und bekommt ein eigenes Wort dahinter — كَبِيرٌ جِدًّا. Die Verstärkung steckt nie im Wort selbst.',
  ],

  '50290': [
    'Dein Satz ist eine ganze Alltagsszene: شُكْرًا يَا مُدَرِّسُ — „danke, Lehrer!". Die Rufpartikel يَا davor hast du schon. Merk dir das Paar als Wendung, dann hast du den ersten arabischen Satz, den du an einem echten Menschen ausprobieren kannst.',
  ],

  '50312': [
    '⭐ Die Wurzel س ل م hörst du in einer Sure, die du auswendig kannst: سَلَٰمٌ هِيَ (97:5) — „Frieden ist sie", über die Nacht der Bestimmung. Derselbe Stamm steckt im Wort مُسْلِمٌ. Wer den Vers spricht, spricht die Wurzel schon mit.',
  ],

  '50338': [
    'Schau auf die Mehrzahl: مَتَاجِرُ — genauso gebaut wie مَسَاجِدُ (Moscheen) und مَكَاتِبُ (Büros), die du beide hast. ⚠️ Alle drei enden ohne Tanwin. Wenn du diesen Plural einmal erkennst, erkennst du ihn bei jedem Ort-Wort wieder.',
  ],

  '50357': [
    'Du sprichst die Wurzel in jedem Gebet: غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ (1:7) — „nicht derer, die Zorn erregt haben". Dieselben drei Buchstaben غ ض ب stehen in غَضْبَانُ. Die Fātiḥah ist damit dein Merkhaken für ein Wort, das du sonst nirgends triffst.',
  ],

  '50358': [
    'Merk es als Gegenpaar zu غَضْبَانُ aus demselben Kapitel: der eine behält den Kopf oben, der andere verliert ihn. عَاقِلٌ ist, wer ruhig bleibt und denkt. Zwei Wörter, eine Karte — Gegensätze bleiben besser hängen als Einzelstücke.',
  ],

  '50387': [
    'Das stärkste Merkmal ist kein Buchstabe, sondern eine Säule des Islam: wer den Haddsch vollzogen hat, wird حَاجٌّ genannt. Das Wort begegnet dir im Alltag als Anrede — und du kennst die Sache längst, bevor du die Vokabel gelernt hast.',
  ],

  '50466': [
    'Zwei Verben dieses Kapitels beschreiben genau das, was du gerade tust: اِسْتَذْكَرَ heißt auswendig lernen, دَأَبَ heißt dranbleiben, ohne nachzulassen. Lern sie als Paar — das eine ist die Arbeit, das andere die Haltung dabei.',
  ],

  '50467': [
    'Nimm deinen eigenen Satz: الْبَيْتُ صَغِيرٌ لَكِنَّهُ جَمِيلٌ. Das Wort, mit dem du anfängst — الْبَيْتُ — ist der مُبْتَدَأ. Der Name sagt es wörtlich: das Angefangene. Du musst dafür keine Regel lernen, nur schauen, was vorn steht.',
  ],

  '50468': [
    '⭐ Das Muster مَفْعُولٌ kennst du schon von مَشْهُورٌ (berühmt): einer, über den geredet WIRD — er tut nichts, es wird an ihm getan. Genau das heißt مَفْعُولٌ بِهِ: das Wort, an dem die Handlung geschieht. Ein Muster, zwei Wörter.',
  ],

  '50469': [
    '⚠️ Der Witz an diesem Wort: es ist gleichzeitig eine Vokabel und der Name seines eigenen Musters. Die Buchstaben ف ع ل sind das Baugerüst, mit dem die Grammatik ALLE Formen beschreibt — فَاعِلٌ der Handelnde, مَفْعُولٌ der Behandelte. Wenn du das einmal siehst, liest du jedes Muster wie eine Schablone.',
  ],

  '50470': [
    'Der Blick auf die Endung spart dir die Regel: in الْمُبْتَدَأُ مَرْفُوعٌ trägt das Wort vorne die Damma, das kleine Häkchen oben. مَرْفُوعٌ heißt wörtlich „gehoben" — und die Damma ist das oberste der drei Zeichen. Gehoben oben, das passt zusammen.',
  ],

  '50471': [
    '⭐ Du hast zwei Beispiele dafür in diesem Kapitel, ohne es zu merken: شُكْرًا und جِدًّا. Das ـًا am Ende ist genau die Endung, die مَنْصُوبٌ meint. Wenn du die beiden Wörter sagst, sagst du den Fall schon mit.',
  ],

  '50472': [
    'Die einfache Regel dazu kennst du aus deinem Bestand: nach einem حَرْفُ الْجَرِّ steht das Nomen مَجْرُورٌ. Deine Präpositionen sind مِنْ, إِلَى, فِي, عَلَى — und jetzt auch مَعَ aus diesem Kapitel. Was danach kommt, ist immer مَجْرُور.',
  ],

  '50473': [
    '⚠️ Das Erkennungszeichen ist etwas, das FEHLT: in بَيْتُ الْمُدَرِّسِ hat بَيْتُ sein Tanwin verloren. Genau daran siehst du den مُضَاف — das erste Wort der Verbindung steht nie mit Tanwin da. Ein fehlendes Zeichen als Merkmal, das musst du einmal bewusst sehen.',
  ],

  '50474': [
    'Dein eigenes Beispiel sagt alles: مِفْتَاحُ الْبَابِ — „der Schlüssel der Tür". Im Deutschen brauchst du dafür ein Wörtchen („der", „von"), im Arabischen stehen die zwei Wörter einfach nebeneinander. Diese Bauform heißt إِضَافَةٌ, und du benutzt sie ab jetzt in fast jedem Satz.',
  ],

  '50480': [
    'Reih es bei den Ländern ein, die auf ـَا enden und ohne ال stehen: أَمْرِيكَا und سُوِيسْرَا hast du schon. Alle drei bleiben unverändert, egal wo im Satz sie stehen — bei Ländernamen musst du dir also nie eine Endung merken.',
  ],

  '50498': [
    'Schau auf das Ende, nicht auf den Anfang: ـِيٌّ mit Schadda, genau wie bei كُرْسِيٌّ (Stuhl) und غَنِيٌّ (reich), die du beide hast. Zwei ي übereinandergelegt — dieses Doppel-ي macht aus dem Land die Person, die von dort kommt.',
  ],

  '50503': [
    '⭐ Merk die drei Schulstufen zusammen, dann hast du eine kleine Leiter statt drei Einzelwörter: اِبْتِدَائِيٌّ (Grund-) · مَدْرَسَةٌ مُتَوَسِّطَةٌ (Mittelschule, Kapitel 12) · ثَانَوِيَّةٌ (weiterführende Schule, Kapitel 9). Die letzten beiden stehen schon in deinem Bestand.',
  ],

  /* ---------- Bayna Yadayk 1, Kapitel 3 (20.09.2026) ----------
     Elias: „mach nur für kapitel 1-3". Gemessen: Kapitel 1 und 2 waren
     vollstaendig, Kapitel 3 hatte fuer alle 11 Woerter gar nichts. */
  '46011': [
    '⚠️ Falle: dieselben drei Buchstaben trägt سِكِّينٌ (Messer) aus Kapitel 8, das du schon hast — mit dem Wohnen hat das Messer nichts zu tun, nur die Vokale trennen sie. Dafür gehört إِسْكَانٌ (Unterbringung) wirklich dazu: dort gibt man jemandem einen Ort, hier wohnt er darin.',
    '⭐ Du sprichst die Wurzel in einer Sure, die du auswendig kannst: عَلَىٰ طَعَامِ ٱلْمِسْكِينِ (107:3) — „zur Speisung des Armen". Der مِسْكِين trägt dieselben drei Buchstaben س ك ن: einer, der stillsitzt, weil ihm die Mittel fehlen. سَكَنَ ist dasselbe Stillwerden — nur bei dir zu Hause.'
  ],

  '46012': [
    'Merk es an der Form: أَرَادَ beginnt mit أَ wie أَحَبَّ (lieben) aus Madina 1, Kapitel 11. Beide sprechen von etwas, das in dir vorgeht — das eine vom Wollen, das andere vom Mögen.',
    '⭐ Die Form, die du im Gespräch am meisten brauchst, ist die Ich-Form: أُرِيدُ (ich will, ich möchte). ⚠️ In der Gegenwart trägt der Anfang immer eine Damma — أُرِيدُ, يُرِيدُ —, in der Vergangenheit eine Fatha: أَرَادَ. An diesem einen Zeichen erkennst du die Zeit.'
  ],

  '46013': [
    'Der Plural verrät den Bau: مَسَاكِنُ trägt das Ort-مَـ und steht ohne Tanwin, genau wie مَسَاجِدُ (Moscheen) und مَكَاتِبُ (Büros), die du beide hast. Wenn du diesen Plural einmal erkennst, erkennst du ihn überall.',
    '⭐ Aus derselben Wurzel kommt ein Begriff, den du kennst: السَّكِينَة — die Ruhe, die Allah in die Herzen legt. Dein سَكَنٌ ist der Ort, an dem du genau das suchst: nicht nur ein Dach, sondern Ruhe.'
  ],

  '46014': [
    'Die Wurzel ح ي ي hörst du im ersten Vers von سُورَةُ الْمُلْك: خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ (67:2) — „Tod und Leben". ⚠️ Gleiche Wurzel, andere Bedeutung: der حَيّ ist der belebte Teil einer Stadt. Die Schadda auf dem يّ gehört zum Wort.',
    '⭐ Das Wort selbst steht unter den Namen Allahs: الْحَيُّ الْقَيُّومُ — der Lebendige, der Beständige. Dasselbe حَيّ, dieselbe Schadda. Und genau darum heißt der Stadtteil so: er ist der Teil der Stadt, in dem Leben ist.'
  ],

  '46015': [
    'Die Schadda kommt von zwei gleichen Buchstaben am Ende, wie bei قِطٌّ (Katze) und حَارٌّ (heiß), die du hast. ⚠️ Im Plural شُقَقٌ stehen die beiden ق getrennt da — dasselbe Wort sieht dann ganz anders aus.',
    '⭐ Die Wurzel ش ق ق ist die vom Spalten — dieselbe, mit der die Spaltung des Mondes beschrieben wird, das Zeichen, das jeder kennt. Deine شَقَّة ist genau das: das abgetrennte Stück eines Hauses, in dem sonst eine einzige Familie wohnen würde.'
  ],

  '46016': [
    'Dein Satz: السِّتَارَةُ فِي الْغُرْفَةِ — „Der Vorhang ist im Zimmer.“ Zwei weibliche Wörter auf ة, das eine hängt im anderen. Sag den Satz einmal laut, wenn du abends deinen eigenen Vorhang zuziehst.',
    'Zwei Dinge machen ein Zimmer zu: der بَابٌ (Tür) hält Leute draußen, die سِتَارَةٌ hält Blicke draußen. Die Tür kennst du längst — der Vorhang ist ihr leiser Bruder am Fenster.',
    'Abendreihenfolge im Zimmer: erst das سَرِيرٌ (Bett) — das hast du aus Kapitel 1 —, dann zieht jemand die سِتَارَةٌ zu. Beide fangen mit س an, beide stehen im selben Zimmer: Bett, dann Vorhang, und der Tag ist zu.'
  ],

  '46017': [
    'Auf der سَجَّادَة liegt deine Stirn in der سَجْدَة, und dort sagst du سُبْحَانَ رَبِّيَ الْأَعْلَى. Der Teppich ist nach genau dieser Handlung benannt: س ج د, sich niederwerfen. Und صَلَّى (beten) aus Kapitel 2 dieses Buchs gehört daneben.',
    '⚠️ Der Unterschied zu مَسْجِدٌ, das du seit Kapitel 1 hast, ist die Schadda: سَجَّادَةٌ verdoppelt das ج, مَسْجِدٌ nicht. Auch die Plurale gehen auseinander — مَسَاجِدُ ohne Tanwin gegen سَجَّادَاتٌ mit ـَاتٌ. Eine Wurzel, zwei ganz verschiedene Wege.'
  ],

  '46018': [
    'Der Plural أَفْرَانٌ ist gebaut wie أَقْلَامٌ (Stifte) und أَبْوَابٌ (Türen), die du hast: أَـ vorn, ـَا in der Mitte. Klanghilfe, nur der Klang: „furn" klingt wie das italienische „forno" — auch das heißt Ofen.',
    '⚠️ Merk dir das Geschlecht gleich mit: فُرْنٌ ist männlich — im Haushalt ist das die Ausnahme. ثَلَّاجَةٌ (Kühlschrank), نَافِذَةٌ (Fenster) und سِتَارَةٌ (Vorhang, dieses Kapitel) tragen alle das ة und sind weiblich. Das Adjektiv zum فُرْن steht deshalb ohne ة.'
  ],

  '46019': [
    'Im Haus mit mehreren شَقَّةٌ aus diesem Kapitel liegt jede Wohnung auf ihrem eigenen دَوْر. Der Plural أَدْوَارٌ ist gebaut wie أَبْوَابٌ (Türen) und أَقْلَامٌ (Stifte) aus Kapitel 1, die du beide hast: أَـ vorn, ـَا vor dem letzten Buchstaben.',
    '⭐ Ein Wort derselben Wurzel hast du längst: مُدِيرٌ (Direktor, Madina 1 Kapitel 4), Wurzel د و ر — der, der den Betrieb am Laufen, also am Drehen hält. Leg دَوْرٌ und مُدِيرٌ nebeneinander, dann sitzt die Wurzel.'
  ],

  '46020': [
    'Die Wurzel steht am Anfang einer Sure, die du auswendig kannst: أَرَءَيْتَ ٱلَّذِي (107:1) — „hast du den gesehen, der …". Dazu passt نَظَرَ (anschauen) aus Kapitel 1 dieses Buchs: wer in die مِرْآة schaut, sieht sich selbst.',
    '⚠️ Das Zeichen in der Mitte ist kein gewöhnliches Alif, sondern آ mit Madda: dort treffen Hamza und Alif aufeinander und werden zu einem langen A zusammengezogen. ⭐ Dieselbe Wurzel hörst du in أَلَمْ تَرَ كَيْفَ (105:1) — „Siehst du nicht, wie …".'
  ],

  '48611': [
    'Dasselbe Muster trägt نَظَّارَةٌ (Brille) aus Kapitel 2 dieses Buchs: ein Ding für eine Aufgabe. Und der Platz dafür ist das حَمَّامٌ (Badezimmer), das du schon hast — der سَخَّان macht dort das warme Wasser.',
    '⚠️ Der Plural ist die Überraschung: سَخَّانَاتٌ mit ـَاتٌ, obwohl سَخَّانٌ männlich ist und kein ة trägt. Geräte gehen im Arabischen fast immer diesen Weg — ثَلَّاجَاتٌ (Kühlschränke), نَظَّارَاتٌ (Brillen) und سَجَّادَاتٌ (Teppiche, dieses Kapitel) hast du alle.'
  ],

  '46021': [
    'Das Gegenstück steht im selben Kapitel: نَامَ (schlafen) gegen اِسْتَيْقَظَ (aufwachen). Lerne die beiden nie einzeln — im Buch stehen sie als Paar, und im Tagesablauf auch.',
    'Hohle Wurzel: das و in ن و م wird im Wort zu einem langen ا — نَامَ, يَنَامُ. Dasselbe siehst du an drei Verben, die du schon hast: أَرَادَ (ر و د) · أَعَادَ (ع و د) · أَشَارَ (ش و ر). ⚠️ Der Befehl ist ganz kurz: نَمْ.'
  ],

  '46022': [
    'Denselben Bau sprichst du in der Fātiḥa: إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ — „und zu Dir allein flehen wir um Hilfe“ (1:5). نَسْتَعِينُ ist istafʿala, gebaut wie يَسْتَيْقِظُ.',
    'Das Kapitel gibt dir Tagesanfang und Tagesende zusammen: اِسْتَيْقَظَ (aufwachen) gegen نَامَ (schlafen). ⚠️ Das ي der Wurzel ي ق ظ bleibt hier sichtbar — bei نَامَ verschwindet das و der Wurzel.'
  ],

  '46023': [
    'Zwei Wörter, dieselben drei Buchstaben: ذَهَبَ (er ging) und dhahab (Gold). Nur die Vokale trennen sie — ein Grund mehr, das Taschkīl von Anfang an mitzulernen.',
    'Merk die Reihe: ذَهَبَ (er ging) · يَذْهَبُ (er geht) · اِذْهَبْ (geh!). ⚠️ Die Gegenwart hat hier ein a in der Mitte (يَذْهَبُ), غَسَلَ aus demselben Kapitel dagegen ein i (يَغْسِلُ). Das gehört zu jedem Verb einzeln gelernt.'
  ],

  '46024': [
    '⭐ Das Werkzeug-مِـ, das du von مِفْتَاحٌ, مِكْوَاةٌ, مِلْعَقَةٌ und مِرْوَحَةٌ kennst, macht aus einem Tun ein Gerät. Aus der Wurzel ك ن س wird so die Miknasa — der Besen. Vier deiner Wörter belegen das Muster.',
    'Das Kapitel ist eine Liste der Hausarbeit: كَنَسَ (fegen) · غَسَلَ (waschen) · كَوَى (bügeln). Drei Verben, ein Nachmittag — lerne sie als Reihe, dann fehlt dir hinterher keines.'
  ],

  '46025': [
    'Halte die zwei auseinander: تَوَضَّأَ aus Kapitel 2 ist das Wuḍūʾ-Machen als Ganzes, غَسَلَ ist das Waschen selbst — Hände, Kleider, Auto. Zwei Wörter für zwei verschiedene Handlungen.',
    'Merk die Reihe: غَسَلَ (er wusch) · يَغْسِلُ (er wäscht) · اِغْسِلْ (wasch!). Das masdar steht im Buch als غَسْلٌ — dieselbe Wurzel wie al-Ghusl, nur anders vokalisiert.'
  ],

  '46026': [
    'Endet auf ى wie صَلَّى (beten) aus Kapitel 2. ⚠️ In der Gegenwart wird daraus ein langes i: يَكْوِي, genau wie يُصَلِّي. Und der Befehl verliert den Vokal ganz: اِكْوِ.',
    'Bau dir die Reihenfolge aus eigenen Wörtern: erst غَسَلَ (waschen), dann كَوَى (bügeln) — und was du bügelst, ist der مِعْطَفٌ (Mantel) aus Kapitel 2.'
  ],

  '46027': [
    'Du sprichst die Wurzel in jedem Gebet, in deiner Dua „Mein Tashahud“: وَأَشْهَدُ أَنَّ مُحَمَّداً — „und ich bezeuge, dass Muḥammad …“. Wer bezeugt, hat gesehen — شَاهَدَ ist das Sehen selbst.',
    '⚠️ Nicht mit نَظَرَ aus Kapitel 1 verwechseln: نَظَرَ ist der kurze Blick, شَاهَدَ das längere Zusehen — deshalb steht es beim تِلْفَازٌ. Die Gegenwart beginnt mit يُـ: يُشَاهِدُ.'
  ],

  '46028': [
    'Ein Wort, zwei Dinge: das Gerät (Uhr) und die Zeitspanne (Stunde) — dieselbe Doppelrolle wie im deutschen „Uhr“. Der Plural steht im Buch als سَاعَاتٌ, mit ـَات wie حَافِلَاتٌ aus demselben Kapitel.',
    'Häng sie an einen Ort, den du hast: die سَاعَةٌ hängt in der غُرْفَةٌ über dem مَكْتَبٌ. ⚠️ Das Wort ist weiblich — es heißt سَاعَةٌ صَغِيرَةٌ und nicht صَغِيرٌ.'
  ],

  '46029': [
    'Der Plural steht am Ende eines bekannten Hadith über das Schicksal: رُفِعَتِ الْأَقْلَامُ — „die Stifte sind erhoben“ — وَجَفَّتِ الصُّحُفُ, „und die Blätter sind getrocknet“ (an-Nawawīs Vierzig, Nr. 19). Dort sind es die صُحُف — derselbe Plural, den dein Buch als صُحُفٌ nennt.',
    'Das Muster mit langem ī in der Mitte kennst du schon: حَقِيبَةٌ (Tasche) · مَدِينَةٌ (Stadt) · نَظِيفَةٌ (sauber). صَحِيفَةٌ ist derselbe Bau. ⚠️ Der Plural bricht ihn: صُحُفٌ, nicht صَحِيفَاتٌ.'
  ],

  '46030': [
    'Klanghilfe: ḥā-fi-la — „Ha, voll!“ So sieht der Bus morgens aus, wenn du einsteigen willst. Nur der Klang, aber er passt zum Bild: der Bus ist das Fahrzeug, das voll wird.',
    'Groß gegen klein: in die سَيَّارَةٌ (Auto) passt eine Familie, in die حَافِلَةٌ eine ganze Klasse. Das kleine Fahrzeug hast du seit Madina 1 — das große ist das neue Wort.'
  ],

  '46031': [
    'Häng sie an ihr Gegenteil: يَوْمٌ (Tag) gegen عُطْلَةٌ — der gewöhnliche Tag gegen den freien. ⚠️ Der Plural bricht: عُطَلٌ, nicht عُطْلَاتٌ.',
    'Muster fuʿla: kurzes u, dann Sukūn. Dieselbe Gestalt haben drei Wörter, die du schon hast: غُرْفَةٌ (Zimmer) · جُمْلَةٌ (Satz) · أُسْرَةٌ (Familie). Wer die aussprechen kann, kann عُطْلَةٌ.'
  ],

  '46032': [
    'Nur der Klang, aber hier trägt er: tilfāz – Telefon – Television. Das ت steht an der Stelle des deutschen T, das ف an der des V. ⚠️ Anders als bei مِرْآةٌ steckt dahinter kein arabisches Wortmuster.',
    'Lerne es mit seinem Verb aus demselben Kapitel: شَاهَدَ التِّلْفَازَ — er schaute den Fernseher an. Der Plural läuft regelmäßig mit ـَات: تِلْفَازَاتٌ, wie حَافِلَاتٌ und سَاعَاتٌ.'
  ],

  '46033': [
    'In al-Mulk, die du auswendig kannst, steht die Wurzel: „Der sieben Himmel in Schichten übereinander erschaffen hat“ (67:3) — dort ṭibāqan, Schicht über Schicht. Dein طَبَقٌ ist so eine Schicht, nur aus Porzellan.',
    'Setz ihn in deine Küche: im مَطْبَخٌ steht der فُرْنٌ, daneben liegen der طَبَقٌ und die مِلْعَقَةٌ (Löffel). ⚠️ Der Plural bricht: أَطْبَاقٌ, Muster afʿāl — wie أَفْرَانٌ zu فُرْنٌ aus Kapitel 3.'
  ],

  '46034': [
    'Das Kapitel gibt dir Essen und Trinken als Paar: أَكَلَ und شَرِبَ. ⚠️ Im Befehl fällt die Hamza ganz weg — كُلْ, nur drei Buchstaben. Und was du isst, steht daneben: لَحْمٌ und عِنَبٌ aus demselben Kapitel.',
    'Die Gegenwart nimmt ein u in der Mitte: يَأْكُلُ. Dieselbe Reihe hast du schon dreimal: نَظَرَ · يَنْظُرُ (Kapitel 1) · سَكَنَ · يَسْكُنُ (Kapitel 3) · كَنَسَ · يَكْنُسُ (Kapitel 4). Das masdar steht im Buch als أَكْلٌ.'
  ],

  '46035': [
    'Zwei Bedeutungen, eine Wurzel: verlangen (der طَالِبٌ verlangt Wissen) und bestellen (im Lokal verlangst du dein Essen). Das Kapitel meint beides — deshalb steht طَلَبَ zwischen أَكَلَ und شَرِبَ.',
    'Merk die Reihe aus dem Buch: طَلَبَ (er verlangte) · يَطْلُبُ (er verlangt) · اُطْلُبْ (verlang!). ⚠️ Der Befehl beginnt wie اُنْظُرْ aus Kapitel 1 und اُكْنُسْ aus Kapitel 4 — drei Verben, ein und dasselbe Muster.'
  ],

  '46036': [
    'Im Bittgebet nach dem Adhān, das du kannst, steht die Wurzel: الْوَسِيلَةَ وَالْفَضِيلَةَ — „die Wasīla und die Faḍīla“. Wer al-Faḍīla dort erkennt, erkennt فَضَّلَ. (Dua nach Adhan)',
    'Bau faʿʿala: Schadda auf dem mittleren Buchstaben, Gegenwart mit يُـ. Drei Verben desselben Baus hast du schon: رَتَّبَ · يُرَتِّبُ (Kapitel 1) · صَلَّى · يُصَلِّي (Kapitel 2) — und حَوَّلَ · يُحَوِّلُ steht neben فَضَّلَ im selben Kapitel.'
  ],

  '46037': [
    'Ein i in der Vergangenheit, ein a in der Gegenwart: شَرِبَ · يَشْرَبُ. Genau dieselbe Reihe hast du bei سَمِعَ · يَسْمَعُ aus Kapitel 1. ⚠️ Nicht mit dem u-Muster von يَطْلُبُ verwechseln, das im selben Kapitel steht.',
    'Iss und trink — das Kapitel stellt أَكَلَ und شَرِبَ nebeneinander, und im Ramadan fällt beides zusammen weg. Der Befehl heißt اِشْرَبْ, gebaut wie اِغْسِلْ aus Kapitel 4.'
  ],

  '46038': [
    'Ein Begriff, den du kennst, ist dasselbe Wort: taḥwīl al-qibla, die Wende der Gebetsrichtung nach Mekka. تَحْوِيلٌ steht als masdar im Buch, und heute heißt taḥwīl auch die Überweisung beim Geld. Wurzel ح و ل.',
    'Bau faʿʿala mit Schadda: حَوَّلَ · يُحَوِّلُ, gleicher Bau wie رَتَّبَ (Kapitel 1) und فَضَّلَ aus diesem Kapitel. ⚠️ Hier bleibt das و der Wurzel sichtbar — bei نَامَ aus Kapitel 4 (Wurzel ن و م) verschwindet es und wird zu einem langen ا. Dieselbe Sorte Wurzel, zwei ganz verschiedene Bilder.'
  ],

  '46039': [
    'Setz es in die Szene des Kapitels: das لَحْمٌ liegt auf dem طَبَقٌ (Teller, Kapitel 4), der auf der مَائِدَةٌ (Tisch) steht — und wer davon gegessen hat, ist شَبْعَانُ. Vier Wörter, ein Bild.',
    'Muster faʿl, kurzer Vokal und dann Sukūn: لَحْمٌ wie بَيْتٌ (Haus, madina-1 Kapitel 1), دَوْرٌ (Stockwerk, Kapitel 3) und وَزْنٌ aus diesem Kapitel. ⚠️ Das ل ist ein Sonnenbuchstabe: mit Artikel verschmilzt es zu اللَّحْمُ, mit Schadda.'
  ],

  '46040': [
    'Häng sie an den Ort, an dem du sie holst: الْعِنَبُ im سُوقٌ (Markt, madina-1 Kapitel 4), neben تُفَّاحٌ (Apfel) und فَاكِهَةٌ (Obst). Drei Wörter aus deinem Bestand, eines davon neu.',
    'Drei Buchstaben ع ن ب, und kein Muster, aus dem sich etwas ableiten ließe — merk es über den Klang „ʿinab“ und über sein Gegenstück im Kapitel: لَحْمٌ ist das Herzhafte, عِنَبٌ das Süße auf derselben مَائِدَةٌ.'
  ],

  '46041': [
    'Der Plural mit ـَات ist dir vertraut: سَاعَاتٌ (Uhren, Kapitel 4) · حَافِلَاتٌ (Busse, Kapitel 4) · سَيَّارَاتٌ (Autos, madina-1 Kapitel 5). سَلَطَاتٌ reiht sich genau dort ein.',
    '⚠️ Das ـة macht das Wort weiblich: es heißt سَلَطَةٌ كَبِيرَةٌ und nicht كَبِيرٌ. Und ihr Platz steht im selben Kapitel: die سَلَطَةٌ gehört auf die مَائِدَةٌ, neben das لَحْمٌ.'
  ],

  '46042': [
    'Die مَائِدَةٌ ist der gedeckte Tisch, nicht irgendein Möbelstück — darauf steht, was das Kapitel aufzählt: لَحْمٌ, سَلَطَةٌ, عِنَبٌ und شَرَابٌ. Merk das Wort über das Bild, nicht über die Buchstaben.',
    '⚠️ Das ائ in der Mitte: ein langes ā, darauf die Hamza auf ihrem Träger — dasselbe Schriftbild wie in حَقَائِبُ (Taschen, madina-1 Kapitel 5) und سَتَائِرُ (Vorhänge, Kapitel 3) aus deinem Bestand. Die Wurzel steht im Buch als م و د.'
  ],

  '46043': [
    '⚠️ جَوْعَانُ bekommt nie ein Tanwīn — es endet auf ـانُ und ist trotzdem unbestimmt. Dein Lehrer nennt in Folge 13 genau diese Gruppe (faul, hungrig, durstig, wütend, satt); شَبْعَانُ aus demselben Kapitel ist der zweite Fall.',
    'Die weibliche Form bricht das gewohnte Muster: nicht mit ـَة, sondern جَوْعَى. Und der Plural ist gebrochen: جِيَاعٌ — dieselbe Gestalt wie طِوَالٌ (lang), قِصَارٌ (kurz) und صِغَارٌ (klein) aus madina-1 Kapitel 3.'
  ],

  '46044': [
    'Das Gegensatzpaar des Kapitels: جَوْعَانُ (hungrig) und شَبْعَانُ (satt). Beide enden auf ـانُ, beide ohne Tanwīn, beide mit einer weiblichen Form auf ـَى: جَوْعَى und شَبْعَى. Lerne sie nie einzeln.',
    'Der Plural شِبَاعٌ läuft auf demselben Muster wie drei Adjektive, die du schon hast: طِوَالٌ · قِصَارٌ · صِغَارٌ (madina-1 Kapitel 3). ⚠️ Wer شَبْعَانُ ist, hat vorher أَكَلَ — das Verb steht im selben Kapitel.'
  ],

  '46045': [
    'Muster faʿīl, langes ī in der Mitte — das kennst du dreifach: طَوِيلٌ (lang) · نَظِيفٌ (sauber) · سَرِيعٌ (schnell, madina-1 Kapitel 6). نَحِيفٌ ist derselbe Bau, und der Plural bricht genauso: نِحَافٌ wie طِوَالٌ.',
    'Das Gegenteil steht im selben Kapitel: نَحِيفٌ gegen سَمِينٌ (fett). Die weibliche Form ist dagegen ganz regelmäßig — نَحِيفَةٌ, mit ـَة wie نَظِيفَةٌ und صَغِيرَةٌ. Wurzel ن ح ف.'
  ],

  '46046': [
    'Und im Grammatikunterricht ist es ein Fachwort, das du längst benutzt: das Wortmuster heißt wazn. „Auf welchem wazn steht das Wort?“ — dieselbe Wurzel, dieselbe Idee: was wiegt gleich viel, was hat dieselbe Gestalt.',
    'Muster faʿl mit gebrochenem Plural afʿāl: وَزْنٌ · أَوْزَانٌ — genau wie بَابٌ · أَبْوَابٌ und قَلَمٌ · أَقْلَامٌ (madina-1 Kapitel 1) oder فُرْنٌ · أَفْرَانٌ (Kapitel 3). Die Einheit dazu steht im selben Kapitel: كِيلُو.'
  ],

  '46047': [
    'Drei Wörter in deinem Bestand kommen genauso aus anderen Sprachen und haben deshalb keine Wurzel: تِلْفَازٌ (Fernseher, Kapitel 4), أَمْرِيكَا und سُويسْرَا (madina-1 Kapitel 8). كِيلُو gehört in dieselbe Gruppe.',
    'Es gehört zu وَزْنٌ aus demselben Kapitel: وَزْنٌ ist die Größe, كِيلُو die Einheit. Wenn du im سُوقٌ (Markt) nach لَحْمٌ fragst, brauchst du beide Wörter.'
  ],

  '46048': [
    'Das Gegensatzpaar des Kapitels: سَمِينٌ (fett) gegen نَحِيفٌ (dünn). Beide sind faʿīl, beide brechen im Plural auf fiʿāl: سِمَانٌ und نِحَافٌ — dieselbe Gestalt wie طِوَالٌ und قِصَارٌ aus madina-1 Kapitel 3.',
    'Die weibliche Form ist regelmäßig: سَمِينَةٌ, mit ـَة angehängt wie bei كَبِيرَةٌ und نَظِيفَةٌ. ⚠️ Anders als bei جَوْعَانُ und شَبْعَانُ aus demselben Kapitel, deren weibliche Form auf ـَى endet. Zwei Bauarten in einem Kapitel.'
  ],

  '48614': [
    'Der Plural أَشْرِبَةٌ läuft auf dem Muster afʿila, und das hast du dreimal aus madina-1 und Bayna Yadayk Kapitel 1: حِصَانٌ · أَحْصِنَةٌ (Pferd) · جَوَابٌ · أَجْوِبَةٌ (Antwort) · مِثَالٌ · أَمْثِلَةٌ (Beispiel). Drei Belege, ein Muster.',
    'Setz es auf den Tisch des Kapitels: der شَرَابٌ steht auf der مَائِدَةٌ neben der سَلَطَةٌ und dem لَحْمٌ. ⚠️ Das ش ist ein Sonnenbuchstabe: mit Artikel verschmilzt das ل und es heißt الشَّرَابُ.'
  ],

  '48624': [
    'Der Plural mit ـَات, ganz regelmäßig: وَجْبَاتٌ — wie سَاعَاتٌ (Uhren, Kapitel 4), حَافِلَاتٌ (Busse, Kapitel 4) und سَلَطَاتٌ aus diesem Kapitel.',
    'Das ganze Kapitel passt in eine وَجْبَةٌ: auf der مَائِدَةٌ stehen لَحْمٌ, سَلَطَةٌ, عِنَبٌ und شَرَابٌ — davor bist du جَوْعَانُ, danach شَبْعَانُ. Ein Wort als Klammer um alles andere.'
  ],

  'kh-002': [
    'Du sprichst den Namen am Anfang deiner Suren: بِسْمِ ٱللَّهِ (1:1) — „im Namen Allahs“. Und in al-Iḫlāṣ: قُلْ هُوَ ٱللَّهُ أَحَدٌ (112:1) — „Sag: Er ist Allah, Einer“. Einmal endet er auf Kasra, einmal auf Ḍamma: auch dieser Name wird gebeugt wie jedes Nomen.',
    'Āyat al-Kursī beginnt mit dem Namen und erklärt ihn sofort: لَآ إِلَٰهَ إِلَّا هُوَ (2:255) — „es gibt keinen Gott außer Ihm“. Das Wort für „Gott“ darin trägt dieselben Buchstaben أ ل ه wie der Name; nach der bekanntesten Erklärung ist „Allāh“ aus „al-ilāh“ zusammengezogen — der Gott.'
  ],

  'kh-004': [
    'Mit „wir“ daran wird daraus innā — so beginnen zwei Suren, die du kannst: إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ (108:1) — „Wir haben dir ja al-Kauṯar gegeben“ — und إِنَّآ أَنزَلْنَٰهُ (97:1). Hörst du am Anfang eines Verses inna oder innā, folgt eine Aussage mit Nachdruck.',
    '⚠️ Achte auf das Wort danach: إِنَّ ٱلْإِنسَٰنَ (103:2) — „der Mensch“ trägt dort Fatḥa (al-insāna), nicht Ḍamma. Das macht إِنَّ mit dem Nomen, das ihm folgt: es setzt es in den Akkusativ. Die Šadda gehört fest zum Wort — ohne sie ist es ein anderes.'
  ],

  'kh-005': [
    '⚠️ Ein hohles Verb: in der Wurzel ق و ل sitzt ein و, das in قَالَ zum langen ā wird und im Befehl قُلْ ganz verschwindet. Dasselbe kennst du von drei Verben, die du hast: نَامَ (schlafen), أَرَادَ (wollen), أَعَادَ (wiederholen).',
    'Dasselbe Verb in drei Gestalten, alle aus al-Mulk: قَالُواْ بَلَىٰ (67:9) — „sie sagten: Ja doch“; وَيَقُولُونَ مَتَىٰ (67:25) — „und sie sagen: Wann …?“; قُلْ (67:26) — „sag!“. Vergangenheit, Gegenwart, Befehl. In der Gegenwart taucht das و der Wurzel wieder auf: ya-qūl-ūna.'
  ],

  'kh-009': [
    'In al-Iḫlāṣ steht dasselbe Verb verneint: وَلَمْ يَكُن (112:4) — „und nicht ist …“. Nach لَمْ wird aus يَكُونُ das kurze yakun: das lange ū fällt weg, genau wie im Befehl كُنْ — „sei!“.',
    'Hohles Verb wie drei, die du hast: نَامَ (schlafen), أَرَادَ (wollen), أَجَابَ (antworten) — in der Wurzel ك و ن sitzt ein و, das in كَانَ zum langen ā wird. ⚠️ „Wir waren“ heißt kunnā, mit kurzem u: لَوْ كُنَّا نَسْمَعُ (67:10) — „hätten wir doch gehört“.'
  ],

  'kh-011': [
    'Aus deiner Dua „Dua Wissen“: رَّبِّ زِدْنِي عِلْمًا — „mein Herr, mehre mich an Wissen“. So beginnen viele Bittgebete: rabbi („mein Herr“) oder rabbanā („unser Herr“) — deine Vokabel mit einer Besitzendung daran.',
    'In den beiden Schutzsuren und in al-Kauṯar hängt jedes Mal etwas anderes daran: بِرَبِّ ٱلْفَلَقِ (113:1) — „beim Herrn des Tagesanbruchs“; بِرَبِّ ٱلنَّاسِ (114:1) — „beim Herrn der Menschen“; لِرَبِّكَ (108:2) — „für deinen Herrn“. ⚠️ Die Šadda auf dem ب bleibt immer — an ihr erkennst du das Wort.'
  ],

  'kh-015': [
    'In al-Mulk fragt Allah damit: إِنْ أَصْبَحَ مَآؤُكُمْ غَوْرًا (67:30) — „wenn euer Wasser versickert sein sollte …“. إِنْ steht vor etwas, das eintreten kann, aber nicht muss.',
    '⚠️ Zwei Bedeutungen. Folgt später im Satz إِلَّا — „außer“ —, heißt إِنْ nicht „wenn“, sondern „nicht“: إِنِ ٱلْكَٰفِرُونَ إِلَّا (67:20) — wörtlich „nicht sind die Ungläubigen außer (in Täuschung)“. Und verwechsle es nicht mit إِنَّ: ohne Šadda „wenn“, mit Šadda „gewiss“.'
  ],

  'kh-017': [
    'Āyat al-Kursī, gleich am Anfang: لَآ إِلَٰهَ إِلَّا هُوَ (2:255) — „es gibt keinen Gott außer Ihm“. Und später im selben Vers noch einmal: إِلَّا بِإِذْنِهِۦ (2:255) — „außer mit Seiner Erlaubnis“.',
    'Nach einer Verneinung wird aus „außer“ ein „nur“. In al-Mulk: مَا يُمْسِكُهُنَّ إِلَّا ٱلرَّحْمَٰنُ (67:19) — „nichts hält sie außer dem Allerbarmer“, also: nur Er hält sie. Und in al-ʿAṣr nimmt es eine Gruppe aus: إِلَّا ٱلَّذِينَ ءَامَنُواْ (103:3) — „außer denjenigen, die glauben“.'
  ],

  'kh-016': [
    'In al-Mulk steht es vor einem Verb: أَن يَخْسِفَ بِكُمُ ٱلْأَرْضَ (67:16) — „dass Er die Erde mit euch versinken lässt“. ⚠️ Nach أَنْ trägt das Verb am Ende Fatḥa (yaḫsifa), nicht Ḍamma.',
    'Drei Wörter, die sich fast gleichen: أَنْ — „dass“, vor einem Verb —, أَنَّ — „dass“, vor einem Nomen — und إِنْ — „wenn“. Merk dir das Hamza: oben mit Fatḥa heißt „dass“, unten mit Kasra heißt „wenn“ — wie in in šāʾa llāh (Inschallah).'
  ],

  'kh-018': [
    'Der letzte Vers von al-ʿAṣr: إِلَّا ٱلَّذِينَ ءَامَنُواْ (103:3) — „außer denjenigen, die glauben“. Dasselbe steht in at-Tīn (95:6). Das dritte Wort ist deine Vokabel in der Mehrzahl: āmanū, „sie glauben“.',
    'Die Wurzel أ م ن bedeutet Sicherheit. Sie steht in at-Tīn: وَهَٰذَا ٱلْبَلَدِ ٱلْأَمِينِ (95:3) — „und diese sichere Stadt“. Sicher sein, vertrauen, glauben — eine Familie. In al-Mulk sagst du die Wir-Form: ءَامَنَّا بِهِۦ (67:29) — „wir glauben an Ihn“.'
  ],

  'kh-021': [
    'Dein Wort سَمَاءٌ (Himmel) und أَرْضٌ treten im Koran oft als Paar auf. In Āyat al-Kursī: وَمَا فِي ٱلْأَرْضِ (2:255) — „und was auf der Erde ist“, direkt nach den Himmeln. Lerne die beiden zusammen.',
    'Aus deiner Dua „Abend Dua 3“, die du dreimal sagst: nichts schadet فِي الأَرْضِ — „auf der Erde“ —, und gleich danach kommt der Himmel. Wer sie dreimal am Abend sagt, sagt dreimal deine Vokabel.'
  ],

  'kh-022': [
    'In at-Tīn hängt ein la- davor: لَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ (95:4) — „Wir haben den Menschen ja erschaffen“. In al-Mulk steht es allein: قَدْ جَآءَنَا نَذِيرٌ (67:9) — „zu uns kam bereits ein Warner“. Beide Male: schon, wirklich.',
    '⚠️ قَدْ steht nie allein und nie vor einem Nomen — immer direkt vor einem Verb. Mit deinem فَعَلَ (tun / machen) gedacht: qad faʿala — „er hat es schon getan“. Für sich übersetzt man es oft gar nicht; es macht die Aussage nur fest.'
  ],

  'kh-023': [
    'In al-Falaq steht es zweimal vor dem letzten Wort: غَاسِقٍ إِذَا وَقَبَ (113:3) — „der Dunkelheit, wenn sie zunimmt“ — und حَاسِدٍ إِذَا حَسَدَ (113:5) — „eines Neiders, wenn er neidet“. Jedes Mal folgt ein Verb in der Vergangenheit.',
    '⚠️ Zwei Wörter für „wenn“: إِنْ ist das unsichere „falls“ — wie in in šāʾa llāh (Inschallah) —, إِذَا das sichere „sobald“. In aš-Šarḥ: فَإِذَا فَرَغْتَ (94:7) — „wenn du fertig bist“. Das Verb steht in der Vergangenheit und meint doch, was noch kommt.'
  ],

  'kh-024': [
    'Die Wurzel ق و م bedeutet stehen, aufstehen. Du sprichst sie in Āyat al-Kursī: ٱلْحَيُّ ٱلْقَيُّومُ (2:255) — „der Lebendige, der Beständige“ — und in der Fātiḥa: ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ (1:6) — „den geraden Weg“; gerade ist, was aufrecht steht. Ein قَوْمٌ sind wörtlich die, die zusammen aufstehen.',
    'Gebaut wie drei Wörter, die du hast: يَوْمٌ (Tag), دَوْرٌ (Stockwerk), زَوْجٌ (Ehemann) — Fatḥa, dann ein و mit Sukūn. Auch die Mehrzahl أَقْوَامٌ geht wie أَدْوَارٌ (Stockwerke) und أَزْوَاجٌ (Ehemänner).'
  ],

  'kh-025': [
    'Zuerst heißt das Wort „Zeichen“: jeder Vers ist ein Zeichen Allahs, darum trägt er diesen Namen. Auf Deutsch sagst du längst „Aya“ und meinst genau das. Die Mehrzahl ist آيَاتٌ — die Āyāt einer Sure.',
    'Du hast schon ein Wort für „Zeichen“: عَلَامَةٌ (Zeichen / Hinweis) — das Zeichen im Alltag. آيَةٌ ist das Zeichen Allahs: ein Beweis, ein Wunder, ein Vers. Die Mehrzahl geht wie bei drei Wörtern, die du hast: سَاعَاتٌ (Stunden), لُغَاتٌ (Sprachen), سَيَّارَاتٌ (Autos).'
  ],

  'kh-026': [
    'Aus deiner Dua „Dua Wissen“: رَّبِّ زِدْنِي عِلْمًا — „mein Herr, mehre mich an Wissen“. Das letzte Wort ist das Verbalnomen deiner Vokabel: wer weiß, hat ʿilm.',
    'In at-Takāṯur dreimal: كَلَّا سَوْفَ تَعْلَمُونَ (102:3) — „Keineswegs! Ihr werdet es erfahren“. Und in Āyat al-Kursī: يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ (2:255) — „Er weiß, was vor ihnen liegt“. يَعْلَمُ ist die Gegenwart: „er weiß“.'
  ],

  'kh-027': [
    '⚠️ Sieh im Taschahhud auf den Namen danach: Muḥammadan — mit Fatḥa-Tanwīn. أَنَّ setzt das Nomen, das ihm folgt, in den Akkusativ, genau wie seine Schwester إِنَّ. Der Unterschied: إِنَّ beginnt einen Satz („gewiss“), أَنَّ hängt einen an („dass“).',
    'Im Taschahhud stehen beide „dass“ direkt hintereinander: erst أَنْ vor lā ilāha illā llāh, dann أَنَّ vor dem Namen Muḥammad. Vor einem Nomen steht immer die Form mit Šadda.'
  ],

  'kh-028': [
    'Der Gruß zum Fest: „kullu ʿām wa-antum bi-ḫayr“ — jedes Jahr möge es euch gut gehen. Das erste Wort ist deine Vokabel: كُلٌّ vor einem Nomen in der Einzahl heißt „jeder“.',
    'In al-Qadr: مِّن كُلِّ أَمْرٍ (97:4) — „mit jeder Angelegenheit“. Und in al-Mulk mit bi- davor: بِكُلِّ شَيْءِۭ بَصِيرٌ (67:19) — „Er sieht alle Dinge“. ⚠️ Die Šadda zeigt ein doppeltes ل; mit nur einem — kul — hieße es „iss!“.'
  ],

  'kh-029': [
    'Mit dem Frage-أَ davor beginnen zwei Suren, die du kannst: أَلَمْ نَشْرَحْ (94:1) — „haben Wir nicht geweitet …?“ — und أَلَمْ تَرَ (105:1) — „hast du nicht gesehen …?“. Und mitten in aḍ-Ḍuḥā: أَلَمْ يَجِدْكَ (93:6) — „hat Er dich nicht gefunden …?“.',
    '⚠️ Nach لَمْ steht das Verb in der Gegenwartsform, gemeint ist aber die Vergangenheit — und sein Ende wird stumm: لَمْ يَلِدْ (112:3), yalid mit Sukūn statt yalidu. Zum Vergleich dein لَا (nein): لَآ أَعْبُدُ (109:2) — „ich diene nicht“ —, dort bleibt die Ḍamma.'
  ],

  'kh-030': [
    'In al-Mulk: ٱلَّذِي جَعَلَ لَكُمُ ٱلْأَرْضَ (67:15) — „Der euch die Erde (fügsam) gemacht hat“. So wird das Verb gebaut: jemand macht etwas zu etwas — hier Allah die Erde für euch.',
    'Du hast schon ein Verb für „machen“: فَعَلَ (tun / machen). Das ist das Tun überhaupt; جَعَلَ macht etwas ZU etwas oder setzt jemanden ein. In al-Fīl stehen beide nacheinander: كَيْفَ فَعَلَ رَبُّكَ (105:1) — „wie dein Herr verfuhr“ — und im nächsten Vers يَجْعَلْ (105:2).'
  ],

  'kh-031': [
    'At-Tīn erzählt in zwei Schritten: erst لَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ (95:4) — „Wir haben den Menschen erschaffen“ —, dann ثُمَّ رَدَدْنَٰهُ (95:5) — „dann haben Wir ihn zurückgebracht“. ثُمَّ legt einen Abstand zwischen zwei Dinge: erst das eine, später das andere.',
    'Dein وَ (und) verbindet nur. ثُمَّ ordnet: zuerst, danach. So endet at-Takāṯur: ثُمَّ لَتُسْـَٔلُنَّ (102:8) — „dann werdet ihr ganz gewiss gefragt“. ⚠️ Mit Ḍamma am Anfang; mit Fatḥa — ṯamma — ist es ein anderes Wort: „dort“.'
  ],

  'kh-035': [
    'Zwei Wendungen, die du kennst: ʿaḏāb al-qabr — die Strafe im Grab, vor der man Zuflucht sucht — und ʿaḏāb an-nār, die Strafe des Feuers. Das erste Wort ist jedes Mal deine Vokabel.',
    'Gegen Ende von al-Mulk: مِنْ عَذَابٍ أَلِيمٍ (67:28) — „vor schmerzhafter Strafe“. Dort trägt das Wort Tanwīn und hat ein Adjektiv hinter sich, das ihm im Fall folgt — Nomen und Beschreibung, wie du es aus dem Unterricht kennst.'
  ],

  'kh-038': [
    'Die zweite Bedeutung ist „selbst“: nafsī heißt „ich selbst“, wörtlich „meine Seele“ — mit der Endung ـِي („mein“), die du kennst. Genauso nafsuhu: „er selbst“.',
    '⚠️ Weiblich ohne ة, wie drei Wörter, die du hast: عَيْنٌ (Auge), يَدٌ (Hand), أُذُنٌ (Ohr). Die Mehrzahl نُفُوسٌ geht wie نُجُومٌ (Sterne) und ضُيُوفٌ (Gäste).'
  ],

  'kh-039': [
    'In al-Mulk steht das Verb selbst: وَلِلَّذِينَ كَفَرُواْ بِرَبِّهِمْ (67:6) — „und für diejenigen, die ihren Herrn verleugnen …“. Was jemand leugnet, steht mit bi- dahinter — dein بِ (mit, durch).',
    'Das Gegenstück zum Glauben: Īmān gegen Kufr — كُفْرٌ ist das Verbalnomen. Wörtlich heißt das Verb „zudecken“; daher die zweite Bedeutung „undankbar sein“: wer eine Gabe zudeckt, als hätte er sie nie bekommen.'
  ],

  'kh-040': [
    'Aus deiner Dua „Abend Dua 3“, die du dreimal sagst: يَضُرُّ مَعَ اسْمِهِ شَيْءٌ — wörtlich „(nicht) schadet mit Seinem Namen irgendetwas“. Das letzte Wort ist deine Vokabel: ein Ding, etwas.',
    'In Āyat al-Kursī heißt es „etwas“: وَلَا يُحِيطُونَ بِشَيْءٍ (2:255) — „sie aber umfassen nichts (von Seinem Wissen)“, wörtlich „und nicht umfassen sie irgendetwas“. Das letzte Wort ist deine Vokabel, mit bi- davor. ⚠️ Am Wortende steht ein Hamza ohne Träger. Die Mehrzahl ist أَشْيَاءُ — ohne Tanwīn.'
  ],

  'kh-041': [
    'Ein Paar mit deinem وَ (und): das eine nimmt beides, أَوْ lässt die Wahl. Beide stehen zwischen zwei gleichen Dingen — zwei Nomen, zwei Verben, zwei Sätzen.',
    'Noch einmal al-Mulk: وَأَسِرُّواْ قَوْلَكُمْ أَوِ ٱجْهَرُواْ (67:13) — „haltet eure Worte geheim oder äußert sie laut“. ⚠️ Dort heißt es awi statt aw: stößt das Sukūn auf ein Verbindungs-Alif, bekommt es eine Kasra zum Aussprechen. Das Wort bleibt dasselbe.'
  ],

  'kh-042': [
    'In al-Mulk mit einer Endung: قَدْ جَآءَنَا نَذِيرٌ (67:9) — „zu uns kam bereits ein Warner“. jāʾa-nā heißt „er kam zu uns“: zu wem, hängt als Endung am Verb; wer kommt, steht danach.',
    '⚠️ Hohl und mit Hamza am Ende: in der Wurzel ج ي ء sitzt ein ي, das in جَاءَ zum langen ā wird — wie das و in deinem نَامَ (schlafen). In der Gegenwart kommt es zurück: يَجِيءُ.'
  ],

  'kh-043': [
    'Az-Zalzala: فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ (99:7) — „wer im Gewicht eines Stäubchens (Gutes) tut …“. يَعْمَلُ ist die Gegenwart; dort steht sie verkürzt, yaʿmal.',
    'Das Verbalnomen kennst du als Begriff: عَمَلٌ — die Tat, das Werk. In al-Mulk: أَحْسَنُ عَمَلًا (67:2) — „(wer) am besten handelt“. Zum Vergleich dein فَعَلَ (tun / machen): das ist jedes Tun; عَمِلَ ist das Handeln, das am Ende gewogen wird.'
  ],

  'kh-044': [
    '⚠️ Ein Paar, das nur ein Zeichen trennt: أَتَى mit kurzem a heißt „kommen“, آتَى mit langem ā heißt „geben“ — wörtlich „kommen lassen“. Wer gibt, lässt etwas zu jemandem kommen. Am Alif mit Madda erkennst du das Geben.',
    'Gebaut wie deine Verben mit a- am Anfang: أَحَبَّ (lieben), أَرَادَ (wollen), أَجَابَ (antworten). Auch آتَى trägt dieses a- — nur beginnt seine Wurzel أ ت ي selbst mit Hamza, und zwei Hamza hintereinander verschmelzen zum langen ā mit Madda.'
  ],

  'kh-045': [
    'Zwei weitere Suren, die du kannst: al-Māʿūn beginnt mit أَرَءَيْتَ ٱلَّذِي (107:1) — „hast du den gesehen, der …“ —, und in an-Naṣr steht وَرَأَيْتَ ٱلنَّاسَ (110:2) — „und du siehst die Menschen“. raʾayta: „du hast gesehen“.',
    '⚠️ In der Gegenwart verliert das Verb sein Hamza: يَرَى — „er sieht“. Darum steht in az-Zalzala nur ein kurzes Wort: يَرَهُۥ (99:7) — „er wird es sehen“. Zum Vergleich deine zwei Verben fürs Schauen: نَظَرَ (anschauen), شَاهَدَ (beobachten) — رَأَى ist das Sehen selbst.'
  ],

  'kh-046': [
    'Der letzte Vers von al-Mulk: فَمَن يَأْتِيكُم بِمَآءٍ (67:30) — „wer bringt euch dann Wasser?“, wörtlich „wer kommt zu euch mit Wasser“. أَتَى mit bi- heißt: mit etwas kommen, also bringen. Dein مَاءٌ (Wasser) steht gleich dahinter.',
    'Zwei Verben für „kommen“, und al-Mulk benutzt beide: gefragt wird mit أَتَى (67:8), geantwortet mit جَاءَ — قَدْ جَآءَنَا نَذِيرٌ (67:9), „zu uns kam bereits ein Warner“. Beide heißen dasselbe.'
  ],

  'gram-jam-mudhakkar-salim': [
    'Nach dem Gebet sagst du أَنْتَ السَّلاَمُ — „Du bist der Friede“, das Heil. Dieselbe Wurzel steckt in سَالِمٌ: heil geblieben. Der regelmäßige Plural lässt das Wort heil und hängt nur etwas an. Ist es ـُونَ, ist er männlich.',
    'Am Ende erkennst du ihn: مُسْلِمُونَ, مُدَرِّسُونَ, مُهَنْدِسُونَ — dreimal dasselbe ـُونَ, und davor steht das Wort unverändert. Sieht ein Plural so aus, ist es جَمْعُ مُذَكَّرٍ سَالِمٌ.'
  ],

  'gram-jam-muannath-salim': [
    'Derselbe Name wie beim männlichen, nur das mittlere Wort ist getauscht: مُؤَنَّثٌ, weiblich. Hör das „Anna“ darin — mu-anna-th, ein Frauenname. جَمْعٌ ist die Sammlung, سَالِمٌ heißt heil.',
    'Am Ende erkennst du ihn: مُدَرِّسَاتٌ, مُهَنْدِسَاتٌ, الْمُسْلِمَاتُ — dreimal ـَات an der Stelle, wo vorher das ة stand. Ersetzen, nicht anhängen: مُدَرِّسَةٌ → مُدَرِّسَاتٌ.'
  ],

  'gram-jam-taksir': [
    'Dein Lehrer zeigt es an einer Reihe: رِجَالٌ, كِبَارٌ, صِغَارٌ — drei Plurale, alle gleich gebaut. Gebrochen heißt also nicht regellos: das Wort wird innen umgebaut, und viele Wörter gehen denselben Weg. Sein Rat: den Plural bei jedem neuen Wort gleich mitlernen.',
    'So erkennst du ihn: am Ende steht weder ـُونَ noch ـَات. Dein Lehrer: „Erkennst du hier eine der beiden Formen? Wenn nicht, dann ist es unregelmäßig.“ طُلَّابٌ, أَوْلَادٌ, كُتُبٌ — keine Endung, also جَمْعُ تَكْسِيرٍ.'
  ],

  'kh-048': [
    'Derselbe Vers geht weiter und nennt gleich das Gegenstück: بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ (2:255) — „zwischen ihren Händen und was hinter ihnen ist“. Vorn بَيْنَ, hinten khalfa (hinter).',
    '⚠️ Eine Ortsangabe wie dein تَحْتَ (unter) und أَمَامَ (vor): alle drei enden auf Fatḥa, und das Wort danach steht im Genitiv.'
  ],

  'kh-049': [
    'In al-ʿAṣr: وَتَوَاصَوْاْ بِٱلْحَقِّ (103:3) — „und einander die Wahrheit eindringlich empfehlen“. Mit bi- davor und dem Artikel steht es im Genitiv: bi-l-ḥaqqi.',
    '⚠️ Die Wurzel ح ق ق hat zweimal denselben Buchstaben; im Wort verschmelzen die beiden zu einem mit Schadda. Die Mehrzahl حُقُوقٌ heißt „Rechte“ — ḥuqūq al-insān sind die Menschenrechte.'
  ],

  'kh-054': [
    'Das Gegenstück kennst du aus deiner Dua nach dem Aufstehen: بَعْدَ مَا أَمَاتَنَا — „nachdem Er uns hat sterben lassen“. Dort „nach“, hier „vor“: die beiden gehören zusammen.',
    '⚠️ Wie dein تَحْتَ (unter) steht قَبْلَ vor einem Genitiv. Nach min bekommt es selbst Kasra, und ein Pronomen hängt direkt am Wort: مِن قَبْلِهِمْ (67:18) — „vor ihnen“.'
  ],

  'kh-051': [
    'Sein Gegenstück steht am Anfang von an-Naṣr: إِذَا جَآءَ (110:1) — „wenn kommt …“. Das erste Wort dort blickt nach vorn (wenn, sobald); إِذْ blickt zurück: „als (damals) …“. Das kürzere Wort für das, was schon vorbei ist.',
    'Im Koran beginnt so oft eine Erzählung von früher: wa-idh qāla … — „und als … sagte“. Wo du wa-idh hörst, fängt eine Geschichte an.'
  ],

  'kh-052': [
    'In Āyat al-Kursī: إِلَّا بِمَا شَآءَ (2:255) — „außer was Er will“.',
    '⚠️ Du hast schon ein Wort für „wollen“: أَرَادَ. شَاءَ steht im Koran fast immer für das, was Allah will. Aus derselben Wurzel ش ي ء kommt das Wort für „Sache, Ding“, das im selben Vers kurz davor steht: بِشَيْءٍ (2:255) — dort mit bi- davor.'
  ],

  'kh-055': [
    'Es kommt vom Verb für „glauben“, das du in al-ʿAṣr sprichst: إِلَّا ٱلَّذِينَ ءَامَنُواْ (103:3) — „außer denjenigen, die glauben“. مُؤْمِنٌ ist der, der glaubt. Dieselben Wurzelbuchstaben stecken in īmān, dem Glauben.',
    '⚠️ Das mu- am Anfang macht aus einem Verb den, der es tut: dein مُدَرِّسٌ ist der, der lehrt, ein Muslim der, der sich ergibt, ein Muʾadhdhin der, der zum Gebet ruft — und مُؤْمِنٌ der, der glaubt.'
  ],

  'kh-056': [
    'In al-Mulk bereuen die Bewohner des Feuers: لَوْ كُنَّا نَسْمَعُ (67:10) — „hätten wir nur gehört …“. Zu spät. لَوْ steht für das, was hätte sein können.',
    'Drei Wörter für „wenn“ in deinen Suren: إِذَا (110:1) — wenn, sobald: es wird geschehen —, إِن كُنتُمْ (67:25) — falls: „wenn ihr wahrhaftig seid“ —, und لَوْ: wenn doch — es ist nicht geschehen.'
  ],

  'kh-058': [
    'Aus deiner Abend-Dua: خَلَقْتَنِي وَأَنَا عَبْدُكَ، — „Du hast mich erschaffen, und ich bin Dein Diener“. Dasselbe Verb mit -ta (du) und -nī (mich) daran.',
    'Zweimal in deinen Suren mit dem, was erschaffen wurde: لَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ (95:4) — „Wir haben den Menschen erschaffen“ — und ٱلَّذِي خَلَقَ ٱلْمَوْتَ (67:2) — „der den Tod erschaffen hat“. Al-Ḫāliq, der Schöpfer, ist einer der Namen Allahs.'
  ],

  'kh-059': [
    'Aus deiner Dua, dem Gebet von Mūsā am Brunnen: لِمَآ أَنزَلْتَ إِلَيَّ — „für das, was Du zu mir herabsendest“. Dasselbe Verb mit -ta: Du.',
    '⚠️ In derselben Sure steht das Geschwisterwort ohne a- davor: تَنَزَّلُ ٱلْمَلَٰٓئِكَةُ (97:4) — „die Engel kommen herab“. Die Engel kommen selbst herab; mit dem a- vorn (أَنْزَلَ) lässt man etwas herabkommen: man sendet es.'
  ],

  'kh-060': [
    'In al-Fātiḥa bittest du mit einem anderen Wort um den Weg: ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ (1:6) — „leite uns den geraden Weg“. Im Koran stehen beide nebeneinander; dein شَارِعٌ ist dagegen die Straße in der Stadt.',
    '⚠️ Die Mehrzahl سُبُلٌ geht wie bei deinem رَسُولٌ (Gesandter): رُسُلٌ. Zwei kurze u, das lange ī der Einzahl fällt weg.'
  ],

  'kh-061': [
    'Genau in der Form deiner Karte in al-Mulk: وَلَقَدْ كَذَّبَ (67:18) — „und bereits haben … für Lüge erklärt“.',
    '⚠️ Die Schadda macht den Unterschied: kadhaba (ohne) heißt „lügen“, كَذَّبَ (mit doppeltem Mittelbuchstaben) heißt „jemanden zum Lügner erklären“. Aus der Sīra kennst du Musaylima al-Kadhdhāb — den Erzlügner.'
  ],

  'kh-062': [
    'Auch Daʿwa, der Ruf zum Islam, kommt daher. In deiner Dua nach dem Adhān nennst du den Gebetsruf so: هَذِهِ الدَّعْوَةِ التَّامَّةِ — „dieses vollkommenen Rufes“.',
    '⚠️ Der letzte Wurzelbuchstabe ist ein و (د ع و). In der Vergangenheit sieht man nur ein langes ā, in der Gegenwart kommt es heraus: يَدْعُو.'
  ],

  'kh-063': [
    'In al-Qadr: مِّن كُلِّ أَمْرٍ (97:4) — „mit jeder Angelegenheit“.',
    'Die zweite Bedeutung ist „Befehl“: der Amīr (Emir) ist der, der befiehlt. Amīr al-Muʾminīn — der Befehlshaber der Gläubigen.'
  ],

  'kh-064': [
    'Als Befehl kennst du es als Mahnung: ittaqi llāh — „fürchte Allah!“. Das ist اِتَّقِ mit dem Namen Allahs dahinter.',
    '⚠️ Die Wurzel ist و ق ي — „schützen“. Wer das tut, stellt einen Schutz zwischen sich und die Strafe. Die es tun, heißen al-muttaqūn, die Gottesfürchtigen.'
  ],

  'kh-105': [
    'Vom Verb für „wissen“, das du in at-Takāthur sprichst: كَلَّا سَوْفَ تَعْلَمُونَ (102:3) — „keineswegs! Ihr werdet es erfahren“. Vom selben Stamm ist ʿilm, das Wissen — aus deiner Dua: رَّبِّ زِدْنِي عِلْمًا, „mein Herr, mehre mich an Wissen“.',
    '⚠️ Das Muster mit langem ī steht für eine dauernde Eigenschaft. Du kennst es aus der Basmala: ٱلرَّحْمَٰنِ ٱلرَّحِيمِ (1:1) — „des Allerbarmers, des Barmherzigen“ — und von deinen Wörtern قَدِيمٌ (alt) und جَدِيدٌ (neu).'
  ],

  'kh-067': [
    '⚠️ Kurz gebaut wie drei Wörter, die du hast: بَيْتٌ (Haus), يَوْمٌ (Tag), شَيْخٌ (alter Mann) — ein a, dann ein stummer Buchstabe: baʿḍ.',
    'بَعْضٌ ist ein Nomen und bleibt in der Einzahl, auch wenn „einige“ gemeint sind. Das Wort danach steht im Genitiv, oder ein Pronomen hängt direkt daran: baʿḍuhum — „einige von ihnen“.'
  ],

  'kh-068': [
    'Nach لَمَّا steht ein Verb in der Vergangenheit — hier eine Form von „sehen“: فَلَمَّا رَأَوْهُ (67:27). Zwei Dinge geschahen nacheinander: als das eine eintrat, folgte das andere.',
    '⚠️ Nicht verwechseln mit dem kurzen Wort aus al-Iḫlāṣ: لَمْ يَلِدْ (112:3) — „Er hat nicht gezeugt“. Das verneint. لَمَّا hat ein Schadda und ein langes ā am Ende und erzählt, wann etwas geschah.'
  ],

  'kh-069': [
    'Mit yā davor in al-Kāfirūn: قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ (109:1) — „sag: o ihr Ungläubigen“. yā ayyuhā ist die feierliche Anrede; so spricht der Koran die Menschen an: yā ayyuhā n-nās — „o ihr Menschen“.',
    '⚠️ Danach steht immer ein Wort mit Artikel und Ḍamma: an-nabiyyu, al-kāfirūna, an-nāsu. Bei einem Namen reicht yā allein (yā Muḥammad); vor einem Wort mit Artikel braucht es أَيُّهَا.'
  ],

  'kh-071': [
    'In an-Nās: إِلَٰهِ ٱلنَّاسِ (114:3) — „dem Gott der Menschen“. Und in Āyat al-Kursī: لَآ إِلَٰهَ إِلَّا هُوَ (2:255) — „es gibt keinen Gott außer Ihm“. Dieselben Wurzelbuchstaben أ ل ه trägt der Name Allah.',
    'Aus deiner Abend-Dua: لَا إِلَهَ إِلاَّ أَنْتَ، — „es gibt keinen Gott außer Dir“.'
  ],

  'kh-107': [
    '⚠️ In an-Nās steht ein Wort, das fast gleich aussieht: مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ (114:6) — „von den Dschinn und den Menschen“. Mit Kasra (al-jinna) sind es die Dschinn, mit Fatḥa (جَنَّةٌ) ist es der Garten.',
    'Beide teilen die Wurzel ج ن ن — „verdecken“: der Garten ist von Bäumen verdeckt, die Dschinn sind den Augen verborgen. Die Mehrzahl ist regelmäßig weiblich: جَنَّاتٌ.'
  ],

  'kh-072': [
    '⚠️ Weiblich, obwohl das Wort kein ة trägt — der Vers zeigt es: danach steht dhāta (weiblich). Genauso bei deinem سَمَاءٌ (Himmel) — und bei „Erde“ in az-Zalzala: زُلْزِلَتِ ٱلْأَرْضُ (99:1), wo das Verb davor ebenfalls weiblich ist.',
    'Die Wurzel ن و ر teilt es mit nūr, dem Licht: Feuer und Licht aus denselben Buchstaben. Mit Artikel, an-Nār, ist im Koran meist das Höllenfeuer gemeint.'
  ],

  'kh-073': [
    'In at-Tīn: أَجْرٌ غَيْرُ مَمْنُونٍ (95:6) — „ein Lohn, der nicht aufhört“, wörtlich: ein anderer als ein unterbrochener. So macht غَيْرُ aus einem Wort sein Gegenteil.',
    '⚠️ غَيْرُ wird gebeugt wie ein Nomen: in al-Fātiḥa steht es mit Kasra (ghayri), in at-Tīn mit Ḍamma (ghayru). Das Wort danach steht immer im Genitiv.'
  ],

  'kh-074': [
    'In aḍ-Ḍuḥā in der Form deiner Karte: وَوَجَدَكَ ضَآلًّا فَهَدَىٰ (93:7) — „und dich irregehend gefunden und dann rechtgeleitet“.',
    'Das Nomen dazu benutzt du auf Deutsch: Hidāya — die Rechtleitung. Und wem man Gutes wünscht, dem sagt man: hadāka llāh — „Allah leite dich recht“.'
  ],

  'kh-108': [
    'In at-Takāthur: حَتَّىٰ زُرْتُمُ ٱلْمَقَابِرَ (102:2) — „bis ihr die Friedhöfe besucht“. Dort steht nach حَتَّى ein Verb, in al-Qadr ein Nomen im Genitiv — beides geht.',
    '⚠️ Geschrieben mit ى am Ende, gesprochen als langes ā — wie bei deinem إِلَى (nach, zu) und bei عَلَى (auf).'
  ],

  'kh-076': [
    'Zwei Wörter für „oder“: das eine kennst du aus al-Mulk — نَسْمَعُ أَوْ نَعْقِلُ (67:10), „gehört oder begriffen“ — und steht in einfachen Sätzen; أَمْ steht nur in Fragen: „dies oder das?“.',
    'Al-Mulk fragt damit weiter: أَمَّنْ هَٰذَا ٱلَّذِي (67:20) — „oder wer ist dieser, der …?“. Das erste Wort ist أَمْ und مَنْ (wer), zu einem verschmolzen.'
  ],

  'kh-077': [
    'Eine deiner Duas ist seine: رَبِّ إِنِّي لِمَآ أَنزَلْتَ — so beginnt das Gebet, das Mūsā im Schatten sprach, nachdem er den beiden Frauen die Tiere getränkt hatte.',
    '⚠️ Der Name endet auf ى und ändert sich nie: Mūsā bleibt Mūsā, in jedem Fall — wie ʿĪsā und Yaḥyā.'
  ],

  'kh-078': [
    'Das Nomen heißt اِتِّبَاعٌ, ittibāʿ: das Befolgen der Sunna — im Gegensatz zur Neuerung.',
    '⚠️ Gebaut wie اِتَّقَى (sich hüten), das du gerade lernst: vorn ein i-, dann ein doppeltes t. Vergangenheit اِتَّبَعَ, Gegenwart يَتَّبِعُ, Befehl اِتَّبِعْ.'
  ],

  'kh-079': [
    '⚠️ Wie dein تَحْتَ (unter) und عِنْدَ (bei) steht دُونَ vor einem Genitiv; nach min bekommt es selbst Kasra.',
    'Drei Wörter für „außer“ in Versen, die du kannst: إِلَٰهَ إِلَّا هُوَ (2:255) — „keinen Gott außer Ihm“ —, غَيْرِ ٱلْمَغْضُوبِ (1:7) — „nicht die, die Zorn erregt haben“, wörtlich: anders als sie —, und دُونَ: an jemandes Stelle, unter ihm.'
  ],

  'kh-080': [
    'In aḍ-Ḍuḥā: وَلَلْأٓخِرَةُ خَيْرٌ لَّكَ (93:4) — „und das Jenseits ist wahrlich besser für dich“ — und gleich dahinter ihr Gegenstück: مِنَ ٱلْأُولَىٰ (93:4), „als das Diesseits“, wörtlich: als die Erste.',
    'Der Glaube an Allah und den Jüngsten Tag: al-yawm al-āḫir — „der letzte Tag“, mit deinem Wort يَوْمٌ (Tag) davor. ⚠️ Nicht verwechseln mit āḫar (ein anderer): ein kurzes i macht den „letzten“, ein a den „anderen“.'
  ],

  'kh-082': [
    'Dieselbe Dua beginnt mit der Mehrzahl: يَا مُقَلِّبَ الْقُلُوبِ — „o Wender der Herzen“. Einzahl kurz, Mehrzahl mit langem ū: قُلُوبٌ — wie بُيُوتٌ (Häuser) und شُيُوخٌ (Gelehrte).',
    '⚠️ Die Wurzel ق ل ب heißt „wenden“: das Herz ist das, was sich ständig wendet. Darum bittest du den Wender der Herzen, es festzuhalten.'
  ],

  'kh-083': [
    'Aus deiner Abend-Dua: وَأَنَا عَبْدُكَ، — „und ich bin Dein Diener“.',
    'Im Tashahhud bezeugst du es vom Propheten: مُحَمَّداً عَبْدُهُ وَرَسُولُهُ — „(dass) Muḥammad Sein Diener und Sein Gesandter ist“. Erst Diener, dann Gesandter.'
  ],

  'kh-084': [
    'Der, den man sendet, ist der Gesandte: dein رَسُولٌ kommt von diesem Verb — dieselbe Wurzel ر س ل.',
    '⚠️ Gebaut mit a- vorn wie das Wort für „herabsenden“ aus al-Qadr: أَنزَلْنَٰهُ (97:1). Vergangenheit أَرْسَلَ, Gegenwart يُرْسِلُ.'
  ],

  'kh-085': [
    'Im Gruß ahlan wa-sahlan steckt es auch: „(du bist bei) Angehörigen (angekommen)“ — willkommen.',
    '⚠️ Nicht dasselbe wie dein أُسْرَةٌ (Familie): das ist die Familie im Haus. أَهْلٌ ist weiter — die Angehörigen, die Bewohner, die Leute von … Danach steht ein Genitiv.'
  ],

  'kh-086': [
    '⚠️ Die Wurzel beginnt mit Hamza (أ خ ذ). In der Gegenwart sitzt es stumm auf einem Alif: يَأْخُذُ; im Befehl fällt es ganz weg: خُذْ.',
    'Im Koran „ergreift“ Allah die Frevler mit Seiner Strafe — dasselbe Verb. Sein Nomen heißt أَخْذٌ: das Nehmen, das Ergreifen.'
  ],

  'kh-087': [
    'Es kommt vom Verb für „nehmen“: nehmen → sich etwas nehmen. Vorn ein i-, dann ein doppeltes t — das Hamza der Wurzel أ خ ذ ist darin aufgegangen.',
    '⚠️ Danach stehen oft zwei Dinge: wen oder was man nimmt — und als was. Vergangenheit اِتَّخَذَ, Gegenwart يَتَّخِذُ, Befehl اِتَّخِذْ.'
  ],

  'kh-088': [
    'Zwei Bedeutungen, eine Hoffnung: vom Menschen gesagt heißt es „vielleicht“, von Allah gesagt „auf dass, damit“.',
    '⚠️ Ein Pronomen hängt direkt daran: laʿalla-kum (ihr), laʿalla-hum (sie), laʿallī (ich). Allein steht لَعَلَّ fast nie.'
  ],

  'kh-089': [
    'Kurz wie dein لَا (nein), aber stärker: لَا verneint nur; بَلْ sagt „nein — vielmehr …“ und bringt gleich die Berichtigung.',
    '⚠️ Nicht verwechseln mit balā (doch!) aus derselben Sure: قَالُواْ بَلَىٰ (67:9) — „sie sagen: Ja doch!“. بَلْ endet auf Sukūn, balā auf langes ā.'
  ],

  'kh-090': [
    'Al-Kāfirūn dreht sich nur um dieses Verb: لَآ أَعْبُدُ مَا تَعْبُدُونَ (109:2) — „ich diene nicht dem, dem ihr dient“.',
    'Davon kommen zwei Wörter, die du auf Deutsch benutzt: ʿIbāda, der Gottesdienst — das ist عِبَادَةٌ —, und ʿAbd, der Diener, wie in ʿAbdullāh.'
  ],

  'kh-092': [
    '⚠️ Die Endung -ūna ist die regelmäßige männliche Mehrzahl: ein kāfir, viele kāfirūn. Dieselbe Endung haben die Muslimūn und die Muʾminūn.',
    'Das Wort kommt vom Verb für „leugnen, undankbar sein“: der Kāfir ist der, der die Wahrheit zudeckt. In al-Mulk steht das Verb: وَلِلَّذِينَ كَفَرُواْ (67:6) — „und für diejenigen, die leugnen …“.'
  ],

  'kh-156': [
    'Der Koran nennt sich selbst so: al-Kitāb al-Mubīn — „das deutliche Buch“.',
    '⚠️ Die Wurzel ب ي ن heißt „klar sein, trennen“ — dieselbe wie im Wort für „zwischen“ aus Āyat al-Kursī: بَيْنَ (2:255). Was einen Abstand dazwischen hat, ist klar zu unterscheiden.'
  ],

  'kh-094': [
    'Im Tashahhud: وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ — „und die Barmherzigkeit Allahs und Seine Segnungen“.',
    'Dieselbe Wurzel ر ح م wie die beiden Namen aus der Basmala: ٱلرَّحْمَٰنِ ٱلرَّحِيمِ (1:1) — „des Allerbarmers, des Barmherzigen“.'
  ],

  'kh-095': [
    'In al-Fātiḥa gleich noch einmal: ٱلرَّحْمَٰنِ ٱلرَّحِيمِ (1:3). Ar-Raḥmān und ar-Raḥīm kommen beide von raḥma, der Barmherzigkeit.',
    '⚠️ Das Muster mit langem ī steht für eine dauernde Eigenschaft — wie bei deinen Wörtern قَدِيمٌ (alt) und جَدِيدٌ (neu) und beim Namen al-ʿAlīm, der Allwissende.'
  ],

  'kh-096': [
    'Aus einem bekannten Hadith: aẓ-ẓulmu ẓulumātun yawma l-qiyāma — „das Unrecht wird Finsternisse sein am Tag der Auferstehung“. Unrecht und Finsternis teilen im Arabischen die Wurzel ظ ل م.',
    '⚠️ Im Koran steht es oft mit „sich selbst“: ẓalamū anfusahum — „sie taten sich selbst Unrecht“. Wer sündigt, schadet zuerst sich.'
  ],

  'kh-098': [
    'Die Reihe beginnt eine Zeile davor mit der Gegenwartsform: أَلَمْ يَجِدْكَ (93:6) — „hat Er dich nicht gefunden …?“. Nach dem verneinenden Wort davor ist das Ende des Verbs stumm.',
    '⚠️ Die Wurzel beginnt mit و (و ج د). In der Gegenwart fällt es weg: يَجِدُ — genau so steht es in dem Vers.'
  ],

  'kh-099': [
    'In al-Mulk: لَهُم مَّغْفِرَةٌ وَأَجْرٌ كَبِيرٌ (67:12) — „für sie wird es Vergebung und großen Lohn geben“.',
    'Du benutzt es auf Deutsch: „Möge Allah dir Adschr geben“ — den Lohn bei Allah.'
  ],

  'kh-100': [
    'Es ist der Täter zum Verb für „Unrecht tun“: mit langem ā nach dem ersten Buchstaben, wie kāfir (der leugnet) und ʿālim (der weiß).',
    '⚠️ Die Mehrzahl ist regelmäßig: ẓālimūn, im Koran meist aẓ-ẓālimīn — „die Ungerechten“. Viele Verse enden damit, dass Allah das ungerechte Volk nicht rechtleitet.'
  ],

  /* Paket A3 (14.10.2026): die weit entfernten Mehrzahlen bekommen eine eigene Eselsbrücke auf der
     Pluralkarte, vor den geerbten. Elias auf die Liste der acht und ihre Brücken: „ich bin mit deinen
     vorschlägen zufrieden, fang an zu arbeiten". Welche acht: PLURAL_FERN in js/kern.js. Mutter und Mund
     stehen weiter oben bei ihren Pluraltexten vom 09.09.2026 (der neue Text als erster); Spiegel hat keine. */
  '45779#pl': [
    'إِمَامٌ → أَئِمَّةٌ. Schau auf die beiden م: in إِمَامٌ stehen sie getrennt, das lange ā dazwischen — der eine Imam steht allein vorn. In أَئِمَّةٌ rücken sie zusammen zu einem مّ mit Schadda: viele Imame, eng in einer Reihe. Vorn stehen dafür jetzt zwei Hamza (أَئِ) — sprich aʾimma.'
  ],
  '45847#pl': [   /* weit entfernt: أَبٌ → آبَاءٌ */
    'أَبٌ → آبَاءٌ. Klingt wie أَبْنَاءٌ (Söhne), أَسْمَاءٌ (Namen) und أَبْوَابٌ (Türen) — nur ist bei آبَاءٌ das a vorn lang.'
  ],
  '45857#pl': [   /* weit entfernt: يَدٌ → أَيْدٍ / أَيَادٍ */
    'يَدٌ → أَيْدٍ / أَيَادٍ. Dein Aufhänger steht im Thronvers, den du auswendig kannst: يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ — wörtlich „Er weiß, was zwischen ihren Händen ist“.'
  ],
  '45887#pl': [   /* weit entfernt: يَوْمٌ → أَيَّامٌ */
    'يَوْمٌ → أَيَّامٌ. Dein Aufhänger: Ayyām at-Tashrīq — „die Tage nach dem Opferfest“.'
  ],
  '45919#pl': [   /* weit entfernt: امْرَأَةٌ → نِسَاءٌ */
    'امْرَأَةٌ → نِسَاءٌ — ein ganz anderes Wort, kein Muster hilft. Dein Aufhänger: Sure 4 heißt an-Nisāʾ, „Die Frauen“.'
  ],

  '46549': [
    'Stell dir einen Freund vor, der مَرِيضٌ (krank) im Bett liegt: Er will aufstehen und schafft es nicht — so ضَعِيفٌ ist er. Krank macht schwach: Lern die beiden zusammen, مَرِيضٌ kennst du schon.',
    'Deine eigene Kartei: Eine Vokabel, die noch ضَعِيفٌ sitzt — schwach —, bleibt in Kasten 1. Jedes Mal, wenn du eine Karte nicht weißt, denk: noch ضَعِيفٌ, noch schwach. Und mit jedem „gewusst“ wird sie stärker.'
  ],

  '50339': [
    'Stell dir ein Fußballspiel vor: Der Rasen, auf dem die Mannschaften spielen, ist der مَلْعَبٌ. Für Kinder ist es der Spielplatz, für Mannschaften der Sportplatz — immer der Platz zum Spielen.',
    'Die Wurzel ل ع ب heißt spielen. In Bayna Yadayk 2, Kapitel 2, kommt das Verb لَعِبَ (spielen) — im selben Kapitel wie ضَعِيفٌ (schwach). Wer spielt, braucht einen Platz: مَلْعَبٌ.'
  ],

  '46913': [
    'Die Endung -iyy kennst du von كُرْسِيٌّ (Stuhl) und غَنِيٌّ (reich): نَصْرَانِيٌّ endet genauso, mit Schadda und Tanwīn.',
    'Einzahl und Mehrzahl sind ganz verschieden: نَصْرَانِيٌّ ist ein Christ, naṣārā sind die Christen. Die Mehrzahlkarte kommt, sobald du die Einzahl kannst.'
  ],

  '47254': [
    'Zähl ab Sonntag: يَوْمُ الْأَحَدِ ist Tag 1, يَوْمُ الِاثْنَيْنِ Tag 2, يَوْمُ الثُّلَاثَاءِ Tag 3.',
    'Dienstag und Mittwoch enden beide auf -āʾ: يَوْمُ الثُّلَاثَاءِ (Tag 3) und يَوْمُ الْأَرْبَعَاءِ (Tag 4) stehen nebeneinander.'
  ],

  'kal-sonntag': [
    'Fünf Tage tragen eine Zahl: Sonntag 1, Montag 2, Dienstag 3, Mittwoch 4, Donnerstag 5. يَوْمُ الْأَحَدِ steht am Anfang, so wie وَاحِدٌ (eins) am Anfang deiner Zahlen.',
    'Nach يَوْمُ السَّبْتِ (Samstag) fängt die Zählung wieder bei eins an: يَوْمُ الْأَحَدِ. Freitag und Samstag haben eigene Namen, alle anderen Tage zählst du.'
  ],

  'kal-montag': [
    'Zähl weiter: يَوْمُ الْأَحَدِ ist Tag eins, يَوْمُ الِاثْنَيْنِ Tag zwei. Wer den Sonntag kann, geht einfach einen Schritt weiter.',
    'Die Endung -ayn klingt nach zwei Dingen: Montag ist der „Tag der Zwei“, so wie يَوْمُ الثُّلَاثَاءِ (Dienstag) der Tag der Drei ist.'
  ],

  'kal-mittwoch': [
    'Mittwoch liegt in der Mitte: Sonntag 1, Montag 2, Dienstag 3, Mittwoch 4, Donnerstag 5 — يَوْمُ الْأَرْبَعَاءِ ist die Nummer vier.',
    'Mittwoch ist der zweite Tag auf -āʾ: erst يَوْمُ الثُّلَاثَاءِ (3), dann يَوْمُ الْأَرْبَعَاءِ (4). Danach kommt يَوْمُ الْخَمِيسِ (5).'
  ],

  'kal-donnerstag': [
    'Bis fünf wird gezählt: Sonntag 1, Montag 2, Dienstag 3, Mittwoch 4, يَوْمُ الْخَمِيسِ 5. Danach hören die Zahlen auf.',
    'Donnerstag ist der Tag vor dem Freitag: erst يَوْمُ الْخَمِيسِ, dann يَوْمُ الْجُمُعَةِ. Am Donnerstagabend beginnt schon die Nacht zum Freitag.'
  ],

  'kal-freitag': [
    'Die Wurzel ج م ع heißt „sammeln“. Dieselbe Wurzel hat جَامِعَةٌ (Universität), das du schon hast: der Ort, an dem viele zusammenkommen.',
    'Hier hören die Zahlen auf: Sonntag bis Donnerstag sind Tag 1 bis 5, Freitag heißt nach dem gemeinsamen Gebet.'
  ],

  'kal-samstag': [
    'Samstag kommt nach Freitag: erst يَوْمُ الْجُمُعَةِ, dann يَوْمُ السَّبْتِ. Danach beginnt die Woche wieder mit يَوْمُ الْأَحَدِ.',
    'Zwei Tage ohne Zahl: يَوْمُ الْجُمُعَةِ und يَوْمُ السَّبْتِ. Die anderen fünf zählst du mit deinen Zahlwörtern.'
  ],

  'kal-muharram': [
    'مُحَرَّمٌ ist einer der vier heiligen Monate, zusammen mit ذُو الْقَعْدَةِ, ذُو الْحِجَّةِ und رَجَبٌ. Muḥarram heißt „unantastbar“: In diesen Monaten war Kampf verboten.',
    'Dieselbe Wurzel ح ر م wie ḥarām (verboten) und al-Masjid al-Ḥarām, die Moschee um die كَعْبَةٌ: unantastbar ist der Ort, und unantastbar ist dieser Monat.'
  ],

  'kal-safar': [
    'Erst مُحَرَّمٌ (1), dann صَفَرٌ (2): die zwei kurzen Namen am Anfang des Jahres.',
    'Klang-Brücke: Safar wie „Safari“. ⚠️ Geschrieben wird der Monat aber mit ص, nicht mit س wie safar (Reise).'
  ],

  'kal-rabi1': [
    'رَبِيعٌ الْأَوَّلُ heißt wörtlich „der erste Frühling“: al-awwal ist أَوَّلُ (erster). Danach kommt der zweite, رَبِيعٌ الْآخِرُ.',
    'Zwei Monate tragen denselben Namen: رَبِيعٌ الْأَوَّلُ (3) und رَبِيعٌ الْآخِرُ (4) — der erste und der letzte Rabīʿ.'
  ],

  'kal-rabi2': [
    'Man hört auch Rabīʿ ath-Thānī, „der zweite Rabīʿ“ — beides meint den 4. Monat.',
    'Erst رَبِيعٌ الْأَوَّلُ (3), dann رَبِيعٌ الْآخِرُ (4). Dahinter kommen die zwei Jumādā.'
  ],

  'kal-jumada1': [
    'Nach den zwei Rabīʿ kommen die zwei Jumādā: جُمَادَى الْأُولَى (5) und جُمَادَى الْآخِرَةُ (6).',
    'Zwei Paare hintereinander: Rabīʿ für 3 und 4, Jumādā für 5 und 6. Jeweils heißt der erste Monat „der erste“ und der zweite „der letzte“.'
  ],

  'kal-jumada2': [
    'Man hört auch Jumādā ath-Thāniya, „die zweite Jumādā“ — beides meint den 6. Monat.',
    'Erst جُمَادَى الْأُولَى (5), dann جُمَادَى الْآخِرَةُ (6). Danach kommt رَجَبٌ, der 7. Monat.'
  ],

  'kal-shaban': [
    'Drei Monate hintereinander: رَجَبٌ (7), شَعْبَانُ (8), رَمَضَانُ (9).',
    'Zwei Monate enden auf -ān: شَعْبَانُ und رَمَضَانُ. Sie stehen nebeneinander, 8 und 9.'
  ],

  'kal-ramadan': [
    'Im Ramadan liegt Laylat al-Qadr, die Nacht der Bestimmung. Von ihr spricht Sure al-Qadr, die du auswendig kannst (97:1).',
    'Ramadan ist der 9. Monat: تِسْعَةٌ (neun). Danach kommt im 10. Monat das Fest.'
  ],

  'kal-shawwal': [
    'Shawwāl ist der 10. Monat: عَشَرَةٌ (zehn). Gefastet wird im 9., gefeiert am Anfang des 10.',
    'Erst رَمَضَانُ (9), dann شَوَّالٌ (10): auf den Fastenmonat folgt der Festmonat.'
  ],

  'kal-dhulqada': [
    'Die zwei letzten Monate beginnen beide mit dhū, „der mit“: ذُو الْقَعْدَةِ (11) und ذُو الْحِجَّةِ (12).',
    'Dhū l-Qaʿda kommt direkt vor dem Monat der Pilgerfahrt: erst ذُو الْقَعْدَةِ (11), dann ذُو الْحِجَّةِ (12).'
  ],

  'kal-dhulhijja': [
    'ḥijja hat die Wurzel ح ج ج wie Ḥajj: Dhū l-Ḥijja heißt „der mit der Pilgerfahrt“.',
    'Der 12. und letzte Monat: Danach beginnt mit مُحَرَّمٌ ein neues Jahr.'
  ],

  /* Islamische Wörter (18.11.2026, data/kalender.js) — die zweite und dritte Eselsbrücke. Kein Koranvers. */
  'isl-islam': [
    'مُسْلِمٌ ist der, der sich hingibt; الْإِسْلَامُ ist die Hingabe selbst. Beide aus س ل م.',
    'Muster إِفْعَالٌ wie إِيمَانٌ und إِفْطَارٌ: das Verbalnomen von أَسْلَمَ (sich hingeben).'
  ],
  'isl-muslima': [
    'Wie طَالِبٌ und طَالِبَةٌ: die weibliche Form hängt einfach ة an.',
    'Mehrzahl مُسْلِمَاتٌ: die Endung ـَاتٌ für viele Frauen.'
  ],
  'isl-quran': [
    'Wer den Koran vorträgt, ist ein قَارِئٌ, dieselbe Wurzel ق ر أ.',
    'Muster فُعْلَانٌ wie غُفْرَانٌ (Vergebung): ein Verbalnomen, wörtlich „das Vortragen".'
  ],
  'isl-allah': [
    'اللَّهُ أَكْبَرُ hörst du in jedem Gebetsruf und sagst es zu Beginn jedes Gebets.',
    'سُبْحَانَ اللَّهِ an der Gebetskette: in jedem Tasbih steht اللَّهُ.'
  ],
  'isl-iman': [
    'مُؤْمِنٌ (Gläubiger) ist der, der إِيمَانٌ hat. Beide aus أ م ن.',
    'Die sechs أَرْكَانُ الْإِيمَانِ (Glaubenssäulen): Allah, Engel, Bücher, Propheten, der Letzte Tag, die Vorherbestimmung.'
  ],
  'isl-jahannam': [
    'Das deutsche Wort „Gehenna" ist dasselbe Wort wie جَهَنَّمُ.',
    'جَهَنَّمُ ist weiblich und hat kein Tanwin, wie ein Eigenname.'
  ],
  'isl-salah': [
    'حَيَّ عَلَى الصَّلَاةِ — „kommt zum Gebet", ruft der Muezzin in jedem Adhan.',
    'Fünfmal am Tag: die fünf صَلَوَاتٌ, die Mehrzahl mit ـَاتٌ.'
  ],
  'isl-wudu': [
    'Mit Damma وُضُوءٌ ist die Waschung, mit Fatha وَضُوءٌ das Wasser dafür.',
    'Erst Wudu, dann der Gebetsteppich: وُضُوءٌ kommt vor der صَلَاةٌ.'
  ],
  'isl-siyam': [
    'صِيَامُ رَمَضَانَ — das Fasten im Ramadan, eine der fünf Säulen des Islam.',
    'Es gibt zwei Wörter für das Fasten: صَوْمٌ und صِيَامٌ, beide von صَامَ.'
  ],
  'isl-eid-fitr': [
    'Man wünscht sich عِيدٌ مُبَارَكٌ — gesegnetes Fest.',
    'Am 1. Shawwal: der Ramadan ist vorbei, das Fasten wird gebrochen.'
  ],
  'isl-eid-adha': [
    'Es fällt in die Zeit des Hadsch, wenn die Pilger in Mekka sind.',
    'Zwei Feste im Jahr: عِيدُ الْفِطْرِ nach dem Ramadan, عِيدُ الْأَضْحَى beim Hadsch.'
  ],
  'isl-hajj': [
    'Wer den Hadsch gemacht hat, heißt حَاجٌّ (Hadschi).',
    'Die fünfte Säule des Islam: الْحَجُّ nach Mekka.'
  ],
  'isl-iftar': [
    'Muster إِفْعَالٌ wie الْإِسْلَامُ und إِيمَانٌ.',
    'Im Alltag heißt إِفْطَارٌ auch Frühstück: das erste Essen nach der Nacht.'
  ],
  'isl-suhur': [
    'Der Prophet sagte: Esst Suhur, denn فِي السَّحُورِ بَرَكَةً — im Suhur liegt Segen.',
    'Suhur am Morgen, Iftar am Abend: سَحُورٌ und إِفْطَارٌ rahmen den Fastentag ein.'
  ],
  'isl-zakat': [
    'Im Koran steht die زَكَاةٌ oft direkt neben der صَلَاةٌ: beten und abgeben gehören zusammen.',
    'Eine der fünf Säulen des Islam, gleich nach Schahada und Gebet.'
  ],
  'isl-halal': [
    'Auf Fleischpackungen liest du „Halal": dasselbe Wort.',
    'Wurzel ح ل ل: حَلَّ heißt lösen, freigeben. Erlaubt ist, was freigegeben ist.'
  ],
  'isl-haram': [
    'Dieselbe Wurzel wie مُحَرَّمٌ, der heilige 1. Monat.',
    'Auch das Wort „Harem" kommt daher: ein geschützter, für Fremde verbotener Bereich.'
  ],
  'isl-adhan': [
    'Wurzel أ ذ ن wie أُذُنٌ (Ohr): der Gebetsruf ist für die Ohren.',
    'Der Adhan beginnt mit اللَّهُ أَكْبَرُ, viermal hintereinander, damit es jeder hört.'
  ],
  'isl-mumin': [
    'Muster مُفْعِلٌ wie مُسْلِمٌ: wer etwas tut, hier: wer glaubt.',
    'Einer der Namen Allahs ist الْمُؤْمِنُ, der Sicherheit Gebende.'
  ],
  'isl-subha': [
    'Auch مِسْبَحَةٌ ist üblich: das Gerät für den Tasbih.',
    'Nach dem Gebet: 33-mal سُبْحَانَ اللَّهِ, 33-mal الْحَمْدُ لِلَّهِ, 34-mal اللَّهُ أَكْبَرُ.'
  ],
  'isl-sabr': [
    'Die Redewendung صَبْرٌ جَمِيلٌ: schöne Geduld, ohne zu klagen.',
    'Wer viel Geduld hat, ist صَابِرٌ: dieselbe Wurzel ص ب ر, einmal die Sache, einmal der Mensch.'
  ],
  'isl-maghfira': [
    'Einer der Namen Allahs ist الْغَفُورُ, der Vergebende.',
    'Muster مَفْعِلَةٌ wie مَعْرِفَةٌ (Wissen).'
  ],
  'isl-niyya': [
    'Vor dem Fasten fasst du die نِيَّةٌ, die Absicht zu fasten.',
    'Wurzel ن و ي wie das Verb نَوَى (beabsichtigen): die نِيَّةٌ ist das, was du vorhast.'
  ],
  'isl-qiyama': [
    'Ein anderer Name: يَوْمُ الدِّينِ, der Tag der Vergeltung.',
    'Eine Wurzel ق و م: قَامَ (aufstehen), قِيَامٌ (das Stehen), قِيَامَةٌ (die Auferstehung).'
  ],
  'isl-masa': [
    'Das Gegenstück zu صَبَاحٌ: صَبَاحُ الْخَيْرِ am Morgen, مَسَاءُ الْخَيْرِ am Abend.',
    'أَذْكَارُ الْمَسَاءِ: die Abendgebete, die du nach Asr sprichst.'
  ],
  'isl-s01': [
    'نُصَلِّي heißt wir beten: dasselbe Verb wie صَلَّى, mit نُ für „wir“.',
    'بِنَا heißt wörtlich „mit uns“: Los, mit uns!'
  ],
  'isl-s02': [
    'نُقِيمُ heißt wir verrichten, نُ für „wir“ wie in نُصَلِّي.',
    'Wörtlich: das Gebet aufrichten. قَامَ heißt stehen.'
  ],
  'isl-s03': [
    'الْآنَ heißt jetzt: das Wort, das vorne steht, wenn es dringend ist.',
    'Fünf أَوْقَاتُ الصَّلَاةِ hat der Tag, وَقْتٌ ist eine davon.'
  ],
  'isl-s04': [
    'لِلَّهِ ist لِ (für) und اللَّهِ: das Lob gehört Allah.',
    'Nach dem Gebet sagst du es 33-mal an der Gebetskette.'
  ],
  'isl-s05': [
    'شَاءَ steckt auch in مَا شَاءَ اللَّهُ, was Allah gewollt hat.',
    'Im Deutschen „Inschallah“: drei Wörter, zusammengezogen.'
  ],
  'isl-s06': [
    'فِيكَ heißt in dir: Allah lege Segen in dich.',
    'Die Antwort darauf: وَفِيكَ بَارَكَ اللَّهُ, und in dir auch.'
  ],
  'isl-s07': [
    'أَكْبَرُ ist die Steigerung von كَبِيرٌ (groß): größer als alles.',
    'Nach dem Gebet sagst du es 34-mal an der Gebetskette.'
  ],
  'isl-s08': [
    'لَا بُدَّ heißt „es führt kein Weg daran vorbei“, also: ich muss.',
    'Nach أَنْ steht das Verb mit Fatha am Ende: أَتَوَضَّأَ.'
  ],
  'isl-s09': [
    'Vom selben Stamm wie وُضُوءٌ, nur als Verb.',
    'Genauso gebaut: صَلَّيْتُ, ich habe gebetet. Beide enden auf ـْتُ.'
  ],
  'isl-s10': [
    'Wörtlich: Die Zeit des Gebets hat sich genähert.',
    'وَقْتُ الصَّلَاةِ kennst du aus „Jetzt ist Gebetszeit“.'
  ],
  'isl-s11': [
    'صَلَّيْتُ ist صَلَّى mit ـْتُ für „ich“.',
    'Die Frage dazu lautet: هَلْ صَلَّيْتَ؟ Mit Fatha am Ende, weil du gefragt wirst.'
  ],
  'isl-s12': [
    'هَلْ macht aus jedem Satz eine Ja-Nein-Frage.',
    'Die Antwort lautet: نَعَمْ، قَدْ صَلَّيْتُ. Jetzt mit Damma, weil du von dir sprichst.'
  ],
  'isl-s13': [
    'أُصَلِّي heißt ich bete, mit أُ für „ich“.',
    'Wurzel ن ظ ر wie نَظَرَ (schauen): wer wartet, schaut nach dem, was kommt.'
  ],
  'isl-s14': [
    'بِسُرْعَةٍ heißt mit Schnelligkeit, also schnell.',
    'Nach أَنْ bekommt أُصَلِّي ein Fatha: أُصَلِّيَ.'
  ],
  'isl-s15': [
    'Für das Pflichtgebet sagt man صَلَّى, für die Bitte für jemanden دَعَا.',
    'لِي heißt für mich: لِ (für) und ي (mich), wie bei einer Bitte an einen Freund.'
  ],
  'isl-s16': [
    'أَيْنَ fragt nach dem Ort, هُنَا heißt hier.',
    'مَسْجِدٌ mit Tanwin: irgendeine Moschee, keine bestimmte.'
  ],
  'isl-s17': [
    'Nach إِلَى steht der Genitiv: الْمَسْجِدِ.',
    'Das Gegenteil, aus der Moschee: مِنَ الْمَسْجِدِ.'
  ],
  'isl-s18': [
    'Das Verb fehlt und wird mitverstanden: Los, mit uns zur Moschee!',
    'إِلَى heißt zu, nach: es zeigt die Richtung, danach kommt das Ziel im Genitiv.'
  ],
  'isl-s19': [
    'نَاسٌ heißt Leute, wie in النَّاسُ: die Menschen, die zum Freitagsgebet kommen.',
    'كَثِيرُونَ ist die Mehrzahl von كَثِيرٌ (viel) für Menschen.'
  ],
  'isl-s20': [
    'بَعْدَ heißt nach, danach steht der Genitiv.',
    'Zum Abschied sagt man auch: إِلَى اللِّقَاءِ, bis zum Treffen.'
  ],
  'isl-s21': [
    'عَنْ heißt von … weg: zu spät für das Gebet.',
    'Das ـْتُ am Ende heißt ich, genau wie in صَلَّيْتُ und تَوَضَّأْتُ.'
  ],
  'isl-s22': [
    'Nach أَنْ steht أُصَلِّيَ mit Fatha am Ende, nicht mit Damma wie sonst.',
    'أَيْنَ fragt nach dem Ort, und das passt zu مَكَانٌ.'
  ],
  'isl-s23': [
    'هَلْ macht daraus eine Ja-Nein-Frage, die Antwort ist also نَعَمْ oder لَا.',
    'هُنَا heißt hier und steht am Ende des Satzes.'
  ],
  'isl-s24': [
    'Eine Frau sagt: أَنَا صَائِمَةٌ. Das ة macht die Form weiblich, wie bei مُسْلِمَةٌ.',
    'Muster فَاعِلٌ wie طَالِبٌ: wer etwas tut.'
  ],
  'isl-s25': [
    'Die Antwort darauf: نَعَمْ، أَنَا صَائِمٌ. Ja, ich faste.',
    'صَائِمٌ hat die Wurzel ص و م wie صِيَامٌ.'
  ],
  'isl-s26': [
    'آكُلُ heißt ich esse, von أَكَلَ. Nach أَنْ mit Fatha: آكُلَ.',
    'لِي heißt für mich: für mich ist es nicht erlaubt.'
  ],
  'isl-s27': [
    'الْيَوْمُ am Satzanfang heißt heute, wörtlich: der Tag, also dieser Tag.',
    'رَمَضَانَ hat nach مِنْ kein Tanwin und ein Fatha: ein Diptoton.'
  ],
  'isl-s28': [
    'Auch üblich ist: رَمَضَانُ كَرِيمٌ, der großzügige Ramadan.',
    'Wurzel ب ر ك wie بَرَكَةٌ (Segen) und بَارَكَ اللَّهُ فِيكَ.'
  ],
  'isl-s29': [
    'أَيْنَ heißt wo, مَتَى heißt wann: zwei Fragewörter, die du ständig brauchst.',
    'الْإِفْطَارُ kennst du von der Karte Iftar.'
  ],
  'isl-s30': [
    'إِلَيْنَا ist إِلَى und نَا zusammen: zu uns, also zu uns nach Hause.',
    'لِلْإِفْطَارِ ist لِ und الْإِفْطَارِ: zum Iftar.'
  ],
  'isl-s31': [
    'Die Antwort darauf ist عَفْوًا, gern geschehen, wörtlich: Verzeihung.',
    'Wurzel ش ك ر wie الشُّكْرُ لِلَّهِ, der Dank gebührt Allah.'
  ],
  'isl-s32': [
    'حَلَالٌ ist das Gegenteil von حَرَامٌ: erlaubt gegen verboten.',
    'هَذَا zeigt auf das Essen vor dir: dieses hier, das auf dem Tisch steht.'
  ],
  'isl-s33': [
    'آكُلُهُ heißt ich esse es: آكُلُ und هُ (es).',
    'لَا vor dem Verb verneint die Gegenwart.'
  ],
  'isl-s34': [
    'لَا آكُلُ heißt ich esse nicht: لَا vor dem Verb verneint die Gegenwart.',
    'لَحْمَ steht im Akkusativ: es ist das, was ich nicht esse.'
  ],
  'isl-s35': [
    'لَا تَقْلَقْ heißt sorg dich nicht. Nach dem Verbots-لَا steht das Verb ohne Endung.',
    'يُعِينُ hat die Wurzel ع و ن wie عَوْنٌ (Hilfe).'
  ],
  'isl-s36': [
    'حَفِظَ heißt auch bewahren: was du auswendig lernst, bewahrst du.',
    'الْقُرْآنَ steht im Akkusativ: das, was ich lerne.'
  ],
  '46126': [
    'Die Wurzel ح د ث hat mit Erzählen zu tun: حَدَّثَ heißt er erzählte.',
    'حَدِيثٌ heißt auch Gespräch oder modern: Muster فَعِيلٌ wie جَدِيدٌ (neu).'
  ],
  '47658': [
    'Die Wurzel ر ح م steckt auch in رَحْمَةٌ (Barmherzigkeit) und in رَحِمٌ (Mutterleib).',
    'Muster فَعِيلٌ wie كَبِيرٌ und جَدِيدٌ: eine Eigenschaft, die bleibt.'
  ],
  '47718': [
    'Auch عِيدُ الْفِطْرِ gehört dazu: das Fest, an dem das Fasten des Ramadan endet.',
    'Im Alltag heißt أَفْطَرَ auch frühstücken: das erste Essen nach der Nacht.'
  ],
  '47991': [
    'سُورَةٌ ist dasselbe Wort wie das deutsche Sure, nur mit langem ū: SŪ-ra.',
    'Vor fast jeder Sure steht بِسْمِ اللَّهِ; nur vor einer einzigen fehlt es, vor der neunten.'
  ],
  'isl-amin': [
    'Es klingt wie das deutsche Amen, nur mit langem ā vorn und langem ī hinten: ʾĀ-mīn.',
    'Nicht verwechseln mit أَمِينٌ (vertrauenswürdig): dort ist das erste a kurz, und am Ende steht ein Tanwin.'
  ],
  'isl-khutba': [
    'Wer die Predigt hält, heißt خَطِيبٌ: dieselbe Wurzel خ ط ب wie خُطْبَةٌ.',
    'Vorsicht: خِطْبَةٌ mit i heißt Verlobung, خُطْبَةٌ mit u heißt Predigt.'
  ],
  'isl-tawba': [
    'Das Verb dazu ist تَابَ (er bereute, er kehrte um); تَوْبَةٌ ist das Tun als Ding.',
    'Wer oft umkehrt, ist تَوَّابٌ, und التَّوَّابُ ist einer der Namen Allahs: der die Reue annimmt.'
  ],
  'isl-sunna': [
    'Nicht verwechseln mit سَنَةٌ (Jahr), das du schon hast: Bei سُنَّةٌ steht u statt a und ein Schadda.',
    'Die Muslime, die sich nach der Sunna richten, heißen أَهْلُ السُّنَّةِ, die Leute der Sunna.'
  ],
  'isl-s37': [
    'عَلَيْكُمْ ist عَلَى mit ـكُمْ: auf euch. Man sagt euch auch zu einer einzelnen Person.',
    'Wurzel س ل م wie الْإِسْلَامُ und مُسْلِمٌ: Friede und Hingabe gehören zusammen.'
  ],
  'isl-s38': [
    'Vor dem Artikel bekommt عَلَيْكُمْ ein u am Ende: عَلَيْكُمُ السَّلَامُ, damit es sich gut spricht.',
    'Wer mehr sagen will, hängt an: وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ, und die Barmherzigkeit Allahs und Sein Segen.'
  ],
  'isl-s39': [
    'بِسْمِ ist بِ (mit, in) und اسْمٌ (Name): Das Alif von اسْمٌ fällt dabei weg.',
    'Nach dem Essen sagst du dann الْحَمْدُ لِلَّهِ, das du als Satzkarte schon hast.'
  ],
  'isl-s40': [
    'Muster أَفْعَلُ für mehr, wie أَكْبَرُ in اللَّهُ أَكْبَرُ (Allah ist größer).',
    'Man sagt es, wenn man bei einer Frage nicht sicher ist: Allah weiß es besser als ich.'
  ],
  'isl-s41': [
    'Eine Frau sagt أَنَا مُسْلِمَةٌ, mit ـةٌ am Ende wie bei مُسْلِمَةٌ (Muslimin).',
    'مُسْلِمٌ ist der, der sich Allah hingibt: Wurzel س ل م wie الْإِسْلَامُ.'
  ],
  'isl-s42': [
    'لَا vor dem Verb in der Gegenwart verneint: لَا أَشْرَبُ heißt ich trinke nicht.',
    'أَشْرَبُ kommt von شَرِبَ (trinken): dazu ein أَ vorn für ich.'
  ],
  'isl-s43': [
    'Bei تَنْسَ fällt das lange Ende von تَنْسَى weg, weil es ein Verbot ist.',
    'الصَّلَاةَ steht im Akkusativ: Es ist das, was man nicht vergessen soll.'
  ],
  'isl-s44': [
    'لِ und السَّحُورِ werden zu لِلسَّحُورِ: Das Alif des Artikels fällt nach لِ weg.',
    'Wer wach ist, ist يَقْظَانُ: dieselbe Wurzel ي ق ظ wie أَيْقَظَ.'
  ],
  'isl-s45': [
    'بَقِيَ heißt bleiben, übrig sein: Wie viel Zeit bleibt noch bis zum Iftar?',
    'عَلَى zeigt hier, worauf man wartet: عَلَى الْإِفْطَارِ, bis zum Iftar.'
  ],
  'isl-s46': [
    'أَتَوَضَّأَ kommt von تَوَضَّأَ: dieselbe Wurzel wie وُضُوءٌ, die Waschung.',
    'Nach أَنْ steht das Verb mit a am Ende: أَتَوَضَّأَ, nicht أَتَوَضَّأُ.'
  ],
  'isl-s47': [
    'Gebaut wie يَجِبُ أَنْ أُصَلِّيَ: Nach أَنْ folgt das Verb mit a am Ende.',
    'Wer ein Gebet vergessen hat, betet es, sobald er sich daran erinnert: Das lehrt ein Hadith.'
  ],
  'isl-s48': [
    'صَلَاةُ الْجُمُعَةِ ist eine Genitivverbindung: das Gebet des Freitags.',
    'هَلْ macht aus einem Satz eine Ja-Nein-Frage: هَلْ تَذْهَبُ heißt gehst du?'
  ],
  'isl-s49': [
    'سُورَةً جَدِيدَةً: Das Adjektiv folgt dem Nomen, beide weiblich und beide mit ـةً.',
    'Sure 93, die du schon auswendig kannst, heißt سُورَةُ الضُّحَى.'
  ],
  'isl-s50': [
    'Dieselbe Wurzel غ ف ر wie مَغْفِرَةٌ (Vergebung), das du schon hast.',
    'Man sagt es nach einem Fehler und dreimal nach jedem Pflichtgebet.'
  ],
  'isl-s51': [
    'Dieselbe Wurzel wie الْعَافِيَةُ (Wohlbefinden): Man bittet Allah um Afiya.',
    'Man sagt es als Dank oder wenn jemand krank ist: Gott gebe dir Gesundheit.'
  ],
  'isl-s52': [
    'خَيْرًا steht im Akkusativ: mit Gutem. Darauf antwortet man وَإِيَّاكَ, dir ebenso.',
    'Das schönste Danke unter Muslimen: Man dankt und bittet zugleich für den anderen.'
  ],
  'isl-s53': [
    'دَخَلَ heißt eintreten: Er ist in den Islam eingetreten wie in ein Haus.',
    'Wer den Islam annimmt, spricht die شَهَادَةٌ, das Glaubensbekenntnis.'
  ],
  'isl-s54': [
    'يَبْدَأُ kommt von بَدَأَ (beginnen); رَمَضَانُ ist hier das Subjekt.',
    'Der Ramadan beginnt, wenn die neue Mondsichel gesehen wird: Er ist der 9. Monat.'
  ],
  'isl-s55': [
    'أَقْرَأُ und الْقُرْآنُ haben dieselbe Wurzel ق ر أ: lesen und das Gelesene.',
    'Nach بَعْدَ steht der Genitiv: بَعْدَ الصَّلَاةِ mit i am Ende.'
  ],
  'isl-s56': [
    'Gebaut wie الْآنَ وَقْتُ الصَّلَاةِ, das du als Satzkarte hast: وَقْتٌ heißt Zeit.',
    'وَقْتُ الْإِفْطَارِ ist eine Genitivverbindung: die Zeit des Iftar.'
  ],
  'isl-s57': [
    'So lehnt man höflich ab, wenn einem tagsüber Essen oder Tee angeboten wird.',
    'Gebaut wie أَنَا صَائِمٌ, das du als Satzkarte schon hast, mit الْيَوْمَ (heute) dazu.'
  ],
  'isl-s58': [
    'لَكَ ist لِ (für) mit ـكَ: für dich. Zu einer Frau sagt man أَدْعُو لَكِ.',
    'Die Bitte dazu hast du schon als Satzkarte: ادْعُ لِي, bete für mich.'
  ],

  '46070': [
    'In Sūrat al-Qadr, die du auswendig kannst: خَيْرٌ مِّنْ أَلْفِ شَهْرٍ (97:3) — die Nacht der Bestimmung ist „besser als tausend Monate".',
    'Dieselbe Wurzel ش ه ر wie مَشْهُورٌ (berühmt), das du aus Madina 1 hast. Zusammen klingen sie wie ein Reim: شَهْرٌ مَشْهُورٌ, „ein berühmter Monat".'
  ],

  'na-01': [
    'In deinem Tashahud: لاَ إِلَهَ إِلاَّ اللَّهُ — „es gibt keinen Gott außer Allah“.',
    'Al-Ikhlāṣ, die du auswendig kannst, beginnt damit: qul huwa llāhu aḥad (112:1) — „Sag: Er ist Allah, ein Einziger“.'
  ],

  'na-05': [
    'In deiner Abend-Dua: لَا إِلَهَ إِلاَّ أَنْتَ — „es gibt keinen Gott außer Dir“.',
    'Im Thronvers (2:255), den du kannst: allāhu lā ilāha illā huwa — „Allah, es gibt keinen Gott außer Ihm“.'
  ],

  'na-86': [
    'In deiner Abend-Dua: اللَّهُمَّ أَنْتَ رَبِّي — „O Allah, Du bist mein Herr“. rabbī = mein Herr.',
    'In deiner Heilungs-Dua: اللَّهُمَّ رَبَّ النَّاسِ — „O Allah, Herr der Menschen“.'
  ],

  'na-43': [
    'ʿafw heißt: die Schuld wird ausgelöscht, als wäre sie nie da gewesen — mehr als nur vergeben. Daher der Name deiner Dua.',
    'Dieselbe Wurzel ʿ-f-w steht am Ende derselben Dua: fa-ʿfu ʿannī — „so verzeih mir“.'
  ],

  'na-90': [
    'Wurzel š-f-y wie šifāʾ (Heilung) — gleich danach in derselben Dua: لاَ شِفَاءَ إِلاَّ شِفَاؤُكَ — „keine Heilung außer Deiner Heilung“.',
    'Muster fāʿil — „der es tut“: aš-Šāfī ist „der Heilende“, so wie al-Ḫāliq „der Erschaffende“ ist.'
  ],

  'na-35': [
    'In deiner Abend-Dua (dreimal): وَهُوَ السَّمِيعُ الْعَلِيمُ — „und Er ist der Allhörende, der Allwissende“.',
    'Muster faʿīl wie ar-Raḥīm und al-ʿAlīm: dieselbe Form, je ein anderer Wortstamm.'
  ],

  'na-44': [
    'Wurzel ʿ-l-m wie ʿilm (Wissen) und ʿālim (Gelehrter) — ṭalab al-ʿilm, das Suchen nach Wissen.',
    'In al-Mulk (67:13), die du kannst: innahū ʿalīmun bi-ḏāti ṣ-ṣudūr — „Er weiß, was in den Herzen ist“.'
  ],

  'na-23': [
    'Am Ende der Segenswünsche in jedem Gebet: إِنَّكَ حَمِيدٌ مَجِيدٌ — „Du bist lobenswert und ruhmreich“.',
    'samiʿa llāhu li-man ḥamidah — ḥamida heißt „er lobte“: dieselbe Wurzel.'
  ],

  'na-65': [
    'Wurzel m-ǧ-d: maǧd heißt Ruhm, Ehre. Bekannte Vornamen daraus: Māǧid und Maǧdī.',
    'Muster faʿīl wie al-Ḥamīd davor — die beiden reimen sich: ḥamīdun maǧīd.'
  ],

  'na-70': [
    'Nach dem Witr: سُبْحَانَ الْمَلِكِ الْقُدُّوسِ — „gepriesen sei der König, der Heilige“.',
    'Wurzel m-l-k wie mulk (Herrschaft): tabāraka llaḏī bi-yadihi l-mulk (67:1). ⚠️ Nicht verwechseln mit malak (Engel) — malik hat ein i.'
  ],

  'na-52': [
    'Wurzel q-d-s wie in al-Quds (Jerusalem, „das Heilige“) und Bayt al-Maqdis.',
    'Im Rukūʿ sagte der Prophet ﷺ: subbūḥun quddūsun rabbu l-malāʾikati wa-r-rūḥ (Muslim 487) — das Ende davon kennst du aus derselben Witr-Dua.'
  ],

  'na-30': [
    'In jeder Rakʿa: bismi llāhi r-raḥmāni r-raḥīm (1:1) — ar-Raḥmān steht vor ar-Raḥīm.',
    'Wurzel r-ḥ-m wie raḥma (Barmherzigkeit) und raḥim (Mutterleib): Barmherzigkeit wie die einer Mutter, nur unendlich größer.'
  ],

  'na-31': [
    'Muster faʿīl wie as-Samīʿ und al-ʿAlīm: dieselbe Form, Wurzel r-ḥ-m.',
    'ar-Raḥmān: Barmherzigkeit, die alle umfasst. ar-Raḥīm: die Barmherzigkeit, die Er den Gläubigen schenkt — so erklären es viele Gelehrte.'
  ],

  'na-47': [
    'In al-Mulk (67:2), die du kannst: wa-huwa l-ʿazīzu l-ġafūr.',
    'Muster faʿūl heißt „sehr viel“: ġafūr vergibt sehr viel, so wie šakūr sehr dankbar ist.'
  ],

  'na-13': [
    'An-Naṣr (110:3), die du kannst: innahū kāna tawwābā.',
    'Muster faʿʿāl mit Schadda heißt „immer wieder“: tawwāb wie ġaffār und razzāq.'
  ],

  'na-46': [
    'astaġfiru llāh nach dem Gebet: dieselbe Wurzel ġ-f-r.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Ġaffār — al-Ġaffār heißt „der immer wieder vergibt“.'
  ],

  'na-29': [
    'Muster faʿūl wie al-Ġafūr und al-Wadūd — ar-Raʾūf heißt „der Mitleidvolle, Gütige“.',
    'Erkennbar an der Hamza in der Mitte: ra-ʾūf.'
  ],

  'na-78': [
    'Muster faʿūl wie al-Ġafūr: „sehr viel“ Liebe.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Wadūd — al-Wadūd heißt „der Liebevolle“.'
  ],

  'na-58': [
    'Ramaḍān karīm — der Gruß im Ramadan: „ein großzügiger Ramadan“.',
    'Die Steigerung davon ist al-Akram, der Großzügigste — wie kabīr zu akbar.'
  ],

  'na-85': [
    'Darum hebst du bei der Dua die Hände: Er schickt sie nicht leer zurück.',
    'Nicht verwechseln mit al-Ḥayy (der Lebendige): ḥayiyy hat zwei y.'
  ],

  'na-98': [
    'Muster faʿʿāl mit Schadda wie al-Wahhāb: „immer wieder“.',
    'Ein Mann bat mit „anta l-mannān“, und der Prophet ﷺ sagte, er habe mit dem größten Namen Allahs gebeten (Abū Dāwūd 1495).'
  ],

  'na-64': [
    'Nah und erhörend gehören zusammen: al-Qarīb und al-Muǧīb.',
    'Muster mufʿil wie al-Muʿṭī und al-Muḥsin.'
  ],

  'na-54': [
    'Nah und erhörend gehören zusammen: al-Qarīb und al-Muǧīb.',
    'Gegenteil baʿīd (fern); Muster faʿīl wie kabīr.'
  ],

  'na-81': [
    'Muster faʿʿāl mit Schadda heißt „immer wieder“, wie al-Ġaffār.',
    'Der Name Wahb kommt aus derselben Wurzel w-h-b: „Gabe“.'
  ],

  'na-32': [
    'Ein ʿAbd-Name daraus: ʿAbd ar-Razzāq — ar-Razzāq heißt „der Versorger“.',
    'In deiner Vermögens-Dua bittest du: akṯir mālahu — der dahinter gibt, ist ar-Razzāq.'
  ],

  'na-97': [
    'Nach dem Gebet: lā māniʿa li-mā aʿṭayt — „niemand hält zurück, was Du gibst“.',
    'Muster mufʿil wie al-Muǧīb und al-Muḥsin.'
  ],

  'na-24': [
    'Wurzel ḥ-y-y wie ḥayāt (Leben). In deiner Aufsteh-Dua: aḥyānā — „der uns lebendig gemacht hat“.',
    'Nicht verwechseln mit al-Ḥayiyy (der Schamhafte): al-Ḥayy hat ein y mit Schadda.'
  ],

  'na-25': [
    'Wurzel q-w-m wie qāma (aufstehen) und qiyām im Gebet: Er steht über allem und hält alles aufrecht.',
    'Die bekannte Dua: yā ḥayyu yā qayyūm, bi-raḥmatika astaġīṯ — „o Lebendiger, o Beständiger, bei Deiner Barmherzigkeit suche ich Hilfe“.'
  ],

  'na-79': [
    'wakīl heißt im Alltag Bevollmächtigter: dem man seine Sache übergibt.',
    'Muster faʿīl wie al-Ḥafīẓ — al-Wakīl heißt „der Sachwalter, dem man sich anvertraut“.'
  ],

  'na-80': [
    'Wurzel w-l-y wie al-Mawlā in deiner Dua: anta mawlānā.',
    '⚠️ In al-Kāfirūn (109:6) steht wa-liya dīn — das heißt „und mir“, nicht dieser Name.'
  ],

  'na-74': [
    'Paar mit al-Mawlā aus deiner Dua: der Schutzherr und der Helfer.',
    'Ein Vorname daraus: Nāṣir, „der Helfer“.'
  ],

  'na-72': [
    'Wurzel w-l-y wie al-Waliyy, der Schutzfreund.',
    'Muster mafʿal: ma-w-lā — mit Alif am Ende.'
  ],

  'na-59': [
    'laṭīf heißt im Alltag „nett, sanft, fein“: Er ist sanft und sieht das Feinste.',
    'Muster faʿīl wie al-Ḫabīr, der direkt danach kommt.'
  ],

  'na-17': [
    'Muster faʿīl: „sehr“ bewahrend — stärker als al-Ḥāfiẓ.',
    'Im Thronvers (2:255): wa-lā yaʾūduhū ḥifẓuhumā — „ihre Bewahrung fällt Ihm nicht schwer“.'
  ],

  'na-15': [
    'Muster fāʿil wie aš-Šāfī: „der es tut“. Neben al-Ḥafīẓ: fāʿil (tut es) gegen faʿīl (tut es sehr).',
    'Im Thronvers (2:255): ḥifẓuhumā — dieselbe Wurzel ḥ-f-ẓ.'
  ],

  'na-16': [
    'Wurzel ḥ-s-b wie ḥisāb (Abrechnung): yawm al-ḥisāb, der Tag der Abrechnung.',
    'Muster faʿīl wie al-Ḥafīẓ — al-Ḥasīb heißt „der Abrechnende, der genügt“.'
  ],

  'na-87': [
    'Die letzten Worte des Propheten ﷺ: allāhumma r-rafīq al-aʿlā.',
    'rifq = Sanftheit: ar-Rafīq handelt nicht hart.'
  ],

  'na-11': [
    'Ein frommer, gütiger Mensch heißt barr; al-Barr ist der Gütige über allen.',
    'Nicht verwechseln mit barr = Festland (dasselbe Schriftbild): der Name heißt Güte.'
  ],

  'na-82': [
    'Vornamen daraus: Ǧamīl und Ǧamīla — al-Ǧamīl heißt „der Schöne“.',
    'Muster faʿīl wie kabīr und ǧadīd — al-Ǧamīl heißt „der Schöne“.'
  ],

  'na-83': [
    'ǧawād heißt auch ein edles, schnelles Pferd — eines, das viel gibt.',
    'Gehört zu al-Karīm und al-Wahhāb: alle drei geben gern.'
  ],

  'na-96': [
    'ḥasan = gut, schön; al-Muḥsin tut Gutes.',
    'Muster mufʿil wie al-Muʿṭī — al-Muḥsin heißt „der Gutes Tuende“.'
  ],

  'na-94': [
    'Paar mit al-Muʾaḫḫir: anta l-muqaddimu wa-anta l-muʾaḫḫir (al-Buḫārī 6398).',
    'Wurzel q-d-m wie qadam (Fuß, der Schritt nach vorn).'
  ],

  'na-95': [
    'Wurzel ʾ-ḫ-r wie al-Āḫir und al-āḫira (das Jenseits).',
    'Muster mufaʿʿil mit Schadda wie al-Muqaddim und al-Muṣawwir.'
  ],

  'na-41': [
    'ʿizza = Macht, Ehre. ʿazīz heißt im Alltag auch „lieb, teuer“: ʿazīzī = mein Lieber.',
    'Ein ʿAbd-Name daraus: ʿAbd al-ʿAzīz — al-ʿAzīz heißt „der Allmächtige, Unbesiegbare“.'
  ],

  'na-21': [
    'Wurzel ḥ-k-m wie al-Ḥakam (der Richter) und ḥukm (Urteil).',
    'Ein ʿAbd-Name daraus: ʿAbd al-Ḥakīm — al-Ḥakīm heißt „der Allweise“.'
  ],

  'na-22': [
    'Muster faʿīl wie al-Ḥakīm — nur ein Buchstabe anders: ḥa-k-īm, ḥa-l-īm.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Ḥalīm — al-Ḥalīm heißt „der Nachsichtige, der nicht sofort straft“.'
  ],

  'na-42': [
    'Letztes Wort des Thronverses (2:255): wa-huwa l-ʿaliyyu l-ʿaẓīm.',
    'Muster faʿīl wie al-Kabīr: beide heißen groß, ʿaẓīm meint großartig, gewaltig.'
  ],

  'na-45': [
    'Wurzel ʿ-l-w wie al-Aʿlā im Sujūd und ʿalā (auf, über).',
    'Der Vorname ʿAlī: derselbe Wortstamm — al-ʿAliyy heißt „der Erhabene“.'
  ],

  'na-03': [
    'Gegenstück im Rukūʿ: subḥāna rabbiya l-ʿaẓīm. Gebückt der Gewaltige, mit der Stirn am Boden der Höchste.',
    'Muster afʿal ist eine Steigerung: aʿlā „am höchsten“, wie akbar „am größten“. Wurzel ʿ-l-w wie al-ʿAliyy.'
  ],

  'na-04': [
    'Nach dem Gebet sagst du: yā ḏā l-ǧalāli wa-l-ikrām — ikrām aus derselben Wurzel k-r-m.',
    'Muster afʿal = Steigerung, wie al-Aʿlā — al-Akram heißt „der Edelmütigste, Freigebigste“.'
  ],

  'na-57': [
    'kabīr = groß, aus deinem Buch: al-baytu kabīr.',
    '⚠️ In al-Mulk steht kabīr zweimal (67:9, 67:12), dort für Irrtum und Lohn — nicht als Name.'
  ],

  'na-02': [
    'Bilāl rief unter der Folter immer wieder: aḥad, aḥad — „Einer, Einer“.',
    'Wurzel w-ḥ-d wie wāḥid (eins) und tawḥīd.'
  ],

  'na-75': [
    'tawḥīd, die Einheit Allahs: dieselbe Wurzel w-ḥ-d.',
    'Neben al-Aḥad: wāḥid heißt „eins“, aḥad „einzigartig“.'
  ],

  'na-39': [
    'An aṣ-Ṣamad wenden sich alle mit ihren Bedürfnissen, und Er braucht niemanden.',
    'Ein ʿAbd-Name daraus: ʿAbd aṣ-Ṣamad — aṣ-Ṣamad heißt „der Unabhängige, an den sich alle wenden“.'
  ],

  'na-99': [
    'Nach dem Witr sagst du subḥāna l-maliki l-quddūs: der Name gehört zum Gebet.',
    'Ungerade heißt nicht teilbar, so wie Er Einer ist.'
  ],

  'na-06': [
    'Er ist der Erste, vor Ihm war nichts. Gegenstück: al-Āḫir.',
    'In der Schlaf-Dua (Muslim 2713): anta l-awwalu fa-laysa qablaka šayʾ — „Du bist der Erste, vor Dir ist nichts“.'
  ],

  'na-07': [
    'Paar mit al-Awwal: der Erste und der Letzte.',
    'Wurzel ʾ-ḫ-r wie al-Muʾaḫḫir — al-Āḫir heißt „der Letzte (nach Ihm ist nichts)“.'
  ],

  'na-08': [
    'Paar mit al-Bāṭin: der Offenbare und der Verborgene.',
    'Muster fāʿil wie aš-Šāfī — aẓ-Ẓāhir heißt „der Offenbare, über dem nichts ist“.'
  ],

  'na-09': [
    'Paar mit aẓ-Ẓāhir: außen und innen — al-Bāṭin heißt „der Verborgene, dem nichts verborgen ist“.',
    'Muster fāʿil wie aẓ-Ẓāhir — al-Bāṭin heißt „der Verborgene, dem nichts verborgen ist“.'
  ],

  'na-19': [
    '⚠️ In al-ʿAṣr (103:3) steht bi-l-ḥaqq — dort heißt es „die Wahrheit“, nicht der Name.',
    'Wurzel ḥ-q-q wie ḥaqīqa (Wirklichkeit) — al-Ḥaqq heißt „der Wahre, die Wahrheit“.'
  ],

  'na-20': [
    '⚠️ In al-Mulk steht mubīn zweimal (67:26, 67:29), dort für den Warner und den Irrtum — nicht als Name.',
    'Muster mufʿil wie al-Muǧīb; Wurzel b-y-n wie bayna (zwischen).'
  ],

  'na-27': [
    'ḫalq = Schöpfung; Muster fāʿil heißt „der es tut“.',
    'In al-Mulk (67:2): allaḏī ḫalaqa l-mawta wa-l-ḥayāh — „der den Tod und das Leben erschaffen hat“.'
  ],

  'na-10': [
    'barīʾ heißt frei, unschuldig: Er bringt die Schöpfung frei von Fehlern hervor.',
    'Muster fāʿil wie al-Ḫāliq: beide erschaffen.'
  ],

  'na-67': [
    'taṣwīr heißt Fotografieren: dieselbe Wurzel ṣ-w-r.',
    'Muster mufaʿʿil mit Schadda wie al-Muqaddim.'
  ],

  'na-28': [
    'Wurzel ḫ-l-q wie ḫalaqtanī in deiner Abend-Dua.',
    'ḫuluq (Charakter) kommt aus derselben Wurzel.'
  ],

  'na-34': [
    'Beim Tashahud lehrte der Prophet ﷺ: Allah ist as-Salām (al-Buḫārī 831) — darum sagt man nicht „Friede auf Allah“.',
    '⚠️ In al-Qadr (97:5) steht salāmun hiya — dort heißt es „Frieden“, nicht der Name.'
  ],

  'na-60': [
    'Ein Gläubiger heißt auch muʾmin: dasselbe Wort, bei Allah heißt es „der Sicherheit gibt“.',
    'Wurzel ʾ-m-n wie amāna (anvertrautes Gut) und āmīn.'
  ],

  'na-73': [
    'Ungewöhnliches Muster: mu-hay-min — das y in der Mitte macht ihn erkennbar.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Muhaymin — al-Muhaymin heißt „der Wächter über alles“.'
  ],

  'na-14': [
    'Zwischen den Niederwerfungen bittet man: wa-ǧburnī — „und richte mich auf“ (at-Tirmiḏī 284).',
    'Muster faʿʿāl mit Schadda wie al-Qahhār.'
  ],

  'na-62': [
    'Bei Menschen ist takabbur Hochmut und verboten; nur Allah ist mutakabbir zu Recht.',
    'Muster mutafaʿʿil: mu-ta-kab-bir — al-Mutakabbir heißt „der Stolze, dem allein Größe zusteht“.'
  ],

  'na-88': [
    'Im Rukūʿ und Sujūd sagte der Prophet ﷺ: subbūḥun quddūsun rabbu l-malāʾikati wa-r-rūḥ (Muslim 487).',
    'Das Ende davon kennst du aus deiner Witr-Dua: رَبِّ الْمَلاَئِكَةِ وَالرُّوحِ.'
  ],

  'na-12': [
    'baṣar = Sehvermögen. Muster faʿīl wie as-Samīʿ — die beiden stehen oft zusammen.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Baṣīr — al-Baṣīr heißt „der Allsehende“.'
  ],

  'na-26': [
    'ḫabar = Nachricht — das Wort kennst du aus der Grammatik: mubtadaʾ und ḫabar. al-Ḫabīr kennt jede Nachricht.',
    'Muster faʿīl wie al-Laṭīf davor — al-Ḫabīr heißt „der Kundige, der alles genau weiß“.'
  ],

  'na-40': [
    'Er weiß das Verborgene und das Sichtbare.',
    'Wurzel ʿ-l-m wie ʿilm in deiner Wissens-Dua: zidnī ʿilmā.'
  ],

  'na-38': [
    'šahīd heißt auch Märtyrer: Zeuge mit seinem Leben.',
    'Muster faʿīl wie al-Baṣīr — aš-Šahīd heißt „der Zeuge“.'
  ],

  'na-33': [
    'Eselsbrücke: raqaba heißt auch Hals — wer beobachtet, reckt den Hals. Dieselbe Wurzel r-q-b.',
    'Muster faʿīl wie aš-Šahīd: beide sehen alles.'
  ],

  'na-66': [
    'Im Thronvers (2:255): wa-lā yuḥīṭūna bi-šayʾin min ʿilmih — „sie umfassen nichts von Seinem Wissen“.',
    'Wurzel ḥ-w-ṭ wie ḥāʾiṭ (Mauer, die umgibt).'
  ],

  'na-77': [
    'wāsiʿ heißt weit, geräumig — ein Alltagswort: baytun wāsiʿ.',
    'Muster fāʿil wie al-ʿĀlim — al-Wāsiʿ heißt „der Weite, Allumfassende“.'
  ],

  'na-48': [
    'ġinā = Reichtum: Er braucht niemanden — al-Ġaniyy heißt „der Reiche, der nichts braucht“.',
    'Muster faʿīl wie al-Qawiyy — al-Ġaniyy heißt „der Reiche, der nichts braucht“.'
  ],

  'na-36': [
    'In deiner Dua nach dem Salām: wa-šukrik — „und Dir zu danken“.',
    'Muster fāʿil; daneben aš-Šakūr, der überaus Dankbare.'
  ],

  'na-37': [
    'šukran: dieselbe Wurzel š-k-r — aš-Šakūr heißt „der überaus Dankbare, der reich belohnt“.',
    'Nach dem Salām bittest du: aʿinnī ʿalā ḏikrika wa-šukrik.'
  ],

  'na-50': [
    'Muster fāʿil; stärker sind al-Qadīr (faʿīl) und al-Muqtadir.',
    'Laylat al-Qadr (97:1) hat dieselbe Wurzel q-d-r; qadr heißt dort Bestimmung.'
  ],

  'na-53': [
    'Dieselbe Wurzel q-d-r wie al-Qādir und al-Muqtadir.',
    'Muster faʿīl wie al-ʿAlīm — al-Qadīr heißt „der Allmächtige, der alles vermag“.'
  ],

  'na-68': [
    'Muster muftaʿil mit eingeschobenem t: muq-ta-dir.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Muqtadir — al-Muqtadir heißt „der alles vermag, voller Macht“.'
  ],

  'na-55': [
    'qawiyy heißt stark, ein Alltagswort — al-Qawiyy heißt „der Starke“.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Qawiyy — al-Qawiyy heißt „der Starke“.'
  ],

  'na-63': [
    'Muster faʿīl wie al-Qawiyy: stark und fest gehören zusammen.',
    'Ein ʿAbd-Name daraus: ʿAbd al-Matīn — al-Matīn heißt „der Feste, Unerschütterliche“.'
  ],

  'na-51': [
    'qahr = Bezwingen. Muster fāʿil; stärker ist al-Qahhār.',
    'Muster fāʿil wie al-Qādir — al-Qāhir heißt „der Bezwinger“.'
  ],

  'na-56': [
    'Kairo heißt al-Qāhira: Wurzel q-h-r — al-Qahhār heißt „der Allbezwinger“.',
    'faʿʿāl mit Schadda wie al-Ǧabbār — al-Qahhār heißt „der Allbezwinger“.'
  ],

  'na-49': [
    'miftāḥ = Schlüssel: dieselbe Wurzel — al-Fattāḥ heißt „der Öffnende, der gerecht entscheidet“.',
    'Muster faʿʿāl: öffnet immer wieder — und entscheidet gerecht zwischen den Menschen.'
  ],

  'na-84': [
    'Wurzel ḥ-k-m wie al-Ḥakīm und ḥukm (Urteil).',
    'Hadith: Allah ist al-Ḥakam, und Ihm gehört das Urteil (Abū Dāwūd 4955).'
  ],

  'na-89': [
    'Hadith: as-sayyidu llāh — „der Herr ist Allah“ (Abū Dāwūd 4806).',
    'sayyida = Dame, Frau — dieselbe Wurzel — as-Sayyid heißt „der Herr und Gebieter“.'
  ],

  'na-18': [
    'Nicht verwechseln mit al-Ḥafīẓ: ḥafiyy hat kein ẓ am Ende.',
    'Muster faʿīl wie al-Ġaniyy — al-Ḥafiyy heißt „der Zugewandte, Wohlwollende“.'
  ],

  'na-61': [
    'Wurzel ʿ-l-w wie al-ʿAliyy und al-Aʿlā — al-Mutaʿāl heißt „der Hocherhabene“.',
    'Muster mutafāʿil: mu-ta-ʿā-l — ohne ī am Ende.'
  ],

  'na-69': [
    'Muster mufʿil wie al-Muǧīb — al-Muqīt heißt „der Erhalter, der jedem seine Nahrung gibt“.',
    'Neben ar-Razzāq: ar-Razzāq versorgt, al-Muqīt erhält.'
  ],

  'na-71': [
    'Drei aus m-l-k: al-Malik, al-Malīk und mulk (Herrschaft).',
    'Wurzel m-l-k wie in al-Mulk (67:1): tabāraka llaḏī bi-yadihi l-mulk.'
  ],

  'na-76': [
    'Hadith: Die Gelehrten sind die Erben der Propheten (warāṯat al-anbiyāʾ) — dieselbe Wurzel w-r-ṯ.',
    'Muster fāʿil wie al-Wāsiʿ — al-Wāriṯ heißt „der Erbe (dem am Ende alles bleibt)“.'
  ],

  'na-91': [
    'Hadith: Allah ist ṭayyib und nimmt nur Gutes an (Muslim 1015).',
    'ṭayyib heißt gut — das Alltagswort für „okay, gut“.'
  ],

  'na-92': [
    'Paar mit al-Bāsiṭ: Er hält zurück und gibt reichlich (Abū Dāwūd 3451).',
    'In al-Mulk (67:19): wa-yaqbiḍna — die Vögel ziehen ihre Flügel ein: dieselbe Wurzel.'
  ],

  'na-93': [
    'Paar mit al-Qābiḍ: der Zurückhaltende und der reichlich Gebende.',
    'basīṭ heißt einfach — dieselbe Wurzel b-s-ṭ.'
  ],

  'madina1-l3-maftuh': [
    'In deiner Sure an-Naṣr (110:1): idhā jāʾa naṣru llāhi wa-l-fatḥ — al-fatḥ ist dieselbe Wurzel ف ت ح: die „Öffnung“ von Mekka. Was geöffnet wurde, ist مَفْتُوحٌ.',
    'Muster maf-ʿūl bildet das, womit etwas gemacht WURDE: fataḥa „er öffnete“ → maftūḥ „geöffnet, offen“, so wie kataba „er schrieb“ → maktūb „geschrieben“.'
  ],

  '45751#du': [
    'Wie bei بَيْتٌ: denk an بَيْتُ اللهِ, die Kaaba — und daneben dein eigenes Haus: zwei Häuser, بَيْتَانِ. -āni hinten heißt zwei; nach fī oder ʿinda wird daraus -ayni.'
  ],

  '45752#du': [
    'Zwei Moscheen — denk an die zwei heiligen Moscheen in Mekka und Medina: مَسْجِدَانِ. -āni hinten heißt zwei; nach fī oder ʿinda wird daraus -ayni.'
  ],

  '45753#du': [
    'Wie bei بَابٌ und بَابُ التَّوْبَةِ: eine Tür vorne, eine hinten — بَابَانِ. -āni hinten heißt zwei.'
  ],

  '45754#du': [
    'Wurzel ك ت ب wie bei der Einzahl: ein Buch für den Unterricht, eins für zu Hause — كِتَابَانِ. -āni hinten heißt zwei.'
  ],

  '45755#du': [
    'Wie bei قَلَمٌ: ein Stift zum Schreiben, einer zum Korrigieren — قَلَمَانِ. -āni hinten heißt zwei.'
  ],

  '45756#du': [
    'Werkzeug-مِـ wie bei der Einzahl: ein Schlüssel für die Haustür, einer für das Zimmer — مِفْتَاحَانِ. -āni hinten heißt zwei.'
  ],

  '45757#du': [
    'Wie bei مَكْتَبٌ, dem Ort des Schreibens: zwei Schreibtische nebeneinander — مَكْتَبَانِ. -āni hinten heißt zwei.'
  ],

  '45758#du': [
    'Wie bei سَرِيرٌ mit dem doppelten ر: zwei Betten im Zimmer — سَرِيرَانِ. -āni hinten heißt zwei.'
  ],

  '45759#du': [
    'Wie bei كُرْسِيٌّ aus dem Thronvers: die Schadda bleibt, dahinter kommt -āni — كُرْسِيَّانِ, zwei Stühle.'
  ],

  '45760#du': [
    'Wie beim Nachthimmel aus al-Mulk: zwei helle Sterne nebeneinander — نَجْمَانِ. -āni hinten heißt zwei.'
  ],

  '45761#du': [
    'Wie bei الطَّبِيبُ فِي الْمُسْتَشْفَى: im Krankenhaus arbeiten zwei Ärzte — طَبِيبَانِ. -āni hinten heißt zwei.'
  ],

  '45762#du': [
    'Wurzel و ل د wie bei der Einzahl. Zwei Jungen: وَلَدَانِ. Achtung, das وَ am Anfang gehört zum Wort, es ist kein „und“. -āni hinten heißt zwei.'
  ],

  '45763#du': [
    'Wie bei طَالِبٌ, dem Suchenden: zwei, die Wissen suchen — طَالِبَانِ. -āni hinten heißt zwei.'
  ],

  '45764#du': [
    'Wie bei رَجُلٌ: zwei Männer, رَجُلَانِ. ⚠️ Gleiche Buchstaben wie رِجْلَانِ (zwei Beine) — nur das u in der Mitte macht die Männer. -āni hinten heißt zwei.'
  ],

  '45765#du': [
    'Muster فَاعِل wie bei der Einzahl: zwei Händler auf dem Markt — تَاجِرَانِ. -āni hinten heißt zwei.'
  ],

  '45766#du': [
    'Wie bei كَلْبٌ, das wie „Kalb“ klingt und doch ein Hund ist: zwei Hunde, كَلْبَانِ. -āni hinten heißt zwei.'
  ],

  '45767#du': [
    'Wie bei قِطٌّ: die Schadda am Ende bleibt, -āni kommt dran — قِطَّانِ, zwei Katzen.'
  ],

  '45768#du': [
    'Wie bei حِمَارٌ: zwei Esel, حِمَارَانِ. Der Plural bricht um (حُمُرٌ), der Dual nicht: -āni wird einfach angehängt.'
  ],

  '45769#du': [
    'Wie bei حِصَانٌ, dem Schutz-Tier: zwei Pferde vor dem Wagen — حِصَانَانِ. -āni hinten heißt zwei.'
  ],

  '45770#du': [
    'Wie bei جَمَلٌ und جَمِيلٌ: zwei schöne Kamele, جَمَلَانِ جَمِيلَانِ — beide bekommen -āni.'
  ],

  '45771#du': [
    'Wie bei دِيكٌ, kurz und laut wie ein Hahnenschrei: zwei Hähne krähen um die Wette — دِيكَانِ. -āni hinten heißt zwei.'
  ],

  '45772#du': [
    'Muster مُفَعِّل wie bei der Einzahl: zwei Lehrer im Klassenzimmer — مُدَرِّسَانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '45773#du': [
    'Werkzeug-مِـ wie bei der Einzahl: zwei Tücher, مِنْدِيلَانِ. -āni hinten heißt zwei.'
  ],

  '45779#du': [
    'Wie bei إِمَامٌ, der vorangeht: eine Moschee mit zwei Imamen — إِمَامَانِ. -āni hinten heißt zwei.'
  ],

  '45780#du': [
    'Wie bei الْحَجَرُ الْأَسْوَد: stell dir zwei Steine vor — حَجَرَانِ. -āni hinten heißt zwei.'
  ],

  '45783#du': [
    'Gegenpaar zu فَقِيرَانِ, wie bei der Einzahl: zwei reiche Männer — غَنِيَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '45784#du': [
    'Gegenpaar zu غَنِيَّانِ, wie bei der Einzahl: zwei arme Männer — فَقِيرَانِ. -āni hinten heißt zwei.'
  ],

  '45785#du': [
    'Gegenpaar zu قَصِيرَانِ: zwei große Jungen, الْوَلَدَانِ طَوِيلَانِ. Das Adjektiv bekommt dasselbe -āni wie das Nomen.'
  ],

  '45786#du': [
    'Gegenpaar zu طَوِيلَانِ: zwei kurze Stifte, الْقَلَمَانِ قَصِيرَانِ. Das Adjektiv bekommt dasselbe -āni wie das Nomen.'
  ],

  '45787#du': [
    'Wie bei بَارِدٌ: zwei kalte Meere, الْبَحْرَانِ بَارِدَانِ. Beim Dual bekommt auch das Adjektiv für Dinge -āni, anders als im Plural.'
  ],

  '45788#du': [
    'Gegenpaar zu بَارِدَانِ: Tee UND Kaffee sind heiß — zwei Dinge, also حَارَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '45789#du': [
    'Wie bei جَالِسٌ und dem مَجْلِس: zwei sitzen in der Lernrunde — جَالِسَانِ. -āni hinten heißt zwei.'
  ],

  '45790#du': [
    'Gegenpaar zu جَالِسَانِ: zwei stehen, zwei sitzen — وَاقِفَانِ. -āni hinten heißt zwei.'
  ],

  '45791#du': [
    'Wie bei كِتَابٌ جَدِيدٌ: zwei neue Bücher, الْكِتَابَانِ جَدِيدَانِ. Das Adjektiv bekommt dasselbe -āni.'
  ],

  '45792#du': [
    'Gegenpaar zu جَدِيدَانِ: zwei alte Häuser, الْبَيْتَانِ قَدِيمَانِ. Das Adjektiv bekommt dasselbe -āni.'
  ],

  '45793#du': [
    'Gegenpaar zu بَعِيدَانِ: zwei Moscheen ganz nah — الْمَسْجِدَانِ قَرِيبَانِ. -āni hinten heißt zwei.'
  ],

  '45794#du': [
    'Gegenpaar zu قَرِيبَانِ: zwei Flughäfen weit weg — الْمَطَارَانِ بَعِيدَانِ. -āni hinten heißt zwei.'
  ],

  '45795#du': [
    'Gegenpaar zu وَسِخَانِ: zwei saubere Badezimmer — نَظِيفَانِ. -āni hinten heißt zwei.'
  ],

  '45796#du': [
    'Wie beim Bild von der Moscheetür: zwei schmutzige Schuhe bleiben draußen — وَسِخَانِ. -āni hinten heißt zwei.'
  ],

  '45797#du': [
    'Gegenpaar zu كَبِيرَانِ: zwei kleine Katzen — الْقِطَّانِ صَغِيرَانِ. -āni hinten heißt zwei.'
  ],

  '45798#du': [
    'Gegenpaar zu صَغِيرَانِ, und wie bei اللهُ أَكْبَر: zwei große Kamele — كَبِيرَانِ. -āni hinten heißt zwei.'
  ],

  '45799#du': [
    '⭐ Du kennst den Ḥadīth: كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ — zwei Worte, leicht auf der Zunge. Für männliche Dinge heißt „zwei leichte“ خَفِيفَانِ. -āni hinten heißt zwei.'
  ],

  '45800#du': [
    'Gegenpaar zu خَفِيفَانِ, und der Ḥadīth geht weiter: ثَقِيلَتَانِ فِي الْمِيزَانِ — schwer auf der Waage. Männlich: ثَقِيلَانِ, zwei schwere Steine.'
  ],

  '45804#du': [
    'Wie bei دُكَّانٌ, dem EINEN Laden im سُوق: zwei Läden nebeneinander — دُكَّانَانِ. -āni hinten heißt zwei.'
  ],

  '45805#du': [
    'Wie bei جَمِيلٌ und جَمَلٌ: zwei schöne Pferde — جَمِيلَانِ. -āni hinten heißt zwei.'
  ],

  '45806#du': [
    'Wie bei حُلْوٌ, das der Prophet ﷺ mochte: Tee und Kaffee, beide süß — حُلْوَانِ. -āni hinten heißt zwei.'
  ],

  '45807#du': [
    'Wurzel م ر ض wie bei der Einzahl: zwei kranke Kinder — مَرِيضَانِ. -āni hinten heißt zwei.'
  ],

  '45817#du': [
    'Wie bei مَدْرَسَةٌ, dem Ort des Lernens: aus ة wird ت, dann -āni — مَدْرَسَتَانِ, zwei Schulen.'
  ],

  '45818#du': [
    'Wie bei سُوقٌ: zwei Märkte, سُوقَانِ. ⚠️ سُوق ist weiblich, also heißt es هَاتَانِ سُوقَانِ, nicht هَذَانِ.'
  ],

  '45819#du': [
    'Wurzel ج م ع wie bei der Einzahl und bei al-Ǧumuʿa: aus ة wird ت, dann -āni — جَامِعَتَانِ, zwei Universitäten.'
  ],

  '45820#du': [
    'Wie bei مُدِيرٌ, der dirigiert: zwei Direktoren — مُدِيرَانِ. -āni hinten heißt zwei.'
  ],

  '45821#du': [
    'Wie bei غُرْفَةٌ نَظِيفَةٌ: aus ة wird ت, dann -āni — غُرْفَتَانِ, zwei Zimmer.'
  ],

  '45822#du': [
    'Wie beim Hammam: zwei Badezimmer im Haus — حَمَّامَانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '45823#du': [
    'Wie bei مَطْبَخٌ, dem Ort des Kochens: zwei Küchen im Restaurant — مَطْبَخَانِ. -āni hinten heißt zwei.'
  ],

  '45825#du': [
    'Wie bei فَصْلٌ, dem Abschnitt: zwei Klassenzimmer oder zwei Kapitel — فَصْلَانِ. -āni hinten heißt zwei.'
  ],

  '45826#du': [
    'Wie bei مِرْحَاضٌ, Ort-مِـ und Wurzel „waschen“: zwei Toiletten — مِرْحَاضَانِ. -āni hinten heißt zwei.'
  ],

  '45827#du': [
    'Wie bei رَسُولٌ aus der Šahāda: zwei, die mit einer Botschaft geschickt werden — رَسُولَانِ. -āni hinten heißt zwei.'
  ],

  '45829#du': [
    'Wie bei عَمٌّ, dem Onkel von Vaters Seite: die Schadda bleibt, -āni kommt dran — عَمَّانِ, zwei Onkel.'
  ],

  '45830#du': [
    'Wie bei اِبْنٌ: zwei Söhne, ابْنَانِ. Das i am Anfang fällt im Satz weg, das -āni hinten heißt zwei.'
  ],

  '45831#du': [
    'Wie bei شَارِعٌ, dem Weg: zwei Straßen kreuzen sich — شَارِعَانِ. -āni hinten heißt zwei.'
  ],

  '45832#du': [
    'Muster فَعَّالَة wie bei der Einzahl: aus ة wird ت, dann -āni — سَيَّارَتَانِ, zwei Autos.'
  ],

  '45835#du': [
    'Wie bei خَالٌ, dem Bruder der Mutter: zwei Onkel mütterlicherseits — خَالَانِ. -āni hinten heißt zwei.'
  ],

  '45837#du': [
    'Wie bei مُغْلَقٌ, das geschlossen WURDE: zwei geschlossene Restaurants — مُغْلَقَانِ. -āni hinten heißt zwei.'
  ],

  '45838#du': [
    'Wie bei بِنْتٌ mit dem ت am Ende: das ت bleibt, -āni kommt dran — بِنْتَانِ, zwei Töchter.'
  ],

  '45839#du': [
    'Wie bei اِسْمٌ aus بِسْمِ اللهِ: zwei schöne Namen — اسْمَانِ. -āni hinten heißt zwei.'
  ],

  '45840#du': [
    'Wie bei حَقِيبَةُ الطَّالِبِ: aus ة wird ت, dann -āni — حَقِيبَتَانِ, zwei Taschen.'
  ],

  '45841#du': [
    'Werkzeug-مِـ wie bei der Einzahl: aus ة wird ت, dann -āni — مِكْوَاتَانِ, zwei Bügeleisen.'
  ],

  '45842#du': [
    'Wie bei بَقَرَةٌ und der Sure al-Baqara: aus ة wird ت, dann -āni — بَقَرَتَانِ, zwei Kühe.'
  ],

  '45843#du': [
    'Wie bei دَرَّاجَةٌ (nicht دَجَاجَة!): aus ة wird ت, dann -āni — دَرَّاجَتَانِ, zwei Fahrräder.'
  ],

  '45844#du': [
    'Werkzeug-مِـ wie bei der Einzahl: aus ة wird ت, dann -āni — مِلْعَقَتَانِ, zwei Löffel.'
  ],

  '45845#du': [
    'Wie bei فَلَّاحٌ und حَيَّ عَلَى الْفَلَاحِ: zwei Bauern auf dem Feld — فَلَّاحَانِ. -āni hinten heißt zwei.'
  ],

  '45846#du': [
    'Wie bei أُمٌّ: die Schadda bleibt, -āni kommt dran — أُمَّانِ, zwei Mütter.'
  ],

  '45848#du': [
    'Wie bei ثَلَّاجَةٌ, dem Gerät auf فَعَّالَة: aus ة wird ت, dann -āni — ثَلَّاجَتَانِ, zwei Kühlschränke.'
  ],

  '45851#du': [
    'Wie bei قَهْوَةٌ, die wie Kaffee klingt: zwei Tassen bestellt — قَهْوَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45852#du': [
    'Wie bei أَنْفٌ: zwei Kinder, zwei kleine Nasen — أَنْفَانِ. -āni hinten heißt zwei.'
  ],

  '45853#du': [
    'Wie bei فَمٌ: der Dual bleibt kurz, فَمَانِ — zwei Münder. -āni hinten heißt zwei.'
  ],

  '45854#du': [
    'Wie bei قِدْرٌ und Wurzel ق د ر: zwei Töpfe auf dem Herd — قِدْرَانِ. ⚠️ قِدْر ist weiblich: قِدْرَانِ كَبِيرَتَانِ.'
  ],

  '45855#du': [
    '⭐ Wie bei أُذُنٌ und مُؤَذِّنٌ: der Gebetsruf geht in BEIDE Ohren — أُذُنَانِ. -āni hinten heißt zwei; أُذُن ist weiblich.'
  ],

  '45856#du': [
    'Wie bei عَيْنٌ, Auge und Quelle: der Mensch hat zwei Augen — عَيْنَانِ. -āni hinten heißt zwei; عَيْن ist weiblich.'
  ],

  '45857#du': [
    'Wie bei بَيْنَ يَدَيْ: dort steckt schon der Dual, „zwischen den zwei Händen“. Im Nominativ heißt es يَدَانِ.'
  ],

  '45858#du': [
    'Wie bei رِجْلٌ: zwei Beine, رِجْلَانِ. ⚠️ Gleiche Buchstaben wie رَجُلَانِ (zwei Männer) — das i und das Sukūn machen die Beine.'
  ],

  '45859#du': [
    'Wie bei سَرِيعٌ und أَسْرِعُوا: zwei schnelle Hunde — سَرِيعَانِ. -āni hinten heißt zwei.'
  ],

  '45860#du': [
    'Wie bei نَافِذَةٌ: aus ة wird ت, dann -āni — نَافِذَتَانِ, zwei Fenster.'
  ],

  '45862#du': [
    'Wie bei نَاقَةٌ und al-Qaṣwāʾ, der Kamelstute des Propheten ﷺ: aus ة wird ت, dann -āni — نَاقَتَانِ.'
  ],

  '45863#du': [
    'Wie bei بَطَّةٌ aus der Tiergruppe auf ة: zwei Enten im Fluss — بَطَّتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45864#du': [
    'Wurzel م ر ض wie bei der Einzahl: aus ة wird ت, dann -āni — مُمَرِّضَتَانِ, zwei Krankenschwestern.'
  ],

  '45865#du': [
    'Wie bei بَيْضَةٌ, „das Weiße“: zwei Eier im Kühlschrank — بَيْضَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45866#du': [
    '⭐ Wie bei مُؤَذِّنٌ und أُذُنٌ: in Medina riefen zwei Muezzine, Bilāl und Ibn Umm Maktūm — مُؤَذِّنَانِ. -āni hinten heißt zwei.'
  ],

  '45867#du': [
    'Wie bei دَجَاجَةٌ (nicht دَرَّاجَة!): aus ة wird ت, dann -āni — دَجَاجَتَانِ, zwei Hennen.'
  ],

  '45869#du': [
    'Wie bei سِكِّينٌ und Wurzel س ك ن: zwei Messer in der Küche — سِكِّينَانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '45875#du': [
    'Wie bei فَاكِهَةٌ, dem Oberbegriff zu تُفَّاحٌ: ein Apfel und eine andere Frucht sind zwei Obstsorten — فَاكِهَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45876#du': [
    'Wie beim Spatz auf der نَافِذَة: zwei Spatzen auf dem Baum — عُصْفُورَانِ. -āni hinten heißt zwei.'
  ],

  '45877#du': [
    'Wie bei طَائِرٌ, Wurzel „fliegen“: zwei Vögel am Himmel — طَائِرَانِ. -āni hinten heißt zwei.'
  ],

  '45879#du': [
    'Wie bei اللُّغَةُ الْعَرَبِيَّةُ: Arabisch und Englisch, zwei Sprachen — لُغَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45880#du': [
    'Gegenpaar zu صَعْبَانِ: zwei leichte Lektionen — الدَّرْسَانِ سَهْلَانِ. -āni hinten heißt zwei.'
  ],

  '45881#du': [
    'Wurzel ج ه د wie bei der Einzahl: zwei Studenten, die sich bemühen — مُجْتَهِدَانِ. -āni hinten heißt zwei.'
  ],

  '45882#du': [
    'Wie bei مَشْهُورٌ und شَهْر: zwei berühmte Ärzte — مَشْهُورَانِ. -āni hinten heißt zwei.'
  ],

  '45884#du': [
    'Gegenpaar zu سَهْلَانِ, mit dem harten ص: zwei schwierige Fragen — صَعْبَانِ. -āni hinten heißt zwei.'
  ],

  '45885#du': [
    '⭐ Wie bei الْمَدِينَة: Mekka und Medina, die zwei heiligen Städte — مَدِينَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45887#du': [
    '⭐ Wie bei يَوْمٌ: Donnerstag und Freitag, zwei Tage — يَوْمَانِ. Nach fī heißt es فِي يَوْمَيْنِ.'
  ],

  '45889#du': [
    'Wie bei كُوبٌ, das an „cup“ erinnert: zwei Becher — كُوبَانِ. -āni hinten heißt zwei.'
  ],

  '45890#du': [
    'Wurzel ك ت ب wie bei der Einzahl: aus ة wird ت, dann -āni — مَكْتَبَتَانِ, zwei Bibliotheken.'
  ],

  '45892#du': [
    'Muster مُسْتَفْعَل wie bei der Einzahl: zwei Kliniken — مُسْتَوْصَفَانِ. -āni hinten heißt zwei.'
  ],

  '45893#du': [
    'Werkzeug-مِـ wie bei der Einzahl: aus ة wird ت, dann -āni — مِرْوَحَتَانِ, zwei Ventilatoren.'
  ],

  '45895#du': [
    'Wurzel ث ن ي wie bei der Einzahl und wie in إِثْنَانِ — da steckt die Zwei schon drin: ثَانَوِيَّتَانِ, zwei weiterführende Schulen.'
  ],

  '45896#du': [
    'Wie bei وَزِيرٌ und وِزْرَكَ aus Sure 94: zwei Minister, zwei Lastenträger — وَزِيرَانِ. -āni hinten heißt zwei.'
  ],

  '45897#du': [
    'Wie bei حَادٌّ und حَدِيد: zwei scharfe Messer — حَادَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '36e01b96-9367-4f09-acaf-31a82bdcf061#du': [
    'Wie bei مُهَنْدِسٌ, Beruf mit مُ wie مُدَرِّسٌ: Bruder und Schwester, zwei Ingenieure — مُهَنْدِسَانِ. Bei Mann und Frau zusammen steht der männliche Dual.'
  ],

  'madina1-l6-ucht#du': [
    'Wie bei أُخْتٌ mit dem ت am Ende: das ت bleibt, -āni kommt dran — أُخْتَانِ, zwei Schwestern.'
  ],

  'madina1-l3-maftuh#du': [
    'Wie bei مَفْتُوحٌ und al-Fātiḥa, der Eröffnenden: zwei offene Türen — الْبَابَانِ مَفْتُوحَانِ. -āni hinten heißt zwei.'
  ],

  'isl-muslima#du': [
    'Wie bei مُسْلِمَةٌ, Muslim plus ة: aus ة wird ت, dann -āni — مُسْلِمَتَانِ, zwei Musliminnen.'
  ],

  'isl-salah#du': [
    '⭐ Wie bei صَلَاةٌ: am Abend kommen zwei Gebete kurz hintereinander, Maghrib und ʿIšāʾ — صَلَاتَانِ. Aus ة wird ت, dann -āni.'
  ],

  'isl-adhan#du': [
    '⭐ Wie bei أَذَانٌ und مُؤَذِّنٌ: zum Freitagsgebet wird zweimal gerufen — أَذَانَانِ. -āni hinten heißt zwei.'
  ],

  'isl-mumin#du': [
    'Wurzel أ م ن wie bei der Einzahl: zwei Gläubige — مُؤْمِنَانِ. -āni hinten heißt zwei.'
  ],

  'isl-subha#du': [
    'Wie bei سُبْحَةٌ und سُبْحَانَ اللهِ: eine Kette für zu Hause, eine für die Tasche — سُبْحَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  'isl-khutba#du': [
    '⭐ Wie bei خُطْبَةُ الْجُمُعَةِ: der Imam hält zwei Predigten und setzt sich dazwischen kurz hin — خُطْبَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45899#du': [
    'Wie bei زَمِيلٌ, Muster فَعِيلٌ: zwei Mitschüler neben dir — زَمِيلَانِ. -āni hinten heißt zwei.'
  ],

  '45900#du': [
    'Wie bei زَوْجَةٌ, der einen Hälfte des Paares: aus ة wird ت, dann -āni — زَوْجَتَانِ, zwei Ehefrauen.'
  ],

  '45901#du': [
    'Wie bei طِفْلٌ, dem Kind zwischen Junge und Mädchen: zwei Kinder — طِفْلَانِ. -āni hinten heißt zwei.'
  ],

  '45904#du': [
    'Wie bei عَمَّةٌ, عَمٌّ plus ة: aus ة wird ت, dann -āni — عَمَّتَانِ, zwei Tanten väterlicherseits.'
  ],

  '45905#du': [
    'Spiegelbild zu عَمَّتَانِ, wie bei der Einzahl: zwei Tanten von Mutters Seite — خَالَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45906#du': [
    'Wie bei شَجَرَةٌ, EIN Baum: zwei Bäume im Garten — شَجَرَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45909#du': [
    'Muster مُفَعِّلٌ wie bei der Einzahl: zwei Inspektoren in der Schule — مُفَتِّشَانِ. -āni hinten heißt zwei.'
  ],

  '45910#du': [
    'Wie bei فَتَاةٌ, der jungen Frau zu فَتًى: aus ة wird ت, dann -āni — فَتَاتَانِ, zwei junge Frauen.'
  ],

  '45912#du': [
    'Wie bei مَمْلَكَةٌ, gebaut wie مَدْرَسَةٌ: aus ة wird ت, dann -āni — مَمْلَكَتَانِ, zwei Königreiche.'
  ],

  '45913#du': [
    'Wie bei ضَيْفٌ und مُضَاف: zwei Gäste kommen zum Essen — ضَيْفَانِ. -āni hinten heißt zwei.'
  ],

  '45914#du': [
    'Wie bei حَقْلٌ, kurz gebaut wie نَجْمٌ: zwei Felder des Bauern — حَقْلَانِ. -āni hinten heißt zwei.'
  ],

  '45916#du': [
    'Wie bei مَطْعَمٌ, dem Ort des Essens: zwei Restaurants in einer Straße — مَطْعَمَانِ. -āni hinten heißt zwei.'
  ],

  '45917#du': [
    'Wie bei شَيْخٌ: zwei Gelehrte in der Moschee — شَيْخَانِ. Im Ḥadīth-Fach heißen al-Buḫārī und Muslim zusammen „aš-Šayḫān“, die zwei Šaiḫs.'
  ],

  '45918#du': [
    'Wie bei أُسْتَاذَةٌ: aus ة wird ت, dann -āni — أُسْتَاذَتَانِ, zwei Professorinnen.'
  ],

  '45919#du': [
    'Wie bei امْرَأَةٌ: der Plural ist ein anderes Wort (نِسَاءٌ), der Dual nicht — امْرَأَتَانِ, aus ة wird ت, dann -āni.'
  ],

  '45921#du': [
    'Wie bei دُسْتُورٌ, dem Fremdwort ohne Muster: zwei Verfassungen — دُسْتُورَانِ. -āni wird trotzdem einfach angehängt.'
  ],

  '45922#du': [
    '⭐ Wie bei قِبْلَةٌ: in Medina steht مَسْجِدُ الْقِبْلَتَيْنِ, die Moschee der zwei Gebetsrichtungen — dort wechselte die Qibla von Jerusalem nach Mekka. Im Nominativ heißt es قِبْلَتَانِ.'
  ],

  '45923#du': [
    'Wie bei مَحْكَمَةٌ, dem Ort des Urteilens: aus ة wird ت, dann -āni — مَحْكَمَتَانِ, zwei Gerichte.'
  ],

  '45924#du': [
    'Wie bei حَفِيدٌ, Muster فَعِيلٌ: zwei Enkel, حَفِيدَانِ — wie al-Ḥasan und al-Ḥusain, die zwei Enkel des Propheten ﷺ. -āni hinten heißt zwei.'
  ],

  '45925#du': [
    'Wie bei حَدِيقَةٌ, der Ecke hinter dem Haus: zwei Gärten, einer vorne, einer hinten — حَدِيقَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45928#du': [
    'Wurzel ط ي ر wie bei der Einzahl: zwei Orte, von denen die Flugzeuge fliegen — مَطَارَانِ. -āni hinten heißt zwei.'
  ],

  '45933#du': [
    'Wie bei نَبِيٌّ: die Schadda bleibt, -āni kommt dran — نَبِيَّانِ, zwei Propheten, wie Mūsā und Hārūn.'
  ],

  '45934#du': [
    'Wie bei أُسْبُوعٌ und Wurzel سبع (sieben): zwei Wochen, vierzehn Tage — أُسْبُوعَانِ. -āni hinten heißt zwei.'
  ],

  '45935#du': [
    'Wie bei نَهْرٌ, kurz wie نَجْمٌ: Euphrat und Tigris, zwei Flüsse im Irak — نَهْرَانِ. -āni hinten heißt zwei.'
  ],

  '45936#du': [
    'Paar mit نَهْرَانِ, wie bei der Einzahl: das Rote Meer und der Golf, zwei Meere — بَحْرَانِ. -āni hinten heißt zwei.'
  ],

  '45937#du': [
    'Wie bei فُنْدُقٌ, dem Wort ohne Muster: zwei Hotels am Flughafen — فُنْدُقَانِ. -āni wird einfach angehängt.'
  ],

  '45938#du': [
    'Wie bei رَخِيصٌ, Muster فَعِيلٌ: zwei billige Hotels — رَخِيصَانِ. -āni hinten heißt zwei.'
  ],

  '45939#du': [
    'Wie bei عَجَلَةٌ und der دَرَّاجَة: ein Fahrrad hat genau zwei Räder — عَجَلَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45940#du': [
    'Wie bei سَنَةٌ mit seinen zwei Pluralen: der Dual ist einfach — سَنَتَانِ, zwei Jahre. Aus ة wird ت, dann -āni.'
  ],

  '45941#du': [
    'Werkzeug-مِـ wie bei der Einzahl: aus ة wird ت, dann -āni — مِسْطَرَتَانِ, zwei Lineale.'
  ],

  '45942#du': [
    'Wie bei سَبُّورَةٌ im فَصْل: vorne zwei Tafeln — سَبُّورَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45943#du': [
    '⭐ Wie bei رَكْعَةٌ: das Freitagsgebet und das Morgengebet haben je zwei Rakʿa — رَكْعَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '45945#du': [
    'Wie bei مُخْتَلِفٌ, Muster مُفْتَعِلٌ: zwei verschiedene Bücher — مُخْتَلِفَانِ. -āni hinten heißt zwei.'
  ],

  '45949#du': [
    'Wie bei نِصْفٌ, der Hälfte von عَشَرَةٌ: zwei Hälften ergeben ein Ganzes — نِصْفَانِ. -āni hinten heißt zwei.'
  ],

  '45950#du': [
    'Wie bei قِرْشٌ, dem Cent: der Stift kostet zwei Qirsch — قِرْشَانِ. -āni hinten heißt zwei.'
  ],

  '45951#du': [
    'Muster فَاعِلٌ wie bei der Einzahl: zwei Passagiere im Auto — رَاكِبَانِ. -āni hinten heißt zwei.'
  ],

  '45952#du': [
    'Wie bei سُؤَالٌ mit dem Hamza auf و: ich habe zwei Fragen — سُؤَالَانِ. -āni hinten heißt zwei.'
  ],

  '45953#du': [
    '⭐ Du kennst den Ḥadīth: كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ — „zwei Worte, leicht auf der Zunge“. Genau dieses كَلِمَتَانِ ist der Dual von كَلِمَةٌ.'
  ],

  '45954#du': [
    'Wie bei حَرْفٌ aus حَرْفُ الْجَرِّ: das Wort لَا hat zwei Buchstaben — حَرْفَانِ. -āni hinten heißt zwei.'
  ],

  '45955#du': [
    'Wurzel د ر س wie bei der Einzahl: heute zwei Lektionen — دَرْسَانِ. -āni hinten heißt zwei.'
  ],

  '45956#du': [
    'Wie bei وَاسِعٌ, Muster فَاعِلٌ: zwei geräumige Klassenzimmer — وَاسِعَانِ. -āni hinten heißt zwei.'
  ],

  '45966#du': [
    'Wie bei فِنْجَانٌ, der kleinen Teetasse: zwei Tassen für zwei Gäste — فِنْجَانَانِ. -āni hinten heißt zwei.'
  ],

  '45967#du': [
    'Wie bei دَقِيقَةٌ auf deiner Zeitleiter: noch zwei Minuten — دَقِيقَتَانِ; nach بَعْدَ heißt es بَعْدَ دَقِيقَتَيْنِ.'
  ],

  '50312#du': [
    'Wie bei مُسْلِمٌ: zwei Muslime — مُسْلِمَانِ. Mit ة dazu wird es مُسْلِمَتَانِ, zwei Musliminnen.'
  ],

  '50338#du': [
    'Wie bei مَتْجَرٌ, Ort des تَاجِر: zwei Läden in der Straße — مَتْجَرَانِ. -āni hinten heißt zwei.'
  ],

  '50358#du': [
    'Muster فَاعِلٌ wie bei der Einzahl: zwei vernünftige Jungen — عَاقِلَانِ. -āni hinten heißt zwei.'
  ],

  '50387#du': [
    'Wie bei حَاجٌّ und dem Hadsch: zwei Pilger aus Indien — حَاجَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '50469#du': [
    'Wie bei فَاعِلٌ, dem Handelnden: zwei Sätze, zwei Handelnde — فَاعِلَانِ. -āni hinten heißt zwei.'
  ],

  '50470#du': [
    'Wie bei مَرْفُوعٌ: ⭐ der Dual zeigt es dir selbst — -āni IST der Nominativ. Zwei Nomen im Nominativ: الِاسْمَانِ مَرْفُوعَانِ.'
  ],

  '50471#du': [
    'Wie bei مَنْصُوبٌ: zwei Nomen im Akkusativ — مَنْصُوبَانِ. ⭐ Das Wort selbst steht im Nominativ, aber ein Dual im Akkusativ endet auf -ayni.'
  ],

  '50472#du': [
    'Wie bei مَجْرُورٌ: zwei Nomen im Genitiv — مَجْرُورَانِ. ⭐ Ein Dual im Genitiv endet auf -ayni, wie فِي الْبَيْتَيْنِ.'
  ],

  '50473#du': [
    'Wie bei مُضَافٌ: ⭐ ein Dual als Muḍāf verliert sein ن — aus بَيْتَانِ wird بَيْتَا الرَّجُلِ. Zwei Muḍāf: مُضَافَانِ.'
  ],

  '50474#du': [
    'Wie bei إِضَافَةٌ: zwei Genitivverbindungen in einer Lektion — إِضَافَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50428#du': [
    'Wie bei نَعْتٌ: ein Nomen mit zwei Attributen — نَعْتَانِ. ⭐ Ein Attribut zu einem Dual steht selbst im Dual: بَيْتَانِ كَبِيرَانِ.'
  ],

  '50498#du': [
    'Wie bei يَابَانِيٌّ aus الْيَابَانُ: die Schadda bleibt, -āni kommt dran — يَابَانِيَّانِ, zwei Japaner.'
  ],

  '50503#du': [
    'Wurzel ب د أ wie bei der Einzahl: zwei Lektionen für den Anfang — ابْتِدَائِيَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],

  '50173#du': [
    'Wie bei حِوَارٌ, dem Gespräch zwischen zweien: zwei Dialoge in der Lektion — حِوَارَانِ. -āni hinten heißt zwei.'
  ],

  '50174#du': [
    'Muster مُفْعِلٌ wie bei der Einzahl: zwei Studienberater — مُرْشِدَانِ. -āni hinten heißt zwei.'
  ],

  '50175#du': [
    'Wie bei عِمَادَةٌ, der Einrichtung auf ة: aus ة wird ت, dann -āni — عِمَادَتَانِ, zwei Dekanate.'
  ],

  '50176#du': [
    'Wie bei اِسْتِمَارَةٌ mit اِسْتِـ: zwei Formulare zum Ausfüllen — اسْتِمَارَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50179#du': [
    'Wurzel ش ع ب wie bei der Einzahl: zwei Abteilungen in der Fakultät — شُعْبَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50182#du': [
    'Muster مُفَعِّلٌ wie bei der Einzahl: zwei Studenten, heute früh da — مُبَكِّرَانِ. -āni hinten heißt zwei.'
  ],

  '50185#du': [
    'Wie bei طَاهِرٌ und der Waschung: zwei reine Tücher — طَاهِرَانِ. -āni hinten heißt zwei.'
  ],

  '50187#du': [
    'Wie bei خَاصِرَةٌ, der schmalen Stelle an der Seite: der Mensch hat zwei Flanken, links und rechts — خَاصِرَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50189#du': [
    'Wie bei هِوَايَةٌ: Lesen und Sport, zwei Hobbys — هِوَايَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50190#du': [
    'Wie bei فَرْعٌ, Zweig am Baum und Filiale: ein Restaurant mit zwei Filialen — فَرْعَانِ. -āni hinten heißt zwei.'
  ],

  '50191#du': [
    '⭐ Wie bei لُقْمَةٌ: ein Ḥadīth sagt, dem Menschen genügen ein paar Bissen (لُقَيْمَات) — zwei Bissen in der Hand, لُقْمَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50193#du': [
    '⭐ Wie bei أُضْحِيَةٌ und ʿĪd al-Aḍḥā: der Prophet ﷺ opferte zwei Widder — zwei Opfertiere, أُضْحِيَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50194#du': [
    'Wie bei قَارُورَةٌ mit dem rollenden ر: zwei Fläschchen im Kühlschrank — قَارُورَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50195#du': [
    'Muster فَاعِلٌ wie bei der Einzahl: zwei Fläschchen, zwei Flüssigkeiten — سَائِلَانِ. -āni hinten heißt zwei.'
  ],

  '46070#du': [
    '⭐ Wie bei شَهْرٌ: Šaʿbān und Ramaḍān, zwei gesegnete Monate hintereinander — شَهْرَانِ. -āni hinten heißt zwei.'
  ],

  '46126#du': [
    'Wie bei حَدِيثٌ: zwei Hadithe in der Lektion — حَدِيثَانِ. Der Plural bricht um (أَحَادِيثُ), der Dual nicht: -āni wird angehängt.'
  ],

  '46549#du': [
    'Wie bei ضَعِيفٌ, gebaut wie كَبِيرٌ: zwei schwache alte Männer — ضَعِيفَانِ. -āni hinten heißt zwei.'
  ],

  '46913#du': [
    'Wie bei نَصْرَانِيٌّ: die Schadda bleibt, -āni kommt dran — نَصْرَانِيَّانِ, zwei Christen.'
  ],

  '47016#du': [
    'Wie bei أَسْتَغْفِرُ اللَّهَ, das du für jeden ذَنْب sagst: zwei Sünden — ذَنْبَانِ. -āni hinten heißt zwei.'
  ],

  '47991#du': [
    'Wie bei سُورَةٌ: deine zwei Suren aus dem Auswendigen, aḍ-Ḍuḥā und aš-Šarḥ — سُورَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '48038#du': [
    'Wie bei حِجَابٌ, der Bedeckung: die Schwester hat zwei Hijabs — حِجَابَانِ. -āni hinten heißt zwei.'
  ],

  '46235#du': [
    'Wie bei مِئْذَنَةٌ, dem Ort des أَذَان: viele Moscheen haben zwei Minarette — مِئْذَنَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50339#du': [
    'Wie bei مَلْعَبٌ, dem Ort des Spielens: zwei Sportplätze an der Schule — مَلْعَبَانِ. -āni hinten heißt zwei.'
  ],

  '47215#du': [
    '⭐ Wie bei جَنَّةٌ, Garten und Paradies: stell dir einen reichen Mann mit zwei Gärten vor, rechts und links vom Haus — جَنَّتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '47216#du': [
    'Wie bei مُقَدَّسٌ und بَيْتُ الْمَقْدِسِ: zwei heilige Moscheen — مُقَدَّسَانِ. -āni hinten heißt zwei.'
  ],

  '47858#du': [
    'Wie bei صَدَقَةٌ und Wurzel ص د ق (wahrhaftig): zwei Almosen für den Armen — صَدَقَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '47944#du': [
    'Wie bei حَسَنَةٌ, der guten Tat: zwei gute Taten — حَسَنَتَانِ. Aus ة wird ت, dann -āni.'
  ],

  '50385#du': [
    '⭐ Wie bei مَلَكٌ: rechts und links von jedem Menschen schreiben zwei Engel — مَلَكَانِ. -āni hinten heißt zwei.'
  ],

  '46155': [
    '⭐ Ḥadīth: مَنْ صَامَ رَمَضَانَ — wer den Ramadan im Glauben fastet, dem wird vergeben. Das erste Verb darin ist genau صَامَ.',
    'Ein hohles Verb: in der Mitte steht ein langes ā, im Präsens wird daraus ein ū — صَامَ, er fastete, und يَصُومُ, er fastet.'
  ],

  '46235': [
    'Dieselbe Wurzel wie أُذُنٌ (Ohr): vom Minarett geht der Ruf in die Ohren der ganzen Stadt.',
    'مِـ am Anfang wie bei مِفْتَاحٌ (Schlüssel) und مِلْعَقَةٌ (Löffel): ein Werkzeug — hier das Werkzeug für den Gebetsruf.'
  ],

  '46283': [
    '⭐ Wer اَلْحَمْدُ لِلَّهِ sagt, dankt Allah. Ein dankbarer Diener heißt عَبْدٌ شَكُورٌ — wieder die Wurzel ش ك ر.',
    'Drei Buchstaben, alle mit a: شَكَرَ, er hat gedankt. Das Gegenteil hängt an denselben Lauten: šukr ist der Dank, kufr der Undank.'
  ],

  '46552': [
    '⚠️ نَفْسٌ ist weiblich, obwohl kein ة dran ist — wie bei Auge und Ohr, die du auch hast. Darum heißt es النَّفْسُ ضَعِيفَةٌ.',
    'Wurzel ن ف س — dieselbe wie in nafas, dem Atem. Die Seele ist das, was atmet: Atem und Seele hängen an denselben drei Buchstaben.'
  ],

  '47016': [
    'Du sagst أَسْتَغْفِرُ اللَّهَ, du bittest um Vergebung — und zwar für den ذَنْب. Merke die beiden als Paar: zur Sünde gehört die مَغْفِرَة.',
    'Kurz gebaut wie كَلْبٌ (Hund) und نَجْمٌ (Stern): ein Konsonant, Sukūn, zwei Konsonanten. Der Plural geht wie bei نَجْمٌ → نُجُومٌ: ذَنْبٌ → ذُنُوبٌ.'
  ],

  '47215': [
    'Wurzel ج ن ن = verbergen: ein Garten ist so dicht bewachsen, dass man den Boden nicht sieht. Dieselbe Wurzel steckt in جِنّ, den Verborgenen.',
    'Endet auf ة wie حَدِيقَةٌ (Garten), das du hast: حَدِيقَة ist der Garten am Haus, جَنَّة der große, dichte Garten — und das Paradies.'
  ],

  '47216': [
    '⭐ رُوحُ الْقُدُسِ — der heilige Geist, so wird Jibrīl genannt. Wieder ق د س: alles, was heilig ist.',
    'Muster mufaʿʿal mit Schadda — wie مُدَرِّسٌ (Lehrer), aber mit a statt i: مُقَدَّسٌ ist, was geheiligt WURDE.'
  ],

  '47223': [
    'In der Šahāda steht der Gedanke zweimal: zuerst verneint, لَا إِلَهَ, dann bejaht, إِلَّا اللَّهُ. Das Wort إِلَه steht im verneinten Teil.',
    'Muster fiʿāl wie كِتَابٌ (Buch) und حِمَارٌ (Esel): i vorne, langes ā in der Mitte — إِلَهٌ.'
  ],

  '47858': [
    'Wurzel ص د ق = wahr, aufrichtig. Die صَدَقَة zeigt, dass dein Glaube wahr ist.',
    'Endet auf ة wie زَكَاةٌ und صَلَاةٌ: Gebet, Pflichtabgabe, Spende — drei Taten, drei Wörter auf ة.'
  ],

  '47944': [
    'Du kennst إِحْسَان: Gutes tun, als ob du Allah siehst. Wer إِحْسَان hat, sammelt حَسَنَات, gute Taten.',
    'Endet auf ة wie صَدَقَةٌ: jede صَدَقَة ist eine حَسَنَة — jede Spende wird als gute Tat aufgeschrieben.'
  ],

  '48038': [
    'Wurzel ح ج ب = verhüllen, abschirmen. Ein حِجَاب ist alles, was etwas verdeckt — auch der Vorhang zwischen zwei Räumen.',
    'Muster fiʿāl wie كِتَابٌ (Buch) und حِمَارٌ (Esel), die du hast: i vorne, langes ā in der Mitte — حِجَابٌ.'
  ],

  '50317': [
    'Gegenstück zu مَسَاءٌ (Abend), das du auch hast: صَبَاحٌ und مَسَاءٌ, beide mit langem ā vor dem letzten Buchstaben.',
    '⭐ أَذْكَارُ الصَّبَاحِ — die Gedenkworte am Morgen nach dem Fajr. Wer sie spricht, beginnt den صَبَاح mit Allah.'
  ],

  '50385': [
    '⚠️ Falle: مَلَكٌ (Engel) und malik (König) unterscheiden sich nur im zweiten Vokal — a ist der Engel, i der König. Der Plural مَلَائِكَةٌ gehört nur zum Engel.',
    'Am Ende des Gebets grüßt du nach rechts und nach links — auch die beiden Engel, die bei dir sind und aufschreiben.'
  ],

  'eig-li': [
    '⭐ Aus deiner Dua „Dua Confidence & Erleichterung“: رَبِّ ٱشْرَحْ لِي صَدْرِي — „Mein Herr, weite MIR meine Brust“. Das لِي darin ist genau diese Vokabel: „mir“.',
    '⭐ Aus deiner „Abend Dua 1“: فَاغْفِرْ لِي — „so vergib MIR“. Wer die Dua spricht, sagt jeden Abend لِي.',
    'Gebaut aus zwei Teilen, die du hast: لِ (für, gehört) + ـِي (mein) = لِي „mir, für mich“. Gegenstück aus Sure 93, Vers 4: خَيْرٌ لَكَ — „besser für DICH“; mit ـِي statt ـكَ wird daraus „für mich“.'
  ],

  '45934#pl': [
    'أُسْبُوعٌ → أَسَابِيعُ. Darin steckt سَبْعَةٌ, sieben: Eine Woche hat sieben Tage. Die Mehrzahl behält س ب ع und bekommt nur ein langes ā dazwischen: a-sā-bīʿ. Dasselbe Muster wie مَفَاتِيحُ (Schlüssel), auch ohne Tanwīn.'
  ],

  '45937#pl': [
    'فُنْدُقٌ → فَنَادِقُ. Gebaut wie مَسَاجِدُ (Moscheen), مَدَارِسُ (Schulen) und دَفَاتِرُ (Hefte): vier Buchstaben, nach dem zweiten ein langes ā, am Ende nur eine Ḍamma und kein Tanwīn. fa-nā-diq klingt wie ma-sā-jid.'
  ],

  '45933#pl': [
    'نَبِيٌّ → أَنْبِيَاءُ. Dein Aufhänger: Qiṣaṣ al-Anbiyāʾ, „die Geschichten der Propheten“. Dasselbe Muster wie أَطِبَّاءُ (Ärzte), أَصْدِقَاءُ (Freunde) und أَغْنِيَاءُ (reich): vorn أَ, hinten ـَاءُ, kein Tanwīn.'
  ],

  /* kilā / kiltā — beide (20.12.2026) */
  'gram-kila': [
    'كِلَا und كُلٌّ teilen sich die ersten zwei Buchstaben. كُلٌّ kennst du aus Kapitel 19: alle, egal wie viele. Sind es genau zwei, sagt man كِلَا. Auf Deutsch ist es genauso: erst „alle“, bei zweien „beide“.',
    'Das Paar كِلَا und كِلْتَا merkst du dir mit هَذَانِ und هَاتَانِ: Das ت steht jedes Mal beim weiblichen Wort. كِلَا الطَّالِبَيْنِ sind beide Studenten, كِلْتَا السَّيَّارَتَيْنِ sind beide Autos.'
  ],

  /* Bayna Yadayk 1, Kapitel 1 bis 4: Dualkarten und zwei Mehrzahlkarten (26.12.2026, Claude, volles Programm). */
  '45985#du': [
    'Freundschaft braucht immer zwei: صَدِيقٌ und noch einer, das sind صَدِيقَانِ. -āni hinten heißt zwei.'
  ],
  '45987#du': [
    'Zwei Bilder nebeneinander an der Wand: صُورَتَانِ. Aus dem ة wird vor der Endung ein ت: ṣūra wird zu ṣūrat-āni.'
  ],
  '45988#du': [
    'Eine Frage, und der Student weiß gleich zwei Antworten: جَوَابَانِ. -āni hinten heißt zwei.'
  ],
  '45989#du': [
    'Zwei Sätze an der Tafel: جُمْلَتَانِ. Aus dem ة wird vor der Endung ein ت: jumla wird zu jumlat-āni.'
  ],
  '45990#du': [
    'In وَحْدَةٌ steckt „eins“ (وَاحِدٌ, Wurzel و ح د). Zwei solche Einheiten sind وَحْدَتَانِ. Aus dem ة wird vor der Endung ein ت: waḥda wird zu waḥdat-āni.'
  ],
  '45991#du': [
    'Denk an jemanden mit zwei Pässen: جِنْسِيَّتَانِ. Aus dem ة wird vor der Endung ein ت: jinsiyya wird zu jinsiyyat-āni.'
  ],
  '45993#du': [
    'Zwei Übungen, dann ist die Lektion geschafft: تَدْرِيبَانِ. -āni hinten heißt zwei.'
  ],
  '45994#du': [
    'Zwei gleiche Buchstaben stecken schon in عَدَدٌ (د und د). Zwei Zahlen sind عَدَدَانِ, mit -āni hinten.'
  ],
  '45995#du': [
    'Ein Beispiel reicht oft nicht, erst mit zweien versteht man es: مِثَالَانِ. -āni hinten heißt zwei.'
  ],
  '45996#du': [
    'Eine Nummer für zu Hause, eine für die Arbeit: رَقْمَانِ. -āni hinten heißt zwei.'
  ],
  '45997#du': [
    'Zwei Zeichen am Buch, damit du die Stelle wiederfindest: عَلَامَتَانِ. Aus dem ة wird vor der Endung ein ت: ʿalāma wird zu ʿalāmat-āni.'
  ],
  '46002#du': [
    'Wer heiratet, verbindet zwei Familien: أُسْرَتَانِ. Aus dem ة wird vor der Endung ein ت: usra wird zu usrat-āni.'
  ],
  '46003#du': [
    'Deine Mutter und die Mutter deines Freundes: وَالِدَتَانِ. Aus dem ة wird vor der Endung ein ت: wālida wird zu wālidat-āni.'
  ],
  '46004#du': [
    'Jeder hat zwei davon, den Vater des Vaters und den Vater der Mutter: جَدَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],
  '46005#du': [
    'Eine Tochter an jeder Hand: ابْنَتَانِ. Aus dem ة wird vor der Endung ein ت: ibna wird zu ibnat-āni.'
  ],
  '46006#du': [
    'Zwei Lehrer stehen vor der Klasse: مُعَلِّمَانِ. Merk dir den Unterschied: -āni sind zwei, -ūna sind viele (مُعَلِّمُونَ).'
  ],
  '46007#du': [
    'Ein Mantel für den Herbst, einer für den Winter: مِعْطَفَانِ. -āni hinten heißt zwei.'
  ],
  '46008#du': [
    'Jeder hat zwei davon, die Mutter des Vaters und die Mutter der Mutter: جَدَّتَانِ. Aus dem ة wird vor der Endung ein ت: jadda wird zu jaddat-āni.'
  ],
  '46009#du': [
    'Eine Brille zum Lesen, eine gegen die Sonne: نَظَّارَتَانِ. Aus dem ة wird vor der Endung ein ت: naẓẓāra wird zu naẓẓārat-āni.'
  ],
  '46010#du': [
    'Mit Artikel heißt الْوَالِدَانِ „die Eltern“: Vater und Mutter zusammen, das sind zwei. -āni hinten heißt zwei.'
  ],
  '46013#du': [
    'Unter der Woche wohnt er am Studienort, am Wochenende zu Hause: سَكَنَانِ. -āni hinten heißt zwei.'
  ],
  '46014#du': [
    'Das Dorf ist klein, es hat nur zwei Viertel: حَيَّانِ. Die Schadda bleibt, -āni kommt dran.'
  ],
  '46015#du': [
    'Ein Haus mit einer Wohnung oben und einer unten: شَقَّتَانِ. Aus dem ة wird vor der Endung ein ت: shaqqa wird zu shaqqat-āni.'
  ],
  '46016#du': [
    'Ein Fenster hat meist zwei, links einen und rechts einen: سِتَارَتَانِ. Aus dem ة wird vor der Endung ein ت: sitāra wird zu sitārat-āni.'
  ],
  '46017#du': [
    'Zwei Gebetsteppiche nebeneinander, einer für dich, einer für deinen Bruder: سَجَّادَتَانِ. Aus dem ة wird vor der Endung ein ت: sajjāda wird zu sajjādat-āni.'
  ],
  '46018#du': [
    'Ein Bäcker braucht mehr als einen Ofen, er hat zwei: فُرْنَانِ. -āni hinten heißt zwei.'
  ],
  '46019#du': [
    'Ein Haus mit Erdgeschoss und einem Stock darüber: دَوْرَانِ. -āni hinten heißt zwei.'
  ],
  '46020#du': [
    'Beim Friseur schaust du in zwei Spiegel, einer vorne und einer hinter dem Kopf: مِرْآتَانِ. Aus dem ة wird vor der Endung ein ت: mirʾāt bleibt, dann -āni.'
  ],
  '46028#du': [
    'سَاعَتَانِ heißt „zwei Uhren“ und auch „zwei Stunden“. Aus dem ة wird vor der Endung ein ت: sāʿa wird zu sāʿat-āni.'
  ],
  '46029#du': [
    'Die Zeitung von gestern und die von heute: صَحِيفَتَانِ. Aus dem ة wird vor der Endung ein ت: ṣaḥīfa wird zu ṣaḥīfat-āni.'
  ],
  '46030#du': [
    'Man wartet ewig, und dann kommen zwei Busse auf einmal: حَافِلَتَانِ. Aus dem ة wird vor der Endung ein ت: ḥāfila wird zu ḥāfilat-āni.'
  ],
  '46031#du': [
    'Zweimal im Jahr frei, im Sommer und im Winter: عُطْلَتَانِ. Aus dem ة wird vor der Endung ein ت: ʿuṭla wird zu ʿuṭlat-āni.'
  ],
  '46032#du': [
    'Zwei Fernseher, damit sich niemand um das Programm streitet: تِلْفَازَانِ. -āni hinten heißt zwei.'
  ],
  '46033#du': [
    'Essen für zwei, also zwei Teller: طَبَقَانِ. -āni hinten heißt zwei.'
  ],
  '48611#du': [
    'Ein Boiler in der Küche, einer im Bad: سَخَّانَانِ. Hinten hörst du zweimal ān, sakhkhān-āni.'
  ],
  '59e30a8a-e400-4380-8adf-89e811852a1d#pl': [
    'لُحُومٌ klingt wie بُيُوتٌ und دُرُوسٌ: zweimal u, das zweite lang. Merk dir nur diese erste Form, sie ist die übliche; die anderen auf der Karte triffst du selten.'
  ],
  '36e01b96-9367-4f09-acaf-31a82bdcf061#pl': [
    'An مُهَنْدِسٌ hängt sich nur ـُونَ: ein Ingenieur, viele Ingenieure, مُهَنْدِسُونَ. Genauso wie مُدَرِّسُونَ.'
  ],

  '46049': [
    'Wollen und Können als Paar: أَرَادَ (wollen, bayna-yadayk-1 Kapitel 3) wird in der Gegenwart zu يُرِيدُ, اِسْتَطَاعَ zu يَسْتَطِيعُ. Beide Male wird das lange ā der Mitte zu ī — die Wurzel hat in der Mitte einen schwachen Buchstaben.',
    'Der Anfang اِسْتَـ steht auch bei اِسْتَيْقَظَ (aufwachen, bayna-yadayk-1 Kapitel 4): يَسْتَيْقِظُ und يَسْتَطِيعُ beginnen gleich. Ein Bild dazu: wer morgens nicht aufwacht, kann den ganzen Tag nichts.'
  ],

  '46050': [
    'Sure az-Zalzala, ebenfalls auswendig: fa-man yaʿmal miṯqāla ḏarratin ḫairan yarah (99:7) — „wer im Gewicht eines Stäubchens Gutes tut, wird es sehen“. yaʿmal ist die Gegenwart يَعْمَلُ dieser Vokabel.',
    'Die Reihe aus dem Buch: عَمِلَ · يَعْمَلُ · اِعْمَلْ — mit a in der Gegenwart wie سَمِعَ · يَسْمَعُ (hören, bayna-yadayk-1 Kapitel 1). Beide haben dazu ein i in der Mitte der Vergangenheit.'
  ],

  '46051': [
    'Das lange ā nach dem ersten Buchstaben wie bei شَاهَدَ (anschauen, bayna-yadayk-1 Kapitel 4): سَافَرَ · يُسَافِرُ wie شَاهَدَ · يُشَاهِدُ. Beide nehmen in der Gegenwart vorn ein u.',
    'Setz es in ein Bild aus deinem Bestand: der تَاجِرٌ (Händler, madina-1 Kapitel 1) fährt mit der حَافِلَةٌ (Bus, bayna-yadayk-1 Kapitel 4) zum مَطَارٌ (Flughafen, madina-1 Kapitel 14) — er سَافَرَ.'
  ],

  '46052': [
    'Im Ḥadīṯ wird intiẓār aṣ-ṣalāti baʿda ṣ-ṣalāh gelobt — das Warten auf das nächste Gebet nach dem Gebet. intiẓār ist das masdar dieser Vokabel, اِنْتِظَارٌ.',
    'Das eingeschobene ت nach dem ersten Wurzelbuchstaben hast du auch in اِسْتَمَعَ (zuhören, bayna-yadayk-1 Kapitel 1): aus س م ع wird اِسْتَمَعَ, aus ن ظ ر wird اِنْتَظَرَ. Die Gegenwart geht gleich: يَسْتَمِعُ · يَنْتَظِرُ.'
  ],

  '46053': [
    'Kurzer Vokal, Sukūn, dann ـةٌ: فِكْرَةٌ wie جُمْلَةٌ (Satz) und وَحْدَةٌ (Kapitel / Einheit), beide bayna-yadayk-1 Kapitel 1. Alle drei sind weiblich.',
    'Häng sie an dein Heft: eine فِكْرَةٌ schreibst du mit dem قَلَمٌ (Stift, madina-1 Kapitel 1) auf das وَرَقٌ (Papier, madina-1 Kapitel 3). ⚠️ Der Plural أَفْكَارٌ hat vorn ein أَ und ein langes ā vor dem letzten Buchstaben.'
  ],

  '46054': [
    'Das Gegenteil hast du schon: مُجْتَهِدٌ (fleißig, madina-1 Kapitel 9). Der fleißige Student lernt, der كَسْلَانُ schläft — نَامَ (schlafen, bayna-yadayk-1 Kapitel 4).',
    '⚠️ Die Endung ـَانُ bekommt kein Tanwīn: كَسْلَانُ, nicht kaslānun. Das ist die Regel der Adjektive auf -ān. Und der Plural كَسَالَى endet auf ى wie صَلَّى (beten, bayna-yadayk-1 Kapitel 2).'
  ],

  '46055': [
    'Sure aḍ-Ḍuḥā stellt Vormittag und Nacht nebeneinander: wa-l-layli iḏā saǧā (93:2) — „und bei der Nacht, wenn sie alles umhüllt“.',
    'Das Gegenstück hast du schon: يَوْمٌ (Tag, madina-1 Kapitel 9). Und die Nachtgebete heißen qiyām al-layl, das Stehen in der Nacht. ⚠️ Der Plural لَيَالٍ endet ohne ي und mit Tanwīn Kasra.'
  ],

  '46056': [
    'Dasselbe Muster wie مُدَرِّسٌ (Lehrer, madina-1 Kapitel 1): der مُدَرِّسٌ ist der, der unterrichtet, der مُنَبِّهٌ das, was aufmerksam macht. Wurzel ن ب ه.',
    'Häng ihn an die Szene aus Kapitel 4: der مُنَبِّهٌ klingelt, du wachst auf — اِسْتَيْقَظَ — und schaust auf die سَاعَةٌ (Uhr, bayna-yadayk-1 Kapitel 4).'
  ],

  '46057': [
    'Die Reihe aus dem Buch: بَدَأَ · يَبْدَأُ · اِبْدَأْ — die Hamza am Ende hält das a in der Gegenwart, genau wie bei قَرَأَ · يَقْرَأُ · اِقْرَأْ (lesen, bayna-yadayk-1 Kapitel 1).',
    'Das Gegenstück steht im selben Kapitel: اِنْتَهَى, fertig werden. Der دَرْسٌ (Lektion, madina-1 Kapitel 20) بَدَأَ, und der دَرْسٌ اِنْتَهَى.'
  ],

  '46058': [
    'Dieselbe Bauform wie اِسْتَمَعَ (zuhören, bayna-yadayk-1 Kapitel 1): vorn اِ, nach dem ersten Wurzelbuchstaben ein ت. Aus ن ه ي wird اِنْتَهَى.',
    '⚠️ Am Ende steht ى, und in der Gegenwart wird daraus ein ي: اِنْتَهَى · يَنْتَهِي. Dasselbe hast du bei صَلَّى · يُصَلِّي (beten, bayna-yadayk-1 Kapitel 2).'
  ],

  '46059': [
    'Die Gegenwart nimmt ein u: دَرَسَ · يَدْرُسُ wie نَظَرَ · يَنْظُرُ (bayna-yadayk-1 Kapitel 1) und سَكَنَ · يَسْكُنُ (bayna-yadayk-1 Kapitel 3).',
    'Unterscheide es vom Nachbarn im selben Kapitel: دَرَسَ ohne Schadda heißt selbst lernen, دَرَّسَ mit Schadda heißt andere lernen lassen. Der طَالِبٌ (Student, madina-1 Kapitel 1) دَرَسَ, der مُدَرِّسٌ دَرَّسَ.'
  ],

  '46060': [
    'Die Schadda macht aus „selbst lernen“ ein „lernen lassen“. Dieselbe Bauform hast du bei رَتَّبَ · يُرَتِّبُ (ordnen, bayna-yadayk-1 Kapitel 1): دَرَّسَ · يُدَرِّسُ, in der Gegenwart vorn ein u.',
    '⚠️ Das masdar تَدْرِيسٌ sieht fast aus wie تَدْرِيبٌ (Übung, bayna-yadayk-1 Kapitel 1) — nur der letzte Buchstabe ist anders: تَدْرِيسٌ ist das Unterrichten (د ر س), تَدْرِيبٌ das Üben (د ر ب).'
  ],

  '46061': [
    'Sure al-Iḫlāṣ endet mit wa-lam yakun lahū kufuwan aḥad (112:4) — „und niemand ist Ihm jemals gleich“. yakun ist يَكُونُ, nur ohne Endung.',
    'Hohl wie نَامَ (schlafen, bayna-yadayk-1 Kapitel 4): in der Vergangenheit ein langes ā, im Befehl ist es weg — نَامَ · نَمْ wie كَانَ · كُنْ.'
  ],

  '46062': [
    'Vorn ein أَ, in der Gegenwart ein u: أَكْمَلَ · يُكْمِلُ wie أَجَابَ · يُجِيبُ (antworten, bayna-yadayk-1 Kapitel 1).',
    'Häng es an die Übung: im تَدْرِيبٌ (Übung, bayna-yadayk-1 Kapitel 1) vervollständigst du die جُمْلَةٌ (Satz, bayna-yadayk-1 Kapitel 1) — du أَكْمَلَ sie.'
  ],

  '46063': [
    'Dieselbe Bauform mit Schadda wie رَتَّبَ (ordnen, bayna-yadayk-1 Kapitel 1): صَحَّحَ · يُصَحِّحُ wie رَتَّبَ · يُرَتِّبُ.',
    'Das Bild aus dem Kapitel: der مُدَرِّسٌ (Lehrer, madina-1 Kapitel 1) korrigiert den اِخْتِبَارٌ (Test) — und du siehst, welcher جَوَابٌ (Antwort, bayna-yadayk-1 Kapitel 1) richtig war.'
  ],

  '46064': [
    'Für „Jahr“ hast du schon سَنَةٌ (madina-1 Kapitel 18). Merk die beiden als Paar: سَنَةٌ ist weiblich, عَامٌ männlich.',
    'Zum ʿĪd wünscht man kull ʿām wa-antum bi-ḫair — „jedes Jahr mögt ihr wohlauf sein“. Darin steht كُلٌّ (jeder, madina-1 Kapitel 19) und dieses Wort.'
  ],

  '46065': [
    'Schadda in der Mitte, ـةٌ am Ende: حِصَّةٌ wie شَقَّةٌ (Wohnung, bayna-yadayk-1 Kapitel 3) und جَدَّةٌ (Großmutter, bayna-yadayk-1 Kapitel 2).',
    '⚠️ Der Plural حِصَصٌ löst die Schadda auf: aus dem doppelten ص werden zwei. Merk es zusammen mit سَاعَةٌ (Stunde, bayna-yadayk-1 Kapitel 4): eine حِصَّةٌ dauert etwa eine سَاعَةٌ.'
  ],

  '46066': [
    'Die Wurzel ك ل ل steckt auch in كُلٌّ (alle / jeder, madina-1 Kapitel 19): eine Fakultät fasst alle Fächer einer Richtung zusammen.',
    'Die Endung ـِيَّةٌ kennst du aus جِنْسِيَّةٌ (Nationalität, bayna-yadayk-1 Kapitel 1) und عَرَبِيَّةٌ (Arabisch, madina-1 Kapitel 9).'
  ],

  '46067': [
    'Kurzer Vokal, dann Sukūn: وَقْتٌ wie بَيْتٌ (Haus, madina-1 Kapitel 1) und يَوْمٌ (Tag, madina-1 Kapitel 9).',
    'Häng es an die سَاعَةٌ (Uhr, bayna-yadayk-1 Kapitel 4): die سَاعَةٌ zeigt den وَقْتٌ.'
  ],

  '46068': [
    'Der Prophet ﷺ sagte zu Bilāl: arīḥnā bihā — „verschaffe uns Ruhe durch es“, durch das Gebet. Wieder die Wurzel ر و ح: Ruhe, Erholung.',
    'Der Anfang اِسْتِـ ist das masdar der Form, die du aus اِسْتَيْقَظَ (aufwachen, bayna-yadayk-1 Kapitel 4) kennst: dort heißt es اِسْتِيقَاظٌ, das Aufwachen. اِسْتِرَاحَةٌ ist das Sich-Ausruhen.'
  ],

  '46069': [
    'An deiner Karte سَرِيعٌ (schnell, madina-1 Kapitel 6) steht der Vers mit sarīʿu l-ḥisāb — Allah ist schnell im Abrechnen. Dasselbe ḥisāb, dieselbe Wurzel wie حَاسُوبٌ.',
    '⚠️ Der Plural حَوَاسِيبُ bekommt kein Tanwīn: ein Plural mit langem ī vor dem letzten Buchstaben ist mamnūʿ min aṣ-ṣarf, so wie es dein Lehrer in Folge 38 erklärt hat.'
  ],

  '46071': [
    'Für die Tafel im Klassenzimmer hast du schon سَبُّورَةٌ (madina-1 Kapitel 18). Merk sie als Paar: auf die سَبُّورَةٌ schreibt man, an die لَوْحَةٌ hängt man Zettel.',
    'Kurzer Vokal, Sukūn, dann ـةٌ: لَوْحَةٌ wie وَحْدَةٌ (Kapitel / Einheit, bayna-yadayk-1 Kapitel 1).'
  ],

  '46072': [
    'Häng es an das Kapitel: auf dem جَدْوَلٌ steht jede حِصَّةٌ (Stunde) und jede مَادَّةٌ (Fach) — Stundenplan, Stunde, Fach.',
    '⚠️ Der Plural جَدَاوِلُ bekommt kein Tanwīn: alle vier Wurzelbuchstaben bleiben stehen, ein ā schiebt sich dazwischen, und diese Form ist mamnūʿ min aṣ-ṣarf (Folge 38).'
  ],

  '46073': [
    'Langes ā und dann eine Schadda, wie bei حَارٌّ (heiß, madina-1 Kapitel 3).',
    'Fächer, die du schon kennst: عَرَبِيَّةٌ und إِنْجِلِيزِيَّةٌ (madina-1 Kapitel 9). ⚠️ Der Plural مَوَادُّ bekommt kein Tanwīn.'
  ],

  '46074': [
    '⚠️ Nicht verwechseln mit ثَقِيلٌ (schwer, madina-1 Kapitel 3): dort ث ق ل, hier ث ق ف — nur der letzte Buchstabe trennt sie.',
    'Kurzes a, langes ā, dann ـةٌ: ثَقَافَةٌ wie عَلَامَةٌ (Zeichen, bayna-yadayk-1 Kapitel 1).'
  ],

  '46075': [
    'Ein ت nach dem ersten Buchstaben wie in اِسْتِمَاعٌ, dem masdar von اِسْتَمَعَ (zuhören, bayna-yadayk-1 Kapitel 1). Aus خ ب ر wird so اِخْتِبَارٌ.',
    'Der Ort zum Prüfen steht im selben Kapitel: مُخْتَبَرٌ, das Labor — dieselbe Wurzel, vorn مُـ.'
  ],

  '46076': [
    'Vorn مُـ und ein ت nach dem ersten Wurzelbuchstaben, wie bei مُجْتَهِدٌ (fleißig, madina-1 Kapitel 9). ⚠️ Hier steht ein a vor dem letzten Buchstaben, nicht ein i: muḫtabar ist der Ort.',
    'Häng es an die Schule: in der مَدْرَسَةٌ (Schule, madina-1 Kapitel 4) gibt es den فَصْلٌ (Klassenzimmer, madina-1 Kapitel 4) und den مُخْتَبَرٌ.'
  ],

  '46077': [
    'Sure al-Mulk, die du auswendig kannst: die Vögel über ihnen, ṣāffāt — mit ausgebreiteten Flügeln (67:19). Dieselbe Wurzel ص ف ف.',
    'Für das Klassenzimmer hast du schon فَصْلٌ (madina-1 Kapitel 4): فَصْلٌ ist der Raum, صَفٌّ die Klasse, die darin sitzt.'
  ],
};
