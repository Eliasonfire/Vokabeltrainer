/* pflegeplan.mjs — wie wird jede Funktion der App weiter gepflegt?
 * ==========================================================================
 *
 * ⛔⛔ DER ANLASS — Elias am 11.09.2026, 19:25:26:
 *
 *   „es wäre wichtig, dass es einen prüfer oder routine auch gibt die genau das
 *    prüft was ich eben angesprochen habe. also wenn eine neue funktion da ist
 *    oder ähliches das geguckt wird wie wird sie weiterhin gepflegt und hat sich
 *    automatische abläufe bzw muss sie weiterhin verarbeitet werden usw.. du
 *    sollst dich dann darum kümmern und gucken das solche neuen dinge ihre
 *    entsprechenden routinen bekommen bzw die aktuellen routinen geupdated
 *    werden damit alles auch immer aktuell bleibt und nicht in zukunft veraltet
 *    weil sonst hat eine neue funktion keinen sinn wenn sie nicht gepflegt wird"
 *
 * Vorausgegangen war die Regelsammlung (v465–v468): gebaut, geprüft,
 * ausgeliefert — und KEINE Routine nannte sie beim Namen.
 *
 * ⭐ JEDE FUNKTION BEANTWORTET DREI FRAGEN — seine drei, in seiner Reihenfolge:
 *
 *   neuerInhalt  „wie wird sie weiterhin gepflegt" — kommt neuer Inhalt dazu,
 *                den jemand eintragen muss? (neue Folgen, Kapitel, Wörter)
 *   eingaben     „muss sie weiterhin verarbeitet werden" — erzeugt Elias darin
 *                etwas, das jemand weiterverarbeiten muss? (Notizen,
 *                Ablehnungen, Papierkorb)
 *   veralten     „damit alles auch immer aktuell bleibt" — kann etwas daran
 *                alt werden, das jemand nachziehen muss? (erzeugte Seiten,
 *                zurückgestellte Punkte)
 *
 * JEDE ANTWORT HAT GENAU EINE DIESER FORMEN (oder ist eine Liste davon):
 *
 *   { routine, schritt, beleg, werkzeug?, wie }
 *       Eine Routine erledigt es. werkzeuge/pruefe-pflegeplan.mjs verlangt:
 *       die Routine steht in Automation/routines.json · ihr Prompt hat den
 *       Schritt als Überschrift · der Beleg steht WÖRTLICH im Prompt · ein
 *       genanntes Werkzeug wird dort mit `node <werkzeug>` aufgerufen UND steht
 *       in ihren allowedTools. Sonst verspricht der Plan, was die Routine nicht
 *       tut — genau der Fehler vom 18.08.2026 (neun Werkzeuge im Prompt, keins
 *       freigegeben). [[werkzeug_ohne_aufrufer]]
 *   { sitzung, werkzeug? }
 *       Es kommt von IHM im Chat und wird in einer Sitzung eingetragen.
 *   { nein }
 *       Es braucht keine Pflege — mit Grund, mindestens 25 Zeichen. „—" oder
 *       „nichts" gehen nicht durch. [[pruefwerkzeug_mit_eingebauter_antwort]]
 *   { luecke, seit, todo }
 *       Es BRAUCHT Pflege, und niemand macht sie. Ehrlich eingetragen, mit dem
 *       Stichwort des Punkts in der To-Do. Der Prüfer bleibt dann rot
 *       (Exitcode 2), bis die Lücke geschlossen ist — so war es gewollt: „du
 *       sollst dich dann darum kümmern".
 *
 * ⛔ WAS ALS FUNKTION ZÄHLT — und was der Prüfer deshalb findet:
 *   jede Datei, die index.html lädt oder sw.js vorhält (.js), und jeder
 *   Bildschirm `<section class="screen" id="…">`. Eine neue Datei oder ein
 *   neuer Bildschirm ohne Eintrag hier macht den Prüfer rot.
 * ⚠️ GRENZE: eine neue Funktion INNERHALB einer bestehenden Datei (etwa eine
 *   weitere Übungsart in js/uebung.js) findet er nicht. Neue Speicherschlüssel
 *   findet pruefe-kreislaeufe.mjs. Wer so etwas baut, trägt es hier von Hand
 *   nach — die Regel dazu steht in CLAUDE.md.
 */

const W = 'vokabeltrainer-wartung';

