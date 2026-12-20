/* data/feld-ausnahmen.js — wo ein leeres Feld KEIN Mangel ist
 * ==========================================================================
 *
 * ⛔⛔ DAS PROBLEM, DAS DIESE DATEI LÖST
 *
 * Ein leeres Feld hat ZWEI Ursachen, und beide sehen gleich aus:
 *
 *   a) „gibt es nicht"        — نَعَمْ hat keine Wurzel, اليَابَانُ keinen Plural
 *   b) „noch nicht eingetragen" — hier ist wirklich Arbeit offen
 *
 * Solange ein Werkzeug beide gleich liest, hat es nur zwei schlechte Wahlen:
 * schweigen (dann meldet es echte Lücken nie) oder alles melden (dann besteht
 * seine Liste zu vier Fünfteln aus Nicht-Fehlern — und wird ab dem vierten Mal
 * ignoriert).
 *
 * Am 20.08.2026 gemessen, über Elias' Fenster von 189 Wörtern:
 *
 *   root leer   31 von 189  →  darunter نَعَمْ, لَا, أَ, مَا, وَ — Partikel
 *   gender leer 10 von 128  →  ALLE ZEHN sind Fachbegriffe (مُضَاف, مَجْرُور …)
 *   pl leer     35 von 128  →  darunter سُكَّرٌ, مَاءٌ, اليَابَانُ, الصِّينُ
 *
 * ==========================================================================
 * ⭐ ZWEI EBENEN, UND DIE REIHENFOLGE IST ABSICHT
 *
 * 1. REGELN aus der Sache — sie decken auch Wörter ab, die noch niemand
 *    gesehen hat. Eine Liste deckt nur ab, was schon aufgefallen ist.
 *    [[allgemeine_regel_statt_listeneintrag]]
 *
 * 2. EINZELFÄLLE, die Elias bestätigt hat. Diese Liste wächst NUR durch seine
 *    Entscheidung — nie durch eine Vermutung von mir. Ein Wort, bei dem ich
 *    unsicher bin, gehört ihm vorgelegt, nicht hier eingetragen.
 *    ⛔ Regel 6 der Nachtschicht: nichts erfinden. Ob مَاءٌ einen Plural hat
 *    (مِيَاه) ist eine Frage an seinen Lehrer, keine, die ich hier entscheide.
 *
 * ==========================================================================
 * Gelesen von: werkzeuge/vorrat.mjs (Vollständigkeitsmessung)
 * Geprüft von: node validate.js
 */

/* ---------- Ebene 1: Regeln aus der Sache ---------- */

const FELD_REGELN = {

  /* Eine Wurzel hat nur, was aus einer Wurzel ableitbar ist. Partikel sind es
     nicht — sie sind unveränderliche Bausteine (حَرْف). Dasselbe gilt für
     Fremdwörter und Eigennamen, die aus anderen Sprachen übernommen wurden. */
  root: {
    typen: ['particle'],
    /* ⭐ Fachbegriffe HÄTTEN eine Wurzel (مَجْرُور → ج ر ر), aber sie gehören
       nicht in die Wurzelansicht: die ist eine Lernfunktion für Vokabeln
       (js/wurzel.js), und Metasprache in einer Wortfamilie verwässert sie.
       ⚠️ Umkehrbar — steht Elias als EINE Frage vor, nicht als zehn. */
    quellen: ['fachbegriffe', 'kalender'],
    /* ⭐ Die Kalenderkarten (data/kalender.js, 23.10.2026): eine Wurzel nur mit Beleg.
       Die Monatsnamen sind Eigennamen; wo keine Quelle eine Wurzel nennt (Safar,
       Jumada, Shaban, Ramadan, Dhu l-Qada), bleibt das Feld leer — nicht geraten. */
    quellenGrund: { kalender: 'Kalenderkarte: Monatsname (Eigenname) oder Wochentag — '
                            + 'eine Wurzel steht nur da, wo eine Quelle sie nennt.' },
    /* ⭐⭐ WORTGRUPPEN HABEN KEINE WURZEL — eine Regel aus der Sache, kein
       Einzelfall (07.09.2026). Eine Wurzel gehört zu EINEM Wort; اِسْمٌ
       مَجْرُورٌ, مُضَافْ إِلَيْهِ und حَرْفُ الْجَرِّ sind Fügungen aus zweien.
       Ihre Bestandteile haben je eine Wurzel, die Fügung selbst nicht.

       ⛔ Aufgefallen bei der Suche nach einer Wurzel-QUELLE: von den 18
       gemeldeten Lücken waren neun Dubletten und sechs Wortgruppen oder
       Partikeln. Ein einziges Wort — أَلْمُهَنْدِسٌ — hatte wirklich eine
       fehlende Wurzel. Eine Kandidatenliste ist keine Fehlerliste.
       [[kandidatenliste_ist_keine_fehlerliste]] [[allgemeine_regel_statt_listeneintrag]] */
    wortgruppe: true,
    grund: 'Ein حَرْف ist nicht ableitbar; ein Fachbegriff gehört nicht in die '
         + 'Wurzelansicht; eine Wortgruppe hat keine eigene Wurzel.'
  },

  /* Fachbegriffe sind METASPRACHE: مُضَاف beschreibt eine Satzstellung, es ist
     kein Ding, dessen Geschlecht oder Plural man abfragen könnte. Eine Übung
     „ist مَجْرُور männlich oder weiblich?" wäre sinnlos.
     ⛔ Erkennung NICHT über den Namen, sondern über die Herkunft: alles aus
     FACHBEGRIFF_VOKABELN. */
  gender: { quellen: ['fachbegriffe'], grund: 'Fachbegriff — Metasprache, kein Übungswort.' },
  sg:     { quellen: ['fachbegriffe'], grund: 'Fachbegriff — Metasprache, kein Übungswort.' },
  /* Die Kalenderkarten haben keine Mehrzahlkarte — wie arabicroots bei Dienstag (47254)
     und Rajab (45926), die beide keine führen (23.10.2026). */
  pl:     { quellen: ['fachbegriffe', 'kalender'], grund: 'Fachbegriff — Metasprache, kein Übungswort.',
            quellenGrund: { kalender: 'Kalenderkarte: Wochentag oder Monatsname — keine Mehrzahl, '
                                    + 'wie bei Dienstag und Rajab in arabicroots.' } },

  /* Nur Adjektive haben eine weibliche Form. */
  femSg: { typen: ['noun', 'particle', 'verb', 'other'], grund: 'Nur Adjektive haben femSg.' },

  /* Nur Verben haben Zeitformen. */
  past:       { typen: ['noun', 'adjective', 'particle', 'other'], grund: 'Kein Verb.' },
  present:    { typen: ['noun', 'adjective', 'particle', 'other'], grund: 'Kein Verb.' },
  imperative: { typen: ['noun', 'adjective', 'particle', 'other'], grund: 'Kein Verb.' },
  masdar:     { typen: ['noun', 'adjective', 'particle', 'other'], grund: 'Kein Verb.' }
};

