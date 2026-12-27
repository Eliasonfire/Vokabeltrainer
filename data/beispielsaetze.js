/* data/beispielsaetze.js -- geschriebene Beispielsaetze je Vokabel
 * ================================================================
 *
 * WOZU
 *
 * Elias am 19.08.2026: „warum gibts hier keinen beispielsatz? normalerweise
 * sollte jede vokabel mit einem beispielsatz kommen aus den kapiteln." Und auf
 * die Rueckfrage, wer sie schreibt: „die sollst du auch eigentlich bauen aber
 * da muss drauf geachtet werden, dass es natürlich dann auch die richtige
 * grammatik hat."
 *
 * Gemessen an dem Tag: von 4.446 Woertern hatten 171 einen Satz — alle aus
 * madina-1 Kapitel 1 bis 9. Ab Kapitel 10 kam nichts mehr.
 *
 * ⛔ WARUM NICHT IN vocab-data.js UND NICHT IN lehrbuch-saetze.js
 *
 * vocab-data.js ist ein Spiegel der arabicroots-Datenbank und wird neu
 * erzeugt, sobald Kapitel dazukommen — eingetragene Saetze waeren jedes Mal
 * weg. lehrbuch-saetze.js ist etwas anderes: dort steht ausdruecklich nur,
 * was IM LEHRWERK steht, jeder Satz mit seiner Buchseite. Ein geschriebener
 * Satz dort drin wuerde die Herkunft verwischen, und genau die ist der Wert
 * jener Datei.
 *
 * Deshalb eine dritte Datei. Was hier steht, ist VERFASST, nicht abgeschrieben
 * — und das bleibt nachpruefbar getrennt.
 *
 * ⭐⭐ DIE BEDINGUNG IST DIE KORREKTHEIT, NICHT DIE HERKUNFT
 *
 * Elias am 29.07.2026 zu genau dieser Frage: „solange deine Sätze richtig sind
 * und alle Regeln der arabischen Sprache folgen ist dem nichts auszusetzen."
 * Das ist die Freigabe — und zugleich die ganze Anforderung.
 *
 * ⛔ DREI REGELN FUER JEDEN NEUEN SATZ
 *
 * 1. NUR WOERTER, DIE ER HAT. Jedes Wort im Satz muss aus einem
 *    freigeschalteten Kapitel stammen (heute madina-1 Kapitel 1-11) oder aus
 *    seinem eigenen Bestand. Ein Satz, der mit Unbekanntem erklaert, erklaert
 *    nichts. Pruefen mit `node werkzeuge/vorrat.mjs`, das den Freischaltstand
 *    aus js/kern.js liest.
 * 2. VOLLSTAENDIG VOKALISIERT, mit korrekten Kasusendungen. Der Satz wird im
 *    Satz-Modus zerlegt und vom I'rab-Erklaerer analysiert — eine falsche
 *    Endung wird dort zur falschen Lehre.
 * 3. NUR BAUFORMEN, DIE ER KENNT. Nominalsatz, Idafa, Nomen mit Adjektiv,
 *    Praeposition mit Genitiv, einfacher Verbalsatz. Kein Passiv, keine
 *    Nebensaetze, keine Formen aus spaeteren Kapiteln.
 *
 * ⚠️ Der Satz soll moeglichst die REGEL zeigen, die zum Wort passt. زَوْجَةُ
 * التَّاجِرِ ist deshalb eine Idafa: das Wort steht in einer Konstruktion, die
 * Elias gerade lernt, statt in einem beliebigen Satz.
 *
 * AUFBAU
 *
 *   BEISPIELSAETZE[<id>] = { sentAr: '...', sentDe: '...' }
 *
 * Angewandt wird das in js/buecher.js, gleich nach dem Einhaengen eines Buchs
 * — und NUR dort, wo noch kein Satz steht. Vorhandenes gewinnt.
 */