export const PFLEGEPLAN = [
  /* 23.09.2026 (v575), innerhalb von js/sprachausgabe.js, js/einstellungen.js
     und index.html und deshalb von Hand hier: der Knopf „Arabisch testen"
     (Einstellungen → Hören) und der neue Speicherschlüssel
     `vt_arabischOhneListe`. Auf seinen beiden Geräten ist Arabisch
     installiert, Chrome meldet es der App aber nicht; mit seinem Ja spricht
     die App ohne Stimme aus der Liste. Der Pflegebedarf, geprüft:
     · neuer Inhalt — nein. Der Probesatz ist der erste Beispielsatz aus den
       vorhandenen Daten.
     · Eingaben von Elias — ja, seine Antwort (Ja/Nein). Ausgewertet wird sie
       von der App selbst (speakArabic) und in der Diagnosekarte; sie ist
       Gerätezustand, absichtlich nicht abgeglichen und nicht gesichert
       (Gründe in pruefe-abgleich.mjs und pruefe-sicherung.mjs).
     · veralten — ja: deinstalliert er Arabisch, bleibt sein Ja stehen. Dann
       meldet die App „Kein Ton" mit dem Weg zum Test, und ein „Nein" nimmt es
       zurück. Kein Routineschritt, denn kein Werkzeug sieht die
       Sprachausgabe seines Geräts.
     Bewacht von werkzeuge/pruefe-sprachausgabe.mjs (in alle-pruefer.mjs), mit
     Störtest in beide Richtungen. */
  /* 16.09.2026 (v517), innerhalb von js/kern.js, js/lernen.js und
     js/kategorien.js und deshalb von Hand hier: bei Zahlwörtern heißt die
     pl-Zeile „bei weiblichem Nomen", und es gibt keine Pluralkarte (Elias:
     „das auch"; Beleg en.wiktionary). Kein neuer Pflegebedarf: erkannt wird an
     der deutschen Bedeutung (null … zwölf), ein neues Zahlwort aus einem Buch
     ist ohne Zutun dabei; test-zahlwort-form.mjs läuft in alle-pruefer.mjs,
     validate.js meldet, wenn eine der drei Anzeigen die Beschriftung verliert. */
  /* 19.09.2026, innerhalb von js/lernen.js, js/start.js und js/navigation.js und
     deshalb von Hand hier: eine angefangene Runde übersteht jetzt das Schließen
     der App (neuer Speicherschlüssel `vt_offeneRunde`), und die Zahl oben zählt
     die FERTIGEN Karten statt der Kartennummer (Elias am 19.09.2026, 22:10:02:
     „Fertige Karten zählen"). Kein neuer Pflegebedarf, und zwar geprüft:
     · neuer Inhalt — nein, es entsteht nichts, was gepflegt werden müsste;
     · Eingaben von Elias — nein, der Schlüssel ist Gerätezustand und wird
       absichtlich nicht abgeglichen; ausgewertet wird er von der App selbst
       (`offeneRundeFortsetzen()`, `offeneRundeStand()`), eingetragen mit Grund
       in pruefe-kreislaeufe.mjs;
     · veralten — ja, eine Runde von gestern; genau dafür trägt sie den Lerntag
       und wird am nächsten Tag verworfen, ohne dass jemand aufräumen muss.
     Bewacht von werkzeuge/pruefe-offene-runde.mjs (in alle-pruefer.mjs), samt
     Störtest in beide Richtungen. */
  /* 20.09.2026 (v542) — das TON-PROTOKOLL mit seinem eigenen Speicherschlüssel
     (Name bewusst nicht ausgeschrieben, siehe js/quran-audio.js).
     ✅ AM 22.09.2026 WIEDER AUSGEBAUT, wie beim Bau
     angekündigt: „⛔ ABLAUF: ist die Ursache gefunden und behoben, kommt es
     wieder heraus." Die Ursache war am 20.09. gefunden (v543) und von Elias
     bestätigt („aber jetzt funktioniert es bei ausgeschaltetem display"); bis
     zum 22.09. kam kein neuer Ausfall. Elias zum Aufräumposten: „wenn nicht
     dann sollst du".
     Entfernt: der Block in js/quran-audio.js, alle tonLog-Aufrufe, die Zeile
     auf der Diagnosekarte, der Anhang in diagnoseAnhang(),
     werkzeuge/pruefe-tonprotokoll.mjs samt Eintrag in alle-pruefer.mjs und die
     zwei Ausnahmen in pruefe-abgleich/pruefe-sicherung.
     ⛔ Kein Pflegebedarf mehr — und deshalb steht hier kein Eintrag, sondern
     dieser Absatz: ein Pflegeplan für eine Funktion, die es nicht gibt, ist
     genau die Art Zeile, die drei Monate später jemanden suchen lässt.
     Kommt der Ausfall wieder: `git show 6d2bc1b:js/quran-audio.js`. */
  /* 20.09.2026 (v547), neue Funktion INNERHALB von js/quran-audio.js: die
     Leiste des Handys (Sperrbildschirm) zeigt die ganze Sure statt des
     einzelnen Verses, und der Punkt lässt sich ziehen (`seekto`). Elias:
     „sag mal könnte man auch … das die ganze sura angezeigt wird. weil dann
     könnte ich auch mehr zum ende springen in der sure". Der Pflegebedarf:
     · Eingaben von Elias — nein. · Neuer Speicherschlüssel — nein, die
       gemessenen Verslängen (QDAUER) leben nur im Arbeitsspeicher.
     · Was veralten kann: das Format der Zeitmarken von api.quran.com — es ist
       DIESELBE Quelle wie beim Wort-für-Wort-Mitlesen (segmenteHolen) und
       liest nur die letzten zwei Zahlen je Zeile. Fällt sie aus, bleibt die
       Leiste beim einzelnen Vers (kein Ausfall, nur der alte Zustand).
     · ✅ Am 20.09.2026 von Elias auf seinem Handy bestätigt: „jap zeigt ganze
       sure an" (04:16) und, zum Ziehen des Punktes, „geht" (04:17). Bewacht
       von werkzeuge/pruefe-sura-leiste.mjs (in alle-pruefer.mjs). */
  /* 20.09.2026 (v536), neue Datei js/quran-markierung.js und neuer
     Speicherschlüssel `vt_tajweed`: Elias kann im Korantext einzelne
     Buchstaben markieren, an denen sein Tajweed schiefgeht — mit Farbe und
     eigener Notiz („Ich will auch im Koran den Text markieren irgendwie
     können für Fehler zB wo ich tajweed etwas falsch mache", 19.09.2026).
     Der Pflegebedarf, geprüft:
     · neuer Inhalt — nein. Es entsteht kein Material, das jemand pflegen
       müsste; markiert wird auf dem bestehenden Korantext, und der ändert
       sich nicht.
     · Eingaben von Elias — JA, und zwar zwei: die markierten Stellen und
       seine Notizen dazu. Ausgewertet werden sie heute nur von der App
       selbst (`tajweedZeichnen()`), und das ist Absicht: er wollte „erst
       einmal nur markieren" (19.09.2026, 23:54:21), keine Übersichtsseite.
       ⚠️ Damit sammelt sich etwas an, das niemand liest — genau das Muster
       von `vt_zielverlauf`. Es steht deshalb als offener Punkt in der To-Do
       („Übersicht der markierten Stellen"), nicht als stille Lücke.
       [[werkzeug_ohne_aufrufer]]
     · veralten — ja, aber von selbst harmlos: sitzt eine Stelle, nimmt er
       die Markierung weg; der Eintrag bleibt als `an:false` mit Zeitstempel
       stehen, damit der Geräteabgleich sie nicht zurückholt. Nichts muss
       aufgeräumt werden.
     ⭐ ÜBERHOLT AM 22.09.2026 durch zwei Sätze von Elias: die Übersicht
       „brauchen wir nicht", und „nach einem monat kann sie automatisch
       verschwinden aber du solltest trotzdem aufzeichnen welche ich markiert
       habe". Seitdem: ausgeblendet nach 30 Tagen, archiviert von
       werkzeuge/tajweed-markierungen.mjs in der Wartung (Schritt 1c.1b) —
       siehe `eingaben` beim Quran-Leser unten. Der Punkt „kein Werkzeug liest
       es" ist damit geschlossen.
     Bewacht von werkzeuge/pruefe-markierung.mjs (in alle-pruefer.mjs), 51
     Proben mit drei Störtests. */
  {
    funktion: 'Vokabeln und Karteikarten',
    dateien: ['vocab-data.js', 'js/lernen.js', 'data/eselsbruecken.js', 'data/eselsbruecken-alt.js', 'data/beispielsaetze.js', 'data/feld-ausnahmen.js'],
    bildschirme: ['screen-learn'],
    neuerInhalt: { routine: W, schritt: '1c.4', beleg: 'node werkzeuge/eselsbruecken-setzen.mjs', werkzeug: 'werkzeuge/eselsbruecken-setzen.mjs',
      wie: 'jedes neu freigeschaltete Wort bekommt Eselsbrücken und einen Beispielsatz („das volle Programm")' },
    eingaben: [
      /* ⭐ 05.10.2026: eine eigene tägliche Routine. Elias: „es ist jetzt wichtig,
         dass eine routine sich täglich drum kümmert das die eselsbrücken die ich
         für untauglich gemacht habe direkt ersetzt werden". Bis dahin ersetzte
         nur die Wartung (Mi/So) — er wartete bis zu 3 Tage 15 Stunden. Die
         Wartung zieht die Liste weiter mit nach (Zeile darunter). */
      { routine: 'vokabeltrainer-eselsbruecken', schritt: '2', beleg: 'node werkzeuge/eselsbruecken-setzen.mjs .abgelehnt-neu.json', werkzeug: 'werkzeuge/eselsbruecken-setzen.mjs',
        wie: 'eine mit „Taugt nicht" abgelehnte Eselsbrücke, die noch dasteht, bekommt täglich einen neuen Text — die Vorprüfung (vorschlaege-holen.mjs --tor) startet die Routine nur dann' },
      { routine: W, schritt: '1c.1', beleg: '--app auto', werkzeug: 'werkzeuge/vorrat.mjs',
        wie: 'seine Ablehnungen („Taugt nicht") und sein Kapitelfenster kommen aus dem Abgleich' },
      { routine: W, schritt: '1c.8', beleg: 'node werkzeuge/antworten-uebernehmen.mjs', werkzeug: 'werkzeuge/antworten-uebernehmen.mjs',
        wie: 'seine Antworten auf fehlende Wortangaben landen in data/feld-ausnahmen.js' },
    ],
    veralten: [
      { routine: W, schritt: '1c.7', beleg: 'wartungsfragen-artefakt.mjs', werkzeug: 'werkzeuge/wartungsfragen-artefakt.mjs',
        wie: 'fehlende Angaben (Geschlecht, Plural …) werden zur Fragenseite, statt still zu fehlen' },
      /* ⛔ Neu am 20.09.2026, und zwar wegen eines stillen Ausfalls: der Prüfer
         meldete „alle 163 Wörter aus freigeschalteten Kapiteln haben
         Alternativen", während seine Diagnosekarte gleichzeitig „nur EIN
         Vorschlag: 22 Wörter" zeigte. Beide hatten recht — die Angabe in
         data/lernstand.json stand seit dem 20.08.2026 auf Kapitel 12, geübt
         wurde Kapitel 24. Was veraltet, ist also nicht der Inhalt, sondern
         die Zahl, gegen die geprüft wird. */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'pruefe-eselsbruecken.js',
        wie: 'seine Lernstand-Angabe veraltet — der Prüfer hält sie gegen das gemessene Kapitel und zählt die Wörter dazwischen ohne zweite Eselsbrücke' },
      /* ⭐ 05.10.2026 (v653): der einmalige Schritt „20 nur angetippte Karten
         zurück auf neu" — neuStellenEinmalig() in js/kern.js, neuer
         Speicherschlüssel `vt_neuGestellt` (Merker des Geräts, nicht
         abgeglichen, nicht in der Sicherung). Elias' „ja" galt genau diesen 20
         Kennungen; die Liste wird nie verlängert. */
      { nein: 'Der Schritt pflegt sich nicht und braucht keinen Nachschub: nach einem Durchgang je Gerät steht der Merker vt_neuGestellt, danach tut er nichts mehr. '
            + 'Was er getan hat, steht als Vermerk an den 20 Einträgen in vt_progress. Bewacht von test-neu-stellen.mjs (im Sammellauf). '
            + 'Er darf später aus dem Quelltext heraus, muss aber nicht — veralten kann daran nichts.' },
      /* ⭐ 05.10.2026 (v654): neue Wörter nach der Aktualität ihres Kapitels
         (neueZuerst(), kapitelSeitMs() in js/kern.js; neues Feld
         `kapitelSeit` in den Einstellungen, feldweise abgeglichen). Elias:
         „immer die aktuellsten und dann die zweit aktuellsten usw." */
      { nein: 'Die App schreibt den Zeitpunkt selbst mit, sobald er ein Kapitel anhakt (saveSettings) oder das Häkchen vom anderen Gerät ankommt (nach dem Abgleich). '
            + 'Die vier fest eingetragenen Zeitpunkte (KAPITEL_SEIT_GEMESSEN) sind Messwerte von vor dem Mitschreiben und ändern sich nicht mehr. Bewacht von test-kapitel-zuerst.mjs (im Sammellauf).' },
      /* ⭐ 26.10.2026: drei Karten ganz ans Ende (ganzHinten() in js/kern.js,
         gelesen von neueZuerst() und istGruppenwort()). Elias: „packe sie ganz
         ans ende der liste damit ich diese wörter von den 3 büchern am letzten lerne" */
      { nein: 'Die Liste der drei Kennungen (45929, 45930, 45931) steht im Code und wächst nur auf seinen Wunsch; von selbst kommt nichts dazu, und er trägt dafür nichts ein. '
            + 'Veralten kann sie nicht: hat er die drei am Ende gelernt, stehen sie weiter hinten, ohne zu stören. Bewacht von test-ganz-hinten.mjs (im Sammellauf).' },
    ],
  },
  {
    /* ⭐ 20.10.2026 (v698) — die deutsche Mehrzahl auf den Mehrzahlkarten. Elias: „und bei den
       plural karten soll direkt der plural stehen also nicht ,,feld (plural)" sondern
       ,,felder (Plural)"". deMehrzahl() in js/kern.js schlägt jede Teilbedeutung in
       data/de-mehrzahl.js nach; fehlt eine, bleibt still die alte Form. */
    funktion: 'Deutsche Mehrzahl auf den Mehrzahlkarten („Felder (Plural)")',
    dateien: ['data/de-mehrzahl.js'],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1c.5c', beleg: 'node werkzeuge/pruefe-de-mehrzahl.mjs', werkzeug: 'werkzeuge/pruefe-de-mehrzahl.mjs',
      wie: 'Ein neuer Abzug oder ein neues Buch bringt neue deutsche Bedeutungen. Der Prüfer liest ALLE Quellen der App (alle Bücher, Eigenliste, Koran häufigste, Nachträge) und meldet jede Teilbedeutung ohne Eintrag (Teil A); die Wartung trägt die deutsche Mehrzahl nach Duden nach, unsicher nach Wiktionary.' },
    eingaben: { nein: 'Er trägt nichts ein. Ändert er die Bedeutung einer Einzahl auf dem Gerät, folgt die Mehrzahlkarte, wenn die neue Bedeutung im Verzeichnis steht; sonst zeigt sie die alte Form „… (Plural)". Seit 20.10.2026 (v699) kann er die Mehrzahlkarte auch selbst bearbeiten: Bedeutung und Beispielsatz gehören ihr (MEHRZAHL_EIGENE), die arabische Form wird die Mehrzahl der Einzahl; ändert er danach die Bedeutung der Einzahl, folgt die Mehrzahlkarte wieder. Das alles liegt in vt_wortAenderungen wie jede Korrektur und braucht keine Verarbeitung; ob es Neustart und Abgleich übersteht, misst pruefe-bearbeiten.mjs (Teil „Mehrzahlkarte") im Sammellauf. Seine eigene Änderung an der Mehrzahlkarte selbst gewinnt (pluralKarteNachziehen()).' },
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-de-mehrzahl.mjs',
      wie: 'pruefe-de-mehrzahl.mjs läuft im Sammellauf: Teil A (Deckung aller Quellen), B (Verzeichnis sauber: NFC, kein Trenner, kein „(Plural)" im Wert, nichts doppelt), C (deMehrzahl, bauePluralKarte und pluralKarteNachziehen am echten Quelltext), D (index.html und sw.js laden die Datei); zehn Störtests.' },
  },
  {
    /* ⭐ 23.09.2026 (v573) — das Bild zur Eselsbrücke. Elias: „Eselsbrücken-Bild:
       C · Mischung · die 72 + die 14 Beziehungswörter · nur Rückseite". */
    funktion: 'Bild zur Eselsbrücke (Emoji und Zeichnungen auf der Rückseite)',
    dateien: ['data/eselsbilder.js'],
    bildschirme: [],
    neuerInhalt: { sitzung: 'Seine Entscheidung gilt für genau diese 86 Wörter (72 Emoji, 14 Zeichnungen). Ob neue Wörter aus neuen '
        + 'Kapiteln nach derselben Regel ein Bild bekommen, ist eine offene Frage an ihn (To-Do, 23.09.2026) — bis er sie beantwortet, '
        + 'kommt jedes neue Bild aus einer Sitzung, nie aus der Routine.',
      werkzeug: 'werkzeuge/pruefe-eselsbilder.mjs' },
    eingaben: { nein: 'Er trägt nichts ein: das Bild wird nur angezeigt. Es gibt kein Eingabefeld und keinen Speicherschlüssel — '
        + 'seine eigene Eselsbrücke bleibt im Kasten darunter, wie bisher.' },
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-eselsbilder.mjs',
      wie: 'verschwindet eine Kennung aus vocab-data.js, zeigt ein Platzhalter {{ar:…}} ins Leere oder ändert sich einer der 14 Beispielsätze, '
        + 'die eine Zeichnung zeigt, wird der Prüfer rot' },
  },
  {
    /* ⭐ 30.09.2026 (v633) — seine Duas als Anker für Eselsbrücken. Elias am
       29.09.2026: „die duas kannst du für vorschläge nutzen um bessere zu
       machen …", „alle dua fotos kann ich 100%", und auf den Bauplan „klingt
       gut". Die App lädt data/duas.json NICHT und liefert sie nicht aus; sie
       ist Werkzeugwissen wie data/auswendig.json. Gelesen von
       werkzeuge/auswendig.js (Koranstellen der Duas), werkzeuge/anker.mjs
       (Suchbereich) und pruefe-eselsbruecken.js (Abschnitt 9). */
    funktion: 'Seine Duas als Anker für Eselsbrücken',
    /* dateien bleibt leer: der Prüfer führt hier nur, was die App LÄDT, und
       data/duas.json lädt sie bewusst nicht. */
    dateien: [],
    bildschirme: [],
    neuerInhalt: { sitzung: 'Neue Duas kommen nur von ihm (Bild oder Text). Eine Sitzung holt den Wortlaut aus einer Quelle — nie aus '
        + 'dem Bild —, trägt ihn in data/duas.json und in die Vault-Notiz „04 - Wissen/Duas die Elias kennt.md" ein. Die Routine erfindet '
        + 'keine Dua und legt keine an.',
      werkzeug: 'werkzeuge/anker.mjs' },
    eingaben: { nein: 'Er trägt in der App nichts ein: es gibt keinen Bildschirm und keinen Speicherschlüssel dafür. Die Liste stammt aus '
        + 'seinen Bildern aus Google Keep (29.09.2026).' },
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'pruefe-eselsbruecken.js',
      wie: 'ändert sich ein Dua-Zitat in einer Eselsbrücke, fehlt data/duas.json oder zitiert ein Text von 28:24 mehr als die Dua, wird '
        + 'Abschnitt 9 rot; hakt er eine Sure ab, die eine Dua-Stelle enthält, fällt sie von selbst aus „nur aus einer Dua" heraus. '
        + 'werkzeuge/eiche-dua-zitate.mjs beweist, dass der Prüfer anschlägt' },
  },
  /* 25.09.2026 (v604–v606), innerhalb von js/kern.js, js/lernen.js und
     js/uebung.js und deshalb von Hand hier: Lerngruppe (v604), erster Tag
     eines neuen Wortes (v605), Satzmodus in zwei Teilen (v606). Pflegebedarf,
     geprüft: · neuer Inhalt — nein; eine neue Satzübung kommt von selbst in
     den kürzeren Teil (satzTeile()) · Eingaben von Elias — seine Antworten
     tragen die Gruppe (Fortschritt je Wort: gruppe/gruppeArt/zurueck), den
     Teil des Tages (SETTINGS.satzTeil) und die Zeit je Satzübung
     (vt_quoteTage zn_/zs_); gelesen von der App selbst und in Schritt 1b.10
     von `node werkzeuge/lernlast.mjs` (Lerngruppe, Schlange, Zeiten) ·
     veralten — die Zeitschätzung (UEB_ZEIT_SCHAETZUNG) ist eine Annahme und
     wird von der Messung abgelöst, sobald je Übung 10 Antworten da sind.
     Bewacht von test-tagesdeckel.mjs, test-p9.mjs, pruefe-offene-runde.mjs
     und pruefe-satz-teile.mjs (alle in alle-pruefer.mjs).
     v618 (25.09.2026, ebenfalls in js/uebung.js): die Teile laufen von
     selbst — SETTINGS.satzTeil ist jetzt { teil, erledigt } (Anfangsteil und
     der Tag, an dem er geschafft wurde), das Satzziel ist keine Einstellung
     mehr (SETTINGS.satzZiel wird nicht mehr gelesen). Pflegebedarf, geprüft:
     neuer Inhalt — nein, eine neue Übung verschiebt nur die Teilgröße ·
     Eingaben — nur die App liest den Zustand, nichts zu verarbeiten ·
     veralten — nein. Bewacht von pruefe-satz-teile.mjs (Fälle a–f mit
     Störtests).
     19.10.2026 (v690, ebenfalls in js/uebung.js und js/statistik.js): eine
     Übung kann ruhen (`ruht:true`, zuerst Übung 1). Elias: „die satzübung
     können wir erstmal einstellen weil wir sie meine ich noch nicht offiziell
     besprochen haben …". Pflegebedarf, geprüft: neuer Inhalt — nein ·
     Eingaben — nein, kein Schalter, keine Speicherung · veralten — ja, das
     „erstmal": sobald sein Unterricht mubtadaʾ/khabar bespricht, gehört die
     Frage „wieder einschalten?" zu ihm. Sie steht in der To-Do unter
     „Wartet auf Elias", und jeder Wartungslauf zeigt die ruhende Übung in
     Schritt 1b.8 an („· ruht" in pruefe-satzmodus-aktuell.mjs, Teil H).
     Bewacht von pruefe-satz-teile.mjs (Abschnitt 8, vier Störtests). */
  /* 25.09.2026 (v603), innerhalb von js/kern.js und js/lernen.js und deshalb
     von Hand hier: Box 6 (30 T) und Box 7 (60 T), Box 1 mindestens ein Drittel,
     Wiederholungen nach Verspätung ÷ Abstand, freie Plätze an noch nicht fällige
     Karten (Box 2/3 → Box 1 → Box 4–7), Wischen links = „schwer". Elias: „lass
     uns box 6 einführen und box 7 auch" und „wie wäre es die freien plätze den
     vokabeln aus box 2 udn 3 zu geben?". Pflegebedarf, und zwar geprüft:
     · neuer Inhalt — nein, die Boxen füllen sich durch seine Antworten und sein
       Verschieben;
     · Eingaben von Elias — ja: seine Antworten zählen je Box mit
       (vt_quoteTage, Felder b/f/v<Box>g/r aus merkeQuote()). Die Routine liest
       sie in Schritt 1b.10 (`node werkzeuge/lernlast.mjs`): Trefferquote in
       Box 6/7 (in der Rechnung angenommen 0,9), ob vorgezogene Karten später
       halten, Länge der Box-1-Schlange — alles mit Zahl an ihn, geändert wird
       nichts ohne sein Wort;
     · veralten — die Abstände 30/60 Tage sind eine Annahme; liegt die
       gemessene Quote deutlich unter 0,8, legt die Routine sie ihm als Frage
       vor (Schritt 1b.10). Bewacht von test-tagesdeckel.mjs und test-p9.mjs
       (beide in alle-pruefer.mjs). */
  {
    funktion: 'Lehrwerke (die acht Bücher und seine arabicroots-Wörter)',
    /* 16.09.2026 (v515): die acht Buchabzüge stehen jetzt in ASSETS von sw.js —
       Elias: „soll unterwegs auch verfügbar sein als oja". Damit zählt der
       Prüfer sie als App-Dateien. Kein neuer Pflegebedarf: hole-vokabeln.mjs
       (Schritt 2) frischt sie wie bisher auf, und ausgeliefert werden sie nur
       mit --mit-daten — veroeffentlichen.mjs verweigert sonst, bewacht von
       pruefe-auslieferliste.mjs (Abschnitt 5).
       27.09.2026: weniger wird es nie — Elias: „weniger soll nicht werden aber
       kann mehr werden". hole-vokabeln.mjs führt zusammen statt zu ersetzen
       (was fehlt, bleibt, gemeldet als „BEHALTEN"), baue-vokabelpaket.mjs
       schreibt kein kleineres Paket. Bewacht von test-vokabelabzug.mjs. */
    dateien: ['js/buecher.js', 'js/vokabelpaket.js', 'data/buecher.js', 'data/vokabeln-eigene.js',
      'data/vokabeln-madina-1.js', 'data/vokabeln-madina-2.js', 'data/vokabeln-madina-3.js',
      'data/vokabeln-bayna-yadayk-1.js', 'data/vokabeln-bayna-yadayk-2.js', 'data/vokabeln-bayna-yadayk-3.js',
      'data/vokabeln-bayna-yadayk-4.js', 'data/vokabeln-quran.js'],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '2', beleg: 'node werkzeuge/hole-vokabeln.mjs', werkzeug: 'werkzeuge/hole-vokabeln.mjs',
      wie: 'frischt die Lehrwerke und seine eigenen Wörter aus arabicroots auf' },
    eingaben: [
      { routine: W, schritt: '1c.1', beleg: '--app auto', werkzeug: 'werkzeuge/vorrat.mjs',
        wie: 'welche Kapitel er freigeschaltet hat, kommt aus seinem abgeglichenen Stand' },
      /* 22.09.2026: nicht erst Mi/So. Elias: „wenn ich bis zu drei neue kapitel
         anhacke das dann sobald du es weißt und es länger als 1h auch so bleibt …
         das du dann das volle programm machst". Die Aufgabe „Vokabeltrainer neue
         Kapitel (stuendlich)" fragt ohne KI (neue-kapitel.mjs --tor) und startet
         die Routine nur mit Auftrag. Bewacht von test-neue-kapitel.mjs. */
      { routine: 'vokabeltrainer-neue-kapitel', schritt: '0', beleg: 'node werkzeuge/neue-kapitel.mjs --auftrag', werkzeug: 'werkzeuge/neue-kapitel.mjs',
        wie: 'neu angehakte Kapitel (höchstens drei je Buch, länger als eine Stunde) bekommen stündlich das volle Programm' },
    ],
    veralten: [
      { routine: W, schritt: '2', beleg: 'node werkzeuge/baue-vokabelpaket.mjs', werkzeug: 'werkzeuge/baue-vokabelpaket.mjs',
        wie: 'das Vokabelpaket wird nach dem Abzug neu gebaut; das ABFRAGEDATUM der '
          + 'Freischaltung pflegt vorrat.mjs selbst in werkzeuge/freischaltung-abfrage.json '
          + '(15.09.2026) — vorher stand es nur als Kommentar in der ausgelieferten '
          + 'js/kern.js und wurde bei einem Lauf ohne Änderung nicht erneuert, worauf '
          + 'die Warnung „die Mi/So-Abfrage hat ausgesetzt" jeden Sonntag zu Unrecht kam. '
          + 'Bewacht von test-freischaltung-abfragemarke.mjs' },
      /* 12.10.2026: die Ersatzdatenbank (data-ersatz/, lokal). Elias am 11.10.2026:
         „1:1 ersatzdatenbank von den vokabeln die alle nicht von mir stammen …
         damit man … nahtlos wechseln kann ohne probleme". Sie ist keine Datei der
         App, aber sie veraltet mit jedem Platz, den der Abzug dazubekommt — und
         das fiele erst am Tag des Wechsels auf. Darum fragt die Wartung den
         Prüfer; meldet er, dass der Bestand sich geändert hat, laufen Zuordner
         und Bau neu, und was keine Quelle von selbst belegt, wird ein Punkt in
         der To-Do (entscheiden muss es eine Sitzung, nicht die Routine). */
      { routine: W, schritt: '2b', beleg: 'node werkzeuge/ersatz-zuordnen.mjs', werkzeug: 'werkzeuge/ersatz-zuordnen.mjs',
        wie: 'die Ersatzdatenbank folgt dem Abzug: pruefe-ersatz.mjs meldet neue Plätze, dann laufen '
          + 'ersatz-zuordnen.mjs und ersatz-bauen.mjs neu; offene Plätze kommen als Punkt in die To-Do. '
          + 'Für Plätze, die keine Quelle des Zuordners belegt, hat die Sitzung zwei weitere Abgleiche '
          + '(Elias, 12.10.2026: „guck nach weiteren möglichkeiten sie zu besorgen"): '
          + 'ersatz-bama-abgleich.mjs (Buckwalters Stammliste) und ersatz-lane.mjs (Lanes Lexikon, holt '
          + 'nur mit --holen); eingetragen wird von Hand. '
          + 'Seit dem 12.10.2026 nachts füllt „ersatz-lane.mjs --wurzeln" die WURZEL für Karten, denen keine '
          + 'andere Quelle eine nennt (data-ersatz/arbeit/lane-wurzeln.json; ersatz-bauen.mjs trägt sie bei '
          + 'jedem Bau ein, solange das Arabisch der Karte noch das gefundene Stichwort ist). Kommt ein Platz '
          + 'dazu oder ändert sich das Arabisch einer Karte, fehlt die Wurzel dort, bis eine Sitzung den Lauf '
          + 'mit --holen wiederholt — die Routine holt nichts aus dem Netz; die Lücke zeigt vor einem Wechsel '
          + '„ersatz-wechsel.mjs --probe" (weniger vollständige Wörter = Hindernis). '
          + 'Seit dem 12.10.2026 abends trägt der Bau die Wurzel auch aus Buckwalters Stammliste ein, wenn '
          + 'Lane genau diese Wurzel führt (wurzelAusStammliste in ersatz-bauen.mjs). Wurde nach Lanes Seite '
          + 'dazu noch nie gefragt, bleibt die Karte offen: der Bau nennt die Zahl („OFFEN an N Karten") und '
          + 'schreibt die Schlüssel nach data-ersatz/arbeit/lane-fehlende-seiten.json, pruefe-ersatz.mjs '
          + 'meldet die Zahl mit; eine Sitzung holt die Seiten mit „ersatz-lane.mjs --seiten --holen" und '
          + 'baut neu — auch das holt die Routine nicht aus dem Netz. '
          + 'Seit dem 13.10.2026 trägt der Bau auch die Mehrzahl aus der Stammliste ein, wo keine andere '
          + 'Quelle eine nennt (bamaMehrzahlZurKarte in ersatz-bama-lib.mjs, Quelle „bama-mehrzahl"). Das '
          + 'läuft bei jedem Bau mit und braucht nichts aus dem Netz. Eine Grenze bleibt: hat die Karte '
          + 'keine englische Bedeutung (Quelle arabdict oder Schlüssel) und führt die Liste nur EIN Lemma '
          + 'dieser Schreibung, prüft niemand, ob es dieselbe Bedeutung ist — kommen solche Karten neu '
          + 'dazu, sieht eine Sitzung sie durch und nimmt eine falsche mit „leer" in data-ersatz/hand/ '
          + 'heraus (so geschehen an einer Karte, die das Wort als Namen einer Stelle der Kaaba führt). '
          + 'Ebenfalls seit dem 13.10.2026 trägt der Bau Verbformen aus der Stammliste ein, wo keine andere '
          + 'Quelle sie nennt (bamaVerbformenZurKarte und bamaMasdarZurKarte in ersatz-bama-lib.mjs; '
          + 'Quellen „bama-gegenwart", „bama-befehl", „bama-verbalsubstantiv", „muster"): die Gegenwart ist '
          + 'aus der Liste abgelesen, der Befehl nach der Regel der Grammatik gebildet, das '
          + 'Verbalsubstantiv das Nomen der Liste mit dem Muster der Bauform. Auch das läuft bei jedem Bau '
          + 'mit und braucht nichts aus dem Netz. Drei Grenzen bleiben: (1) führt die bisherige Karte keine '
          + 'Gegenwart, gibt es bei einem Verb der Grundform keinen Einspruch gegen den Vokal der Liste — '
          + 'kommen solche Karten neu dazu, sieht eine Sitzung sie durch; (2) die Grundform hat kein '
          + 'festes Muster, ihr Verbalsubstantiv bleibt ohne andere Quelle offen; (3) Verben, die die '
          + 'Liste nicht führt, bleiben offen. Der Bau nennt in seiner Zeile „Verbformen aus Buckwalters '
          + 'Stammliste", wie viele Felder er offen gelassen hat und warum. '
          + 'Für Grenze (2) gibt es seit dem 13.10.2026 eine zweite Quelle: Lanes Lexikon nennt das '
          + 'Verbalsubstantiv im Artikel des Verbstamms (sein „inf. n."). „ersatz-lane.mjs --verben" '
          + 'sieht für die Verbkarten ohne Verbalsubstantiv nach und schreibt '
          + 'data-ersatz/arbeit/lane-verben.json; der Bau trägt ein, was Lane nennt UND die bisherige '
          + 'Karte führt (verbalsubstantivAusLane in ersatz-bauen.mjs, Quelle „lane" — die bisherige '
          + 'Karte ist Schlüssel und Einspruch, nie Quelle). ⚠️ Anders als die Stammliste braucht das '
          + 'den Abruf: der Lauf holt NICHTS von selbst, erst mit --holen (1,5 Sekunden Abstand, jede '
          + 'Seite einmal). Kommen neue Verbkarten ohne Verbalsubstantiv dazu, läuft in dieser '
          + 'Reihenfolge: ersatz-zuordnen.mjs, ersatz-bauen.mjs, ersatz-lane.mjs --verben --holen, '
          + 'ersatz-bauen.mjs. Ohne den dritten Schritt ändert sich nichts — das Feld bleibt offen, und '
          + 'die Zeile „Verbalsubstantiv aus Lanes Lexikon" des Baus zählt, was offen blieb und warum. '
          + 'Mit „--verben --eichen N" misst der Lauf den Leser nach (an Verben, deren Verbalsubstantiv '
          + 'das Wiktionary nennt). Grenzen: ohne Verbalsubstantiv auf der bisherigen Karte bleibt das '
          + 'Feld offen; ab dem Buchstaben Qaf ist Lanes Lexikon dünn und nennt oft keines; ein Feld, '
          + 'das in der Handdatei unter „leer" steht, bleibt leer. '
          + 'Seit dem 12.10.2026 schreibt der Bau das Deutsch im Wortlaut der bisherigen Karte, wo die '
          + 'Quellen deren Wörter nennen (Elias: „das ist sehr wenig, guck mal nach damit wir mehr '
          + 'identische bekommen"; Regel wieDieKarte in ersatz-bauen.mjs). Sie läuft bei jedem Bau mit: '
          + 'ändert der Abzug das Deutsch einer Karte, folgt der Wortlaut von selbst. Mehr Karten treffen '
          + 'kann sie nur mit mehr Fundstellen — die holt eine Sitzung mit ersatz-arabdict.mjs --holen --ids. '
          + 'Seit dem 12.10.2026 abends gibt es den Wechsel als EINEN Befehl mit Rückweg (ersatz-wechsel.mjs '
          + '--hin "<sein Satz>" / --zurueck; umgeschaltet wird nur auf Elias\' Wort in einer Sitzung): data/ '
          + 'trägt dann die Ersatzkarten, der Abzug steht in data-abzug/, und hole-vokabeln.mjs schreibt von '
          + 'selbst dorthin (datenquelle.mjs) — die Wartung ruft den Abzug unverändert auf. Ist umgeschaltet, '
          + 'fragt Schritt 2b „ersatz-wechsel.mjs --stand" und zieht nach einem Neubau mit „--hin" OHNE Angabe '
          + 'die Karten in data/ nach, danach baut sie das Paket neu; mit einem Satz oder mit --zurueck ruft '
          + 'die Routine den Befehl nie auf (so sind auch ihre Freigaben geschnitten). Das Paket darf dabei um '
          + 'genau die Plätze kleiner werden, die in WEGGELASSEN stehen (datenquelle.mjs; Elias: „du kannst '
          + 'nochmals gucken, ansonsten kannst du weg lassen."). '
          + 'Bewacht von pruefe-ersatz.mjs, eiche-ersatz.mjs, eiche-ersatz-zuordner.mjs, eiche-ersatz-bama.mjs '
          + 'und test-ersatz-wechsel.mjs' },
    ],
  },
  {
    /* 16.09.2026 (v512), innerhalb von js/buecher.js und deshalb von Hand hier.
       Gefragt: „أَخٌ (Bruder) und أُخْتٌ (Schwester) stehen in beiden Büchern und
       kommen deshalb doppelt. Soll ich die aus Bayna Yadayk ausblenden?" —
       Elias: „ja". BUCHDUBLETTEN_AUSBLENDEN lässt die Kennungen beim Einhängen
       weg. Der Pflegeplan fehlte zuerst; die Wartung desselben Abends fand die
       Folge: pruefe-duplikate.js kannte die Liste nicht und meldete beide weiter.
       ⚠️ KEINE Dateien hier: js/buecher.js steht schon bei den Lehrwerken, und
       eine Datei darf nur bei einer Funktion stehen. */
    funktion: 'Doppelte Wörter in zwei Büchern (BUCHDUBLETTEN_AUSBLENDEN)',
    dateien: [],
    bildschirme: [],
    /* ⭐ 16.09.2026, abends: seine GRUNDREGEL — „das ist eine grundregel: wenn zwei
       identisch sind und eines davon aber fortschritt hat dann sollte man immer das
       behalten was fortschritt hat". Neu in BESTEHENDEN Dateien (js/kern.js:
       hatFortschritt, holeFortschrittNach, blendeKapitelDublettenAus; js/buecher.js
       ruft sie beim Start) — deshalb von Hand hier nachgetragen (CLAUDE.md). Die drei
       Fragen: neuer Inhalt? ja, jedes Kapitel und jedes Buch kann Paare bringen — die
       App entscheidet sie selbst, pruefe-duplikate.js legt ihm nur vor, was die Regel
       nicht entscheidet · verarbeiten? seine Antwort je Wort, nur für diese Reste ·
       veralten? die Prüfung liest den Fortschritt aus data/boxen.json (1c.1); fehlt
       die Datei, bleiben Kapitel-Paare Befund und die Prüfung sagt es. Kein neuer
       Speicherschlüssel: der Vermerk `uebertragen` steht in vt_progress. */
    neuerInhalt: { routine: W, schritt: '1c.5', beleg: 'node pruefe-duplikate.js', werkzeug: 'pruefe-duplikate.js',
      wie: 'jedes neu freigeschaltete Kapitel oder Buch kann Wörter bringen, die er schon hat; die App behält beim Start die Karte '
        + 'mit Fortschritt (eigene Wörter: die Kapitelkarte bekommt seinen Stand). Als Befund „Buchvokabel" und auf seiner Seite '
        + 'erscheint nur, was die Regel nicht entscheidet — beide mit Fortschritt oder Bedeutung nicht sicher gleich' },
    eingaben: { sitzung: 'Die Reste (beide Karten mit Fortschritt, Bedeutung unsicher) entscheidet Elias je Wort. Erst nach seinem Ja '
        + 'trägt eine Sitzung die Kennung in BUCHDUBLETTEN_AUSBLENDEN ein; die Routine nie.',
      werkzeug: 'pruefe-duplikate.js' },
    veralten: { routine: W, schritt: '1c.5', beleg: 'node pruefe-duplikate.js', werkzeug: 'pruefe-duplikate.js',
      wie: 'eine Kennung, die kein Buch mehr hat oder deren Zwilling fehlt, blendet ein Wort aus, das er dann gar nicht mehr hat — '
        + 'pruefe-duplikate.js meldet sie als „Ausblendung veraltet" (Exit 2), bewacht von test-dublette.mjs' },
  },
  {
    funktion: 'Fachbegriffe aus dem Unterricht',
    dateien: ['data/fachbegriffe.js'],
    bildschirme: [],
    /* Bis 11.09.2026, 20:4x eine `luecke` — der erste Fund dieses Plans. Elias:
       „das muss gefixt werden", Wahl „Direkt eintragen". Geschlossen mit
       Schritt 1f; die Kandidaten kommen aus den Regeln, weil das Zählen im
       Transkript an bekannten Antworten scheiterte. */
    neuerInhalt: [
      /* ⛔⛔ 23.09.2026: „Direkt eintragen" ist AUFGEHOBEN. Hier stand ein zweiter
         Punkt: Routine 1f trägt mit fachbegriffe-setzen.mjs selbst ein. Genau
         daraus kamen die 16 Begriffe vom 11.09., von denen Elias einen im
         Hörmodus sah: „irgendjemand fügt sich dauerhaft hinzu und das will ich
         nicht … sorge dafür das es nicht wieder so dazu kommt." Die Routine
         findet jetzt nur noch und FRAGT; eingetragen wird in einer Sitzung, nach
         seinem Ja (eingaben unten). */
      { routine: W, schritt: '1f', beleg: 'node werkzeuge/fachbegriffe-finden.mjs', werkzeug: 'werkzeuge/fachbegriffe-finden.mjs',
        wie: 'Begriffe, die eine neue Regel benennen oder in mehreren wiederkehren, werden gefunden und ihm als FRAGE vorgelegt '
          + '(„Soll … eine Karteikarte werden?" unter 🔴 Wartet auf Elias) — eingetragen wird nichts' },
      /* ⭐ Seit 15.09.2026: der Schritt schlägt jetzt SELBST nach, statt zu
         fragen. Elias am 11.09.: „guck es doch nach bei den wörterbüchern die
         ich dir gegeben habe" — bis dahin stand jeder unbelegte Begriff unter
         „Offen", und eine Sitzung musste ihn von Hand nachschlagen. */
      { routine: W, schritt: '1f', beleg: 'node werkzeuge/fachbegriffe-nachschlagen.mjs', werkzeug: 'werkzeuge/fachbegriffe-nachschlagen.mjs',
        wie: 'unbelegte Schreibungen bei arabdict und en.wiktionary holen (ohne Browser) '
          + 'und nur bei ZWEI übereinstimmenden Quellen in fachbegriffe-belege.json ablegen; '
          + 'eingetragen wird davon nichts — das tut nur eine Sitzung nach seinem Ja. '
          + 'Zweiseitig geeicht mit --eichen (zwei Fälle MÜSSEN leer ausgehen)' },
    ],
    /* Bis 23.09.2026: { nein: 'Er blendet Fachbegriffe höchstens aus (vt_geloescht) …' }.
       Seitdem entscheidet ER, was eine Karte wird — das ist eine Eingabe. */
    eingaben: { sitzung: 'Sagt Elias zu einem Begriff ja (Warteseite oder Chat), trägt eine Sitzung ihn mit fachbegriffe-setzen.mjs ein '
        + 'UND ergänzt FACHBEGRIFF_AUFTRAG in data/fachbegriffe.js mit Datum und seinem Satz — ohne diese Zeile ruht der Eintrag. '
        + 'Die Routine nie. Ausblenden kann er weiter selbst (vt_geloescht).',
      werkzeug: 'werkzeuge/fachbegriffe-setzen.mjs' },
    veralten: { routine: W, schritt: '1c.4', beleg: 'FACHBEGRIFF_VOKABELN',
      wie: 'Fachbegriffe bekommen wie Vokabeln Eselsbrücken und Beispielsatz' },
  },
  {
    /* ⭐ 23.10.2026 (v709) — die Wochentage und die islamischen Monate als eigene Karten.
       Elias: „ich will auch die 7 wochentagen und alle monate als eigene vokabel" (seine
       Wahl im Auswahlfeld: „Islamische Monate") und „die islamischen monat bitte auch dazu
       schreiben welcher im jahr dieser monat ist damit ich weiß weil ich weiß nicht wann
       welcher monat ist". 17 Karten kal-… in data/kalender.js. Dienstag (47254) ist eine
       Buchkarte und kommt über FREISCHALTEN_AUF_WUNSCH, Rajab (45926) bekommt „(7. Monat)"
       über KALENDER_BUCHKARTEN. Eingehängt in js/kern.js (VOCAB_DATA, vor initProgress) und
       js/buecher.js (Sätze, Eselsbrücken, Rajab). */
    funktion: 'Kalenderkarten (Wochentage und islamische Monate)',
    dateien: ['data/kalender.js'],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1c.5', beleg: 'node pruefe-duplikate.js', werkzeug: 'pruefe-duplikate.js',
      wie: 'Sieben Tage und zwölf Monate sind vollständig, es kommt keine Karte dazu. Bringt ein neu freigeschaltetes Kapitel '
        + 'einen dieser Tage oder Monate als Buchkarte, findet pruefe-duplikate.js das Paar (Herkunft „Kalenderkarte"). Bei '
        + 'gleicher Bedeutung tauscht die App beim Start selbst (tauscheDubletten: die Buchkarte bleibt und bekommt seinen '
        + 'Stand), sonst steht das Paar als Frage auf seiner Seite' },
    eingaben: { nein: 'Er trägt hier nichts Eigenes ein, das jemand weiterverarbeiten müsste. Bearbeiten und Ausblenden wirken '
        + 'wie bei jeder Karte (vt_wortAenderungen, vt_geloescht, beide je Wort abgeglichen); ändert er Rajab selbst, gewinnt '
        + 'seine Fassung über „(7. Monat)", weil KALENDER_BUCHKARTEN in js/buecher.js vor wendeWortAenderungenAn() steht. '
        + 'Nach arabicroots geht nichts: die Kennungen kal-… gibt es dort nicht, und der Server überträgt nur Kennungen, '
        + 'die arabicroots kennt (offeneVersuche in functions/api/arabicroots.js).' },
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'pruefe-saetze.js',
      wie: 'Der Kalender ändert sich nicht, die Satzanalyse schon: pruefe-saetze.js zerlegt im Sammellauf die Sätze der 17 '
        + 'Kalenderkarten, von Dienstag und von Rajab und hält in EICH_KAL neun Fälle fest (dhū, Monatsnamen, Genitiv mit '
        + 'Fatha, al-yawmu als Nomen, zwei Gegenproben); pruefe-eselsbruecken.js prüft ihre Eselsbrücken' },
  },
  {
    /* ⭐⭐ 22.09.2026 (v566) — DIE ÜBERSETZUNGSÜBUNG IM SATZMODUS.

       Elias am 22.09.2026, 21:15: „es sollte auch im satzmodus eine übung
       geben, wo mir ein satz gegeben wird und den soll ich dann ins deutsche
       übersetzten. wenn ich falsch mache muss erkannt werden was falsch ist und
       warum und mir das dann zeigen" · „und die richtige deutsche überstzung
       und halt warum"

       Eigene Datei, und das ist kein Zufall: eine neue Funktion INNERHALB von
       js/uebung.js findet pruefe-pflegeplan.mjs nicht (siehe Kopf dieser
       Datei). Der Übungseintrag selbst steht dort trotzdem — er ist ein
       Listeneintrag unter zwölf gleichartigen und braucht keinen eigenen Plan. */
    funktion: 'Übersetzungsübung (Arabisch ins Deutsche)',
    dateien: ['js/uebersetzen.js'],
    bildschirme: [],
    neuerInhalt: { nein: 'Sie erzeugt nichts. Gestellt werden die vorhandenen Beispielsätze, geprüft wird gegen deren sentDe — kommt ein Satz dazu, ist er ohne Zutun dabei; fehlt ihm sentDe, stellt die Übung ihn gar nicht erst (baue() gibt dann eine leere Liste zurück).' },
    eingaben: { nein: 'Er tippt eine Übersetzung ein, und die wird sofort ausgewertet und verworfen. Gespeichert wird allein richtig/falsch — über merkeUebung() und merkeQuote(), dieselben Zähler wie bei den anderen zwölf Übungen. Es bleibt also nichts liegen, das jemand weiterverarbeiten müsste.' },
    /* ⛔ DAS HIER IST DER EINZIGE ECHTE PFLEGEPUNKT — und er ist still.
       js/uebersetzen.js nennt sechs Regelkennungen im Klartext. Wird eine davon
       in grammar-data.js umbenannt oder entfernt, zeigt die Rückmeldung weiter
       auf sie, „Warum? → Regel" öffnet nichts, und nichts wird rot: die Übung
       liefe weiter und begründete mit einer Karte, die es nicht mehr gibt. */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-uebersetzen.mjs',
      wie: 'Teil D des Prüfers liest die Regelkennungen aus dem kommentarfreien Quelltext und schlägt jede in grammar-data.js nach; fehlt eine, wird er rot (Störtest belegt: eine verfälschte Kennung ergibt Exit 1)' },
  },
  {
    /* ⭐⭐ 24.09.2026 — DER SATZMODUS HÄLT MIT SEINEN VOKABELN SCHRITT.
       Übung 11 mit allen Hinweiswörtern, neu 14 (Fragewort) und 15 (Pronomen),
       dazu der Prüfer, der Lücken und die Balance misst. Elias: „du sollst
       automatisch das machen und die app immer aktuell halten. ich denke die
       routinen für mittwoch und sonntag bieten sich dafür gut an." Die Übungen
       stehen in js/uebung.js (keine eigene Datei) — deshalb von Hand hier. */
    /* 25.09.2026 (v612): dazu Übung 15 „Endung einsetzen" (Elias: „wo ich die
       richtigen endungen hinzufügen muss wie zb ki für frau oder ha und hu
       usw.. also halt alle die bisher zur auswahl stehen"). Ihre Auswahl sind
       seine Endungs-Karteikarten (uebEndungGlieder, bei jedem Aufbau gelesen);
       Teil A des Prüfers meldet eine Endung ohne Satz. Übersetzen ist seitdem 16. */
    funktion: 'Satzmodus aktuell: Hinweiswort, Fragewort, Pronomen, Endung einsetzen; neue Vokabeln im Satzmodus',
    /* Dazu gehören seit 24.09.2026 auch seine Abendlisten (data/abendlisten.json,
       werkzeuge/abendlisten.mjs, Wartungsschritt 1b.9): Elias „ja klingt gut"
       zum Mitlesen und gründlichen Prüfen wiederkehrender Wörter. Die Datei
       lädt die App nicht — sie ist Stoff für die Wartung. */
    /* Keine eigene Datei: die Übungen stehen in js/uebung.js, und die hat schon
       ihren Eintrag („Satzmodus und Grammatik-Hervorhebung") — zweimal dieselbe
       Datei lässt pruefe-pflegeplan nicht zu. */
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/pruefe-satzmodus-aktuell.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Neue Karten gehören von selbst zur Auswahl (uebGruppe liest Regelkarte und istBekannt bei jedem Aufbau, uebEndungGlieder seine Endungs-Karteikarten). Fehlt einer Kartenform oder einem Wort der neuesten Kapitel ein Satz, meldet der Prüfer Exit 2 — die Wartung holt einen belegten Satz (Lehrbuchseite, Madina-Schlüssel) oder legt die Lücke auf die Warteseite; neue Regeln prüft sie auf eine eigene Übung (nur als Vorschlag an ihn)' },
    eingaben: { nein: 'Er wählt nur aus; gespeichert wird richtig/falsch über dieselben Zähler wie bei den übrigen Übungen.' },
    veralten: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Teil B wird rot, wenn eine Aufgabe ihre Lösung nicht zur Wahl stellt; Teil C meldet 0 % neueste Wörter; drei Störtests laufen in jedem Sammellauf (--stoertest)' },
  },
  {
    /* ⭐ 04.10.2026 (v642) — ÜBUNG 17 „SATZBAU". Elias, Google Tasks (Liste
       „Meine Aufgaben", 03.10.2026): „Claude Wörter haben und satzbau selber
       machen sodass man den Satz selbst bildet Claude" — und im Chat am
       04.10.2026: „es geht um wörter bauen als satz übung. guck mal nach und
       baue". Die Übung steht in js/uebung.js (Eintrag `satz-bauen`, dazu das
       Element uebBank in index.html) — keine eigene Datei, deshalb von Hand hier.
       Die drei Fragen: Neuer Inhalt wächst von selbst nach (baue() nimmt jeden
       Satz seines Vorrats mit mindestens drei Wörtern); er trägt nichts ein;
       veralten kann die Wertung, wenn jemand die Bausteine oder den Zerleger
       ändert — das bewacht der eigene Test. */
    funktion: 'Satzbau (Übung 18, bis v645 Übung 17): aus den Wörtern den Satz selbst bilden',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/pruefe-satzmodus-aktuell.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Jeder neue belegte Satz mit mindestens drei Wörtern wird von selbst eine Aufgabe (baue() liest den Satzvorrat bei jedem Aufbau). Teil H des Prüfers zählt die Aufgaben jeder Übung in seiner Auswahl und meldet eine Lücke unter 15 (am 04.10.2026: 386)' },
    eingaben: { nein: 'Er tippt nur Wörter an; gespeichert wird richtig/falsch über dieselben Zähler wie bei den übrigen Übungen.' },
    /* ⚠️ `werkzeug` nennt den Prüfer, den die Wartung beim Namen ruft (Teil H
       prüft JEDE Übung: genau ein Teil, Nummern linear, genug Aufgaben). Der
       eigene Test läuft im Sammellauf mit, den die Wartung ebenfalls ruft —
       pruefe-sammellauf.mjs wird rot, wenn er dort fehlt. */
    veralten: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Teil H des Prüfers prüft die Übung wie jede andere; dazu läuft test-satz-bauen.mjs in jedem Sammellauf: Bausteine = Wörter des Satzes ohne Satzzeichen, Wertung nach dem Wort, der ganze Ablauf an einem mitschreibenden DOM; 17 Störtests am echten Quelltext müssen rot werden' },
  },
  {
    /* ⭐ 04.10.2026 (v646) — ÜBUNG 16 „WELCHER PLURAL?". Elias am 04.10.2026,
       nach Folge 25 (MB1 Kapitel 13): „wurde schon neue satzmodus übung gebaut
       für den plural der heute gemacht wurde im video?" Die Übung steht in
       js/uebung.js (Eintrag `plural`, dazu uebPluralArt) — keine eigene Datei,
       deshalb von Hand hier. Die drei Fragen: Neuer Inhalt wächst von selbst
       nach (baue() fragt jedes Satzwort, dessen Karte eine eindeutige Mehrzahl
       trägt — eine neue Karte mit Plural-Feld oder ein neuer Satz kommt ohne
       weiteren Eintrag dazu); er trägt nichts ein; veralten kann die
       Einordnung, wenn sich die Pluralfelder der Karten oder uebPluralArt
       ändern — das rechnet der eigene Test an jeder Aufgabe nach. */
    funktion: 'Welcher Plural? (Übung 16): regelmäßig männlich, regelmäßig weiblich oder gebrochen',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/pruefe-satzmodus-aktuell.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Jedes Satzwort seines Vorrats, dessen Karte eine eindeutige Mehrzahl trägt, wird von selbst eine Aufgabe (baue() liest Satzvorrat und Karten bei jedem Aufbau). Teil H des Prüfers zählt die Aufgaben jeder Übung in seiner Auswahl und meldet eine Lücke, wenn es zu wenige werden.' },
    eingaben: { nein: 'Er tippt nur eine der drei Antworten an; gespeichert wird richtig/falsch über dieselben Zähler wie bei den übrigen Übungen.' },
    veralten: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Teil H des Prüfers prüft die Übung wie jede andere; dazu läuft test-plural-uebung.mjs in jedem Sammellauf: jede Lösung wird unabhängig von js/uebung.js gegen die Karte nachgerechnet, eine Karte ohne saubere Einordnung darf gar nicht gefragt werden, und die Frage muss zur Form im Satz passen. Seit v648 gehört dazu: Zahlwörter werden nicht gefragt (bei ihnen steht im Feld pl die Form beim weiblichen Nomen) — erkannt von istZahlwort() in js/kern.js, an EINER Stelle; der Test misst mit der echten Funktion und prüft, dass es solche Karten in seinen Sätzen überhaupt gibt (neun Störtests). Kommt ein neues Zahlwort dazu, greift dieselbe Erkennung; ändert jemand sie in js/kern.js, wird der Test rot.' }
  },
  {
    /* ⭐ 13.10.2026 (v672) — ÜBUNG 17 „VERB EINSETZEN" (Stufe 1). Elias am
       12.10.2026: „ich brauche auch eine sätze übung fürs konjugieren, tüftle
       eine sehr gute übung dafür aus"; am 13.10.2026 auf „zuerst nur Stufe 1,
       und sie dir zeigen": „passt so arbeite weiter". Die Übung steht in
       js/uebung.js (Eintrag `verb-einsetzen`, dazu UEB_VERBEN und
       uebVerbTreffer) — keine eigene App-Datei, deshalb von Hand hier.
       Die drei Fragen:
       · Neuer Inhalt, zwei Sorten. SÄTZE wachsen von selbst nach: baue() liest
         bei jedem Aufbau den Satzvorrat, jeder neue belegte Satz mit einer
         Vergangenheitsform eines Listenverbs wird eine Aufgabe. VERBEN wachsen
         NICHT von selbst — und sollen es nicht: es gilt nur, was sein Lehrer in
         einer Folge konjugiert oder aufgegeben hat, jede Form ausgeschrieben
         und belegt (werkzeuge/verbformen-belegen.mjs). Die Wartung sieht nach
         (Schritt 1b.8, Absatz „Übung 17") und trägt ein neues Verb als Punkt in
         die To-Do ein; eingetragen wird es in einer Sitzung.
       · Er trägt nichts ein; gespeichert wird richtig/falsch über dieselben
         Zähler wie bei den übrigen Übungen. Die Wiederholung einer falschen
         Aufgabe lebt nur in der laufenden Runde (kein Speicherschlüssel).
       · Veralten kann die Formenliste nicht von selbst; der Abzug der
         Nachschlagetabellen ist ein fester Stand (mit Seitenstand und Datum).
         Was veralten kann, ist die Erkennung im Satz, wenn der Zerleger seine
         Rollennamen ändert (فِعْل, فَاعِل, مُبْتَدَأ) — das rechnet der eigene
         Test an seinem ganzen Satzvorrat nach. */
    /* ⭐ 13.10.2026 (Paket B der Nachtschicht) — KURZE ZEILEN für Formen ohne Satz, hinter dem
       Schalter „Verb einsetzen: kurze Zeilen" (SETTINGS.verbKurzzeilen, AUS; sein Ja dazu steht
       aus). Kein neuer Speicherschlüssel außer dem Schalter in den Einstellungen (er wandert mit
       ihnen mit). Pflege: keine eigene — die Zeilen entstehen bei jedem Aufbau aus UEB_VERBEN und
       fallen von selbst weg, sobald ein belegter Satz die Form trägt (ohneSatz() am Eintrag).
       Bewacht von test-verb-einsetzen.mjs, Zusicherungen 11 bis 14, zehn eigene Störtests. */
    funktion: 'Verb einsetzen (Übung 17): die passende Vergangenheitsform in die Lücke, vier Formen desselben Verbs zur Wahl',
    /* Leer wie bei Übung 16: hier stehen nur Dateien, die die APP lädt. Das
       Werkzeug werkzeuge/verbformen-belegen.mjs, sein Abzug
       werkzeuge/verbformen-belege.json und test-verb-einsetzen.mjs gehören
       zur Werkstatt und sind oben im Text genannt. */
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/pruefe-satzmodus-aktuell.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Jeder Satz seines Vorrats mit einer Vergangenheitsform eines der dreizehn Verben seines Lehrers wird von selbst eine Aufgabe (baue() liest den Satzvorrat bei jedem Aufbau). Teil H des Prüfers zählt die Aufgaben jeder Übung in seiner Auswahl und meldet eine Lücke, wenn es zu wenige werden; der eigene Test nennt jede Person ohne Satz. Ein neues Verb kommt nur aus einer Folge: Schritt 1b.8 (Absatz „Übung 17") lässt die Wartung danach sehen und es als To-Do-Punkt melden — eingetragen wird es mit werkzeuge/verbformen-belegen.mjs (holt den Beleg) und einer Zeile in UEB_VERBEN.' },
    eingaben: { nein: 'Er tippt nur eine der vier Formen an; gespeichert wird richtig/falsch über dieselben Zähler wie bei den übrigen Übungen. Eine falsch beantwortete Aufgabe kommt in derselben Runde noch einmal — das steht nur in der laufenden Liste, nicht im Speicher.' },
    veralten: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Teil H des Prüfers prüft die Übung wie jede andere; dazu läuft test-verb-einsetzen.mjs in jedem Sammellauf: jede der 169 Formen gegen den Abzug der Nachschlagetabellen (werkzeuge/verbformen-belege.json) und gegen Stamm + Endung des Lehrers, die dreizehn Formen von ذَهَبَ wörtlich gegen die Regel verb-madi-endungen-01; an seinem ganzen Satzvorrat: die Lösung ist die Form im Buch, nichts ist geraten, seine zwei Teile bleiben stehen. Fünfzehn Störtests am echten Quelltext.' }
  },
  {
    /* ⭐ 13.10.2026 — ÜBUNG 18 „MEHRZAHL EINSETZEN" (Stufe 1). Elias am 13.10.2026:
       „ich meinte auch andere wörter wie mann hat ja auch mehrzahl, ob man solche
       übungen auch machen sollte also dann männer." Ein ausdrückliches Ja zu genau
       dieser Übung gibt es nicht — gebaut in der Nachtschicht, nur Stufe 1. Die
       Übung steht in js/uebung.js (Eintrag `mehrzahl-einsetzen`, dazu
       uebMehrzahlKarten und uebMehrzahlFalsche) — keine eigene App-Datei, deshalb
       von Hand hier. Die drei Fragen:
       · Neuer Inhalt wächst von selbst nach, an zwei Stellen: SÄTZE (baue() liest
         bei jedem Aufbau den Satzvorrat — jeder neue belegte Satz mit einem Wort
         in der Mehrzahl wird eine Aufgabe) und KARTEN (uebMehrzahlKarten() liest
         bei jedem Aufbau seine Karten — eine neue Karte mit Mehrzahl steht ab
         dann zur Wahl). Es gibt keine Liste, die jemand pflegen müsste.
       · Er trägt nichts ein; gespeichert wird richtig/falsch über dieselben
         Zähler wie bei den übrigen Übungen. Die Wiederholung einer falschen
         Aufgabe lebt nur in der laufenden Runde (kein Speicherschlüssel).
       · Veralten kann die Erkennung, wenn sich die Schreibweise des Feldes `pl`
         ändert (Trenner zwischen zwei Formen) oder istZahlwort() in js/kern.js —
         beides rechnet der eigene Test an Probekarten und an seinem ganzen
         Satzvorrat nach. */
    funktion: 'Mehrzahl einsetzen (Übung 18): das fehlende Wort in der Mehrzahl, vier Mehrzahlformen seiner Karten zur Wahl',
    /* Leer wie bei Übung 16 und 17: hier stehen nur Dateien, die die APP lädt. */
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/pruefe-satzmodus-aktuell.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Jeder Satz seines Vorrats, in dem die Mehrzahl einer seiner Karten steht, wird von selbst eine Aufgabe; jede Karte mit Mehrzahl steht von selbst zur Wahl (beides liest baue() bei jedem Aufbau). Teil H des Prüfers zählt die Aufgaben jeder Übung in seiner Auswahl und meldet eine Lücke, wenn es weniger als 15 werden — dann fehlen belegte Sätze mit Mehrzahl aus seinen Büchern (Schritt 1b.8, Absatz „Übung 18").' },
    eingaben: { nein: 'Er tippt nur eine der vier Formen an; gespeichert wird richtig/falsch über dieselben Zähler wie bei den übrigen Übungen. Eine falsch beantwortete Aufgabe kommt in derselben Runde noch einmal — das steht nur in der laufenden Liste, nicht im Speicher.' },
    veralten: { routine: W, schritt: '1b.8', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-satzmodus-aktuell.mjs',
      wie: 'Teil H des Prüfers prüft die Übung wie jede andere; dazu läuft test-mehrzahl-einsetzen.mjs in jedem Sammellauf: an Probekarten jede Regel einzeln (Erkennung, Lücke, derselbe Klang zuerst, die Sperren, zwei Formen, dasselbe Wort zweimal, Auflösung, lesbares deutsches Wort) und an seinem ganzen Satzvorrat: jede Knopf-Form steht so auf einer seiner Karten, jede Lösung ist das Wort im Buchsatz, kein Zahlwort, seine zwei Teile bleiben stehen. Neunzehn Störtests am echten Quelltext.' }
  },
  {
    /* ⭐⭐ 22.09.2026 (v566) — EIN FACHBEGRIFF FOLGT SEINER REGEL.

       Elias, nachdem ihm vier Karteikarten hintereinander begegnet waren, deren
       Regel er am 19.08.2026 selbst gestrichen hatte: „woher kommt diese
       vokabel, ich weiß nicht ob es sich lohnt die zu lernen" — und dann:
       „mach diese drei weg und kümmere dich erstmal darum das das auch nicht
       wieder passiert."

       Die Behebung ist eine Ableitung in js/kern.js (fachbegriffFolgtRegel,
       benutzt in passtZurAuswahl) — INNERHALB einer bestehenden Datei, also von
       Hand hier eingetragen. Gemessen am 22.09.2026: 13 der 61 Fachbegriffe. */
    funktion: 'Fachbegriffe an gestrichenen Regeln',
    /* ⚠️ 23.09.2026: seit der Weißliste FACHBEGRIFF_AUFTRAG wirkt diese Ableitung
       nur noch auf BESTELLTE Begriffe (sichtbar: gram-marfu, dessen
       Kapitel-24-Zwilling schon in der Kartei steht). Der eigentliche Schutz
       ist der Eintrag „Fachbegriff-Karten nur auf sein Wort" direkt darunter. */
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Es entsteht nichts Neues — es fällt etwas weg, und zwar abgeleitet statt aufgelistet.' },
    eingaben: { nein: 'Seine Entscheidung steckt schon in der Regel (nichtAufKarteikarten, gesetzt beim Regeldurchgang). Genau deshalb ist hier nichts zusätzlich einzutragen: eine zweite Liste wäre eine zweite Wahrheit.' },
    /* ⛔ Der Pflegepunkt ist nicht das Ergebnis, sondern die WIRKSAMKEIT: eine
       Ableitung kann still verschwinden, und dann steht alles wieder da. */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-fachbegriff-regel.mjs',
      wie: 'prüft, dass die Funktion da ist, dass passtZurAuswahl sie aufruft und dass sie nichtAufKarteikarten liest statt ausgeblendet; zweiseitig geeicht (ein echter Fall wird gefunden, ein Fachbegriff mit stehender Regel nicht). Störtest belegt: Aufruf entfernt = Exit 1, falsches Feld = Exit 1' },
  },
  {
    /* ⛔⛔ 23.09.2026 — FACHBEGRIFF-KARTEN NUR AUF SEIN WORT.
       Elias, 15:08, zur Karte „Übereinstimmung" im Hörmodus: „ich hattte
       spezifisch darum gebeten akkusativ, genitiv und nominativ und vielleicht
       noch eine hand voll weitere zu haben aber nicht solceh dinge. irgendjemand
       fügt sich dauerhaft hinzu und das will ich nicht. … sorge dafür das es
       nicht wieder so dazu kommt."
       Die Weißliste FACHBEGRIFF_AUFTRAG steht in data/fachbegriffe.js, der Filter
       an der einen Tür in js/kern.js (fachbegriffBestellt) — beides INNERHALB
       bestehender Dateien, also von Hand hier eingetragen. 39 bestellt, 22 ruhen. */
    funktion: 'Fachbegriff-Karten nur auf sein Wort',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Die Liste wächst nie von selbst: eine Zeile braucht sein Wort (Datum und Satz). Dafür sorgt der Eintrag „Fachbegriffe aus dem Unterricht" (eingaben: nur eine Sitzung nach seinem Ja).' },
    eingaben: { sitzung: 'Die 22 ruhenden Fachbegriffe stehen als Frage auf seiner Warteseite („die hand voll weitere"). Wählt er welche, '
        + 'ergänzt eine Sitzung je Begriff eine Zeile in FACHBEGRIFF_AUFTRAG mit Datum und seinem Satz, dann ausliefern.',
      werkzeug: 'werkzeuge/wartet-auf-elias.mjs' },
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-fachbegriff-auftrag.mjs',
      wie: 'prüft jede Zeile (Datum, sein Satz, echte Kennung), dass js/kern.js an der Tür nach VOCAB_DATA und an den zwei Nebentüren '
        + '(Buchtausch, Fortschritt) filtert, die Funktion zweiseitig am echten Text, und dass die Wartungsroutine fachbegriffe-setzen.mjs '
        + 'weder genannt noch freigegeben bekommt; jede Erkennung vorher an 9 Gegenproben geeicht. Störtest: Routine-Freigabe drin = Exit 1' },
  },
  {
    /* ⭐ 23.09.2026 — DER HÖRMODUS HAT JEDES WORT, DAS DIE KARTEI ABFRAGT.
       Elias auf meine Frage „Soll er sie mitnehmen?": „ja, alle vokabeln die
       abgefragt werden soll er haben". Eine Zeile in hoerbareVokabeln()
       (js/hoeren.js) — INNERHALB einer bestehenden Datei, also von Hand hier
       eingetragen. Gemessen mit seinem Stand (20:36): 34 Kartei-Wörter fehlten
       im Hörmodus, danach 0; Hörvorrat 285 → 319, keines ging verloren. */
    funktion: 'Hörmodus fragt alles, was die Kartei fragt',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Kein eigener Inhalt: der Hörvorrat folgt passtZurAuswahl() — schaltet er ein Wort frei oder wählt ein Kapitel, steht es ohne Zutun in beiden.' },
    eingaben: { nein: 'Er trägt hier nichts ein; die Auswahl trifft er wie bisher auf der Startseite und bei den Karteikarten.' },
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-hoer-auswahl.mjs',
      wie: 'lässt hoerbareVokabeln() und passtZurAuswahl() aus dem echten Quelltext in einer kleinen Welt mit und ohne Kapitel-Einengung laufen: '
        + 'jedes Kartei-Wort mit Bedeutung muss im Hörvorrat stehen, nichts, was vorher darin stand, darf fehlen. Die Welt wird geeicht '
        + '(ohne die Zeile zeigt sie den Fehler vom 23.09.). Störtests: Vereinigung entfernt, bekannteVokabeln() statt VOCAB_DATA, '
        + 'Ersetzung statt Vereinigung = je Exit 1. Seit 20.10.2026 (Elias: „du sollst sichergehen, dass ich wirklich nur die vokabeln '
        + 'dran genommen werden … die ich bereits kenne oder zumindest mal gesehen habe") auch die Grenze schonGesehen() aus js/kern.js: '
        + 'kein nie gesehenes Wort im Hörvorrat, eigene Eichung und zwei Störtests. Seit 26.10.2026 (Elias: „im hörmodus sollen grundsätzlich '
        + 'keine wörter auftauchen die ich in der 7ten box habe") die Ausnahme: kein Wort aus Box 7 im Hörvorrat, eins aus Box 6 bleibt; '
        + 'eigene Eichung und vier Störtests (ohne die Ausnahme, nur für die Kapitel-Wörter, erst über Box 7, schon ab Box 6). '
        + 'Ebenfalls seit 26.10.2026: was er ganz ans Ende gestellt hat (ganzHinten() in js/kern.js, Elias: „mach da auch weg"), gilt in schonGesehen() '
        + 'als nicht gesehen und fehlt damit in Hörmodus, Übungen, Satzmodus und Wurzelübung; bewacht von test-ganz-hinten.mjs' },
  },
  {
    /* ⭐ 22.09.2026 — BEISPIELSÄTZE FÜR DIE FACHBEGRIFFE.
       Elias mit dem Bild einer Karte, auf der nur eine Eselsbrücke stand:
       „kein beispielsatz, sorge dafür das alle ien beispielsatz haben"
       Die Freigabe zum Verfassen steht seit dem 19.08.2026 im Kopf von
       data/beispielsaetze.js: „die sollst du auch eigentlich bauen aber da muss
       drauf geachtet werden, dass es natürlich dann auch die richtige grammatik
       hat." Deshalb ist die Lücke kein Wartepunkt auf IHN, sondern auf Material. */
    funktion: 'Beispielsätze der Fachbegriffe',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-beispielsaetze.mjs',
      wie: 'zählt jede Karte ohne Beispielsatz und schlägt mit --kandidaten vorhandene Sätze vor, in denen das Wort ALS WORT steht; Exit 2 bei Lücken, Exit 1 nur bei einem Werkzeugfehler' },
    eingaben: { nein: 'Er trägt hier nichts ein — er hat die Lücke gemeldet, und gebaut wird sie aus seinem eigenen Wortbestand.' },
    veralten: { nein: 'Ein einmal verfasster Satz bleibt richtig. Kommt eine neue Karte dazu, meldet derselbe Prüfer sie als Lücke — die Zahl veraltet also nicht still.' },
  },
  {
    /* ⭐ 22.09.2026 — EIN FACHBEGRIFF, DER SCHON IM BUCH STEHT.
       Elias: „es gibt zwei mudaf, ich möchte eigentlich nur eins haben. lass
       das in kapitel 24 … nimm die höhere box." Gelöst über das Feld
       `buchTausch` (fachbegriffeMitBuchkarte in js/kern.js, aufgerufen aus
       js/buecher.js) — innerhalb bestehender Dateien, deshalb von Hand hier. */
    funktion: 'Fachbegriffe mit Buchkarte zusammenführen',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Es entsteht nichts. Eine doppelte Karte fällt weg, und die bleibende bekommt die Beschreibung, die Elias wollte.' },
    eingaben: { nein: 'Die Zuordnung steht in data/fachbegriffe.js und ist eine Entscheidung je Wort — er trägt sie nicht selbst ein, er nennt sie.' },
    /* ⛔ Zweierlei kann still ausfallen: die Zuordnung zeigt ins Leere (dann ist
       das Wort GAR nicht mehr da, nicht nur nicht doppelt), und das Feld
       überlebt ein Neuerzeugen von data/fachbegriffe.js nicht. */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs', werkzeug: 'werkzeuge/pruefe-buchtausch.mjs',
      wie: 'prüft die Zuordnung, den Aufruf und den Fortschritt — und führt js/kern.js wirklich aus, um danach zu messen, was in VOCAB_DATA steht. Exit 2 nennt weitere Kandidaten, über die Elias noch nicht entschieden hat' },
  },
  {
    /* ⭐ 11.10.2026 — DIE WORTGRUPPE „KORAN HÄUFIGSTE".
       Elias: „du kannst koran häufigste die häufigsten 270 wörter darein machen
       damit ich so 70% verstehen kann. und da sollen erstmal die wörter kommen
       die am häufigsten sind. wörter die ich bereits kann sollen nicht doppelt
       kommen also wenn sie bereits freigeschalten wurden. häufigsten wörter die
       ich bereits kann bzw kenne als kapiteln oder so sollen auf den selben
       stand gebracht werden". Ein Buch neben den acht aus arabicroots: die
       Logik steht in js/buecher.js (koranKartenEinordnen) und js/kern.js
       (neueZuerst), die Quelle ist werkzeuge/koran-haeufig-liste.txt. */
    funktion: 'Wortgruppe „Koran häufigste" (die 270 häufigsten Wörter des Korans)',
    dateien: ['koran-haeufig-data.js'],
    bildschirme: [],
    neuerInhalt: { nein: 'Die Gruppe wächst nur auf sein Wort — er hat 270 Zeilen seiner Tabelle bestellt. Dann wird werkzeuge/koran-haeufig-liste.txt von Hand erweitert und die Datendatei mit werkzeuge/koran-haeufig-bauen.mjs neu erzeugt; keine Routine schreibt hinein. Eselsbrücken und Beispielsätze für die Karten der Gruppe kommen über data/eselsbruecken.js und data/beispielsaetze.js unter den Kennungen kh-NNN (derselbe Weg wie für Buchkarten). Sie sind nicht getippt, sondern aus zwei Vorlagen mit Verweisen aufgelöst (seit dem 13.10.2026 im Repo: werkzeuge/koran-vorlagen/eselsbruecken.json und saetze.json, Werkzeuge koran-eb-aufloesen.mjs, koran-satz-aufloesen.mjs, koran-satz-einbauen.mjs, Nachschlagen mit koran-stellen-zeigen.mjs und koran-satz-blick.mjs) — das nächste Stück der Gruppe wird in DIESE Vorlagen geschrieben, nicht in die Datendateien. Wurzel, Geschlecht, Einzahl, Mehrzahl und Verbformen stehen seit dem 12.10.2026 mit Beleg in werkzeuge/koran-haeufig-felder.txt (zuerst für die Wörter, die bei ihm als Nächste neu kämen); der Erzeuger schreibt sie in die Datendatei, koranKarten() in js/buecher.js bringt sie an die Karte.' },
    eingaben: { nein: 'Er trägt nichts ein: er hakt die Gruppe und ihre Stücke an (SETTINGS.buecher, wie bei jedem Buch), sein Lernstand liegt unter den Kennungen kh-NNN in vt_progress und wird wie jeder andere abgeglichen.' },
    /* 19.10.2026 (v688): DER KORAN-PLATZ. Elias: „ich möchte übrigens einen slot
       in meinen 15 vokabeln für die häufigsten koranwörter haben damit ich immer
       stück für stück neue koranwörter lerne" — und zur Gruppe: „ich hacke sie
       jezt an". lerngruppeHeute() in js/kern.js hält in der Lerngruppe zwei Plätze
       für Koranwörter (je Hälfte einer, also eines am Tag), das häufigste zuerst.
       Kein neuer Inhalt, keine Eingabe, kein Schlüssel: es liest nur PROGRESS und
       die Gruppe, die es schon gab. Bewacht von test-koran-platz.mjs (alle-pruefer). */
    /* ⛔ Still veralten kann die Spalte „gleich": nummeriert arabicroots eine Karte
       um, steht für das Wort plötzlich wieder die Karte der Gruppe — und er hätte
       es doppelt, ohne jede Meldung. */
    /* Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs)
       und braucht keinen eigenen Aufruf im Prompt der Routine. */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-koran-haeufig.mjs läuft im Sammellauf: hält Liste, Felder-Datei und Datendatei gegeneinander und prüft, dass jede Kennung aus der Spalte gleich in den acht Büchern steht; hält jedes Feld, dessen Beleg „gleich Buchkarte N" nennt, gegen diese Buchkarte (ändert arabicroots dort eine Form, wird es gemeldet statt still zu veralten); fährt koranKartenEinordnen(), koranKarten() und neueZuerst() aus dem Quelltext, mit Störtests. Seit dem 13.10.2026 laufen dort auch werkzeuge/pruefe-koran-vorlagen.mjs (die Vorlagen enthalten kein arabisches Zeichen; aufgelöst ergeben sie wortgleich die Eselsbrücken, zeichengleich den Satz-Abschnitt und jede Markierung — ändert jemand das Ergebnis ohne die Vorlage oder arabicroots eine Form, auf die ein Verweis zeigt, wird das rot) und werkzeuge/eiche-koran-satz.mjs (die vier Umformungen der Sätze gegen den Satzbestand; rot bei einer NEUEN Abweichung). Seit dem 24.10.2026 die Koransätze (Elias: „da kannst du ruhig aus dem koran die nehmen vorallem wenn ich sie bereits kenne“): test-koran-haeufig.mjs löst werkzeuge/koran-vorlagen/satzverse.json auf (jede Karte hat einen Koransatz oder einen Grund, an der Wortnummer steht genau die Form der Karte, Deutsch wörtlich), test-koransatz-karte.mjs prüft die Anzeige in der echten App, und werkzeuge/koran-satzverse-suchen.mjs --bereich meldet mit Exit 2, wenn sein auswendiger Bereich gewachsen ist und eine Karte jetzt einen Vers hätte, den er kennt — dann für diese Karte neu wählen' },
  },
  /* 13.10.2026, innerhalb von js/kern.js, js/lernen.js, js/einstellungen.js und
     index.html und deshalb von Hand hier: die Mehrzahl auf der Lernkarte. Elias,
     12.10.2026: „irgendwie brauche ich da eine lösung langfristig" (zu den
     Pluralformen) — auf den Vorschlag in drei Stufen: „hört sich gut an" — und:
     „man könnte auch ab box 4 den plural verlangen aber auch nur da wo es
     regelmässig ist". Stufe 1 und 2: die Rückseite sagt „regelmäßig" oder nennt
     bis zu zwei Karten, die gleich klingen (hinter „Pluralformen anzeigen");
     das zweite Tippfeld für die regelmäßige Mehrzahl (hinter dem neuen Schalter
     „Mehrzahl mit eintippen"). Seit 14.10.2026 stehen beide OHNE Schalter da — Elias: „plural
     soll nciht hinter schaltern versteckt sein". Seit 20.10.2026 hat das zweite Tippfeld
     wieder einen Schalter, Voreinstellung AUS (neuer Schlüssel mehrzahlEintippen) — Elias:
     „und ich will erstmal bei ab box 4 die plural einschreiben erstmal aus machen weil ich die
     plurals noch gar nicht kenne, am besten eine einstellung die dierekt auf aus ist". */
  {
    funktion: 'Mehrzahl auf der Lernkarte: „regelmäßig" und das zweite Tippfeld (die Zeile „Klingt wie" ist seit 15.10.2026 weg)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Der Vermerk wird bei jedem Zeigen der Karte aus der Karte gerechnet (pluralRegelmaessig() in js/kern.js, das fragt uebPluralArt()). „Klingt wie" ist seit 15.10.2026 weg — Elias: „dieses klingt wie ist quatsch, das soll raus"; pluralKlangPartner() ist nur noch das Maß für Teil C von werkzeuge/pruefe-plural.mjs. Es gibt keine Liste, die jemand nachtragen müsste.' },
    eingaben: { nein: 'Was er ins zweite Feld tippt, wird sofort gegen das Feld pl der Karte verglichen (pruefeTippen() in js/lernen.js) und nicht gespeichert. Seit 20.10.2026 gibt es dafür wieder eine Einstellung: mehrzahlEintippen in vt_settings, Voreinstellung aus, geschrieben nur von seinem Klick und gelesen von tippPluralDran(); sie gleicht sich wie jedes Feld der Einstellungen feldweise zwischen seinen Geräten ab. Der alte Schlüssel tippenPlural (13. bis 14.10.2026) bleibt ungelesen — in seinem Stand steht er noch auf true.' },
    /* ⛔ Still kaputtgehen kann die Ausnahme: zeigt jemand das zweite Feld ohne
       seinen Schalter (oder liest dafür wieder den alten Schlüssel tippenPlural, der
       bei ihm auf true steht) oder bei gebrochener Mehrzahl, oder rechnet die Lernkarte
       „regelmäßig" an uebPluralArt() vorbei, merkt es niemand — die Karte sieht
       nur anders aus. Still veralten kann die Bauart „derselbe Klang": ändert
       arabicroots die Schreibung des Felds root (heute Buchstaben mit
       Leerzeichen), finden die Karten keine Partner mehr — der Test misst
       deshalb an seinen echten Karten, dass mindestens 60 einen haben.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-plural-karte.mjs läuft im Sammellauf: fährt pluralMuster(), pluralKlangPartner(), den Formen-Block der Lernkarte, renderTippfeld(), pruefeTippen() und tippTaste() aus dem Quelltext gegen Probekarten und ein Doppel der Seite, prüft, dass die Formen ohne Schalter dastehen, das zweite Feld aber nur nach seinem Klick auf „Mehrzahl mit eintippen" (T1, T10: die Vorgabe der App aus js/kern.js und sein gespeicherter Stand mit tippenPlural true lassen es zu; Störtests S13, S37, S38), dass „Klingt wie" NICHT zurückkommt (L3, Störtest S32), und misst an seinen echten Karten (Auswahl aus .stand-app.json), dass das Klang-Maß für pruefe-plural.mjs Stoff hat und kein Partner regelmäßig, ein Zahlwort oder dasselbe Wort ist; 38 Störtests. test-mehrzahl-einsetzen.mjs (9k) bewacht dasselbe für die Auflösung von Übung 18.' },
  },
  /* 14.10.2026, innerhalb von js/kern.js, js/einstellungen.js, js/buecher.js, index.html und
     data/eselsbruecken-alt.js und deshalb von Hand hier: nur die weit entfernten Mehrzahlen
     als eigene Karte (Paket A3). Elias auf die Liste der acht und ihre Eselsbrücken: „ich bin
     mit deinen vorschlägen zufrieden, fang an zu arbeiten". Hinter dem neuen Schalter „Nur
     weit entfernte Mehrzahl" — den es seit 14.10.2026 nicht mehr gibt: die acht sind immer
     da (Elias: „plural soll nciht hinter schaltern versteckt sein"). */
  {
    funktion: 'Nur weit entfernte Mehrzahl als eigene Karte mit Eselsbrücke',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Die Liste PLURAL_FERN (js/kern.js) wächst nicht von selbst: acht Karten, die er am 14.10.2026 bestätigt hat. „Weit entfernt" erkennt keine Regel; neue Kandidaten aus neuen Kapiteln kommen nur auf sein Wort dazu. Die Pluralkarten selbst baut bauePluralKarte() bei jedem Start neu aus seinen Karten.' },
    eingaben: { nein: 'Er trägt nichts ein; eine Einstellung dafür gibt es seit 14.10.2026 nicht mehr. Der Fortschritt der acht Karten läuft wie bei allen Pluralkarten über PROGRESS.' },
    /* ⛔ Still kaputtgehen kann das Paar in der Eselsbrücke: ändert sich das Feld pl einer der
       acht Karten (Abzug, Ersatzdatenbank), nennt die Brücke ein Paar, das es nicht mehr gibt.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-plural-fern.mjs läuft im Sammellauf: fährt pluralKartenStufe() und wendePluralKartenAn() aus dem Quelltext gegen Probekarten (seit 19.10.2026 immer alle — „fern" baut nur noch im Prüfstand die acht; kein Doppel beim Wechsel), prüft, dass jede Karte der Liste in seinem Bestand eine Mehrzahl hat und dass ihre erste Eselsbrücke das Paar Einzahl → Mehrzahl genau so nennt wie die Karte, und dass kein Plural-Schalter zurückkommt; acht Störtests. Dazu prüft pruefe-pluraltexte.mjs jedes Paar auch gegen die Buchkarten.' },
  },
  /* 14.10.2026 — der Prüfer für die Mehrzahl. Elias: „ich glaube wir brauchen einen prüfer
     auch für plural dann jetzt, passe die routinen warhscheinlich an oder" (die Mehrzahl steht
     seit v685 ohne Schalter auf jeder Karte). Von Hand hier, weil er Daten bewacht, die mit
     jedem neuen Kapitel wachsen, und weil seine Liste GESEHEN gepflegt werden muss. */
  {
    funktion: 'Prüfer für die Mehrzahl auf seinen Karten (werkzeuge/pruefe-plural.mjs)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1c.5b', beleg: 'node werkzeuge/pruefe-plural.mjs', werkzeug: 'werkzeuge/pruefe-plural.mjs',
      wie: 'Jedes neue Kapitel bringt Mehrzahlen auf seine Karten. Der Prüfer meldet eine falsche Schreibweise (A), eine „regelmäßige" Mehrzahl mit anderem Stamm (B), neue Mehrzahlen ohne Klang-Partner (C — Kandidaten für PLURAL_FERN, nur auf sein Wort), Vokalzeichen-Lücken (D, aus pruefe-taschkil.js) und Nomen ohne Mehrzahl (E). Die Wartung legt neue Kandidaten ihm in die To-Do und trägt sie in GESEHEN als wartet ein.' },
    eingaben: { nein: 'Er trägt nichts ein. Seine Antwort zu einem Kandidaten kommt im Chat und wird von Hand übernommen: weit → PLURAL_FERN (js/kern.js) mit Eselsbrücke, nah → GESEHEN als nah.' },
    veralten: { routine: W, schritt: '1c.5b', beleg: 'node werkzeuge/pruefe-plural.mjs', werkzeug: 'werkzeuge/pruefe-plural.mjs',
      wie: 'GESEHEN veraltet, wenn eine Karte verschwindet oder einen Klang-Partner bekommt — der Prüfer meldet sie als „nicht (mehr) ohne Partner"; eine Karte in PLURAL_FERN und GESEHEN zugleich ist Exit 1. Er läuft auch im Sammellauf (alle-pruefer.mjs) und eicht sich bei jedem Lauf an 15 Probekarten; vier Störtests (PRUEFE_PLURAL_STOER).' },
  },
  /* 19.10.2026, innerhalb von js/kern.js, js/uebung.js, js/lernen.js, js/einstellungen.js,
     js/wurzel.js, index.html und werkzeuge/lernlast.mjs und deshalb von Hand hier. Elias:
     „wir sollen jeden einzelnen plural als eigene vokabel behandeln weil sonst merke ich es mir
     nicht", „ein plural sollte am besten auch immer einen festen platz bekommen von die
     singularvokabeln die ich bereits kenne" und „bei den plural vokabeln sollte noch irgendwie
     gekennzeichnet werden ob sie regelmässig sind oder unregelmässig". Der Schalter „Plural als
     eigene Karten" ist weg. */
  {
    funktion: 'Jede Mehrzahl eine eigene Karte — erst nach der Einzahl, mit festem Platz und ihrer Art',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Die Karten entstehen bei jedem Start aus dem Feld pl (bauePluralKarte(), wendePluralKartenAn(true)); ein neues Kapitel bringt seine Mehrzahlen von selbst mit. Die Art („regelmäßig männlich/weiblich", „unregelmäßig") wird bei jedem Zeigen aus Einzahl und Mehrzahl gerechnet (pluralArtText() in js/uebung.js). Wann eine Mehrzahl drankommt, entscheiden pluralBereit() (Einzahl mindestens Box 2 oder „Kenne ich schon") und der Mehrzahl-Platz in lerngruppeHeute() — nichts davon wird gespeichert.' },
    eingaben: { nein: 'Er trägt nichts ein. Der Fortschritt der Mehrzahlkarten läuft über PROGRESS wie bei jeder Karte; initProgress() legt für jede einen Eintrag an, werkzeuge/lernlast.mjs zählt die noch wartenden nicht mit („Mehrzahl wartet auf die Einzahl").' },
    /* ⛔ Still kaputtgehen kann die Art: rechnet die Anzeige an Übung 16 vorbei oder fällt eine
       der Regeln für die offenen Fälle weg, steht auf der Karte still das Falsche. Und der Platz:
       nimmt eine Mehrzahl wieder einen Platz des Unterrichts, kämen 174 Mehrzahlen vor seine
       neuen Wörter. Ohne `werkzeug`: der Test läuft im Sammellauf mit (alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-plural-platz.mjs läuft im Sammellauf: A — jede Mehrzahl seiner Bücher bekommt eine gültige Art, gleich mit Übung 16, wo die entscheidet, die offenen Fälle wie begründet (Liste OFFEN_SOLL, meldet eine verschwundene Kennung); B — die Mehrzahlkarte nennt ihre Art vor „Plural von …"; C — pluralBereit() und seine Stelle in istBekannt(), die Grenze Box 2 von beiden Seiten (seit 27.10.2026 seine Entscheidung: „ja passt"); D — der Mehrzahl-Platz in lerngruppeHeute() (eine am Tag, höchstens zwei in der Gruppe, nie auf Plätzen des Unterrichts); 15 Störtests. test-lernlast.mjs prüft die Zählung der wartenden.' }
  },
  /* 11.10.2026, innerhalb von index.html und js/lernen.js und deshalb von Hand hier:
     arabische Tasten unter dem Tippfeld der Lernkarte, NUR am Tablet. Elias: „für
     mein tablet wäre das praktisch, für mein handy will ich das nicht". */
  {
    funktion: 'Arabische Tasten unter dem Tippfeld (nur am Tablet)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Die 36 Tasten sind das arabische Alphabet mit den Hamza-Formen, Ta marbuta und Alif maqsura (TIPP_TASTEN in js/lernen.js); es kommt nichts dazu.' },
    eingaben: { nein: 'Was er tippt, steht nur im Feld der Karte und wird sofort verglichen (pruefeTippen()); gespeichert wird nichts, kein neuer Speicherschlüssel.' },
    /* ⛔ Still kaputtgehen kann die AUSNAHME: bekommt das Feld fest ein inputmode
       oder zeigt jemand die Tasten ohne die Geräteabfrage, geht am Handy seine
       Tastatur nicht mehr auf — ohne Fehlermeldung.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-tippen-tablet.mjs läuft im Sammellauf: fährt istTablet(), zeigeTippTasten(), tippTaste() und renderTippfeld() aus dem Quelltext gegen ein Doppel der Seite (Handy, Tablet hoch und quer, PC), prüft die 36 Tasten gegen das Alphabet und die Verdrahtung in index.html; sechs Störtests' },
  },
  /* 23.10.2026 (v707), innerhalb von js/lernen.js, js/sync.js und
     functions/api/arabicroots.js und deshalb von Hand hier: „schwer" zählt bei arabicroots
     zur Hälfte als gewusst. Elias: „dass es bei arabicroots die hälfte davon als gewusst
     eingetragen wird und die andere als nicht nicht gewusst". */
  {
    funktion: '„schwer" zählt bei arabicroots zur Hälfte als gewusst (schwerZaehltAlsGewusst, offeneVersuche)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Es ist eine Zählweise der Übertragung, kein Inhalt; es kommt nichts dazu.' },
    eingaben: { nein: 'Seine Antworten verarbeitet die Übertragung bei jedem Abgleich von selbst (js/sync.js → functions/api/arabicroots.js). Neu sind nur zwei Felder am Wort in vt_progress (schwerGewusst, schwerNichtGewusst), kein neuer Speicherschlüssel.' },
    /* ⛔ Still kaputtgehen kann die Hälfte (jedes „schwer" wieder falsch oder alle gewusst)
       und die Sperre für eine ältere App: fiele sie weg, stünde ein „schwer" drüben doppelt,
       und löschen kann die Übertragung nicht. Eine ältere App auf dem zweiten Gerät schreibt
       bis zum Neuladen nichts — verloren geht dabei nichts, gezählt wird an der Zieltabelle.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-schwer-halb.mjs läuft im Sammellauf: fährt die echte answer() (zehn „schwer" über vier arabicroots-Wörter: abwechselnd gewusst/nicht gewusst, ein Fachbegriff ohne Hälfte, Box und Fehlversuch in der App wie bisher), schickeNachArabicroots() und offeneVersuche()/onRequest() aus dem Quelltext (5 + 5 drüben, kein zweiter Lauf, kaputte Werte, ältere App schreibt nichts); elf Störtests' },
  },
  /* 20.10.2026 (v704), innerhalb von js/kern.js und deshalb von Hand hier: die Dualformen
     sind bereit, aber aus. Elias: „du sollst es erstmal bereit machen aber ich will erstmal
     mich nur auf singular und plural konzentrieren". */
  {
    funktion: 'Dualformen bereit, aber aus (dualPruefen, baueDualKarte, dualKartenStufe)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Die Formen werden aus der Einzahl nach der Regel seines Buchs gebildet (Schlüssel 2, L20, S. 89); ein neues Wort bekommt seine Form von selbst, unsichere Endungen bekommen keine. Gezeigt wird nichts, solange dualKartenStufe() false sagt.' },
    eingaben: { nein: 'Er trägt nichts ein; kein Speicherschlüssel.' },
    /* ⛔ Still kaputtgehen kann zweierlei: eine falsche Form (niemand liest gegen, bis er
       einschaltet) und eine Dualkarte, die ungefragt in Runde oder Liste auftaucht.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-dual.mjs läuft im Sammellauf: die Beispiele des Buchs (kitābayni, ghurfatāni, mudarrisāni …) Zeichen für Zeichen, 14 unsichere Fälle ohne Form, dualKartenStufe() false und kein Aufruf von baueDualKarte()/dualFormen() außerhalb von js/kern.js; zehn Störtests' },
  },
  /* 20.10.2026 (v703), innerhalb von js/wurzel.js, js/uebung.js und js/saetze.js und
     deshalb von Hand hier: Wurzeltraining, Übungen und Satzmodus nehmen nur Karten dran,
     die er schon gesehen hat. Elias: „du sollst sichergehen, dass ich wirklich nur die
     vokabeln dran genommen werden auch an plurals die ich bereits kenne oder zumindest mal
     gesehen habe" und auf meinen Bericht dazu „fix das". */
  {
    funktion: 'Nur gesehene Karten in Wurzeltraining, Übungen und Satzmodus',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Es ist eine Grenze auf vorhandene Karten und Sätze (schonGesehen() aus js/kern.js); es kommt kein Inhalt dazu. Neue Karten und Sätze fallen von selbst darunter, sobald er die Karte gesehen hat.' },
    eingaben: { nein: 'Gelesen wird nur sein Fortschritt (vt_progress), den die Lernkarte ohnehin schreibt; kein neuer Speicherschlüssel.' },
    /* ⛔ Still kaputtgehen kann die Grenze an jeder der sieben Stellen einzeln: ein Umbau,
       der eine Zeile verliert, zeigt wieder nie gesehene Wörter — ohne Fehlermeldung.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-gesehen-uebungen.mjs läuft im Sammellauf: fährt mit der echten schonGesehen() an Probekarten mit festem Fortschritt die Wortgruppen der Übungen 11/13/14, 15, 16 und 18, nichtVorausgeschrieben() und alleSaetze() sowie Vorrat, Familien und Duell des Wurzeltrainings auf „stand" und „alles"; zehn Störtests' },
  },
  /* 20.10.2026 (v701), innerhalb von js/lernen.js und deshalb von Hand hier: richtig
     getippt + Eingabetaste dreht die Lernkarte um. Elias: „nur wenn es falsch ist soll
     es so bleiben". */
  {
    funktion: 'Richtig getippt: die Lernkarte dreht sich selbst um',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Es ist ein Verhalten des Tippfelds, kein Inhalt; es kommt nichts dazu.' },
    eingaben: { nein: 'Was er tippt, wird sofort verglichen (pruefeTippen()); gespeichert wird nichts und eingeordnet auch nicht, kein neuer Speicherschlüssel.' },
    /* ⛔ Still kaputtgehen kann die AUSNAHME: dreht sich die Karte auch bei falscher
       Antwort um, sieht er die Lösung, bevor er weiterschreiben kann — ohne Fehlermeldung.
       Ohne `werkzeug`: der Test läuft im Sammellauf mit (Eintrag in alle-pruefer.mjs). */
    veralten: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
      wie: 'test-tippen-umdrehen.mjs läuft im Sammellauf: fährt pruefeTippen(), tippPruefenUndUmdrehen(), tippTaste() und beide Horcher auf die Eingabetaste aus dem Quelltext gegen ein Doppel der Seite (richtig, falsch, leer, zwei Felder, die Tablet-Taste „Prüfen", ein zweites Enter, kein Einordnen); acht Störtests' },
  },
  /* 22.09.2026 (v569), innerhalb von functions/api/diagnose.js,
     js/einstellungen.js und werkzeuge/diagnose-holen.mjs und deshalb von Hand
     hier: die Diagnose liegt jetzt unter `diagnose:<mail>:<gerät>` statt unter
     `diagnose:<mail>`. Vorher überschrieb das zweite Gerät das erste — gemessen
     am 22.09.2026: Elias' Tablet-Bericht (Serverzeit 20:23:10Z) war weg,
     nachdem das Handy (20:37:37Z) geschickt hatte. Mein Baufehler, nicht seiner.
     Kein neuer Pflegebedarf, und zwar geprüft:
     · neuer Inhalt — nein, es entsteht ein Schlüssel je Gerät statt einer, und
       diagnose-holen.mjs listet ohnehin schon mit Präfix, zeigt also alle;
     · seine Eingaben — die Diagnose IST seine Eingabe, und sie wird von Hand
       gelesen, wenn er sagt „ich hab dir Diagnose geschickt". Kein Kreislauf,
       der von selbst laufen müsste;
     · veralten — ja, ein alter Bericht; er trägt die Serverzeit im Kopf, und
       die steht bei jedem Abruf mit da. Ein Aufräumen braucht es nicht: KV
       hält je Gerät genau einen Eintrag, nicht einen je Absendung.
     ⚠️ Und diagnose-holen.mjs läuft wieder: wrangler 4.120.1 → 4.124.0. Die
     alte Fassung meldete „Ist wrangler angemeldet?", obwohl sie es war. */
  {
    funktion: 'Kategorien und Wortliste',
    dateien: ['js/kategorien.js', 'wortfelder-data.js'],
    bildschirme: ['screen-categories', 'screen-wordlist'],
    neuerInhalt: { routine: W, schritt: '6', beleg: 'node pruefe-wortfelder.js',
      wie: 'meldet Wörter, deren Bedeutung in kein Wortfeld fällt' },
    eingaben: { nein: 'Eigene Kategorien sind Ansichtssache auf seinem Gerät (vt_customCats) — niemand muss sie weiterverarbeiten.' },
    veralten: { nein: 'Die Listen entstehen beim Öffnen aus den aktuellen Vokabeln; es wird nichts gespeichert, das alt werden kann. '
      + 'Dass seine Änderungen im Formular der Wortkarte (vt_wortAenderungen) Neustart und Geräteabgleich überstehen — Elias, 24.09.2026: '
      + '„meine bearbeitungen werden scheinbar nicht gespeichert" —, misst pruefe-bearbeiten.mjs im Sammellauf; '
      + 'seit 20.10.2026 auch an den Mehrzahlkarten (Bearbeiten-Knopf und Box-Reihe auf ihrer Infokarte, Teil „Mehrzahlkarte").' },
  },
  {
    /* 11.09.2026, 22:39 — Elias: „im startbildschirm kann es nach beidem suchen
       aber die wörter sollen immer über den regeln angezeigt werden". Der
       Bildschirm wird in js/kategorien.js gezeichnet (zeichneAlleSuche); die
       Datei steht deshalb schon oben bei den Kategorien. */
    funktion: 'Suche vom Start (Wörter und Regeln)',
    dateien: [],
    bildschirme: ['screen-suche'],
    neuerInhalt: { nein: 'Die Suche liest nur, was schon in der App steht (VOCAB_DATA und die Regeln); neue Wörter und Regeln sind ohne Zutun dabei.' },
    eingaben: { nein: 'Der Suchbegriff wird nirgends gespeichert und nicht abgeglichen; es entsteht nichts, das jemand weiterverarbeiten muss.' },
    veralten: { nein: 'Die Treffer entstehen bei jedem Tastendruck und jedem Öffnen neu aus den aktuellen Daten.' },
  },
  /* 16.09.2026 (v504), innerhalb von js/uebung.js und deshalb von Hand hier:
     „Bestimmt?" entfernt, Tipp-Fragen ohne Anzahl und mit deutschem Wort,
     „Warum?" bei unsichtbarer Endung → alif-maqsura-unveraenderlich-01.
     Kein neuer Pflegebedarf: die Bedingung kommt aus endungUnsichtbar()
     (js/irab.js), die Karte bewacht pruefe-regelsammlung.mjs, das Verhalten
     test-satzmodus-schwerer.mjs. */
  /* 16.09.2026 abends, innerhalb von js/saetze.js und data/beispielsaetze.js und
     deshalb von Hand hier: acht längere Sätze `satz-lang-…` (laengereSaetze() in
     alleSaetze()). Elias: „mach das" auf „Ich schreibe neue, längere Sätze, nur
     mit Wörtern, die du schon hast".
     Kein neuer Pflegebedarf, aus drei Gründen:
     · neuer Inhalt — die Sätze bleiben gültig, wenn Kapitel dazukommen; weitere
       entstehen nur auf seinen Wunsch (Material, kein Kreislauf);
     · seine Eingaben — er trägt in ihnen nichts ein;
     · veralten — ändert sich ein Wortfeld oder ein Lehrbuchsatz, auf dem eine
       Form beruht, wird test-satzmodus-schwerer.mjs (2g) rot. Den ruft die
       Wartung seit demselben Abend in Schritt 6 direkt auf (Freigabe in
       routines.json); vorher lief er nur über alle-pruefer.mjs in 1b.6, also
       nur, wenn neue Regeln ausgeliefert wurden.
     Markierungen, Taschkīl und Iʿrāb prüfen dieselben Werkzeuge wie bei jedem
     Beispielsatz, weil die Sätze in data/beispielsaetze.js stehen. */
  /* 19.09.2026 (v532), innerhalb von js/uebung.js und deshalb von Hand hier:
     uebungKeineRegel() — „Welche Regel?" fragt nichts aus dem Thema „Schrift"
     mehr und nichts, was schon im Namen sagt, dass es keine Regel ist
     (UEBUNG_KEINE_REGEL: Namenserklärung, Merkhilfe, Überblick), auch nicht
     als falsche Antwort. Elias: „generell alle antowrtoptionen sind eigentlich
     keine regeln. … mache das weg und alle die dem ähnlich oder gleich sind".
     Kein neuer Schlüssel, und kein neuer Pflegebedarf, weil beide Wege neue
     Regeln von selbst erfassen:
     · eine neue Schrift-Regel fällt über das Muster in SATZ_THEMEN mit weg;
     · ein neuer Eintrag mit „Überblick", „Merkhilfe" oder „so heißen" im Namen
       macht test-welche-regel.mjs rot, bis er in der Liste steht. Der läuft
       über alle-pruefer.mjs (Wartung 1b.6) — also genau dann, wenn neue Regeln
       ausgeliefert werden, und nur dann kann sich sein Ergebnis ändern. */
  /* 19.09.2026 (v533), innerhalb von js/uebung.js und deshalb von Hand hier:
     uebungZarfMitGenitiv() — in „Tippe alle مُضَافٌ an" zählt jede Orts- und
     Zeitangabe mit einem Genitiv dahinter als مُضَاف, das Wort dahinter als
     مُضَاف إِلَيْه; „Warum?" zeigt dann zarf-als-mudaf-01, auch bei „Welcher
     Fall?". Elias: „lass die zwei dann gelten und auch andere ähnliche
     ortangaben oder zeitangeben". Kein neuer Schlüssel, kein neuer
     Pflegebedarf: welche Wörter Orts-/Zeitangaben sind, steht in EINER Liste
     (ZURUF in js/irab.js) — ein neues Wort dort gilt hier von selbst.
     Bewacht von test-zarf-als-mudaf.mjs über alle-pruefer.mjs. */
  /* 27.10.2026, innerhalb von js/uebung.js und deshalb von Hand hier:
     uebungMitWahr() mit seinen Listen (UEBUNG_ZUSAMMEN, UEBUNG_DAZU…,
     UEBUNG_OBERBEGRIFF…) und uebungKettenmitte() — „Welche Regel?" bietet keine
     falsche Antwort mehr an, die an der hervorgehobenen Stelle mit der richtigen
     gilt, keine mit demselben Namen vor der Klammer und aus anderen Themen nur,
     was das Wort beim Namen nennt. Elias (Eingang 25.10.2026): „Die Distraktoren
     sind keine echten Falschantworten, sondern Beschreibungen derselben Regel."
     Kein neuer Schlüssel. Pflegebedarf JA, und er meldet sich selbst:
     · neuer Inhalt — eine neue Regel oder ein neu markierter Satz bringt neue
       Paare „richtige → falsche Antwort". test-welche-regel-eindeutig.mjs ist rot,
       bis jedes neue Paar gelesen und eingetragen ist: gilt es mit, in js/uebung.js,
       sonst in GEPRUEFT im Test. Der läuft über alle-pruefer.mjs (Wartung 1b.6),
       also genau dann, wenn neue Regeln oder Markierungen ausgeliefert werden;
     · seine Eingaben — keine;
     · veralten — schreibt js/irab.js die Rolle „muḍāf ilayh (muḍāf)" anders,
       greift uebungKettenmitte() nicht mehr: Prüfung „kette" im selben Test wird
       rot. Ändert sich die Rolle „fiʿl", schließt _AM_NOMEN mehr aus als nötig —
       das kostet Aufgaben, nie eine zweite richtige Antwort.
     ⚠️ Welche Regeln zusammen gelten, ist MEINE Lesart der Regeltexte. */
  {
    funktion: 'Satzmodus und Grammatik-Hervorhebung',
    dateien: ['js/saetze.js', 'js/uebung.js', 'grammar-data.js', 'lehrbuch-saetze.js'],
    bildschirme: ['screen-sentences'],
    neuerInhalt: [
      { routine: W, schritt: '1b.3', beleg: 'node werkzeuge/uebernehmen.mjs --entwuerfe', werkzeug: 'werkzeuge/uebernehmen.mjs',
        wie: 'neue Folgen werden ausgewertet, Regeln mit Folge und Zeitmarke eingetragen' },
      { routine: W, schritt: '1b.4', beleg: 'node werkzeuge/markierung-setzen.mjs', werkzeug: 'werkzeuge/markierung-setzen.mjs',
        wie: 'jede neue Regel bekommt einen Beispielsatz — ohne ist sie in der App unerreichbar' },
    ],
    eingaben: { sitzung: 'Seine Satzmodus-Urteile aus dem Regelprüfungs-Artefakt schickt er im Chat; eine Sitzung trägt sie ein (seit 11.09.2026 mit Zeitpunkt, gegen die Schalter der App).',
      werkzeug: 'werkzeuge/urteile-uebernehmen.mjs' },
    veralten: [
      { routine: W, schritt: '1c.8c', beleg: 'node werkzeuge/regelpruefung-seite.mjs', werkzeug: 'werkzeuge/regelpruefung-seite.mjs',
        wie: 'die Regelprüfungs-Seite wird mit jeder neuen Regel neu gebaut' },
      /* 18.12.2026 (v822): „Regeln in diesem Satz:“ nach einer falschen Antwort ohne eigene Regel
         (uebungRegelnImSatz in js/uebung.js). Neue Sätze und Regeln wirken von selbst mit: gelesen
         werden die Markierungen am Satz und die Rolle jedes Wortes. */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
        wie: 'satzmodus-durchspielen.mjs spielt im Sammellauf jede Übung und „Gemischt“ richtig und falsch durch: rot ohne Weiter-Knopf, bei falscher Wertung und wenn nach einer falschen Antwort keine Regel steht; pruefe-satzmodus-knoepfe.mjs wird rot, wenn Rückmeldung, Regel oder Schild mit den festen Knöpfen zusammenstoßen; die Störtests laufen mit' },
      /* ⭐ 11.10.2026: die Seite wird geteilt veröffentlicht (kleine Seite +
         Inhaltsdatei, werkzeuge/seite-teilen.mjs), weil eine Sitzung die große
         Datei vor jedem Neuveröffentlichen ganz lesen müsste. Der Erzeuger
         schreibt beide Fassungen im selben Lauf; veralten könnte nur die eine
         gegen die andere. */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
        wie: 'pruefe-netzfassung.mjs im Sammellauf: die Netzfassung der Regelprüfungs-Seite ergibt zusammengesetzt genau die Seite, die die Seitenprüfer lesen' },
      /* ⭐ 22.09.2026 (v562): `hinweisVerraet` je Übung. Elias: „Bau das bitte
         so, dass die Routinen es aktuell halten." Das Feld ist ein Urteil über
         einen TEXT und veraltet still: wer einen Hinweis um ein Beispielwort
         ergänzt, macht aus einer Einordnung eine Lösung, und nichts meldet
         sich. Ebenso still ist eine neue Übung ohne das Pflichtfeld. */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/pruefe-hinweise.mjs', werkzeug: 'werkzeuge/pruefe-hinweise.mjs',
        wie: 'verräterische Hinweise im Satzmodus bleiben verborgen, bis Elias geantwortet hat — geprüft am echten Aufgabenbestand, nicht an einer Handliste' },
      /* ⭐ 05.10.2026 (v651): das Kürzel unter den Antworten (uebFormKuerzel in
         js/uebung.js). Elias: „bei den antwortmöglichkeiten sollte auch
         geschlecht, person und singlular oder plural stehen so als abkürzung".
         Die Tabelle ist eine geschlossene Liste; veralten kann sie nur, wenn
         eine Form zur Wahl kommt, die in ihr fehlt (eine neue Karte) — die
         stünde dann still ohne Kürzel da. */
      /* Ohne `werkzeug`: der Prüfer läuft IM Sammellauf (Eintrag in
         werkzeuge/alle-pruefer.mjs), die Routine ruft ihn nicht einzeln auf. */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
        wie: 'test-antwort-kuerzel.mjs im Sammellauf: jede Antwort der Übungen 11, 14 und 15 trägt ihr Kürzel (Person, Geschlecht, Zahl) — gegen den Text seiner Karten gerechnet, nicht gegen die Tabelle' },
    ],
  },
  {
    funktion: 'Regelsammlung',
    dateien: ['js/regeln.js', 'regelsammlung-data.js'],
    bildschirme: ['screen-regeln'],
    neuerInhalt: [
      { routine: W, schritt: '1b.3', beleg: 'node werkzeuge/uebernehmen.mjs --entwuerfe', werkzeug: 'werkzeuge/uebernehmen.mjs',
        wie: 'neue Regeln aus grammar-data.js erscheinen von selbst unter „noch nicht beurteilt"' },
      { routine: W, schritt: '1d', beleg: 'node werkzeuge/regelsammlung-wache.mjs', werkzeug: 'werkzeuge/regelsammlung-wache.mjs',
        wie: 'eine Zusammenfassungs-Folge ohne Karten und eine neue Grammatik-Notiz werden gemeldet' },
    ],
    eingaben: { routine: W, schritt: '1d', beleg: 'node werkzeuge/regeln-holen.mjs', werkzeug: 'werkzeuge/regeln-holen.mjs',
      wie: 'seine Notizen, der Papierkorb, eigene Regeln und Fassungen kommen aus dem Abgleich' },
    veralten: { routine: W, schritt: '1d', beleg: 'wiedervorlagen.json',
      wie: 'zurückgestellte Regeln werden gegen jede neue Folge gehalten' },
  },
  {
    /* Neu am 15.09.2026. Elias: „dass du das artefakt nochmals in kategorien
       unterteilst mit den aktuellen regeln die wir haben und dann kann ich
       entscheiden ob diese einzelne regel dazu gehört oder nicht."
       ⛔ EINE Frage je Regel, nicht zwei: Regeln-Bereich und Satzmodus zeigen
       dieselben 93, und auf den Karteikarten steht seit dem 26.08.2026 gar
       keine Grammatik mehr. */
    funktion: 'Regelkategorien-Seite (Artefakt)',
    /* ⚠️ KEINE App-Dateien: die Seite ist ein Artefakt für ihn, kein Teil der
       App. Standen sie hier, meldete der Prüfer zu Recht „lädt die App nicht
       mehr — Eintrag veraltet". */
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1d.3', beleg: 'node werkzeuge/regelkategorien-seite.mjs', werkzeug: 'werkzeuge/regelkategorien-seite.mjs',
      wie: 'jede neue Regel erscheint beim nächsten Bau in ihrer Kategorie — die Einteilung kommt aus SATZ_THEMEN, nicht aus einer zweiten Liste' },
    eingaben: { routine: W, schritt: "1d.3", beleg: "node werkzeuge/urteile-uebernehmen.mjs", werkzeug: 'werkzeuge/urteile-uebernehmen.mjs',
      wie: 'seine Entscheidungen kommen im Format DRIN/RAUS/AENDERN heraus, das dieses Werkzeug schon liest — deshalb kein zweites gebaut' },
    veralten: [
      { routine: W, schritt: '1d.3', beleg: 'werkzeuge/regelkategorien-seite.mjs',
        wie: 'die Seite trägt ihr Baudatum und wird bei jedem Lauf neu erzeugt; eine Regel, die aus SATZ_THEMEN fällt, landet sichtbar unter „Nicht zuordbar"' },
      /* ⭐ 26.10.2026: die Satzstellen zählen nur noch Sätze, die er im Satzmodus
         sieht. Elias: „Ja, korrigiere die Zählung auf der Seite „Regeln nach
         Kategorien", damit nur Sätze zählen, die ich schon sehen kann."
         Welche das sind, sagt die echte App mit seinem Stand (.stand-satzmodus.json);
         diese Messung veraltet mit jedem Lernschritt und jeder Datenänderung. */
      { routine: W, schritt: '1d.3', beleg: 'node werkzeuge/satzmodus-sichtbar.mjs', werkzeug: 'werkzeuge/satzmodus-sichtbar.mjs',
        wie: 'misst vor jedem Bau neu; ist eine Datei der App seit der Messung geändert, baut regelkategorien-seite.mjs nicht (Exit 1) — test-satzmodus-sichtbar.mjs' },
      /* ⭐ 11.10.2026: geteilt veröffentlicht wie die Regelprüfungs-Seite
         (werkzeuge/seite-teilen.mjs) — derselbe Prüfer bewacht beide. */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/alle-pruefer.mjs',
        wie: 'pruefe-netzfassung.mjs im Sammellauf: die Netzfassung der Kategorien-Seite ergibt zusammengesetzt genau die Seite, die die Seitenprüfer lesen' },
    ],
  },
  {
    /* Neu am 22.09.2026. Elias: „wir hatten ausgemacht das du das machen sollst
       bzw bewerten sollst und ich hatte dir noch gesagt das du auch meine
       unterlagen regelmässig gucken sollst und auch das in deine analyse mit
       einbeziehen sollst und auch die schlüssel bücher die wir haben usw."
       ⛔ Die Seite legte ihm bis dahin ALLE 95 Fundstellen vor. Jetzt bewerte
       ich jede einzeln gegen die Quellen; zu ihm kommen nur noch die, die ohne
       ihn nicht zu entscheiden sind. Gemessen: 95 → 7. */
    funktion: 'Regelkandidaten bewerten und freigeben (Artefakt)',
    /* ⚠️ KEINE App-Dateien: die Seite ist ein Artefakt für ihn, kein Teil der
       App — wie bei der Regelkategorien-Seite darüber. */
    dateien: [],
    bildschirme: [],
    neuerInhalt: [
      { routine: W, schritt: '1c.8b', beleg: 'node werkzeuge/kandidaten-bewerten.mjs', werkzeug: 'werkzeuge/kandidaten-bewerten.mjs',
        wie: 'jede neue Fundstelle aus kandidaten.mjs bekommt beim nächsten Lauf ihre Belege gesucht (Schlüssel 1 über die Vault-Notiz, Band 2+3, die vorhandenen Regeln) und wartet dann sichtbar auf MEIN Urteil' },
      { routine: W, schritt: '1c.8b', beleg: 'node werkzeuge/freigabe-artefakt.mjs', werkzeug: 'werkzeuge/freigabe-artefakt.mjs',
        wie: 'aus der Bewertung wird die Seite gebaut — nur regel, abweichung und unbelegt landen als Entscheidung darauf' },
    ],
    eingaben: { routine: W, schritt: '1c.8b', beleg: 'artefakte/freigabe.html',
      wie: 'seine Antworten kommen als Textblock aus der Seite (Kennung plus JA/NEIN/SPAETER bzw. SCHLUESSEL/LEHRER) und werden von Hand in grammar-data.js eingetragen — jede neue Regel braucht sein Ja' },
    veralten: [
      { routine: W, schritt: '1c.8b', beleg: 'node werkzeuge/kandidaten-bewerten.mjs', werkzeug: 'werkzeuge/kandidaten-bewerten.mjs',
        wie: 'Exitcode 1, sobald ein Kandidat ohne Urteil, ohne Begründung, ohne Fundstelle oder (bei einer Frage an ihn) ohne Frage dasteht — mein Rückstand wird dadurch sichtbar statt zu seiner Arbeit zu werden' },
      /* ⛔ Der teuerste Fehlerfall dieses Werkzeugs ist kein Absturz, sondern
         eine LEERE Quelle: fehlt die Schlüssel-Textebene oder die Vault-Notiz,
         wären alle Treffer null und jeder Kandidat sähe „nicht belegt" aus.
         Genau so landet einer fälschlich bei Elias. Deshalb prüft der Lauf
         beide Quellen und wird rot, wenn eine fehlt.
         [[leere_liste_ist_keine_messung]] */
      { routine: W, schritt: '1c.8b', beleg: 'node werkzeuge/kandidaten-bewerten.mjs --stoertest', werkzeug: 'werkzeuge/kandidaten-bewerten.mjs',
        wie: 'der Störtest ignoriert die Urteile und muss rot werden — er belegt, dass der Lauf überhaupt messen kann' },
    ],
  },
  {
    /* Neu am 17.09.2026. Elias am 16.09.2026, 19:11:57: „ja mein gedächtnis soll
       immer auf dem aktuellsten stand sein mit allem". Keine App-Datei — ein
       Werkzeug, das den Inhalt der App als Notizen in seinen Vault schreibt. */
    funktion: 'Gedächtnis-Spiegel (Vault-Notizen)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/veroeffentlichen.mjs',
      wie: 'veroeffentlichen.mjs ruft gedaechtnis-spiegel.mjs nach jedem Upload auf — jede ausgelieferte Regel, Karte, jeder Satz steht danach im Vault' },
    eingaben: { nein: 'Elias trägt dort nichts ein: die Notizen sind erzeugt und tragen den Hinweis, dass Handänderungen überschrieben werden.' },
    veralten: [
      { routine: W, schritt: '1b.6', beleg: 'Gedächtnis-Spiegel NICHT nachgezogen',
        wie: 'scheitert der Spiegel, meldet veroeffentlichen.mjs das laut und die Wartung schreibt es in den Bericht; test-gedaechtnis-spiegel.mjs (alle-pruefer) prüft Vollständigkeit und --pruefen' },
      /* ⛔ Neu am 22.09.2026. Elias auf die Frage, wohin neue Einträge gehören:
         „oben, räume demtentsprechend um". Was veraltet, ist hier nicht der
         Inhalt, sondern die REIHENFOLGE: wird einmal unten angehängt, hat die
         Notiz wieder einen absteigenden Kopf und einen aufsteigenden Rumpf —
         genau der Zustand, den das Umräumen an diesem Tag behoben hat (16
         Brüche in Vokabeltrainer-Arabisch.md). */
      { routine: W, schritt: '1b.6', beleg: 'node werkzeuge/notiz-umraeumen.mjs', werkzeug: 'werkzeuge/notiz-umraeumen.mjs',
        wie: 'im Sammellauf: Exit 1, sobald in einer Projektnotiz ein älterer Abschnitt vor einem neueren steht — mit --schreiben räumt dasselbe Werkzeug um, nach fünf Gegenproben' },
    ],
  },
  {
    funktion: 'Iʿrāb-Erklärer',
    dateien: ['js/irab.js'],
    bildschirme: [],
    neuerInhalt: { routine: W, schritt: '6', beleg: 'node pruefe-saetze.js',
      wie: 'jeder neue Beispielsatz wird gegen die Iʿrāb-Analyse gehalten' },
    eingaben: { nein: 'Der Erklärer rechnet aus vorhandenen Sätzen und Regeln; er nimmt keine Eingaben von Elias entgegen.' },
    veralten: { nein: 'Er speichert nichts — jede Erklärung entsteht beim Antippen neu.' },
  },
  /* 19.09.2026 (v535), innerhalb von js/quran-audio.js und deshalb von Hand
     hier: die Rezitation hält jetzt durch, wenn der Bildschirm aus ist. Elias:
     „wenn ich einen rezitator spielen lasse, dass er immer wieder aufhört und
     nicht durch spricht … Vorallem wenn ich meinen Bildschirm aus mache".
     Vier Dinge: ein Verswechsel schaltet die stille Schleife nicht mehr ab, ein
     kaputt vorgeladenes Element wird erkannt, eine Wache holt nach 6 s
     Stillstand denselben Vers an derselben Stelle nach, und die Neuversuche
     reichen jetzt zehn Minuten weit (dazu `online`). Kein neuer Pflegebedarf:
     kein neuer Inhalt, kein neuer Speicherschlüssel, nichts, was veraltet —
     alles hängt am Ton von quran.com, der schon geprüft wird.
     Bewacht von werkzeuge/pruefe-zweipuffer.mjs (Verswechsel, kaputter Vorrat,
     Stillstands-Wache, je mit Störtest) und test-quran-vorladen.mjs.
     ⚠️ Offen und ehrlich: bei AUSGESCHALTETEM Bildschirm ist nichts davon
     gemessen — hier läuft kein Ton, und der Pane darf keinen machen. Das zeigt
     erst sein Handy; der Punkt steht in der To-Do. */
  {
    funktion: 'Quran-Leser und Quranbezug der Vokabeln',
    dateien: ['js/quran.js', 'js/quran-audio.js', 'js/quran-markierung.js', 'js/quran-farben.js', 'surah-data.js', 'quran-seiten.js', 'quran-verszeichen.js', 'quran-text.js'],
    bildschirme: ['screen-quran', 'screen-quranfull'],
    neuerInhalt: { routine: W, schritt: '6', beleg: 'node pruefe-quran.js',
      wie: 'Quranbezüge neuer Vokabeln werden gegen den Qurantext gehalten' },
    /* 22.09.2026: vt_tajweed ist jetzt eine Eingabe, die verarbeitet wird —
       Elias: „nach einem monat kann sie automatisch verschwinden aber du
       solltest trotzdem aufzeichnen welche ich markiert habe". Die App blendet
       nach 30 Tagen aus (TJ_SICHTBAR_MS), das Archiv behält. Der Rest bleibt,
       wie er war: Lesezeichen, Lesestand und Audio-Einstellungen sind Zustand
       seines Geräts; vt_hifz führt pruefe-kreislaeufe.mjs als ausgewertet über
       data/auswendig.json; vt_suraGelesen wertet die App selbst aus (Ringe). */
    eingaben: { routine: W, schritt: '1c.1b', beleg: 'node werkzeuge/tajweed-markierungen.mjs', werkzeug: 'werkzeuge/tajweed-markierungen.mjs',
      wie: 'seine Tajweed-Markierungen (vt_tajweed) wandern aus dem Abgleich in data/tajweed-archiv.json, das nur wächst — auch ausgeblendete bleiben dort' },
    /* 18.12.2026: Tajweed-Farben (js/quran-farben.js, Schalter quranTajweed). Kein neuer Inhalt, keine Eingabe.
       Veralten kann die Datei nur, wenn der Korantrainer eine Regel ändert: das meldet der Sammellauf mit
       `quran-farben-bauen.mjs --pruefen`, gebaut wird dann mit demselben Werkzeug ohne Schalter. */
    /* 09.11.2026: die Übersicht der markierten Stellen (Knopf „Markierte Stellen" in der
       Surenliste, Fenster tjUebersicht; js/quran-markierung.js, tajweedUebersicht…). Elias:
       „Ja, Seite bauen". Kein neuer Inhalt und keine neue Eingabe: sie LIEST vt_tajweed, das
       schon über 1c.1b verarbeitet wird, und blendet nach derselben Monatsregel aus wie der
       Leser. Veralten kann nichts. Bewacht von werkzeuge/pruefe-tajweed-uebersicht.mjs. */
    /* 19.10.2026 (v687): das Hamza im Lam-Alif wie bei quran.com. Elias: „ich
       möchte, dass diese Hamza im lam alif nicht so darsteht wie sie aktuell in
       der app ist sondern so wie bei quran.com. das soll bei jedem hamza in der
       position gelten". Der Leser zeigt vor Alif + Hamza + Madda das Sukun als
       U+06E1 statt U+0652 (quranSchriftbild() in js/quran.js; seit v692 entfallen, der Text von quran.com trägt U+06E1 selbst) — nur in der
       Anzeige, quran-text.js bleibt. Kein neuer Inhalt, keine Eingabe, nichts,
       das veraltet: die Regel gilt für jede Stelle des Textes, keine Liste.
       Wird quran-text.js je neu erzeugt, zählt test-hamza-lamalif.mjs (in
       alle-pruefer.mjs) die Stellen am neuen Text nach. */
    /* 16.09.2026 abends (v505): eine heute als auswendig abgehakte Sure zählt
       heute nicht als Wiederholung (sie hatte az-Zalzala vom Ring verdrängt).
       Liest nur HIFZ_ZEIT, das es schon gab; neu ist lerntagVon() in js/kern.js.
       Kein neuer Pflegebedarf — test-surenringe.mjs spielt den Tag nach. */
    /* 17.09.2026 (v526): JEDER Favorit außer al-Mulk ist ein eigener Ring
       „Neu lernen", auch wenn er als auswendig abgehakt ist — weg erst mit dem
       Stern (Elias: „erst wenn ich sie von den favouriten löse dann kann sie
       tatsächlich weg"). Favoriten stehen dafür nicht in der Wiederholungsrunde.
       Liest nur QURAN_FAV und HIFZ, die es schon gab; kein neuer Schlüssel.
       Kein neuer Pflegebedarf — test-surenringe.mjs spielt seinen Stand vom
       17.09. nach, mit zwei Gegenproben. */
    /* ⭐⭐ WANN EINE SURE ALS GELESEN ZÄHLT (16.09.2026) — die Stelle, an der
       diese Funktion schon einmal still ausgefallen ist.

       Elias: „auf meinem tablet hab ich zalzala gelesen die heutige aufgabe
       und dann bin ich raus gegangen und es wurde einfach nicht gezählt."
       Gezählt wurde am Beobachter des Lesestands, und der schneidet unten
       60 % ab — eine kurze Sure, die ganz auf den Schirm passt, wurde NIE
       gezählt. Seitdem: eigener Beobachter ohne Beschnitt für den letzten
       Vers PLUS eine Mindestzeit. Die war zuerst eine feste Minute („mindesten
       so 1-2 min in der sure") und hängt seit demselben Abend an der
       Wortzahl der Sure — Elias: „nicht überall das selbe maß", und für
       al-Mulk (eigener täglicher Ring) sicher nicht dieselbe Zeit wie für
       al-Ikhlāṣ. Halbe Sekunde je Wort, mindestens 8 s; bei allen 13
       gemessenen Suren höchstens ⅔ eines geübten Rezitators („kürze es
       ungefähr um 1/3"). Nachgerechnet mit echtem Korantext in
       test-lesezaehlung.mjs. Kein Pflegebedarf: die Wortzahl kommt aus dem
       Korantext selbst, nicht aus einer Liste.

       ⚠️ Beides hängt an Bildschirmgeometrie und lässt sich hier nicht
       vollständig prüfen — deshalb steht darunter ein Haken von Hand
       („Heute gelesen — abhaken") am Ende jeder Sure der Wiederholungsrunde.
       Bewacht von werkzeuge/pruefe-lesezaehlung.mjs (mit Störtest). */
    /* ⭐⭐ 17.09.2026 (v527): DERSELBE HAKEN GEHT JETZT IN BEIDE RICHTUNGEN.
       Elias: „dass ich in die sure nach unten gehen kann und das heute gelesen
       antippen kann damit es nicht mehr als gelesen gilt und auch der ring
       dann wieder nicht voll ist". Ein zweites Tippen nimmt ihn zurück, der
       Ring ist wieder offen, und die Automatik trägt ihn in derselben Lesung
       nicht erneut ein.

       ⛔ EIN NEUER SCHLÜSSEL, und er hat Pflegebedarf an drei Stellen:
       `vt_suraGelesenZeit` (js/quran.js) merkt je Sure den Zeitpunkt des
       letzten Handgriffs. Ohne ihn hätte der Geräteabgleich jede Rücknahme
       zurückgeholt — er entschied je Sure nach dem jüngeren DATUM, und eine
       Rücknahme ist ein fehlender Eintrag ohne Datum. Eingetragen ist er
       deshalb in js/sync.js (eigener Zweig: der spätere Handgriff gewinnt),
       in der Sicherung (js/einstellungen.js) und in pruefe-kreislaeufe.mjs.
       Gemessen von test-sync.mjs (drei Fälle samt Gegenprobe),
       test-lesezaehlung.mjs (die Automatik zählt nach der Rücknahme nicht
       nach) und test-surenringe.mjs (der Ring wird wieder leer).
       ⚠️ Der Schlüssel wächst nie über 114 Einträge — einer je Sure. */
    /* ⭐ 18.09.2026 (v529): EINE ZUFÄLLIGE SURE DES TAGES, Ring „Zufällig".
       Elias, unterwegs in seine Google-Aufgaben: „Random sura die ich nicht
       auswendig kann als Ring machen Claude", im Chat: „als tagesziel so zu
       sagen, einfach auf dem startbildschirm". Gezogen aus allem ohne Haken
       „auswendig", ohne Favoriten, ohne al-Fātiḥa und al-Mulk; das Los hängt am
       Datum — den ganzen Tag und auf jedem Gerät dieselbe Sure.
       Kein neuer Schlüssel, kein neuer Inhalt: die Auswahl rechnet aus vt_hifz
       und vt_quranFav, gelesen wird über vt_suraGelesen wie bei allen Ringen.
       ⛔ Pflege an EINER Stelle: der neue Bereich `zufall` des stillen
       Zielverlaufs steht in ZIELVERLAUF_ABGELEITET (js/sync.js); test-sync.mjs
       prüft seit heute, dass JEDER Surenring dort steht (Störtest: ohne ihn
       2 rot). Veralten kann nichts — hakt er Suren ab, rechnet die Auswahl am
       nächsten Lerntag von selbst. Bewacht von test-surenringe.mjs, Abschnitt 9. */
    /* ⭐ 18.09.2026 abends (v530): STATT EINER SURE EINE SEITE. Elias: „gib mir
       immer nur eine ganze seite zum lesen und du sollst die seite auch vor
       geben also einfach irgendeine seite aus dem koran. wenn ich auf link
       drücke soll es mich direkt dahinbringen". Auch Seiten über eine
       Surengrenze („warum so wenig?" auf 550); ohne die acht, die er mit „mach
       mit ausnahme von denen" ausgenommen hat (ZUFALL_AUSGENOMMEN in
       js/quran.js — eine Liste, KEIN Haken: „nein mach das nicht").
       Kein neuer Schlüssel: gelesen steht in vt_suraGelesen unter „seite:N",
       Zurücknehmen in vt_suraGelesenZeit — Abgleich, Sicherung und Rücknahme
       gehen dadurch ohne Änderung mit. ⚠️ Beide wachsen damit über 114
       Einträge hinaus, aber nie über 604 + 114 — eine Zeile je Seite und je
       Sure, jeweils nur das letzte Datum. Veralten kann nichts: die Seiten-
       grenzen stehen in quran-seiten.js, und hakt er eine Sure ab, rechnet
       die Auswahl ab dem nächsten Lerntag ohne sie. Bewacht von
       test-surenringe.mjs (Abschnitt 9: 591 Seiten, fünf Gegenproben) und
       test-lesezaehlung.mjs (Abschnitt 9: gezählt in der Sure, in der die
       Seite endet; Gegenprobe mit der alten Regel: 4 rot). */
    /* ⭐ 18.09.2026 abends (v531): DIE TAGESSEITE WIEDERHOLT SICH ERST, WENN
       ALLE GELESEN SIND. Meine Frage: „Soll die tägliche Seite sich erst
       wiederholen, wenn alle 591 einmal dran waren?" — Elias: „ja klingt gut".
       Kein neuer Schlüssel: die Runde steht in den „seite:N"-Einträgen von
       vt_suraGelesen (Tag der letzten Lesung). ⛔ Diese Einträge sind damit
       das Gedächtnis der Runde — kein Werkzeug und keine Routine darf sie
       aufräumen oder kürzen, sonst kommen gelesene Seiten zu früh wieder.
       Veralten kann nichts: sind alle gelesen, kommt von selbst die am
       längsten nicht gelesene. Bewacht von test-surenringe.mjs (Abschnitt 9:
       591 Tage lesen → jede Seite genau einmal; drei Gegenproben). */
    /* ⭐ quran-verszeichen.js kam am 15.09.2026 für den Juz-Ring dazu: 6236
       Zahlen, die Zeichen je Vers ohne Taschkīl. Erzeugt von
       werkzeuge/verszeichen-bauen.mjs aus quran-text.js.
       ⚠️ Sie veraltet nur, wenn sich der Qurantext ändert — und der ändert
       sich nicht. Deshalb kein Routineschritt: eine Wartung, die nie etwas zu
       tun hat, ist eine, die niemand mehr liest. Das Werkzeug bricht ab, wenn
       ein Vers ohne Text bleibt, und das ist der einzige Fall, der zählt. */
    /* ⭐ 19.10.2026 (v692): quran-text.js ist der Text von quran.com, Zeichen für
       Zeichen. Elias: „stelle sicher das sie gleich sind damit keine fehler da
       sind“. Gebaut von werkzeuge/korantext-bauen.mjs (Feld text_qpc_hafs, das
       Deutsch bleibt), Hilfen in werkzeuge/korantext-lib.mjs (zuStandard() für
       Karten und Vergleiche), bewacht von test-korantext.mjs in alle-pruefer.mjs
       (Fingerabdruck je Sure in werkzeuge/korantext-fingerabdruck.json, jedes Zeichen
       in der Muṣḥaf-Schrift, kein abgetrenntes Alif, Wortzählung wie quran.com).
       Neuer Inhalt: keiner. Eingaben: keine. Veralten: nur, wenn quran.com selbst
       ein Zeichen ändert — das zeigt node werkzeuge/korantext-bauen.mjs --pruefen
       (mit Netz; am 19.10.2026: 6236 von 6236 gleich; hier stand bis v712 statt des
       Befehls seine Ausgabe — durch die Shell geschrieben, der Befehl in Backticks
       war ausgeführt worden). ⭐ Seit 24.10.2026 (v713) kommen die PAUSENZEICHEN aus
       text_uthmani (= quran.com „V1", in der Elias liest; Elias: „und diese zeichen
       (alle) müssen auch identisch sein weil jeder eine andere bedetuung hat"),
       gemischt mit quranPausenV1() aus js/quran.js. ⭐⭐ Seit 22.11.2026 ist der Text
       der des KÖNIG-FAHD-KOMPLEXES, unverändert, auch die Pausenzeichen (Elias: „dann
       nimm fahd", „nimm fahd für all meine apps und stelle sicher das meine markierungen
       auf den neuen text übernommen werden"). Quelle data-ersatz/quellen/kfgqpc/
       hafsData_v18.json; --pruefen vergleicht mit dieser Datei (ohne Netz),
       --gegen-qurancom prüft, ob der Rückfall des Lesers (text_qpc_hafs) noch derselbe
       Text ist (22.11.2026: 6236 von 6236), K8 bewacht die Pausenzeichen. MEINE Entscheidung: kein
       Routineschritt dafür — der Text des King-Fahd-Komplexes ist festgelegt, und
       ein Schritt, der nie etwas findet, wird nicht gelesen (dieselbe Überlegung wie
       beim Verszeichen darüber). Wird der Text neu gebaut: danach
       verszeichen-bauen.mjs, koran-haeufig-bauen.mjs --pruefen und alle-pruefer. */
    veralten: { nein: 'Qurantext, Suren und Seitengrenzen ändern sich nicht (der Qurantext ist seit 22.11.2026 der des König-Fahd-Komplexes, Datei fest im Ordner; korantext-bauen.mjs --gegen-qurancom zeigt, ob der Rückfall von quran.com je abweicht). quran-frequency-data.js wird aus dem Quran-Korpus berechnet (baue-quran-frequenz.mjs), quran-verszeichen.js aus dem Qurantext (verszeichen-bauen.mjs) — beide nur neu zu erzeugen, wenn sich ihre Quelle ändert; neue Wurzeln brächte nur ein neues Lehrwerk.' },
  },
  {
    /* ⭐ 08.11.2026 — ALLTAGSSÄTZE IM HÖRMODUS. Elias: „der Hörmodus soll jetzt auch kleinere
       einfache sätze machen die vorallem im alltag gebrauchbar sind", „Nur bekannte Wörter",
       „jedes zweiter mal sätze", „primär alltagssätze … aber auch allgemeine sätze sind okay".
       Die Auswahl steht in js/hoeren.js (Block HOERSAETZE), die Sätze in hoersaetze-data.js. */
    funktion: 'Hörsätze',
    dateien: ['hoersaetze-data.js'],
    bildschirme: [],
    neuerInhalt: { sitzung: 'Neue Sätze schreibe ich auf sein Wort in einer Sitzung, aus den Wörtern, die er schon gesehen hat. Ohne neue Sätze wächst der Vorrat trotzdem: ein Satz wird von selbst frei, sobald er alle seine Wörter gesehen hat.',
      werkzeug: 'werkzeuge/pruefe-hoersaetze.mjs' },
    eingaben: { nein: 'Er wählt nur Antworten; ein Satz hat keine Karte, keinen „Kenne ich schon"-Knopf und keine Quote je Wort.' },
    veralten: { nein: 'Ein richtiger Satz bleibt richtig. Dass jedes Wort des Satzes in seiner Wortliste steht, misst pruefe-hoersaetze.mjs im Sammellauf, die Fallendungen pruefe-saetze.js (eigene Quelle).' },
  },
  {
    funktion: 'Namen Allahs',
    dateien: ['namen-allahs-data.js'],
    bildschirme: [],
    neuerInhalt: { nein: 'Abgeschlossene Liste: 99 Namen nach Ibn ʿUthaymīn (Elias, 08.11.2026: „insgesamt sollten es 99 sein"). Aus der bekannten Liste kommt nur dazu, was selbst im Koran oder in einem sicheren Hadith steht — ein einmaliger Schritt in einer Sitzung, kein laufender Zufluss. Erzeugt von werkzeuge/namen-allahs-bauen.mjs.' },
    eingaben: { nein: 'Er lernt die Karten wie jede andere; Box und Bewertung trägt der allgemeine Lernstand, nichts Eigenes dieser Gruppe.' },
    veralten: { nein: 'Ein Name und sein Beleg veralten nicht. Dass jeder Koran-Name in seinem Vers mit denselben Vokalen steht und jede genannte Dua ihn enthält, misst werkzeuge/pruefe-namen-allahs.mjs; dass die Datendatei zur Liste passt, namen-allahs-bauen.mjs --pruefen — beide im Sammellauf.' },
  },
  {
    /* 09.11.2026, Elias zum Blatt seines Lehrers: „beides und fehlende wörter ergänzen falls
       vorhanden" (beides = Regeln und die Aufgaben als Übung). */
    funktion: 'Lehrerblatt',
    dateien: ['lehrerblatt-data.js', 'js/lehrerblatt.js'],
    bildschirme: ['screen-lehrerblatt'],
    neuerInhalt: { sitzung: 'Ein neues Blatt seines Lehrers bringt er selbst (zuletzt über Telegram); eingetragen wird es in einer Sitzung, die Fragen im Wortlaut des Blatts. Kein laufender Zufluss.',
      werkzeug: 'werkzeuge/pruefe-lehrerblatt.mjs' },
    eingaben: { nein: 'Er tippt nur „Lösung zeigen" und Regelknöpfe; nichts wird gespeichert.' },
    veralten: { nein: 'Die Musterlösungen hängen an seinen Karten und Regeln: dass jede verlinkte Regel noch existiert, jedes Wort im Bestand steht und jeder Satz kasusrein bleibt, misst werkzeuge/pruefe-lehrerblatt.mjs im Sammellauf.' },
  },
  {
    /* 09.11.2026, Elias am 08.11.: „ich finde geschichten mit lücken ganz interessant", dann
       „Im Satzmodus (A)". Teil von js/saetze.js, kein eigener Bildschirm. */
    funktion: 'Geschichten mit Lücken (Satzmodus, Übung 21)',
    /* 09.11.2026: dazu die Lektionstexte aus Madina 1 (Elias: „ja" zu echten Lesetexten). */
    dateien: ['lesetexte-data.js'],
    bildschirme: [],
    neuerInhalt: { sitzung: 'Die Geschichten sind die mb1- und Bayna-Yadayk-Sätze aus lehrbuch-saetze.js je Lektion; ein neu freigeschaltetes Kapitel ist ohne Zutun dabei. Die Lektionstexte in lesetexte-data.js (Madina 1, Stand: Lektion 1–15; Bayna Yadayk 1, Stand: die Dialoge der Einheiten 1–4 — jeweils alle freigeschalteten) werden in einer Sitzung Seite für Seite vom Buchbild abgeschrieben, nicht automatisch — das PDF hat keine arabische Textebene. Kommt ein neues Kapitel frei, gehört sein Lektionstext in einer Sitzung dazu.',
      werkzeug: 'werkzeuge/pruefe-geschichten.mjs' },
    eingaben: { nein: 'Er tippt Auswahlknöpfe oder ein Wort; gespeichert wird nur die gewählte Geschichte in SETTINGS.satzThema, das schon gepflegt wird.' },
    veralten: { nein: 'Ob jede Geschichte aus Buchsätzen mit Seite besteht, jede Auswahl nur Wörter derselben Lektion zeigt und die Lücke jedes Vorkommen verdeckt, misst werkzeuge/pruefe-geschichten.mjs im Sammellauf.' },
  },
  {
    funktion: 'Hörverstehen',
    dateien: ['js/hoeren.js'],
    bildschirme: ['screen-hoeren'],
    neuerInhalt: { nein: 'Der Vorrat sind seine gelernten Wörter; ein neu gelerntes Wort ist ohne Zutun dabei, die Ablenker sucht die App selbst.' },
    eingaben: { nein: 'Er wählt nur Antworten; der Tageszähler vt_hoerTag und die Liste vt_hoerGefragt (heute schon Gefragtes) sind reiner App-Zustand.' },
    veralten: { nein: 'Nichts Gespeichertes; ob fünf Antworten und die Ähnlichkeit wirken, misst pruefe-hoerablenker.mjs im Sammellauf; '
      + 'dass der Lautsprecher nach der Antwort dasselbe Wort spielt (Elias, 24.09.2026), pruefe-hoer-ton.mjs.' },
  },
  {
    /* ⭐ 23./24.09.2026 — DIE KAPITELLISTE ZEIGT JEDES BUCH, DAS ER LERNT.
       Elias: „die vokabeln gehen nur bis medina 24, ich bin aber bayna yadayk"
       und „am besten sobald ich neues buch freischalte soll neues buch kommen und
       alle kapteln gezeigt werden da". renderChapterCats() und openWordList() in
       js/kategorien.js — INNERHALB bestehender Dateien, also von Hand hier.
       Seit v585 live (mitgenommen von der Routine „neue Kapitel"), committet 00:32. */
    funktion: 'Kapitelliste je Buch',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Abgeleitet aus seiner Buchauswahl (aktiveBuecher) und den geladenen Kapiteln: ein neu gewähltes Buch steht ohne Zutun mit allen Kapiteln da.' },
    eingaben: { nein: 'Er wählt Bücher und Kapitel wie bisher; die Liste zeigt nur.' },
    /* Seit 24.09.2026 eingelöst: sein „irgendwer soll auch gucken ob das meine
       kapitel hier auch aktuell sind und auch bücher". Die Seite selbst misst
       pruefe-vokabeln-seite.mjs (Sammellauf, 4 Störtests); ob Bücher und Kapitel
       mit seinem Stand übereinstimmen, misst pruefe-buecher-aktuell.mjs direkt
       nach vorrat.mjs --stand — dabei fiel „aby-1" (Bayna Yadayk 1) auf, das
       arabicroots so nennt und vorrat.mjs bis dahin still verwarf. */
    veralten: { routine: W, schritt: '1c.1', beleg: 'node werkzeuge/pruefe-buecher-aktuell.mjs', werkzeug: 'werkzeuge/pruefe-buecher-aktuell.mjs',
      wie: 'arabicroots, seine Auswahl, FREIGESCHALTET und die Buchdateien gegeneinander — Befund in den Bericht, eine Frage an ihn nur, wo seine Auswahl entscheidet (Warteseite)' },
  },
  {
    /* 24.11.2026, aus Talib e286fd6: die Seite hinter dem Eintrag „Üben“ in der Leiste unten.
       Elias: „startbildschirm, hören, hot bar, statistik und übung sollst du übernehmen“. */
    funktion: 'Seite „Üben“ (Leiste unten)',
    dateien: [],
    bildschirme: ['screen-ueben'],
    neuerInhalt: { nein: 'Vier feste Karten (Hören, Wurzeln, Quiz, Sätze), die auf vorhandene Übungen führen; deren Inhalt pflegen ihre eigenen Einträge.' },
    eingaben: { nein: 'Er wählt nur eine Karte; nichts wird gespeichert.' },
    veralten: { nein: 'Nichts Gespeichertes; dass Leiste, Karten und navMap zusammenpassen, bewacht test-ueben.mjs im Sammellauf und validate.js (7c).' },
  },
  {
    /* 24.12.2026, Elias, zu 7,6 Sekunden beim Öffnen des Satzmodus in Talib: „geht es noch schneller?“ */
    funktion: 'Satzübungen im Hintergrund vorbauen (uebungenVorbauPlanen in js/uebung.js)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { nein: 'Gebaut werden dieselben Aufgaben wie beim Öffnen des Satzmodus; neue Sätze, Wörter und Regeln sind ohne Zutun dabei.' },
    eingaben: { nein: 'Er trägt nichts ein, gespeichert wird nichts.' },
    veralten: { nein: 'Ein veralteter Vorbau wird beim Öffnen am Stand der Karten, Wörter und Regeln erkannt (uebungenStand) und neu gebaut; das misst werkzeuge/pruefe-vorbauen.mjs im Sammellauf. Gleich nach dem Start entsteht zuerst eine Probe (uebungenProbe), der Rest kommt nach: werkzeuge/pruefe-satz-probe.mjs.' },
  },
  {
    /* 21.12.2026, Elias: „wir können eigentlich auch in all meinen apps so quiz hinzufügen“. */
    funktion: 'Übung „Quiz“',
    dateien: ['js/quiz.js'],
    bildschirme: ['screen-quiz'],
    neuerInhalt: { nein: 'Fragen entstehen aus den gesehenen Karten und den Aufgaben des Satzmodus; ein neues Wort oder ein neuer Satz ist ohne Zutun dabei. Neue Karten mit fast gleicher Bedeutung, die sich kein deutsches Wort teilen, kommen in einer Sitzung von Hand in QUIZ_NAH.' },
    eingaben: { nein: 'Er wählt nur Antworten; vt_quizTag (heute fertige Quiz) ist reiner App-Zustand.' },
    veralten: { nein: 'Nichts Erzeugtes; dass nur eine Antwort passt, Falsches wiederkommt und die Boxen unberührt bleiben, misst werkzeuge/pruefe-quiz.mjs im Sammellauf.' },
  },
  {
    /* 24.12.2026, aus Talib. Elias: „dann mach das alles“, „das mit den regeln kannst du auch in all meine apps machen“. */
    funktion: 'Regeln auffrischen',
    dateien: ['js/auffrischen.js'],
    bildschirme: ['screen-auffrischen'],
    neuerInhalt: { nein: 'Die Fragen entstehen aus den markierten Sätzen und den Aufgaben des Satzmodus; eine neue Regel ist dabei, sobald sie an einem Satz markiert ist. Eine Regel ohne Frage wird nicht vorgemerkt.' },
    eingaben: { nein: 'Er wählt nur Antworten; wann eine Regel wieder dran ist (af, afAm in vt_regelStand), ist reiner App-Zustand und wird beim Geräteabgleich behalten.' },
    veralten: { nein: 'Nichts Erzeugtes; Abstände, Ende, Abgleich und verschiedene Antworten misst test-woche-auffrischen.mjs im Sammellauf.' },
  },
  {
    /* 24.11.2026, aus Talib d26eeba: die Seite nach jeder Lernrunde. */
    funktion: 'Seite „Runde geschafft“',
    dateien: ['js/abschluss.js'],
    bildschirme: ['screen-fertig'],
    neuerInhalt: { nein: 'Die Seite zeigt nur Zahlen der gerade beendeten Runde; es gibt keinen Vorrat, der wächst.' },
    eingaben: { nein: 'Sie schreibt nichts. „gewusst“ steht nur in der laufenden Runde (SESSION und die gesicherte offene Runde) und verfällt mit ihr.' },
    veralten: { nein: 'Nichts Gespeichertes; Verhalten und Rechnung bewacht test-abschluss.mjs im Sammellauf.' },
  },
  {
    funktion: 'Wurzelmodus',
    dateien: ['js/wurzel.js'],
    bildschirme: ['screen-wurzeln'],
    neuerInhalt: { nein: 'Wortfamilien entstehen aus den vorhandenen Vokabeln und ihren Wurzeln; neue Wörter ordnet die App selbst zu.' },
    eingaben: { nein: 'Keine Eingaben, die außerhalb der App gebraucht werden.' },
    veralten: { nein: 'Nichts Erzeugtes, das gespeichert wird.' },
  },
  {
    funktion: 'Startseite, Statistik, Feiern und Zeitmessung',
    dateien: ['js/start.js', 'js/statistik.js', 'js/feier.js', 'js/zeitmessung.js'],
    bildschirme: ['screen-home', 'screen-statistik'],
    neuerInhalt: { nein: 'Sie zeigen seine eigenen Übungsdaten; neuer Inhalt entsteht durch sein Üben, nicht durch Nachtragen.' },
    eingaben: { nein: 'Die stille Zeitmessung ist bewusst nur auf Abruf (zeitBericht()) — Elias: „am besten mir nicht sagen aber wenn ich es bei dir wissen will".' },
    veralten: { nein: 'Alles wird beim Öffnen aus seinem aktuellen Stand berechnet.' },
  },
  {
    funktion: 'Einstellungen und Geräteabgleich',
    dateien: ['js/einstellungen.js', 'js/sync.js'],
    bildschirme: ['screen-settings'],
    neuerInhalt: { nein: 'Technik ohne eigenen Lerninhalt.' },
    eingaben: { nein: 'Einstellungen wirken in der App selbst; das KV-Kontingent misst die Diagnosekarte auf seinem Gerät (vt_syncPuts).' },
    veralten: { nein: 'Nichts Erzeugtes; wie neue Speicherschlüssel ausgewertet werden, prüft pruefe-kreislaeufe.mjs.' },
  },
  {
    /* 15.11.2026, Elias: „ich möchte im prinzip die grammatik regeln als übersicht haben bzw die
       jeweiligen lektionen der kapteln … so wie auch bei der russich app", dann „fang an". */
    funktion: 'Kapitel im Überblick und Thementafeln (Bereich Regeln)',
    dateien: ['uebersichten-data.js', 'js/uebersicht.js'],
    bildschirme: [],
    neuerInhalt: { sitzung: 'Die Regeln eines Kapitels erscheinen von selbst (gelesen aus grammar-data.js). Kommt ein neues Kapitel dazu oder bekommt Kapitel 11 seine erste Regel, schreibt eine Sitzung den Kapiteltext (worum, Beispiel, achten) in uebersichten-data.js; jedes arabische Wort muss dabei in seinen Regeln oder Buchsätzen belegt sein.', werkzeug: 'werkzeuge/pruefe-uebersichten.mjs' },
    eingaben: { nein: 'Nur zum Nachschlagen: keine Eingabe, kein Lernstand, nichts wird gespeichert (pruefe-uebersichten.mjs, U4).' },
    veralten: { nein: 'Die Regel-Listen werden beim Öffnen aus grammar-data.js berechnet; eine gelöschte Regel fällt U2 des Prüfers auf.' },
  },
  {
    funktion: 'Satzmodus Übung 19 „Mehrzahl von Dingen" und die unsichtbare Einordnung Mensch/Ding (js/uebung.js)',
    dateien: [],
    bildschirme: [],
    neuerInhalt: { sitzung: 'Jede neue Karte mit Mehrzahl muss in UEB_MENSCH_IDS oder UEB_DING_IDS (js/uebung.js) eingetragen werden — Wesen mit Verstand (Menschen, Engel, Dschinn; Elias 15.11.2026) zu den Menschen, alles andere (auch Tiere) zu den Dingen. Bis dahin kommt sie in der Übung nicht dran, und pruefe-mensch-ding.mjs (M1) ist rot. Die Aufgaben selbst entstehen von selbst aus seinen gelernten Karten.', werkzeug: 'werkzeuge/pruefe-mensch-ding.mjs' },
    eingaben: { nein: 'Seine Antworten laufen über den gewöhnlichen Satzmodus (Quote, Zeiten); nichts Eigenes wird gespeichert.' },
    veralten: { nein: 'Die Einordnung ist an die Karten-id gebunden; eine gelöschte Karte meldet M2 des Prüfers.' },
  },
  {
    funktion: 'Grundgerüst der App',
    dateien: ['js/kern.js', 'js/darstellung.js', 'js/navigation.js', 'js/init.js', 'js/sprachausgabe.js'],
    bildschirme: [],
    neuerInhalt: { nein: 'App-Logik ohne eigenen Inhalt: Speicher, Darstellung, Navigation, Start und Sprachausgabe.' },
    eingaben: { nein: 'Nimmt selbst keine Eingaben entgegen, die jemand weiterverarbeiten müsste.' },
    veralten: { nein: 'Erzeugt nichts, das gespeichert wird und alt werden kann — bis auf seine Antwort bei „Arabisch testen" (vt_arabischOhneListe, v575): die kann nach einer Deinstallation stehen bleiben, dann meldet die App „Kein Ton" mit dem Weg zum Test, und sein Nein nimmt sie zurück. Kein Werkzeug sieht die Sprachausgabe seines Geräts, also auch kein Routineschritt.' },
  },
  {
    /* 30.11.2026, Elias am 26.11.2026: „kannst du die gebündelten stimmen auch in mein vokabeltrainer arabisch
       rein machen jetzt schon? oder geht nicht?“ — Abspielen in js/sprachausgabe.js (spieleTon), Bündel in ton/app/
       (nicht in Git), gebaut von werkzeuge/stimme/buendeln.mjs, Speicher 'vt-ton', Wahl SETTINGS.tonStimme. */
    funktion: 'Eigene Stimmen (Einstellungen → Hören → Vorlesestimme)',
    dateien: [],
    bildschirme: [],
    /* Bis 01.12.2026 eine Lücke („nur auf Elias' Wort, darum keine Routine“). Elias, 01.12.2026: „einmal am ende des
       monats soll das aufgenommen werden. ein prüfer soll das kontrollieren und beauftragen“. */
    neuerInhalt: { aufgabe: 'Vokabeltrainer Stimmen (monatlich)', werkzeug: 'werkzeuge/stimme/monatsaufnahme.mjs',
      wie: 'am 28. jedes Monats: Texte ohne Aufnahme zählen (auch seine eigenen Wörter und Änderungen aus data/eigene-woerter.json), mit aufnehmen.mjs innerhalb der Monatsgrenze aufnehmen, bündeln, prüfen, hochladen; Befund in die Warteschlange' },
    eingaben: { nein: 'Die Wahl der Stimme steht in SETTINGS.tonStimme und läuft mit dem Abgleich und der Sicherung mit; niemand muss sie weiterverarbeiten.' },
    veralten: { nein: 'Gleicher Text, gleiche Aufnahme: Bündel veralten nicht von selbst. Ein geänderter Text fällt unter neuerInhalt (neuer Schlüssel).' },
  },
  {
    funktion: 'Beschädigten Lernstand aus der automatischen Sicherung zurückholen (js/rettung.js, 24.12.2026)',
    dateien: ['js/rettung.js'],
    bildschirme: [],
    neuerInhalt: { nein: 'Kein eigener Inhalt: Die Datei liest nur die Sicherung, die js/einstellungen.js (sichereAutomatisch) ohnehin schreibt.' },
    eingaben: { nein: 'Nimmt keine Eingaben entgegen; sie zeigt nach dem Zurückholen einmal einen Satz.' },
    veralten: { nein: 'Eine beschädigte Sicherung wird nicht zurückgespielt, und solange der Lernstand kaputt ist, wird keine neue geschrieben. Beides prüft test-rettung.mjs.' },
  },
];