/* ---------- Ebene 2: Einzelfälle, die Elias bestätigt hat ----------
 *
 * Aufbau:  'wort-id': { feld: 'Grund in einem Satz' }
 *
 * ⛔ Hier steht NUR, was er selbst bestätigt hat. Was ich für wahrscheinlich
 * halte, gehört auf die Vorlage-Liste (werkzeuge/vorrat.mjs --offene-fragen),
 * nicht hierher. Der Unterschied ist der ganze Wert dieser Datei: was hier
 * steht, wird nie wieder gefragt.
 *
 * ⭐ AUSNAHME MIT SEINEM AUFTRAG (16.09.2026). Zur Fragenseite („41 Angaben an
 * 31 Wörtern") schrieb Elias: „das mach selber mit den wörterbüchern." Die
 * Einträge mit „auf Elias’ Auftrag nachgeschlagen" in allen vier Ebenen stammen
 * daher — NICHT von ihm, sondern aus: 1. seinem arabicroots-Abzug (Rang 1:
 * Wurzel/Plural/Geschlecht von حَالٌ, مُهَنْدِسٌ, اِسْمٌ, die Verbformen von
 * خَرَجَ aus Bayna Yadayk 2), 2. en.wiktionary (سُكَّر und شَاي ausdrücklich
 * „uncountable", صِفْر Plural أَصْفَار, سَيِّدَة Plural سَيِّدَات, مَكْسُور
 * weiblich مَكْسُورَة, ثَلَاثَة „f" mit Polaritätsregel), 3. Reverso als zweite
 * Quelle (أيض, هندس, أصفار = Pl. von صفر, مكسورة = gebeugt von مكسور). Die
 * Wortart folgt seinem Unterricht, nicht dem Wörterbuch (Folge 08: Orts- und
 * Zeitangaben sind اِسْم → أَمَامَ, الْيَوْمُ noun). Beleg je Wort: To-Do
 * Vokabeltrainer, 16.09.2026 abends.
 * ⭐ عِنْدَ und بَعْدَ hatte er am 15.09. selbst als Partikel beantwortet; auf
 * „Nach Folge 8 wären sie wie أَمَامَ Nomen. Soll ich sie angleichen?" kam am
 * 16.09.2026 um 22:21:43 „ja" → noun, das ist SEINE Entscheidung („von Elias
 * bestritten am 16.9."). Die Folgefragen (Geschlecht, Plural, Singular) sind am
 * 17.09. auf seinen Auftrag nachgeschlagen: arabicroots führt beide ohne diese
 * Angaben (madina-3 K19 48524, quran K7 49873, quran K6 49855), en.wiktionary
 * als „Preposition" ohne Geschlecht und Plural (أَبْعَاد gehört zu بُعْد
 * „Entfernung"), arabdict ohne Pluralform. Kein Plural bei غَرْب/شَرْق/عَرَبِيَّة/
 * إِنْجِلِيزِيَّة: Himmelsrichtung bzw. Sprachname — keine der Quellen führt einen.
 *
 * ⭐ GRUPPE MIT SEINEM WORT (12.10.2026): LÄNDERNAMEN UND LEHNWÖRTER OHNE WURZEL.
 * Anlass: die Ersatzdatenbank (data-ersatz/, lokal) nennt für diese Wörter
 * keine Wurzel, und das mit Recht — keine ihrer Quellen führt eine. Auf die
 * Frage „Darf das Feld Wurzel bei solchen Wörtern leer bleiben?" (gezeigt an
 * Japan) schrieb Elias: „ja wenns keine wurzel gibt dann leer lassen".
 * SEIN Satz deckt die Gruppe. WELCHES Wort dazugehört, ist die Zuordnung von
 * Claude, je Wort mit dem Beleg im Grund: ein Ländername oder ein Wort, das
 * en.wiktionary als entlehnt führt. Er hat die Liste am selben Abend gesehen.
 * ⛔ Nicht hierher gehört ein Wort, bei dem nur keine Wurzel GEFUNDEN wurde —
 * seine Bedingung heißt „wenns keine wurzel gibt". Gegenprobe am selben Tag:
 * „Tuch" (45773) ist entlehnt, steht bei Lane aber in den Erklärungen der
 * Wurzel n-d-l; es bekam in der Ersatzdatenbank die Wurzel, keine Ausnahme.
 * ⚠️ Solange die App die bisherigen Karten lädt, ändert ein solcher Eintrag
 * nichts: dort ist das Feld gefüllt, und feldAusnahme() wird nur bei leerem
 * Feld gefragt. Er wirkt erst, wenn die Karte ohne Wurzel kommt.
 * Die neuen Gründe nennen nur das deutsche Wort, nicht das Arabisch der Karte.
 */

