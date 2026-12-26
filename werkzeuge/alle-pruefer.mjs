#!/usr/bin/env node
/* alle-pruefer.mjs — jeden Prüfer einmal, und eine Übersicht daraus
 * ==========================================================================
 *
 * ⭐ WOZU
 *
 * In der Nacht auf den 21.08.2026 habe ich dreimal von Hand eine Schleife über
 * alle Prüfer geschrieben, um zu sehen, was rot ist. Das gehört in ein
 * Werkzeug: ein Befehl statt zehn, und die Lage auf einen Blick.
 *
 *   node werkzeuge/alle-pruefer.mjs            alle laufen lassen
 *   node werkzeuge/alle-pruefer.mjs --knapp    nur die Übersicht
 *
 * ==========================================================================
 * ⛔⛔ WAS DER EXITCODE ALLEIN NICHT SAGT — und warum hier eine Spalte dafür steht
 *
 * Am 21.08.2026 gemessen: die elf Prüfer nutzen ihre Exitcodes UNEINHEITLICH.
 *
 *   pruefe-duplikate.js      1 = Werkzeugfehler, 2 = Befunde für Elias
 *   pruefe-erreichbarkeit.js 2 = Befunde
 *   pruefe-taschkil.js       1 = BEIDES (Z275 Datendateien, Z837 Befunde)
 *   die übrigen              1 = Befunde
 *
 * Ein Aufrufer kann daraus also NICHT ableiten, ob das Werkzeug kaputt ist
 * oder ob Elias entscheiden muss. [[kennzeichen_mit_zwei_ursachen]]
 *
 * ⛔ Vereinheitlicht wird hier NICHTS: das wären elf Dateien ohne belegten
 * Nutzen, und ein bestehender Aufrufer könnte daran brechen. Stattdessen zeigt
 * die Übersicht die letzte Ausgabezeile mit — die sagt, was der Code meint.
 *
 * ==========================================================================
 * ⚠️ DREI PRÜFER STEHEN DAUERHAFT ROT, UND DAS IST IN ORDNUNG
 *
 * pruefe-duplikate.js, pruefe-taschkil.js und werkzeuge/pruefe-themen.mjs
 * warten auf Elias' Entscheidung — alle drei stehen auf seiner Seite „Was auf
 * dich wartet". Automation/routines.json sagt dazu ausdrücklich: „Beide Skripte
 * gehen ueber ein 'warn' hinaus, blockieren aber keinen Push."
 *
 * ⛔ HIER STEHT ABSICHTLICH KEINE ZAHL MEHR (08.09.2026). Bis heute stand da
 * „taschkil (25 echte von 37)" — gemessen waren es „30 Befunde in 26
 * verschiedenen Woertern". Weder 25 noch 37 kam in der Ausgabe vor. Eine von
 * Hand gepflegte Zahl in einem WERKZEUG ist die gefaehrlichste Sorte: man
 * glaubt ihr. Der Pruefer nennt seine Zahl selbst, und zwar richtig.
 * [[zahlen_ohne_beleg]]
 *
 * Deshalb trennt die Schlusszeile: „rot, wartet auf Elias" von „rot, echter
 * Mangel". Ein Werkzeug, das dauerhaft rot steht, wird sonst überlesen.
 *
 * ==========================================================================
 * ⛔ AUFRUFER: bisher nur von Hand (Nachtschicht, eigene Läufe).
 *
 * Es steht NICHT im Wartungs-Prompt — der liegt unter Automation/ und gehört
 * nicht zu diesem Ordner. Ob er dort eingetragen wird, entscheidet Elias; der
 * Punkt liegt auf seiner Warteseite. Ein Werkzeug ohne Aufrufer ist sonst
 * genau der Fehler, vor dem [[werkzeug_ohne_aufrufer]] warnt — hier ist der
 * Aufrufer ein Mensch, und das steht hier, damit es niemand für ein Versehen
 * hält.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, execFile } from 'node:child_process';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..');
const KNAPP = process.argv.includes('--knapp');

/* Die Liste stammt aus dem Wartungs-Prompt (Abschnitt „Prüfungen"), am
   21.08.2026 abgeglichen. `pruefe-wortfelder.js` wird dort mit `--fenster`
   aufgerufen — ohne den Schalter misst es den ganzen Abzug statt Elias'
   Fenster und meldet Zahlen, die nichts mit seinem Lernstand zu tun haben. */