const BEISPIELSAETZE = {
  /* نَصْرَانِيٌّ — Christ (23.10.2026)
     Nominalsatz: huwa als Subjekt, das Wort als Prädikat. Beide Wörter stehen so auf seinen Karten (50157, 46913). */
  '46913': {
    sentAr: 'هُوَ نَصْرَانِيٌّ.',
    sentDe: 'Er ist Christ.'
  },

  /* يَوْمُ الثُّلَاثَاءِ — Dienstag (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  '47254': {
    sentAr: 'الْيَوْمُ يَوْمُ الثُّلَاثَاءِ.',
    sentDe: 'Heute ist Dienstag.'
  },

  /* يَوْمُ الْأَحَدِ — Sonntag (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  'kal-sonntag': {
    sentAr: 'الْيَوْمُ يَوْمُ الْأَحَدِ.',
    sentDe: 'Heute ist Sonntag.'
  },

  /* يَوْمُ الِاثْنَيْنِ — Montag (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  'kal-montag': {
    sentAr: 'الْيَوْمُ يَوْمُ الِاثْنَيْنِ.',
    sentDe: 'Heute ist Montag.'
  },

  /* يَوْمُ الْأَرْبَعَاءِ — Mittwoch (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  'kal-mittwoch': {
    sentAr: 'الْيَوْمُ يَوْمُ الْأَرْبَعَاءِ.',
    sentDe: 'Heute ist Mittwoch.'
  },

  /* يَوْمُ الْخَمِيسِ — Donnerstag (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  'kal-donnerstag': {
    sentAr: 'الْيَوْمُ يَوْمُ الْخَمِيسِ.',
    sentDe: 'Heute ist Donnerstag.'
  },

  /* يَوْمُ الْجُمُعَةِ — Freitag (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  'kal-freitag': {
    sentAr: 'الْيَوْمُ يَوْمُ الْجُمُعَةِ.',
    sentDe: 'Heute ist Freitag.'
  },

  /* يَوْمُ السَّبْتِ — Samstag (23.10.2026)
     Nominalsatz: al-yawm (seine Karte 48402) als Subjekt, der Wochentag als Prädikat (Genitivverbindung mit yawm). */
  'kal-samstag': {
    sentAr: 'الْيَوْمُ يَوْمُ السَّبْتِ.',
    sentDe: 'Heute ist Samstag.'
  },

  /* مُحَرَّمٌ — Muharram (1. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-muharram': {
    sentAr: 'مُحَرَّمٌ بَعْدَ ذِي الْحِجَّةِ.',
    sentDe: 'Muharram kommt nach Dhul-Hijja.'
  },

  /* صَفَرٌ — Safar (2. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-safar': {
    sentAr: 'صَفَرٌ بَعْدَ مُحَرَّمٍ.',
    sentDe: 'Safar kommt nach Muharram.'
  },

  /* رَبِيعٌ الْأَوَّلُ — Rabi al-Awwal (3. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-rabi1': {
    sentAr: 'رَبِيعٌ الْأَوَّلُ بَعْدَ صَفَرٍ.',
    sentDe: 'Rabi al-Awwal kommt nach Safar.'
  },

  /* رَبِيعٌ الْآخِرُ — Rabi al-Akhir (4. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-rabi2': {
    sentAr: 'رَبِيعٌ الْآخِرُ بَعْدَ رَبِيعٍ الْأَوَّلِ.',
    sentDe: 'Rabi al-Akhir kommt nach Rabi al-Awwal.'
  },

  /* جُمَادَى الْأُولَى — Jumada al-Ula (5. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-jumada1': {
    sentAr: 'جُمَادَى الْأُولَى بَعْدَ رَبِيعٍ الْآخِرِ.',
    sentDe: 'Jumada al-Ula kommt nach Rabi al-Akhir.'
  },

  /* جُمَادَى الْآخِرَةُ — Jumada al-Akhira (6. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-jumada2': {
    sentAr: 'جُمَادَى الْآخِرَةُ بَعْدَ جُمَادَى الْأُولَى.',
    sentDe: 'Jumada al-Akhira kommt nach Jumada al-Ula.'
  },

  /* شَعْبَانُ — Shaban (8. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-shaban': {
    sentAr: 'شَعْبَانُ بَعْدَ رَجَبٍ.',
    sentDe: 'Shaban kommt nach Rajab.'
  },

  /* رَمَضَانُ — Ramadan (9. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-ramadan': {
    sentAr: 'رَمَضَانُ بَعْدَ شَعْبَانَ.',
    sentDe: 'Ramadan kommt nach Shaban.'
  },

  /* شَوَّالٌ — Shawwal (10. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-shawwal': {
    sentAr: 'شَوَّالٌ بَعْدَ رَمَضَانَ.',
    sentDe: 'Shawwal kommt nach Ramadan.'
  },

  /* ذُو الْقَعْدَةِ — Dhul-Qada (11. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-dhulqada': {
    sentAr: 'ذُو الْقَعْدَةِ بَعْدَ شَوَّالٍ.',
    sentDe: 'Dhul-Qada kommt nach Shawwal.'
  },

  /* ذُو الْحِجَّةِ — Dhul-Hijja (12. Monat) (23.10.2026)
     Nominalsatz: der Monatsname als Subjekt, baʿda mit dem Monat davor im Genitiv (Form aus der enwikt-Beugungstabelle). Lehrt die Reihenfolge, die Elias wissen will („welcher im jahr dieser monat ist“). */
  'kal-dhulhijja': {
    sentAr: 'ذُو الْحِجَّةِ بَعْدَ ذِي الْقَعْدَةِ.',
    sentDe: 'Dhul-Hijja kommt nach Dhul-Qada.'
  },

  /* Islamische Wörter (18.11.2026, data/kalender.js) — kurze Nominalsätze. Ohne Satz bleiben
     Hölle, Zakat und Tag des Gerichts: mit seinen Wörtern ging kein Satz, der nicht gestellt wäre. */
  'isl-islam':    { sentAr: 'أَنَا مُسْلِمٌ وَدِينِي الْإِسْلَامُ.', sentDe: 'Ich bin Muslim, und meine Religion ist der Islam.' },
  'isl-muslima':  { sentAr: 'هِيَ مُسْلِمَةٌ.', sentDe: 'Sie ist Muslimin.' },
  'isl-quran':    { sentAr: 'الْقُرْآنُ عَلَى الْمَكْتَبِ.', sentDe: 'Der Koran liegt auf dem Schreibtisch.' },
  'isl-allah':    { sentAr: 'بِسْمِ اللَّهِ.', sentDe: 'Im Namen Allahs.' },
  'isl-iman':     { sentAr: 'الْإِيمَانُ فِي الْقَلْبِ.', sentDe: 'Der Glaube ist im Herzen.' },
  'isl-salah':    { sentAr: 'الصَّلَاةُ فِي الْمَسْجِدِ.', sentDe: 'Das Gebet ist in der Moschee.' },
  'isl-wudu':     { sentAr: 'الْوُضُوءُ قَبْلَ الصَّلَاةِ.', sentDe: 'Die Waschung kommt vor dem Gebet.' },
  'isl-siyam':    { sentAr: 'الصِّيَامُ فِي رَمَضَانَ.', sentDe: 'Das Fasten ist im Ramadan.' },
  'isl-eid-fitr': { sentAr: 'عِيدُ الْفِطْرِ بَعْدَ رَمَضَانَ.', sentDe: 'Das Fest des Fastenbrechens ist nach dem Ramadan.' },
  'isl-eid-adha': { sentAr: 'عِيدُ الْأَضْحَى فِي ذِي الْحِجَّةِ.', sentDe: 'Das Opferfest ist im Dhul-Hijja.' },
  'isl-hajj':     { sentAr: 'الْحَجُّ فِي ذِي الْحِجَّةِ.', sentDe: 'Der Hadsch ist im Dhul-Hijja.' },
  'isl-iftar':    { sentAr: 'الْإِفْطَارُ فِي الْمَسَاءِ.', sentDe: 'Das Iftar ist am Abend.' },
  'isl-suhur':    { sentAr: 'السَّحُورُ قَبْلَ الصَّبَاحِ.', sentDe: 'Das Suhur ist vor dem Morgen.' },
  'isl-halal':    { sentAr: 'هَذَا اللَّحْمُ حَلَالٌ.', sentDe: 'Dieses Fleisch ist halal.' },
  'isl-haram':    { sentAr: 'هَذَا حَرَامٌ.', sentDe: 'Das ist haram.' },
  'isl-adhan':    { sentAr: 'الْأَذَانُ مِنَ الْمَسْجِدِ.', sentDe: 'Der Gebetsruf kommt aus der Moschee.' },
  'isl-mumin':    { sentAr: 'أَبِي مُؤْمِنٌ.', sentDe: 'Mein Vater ist ein Gläubiger.' },
  'isl-subha':    { sentAr: 'السُّبْحَةُ عَلَى الْمَكْتَبِ.', sentDe: 'Die Gebetskette liegt auf dem Schreibtisch.' },
  'isl-sabr':     { sentAr: 'الصَّبْرُ جَمِيلٌ.', sentDe: 'Geduld ist schön.' },
  'isl-maghfira': { sentAr: 'الْمَغْفِرَةُ مِنَ اللَّهِ.', sentDe: 'Die Vergebung kommt von Allah.' },
  'isl-niyya':    { sentAr: 'النِّيَّةُ فِي الْقَلْبِ.', sentDe: 'Die Absicht ist im Herzen.' },
  'isl-masa':     { sentAr: 'أَنَا فِي الْبَيْتِ فِي الْمَسَاءِ.', sentDe: 'Am Abend bin ich zu Hause.' },
  /* Zweiter Schub (18.11.2026, abends): vier neue Wörter und vier freigeschaltete Buchkarten. */
  'isl-amin': { sentAr: 'بَعْدَ الدُّعَاءِ نَقُولُ: آمِينَ.', sentDe: 'Nach dem Bittgebet sagen wir: Amen.' },
  'isl-khutba': { sentAr: 'الْخُطْبَةُ فِي الْمَسْجِدِ.', sentDe: 'Die Predigt ist in der Moschee.' },
  'isl-tawba': { sentAr: 'التَّوْبَةُ إِلَى اللَّهِ.', sentDe: 'Die Umkehr ist zu Allah hin.' },
  'isl-sunna': { sentAr: 'هَذِهِ سُنَّةُ النَّبِيِّ.', sentDe: 'Das ist die Sunna des Propheten.' },
  '47991': { sentAr: 'هَذِهِ سُورَةٌ قَصِيرَةٌ.', sentDe: 'Das ist eine kurze Sure.' },
  '47658': { sentAr: 'اللَّهُ هُوَ الرَّحِيمُ.', sentDe: 'Allah ist der Barmherzige.' },
  '47718': { sentAr: 'أَفْطَرْنَا بَعْدَ الْأَذَانِ.', sentDe: 'Wir haben das Fasten nach dem Gebetsruf gebrochen.' },
  '46126': { sentAr: 'هَذَا حَدِيثٌ مَشْهُورٌ.', sentDe: 'Das ist ein bekannter Hadith.' },

  /* ضَعِيفٌ — schwach (bayna-yadayk-2, Kapitel 2, einzeln freigeschaltet)
     Nominalsatz: hādhā als Subjekt, Nomen mit Adjektiv als Prädikat. Alle drei Wörter stehen so auf seinen Karten (50160, 45764, 46549); geschrieben in der Nachtschicht vom 20.10.2026 — in seinen Büchern und Schlüsseln steht kein Satz mit dem Wort (gesucht in 608 Sätzen des Repos und in den Schlüsseln Band 2 und 3). */
  '46549': {
    sentAr: 'هَذَا رَجُلٌ ضَعِيفٌ.',
    sentDe: 'Das ist ein schwacher Mann.'
  },

  /* مَلْعَبٌ — Spielplatz / Sportplatz (madina-2, Kapitel 32, einzeln freigeschaltet)
     Nominalsatz: hādhā als Subjekt, Nomen mit Adjektiv als Prädikat. Alle drei Wörter stehen so auf seinen Karten (50160, 50339, 45798); geschrieben in der Nachtschicht vom 20.10.2026 — in seinen Büchern steht kein Satz mit dem Wort (gesucht wie bei 46549; der Schlüssel Band 3 nennt es nur in einer Wortliste). */
  '50339': {
    sentAr: 'هَذَا مَلْعَبٌ كَبِيرٌ.',
    sentDe: 'Das ist ein großer Sportplatz.'
  },

  /* شَهْرٌ — Monat (bayna-yadayk-1, Kapitel 7, einzeln freigeschaltet)
     Nominalsatz: der Monatsname als Subjekt (ohne Tanwīn, mamnūʿ min aṣ-ṣarf wie bei den Kalenderkarten), Nomen mit Adjektiv als Prädikat. Alle drei Wörter stehen so auf seinen Karten (kal-ramadan, 46070, 45882); geschrieben am 26.10.2026 auf seinen Wunsch „monat brauche ich auch als vokabel". Im Repo steht kein Satz mit dem Wort (alle Text- und Datendateien nach der Wurzel ش ه ر durchsucht: 0 Sätze). šahrun mašhūrun: dieselbe Wurzel zweimal, das hilft beim Merken. */
  '46070': {
    sentAr: 'رَمَضَانُ شَهْرٌ مَشْهُورٌ.',
    sentDe: 'Ramadan ist ein berühmter Monat.'
  },


  /* زَمِيلٌ — Kollege / Mitschüler (madina-1, Kapitel 10)
     Nominalsatz mit Nisba-Anschluss: زَمِيلِي ist durch das angehaengte ي
     bestimmt, deshalb steht das Praedikat ohne Artikel. */
  '45899': {
    sentAr: 'زَمِيلِي طَالِبٌ جَدِيدٌ فِي الْجَامِعَةِ.',
    sentDe: 'Mein Mitschüler ist ein neuer Student an der Universität.'
  },

  /* زَوْجَةٌ — Ehefrau (madina-1, Kapitel 10)
     ⭐ Bewusst eine Idafa: زَوْجَةُ traegt kein Tanwin, weil ein zweites Nomen
     folgt — genau die Regel mudaf-ohne-al-01, an der Elias gerade arbeitet.
     التَّاجِرِ steht im Genitiv als مُضَاف إِلَيْهِ. */
  '45900': {
    sentAr: 'زَوْجَةُ التَّاجِرِ فِي الْبَيْتِ.',
    sentDe: 'Die Frau des Händlers ist im Haus.'
  },

  /* طِفْلٌ — Kind (madina-1, Kapitel 10)
     Nomen mit Adjektiv: الصَّغِيرُ folgt الطِّفْلُ in Bestimmtheit, Kasus und
     Geschlecht — die Uebereinstimmung des نَعْت. */
  '45901': {
    sentAr: 'الطِّفْلُ الصَّغِيرُ فِي الْغُرْفَةِ.',
    sentDe: 'Das kleine Kind ist im Zimmer.'
  },

  /* فَتًى — junger Mann (madina-1, Kapitel 10)
     ⭐ Der Satz zeigt die Besonderheit des Wortes: mit اَلْ verschwindet das
     Tanwin und aus فَتًى wird الْفَتَى — die أَلِف مَقْصورة bleibt, das ـً
     faellt weg. Genau das ist an dieser Vokabel schwierig. */
  '45902': {
    sentAr: 'الْفَتَى طَالِبٌ فِي الْجَامِعَةِ.',
    sentDe: 'Der junge Mann ist Student an der Universität.'
  },

  /* أَحَبَّ — lieben (madina-1, Kapitel 11)
     ⭐ Das einzige Verb der fuenf, deshalb ein Verbalsatz: أَحَبَّ (Verb),
     الْوَلَدُ als Taeter im Nominativ, أُمَّهُ als Objekt im Akkusativ. Die
     Schadda auf dem بّ zieht die beiden ب der Wurzel zusammen. */
  '45903': {
    sentAr: 'أَحَبَّ الْوَلَدُ أُمَّهُ.',
    sentDe: 'Der Junge liebte seine Mutter.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 12 — VORGESCHRIEBEN (19.08.2026)

     Elias steht bei Kapitel 11. Gemessen an dem Tag: Kapitel 12 bis 15 haben
     ALLE ihre drei Eselsbruecken, aber ZUSAMMEN NULL Beispielsaetze. Hakt er
     Kapitel 12 an, kaemen die neun Woerter ohne einen einzigen Satz an — und
     damit ohne Markierung und ohne eine einzige Uebungsaufgabe.

     ⭐ Sichtbar werden sie erst, wenn er das Kapitel anhakt:
     `nichtVorausgeschrieben()` in js/saetze.js blendet jeden Satz aus, dessen
     Wort er noch nicht hat. Vorschreiben, nicht vorzeigen — genau das meint
     das Fenster Lernstand+3 in werkzeuge/vorrat.mjs.

     ⛔ HERKUNFT: kein Zeichen ist hier von Hand vokalisiert.
     Grundformen und weibliche Formen stehen so im arabicroots-Abzug (`ar`,
     `femSg`). Dazu kommen genau zwei Umformungen — unbestimmt → bestimmt und
     das erste Wort einer Idafa — und beide sind an **359 wirklich
     vorkommenden Wortformen** geeicht worden, bevor sie benutzt wurden.
     Die Eichung hat drei Fehler gefunden, die alle kaputtes Arabisch ergeben
     haetten: Tanwin vor einem Alif maqsura, Tanwin hinter einer Schadda, und
     Fathatan, die zur Fatha werden muss statt zu verschwinden.
     ------------------------------------------------------------------------ */

  /* عَمَّةٌ — Tante väterlicherseits (madina-1, Kapitel 12)
     Idafa: das erste Wort traegt kein Tanwin, das zweite steht im Genitiv. */
  '45904': {
    sentAr: 'عَمَّةُ الْوَلَدِ فِي الْبَيْتِ.',
    sentDe: 'Die Tante des Jungen ist im Haus.'
  },

  /* خَالَةٌ — Tante mütterlicherseits (madina-1, Kapitel 12)
     Idafa als Subjekt, Beruf als unbestimmtes Praedikat. */
  '45905': {
    sentAr: 'خَالَةُ الْبِنْتِ مُمَرِّضَةٌ.',
    sentDe: 'Die Tante des Mädchens ist Krankenschwester.'
  },

  /* شَجَرَةٌ — Baum (madina-1, Kapitel 12)
     Nomen mit Adjektiv, beide bestimmt und weiblich; Sonnenbuchstabe zweimal. */
  '45906': {
    sentAr: 'الشَّجَرَةُ الْكَبِيرَةُ فِي الشَّارِعِ.',
    sentDe: 'Der große Baum ist in der Straße.'
  },

  /* سُورِيَا — Syrien (madina-1, Kapitel 12)
     Laendername nach einer Praeposition, unveraenderlich. */
  '45907': {
    sentAr: 'الْمُدَرِّسُ مِنْ سُورِيَا.',
    sentDe: 'Der Lehrer ist aus Syrien.'
  },

  /* مَدْرَسَةٌ مُتَوَسِّطَةٌ — Mittelschule (madina-1, Kapitel 12)
     Zweiteiliger Begriff: Nomen und Adjektiv beide bestimmt. */
  '45908': {
    sentAr: 'الْمَدْرَسَةُ الْمُتَوَسِّطَةُ قَرِيبَةٌ.',
    sentDe: 'Die Mittelschule ist nah.'
  },

  /* مُفَتِّشٌ — Inspektor (madina-1, Kapitel 12)
     Einfacher Nominalsatz mit Ortsangabe. */
  '45909': {
    sentAr: 'الْمُفَتِّشُ فِي الْمَدْرَسَةِ.',
    sentDe: 'Der Inspektor ist in der Schule.'
  },

  /* فَتَاةٌ — junge Frau (madina-1, Kapitel 12)
     Gegenstueck zum Satz von fata aus Kapitel 10 — dieselbe Form, weiblich. */
  '45910': {
    sentAr: 'الْفَتَاةُ طَالِبَةٌ فِي الْجَامِعَةِ.',
    sentDe: 'Die junge Frau ist Studentin an der Universität.'
  },

  /* مَالِيزِيَا — Malaysia (madina-1, Kapitel 12)
     Nomen mit Adjektiv, dann Praeposition mit Laendernamen. */
  '45911': {
    sentAr: 'الطَّالِبُ الْجَدِيدُ مِنْ مَالِيزِيَا.',
    sentDe: 'Der neue Student ist aus Malaysia.'
  },

  /* مَمْلَكَةٌ — Königreich (madina-1, Kapitel 12)
     Nomen mit bestimmtem Adjektiv, danach das unbestimmte Praedikat. */
  '45912': {
    sentAr: 'الْمَمْلَكَةُ الْجَدِيدَةُ بَعِيدَةٌ.',
    sentDe: 'Das neue Königreich ist fern.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 13 — VORGESCHRIEBEN (19.08.2026)

     Gemessen am selben Tag: Kapitel 13 hat 8 Woerter, ALLE mit ihren drei
     Eselsbruecken — und null Beispielsaetzen. Haekt Elias das Kapitel an,
     kaemen die Woerter ohne einen einzigen Satz an, also ohne Markierung und
     ohne eine einzige Uebungsaufgabe.

     ⛔ HERKUNFT: kein Zeichen ist von Hand vokalisiert. Grundformen und
     weibliche Formen stehen so im arabicroots-Abzug; hadha, hadhihi,
     Muhammad, Allahi und mina sind BELEGE aus dem vorhandenen Satzbestand,
     jeder mit Eindeutigkeitspruefung geholt. Die vier Umformungen dazwischen
     sind an 111 wirklich vorkommenden Bestandsformen geeicht.
     ------------------------------------------------------------------------ */

  /* ضَيْفٌ — Gast (madina-1, Kapitel 13)
     Nominalsatz mit Ortsangabe; Sonnenbuchstabe im Artikel. */
  '45913': {
    sentAr: 'الضَّيْفُ فِي الْبَيْتِ.',
    sentDe: 'Der Gast ist im Haus.'
  },

  /* حَقْلٌ — Feld (madina-1, Kapitel 13)
     Der Bauer aus Kapitel 6 trifft sein Feld — zwei Woerter, die zusammengehoeren. */
  '45914': {
    sentAr: 'الْفَلَّاحُ فِي الْحَقْلِ.',
    sentDe: 'Der Bauer ist auf dem Feld.'
  },

  /* النَّاسُ — die Leute (madina-1, Kapitel 13)
     Das Wort bringt den Artikel schon mit und steht immer bestimmt. */
  '45915': {
    sentAr: 'النَّاسُ فِي السُّوقِ.',
    sentDe: 'Die Leute sind auf dem Markt.'
  },

  /* مَطْعَمٌ — Restaurant (madina-1, Kapitel 13)
     Vor einem Wort mit Artikel heisst die Praeposition mina, nicht min. */
  '45916': {
    sentAr: 'الْمَطْعَمُ قَرِيبٌ مِنَ الْجَامِعَةِ.',
    sentDe: 'Das Restaurant ist nahe an der Universität.'
  },

  /* شَيْخٌ — alter Mann / Gelehrter (madina-1, Kapitel 13)
     Der Ort, an dem man einen schaych am ehesten trifft. */
  '45917': {
    sentAr: 'الشَّيْخُ فِي الْمَسْجِدِ.',
    sentDe: 'Der Gelehrte ist in der Moschee.'
  },

  /* أُسْتَاذَةٌ — Professorin (madina-1, Kapitel 13)
     Artikel vor einem Hamzah-Anlaut, wie in al-uchtu aus dem Bestand. */
  '45918': {
    sentAr: 'الْأُسْتَاذَةُ فِي الْجَامِعَةِ.',
    sentDe: 'Die Professorin ist an der Universität.'
  },

  /* امْرَأَةٌ — Frau (madina-1, Kapitel 13)
     Unbestimmt gelassen: mit Artikel faellt das Alif weg (al-marʾatu) — eine Umformung, die noch nicht drankam. */
  '45919': {
    sentAr: 'هَذِهِ امْرَأَةٌ مُجْتَهِدَةٌ.',
    sentDe: 'Dies ist eine fleißige Frau.'
  },

  /* زَوْجٌ — Ehemann (madina-1, Kapitel 13)
     Idafa als Subjekt, Beruf als unbestimmtes Praedikat. */
  '45920': {
    sentAr: 'زَوْجُ الْمُدَرِّسَةِ تَاجِرٌ.',
    sentDe: 'Der Ehemann der Lehrerin ist Händler.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 14 — VORGESCHRIEBEN (19.08.2026)   13 Woerter, vorher null Saetze

     Die vier Fakultaeten sind im Abzug bereits zusammengesetzte Ausdruecke
     (kulliyyatu t-tibbi). Sie bleiben als Ganzes stehen; nur das erste Wort
     traegt den Kasus, und der Artikel des zweiten wird auf die Schreibung des
     Satzbestands gebracht — der setzt 160x ein Sukun aufs Lam, der Abzug 10x
     keines.

     ⚠️ Bei rajab bleibt die Abzugsform mit Tanwin stehen. Ob der Monatsname
     als Eigenname zu den mamnu min as-sarf gehoert und deshalb OHNE Tanwin
     stuende, ist eine Frage an seinen Lehrer — nicht eine, die ich still
     entscheide.
     ------------------------------------------------------------------------ */

  /* دُسْتُورٌ — Verfassung (madina-1, Kapitel 14)
     Das Koenigreich aus Kapitel 12 bekommt seine Verfassung. */
  '45921': {
    sentAr: 'دُسْتُورُ الْمَمْلَكَةِ جَدِيدٌ.',
    sentDe: 'Die Verfassung des Königreichs ist neu.'
  },

  /* قِبْلَةٌ — Gebetsrichtung (madina-1, Kapitel 14)
     ila mit Genitiv; die Kaaba kennt er aus Kapitel 5. */
  '45922': {
    sentAr: 'الْقِبْلَةُ إِلَى الْكَعْبَةِ.',
    sentDe: 'Die Gebetsrichtung ist zur Kaaba.'
  },

  /* مَحْكَمَةٌ — Gericht (madina-1, Kapitel 14)
     Weibliches Nomen, weibliches Adjektiv — die Angleichung ist hoerbar. */
  '45923': {
    sentAr: 'الْمَحْكَمَةُ قَرِيبَةٌ مِنَ السُّوقِ.',
    sentDe: 'Das Gericht ist nahe am Markt.'
  },

  /* حَفِيدٌ — Enkel (madina-1, Kapitel 14)
     Idafa mit dem schaych aus Kapitel 13 — drei Generationen in vier Woertern. */
  '45924': {
    sentAr: 'حَفِيدُ الشَّيْخِ طَالِبٌ.',
    sentDe: 'Der Enkel des Gelehrten ist Student.'
  },

  /* حَدِيقَةٌ — Garten (madina-1, Kapitel 14)
     Zwei Praedikate mit wa- verbunden, beide weiblich. */
  '45925': {
    sentAr: 'الْحَدِيقَةُ جَمِيلَةٌ وَنَظِيفَةٌ.',
    sentDe: 'Der Garten ist schön und sauber.'
  },

  /* رَجَبٌ — Rajab (Monat) (madina-1, Kapitel 14)
     Beide Formen stehen unveraendert im Abzug: der Monatsname ist im Grundfall belassen. */
  '45926': {
    sentAr: 'رَجَبٌ قَرِيبٌ.',
    sentDe: 'Rajab ist nah.'
  },

  /* اليُونَانُ — Griechenland (madina-1, Kapitel 14)
     Laendername mit Artikel nach mina — dasselbe Muster wie mina s-sini. */
  '45927': {
    sentAr: 'الْأُسْتَاذَةُ مِنَ الْيُونَانِ.',
    sentDe: 'Die Professorin ist aus Griechenland.'
  },

  /* مَطَارٌ — Flughafen (madina-1, Kapitel 14)
     Gegenstueck zum Restaurant-Satz: einmal nah, einmal fern. */
  '45928': {
    sentAr: 'الْمَطَارُ بَعِيدٌ مِنَ الْمَدِينَةِ.',
    sentDe: 'Der Flughafen ist weit von der Stadt entfernt.'
  },

  /* كُلِّيَّةُ الطِّبِّ — medizinische Fakultät (madina-1, Kapitel 14)
     Der Begriff ist selbst schon eine Idafa und bleibt als Ganzes stehen. */
  '45929': {
    sentAr: 'كُلِّيَّةُ الطِّبِّ فِي الْجَامِعَةِ.',
    sentDe: 'Die medizinische Fakultät ist an der Universität.'
  },

  /* كُلِّيَّةُ الهَنْدَسَةِ — Ingenieursfakultät (madina-1, Kapitel 14)
     Das Praedikat richtet sich nach kulliyyah — weiblich, obwohl der Begriff zwei Woerter hat. */
  '45930': {
    sentAr: 'كُلِّيَّةُ الْهَنْدَسَةِ جَدِيدَةٌ.',
    sentDe: 'Die Ingenieursfakultät ist neu.'
  },

  /* كُلِّيَّةُ التِّجَارَةِ — Wirtschaftsfakultät (madina-1, Kapitel 14)
     Dieselbe Bauform wie beim Gericht, nur mit einem zweiteiligen Subjekt. */
  '45931': {
    sentAr: 'كُلِّيَّةُ التِّجَارَةِ قَرِيبَةٌ مِنَ الْمَكْتَبَةِ.',
    sentDe: 'Die Wirtschaftsfakultät ist nahe an der Bibliothek.'
  },

  /* كُلِّيَّةُ الشَّرِيعَةِ — Fakultät für islamisches Recht (madina-1, Kapitel 14)
     Die vierte Fakultaet — vier gleich gebaute Saetze, die sich nur im Praedikat unterscheiden. */
  '45932': {
    sentAr: 'كُلِّيَّةُ الشَّرِيعَةِ مَشْهُورَةٌ.',
    sentDe: 'Die Fakultät für islamisches Recht ist berühmt.'
  },

  /* نَبِيٌّ — Prophet (madina-1, Kapitel 14)
     Echo auf den Satz muhammadun rasulu llahi, den er schon hat. */
  '45933': {
    sentAr: 'مُحَمَّدٌ نَبِيُّ اللهِ.',
    sentDe: 'Muhammad ist der Prophet Allahs.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 15 — VORGESCHRIEBEN (19.08.2026)   bisher nur 1 Wort im Abzug
     ------------------------------------------------------------------------ */

  /* أُسْبُوعٌ — Woche (madina-1, Kapitel 15)
     hadha vor einem bestimmten Nomen — dieselbe Bauform wie hadha l-kursiyyu. */
  '45934': {
    sentAr: 'هَذَا الْأُسْبُوعُ طَوِيلٌ.',
    sentDe: 'Diese Woche ist lang.'
  },


  /* ------------------------------------------------------------------------
     KAPITEL 24 — EINZELN FREIGESCHALTET (20.08.2026)

     Elias: „teilweise benutzt mein lehrer begriffe die wir in späteren
     kapiteln finden … beispielsweise wird in kapitel 24 das wort naat
     (adjektiv) freigeschaltet oder ich, du. wir usw.. ich möchte aber nur die
     vereinzelnen wörter haben ohne den rest des kapitels zu haben."

     Seit demselben Tag kann er einzelne Wörter freischalten, ohne das Kapitel
     zu öffnen. Gemessen an dem Tag: ALLE 67 Wörter aus Kapitel 24 haben genau
     EINEN Vorschlag und NULL Beispielsätze — wer eines davon freischaltet,
     bekommt also eine nackte Karte. Die sieben hier sind die, die er
     namentlich genannt hat.

     ⛔ Alle Sätze bauen ausschließlich auf Kapitel 1–12 auf, geprüft gegen
     vocab-data.js: مُدَرِّسٌ/طَالِبٌ/طَبِيبٌ/مَسْجِدٌ/بَيْتٌ/كِتَابٌ (Kap. 1),
     جَدِيدٌ/صَغِيرٌ (Kap. 3), فِي (Kap. 4), بِنْتٌ (Kap. 5). Die femininen Formen
     مُدَرِّسَةٌ und صَغِيرَةٌ stehen als `femSg` an ihren Grundwörtern.

     ⚠️ Der maskuline Plural (مُسْلِمُونَ) wäre bei „wir“ und „sie“ das
     Naheliegende — er steht aber erst in Kapitel 14. Deshalb beide Male ein
     Ortssatz mit Präposition statt eines Prädikatsnomens im Plural.
     ------------------------------------------------------------------------ */

  /* أَنَا — ich (madina-1, Kapitel 24)
     Nominalsatz in seiner einfachsten Form: das Pronomen ist Mubtadaʾ und
     trägt kein Kasuszeichen (es ist مَبْنِيٌّ), das Chābar steht unbestimmt im
     Nominativ. Genau die Bauform, mit der Kapitel 24 die Pronomen einführt. */
  '50154': {
    sentAr: 'أَنَا مُدَرِّسٌ.',
    sentDe: 'Ich bin ein Lehrer.'
  },

  /* نَحْنُ — wir (madina-1, Kapitel 24)
     ⭐ Bewusst ein Ortssatz: das Prädikat wäre sonst ein maskuliner Plural,
     und den lernt er erst in Kapitel 14. فِي zieht den Genitiv nach sich,
     deshalb الْمَسْجِدِ mit Kasra. */
  '50155': {
    sentAr: 'نَحْنُ فِي الْمَسْجِدِ.',
    sentDe: 'Wir sind in der Moschee.'
  },

  /* أَنْتَ — du (m.) (madina-1, Kapitel 24)
     ⭐ Mit Adjektiv, damit der Satz gleich das نَعْت zeigt: جَدِيدٌ folgt
     طَالِبٌ in Unbestimmtheit, Kasus und Geschlecht. */
  '50156': {
    sentAr: 'أَنْتَ طَالِبٌ جَدِيدٌ.',
    sentDe: 'Du bist ein neuer Student.'
  },

  /* هُوَ — er (madina-1, Kapitel 24) */
  '50157': {
    sentAr: 'هُوَ طَبِيبٌ.',
    sentDe: 'Er ist ein Arzt.'
  },

  /* هِيَ — sie (Sg.) (madina-1, Kapitel 24)
     Das Gegenstück zu أَنَا مُدَرِّسٌ: dieselbe Bauform, aber feminin — die
     Tāʾ marbūṭa macht den Unterschied sichtbar. */
  '50158': {
    sentAr: 'هِيَ مُدَرِّسَةٌ.',
    sentDe: 'Sie ist eine Lehrerin.'
  },

  /* هُمْ — sie (Pl. m.) (madina-1, Kapitel 24)
     Wieder ein Ortssatz aus demselben Grund wie bei نَحْنُ. */
  '50159': {
    sentAr: 'هُمْ فِي الْبَيْتِ.',
    sentDe: 'Sie sind im Haus.'
  },

  /* نَعْتٌ — Attribut / Adjektiv (madina-1, Kapitel 24)
     ⭐ Das Wort erklärt sich hier selbst: الْجَدِيدُ ist das Attribut, und der
     Satz sagt genau das über es aus. لِ + الْكِتَابِ verschmilzt zu لِلْكِتَابِ —
     das Alif des Artikels fällt weg, das Lām bleibt doppelt stehen.
     ⚠️ مَنْعُوتٌ (das Beschriebene) wäre das Gegenstück, steht aber nicht in
     seinem Bestand — deshalb hier nur die eine Hälfte des Begriffspaars. */
  '50428': {
    sentAr: 'الْجَدِيدُ نَعْتٌ لِلْكِتَابِ.',
    sentDe: '‚Neu‘ ist ein Attribut zum Buch.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 16-18 — VORGESCHRIEBEN (20.08.2026)

     Elias steht bei Kapitel 12, das Fenster reicht drei Kapitel voraus — also
     bis 15, und die sind versorgt. Hakt er 13 an, wandert das Fenster auf 16.
     Gemessen an diesem Tag: die neun Woerter aus 16, 17 und 18 haben ALLE ihre
     drei Eselsbruecken, ihre Wurzel und ihren Plural — nur der Beispielsatz
     fehlt bei jedem einzelnen. Ohne ihn kaemen sie ohne Markierung und ohne
     eine einzige Uebungsaufgabe an.

     ⛔ Alle Saetze benutzen ausschliesslich Kapitel 1-12.
     ------------------------------------------------------------------------ */

  /* نَهْرٌ — Fluss (madina-1, Kapitel 16)
     Hinweiswort mit unbestimmtem Nomen und نَعْت: كَبِيرٌ folgt نَهْرٌ in
     Unbestimmtheit, Kasus und Geschlecht. */
  '45935': {
    sentAr: 'هَذَا نَهْرٌ كَبِيرٌ.',
    sentDe: 'Das ist ein großer Fluss.'
  },

  /* بَحْرٌ — Meer (madina-1, Kapitel 16)
     Der schlichteste Nominalsatz: bestimmtes Mubtadaʾ, unbestimmtes Chabar.
     Genau daran erkennt man, wo der Satz aufhoert — waeren beide bestimmt,
     waere بَارِدٌ ein نَعْت und der Satz noch gar nicht fertig. */
  '45936': {
    sentAr: 'الْبَحْرُ بَارِدٌ.',
    sentDe: 'Das Meer ist kalt.'
  },

  /* فُنْدُقٌ — Hotel (madina-1, Kapitel 16)
     ⭐ Mit مِنَ statt مِنْ: vor dem Artikel bekommt die Praeposition eine
     Fatḥa, weil zwei Sukun nicht aufeinandertreffen duerfen — das نْ von مِنْ
     und das لْ von اَلْ. Dieselbe Regel wie bei مِنَ الْبَيْتِ. */
  '45937': {
    sentAr: 'الْفُنْدُقُ قَرِيبٌ مِنَ الْمَسْجِدِ.',
    sentDe: 'Das Hotel ist nahe bei der Moschee.'
  },

  /* رَخِيصٌ — billig (madina-1, Kapitel 17)
     Hinweiswort mit BESTIMMTEM Nomen — dann steht das Chabar dahinter und
     bleibt unbestimmt. Das Gegenstueck zu هَذَا نَهْرٌ كَبِيرٌ eine Zeile
     weiter oben. */
  '45938': {
    sentAr: 'هَذَا الْقَلَمُ رَخِيصٌ.',
    sentDe: 'Dieser Stift ist billig.'
  },

  /* عَجَلَةٌ — Rad (madina-1, Kapitel 18)
     ⭐ Eine إِضَافَة: عَجَلَةُ traegt KEIN Tanwin, weil ein zweites Nomen
     folgt, und السَّيَّارَةِ steht im Genitiv als مُضَاف إِلَيْهِ. Das
     Adjektiv am Ende gehoert zum ERSTEN Wort, nicht zum zweiten. */
  '45939': {
    sentAr: 'عَجَلَةُ السَّيَّارَةِ صَغِيرَةٌ.',
    sentDe: 'Das Rad des Autos ist klein.'
  },

  /* سَنَةٌ — Jahr (madina-1, Kapitel 18)
     Das weibliche Gegenstueck zu هَذَا الْأُسْبُوعُ طَوِيلٌ (Kapitel 15):
     هَذِهِ statt هَذَا und طَوِيلَةٌ statt طَوِيلٌ — dieselbe Bauform, an
     zwei Stellen weiblich. */
  '45940': {
    sentAr: 'هَذِهِ السَّنَةُ طَوِيلَةٌ.',
    sentDe: 'Dieses Jahr ist lang.'
  },

  /* مِسْطَرَةٌ — Lineal (madina-1, Kapitel 18) */
  '45941': {
    sentAr: 'الْمِسْطَرَةُ عَلَى الْمَكْتَبِ.',
    sentDe: 'Das Lineal ist auf dem Schreibtisch.'
  },

  /* سَبُّورَةٌ — Tafel (madina-1, Kapitel 18) */
  '45942': {
    sentAr: 'السَّبُّورَةُ فِي الْفَصْلِ.',
    sentDe: 'Die Tafel ist im Klassenzimmer.'
  },

  /* رَكْعَةٌ — Gebetseinheit (madina-1, Kapitel 18)
     ⚠️ صَلَاة steht nicht in seinem Bestand, deshalb kein Satz ueber das
     Gebet selbst. Hinweiswort und نَعْت genuegen und bleiben richtig. */
  '45943': {
    sentAr: 'هَذِهِ رَكْعَةٌ طَوِيلَةٌ.',
    sentDe: 'Das ist eine lange Gebetseinheit.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 24 — DIE GRAMMATIKBEGRIFFE SEINES LEHRERS (20.08.2026)

     Gemessen an diesem Tag: Kapitel 24 enthält elf grammatische Fachbegriffe.
     Fünf davon hat er längst als Fachbegriff (نَعْت, مَرْفُوع, مَجْرُور,
     مُضَاف, إِضَافَة) — diese sechs nicht. Alle bis auf مَفْعُول kommen
     in SEINEN eigenen Regeln vor: مُبْتَدَأ in 3, مَنْصُوب in 4, هَلْ in 3
     (mit eigener Regel), الَّذِي in ismun-mawsul-alladhi-01.

     ⚠ـ️ Sie stehen hier, damit sie FERTIG sind, wenn er sie einzeln
     freischaltet — nicht weil sie fest dazugehören sollen. Ob sie
     Fachbegriffe werden, ist eine Frage an ihn und steht in der To-Do.

     ⛔ Metasprache ist knapp: فَتْحَة, عَلَامَة, جُمْلَة, حَرْف und فِعْل
     stehen NICHT in seinem Bestand. Verfügbar sind اِسْمٌ (Kap. 5) und die
     fünfzehn Fachbegriffe. Danach sind die Sätze gebaut.
     ------------------------------------------------------------------------ */

  /* مُبْتَدَأٌ — Subjekt des Nominalsatzes (madina-1, Kapitel 24)
     Der Satz sagt beides auf einmal: was das Wort IST und in welchem Fall es
     steht. مَرْفُوع hat er als Fachbegriff. */
  '50467': {
    sentAr: 'الْبَيْتُ مُبْتَدَأٌ.',
    sentDe: '‚Das Haus‘ ist ein Mubtadaʾ.'
  },

  /* فَاعِلٌ — Subjekt des Verbalsatzes (madina-1, Kapitel 24)
     Dieselbe Bauform wie beim مُبْتَدَأ — und genau das ist der Punkt: beide
     stehen im Nominativ, nur in verschiedenen Satzarten. */
  '50469': {
    sentAr: 'الطَّالِبُ فَاعِلٌ.',
    sentDe: '‚Der Student‘ ist ein Fāʿil.'
  },

  /* مَفْعُولٌ بِهِ — direktes Objekt (madina-1, Kapitel 24)
     ⚠️ Ohne مَنْصُوب im Satz, obwohl es dazugehört: das Wort steht selbst erst
     in Kapitel 24, und ein Satz, der mit Unbekanntem erklärt, erklärt nichts. */
  '50468': {
    sentAr: 'الْكِتَابُ مَفْعُولٌ بِهِ.',
    sentDe: '‚Das Buch‘ ist ein direktes Objekt.'
  },

  /* مَنْصُوبٌ — im Akkusativ (madina-1, Kapitel 24)
     ⭐ Eine Aufzählung statt eines Satzes, und mit Absicht: von den drei Fällen
     hat er مَرْفُوع und مَجْرُور als Fachbegriff, مَنْصُوب fehlt als
     einziger. Hier stehen sie zum ersten Mal beisammen — dieselbe Bauform wie
     صِفْرٌ، وَاحِدٌ، اِثْنَانِ. */
  '50471': {
    sentAr: 'هَذَا الْاِسْمُ مَنْصُوبٌ.',
    sentDe: 'Dieses Nomen steht im Akkusativ.'
  },

  /* الَّذِي — Relativpronomen (madina-1, Kapitel 24)
     Seine Regel dazu ist ismun-mawsul-alladhi-01. Das Relativpronomen
     schließt an ein BESTIMMTES Nomen an — deshalb الطَّالِبُ mit Artikel. */
  '50166': {
    sentAr: 'الطَّالِبُ الَّذِي فِي الْمَدْرَسَةِ.',
    sentDe: 'Der Student, der in der Schule ist.'
  },

  /* هَلْ — Fragepartikel (madina-1, Kapitel 24)
     Drei seiner Regeln behandeln sie, eine davon heißt fragepartikel-hal-01.
     هَلْ steht ganz vorn und macht aus einer Aussage eine Ja-Nein-Frage,
     ohne dass sich sonst etwas ändert. */
  '50167': {
    sentAr: 'هَلْ هَذَا كِتَابٌ؟',
    sentDe: 'Ist das ein Buch?'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 19-21 — VORGESCHRIEBEN (20.08.2026)

     Wie bei 16-18: alle vierzehn Wörter haben ihre drei Eselsbrücken und ihre
     Wurzel, keines einen Beispielsatz.

     ⛔ Nur Kapitel 1-12 — mit einer benannten Ausnahme: ثَمَنٌ und قِرْشٌ
     stützen sich gegenseitig, ebenso ثَمَنٌ und نِصْفٌ. Sie stehen im SELBEN
     Kapitel: wer eines davon hat, hat auch das andere.

     ⚠️ قَلِيل und سَاعَة stehen NICHT in seinem Bestand — die
     naheliegenden Sätze zu ثَمَنٌ („der Preis ist niedrig“) und نِصْفٌ („eine
     halbe Stunde“) gehen deshalb nicht.
     ------------------------------------------------------------------------ */

  /* كُلٌّ — alle / jeder (madina-1, Kapitel 19)
     ⭐ Eine إِضَافَة mit UNBESTIMMTEM Zweitglied: كُلُّ steht ohne Tanwin,
     طَالِبٍ im Genitiv mit Tanwin — und genau dadurch heißt es „jeder
     Student“ und nicht „der ganze Student“. */
  '45944': {
    sentAr: 'كُلُّ طَالِبٍ فِي الْمَدْرَسَةِ.',
    sentDe: 'Jeder Student ist in der Schule.'
  },

  /* مُخْتَلِفٌ — unterschiedlich (madina-1, Kapitel 19)
     Hinweiswort mit bestimmtem Nomen, das Adjektiv folgt als خَبَر. */
  '45945': {
    sentAr: 'هَذَا الْكِتَابُ مُخْتَلِفٌ.',
    sentDe: 'Dieses Buch ist anders.'
  },

  /* أُورُوبَّا — Europa (madina-1, Kapitel 19)
     ⚠️ Ländernamen sind im Arabischen weiblich, deshalb كَبِيرَةٌ mit Tāʾ
     marbūṭa — obwohl am Wort selbst nichts Weibliches zu sehen ist. Und sie
     tragen kein Tanwin: أُورُوبَّا ist مَمْنُوع مِنَ الصَّرْف. */
  '45946': {
    sentAr: 'أُورُوبَّا كَبِيرَةٌ.',
    sentDe: 'Europa ist groß.'
  },

  /* يُوغُوسْلَافِيَا — Jugoslawien (madina-1, Kapitel 19)
     فِي zieht den Genitiv nach sich — an أُورُوبَّا ist davon nichts zu
     sehen, weil das Alif am Ende unveränderlich ist. */
  '45947': {
    sentAr: 'يُوغُوسْلَافِيَا فِي أُورُوبَّا.',
    sentDe: 'Jugoslawien liegt in Europa.'
  },

  /* ثَمَنٌ — Preis (madina-1, Kapitel 19)
     Frage mit مَا und einer إِضَافَة dahinter — genau die Form, in der man
     im Buch nach dem Preis fragt. */
  '45948': {
    sentAr: 'مَا ثَمَنُ الْكِتَابِ؟',
    sentDe: 'Was kostet das Buch?'
  },

  /* نِصْفٌ — Hälfte (madina-1, Kapitel 19)
     نِصْفُ steht ohne Tanwin als مُضَاف; الثَّمَنِ ist der مُضَاف إِلَيْهِ.
     Beide Wörter stehen im selben Kapitel. */
  '45949': {
    sentAr: 'هَذَا نِصْفُ الثَّمَنِ.',
    sentDe: 'Das ist die Hälfte des Preises.'
  },

  /* قِرْشٌ — Geldeinheit (madina-1, Kapitel 19) */
  '45950': {
    sentAr: 'ثَمَنُ الْقَلَمِ قِرْشٌ.',
    sentDe: 'Der Preis des Stifts ist ein Qirš.'
  },

  /* رَاكِبٌ — Passagier (madina-1, Kapitel 19) */
  '45951': {
    sentAr: 'الرَّاكِبُ فِي السَّيَّارَةِ.',
    sentDe: 'Der Passagier ist im Auto.'
  },

  /* سُؤَالٌ — Frage (madina-1, Kapitel 19) */
  '45952': {
    sentAr: 'هَذَا سُؤَالٌ جَدِيدٌ.',
    sentDe: 'Das ist eine neue Frage.'
  },

  /* كَلِمَةٌ — Wort (madina-1, Kapitel 20)
     Weibliches Hinweiswort und weibliches نَعْت — die Tāʾ marbūṭa steht
     zweimal. */
  '45953': {
    sentAr: 'هَذِهِ كَلِمَةٌ جَدِيدَةٌ.',
    sentDe: 'Das ist ein neues Wort.'
  },

  /* حَرْفٌ — Buchstabe (madina-1, Kapitel 20)
     ⭐ Eine إِضَافَة mit zwei Wörtern aus demselben Kapitel: حَرْفُ ohne
     Tanwin, الْكَلِمَةِ im Genitiv. */
  '45954': {
    sentAr: 'حَرْفُ الْكَلِمَةِ جَدِيدٌ.',
    sentDe: 'Der Buchstabe des Wortes ist neu.'
  },

  /* دَرْسٌ — Unterricht (madina-1, Kapitel 20) */
  '45955': {
    sentAr: 'الدَّرْسُ فِي الْمَدْرَسَةِ.',
    sentDe: 'Der Unterricht ist in der Schule.'
  },

  /* وَاسِعٌ — geräumig (madina-1, Kapitel 21) */
  '45956': {
    sentAr: 'الْبَيْتُ الْوَاسِعُ جَمِيلٌ.',
    sentDe: 'Das geräumige Haus ist schön.'
  },

  /* آسِيَا — Asien (madina-1, Kapitel 21)
     Wie أُورُوبَّا: Ländername, also weiblich und ohne Tanwin. */
  '45957': {
    sentAr: 'آسِيَا كَبِيرَةٌ.',
    sentDe: 'Asien ist groß.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 22-23 — VORGESCHRIEBEN (20.08.2026)

     ⭐ Kapitel 22 ist die Farbenlektion, und die Farben sind alle
     مَمْنُوع مِنَ الصَّرْف: sie tragen KEIN Tanwin, obwohl sie unbestimmt
     sind — أَحْمَرُ und nicht أَحْمَرٌ. Das ist der ganze Grund, warum sie ein
     eigenes Kapitel bekommen, und jeder Satz hier zeigt es.

     ⚠️ Zwei Wörter bekommen bewusst KEINEN Satz mit Ortsangabe: جُدَّةُ und
     الطَّائِفُ liegen beide in der السُّعُودِيَّة, und die steht nicht in seinem
     Bestand. Stattdessen مَدِينَةٌ aus Kapitel 9.

     ⛔ وَاشِنْطُنُ fängt mit و an — dasselbe Problem wie bei وَاسِعٌ eine
     Lektion vorher. Das Wort steht deshalb NICHT am Satzanfang.
     ------------------------------------------------------------------------ */

  /* أَحْمَرُ — rot (madina-1, Kapitel 22)
     ⭐ Kein Tanwin, obwohl das Wort unbestimmt ist: أَحْمَرُ ist
     مَمْنُوع مِنَ الصَّرْف. Genau daran erkennt man die Farbform. */
  '45958': {
    sentAr: 'الْكِتَابُ أَحْمَرُ.',
    sentDe: 'Das Buch ist rot.'
  },

  /* أَزْرَقُ — blau (madina-1, Kapitel 22) */
  '45959': {
    sentAr: 'الْبَابُ أَزْرَقُ.',
    sentDe: 'Die Tür ist blau.'
  },

  /* أَخْضَرُ — grün (madina-1, Kapitel 22) */
  '45960': {
    sentAr: 'الْقَلَمُ أَخْضَرُ.',
    sentDe: 'Der Stift ist grün.'
  },

  /* أَسْوَدُ — schwarz (madina-1, Kapitel 22) */
  '45961': {
    sentAr: 'الْكُرْسِيُّ أَسْوَدُ.',
    sentDe: 'Der Stuhl ist schwarz.'
  },

  /* أَصْفَرُ — gelb (madina-1, Kapitel 22) */
  '45962': {
    sentAr: 'الْمِفْتَاحُ أَصْفَرُ.',
    sentDe: 'Der Schlüssel ist gelb.'
  },

  /* أَبْيَضُ — weiß (madina-1, Kapitel 22) */
  '45963': {
    sentAr: 'الْمَسْجِدُ أَبْيَضُ.',
    sentDe: 'Die Moschee ist weiß.'
  },

  /* بَغْدَادُ — Bagdad (madina-1, Kapitel 22)
     Auch Städtenamen sind مَمْنُوع مِنَ الصَّرْف — بَغْدَادُ ohne Tanwin.
     Und weiblich, deshalb كَبِيرَةٌ. */
  '45964': {
    sentAr: 'بَغْدَادُ مَدِينَةٌ كَبِيرَةٌ.',
    sentDe: 'Bagdad ist eine große Stadt.'
  },

  /* جُدَّةُ — Jeddah (madina-1, Kapitel 22) */
  '45965': {
    sentAr: 'جُدَّةُ مَدِينَةٌ جَمِيلَةٌ.',
    sentDe: 'Jeddah ist eine schöne Stadt.'
  },

  /* فِنْجَانٌ — Teetasse (madina-1, Kapitel 22) */
  '45966': {
    sentAr: 'الْفِنْجَانُ عَلَى الْمَكْتَبِ.',
    sentDe: 'Die Teetasse steht auf dem Schreibtisch.'
  },

  /* دَقِيقَةٌ — Minute (madina-1, Kapitel 22) */
  '45967': {
    sentAr: 'هَذِهِ دَقِيقَةٌ طَوِيلَةٌ.',
    sentDe: 'Das ist eine lange Minute.'
  },

  /* قَالَ — sagen (madina-1, Kapitel 22)
     ⭐ Das einzige VERB der beiden Lektionen, deshalb ein Verbalsatz: قَالَ
     zuerst, dann der فَاعِل im Nominativ. Genau die Reihenfolge, die den
     Verbalsatz vom Nominalsatz unterscheidet. */
  '45968': {
    sentAr: 'قَالَ الْمُدَرِّسُ.',
    sentDe: 'Der Lehrer sagte.'
  },

  /* إِسْطَنْبُولُ — Istanbul (madina-1, Kapitel 23) */
  '45969': {
    sentAr: 'إِسْطَنْبُولُ مَدِينَةٌ كَبِيرَةٌ.',
    sentDe: 'Istanbul ist eine große Stadt.'
  },

  /* وَاشِنْطُنُ — Washington (madina-1, Kapitel 23)
     ⛔ Das Wort steht bewusst AM SATZANFANG: es fängt mit و an, und der
     Iʿrāb-Erklärer liest ein و als Konjunktion, sobald schon eine Rolle vergeben
     ist. Als erstes Wort greift dieser Zweig nicht.
     ⚠️ Am Satzende gemessen: „Anschluss mit و, Kasus nicht eindeutig“ — dieselbe
     Falle wie bei وَاسِعٌ in Kapitel 21, nur anders zu lösen. */
  '45970': {
    sentAr: 'وَاشِنْطُنُ مَدِينَةٌ كَبِيرَةٌ.',
    sentDe: 'Washington ist eine große Stadt.'
  },

  /* الطَّائِفُ — Taif (madina-1, Kapitel 23)
     ⚠️ Der einzige Städtename der Lektion MIT Artikel — und deshalb trägt er
     die normale Ḍamma, nicht die eines مَمْنُوع. */
  '45971': {
    sentAr: 'الطَّائِفُ مَدِينَةٌ جَمِيلَةٌ.',
    sentDe: 'Taif ist eine schöne Stadt.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 24, GRUPPE 1 — DIE HINWEIS- UND FRAGEWÖRTER (20.08.2026)

     Elf Wörter, die sein Lehrer ständig benutzt und zu denen es eigene Regeln
     gibt (ismul-isara-hadha/hadhihi/dhalika/tilka, isara-genus-kongruenz).
     Kapitel 24 hat 54 Wörter ohne Beispielsatz; das hier ist die erste
     Gruppe — die übrigen folgen.

     ⭐ Die vier Sätze zu هَذَا / هَذِهِ / ذَلِكَ / تِلْكَ sind bewusst
     PARALLEL gebaut: gleiche Bauform, nur nah gegen fern und männlich gegen
     weiblich. So sieht man den einen Unterschied, um den es geht.
     ------------------------------------------------------------------------ */

  /* هَذَا — dieser, m. (madina-1, Kapitel 24)
     Das Urbeispiel des Nominalsatzes, mit dem Madina 1 auf Seite 1 anfängt. */
  '50160': {
    sentAr: 'هَذَا كِتَابٌ جَدِيدٌ.',
    sentDe: 'Das ist ein neues Buch.'
  },

  /* هَذِهِ — diese, f. (madina-1, Kapitel 24)
     Dieselbe Bauform wie eine Zeile darüber, nur weiblich — an drei Stellen:
     هَذِهِ, die Tāʾ marbūṭa und das Adjektiv. */
  '50161': {
    sentAr: 'هَذِهِ مَدْرَسَةٌ جَدِيدَةٌ.',
    sentDe: 'Das ist eine neue Schule.'
  },

  /* ذَلِكَ — jener, m. (madina-1, Kapitel 24)
     Das Gegenstück zu هَذَا: nicht nah, sondern fern — deshalb بَعِيدٌ. */
  '50162': {
    sentAr: 'ذَلِكَ بَيْتٌ بَعِيدٌ.',
    sentDe: 'Jenes ist ein weit entferntes Haus.'
  },

  /* تِلْكَ — jene, f. (madina-1, Kapitel 24) */
  '50163': {
    sentAr: 'تِلْكَ مَدِينَةٌ بَعِيدَةٌ.',
    sentDe: 'Jene ist eine weit entfernte Stadt.'
  },

  /* هَؤُلَاءِ — diese, Pl. (madina-1, Kapitel 24)
     ⚠️ Der Plural gilt für Männer UND Frauen — anders als im Singular gibt
     es hier keine zweite Form nach Geschlecht. */
  '50164': {
    sentAr: 'هَؤُلَاءِ أَوْلَادٌ.',
    sentDe: 'Das sind Jungen.'
  },

  /* أُولَئِكَ — jene, Pl. (madina-1, Kapitel 24) */
  '50165': {
    sentAr: 'أُولَئِكَ رِجَالٌ.',
    sentDe: 'Jene sind Männer.'
  },

  /* مَنْ — wer (madina-1, Kapitel 24)
     ⚠️ Nicht mit مَا verwechseln: مَنْ fragt nach Personen, مَا nach Sachen.
     Beide sehen ohne Ḥarākāt fast gleich aus. */
  '50168': {
    sentAr: 'مَنْ هَذَا الرَّجُلُ؟',
    sentDe: 'Wer ist dieser Mann?'
  },

  /* أَيٌّ — welcher (madina-1, Kapitel 24)
     ⭐ أَيُّ steht als مُضَاف ohne Tanwin, das Gefragte folgt im Genitiv. */
  '50170': {
    sentAr: 'أَيُّ كِتَابٍ هَذَا؟',
    sentDe: 'Welches Buch ist das?'
  },

  /* مَعَ — mit (madina-1, Kapitel 24)
     مَعَ ist eine Ortsangabe wie تَحْتَ und zieht den Genitiv nach sich. */
  '50171': {
    sentAr: 'الْوَلَدُ مَعَ الْمُدَرِّسِ.',
    sentDe: 'Der Junge ist beim Lehrer.'
  },

  /* مُسْلِمٌ — Muslim (madina-1, Kapitel 24) */
  '50312': {
    sentAr: 'هَذَا الرَّجُلُ مُسْلِمٌ.',
    sentDe: 'Dieser Mann ist Muslim.'
  },

  /* جِدًّا — sehr (madina-1, Kapitel 24)
     ⚠️ Steht immer HINTER dem Adjektiv, nie davor — anders als im Deutschen. */
  '50289': {
    sentAr: 'الْبَيْتُ كَبِيرٌ جِدًّا.',
    sentDe: 'Das Haus ist sehr groß.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 24, GRUPPE 2 — DIE ALLTAGSWÖRTER (20.08.2026)

     Zwölf Wörter, die man tatsächlich braucht, im Gegensatz zum
     Universitätsvokabular derselben Lektion (تَعَارُفٌ, عِمَادَةٌ,
     اِسْتِمَارَةٌ …), das noch offen ist.

     ⚠️ مَتى war der schwierigste: die naheliegenden Antworten („wann ist
     der Unterricht / das Gebet / die Prüfung“) brauchen alle ein Wort, das er
     nicht hat. Der Satz fragt deshalb nach einer Person und einem Ort — beides
     aus Kapitel 1 und 5.
     ------------------------------------------------------------------------ */

  /* مَتَى — wann (madina-1, Kapitel 24) */
  '50169': {
    sentAr: 'مَتَى الْمُدَرِّسُ هُنَا؟',
    sentDe: 'Wann ist der Lehrer hier?'
  },

  /* لَكِنَّ — aber (madina-1, Kapitel 24)
     ⚠️ لَكِنَّ verlangt einen Akkusativ hinter sich — hier steckt der im
     angehängten ـهُ, das er als Fachbegriff kennt. */
  '50201': {
    sentAr: 'الْبَيْتُ صَغِيرٌ لَكِنَّهُ جَمِيلٌ.',
    sentDe: 'Das Haus ist klein, aber es ist schön.'
  },

  /* كَأَنَّ — als ob (madina-1, Kapitel 24)
     Dieselbe Bauform wie لَكِنَّ: ein angehängtes Pronomen übernimmt den
     Akkusativ, den die Partikel verlangt. */
  '50287': {
    sentAr: 'كَأَنَّهُ مُدَرِّسٌ.',
    sentDe: 'Es ist, als wäre er ein Lehrer.'
  },

  /* بَعْضٌ — einige (madina-1, Kapitel 24)
     ⭐ Wie كُلُّ eine إِضَافَة: بَعْضُ ohne Tanwin, das Gezählte im
     Genitiv dahinter. */
  '50285': {
    sentAr: 'بَعْضُ الطُّلَّابِ فِي الْمَدْرَسَةِ.',
    sentDe: 'Einige der Studenten sind in der Schule.'
  },

  /* شُكْرًا — danke (madina-1, Kapitel 24)
     ⚠️ Das Tanwin mit Fatḥa ist kein Zufall: شُكْرًا steht im Akkusativ, weil
     ein gedachtes Verb davorsteht („ich danke dir Dank“). */
  '50290': {
    sentAr: 'شُكْرًا يَا مُدَرِّسُ.',
    sentDe: 'Danke, Lehrer!'
  },

  /* مَتْجَرٌ — Laden (madina-1, Kapitel 24) */
  '50338': {
    sentAr: 'الْمَتْجَرُ قَرِيبٌ مِنَ الْبَيْتِ.',
    sentDe: 'Der Laden ist nahe beim Haus.'
  },

  /* غَضْبَانُ — wütend (madina-1, Kapitel 24)
     ⭐ Kein Tanwin: das Muster فَعْلَانُ ist مَمْنُوع مِنَ الصَّرْف, genau
     wie die Farben aus Kapitel 22. */
  '50357': {
    sentAr: 'الْوَلَدُ غَضْبَانُ.',
    sentDe: 'Der Junge ist wütend.'
  },

  /* عَاقِلٌ — vernünftig (madina-1, Kapitel 24) */
  '50358': {
    sentAr: 'الطَّالِبُ عَاقِلٌ.',
    sentDe: 'Der Student ist vernünftig.'
  },

  /* حَاجٌّ — Pilger (madina-1, Kapitel 24) */
  '50387': {
    sentAr: 'الْحَاجُّ فِي الْمَسْجِدِ.',
    sentDe: 'Der Pilger ist in der Moschee.'
  },

  /* فَرَنْسَا — Frankreich (madina-1, Kapitel 24)
     Ländernamen sind weiblich — deshalb بَعِيدَةٌ. */
  '50480': {
    sentAr: 'فَرَنْسَا بَعِيدَةٌ.',
    sentDe: 'Frankreich ist weit weg.'
  },

  /* يَابَانِيٌّ — Japaner (madina-1, Kapitel 24)
     Die Nisba-Endung ـِيّ macht aus einem Land eine Herkunft. */
  '50498': {
    sentAr: 'هَذَا الطَّالِبُ يَابَانِيٌّ.',
    sentDe: 'Dieser Student ist Japaner.'
  },

  /* اِبْتِدَائِيٌّ — Grund-, Anfangs- (madina-1, Kapitel 24)
     Ebenfalls eine Nisba, hier weiblich als نَعْت zu الْمَدْرَسَةُ — beide
     bestimmt, beide Nominativ, beide weiblich. */
  '50503': {
    sentAr: 'الْمَدْرَسَةُ الْاِبْتِدَائِيَّةُ قَرِيبَةٌ.',
    sentDe: 'Die Grundschule ist nah.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 24, GRUPPE 3 (20.08.2026)

     Vierzehn Wörter: die vier Grammatikbegriffe, die es auch als Fachbegriff
     gibt (مَرْفُوعٌ, مَجْرُورٌ, مُضَافٌ, إِضَافَةٌ), und zehn
     alltagsnahe.

     ⛔ BEWUSST NICHT DABEI: das Verwaltungsvokabular derselben Lektion —
     تَعَارُفٌ, حِوَارٌ, مُرْشِدٌ, عِمَادَةٌ, اِسْتِمَارَةٌ, إِسْكَانٌ,
     شُعْبَةٌ, مُسْتَوًى, سَابِقَةٌ, اِمْتِثَالٌ, خَاصِرَةٌ, تَأْخِيرٌ, فَذٌّ,
     جَزِيلٌ und die drei Verben. Sie stammen aus einem Dialog an der
     Universität; ein Satz darüber bräuchte Wörter, die er nicht hat, und
     einzeln freischalten wird er sie kaum. Steht als offener Punkt in der
     To-Do.
     ------------------------------------------------------------------------ */

  /* مَرْفُوعٌ — im Nominativ (madina-1, Kapitel 24)
     ⚠️ Es gibt das Wort auch als Fachbegriff (gram-marfu). Der Satz hier
     ist die Buchvokabel; beide zeigen dasselbe von zwei Seiten. */
  '50470': {
    sentAr: 'الْمُبْتَدَأُ مَرْفُوعٌ.',
    sentDe: 'Das Mubtadaʾ steht im Nominativ.'
  },

  /* مَجْرُورٌ — im Genitiv (madina-1, Kapitel 24) */
  '50472': {
    sentAr: 'الْاِسْمُ بَعْدَ فِي مَجْرُورٌ.',
    sentDe: 'Das Nomen nach „fī“ steht im Genitiv.'
  },

  /* مُضَافٌ — Besitzobjekt (madina-1, Kapitel 24)
     Der Satz ZEIGT, was er sagt: بَيْتُ steht selbst ohne Tanwin da. */
  '50473': {
    sentAr: 'بَيْتُ الْمُدَرِّسِ كَبِيرٌ.',
    sentDe: 'Das Haus des Lehrers ist groß.'
  },

  /* إِضَافَةٌ — Genitivverbindung (madina-1, Kapitel 24) */
  '50474': {
    sentAr: 'مِفْتَاحُ الْبَابِ صَغِيرٌ.',
    sentDe: 'Der Schlüssel der Tür ist klein.'
  },

  /* فَطُورٌ — Frühstück (madina-1, Kapitel 24) */
  '50183': {
    sentAr: 'الْفَطُورُ فِي الْبَيْتِ.',
    sentDe: 'Das Frühstück ist im Haus.'
  },

  /* هِوَايَةٌ — Hobby (madina-1, Kapitel 24) */
  '50189': {
    sentAr: 'هَذِهِ هِوَايَةٌ جَدِيدَةٌ.',
    sentDe: 'Das ist ein neues Hobby.'
  },

  /* مُبَكِّرٌ — früh (madina-1, Kapitel 24) */
  '50182': {
    sentAr: 'الْفَطُورُ مُبَكِّرٌ.',
    sentDe: 'Das Frühstück ist früh.'
  },

  /* طَاهِرٌ — rein (madina-1, Kapitel 24)
     ⚠️ Das Wort gehört zur Gebetsreinheit — der Satz bleibt bewusst
     beim Ort, weil طَهَارَة und وُضُوء nicht in seinem Bestand stehen. */
  '50185': {
    sentAr: 'الْمَسْجِدُ طَاهِرٌ.',
    sentDe: 'Die Moschee ist rein.'
  },

  /* جَنُوبٌ — Süden (madina-1, Kapitel 24) */
  '50181': {
    sentAr: 'الْمَدِينَةُ فِي الْجَنُوبِ.',
    sentDe: 'Die Stadt liegt im Süden.'
  },

  /* فَرْعٌ — Zweig, Filiale (madina-1, Kapitel 24) */
  '50190': {
    sentAr: 'فَرْعُ الْمَدْرَسَةِ قَرِيبٌ.',
    sentDe: 'Die Zweigstelle der Schule ist nah.'
  },

  /* قَارُورَةٌ — Fläschchen (madina-1, Kapitel 24) */
  '50194': {
    sentAr: 'الْقَارُورَةُ عَلَى الْمَكْتَبِ.',
    sentDe: 'Das Fläschchen steht auf dem Schreibtisch.'
  },

  /* سَائِلٌ — Flüssigkeit (madina-1, Kapitel 24) */
  '50195': {
    sentAr: 'الْمَاءُ سَائِلٌ.',
    sentDe: 'Wasser ist eine Flüssigkeit.'
  },

  /* لُقْمَةٌ — Bissen (madina-1, Kapitel 24) */
  '50191': {
    sentAr: 'هَذِهِ لُقْمَةٌ صَغِيرَةٌ.',
    sentDe: 'Das ist ein kleiner Bissen.'
  },

  /* أُضْحِيَةٌ — Opfertier (madina-1, Kapitel 24)
     ⭐ Ein Wort aus seinem Glauben: das Tier, das zum عِيد الأَضْحَى
     geschlachtet wird. Beide Wörter tragen dieselbe Wurzel ض ح ي. */
  '50193': {
    sentAr: 'هَذِهِ أُضْحِيَةٌ كَبِيرَةٌ.',
    sentDe: 'Das ist ein großes Opfertier.'
  },

  /* ------------------------------------------------------------------------
     KAPITEL 24, GRUPPE 4 — DAS UNIVERSITÄTSVOKABULAR (20.08.2026)

     Die Wörter aus dem Dialog an der Universität. Sie sind der Rest, den ich
     in Gruppe 3 bewusst liegengelassen hatte — hier sind die, die sich mit
     جَامِعَةٌ (Kap. 4), غُرْفَةٌ (Kap. 4) und den Adjektiven aus Kapitel 3
     natürlich bauen lassen.

     ⛔ DREI WÖRTER BEKOMMEN WEITERHIN KEINEN SATZ, und das ist Absicht:
       خَاصِرَةٌ (Taille)      — Körperteil ohne Zusammenhang in seinem Bestand
       اِمْتِثَالٌ (Befolgung) — abstrakt, jeder Satz wäre gestellt
       سَابِقَةٌ (Präzedenzfall) — dito
     Dazu die drei Verben دَأَبَ, اِسْتَذْكَرَ, فَضَلَ: ein Verbalsatz
     braucht ein Objekt, und die passenden Objekte stehen nicht in seinem
     Bestand. Ein gestellter Satz ist schlechter als keiner.
     ------------------------------------------------------------------------ */

  /* جَزِيلٌ — reichlich (madina-1, Kapitel 24)
     ⭐ Die feste Wendung, in der das Wort fast immer steht: شُكْرًا جَزِيلًا.
     Beide Wörter im Akkusativ, weil ein gedachtes Verb davorsteht — und
     جَزِيلًا folgt شُكْرًا als نَعْت in Kasus und Unbestimmtheit. */
  '50178': {
    sentAr: 'شُكْرًا جَزِيلًا.',
    sentDe: 'Vielen Dank!'
  },

  /* مُرْشِدٌ — Studienberater (madina-1, Kapitel 24) */
  '50174': {
    sentAr: 'الْمُرْشِدُ فِي الْجَامِعَةِ.',
    sentDe: 'Der Studienberater ist an der Universität.'
  },

  /* عِمَادَةٌ — Dekanat (madina-1, Kapitel 24) */
  '50175': {
    sentAr: 'عِمَادَةُ الْجَامِعَةِ قَرِيبَةٌ.',
    sentDe: 'Das Dekanat der Universität ist nah.'
  },

  /* اِسْتِمَارَةٌ — Formular (madina-1, Kapitel 24) */
  '50176': {
    sentAr: 'هَذِهِ اِسْتِمَارَةٌ جَدِيدَةٌ.',
    sentDe: 'Das ist ein neues Formular.'
  },

  /* إِسْكَانٌ — Unterbringung (madina-1, Kapitel 24) */
  '50177': {
    sentAr: 'الْإِسْكَانُ قَرِيبٌ مِنَ الْجَامِعَةِ.',
    sentDe: 'Die Unterbringung ist nahe bei der Universität.'
  },

  /* شُعْبَةٌ — Abteilung (madina-1, Kapitel 24) */
  '50179': {
    sentAr: 'شُعْبَةُ الْجَامِعَةِ كَبِيرَةٌ.',
    sentDe: 'Die Abteilung der Universität ist groß.'
  },

  /* مُسْتَوًى — Niveau (madina-1, Kapitel 24)
     ⭐ Wie فَتًى: mit dem Artikel verschwindet das Tanwin und aus مُسْتَوًى
     wird الْمُسْتَوَى — die أَلِف مَقْصورة bleibt, das ـً faellt weg. */
  '50180': {
    sentAr: 'الْمُسْتَوَى جَدِيدٌ.',
    sentDe: 'Das Niveau ist neu.'
  },

  /* تَعَارُفٌ — gegenseitiges Kennenlernen (madina-1, Kapitel 24) */
  '50172': {
    sentAr: 'هَذَا تَعَارُفٌ جَدِيدٌ.',
    sentDe: 'Das ist ein neues Kennenlernen.'
  },

  /* حِوَارٌ — Dialog (madina-1, Kapitel 24) */
  '50173': {
    sentAr: 'هَذَا حِوَارٌ قَصِيرٌ.',
    sentDe: 'Das ist ein kurzer Dialog.'
  },

  /* فَذٌّ — einzigartig (madina-1, Kapitel 24) */
  '50186': {
    sentAr: 'هَذَا الطَّالِبُ فَذٌّ.',
    sentDe: 'Dieser Student ist einzigartig.'
  },

  /* تَأْخِيرٌ — Verspätung (madina-1, Kapitel 24) */
  '50188': {
    sentAr: 'التَّأْخِيرُ طَوِيلٌ.',
    sentDe: 'Die Verspätung ist lang.'
  },

  /* ---------- Die letzten sechs aus Kapitel 24 (21.08.2026) ------------

     Damit ist madina-1 vollstaendig: 298 Woerter, jedes mit Eselsbruecke
     und Satz. Gemessen vorher: 76 Woerter in K24, davon 70 mit Satz.

     ⛔ Diese sechs sind KEIN Anfaengerwortschatz — Kapitel 24 ist der
     Anhang des Buches. Die Saetze halten den uebrigen Wortschatz deshalb
     bewusst einfach (K1-K9), damit nur das NEUE Wort neu ist.
     [[was_geuebt_werden_soll]] */

  /* دَأَبَ — beharrlich sein / unermuedlich tun (madina-1, Kapitel 24)
     Verbalsatz in der Grundfolge: Verb, dann الطَّالِبُ als فَاعِل im Nominativ,
     dann die Praepositionalphrase. دَأَبَ verlangt عَلَى fuer das, worin man
     beharrt — nicht فِي und nicht den blossen Akkusativ. */
  '50466': {
    sentAr: 'دَأَبَ الطَّالِبُ عَلَى الْعَمَلِ.',
    sentDe: 'Der Student arbeitete unermüdlich.'
  },

  /* سَابِقَةٌ — Praezedenzfall / Vorgeschichte (madina-1, Kapitel 24)
     ⭐ Der Satz uebt die Uebereinstimmung des نَعْت: جَدِيدَةٌ folgt سَابِقَةٌ in
     Geschlecht (feminin), Kasus (Nominativ) und Bestimmtheit (beide ohne
     اَلْ). Dazu هَذِهِ als feminines مُبْتَدَأ — nicht هَذَا. */
  '50184': {
    sentAr: 'هَذِهِ سَابِقَةٌ جَدِيدَةٌ فِي الْمَدْرَسَةِ.',
    sentDe: 'Das ist ein neuer Präzedenzfall in der Schule.'
  },

  /* خَاصِرَةٌ — Taille / Flanke (madina-1, Kapitel 24)
     ⭐ Zwei إِضَافَة in einem Satz: يَدُ الطَّبِيبِ traegt kein Tanwin, weil ein
     zweites Nomen folgt, und خَاصِرَةِ الْمَرِيضِ steht komplett im Genitiv,
     weil عَلَى davor steht. Genau die Regel mudaf-ohne-al-01. */
  '50187': {
    sentAr: 'يَدُ الطَّبِيبِ عَلَى خَاصِرَةِ الْمَرِيضِ.',
    sentDe: 'Die Hand des Arztes liegt auf der Flanke des Kranken.'
  },

  /* اِمْتِثَالٌ — Befolgung / Gehorsam (madina-1, Kapitel 24)
     ⚠️ Die Schreibung ist die Schwierigkeit, nicht die Bedeutung: اِمْتِثَالٌ
     beginnt mit einer هَمْزَة وَصْل. Tritt اَلْ davor, faellt sie weg und das لـ
     bekommt das Kasra — الِامْتِثَالُ, nicht الْاِمْتِثَالُ.
     Sonst: مَصْدَر als مُبْتَدَأ, أَمْرِ اللَّهِ als إِضَافَة hinter لِـ. */
  '50192': {
    sentAr: 'الِامْتِثَالُ لِأَمْرِ اللَّهِ وَاجِبٌ.',
    sentDe: 'Die Befolgung des Befehls Allahs ist Pflicht.'
  },

  /* اِسْتَذْكَرَ — lernen / auswendig lernen (madina-1, Kapitel 24)
     Verb der zehnten Form. Am Satzanfang traegt seine هَمْزَة وَصْل ein Kasra
     (اِسْتَذْكَرَ); دُرُوسَهُ ist مَفْعُول بِهِ im Akkusativ, gebrochener Plural mit
     angehaengtem Pronomen. ⭐ Und قَبْلَ الِامْتِحَانِ zeigt dieselbe هَمْزَة وَصْل
     wie der Satz darueber — zweimal dasselbe Muster, einmal am Wortanfang,
     einmal hinter dem Artikel. */
  '50196': {
    sentAr: 'اِسْتَذْكَرَ الطَّالِبُ دُرُوسَهُ قَبْلَ الِامْتِحَانِ.',
    sentDe: 'Der Student wiederholte seine Lektionen vor der Prüfung.'
  },

  /* فَضَلَ — vorzueglich / ueberlegen sein (madina-1, Kapitel 24)
     ⭐ Der klarste Kasus-Satz der sechs: beide Nomen tragen اَلْ, nur die
     Endung trennt die Rollen — الْعِلْمُ ist فَاعِل (Nominativ), الْمَالَ ist
     مَفْعُول بِهِ (Akkusativ). Ohne die Harakat waere der Satz zweideutig.
     ⚠️ Der Abzug uebersetzt فَضَلَ als „vorzueglich / ueberlegen sein";
     gebraucht wird es transitiv (فَضَلَهُ = er uebertraf ihn), und genau das
     zeigt der Satz. Die intransitive Lesart gehoert zu فَضُلَ. */
  '50197': {
    sentAr: 'فَضَلَ الْعِلْمُ الْمَالَ.',
    sentDe: 'Das Wissen übertrifft das Vermögen.'
  },

  /* ---------- Elias' selbst angelegte Woerter (Weg 3, vt_personalVocab) -----

     ⛔ Diese vierzehn standen bis zum 20.08.2026 ohne Satz da, und ein Satz
     haette sie auch nicht erreicht: js/buecher.js rief saetzeNachtragen()
     nur mit der Buchliste auf, nie mit PERSONAL_VOCAB. Der Aufruf ist
     nachgetragen — ohne ihn waere jeder Satz hier tote Schrift.
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]]

     Nur Woerter aus madina-1 Kapitel 1-12 oder aus dem Lernbestand.
     Vollstaendig vokalisiert, jede Kasusendung gesetzt. */

  /* مَكْسُورٌ — kaputt (selbst angelegt am 20.08.2026, Weg 3)
     Mubtadaʾ + Ḫabar, beide marfūʿ. بَابٌ aus K1. */
  'p_1787183484954': {
    sentAr: 'الْبَابُ مَكْسُورٌ.',
    sentDe: 'Die Tür ist kaputt.'
  },

  /* سَيِّدٌ — Herr (selbst angelegt am 20.08.2026, Weg 3)
     Ḫabar ist ein Ǧārr wa maǧrūr. فِي und بَيْتٌ aus K1/K7. */
  'p_1787185012359': {
    sentAr: 'السَّيِّدُ فِي الْبَيْتِ.',
    sentDe: 'Der Herr ist im Haus.'
  },

  /* سَيِّدَةٌ — Dame (selbst angelegt am 20.08.2026, Weg 3)
     Beide marfūʿ, das Ḫabar unbestimmt. مُدَرِّسَةٌ steht im Lernbestand. */
  'p_1787185031977': {
    sentAr: 'السَّيِّدَةُ مُدَرِّسَةٌ.',
    sentDe: 'Die Dame ist Lehrerin.'
  },

  /* خَرَجَ — herausgehen (selbst angelegt am 20.08.2026, Weg 3)
     Verb + Fāʿil (marfūʿ) + Ǧārr wa maǧrūr. مِنْ wird vor Hamzat al-waṣl zu مِنَ. */
  'p_1787189845886': {
    sentAr: 'خَرَجَ الْوَلَدُ مِنَ الْبَيْتِ.',
    sentDe: 'Der Junge ging aus dem Haus.'
  },

  /* كَسْلَانُ — faul (selbst angelegt am 20.08.2026, Weg 3)
     كَسْلَانُ folgt dem Muster فَعْلَان (Fem. فَعْلَى) und ist damit mamnūʿ min aṣ-ṣarf — deshalb Ḍamma OHNE Tanwīn, obwohl das Ḫabar unbestimmt ist. */
  'p_1787191371934': {
    sentAr: 'الطَّالِبُ كَسْلَانُ.',
    sentDe: 'Der Student ist faul.'
  },

  /* لَكَ — für dich (m.) (selbst angelegt am 20.08.2026, Weg 3)
     لِ + كَ; das Ḫabar ist der Ǧārr wa maǧrūr. Vor dem Personalpronomen wird لِ zu لَ. */
  'p_1787185309933': {
    sentAr: 'الْكِتَابُ لَكَ.',
    sentDe: 'Das Buch ist für dich.'
  },

  /* لَكِ — für dich (f.) (selbst angelegt am 20.08.2026, Weg 3)
     Dieselbe Bauart wie لَكَ, nur die weibliche Anrede. حَقِيبَةٌ aus K8. */
  'p_1787185328882': {
    sentAr: 'الْحَقِيبَةُ لَكِ.',
    sentDe: 'Die Tasche ist für dich.'
  },

  /* فِيْهِ — darin (selbst angelegt am 20.08.2026, Weg 3)
     فِي + هِ. Der zweite Satzteil stellt den Ǧārr wa maǧrūr voran, das Mubtadaʾ غُرْفَةٌ folgt. */
  'p_1787189488747': {
    sentAr: 'الْبَيْتُ كَبِيرٌ، وَفِيهِ غُرْفَةٌ.',
    sentDe: 'Das Haus ist groß, und darin ist ein Zimmer.'
  },

  /* كَيْفَ — wie (selbst angelegt am 20.08.2026, Weg 3)
     Fragewort + Mubtadaʾ mit angehängtem Pronomen. ⚠️ Seine Zitierform حَالُكْ traegt die Pausalendung; im Satz steht حَالُكَ. */
  'p_1787189022107': {
    sentAr: 'كَيْفَ حَالُكَ؟',
    sentDe: 'Wie geht es dir?'
  },

  /* حَالُكْ — dein Zustand (selbst angelegt am 20.08.2026, Weg 3)
     Derselbe Satz wie bei كَيْفَ — die beiden Woerter kommen nur zusammen vor. */
  'p_1787189076593': {
    sentAr: 'كَيْفَ حَالُكَ؟',
    sentDe: 'Wie geht es dir?'
  },

  /* بَعْدَ — nach (selbst angelegt am 20.08.2026, Weg 3)
     بَعْدَ ist ein Ẓarf und Muḍāf: das folgende Wort steht im Genitiv (الْمَسْجِدِ). */
  'p_1787188396011': {
    sentAr: 'الْمَكْتَبَةُ بَعْدَ الْمَسْجِدِ.',
    sentDe: 'Die Bibliothek ist nach der Moschee.'
  },

  /* عِنْدَ — bei (selbst angelegt am 20.08.2026, Weg 3)
     Ẓarf + Muḍāf ilayh im Genitiv. */
  'p_1787190874749': {
    sentAr: 'الْكِتَابُ عِنْدَ الْمُدَرِّسِ.',
    sentDe: 'Das Buch ist beim Lehrer.'
  },

  /* أَمَامَ — vor (selbst angelegt am 20.08.2026, Weg 3)
     Ẓarf makān + Muḍāf ilayh im Genitiv. سَيَّارَةٌ aus K9. */
  'p_1787189287368': {
    sentAr: 'السَّيَّارَةُ أَمَامَ الْبَيْتِ.',
    sentDe: 'Das Auto ist vor dem Haus.'
  },

  /* لِمَن — für wen (selbst angelegt am 20.08.2026, Weg 3)
     ⚠️ لِمَنْ endet auf Sukūn; trifft es auf die Hamzat al-waṣl von الْ, bekommt es ein Kasra: لِمَنِ. */
  'p_1787184718572': {
    sentAr: 'لِمَنِ الْكِتَابُ؟',
    sentDe: 'Wem gehört das Buch?'
  },

  /* ===================================================================
     Bayna Yadayk 1, Kapitel 1 und 2 — geschrieben am 16.09.2026 (Wartung Mi)

     Elias hat die beiden Kapitel am 16.09.2026 um 20:20 freigeschaltet; damit
     kamen 39 Wörter ohne Satz ins Fenster. Alle Sätze unten benutzen
     ausschließlich Wörter aus madina-1 Kapitel 1–12 (sein bestätigter Stand)
     oder aus eben diesen beiden Kapiteln.

     Bauformen bewusst eng gehalten: einfacher Verbalsatz (Verb + Subjekt im
     Nominativ + Objekt im Akkusativ), Iḍāfa und Nominalsatz mit نَعْت. Kein
     Passiv, kein Nebensatz, keine Form aus späteren Kapiteln.
     =================================================================== */

  /* نَظَرَ — anschauen · Verbalsatz mit إِلَى, das den Genitiv verlangt. */
  '45972': {
    sentAr: 'نَظَرَ الطَّالِبُ إِلَى النَّجْمِ.',
    sentDe: 'Der Student schaute zum Stern.'
  },

  /* اِسْتَمَعَ — zuhören · dasselbe Muster: اِسْتَمَعَ إِلَى + Genitiv. */
  '45973': {
    sentAr: 'اِسْتَمَعَ الْوَلَدُ إِلَى الْمُدَرِّسِ.',
    sentDe: 'Der Junge hörte dem Lehrer zu.'
  },

  /* أَعَادَ — wiederholen · Objekt im Akkusativ (مَفْعُول بِهِ). */
  '45974': {
    sentAr: 'أَعَادَ الطَّالِبُ الْجُمْلَةَ.',
    sentDe: 'Der Student wiederholte den Satz.'
  },

  /* أَشَارَ — zeigen · أَشَارَ إِلَى ist die feste Verbindung. */
  '45975': {
    sentAr: 'أَشَارَ الْمُدَرِّسُ إِلَى الْبَابِ.',
    sentDe: 'Der Lehrer zeigte auf die Tür.'
  },

  /* وَضَعَ — legen · Objekt im Akkusativ, dazu عَلَى mit Genitiv. */
  '45976': {
    sentAr: 'وَضَعَ التَّاجِرُ الْقَلَمَ عَلَى الْمَكْتَبِ.',
    sentDe: 'Der Händler legte den Stift auf den Schreibtisch.'
  },

  /* سَمِعَ — hören · direktes Objekt, ohne Präposition (anders als اِسْتَمَعَ). */
  '45977': {
    sentAr: 'سَمِعَ الرَّجُلُ الْمُؤَذِّنَ.',
    sentDe: 'Der Mann hörte den Gebetsrufer.'
  },

  /* رَتَّبَ — ordnen · Objekt im Akkusativ. */
  '45978': {
    sentAr: 'رَتَّبَ الطَّالِبُ الْغُرْفَةَ.',
    sentDe: 'Der Student ordnete das Zimmer.'
  },

  /* تَبَادَلَ — austauschen · مَعَ verlangt den Genitiv. */
  '45979': {
    sentAr: 'تَبَادَلَ الطَّالِبُ الْكِتَابَ مَعَ الصَّدِيقِ.',
    sentDe: 'Der Student tauschte das Buch mit dem Freund.'
  },

  /* أَجَابَ — antworten · der Angesprochene steht im Akkusativ. */
  '45980': {
    sentAr: 'أَجَابَ الطَّالِبُ الْمُدَرِّسَ.',
    sentDe: 'Der Student antwortete dem Lehrer.'
  },

  /* قَرَأَ — lesen · der einfachste Verbalsatz des Kapitels. */
  '45981': {
    sentAr: 'قَرَأَ الْوَلَدُ الْكِتَابَ.',
    sentDe: 'Der Junge las das Buch.'
  },

  /* مَرَّ — vorbeigehen · kein Objekt, dafür فِي mit Genitiv.
     ⚠️ Gegenwartsform gewählt, nicht مَرَّ. Der Iʿrāb-Erklärer liest das
     dreibuchstabige مَرَّ mit Šadda ohne geladenes Buch als Nomen und macht
     daraus einen مُبْتَدَأ — dann stünde am Satz eine falsche Zerlegung.
     يَمُرُّ trägt das يَـ und ist eindeutig ein Verb. Befund vom 16.09.2026
     steht im maintenance-log.
     ⭐ 17.09.2026 nachgemessen: MIT bayna-yadayk-1 — dem Buch dieser Karte —
     liest der Erklärer مَرَّ richtig als فِعْل, nur ohne das Buch nicht. Ohne
     das Buch erscheint die Karte aber gar nicht. Die Gegenwartsform war also
     nicht nötig, schadet aber nicht; einen Eintrag in VERBEN braucht kein Satz. */
  '45982': {
    sentAr: 'يَمُرُّ الْحِمَارُ فِي الشَّارِعِ.',
    sentDe: 'Der Esel geht auf der Straße vorbei.'
  },

  /* نَسَخَ — kopieren · Objekt im Akkusativ. */
  '45983': {
    sentAr: 'نَسَخَ الطَّالِبُ الْجُمْلَةَ.',
    sentDe: 'Der Student kopierte den Satz.'
  },

  /* أَخٌ — Bruder · zeigt die Iḍāfa: الْأَخُ wird zum مُضَاف, الطَّالِبِ zum مُضَاف إِلَيْهِ. */
  '45984': {
    sentAr: 'أَخُ الطَّالِبِ طَبِيبٌ.',
    sentDe: 'Der Bruder des Studenten ist Arzt.'
  },

  /* صَدِيقٌ — Freund · Nominalsatz mit نَعْت und Präposition. */
  '45985': {
    sentAr: 'الصَّدِيقُ الْجَدِيدُ فِي الْمَدْرَسَةِ.',
    sentDe: 'Der neue Freund ist in der Schule.'
  },

  /* أُخْتٌ — Schwester · Iḍāfa als مُبْتَدَأ, dazu فِي mit Genitiv. */
  '45986': {
    sentAr: 'أُخْتُ الْوَلَدِ فِي الْجَامِعَةِ.',
    sentDe: 'Die Schwester des Jungen ist in der Universität.'
  },

  /* صُورَةٌ — Bild · Iḍāfa als مُبْتَدَأ, خَبَر im Nominativ. */
  '45987': {
    sentAr: 'صُورَةُ الْمَسْجِدِ جَمِيلَةٌ.',
    sentDe: 'Das Bild der Moschee ist schön.'
  },

  /* جَوَابٌ — Antwort · Iḍāfa als مُبْتَدَأ. */
  '45988': {
    sentAr: 'جَوَابُ الطَّالِبِ سَهْلٌ.',
    sentDe: 'Die Antwort des Studenten ist leicht.'
  },

  /* جُمْلَةٌ — Satz · Iḍāfa als مُبْتَدَأ, فِي mit Genitiv als خَبَر. */
  '45989': {
    sentAr: 'جُمْلَةُ الْمُدَرِّسِ فِي الْكِتَابِ.',
    sentDe: 'Der Satz des Lehrers steht im Buch.'
  },

  /* وَحْدَةٌ — Kapitel / Einheit · Iḍāfa, خَبَر mit Präposition. */
  '45990': {
    sentAr: 'وَحْدَةُ الْكِتَابِ فِي الْفَصْلِ.',
    sentDe: 'Die Einheit des Buches ist im Klassenzimmer.'
  },

  /* جِنْسِيَّةٌ — Nationalität · Frage mit مَا über einer Iḍāfa. */
  '45991': {
    sentAr: 'مَا جِنْسِيَّةُ الطَّالِبِ؟',
    sentDe: 'Welche Nationalität hat der Student?'
  },

  /* مُهَنْدِسٌ — Ingenieur · Nominalsatz mit فِي. */
  '45992': {
    sentAr: 'الْمُهَنْدِسُ فِي الْمَكْتَبِ.',
    sentDe: 'Der Ingenieur ist im Büro.'
  },

  /* تَدْرِيبٌ — Übung · نَعْت im Nominativ, خَبَر im Nominativ. */
  '45993': {
    sentAr: 'التَّدْرِيبُ الْجَدِيدُ سَهْلٌ.',
    sentDe: 'Die neue Übung ist leicht.'
  },

  /* عَدَدٌ — Zahl · Hinweiswort als مُبْتَدَأ. */
  '45994': {
    sentAr: 'هَذَا عَدَدٌ كَبِيرٌ.',
    sentDe: 'Das ist eine große Zahl.'
  },

  /* مِثَالٌ — Beispiel · Hinweiswort als مُبْتَدَأ, نَعْت dahinter. */
  '45995': {
    sentAr: 'هَذَا مِثَالٌ سَهْلٌ.',
    sentDe: 'Dies ist ein leichtes Beispiel.'
  },

  /* رَقْمٌ — Nummer · Iḍāfa als مُبْتَدَأ. */
  '45996': {
    sentAr: 'رَقْمُ الْبَيْتِ جَدِيدٌ.',
    sentDe: 'Die Hausnummer ist neu.'
  },

  /* عَلَامَةٌ — Zeichen · Nominalsatz mit عَلَى und Genitiv. */
  '45997': {
    sentAr: 'الْعَلَامَةُ عَلَى الْوَرَقِ.',
    sentDe: 'Das Zeichen ist auf dem Papier.'
  },

  /* سَأَلَ — fragen · der Gefragte steht im Akkusativ. */
  '45998': {
    sentAr: 'سَأَلَ الْمُدَرِّسُ الطَّالِبَ.',
    sentDe: 'Der Lehrer fragte den Studenten.'
  },

  /* تَوَضَّأَ — Wudu machen · kein Objekt, فِي mit Genitiv. */
  '45999': {
    sentAr: 'تَوَضَّأَ الرَّجُلُ فِي الْحَمَّامِ.',
    sentDe: 'Der Mann machte Wudu im Badezimmer.'
  },

  /* صَلَّى — beten · kein Objekt, فِي mit Genitiv. */
  '46000': {
    sentAr: 'صَلَّى الْإِمَامُ فِي الْمَسْجِدِ.',
    sentDe: 'Der Imam betete in der Moschee.'
  },

  /* فَعَلَ — tun · Frage mit مَاذَا vor dem Verbalsatz. */
  '46001': {
    sentAr: 'مَاذَا فَعَلَ الطَّالِبُ؟',
    sentDe: 'Was tat der Student?'
  },

  /* أُسْرَةٌ — Familie · Iḍāfa als مُبْتَدَأ. */
  '46002': {
    sentAr: 'أُسْرَةُ الْمُدَرِّسِ فِي الْبَيْتِ.',
    sentDe: 'Die Familie des Lehrers ist im Haus.'
  },

  /* وَالِدَةٌ — Mutter · einfacher Nominalsatz mit فِي.
     ⚠️ Keine Iḍāfa: وَالِدَة hat das Muster فَاعِلَة, und der Iʿrāb-Erklärer
     liest es deshalb als Adjektiv — ein folgendes Wort würde zum نَعْت
     erklärt statt zum مُضَاف إِلَيْه. Befund vom 16.09.2026 im
     maintenance-log; bis er behoben ist, bleibt der Satz ohne Iḍāfa.
     ✅ 17.09.2026 nachgemessen: schuld war nicht das Muster, sondern die
     Artikelerkennung — وَالِدَةُ galt als „وَ + الـ", also als bestimmt, und
     ein bestimmtes Wort kann kein مُضَاف sein. Behoben in js/irab.js
     (artikelWiderlegt, geeicht in pruefe-saetze.js). Der Satz bleibt, wie er
     ist; eine Iḍāfa mit وَالِد/وَالِدَة zerlegt der Erklärer jetzt richtig. */
  '46003': {
    sentAr: 'الْوَالِدَةُ فِي الْمَطْبَخِ.',
    sentDe: 'Die Mutter ist in der Küche.'
  },

  /* جَدٌّ — Großvater · Iḍāfa als مُبْتَدَأ, خَبَر im Nominativ. */
  '46004': {
    sentAr: 'جَدُّ الطَّالِبِ مَرِيضٌ.',
    sentDe: 'Der Großvater des Studenten ist krank.'
  },

  /* ابْنَةٌ — Tochter · Iḍāfa als مُبْتَدَأ. */
  '46005': {
    sentAr: 'اِبْنَةُ التَّاجِرِ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Tochter des Händlers ist in der Schule.'
  },

  /* مُعَلِّمٌ — Lehrer · Nominalsatz mit فِي. */
  '46006': {
    sentAr: 'الْمُعَلِّمُ فِي الْفَصْلِ.',
    sentDe: 'Der Lehrer ist im Klassenzimmer.'
  },

  /* مِعْطَفٌ — Mantel · نَعْت im Nominativ, عَلَى mit Genitiv. */
  '46007': {
    sentAr: 'الْمِعْطَفُ الْجَدِيدُ عَلَى السَّرِيرِ.',
    sentDe: 'Der neue Mantel ist auf dem Bett.'
  },

  /* جَدَّةٌ — Großmutter · Iḍāfa als مُبْتَدَأ. */
  '46008': {
    sentAr: 'جَدَّةُ الْبِنْتِ فِي الْغُرْفَةِ.',
    sentDe: 'Die Großmutter des Mädchens ist im Zimmer.'
  },

  /* نَظَّارَةٌ — Brille · Iḍāfa als مُبْتَدَأ, عَلَى mit Genitiv. */
  '46009': {
    sentAr: 'نَظَّارَةُ الطَّبِيبِ عَلَى الْمَكْتَبِ.',
    sentDe: 'Die Brille des Arztes ist auf dem Schreibtisch.'
  },

  /* وَالِدٌ — Vater · Nominalsatz, خَبَر im Nominativ.
     ⚠️ Wie bei وَالِدَة oben: das Muster فَاعِل lässt den Iʿrāb-Erklärer
     وَالِد für ein Adjektiv halten, ein folgendes Wort würde zum نَعْت.
     Deshalb hier ohne Iḍāfa.
     ✅ 17.09.2026: behoben — die Ursache war die Artikelerkennung, nicht das
     Muster (siehe den Kommentar bei 46003 oben). */
  '46010': {
    sentAr: 'الْوَالِدُ مُهَنْدِسٌ.',
    sentDe: 'Der Vater ist Ingenieur.'
  },

  /* ==================================================================
   * LÄNGERE SÄTZE FÜR DEN SATZ-MODUS (16.09.2026) — Schlüssel satz-lang-NN
   * ==================================================================
   *
   * Sie gehören zu KEINER Vokabel. js/saetze.js holt sie über das Präfix
   * `satz-lang-` in alleSaetze(); js/buecher.js hängt sie an kein Wort.
   *
   * Elias am 16.09.2026 zu einer Tipp-Aufgabe: „hier sollte es auch ein etwas
   * längerer satz sein mit mehr mudaf bzw etwas einfach schwieriger damit man
   * so super leicht es einfach per ausschluss prinzip machen kann". Auf
   * „Ich schreibe neue, längere Sätze, nur mit Wörtern, die du schon hast"
   * (18:55:17): „mach das".
   *
   * ⛔ KEIN ZEICHEN SELBST VOKALISIERT. Jede Form steht GENAU SO (mit ihrer
   * Endung) in einem Satz seines Lehrbuchs (mb1-…) oder in einem Wortfeld
   * seines Bestands (W:id.feld). Sätze, die eine Sitzung oder die Wartung
   * geschrieben hat, zählen NICHT als Beleg — sonst belegt sich ein Fehler
   * selbst. Maßstab wie am 19.08.2026 [[zitat_ueber_die_stelle]]; bewacht von
   * test-satzmodus-schwerer.mjs (Abschnitt „Längere Sätze").
   *
   * ⭐ Was sie schwerer macht, jeweils mit Absicht:
   *   - zwei مُضَاف in einem Satz, eines davon nach حَرْف جَرّ — genau das
   *     Beispiel seines Lehrers: عَلَى مَكْتَبِ الْمُدَرِّسِ (Folge 07, 12:57,
   *     Regel harf-jarr-idafa-01);
   *   - ein نَعْت im Genitiv hinter dem مُضَاف إِلَيْهِ (الطَّالِبِ الْجَدِيدِ): im
   *     Genitiv, aber KEIN مُضَاف إِلَيْهِ — wer nur nach der Kasra tippt, liegt
   *     falsch;
   *   - Frage und Antwort als ein Eintrag (drei مُضَاف).
   * ⛔ Nicht „… وَ …": der Satzteil nach وَ bekommt vom Iʿrāb-Erklärer keine
   *   Rolle. Zwei Sätze mit Punkt statt dessen.
   * ⛔ Verworfen: حَقِيبَةُ الطَّالِبِ الْجَمِيلَةُ عَلَى الْمَكْتَبِ. — richtig
   *   (الْجَمِيلَةُ gehört zu حَقِيبَةُ), aber der Erklärer bezieht es auf
   *   الطَّالِبِ und erwartet eine Kasra; die Übung würde Falsches lehren.
   * Länge 4 bis 8 Wörter; der Maßstab in pruefe-saetze.js ist der längste
   * Buchsatz (10). */

  /* حَقِيبَةُ mb1-27-3 · الطَّالِبِ mb1-46-2 · الْجَدِيدِ mb1-51-1 · عَلَى mb1-27-2 ·
     مَكْتَبِ mb1-27-2 · الْمُدَرِّسِ mb1-27-2 · فِي mb1-21-1 · الْفَصْلِ mb1-25-2 */
  'satz-lang-01': {
    sentAr: 'حَقِيبَةُ الطَّالِبِ الْجَدِيدِ عَلَى مَكْتَبِ الْمُدَرِّسِ فِي الْفَصْلِ.',
    sentDe: 'Die Tasche des neuen Studenten ist auf dem Schreibtisch des Lehrers im Klassenzimmer.'
  },

  /* مَفَاتِيحُ W:45756.pl · السَّيَّارَةِ mb1-30-2 · عَلَى mb1-27-2 · مَكْتَبِ mb1-27-2 ·
     الْمُدِيرِ mb1-25-2 · فِي mb1-21-1 · الْمَدْرَسَةِ mb1-42-3 */
  'satz-lang-02': {
    sentAr: 'مَفَاتِيحُ السَّيَّارَةِ عَلَى مَكْتَبِ الْمُدِيرِ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Schlüssel des Autos sind auf dem Schreibtisch des Direktors in der Schule.'
  },

  /* بِنْتُ mb1-63-2 · الْمُدَرِّسِ mb1-27-2 · طَالِبَةٌ W:45763.femSg ·
     مُجْتَهِدَةٌ W:45881.femSg · فِي mb1-21-1 · الْمَدْرَسَةِ mb1-42-3 */
  'satz-lang-03': {
    sentAr: 'بِنْتُ الْمُدَرِّسِ طَالِبَةٌ مُجْتَهِدَةٌ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Tochter des Lehrers ist eine fleißige Schülerin in der Schule.'
  },

  /* بَيْتُ mb1-42-3 · الْمُدَرِّسِ mb1-27-2 · كَبِيرٌ W:45798.ar · الطَّالِبِ mb1-46-2 ·
     صَغِيرٌ W:45797.ar */
  'satz-lang-04': {
    sentAr: 'بَيْتُ الْمُدَرِّسِ كَبِيرٌ. بَيْتُ الطَّالِبِ صَغِيرٌ.',
    sentDe: 'Das Haus des Lehrers ist groß. Das Haus des Studenten ist klein.'
  },

  /* أَيْنَ mb1-21-1 · كِتَابُ mb1-27-1 · الْمُدَرِّسِ mb1-27-2 · عَلَى mb1-27-2 ·
     مَكْتَبِ mb1-27-2 · الْمُدِيرِ mb1-25-2 */
  'satz-lang-05': {
    sentAr: 'أَيْنَ كِتَابُ الْمُدَرِّسِ؟ كِتَابُ الْمُدَرِّسِ عَلَى مَكْتَبِ الْمُدِيرِ.',
    sentDe: 'Wo ist das Buch des Lehrers? Das Buch des Lehrers ist auf dem Schreibtisch des Direktors.'
  },

  /* بِنْتُ mb1-63-2 · الْمُدِيرِ mb1-25-2 · طَبِيبَةٌ W:45761.femSg ·
     مَشْهُورَةٌ W:45882.femSg · فِي mb1-21-1 · الْمَدِينَةِ mb1-29-1 */
  'satz-lang-06': {
    sentAr: 'بِنْتُ الْمُدِيرِ طَبِيبَةٌ مَشْهُورَةٌ فِي الْمَدِينَةِ.',
    sentDe: 'Die Tochter des Direktors ist eine berühmte Ärztin in der Stadt.'
  },

  /* كِتَابُ mb1-27-1 · الطَّالِبِ mb1-46-2 · الْجَدِيدِ mb1-51-1 · فِي mb1-21-1 ·
     الْحَقِيبَةِ mb1-61-4 · عَلَى mb1-27-2 · الْمَكْتَبِ mb1-27-3 */
  'satz-lang-07': {
    sentAr: 'كِتَابُ الطَّالِبِ الْجَدِيدِ فِي الْحَقِيبَةِ عَلَى الْمَكْتَبِ.',
    sentDe: 'Das Buch des neuen Studenten ist in der Tasche auf dem Schreibtisch.'
  },

  /* بَيْتُ mb1-42-3 · التَّاجِرِ mb1-42-2 · قَرِيبٌ W:45793.ar · مِنَ mb1-24-1 ·
     الْمَسْجِدِ mb1-42-3 */
  'satz-lang-08': {
    sentAr: 'بَيْتُ التَّاجِرِ قَرِيبٌ مِنَ الْمَسْجِدِ.',
    sentDe: 'Das Haus des Händlers ist nahe bei der Moschee.'
  },

  /* ---------- Nur noch schwere Iḍāfa-Aufgaben (22.09.2026) ----------
   * Elias zu „Tippe alle Mudaf an": „lieber die schwereren, generell alle sollen
   * so sein bei mudaf und ilayhi". Seitdem stellt der Modus `idafa` nur noch
   * Aufgaben mit MEHR ALS EINEM Treffer (js/uebung.js). Von 46 blieben 10 —
   * deshalb diese zehn Sätze, jeder mit mindestens zwei مُضَاف und zwei
   * مُضَاف إِلَيْه. Gleiches Verfahren wie satz-lang-01 … 08: jede Form steht so
   * in seinem Buch (Madina 1 bis Kapitel 12) oder einem Wortfeld seines Bestands;
   * geprüft mit derselben Analyse wie in der App (kein Widerspruch).
   * Ortsangaben (vor, hinter, unter) zählen als مُضَاف — seine Entscheidung
   * vom 19.09.2026 (Karte zarf-als-mudaf-01). */

  /* كِتَابُ mb1-27-1 · الطَّالِبِ mb1-46-2 · تَحْتَ mb1-27-3 · مَكْتَبِ mb1-27-2 ·
     الْمُدَرِّسِ mb1-27-2 */
  'satz-lang-09': {
    sentAr: 'كِتَابُ الطَّالِبِ تَحْتَ مَكْتَبِ الْمُدَرِّسِ.',
    sentDe: 'Das Buch des Studenten ist unter dem Schreibtisch des Lehrers.'
  },

  /* بَيْتُ mb1-42-3 · الْمُدِيرِ mb1-25-2 · أَمَامَ mb1-42-3 · الْمَسْجِدِ mb1-42-3 */
  'satz-lang-10': {
    sentAr: 'بَيْتُ الْمُدِيرِ أَمَامَ الْمَسْجِدِ.',
    sentDe: 'Das Haus des Direktors ist vor der Moschee.'
  },

  /* حَقِيبَةُ mb1-27-3 · الْمُدَرِّسِ mb1-27-2 · تَحْتَ mb1-27-3 · الْمَكْتَبِ mb1-27-3 */
  'satz-lang-11': {
    sentAr: 'حَقِيبَةُ الْمُدَرِّسِ تَحْتَ الْمَكْتَبِ.',
    sentDe: 'Die Tasche des Lehrers ist unter dem Schreibtisch.'
  },

  /* مَفَاتِيحُ W:45756.pl · الْبَيْتِ mb1-61-3 · عَلَى mb1-27-2 · مَكْتَبِ mb1-27-2 ·
     الطَّبِيبِ mb1-42-2 */
  'satz-lang-12': {
    sentAr: 'مَفَاتِيحُ الْبَيْتِ عَلَى مَكْتَبِ الطَّبِيبِ.',
    sentDe: 'Die Schlüssel des Hauses sind auf dem Schreibtisch des Arztes.'
  },

  /* دَفْتَرُ mb1-27-2 · الطَّالِبِ mb1-46-2 · الْجَدِيدِ mb1-51-1 · عَلَى mb1-27-2 ·
     مَكْتَبِ mb1-27-2 · الْمُدِيرِ mb1-25-2 */
  'satz-lang-13': {
    sentAr: 'دَفْتَرُ الطَّالِبِ الْجَدِيدِ عَلَى مَكْتَبِ الْمُدِيرِ.',
    sentDe: 'Das Heft des neuen Studenten ist auf dem Schreibtisch des Direktors.'
  },

  /* مَسْجِدُ mb1-29-1 · الْمَدِينَةِ mb1-29-1 · أَمَامَ mb1-42-3 · الْمَدْرَسَةِ mb1-42-3 */
  'satz-lang-14': {
    sentAr: 'مَسْجِدُ الْمَدِينَةِ أَمَامَ الْمَدْرَسَةِ.',
    sentDe: 'Die Moschee der Stadt ist vor der Schule.'
  },

  /* كِتَابُ mb1-27-1 · الْمُدِيرِ mb1-25-2 · تَحْتَ mb1-27-3 · مَكْتَبِ mb1-27-2 ·
     الْمُدَرِّسِ mb1-27-2 · فِي mb1-21-1 · الْفَصْلِ mb1-25-2 */
  'satz-lang-15': {
    sentAr: 'كِتَابُ الْمُدِيرِ تَحْتَ مَكْتَبِ الْمُدَرِّسِ فِي الْفَصْلِ.',
    sentDe: 'Das Buch des Direktors ist unter dem Schreibtisch des Lehrers im Klassenzimmer.'
  },

  /* بَيْتُ mb1-42-3 · الْمُدَرِّسِ mb1-27-2 · أَمَامَ mb1-42-3 · الْمَسْجِدِ mb1-42-3 ·
     وَبَيْتُ mb1-42-3 · الْمُدِيرِ mb1-25-2 · خَلْفَ mb1-42-3 · الْمَدْرَسَةِ mb1-42-3 */
  'satz-lang-16': {
    sentAr: 'بَيْتُ الْمُدَرِّسِ أَمَامَ الْمَسْجِدِ وَبَيْتُ الْمُدِيرِ خَلْفَ الْمَدْرَسَةِ.',
    sentDe: 'Das Haus des Lehrers ist vor der Moschee, und das Haus des Direktors ist hinter der Schule.'
  },

  /* حَقِيبَةُ mb1-27-3 · التَّاجِرِ mb1-42-2 · أَمَامَ mb1-42-3 · الْبَيْتِ mb1-61-3 */
  'satz-lang-17': {
    sentAr: 'حَقِيبَةُ التَّاجِرِ أَمَامَ الْبَيْتِ.',
    sentDe: 'Die Tasche des Händlers ist vor dem Haus.'
  },

  /* كِتَابُ mb1-27-1 · الطَّبِيبِ mb1-42-2 · عَلَى mb1-27-2 · مَكْتَبِ mb1-27-2 ·
     التَّاجِرِ mb1-42-2 */
  'satz-lang-18': {
    sentAr: 'كِتَابُ الطَّبِيبِ عَلَى مَكْتَبِ التَّاجِرِ.',
    sentDe: 'Das Buch des Arztes ist auf dem Schreibtisch des Händlers.'
  },

  /* ---------- Übung 5 „alle Genitive": بِ, عَنْ, كَ (25.09.2026) ----------
   * Die Übung verlangt zwei Genitive aus zwei Gründen (Präposition, Iḍāfa,
   * نَعْت …). Für بِ, عَنْ und كَ gab es keinen solchen Satz. Elias: „dann mach
   * die noch fertig". Durchgesehen, ohne Treffer: Bayna Yadayk 1 Einheit 1–4
   * (Buchseiten 1–108), Madina 1 Lektion 1–12, Musterlösung, Grammatik-Heft.
   * Deshalb seine Notfall-Regel vom 24.09.2026: „du kannst auch sätze erfinden
   * hauptsache sie bestehen aus meinen vokabeln und sind halt logisch und mit
   * den richtigen grammatikregeln aber das eher als notfall wenn es in allen
   * büchern wirklich nichts gibt".
   * Verfahren wie oben: jede Form steht so in seinem Buch oder einer seiner
   * Karten. Neu seit heute (test-satzmodus-schwerer.mjs 2g): auch seine
   * BESTELLTEN Fachbegriff-Karten sind Wortfelder (عَنْ = gram-harf-an), und
   * eine Präposition, die er als Karte hat (بِ, كَ), darf vor einer belegten
   * Form stehen — كَالْمَدْرَسَةِ = كَ + الْمَدْرَسَةِ. Keine Ḥaraka ist neu.
   * ⚠️ عَنْ steht hier vor مَكْتَبِ (ohne Artikel), also mit Sukūn wie auf
   * seiner Karte — vor الْ hieße es عَنِ, und diese Form steht in keinem Buch. */

  /* تَذْهَبُ by1-82-5 · بِنْتُ mb1-63-2 · الْمُدَرِّسِ mb1-27-2 · إِلَى mb1-25-2 ·
     الْمَدْرَسَةِ mb1-42-3 · بِالْحَافِلَةِ by1-82-6 */
  'satz-lang-19': {
    sentAr: 'تَذْهَبُ بِنْتُ الْمُدَرِّسِ إِلَى الْمَدْرَسَةِ بِالْحَافِلَةِ.',
    sentDe: 'Die Tochter des Lehrers fährt mit dem Bus zur Schule.'
  },

  /* حَقِيبَةُ mb1-27-3 · الطَّالِبِ mb1-46-2 · بَعِيدَةٌ W:45794.femSg ·
     عَنْ W:gram-harf-an.ar · مَكْتَبِ mb1-27-2 · الْمُدَرِّسِ mb1-27-2 */
  'satz-lang-20': {
    sentAr: 'حَقِيبَةُ الطَّالِبِ بَعِيدَةٌ عَنْ مَكْتَبِ الْمُدَرِّسِ.',
    sentDe: 'Die Tasche des Studenten ist weit weg vom Schreibtisch des Lehrers.'
  },

  /* بَيْتُ mb1-42-3 · الْمُدِيرِ mb1-25-2 · كَبِيرٌ W:45798.ar ·
     كَالْمَدْرَسَةِ = كَ W:gram-harf-ka.ar + الْمَدْرَسَةِ mb1-42-3 */
  'satz-lang-21': {
    sentAr: 'بَيْتُ الْمُدِيرِ كَبِيرٌ كَالْمَدْرَسَةِ.',
    sentDe: 'Das Haus des Direktors ist groß wie die Schule.'
  },

  /* ---------- Verneinung (17.12.2026, Folge 40, verb-verneinung-01) ----------
   * Elias zur neuen Übung 23 „Verneinung einsetzen“, auf meinen Satz „Die Übung wäre also klein, bis
   * mehr Sätze mit Verben dazukommen“: „mach selbst einfach ein paar“. Gebaut aus Sätzen, die er
   * schon hat: jede Wortform steht genau so in einem vorhandenen Satz (Beleg dahinter), dazu nur
   * مَا vor einem Verb der Vergangenheit und لَا vor einem Verb der Gegenwart — die Regel aus Folge 40
   * (33:15) und dem Schlüssel 2 (L4 S. 18, L11 S. 50). Keine Ḥaraka ohne Beleg. Das Deutsch ist meins. */

  /* مَا mb1-63-1 · خَرَجَ الْمُدَرِّسُ mb1-25-2 · مِنَ mb1-24-1 · الْفَصْلِ mb1-25-2 */
  'satz-lang-22': {
    sentAr: 'مَا خَرَجَ الْمُدَرِّسُ مِنَ الْفَصْلِ.',
    sentDe: 'Der Lehrer verließ das Klassenzimmer nicht.'
  },
  /* مَا mb1-63-1 · جَلَسَتِ الطَّالِبَةُ mb1-66-1 · فِي mb1-21-1 · الْفَصْلِ mb1-25-2 */
  'satz-lang-23': {
    sentAr: 'مَا جَلَسَتِ الطَّالِبَةُ فِي الْفَصْلِ.',
    sentDe: 'Die Studentin setzte sich nicht ins Klassenzimmer.'
  },
  /* مَا mb1-63-1 · ذَهَبَ mb1-71-1 · الطَّالِبُ mb1-17-1 · إِلَى mb1-25-2 · الْمَطْعَمِ mb1-69-1 */
  'satz-lang-24': {
    sentAr: 'مَا ذَهَبَ الطَّالِبُ إِلَى الْمَطْعَمِ.',
    sentDe: 'Der Student ging nicht ins Restaurant.'
  },
  /* الطُّلَّابُ ذَهَبُوا إِلَى الْمَطْعَمِ mb1-71-1 · مَا mb1-63-1 */
  'satz-lang-25': {
    sentAr: 'الطُّلَّابُ مَا ذَهَبُوا إِلَى الْمَطْعَمِ.',
    sentDe: 'Die Studenten gingen nicht ins Restaurant.'
  },
  /* هُوَ mb1-27-2 · لَا mb1-13-1 · يَقْرَأُ by1-108-1 · الْقُرْآنَ by1-85-4 */
  'satz-lang-26': {
    sentAr: 'هُوَ لَا يَقْرَأُ الْقُرْآنَ.',
    sentDe: 'Er liest den Koran nicht.'
  },
  /* لَا mb1-13-1 · يَسْتَيْقِظُ طَاهِرٌ عِنْدَ الْفَجْرِ by1-102-1 */
  'satz-lang-27': {
    sentAr: 'لَا يَسْتَيْقِظُ طَاهِرٌ عِنْدَ الْفَجْرِ.',
    sentDe: 'Tahir wacht nicht bei der Morgendämmerung auf.'
  },
  /* هُوَ mb1-27-2 · لَا mb1-13-1 · يَغْسِلُ by1-85-2 · الْمَلَابِسَ by1-84-8 */
  'satz-lang-28': {
    sentAr: 'هُوَ لَا يَغْسِلُ الْمَلَابِسَ.',
    sentDe: 'Er wäscht die Kleidung nicht.'
  },

  /* ---------- Bayna Yadayk 1, Kapitel 3 (20.09.2026) ----------
     Elias: „ja mach die beispielsätze". Die elf Wörter des Kapitels hatten
     keinen. Jedes fremde Wort im Satz ist eine im Bestand nachgemessene
     Form; am neuen Wort setzt nur der Artikel und die Kasusendung an. */
  '46011': { sentAr: 'سَكَنَ الطَّالِبُ فِي الْبَيْتِ.', sentDe: 'Der Student wohnte im Haus.' },
  '46012': { sentAr: 'أَرَادَ الْوَلَدُ الْكِتَابَ.', sentDe: 'Der Junge wollte das Buch.' },
  '46013': { sentAr: 'السَّكَنُ قَرِيبٌ مِنَ الْمَسْجِدِ.', sentDe: 'Die Unterkunft ist nah bei der Moschee.' },
  '46014': { sentAr: 'الْمَسْجِدُ فِي الْحَيِّ.', sentDe: 'Die Moschee ist im Viertel.' },
  '46015': { sentAr: 'الشَّقَّةُ صَغِيرَةٌ.', sentDe: 'Die Wohnung ist klein.' },
  '46016': { sentAr: 'السِّتَارَةُ فِي الْغُرْفَةِ.', sentDe: 'Der Vorhang ist im Zimmer.' },
  '46017': { sentAr: 'السَّجَّادَةُ فِي الْمَسْجِدِ.', sentDe: 'Der Teppich ist in der Moschee.' },
  '46018': { sentAr: 'الْفُرْنُ فِي الْمَطْبَخِ.', sentDe: 'Der Ofen ist in der Küche.' },
  '46019': { sentAr: 'هَذَا الدَّوْرُ جَدِيدٌ.', sentDe: 'Dieses Stockwerk ist neu.' },
  '46020': { sentAr: 'نَظَرَ الْوَلَدُ إِلَى الْمِرْآةِ.', sentDe: 'Der Junge schaute in den Spiegel.' },
  '48611': { sentAr: 'السَّخَّانُ فِي الْحَمَّامِ.', sentDe: 'Der Boiler ist im Badezimmer.' },

  /* ---------- Bayna Yadayk 1, Kapitel 4 (23.09.2026) ----------
     Er hat das Kapitel am 23.09. um 20:17 angehakt; die Routine
     „neue Kapitel" hat den Auftrag um 21:35 erteilt. Alle 13 Wörter hatten
     keinen Satz.

     ⛔ HERKUNFT: kein Zeichen ist hier von Hand vokalisiert. Jedes fremde Wort
     im Satz steht so im Bestand (madina-1 Kapitel 1–12 oder bayna-yadayk-1
     Kapitel 1–3), die weiblichen Adjektivformen als `femSg` im Abzug. Daran
     setzen nur die zwei Umformungen an, die diese Datei überall benutzt:
     unbestimmt → bestimmt und das erste Wort einer Iḍāfa.
     Die sieben Verben stehen in ihrer Perfektform aus dem Abzug (`past`). */
  '46021': { sentAr: 'نَامَ الطِّفْلُ فِي الْغُرْفَةِ.', sentDe: 'Das Kind schlief im Zimmer.' },
  '46022': { sentAr: 'اِسْتَيْقَظَ الطَّالِبُ الْمُجْتَهِدُ.', sentDe: 'Der fleißige Student wachte auf.' },
  '46023': { sentAr: 'ذَهَبَ الْمُدَرِّسُ إِلَى الْمَدْرَسَةِ.', sentDe: 'Der Lehrer ging zur Schule.' },
  '46024': { sentAr: 'كَنَسَ الْوَلَدُ الْغُرْفَةَ.', sentDe: 'Der Junge fegte das Zimmer.' },
  '46025': { sentAr: 'غَسَلَ الرَّجُلُ السَّيَّارَةَ.', sentDe: 'Der Mann wusch das Auto.' },
  '46026': { sentAr: 'كَوَى الْمُعَلِّمُ الْمِعْطَفَ.', sentDe: 'Der Lehrer bügelte den Mantel.' },
  '46027': { sentAr: 'شَاهَدَ الْوَلَدُ التِّلْفَازَ.', sentDe: 'Der Junge schaute den Fernseher an.' },
  /* ⭐ Bewusst eine Iḍāfa: سَاعَةُ trägt kein Tanwīn, weil ein zweites Nomen
     folgt — dieselbe Regel mudaf-ohne-al-01 wie bei زَوْجَةُ التَّاجِرِ. */
  '46028': { sentAr: 'سَاعَةُ الْمُدَرِّسِ صَغِيرَةٌ.', sentDe: 'Die Uhr des Lehrers ist klein.' },
  '46029': { sentAr: 'قَرَأَ الطَّالِبُ الصَّحِيفَةَ.', sentDe: 'Der Student las die Zeitung.' },
  '46030': { sentAr: 'الْحَافِلَةُ فِي الشَّارِعِ.', sentDe: 'Der Bus ist auf der Straße.' },
  '46031': { sentAr: 'ذَهَبَ الطَّالِبُ إِلَى الْمَدِينَةِ فِي الْعُطْلَةِ.', sentDe: 'Der Student fuhr in den Ferien in die Stadt.' },
  '46032': { sentAr: 'التِّلْفَازُ فِي الْغُرْفَةِ.', sentDe: 'Der Fernseher ist im Zimmer.' },
  '46033': { sentAr: 'الطَّبَقُ فِي الْمَطْبَخِ.', sentDe: 'Der Teller ist in der Küche.' },

  /* ---------- Bayna Yadayk 1, Kapitel 5 (30.09.2026) ----------
     Er hat das Kapitel am 30.09. um 01:01 angehakt; die Routine
     „neue Kapitel" hat den Auftrag um 14:09 erteilt. Alle 17 Wörter hatten
     keinen Satz. Das Kapitel handelt vom Essen.

     ⛔ HERKUNFT: kein Zeichen ist hier von Hand vokalisiert. Jedes fremde Wort
     im Satz steht so im Bestand (madina-1 Kapitel 1–12 oder bayna-yadayk-1
     Kapitel 1–4), die weiblichen Adjektivformen als `femSg` im Abzug
     (كَبِيرَةٌ = W:45798.femSg). الْأُسْرَةِ steht wörtlich so in
     lehrbuch-saetze.js (كَمْ أَفْرَادُ الْأُسْرَةِ؟). Daran setzen nur die
     zwei Umformungen an, die diese Datei überall benutzt: unbestimmt →
     bestimmt und das erste Wort einer Iḍāfa. Die fünf Verben stehen in ihrer
     Perfektform aus dem Abzug (`past`).

     ⭐ جَوْعَانُ und شَبْعَانُ stehen bewusst als خَبَر eines Nominalsatzes:
     beide sind die Adjektive auf ـانُ, die kein Tanwīn bekommen
     (adjektive-an-ohne-tanwin-01 — der Lehrer nennt „hungrig" dort selbst).
     كِيلُو ist unveränderlich und steht deshalb als خَبَر ohne Endung. */
  '46034': { sentAr: 'أَكَلَ الْوَلَدُ اللَّحْمَ.', sentDe: 'Der Junge aß das Fleisch.' },
  /* ⭐ طَلَبَ und طَالِبٌ sind dieselbe Wurzel ط ل ب — der Satz zeigt es. */
  '46035': { sentAr: 'طَلَبَ الطَّالِبُ الْكِتَابَ.', sentDe: 'Der Student verlangte das Buch.' },
  '46036': { sentAr: 'فَضَّلَ الرَّجُلُ الشَّايَ.', sentDe: 'Der Mann bevorzugte den Tee.' },
  '46037': { sentAr: 'شَرِبَ الطِّفْلُ اللَّبَنَ.', sentDe: 'Das Kind trank die Milch.' },
  /* ⛔ Bewusst die Gegenwartsform aus dem Abzug (`present`), nicht حَوَّلَ:
     ohne Ḥarakāt fällt حَوَّلَ mit حَوْلَ („um … herum", quran-Wortschatz 49839)
     zusammen, und der Iʿrāb-Erklärer las das Verb dann als مُبْتَدَأ (مُضَاف)
     — je nach Buchauswahl eine andere Zerlegung desselben Satzes
     (pruefe-saetze.js, Abschnitt LEXIKON-VERGLEICH, gemessen 30.09.2026).
     يُحَوِّلُ hat ein anderes Gerüst und ist eindeutig.
     [[skelettvergleich_wirft_information_weg]] */
  '46038': { sentAr: 'يُحَوِّلُ الْمُدَرِّسُ الْجُمْلَةَ.', sentDe: 'Der Lehrer wandelt den Satz um.' },
  '46039': { sentAr: 'اللَّحْمُ عَلَى الطَّبَقِ.', sentDe: 'Das Fleisch ist auf dem Teller.' },
  '46040': { sentAr: 'الْعِنَبُ فِي السُّوقِ.', sentDe: 'Die Trauben sind auf dem Markt.' },
  '46041': { sentAr: 'السَّلَطَةُ عَلَى الْمَائِدَةِ.', sentDe: 'Der Salat ist auf dem Tisch.' },
  /* ⭐ Bewusst eine Iḍāfa: مَائِدَةُ trägt kein Tanwīn, weil ein zweites Nomen
     folgt — dieselbe Regel mudaf-ohne-al-01 wie bei زَوْجَةُ التَّاجِرِ. */
  '46042': { sentAr: 'مَائِدَةُ الْأُسْرَةِ كَبِيرَةٌ.', sentDe: 'Der Tisch der Familie ist groß.' },
  '46043': { sentAr: 'الْوَلَدُ جَوْعَانُ.', sentDe: 'Der Junge ist hungrig.' },
  '46044': { sentAr: 'الرَّجُلُ شَبْعَانُ.', sentDe: 'Der Mann ist satt.' },
  '46045': { sentAr: 'الْفَتَى نَحِيفٌ.', sentDe: 'Der junge Mann ist dünn.' },
  '46046': { sentAr: 'وَزْنُ الْحَقِيبَةِ ثَقِيلٌ.', sentDe: 'Das Gewicht der Tasche ist schwer.' },
  /* ⬜ كِيلُو (46047) bekommt BEWUSST keinen Satz — und das ist kein Vergessen.
     Geschrieben war „وَزْنُ اللَّحْمِ كِيلُو." (Iḍāfa als مُبْتَدَأ, كِيلُو als
     خَبَر). `pruefe-saetze.js` meldet daran: „كِيلُو ist خَبَر, das verlangt
     raf, gelesen: -". Das Wort ist ein Fremdwort auf Wāw und damit
     unveränderlich — genau wie أَمْرِيكَا auf Alif. `endungUnsichtbar()` in
     `js/irab.js:943` kennt aber nur vier Fälle: die fünf Nomen, das Yāʾ des
     Sprechers, اِسْم مَقْصُور (ى) und „endet auf Alif". Ein fünfter Fall
     „endet auf Wāw" fehlt.
     ⛔ NICHT hier repariert: `endungUnsichtbar()` wird auch von `js/saetze.js`
     und `js/uebung.js` gelesen — eine Änderung wirkt in der App, nicht nur im
     Prüfer. Das ist Elias' Entscheidung, nicht die dieser Routine.
     Solange bleibt كِيلُو ohne Satz; der Punkt steht im Bericht vom 30.09.2026.
     [[skelettvergleich_wirft_information_weg]] */
  '46048': { sentAr: 'الْجَمَلُ سَمِينٌ.', sentDe: 'Das Kamel ist fett.' },
  '48614': { sentAr: 'الشَّرَابُ بَارِدٌ.', sentDe: 'Das Getränk ist kalt.' },
  '48624': { sentAr: 'وَجْبَةُ الطِّفْلِ فِي الْمَطْبَخِ.', sentDe: 'Die Mahlzeit des Kindes ist in der Küche.' },

  /* bayna-yadayk-1 Kapitel 6 und 7 (Wartung So, 27.12.2026) — vorausgeschrieben:
     seine Angabe ist Kapitel 4, das Fenster reicht bis 7. Jeder Satz nimmt
     außer dem Kartenwort nur Wörter aus madina-1 1–20 und bayna-yadayk-1 1–4,
     in der Schreibung, die dort steht. Die Verben stehen in ihrer
     Perfektform aus dem Abzug (`past`).
     ⭐ كَانَ (46061) bewusst mit einem Präpositionalausdruck als خَبَر: ein
     Nomen als خَبَر stünde im Akkusativ, und den hat er noch nicht
     (uebAkkusativBekannt() in js/uebung.js). اِسْتَطَاعَ (46049) nimmt das
     masdar قِرَاءَةٌ als Objekt — ein Nebensatz mit أَنْ wäre eine Bauform,
     die er nicht kennt. */
  '46049': { sentAr: 'اِسْتَطَاعَ الطَّالِبُ الْقِرَاءَةَ.', sentDe: 'Der Student war zum Lesen fähig.' },
  '46050': { sentAr: 'عَمِلَ الْفَلَّاحُ فِي الْحَقْلِ.', sentDe: 'Der Bauer arbeitete auf dem Feld.' },
  '46051': { sentAr: 'سَافَرَ التَّاجِرُ إِلَى الْمَدِينَةِ.', sentDe: 'Der Händler reiste in die Stadt.' },
  '46052': { sentAr: 'اِنْتَظَرَ الرَّجُلُ الْحَافِلَةَ.', sentDe: 'Der Mann wartete auf den Bus.' },
  '46053': { sentAr: 'فِكْرَةُ الطَّالِبِ جَمِيلَةٌ.', sentDe: 'Die Idee des Studenten ist schön.' },
  '46054': { sentAr: 'الطَّالِبُ كَسْلَانُ.', sentDe: 'Der Student ist faul.' },
  '46055': { sentAr: 'اللَّيْلُ طَوِيلٌ.', sentDe: 'Die Nacht ist lang.' },
  '46056': { sentAr: 'الْمُنَبِّهُ عَلَى الْمَكْتَبِ.', sentDe: 'Der Wecker ist auf dem Schreibtisch.' },
  '46057': { sentAr: 'بَدَأَ الدَّرْسُ.', sentDe: 'Der Unterricht begann.' },
  '46058': { sentAr: 'اِنْتَهَى الدَّرْسُ.', sentDe: 'Der Unterricht ging zu Ende.' },
  '46059': { sentAr: 'دَرَسَ الطَّالِبُ الْعَرَبِيَّةَ.', sentDe: 'Der Student lernte Arabisch.' },
  /* ⭐ دَرَّسَ und مُدَرِّسٌ sind dieselbe Wurzel mit derselben Schadda — der Satz zeigt es. */
  '46060': { sentAr: 'دَرَّسَ الْمُدَرِّسُ الْعَرَبِيَّةَ.', sentDe: 'Der Lehrer unterrichtete Arabisch.' },
  '46061': { sentAr: 'كَانَ الْمُدَرِّسُ فِي الْفَصْلِ.', sentDe: 'Der Lehrer war im Klassenzimmer.' },
  '46062': { sentAr: 'أَكْمَلَ الطَّالِبُ الْجُمْلَةَ.', sentDe: 'Der Student vervollständigte den Satz.' },
  '46063': { sentAr: 'صَحَّحَ الْمُدَرِّسُ الْجَوَابَ.', sentDe: 'Der Lehrer korrigierte die Antwort.' },
  '46064': { sentAr: 'هَذَا عَامٌ جَدِيدٌ.', sentDe: 'Dies ist ein neues Jahr.' },
  '46065': { sentAr: 'الْحِصَّةُ طَوِيلَةٌ.', sentDe: 'Die Unterrichtsstunde ist lang.' },
  '46066': { sentAr: 'الْكُلِّيَّةُ فِي الْجَامِعَةِ.', sentDe: 'Die Fakultät ist in der Universität.' },
  '46067': { sentAr: 'الْوَقْتُ قَصِيرٌ.', sentDe: 'Die Zeit ist kurz.' },
  '46068': { sentAr: 'الِاسْتِرَاحَةُ قَصِيرَةٌ.', sentDe: 'Die Pause ist kurz.' },
  '46069': { sentAr: 'الْحَاسُوبُ عَلَى الْمَكْتَبِ.', sentDe: 'Der Computer ist auf dem Schreibtisch.' },
  '46071': { sentAr: 'اللَّوْحَةُ فِي الْفَصْلِ.', sentDe: 'Die Pinnwand ist im Klassenzimmer.' },
  '46072': { sentAr: 'الْجَدْوَلُ عَلَى الْبَابِ.', sentDe: 'Der Stundenplan ist an der Tür.' },
  '46073': { sentAr: 'الْمَادَّةُ سَهْلَةٌ.', sentDe: 'Das Fach ist leicht.' },
  '46074': { sentAr: 'الثَّقَافَةُ الْعَرَبِيَّةُ جَمِيلَةٌ.', sentDe: 'Die arabische Kultur ist schön.' },
  '46075': { sentAr: 'الِاخْتِبَارُ صَعْبٌ.', sentDe: 'Der Test ist schwierig.' },
  '46076': { sentAr: 'الْمُخْتَبَرُ فِي الْمَدْرَسَةِ.', sentDe: 'Das Labor ist in der Schule.' },
  '46077': { sentAr: 'الصَّفُّ كَبِيرٌ.', sentDe: 'Die Klasse ist groß.' },

  /* ========================================================================
     BEISPIELSÄTZE FÜR DIE FACHBEGRIFFE (22.09.2026)
     ========================================================================
     Elias mit dem Bild einer Fachbegriff-Karte, auf der nur eine Eselsbrücke
     stand: „kein beispielsatz, sorge dafür das alle ien beispielsatz haben"

     Gemessen an dem Abend: von 232 Karten, die die App lädt, hatten **25**
     keinen — alle 25 Fachbegriffe, keine einzige der 171 Buchvokabeln.

     ⭐ ZUGEORDNET, NICHT VERFASST. Die fünf Sätze unten standen schon in dieser
     Datei; sie gehörten nur einer Buchvokabel und nicht dem Fachbegriff, der
     genau von ihnen handelt. Ein Satz wie „الْمُبْتَدَأُ مَرْفُوعٌ." erklärt
     beide Begriffe zugleich — er darf deshalb zweimal stehen.
     ⛔ Kein Wort daran ist geändert, keine Ḥaraka gesetzt. Die Herkunft steht
     je Zeile dabei, damit nachprüfbar bleibt, dass hier nichts erfunden wurde.

     ⚠️ Was NICHT eingetragen wurde, obwohl die Wortsuche es vorschlug:
     · حَرْفٌ → „حَرْفُ الْكَلِمَةِ جَدِيدٌ." — dort heißt حَرْف **Buchstabe**,
       die Karte meint aber die Wortart **Partikel**. Gleiches Wort, andere
       Bedeutung.
     · فِعْلٌ → „مَاذَا فَعَلَ الطَّالِبُ؟" — dort steht das **Verb** فَعَلَ,
       nicht das **Nomen** فِعْلٌ.
     Beide wären Treffer auf die Schreibung und nicht auf den Begriff gewesen.
     [[stichworttreffer_ist_kein_inhaltstreffer]]

     ⬜ Die übrigen 20 warten auf verfasste Sätze. Die Auflagen dafür stehen im
     Kopf dieser Datei (nur Wörter, die er hat · vollständig vokalisiert · nur
     Bauformen, die er kennt) und gelten unverändert. `node
     werkzeuge/pruefe-beispielsaetze.mjs` zählt sie. */
  'gram-majrur':  { sentAr: 'الْاِسْمُ بَعْدَ فِي مَجْرُورٌ.', sentDe: 'Das Nomen nach „fī" steht im Genitiv.' },        /* = 50472 */
  'gram-marfu':   { sentAr: 'الْمُبْتَدَأُ مَرْفُوعٌ.',        sentDe: 'Das Mubtadaʾ steht im Nominativ.' },             /* = 50470 */
  /* ⚠️ Die beiden deutschen Sätze tragen typografische Anführungszeichen ‚…‘
     (U+201A / U+2018) — genau wie im Original bei 50428 und 50467. Beim ersten
     Eintragen war das schließende ‘ zu einem geraden ' geworden, und das
     beendet den String mitten im Satz: „SyntaxError: Unexpected identifier
     'ist'". Die ganze Datei hätte nicht mehr geladen, und mit ihr kein einziger
     Beispielsatz. `node --check` hat es sofort gefunden. */
  'gram-nat':     { sentAr: 'الْجَدِيدُ نَعْتٌ لِلْكِتَابِ.',  sentDe: '‚Neu‘ ist ein Attribut zum Buch.' },              /* = 50428 */
  'gram-mubtada': { sentAr: 'الْبَيْتُ مُبْتَدَأٌ.',           sentDe: '‚Das Haus‘ ist ein Mubtadaʾ.' },                  /* = 50467 */
  'gram-mansub':  { sentAr: 'هَذَا الْاِسْمُ مَنْصُوبٌ.',      sentDe: 'Dieses Nomen steht im Akkusativ.' },             /* = 50471 */

  /* ------------------------------------------------------------------------
     DIE DREI PLURAL-NAMEN (13.10.2026) — Karten vom 12.10.2026, sein Auftrag
     steht in FACHBEGRIFF_AUFTRAG (data/fachbegriffe.js). Der Satz zeigt das
     PHÄNOMEN, nicht das Wort: in Kurssätzen kommt der Fachname nicht vor.
     Alle drei sind Buchsätze aus Madina 1, Kapitel 13, von einem Skript
     wörtlich aus lehrbuch-saetze.js kopiert — kein Wort geändert, keine
     Ḥaraka gesetzt:
       gram-jam-mudhakkar-salim ← mb1-68-2 (an diesem Satz fragt sein Lehrer in
                                  Folge 25 bei 13:21 nach der Pluralform)
       gram-jam-muannath-salim  ← mb1-75-7
       gram-jam-taksir          ← mb1-69-2 (Beispielzeile der Übung 1) */
  'gram-jam-mudhakkar-salim': { sentAr: 'أَهُمْ مُجْتَهِدُونَ؟ نَعَمْ، هُمْ مُجْتَهِدُونَ.', sentDe: 'Sind sie fleißig? Ja, sie sind fleißig.' },
  'gram-jam-muannath-salim': { sentAr: 'هَؤُلَاءِ طَبِيبَاتٌ. أَزْوَاجُهُنَّ مُدَرِّسُونَ.', sentDe: 'Das sind Ärztinnen. Ihre Ehemänner sind Lehrer.' },
  'gram-jam-taksir': { sentAr: 'هَذَا طَالِبٌ. هَؤُلَاءِ طُلَّابٌ.', sentDe: 'Das ist ein Student. Das sind Studenten.' },

  /* >>> KORAN-HAEUFIGSTE-ANFANG (erzeugt, nicht von Hand ändern — siehe den Kopf des Abschnitts) */
  /* ------------------------------------------------------------------------
     „KORAN HÄUFIGSTE" — DIE ERSTEN 30 KARTEN (12.10.2026)

     Die Gruppe (Elias, 11.10.2026: „ja bau die ersten 100 wörter ein")
     bekommt wie jede neue Vokabel das volle Programm (VOLLES-PROGRAMM.md,
     Punkt A9). Gemeint sind die 30 Wörter, die als EIGENE Karte der Gruppe
     stehen, weil er noch keine Buchkarte desselben Wortes hat.

     15 davon haben einen Satz. Die anderen 15 bleiben MIT ABSICHT leer, und
     der Grund steht bei jeder einzelnen — meist: die Bauform, in der das Wort
     lebt (Bedingungssatz, Nebensatz, Akkusativ nach der Partikel, zwei
     Objekte), hat er im Unterricht noch nicht. A9: „Lieber kein Satz als ein
     gestellter." Die Eselsbrücken zeigen diese Wörter an Versen, die er
     auswendig kann.

     ⛔ HERKUNFT: kein Zeichen ist hier von Hand vokalisiert.
     Jede Wortform stammt von der Karte, aus einem vorhandenen Satz (Lehrbuch
     oder diese Datei) oder aus einer von vier Umformungen, die vorher am
     vorhandenen Satzbestand (580 Sätze) geeicht wurden:
       unbestimmt -> bestimmt                 75 Wörter gleich
       bestimmtes Nomen -> Genitiv/Akkusativ  34 und 11 gleich
       erstes Wort einer Genitivverbindung    40 gleich
       bi- vor bestimmtem Genitiv             2 gleich
     Die wenigen Abweichungen der Eichung (2, 1, 2) waren keine Fehler der
     Umformung, sondern andere Wörter mit denselben Buchstaben (Mann/Bein,
     Frau/Spiegel) und eine andere Schreibung des Verbindungs-Alif.

     Zwei Sätze (kh-005, kh-028) sind wörtlich die der Buchkarten 45968 und
     45944: das ist dasselbe Wort, und schaltet er ihr Kapitel frei, steht die
     Buchkarte für das Wort und bringt denselben Satz mit.

     Erzeugt aus einer Vorlage mit Verweisen (satz-vorlage-30.json) durch
     satz-aufloesen.mjs; beides liegt noch lokal unter
     data-ersatz/arbeit/koran-zwischenordner/.
     ------------------------------------------------------------------------ */

  /* اللَّهُ — Allah („Koran häufigste", Rang 2)
     Genitivverbindung als Aussage, gebaut wie der Satz aus seinem Buch (Madina
     1, S. 28: das Buch Allahs). Das erste Wort der Verbindung trägt kein
     Tanwin, der Gottesname steht im Genitiv. */
  'kh-002': {
    sentAr: 'الْمَسْجِدُ بَيْتُ اللَّهِ.',
    sentDe: 'Die Moschee ist das Haus Allahs.'
  },

  /* kh-004 · إِنَّ — gewiss, wahrlich („Koran häufigste", Rang 6)
     KEIN SATZ, mit Absicht. Nach dieser Partikel steht das Subjekt im Akkusativ. Diese Regel hat er im
     Unterricht noch nicht; ein Satz ohne sie ließe sich nicht erklären und
     bekäme keine Markierung. Die Eselsbrücken zeigen das Wort an Versen, die
     er auswendig kann. */

  /* قَالَ — sagen („Koran häufigste", Rang 7)
     Derselbe Satz wie bei der Buchkarte 45968, die dasselbe Wort ist: schaltet
     er ihr Kapitel frei, steht sie für das Wort und bringt genau diesen Satz
     mit. */
  'kh-005': {
    sentAr: 'قَالَ الْمُدَرِّسُ.',
    sentDe: 'Der Lehrer sagte.'
  },

  /* kh-009 · كَانَ — sein („Koran häufigste", Rang 10)
     KEIN SATZ, mit Absicht. Dieses Verb setzt die Aussage in den Akkusativ (kana und seine
     Schwestern). Die Regel hat er noch nicht; der Satz bekäme eine falsche
     oder keine Erklärung. */

  /* رَبٌّ — Herr („Koran häufigste", Rang 11)
     Genitivverbindung als Aussage. Die zwei letzten Wörter kennt er aus an-Nas
     (114:1), dort im Genitiv; hier steht das erste im Nominativ, weil es die
     Aussage des Satzes ist. */
  'kh-011': {
    sentAr: 'اللَّهُ رَبُّ النَّاسِ.',
    sentDe: 'Allah ist der Herr der Menschen.'
  },

  /* kh-015 · إِنْ — wenn, falls · nicht (Verneinung) („Koran häufigste", Rang 14)
     KEIN SATZ, mit Absicht. Bedingungssatz: zwei Teilsätze, das Verb in einer Form, die er noch nicht
     hat. Kein Satz mit seinen Bauformen möglich. */

  /* kh-016 · أَنْ — dass („Koran häufigste", Rang 16)
     KEIN SATZ, mit Absicht. Leitet einen Nebensatz ein und verlangt die Gegenwartsform auf Fatha.
     Nebensätze und diese Form hat er noch nicht. */

  /* kh-017 · إِلَّا — außer; nur („Koran häufigste", Rang 15)
     KEIN SATZ, mit Absicht. Ausnahmesatz (nichts … außer): die Regel dazu hat er noch nicht. Die
     Eselsbrücke nutzt das Glaubensbekenntnis, das er kennt. */

  /* آمَنَ — glauben („Koran häufigste", Rang 17)
     Einfacher Verbalsatz. Das Verb verbindet sich mit bi-: glauben AN heißt
     arabisch glauben MIT. Nach dem Kasra des bi- wird der Gottesname hell
     gesprochen. */
  'kh-018': {
    sentAr: 'آمَنَ الرَّجُلُ بِاللَّهِ.',
    sentDe: 'Der Mann glaubte an Allah.'
  },

  /* أَرْضٌ — Erde, Land („Koran häufigste", Rang 20)
     Das Wort ist weiblich, obwohl es kein Ta marbuta trägt: darum das
     weibliche Hinweiswort und das weibliche Adjektiv. */
  'kh-021': {
    sentAr: 'هَذِهِ أَرْضٌ جَمِيلَةٌ.',
    sentDe: 'Das ist ein schönes Land.'
  },

  /* kh-022 · قَدْ — schon, gewiss (vor dem Verb) („Koran häufigste", Rang 21)
     KEIN SATZ, mit Absicht. Steht nur vor einem Verb und färbt dessen Bedeutung (schon, gewiss). Dafür
     gibt es noch keine Regel aus seinem Unterricht; ein Satz ließe sich nicht
     markieren. */

  /* kh-023 · إِذَا — wenn, sobald („Koran häufigste", Rang 22)
     KEIN SATZ, mit Absicht. Zeit- und Bedingungssatz mit zwei Teilsätzen. Diese Bauform hat er noch
     nicht. */

  /* قَوْمٌ — Volk, Leute („Koran häufigste", Rang 24)
     Nominalsatz mit Ortsangabe. Mit dem Artikel fällt das Tanwin, nach der
     Genitivpartikel steht der Genitiv. */
  'kh-024': {
    sentAr: 'الْقَوْمُ فِي الْمَسْجِدِ.',
    sentDe: 'Die Leute sind in der Moschee.'
  },

  /* آيَةٌ — Zeichen; Vers („Koran häufigste", Rang 25)
     Weibliches Hinweiswort, weil das Wort auf Ta marbuta endet. Vor dem
     Artikel bekommt min ein Fatha: mina l-. */
  'kh-025': {
    sentAr: 'هَذِهِ آيَةٌ مِنَ الْكِتَابِ.',
    sentDe: 'Das ist ein Vers aus dem Buch.'
  },

  /* kh-026 · عَلِمَ — wissen („Koran häufigste", Rang 26)
     KEIN SATZ, mit Absicht. Das Verb braucht ein Objekt (etwas wissen). In seinem Bestand steht kein
     Wort, das dazu natürlich passt; lieber kein Satz als ein gestellter. */

  /* kh-027 · أَنَّ — dass („Koran häufigste", Rang 27)
     KEIN SATZ, mit Absicht. Leitet einen Nebensatz ein, dessen Subjekt im Akkusativ steht. Nebensätze
     und diese Regel hat er noch nicht. */

  /* كُلٌّ — jeder; alle („Koran häufigste", Rang 28)
     Derselbe Satz wie bei der Buchkarte 45944, die dasselbe Wort ist. Das Wort
     steht als erstes einer Genitivverbindung; das zweite ist unbestimmt und
     trägt darum Tanwin im Genitiv. */
  'kh-028': {
    sentAr: 'كُلُّ طَالِبٍ فِي الْمَدْرَسَةِ.',
    sentDe: 'Jeder Student ist in der Schule.'
  },

  /* kh-029 · لَمْ — nicht (Vergangenheit) („Koran häufigste", Rang 29)
     KEIN SATZ, mit Absicht. Verneint die Vergangenheit, verlangt aber die Gegenwartsform mit Sukun am
     Ende. Diese Form hat er noch nicht. Die Eselsbrücke nutzt al-Ikhlas
     (112:3). */

  /* kh-030 · جَعَلَ — machen; einsetzen („Koran häufigste", Rang 30)
     KEIN SATZ, mit Absicht. Das Verb nimmt zwei Objekte (jemanden zu etwas machen). Diese Bauform hat
     er noch nicht. */

  /* ثُمَّ — dann, danach („Koran häufigste", Rang 31)
     Der Satz aus seinem Buch (Madina 1, S. 25), nur mit diesem Wort an der
     Stelle von wa-: erst das eine, DANN das andere. Im zweiten Verb steckt das
     er. */
  'kh-031': {
    sentAr: 'خَرَجَ الْمُدَرِّسُ مِنَ الْفَصْلِ ثُمَّ ذَهَبَ إِلَى الْمُدِيرِ.',
    sentDe: 'Der Lehrer verließ das Klassenzimmer, dann ging er zum Direktor.'
  },

  /* kh-035 · عَذَابٌ — Strafe, Qual („Koran häufigste", Rang 33)
     KEIN SATZ, mit Absicht. Abstraktes Wort; ein natürlicher Satz bräuchte Wörter wie Feuer oder
     schwer, die nicht in seinem Bestand stehen. Die Eselsbrücken zeigen es an
     Versen aus al-Mulk. */

  /* kh-038 · نَفْسٌ — Seele; selbst („Koran häufigste", Rang 36)
     KEIN SATZ, mit Absicht. Abstraktes Wort mit zwei Bedeutungen (Seele; selbst). Ein Satz mit seinen
     Wörtern wäre gestellt. */

  /* كَفَرَ — nicht glauben, leugnen; undankbar sein („Koran häufigste", Rang 37)
     Das Gegenstück zum Satz von glauben, mit derselben Bauform: auch dieses
     Verb verbindet sich mit bi-. */
  'kh-039': {
    sentAr: 'كَفَرَ الرَّجُلُ بِاللَّهِ.',
    sentDe: 'Der Mann glaubte nicht an Allah.'
  },

  /* شَيْءٌ — Sache, Ding; etwas („Koran häufigste", Rang 38)
     Hinweiswort, unbestimmtes Nomen, Adjektiv: das Adjektiv folgt dem Nomen in
     allem, auch im Tanwin. */
  'kh-040': {
    sentAr: 'هَذَا شَيْءٌ جَدِيدٌ.',
    sentDe: 'Das ist eine neue Sache.'
  },

  /* أَوْ — oder („Koran häufigste", Rang 39)
     Das Wort steht zwischen zwei gleich gebauten Ortsangaben. Beide
     Genitivpartikeln verlangen den Genitiv. */
  'kh-041': {
    sentAr: 'الْكِتَابُ عَلَى الْمَكْتَبِ أَوْ فِي الْحَقِيبَةِ.',
    sentDe: 'Das Buch ist auf dem Schreibtisch oder in der Tasche.'
  },

  /* جَاءَ — kommen („Koran häufigste", Rang 40)
     Einfacher Verbalsatz: Verb, Handelnder im Nominativ, Ziel mit ila und
     Genitiv. */
  'kh-042': {
    sentAr: 'جَاءَ الضَّيْفُ إِلَى الْبَيْتِ.',
    sentDe: 'Der Gast kam zum Haus.'
  },

  /* kh-043 · عَمِلَ — tun, handeln („Koran häufigste", Rang 41)
     KEIN SATZ, mit Absicht. Auf der Karte heißt es tun, handeln; im Alltag meist arbeiten. Ein
     Alltagssatz zeigte die andere Bedeutung, ein Satz im Sinn des Korans
     bräuchte ein Objekt, das er noch nicht bilden kann. */

  /* kh-044 · آتَى — geben („Koran häufigste", Rang 42)
     KEIN SATZ, mit Absicht. Das Verb nimmt zwei Objekte (jemandem etwas geben). Diese Bauform hat er
     noch nicht. */

  /* رَأَى — sehen („Koran häufigste", Rang 43)
     Verbalsatz mit Objekt: der Handelnde im Nominativ, das Objekt im
     Akkusativ. Das Verb endet auf Alif maqsura. */
  'kh-045': {
    sentAr: 'رَأَى الطَّالِبُ الْمُدَرِّسَ فِي السُّوقِ.',
    sentDe: 'Der Student sah den Lehrer auf dem Markt.'
  },

  /* أَتَى — kommen („Koran häufigste", Rang 44)
     Einfacher Verbalsatz mit Ziel. Das Verb endet auf Alif maqsura, wie das
     Verb für sehen. */
  'kh-046': {
    sentAr: 'أَتَى الرَّجُلُ إِلَى الْمَسْجِدِ.',
    sentDe: 'Der Mann kam zur Moschee.'
  },

  /* kh-048 · بَيْنَ — zwischen („Koran häufigste", Rang 46)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort. Es braucht zwei
     Dinge, zwischen denen etwas liegt; ein dafür neu gebauter Satz wäre
     gestellt. Die Eselsbrücken zeigen das Wort in Āyat al-Kursī. */

  /* kh-049 · حَقٌّ — Wahrheit; Recht („Koran häufigste", Rang 47)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an einem Vers, den er auswendig
     kann. */

  /* قَبْلَ — vor; zuvor („Koran häufigste", Rang 48)
     Ein vorhandener Satz (bei der Karte 50196), in dem das Wort schon steht —
     wörtlich übernommen. Nach der Zeitangabe steht das Nomen im Genitiv. */
  'kh-054': {
    sentAr: 'اِسْتَذْكَرَ الطَّالِبُ دُرُوسَهُ قَبْلَ الِامْتِحَانِ.',
    sentDe: 'Der Student wiederholte seine Lektionen vor der Prüfung.'
  },

  /* kh-051 · إِذْ — als (damals) („Koran häufigste", Rang 50)
     KEIN SATZ, mit Absicht. Leitet eine Erzählung von früher ein („als … geschah“). Diese Bauform hat
     er im Unterricht noch nicht, und in seinem Satzbestand steht kein Satz
     damit. */

  /* kh-052 · شَاءَ — wollen („Koran häufigste", Rang 51)
     KEIN SATZ, mit Absicht. Im Koran steht das Verb fast immer mit Allah als Handelndem; in seinem
     Satzbestand steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an Wendungen, die er täglich sagt. */

  /* kh-055 · مُؤْمِنٌ — gläubig; Gläubiger („Koran häufigste", Rang 54)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Titeln, die er kennt. */

  /* kh-056 · لَوْ — wenn (nur gedacht) („Koran häufigste", Rang 55)
     KEIN SATZ, mit Absicht. Leitet einen Bedingungssatz ein, der nicht eingetreten ist.
     Bedingungssätze hat er im Unterricht noch nicht; ein Satz ohne sie ließe
     sich nicht erklären. */

  /* kh-058 · خَلَقَ — erschaffen („Koran häufigste", Rang 56)
     KEIN SATZ, mit Absicht. Im Koran steht das Verb mit Allah als Handelndem; in seinem Satzbestand
     steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an Versen und einer Dua, die er kann. */

  /* kh-059 · أَنْزَلَ — herabsenden („Koran häufigste", Rang 57)
     KEIN SATZ, mit Absicht. Im Koran steht das Verb mit Allah als Handelndem; in seinem Satzbestand
     steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an einem Vers und einer Dua, die er kann. */

  /* kh-060 · سَبِيلٌ — Weg („Koran häufigste", Rang 58)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an einer Wendung, die er kennt. */

  /* kh-061 · كَذَّبَ — für Lüge erklären, leugnen („Koran häufigste", Rang 59)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Versen, die er auswendig
     kann. */

  /* kh-062 · دَعَا — rufen; anrufen, bitten („Koran häufigste", Rang 60)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Wörtern, die er täglich
     benutzt. */

  /* أَمْرٌ — Befehl; Angelegenheit („Koran häufigste", Rang 61)
     Ein vorhandener Satz (bei der Karte 50192), in dem das Wort schon steht —
     wörtlich übernommen. Mit li- davor steht es im Genitiv; zugleich ist es
     das erste Wort einer Genitivverbindung und trägt darum kein Tanwin. */
  'kh-063': {
    sentAr: 'الِامْتِثَالُ لِأَمْرِ اللَّهِ وَاجِبٌ.',
    sentDe: 'Die Befolgung des Befehls Allahs ist Pflicht.'
  },

  /* kh-064 · اِتَّقَى — sich hüten; (Allah) fürchten („Koran häufigste", Rang 62)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Begriffen, die er kennt. */

  /* kh-105 · عَلِيمٌ — wissend, allwissend („Koran häufigste", Rang 63)
     KEIN SATZ, mit Absicht. Im Koran steht das Wort als Eigenschaft Allahs; in seinem Satzbestand
     steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an einem Vers, den er auswendig kann. */

  /* بَعْضٌ — einige; ein Teil („Koran häufigste", Rang 66)
     Derselbe Satz wie bei der Buchkarte 50285, die dasselbe Wort ist. Das Wort
     steht als erstes einer Genitivverbindung, ohne Tanwin; das Wort danach
     steht im Genitiv. */
  'kh-067': {
    sentAr: 'بَعْضُ الطُّلَّابِ فِي الْمَدْرَسَةِ.',
    sentDe: 'Einige der Studenten sind in der Schule.'
  },

  /* kh-068 · لَمَّا — als; nachdem („Koran häufigste", Rang 67)
     KEIN SATZ, mit Absicht. Leitet einen Nebensatz der Zeit ein („als … geschah, da …“). Diese Bauform
     hat er im Unterricht noch nicht. */

  /* kh-069 · أَيُّهَا — o (ihr) …! (Anrede) („Koran häufigste", Rang 68)
     KEIN SATZ, mit Absicht. Steht nur in der Anrede vor einem Wort mit Artikel. In seinem Satzbestand
     steht kein Satz damit; die Eselsbrücken zeigen es am Tashahhud und an
     al-Kāfirūn. */

  /* kh-071 · إِلَهٌ — Gott, Gottheit („Koran häufigste", Rang 70)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort. Der Satz, in dem es
     lebt, ist die Schahāda — und deren Bauform (die Verneinung der ganzen
     Gattung) hat er im Unterricht noch nicht. */

  /* kh-107 · جَنَّةٌ — Garten; Paradies („Koran häufigste", Rang 71)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an einem Begriff, den er kennt. */

  /* kh-072 · نَارٌ — Feuer („Koran häufigste", Rang 72)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an einem Vers, den er auswendig
     kann. */

  /* kh-073 · غَيْرُ — anderer als; nicht; außer („Koran häufigste", Rang 73)
     KEIN SATZ, mit Absicht. Macht aus dem Wort danach sein Gegenteil und wird selbst gebeugt. Diese
     Bauform hat er im Unterricht noch nicht; die Eselsbrücken zeigen sie an
     al-Fātiḥa. */

  /* kh-074 · هَدَى — rechtleiten, führen („Koran häufigste", Rang 74)
     KEIN SATZ, mit Absicht. Im Koran steht das Verb mit Allah als Handelndem; in seinem Satzbestand
     steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an al-Fātiḥa. */

  /* kh-108 · حَتَّى — bis; sodass („Koran häufigste", Rang 75)
     KEIN SATZ, mit Absicht. Steht vor einem Nomen im Genitiv oder vor einem Verb. Beide Bauformen hat
     er im Unterricht noch nicht; die Eselsbrücken zeigen sie an zwei Versen,
     die er auswendig kann. */

  /* kh-076 · أَمْ — oder (in Fragen) („Koran häufigste", Rang 77)
     KEIN SATZ, mit Absicht. Steht nur in Fragen mit zwei Möglichkeiten. In seinem Satzbestand steht
     keine solche Frage; die Eselsbrücken zeigen das Wort an al-Mulk. */

  /* مُوسَى — Mose (Musa) („Koran häufigste", Rang 78)
     Ein Satz aus seinem Buch (Madina 1, S. 46), in dem der Name schon steht —
     wörtlich übernommen. Mit li- davor heißt es „gehört Musa“; der Name selbst
     ändert sich dabei nicht. */
  'kh-077': {
    sentAr: 'هَذَا الْكِتَابُ لِعِيسَى وَذَلِكَ الْكِتَابُ لِمُوسَى.',
    sentDe: 'Dieses Buch gehört Isa und jenes Buch gehört Musa.'
  },

  /* kh-078 · اِتَّبَعَ — folgen („Koran häufigste", Rang 79)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Begriffen, die er kennt. */

  /* kh-079 · دُونَ — außer, anstelle von; unterhalb („Koran häufigste", Rang 80)
     KEIN SATZ, mit Absicht. Steht meist nach min vor einem Genitiv („anstelle von“). In seinem
     Satzbestand steht kein Satz damit; die Eselsbrücken zeigen es an al-Mulk. */

  /* kh-080 · آخِرٌ — letzter · (weibliche Form mit Artikel) das Jenseits („Koran häufigste", Rang 81)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen die weibliche Form an einem Vers,
     den er auswendig kann. */

  /* kh-082 · قَلْبٌ — Herz („Koran häufigste", Rang 82)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an seiner Dua. */

  /* عَبْدٌ — Diener, Knecht („Koran häufigste", Rang 83)
     Ein Satz aus seinem Buch (Bayna Yadayk 1, S. 30), in dem das Wort schon
     steht — als erster Teil des Namens Abdullah, „Diener Allahs“. Erstes Wort
     einer Genitivverbindung, darum ohne Tanwin. */
  'kh-083': {
    sentAr: 'وَهَذَا ابْنُهُ عَبْدُ اللهِ.',
    sentDe: 'Und das ist sein Sohn Abdullah.'
  },

  /* kh-084 · أَرْسَلَ — senden („Koran häufigste", Rang 84)
     KEIN SATZ, mit Absicht. Im Koran steht das Verb mit Allah als Handelndem; in seinem Satzbestand
     steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an al-Fīl. */

  /* kh-085 · أَهْلٌ — Leute, Angehörige („Koran häufigste", Rang 85)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Wendungen, die er kennt. */

  /* kh-086 · أَخَذَ — nehmen; ergreifen („Koran häufigste", Rang 86)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Āyat al-Kursī. */

  /* kh-087 · اِتَّخَذَ — sich nehmen, annehmen (als) („Koran häufigste", Rang 87)
     KEIN SATZ, mit Absicht. Verlangt zwei Objekte („jemanden als etwas nehmen“). Diese Bauform hat er
     im Unterricht noch nicht, und in seinem Satzbestand steht kein Satz damit. */

  /* kh-088 · لَعَلَّ — vielleicht; auf dass („Koran häufigste", Rang 88)
     KEIN SATZ, mit Absicht. Nach dieser Partikel steht das Subjekt im Akkusativ, meist als angehängtes
     Pronomen. Diese Regel hat er im Unterricht noch nicht. */

  /* kh-089 · بَلْ — vielmehr, sondern („Koran häufigste", Rang 89)
     KEIN SATZ, mit Absicht. Berichtigt einen vorangehenden Satz („nicht dies, sondern das“). In seinem
     Satzbestand steht kein solches Satzpaar; die Eselsbrücken zeigen das Wort
     an al-Mulk. */

  /* kh-090 · عَبَدَ — anbeten, dienen („Koran häufigste", Rang 90)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an al-Fātiḥa und al-Kāfirūn. */

  /* kh-092 · كَافِرُونَ — Ungläubige (Mehrzahl) („Koran häufigste", Rang 92)
     KEIN SATZ, mit Absicht. Die regelmäßige männliche Mehrzahl hat er im Unterricht noch nicht als
     Satzglied geübt; in seinem Satzbestand steht kein Satz mit diesem Wort.
     Die Eselsbrücken zeigen es an al-Kāfirūn. */

  /* kh-156 · مُبِينٌ — deutlich, klar („Koran häufigste", Rang 93)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an al-Mulk. */

  /* kh-094 · رَحْمَةٌ — Barmherzigkeit („Koran häufigste", Rang 94)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es am Gruß und am Tashahhud. */

  /* kh-095 · رَحِيمٌ — barmherzig („Koran häufigste", Rang 95)
     KEIN SATZ, mit Absicht. Im Koran steht das Wort als Eigenschaft Allahs; in seinem Satzbestand
     steht kein Satz damit, und ein neu gebauter wäre gestellt. Die
     Eselsbrücken zeigen es an der Basmala. */

  /* kh-096 · ظَلَمَ — Unrecht tun („Koran häufigste", Rang 96)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an Begriffen, die er kennt. */

  /* kh-098 · وَجَدَ — finden („Koran häufigste", Rang 98)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Verb; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an aḍ-Ḍuḥā. */

  /* kh-099 · أَجْرٌ — Lohn („Koran häufigste", Rang 99)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an at-Tīn und al-Mulk. */

  /* kh-100 · ظَالِمٌ — ungerecht; Frevler („Koran häufigste", Rang 100)
     KEIN SATZ, mit Absicht. In seinem Satzbestand steht kein Satz mit diesem Wort; ein neu gebauter
     wäre gestellt. Die Eselsbrücken zeigen es an einem Begriff, den er kennt. */

  /* <<< KORAN-HAEUFIGSTE-ENDE */

  /* <<< MEHRZAHL-DUAL-SAETZE (30.11.2026): Sätze für die Karten <id>#pl und <id>#du, kartenSatz() in js/kern.js */
  /* عَصَافِيرُ — Spatzen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45876#pl': {
    sentAr: 'عَلَى الشَّجَرَةِ عَصَافِيرُ صَغِيرَةٌ.',
    sentDe: 'Auf dem Baum sind kleine Spatzen.'
  },
  /* طُيُورٌ — Vögel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45877#pl': {
    sentAr: 'فِي السَّمَاءِ طُيُورٌ.',
    sentDe: 'Am Himmel sind Vögel.'
  },
  /* لُغَاتٌ — Sprachen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45879#pl': {
    sentAr: 'هَذِهِ لُغَاتٌ صَعْبَةٌ.',
    sentDe: 'Das sind schwere Sprachen.'
  },
  /* مُجْتَهِدُونَ — fleißig (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45881#pl': {
    sentAr: 'الطُّلَّابُ مُجْتَهِدُونَ.',
    sentDe: 'Die Studenten sind fleißig.'
  },
  /* مَشْهُورُونَ — berühmt (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45882#pl': {
    sentAr: 'هَؤُلَاءِ أَطِبَّاءُ مَشْهُورُونَ.',
    sentDe: 'Das sind berühmte Ärzte.'
  },
  /* صِعَابٌ — schwierig (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45884#pl': {
    sentAr: 'هَذِهِ دُرُوسٌ صِعَابٌ.',
    sentDe: 'Das sind schwierige Lektionen.'
  },
  /* مُدُنٌ — Städte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45885#pl': {
    sentAr: 'فِي الْيَابَانِ مُدُنٌ كَبِيرَةٌ.',
    sentDe: 'In Japan gibt es große Städte.'
  },
  /* أَيَّامٌ — Tage (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45887#pl': {
    sentAr: 'فِي الْأُسْبُوعِ سَبْعَةُ أَيَّامٍ.',
    sentDe: 'Die Woche hat sieben Tage.'
  },
  /* أَكْوَابٌ — Tassen / Becher / Trinkgläser (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45889#pl': {
    sentAr: 'الْأَكْوَابُ فِي الْمَطْبَخِ.',
    sentDe: 'Die Becher sind in der Küche.'
  },
  /* مَكْتَبَاتٌ — Bibliotheken / Buchläden (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45890#pl': {
    sentAr: 'فِي الْجَامِعَةِ مَكْتَبَاتٌ كَبِيرَةٌ.',
    sentDe: 'An der Universität gibt es große Bibliotheken.'
  },
  /* مُسْتَوْصَفَاتٌ — Kliniken / kleine Krankenhäuser (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45892#pl': {
    sentAr: 'الْمُسْتَوْصَفَاتُ قَرِيبَةٌ مِنَ الْبَيْتِ.',
    sentDe: 'Die Kliniken sind nah am Haus.'
  },
  /* مَرَاوِحُ — Ventilatoren (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45893#pl': {
    sentAr: 'فِي الْفَصْلِ مَرَاوِحُ.',
    sentDe: 'Im Klassenzimmer gibt es Ventilatoren.'
  },
  /* ثَانَوِيَّاتٌ — weiterführende Schulen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45895#pl': {
    sentAr: 'فِي الْمَدِينَةِ ثَانَوِيَّاتٌ جَدِيدَةٌ.',
    sentDe: 'In der Stadt gibt es neue weiterführende Schulen.'
  },
  /* وُزَرَاءُ — Minister (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45896#pl': {
    sentAr: 'الْوُزَرَاءُ فِي الْمَطَارِ.',
    sentDe: 'Die Minister sind am Flughafen.'
  },
  /* إِخْوَةٌ / إِخْوَانٌ — Brüder (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'madina1-l6-ach#pl': {
    sentAr: 'إِخْوَتِي فِي الْجَامِعَةِ.',
    sentDe: 'Meine Brüder sind an der Universität.'
  },
  /* أَخَوَاتٌ — Schwestern (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'madina1-l6-ucht#pl': {
    sentAr: 'أَخَوَاتِي فِي الْبَيْتِ.',
    sentDe: 'Meine Schwestern sind zu Hause.'
  },
  /* زُمَلَاءُ — Kollegen / Mitschüler (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45899#pl': {
    sentAr: 'هَؤُلَاءِ زُمَلَائِي.',
    sentDe: 'Das sind meine Mitschüler.'
  },
  /* زَوْجَاتٌ — Ehefrauen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45900#pl': {
    sentAr: 'زَوْجَاتُ الْمُدَرِّسِينَ مُدَرِّسَاتٌ.',
    sentDe: 'Die Ehefrauen der Lehrer sind Lehrerinnen.'
  },
  /* أَطْفَالٌ — Kinder (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45901#pl': {
    sentAr: 'الْأَطْفَالُ فِي الْحَدِيقَةِ.',
    sentDe: 'Die Kinder sind im Garten.'
  },
  /* فِتْيَةٌ / فِتْيَانٌ — junge Männer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45902#pl': {
    sentAr: 'هَؤُلَاءِ فِتْيَةٌ مُجْتَهِدُونَ.',
    sentDe: 'Das sind fleißige junge Männer.'
  },
  /* عَمَّاتٌ — Tanten väterlicherseits (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45904#pl': {
    sentAr: 'عَمَّاتِي فِي الْمَطْبَخِ.',
    sentDe: 'Meine Tanten (väterlicherseits) sind in der Küche.'
  },
  /* خَالَاتٌ — Tanten mütterlicherseits (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45905#pl': {
    sentAr: 'خَالَاتِي مُدَرِّسَاتٌ.',
    sentDe: 'Meine Tanten (mütterlicherseits) sind Lehrerinnen.'
  },
  /* أَشْجَارٌ — Bäume (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45906#pl': {
    sentAr: 'فِي الْحَدِيقَةِ أَشْجَارٌ كَبِيرَةٌ.',
    sentDe: 'Im Garten gibt es große Bäume.'
  },
  /* مَدَارِسُ مُتَوَسِّطَةٌ — Mittelschulen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45908#pl': {
    sentAr: 'فِي الْمَدِينَةِ مَدَارِسُ مُتَوَسِّطَةٌ.',
    sentDe: 'In der Stadt gibt es Mittelschulen.'
  },
  /* مُفَتِّشُونَ — Inspektoren (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45909#pl': {
    sentAr: 'الْمُفَتِّشُونَ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Inspektoren sind in der Schule.'
  },
  /* فَتَيَاتٌ — junge Frauen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45910#pl': {
    sentAr: 'الْفَتَيَاتُ فِي الْجَامِعَةِ.',
    sentDe: 'Die jungen Frauen sind an der Universität.'
  },
  /* مَمَالِكُ — Königreiche (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45912#pl': {
    sentAr: 'هَذِهِ مَمَالِكُ قَدِيمَةٌ.',
    sentDe: 'Das sind alte Königreiche.'
  },
  /* مَكَاوٍ — Bügeleisen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45841#pl': {
    sentAr: 'الْمَكَاوِي فِي الْغُرْفَةِ.',
    sentDe: 'Die Bügeleisen sind im Zimmer.'
  },
  /* أَفْوَاهٌ — Münder (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45853#pl': {
    sentAr: 'لِلْأَطْفَالِ أَفْوَاهٌ صَغِيرَةٌ.',
    sentDe: 'Kinder haben kleine Münder.'
  },
  /* أَيْدٍ / أَيَادٍ — Hände (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45857#pl': {
    sentAr: 'الْأَيْدِي وَسِخَةٌ.',
    sentDe: 'Die Hände sind schmutzig.'
  },
  /* بُيُوتٌ / أَبْيَاتٌ — Häuser (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Mehrzahl von Sachen: hādhihi und Adjektiv in der weiblichen Einzahl. */
  '45751#pl': {
    sentAr: 'هَذِهِ بُيُوتٌ جَدِيدَةٌ.',
    sentDe: 'Das sind neue Häuser.'
  },
  /* مَسَاجِدُ — Moscheen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     masājidu ohne Tanwīn (mamnūʿ min aṣ-ṣarf). */
  '45752#pl': {
    sentAr: 'فِي الْمَدِينَةِ مَسَاجِدُ كَبِيرَةٌ.',
    sentDe: 'In der Stadt gibt es große Moscheen.'
  },
  /* أَبْوَابٌ — Türen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Genitivverbindung. */
  '45753#pl': {
    sentAr: 'أَبْوَابُ الْمَسْجِدِ مَفْتُوحَةٌ.',
    sentDe: 'Die Türen der Moschee sind offen.'
  },
  /* كُتُبٌ — Bücher (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45754#pl': {
    sentAr: 'الْكُتُبُ عَلَى الْمَكْتَبِ.',
    sentDe: 'Die Bücher liegen auf dem Schreibtisch.'
  },
  /* أَقْلَامٌ — Stifte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45755#pl': {
    sentAr: 'فِي الْحَقِيبَةِ أَقْلَامٌ.',
    sentDe: 'In der Tasche sind Stifte.'
  },
  /* مَفَاتِيحُ — Schlüssel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45756#pl': {
    sentAr: 'مَفَاتِيحُ الْبَيْتِ عَلَى الْمَكْتَبِ.',
    sentDe: 'Die Hausschlüssel liegen auf dem Schreibtisch.'
  },
  /* مَكَاتِبُ — Schreibtische / Büros / Ämter (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45757#pl': {
    sentAr: 'فِي الْفَصْلِ مَكَاتِبُ جَدِيدَةٌ.',
    sentDe: 'Im Klassenzimmer gibt es neue Schreibtische.'
  },
  /* أَسِرَّةٌ — Betten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45758#pl': {
    sentAr: 'فِي الْغُرْفَةِ أَسِرَّةٌ صَغِيرَةٌ.',
    sentDe: 'Im Zimmer gibt es kleine Betten.'
  },
  /* كَرَاسِيُّ — Stühle (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45759#pl': {
    sentAr: 'الْكَرَاسِيُّ فِي الْفَصْلِ.',
    sentDe: 'Die Stühle sind im Klassenzimmer.'
  },
  /* نُجُومٌ — Sterne (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45760#pl': {
    sentAr: 'فِي السَّمَاءِ نُجُومٌ.',
    sentDe: 'Am Himmel sind Sterne.'
  },
  /* أَطِبَّاءُ — Ärzte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Mehrzahl von Menschen: hāʾulāʾi; aṭibbāʾu ohne Tanwīn. */
  '45761#pl': {
    sentAr: 'هَؤُلَاءِ أَطِبَّاءُ جُدُدٌ.',
    sentDe: 'Das sind neue Ärzte.'
  },
  /* أَوْلَادٌ — Jungen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45762#pl': {
    sentAr: 'الْأَوْلَادُ فِي الْبَيْتِ.',
    sentDe: 'Die Jungen sind im Haus.'
  },
  /* طُلَّابٌ — Studenten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45763#pl': {
    sentAr: 'الطُّلَّابُ فِي الْفَصْلِ.',
    sentDe: 'Die Studenten sind im Klassenzimmer.'
  },
  /* رِجَالٌ — Männer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45764#pl': {
    sentAr: 'الرِّجَالُ فِي الْمَسْجِدِ.',
    sentDe: 'Die Männer sind in der Moschee.'
  },
  /* تُجَّارٌ — Händler (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45765#pl': {
    sentAr: 'هَؤُلَاءِ تُجَّارٌ أَغْنِيَاءُ.',
    sentDe: 'Das sind reiche Händler.'
  },
  /* كِلَابٌ — Hunde (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45766#pl': {
    sentAr: 'هَذِهِ كِلَابٌ صَغِيرَةٌ.',
    sentDe: 'Das sind kleine Hunde.'
  },
  /* قِطَطٌ — Katzen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45767#pl': {
    sentAr: 'الْقِطَطُ تَحْتَ السَّرِيرِ.',
    sentDe: 'Die Katzen sind unter dem Bett.'
  },
  /* حُمُرٌ — Esel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45768#pl': {
    sentAr: 'الْحُمُرُ صَغِيرَةٌ.',
    sentDe: 'Die Esel sind klein.'
  },
  /* أَحْصِنَةٌ — Pferde (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45769#pl': {
    sentAr: 'الْأَحْصِنَةُ جَمِيلَةٌ.',
    sentDe: 'Die Pferde sind schön.'
  },
  /* جِمَالٌ — Kamele (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45770#pl': {
    sentAr: 'هَذِهِ جِمَالٌ كَبِيرَةٌ.',
    sentDe: 'Das sind große Kamele.'
  },
  /* دُيُوكٌ — Hähne (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45771#pl': {
    sentAr: 'هَذِهِ دُيُوكٌ جَمِيلَةٌ.',
    sentDe: 'Das sind schöne Hähne.'
  },
  /* مُدَرِّسُونَ — Lehrer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45772#pl': {
    sentAr: 'الْمُدَرِّسُونَ فِي الْجَامِعَةِ.',
    sentDe: 'Die Lehrer sind an der Universität.'
  },
  /* مَنَادِيلُ — Tücher (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     manādīlu ohne Tanwīn. */
  '45773#pl': {
    sentAr: 'هَذِهِ مَنَادِيلُ نَظِيفَةٌ.',
    sentDe: 'Das sind saubere Tücher.'
  },
  /* أَئِمَّةٌ — Imame (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45779#pl': {
    sentAr: 'الْأَئِمَّةُ فِي الْمَسْجِدِ.',
    sentDe: 'Die Imame sind in der Moschee.'
  },
  /* حِجَارَةٌ — Steine (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45780#pl': {
    sentAr: 'هَذِهِ حِجَارَةٌ ثَقِيلَةٌ.',
    sentDe: 'Das sind schwere Steine.'
  },
  /* أَلْبَانٌ — Milch (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45782#pl': {
    sentAr: 'هَذِهِ أَلْبَانٌ بَارِدَةٌ.',
    sentDe: 'Das sind kalte Milchsorten.'
  },
  /* أَغْنِيَاءُ — reich (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45783#pl': {
    sentAr: 'هَؤُلَاءِ التُّجَّارُ أَغْنِيَاءُ.',
    sentDe: 'Diese Händler sind reich.'
  },
  /* فُقَرَاءُ — arm (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45784#pl': {
    sentAr: 'هَؤُلَاءِ الرِّجَالُ فُقَرَاءُ.',
    sentDe: 'Diese Männer sind arm.'
  },
  /* طِوَالٌ — groß (lang) (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45785#pl': {
    sentAr: 'الطُّلَّابُ طِوَالٌ.',
    sentDe: 'Die Studenten sind groß.'
  },
  /* قِصَارٌ — kurz (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45786#pl': {
    sentAr: 'الْأَوْلَادُ قِصَارٌ.',
    sentDe: 'Die Jungen sind klein.'
  },
  /* جَالِسُونَ — sitzend (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45789#pl': {
    sentAr: 'الطُّلَّابُ جَالِسُونَ فِي الْفَصْلِ.',
    sentDe: 'Die Studenten sitzen im Klassenzimmer.'
  },
  /* وَاقِفُونَ — stehend (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45790#pl': {
    sentAr: 'الرِّجَالُ وَاقِفُونَ أَمَامَ الْمَسْجِدِ.',
    sentDe: 'Die Männer stehen vor der Moschee.'
  },
  /* جُدُدٌ — neu (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45791#pl': {
    sentAr: 'هَؤُلَاءِ طُلَّابٌ جُدُدٌ.',
    sentDe: 'Das sind neue Studenten.'
  },
  /* قُدَمَاءُ — alt (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45792#pl': {
    sentAr: 'هَؤُلَاءِ طُلَّابٌ قُدَمَاءُ.',
    sentDe: 'Das sind alte Studenten.'
  },
  /* قَرِيبُونَ — nah (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45793#pl': {
    sentAr: 'الْأَوْلَادُ قَرِيبُونَ مِنَ الْبَيْتِ.',
    sentDe: 'Die Jungen sind nah am Haus.'
  },
  /* بَعِيدُونَ — fern (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45794#pl': {
    sentAr: 'الرِّجَالُ بَعِيدُونَ.',
    sentDe: 'Die Männer sind weit weg.'
  },
  /* نَظِيفُونَ — sauber (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45795#pl': {
    sentAr: 'الْأَوْلَادُ نَظِيفُونَ.',
    sentDe: 'Die Jungen sind sauber.'
  },
  /* وَسِخُونَ — schmutzig (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45796#pl': {
    sentAr: 'هَؤُلَاءِ الْأَوْلَادُ وَسِخُونَ.',
    sentDe: 'Diese Jungen sind schmutzig.'
  },
  /* صِغَارٌ — klein (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45797#pl': {
    sentAr: 'هَؤُلَاءِ أَوْلَادٌ صِغَارٌ.',
    sentDe: 'Das sind kleine Jungen.'
  },
  /* كِبَارٌ — groß (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45798#pl': {
    sentAr: 'هَؤُلَاءِ رِجَالٌ كِبَارٌ.',
    sentDe: 'Das sind große Männer.'
  },
  /* خِفَافٌ — leicht (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45799#pl': {
    sentAr: 'الْأَوْلَادُ خِفَافٌ.',
    sentDe: 'Die Jungen sind leicht.'
  },
  /* ثِقَالٌ — schwer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45800#pl': {
    sentAr: 'الرِّجَالُ ثِقَالٌ.',
    sentDe: 'Die Männer sind schwer.'
  },
  /* أَوْرَاقٌ — Papiere (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45801#pl': {
    sentAr: 'هَذِهِ أَوْرَاقٌ جَدِيدَةٌ.',
    sentDe: 'Das sind neue Papiere.'
  },
  /* مِيَاه / أَمْوَاه / أَمْوَاء — Wasser (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45802#pl': {
    sentAr: 'هَذِهِ مِيَاهٌ بَارِدَةٌ.',
    sentDe: 'Das sind kalte Gewässer.'
  },
  /* تَفَافِيحُ — Äpfel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     tafāfīḥu ohne Tanwīn. */
  '45803#pl': {
    sentAr: 'هَذِهِ تَفَافِيحُ حُلْوَةٌ.',
    sentDe: 'Das sind süße Äpfel.'
  },
  /* دَكَاكِينُ — Geschäfte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45804#pl': {
    sentAr: 'فِي السُّوقِ دَكَاكِينُ صَغِيرَةٌ.',
    sentDe: 'Auf dem Markt gibt es kleine Geschäfte.'
  },
  /* جَمِيلُونَ — schön (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45805#pl': {
    sentAr: 'الْأَوْلَادُ جَمِيلُونَ.',
    sentDe: 'Die Jungen sind schön.'
  },
  /* حُلْوُونَ — süß (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45806#pl': {
    sentAr: 'الْأَوْلَادُ الصِّغَارُ حُلْوُونَ.',
    sentDe: 'Die kleinen Jungen sind süß.'
  },
  /* مَرْضَى — krank (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45807#pl': {
    sentAr: 'هَؤُلَاءِ الرِّجَالُ مَرْضَى.',
    sentDe: 'Diese Männer sind krank.'
  },
  /* مَدَارِسُ — Schulen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45817#pl': {
    sentAr: 'فِي الْمَدِينَةِ مَدَارِسُ جَدِيدَةٌ.',
    sentDe: 'In der Stadt gibt es neue Schulen.'
  },
  /* أَسْوَاقٌ — Märkte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45818#pl': {
    sentAr: 'الْأَسْوَاقُ قَرِيبَةٌ مِنَ الْبَيْتِ.',
    sentDe: 'Die Märkte sind nah am Haus.'
  },
  /* جَامِعَاتٌ — Universitäten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45819#pl': {
    sentAr: 'هَذِهِ جَامِعَاتٌ قَدِيمَةٌ.',
    sentDe: 'Das sind alte Universitäten.'
  },
  /* مُدِيرُونَ — Direktoren (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45820#pl': {
    sentAr: 'الْمُدِيرُونَ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Direktoren sind in der Schule.'
  },
  /* غُرَفٌ — Zimmer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45821#pl': {
    sentAr: 'فِي الْبَيْتِ غُرَفٌ كَبِيرَةٌ.',
    sentDe: 'Im Haus gibt es große Zimmer.'
  },
  /* حَمَّامَاتٌ — Badezimmer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45822#pl': {
    sentAr: 'الْحَمَّامَاتُ نَظِيفَةٌ.',
    sentDe: 'Die Badezimmer sind sauber.'
  },
  /* مَطَابِخُ — Küchen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45823#pl': {
    sentAr: 'مَطَابِخُ الْجَامِعَةِ وَسِخَةٌ.',
    sentDe: 'Die Küchen der Universität sind schmutzig.'
  },
  /* سَمَاوَاتٌ — Himmel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Genitivverbindung. */
  '45824#pl': {
    sentAr: 'اللَّهُ رَبُّ السَّمَاوَاتِ.',
    sentDe: 'Allah ist der Herr der Himmel.'
  },
  /* فُصُولٌ — Klassenzimmer / Kapitel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45825#pl': {
    sentAr: 'فُصُولُ الْمَدْرَسَةِ نَظِيفَةٌ.',
    sentDe: 'Die Klassenzimmer der Schule sind sauber.'
  },
  /* مَرَاحِيضُ — Toiletten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45826#pl': {
    sentAr: 'الْمَرَاحِيضُ هُنَاكَ.',
    sentDe: 'Die Toiletten sind dort.'
  },
  /* رُسُلٌ — Gesandte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45827#pl': {
    sentAr: 'هَؤُلَاءِ رُسُلُ اللَّهِ.',
    sentDe: 'Das sind die Gesandten Allahs.'
  },
  /* أَعْمَامٌ — Onkel väterlicherseits (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45829#pl': {
    sentAr: 'أَعْمَامِي فِي الْمَدِينَةِ.',
    sentDe: 'Meine Onkel (väterlicherseits) sind in der Stadt.'
  },
  /* أَبْنَاءٌ — Söhne (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45830#pl': {
    sentAr: 'أَبْنَاءُ الْمُدَرِّسِ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Söhne des Lehrers sind in der Schule.'
  },
  /* شَوَارِعُ — Straßen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45831#pl': {
    sentAr: 'شَوَارِعُ الْمَدِينَةِ نَظِيفَةٌ.',
    sentDe: 'Die Straßen der Stadt sind sauber.'
  },
  /* سَيَّارَاتٌ — Autos (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45832#pl': {
    sentAr: 'السَّيَّارَاتُ أَمَامَ الْبَيْتِ.',
    sentDe: 'Die Autos stehen vor dem Haus.'
  },
  /* أَخْوَالٌ — Onkel mütterlicherseits (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45835#pl': {
    sentAr: 'أَخْوَالِي تُجَّارٌ.',
    sentDe: 'Meine Onkel (mütterlicherseits) sind Händler.'
  },
  /* بَنَاتٌ — Töchter / Mädchen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45838#pl': {
    sentAr: 'بَنَاتُ الْمُدِيرِ فِي الْجَامِعَةِ.',
    sentDe: 'Die Töchter des Direktors sind an der Universität.'
  },
  /* أَسْمَاءٌ — Namen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45839#pl': {
    sentAr: 'هَذِهِ أَسْمَاءُ الطُّلَّابِ.',
    sentDe: 'Das sind die Namen der Studenten.'
  },
  /* حَقَائِبُ — Taschen / Rucksäcke (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45840#pl': {
    sentAr: 'حَقَائِبُ الطُّلَّابِ فِي الْفَصْلِ.',
    sentDe: 'Die Taschen der Studenten sind im Klassenzimmer.'
  },
  /* بَقَرٌ / بَقَرَاتٌ — Kühe (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45842#pl': {
    sentAr: 'الْبَقَرُ فِي الْحَقْلِ.',
    sentDe: 'Die Kühe sind auf dem Feld.'
  },
  /* دَرَّاجَاتٌ — Fahrräder (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45843#pl': {
    sentAr: 'الدَّرَّاجَاتُ أَمَامَ الْمَدْرَسَةِ.',
    sentDe: 'Die Fahrräder stehen vor der Schule.'
  },
  /* مَلَاعِقُ — Löffel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45844#pl': {
    sentAr: 'الْمَلَاعِقُ فِي الْمَطْبَخِ.',
    sentDe: 'Die Löffel sind in der Küche.'
  },
  /* فَلَّاحُونَ — Bauern (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45845#pl': {
    sentAr: 'الْفَلَّاحُونَ فِي الْحَقْلِ.',
    sentDe: 'Die Bauern sind auf dem Feld.'
  },
  /* أُمَّهَاتٌ — Mütter (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45846#pl': {
    sentAr: 'أُمَّهَاتُ الطُّلَّابِ فِي الْمَدْرَسَةِ.',
    sentDe: 'Die Mütter der Schüler sind in der Schule.'
  },
  /* آبَاءٌ — Väter (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45847#pl': {
    sentAr: 'آبَاءُ الْأَوْلَادِ فِي الْمَسْجِدِ.',
    sentDe: 'Die Väter der Jungen sind in der Moschee.'
  },
  /* ثَلَّاجَاتٌ — Kühlschränke (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45848#pl': {
    sentAr: 'هَذِهِ ثَلَّاجَاتٌ جَدِيدَةٌ.',
    sentDe: 'Das sind neue Kühlschränke.'
  },
  /* قَهَوَات / قَهَاوٍ — Kaffees (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45851#pl': {
    sentAr: 'هَذِهِ قَهَوَاتٌ حَارَّةٌ.',
    sentDe: 'Das sind heiße Kaffees.'
  },
  /* أُنُوفٌ — Nasen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45852#pl': {
    sentAr: 'أُنُوفُ الْأَوْلَادِ صَغِيرَةٌ.',
    sentDe: 'Die Nasen der Jungen sind klein.'
  },
  /* قُدُورٌ — Kochtöpfe (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45854#pl': {
    sentAr: 'الْقُدُورُ فِي الْمَطْبَخِ.',
    sentDe: 'Die Kochtöpfe sind in der Küche.'
  },
  /* آذَانٌ — Ohren (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45855#pl': {
    sentAr: 'آذَانُ الْحُمُرِ طَوِيلَةٌ.',
    sentDe: 'Die Ohren der Esel sind lang.'
  },
  /* عُيُونٌ / أَعْيُنٌ — Augen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45856#pl': {
    sentAr: 'عُيُونُ الْقِطَطِ جَمِيلَةٌ.',
    sentDe: 'Die Augen der Katzen sind schön.'
  },
  /* أَرْجُلٌ — Beine / Füße (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45858#pl': {
    sentAr: 'أَرْجُلُ الرِّجَالِ طَوِيلَةٌ.',
    sentDe: 'Die Beine der Männer sind lang.'
  },
  /* سِرَاعٌ — schnell (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45859#pl': {
    sentAr: 'هَؤُلَاءِ الْأَوْلَادُ سِرَاعٌ.',
    sentDe: 'Diese Jungen sind schnell.'
  },
  /* نَوَافِذُ — Fenster (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45860#pl': {
    sentAr: 'نَوَافِذُ الْفَصْلِ مَفْتُوحَةٌ.',
    sentDe: 'Die Fenster des Klassenzimmers sind offen.'
  },
  /* نُوقٌ — Kamelstuten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45862#pl': {
    sentAr: 'هَذِهِ نُوقٌ كَبِيرَةٌ.',
    sentDe: 'Das sind große Kamelstuten.'
  },
  /* بَطٌّ / بَطَّاتٌ — Enten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45863#pl': {
    sentAr: 'الْبَطُّ فِي النَّهْرِ.',
    sentDe: 'Die Enten sind im Fluss.'
  },
  /* مُمَرِّضَاتٌ — Krankenschwestern (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45864#pl': {
    sentAr: 'الْمُمَرِّضَاتُ فِي الْمُسْتَشْفَى.',
    sentDe: 'Die Krankenschwestern sind im Krankenhaus.'
  },
  /* بَيْضٌ / بَيْضَاتٌ — Eier (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45865#pl': {
    sentAr: 'الْبَيْضُ فِي الثَّلَّاجَةِ.',
    sentDe: 'Die Eier sind im Kühlschrank.'
  },
  /* مُؤَذِّنُونَ — Gebetsrufer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45866#pl': {
    sentAr: 'الْمُؤَذِّنُونَ فِي الْمَسَاجِدِ.',
    sentDe: 'Die Gebetsrufer sind in den Moscheen.'
  },
  /* دَجَاجٌ / دَجَاجَاتٌ — Hennen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45867#pl': {
    sentAr: 'الدَّجَاجُ تَحْتَ الشَّجَرَةِ.',
    sentDe: 'Die Hennen sind unter dem Baum.'
  },
  /* سَكَاكِينُ — Messer (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45869#pl': {
    sentAr: 'هَذِهِ سَكَاكِينُ حَادَّةٌ.',
    sentDe: 'Das sind scharfe Messer.'
  },
  /* مُسْتَشْفَيَاتٌ — Krankenhäuser (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45874#pl': {
    sentAr: 'فِي الْمَدِينَةِ مُسْتَشْفَيَاتٌ كَبِيرَةٌ.',
    sentDe: 'In der Stadt gibt es große Krankenhäuser.'
  },
  /* ضُيُوفٌ — Gäste (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45913#pl': {
    sentAr: 'فِي الْبَيْتِ ضُيُوفٌ.',
    sentDe: 'Im Haus sind Gäste.'
  },
  /* حُقُولٌ — Felder (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45914#pl': {
    sentAr: 'حُقُولُ الْفَلَّاحِينَ كَبِيرَةٌ.',
    sentDe: 'Die Felder der Bauern sind groß.'
  },
  /* مَطَاعِمُ — Restaurants (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45916#pl': {
    sentAr: 'مَطَاعِمُ الْمَدِينَةِ نَظِيفَةٌ.',
    sentDe: 'Die Restaurants der Stadt sind sauber.'
  },
  /* شُيُوخٌ — alte Männer / Gelehrte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45917#pl': {
    sentAr: 'الشُّيُوخُ فِي الْمَسْجِدِ.',
    sentDe: 'Die alten Männer sind in der Moschee.'
  },
  /* أُسْتَاذَاتٌ — Professorinnen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45918#pl': {
    sentAr: 'الْأُسْتَاذَاتُ فِي الْجَامِعَةِ.',
    sentDe: 'Die Professorinnen sind an der Universität.'
  },
  /* نِسَاءٌ — Frauen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45919#pl': {
    sentAr: 'النِّسَاءُ فِي الْبَيْتِ.',
    sentDe: 'Die Frauen sind im Haus.'
  },
  /* أَزْوَاجٌ — Ehemänner (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45920#pl': {
    sentAr: 'أَزْوَاجُ الْمُمَرِّضَاتِ أَطِبَّاءُ.',
    sentDe: 'Die Ehemänner der Krankenschwestern sind Ärzte.'
  },
  /* دَسَاتِيرُ — Verfassungen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45921#pl': {
    sentAr: 'هَذِهِ دَسَاتِيرُ قَدِيمَةٌ.',
    sentDe: 'Das sind alte Verfassungen.'
  },
  /* مَحَاكِمُ — Gerichte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45923#pl': {
    sentAr: 'فِي الْمَدِينَةِ مَحَاكِمُ.',
    sentDe: 'In der Stadt gibt es Gerichte.'
  },
  /* أَحْفَادٌ — Enkel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45924#pl': {
    sentAr: 'أَحْفَادُ الشَّيْخِ فِي الْبَيْتِ.',
    sentDe: 'Die Enkel des alten Mannes sind im Haus.'
  },
  /* حَدَائِقُ — Gärten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45925#pl': {
    sentAr: 'حَدَائِقُ الْمَدِينَةِ جَمِيلَةٌ.',
    sentDe: 'Die Gärten der Stadt sind schön.'
  },
  /* مَطَارَاتٌ — Flughäfen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45928#pl': {
    sentAr: 'فِي الْيَابَانِ مَطَارَاتٌ كَبِيرَةٌ.',
    sentDe: 'In Japan gibt es große Flughäfen.'
  },
  /* أَنْبِيَاءُ — Propheten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45933#pl': {
    sentAr: 'هَؤُلَاءِ أَنْبِيَاءُ اللَّهِ.',
    sentDe: 'Das sind die Propheten Allahs.'
  },
  /* أَسَابِيعُ — Wochen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     asābīʿa: Genitiv mit Fatḥa (mamnūʿ min aṣ-ṣarf). */
  '45934#pl': {
    sentAr: 'فِي الشَّهْرِ أَرْبَعَةُ أَسَابِيعَ.',
    sentDe: 'Der Monat hat vier Wochen.'
  },
  /* أَنْهَارٌ — Flüsse (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45935#pl': {
    sentAr: 'فِي الْجَنَّةِ أَنْهَارٌ.',
    sentDe: 'Im Paradies gibt es Flüsse.'
  },
  /* بِحَارٌ — Meere (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45936#pl': {
    sentAr: 'الْبِحَارُ كَبِيرَةٌ.',
    sentDe: 'Die Meere sind groß.'
  },
  /* فَنَادِقُ — Hotels (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45937#pl': {
    sentAr: 'فَنَادِقُ الْمَدِينَةِ كَبِيرَةٌ.',
    sentDe: 'Die Hotels der Stadt sind groß.'
  },
  /* رِخَاصٌ — billig (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45938#pl': {
    sentAr: 'هَذِهِ أَقْلَامٌ رِخَاصٌ.',
    sentDe: 'Das sind billige Stifte.'
  },
  /* عَجَلَاتٌ — Räder (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45939#pl': {
    sentAr: 'عَجَلَاتُ السَّيَّارَةِ جَدِيدَةٌ.',
    sentDe: 'Die Räder des Autos sind neu.'
  },
  /* سَنَوَاتٌ|سِنُونَ — Jahre (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45940#pl': {
    sentAr: 'هَذِهِ سَنَوَاتٌ جَمِيلَةٌ.',
    sentDe: 'Das sind schöne Jahre.'
  },
  /* مَسَاطِرُ — Lineale (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45941#pl': {
    sentAr: 'الْمَسَاطِرُ فِي الْحَقِيبَةِ.',
    sentDe: 'Die Lineale sind in der Tasche.'
  },
  /* سَبُّورَاتٌ — Tafeln (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45942#pl': {
    sentAr: 'فِي الْفَصْلِ سَبُّورَاتٌ.',
    sentDe: 'Im Klassenzimmer gibt es Tafeln.'
  },
  /* مُخْتَلِفُونَ — unterschiedlich (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45945#pl': {
    sentAr: 'الطُّلَّابُ مُخْتَلِفُونَ.',
    sentDe: 'Die Studenten sind unterschiedlich.'
  },
  /* أَثْمَانٌ — Preise (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45948#pl': {
    sentAr: 'أَثْمَانُ الْكُتُبِ رَخِيصَةٌ.',
    sentDe: 'Die Preise der Bücher sind niedrig.'
  },
  /* أَنْصَافٌ — Hälften (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45949#pl': {
    sentAr: 'هَذِهِ أَنْصَافُ التُّفَّاحِ.',
    sentDe: 'Das sind Apfelhälften.'
  },
  /* قُرُوشٌ — Geldeinheiten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45950#pl': {
    sentAr: 'عِنْدِي قُرُوشٌ.',
    sentDe: 'Ich habe ein paar Piaster.'
  },
  /* رُكَّابٌ — Passagiere (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45951#pl': {
    sentAr: 'الرُّكَّابُ فِي الْمَطَارِ.',
    sentDe: 'Die Passagiere sind am Flughafen.'
  },
  /* أَسْئِلَةٌ — Fragen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45952#pl': {
    sentAr: 'هَذِهِ أَسْئِلَةٌ سَهْلَةٌ.',
    sentDe: 'Das sind leichte Fragen.'
  },
  /* كَلِمَاتٌ — Wörter (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45953#pl': {
    sentAr: 'هَذِهِ كَلِمَاتٌ جَدِيدَةٌ.',
    sentDe: 'Das sind neue Wörter.'
  },
  /* حُرُوفٌ — Buchstaben (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45954#pl': {
    sentAr: 'الْحُرُوفُ الْعَرَبِيَّةُ جَمِيلَةٌ.',
    sentDe: 'Die arabischen Buchstaben sind schön.'
  },
  /* دُرُوس — Unterrichte; Lektionen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45955#pl': {
    sentAr: 'دُرُوسُ الْيَوْمِ سَهْلَةٌ.',
    sentDe: 'Die Lektionen von heute sind leicht.'
  },
  /* حُمْرٌ — rot (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45958#pl': {
    sentAr: 'هَذِهِ أَقْلَامٌ حُمْرٌ.',
    sentDe: 'Das sind rote Stifte.'
  },
  /* زُرْقٌ — blau (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45959#pl': {
    sentAr: 'هَذِهِ سَيَّارَاتٌ زُرْقٌ.',
    sentDe: 'Das sind blaue Autos.'
  },
  /* خُضْرٌ — grün (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45960#pl': {
    sentAr: 'هَذِهِ أَشْجَارٌ خُضْرٌ.',
    sentDe: 'Das sind grüne Bäume.'
  },
  /* سُودٌ — schwarz (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45961#pl': {
    sentAr: 'هَذِهِ قِطَطٌ سُودٌ.',
    sentDe: 'Das sind schwarze Katzen.'
  },
  /* صُفْرٌ — gelb (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45962#pl': {
    sentAr: 'هَذِهِ أَوْرَاقٌ صُفْرٌ.',
    sentDe: 'Das sind gelbe Blätter.'
  },
  /* بِيضٌ — weiß (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45963#pl': {
    sentAr: 'هَذِهِ بُيُوتٌ بِيضٌ.',
    sentDe: 'Das sind weiße Häuser.'
  },
  /* فَنَاجِينُ — Teetassen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45966#pl': {
    sentAr: 'الْفَنَاجِينُ عَلَى الْمَكْتَبِ.',
    sentDe: 'Die Teetassen stehen auf dem Schreibtisch.'
  },
  /* دَقَائِقُ — Minuten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     daqāʾiqa: Genitiv mit Fatḥa (mamnūʿ min aṣ-ṣarf). */
  '45967#pl': {
    sentAr: 'الدَّرْسُ بَعْدَ دَقَائِقَ.',
    sentDe: 'Die Lektion beginnt in ein paar Minuten.'
  },
  /* مُسْلِمُونَ — Muslime (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50312#pl': {
    sentAr: 'نَحْنُ مُسْلِمُونَ.',
    sentDe: 'Wir sind Muslime.'
  },
  /* مَتَاجِرُ — Läden / Geschäfte (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50338#pl': {
    sentAr: 'فِي السُّوقِ مَتَاجِرُ.',
    sentDe: 'Auf dem Markt gibt es Läden.'
  },
  /* حُجَّاجٌ — Pilger (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50387#pl': {
    sentAr: 'الْحُجَّاجُ فِي الْمَسْجِدِ.',
    sentDe: 'Die Pilger sind in der Moschee.'
  },
  /* حِوَارَاتٌ — Dialoge / Gespräche (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50173#pl': {
    sentAr: 'فِي الْكِتَابِ حِوَارَاتٌ.',
    sentDe: 'Im Buch gibt es Dialoge.'
  },
  /* مُرْشِدُونَ — Studienberater / Mentoren (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50174#pl': {
    sentAr: 'الْمُرْشِدُونَ فِي الْجَامِعَةِ.',
    sentDe: 'Die Studienberater sind an der Universität.'
  },
  /* اِسْتِمَارَاتٌ — Formulare (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50176#pl': {
    sentAr: 'الِاسْتِمَارَاتُ عَلَى الْمَكْتَبِ.',
    sentDe: 'Die Formulare liegen auf dem Schreibtisch.'
  },
  /* شُعَبٌ — Abteilungen / Sektionen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50179#pl': {
    sentAr: 'فِي الْجَامِعَةِ شُعَبٌ.',
    sentDe: 'An der Universität gibt es Abteilungen.'
  },
  /* مُسْتَوَيَاتٌ — Niveaus / Stufen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50180#pl': {
    sentAr: 'فِي الْمَدْرَسَةِ مُسْتَوَيَاتٌ.',
    sentDe: 'In der Schule gibt es Stufen.'
  },
  /* سَوَابِقُ — Präzedenzfälle / Vorgeschichten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50184#pl': {
    sentAr: 'لِلرَّجُلِ سَوَابِقُ.',
    sentDe: 'Der Mann ist vorbestraft.'
  },
  /* أَطْهَارٌ — rein / sauber (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50185#pl': {
    sentAr: 'هَؤُلَاءِ رِجَالٌ أَطْهَارٌ.',
    sentDe: 'Das sind reine Männer.'
  },
  /* أَفْذَاذٌ — einzigartig / einzeln (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50186#pl': {
    sentAr: 'هَؤُلَاءِ طُلَّابٌ أَفْذَاذٌ.',
    sentDe: 'Das sind einzigartige Studenten.'
  },
  /* هِوَايَاتٌ — Hobbys (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50189#pl': {
    sentAr: 'هَذِهِ هِوَايَاتِي.',
    sentDe: 'Das sind meine Hobbys.'
  },
  /* فُرُوعٌ — Zweige / Filialen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50190#pl': {
    sentAr: 'لِلْمَطْعَمِ فُرُوعٌ فِي الْمَدِينَةِ.',
    sentDe: 'Das Restaurant hat Filialen in der Stadt.'
  },
  /* لُقَمٌ — Bissen / Happen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50191#pl': {
    sentAr: 'هَذِهِ لُقَمٌ صَغِيرَةٌ.',
    sentDe: 'Das sind kleine Bissen.'
  },
  /* أَضَاحِيُّ — Opfertiere (zum Opferfest) (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50193#pl': {
    sentAr: 'الْأَضَاحِيُّ فِي الْحَقْلِ.',
    sentDe: 'Die Opfertiere sind auf dem Feld.'
  },
  /* قَوَارِيرُ — Fläschchen / Kolben (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50194#pl': {
    sentAr: 'الْقَوَارِيرُ فِي الْمَطْبَخِ.',
    sentDe: 'Die Fläschchen sind in der Küche.'
  },
  /* سَوَائِلُ — Flüssigkeiten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50195#pl': {
    sentAr: 'السَّوَائِلُ فِي الثَّلَّاجَةِ.',
    sentDe: 'Die Flüssigkeiten sind im Kühlschrank.'
  },
  /* أَحَادِيثُ — Hadithe (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46126#pl': {
    sentAr: 'هَذِهِ أَحَادِيثُ النَّبِيِّ.',
    sentDe: 'Das sind Hadithe des Propheten.'
  },
  /* أَشْهُرٌ|شُهُورٌ — Monate (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46070#pl': {
    sentAr: 'هَذِهِ أَشْهُرٌ مُبَارَكَةٌ.',
    sentDe: 'Das sind gesegnete Monate.'
  },
  /* ذُنُوب — Sünden (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47016#pl': {
    sentAr: 'لِلنَّاسِ ذُنُوبٌ.',
    sentDe: 'Die Menschen haben Sünden.'
  },
  /* نَصَارَى — Christen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46913#pl': {
    sentAr: 'هَؤُلَاءِ نَصَارَى.',
    sentDe: 'Das sind Christen.'
  },
  /* نُفُوس — Selbst / Seelen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46552#pl': {
    sentAr: 'النُّفُوسُ مُخْتَلِفَةٌ.',
    sentDe: 'Die Seelen sind verschieden.'
  },
  /* ضُعَفَاء — schwach (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46549#pl': {
    sentAr: 'هَؤُلَاءِ الْأَطْفَالُ ضُعَفَاءُ.',
    sentDe: 'Diese Kinder sind schwach.'
  },
  /* حُجُب — Bedeckungen / Schleier / Hijabs (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '48038#pl': {
    sentAr: 'هَذِهِ حُجُبٌ جَمِيلَةٌ.',
    sentDe: 'Das sind schöne Schleier.'
  },
  /* سُوَر — Suren / Kapitel im Quran (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47991#pl': {
    sentAr: 'هَذِهِ سُوَرٌ قَصِيرَةٌ.',
    sentDe: 'Das sind kurze Suren.'
  },
  /* مَلَاعِبُ — Spielplätze / Sportplätze (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50339#pl': {
    sentAr: 'فِي الْمَدِينَةِ مَلَاعِبُ.',
    sentDe: 'In der Stadt gibt es Sportplätze.'
  },
  /* مَآذِنُ — Minarette (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46235#pl': {
    sentAr: 'لِلْمَسْجِدِ مَآذِنُ.',
    sentDe: 'Die Moschee hat Minarette.'
  },
  /* مَلَائِكَةٌ — Engel (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50385#pl': {
    sentAr: 'الْمَلَائِكَةُ فِي السَّمَاءِ.',
    sentDe: 'Die Engel sind im Himmel.'
  },
  /* حَسَنَات — gute Taten / gute Dinge (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47944#pl': {
    sentAr: 'هَذِهِ حَسَنَاتٌ.',
    sentDe: 'Das sind gute Taten.'
  },
  /* صَدَقَات — Almosen / Wohltätigkeiten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47858#pl': {
    sentAr: 'الصَّدَقَاتُ لِلْفُقَرَاءِ.',
    sentDe: 'Die Almosen sind für die Armen.'
  },
  /* جَنَّات — Gärten; Paradiese (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47215#pl': {
    sentAr: 'لِلْمُؤْمِنِينَ جَنَّاتٌ.',
    sentDe: 'Für die Gläubigen gibt es Gärten im Paradies.'
  },
  /* خُطَبٌ — Predigt (Khutba) (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-khutba#pl': {
    sentAr: 'خُطَبُ الْإِمَامِ جَمِيلَةٌ.',
    sentDe: 'Die Predigten des Imams sind schön.'
  },
  /* أَمْسِيَةٌ — Abend (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-masa#pl': {
    sentAr: 'هَذِهِ أَمْسِيَةٌ جَمِيلَةٌ.',
    sentDe: 'Das sind schöne Abende.'
  },
  /* نِيَّاتٌ — Absicht (Niyya) (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-niyya#pl': {
    sentAr: 'النِّيَّاتُ مُخْتَلِفَةٌ.',
    sentDe: 'Die Absichten sind verschieden.'
  },
  /* سُبُحَاتٌ — Gebetskette (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-subha#pl': {
    sentAr: 'السُّبُحَاتُ فِي الْمَسْجِدِ.',
    sentDe: 'Die Gebetsketten sind in der Moschee.'
  },
  /* مُؤْمِنُونَ — Gläubiger (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-mumin#pl': {
    sentAr: 'هَؤُلَاءِ مُؤْمِنُونَ.',
    sentDe: 'Das sind Gläubige.'
  },
  /* صَلَوَاتٌ — Pflichtgebet (Salah) (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-salah#pl': {
    sentAr: 'فِي الْيَوْمِ خَمْسُ صَلَوَاتٍ.',
    sentDe: 'Am Tag gibt es fünf Gebete.'
  },
  /* مُسْلِمَاتٌ — Muslimin (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-muslima#pl': {
    sentAr: 'هَؤُلَاءِ مُسْلِمَاتٌ.',
    sentDe: 'Das sind Musliminnen.'
  },
  /* أَصْفَار — Nullen (0) (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'a540cdfa-cbaf-4d63-8250-b0b664d3b2b9#pl': {
    sentAr: 'هَذِهِ أَصْفَارٌ.',
    sentDe: 'Das sind Nullen.'
  },
  /* مُهَنْدِسُونَ — Ingenieure (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '36e01b96-9367-4f09-acaf-31a82bdcf061#pl': {
    sentAr: 'الْمُهَنْدِسُونَ فِي الْمَطَارِ.',
    sentDe: 'Die Ingenieure sind am Flughafen.'
  },
  /* لُحُوم / لِحَام / لِحْمَان / لُحْمَان / أَلْحُم — Fleisch (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '59e30a8a-e400-4380-8adf-89e811852a1d#pl': {
    sentAr: 'اللُّحُومُ فِي الثَّلَّاجَةِ.',
    sentDe: 'Das Fleisch ist im Kühlschrank.'
  },
  /* بَيْتَانِ — zwei Häuser (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45751#du': {
    sentAr: 'هَذَانِ بَيْتَانِ جَمِيلَانِ.',
    sentDe: 'Das sind zwei schöne Häuser.'
  },
  /* مَسْجِدَانِ — zwei Moscheen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45752#du': {
    sentAr: 'فِي الْمَدِينَةِ مَسْجِدَانِ كَبِيرَانِ.',
    sentDe: 'In der Stadt gibt es zwei große Moscheen.'
  },
  /* بَابَانِ — zwei Türen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45753#du': {
    sentAr: 'لِلْبَيْتِ بَابَانِ.',
    sentDe: 'Das Haus hat zwei Türen.'
  },
  /* كِتَابَانِ — zwei Bücher (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45754#du': {
    sentAr: 'عَلَى الْمَكْتَبِ كِتَابَانِ.',
    sentDe: 'Auf dem Schreibtisch liegen zwei Bücher.'
  },
  /* قَلَمَانِ — zwei Stifte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45755#du': {
    sentAr: 'هَذَانِ قَلَمَانِ جَدِيدَانِ.',
    sentDe: 'Das sind zwei neue Stifte.'
  },
  /* مِفْتَاحَانِ — zwei Schlüssel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45756#du': {
    sentAr: 'عِنْدِي مِفْتَاحَانِ.',
    sentDe: 'Ich habe zwei Schlüssel.'
  },
  /* مَكْتَبَانِ — zwei Schreibtische / Büros / Ämter (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45757#du': {
    sentAr: 'فِي الْغُرْفَةِ مَكْتَبَانِ.',
    sentDe: 'Im Zimmer stehen zwei Schreibtische.'
  },
  /* سَرِيرَانِ — zwei Betten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45758#du': {
    sentAr: 'فِي الْغُرْفَةِ سَرِيرَانِ صَغِيرَانِ.',
    sentDe: 'Im Zimmer stehen zwei kleine Betten.'
  },
  /* كُرْسِيَّانِ — zwei Stühle (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45759#du': {
    sentAr: 'فِي الْفَصْلِ كُرْسِيَّانِ.',
    sentDe: 'Im Klassenzimmer stehen zwei Stühle.'
  },
  /* نَجْمَانِ — zwei Sterne (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45760#du': {
    sentAr: 'فِي السَّمَاءِ نَجْمَانِ.',
    sentDe: 'Am Himmel sind zwei Sterne.'
  },
  /* طَبِيبَانِ — zwei Ärzte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45761#du': {
    sentAr: 'فِي الْمُسْتَشْفَى طَبِيبَانِ.',
    sentDe: 'Im Krankenhaus sind zwei Ärzte.'
  },
  /* طَالِبَانِ — zwei Studenten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45763#du': {
    sentAr: 'هَذَانِ طَالِبَانِ مِنَ الْيَابَانِ.',
    sentDe: 'Das sind zwei Studenten aus Japan.'
  },
  /* رَجُلَانِ — zwei Männer (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45764#du': {
    sentAr: 'فِي الْمَسْجِدِ رَجُلَانِ.',
    sentDe: 'In der Moschee sind zwei Männer.'
  },
  /* تَاجِرَانِ — zwei Händler (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45765#du': {
    sentAr: 'فِي السُّوقِ تَاجِرَانِ غَنِيَّانِ.',
    sentDe: 'Auf dem Markt sind zwei reiche Händler.'
  },
  /* كَلْبَانِ — zwei Hunde (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45766#du': {
    sentAr: 'عِنْدَ الْبَابِ كَلْبَانِ.',
    sentDe: 'An der Tür sind zwei Hunde.'
  },
  /* قِطَّانِ — zwei Katzen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45767#du': {
    sentAr: 'تَحْتَ السَّرِيرِ قِطَّانِ.',
    sentDe: 'Unter dem Bett sind zwei Katzen.'
  },
  /* حِمَارَانِ — zwei Esel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45768#du': {
    sentAr: 'فِي الْحَقْلِ حِمَارَانِ.',
    sentDe: 'Auf dem Feld sind zwei Esel.'
  },
  /* حِصَانَانِ — zwei Pferde (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45769#du': {
    sentAr: 'لِلتَّاجِرِ حِصَانَانِ سَرِيعَانِ.',
    sentDe: 'Der Händler hat zwei schnelle Pferde.'
  },
  /* جَمَلَانِ — zwei Kamele (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45770#du': {
    sentAr: 'هَذَانِ جَمَلَانِ كَبِيرَانِ.',
    sentDe: 'Das sind zwei große Kamele.'
  },
  /* دِيكَانِ — zwei Hähne (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45771#du': {
    sentAr: 'عِنْدَ الْفَلَّاحِ دِيكَانِ.',
    sentDe: 'Der Bauer hat zwei Hähne.'
  },
  /* مُدَرِّسَانِ — zwei Lehrer (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45772#du': {
    sentAr: 'فِي الْفَصْلِ مُدَرِّسَانِ.',
    sentDe: 'Im Klassenzimmer sind zwei Lehrer.'
  },
  /* مِنْدِيلَانِ — zwei Tücher (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45773#du': {
    sentAr: 'عَلَى الْمَكْتَبِ مِنْدِيلَانِ نَظِيفَانِ.',
    sentDe: 'Auf dem Schreibtisch liegen zwei saubere Tücher.'
  },
  /* إِمَامَانِ — zwei Imame (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45779#du': {
    sentAr: 'لِلْمَسْجِدِ إِمَامَانِ.',
    sentDe: 'Die Moschee hat zwei Imame.'
  },
  /* حَجَرَانِ — zwei Steine (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45780#du': {
    sentAr: 'فِي الشَّارِعِ حَجَرَانِ كَبِيرَانِ.',
    sentDe: 'Auf der Straße liegen zwei große Steine.'
  },
  /* غَنِيَّانِ — reich (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45783#du': {
    sentAr: 'التَّاجِرَانِ غَنِيَّانِ.',
    sentDe: 'Die zwei Händler sind reich.'
  },
  /* فَقِيرَانِ — arm (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45784#du': {
    sentAr: 'الرَّجُلَانِ فَقِيرَانِ.',
    sentDe: 'Die zwei Männer sind arm.'
  },
  /* طَوِيلَانِ — groß (lang) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45785#du': {
    sentAr: 'الْوَلَدَانِ طَوِيلَانِ.',
    sentDe: 'Die zwei Jungen sind groß.'
  },
  /* قَصِيرَانِ — kurz (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45786#du': {
    sentAr: 'الْقَلَمَانِ قَصِيرَانِ.',
    sentDe: 'Die zwei Stifte sind kurz.'
  },
  /* بَارِدَانِ — kalt (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45787#du': {
    sentAr: 'الْبَحْرَانِ بَارِدَانِ.',
    sentDe: 'Die zwei Meere sind kalt.'
  },
  /* حَارَّانِ — heiß (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Zwei Subjekte mit wa: das Prädikat steht im Dual. */
  '45788#du': {
    sentAr: 'الشَّايُ وَالْقَهْوَةُ حَارَّانِ.',
    sentDe: 'Der Tee und der Kaffee sind heiß.'
  },
  /* جَالِسَانِ — sitzend (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45789#du': {
    sentAr: 'الطَّالِبَانِ جَالِسَانِ.',
    sentDe: 'Die zwei Studenten sitzen.'
  },
  /* وَاقِفَانِ — stehend (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45790#du': {
    sentAr: 'الْمُدَرِّسَانِ وَاقِفَانِ.',
    sentDe: 'Die zwei Lehrer stehen.'
  },
  /* جَدِيدَانِ — neu (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45791#du': {
    sentAr: 'الْكِتَابَانِ جَدِيدَانِ.',
    sentDe: 'Die zwei Bücher sind neu.'
  },
  /* قَدِيمَانِ — alt (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45792#du': {
    sentAr: 'الْبَيْتَانِ قَدِيمَانِ.',
    sentDe: 'Die zwei Häuser sind alt.'
  },
  /* قَرِيبَانِ — nah (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45793#du': {
    sentAr: 'الْمَسْجِدَانِ قَرِيبَانِ.',
    sentDe: 'Die zwei Moscheen sind nah.'
  },
  /* بَعِيدَانِ — fern (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45794#du': {
    sentAr: 'الْمَطَارَانِ بَعِيدَانِ.',
    sentDe: 'Die zwei Flughäfen sind weit weg.'
  },
  /* نَظِيفَانِ — sauber (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45795#du': {
    sentAr: 'الْحَمَّامَانِ نَظِيفَانِ.',
    sentDe: 'Die zwei Badezimmer sind sauber.'
  },
  /* وَسِخَانِ — schmutzig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45796#du': {
    sentAr: 'الْمِنْدِيلَانِ وَسِخَانِ.',
    sentDe: 'Die zwei Tücher sind schmutzig.'
  },
  /* صَغِيرَانِ — klein (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45797#du': {
    sentAr: 'الْقِطَّانِ صَغِيرَانِ.',
    sentDe: 'Die zwei Katzen sind klein.'
  },
  /* كَبِيرَانِ — groß (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45798#du': {
    sentAr: 'الْجَمَلَانِ كَبِيرَانِ.',
    sentDe: 'Die zwei Kamele sind groß.'
  },
  /* خَفِيفَانِ — leicht (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45799#du': {
    sentAr: 'الْكُرْسِيَّانِ خَفِيفَانِ.',
    sentDe: 'Die zwei Stühle sind leicht.'
  },
  /* ثَقِيلَانِ — schwer (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45800#du': {
    sentAr: 'الْحَجَرَانِ ثَقِيلَانِ.',
    sentDe: 'Die zwei Steine sind schwer.'
  },
  /* دُكَّانَانِ — zwei Geschäfte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45804#du': {
    sentAr: 'فِي الشَّارِعِ دُكَّانَانِ.',
    sentDe: 'In der Straße gibt es zwei Geschäfte.'
  },
  /* جَمِيلَانِ — schön (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45805#du': {
    sentAr: 'الْحِصَانَانِ جَمِيلَانِ.',
    sentDe: 'Die zwei Pferde sind schön.'
  },
  /* حُلْوَانِ — süß (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Zwei Subjekte mit wa: das Prädikat steht im Dual. */
  '45806#du': {
    sentAr: 'الْقَهْوَةُ وَالشَّايُ حُلْوَانِ.',
    sentDe: 'Der Kaffee und der Tee sind süß.'
  },
  /* مَرِيضَانِ — krank (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45807#du': {
    sentAr: 'الطِّفْلَانِ مَرِيضَانِ.',
    sentDe: 'Die zwei Kinder sind krank.'
  },
  /* مَدْرَسَتَانِ — zwei Schulen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45817#du': {
    sentAr: 'فِي الْمَدِينَةِ مَدْرَسَتَانِ كَبِيرَتَانِ.',
    sentDe: 'In der Stadt gibt es zwei große Schulen.'
  },
  /* سُوقَانِ — zwei Märkte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     sūq ist weiblich: hātāni und kabīratāni. */
  '45818#du': {
    sentAr: 'هَاتَانِ سُوقَانِ كَبِيرَتَانِ.',
    sentDe: 'Das sind zwei große Märkte.'
  },
  /* جَامِعَتَانِ — zwei Universitäten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45819#du': {
    sentAr: 'فِي الْقَاهِرَةِ جَامِعَتَانِ.',
    sentDe: 'In Kairo gibt es zwei Universitäten.'
  },
  /* مُدِيرَانِ — zwei Direktoren (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45820#du': {
    sentAr: 'لِلْمَدْرَسَةِ مُدِيرَانِ.',
    sentDe: 'Die Schule hat zwei Direktoren.'
  },
  /* غُرْفَتَانِ — zwei Zimmer (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45821#du': {
    sentAr: 'فِي الْبَيْتِ غُرْفَتَانِ وَمَطْبَخٌ.',
    sentDe: 'Im Haus gibt es zwei Zimmer und eine Küche.'
  },
  /* حَمَّامَانِ — zwei Badezimmer (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45822#du': {
    sentAr: 'لِلْبَيْتِ حَمَّامَانِ.',
    sentDe: 'Das Haus hat zwei Badezimmer.'
  },
  /* مَطْبَخَانِ — zwei Küchen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45823#du': {
    sentAr: 'فِي الْمَطْعَمِ مَطْبَخَانِ.',
    sentDe: 'Im Restaurant gibt es zwei Küchen.'
  },
  /* فَصْلَانِ — zwei Klassenzimmer / Kapitel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45825#du': {
    sentAr: 'فِي الْمَدْرَسَةِ فَصْلَانِ.',
    sentDe: 'In der Schule gibt es zwei Klassenzimmer.'
  },
  /* مِرْحَاضَانِ — zwei Toiletten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45826#du': {
    sentAr: 'فِي الْمَسْجِدِ مِرْحَاضَانِ.',
    sentDe: 'In der Moschee gibt es zwei Toiletten.'
  },
  /* رَسُولَانِ — zwei Gesandte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45827#du': {
    sentAr: 'هُمَا رَسُولَانِ مِنَ اللَّهِ.',
    sentDe: 'Die beiden sind zwei Gesandte von Allah.'
  },
  /* عَمَّانِ — zwei Onkel väterlicherseits (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45829#du': {
    sentAr: 'لِي عَمَّانِ.',
    sentDe: 'Ich habe zwei Onkel väterlicherseits.'
  },
  /* اِبْنَانِ — zwei Söhne (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45830#du': {
    sentAr: 'لِلْمُدَرِّسِ ابْنَانِ.',
    sentDe: 'Der Lehrer hat zwei Söhne.'
  },
  /* شَارِعَانِ — zwei Straßen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45831#du': {
    sentAr: 'فِي الْمَدِينَةِ شَارِعَانِ طَوِيلَانِ.',
    sentDe: 'In der Stadt gibt es zwei lange Straßen.'
  },
  /* سَيَّارَتَانِ — zwei Autos (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45832#du': {
    sentAr: 'عِنْدَ الْبَيْتِ سَيَّارَتَانِ جَدِيدَتَانِ.',
    sentDe: 'Beim Haus stehen zwei neue Autos.'
  },
  /* خَالَانِ — zwei Onkel mütterlicherseits (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45835#du': {
    sentAr: 'لِي خَالَانِ.',
    sentDe: 'Ich habe zwei Onkel mütterlicherseits.'
  },
  /* مُغْلَقَانِ — geschlossen (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45837#du': {
    sentAr: 'الْمَطْعَمَانِ مُغْلَقَانِ الْيَوْمَ.',
    sentDe: 'Die zwei Restaurants sind heute geschlossen.'
  },
  /* بِنْتَانِ — zwei Töchter / Mädchen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45838#du': {
    sentAr: 'لِلطَّبِيبِ بِنْتَانِ.',
    sentDe: 'Der Arzt hat zwei Töchter.'
  },
  /* اِسْمَانِ — zwei Namen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45839#du': {
    sentAr: 'هَذَانِ اسْمَانِ جَمِيلَانِ.',
    sentDe: 'Das sind zwei schöne Namen.'
  },
  /* حَقِيبَتَانِ — zwei Taschen / Rucksäcke (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45840#du': {
    sentAr: 'عِنْدِي حَقِيبَتَانِ.',
    sentDe: 'Ich habe zwei Taschen.'
  },
  /* مِكْوَاتَانِ — zwei Bügeleisen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45841#du': {
    sentAr: 'فِي الْبَيْتِ مِكْوَاتَانِ.',
    sentDe: 'Im Haus gibt es zwei Bügeleisen.'
  },
  /* بَقَرَتَانِ — zwei Kühe (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45842#du': {
    sentAr: 'لِلْفَلَّاحِ بَقَرَتَانِ.',
    sentDe: 'Der Bauer hat zwei Kühe.'
  },
  /* دَرَّاجَتَانِ — zwei Fahrräder (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45843#du': {
    sentAr: 'عِنْدَ الْمَدْرَسَةِ دَرَّاجَتَانِ.',
    sentDe: 'Bei der Schule stehen zwei Fahrräder.'
  },
  /* مِلْعَقَتَانِ — zwei Löffel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45844#du': {
    sentAr: 'فِي الْمَطْبَخِ مِلْعَقَتَانِ.',
    sentDe: 'In der Küche liegen zwei Löffel.'
  },
  /* فَلَّاحَانِ — zwei Bauern (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45845#du': {
    sentAr: 'فِي الْحَقْلِ فَلَّاحَانِ.',
    sentDe: 'Auf dem Feld sind zwei Bauern.'
  },
  /* أُمَّانِ — zwei Mütter (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45846#du': {
    sentAr: 'فِي الْبَيْتِ أُمَّانِ وَطِفْلَانِ.',
    sentDe: 'Im Haus sind zwei Mütter und zwei Kinder.'
  },
  /* ثَلَّاجَتَانِ — zwei Kühlschränke (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45848#du': {
    sentAr: 'فِي الْمَطْبَخِ ثَلَّاجَتَانِ.',
    sentDe: 'In der Küche stehen zwei Kühlschränke.'
  },
  /* قَهْوَتَانِ — zwei Kaffees (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45851#du': {
    sentAr: 'عَلَى الْمَكْتَبِ قَهْوَتَانِ.',
    sentDe: 'Auf dem Schreibtisch stehen zwei Kaffees.'
  },
  /* أَنْفَانِ — zwei Nasen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45852#du': {
    sentAr: 'لِلطِّفْلَيْنِ أَنْفَانِ صَغِيرَانِ.',
    sentDe: 'Die zwei Kinder haben kleine Nasen.'
  },
  /* فَمَانِ — zwei Münder (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45853#du': {
    sentAr: 'لِلْقِطَّيْنِ فَمَانِ صَغِيرَانِ.',
    sentDe: 'Die zwei Katzen haben kleine Mäuler.'
  },
  /* قِدْرَانِ — zwei Kochtöpfe (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     qidr ist weiblich: kabīratāni. */
  '45854#du': {
    sentAr: 'فِي الْمَطْبَخِ قِدْرَانِ كَبِيرَتَانِ.',
    sentDe: 'In der Küche stehen zwei große Kochtöpfe.'
  },
  /* أُذُنَانِ — zwei Ohren (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45855#du': {
    sentAr: 'لِلْحِمَارِ أُذُنَانِ طَوِيلَتَانِ.',
    sentDe: 'Der Esel hat zwei lange Ohren.'
  },
  /* عَيْنَانِ — zwei Augen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45856#du': {
    sentAr: 'لِلْقِطِّ عَيْنَانِ جَمِيلَتَانِ.',
    sentDe: 'Die Katze hat zwei schöne Augen.'
  },
  /* يَدَانِ — zwei Hände (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45857#du': {
    sentAr: 'لِلطِّفْلِ يَدَانِ صَغِيرَتَانِ.',
    sentDe: 'Das Kind hat zwei kleine Hände.'
  },
  /* رِجْلَانِ — zwei Beine / Füße (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45858#du': {
    sentAr: 'لِلطَّائِرِ رِجْلَانِ.',
    sentDe: 'Der Vogel hat zwei Beine.'
  },
  /* سَرِيعَانِ — schnell (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45859#du': {
    sentAr: 'الْكَلْبَانِ سَرِيعَانِ.',
    sentDe: 'Die zwei Hunde sind schnell.'
  },
  /* نَافِذَتَانِ — zwei Fenster (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45860#du': {
    sentAr: 'فِي الْغُرْفَةِ نَافِذَتَانِ.',
    sentDe: 'Im Zimmer gibt es zwei Fenster.'
  },
  /* نَاقَتَانِ — zwei Kamelstuten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45862#du': {
    sentAr: 'لِلتَّاجِرِ نَاقَتَانِ.',
    sentDe: 'Der Händler hat zwei Kamelstuten.'
  },
  /* بَطَّتَانِ — zwei Enten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45863#du': {
    sentAr: 'فِي النَّهْرِ بَطَّتَانِ.',
    sentDe: 'Im Fluss sind zwei Enten.'
  },
  /* مُمَرِّضَتَانِ — zwei Krankenschwestern (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45864#du': {
    sentAr: 'فِي الْمُسْتَوْصَفِ مُمَرِّضَتَانِ.',
    sentDe: 'In der Klinik sind zwei Krankenschwestern.'
  },
  /* بَيْضَتَانِ — zwei Eier (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45865#du': {
    sentAr: 'فِي الثَّلَّاجَةِ بَيْضَتَانِ.',
    sentDe: 'Im Kühlschrank sind zwei Eier.'
  },
  /* مُؤَذِّنَانِ — zwei Gebetsrufer (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45866#du': {
    sentAr: 'لِلْمَسْجِدِ مُؤَذِّنَانِ.',
    sentDe: 'Die Moschee hat zwei Gebetsrufer.'
  },
  /* دَجَاجَتَانِ — zwei Hennen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45867#du': {
    sentAr: 'عِنْدَ الْفَلَّاحِ دَجَاجَتَانِ.',
    sentDe: 'Der Bauer hat zwei Hennen.'
  },
  /* سِكِّينَانِ — zwei Messer (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45869#du': {
    sentAr: 'فِي الْمَطْبَخِ سِكِّينَانِ.',
    sentDe: 'In der Küche liegen zwei Messer.'
  },
  /* فَاكِهَتَانِ — zwei Obst (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45875#du': {
    sentAr: 'فِي الثَّلَّاجَةِ فَاكِهَتَانِ.',
    sentDe: 'Im Kühlschrank sind zwei Obstsorten.'
  },
  /* عُصْفُورَانِ — zwei Spatzen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45876#du': {
    sentAr: 'عَلَى الشَّجَرَةِ عُصْفُورَانِ.',
    sentDe: 'Auf dem Baum sitzen zwei Spatzen.'
  },
  /* طَائِرَانِ — zwei Vögel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45877#du': {
    sentAr: 'فِي السَّمَاءِ طَائِرَانِ.',
    sentDe: 'Am Himmel sind zwei Vögel.'
  },
  /* لُغَتَانِ — zwei Sprachen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45879#du': {
    sentAr: 'لِلطَّالِبِ لُغَتَانِ: الْعَرَبِيَّةُ وَالْإِنْجِلِيزِيَّةُ.',
    sentDe: 'Der Student spricht zwei Sprachen: Arabisch und Englisch.'
  },
  /* سَهْلَانِ — leicht (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45880#du': {
    sentAr: 'الدَّرْسَانِ سَهْلَانِ.',
    sentDe: 'Die zwei Lektionen sind leicht.'
  },
  /* مُجْتَهِدَانِ — fleißig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45881#du': {
    sentAr: 'الطَّالِبَانِ مُجْتَهِدَانِ.',
    sentDe: 'Die zwei Studenten sind fleißig.'
  },
  /* مَشْهُورَانِ — berühmt (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45882#du': {
    sentAr: 'الطَّبِيبَانِ مَشْهُورَانِ.',
    sentDe: 'Die zwei Ärzte sind berühmt.'
  },
  /* صَعْبَانِ — schwierig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45884#du': {
    sentAr: 'السُّؤَالَانِ صَعْبَانِ.',
    sentDe: 'Die zwei Fragen sind schwierig.'
  },
  /* مَدِينَتَانِ — zwei Städte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45885#du': {
    sentAr: 'الْقَاهِرَةُ وَبَغْدَادُ مَدِينَتَانِ كَبِيرَتَانِ.',
    sentDe: 'Kairo und Bagdad sind zwei große Städte.'
  },
  /* كُوبَانِ — zwei Tassen / Becher / Trinkgläser (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45889#du': {
    sentAr: 'عَلَى الْمَكْتَبِ كُوبَانِ.',
    sentDe: 'Auf dem Schreibtisch stehen zwei Becher.'
  },
  /* مَكْتَبَتَانِ — zwei Bibliotheken / Buchläden (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45890#du': {
    sentAr: 'فِي الْجَامِعَةِ مَكْتَبَتَانِ.',
    sentDe: 'An der Universität gibt es zwei Bibliotheken.'
  },
  /* مُسْتَوْصَفَانِ — zwei Kliniken / kleine Krankenhäuser (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45892#du': {
    sentAr: 'فِي الْمَدِينَةِ مُسْتَوْصَفَانِ.',
    sentDe: 'In der Stadt gibt es zwei Kliniken.'
  },
  /* مِرْوَحَتَانِ — zwei Ventilatoren (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45893#du': {
    sentAr: 'فِي الْفَصْلِ مِرْوَحَتَانِ.',
    sentDe: 'Im Klassenzimmer gibt es zwei Ventilatoren.'
  },
  /* ثَانَوِيَّتَانِ — weiterführende Schule (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45895#du': {
    sentAr: 'فِي الْمَدِينَةِ ثَانَوِيَّتَانِ.',
    sentDe: 'In der Stadt gibt es zwei weiterführende Schulen.'
  },
  /* وَزِيرَانِ — zwei Minister (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45896#du': {
    sentAr: 'فِي الْمَطَارِ وَزِيرَانِ.',
    sentDe: 'Am Flughafen sind zwei Minister.'
  },
  /* حَادَّانِ — scharf (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45897#du': {
    sentAr: 'السِّكِّينَانِ حَادَّانِ.',
    sentDe: 'Die zwei Messer sind scharf.'
  },
  /* وَلَدَانِ — zwei Jungen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45762#du': {
    sentAr: 'هَذَانِ الْوَلَدَانِ صَغِيرَانِ.',
    sentDe: 'Diese zwei Jungen sind klein.'
  },
  /* يَوْمَانِ — zwei Tage (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45887#du': {
    sentAr: 'الْخَمِيسُ وَالْجُمُعَةُ يَوْمَانِ جَمِيلَانِ.',
    sentDe: 'Donnerstag und Freitag sind zwei schöne Tage.'
  },
  /* مُهَنْدِسَانِ — zwei Ingenieure (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Ein Mann und eine Frau: das Prädikat steht im männlichen Dual. */
  '36e01b96-9367-4f09-acaf-31a82bdcf061#du': {
    sentAr: 'أَخِي وَأُخْتِي مُهَنْدِسَانِ.',
    sentDe: 'Mein Bruder und meine Schwester sind Ingenieure.'
  },
  /* أُخْتَانِ — zwei Schwestern (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'madina1-l6-ucht#du': {
    sentAr: 'لِي أُخْتَانِ.',
    sentDe: 'Ich habe zwei Schwestern.'
  },
  /* مَفْتُوحَانِ — offen / geöffnet (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'madina1-l3-maftuh#du': {
    sentAr: 'الْبَابَانِ مَفْتُوحَانِ.',
    sentDe: 'Die zwei Türen sind offen.'
  },
  /* مُسْلِمَتَانِ — Muslimin (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-muslima#du': {
    sentAr: 'الْفَتَاتَانِ مُسْلِمَتَانِ.',
    sentDe: 'Die zwei jungen Frauen sind Musliminnen.'
  },
  /* صَلَاتَانِ — Pflichtgebet (Salah) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-salah#du': {
    sentAr: 'فِي الْمَسَاءِ صَلَاتَانِ.',
    sentDe: 'Am Abend gibt es zwei Pflichtgebete.'
  },
  /* أَذَانَانِ — Gebetsruf (Adhan) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-adhan#du': {
    sentAr: 'لِلْجُمُعَةِ أَذَانَانِ.',
    sentDe: 'Für das Freitagsgebet gibt es zwei Gebetsrufe.'
  },
  /* مُؤْمِنَانِ — Gläubiger (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-mumin#du': {
    sentAr: 'الرَّجُلَانِ مُؤْمِنَانِ.',
    sentDe: 'Die zwei Männer sind Gläubige.'
  },
  /* سُبْحَتَانِ — Gebetskette (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-subha#du': {
    sentAr: 'عِنْدِي سُبْحَتَانِ.',
    sentDe: 'Ich habe zwei Gebetsketten.'
  },
  /* خُطْبَتَانِ — Predigt (Khutba) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-khutba#du': {
    sentAr: 'لِلْجُمُعَةِ خُطْبَتَانِ.',
    sentDe: 'Das Freitagsgebet hat zwei Predigten.'
  },
  /* زَمِيلَانِ — zwei Kollegen / Mitschüler (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45899#du': {
    sentAr: 'لِي زَمِيلَانِ مِنَ الصِّينِ.',
    sentDe: 'Ich habe zwei Mitschüler aus China.'
  },
  /* زَوْجَتَانِ — zwei Ehefrauen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45900#du': {
    sentAr: 'لِلشَّيْخِ زَوْجَتَانِ.',
    sentDe: 'Der alte Mann hat zwei Ehefrauen.'
  },
  /* طِفْلَانِ — zwei Kinder (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45901#du': {
    sentAr: 'لِلْمُمَرِّضَةِ طِفْلَانِ.',
    sentDe: 'Die Krankenschwester hat zwei Kinder.'
  },
  /* عَمَّتَانِ — zwei Tanten väterlicherseits (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45904#du': {
    sentAr: 'لِي عَمَّتَانِ.',
    sentDe: 'Ich habe zwei Tanten väterlicherseits.'
  },
  /* خَالَتَانِ — zwei Tanten mütterlicherseits (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45905#du': {
    sentAr: 'لِي خَالَتَانِ فِي الْقَاهِرَةِ.',
    sentDe: 'Ich habe zwei Tanten mütterlicherseits in Kairo.'
  },
  /* شَجَرَتَانِ — zwei Bäume (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45906#du': {
    sentAr: 'فِي الْحَدِيقَةِ شَجَرَتَانِ كَبِيرَتَانِ.',
    sentDe: 'Im Garten stehen zwei große Bäume.'
  },
  /* مُفَتِّشَانِ — zwei Inspektoren (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45909#du': {
    sentAr: 'فِي الْمَدْرَسَةِ مُفَتِّشَانِ.',
    sentDe: 'In der Schule sind zwei Inspektoren.'
  },
  /* فَتَاتَانِ — junge Frau (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45910#du': {
    sentAr: 'هَاتَانِ فَتَاتَانِ مُجْتَهِدَتَانِ.',
    sentDe: 'Das sind zwei fleißige junge Frauen.'
  },
  /* مَمْلَكَتَانِ — zwei Königreiche (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45912#du': {
    sentAr: 'هَاتَانِ مَمْلَكَتَانِ قَدِيمَتَانِ.',
    sentDe: 'Das sind zwei alte Königreiche.'
  },
  /* ضَيْفَانِ — zwei Gäste (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45913#du': {
    sentAr: 'عِنْدَنَا ضَيْفَانِ الْيَوْمَ.',
    sentDe: 'Wir haben heute zwei Gäste.'
  },
  /* حَقْلَانِ — zwei Felder (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45914#du': {
    sentAr: 'لِلْفَلَّاحِ حَقْلَانِ.',
    sentDe: 'Der Bauer hat zwei Felder.'
  },
  /* مَطْعَمَانِ — zwei Restaurants (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45916#du': {
    sentAr: 'فِي الشَّارِعِ مَطْعَمَانِ.',
    sentDe: 'In der Straße gibt es zwei Restaurants.'
  },
  /* شَيْخَانِ — alter Mann / Gelehrter (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45917#du': {
    sentAr: 'فِي الْمَسْجِدِ شَيْخَانِ.',
    sentDe: 'In der Moschee sind zwei Gelehrte.'
  },
  /* أُسْتَاذَتَانِ — zwei Professorinnen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45918#du': {
    sentAr: 'فِي الْجَامِعَةِ أُسْتَاذَتَانِ مِنَ الْهِنْدِ.',
    sentDe: 'An der Universität sind zwei Professorinnen aus Indien.'
  },
  /* امْرَأَتَانِ — zwei Frauen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45919#du': {
    sentAr: 'فِي السُّوقِ امْرَأَتَانِ.',
    sentDe: 'Auf dem Markt sind zwei Frauen.'
  },
  /* دُسْتُورَانِ — zwei Verfassungen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45921#du': {
    sentAr: 'لِلْمَمْلَكَتَيْنِ دُسْتُورَانِ مُخْتَلِفَانِ.',
    sentDe: 'Die zwei Königreiche haben zwei unterschiedliche Verfassungen.'
  },
  /* قِبْلَتَانِ — zwei Gebetsrichtungen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Genitivverbindung: al-qiblatayni mit -ayni. */
  '45922#du': {
    sentAr: 'فِي الْمَدِينَةِ مَسْجِدُ الْقِبْلَتَيْنِ.',
    sentDe: 'In Medina steht die Moschee der zwei Gebetsrichtungen.'
  },
  /* مَحْكَمَتَانِ — zwei Gerichte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45923#du': {
    sentAr: 'فِي الْقَاهِرَةِ مَحْكَمَتَانِ كَبِيرَتَانِ.',
    sentDe: 'In Kairo gibt es zwei große Gerichte.'
  },
  /* حَفِيدَانِ — zwei Enkel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45924#du': {
    sentAr: 'لِلْأُسْتَاذَةِ حَفِيدَانِ.',
    sentDe: 'Die Professorin hat zwei Enkel.'
  },
  /* حَدِيقَتَانِ — zwei Gärten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45925#du': {
    sentAr: 'لِلْبَيْتِ حَدِيقَتَانِ.',
    sentDe: 'Das Haus hat zwei Gärten.'
  },
  /* مَطَارَانِ — zwei Flughäfen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45928#du': {
    sentAr: 'فِي إِسْطَنْبُولَ مَطَارَانِ.',
    sentDe: 'In Istanbul gibt es zwei Flughäfen.'
  },
  /* نَبِيَّانِ — zwei Propheten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45933#du': {
    sentAr: 'الرَّسُولَانِ نَبِيَّانِ.',
    sentDe: 'Die zwei Gesandten sind Propheten.'
  },
  /* أُسْبُوعَانِ — zwei Wochen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45934#du': {
    sentAr: 'هَذَانِ أُسْبُوعَانِ صَعْبَانِ.',
    sentDe: 'Das sind zwei schwere Wochen.'
  },
  /* نَهْرَانِ — zwei Flüsse (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45935#du': {
    sentAr: 'فِي الْعِرَاقِ نَهْرَانِ كَبِيرَانِ.',
    sentDe: 'Im Irak gibt es zwei große Flüsse.'
  },
  /* بَحْرَانِ — zwei Meere (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45936#du': {
    sentAr: 'لِلْمَمْلَكَةِ بَحْرَانِ.',
    sentDe: 'Das Königreich hat zwei Meere.'
  },
  /* فُنْدُقَانِ — zwei Hotels (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45937#du': {
    sentAr: 'عِنْدَ الْمَطَارِ فُنْدُقَانِ.',
    sentDe: 'Beim Flughafen gibt es zwei Hotels.'
  },
  /* رَخِيصَانِ — billig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45938#du': {
    sentAr: 'الْفُنْدُقَانِ رَخِيصَانِ.',
    sentDe: 'Die zwei Hotels sind billig.'
  },
  /* عَجَلَتَانِ — zwei Räder (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45939#du': {
    sentAr: 'لِلدَّرَّاجَةِ عَجَلَتَانِ.',
    sentDe: 'Das Fahrrad hat zwei Räder.'
  },
  /* سَنَتَانِ — zwei Jahre (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45940#du': {
    sentAr: 'هَاتَانِ سَنَتَانِ جَمِيلَتَانِ.',
    sentDe: 'Das sind zwei schöne Jahre.'
  },
  /* مِسْطَرَتَانِ — zwei Lineale (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45941#du': {
    sentAr: 'فِي الْحَقِيبَةِ مِسْطَرَتَانِ.',
    sentDe: 'In der Tasche sind zwei Lineale.'
  },
  /* سَبُّورَتَانِ — zwei Tafeln (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45942#du': {
    sentAr: 'فِي الْفَصْلِ سَبُّورَتَانِ.',
    sentDe: 'Im Klassenzimmer hängen zwei Tafeln.'
  },
  /* رَكْعَتَانِ — zwei Gebetseinheiten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45943#du': {
    sentAr: 'صَلَاةُ الْجُمُعَةِ رَكْعَتَانِ.',
    sentDe: 'Das Freitagsgebet hat zwei Gebetseinheiten.'
  },
  /* مُخْتَلِفَانِ — unterschiedlich (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45945#du': {
    sentAr: 'الْكِتَابَانِ مُخْتَلِفَانِ.',
    sentDe: 'Die zwei Bücher sind unterschiedlich.'
  },
  /* نِصْفَانِ — zwei Hälften (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45949#du': {
    sentAr: 'لِلسَّنَةِ نِصْفَانِ.',
    sentDe: 'Das Jahr hat zwei Hälften.'
  },
  /* قِرْشَانِ — zwei Geldeinheiten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45950#du': {
    sentAr: 'ثَمَنُ الْقَلَمِ قِرْشَانِ.',
    sentDe: 'Der Preis des Stifts ist zwei Qirsch.'
  },
  /* رَاكِبَانِ — zwei Passagiere (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45951#du': {
    sentAr: 'فِي السَّيَّارَةِ رَاكِبَانِ.',
    sentDe: 'Im Auto sitzen zwei Passagiere.'
  },
  /* سُؤَالَانِ — zwei Fragen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45952#du': {
    sentAr: 'عِنْدِي سُؤَالَانِ.',
    sentDe: 'Ich habe zwei Fragen.'
  },
  /* كَلِمَتَانِ — zwei Wörter (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45953#du': {
    sentAr: 'هَاتَانِ كَلِمَتَانِ صَعْبَتَانِ.',
    sentDe: 'Das sind zwei schwierige Wörter.'
  },
  /* حَرْفَانِ — zwei Buchstaben (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45954#du': {
    sentAr: 'فِي هَذِهِ الْكَلِمَةِ حَرْفَانِ.',
    sentDe: 'Dieses Wort hat zwei Buchstaben.'
  },
  /* دَرْسَانِ — zwei Unterrichte; Lektionen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45955#du': {
    sentAr: 'الْيَوْمَ عِنْدَنَا دَرْسَانِ.',
    sentDe: 'Heute haben wir zwei Unterrichtsstunden.'
  },
  /* وَاسِعَانِ — geräumig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45956#du': {
    sentAr: 'الْفَصْلَانِ وَاسِعَانِ.',
    sentDe: 'Die zwei Klassenzimmer sind geräumig.'
  },
  /* فِنْجَانَانِ — zwei Teetassen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45966#du': {
    sentAr: 'هَذَانِ فِنْجَانَانِ لِلشَّايِ.',
    sentDe: 'Das sind zwei Teetassen für den Tee.'
  },
  /* دَقِيقَتَانِ — zwei Minuten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     Nach baʿda (Zeitangabe) steht der Genitiv: daqīqatayni. */
  '45967#du': {
    sentAr: 'الدَّرْسُ بَعْدَ دَقِيقَتَيْنِ.',
    sentDe: 'Der Unterricht beginnt in zwei Minuten.'
  },
  /* مُسْلِمَانِ — zwei Muslime (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50312#du': {
    sentAr: 'الطَّبِيبَانِ مُسْلِمَانِ.',
    sentDe: 'Die zwei Ärzte sind Muslime.'
  },
  /* مَتْجَرَانِ — zwei Läden / Geschäfte (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50338#du': {
    sentAr: 'فِي الشَّارِعِ مَتْجَرَانِ.',
    sentDe: 'In der Straße gibt es zwei Läden.'
  },
  /* عَاقِلَانِ — vernünftig / verständig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50358#du': {
    sentAr: 'الْوَلَدَانِ عَاقِلَانِ.',
    sentDe: 'Die zwei Jungen sind vernünftig.'
  },
  /* حَاجَّانِ — zwei Pilger (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50387#du': {
    sentAr: 'فِي الْفُنْدُقِ حَاجَّانِ مِنَ الْهِنْدِ.',
    sentDe: 'Im Hotel sind zwei Pilger aus Indien.'
  },
  /* فَاعِلَانِ — (gr) Subjekt des Verbalsatzes; Täter (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50469#du': {
    sentAr: 'فِي الدَّرْسِ فَاعِلَانِ.',
    sentDe: 'In der Lektion kommen zwei Subjekte des Verbalsatzes vor.'
  },
  /* مَرْفُوعَانِ — (gr) im Nominativ (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50470#du': {
    sentAr: 'الِاسْمَانِ مَرْفُوعَانِ.',
    sentDe: 'Die zwei Nomen stehen im Nominativ.'
  },
  /* مَنْصُوبَانِ — (gr) im Akkusativ (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50471#du': {
    sentAr: 'الِاسْمَانِ مَنْصُوبَانِ.',
    sentDe: 'Die zwei Nomen stehen im Akkusativ.'
  },
  /* مَجْرُورَانِ — (gr) im Genitiv (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50472#du': {
    sentAr: 'الِاسْمَانِ مَجْرُورَانِ.',
    sentDe: 'Die zwei Nomen stehen im Genitiv.'
  },
  /* مُضَافَانِ — (gr) Besitzobjekt (Mudaf) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50473#du': {
    sentAr: 'فِي الدَّرْسِ مُضَافَانِ.',
    sentDe: 'In der Lektion kommen zwei Mudaf vor.'
  },
  /* إِضَافَتَانِ — (gr) Genitivverbindung (Idafa) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50474#du': {
    sentAr: 'فِي هَذَا الدَّرْسِ إِضَافَتَانِ.',
    sentDe: 'In dieser Lektion kommen zwei Genitivverbindungen vor.'
  },
  /* نَعْتَانِ — (gr) Attribut / Adjektiv (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50428#du': {
    sentAr: 'لِلِاسْمِ نَعْتَانِ.',
    sentDe: 'Das Nomen hat zwei Attribute.'
  },
  /* يَابَانِيَّانِ — Japaner / japanisch (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50498#du': {
    sentAr: 'الطَّالِبَانِ يَابَانِيَّانِ.',
    sentDe: 'Die zwei Studenten sind Japaner.'
  },
  /* اِبْتِدَائِيَّانِ — Grund- / Anfangs- (z. B. Grundschule) (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50503#du': {
    sentAr: 'الدَّرْسَانِ ابْتِدَائِيَّانِ.',
    sentDe: 'Die zwei Lektionen sind für Anfänger.'
  },
  /* حِوَارَانِ — zwei Dialoge / Gespräche (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50173#du': {
    sentAr: 'فِي الدَّرْسِ حِوَارَانِ.',
    sentDe: 'In der Lektion gibt es zwei Dialoge.'
  },
  /* مُرْشِدَانِ — zwei Studienberater / Mentoren (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50174#du': {
    sentAr: 'فِي الْجَامِعَةِ مُرْشِدَانِ.',
    sentDe: 'An der Universität gibt es zwei Studienberater.'
  },
  /* عِمَادَتَانِ — Dekanat (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50175#du': {
    sentAr: 'فِي الْجَامِعَةِ عِمَادَتَانِ.',
    sentDe: 'An der Universität gibt es zwei Dekanate.'
  },
  /* اِسْتِمَارَتَانِ — zwei Formulare (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50176#du': {
    sentAr: 'عِنْدِي اسْتِمَارَتَانِ.',
    sentDe: 'Ich habe zwei Formulare.'
  },
  /* شُعْبَتَانِ — zwei Abteilungen / Sektionen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50179#du': {
    sentAr: 'فِي الْكُلِّيَّةِ شُعْبَتَانِ.',
    sentDe: 'In der Fakultät gibt es zwei Abteilungen.'
  },
  /* مُبَكِّرَانِ — früh / zeitig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50182#du': {
    sentAr: 'الطَّالِبَانِ مُبَكِّرَانِ الْيَوْمَ.',
    sentDe: 'Die zwei Studenten sind heute früh dran.'
  },
  /* طَاهِرَانِ — rein / sauber (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50185#du': {
    sentAr: 'الْمِنْدِيلَانِ طَاهِرَانِ.',
    sentDe: 'Die zwei Tücher sind rein.'
  },
  /* خَاصِرَتَانِ — zwei Taillen / Flanken (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50187#du': {
    sentAr: 'لِلرَّجُلِ خَاصِرَتَانِ.',
    sentDe: 'Der Mann hat zwei Flanken.'
  },
  /* هِوَايَتَانِ — zwei Hobbys (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50189#du': {
    sentAr: 'لِي هِوَايَتَانِ.',
    sentDe: 'Ich habe zwei Hobbys.'
  },
  /* فَرْعَانِ — zwei Zweige / Filialen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50190#du': {
    sentAr: 'لِلْمَطْعَمِ فَرْعَانِ.',
    sentDe: 'Das Restaurant hat zwei Filialen.'
  },
  /* لُقْمَتَانِ — zwei Bissen / Happen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50191#du': {
    sentAr: 'فِي يَدِي لُقْمَتَانِ.',
    sentDe: 'In meiner Hand sind zwei Bissen.'
  },
  /* أُضْحِيَتَانِ — zwei Opfertiere (zum Opferfest) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50193#du': {
    sentAr: 'لِلْفَلَّاحِ أُضْحِيَتَانِ.',
    sentDe: 'Der Bauer hat zwei Opfertiere.'
  },
  /* قَارُورَتَانِ — zwei Fläschchen / Kolben (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50194#du': {
    sentAr: 'فِي الثَّلَّاجَةِ قَارُورَتَانِ.',
    sentDe: 'Im Kühlschrank sind zwei Fläschchen.'
  },
  /* سَائِلَانِ — zwei Flüssigkeiten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50195#du': {
    sentAr: 'فِي الْقَارُورَتَيْنِ سَائِلَانِ مُخْتَلِفَانِ.',
    sentDe: 'In den zwei Fläschchen sind zwei unterschiedliche Flüssigkeiten.'
  },
  /* شَهْرَانِ — zwei Monate (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46070#du': {
    sentAr: 'شَعْبَانُ وَرَمَضَانُ شَهْرَانِ مُبَارَكَانِ.',
    sentDe: 'Schaban und Ramadan sind zwei gesegnete Monate.'
  },
  /* حَدِيثَانِ — zwei Hadithe (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46126#du': {
    sentAr: 'فِي الدَّرْسِ حَدِيثَانِ.',
    sentDe: 'In der Lektion kommen zwei Hadithe vor.'
  },
  /* ضَعِيفَانِ — schwach (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46549#du': {
    sentAr: 'الشَّيْخَانِ ضَعِيفَانِ.',
    sentDe: 'Die zwei alten Männer sind schwach.'
  },
  /* نَصْرَانِيَّانِ — zwei Christen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46913#du': {
    sentAr: 'الزَّمِيلَانِ نَصْرَانِيَّانِ.',
    sentDe: 'Die zwei Mitschüler sind Christen.'
  },
  /* ذَنْبَانِ — zwei Sünden (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47016#du': {
    sentAr: 'هَذَانِ ذَنْبَانِ كَبِيرَانِ.',
    sentDe: 'Das sind zwei große Sünden.'
  },
  /* حِجَابَانِ — zwei Bedeckungen / Schleier / Hijabs (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '48038#du': {
    sentAr: 'عِنْدَ أُخْتِي حِجَابَانِ.',
    sentDe: 'Meine Schwester hat zwei Hijabs.'
  },
  /* مِئْذَنَتَانِ — zwei Minarette (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46235#du': {
    sentAr: 'لِلْمَسْجِدِ مِئْذَنَتَانِ.',
    sentDe: 'Die Moschee hat zwei Minarette.'
  },
  /* مَلْعَبَانِ — zwei Spielplätze / Sportplätze (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50339#du': {
    sentAr: 'فِي الْمَدْرَسَةِ مَلْعَبَانِ.',
    sentDe: 'In der Schule gibt es zwei Sportplätze.'
  },
  /* جَنَّتَانِ — zwei Gärten; Paradiese (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47215#du': {
    sentAr: 'لِلرَّجُلِ الْغَنِيِّ جَنَّتَانِ.',
    sentDe: 'Der reiche Mann hat zwei Gärten.'
  },
  /* مُقَدَّسَانِ — heilig (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47216#du': {
    sentAr: 'الْمَسْجِدَانِ مُقَدَّسَانِ.',
    sentDe: 'Die zwei Moscheen sind heilig.'
  },
  /* صَدَقَتَانِ — zwei Almosen / Wohltätigkeiten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47858#du': {
    sentAr: 'هَاتَانِ صَدَقَتَانِ لِلْفَقِيرِ.',
    sentDe: 'Das sind zwei Almosen für den Armen.'
  },
  /* حَسَنَتَانِ — gute Taten / gute Dinge (Dual) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47944#du': {
    sentAr: 'هَاتَانِ حَسَنَتَانِ.',
    sentDe: 'Das sind zwei gute Taten.'
  },
  /* مَلَكَانِ — zwei Engel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50385#du': {
    sentAr: 'مَعَ كُلِّ مُسْلِمٍ مَلَكَانِ.',
    sentDe: 'Bei jedem Muslim sind zwei Engel.'
  },
  /* سُورَتَانِ — zwei Suren / Kapitel im Quran (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47991#du': {
    sentAr: 'هَاتَانِ سُورَتَانِ قَصِيرَتَانِ.',
    sentDe: 'Das sind zwei kurze Suren.'
  },
  /* صَامَ — fasten (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46155': {
    sentAr: 'صَامَ الْوَلَدُ الْيَوْمَ.',
    sentDe: 'Der Junge hat heute gefastet.'
  },
  /* مِئْذَنَةٌ — Minarett (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46235': {
    sentAr: 'مِئْذَنَةُ الْمَسْجِدِ طَوِيلَةٌ.',
    sentDe: 'Das Minarett der Moschee ist hoch.'
  },
  /* شَكَرَ — danken (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46283': {
    sentAr: 'شَكَرَ الطَّالِبُ الْمُدَرِّسَ.',
    sentDe: 'Der Student hat dem Lehrer gedankt.'
  },
  /* نَفْسٌ — Selbst / Seele (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten)
     nafs ist weiblich, obwohl kein Ta marbuta dran ist. */
  '46552': {
    sentAr: 'النَّفْسُ ضَعِيفَةٌ.',
    sentDe: 'Die Seele ist schwach.'
  },
  /* ذَنْبٌ — Sünde (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47016': {
    sentAr: 'هَذَا ذَنْبٌ كَبِيرٌ.',
    sentDe: 'Das ist eine große Sünde.'
  },
  /* جَنَّةٌ — Garten; Paradies (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47215': {
    sentAr: 'الْجَنَّةُ لِلْمُؤْمِنِينَ.',
    sentDe: 'Das Paradies ist für die Gläubigen.'
  },
  /* مُقَدَّسٌ — heilig (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47216': {
    sentAr: 'الْقُرْآنُ كِتَابٌ مُقَدَّسٌ.',
    sentDe: 'Der Koran ist ein heiliges Buch.'
  },
  /* صَدَقَةٌ — Almosen / Wohltätigkeit (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47858': {
    sentAr: 'هَذِهِ صَدَقَةٌ لِلْفَقِيرِ.',
    sentDe: 'Das ist ein Almosen für den Armen.'
  },
  /* حَسَنَةٌ — gute Taten / gute Dinge (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47944': {
    sentAr: 'الصَّدَقَةُ حَسَنَةٌ.',
    sentDe: 'Das Almosen ist eine gute Tat.'
  },
  /* حِجَابٌ — Bedeckung / Schleier / Hijab (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '48038': {
    sentAr: 'حِجَابُ أُخْتِي أَسْوَدُ.',
    sentDe: 'Der Hijab meiner Schwester ist schwarz.'
  },
  /* صَبَاحٌ — Morgen (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50317': {
    sentAr: 'الدَّرْسُ فِي الصَّبَاحِ.',
    sentDe: 'Der Unterricht ist am Morgen.'
  },
  /* مَلَكٌ — Engel (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50385': {
    sentAr: 'جِبْرِيلُ مَلَكٌ.',
    sentDe: 'Jibril ist ein Engel.'
  },
  /* جَهَنَّمُ — Hölle (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-jahannam': {
    sentAr: 'جَهَنَّمُ حَارَّةٌ جِدًّا.',
    sentDe: 'Die Hölle ist sehr heiß.'
  },
  /* زَكَاةٌ — Zakat (Pflichtabgabe) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-zakat': {
    sentAr: 'الزَّكَاةُ لِلْفُقَرَاءِ.',
    sentDe: 'Die Zakat ist für die Armen.'
  },
  /* يَوْمُ الْقِيَامَةِ — Tag des Gerichts (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-qiyama': {
    sentAr: 'يَوْمُ الْقِيَامَةِ قَرِيبٌ.',
    sentDe: 'Der Tag des Gerichts ist nah.'
  },
  /* تَوَضَّأْتُ — Ich habe die Waschung gemacht. (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  'isl-s09': {
    sentAr: 'تَوَضَّأْتُ فِي الْمَسْجِدِ.',
    sentDe: 'Ich habe die Waschung in der Moschee gemacht.'
  },
  /* إِلَهٌ — Gottheit (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47223': {
    sentAr: 'اللَّهُ إِلَهٌ وَاحِدٌ.',
    sentDe: 'Allah ist ein einziger Gott.'
  },
  /* 45903#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45903#pr': {
    sentAr: 'الْوَلَدُ يُحِبُّ أُمَّهُ.',
    sentDe: 'Der Junge liebt seine Mutter.'
  },
  /* 45968#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45968#pr': {
    sentAr: 'الْمُدَرِّسُ يَقُولُ: هَذَا سَهْلٌ.',
    sentDe: 'Der Lehrer sagt: Das ist leicht.'
  },
  /* 50466#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50466#pr': {
    sentAr: 'الطَّالِبُ يَدْأَبُ عَلَى الدَّرْسِ.',
    sentDe: 'Der Student lernt unermüdlich.'
  },
  /* 50196#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50196#pr': {
    sentAr: 'الطَّالِبُ يَسْتَذْكِرُ الدَّرْسَ.',
    sentDe: 'Der Student lernt die Lektion.'
  },
  /* 50197#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50197#pr': {
    sentAr: 'هَذَا الْكِتَابُ يَفْضُلُ ذَلِكَ الْكِتَابَ.',
    sentDe: 'Dieses Buch ist besser als jenes Buch.'
  },
  /* 46155#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46155#pr': {
    sentAr: 'الْمُسْلِمُ يَصُومُ رَمَضَانَ.',
    sentDe: 'Der Muslim fastet im Ramadan.'
  },
  /* 46283#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '46283#pr': {
    sentAr: 'الْوَلَدُ يَشْكُرُ الْمُدَرِّسَ.',
    sentDe: 'Der Junge dankt dem Lehrer.'
  },
  /* 47718#pr (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47718#pr': {
    sentAr: 'الصَّائِمُ يُفْطِرُ فِي الْمَسَاءِ.',
    sentDe: 'Der Fastende bricht am Abend das Fasten.'
  },
  /* خَوَاصِرُ — Taillen / Flanken (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '50187#pl': {
    sentAr: 'لِلرِّجَالِ خَوَاصِرُ.',
    sentDe: 'Männer haben Flanken.'
  },
  /* آلِهَة — Gottheiten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '47223#pl': {
    sentAr: 'آلِهَةُ النَّاسِ مِنْ حَجَرٍ.',
    sentDe: 'Die Götter der Leute sind aus Stein.'
  },
  /* رَكَعَاتٌ — Gebetseinheiten (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45943#pl': {
    sentAr: 'فِي الصَّلَاةِ رَكَعَاتٌ.',
    sentDe: 'Im Gebet gibt es mehrere Gebetseinheiten.'
  },
  /* قِبَلٌ — Gebetsrichtungen (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45922#pl': {
    sentAr: 'الْقِبَلُ مُخْتَلِفَةٌ.',
    sentDe: 'Die Gebetsrichtungen sind unterschiedlich.'
  },
  /* فَوَاكِهُ — Obst (Plural) (30.11.2026, Claude, volles Programm für Mehrzahl-/Dualkarten) */
  '45875#pl': {
    sentAr: 'الْفَوَاكِهُ حُلْوَةٌ.',
    sentDe: 'Das Obst ist süß.'
  },
  /* >>> MEHRZAHL-DUAL-SAETZE-ENDE */
  /* لِي — mir / für mich (30.11.2026, Claude, volles Programm für seine eigene Vokabel eig-li, data/kalender.js).
     Nur Wörter, die er hat: hādhā, al-kitāb, lī. */
  'eig-li': {
    sentAr: 'هَذَا الْكِتَابُ لِي.',
    sentDe: 'Dieses Buch gehört mir.'
  },
  /* دُعَاةٌ — Prediger (Plural) zu دَاعِيَةٌ 50404 (01.12.2026). Elias: „übernimm von talib, der hat gefixt“ —
     Talib 0081edd: Mehrzahl duʿāt statt dawāʿin, Karte wieder an, dieser Satz (dort w0264#pl). Die Karte bleibt
     hier an (v803); am 01.12. liegt sie nicht in seinen Kapiteln. */
  '50404#pl': {
    sentAr: 'جَاءَ الدُّعَاةُ إِلَى الْقَرْيَةِ.',
    sentDe: 'Die Prediger kamen ins Dorf.'
  },
  /* Bayna Yadayk 1, Kapitel 1 bis 4: Mehrzahl-, Dual- und Gegenwartskarten (26.12.2026, Claude). Elias mit Bild der Karte
     „Spiegel“: „Hier fehlt beispielsazt, ich brauche zu jeder Vokabeln beispielsätze“. Der Prüfer hatte nur Madina gezählt. */
  '45985#pl': { sentAr: 'أَصْدِقَاءُ الْوَلَدِ فِي الْمَسْجِدِ.', sentDe: 'Die Freunde des Jungen sind in der Moschee.' },
  '45987#pl': { sentAr: 'فِي الْكِتَابِ صُوَرٌ جَمِيلَةٌ.', sentDe: 'Im Buch sind schöne Bilder.' },
  '45988#pl': { sentAr: 'هَذِهِ أَجْوِبَةُ الطُّلَّابِ.', sentDe: 'Das sind die Antworten der Studenten.' },
  '45989#pl': { sentAr: 'فِي الدَّرْسِ جُمَلٌ جَدِيدَةٌ.', sentDe: 'In der Lektion sind neue Sätze.' },
  '45990#pl': { sentAr: 'وَحَدَاتُ الْكِتَابِ طَوِيلَةٌ.', sentDe: 'Die Kapitel des Buches sind lang.' },
  '45991#pl': { sentAr: 'هَذِهِ جِنْسِيَّاتُ الطُّلَّابِ.', sentDe: 'Das sind die Nationalitäten der Studenten.' },
  '45992#pl': { sentAr: 'هَؤُلَاءِ مُهَنْدِسُونَ.', sentDe: 'Das sind Ingenieure.' },
  '45993#pl': { sentAr: 'تَدْرِيبَاتُ الدَّرْسِ سَهْلَةٌ.', sentDe: 'Die Übungen der Lektion sind leicht.' },
  '45994#pl': { sentAr: 'هَذِهِ أَعْدَادٌ كَبِيرَةٌ.', sentDe: 'Das sind große Zahlen.' },
  '45995#pl': { sentAr: 'فِي الْكِتَابِ أَمْثِلَةٌ سَهْلَةٌ.', sentDe: 'Im Buch sind leichte Beispiele.' },
  '45996#pl': { sentAr: 'هَذِهِ أَرْقَامُ الْبُيُوتِ.', sentDe: 'Das sind die Nummern der Häuser.' },
  '45997#pl': { sentAr: 'عَلَى الْبَابِ عَلَامَاتٌ.', sentDe: 'An der Tür sind Zeichen.' },
  '46002#pl': { sentAr: 'فِي الْقَرْيَةِ أُسَرٌ كَبِيرَةٌ.', sentDe: 'Im Dorf gibt es große Familien.' },
  '46003#pl': { sentAr: 'وَالِدَاتُ الطُّلَّابِ فِي الْمَدْرَسَةِ.', sentDe: 'Die Mütter der Studenten sind in der Schule.' },
  '46004#pl': { sentAr: 'الْأَجْدَادُ فِي الْبَيْتِ.', sentDe: 'Die Großväter sind im Haus.' },
  '46005#pl': { sentAr: 'بَنَاتُ الرَّجُلِ فِي الْحَدِيقَةِ.', sentDe: 'Die Töchter des Mannes sind im Garten.' },
  '46006#pl': { sentAr: 'الْمُعَلِّمُونَ فِي الْمَدْرَسَةِ.', sentDe: 'Die Lehrer sind in der Schule.' },
  '46007#pl': { sentAr: 'مَعَاطِفُ الْأَوْلَادِ جَدِيدَةٌ.', sentDe: 'Die Mäntel der Jungen sind neu.' },
  '46008#pl': { sentAr: 'الْجَدَّاتُ فِي الْمَطْبَخِ.', sentDe: 'Die Großmütter sind in der Küche.' },
  '46009#pl': { sentAr: 'النَّظَّارَاتُ عَلَى الْمَكْتَبِ.', sentDe: 'Die Brillen liegen auf dem Schreibtisch.' },
  '46010#pl': { sentAr: 'الْوَالِدُونَ فِي الْمَسْجِدِ.', sentDe: 'Die Väter sind in der Moschee.' },
  '46013#pl': { sentAr: 'مَسَاكِنُ الطُّلَّابِ جَدِيدَةٌ.', sentDe: 'Die Unterkünfte der Studenten sind neu.' },
  '46014#pl': { sentAr: 'أَحْيَاءُ الْمَدِينَةِ كَبِيرَةٌ.', sentDe: 'Die Viertel der Stadt sind groß.' },
  '46015#pl': { sentAr: 'فِي الْبَيْتِ شُقَقٌ جَدِيدَةٌ.', sentDe: 'Im Haus sind neue Wohnungen.' },
  '46016#pl': { sentAr: 'سَتَائِرُ الْبَيْتِ جَمِيلَةٌ.', sentDe: 'Die Vorhänge des Hauses sind schön.' },
  '46017#pl': { sentAr: 'فِي الْمَسْجِدِ سَجَّادَاتٌ.', sentDe: 'In der Moschee liegen Teppiche.' },
  '46018#pl': { sentAr: 'فِي الْمَطْبَخِ أَفْرَانٌ.', sentDe: 'In der Küche sind Öfen.' },
  '46019#pl': { sentAr: 'أَدْوَارُ الْفُنْدُقِ نَظِيفَةٌ.', sentDe: 'Die Stockwerke des Hotels sind sauber.' },
  '46020#pl': { sentAr: 'فِي الْبَيْتِ مَرَايَا كَبِيرَةٌ.', sentDe: 'Im Haus sind große Spiegel.' },
  '46028#pl': { sentAr: 'سَاعَاتُ الْمَدْرَسَةِ قَدِيمَةٌ.', sentDe: 'Die Uhren der Schule sind alt.' },
  '46029#pl': { sentAr: 'الصُّحُفُ عَلَى الْمَكْتَبِ.', sentDe: 'Die Zeitungen liegen auf dem Schreibtisch.' },
  '46030#pl': { sentAr: 'حَافِلَاتُ الْمَدِينَةِ جَدِيدَةٌ.', sentDe: 'Die Busse der Stadt sind neu.' },
  '46031#pl': { sentAr: 'عُطَلُ الْمَدْرَسَةِ طَوِيلَةٌ.', sentDe: 'Die Ferien der Schule sind lang.' },
  '46032#pl': { sentAr: 'فِي الْفُنْدُقِ تِلْفَازَاتٌ جَدِيدَةٌ.', sentDe: 'Im Hotel sind neue Fernseher.' },
  '46033#pl': { sentAr: 'الْأَطْبَاقُ نَظِيفَةٌ.', sentDe: 'Die Teller sind sauber.' },
  '48611#pl': { sentAr: 'السَّخَّانَاتُ فِي الْحَمَّامِ.', sentDe: 'Die Boiler sind im Badezimmer.' },
  '45985#du': { sentAr: 'هُمَا صَدِيقَانِ.', sentDe: 'Die beiden sind Freunde.' },
  '45987#du': { sentAr: 'فِي الْكِتَابِ صُورَتَانِ.', sentDe: 'Im Buch sind zwei Bilder.' },
  '45988#du': { sentAr: 'لِلطَّالِبِ جَوَابَانِ.', sentDe: 'Der Student hat zwei Antworten.' },
  '45989#du': { sentAr: 'فِي الدَّرْسِ جُمْلَتَانِ.', sentDe: 'In der Lektion stehen zwei Sätze.' },
  '45990#du': { sentAr: 'فِي الْكِتَابِ وَحْدَتَانِ.', sentDe: 'Im Buch sind zwei Kapitel.' },
  '45991#du': { sentAr: 'لِلْمُهَنْدِسِ جِنْسِيَّتَانِ.', sentDe: 'Der Ingenieur hat zwei Nationalitäten.' },
  '45992#du': { sentAr: 'الْمُهَنْدِسَانِ فِي الْمَكْتَبِ.', sentDe: 'Die zwei Ingenieure sind im Büro.' },
  '45993#du': { sentAr: 'فِي الدَّرْسِ تَدْرِيبَانِ.', sentDe: 'In der Lektion sind zwei Übungen.' },
  '45994#du': { sentAr: 'عَلَى الْبَابِ عَدَدَانِ.', sentDe: 'An der Tür stehen zwei Zahlen.' },
  '45995#du': { sentAr: 'فِي الدَّرْسِ مِثَالَانِ.', sentDe: 'In der Lektion stehen zwei Beispiele.' },
  '45996#du': { sentAr: 'لِلْبَيْتِ رَقْمَانِ.', sentDe: 'Das Haus hat zwei Nummern.' },
  '45997#du': { sentAr: 'عَلَى الْكِتَابِ عَلَامَتَانِ.', sentDe: 'Auf dem Buch sind zwei Zeichen.' },
  '46002#du': { sentAr: 'فِي الْبَيْتِ أُسْرَتَانِ.', sentDe: 'Im Haus sind zwei Familien.' },
  '46003#du': { sentAr: 'الْوَالِدَتَانِ فِي الْمَطْبَخِ.', sentDe: 'Die zwei Mütter sind in der Küche.' },
  '46004#du': { sentAr: 'لِلْوَلَدِ جَدَّانِ.', sentDe: 'Der Junge hat zwei Großväter.' },
  '46005#du': { sentAr: 'لِلْمُعَلِّمِ ابْنَتَانِ.', sentDe: 'Der Lehrer hat zwei Töchter.' },
  '46006#du': { sentAr: 'الْمُعَلِّمَانِ فِي الْمَدْرَسَةِ.', sentDe: 'Die zwei Lehrer sind in der Schule.' },
  '46007#du': { sentAr: 'لِلرَّجُلِ مِعْطَفَانِ.', sentDe: 'Der Mann hat zwei Mäntel.' },
  '46008#du': { sentAr: 'لِلْبِنْتِ جَدَّتَانِ.', sentDe: 'Das Mädchen hat zwei Großmütter.' },
  '46009#du': { sentAr: 'عَلَى الْمَكْتَبِ نَظَّارَتَانِ.', sentDe: 'Auf dem Schreibtisch liegen zwei Brillen.' },
  '46010#du': { sentAr: 'الْوَالِدَانِ فِي الْبَيْتِ.', sentDe: 'Die Eltern sind im Haus.' },
  '46013#du': { sentAr: 'لِلطَّالِبِ سَكَنَانِ.', sentDe: 'Der Student hat zwei Unterkünfte.' },
  '46014#du': { sentAr: 'الْحَيَّانِ فِي الْمَدِينَةِ.', sentDe: 'Die zwei Viertel sind in der Stadt.' },
  '46015#du': { sentAr: 'فِي الْبَيْتِ شَقَّتَانِ.', sentDe: 'Im Haus sind zwei Wohnungen.' },
  '46016#du': { sentAr: 'فِي الْغُرْفَةِ سِتَارَتَانِ.', sentDe: 'Im Zimmer hängen zwei Vorhänge.' },
  '46017#du': { sentAr: 'فِي الْغُرْفَةِ سَجَّادَتَانِ.', sentDe: 'Im Zimmer liegen zwei Teppiche.' },
  '46018#du': { sentAr: 'فِي الْمَطْبَخِ فُرْنَانِ.', sentDe: 'In der Küche sind zwei Öfen.' },
  '46019#du': { sentAr: 'لِلْبَيْتِ دَوْرَانِ.', sentDe: 'Das Haus hat zwei Stockwerke.' },
  '46020#du': { sentAr: 'فِي الْحَمَّامِ مِرْآتَانِ.', sentDe: 'Im Badezimmer sind zwei Spiegel.' },
  '46028#du': { sentAr: 'لِلْمُدَرِّسِ سَاعَتَانِ.', sentDe: 'Der Lehrer hat zwei Uhren.' },
  '46029#du': { sentAr: 'عَلَى الْمَكْتَبِ صَحِيفَتَانِ.', sentDe: 'Auf dem Schreibtisch liegen zwei Zeitungen.' },
  '46030#du': { sentAr: 'الْحَافِلَتَانِ أَمَامَ الْمَدْرَسَةِ.', sentDe: 'Die zwei Busse stehen vor der Schule.' },
  '46031#du': { sentAr: 'لِلطُّلَّابِ عُطْلَتَانِ.', sentDe: 'Die Studenten haben zweimal Ferien.' },
  '46032#du': { sentAr: 'فِي الْفُنْدُقِ تِلْفَازَانِ.', sentDe: 'Im Hotel sind zwei Fernseher.' },
  '46033#du': { sentAr: 'فِي الْمَطْبَخِ طَبَقَانِ.', sentDe: 'In der Küche stehen zwei Teller.' },
  '48611#du': { sentAr: 'فِي الْبَيْتِ سَخَّانَانِ.', sentDe: 'Im Haus sind zwei Boiler.' },
  '45972#pr': { sentAr: 'الْوَلَدُ يَنْظُرُ إِلَى الصُّورَةِ.', sentDe: 'Der Junge schaut das Bild an.' },
  '45973#pr': { sentAr: 'الطَّالِبُ يَسْتَمِعُ إِلَى الْمُدَرِّسِ.', sentDe: 'Der Student hört dem Lehrer zu.' },
  '45974#pr': { sentAr: 'الطَّالِبُ يُعِيدُ الْجُمْلَةَ.', sentDe: 'Der Student wiederholt den Satz.' },
  '45975#pr': { sentAr: 'الْمُعَلِّمُ يُشِيرُ إِلَى الْبَابِ.', sentDe: 'Der Lehrer zeigt auf die Tür.' },
  '45976#pr': { sentAr: 'الْوَلَدُ يَضَعُ الْكِتَابَ عَلَى الْمَكْتَبِ.', sentDe: 'Der Junge legt das Buch auf den Schreibtisch.' },
  '45977#pr': { sentAr: 'الْوَلَدُ يَسْمَعُ الْأَذَانَ.', sentDe: 'Der Junge hört den Gebetsruf.' },
  '45978#pr': { sentAr: 'الْوَلَدُ يُرَتِّبُ الْغُرْفَةَ.', sentDe: 'Der Junge räumt das Zimmer auf.' },
  '45979#pr': { sentAr: 'يَتَبَادَلُ الطُّلَّابُ الْكُتُبَ.', sentDe: 'Die Studenten tauschen die Bücher aus.' },
  '45980#pr': { sentAr: 'الطَّالِبُ يُجِيبُ الْمُدَرِّسَ.', sentDe: 'Der Student antwortet dem Lehrer.' },
  '45981#pr': { sentAr: 'الْإِمَامُ يَقْرَأُ الْقُرْآنَ.', sentDe: 'Der Imam liest den Koran.' },
  '45983#pr': { sentAr: 'الطَّالِبُ يَنْسَخُ الدَّرْسَ.', sentDe: 'Der Student kopiert die Lektion.' },
  '45998#pr': { sentAr: 'الطَّالِبُ يَسْأَلُ الْمُدَرِّسَ.', sentDe: 'Der Student fragt den Lehrer.' },
  '45999#pr': { sentAr: 'الرَّجُلُ يَتَوَضَّأُ فِي الْبَيْتِ.', sentDe: 'Der Mann macht im Haus Wudu.' },
  '46000#pr': { sentAr: 'الرَّجُلُ يُصَلِّي فِي الْمَسْجِدِ.', sentDe: 'Der Mann betet in der Moschee.' },
  '46001#pr': { sentAr: 'مَاذَا يَفْعَلُ الْوَلَدُ؟', sentDe: 'Was macht der Junge?' },
  '46011#pr': { sentAr: 'الْمُهَنْدِسُ يَسْكُنُ فِي الْمَدِينَةِ.', sentDe: 'Der Ingenieur wohnt in der Stadt.' },
  '46012#pr': { sentAr: 'الْوَلَدُ يُرِيدُ الْكِتَابَ.', sentDe: 'Der Junge will das Buch.' },
  '46021#pr': { sentAr: 'الْوَلَدُ يَنَامُ فِي الْغُرْفَةِ.', sentDe: 'Der Junge schläft im Zimmer.' },
  '46022#pr': { sentAr: 'الْوَلَدُ يَسْتَيْقِظُ الْآنَ.', sentDe: 'Der Junge wacht jetzt auf.' },
  '46023#pr': { sentAr: 'الطَّالِبُ يَذْهَبُ إِلَى الْمَدْرَسَةِ.', sentDe: 'Der Student geht in die Schule.' },
  '46024#pr': { sentAr: 'الْوَلَدُ يَكْنُسُ الْغُرْفَةَ.', sentDe: 'Der Junge fegt das Zimmer.' },
  '46025#pr': { sentAr: 'الْوَلَدُ يَغْسِلُ الطَّبَقَ.', sentDe: 'Der Junge wäscht den Teller.' },
  '46026#pr': { sentAr: 'الرَّجُلُ يَكْوِي الْقَمِيصَ.', sentDe: 'Der Mann bügelt das Hemd.' },
  '46027#pr': { sentAr: 'الْوَلَدُ يُشَاهِدُ التِّلْفَازَ.', sentDe: 'Der Junge schaut fern.' },
};