const FELD_AUSNAHMEN = {
  '0f311405-7349-450c-885e-e3abefb6fbf3': { root: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لِ (für / gehört)' },
  '45781': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — سُكَّرٌ (Zucker)' },
  '45813': { pl: 'von Elias bestätigt am 15.9.2026 — الفِلِيبِّينُ (Philippinen)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Philippinen: Ländername (kein Wörterbuchtext abgelegt; als Name eines Landes zugeordnet von Claude)' },
  '45814': { pl: 'von Elias bestätigt am 15.9.2026 — اليَابَانُ (Japan)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Japan: Ländername, entlehnt aus dem Niederländischen (en.wiktionary, Fassung vom 8.9.2026)' },
  '45815': { pl: 'von Elias bestätigt am 15.9.2026 — الصِّينُ (China)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — China: Ländername, aus dem Mittelpersischen (en.wiktionary, Fassung vom 13.8.2026)' },
  '45816': { pl: 'von Elias bestätigt am 15.9.2026 — الهِنْدُ (Indien)' },
  '45833': { pl: 'von Elias bestätigt am 15.9.2026 — كَعْبَةٌ (Kaaba)' },
  '45849': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — شَايٌ (Tee)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Tee: Lehnwort aus dem Persischen, letztlich aus dem Chinesischen (en.wiktionary, Fassung vom 13.8.2026)' },
  '45850': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — غَرْبٌ (Westen)' },
  '45861': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — شَرْقٌ (Osten)' },
  '45868': { pl: 'von Elias bestätigt am 15.9.2026 — أَمْرِيكَا (Amerika)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Amerika: Ländername, wohl entlehnt aus dem Neulateinischen (en.wiktionary, Fassung vom 2.9.2026)' },
  '45870': { pl: 'von Elias bestätigt am 15.9.2026 — أَلْمَانِيَا (Deutschland)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Deutschland: Ländername, entlehnt aus dem Spanischen (en.wiktionary, Fassung vom 20.8.2026)' },
  '45871': { pl: 'von Elias bestätigt am 15.9.2026 — إِنْجِلْتَرَا (England)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — England: Ländername, entlehnt aus dem Italienischen (en.wiktionary, Fassung vom 8.7.2026)' },
  '45872': { pl: 'von Elias bestätigt am 15.9.2026 — العِرَاقُ (Irak)' },
  '45873': { pl: 'von Elias bestätigt am 15.9.2026 — سُويسْرَا (Schweiz)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Schweiz: Ländername, entlehnt aus dem Italienischen (en.wiktionary, Fassung vom 10.6.2026)' },
  '45878': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — عَرَبِيَّةٌ (Arabisch)' },
  '45883': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — إِنْجِلِيزِيَّةٌ (Englisch)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Englisch: Sprachname, vom Namen des Volkes gebildet; die Quelle nennt keine Wurzel (en.wiktionary, Fassung vom 27.10.2025; zugeordnet von Claude)' },
  '45886': { pl: 'von Elias bestätigt am 15.9.2026 — القَاهِرَةُ (Kairo)' },
  '45894': { pl: 'von Elias bestätigt am 15.9.2026 — الكُوَيْتُ (Kuwait)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Kuwait: Ländername; die Quelle nennt die Herkunft ungeklärt (en.wiktionary, Fassung vom 1.10.2026)' },
  '45898': { pl: 'von Elias bestätigt am 15.9.2026 — إِنْدُونِيسِيَا (Indonesien)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Indonesien: Ländername (die Quelle führt die Seite ohne Herkunftstext, en.wiktionary, Fassung vom 1.10.2026; zugeordnet von Claude)' },
  '45907': { pl: 'von Elias bestätigt am 15.9.2026 — سُورِيَا (Syrien)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Syrien: Ländername, aus dem Griechischen (en.wiktionary, Fassung vom 1.10.2026)' },
  '45911': { pl: 'von Elias bestätigt am 15.9.2026 — مَالِيزِيَا (Malaysia)', root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Malaysia: Ländername (die Quelle führt die Seite ohne Herkunftstext, en.wiktionary, Fassung vom 1.10.2026; zugeordnet von Claude)' },
  '45915': { pl: 'von Elias bestätigt am 5.10.2026 — النَّاسُ (die Leute)' },
  '45918': { root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Professorin: Lehnwort; die Quelle nennt die Grundform entlehnt aus dem klassischen Persischen (en.wiktionary, Fassung vom 4.10.2026)' },
  '46032': { root: 'Elias am 12.10.2026 zu Ländernamen und Lehnwörtern: „ja wenns keine wurzel gibt dann leer lassen“ — Fernseher: Lehnwort, über das Französische und Englische (en.wiktionary, Fassung vom 1.10.2026)' },
  '48402': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — الْيَوْمُ (heute)' },
  '69179bbf-faa9-4b2a-859c-9e5f3d76b98c': { root: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — يَا (Rufpartikel)' },
  'd3cca272-90df-4963-a3dd-2653d009a77d': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — إِثْنَانِ (Zwei (2))', sg: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — إِثْنَانِ (Zwei (2))' },
  'p_1787184718572': { root: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لِمَن ((für) wem/wen)' },
  'p_1787185309933': { root: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لَكَ (Für dich (M))' },
  'p_1787185328882': { root: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لَكِ (Für dich (W))' },
  'p_1787188396011': { gender: 'auf Elias’ Auftrag nachgeschlagen am 17.9.2026 — بَعْدَ ((von) nach / danach)', pl: 'auf Elias’ Auftrag nachgeschlagen am 17.9.2026 — بَعْدَ ((von) nach / danach)', sg: 'auf Elias’ Auftrag nachgeschlagen am 17.9.2026 — بَعْدَ ((von) nach / danach)' },
  'p_1787189076593': { pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — حَالُكْ (Dein Zustand)', sg: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — حَالُكْ (Dein Zustand)' },
  'p_1787189287368': { gender: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — أَمَامَ (Vor / davor)', pl: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — أَمَامَ (Vor / davor)', sg: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — أَمَامَ (Vor / davor)' },
  'p_1787189488747': { root: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — فِيْهِ (darin / in ihm)' },
  'p_1787190874749': { gender: 'auf Elias’ Auftrag nachgeschlagen am 17.9.2026 — عِنْدَ (Bei)', pl: 'auf Elias’ Auftrag nachgeschlagen am 17.9.2026 — عِنْدَ (Bei)', sg: 'auf Elias’ Auftrag nachgeschlagen am 17.9.2026 — عِنْدَ (Bei)' }
};

/* ---------- Ebene 3: Werte, die Elias nachgetragen hat ----------
 *
 * ⛔⛔ WARUM DAS NICHT IN DIE BUCHDATEI KANN: `data/vokabeln-<buch>.js` wird von
 * `werkzeuge/hole-vokabeln.mjs` bei jedem Abzug NEU GESCHRIEBEN. Ein dort
 * eingetragener Plural wäre beim nächsten Lauf spurlos weg — und niemand
 * würde es merken, weil das Wort einfach wieder als unvollständig gemeldet
 * würde. [[leere_datei_besteht_jeden_test]]
 *
 * Deshalb hier, in einer Datei, die kein Werkzeug überschreibt.
 *
 * ⭐ Sie wird AUSGELIEFERT und von js/kern.js angewendet — sonst stünde der
 * nachgetragene Plural nur in seinem Browserspeicher und wäre auf jedem
 * zweiten Gerät wieder weg. Seine eigene Änderung (`vt_wortAenderungen`)
 * behält trotzdem Vorrang: sie wird DANACH angewendet.
 *
 * Aufbau:  'wort-id': { feld: 'Wert' }
 *
 * Gefüllt von `werkzeuge/antworten-uebernehmen.mjs` aus dem, was Elias im
 * Wartungsfragen-Artefakt beantwortet hat. ⛔ Nicht von Hand raten.
 */

const FELD_ERGAENZUNGEN = {
  '0e23a52d-e2f5-4a57-9082-58eb9f362d88': { root: 'ء ي ض', type: 'adverb' },
  '36e01b96-9367-4f09-acaf-31a82bdcf061': { gender: 'masculine', pl: 'مُهَنْدِسُونَ', root: 'ه ن د س', sg: 'مُهَنْدِسٌ', type: 'noun' },
  '45802': { pl: 'مِيَاه / أَمْوَاه / أَمْوَاء' },
  '45841': { pl: 'مَكَاوٍ' },
  '45851': { pl: 'قَهَوَات / قَهَاوٍ' },
  '45902': { pl: 'فِتْيَةٌ / فِتْيَانٌ' },
  '45908': { pl: 'مَدَارِسُ مُتَوَسِّطَةٌ' },
  '46058': { de: 'enden / aufhören (mit) / fertig werden (mit)' },
  '48402': { type: 'noun' },
  '49367': { imperative: 'آنِسْ' },
  '49503': { imperative: 'اِئْنَسْ' },
  '50297': { gender: 'feminine' },
  '50298': { gender: 'feminine' },
  '50299': { gender: 'feminine' },
  '50300': { gender: 'feminine' },
  '50301': { gender: 'feminine' },
  '50302': { gender: 'feminine' },
  '50303': { gender: 'feminine' },
  '50304': { gender: 'feminine' },
  '59e30a8a-e400-4380-8adf-89e811852a1d': { gender: 'masculine', pl: 'لُحُوم / لِحَام / لِحْمَان / لُحْمَان / أَلْحُم', root: 'ل ح م', sg: 'لَحْمٌ', type: 'noun' },
  '65699a81-0913-4e3c-9d5d-fa750d972779': { root: 'س م و' },
  'a540cdfa-cbaf-4d63-8250-b0b664d3b2b9': { gender: 'masculine', pl: 'أَصْفَار', root: 'ص ف ر', sg: 'صِفْرٌ', type: 'noun' },
  'd3cca272-90df-4963-a3dd-2653d009a77d': { gender: 'masculine', root: 'ث ن ي', type: 'noun' },
  'p_1787183484954': { femSg: 'مَكْسُورَة', root: 'ك س ر', type: 'adjective' },
  'p_1787184718572': { type: 'particle' },
  'p_1787185012359': { gender: 'masculine', pl: 'سَادَةٌ', root: 'س و د', sg: 'سَيِّدٌ', type: 'noun' },
  'p_1787185031977': { gender: 'feminine', pl: 'سَيِّدَات', root: 'س و د', sg: 'سَيِّدَةٌ', type: 'noun' },
  'p_1787185309933': { type: 'particle' },
  'p_1787185328882': { type: 'particle' },
  'p_1787188396011': { root: 'ب ع د', type: 'noun' },
  'p_1787189022107': { root: 'ك ي ف', type: 'particle' },
  'p_1787189076593': { gender: 'masculine', root: 'ح و ل', type: 'noun' },
  'p_1787189287368': { root: 'ء م م', type: 'noun' },
  'p_1787189488747': { type: 'particle' },
  'p_1787189845886': { imperative: 'اُخْرُجْ', masdar: 'خُرُوجٌ', past: 'خَرَجَ', present: 'يَخْرُجُ', root: 'خ ر ج', type: 'verb' },
  'p_1787190874749': { root: 'ع ن د', type: 'noun' },
  'p_1787191371934': { root: 'ك س ل', type: 'adjective' }
};

/* ---------- Ebene 4: Wortarten, die Elias bestritten hat ----------
 *
 * ⛔⛔ WOZU: Eine Frage nach `femSg` setzt voraus, dass das Wort ein Adjektiv
 * IST. Stimmt die Wortart nicht, ist die Frage nicht schwer, sondern
 * **unbeantwortbar** — und Elias sitzt davor und überlegt, was er falsch
 * versteht.
 *
 * Am 20.08.2026 aufgefallen an `id 48402`: الْيَوْمُ („heute") steht im
 * arabicroots-Abzug als `type: "adjective"`. Es ist ein Nomen (يَوْمٌ, mit
 * Artikel adverbial gebraucht, ظَرْفُ زَمَانٍ) und hat keine weibliche Form.
 * Die Fragenseite hätte danach gefragt.
 *
 * ⭐ Die Wirkung reicht weiter als eine ausgefallene Übung: `setzeLexikon()`
 * in js/irab.js trägt `type` ins Iʿrāb-Lexikon ein — JEDER Satz mit dem Wort
 * wird danach zerlegt. Ein falsches Feld ist schädlicher als ein leeres.
 *
 * Aufbau:  'wort-id': { feld: 'was im Abzug steht' }
 *
 * Wirkung: das Wort kommt bei der nächsten Messung wieder in die Frage
 * „Welche Wortart?", obwohl das Feld gefüllt ist. Beantwortet er sie, landet
 * der neue Wert in FELD_ERGAENZUNGEN und der Zweifel ist erledigt.
 *
 * ⛔ Auch hier gilt Ebene 2: NUR was er selbst bestritten hat. Ein Verdacht
 * von mir gehört ihm vorgelegt, nicht hier eingetragen.
 *
 * ⭐ 13.10.2026 — der erste Eintrag für `pl`: Karte 45902, „junger Mann".
 * Der Abzug nennt als Mehrzahl فِتْيَانٌ, sein Buch (Madina 1, S. 68 und
 * S. 72 Nr. 12) und sein Lehrer (Folge 26) nehmen فِتْيَةٌ. Ihm am 12. und
 * 13.10.2026 vorgelegt; Elias: „das was richtig ist soll stehen".
 * Richtig sind BEIDE: der Koran hat die eine Form in 18:13 und die andere in
 * 12:62, en.wiktionary („فتى", gelesen 13.10.2026) nennt beide an erster
 * Stelle. Deshalb stehen in FELD_ERGAENZUNGEN beide, die Form seines Buchs
 * zuerst — wie beim Bruder, dessen Karte ebenfalls zwei Formen trägt.
 * ⚠️ Der Zweifel hier muss BLEIBEN: nur ein bestrittener Wert darf ein
 * gefülltes Feld ersetzen (wendeFeldErgaenzungenAn).
 */

const FELD_ZWEIFEL = {
  '45902': { pl: 'auf Elias’ Auftrag nachgeschlagen am 13.10.2026 — فَتًى (junger Mann)' },
  /* intahā ist intransitiv: „beenden“ war falsch. en.wiktionary (kaikki-Abzug, „انتهى“): „to end“, „to give up,
     to desist, to cease“, „to finish (min something)“. Elias, 01.12.2026, auf die Frage, ob die Berichtigungen
     aus Talib auch in den Vokabeltrainer sollen: „Ja, auch dort“. Die übrigen drei aus Talib trafen hier nicht
     zu (khallaṣa 48633 und barra 48075 stehen richtig, ānasa 49367 trägt eine andere Bedeutung als der Fehler). */
  '46058': { de: 'auf Elias’ Auftrag berichtigt am 1.12.2026 — اِنْتَهَى (beenden / fertig werden)' },
  '48402': { type: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — الْيَوْمُ (heute)' },
  /* ānasa, Stamm IV: im Abzug stand als Befehlsform das Verbalnomen إِينَاس. en.wiktionary (kaikki-Abzug, „آنس“,
     Stamm IV): Befehlsform آنِسْ. Elias, 01.12.2026, auf die Frage, ob ich sie berichtigen soll: „mach richtig“. */
  '49367': { imperative: 'auf Elias’ Auftrag berichtigt am 1.12.2026 — آنَسَ (Befehlsform war إِينَاس)' },
  /* anisa, Stamm I (yaʾnasu): auch hier stand das Verbalnomen أُنْس als Befehlsform. en.wiktionary (kaikki-Abzug,
     „أنس“, Stamm I, Form anisa): Befehlsform اِئْنَسْ. Elias, 01.12.2026, auf die Frage, ob auch das: „ja“. */
  '49503': { imperative: 'auf Elias’ Auftrag berichtigt am 1.12.2026 — أَنِسَ (Befehlsform war أُنْس)' },
  'p_1787183484954': { type: 'von Elias bestritten am 15.9.2026 — مَكْسُورٌ (Kaputt)' },
  'p_1787184718572': { type: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لِمَن ((für) wem/wen)' },
  'p_1787185309933': { type: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لَكَ (Für dich (M))' },
  'p_1787185328882': { type: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — لَكِ (Für dich (W))' },
  'p_1787188396011': { type: 'von Elias bestritten am 16.9.2026 — بَعْدَ ((von) nach / danach)' },
  'p_1787189022107': { type: 'von Elias bestritten am 15.9.2026 — كَيْفَ (Wie)' },
  'p_1787189488747': { type: 'auf Elias’ Auftrag nachgeschlagen am 16.9.2026 — فِيْهِ (darin / in ihm)' },
  'p_1787189845886': { type: 'von Elias bestritten am 15.9.2026 — خَرَجَ (Herausgehen/ herauskommen)' },
  'p_1787190874749': { type: 'von Elias bestritten am 16.9.2026 — عِنْدَ (Bei)' },
  'p_1787191371934': { type: 'von Elias bestritten am 15.9.2026 — كَسْلَانُ (Faul)' }
};

/* ---------- Ebene 5: berichtigte WURZELN (20.12.2026) ----------
 *
 * Elias, 20.12.2026 (Talib-Sitzung, für beide Arabisch-Apps): „jemand der arabisch kann hat mir gesagt das ka la la nicht
 * die wurzel von diesem dual wort ist. guck alle wurzeln in beiden arabisch apps durch und fix das ins richtige.“
 * Jede Wurzel aller Kartenquellen gegen fünf Quellen gehalten (Quranic Arabic Corpus, Lane, Buckwalter-Stammliste,
 * en.wiktionary, Talib); was nicht von zwei unabhängigen Quellen eindeutig getragen war, einzeln gelesen.
 * Geändert ist nur, was eine Fundstelle hat. Wo sich die Quellen widersprechen und die alte Wurzel eine davon auf ihrer
 * Seite hat, ist sie geblieben (Liste in werkzeuge/pruefe-wurzeln.mjs).
 *
 * Aufbau: 'id': [Wurzel im Abzug, richtige Wurzel, Fundstelle]. Leer = das Wort hat keine Wurzel.
 * ⛔ Ersetzt wird nur, solange im Abzug noch der ALTE Wert steht: berichtigt arabicroots ihn selbst, gilt deren Wert.
 * Reihenfolge: nach FELD_ERGAENZUNGEN, vor seinen eigenen Änderungen (wendeWortAenderungenAn) — was er eintippt, gewinnt. */
const WURZEL_FREMD = 'Name oder Lehnwort ohne arabische Wurzel — Elias, 12.10.2026: „ja wenns keine wurzel gibt dann leer lassen“';
const WURZEL_PARTIKEL = 'Partikel, Fürwort oder Zusammensetzung daraus, keine Wurzel (Quranic Arabic Corpus nennt keine)';
const WURZEL_SCHREIBUNG = 'nur Schreibung: Hamza statt bloßem Alif, wie bei den übrigen Karten — die App vergleicht Wurzeln buchstabengenau';
const WURZELN_BERICHTIGT = {
  '45773': ['م ن د ل', 'ن د ل', 'Lane ندل'],  /* مِنْدِيلٌ */
  '45838': ['ب ن ت', 'ب ن ي', 'Quranic Arabic Corpus, Lane unter بنى'],  /* بِنْتٌ */
  '45853': ['ف م', 'ف و ه', 'Lane فم verweist auf فوه, en.wiktionary'],  /* فَمٌ */
  '45876': ['ع ص ف', 'ع ص ف ر', 'Lane عصفر, en.wiktionary'],  /* عُصْفُورٌ */
  '45891': ['ا ن', 'أ و ن', 'Quranic Arabic Corpus'],  /* الآنَ */
  '45986': ['أ خ ت', 'أ خ و', 'Quranic Arabic Corpus'],  /* أُخْتٌ */
  '46000': ['ص ل ي', 'ص ل و', 'Quranic Arabic Corpus, en.wiktionary'],  /* صَلَّى */
  '46042': ['م و د', 'م ي د', 'Quranic Arabic Corpus, Lane'],  /* مَائِدَةٌ */
  '46072': ['ج د و ل', 'ج د ل', 'Lane جدل: جَدْوَلٌ, en.wiktionary'],  /* جَدْوَلٌ */
  '46084': ['م ك ن', 'ك و ن', 'Quranic Arabic Corpus, en.wiktionary'],  /* مَكَانٌ */
  '46183': ['ض ح ي', 'ض ح و', 'Lane, en.wiktionary'],  /* أُضْحِيَّةٌ */
  '46200': ['م أ ة', 'م أ ي', 'Quranic Arabic Corpus'],  /* مِائَةٌ */
  '46203': ['ج ي د', 'ج و د', 'Lane, en.wiktionary'],  /* جَيِّدٌ */
  '46277': ['س ف ر', 'س و ف', 'Lane, en.wiktionary'],  /* مَسَافَةٌ */
  '46440': ['ز و ل', 'ز ي ل', 'Quranic Arabic Corpus زالَت (يَزالُ), en.wiktionary'],  /* زَالَ */
  '46451': ['غ و ب', 'غ ي ب', 'en.wiktionary, Buckwalter-Stammliste'],  /* غَابَةٌ */
  '46491': ['ه ن ن', 'ه ن ه', 'Buckwalter-Stammliste'],  /* هُنَيْهَةٌ */
  '46496': ['ت و أ', 'ت أ م', 'Lane تأم; en.wiktionary nennt وأم'],  /* تَوْأَمَانِ */
  '46539': ['م ح ل', 'ح ل ل', 'Quranic Arabic Corpus مَحِلّ, Lane حل: مَحَلٌّ'],  /* مَحَلٌ */
  '46713': ['ر ب ب', 'ر ب و', 'Quranic Arabic Corpus رَبَّيَ, en.wiktionary'],  /* رَبَّى */
  '46770': ['ن و ل', 'ن ي ل', 'Lane, Quranic Arabic Corpus يَنالُ, en.wiktionary'],  /* نَالَ */
  '46794': ['ح ي و', 'ح ي ي', 'Quranic Arabic Corpus, Buckwalter-Stammliste'],  /* حَيَوَانٌ */
  '46820': ['ب ي أ', 'ب و أ', 'en.wiktionary'],  /* بِيئَةٌ */
  '46911': ['س و ح', 'م س ح', 'en.wiktionary'],  /* مَسَاحَةٌ */
  '46918': ['ط م ن', 'ط م أ ن', 'Quranic Arabic Corpus, en.wiktionary'],  /* اِطْمَأَنَّ */
  '46944': ['ت أ ر خ', 'أ ر خ', 'Lane ارخ: تَأْرِيخٌ, en.wiktionary'],  /* تَارِيخٌ */
  '46979': ['س ر ط ن', 'س ر ط', 'Lane, en.wiktionary'],  /* سَرَطَانٌ */
  '46982': ['ر أ ة', 'ر أ ي', 'Lane رأى: رِئَةٌ'],  /* رِئَةٌ */
  '47034': ['ف ئ ة', 'ف أ ي', 'Quranic Arabic Corpus'],  /* فِئَةٌ */
  '47035': ['ف ع ي', 'ف ع و', 'Lane, en.wiktionary'],  /* أَفْعَى */
  '47149': ['ذ ئ ب', 'ذ أ ب', 'Schreibung; Quranic Arabic Corpus ذِئْب'],  /* ذِئْبٌ */
  '47185': ['أ ل ة', 'أ و ل', 'Lane اول, en.wiktionary'],  /* آلَةٌ */
  '47222': ['ب ر ه', 'ب ر ه ن', 'Quranic Arabic Corpus, en.wiktionary'],  /* بُرْهَانٌ */
  '47310': ['ب س م', 'ب س م ل', 'Lane بسمل: بَسْمَلَ'],  /* بَسْمَلَ */
  '47367': ['ه ر و', 'ه ر و ل', 'en.wiktionary, Buckwalter-Stammliste'],  /* هَرْوَلَ */
  '47420': ['ف ؤ د', 'ف أ د', 'Quranic Arabic Corpus'],  /* فُؤَادٌ */
  '47442': ['ط م ن', 'ط م أ ن', 'en.wiktionary, Buckwalter-Stammliste'],  /* طَمْأَنَ */
  '48628': ['ع ي د', 'ع و د', 'Quranic Arabic Corpus, Lane'],  /* عِيدٌ */
  '48892': ['ر ض ي', 'ر ض و', 'Quranic Arabic Corpus'],  /* اِرْتَضَى */
  '48911': ['ق ص ي', 'ق ص و', 'Quranic Arabic Corpus, Buckwalter-Stammliste'],  /* أَقْصَى | قُصْوَى */
  '48936': ['غ ط ي', 'غ ط و', 'Quranic Arabic Corpus غِطاء, Lane, Buckwalter-Stammliste'],  /* غَطَّى */
  '48939': ['ذ ح و', 'ح ذ و', 'Lane حذو; Buchstaben waren vertauscht'],  /* أَحْذَى */
  '48962': ['ش ق ي', 'ش ق و', 'Quranic Arabic Corpus شَقِيّ, en.wiktionary'],  /* شَقَاء */
  '48975': ['ع ل ي', 'ع ل و', 'Quranic Arabic Corpus, Lane'],  /* أَعْلَى */
  '49010': ['ل ب ج', 'ب ل ج', 'Lane بلج: إِنْبَلَجَ; Buchstaben waren vertauscht'],  /* اِنْبَلَجَ */
  '49046': ['ر و ع', 'و ر ع', 'Lane ورع, en.wiktionary zu وَرَع; Buchstaben waren vertauscht'],  /* أَوْرَع */
  '49055': ['ع ر ي', 'ع و ر', 'Lane عور: عَارِيَّةٌ'],  /* عَارِيَّة */
  '49145': ['ر ض ي', 'ر ض و', 'Quranic Arabic Corpus, Lane, en.wiktionary'],  /* رَضِيَ */
  '49267': ['ك ت ت', 'ك ت ن', 'Buckwalter-Stammliste'],  /* كَتَّان */
  '49314': ['ج ض ر', 'ض ج ر', 'Lane ضجر, Buckwalter-Stammliste; Buchstaben waren vertauscht'],  /* ضَجَر */
  '49320': ['ك و ن', 'ك ي ن', 'Quranic Arabic Corpus اسْتَكانُ, Lane كين'],  /* اِسْتِكَانَة */
  '49379': ['م ن س', 'ن م س', 'Lane, Buckwalter-Stammliste; Buchstaben waren vertauscht'],  /* نَامُوس */
  '49428': ['ض و ا', 'ض و ء', 'Schreibung wie أَضَاءَ (47007)'],  /* ضَوْء */
  '49442': ['ض و ا', 'ض و ء', 'Schreibung wie أَضَاءَ (47007)'],  /* ضِيَاء */
  '49514': ['ع ل ي', 'ع ل و', 'Quranic Arabic Corpus اسْتَعْلَىٰ'],  /* اِسْتِعْلَاء */
  '49527': ['خ و ض', 'م خ ض', 'Quranic Arabic Corpus, en.wiktionary'],  /* مَخَاض */
  '49580': ['ص غ ي', 'ص غ و', 'en.wiktionary, Lane صغو'],  /* أَصْغَى */
  '49586': ['خ ط ي', 'خ ط و', 'Lane خطو, Quranic Arabic Corpus خُطُوَة'],  /* مُتَخَطٍّ */
  '49589': ['ل ق ص', 'ل ص ق', 'en.wiktionary, Lane لصق; Buchstaben waren vertauscht'],  /* اِلْتَصَقَ */
  '49602': ['س ي غ', 'س و غ', 'Lane سوغ, Buckwalter-Stammliste'],  /* أَسَاغَ */
  '49618': ['ح ل ي', 'ح ل و', 'Lane, en.wiktionary'],  /* أَحْلَى */
  '49642': ['ا و ن', 'أ و ن', 'Quranic Arabic Corpus zu الآن'],  /* أَوَان */
  '49713': ['م ن و', 'م ن ي', 'en.wiktionary'],  /* أُمْنِيَة */
  '49722': ['س ج ي', 'س ج و', 'Lane سجو, Buckwalter-Stammliste'],  /* مُسَجًّى */
  '49727': ['ذ و', 'ذ و ت', 'Buckwalter-Stammliste, en.wiktionary'],  /* ذَاتِيّ */
  '49762': ['ه و م', 'ه ي م', 'Quranic Arabic Corpus يَهِيمُ, Buckwalter-Stammliste'],  /* هَائِم */
  '50193': ['ض ح ي', 'ض ح و', 'wie 46183'],  /* أُضْحِيَةٌ */
  '50227': ['س خ ي', 'س خ و', 'en.wiktionary, Buckwalter-Stammliste'],  /* سَخِيٌّ */
  '50331': ['ص ب ي', 'ص ب و', 'Quranic Arabic Corpus, en.wiktionary'],  /* صَبِيٌّ */
  'madina1-l6-ucht': ['أ خ ت', 'أ خ و', 'Quranic Arabic Corpus'],  /* أُخْتٌ */
  /* ohne Wurzel: Namen und Lehnwörter */
  '45813': ['ف ل ب', '', WURZEL_FREMD],  /* الْفِلِيبِّينُ */
  '45814': ['ي ب ن', '', WURZEL_FREMD],  /* الْيَابَانُ */
  '45815': ['ص ي ن', '', WURZEL_FREMD],  /* الصِّينُ */
  '45849': ['ش ا ي', '', WURZEL_FREMD],  /* شَايٌ */
  '45868': ['أ م ر', '', WURZEL_FREMD],  /* أَمْرِيكَا */
  '45870': ['أ ل م', '', WURZEL_FREMD],  /* أَلْمَانِيَا */
  '45871': ['ا ن ج', '', WURZEL_FREMD],  /* إِنْجِلْتَرَا */
  '45873': ['س و س', '', WURZEL_FREMD],  /* سُوِيسْرَا */
  '45883': ['ا ن ج', '', WURZEL_FREMD],  /* إِنْجِلِيزِيَّةٌ */
  '45894': ['ك و ت', '', WURZEL_FREMD],  /* الْكُوَيْتُ */
  '45898': ['د و ن', '', WURZEL_FREMD],  /* إِنْدُونِيسِيَا */
  '46032': ['ت ل ف ز', '', WURZEL_FREMD],  /* تِلْفَازٌ */
  '45907': ['س و ر', '', WURZEL_FREMD],  /* سُورِيَا */
  '45911': ['م ل ز', '', WURZEL_FREMD],  /* مَالِيزِيَا */
  '45918': ['أ س ت ذ', '', WURZEL_FREMD],  /* أُسْتَاذَةٌ */
  '46119': ['أ س ت ذ', '', WURZEL_FREMD],  /* أُسْتَاذٌ */
  '45927': ['ي و ن', '', WURZEL_FREMD],  /* اليُونَانُ */
  '45946': ['أ و ر', '', WURZEL_FREMD],  /* أُورُوبَّا */
  '45947': ['ي و غ', '', WURZEL_FREMD],  /* يُوغُوسْلَافِيَا */
  '45957': ['أ س ي', '', WURZEL_FREMD],  /* آسِيَا */
  '45964': ['ب غ د', '', WURZEL_FREMD],  /* بَغْدَادُ */
  '45969': ['س ط ن', '', WURZEL_FREMD],  /* إِسْطَنْبُولُ */
  '45970': ['و ش ن', '', WURZEL_FREMD],  /* وَاشِنْطُنُ */
  '47069': ['أ ن د ل س', '', WURZEL_FREMD],  /* الأَنْدَلُس */
  '46198': ['ر و ب', '', WURZEL_FREMD],  /* رُوبِيَّةٌ */
  '46247': ['ب ر ت ق', '', WURZEL_FREMD],  /* بُرْتُقَالٌ */
  '45966': ['ف ن ج', '', WURZEL_FREMD],  /* فِنْجَانٌ */
  '46635': ['م ل ي', '', WURZEL_FREMD],  /* مِلْيُونٌ */
  '46636': ['م ل ي', '', WURZEL_FREMD],  /* مِلْيَارٌ */
  '47021': ['ف ت ر', '', WURZEL_FREMD],  /* فَاتُورَةٌ */
  '49384': ['ت ب ع', '', WURZEL_FREMD],  /* تَبْغٌ */
  /* ohne Wurzel: Partikeln */
  '45808': ['م ن', '', WURZEL_PARTIKEL],  /* مِنْ */
  '45809': ['ا ل ى', '', WURZEL_PARTIKEL],  /* إِلَى */
  '45810': ['ا ي ن', '', WURZEL_PARTIKEL],  /* أَيْنَ */
  '45811': ['ع ل و', '', WURZEL_PARTIKEL],  /* عَلَى */
  '45812': ['ف ي', '', WURZEL_PARTIKEL],  /* فِي */
  '45834': ['ه ن ا', '', WURZEL_PARTIKEL],  /* هُنَا */
  '45836': ['ه ن ك', '', WURZEL_PARTIKEL],  /* هُنَاكَ */
  '45888': ['ل م ذ', '', WURZEL_PARTIKEL],  /* لِمَاذَا */
  '46228': ['ف ق ط', '', WURZEL_PARTIKEL],  /* فَقَطْ */
  '47225': ['ت ي ن', '', WURZEL_PARTIKEL],  /* تَانِكَ */
  '47278': ['ث م م', '', WURZEL_PARTIKEL],  /* ثَمَّ */
  '48486': ['إ ي ي', '', WURZEL_PARTIKEL],  /* إِيَّاكَ وَ */
  '48514': ['م و', '', WURZEL_PARTIKEL],  /* مَا الكَافَّةُ */
  '48549': ['ل ي ت', '', WURZEL_PARTIKEL],  /* لَيْتَ */
  '49400': ['ا ل و', '', WURZEL_PARTIKEL],  /* أَلَا */
  '48518': ['ذ و ي', '', WURZEL_PARTIKEL],  /* ذُو */
  /* nur die Schreibung */
  '0e23a52d-e2f5-4a57-9082-58eb9f362d88': ['ء ي ض', 'أ ي ض', WURZEL_SCHREIBUNG],  /* أَيْضاً */
  '49185': ['و ب ا', 'و ب أ', WURZEL_SCHREIBUNG],  /* وَبَاءٌ */
  '49056': ['ا س و', 'أ س و', WURZEL_SCHREIBUNG],  /* أُسْوَةٌ */
  '49249': ['ا و ل', 'أ و ل', WURZEL_SCHREIBUNG],  /* أَوْلِيَّة */
  '49304': ['س ا ر', 'س أ ر', WURZEL_SCHREIBUNG],  /* سَائِر */
  '49548': ['ا س و', 'أ س و', WURZEL_SCHREIBUNG],  /* وَاسَى */
  '49112': ['م ل ا', 'م ل أ', WURZEL_SCHREIBUNG],  /* مُلَاءَة */
  '49459': ['ا ص ل', 'أ ص ل', WURZEL_SCHREIBUNG],  /* اِسْتَأْصَلَ */
  '49109': ['ج ر ا', 'ج ر أ', WURZEL_SCHREIBUNG],  /* اِجْتَرَأَ */
  '49096': ['ر ا س', 'ر أ س', WURZEL_SCHREIBUNG],  /* رِئَاسَة */
  '49375': ['ك ف ا', 'ك ف أ', WURZEL_SCHREIBUNG],  /* كَفَاءَة */
  '48897': ['ا م ن', 'أ م ن', WURZEL_SCHREIBUNG],  /* مُؤْتَمَن */
  '48950': ['ب و ا', 'ب و أ', WURZEL_SCHREIBUNG],  /* بَاءَ */
  '49503': ['ا ن س', 'أ ن س', WURZEL_SCHREIBUNG],  /* أَنِسَ */
  '49724': ['ه ز ا', 'ه ز أ', WURZEL_SCHREIBUNG],  /* اِسْتَهْزَأَ */
  '49290': ['ا س و', 'أ س و', WURZEL_SCHREIBUNG],  /* أَسًى */
  '49268': ['ر ا س', 'ر أ س', WURZEL_SCHREIBUNG],  /* رَأْسْمَالِيّ */
  '49241': ['ن ا ي', 'ن أ ي', WURZEL_SCHREIBUNG],  /* نَأَى */
  '49668': ['ب ر ا', 'ب ر أ', WURZEL_SCHREIBUNG],  /* أَبْرَأَ */
  '49325': ['ك ف ا', 'ك ف أ', WURZEL_SCHREIBUNG],  /* اِنْكَفَأَ */
  '49119': ['ج ر ا', 'ج ر أ', WURZEL_SCHREIBUNG],  /* جَرَأَ */
  '49344': ['ا ب ط', 'أ ب ط', WURZEL_SCHREIBUNG],  /* اِبْط */
  '49360': ['ا و ي', 'أ و ي', WURZEL_SCHREIBUNG],  /* أَوَى */
  '49708': ['ر ز ا', 'ر ز أ', WURZEL_SCHREIBUNG],  /* رُزْء */
  '49367': ['ا ن س', 'أ ن س', WURZEL_SCHREIBUNG],  /* آنَسَ */
  '49624': ['ز ا ر', 'ز أ ر', WURZEL_SCHREIBUNG],  /* زَئِير */
  '49048': ['ا س و', 'أ س و', WURZEL_SCHREIBUNG],  /* تَأَسَّى */
  '49141': ['ب ر ا', 'ب ر أ', WURZEL_SCHREIBUNG],  /* بَرِيء */
  '49710': ['ل ا ل ا', 'ل أ ل أ', WURZEL_SCHREIBUNG],  /* لَاْلَأَ */
  '49485': ['ن ا ي', 'ن أ ي', WURZEL_SCHREIBUNG],  /* أَنْأَى */
  '49026': ['ش ر ا ب', 'ش ر أ ب', WURZEL_SCHREIBUNG],  /* اِشْرَأَبَّ */
  '49453': ['س ا ل', 'س أ ل', WURZEL_SCHREIBUNG],  /* مُتَسَائِل */
  '48938': ['ا ص ل', 'أ ص ل', WURZEL_SCHREIBUNG],  /* أَصِيلَة */
  '49243': ['ع ب ا', 'ع ب أ', WURZEL_SCHREIBUNG],  /* عِبْء */
  '49307': ['ا ف ف', 'أ ف ف', WURZEL_SCHREIBUNG],  /* تَأَفُّف */
  '49254': ['ا ن ق', 'أ ن ق', WURZEL_SCHREIBUNG],  /* أَنِيق */
  '49197': ['ا ه ل', 'أ ه ل', WURZEL_SCHREIBUNG],  /* مُؤَهَّل */
  '49078': ['ا ل ق', 'أ ل ق', WURZEL_SCHREIBUNG],  /* تَأَلَّقَ */
  '49659': ['ف ج ا', 'ف ج أ', WURZEL_SCHREIBUNG],  /* مُفَاجَأَة */
  '49431': ['ا ث ر', 'أ ث ر', WURZEL_SCHREIBUNG],  /* أَثِير */
  '49672': ['ا ك د', 'أ ك د', WURZEL_SCHREIBUNG],  /* مُتَأَكِّد */
  '49050': ['ق ي ا', 'ق ي أ', WURZEL_SCHREIBUNG],  /* تَقَيُّؤ */
  '48978': ['ا ش ر', 'أ ش ر', WURZEL_SCHREIBUNG],  /* مُؤَشِّر */
  '49697': ['ا ط ر', 'أ ط ر', WURZEL_SCHREIBUNG],  /* إِطَار */
  '49216': ['ن ش ا', 'ن ش أ', WURZEL_SCHREIBUNG],  /* مُنْشَآت */
  '49202': ['ا ث ث', 'أ ث ث', WURZEL_SCHREIBUNG],  /* أَثَاث */
  '49088': ['ر ا ي', 'ر أ ي', WURZEL_SCHREIBUNG],  /* رَايَة */
  '48937': ['ا ل م', 'أ ل م', WURZEL_SCHREIBUNG],  /* تَأَلَّمَ */
  '49420': ['م ا ن', 'م أ ن', WURZEL_SCHREIBUNG],  /* مَؤُونَة */
  '49464': ['ج ز ا', 'ج ز أ', WURZEL_SCHREIBUNG],  /* اِجْتَزَأَ */
  '50176': ['ا م ر', 'أ م ر', WURZEL_SCHREIBUNG],  /* اِسْتِمَارَةٌ */
  '50188': ['ا خ ر', 'أ خ ر', WURZEL_SCHREIBUNG],  /* تَأْخِيرٌ */
  '50207': ['ه ي ا', 'ه ي أ', WURZEL_SCHREIBUNG],  /* تَهْيِئَةٌ */
  '50226': ['ج ر ا', 'ج ر أ', WURZEL_SCHREIBUNG],  /* جَرِيءٌ */
  '50231': ['ا ب ي', 'أ ب ي', WURZEL_SCHREIBUNG],  /* أَبِيٌّ */
  '50232': ['ا م ن', 'أ م ن', WURZEL_SCHREIBUNG],  /* أَمَانَةٌ */
  '50247': ['ل ج ا', 'ل ج أ', WURZEL_SCHREIBUNG],  /* مَلْجَأٌ */
  'p_1787189287368': ['ء م م', 'أ م م', WURZEL_SCHREIBUNG],  /* أَمَامَ */
};

/* ---------- Prüffunktion ---------- */

/**
 * Ist ein leeres Feld an diesem Wort erklärt?
 * @param {object} w      das Wort
 * @param {string} feld   Feldname, z. B. 'root'
 * @param {string} quelle 'madina-1' | 'eigene' | 'fachbegriffe' | …
 * @returns {string|null} der Grund, oder null wenn es eine echte Lücke ist
 */
function feldAusnahme(w, feld, quelle){
  const id = String(w && w.id || '');
  if (FELD_AUSNAHMEN[id] && FELD_AUSNAHMEN[id][feld]) return FELD_AUSNAHMEN[id][feld];
  if (feld === 'root' && WURZELN_BERICHTIGT[id] && !WURZELN_BERICHTIGT[id][1]) return WURZELN_BERICHTIGT[id][2];

  const r = FELD_REGELN[feld];
  if (!r) return null;
  /* ⭐ Ein eigener Grund je Quelle, wo die Sache eine andere ist (23.10.2026,
     die Kalenderkarten): sonst stuende bei „Ramadan (9. Monat)" der Grund der
     Fachbegriffe — „Metasprache". */
  if (r.quellen && r.quellen.includes(quelle)) return (r.quellenGrund && r.quellenGrund[quelle]) || r.grund;
  if (r.typen && r.typen.includes(String(w && w.type || ''))) return r.grund;
  /* ⭐ Wortgruppen (07.09.2026). Erkannt am Leerzeichen im arabischen Text —
     das ist die Sache selbst, nicht ein Namensmuster: was aus zwei Wörtern
     besteht, hat keine EIGENE Wurzel. ⚠️ NFC und trim, weil ein Wort mit
     schließendem Leerzeichen sonst als Gruppe gälte. */
  if (r.wortgruppe && /\s/.test(String(w && w.ar || '').normalize('NFC').trim())) return r.grund;
  return null;
}

/* ⛔ `other` und `vocab` sind bei `type` KEINE Angabe, auch wenn das Feld
   gefüllt ist: auf der Karte wird daraus „Wort", und Kategorie, Statistik und
   Übung 8 fallen genauso aus wie bei einem leeren Feld. Genau daran wäre die
   Nachtragung sonst wirkungslos geblieben — seine 11 eigenen Vokabeln stehen
   alle auf `other`, und eine Prüfung auf „leer" hätte sie nie ersetzt.
   [[kennzeichen_mit_zwei_ursachen]] */
function feldGiltAlsLeer(feld, wert){
  if (wert === undefined || wert === null || String(wert).trim() === '') return true;
  return feld === 'type' && (wert === 'other' || wert === 'vocab');
}

/**
 * Hat Elias die Wortart dieses Wortes bestritten?
 * ⭐ Ein bestrittener `type` zählt wie ein leerer: das Wort kommt wieder in
 * die Frage „Welche Wortart?". Sonst bliebe der falsche Wert für immer stehen,
 * weil das Feld ja gefüllt IST. [[kennzeichen_mit_zwei_ursachen]]
 * @param {object} w   das Wort
 * @param {string} feld  Feldname
 * @returns {boolean}
 */
function feldBestritten(w, feld){
  const id = String(w && w.id || '');
  return !!(FELD_ZWEIFEL[id] && FELD_ZWEIFEL[id][feld]);
}

/**
 * Die nachgetragenen Werte auf den Bestand legen.
 * ⛔ Nur wo das Feld leer ist (siehe feldGiltAlsLeer) — ein vorhandener Wert
 * aus dem Abzug hat Vorrang, sonst überschriebe eine alte Nachtragung eine
 * spätere Korrektur des Verlags, ohne dass es auffällt.
 * @param {Array} liste  VOCAB_DATA oder eine Buchliste
 * @returns {number} wie viele Felder gesetzt wurden
 */
function wendeFeldErgaenzungenAn(liste){
  if (!Array.isArray(liste)) return 0;
  let n = 0;
  for (const w of liste){
    const e = FELD_ERGAENZUNGEN[String(w && w.id)];
    if (e) for (const f of Object.keys(e)){
      /* ⛔⛔ LEER **ODER BESTRITTEN** — bis zum 20.08.2026 stand hier nur die
         erste Haelfte, und damit war Ebene 4 wirkungslos.

         feldBestritten() traegt seit dem Vortag den Kommentar „Ein bestrittener
         `type` zaehlt wie ein leerer" — das war die ABSICHT. Die Wirkung fehlte:
         die Funktion wurde in js/ nirgends aufgerufen (gemessen: 0 Treffer
         ausser in dieser Datei und in werkzeuge/vorrat.mjs).

         Was das hiess: Elias sagt „die Wortart stimmt nicht", beantwortet die
         Frage neu, antworten-uebernehmen.mjs traegt den Wert in
         FELD_ERGAENZUNGEN — und die App liess ihn liegen, weil das Feld ja
         GEFUELLT war. Der falsche Wert blieb fuer immer stehen.

         ⭐ Betroffen war genau der Fall, fuer den Ebene 4 gebaut wurde:
         id 48402, الْيَوْمُ, steht im Abzug als type:"adjective" und ist ein
         Nomen. `adjective` gilt nicht als leer.
         [[kommentar_beschreibt_absicht_markup_wirkung]]
         [[erfolgsmeldung_ohne_wirkung]] */
      if (feldGiltAlsLeer(f, w[f]) || feldBestritten(w, f)){ w[f] = e[f]; n++; }
    }
    if (w && w.root){ const r = berichtigteWurzel(w.id, w.root); if (r !== w.root){ w.root = r; n++; } }
  }
  return n;
}

/** Die berichtigte Wurzel einer Karte (WURZELN_BERICHTIGT); ohne Eintrag die eigene. Auch für Werkzeuge, die den Abzug lesen. */
function berichtigteWurzel(id, root){
  const b = WURZELN_BERICHTIGT[String(id)];
  return (b && String(root || '').trim() === b[0]) ? b[1] : root;
}

if (typeof window !== 'undefined'){
  window.WURZELN_BERICHTIGT = WURZELN_BERICHTIGT;
  window.berichtigteWurzel = berichtigteWurzel;
  window.FELD_REGELN = FELD_REGELN;
  window.FELD_AUSNAHMEN = FELD_AUSNAHMEN;
  window.FELD_ERGAENZUNGEN = FELD_ERGAENZUNGEN;
  window.FELD_ZWEIFEL = FELD_ZWEIFEL;
  window.feldBestritten = feldBestritten;
  window.feldAusnahme = feldAusnahme;
  window.wendeFeldErgaenzungenAn = wendeFeldErgaenzungenAn;
  window.feldGiltAlsLeer = feldGiltAlsLeer;
}
if (typeof module !== 'undefined' && module.exports){
  module.exports = { WURZELN_BERICHTIGT, berichtigteWurzel, FELD_REGELN, FELD_AUSNAHMEN, FELD_ERGAENZUNGEN, FELD_ZWEIFEL,
    feldAusnahme, wendeFeldErgaenzungenAn, feldGiltAlsLeer, feldBestritten };
}