const PRUEFER = [
  ['validate.js', []],
  ['pruefe-duplikate.js', []],
  ['pruefe-erreichbarkeit.js', []],
  ['pruefe-eselsbruecken.js', []],
  ['pruefe-funktionen.js', []],
  ['pruefe-markierungen.js', []],
  ['pruefe-quran.js', []],
  ['pruefe-saetze.js', []],
  /* 12.10.2026 — derselbe Lauf noch einmal, mit den 255 Karten der Gruppe „Koran häufigste"
     im Lexikon: so, als hätte er sie angehakt. Die Karten tragen Wortart, Mehrzahl und
     Verbformen, und daraus baut setzeLexikon() das Lexikon, mit dem JEDER Satz zerlegt wird.
     Gemessen am 12.10.2026: beide Läufe geben bis auf die Wortzahl dasselbe aus. Kommt ein
     Feld dazu, das einen vorhandenen Satz anders zerlegen ließe, wird es hier rot — und nicht
     erst an dem Tag, an dem er die Gruppe anhakt. */
  ['pruefe-saetze.js', ['--mit-koran']],
  ['pruefe-sprecher.js', []],
  /* ⛔ Neu am 06.09.2026 — und der Anlass ist, dass es sie schon geben SOLLTE:
     ueber SUCH_ZEICHEN in js/kategorien.js stand seit Wochen „danach an
     bekannten Faellen geeicht (siehe pruefe-suche.js)", und die Datei hat nie
     existiert. Die Zeichenklasse der Suche ist genau die Sorte, die lautlos
     kaputtgeht: verschluckt sie einen Grundbuchstaben, findet die Suche
     nichts mehr — und ein Nicht-Treffer sieht aus wie ein Wort, das es nicht
     gibt. [[erfundene_begruendung_schliesst_den_fall]] */
  ['pruefe-suche.js', []],
  ['pruefe-taschkil.js', []],
  ['pruefe-transkripte.js', []],
  /* ⛔ Neu am 06.09.2026. Sie wacht darueber, dass keine Uebungsaufgabe ihre
     eigene Antwort verraet — weder im arabischen Regelnamen noch in der
     deutschen Uebersetzung. Elias hatte es an تِلْكَ gemeldet: „man kann hier
     die antwort direkt schon sehen … so ist ja keine uebung."
     Der Mangel kommt durch JEDE neue Regel und JEDEN neuen Satz zurueck, und
     die Schranke in js/uebung.js laesst sich lautlos entfernen; deshalb
     gehoert sie in den Sammellauf und nicht in die Hand des Zufalls.
     [[wirkung_an_der_quelle_stilllegen]] */
  ['pruefe-uebungen.js', []],
  ['pruefe-wortfelder.js', ['--fenster']],
  /* ⛔ Die einzige Pruefung, die "Elias hat eine aeltere Fassung" ueberhaupt
     bemerken kann. git push veroeffentlicht hier nichts; wer nur pusht, hat
     ein aktuelles Repo und eine alte Seite, ohne jede Fehlermeldung. Die
     Lehre stand bisher nur in CLAUDE.md und im Gedaechtnis — gemessen hat
     sie niemand. [[deploy_meldet_erfolg_ohne_produktion]] */
  ['werkzeuge/pruefe-ausgeliefert.mjs', []],
  /* 24.09.2026: …und der Waechter dieses Waechters. Nach einem gescheiterten
     Upload (22:03) meldete pruefe-ausgeliefert Exit 0; seither braucht es den
     Upload-Beleg. Spielt Auslieferungen mit einem falschen npx durch, ohne Netz. */
  ['test-upload-beleg.mjs', []],
  /* ⛔ Neu am 06.09.2026, zu Elias' Ziel „komplett identische daten […] einfach
     alles". Ein neuer localStorage-Schluessel entsteht beilaeufig, und niemand
     denkt an SYNC_SCHLUESSEL — der Ausfall ist dann unsichtbar, weil auf jedem
     Geraet etwas Plausibles steht, nur eben Verschiedenes. Genau so lag
     vt_einzeln_frei monatelang. [[allgemeine_regel_statt_listeneintrag]] */
  /* ⛔ Neu am 07.09.2026, auf Elias' Punkt: „ich will nicht die ganze zeit
     berechtigungen geben muessen, beim ersten lauf das muss genuegen". Ein
     Befehl, der im Wartungs-Prompt steht, aber nicht in allowedTools, wird im
     -p-Modus abgelehnt — und eine abgelehnte Anweisung bricht die Routine
     NICHT ab: sie ueberspringt und meldet gruen.
     [[anleitung_ohne_berechtigung]] */
  ['werkzeuge/pruefe-freigaben.mjs', []],
  ['werkzeuge/pruefe-abgleich.mjs', []],
  ['werkzeuge/pruefe-artefakt-inhalt.mjs', []],
  ['werkzeuge/pruefe-datumsangaben.mjs', []],
  /* ⛔ Die EICHUNG dazu, und sie gehoert genauso in den Sammellauf wie der
     Pruefer selbst: sie weist nach, dass die 'Davor:'-Ausnahme nicht zu viel
     herausnimmt. Eine Ausnahme, die zu weit greift, macht den Pruefer blind —
     und ein blinder Pruefer sieht aus wie ein gruener.
     [[stoertest_muss_wirkung_nachweisen]] */
  ['werkzeuge/eiche-abschnittsfolge.mjs', []],
  /* ⛔ Prueft die ZAHLEN im Gedaechtnis gegen den Quelltext — ein anderer
     Blickwinkel als pruefe-gedaechtnis.mjs, das den Wortlaut prueft. Eine
     falsche Zahl ist schlimmer als eine fehlende, weil man ihr glaubt.
     [[blickwinkel_durchprobieren]] */
  ['werkzeuge/pruefe-gedaechtnis-zahlen.mjs', []],
  /* ⛔⛔ Neu am 09.09.2026, und der Anlass ist eine Frage von Elias: „ist
     gedaechtnis wirklich aktuell". Drei Pruefer standen auf Gruen und waren
     trotzdem keine Antwort — sie messen Frische, Zahlen und Datumsfolge, aber
     keiner von ihnen prueft, ob etwas FEHLT. Nachgemessen: 91 von 92 Commits
     des Tages waren auffindbar. Vollstaendigkeit braucht eine Liste von
     AUSSEN, hier `git log`. [[gruener_pruefer_beweist_nur_geprueftes]] */
  ['werkzeuge/pruefe-gedaechtnis-luecken.mjs', []],
  ['werkzeuge/pruefe-eigene-vorrang.mjs', []],
  ['werkzeuge/pruefe-erreichbarkeit-eichung.mjs', []],
  ['werkzeuge/pruefe-gedaechtnis.mjs', []],
  ['werkzeuge/pruefe-ids.mjs', []],
  /* Glossen an Markierungen: was die deutsche Uebersetzung nicht traegt.
     Waechst mit jedem neuen Satz mit — ohne Pruefer faellt eine fehlende
     Glosse nie auf, weil nichts fehlt, was man sehen koennte. */
  ['werkzeuge/pruefe-glossen.mjs', []],
  /* ⭐ K4: feiert das Hoer-Tagesziel auf ALLEN Wegen? Der Tageszaehler waechst
     an zwei Stellen — beim Antworten und im Geh-Modus —, und die Feier hing bis
     zum 08.09.2026 nur an der ersten. Der Pruefer schneidet hoerZielPruefen()
     aus js/hoeren.js heraus und faehrt sie; ein Nachbau haette den Fehler nie
     enthalten. [[testvorlage_selbst_nachgebaut]] */
  ['werkzeuge/pruefe-hoerziel.mjs', []],
  /* ⭐ Die angefangene Runde (19.09.2026). Elias hatte 9 von 10 Karten
     bewertet, oben stand schon „10/10" (das war die Kartennummer), und das
     Schließen der App warf die offene zehnte lautlos weg. Der Prüfer schneidet
     `rundenLeiste()` und die Sicherung aus dem echten Quelltext, spielt Runde
     und Neustart nach und dreht beides per Störtest zurück.
     [[stoertest_muss_wirkung_nachweisen]] */
  ['werkzeuge/pruefe-offene-runde.mjs', []],
  /* 23.09.2026: eine Buchkarte, die eine eigene Karte ersetzt, erbt deren
     Eselsbrücken — „Fleisch" und „faul" standen sonst ohne eine da. */
  ['werkzeuge/pruefe-vorgaenger-vorschlaege.mjs', []],
  ['werkzeuge/pruefe-markierung.mjs', []],
  ['werkzeuge/pruefe-spieler-leiste.mjs', []],
  ['werkzeuge/pruefe-sura-leiste.mjs', []],
  /* ⭐ Neu am 11.09.2026. Elias: „beim Hörverstehen sollen 5 Auswahl
     Möglichkeiten sein und es soll schwerer gemacht werden" — mit Woertern,
     die sich aehnlich anhoeren oder aehnlich schreiben. Der Pruefer schneidet
     den Block „AEHNLICHE ABLENKER" aus js/hoeren.js, misst die Wirkung an
     vocab-data.js gegen den Zufall und legt Aehnlichkeit, Bedeutungsschutz
     und die Fuenf per Stoertest still. [[stoertest_muss_wirkung_nachweisen]] */
  ['werkzeuge/pruefe-hoerablenker.mjs', []],
  /* ⭐ 08.11.2026: die Hörsätze (hoersaetze-data.js). Elias: „Nur bekannte Wörter" — der Prüfer
     verlangt, dass jedes Wort eines Satzes in dessen Wortliste steht, sonst käme es ungeprüft
     an der Grenze in js/hoeren.js vorbei. */
  ['werkzeuge/pruefe-hoersaetze.mjs', []],
  ['werkzeuge/pruefe-namen-allahs.mjs', []],
  ['werkzeuge/pruefe-lehrerblatt.mjs', []],
  ['werkzeuge/pruefe-geschichten.mjs', []],
  /* 09.11.2026: die Übersicht der markierten Koranstellen (Elias: „Ja, Seite bauen"). */
  ['werkzeuge/pruefe-tajweed-uebersicht.mjs', []],
  ['werkzeuge/namen-allahs-bauen.mjs', ['--pruefen']],
  /* ⭐ Neu am 11.09.2026 abends. Elias: „wenn eine neue funktion da ist … das
     geguckt wird wie wird sie weiterhin gepflegt … du sollst dich dann darum
     kümmern". Jede Datei und jeder Bildschirm der App braucht einen Eintrag in
     werkzeuge/pflegeplan.mjs; eine Antwort „die Routine macht das" gilt nur,
     wenn der Wartungs-Prompt den Schritt nennt und das Werkzeug freigibt.
     Exitcode 2 = eine eingetragene Lücke, die noch niemand geschlossen hat. */
  ['werkzeuge/pruefe-pflegeplan.mjs', []],
  /* ⭐ Neu am 11.09.2026 abends: die zwei Werkzeuge, mit denen die Wartung die
     Regelsammlung pflegt (regeln-holen, regelsammlung-wache) — mit Köder gegen
     ein Durchsickern seines Lernstands und Störtests am echten Quelltext. */
  ['werkzeuge/pruefe-regelsammlung-routinen.mjs', []],
  /* ⭐ Neu am 11.09.2026 abends: neue Fachbegriffe finden und direkt eintragen
     (Elias: „Direkt eintragen"). Eichung an den zehn vom 17.08., Abweisungen
     mit je EINEM Grund, alles-oder-nichts, Störtests am echten Quelltext. */
  ['werkzeuge/pruefe-fachbegriffe-kette.mjs', []],
  /* ⭐ Neu am 11.09.2026, 22:39. Elias: „wenn ich bei den kategorien suche es
     wirklich nur die wörter finden soll und nicht die regeln … im
     startbildschirm kann es nach beidem suchen aber die wörter sollen immer
     über den regeln angezeigt werden". Schneidet die Zeichenfunktionen aus
     js/kategorien.js und js/regeln.js, fährt sie gegen einen Schein-DOM und
     legt Ort und Reihenfolge per Störtest still. */
  ['werkzeuge/pruefe-suchorte.mjs', []],
  /* ⭐ Neu am 20.10.2026. Elias: „ich brauche daifun also schwach als vokabel" und
     „spielplatz also al mulab brauche ich auch als vokabel." — beide Karten stehen in
     Büchern, die er nicht gewählt hat. Fährt einzelneAusAnderenBuechern() (js/buecher.js)
     gegen Probebücher: nur das freigeschaltete Wort, mit Marke, Mehrzahl und Kasten. */
  ['werkzeuge/pruefe-einzeln-fremdbuch.mjs', []],
  /* ⭐ Neu am 09.09.2026. „genau 2 ayaht und das wars" — der Rezitator brach
     bei ausgeschaltetem Bildschirm nach zwei Versen ab, weil Vers 3 einen
     neuen Ladevorgang brauchte. Seitdem zwei Elemente im Wechsel; der Pruefer
     schneidet die echten Funktionen aus js/quran-audio.js und zaehlt
     Ladevorgaenge. Sein Stoertest baut die alte Ein-Element-Fassung nach und
     verlangt, dass sie den zweiten Ladevorgang zeigt. [[hintergrund_tab_drosselt_timer]] */
  ['werkzeuge/pruefe-zweipuffer.mjs', []],
  /* ⭐⭐ Neu am 16.09.2026. Elias las az-Zalzala auf dem Tablet, und die
     Tagesaufgabe blieb offen: gezaehlt wurde am Beobachter des Lesestands,
     und der schneidet unten 60 % ab. Passt eine kurze Sure ganz auf den
     Schirm, steht ihr letzter Vers dauerhaft im abgeschnittenen Bereich — und
     es gibt nichts zu rollen, was ihn nach oben braechte. Je GROESSER das
     Geraet, desto sicherer schlug es fehl, und gemeldet hat sich nie etwas.
     Der Pruefer bewacht beides: den eigenen Beobachter ohne Beschnitt UND
     Elias' Mindestzeit („mindesten so 1-2 min in der sure"). */
  ['werkzeuge/pruefe-lesezaehlung.mjs', []],
  /* ⛔ Und der Test daneben, weil der Prüfer nur nachsieht, ob die Teile da
     sind — ob die Entscheidung stimmt, misst erst dieser. Im Browser-Pane ist
     das nicht prüfbar: dort steht `document.hidden` auf true und jedes
     getBoundingClientRect() liefert Nullen. [[leere_liste_ist_keine_messung]] */
  ['test-lesezaehlung.mjs', []],
  /* Elias 19.10.2026: „ich möchte, dass diese Hamza im lam alif nicht so
     darsteht wie sie aktuell in der app ist sondern so wie bei quran.com".
     Seit v692 steht U+06E1 vor Hamza-Alif + Madda im Text von quran.com selbst
     (quranSchriftbild() ist entfallen); der Test zählt alle 207 Stellen am
     echten Korantext nach und dass der Leser ihn unverändert zeigt, mit vier
     Störtests. */
  ['test-hamza-lamalif.mjs', []],
  /* Elias 19.10.2026: „stelle sicher das sie gleich sind damit keine fehler da
     sind“ — der Korantext ist der Text von quran.com (werkzeuge/korantext-bauen.mjs).
     Fingerabdruck je Sure, jedes Zeichen in der Muṣḥaf-Schrift, kein abgetrenntes
     Alif, Wortzählung wie quran.com, Rückfall und zuStandard(); fünf Störtests.
     Gegen das heutige quran.com (mit Netz): korantext-bauen.mjs --pruefen. */
  ['test-korantext.mjs', []],
  /* Elias 19.10.2026: „ich möchte übrigens einen slot in meinen 15 vokabeln
     für die häufigsten koranwörter haben". Der Koran-Platz in
     lerngruppeHeute() (js/kern.js); sieben Fälle, vier Störtests. */
  ['test-koran-platz.mjs', []],
  /* Elias 19.10.2026: „wir sollen jeden einzelnen plural als eigene vokabel
     behandeln …", „… einen festen platz … von die singularvokabeln die ich
     bereits kenne" und „… gekennzeichnet werden ob sie regelmässig sind oder
     unregelmässig". Art an allen Mehrzahlen seiner Bücher, pluralBereit(),
     der Mehrzahl-Platz in lerngruppeHeute(); 14 Störtests. */
  ['test-plural-platz.mjs', []],
  /* Elias 19.10.2026: „ich habe gerade wörter gelöscht und bin jetzt hier
     gekommen. ich will aber eigentlich in die liste da zurück wo ich davor
     war". zeichneHerkunftNeu() in js/kategorien.js; vier Störtests. */
  ['test-wortkarte-herkunft.mjs', []],
  /* 24.11.2026 — Flächenfarbe (30 % der Regel 60-30-10) aus Talib, Vorgabe Nachtblau. Elias: „auch die
     flächenfarben“. 22 Prüfungen, 9 Störtests. */
  ['test-flaechenfarbe.mjs', []],
  /* 24.11.2026 — kein farbiger Schein hinter Kopfleiste und Hintergrund (aus Talib). Elias: „ja ist gut“. */
  ['test-kein-schein.mjs', []],
  /* 24.11.2026 — die Zahl im Kopf einer Einstellungsgruppe wird gezählt (aus Talib cf488a8). Vorher stand
     „Karte 5" bei 3 Zeilen und „Lernen 3" bei 5. Elias: „übernimm das in beiden apps". */
  ['test-einst-gruppen.mjs', []],
  /* 24.11.2026 — keine Schrift unter 12 px, Tippflächen 44 px; Rundungen in vier Stufen (beide aus Talib).
     Elias: „übernimm das in beiden apps also russich und arabisch". */
  ['test-lesbarkeit.mjs', []],
  ['test-rundungen.mjs', []],
  /* 24.11.2026 — Abstände im 4er-Raster, aus Talib (a21a33e). */
  ['test-abstaende.mjs', []],
  /* 24.11.2026 — Flamme ohne „0“: bei Serie null nur die graue Flamme (aus Talib f6a843c). */
  ['test-serie-flamme.mjs', []],
  /* 24.11.2026 — ein Tag zählt für die Serie erst ab der Hälfte von „Karten pro Tag". Elias: „lasse bei den
     flammen erst der tag als ,,gelernt" markiert werden … wenn die hälfte durch geklickt ist". */
  ['test-serie-haelfte.mjs', []],
  /* 24.11.2026 — Wochen-Balken statt Übungskalender (aus Talib 35a0797), mit dem Fall „Karten pro Tag aus". */
  ['test-wochen-balken.mjs', []],
  /* 24.11.2026 — Startseite aufgeräumt: Auswahl und Fortschritt zugeklappt (aus Talib 41456dd). */
  ['test-startseite.mjs', []],
  ['test-ueben.mjs', []],
  ['werkzeuge/pruefe-vorbauen.mjs', []],     // 24.12.2026: Satzübungen im Hintergrund, gleiches Ergebnis wie direkt
  ['werkzeuge/pruefe-satz-probe.mjs', []],   // 24.12.2026: Satzmodus zeigt sofort eine Aufgabe, der Rest kommt nach
  ['werkzeuge/pruefe-quiz.mjs', []],         // 21.12.2026: Übung „Quiz“
  ['test-satzanalyse.mjs', []],              // 24.12.2026: Rollen und Fälle der Satzanalyse (aus Talib)
  ['test-satz-anfang.mjs', []],             // 24.12.2026: die ersten Tage im Satzmodus, neue Wörter nicht in Box 1
  ['test-wiederkommen.mjs', []],            // 24.12.2026: nach einer Pause der Rekord und fünf Karten zum Aufwärmen
  ['test-rettung.mjs', []],                 // 24.12.2026: ein beschädigter Lernstand kommt aus der automatischen Sicherung
  ['test-schutzregel.mjs', []],             // 24.12.2026: fremder Code läuft in der Seite nicht
  ['test-start-ohne-netz.mjs', []],         // 22.12.2026: die installierte App startet ohne Internet
  ['test-abschluss.mjs', []],
  /* 24.11.2026 — kein Knopf „Lernfortschritt zurücksetzen" (alle Karten auf Box 1). Elias, in der Talib-Sitzung:
     „das brauchen wir nicht, in keinen meiner apps“ und „Ja, raus“. Drei Störtests. */
  ['werkzeuge/pruefe-kein-zuruecksetzen.mjs', []],
  /* 26.11.2026 — „Nach hinten“ auf der Wortkarte: 30, 60 oder 90 Tage. Elias: „ich möchte vokabeln frei nach
     hinten packen so das ich sie ertsmal lange nicht sehen muss“, zur Länge: „Länge selbst wählen“. Sieben Störtests. */
  ['werkzeuge/pruefe-nach-hinten.mjs', []],
  /* 30.11.2026 — jede Karte mit Satz und Eselsbrücke, auch Mehrzahl- und Dualkarten (die entstehen erst in der App,
     darum öffnet der Prüfer sie im Browser). Elias: „alle dual und plural formen und generell alle vokabeln sollen
     volles programm bekommen“ und „dann richte prüfer für beide ein“. Ausgang 2 = Lücken offen (Liste mit --liste). */
  ['werkzeuge/pruefe-karten-programm.mjs', []],
  ['werkzeuge/pruefe-schreibanlass.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026, aus dem Konfetti-Fall heraus: der Fehler sass in
     einem leeren `catch {}` und war auf Elias' Geraet deshalb nicht
     auffindbar. Seitdem traegt JEDER schweigende catch-Block entweder seine
     Begruendung oder meldet ueber `stillerFehler()` in die Diagnosekarte.
     ⚠️ Zuerst laeuft die EICHUNG des Werkzeugs, das beide zaehlt: die erste
     Zaehlung meldete „37, darunter feier.js 1" — und der Treffer in feier.js
     sass in einem Kommentar, der genau dieses Problem beschreibt.
     [[stichworttreffer_im_kommentar]] */
  ['werkzeuge/pruefe-js-quelltext.mjs', []],
  ['werkzeuge/pruefe-stille-fehler.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026. Vier Dateien lasen „46:29" in Sekunden um, alle vier
     mit derselben abgeschriebenen Zeile — und alle vier machten aus einem
     LEEREN Stempel die Zahl 0 statt null. Jeder Aufrufer prueft ausdruecklich
     auf null; an dieser Zeile lief der Schutz ins Leere, und gemessen wurde
     der Anfang der Folge. Der Pruefer schneidet jede solche Funktion aus dem
     Quelltext und BEFRAGT sie — kein Blick auf einen Kommentar.
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]] [[ausfall_ist_unsichtbar_gebaut]] */
  ['werkzeuge/pruefe-zeitmarken.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026. werkzeuge/vorschlaege-holen.mjs lief auf Elias'
     Rechner NIE — `execFileSync('npx.cmd', …)` wirft unter Windows seit
     Node 20 EINVAL. Der Schaden war nicht der Absturz, sondern was er
     verdeckte: das Werkzeug sah aus wie eines ohne Aufrufer und war eines,
     das gar nicht laufen konnte. Beim ersten geglueckten Lauf lag eine
     Ablehnung von ihm seit Stunden unbearbeitet.
     [[werkzeug_ohne_aufrufer]] [[ein_weg_geht_der_andere_nicht]] */
  ['werkzeuge/pruefe-werkzeugaufrufe.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026. An diesem Tag haben 77 Pluralkarten einen eigenen
     Text bekommen, und in jedem steht eine ZAHL („11 deiner Woerter …") und
     stehen BEISPIELE („كَلْبٌ → كِلَابٌ"). Beides war beim Schreiben gemessen —
     und beides veraltet lautlos, sobald eine Vokabel dazukommt oder eine
     Pluralform korrigiert wird. Eine Zahl im Fliesstext ist die haltbarste Art,
     still falsch zu werden. [[zahlen_ohne_beleg]] */
  ['werkzeuge/pruefe-pluraltexte.mjs', []],
  /* 14.10.2026 — die Mehrzahl auf seinen Karten (Schreibweise, „regelmäßig", Kandidaten für
     PLURAL_FERN, Vokalzeichen, Nomen ohne Mehrzahl). Exit 2 nur bei einem Befund in UNSEREN
     Daten — der sperrt das Ausliefern zu Recht; Befunde im Abzug färben den Exit nicht. */
  ['werkzeuge/pruefe-plural.mjs', []],
  /* 20.10.2026 — die deutsche Mehrzahl auf den Mehrzahlkarten. Elias: „und bei den plural karten
     soll direkt der plural stehen also nicht ,,feld (plural)" sondern ,,felder (Plural)"". Rot,
     sobald eine Bedeutung (aller Bücher) keinen Eintrag in data/de-mehrzahl.js hat. */
  ['werkzeuge/pruefe-de-mehrzahl.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026, und der Anlass war der schwerste Fund der Nacht:
     „مَدْرَسَةٌ → مَدَارِسُ" stand auf dem Schirm RUECKWAERTS. Ein Pfeil
     zwischen zwei arabischen Laeufen ist ein neutrales Zeichen und bekommt
     deren Richtung. 125 Stellen haengen an einer einzigen CSS-Eigenschaft —
     und `.ar-wort` trug sie laengst, `.mn-ar` nicht.
     [[rtl_richtung_physisch]] [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
  ['werkzeuge/pruefe-bidi.mjs', []],
  /* ⭐ Neu am 09.09.2026, gefunden beim ersten wirklichen HINSEHEN auf eine
     Pluralkarte: „Am Ende steht ein ُ" — ein Damma ohne Buchstaben darunter.
     Eine kombinierende Marke hat keine eigene Breite; ohne Traeger setzt sie
     sich auf das Leerzeichen davor, und was daraus wird, entscheidet die
     Schrift. 91 Marken im Bestand sitzen auf einem Tatweel, drei taten es
     nicht. [[kombinierende_marke_einzeln]] */
  ['werkzeuge/pruefe-marken.mjs', []],
  /* ⛔⛔ Neu am 09.09.2026, und es ist die Zeile mit den hoechsten Folgen im
     ganzen Projekt: `functions/_middleware.js` gibt jeder fremden Adresse 404.
     Dahinter liegt Kursmaterial von arabicroots, das nach AGB 3.7/9 nicht
     weitergegeben werden darf. validate.js prueft, dass die Datei PARST — ob
     sie noch SPERRT, hat nie jemand gemessen. Dieser Pruefer FUEHRT sie aus,
     mit der erlaubten und mit vier fremden Adressen.
     [[daten_ohne_zugang]] [[ausfall_ist_unsichtbar_gebaut]] */
  ['werkzeuge/pruefe-hostsperre.mjs', []],
  /* ⛔⛔ Neu am 09.09.2026, aus derselben Frage: `functions/api/stand.js` ist
     die Ablage fuer Elias' GANZEN Lernstand — Boxen, bekannte Woerter, eigene
     Vokabeln, Notizen. validate.js prueft, dass die Datei parst; wie sie sich
     VERHAELT, hat nie jemand gemessen. Der Pruefer ruft sie mit gefaelschten
     Anfragen und einem gefaelschten KV: ohne Kennung 401, je Adresse ein
     eigener Schluessel, kaputtes JSON und uebergrosse Koerper draussen.
     Der Kopfkommentar der Datei nennt den gefaehrlichen Fall selbst: „ein
     gemeinsamer Sammelschluessel waere bequem und genau der Fehler, der
     spaeter fremde Lernstaende vermischt." Genau das faellt jetzt auf. */
  ['werkzeuge/pruefe-stand-api.mjs', []],
  /* ⛔⛔ Neu am 09.09.2026 und mit den groessten Folgen von allen: die
     Sperrliste in veroeffentlichen.mjs haelt die Transkripte (268 MB), den
     Vokabelabzug und das Arbeitsmaterial aus der Auslieferung heraus — AGB
     3.7 und 9. Ein Tippfehler in einem der dreizehn Ausdruecke sperrt still
     nicht mehr, und die Seite sieht genauso aus wie vorher. Geprueft wird die
     WIRKUNG auf die Pfade, die wirklich im Ordner liegen. [[daten_ohne_zugang]] */
  ['werkzeuge/pruefe-auslieferliste.mjs', []],
  ['werkzeuge/pruefe-auslieferform.mjs', []],
  /* 18.12.2026: die Tajweed-Farben sind in allen vier Apps mit Quran-Leser dieselbe erzeugte Datei und
     färben jeden Vers wie der Korantrainer; ändert sich dort eine Regel, wird es hier rot. */
  ['werkzeuge/quran-farben-bauen.mjs', ['--pruefen']],
  /* Ohne Farben bleibt seine Markierung wie immer, mit Farben liegt sie als Feld dahinter, und im Lam-Alif trägt nur
     der gewählte Buchstabe Farbe (19.12.2026). */
  ['werkzeuge/pruefe-markierung-farbe.mjs', []],
  /* 19.12.2026 — beim Ändern im Koran-Menü bleibt er an seiner Lesestelle. Elias: „das ich immer da bleibe wo ich
     auch war beim lesen“. */
  ['test-lesestelle.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026, die Schwesterpruefung zu pruefe-abgleich.mjs: dort
     zwei GERAETE, hier zwei ZEITPUNKTE. In js/einstellungen.js stand zweimal
     derselbe Satz („wer eine Sicherung einspielte, verlor X lautlos") — und
     gemessen fehlten elf Abgleich-Schluessel in der Sicherung, darunter der
     Uebungsstand, die einzeln freigeschalteten Woerter und die gemessene
     Lernzeit. Der Rundlauf laeuft mit der ECHTEN baueSicherung().
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
  ['werkzeuge/pruefe-sicherung.mjs', []],
  /* ⭐ Neu am 09.09.2026 (Punkt 4 der Warteschlange). Er hat drei Anlaeufe
     gebraucht, und jeder Fehler war lehrreich: durch die Shell geschrieben
     verlor das `\b` seine Bedeutung (0 Befunde statt 2); im kommentarfreien
     Text gesucht sahen 25 Funktionen tot aus, weil ihre Aufrufe in einem
     `onclick="…"` stehen — also in einer Zeichenkette; und fuenf benannte
     IIFEs brauchen ueberhaupt keinen Aufrufer. Uebrig bleibt genau EINE,
     und die wartet auf Elias. [[mein_neues_werkzeug_ist_verdaechtig]] */
  ['werkzeuge/funktionen-ohne-aufrufer.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026. Seit dieser Nacht laeuft die ganze Fehlermeldung
     der App ueber die Diagnosekarte — und die fragt jede ihrer neun Quellen
     mit `typeof x === 'function'` ab. Das ist richtig, heisst aber: wird eine
     umbenannt, steht dort still ein Strich, und der Ausfall des Messwerkzeugs
     sieht aus wie „nichts zu melden". [[leere_liste_ist_keine_messung]] */
  ['werkzeuge/pruefe-diagnosekarte.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026. `js/zeitmessung.js` (195 Zeilen) wurde bis dahin von
     KEINEM Pruefer genannt — ausgerechnet die Stelle, die alle 5 Sekunden
     schreibt und in der Nacht davor 750 von 1000 KV-Schreibvorgaengen
     verursacht hat. Geprueft wird beides: dass sie richtig rechnet (zwei
     Geraete am selben Tag werden SUMMIERT, nicht maximiert) und dass ihre
     Zahl in KEINER Oberflaeche auftaucht — Elias am 08.09.: „am besten mir
     nicht sagen." [[adhs_enkodieren_ist_die_luecke]] */
  ['werkzeuge/pruefe-zeitmessung.mjs', []],
  /* ⭐⭐ Und der Waechter ueber das Werkzeug, auf dem vier Pruefer stehen:
     `js-quelltext.mjs` verlor bei VERSCHACHTELTEN Template-Literalen den
     Faden (js/kategorien.js:142). Ab dort galt Code als Zeichenkette — vier
     Pruefer massen still zu wenig, keiner wurde rot. Gefunden hat es der
     Stoertest eines fuenften. [[gruener_pruefer_beweist_nur_geprueftes]] */
  ['werkzeuge/pruefe-stripper.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026. `js/sprachausgabe.js` hatte bis zum 16.08. KEINEN
     Fehlerpfad — Elias' Tablet schwieg, und aus der Ferne war nichts zu
     messen. Seitdem meldet die Datei DREI Arten von Schweigen; geprueft hat
     das bisher niemand. Der Pruefer schneidet `speakArabic()` aus und stellt
     jede der drei nach, darunter den gefaehrlichsten Fall: onstart und acht
     Millisekunden spaeter onend — kein Fehler, kein Ton. */
  ['werkzeuge/pruefe-sprachausgabe.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026, die dritte und letzte Datei ohne Pruefer.
     `js/init.js` sperrt das Browsermenue („grundsaetzlich auf der app nichts
     zu suchen") — MIT einer Ausnahme fuer Eingabefelder, denn dort ist das
     lange Druecken der einzige Weg zu „Einfuegen". Genau solche Ausnahmen
     verschwinden bei der naechsten Vereinfachung als „unnoetig".
     Stoertest: Ausnahme entfernt -> 7 Befunde. */
  ['werkzeuge/pruefe-start.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026, aus einem Satz von Elias derselben Nacht: „warum
     ist cyan immer standart hier am pc als farbe? das habe ich nie gewollt,
     ich will tirch red haben satndartmässig". Eine Vorgabefarbe kippt beim
     Umsortieren einer Liste unbemerkt — und er sieht es Tage spaeter an einem
     Bildschirm, der ploetzlich anders aussieht. Geprueft wird zusaetzlich,
     dass alle DREI Stellen dieselbe Farbe meinen (Marke „heute", Rueckfall,
     AKZENT_HEUTE) und dass die Adressleiste schwarz bleibt.
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
  ['werkzeuge/pruefe-akzentfarbe.mjs', []],
  /* ⭐⭐ Neu am 09.09.2026, die letzte Datei in js/ ohne Pruefer. Der Satz, um
     den es geht, steht als Kommentar in js/vokabelpaket.js: „Bereits
     ausgelieferte Dateien gewinnen — sie sind die Quelle, an der validate.js
     und die Pruefskripte haengen." Faellt der Vorrang weg, ueberschreibt ein
     aelteres Paket die ausgelieferten Daten, und danach messen ALLE Pruefer
     gegen einen Bestand, den niemand mehr kontrolliert.
     Stoertest: Vorrang entfernt -> gemeldet. [[eigener_bestand_vor_woerterbuch]] */
  ['werkzeuge/pruefe-vokabelpaket.mjs', []],
  /* ⭐ Neu am 09.09.2026 (Punkt 5). Von 545 definierten CSS-Klassen haben 8
     keine Fundstelle; 16 weitere sahen so aus und werden zur Laufzeit
     zusammengesetzt — der Pruefer liefert je Verdacht den BELEG mit, weil ein
     reiner Praefixtest zu grosszuegig ist (er hielt `sent-thema` fuer „gebaut
     aus sent"). Rot wird er nur, wenn die Zahl STEIGT.
     [[kandidatenliste_ist_keine_fehlerliste]] */
  ['werkzeuge/klassen-ohne-fundstelle.mjs', []],
  /* ⛔ Ohne diese Zeile haette pruefe-muster.mjs keinen Aufrufer und liefe nie.
     Genau der Fehler, den es selbst sucht, in seiner allgemeinen Form: gebaut,
     gepusht, ausgeliefert — und nie gestartet. [[werkzeug_ohne_aufrufer]] */
  ['werkzeuge/pruefe-muster.mjs', []],
  /* ⭐ Neu am 09.09.2026. An einem Abend drei Stellen gefunden, an denen die
     App auf schmalen Handys quer rollte — und keine davon hatte Elias je
     gemeldet. Immer dieselbe Ursache: ein schrumpfbares Flex-Kind ohne
     `min-width:0`. Kein anderer Pruefer kann das sehen; Ueberlauf ist Layout.
     ⚠️ Der Pruefer meldet KANDIDATEN und wird nur rot, wenn sein eigener
     Stoertest nicht greift. [[layout_min_width_falle]] */
  ['werkzeuge/pruefe-flexbreite.mjs', []],
  /* ⭐ Die Regelsammlung (11.09.2026). Bewacht zuerst Elias' Saetze — „artefakt
     soll da bleiben" (Export und App-Schalter: die juengere Entscheidung gilt)
     und „nicht geloescht, nur raus genommen" (Papierkorb, umkehrbar) — dann
     die neun Karten aus Folge 19 samt ihrem abgeschriebenen Arabisch. Beide
     Kernpruefungen tragen einen eigenen Stoertest. */
  ['werkzeuge/pruefe-regelsammlung.mjs', []],
  ['werkzeuge/pruefe-plural-thema.mjs', []],
  /* Die Ueberkategorien des Satzmodus altern still: SATZ_THEMEN ordnet ueber
     ein Muster auf die id zu, eine frei gewaehlte id landet also in KEINER
     Kategorie — ohne Fehler und ohne Warnung. Elias am 26.08.2026: "darum
     kuemmert sich aktuell niemand aber stetig geht es hier voran." */
  ['werkzeuge/pruefe-themen.mjs', []],
  /* ⭐ Verräterische Satzmodus-Hinweise. Elias am 22.09.2026: „nur die
     verräterischen erst nach dem Versuch zeigen. Bau das bitte so, dass die
     Routinen es aktuell halten." `hinweisVerraet` ist ein Urteil über einen
     TEXT — ändert jemand den Hinweis, wird aus einer Einordnung still eine
     Lösung. Der Prüfer baut dafür den echten Aufgabenbestand (6099 Aufgaben
     aus 435 Sätzen) und vergleicht ihn mit dem Hinweistext.
     Zwei Störtests: `--stoertest` (Übung 10 auf false) und `--stoertest-feld`
     (Übung 1 ohne Pflichtfeld); beide müssen rot werden. */
  ['werkzeuge/pruefe-hinweise.mjs', []],
  /* 22.09.2026 — die Übersetzungsübung (Elias: „wenn ich falsch mache muss
     erkannt werden was falsch ist und warum"). Misst beide Seiten: dass
     richtige Übersetzungen durchgehen und dass verfälschte ihren Befund
     auslösen, und dass die genannten Regeln in grammar-data.js existieren. */
  ['werkzeuge/pruefe-uebersetzen.mjs', []],
  /* 24.09.2026 — Elias: „jemand soll auch prüfen ob es immer aktuell sind die
     sätze und ob neue vokabeln sowohl innerhalb der übung bzw fragestellung als
     auch der beispielsätze und auswahlmöglichkeiten gibt". Exit 2 = Lücken für
     die Wartung (Kartenform ohne Satz, neueste Wörter ohne Satz, Balance 0 %);
     Exit 1 = eine Aufgabe der Übungen 11/14/15 ohne ihre Lösung in der Auswahl.
     Drei Störtests als eigene Zeile. */
  ['werkzeuge/pruefe-satzmodus-aktuell.mjs', []],
  ['werkzeuge/pruefe-satzmodus-aktuell.mjs', ['--stoertest']],
  /* 22.09.2026 — ein Fachbegriff folgt seiner Regel. Elias, nachdem er drei
     Karteikarten aus gestrichenen Regeln hintereinander bekam: „kümmere dich
     erstmal darum das das auch nicht wieder passiert." */
  ['werkzeuge/pruefe-fachbegriff-regel.mjs', []],
  /* 23.09.2026 — eine Fachbegriff-Karte nur auf sein Wort. Elias, nachdem er
     „Übereinstimmung" im Hörmodus sah: „irgendjemand fügt sich dauerhaft hinzu
     und das will ich nicht … sorge dafür das es nicht wieder so dazu kommt."
     Rot, sobald die Tür in js/kern.js ungefiltert ist, eine Zeile der
     Weißliste ohne sein Wort dasteht oder die Wartungsroutine wieder
     fachbegriffe-setzen.mjs aufrufen darf. */
  ['werkzeuge/pruefe-fachbegriff-auftrag.mjs', []],
  /* 23.09.2026 — der Hörmodus hat jedes Wort, das die Kartei abfragt. Elias:
     „ja, alle vokabeln die abgefragt werden soll er haben". Rot, sobald ein
     Kartei-Wort mit Bedeutung im Hörvorrat fehlt oder ein Wort, das vorher
     darin stand, verschwindet; drei Störtests bei jedem Lauf. */
  ['werkzeuge/pruefe-hoer-auswahl.mjs', []],
  /* 24.09.2026 — der Lautsprecher im Hörmodus spielt nach der Antwort dasselbe
     Wort. Elias: „… den selben ton wieder abspielt und nicht zum nächsten geht."
     Rot, sobald der Lautsprecher-Zweig wieder hinter dem Weiter-Zweig steht. */
  ['werkzeuge/pruefe-hoer-ton.mjs', []],
  /* 24.09.2026 — was er im Formular ändert, bleibt. Elias: „meine bearbeitungen
     werden scheinbar nicht gespeichert oder so … das sollst du fixen". Rot,
     sobald eine Änderung Neustart oder Geräteabgleich nicht übersteht (fünf
     Herkünfte, sieben Felder) oder ein Zurücksetzen vom anderen Gerät
     zurückkommt; drei Störtests bei jedem Lauf. */
  ['werkzeuge/pruefe-bearbeiten.mjs', []],
  /* 24.09.2026 — Elias: „irgendwer soll auch gucken ob das meine kapitel hier
     auch aktuell sind und auch bücher". Exit 1 = Befund (unbekannte arabicroots-
     Kennung, FREIGESCHALTET nicht nachgezogen, Buchdatei zu alt), Exit 2 = Frage
     an ihn (bei arabicroots frei, in seiner Auswahl nicht). Der Störtest läuft
     als eigene Zeile: vier Störungen, jede muss ihre Meldung auslösen. */
  ['werkzeuge/pruefe-buecher-aktuell.mjs', []],
  ['werkzeuge/pruefe-buecher-aktuell.mjs', ['--stoertest']],
  /* 22.09.2026 — Elias: „kein beispielsatz, sorge dafür das alle ien
     beispielsatz haben". Exit 2 = Lücken, die auf Material warten (kein
     Werkzeugfehler); Exit 1 nur, wenn die Zahl selbst nicht belastbar wäre. */
  ['werkzeuge/pruefe-beispielsaetze.mjs', []],
  /* 22.09.2026 — Elias: „es gibt zwei mudaf, ich möchte eigentlich nur eins
     haben." Exit 2 = weitere Kandidaten, die auf seine Entscheidung warten;
     Exit 1 = die Zuordnung selbst ist kaputt. Enthält einen echten Ladetest. */
  ['werkzeuge/pruefe-buchtausch.mjs', []],
  /* 23.09.2026 — das Bild an der Eselsbrücke (data/eselsbilder.js). Elias:
     „nur Rückseite", und keine zwei Zeichnungen, die sich „viellll zu ähnlich"
     sehen. Prüft Mengen (72 + 14), Lage, Bausteine, den Bauplan-Vergleich
     aller 91 Paare und die Beispielsätze; sieben Störtests bei jedem Lauf. */
  ['werkzeuge/pruefe-eselsbilder.mjs', []],
  /* 23.09.2026 — die Kapitelliste je Buch (openWordList). Elias: „sobald ich
     neues buch freischalte soll neues buch kommen und alle kapteln gezeigt
     werden da". Nachgetragen am 24.09. von der Befund-Routine: der Prüfer lag
     unversioniert herum und pruefe-sammellauf.mjs war seinetwegen rot.
     Vier Störtests bei jedem Lauf. */
  ['werkzeuge/pruefe-vokabeln-seite.mjs', []],
  /* ⭐ Mit --pruefen, weil der blanke Lauf bewertung.json SCHREIBT und ein
     Sammellauf nichts verändern darf. Rot wird er, sobald eine Fundstelle ohne
     mein Urteil dasteht — das ist MEIN Rückstand, und er gehört genau hierhin
     sichtbar gemacht, nicht auf Elias' Warteseite.
     ⭐ Seit 11.10.2026 kennt er drei Exitcodes: 1 = etwas ist kaputt (bleibt
     NEU ROT), 2 = eine BELEGTE Regel ist noch nicht in der App (Arbeit für die
     Wartung, steht unten in LUECKE_FUER_WARTUNG). */
  ['werkzeuge/kandidaten-bewerten.mjs', ['--pruefen']],
  /* 11.10.2026 — wer bekommt einen Regelkandidaten? Elias: „wieso stehen die
     noch aus?" und sein „ja" dazu, dass belegte Regeln ohne Rückfrage eingebaut
     werden. Bewacht `kandidaten-einordnung.mjs` und die drei Werkzeuge, die
     daraus lesen; Störtests bei jedem Lauf. */
  ['test-regelkandidaten.mjs', []],
  /* 11.10.2026 — arabische Tasten unter dem Tippfeld. Elias: „für mein tablet wäre
     das praktisch, für mein handy will ich das nicht". Bewacht vor allem die
     Ausnahme: am Handy kein Tastenkasten und kein inputmode. Sechs Störtests. */
  ['test-tippen-tablet.mjs', []],
  /* 20.10.2026 — richtig getippt + Eingabetaste: die Karte dreht sich um. Elias:
     „nur wenn es falsch ist soll es so bleiben". Fährt pruefeTippen(),
     tippPruefenUndUmdrehen(), tippTaste() und beide Horcher auf die Eingabetaste
     aus dem Quelltext; acht Störtests. */
  ['test-tippen-umdrehen.mjs', []],
  /* 24.12.2026 — „Übersetzen“: Falsches gilt nicht mehr als richtig, Richtiges nicht mehr als falsch. Feste Fälle je Prüfung aus
     js/uebersetzen.js; die Störproben schalten jede einzeln ab. Elias: „alles soll überprüft werden in unserer app“. */
  ['test-uebersetzen-streng.mjs', []],
  /* 24.12.2026 — Regeln auffrischen (nach 1, 3, 7, 16 Tagen), wechselnder Beispielsatz, „Deine Woche“, Schriftgröße, weniger Kopf im
     Satz-Modus; dazu: kein Funktionsname doppelt, der Geräteabgleich behält die Merker. Elias: „dann mach das alles“. */
  ['test-woche-auffrischen.mjs', []],
  /* 24.12.2026: ein neues Wort kommt mit Infokarte, Übung und Abfrage, bis es beantwortet ist. Elias: „ja in allen“. */
  ['test-einfuehrung.mjs', []],
  /* 24.12.2026: mit der Maus drehte ein Klick auf die Merkhilfe die Karte um, statt das Notizfenster zu öffnen. */
  ['test-merkhilfe-maus.mjs', []],
  ['test-schneller-start.mjs', []],
  ['test-still-und-zu.mjs', []],   /* 26.12.2026: Hören bleibt nach der Antwort still, Einstellungen starten zugeklappt */
  ['werkzeuge/neue-nummer.mjs', []],   /* 26.12.2026: geänderte Dateien nur mit neuer Nummer hochladen */
  ['werkzeuge/deploy-ordner.mjs', []],   /* 26.12.2026: beim Hochladen nur Geändertes schreiben */
  ['test-gesehen-uebungen.mjs', []],
  ['test-dual.mjs', []],
  /* 20.12.2026 — der Dual und kilā („beide“) in der Satzzerlegung, beim Bauen der Karte gram-kila gefunden. */
  ['test-dual-satz.mjs', []],
  /* 11.10.2026 — die Eselsbrücken-Vorschläge bleiben neben seiner eigenen stehen.
     Elias: „sie sollen da bleiben auch wenn ich eine notiz mache". Fährt
     renderNotiz() und wkEselsbruecke() aus dem Quelltext; vier Störtests. */
  ['test-vorschlag-bleibt.mjs', []],
  /* 01.12.2026 — eine vorgeladene Aufnahme startet noch IN der Berührung (play() ohne await davor).
     Elias: „die karteikarten [werden] weiterhin in der Geräte Stimme gesprochen“. Unsichtbarer Edge,
     eine Störprobe. */
  ['test-ton-sofort.mjs', []],
  /* Ohne --schreiben misst es nur. Rot, sobald in einer Projektnotiz ein
     aelterer Abschnitt vor einem neueren steht — Elias am 22.09.2026:
     „oben, räume demtentsprechend um". */
  ['werkzeuge/notiz-umraeumen.mjs', ['--pruefen']],
  /* ⛔ Verhindert den siebzehnten Fall: in der Nacht auf den 21.08.2026 kamen
     SECHZEHN Eintraege hier dazu — acht Pruefstaende, sieben Eichungen, ein
     Pruefer. Alle waren gebaut, gepusht und nie gestartet worden, und keiner
     hat es gemerkt. Diese Pruefung meldet, wer kuenftig herumliegt.
     Ihr erster Lauf fand sofort einen echten Fall: pruefe-sprecher.js.
     [[allgemeine_regel_statt_listeneintrag]] */
  ['werkzeuge/pruefe-sammellauf.mjs', []],
  /* ⛔ Verhindert die achte Entscheidungsseite, die stumm speichert. Sechs
     von sieben waren es in der Nacht auf den 21.08.2026, zwei starben dabei
     sogar beim Laden. [[allgemeine_regel_statt_listeneintrag]] */
  ['werkzeuge/pruefe-seitenspeicher.mjs', []],
  /* ⭐ Neu am 11.10.2026: die zwei großen Regelseiten werden geteilt
     veröffentlicht (kleine Seite + Inhaltsdatei, werkzeuge/seite-teilen.mjs).
     Die Seitenprüfer lesen weiter die große Datei — dieser hier stellt sicher,
     dass die Netzfassung zusammengesetzt genau diese Datei ergibt. Sonst wäre
     alles grün und im Netz stünde etwas anderes, als geprüft wurde.
     [[werkzeug_misst_kleineren_bestand]] */
  ['werkzeuge/pruefe-netzfassung.mjs', []],
  ['werkzeuge/pruefe-schreibpfade.mjs', []],
  ['werkzeuge/pruefe-volles-programm.mjs', []],
  /* ⛔ SIEBEN PRUEFSTAENDE, DIE BIS ZUM 21.08.2026 NIEMAND GESTARTET HAT.
     Sie fahren die echte App-Logik in einem vm gegen einen DOM-Stub hoch —
     also genau das, was kein anderer Pruefer hier tut. Gefunden wurden sie
     bei der Suche nach fest eingetragenen Zahlen; ein grep nach ihren Namen
     ergab NULL Treffer ausserhalb der Dateien selbst.

     Fuenf von acht waren rot, und keiner davon wegen eines Fehlers in der
     App: dreimal hatte sich die App auf Elias' ausdruecklichen Wunsch
     geaendert (16.08. Leitner-Stufen, 17.08. Umbenennung, 18.08. Leiste
     spaeter zurueck) und der Pruefstand blieb stehen. Einmal hatte eine
     Funktion zwei Rueckgabefelder dazubekommen.

     ⭐ Ein Pruefstand ohne Aufrufer altert genauso schnell wie der Code, den
     er pruefen soll — er sagt es nur niemandem. Deshalb stehen sie jetzt
     hier. [[werkzeug_ohne_aufrufer]] */
  ['test-antwortformat.mjs', []],
  ['test-feld-ergaenzungen.mjs', []],
  ['test-lernstand-zuwachs.mjs', []],
  /* ⭐ Die Pruefung, die nicht nach Fehlern sucht, sondern nach FEHLENDEN
     VERBINDUNGEN: welchen Speicher wertet niemand aus, welche erzeugte Datei
     ist aelter als ihre Quelle. Diese Fehlerart meldet sich nie von selbst —
     alles sieht richtig aus, es passiert nur nichts. (24.08.2026) */
  ['werkzeuge/pruefe-kreislaeufe.mjs', []],
  ['test-buecher.mjs', []],
['test-vokabelabzug.mjs', []],
['test-aufgabenuhr.mjs', []],
  ['test-p1.mjs', []],
  ['test-p6.mjs', []],
  ['test-p8.mjs', []],
  ['test-taugt-nicht.mjs', []],
  ['test-karten-satz-de.mjs', []],
  ['test-antwort-kuerzel.mjs', []],
  ['test-abgelehnt-tor.mjs', []],
  /* v653 (05.10.2026): der einmalige Schritt „20 nur angetippte Karten zurück
     auf neu" — er ändert Elias' Lernstand, deshalb mit neun Störtests. */
  ['test-neu-stellen.mjs', []],
  /* v654 (05.10.2026): neue Wörter nach der Aktualität ihres Kapitels —
     Elias: „immer die aktuellsten und dann die zweit aktuellsten usw." */
  ['test-kapitel-zuerst.mjs', []],
  /* v723 (26.10.2026): drei Karten ganz ans Ende der Lernreihenfolge, auch
     aus der Lerngruppe heraus — Elias: „packe sie ganz ans ende der liste". */
  ['test-ganz-hinten.mjs', []],
  /* v656 (06.10.2026): auch beim Auffüllen einer fortgesetzten Runde bekommt
     ein neues Wort Infokarte, Übung und Abfrage — Elias zur Karte „Gast":
     „das hat keine introduction bekommen. warum?" */
  ['test-auffuellen-einfuehrung.mjs', []],
  ['test-woerterbuch-belege.mjs', []],
  ['test-langenscheidt.mjs', []],
  /* 17.09.2026: der KV-Abruf in vorrat.mjs bekommt einen zweiten Versuch. */
  ['test-kv-abruf.mjs', []],
  /* 22.09.2026: neu angehakte Kapitel — höchstens drei, länger als eine Stunde,
     dann das volle Programm (werkzeuge/neue-kapitel.mjs), mit Störtest. */
  ['test-neue-kapitel.mjs', []],
  /* 17.09.2026: Gedächtnis-Spiegel — vollständig, ohne Buchvokabeln, --pruefen wird rot. */
  ['test-gedaechtnis-spiegel.mjs', []],
  ['test-laut.mjs', []],
  ['test-tagesdeckel.mjs', []],
  ['test-wiedereinstieg.mjs', []],
  ['test-satz-tagesziel.mjs', []],
  ['test-quote.mjs', []],
  ['test-trefferflaechen.mjs', []],
  ['test-schreibweisen.mjs', []],
  ['test-p9.mjs', []],
  /* v606: Satzmodus in zwei gleich langen Teilen, fester Wechsel. */
  ['werkzeuge/pruefe-satz-teile.mjs', []],
  /* ⛔ Neu am 14.09.2026. Die Serie war bis dahin durch NICHTS abgesichert —
     test-p8 und test-p9 stubben `touchStreak` nur weg (`touchStreak:()=>{}`),
     pruefen sie also nicht. Bewacht wird hier zuerst Elias' Entscheidung, die
     Sperrfrist des Gnadentags aufzuheben: die sieht im Quelltext wie ein
     fehlender Schutz aus und wird beim naechsten Aufraeumen sonst „aus
     Vernunft" zurueckgebaut. [[wirkung_an_der_quelle_stilllegen]] */
  ['test-serie-toleranztag.mjs', []],
  /* ⛔ Neu am 14.09.2026. Elias fand eine Aufgabe, bei der zwei Antworten
     richtig waren und nur eine gewertet wurde — gemessen waren es 179 von 862
     Tipp-Aufgaben. Sein Auftrag dazu: „sorge auch dafür das bei ähnlichen
     aufgaben, ähnliche fehler nicht stattfinden." Das ist dieser Prüfer. */
  ['test-eindeutige-ziele.mjs', []],
  /* ⛔ Neu am 16.09.2026. Drei Wünsche von Elias an einem Abend, alle mit
     Bildschirmfoto: „Bestimmt?" raus („die regel soll natürlich in der app
     bleiben aber die übung im satzmodus brauche ich nicht"), die Anzahl nicht
     mehr verraten („damit man [nicht] so super leicht es einfach per
     ausschluss prinzip machen kann") und bei الْمُسْتَشْفَى die Karte zur
     unsichtbaren Endung statt der Kasra, die er vermisst hat. */
  ['test-satzmodus-schwerer.mjs', []],
  /* 25.09.2026 (v612) — Übung 15 „Endung einsetzen". Elias: „wo ich die
     richtigen endungen hinzufügen muss wie zb ki für frau oder ha und hu usw..
     also halt alle die bisher zur auswahl stehen". Auswahl live aus seinen
     Karten, Fallen (ذَلِكَ, هُنَاكَ, Verben), kein Verrat im gezeigten Wort,
     Mann/Frau bei „dein" — acht Störtests am echten Quelltext. */
  ['test-endungen.mjs', []],
  /* 25.09.2026 (v616) — Übung 14 „Pronomen einsetzen": „du", „sie", „ihr"
     auch dann, wenn das Verb danach die Person zeigt (أَنْتَ ذَهَبْتَ). Vorher
     hatten 7 der 12 Pronomen seiner Karte keinen Satz. Vier Störtests. */
  ['test-pronomen-verb.mjs', []],
  /* ⛔ Neu am 19.09.2026. Elias mit Bildschirmfoto von „Welche Regel?", wo
     vier Einträge aus dem Thema „Schrift" zur Wahl standen: „generell alle
     antowrtoptionen sind eigentlich keine regeln. was haben die hier zu
     suchen. mache das weg und alle die dem ähnlich oder gleich sind".
     Wird rot, sobald so eine Antwort wieder auftaucht — auch über einen
     neuen Eintrag, der „Überblick", „Merkhilfe" oder „so heißen" im Namen
     trägt. */
  ['test-welche-regel.mjs', []],
  /* ⛔ Neu am 27.10.2026. Elias' Eingang vom 25.10. zu „Welche Regel?" (bintu in
     hadhihi bintu l-mudarrisi, zur Wahl auch „muḍāf erkennen" und „Iḍāfa"): „Die
     Distraktoren sind keine echten Falschantworten, sondern Beschreibungen
     derselben Regel." Wird rot, sobald eine falsche Antwort an der Stelle mit der
     richtigen gilt (uebungMitWahr() und neun feste Stichproben), denselben Namen
     vor der Klammer trägt oder ohne Namenstreffer aus einem anderen Thema kommt.
     Dazu ein Wort mitten in einer Iḍāfa-Kette (zweites UND erstes Glied), und
     ⛔ jedes NEUE Paar „richtige → falsche Antwort" (neue Regel, neu markierter
     Satz) ist rot, bis jemand es gelesen hat — Liste GEPRUEFT im Test, 363 Paare
     am 27.10.2026. Lexikon wie in der App, mit den Buchvokabeln. Zehn Störtests
     und eine Gegenprobe mit `--stoertest` (rund eine Minute, deshalb nicht hier). */
  ['test-welche-regel-eindeutig.mjs', []],
  /* ⛔ Neu am 19.09.2026. Elias: „die beiden sind wie mudaf, wenn das der fall
     ist dann ist das ja auch grundsätzlich richtig" und „lass die zwei dann
     gelten und auch andere ähnliche ortangaben oder zeitangeben" — Orts- und
     Zeitangaben vor einem Genitiv zählen in „Tippe alle مُضَافٌ an" mit, und
     „Warum?" zeigt seine Karte „Ortsangabe als مُضَافٌ". */
  ['test-zarf-als-mudaf.mjs', []],
  /* ⛔ Neu am 15.09.2026. Die drei Quran-Ringe auf dem Startbildschirm nannten
     eine Sure und fuehrten auf die Liste aller 114. Elias mit Bild: „ich will
     das die jeweiligen koran suren mich direkt zu den jeweiligen suren
     bringt." Faellt das `sure`-Feld spaeter weg, bricht nichts sichtbar —
     der Knopf landet nur wieder einen Bildschirm zu frueh. */
  ['test-surenringe.mjs', []],

  /* ⛔ Neu am 15.09.2026. Beide bewachen einen Prüfer, der zu UNRECHT rot
     wurde — und das ist eine eigene Fehlerart: ein Werkzeug, das regelmäßig
     ohne Grund meldet, wird beim dritten Mal überlesen, und dann auch an dem
     Tag, an dem es recht hat.

     `luecken-ohne-commit` hält fest, dass ein Tag ohne Commit kein Befund ist
     (der Sonntagslauf um 13:00 traf genau das). `freischaltung-abfragemarke`
     hält fest, dass eine Abfrage ohne Änderung trotzdem eine Abfrage ist.

     ⚠️ Der zweite ruft `vorrat.mjs --knapp` dreimal auf und braucht darum
     rund eine halbe Minute — bewusst in Kauf genommen: er prüft auch den
     kaputten Fall (Marke ist kein JSON), und das ist der Pfad, der sonst nie
     jemand ansieht. */
  ['test-luecken-ohne-commit.mjs', []],
  ['test-freischaltung-abfragemarke.mjs', []],
  /* 15.09.2026: Elias hoerte Sure 97 in der Schleife und es stockte jeden
     Rundlauf an derselben Stelle — das Vorladen kannte die Schleife nicht.
     Der Ton selbst ist nicht pruefbar (der Pane darf keinen machen), also
     prueft dieser Test die Entscheidung. */
  ['test-quran-vorladen.mjs', []],
  /* Die Pause zwischen zwei Ayat (v625, 26.09.2026): Stille messen, den
     nächsten Vers vorziehen, den alten ausklingen lassen — mit Störtests. */
  ['test-quran-uebergang.mjs', []],
  /* ⭐ Neu am 02.10.2026, drei Sätze von Elias zur täglichen Koran-Aufgabe:
     vom Ring in die Sure und mit EINEM „zurück" wieder auf den Start („lande
     ich … beim koran und nicht auf dem starbildschirm"), der Sprung auf die
     zufällige Seite hält ihren ersten Vers an der Kopfleiste („direkt am
     anfang der seite"), und die Seitentrennung steht auch im Kästchenmodus.
     Schneidet showScreen(), oeffneSureVomRing(), zeigeVersNachAufbau() und
     haltVersOben() aus den echten Dateien; fünf Störtests. */
  ['test-quran-ring-weg.mjs', []],
  /* ⭐ Neu am 02.10.2026. Elias: „dabei haben sich zwei benachrichtigungen
     überlappt … das soll jedenfalls nicht so sein." Zwei Banner zur selben
     Zeit („Sitzt!" und „Zurückerobert") lagen aufeinander; feierBannerPlatz()
     rückt das neue unter das alte. Schneidet feierBanner() aus js/feier.js
     und prüft die CSS-Regel mit, auf der die Rechnung steht; drei Störtests. */
  ['test-feier-banner.mjs', []],
  /* ⭐ Neu am 02.10.2026 (v641). Auf meine Frage „Soll bei einer zurückgeholten
     Karte nur ‚Zurückerobert' kommen? Dann fällt das Konfetti weg." sagte
     Elias: „ja". Eine Karte, die aus Box 5 oder höher gefallen war, bekommt
     beim Wiederaufstieg kein „Sitzt!" mehr. Lädt js/feier.js ganz und prüft
     die Aufrufstelle in rate(); vier Störtests. */
  ['test-zurueckerobert-allein.mjs', []],
  /* ⛔ Neu am 02.10.2026. Elias: „kann ich mein tagesziel wieder auf 10 stellen?
     guck mal nach ob ich jetzt schon kann". werkzeuge/lernlast.mjs meldete dazu
     „eine Wiederholung wartet seit 28 Tagen — Tagesziel erhöhen?" — falsch: es
     zählte ausgeblendete Fachbegriffe und andere Einträge mit, die die App ihm
     gar nicht vorlegt (echt: 12 Tage). Der Test baut seinen Fall als kleinen
     Stand nach und lässt das echte Werkzeug darauf laufen; sechs Störtests. */
  ['test-lernlast.mjs', []],
  /* 04.10.2026 (v642) — Übung 17 „Satzbau". Elias, Google Tasks: „Wörter haben
     und satzbau selber machen sodass man den Satz selbst bildet". Die Bausteine
     sind die Wörter des belegten Satzes ohne Satzzeichen, erst ab drei Wörtern,
     keine Zitat-Sätze, keine Aufzählungen; richtig ist die Reihenfolge des
     Satzes, zwei gleiche Wörter sind austauschbar, ein halber Satz wird nicht
     gewertet; das Deutsche steht lesbar an der Frage. Der Ablauf läuft an einem
     mitschreibenden DOM durch renderUebung(); 17 Störtests am echten Quelltext. */
  ['test-satz-bauen.mjs', []],
  /* Übung 16 „Welcher Plural?" (04.10.2026): jede Lösung gegen die Karte
     nachgerechnet, unklare Karten bleiben draußen; sechs Störtests. */
  ['test-plural-uebung.mjs', []],
  /* 13.10.2026 — die Mehrzahl auf der Lernkarte. Elias: „irgendwie brauche ich da eine
     lösung langfristig" · „man könnte auch ab box 4 den plural verlangen aber auch nur da
     wo es regelmässig ist". Bewacht vor allem die Ausnahmen: ohne seine Schalter ändert
     sich nichts, das zweite Tippfeld steht nur bei regelmäßiger Mehrzahl, und die
     Einordnung bleibt an einer Stelle. 25 Fälle, 20 Störtests, dazu seine echten Karten. */
  ['test-plural-karte.mjs', []],
  ['test-plural-fern.mjs', []],
  /* Übung 17 „Verb einsetzen" (13.10.2026): keine selbst konjugierte Form (jede
     der 169 gegen den Abzug der Nachschlagetabellen UND gegen Stamm + Endung des
     Lehrers), nichts geraten, das Dreierpaket in der Rückmeldung, Falsches kommt
     noch einmal; fünfzehn Störtests. */
  ['test-verb-einsetzen.mjs', []],
  /* Übung 18 „Mehrzahl einsetzen" (13.10.2026): keine selbst gebildete Form (jede
     Knopf-Form steht so auf einer seiner Karten), keine Zahlwörter, die Lösung ist
     das Wort im Buchsatz, derselbe Klang zuerst; neunzehn Störtests. */
  ['test-mehrzahl-einsetzen.mjs', []],
  /* Funktionsanzeige der Infokarte (13.10.2026): keine Zeile eines ANDEREN Wortes mit
     denselben Buchstaben — eine Verbkarte zeigt nur „Verb", die Karte trennt keine
     Vorsilbe ab, ein Nomen mit Tanwin bekommt nichts aus den Listen; im Satz wird eine
     Vorsilbe nicht vor Sukun oder Schadda abgetrennt. Misst die 255 Karten der
     Koran-Gruppe und alle Buchkarten; achtzehn Störtests. */
  ['test-funktionsanzeige.mjs', []],
  /* Gruppe „Koran häufigste" (13.10.2026, Punkt 2f): Eselsbrücken und Sätze entstehen aus
     Vorlagen mit Verweisen (werkzeuge/koran-vorlagen/). Der erste hält die Vorlagen frei von
     Arabisch und gegen das Ausgelieferte (wortgleich, zeichengleich, jede Markierung); der
     zweite eicht die vier Umformungen der Sätze am Satzbestand und wird bei einer NEUEN
     Abweichung rot. Ohne seine Buchabzüge laufen beide nur so weit, wie es ohne geht. */
  ['werkzeuge/pruefe-koran-vorlagen.mjs', []],
  ['werkzeuge/eiche-koran-satz.mjs', []],

  /* ⛔ Neu am 06.09.2026. Der Hifz-Stand ist das Einzige in dieser App, das
     Elias sich WIRKLICH erarbeitet hat — auswendig gelernte Suren. Er lief
     bis dahin ueber den Blockersatz und ging beim Geraetewechsel verloren.
     Der Test misst genau seinen Fall: Handy markiert Sure 99, Tablet Sure 112. */
  /* ⛔ Neu am 07.09.2026. Der Tausch LOESCHT eine Karteikarte — was daran
     haengt (Fortschritt, Notiz, eigene Eselsbruecke) ist selbst erarbeitet
     und nicht wiederherstellbar. Ein Fehler hier ist kein
     Schoenheitsfehler, sondern ein Verlust. */
  ['test-dublette.mjs', []],
  /* ⭐ Neu am 11.10.2026: die Wortgruppe „Koran häufigste". Elias: „wörter die ich
     bereits kann sollen nicht doppelt kommen … sollen auf den selben stand gebracht
     werden" und „da sollen erstmal die wörter kommen die am häufigsten sind". Hält
     Liste und Datendatei gegeneinander und fährt koranKartenEinordnen() und
     neueZuerst() aus dem Quelltext — mit Störtests. */
  ['test-koran-haeufig.mjs', []],
  /* ⭐ Neu am 23.10.2026 (v710). Elias: „… als ich dann wieder zu dem hören gekommen bin
     wurden mir nicht mehr die altern vokabeln angezeigt sondern die näcshte runde. das
     möchte ich nicht." Fährt die echte App im Browser: Antwort tippen, zur Suche, zurück —
     dieselbe Frage muss dastehen. Störtest mit `--hoeren <alte hoeren.js>`. */
  ['test-hoeren-fortsetzen.mjs', []],
  /* ⭐ Neu am 24.10.2026 (v711). Elias zu 11:41 und 12:11: „auch das hier in sura yusuf
     vers 11 sollte aussehen wie quran.com" und „die hohle raute wird nur in 2 versen
     vertreten, nicht drei". Fährt den echten Leser: genau zwei Wörter in Scheherazade New,
     41:44 bleibt, sonst kein Zeichen anders. Störtest mit `--quran <alte quran.js>`. */
  ['test-quran-raute.mjs', []],
  /* ⭐ Neu am 24.10.2026 (v714). Elias: „das sin oben drüber wird plötzlich abgeschnitten,
     fix das an beiden stellen. 75/27 und 83/14". Fährt den echten Leser sechsfach
     vergrößert: markiert fehlt kein Pixel, das Wort bleibt verbunden, auch auf der Karte.
     Störtest mit `--mark <alte quran-markierung.js> --index <alte index.html>` (v713). */
  ['test-quran-sin-markierung.mjs', []],
  /* 08.11.2026, Elias zu 93:4: „hier wird das alif nicht markiert, das muss gefixt werden" —
     ein markiertes Alif im Lām-Alif färbt die ganze Ligatur. */
  ['test-quran-lamalif-farbe.mjs', []],
  ['test-koransatz-karte.mjs', []],
  ['werkzeuge/koran-satzverse-suchen.mjs', ['--bereich']],
  /* ⭐ Neu am 16.09.2026. Elias zu „„Plural" steht an einer Zahl, wo keiner
     ist": „das auch" (selbst mit den Wörterbüchern entscheiden). Schneidet
     plBeschriftung() und bauePluralKarte() aus js/kern.js und legt die
     Beschriftung „bei weiblichem Nomen" per Störtest still. */
  ['test-zahlwort-form.mjs', []],
  ['test-auswahl-einzelnfrei.mjs', []],
  /* v657 (07.10.2026): getippt wird nur noch, wenn die Karte auf Deutsch fragt —
     Elias: „ich möchte ab jetzt nur noch wenn mir die deutsche seite kommt das
     arabische hinschreiben". Der Vorgänger test-tippen-beide-richtungen.mjs
     prüfte den Vergleich der deutschen Eingabe, den es seitdem nicht mehr gibt. */
  ['test-tippen-nur-arabisch.mjs', []],
  /* ⭐ Neu am 11.09.2026 abends. Elias: „wenn wir die ersten zwei boxen nur auf
     arabisch anzeigen lassen und ab box 3 wieder gemischt machen" — „arbeite
     erstmal daran". Schneidet cardDirection() aus js/lernen.js, zieht je 400
     Karten pro Box und legt Grenze, Gemischt und die feste Richtung je Karte
     per Störtest still. */
  ['test-richtung-nach-box.mjs', []],
  ['test-quote-karteikarten.mjs', []],
  ['test-arabicroots-differenz.mjs', []],
  /* 23.10.2026 (v707) — „schwer" zählt bei arabicroots zur Hälfte als gewusst.
     Elias: „dass es bei arabicroots die hälfte davon als gewusst eingetragen
     wird und die andere als nicht nicht gewusst". Fährt die ganze js/lernen.js
     (answer()), schickeNachArabicroots() und offeneVersuche()/onRequest() aus
     dem Quelltext; elf Störtests. */
  ['test-schwer-halb.mjs', []],
  ['test-hifz-sync.mjs', []],  ['test-sync.mjs', []],
  ['test-sync-anzeige.mjs', []],
  ['test-wurzel.mjs', []],
  ['test-stimme.mjs', []],
  /* ⭐ Neu am 09.09.2026: `arabischInSeite()` laeuft EINMAL ueber jede erzeugte
     Seite und verpackt dort die arabischen Laeufe — vier Entscheidungsseiten
     zeigten „X → Y" verkehrt herum (19 + 49 + 60 + 7 Paare). Ein Muster, das
     ueber fertiges HTML laeuft, muss beweisen, dass es Attribute, <script> und
     <style> in Ruhe laesst; genau das steht in diesem Test. */
  ['test-arabisch-hervorheben.mjs', []],
  /* ⭐ 26.10.2026: die Kategorien-Seite zählt nur Sätze, die er im Satzmodus
     sieht (Elias: „damit nur Sätze zählen, die ich schon sehen kann"), und baut
     ohne gültige Messung nicht. Ohne Browser, mit gestellten Messungen. */
  ['test-satzmodus-sichtbar.mjs', []],
  /* ⭐ 26.10.2026: ein leer gespeichertes Feld verdeckt nur, was er absichtlich geleert hat
     (Elias: „die zwei Karten sollen ihren Beispielsatz wieder zeigen"). Echte js/kern.js im vm. */
  ['test-leer-gewollt.mjs', []],
  /* ⭐ VIER EICHUNGEN, die bis zum 21.08.2026 ebenfalls niemand gestartet hat.
     Sie halten Grenzfaelle fest, die teuer erkauft wurden — etwa die
     Zahlwort-Trennung, deren erster Entwurf 8 von 9 Faellen in beide
     Richtungen falsch traf.

     ⛔ ES SIND VIER VON SIEBEN, und der Unterschied ist der ganze Punkt:
     diese vier lesen die Bedingung, die sie pruefen, AUS DER QUELLDATEI.
       eiche-datumsmuster      <- werkzeuge/pruefe-datumsangaben.mjs
       eiche-fragenreihenfolge <- werkzeuge/vorrat.mjs, data/feld-ausnahmen.js
       eiche-wortart-knopf     <- werkzeuge/wartungsfragen-artefakt.mjs
       eiche-zahlplural        <- validate.js (const ZAHLWORT)

     ⭐ Am 21.08.2026 trugen DREI von ihnen ihre Bedingung als Kopie und
     prueften damit sich selbst. Alle drei sind seither umgebaut:
       eiche-harf-jarr      liest harf-jarr-fi-ala-01 aus pruefe-markierungen.js
       eiche-plural-beleg   prueft ihre Fassung gegen werkzeuge/aussenbelege.mjs
       eiche-taschkil-beleg laedt harakaAnStelle aus werkzeuge/aussenbelege.mjs

     ⛔ Bei der letzten war es kein blosser Vorsichtsfall: ihre Kopie WICH
     BEREITS AB. Ihrem DIA fehlten U+200E und U+200F, die beiden
     RTL-Steuerzeichen, die aussenbelege.mjs ueber seine Konstante STEUER
     sehr wohl entfernt — sie prueft also ein anderes Skelett als das, was
     laeuft, und meldete trotzdem gruen. Dazu stand SCH als /ّ/ statt
     /\u0651/ da, obwohl die Quelle eine Zeile darueber ausdruecklich davor
     warnt („Als \u-Folgen, nie sichtbar kopiert").
     [[handliste_neben_echter_quelle]] [[zeichenklasse_nie_sichtbar_kopieren]]

     ⭐ eiche-zahlplural sagt diese Lehre in seinem eigenen Kopf („Die Regex
     wird NICHT nachgebaut, sondern aus validate.js gelesen") — sie war beim
     Bauen also bekannt und ist bei den drei anderen trotzdem nicht
     angewandt worden.

     Stoertest vor dem Eintrag: in validate.js Z. 205 „|drei|" aus der
     ZAHLWORT-Regex entfernt (Gegenprobe: 0 Treffer danach) -> die Eichung
     meldet „2 Abweichungen, die Zahlwort-Pruefung trifft nicht mehr, was
     sie soll". Danach per cp zurueck, sha256 gegengeprueft. */
  ['werkzeuge/eiche-harf-jarr.mjs', []],
  ['werkzeuge/eiche-datumsmuster.mjs', []],
  ['werkzeuge/eiche-plural-beleg.mjs', []],
  ['werkzeuge/eiche-taschkil-beleg.mjs', []],
  ['werkzeuge/eiche-fragenreihenfolge.mjs', []],
  ['werkzeuge/eiche-wortart-knopf.mjs', []],
  ['werkzeuge/eiche-zahlplural.mjs', []],
  /* ⭐ v633 (30.09.2026): seine Duas als Anker. Die Eichung stoert eine KOPIE des
     echten pruefe-eselsbruecken.js (eine Zeile eingefuegt) und verlangt Rot bei
     falschem Dua-Wortlaut, bei einem Versrest von 28:24 und ohne data/duas.json —
     und Gruen, solange die Ausnahme in Abschnitt 7 steht. Datendateien fasst sie
     nicht an. */
  ['werkzeuge/eiche-dua-zitate.mjs', []],
  /* 11.10.2026 — die Ersatzdatenbank. Elias: „1:1 ersatzdatenbank von den
     vokabeln die alle nicht von mir stammen … genauso organisiert … wie die bei
     arabicroots damit man … nahtlos wechseln kann ohne probleme", und zum
     Deutsch: „für das deutsche will ich im optimalfall auch eine quelle haben".
     pruefe-ersatz.mjs bewacht den lokalen Ordner data-ersatz/: dieselben
     Kennungen, Kapitel und dieselbe Reihenfolge wie im Bestand (daran haengt
     sein Lernstand), zu jeder Angabe eine Fundstelle, keine davon arabicroots.
     Exit 0 auch mit offenen Plaetzen und auch OHNE den Ordner (er ist lokal und
     fehlt auf jedem anderen Rechner) — rot wird er nur bei einem Widerspruch.
     eiche-ersatz.mjs baut eine Probe in einem Wegwerfordner und verlangt Rot
     bei jedem eingebauten Fehler (Karte ohne Deutsch, Angabe ohne
     Fundstelle, Fundstelle arabicroots, Reihenfolge, Kapitel, fremde Kennung …)
     und Gruen beim Grundstand; die echte data-ersatz/ fasst sie nicht an.
     12.10.2026: eiche-ersatz-zuordner.mjs bewacht die REGELN, nach denen ein
     Platz von selbst als belegt gilt (ersatz-zuordnen.mjs, ersatz-bauen.mjs):
     eine winzige Welt aus sechs Karten und sechs Woerterbucheintraegen in
     einem Wegwerfordner, jede Karte eine Stoerung — andere Vokalzeichen, kein
     Eintrag, zwei gleiche Eintraege, andere Wortart, Deutsch deckt sich nicht.
     Keine davon darf belegt werden; eine Handangabe ohne Quelle haelt den Bau
     an. Gegenprobe beim Bau des Tests: mit je einer ausgeschalteten Regel
     (in einer Kopie der Werkzeuge) wurde er rot.
     12.10.2026, spaeter: eiche-ersatz-bama.mjs eicht den Abgleich gegen
     Buckwalters Stammliste (ersatz-bama-lib.mjs, ersatz-bama-abgleich.mjs) und
     die Wurzelformen fuer Lanes Lexikon (ersatz-lane.mjs) — Elias zu den
     Plaetzen ohne Quelle: „guck nach weiteren möglichkeiten sie zu besorgen".
     Feste Faelle laufen immer; ob der Abgleich an einem ganzen Buch die
     gewoehnlichen Woerter trifft (und ein erfundenes nicht), nur mit der lokal
     abgelegten Liste — fehlt sie, steht „ÜBERSPRUNGEN" da, kein stilles Gruen. */
  ['werkzeuge/pruefe-ersatz.mjs', ['--knapp']],
  ['werkzeuge/eiche-ersatz.mjs', []],
  ['werkzeuge/eiche-ersatz-zuordner.mjs', []],
  ['werkzeuge/eiche-ersatz-bama.mjs', []],
  /* 12.10.2026, abends — der Wechsel auf die Ersatzdatenbank als EIN Befehl mit
     Rueckweg (ersatz-wechsel.mjs; umgeschaltet wird nur auf Elias' Wort). Elias:
     „und könnten wir diese jederzeit nahtlos verwenden? also auch in bücher und
     kapiteln und so aufgeteilt usw.. und auch einsatzbereit". Der Test laeuft in
     Wegwerfordnern mit den echten Skripten: hin und zurueck, danach steht data/
     Byte fuer Byte da wie vorher; nach dem Wechsel schreibt der Abzug nach
     data-abzug/ statt ueber die Ersatzkarten; das Paket darf nur um die
     benannten Plaetze kleiner werden (WEGGELASSEN in datenquelle.mjs) und nur,
     wenn umgeschaltet ist. Drei Stoertests im Test selbst; beim Bau dazu 14
     Verfaelschungen der Werkzeuge in einer Kopie, jede machte ihn rot. Am echten
     Ordner prueft er nur lesend, dass data/, data-abzug/ und die Karten
     zusammenpassen und dass data/ nach einem Wechsel auf dem Stand von
     data-ersatz/ ist. */
  ['werkzeuge/test-ersatz-wechsel.mjs', []],
  /* 26.12.2026 — die vier Vorlesestimmen gehen beim Bündeln und Hochladen nicht still verloren (in Talib fehlten sie an
     diesem Tag 80 Minuten online, hier steckte dieselbe Lücke). Kopien in einem Wegwerfordner, lädt nichts hoch. */
  ['werkzeuge/test-stimmen-dabei.mjs', []],
  /* 12.11.2026 — die App im unsichtbaren Edge (werkzeuge/browser.mjs, nichts installiert):
     jeder Bildschirm, Lernen, Satz-Modus, Hören, Suche, Service-Worker-Vorrat, Konsole, bei
     375 und 1024 px, dazu EINMAL pruefe-oberflaeche.js (siehe NUR_IM_BROWSER unten: läuft
     damit doch, nur nicht unter node). Elias, in der Sitzung zur Russisch-App: „mach den 5ten
     prüfer auch für arabisch". Rund eine Minute. */
  ['werkzeuge/pruefe-durchklicken.mjs', []],
  /* 12.11.2026 — jede Satz-Modus-Aufgabe aller 21 Übungen in sich stimmig (Lösung ist ein Knopf,
     keine zwei gleich aussehenden Knöpfe, Stelle im Satz vorhanden), auch mit „alle Karten
     bekannt" (nur im Probe-Browser). Elias: „mach prüfer 1 für arabisch". Rund 3 Sekunden. */
  ['werkzeuge/pruefe-aufgaben.mjs', []],
  /* 18.12.2026 — spielt jede Satzmodus-Übung und „Gemischt“ durch, richtig und falsch: „Weiter“ kommt,
     die Wertung stimmt, nach jeder falschen Antwort steht eine Regel. Elias: „alles durchgeklickt und
     probiert werden sowohl richtige als auch falsche antworten und geguckt werden ob dann auch die
     regeln angezeigt werden damit man sich korrigieren kann“. Hier eine Stichprobe von 8 Aufgaben je
     Übung; alles zusammen steht im Kopf der Datei. Der Störtest nimmt die Regeln weg. */
  /* 19.12.2026 — in der Geschichte kommt Falsches am Ende des Textes wieder. Elias: „Ja, am Textende“. */
  ['werkzeuge/pruefe-falsch-textende.mjs', []],
  /* 19.12.2026 — vor jeder neuen Regel kommt einmal ihre Karte (uebungErstRegel). Elias: „mach so bei allen
     apps“. Alle Aufgaben durch renderUebung(), dazu der Weg über die Zurück-Taste; vier Störproben. */
  ['werkzeuge/pruefe-erst-regel.mjs', []],
  ['werkzeuge/pruefe-regelkarte-zahl.mjs', []], // 23.12.2026: wie oft die Regelkarte kommt (Elias)
  ['werkzeuge/satzmodus-durchspielen.mjs', ['--teil', '1', '--je', '8', '--port', '8394']],
  ['werkzeuge/satzmodus-durchspielen.mjs', ['--stoertest', '--teil', '1', '--je', '5', '--nur', 'satz-bauen,uebersetzen', '--port', '8395']],
  /* 18.12.2026 — im Satzmodus liegt nach einer falschen Antwort nichts unter oder über den festen Knöpfen,
     und ein Doppeltipp auf Schließen schließt nur die Regelkarte. Vorher: 269 von 269 Regeln bei 375 × 667
     unter den Knöpfen, 114 Schilder über „Beenden“ oder „Weiter“. Elias: „manchmal kommt kein weiter knopf“. */
  ['werkzeuge/pruefe-satzmodus-knoepfe.mjs', []],
  ['werkzeuge/pruefe-satzmodus-knoepfe.mjs', ['--stoertest', '--je', '4', '--port', '8398']],
  /* 18.12.2026 — beim ersten Öffnen rückt nichts nach, und kein Fenster flackert. Elias: „hier wenn ich den
     lernmodus das erste mal auf mache dann verrückt das immer ein kleines bisschen“. */
  ['werkzeuge/pruefe-spruenge.mjs', []],
  ['werkzeuge/pruefe-spruenge.mjs', ['--stoertest', '--port', '8407']],
  ['test-einblenden-ohne-flackern.mjs', []],
  /* 13.11.2026 — das Übungs-Nachschlagewerk (uebungLexikon) führt jede Mehrzahl zur Einzahlkarte, nie
     zu einer Mehrzahlkarte. Vorher hatte Übung 18 dadurch 0 Aufgaben. Elias: „ja prüfe, vielleicht
     einen prüfer dafür mcahen aber idk". Rund 10 Sekunden. */
  ['werkzeuge/pruefe-lexikon-einzahl.mjs', []],
  /* 15.11.2026 — Kapitel im Überblick und Thementafeln: jedes arabische Wort darin steht wörtlich in
     seinen Regeln oder Buchsätzen, alle Regel-Kennungen gibt es, nichts wird gespeichert. Elias:
     „ich möchte im prinzip die grammatik regeln als übersicht haben … so wie auch bei der russich
     app". Unter einer Sekunde. */
  ['werkzeuge/pruefe-uebersichten.mjs', []],
  /* 15.11.2026 — Mensch oder Ding: jedes Nomen mit Mehrzahl steht in genau einer der unsichtbaren
     Listen (js/uebung.js), Engel und Dschinn nie bei den Dingen. Elias: „alles was menschlich ist
     das kannst du im code irgendwie markieren (ohne das ich es sehe) und einen prüfer machen". */
  ['werkzeuge/pruefe-mensch-ding.mjs', []],
  /* 15.11.2026 — Übung 19 „Mehrzahl von Dingen" (Kapitel 16): Ding → هَذِهِ, Mensch → هَؤُلَاءِ,
     nur eingeordnete Nomen aus seinen Karten. Elias auf den Entwurf: „ja bau so". */
  ['test-mehrzahl-dinge.mjs', []],
  /* 17.11.2026 — Hörmodus: derselbe Ton ab dem dritten Abspielen langsamer, Zähler je Wort (in der
     laufenden App, Sprachausgabe abgefangen, Störtest). Elias (Eingang 16.11.): „beim 3. Mal reduziert". */
  ['werkzeuge/pruefe-hoer-langsam.mjs', []],
  /* 19.12.2026 — keine Karte zweimal in einem Hörlauf. Elias: „fix das auch bei allen apps“. Mit Störtest. */
  ['werkzeuge/pruefe-hoer-doppelt.mjs', []],
  /* 19.12.2026, aus Talib — jede Karte lässt sich freischalten; Übung 3 erklärt Besitz-Ketten. Mit Störproben. */
  ['test-satz-ohne-lesemodus.mjs', []],
  ['werkzeuge/pruefe-abgleich-luecke.mjs', []],
  ['werkzeuge/pruefe-reihenfolge.mjs', []],
  /* 20.12.2026: jede Dualkarte „zwei …“, Wurzeln gegen den Corpus und die Berichtigungen */
  ['werkzeuge/pruefe-dual-zwei.mjs', []],
  ['werkzeuge/pruefe-wurzeln.mjs', []],
  ['werkzeuge/pruefe-wort-antippen.mjs', []],
  ['werkzeuge/pruefe-freischalten.mjs', []],
  ['werkzeuge/pruefe-besitz-kette.mjs', []],
  /* 17.11.2026 — Box-Rechnung: Box 1–7 × fällig/vorgezogen × 4 Knöpfe + Lerngruppe, 64 Fälle, mit
     Störtest (gebaut von der Sitzung „Russisch Vokabeltrainer App"). Elias (Eingang 16.11.): „Den
     Arabisch-Trainer auf dieselbe Schwachstelle prüfen und denselben Test dort einsetzen." */
  ['werkzeuge/pruefe-boxen.mjs', []],
  ['werkzeuge/pruefe-loeschen-buchkarte.mjs', []],
  /* 17.11.2026 — jede der 114 Suren hat ihre deutsche Bedeutung (Feld `de`, Quelle deutsche Wikipedia,
     Elias: „Ja, Wikipedia") und js/quran.js zeigt sie in Liste, Zeile unter dem Kopf und Suche. */
  ['werkzeuge/pruefe-surenbedeutung.mjs', []],
  /* 08.12.2026 — „Jetzt lernen“ baut auch bei 0 Fälligen eine Runde (unsichtbarer Browser, Störtest;
     übernommen aus dem Russisch-Trainer). Elias (Eingang 06./07.12.): „Man soll immer lernen können,
     auch wenn heute nichts mehr fällig ist.“ */
  ['werkzeuge/pruefe-weiterlernen.mjs', []],
  /* 17.12.2026 — Übung 23 „Verneinung einsetzen“: مَا vor der Vergangenheit, لَا vor der Gegenwart, nur an
     Sätzen mit verb-verneinung-01 (unsichtbarer Browser, Störtest). Elias: „Ja, bauen“. */
  ['werkzeuge/pruefe-uebung-verneinung.mjs', []]
];

/* ⛔ pruefe-oberflaeche.js läuft NICHT unter node — es prüft die laufende App
   und braucht Browser, DOM und localStorage. Sein Exitcode 3 heißt „falsch
   aufgerufen", nicht „Fehler gefunden". Es hier mitlaufen zu lassen hieße,
   jeden Lauf mit einem falschen Rot zu beginnen.
   ⭐ Seit 12.11.2026 läuft er trotzdem in jedem Sammellauf mit: werkzeuge/pruefe-durchklicken.mjs
   öffnet die App in einem unsichtbaren Edge mit leerem Profil und führt ihn dort aus. */
const NUR_IM_BROWSER = ['pruefe-oberflaeche.js'];

/* ⭐ test-p8.mjs stand bis zum 21.08.2026 NICHT in der Liste oben: es
   stuerzte beim Laden ab, und ein Rot, das immer da ist, liest irgendwann
   niemand mehr. Seit es 22/22 meldet, laeuft es mit.

   Der Weg dorthin steht im Pruefstand selbst; hier nur das, was fuer die
   Liste wichtig ist: zehn der test-*.mjs fahren die ECHTE App-Logik in
   einem vm gegen einen DOM-Stub hoch. Bricht einer, liegt der Fehler
   haeufiger im Pruefstand als in der App — von den fuenf roten waren es
   fuenf von fuenf. Erst lesen, was er misst, dann die App verdaechtigen.
   [[testfehler_kann_echten_mangel_zeigen]]

   ⚠️ `test-lernstand-zuwachs.mjs` gehoert NICHT dazu: er laedt keine App,
   sondern schneidet den Entscheidungsblock aus `werkzeuge/vorrat.mjs`
   heraus und fuehrt ihn mit gestellten Staenden aus. Passt sein Anker
   nicht mehr genau 1x, bricht er mit Exitcode 3 ab, statt gruen zu
   werden. Die Zahl oben stand bis zum 21.08.2026 auf „acht" —
   nachgezaehlt waren es zehn. [[stand_besteht_aus_mehreren_zahlen]] */

/* ---------- Wer prueft, ob jeder Pruefer aufgerufen wird? (09.09.2026) ----------

   ⛔⛔ Der Fehler, den diese Datei an zwei Stellen selbst beschreibt („Ohne
   diese Zeile haette pruefe-muster.mjs keinen Aufrufer … gebaut, gepusht,
   ausgeliefert — und nie gestartet"), wurde bisher von NIEMANDEM gemessen. Ein
   neuer Pruefer, den man einzutragen vergisst, faellt nicht auf: der
   Sammellauf meldet gruen, weil er ihn gar nicht kennt.
   [[werkzeug_ohne_aufrufer]] [[allgemeine_regel_statt_listeneintrag]]

   ⭐ Gemessen am 09.09.2026: 35 in werkzeuge/, 40 im Wurzelordner, keiner
   fehlte. Die Pruefung kostet einen readdir und haelt das so. */
{
  const inListe = new Set(PRUEFER.map(([rel]) => rel));
  const vergessen = [];
  for (const f of fs.readdirSync(path.join(REPO, 'werkzeuge')))
    if (/^(?:pruefe|eiche|test)-.*\.mjs$/.test(f) && !inListe.has('werkzeuge/' + f)) vergessen.push('werkzeuge/' + f);
  for (const f of fs.readdirSync(REPO))
    if (/^(?:pruefe|test)-.*\.(?:js|mjs)$/.test(f) && !inListe.has(f) && !NUR_IM_BROWSER.includes(f)) vergessen.push(f);
  if (vergessen.length){
    console.log('');
    console.log('⛔ ' + vergessen.length + ' Pruefer stehen im Ordner, aber NICHT in der Liste oben —');
    console.log('   sie sind gebaut und laufen nie:');
    vergessen.forEach(f => console.log('     ' + f));
    console.log('   Eintragen (mit einem Satz, wozu) oder loeschen. Ein dritter Weg waere,');
    console.log('   sie liegen zu lassen und zu vergessen — genau das soll das hier verhindern.');
    console.log('');
  }
}

/* ⭐ 24.12.2026 — zu viert statt einzeln. Vorab gleichzeitig laufen nur Pruefer, die nichts schreiben, keinen Browser und keinen Anschluss
   oeffnen und kein anderes Programm starten (am eigenen Quelltext abgelesen). Alle uebrigen laufen danach einzeln wie bisher, damit kein
   Stoertest einem anderen Pruefer die Datei unter den Fuessen aendert. Reihenfolge und Urteil bleiben gleich. `--einzeln` schaltet es ab. */
const VORAB = new Map();
if (!process.argv.includes('--einzeln')){
  const allein = /child_process|browser\.mjs|chrome|listen\(|fetch\(|https?\.|(write|append)File|createWriteStream|rename(Sync)?\(|copyFile|unlink|rmSync|mkdir|utimes/i;
  const schlange = PRUEFER.map((p, i) => [i, ...p]).filter(([, rel]) => { try { return !allein.test(fs.readFileSync(path.join(REPO, rel), 'utf8')); } catch { return false; } });
  const arbeiter = async () => { for (let n; (n = schlange.shift());) await new Promise(fertig => {
    const [i, rel, args] = n;
    execFile('node', [rel, ...args], { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }, (e, raus, fehler) =>
      { VORAB.set(i, { code: e ? (typeof e.code === 'number' ? e.code : -1) : 0, aus: e ? (raus || '') + (fehler || '') : raus }); fertig(); });
  }); };
  await Promise.all([1, 2, 3, 4].map(arbeiter));
  console.log('  ' + VORAB.size + ' Pruefer liefen gleichzeitig, ' + (PRUEFER.length - VORAB.size) + ' laufen jetzt einzeln.');
}
const ergebnisse = [];
for (const [nr, [rel, args]] of PRUEFER.entries()){
  const datei = path.join(REPO, rel);
  if (!fs.existsSync(datei)){
    ergebnisse.push({ rel, code: null, letzte: '⛔ Datei fehlt' });
    continue;
  }
  let code = 0, aus = '';
  if (VORAB.has(nr)) ({ code, aus } = VORAB.get(nr));
  else try { aus = execFileSync('node', [rel, ...args], { cwd: REPO, encoding: 'utf8' }); }
  catch (e){ code = typeof e.status === 'number' ? e.status : -1; aus = (e.stdout || '') + (e.stderr || ''); }
  /* Die VOLLE Ausgabe jedes Pruefers in einen Ordner legen, wenn die Umgebung
     PRUEFER_AUSGABEN nennt. Gebraucht vom Probelauf des Wechsels auf die
     Ersatzdatenbank (ersatz-wechsel.mjs --probe): Exit und Schlusszeile
     allein zeigten am 12.10.2026 nur 5 von 22 Pruefern, die mit den
     Ersatzkarten etwas anderes ausgaben. Ohne die Angabe aendert sich nichts. */
  if (process.env.PRUEFER_AUSGABEN){
    fs.mkdirSync(process.env.PRUEFER_AUSGABEN, { recursive: true });
    fs.writeFileSync(path.join(process.env.PRUEFER_AUSGABEN, String(ergebnisse.length + 1).padStart(3, '0') + '-' + rel.replace(/[\\/]/g, '_') + '.txt'), 'exit ' + code + '\n' + aus, 'utf8');
  }
  const zeilen = aus.split(/\r?\n/).filter(l => l.trim());
  /* ⛔ NICHT einfach die letzte Zeile: bei drei Pruefern ist das die
     Fortsetzung eines mehrzeiligen Urteils, und die liest sich ohne die
     Zeile darueber wie ein Bruchstueck ("und die Zitate in grammar-data.js
     bleiben Kurzzitate."). Gesucht ist die letzte NICHT eingerueckte Zeile
     — dort faengt das Urteil an. */
  let i = zeilen.length - 1;
  while (i > 0 && /^\s/.test(zeilen[i])) i--;
  const urteil = zeilen.slice(i).join(' ').replace(/\s+/g, ' ').trim();
  ergebnisse.push({ rel, code, letzte: urteil || '(keine Ausgabe)' });
  if (!KNAPP){
    console.log('─'.repeat(74));
    console.log('  ' + rel + (args.length ? ' ' + args.join(' ') : '') + '   → exit ' + code);
    zeilen.slice(-3).forEach(l => console.log('    ' + l.slice(0, 100)));
  }
}

/* ---------- Übersicht ---------- */
console.log('');
console.log('═'.repeat(74));
console.log('  ÜBERSICHT — ' + new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' }));
console.log('═'.repeat(74));
const breit = Math.max(...ergebnisse.map(e => e.rel.length));
for (const e of ergebnisse)
  console.log('  ' + (e.code === 0 ? '✅' : '⛔') + ' ' + e.rel.padEnd(breit)
    + '  exit ' + String(e.code).padStart(2) + '   ' + e.letzte.slice(0, 68));

const rot = ergebnisse.filter(e => e.code !== 0);
console.log('');
console.log('  ' + ergebnisse.length + ' Prüfer gelaufen, ' + rot.length + ' rot.');

/* ---------- ⛔⛔ NEU ROT — DIE ZEILE, DIE MAN NICHT ÜBERLESEN KANN (20.09.2026) ----------

   ANLASS, zum ZWEITEN Mal (09.09. und 20.09.2026): ich habe „alle-pruefer
   Exit 0" als „alle Prüfer grün" berichtet. Der Exitcode meldete aber nur,
   dass alle GELAUFEN sind — und in der Nacht auf den 20.09. waren fünf Prüfer
   aus meiner eigenen Arbeit über drei Auslieferungen rot (vt_tonprotokoll
   ohne Grund in zwei Listen, zwei `catch { return 0 }`, vier Klassen ohne
   Fundstelle, eine Probe auf einen Text, den Elias entfernen ließ).

   Die Roten zerfallen in drei Sorten, und nur die dritte ist ein Alarm:
     1. WARTET AUF ELIAS — steht auf seiner Seite, dauerhaft rot, in Ordnung.
     2. HÄNGT AM STAND — rot, solange die Arbeitskopie noch nicht ausgeliefert
        bzw. das Gedächtnis noch nicht nachgezogen ist. Vor einer Auslieferung
        ist das der Normalfall; NACH ihr müssen sie grün sein (einzeln
        nachmessen: pruefe-ausgeliefert.mjs).
     3. NEU ROT — alles andere. Dafür gibt es jetzt Exitcode 2.
   ⚠️ Die zwei Listen sind kurz und stehen hier, nicht in einer Datei daneben:
   wer eine ergänzt, soll die Begründung darüber lesen müssen. */
/* ⭐ 22./23.09.2026 — zwei neue auf der Warteliste, und beide gehören dorthin,
   weil ihr rotes Ergebnis eine LISTE FÜR ELIAS ist und kein Defekt:
   · pruefe-beispielsaetze.mjs  — 20 Karten warten auf einen verfassten Satz
     (Elias: „kein beispielsatz, sorge dafür das alle ien beispielsatz haben").
   · pruefe-buchtausch.mjs      — 30 Fachbegriffe tragen dieselbe Schreibung wie
     eine Buchvokabel; entschieden hat er bisher nur über مُضَافٌ.
   ⛔ Beide melden Exit **2**, nicht 1 — Exit 1 bleibt dem Fall vorbehalten,
   dass die Sache selbst kaputt ist. Stünden sie hier nicht, wäre der
   Sammellauf ab heute bei JEDEM Lauf rot, und eine Meldung, die immer kommt,
   liest bald niemand mehr. Genau diese Begründung steht oben. */
const WARTET_AUF_ELIAS = ['pruefe-taschkil.js', 'pruefe-duplikate.js', 'werkzeuge/pruefe-themen.mjs',
                          'werkzeuge/pruefe-beispielsaetze.mjs', 'werkzeuge/pruefe-buchtausch.mjs'];
const HAENGT_AM_STAND  = ['werkzeuge/pruefe-ausgeliefert.mjs', 'pruefe-erreichbarkeit.js', 'werkzeuge/pruefe-gedaechtnis-zahlen.mjs'];
/* ⭐ 24.09.2026 — Werkzeuge, deren Exit 2 ARBEIT FÜR DIE WARTUNG ist (Lücken, die
   auf belegtes Material warten), NICHT ein Defekt: nur ihr Exit 2 ist bekannt.
   Ihr Exit 1 bleibt NEU ROT — dort ist die Sache selbst kaputt.
   · pruefe-satzmodus-aktuell.mjs — Kartenformen ohne Satz, neueste Wörter ohne
     Satz (zählt erst seit 04.10.2026 wirklich in den Exit-Code), neue Wörter,
     die eine Ganzsatz-Übung wie Satzbau nicht erreicht (Teil J, seit
     04.10.2026), Balance 0 % (Elias: „du sollst automatisch das machen und die app
     immer aktuell halten"; Schritt 1b.8 der Wartung schließt die Lücken).
   · kandidaten-bewerten.mjs (seit 11.10.2026) — sein Exit 2 heißt: eine BELEGTE
     Regel (Lehrer und Schlüssel sagen dasselbe) steht noch nicht in der App.
     Elias: „wieso stehen die noch aus?" — und sein „ja" dazu, dass sie ohne
     Rückfrage eingebaut werden. Schritt 1b.3 der Wartung baut sie ein. Stünde
     das Werkzeug hier nicht, sperrte eine frisch beurteilte Fundstelle jede
     Auslieferung der anderen Routinen (so geschehen am 10.10.2026 mit elf
     unbeurteilten Fundstellen — DAS bleibt Exit 1 und NEU ROT). */
const LUECKE_FUER_WARTUNG = ['werkzeuge/pruefe-satzmodus-aktuell.mjs', 'werkzeuge/kandidaten-bewerten.mjs', 'werkzeuge/pruefe-karten-programm.mjs'];
const gelaufenRot = rot.filter(e => e.code !== null && e.code !== -1);
const neuRot = gelaufenRot.filter(e => !WARTET_AUF_ELIAS.includes(e.rel) && !HAENGT_AM_STAND.includes(e.rel)
  && !(LUECKE_FUER_WARTUNG.includes(e.rel) && e.code === 2));
const amStand = gelaufenRot.filter(e => HAENGT_AM_STAND.includes(e.rel));
if (neuRot.length){
  console.log('');
  console.log('  ⛔⛔ NEU ROT: ' + neuRot.length + ' — nicht auf der Warteliste, nicht vom Auslieferstand abhängig:');
  neuRot.forEach(e => console.log('     ' + e.rel + '   ' + e.letzte.slice(0, 80)));
  console.log('     ⛔ NICHT AUSLIEFERN und NICHT „alle grün" berichten, bevor jeder davon angesehen ist.');
} else {
  console.log('  ✅ Kein Prüfer ist NEU rot.');
}
if (amStand.length)
  console.log('  ⓘ Rot, solange nicht ausgeliefert / Gedächtnis nicht nachgezogen: '
    + amStand.map(e => e.rel.replace(/^werkzeuge\//, '')).join(', ') + ' — danach einzeln nachmessen.');

/* ---------- ⛔ EINE URSACHE, VIELE SYMPTOME (09.09.2026) ----------

   ⛔ ANLASS, und zwar gemessen: `ohneKommentareUndTexte()` in
   werkzeuge/js-quelltext.mjs wurde probeweise stillgelegt (gab die Quelle
   unveraendert zurueck). Ergebnis: **12 rot statt 3** — neun Pruefer meldeten
   gleichzeitig, und keiner von ihnen sagte, warum. Wer diese Uebersicht liest,
   sieht neun unabhaengige Baustellen und faengt bei der falschen an.

   ⭐ Zwei von ihnen sind die BESTIMMTEN Waechter des gemeinsamen Werkzeugs
   (pruefe-stripper, pruefe-js-quelltext). Ist einer davon rot, ist das
   Fundament die wahrscheinliche Ursache und alles andere Folge. Genau diese
   Reihenfolge wird hier ausgesprochen — sonst kostet sie jedes Mal zwanzig
   Minuten. [[erst_ursache_dann_zweite_massnahme]] [[gleiche_messreihe_falsche_ursache]]

   ⚠️ Die Abhaengigen werden NICHT von Hand gepflegt, sondern aus den `import`-
   Zeilen gelesen. Eine Handliste neben der echten Quelle laeuft auseinander,
   sobald ein Pruefer dazukommt. [[handliste_neben_echter_quelle]]

   ⚠️ Es ist ein HINWEIS, kein Urteil: die neun koennen auch echte eigene
   Befunde haben. Deshalb „zuerst dort nachsehen", nicht „ignorieren".
   [[kandidatenliste_ist_keine_fehlerliste]] */
{
  const WAECHTER = ['werkzeuge/pruefe-stripper.mjs', 'werkzeuge/pruefe-js-quelltext.mjs'];
  const rotesFundament = WAECHTER.filter(w => rot.some(e => e.rel === w));
  if (rotesFundament.length){
    const haengtDran = (rel) => {
      try {
        return fs.readFileSync(path.join(REPO, rel), 'utf8').includes('js-quelltext.mjs');
      } catch { return false; }
    };
    const folgen = rot.filter(e => !WAECHTER.includes(e.rel) && haengtDran(e.rel));
    console.log('');
    console.log('  ⛔⛔ ZUERST HIER: ' + rotesFundament.join(', ')
      + (rotesFundament.length > 1 ? ' sind rot.' : ' ist rot.'));
    console.log('     Das ist das gemeinsame Werkzeug js-quelltext.mjs — ' + folgen.length
      + ' weitere(r) roter Prüfer steht/stehen darauf');
    if (folgen.length) console.log('     (' + folgen.map(e => e.rel.replace(/^werkzeuge\//, '')).join(', ') + ').');
    console.log('     Solange das Fundament nicht steht, sagen ihre Befunde wenig.');
  }
}
console.log('  (' + NUR_IM_BROWSER.join(', ') + ' läuft nur im Browser und ist nicht dabei.)');

/* ⛔⛔ WANN LIEF ER ZULETZT? (09.09.2026)
   Die Zeile darüber sagte bisher nur, DASS er nicht dabei ist. Damit wusste
   niemand, ob er vor einer Stunde oder vor sechs Wochen lief — und ein
   Prüfer, an den sich jemand erinnern muss, ist ein unbewachter.
   [[routine_ohne_termin_ist_unbewacht]] [[waechter_meldet_ausgeschalteten_rechner]]

   ⚠️ Das ist bewusst KEIN Rot: der Lauf braucht einen Browser, und ein Rot,
   das man in einer Terminalsitzung nicht abstellen kann, wird nach dreimal
   überlesen. Es ist eine Zeile, die auffällt, solange sie zutrifft.
   Der Stempel wird von Hand geschrieben — von dem, der den Lauf gemacht hat;
   die Anleitung dazu steht in der Datei selbst. */
try {
  const p = new URL('../data/oberflaeche-lauf.json', import.meta.url);
  const s = JSON.parse(fs.readFileSync(p, 'utf8'));
  const tage = Math.floor((Date.now() - new Date(s.gelaufen + 'T12:00:00').getTime()) / 86400000);
  const zeile = '  └ zuletzt gelaufen: ' + s.gelaufen + ' (' + s.fassung + ') — '
    + s.pruefungen + ' Prüfungen, ' + s.fehler + ' Fehler, ' + s.hinweise + ' Hinweise';
  if (tage > 7) console.log(zeile + '  ⚠️ das ist ' + tage + ' Tage her.');
  else console.log(zeile + '.');
} catch (e) {
  console.log('  └ ⚠️ data/oberflaeche-lauf.json fehlt oder ist unlesbar — es ist NICHT');
  console.log('    bekannt, wann die Oberfläche zuletzt geprüft wurde.');
}

if (rot.length){
  console.log('');
  console.log('  ⚠️ ROT heißt NICHT automatisch „kaputt". Die Exitcodes sind uneinheitlich:');
  console.log('     pruefe-duplikate.js: 2 = Befunde für Elias, 1 = Werkzeugfehler');
  console.log('     pruefe-taschkil.js:  1 = BEIDES');
  console.log('     Die letzte Zeile oben sagt, was gemeint ist — sie lesen, nicht nur den Code.');
  console.log('     Bekannt und in Ordnung: duplikate, taschkil und themen warten auf');
  console.log('     Elias und stehen auf seiner Seite „Was auf dich wartet". Ihre Zahlen');
  console.log('     nennen sie selbst — hier steht keine nachgepflegte mehr.');
}

/* ⛔ Der eigene Exitcode: 1 = nicht alle GELAUFEN · 2 = ein Prüfer ist NEU ROT
   (seit 20.09.2026, siehe oben) · 0 = alle gelaufen und keiner neu rot.
   ⚠️ 0 heißt weiterhin NICHT „alle grün": die wartenden Prüfer und die, die am
   Auslieferstand hängen, dürfen rot sein — sonst stünde dieses Werkzeug
   dauerhaft rot und würde nach dem dritten Lauf überlesen. */
const nichtGelaufen = ergebnisse.filter(e => e.code === null || e.code === -1);
if (nichtGelaufen.length){
  console.log('');
  console.log('  ⛔ ' + nichtGelaufen.length + ' Prüfer konnten gar nicht laufen:');
  nichtGelaufen.forEach(e => console.log('     ' + e.rel + '  ' + e.letzte.slice(0, 60)));
}
process.exit(nichtGelaufen.length ? 1 : neuRot.length ? 2 : 0);
