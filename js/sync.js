/* Lernstand zwischen Geraeten abgleichen.
 *
 * Seit dem Umzug am 11.08.2026 liegt die App hinter Cloudflare Access. Damit
 * gibt es zum ersten Mal eine verlaessliche Kennung (die E-Mail aus dem
 * Access-Token) und einen Ort ausserhalb des Geraets (Cloudflare KV). Erst
 * dadurch wird ein Abgleich ueberhaupt moeglich - vorher waere er ein Backend
 * gewesen, das der Goal-Prompt ausgeschlossen hat.
 *
 * ⚠️ DER SCHWIERIGE TEIL IST NICHT DAS UEBERTRAGEN, SONDERN DAS ZUSAMMENFUEHREN.
 *
 * Wer einfach "der letzte Schreiber gewinnt" baut, verliert Arbeit: Elias lernt
 * morgens auf dem Handy, oeffnet abends den PC, der noch den Stand von gestern
 * hat - und der PC ueberschreibt den Vormittag. Lautlos.
 *
 * Deshalb wird der Fortschritt WORTWEISE zusammengefuehrt, nicht als Ganzes.
 * Jeder Eintrag traegt seit heute einen Zeitstempel `ts`, der beim Antworten
 * gesetzt wird. Bei zwei Fassungen desselben Wortes gewinnt die juengere.
 *
 * Fuer Eintraege ohne `ts` (alles, was vor dem 11.08. gelernt wurde) gibt es
 * eine Ersatzregel: mehr Antworten (correct+wrong) heisst weiter fortgeschritten
 * und gewinnt. Das ist eine Annaeherung, keine Wahrheit - aber sie greift nur
 * einmal, denn ab der ersten Antwort traegt jeder Eintrag einen echten Stempel.
 *
 * Die uebrigen Schluessel (Notizen, Hifz, Favoriten, Lesestand, Einstellungen)
 * werden als Ganzes verglichen. Sie sind klein und aendern sich selten; ein
 * wortweises Zusammenfuehren waere hier Aufwand ohne Gewinn.
 */

const SYNC_SCHLUESSEL = [
  /* ⚠️ Reihenfolge zaehlt: 'vt_settingsFeld' MUSS nach 'vt_settings' stehen.
     Der Einstellungs-Merge liest den lokalen Feldstempel; wuerde der vorher
     schon mit dem fremden vereinigt, gaebe es keinen Unterschied mehr zu
     messen und das andere Geraet gewaenne immer. */
  'vt_progress', 'vt_notes', 'vt_notizen', 'vt_settings', 'vt_settingsFeld', 'vt_streak',
  /* Der Uebungskalender (21.08.2026). Er gehoert aus demselben Grund dazu wie
     'vt_streak': Elias uebt auf Handy UND Tablet, und ein Kalender, der nur
     die Tage EINES Geraets kennt, zeigt Luecken, die es nie gab. */
  'vt_uebungstage',
  /* Wie oft jede Regel im Satzmodus drankam (23.12.2026, Regelkarte jedes n-te Mal): je Regel die größere Zahl. */
  'vt_regelkarteZahl',
  /* ⭐ Q3 (08.09.2026): die Trefferquote je Wort. Sie gehoert hierher aus
     genau demselben Grund wie vt_uebungstage darueber — er uebt auf Handy UND
     Tablet, und die Interferenzfrage ist nur an der SUMME beider beantwortbar.
     Ein Bestand, der je Geraet halb gefuellt ist, beantwortet sie nicht. */
  'vt_wortQuote',
  /* Die Trefferquote je Tag (07.09.2026) — aus demselben Grund wie
     'vt_uebungstage': er uebt auf Handy UND Tablet, und der Rauschversuch
     vergleicht Zeitraeume. Eigener Merge-Zweig weiter unten. */
  'vt_quoteTage',
  'vt_personalVocab', 'vt_customCats', 'vt_hifz', 'vt_hifzVerse',
  'vt_quranFav', 'vt_lesestand',
  /* Die markierten Fehlerstellen im Korantext (20.09.2026). Sie MUESSEN
     abgeglichen werden: Elias liest auf Handy UND Tablet, und was er am
     einen Geraet anstreicht, soll am anderen stehen — „ich möchte das alles
     was sowohl auf meinem handy, als auch auf meinem tablat 1:1 identisch
     ist" (06.09.2026). Der Eintrag traegt seinen eigenen Zeitstempel, damit
     auch das WEGNEHMEN ankommt; der Merge-Zweig dafuer steht weiter unten
     bei vt_bekannt. */
  'vt_tajweed',
  /* Der Tageszaehler des Hoermodus (17.08.2026). Er gehoert dazu, weil Elias
     auf Tablet UND Handy uebt: ohne Abgleich haette er zwei getrennte
     Tagesziele und muesste jedes doppelt machen. ⚠️ Wie alles ausser
     `vt_progress` wird er als ein Block gemergt - der juengere Stempel gewinnt.
     Bei einem Zaehler, der ohnehin nur waehrend des Uebens waechst, ist das
     tragbar: gewinnt das Geraet, an dem gerade geuebt wurde. */
  'vt_hoerTag',
  /* ⛔ Der Tageszaehler des SATZMODUS (07.09.2026) — aus genau demselben Grund
     wie 'vt_hoerTag' eine Zeile darueber: ohne Abgleich haette Elias zwei
     getrennte Tagesziele und muesste die 13 Aufgaben auf jedem Geraet einzeln
     machen. Ebenfalls als Block, juengerer Stempel gewinnt: ein Zaehler, der
     nur waehrend des Uebens waechst, ist damit gut bedient.
     ⚠️ Gefunden hat das nicht ich, sondern `pruefe-kreislaeufe.mjs` —
     ich hatte den Schluessel angelegt und den Abgleich vergessen. Das ist die
     Fehlerart, die sich nie von selbst meldet. [[daten_ohne_zugang]] */
  'vt_satzTag',
  'vt_quizTag',   /* heute fertige Quiz (js/quiz.js, 21.12.2026), wie 'vt_hoerTag' */
  /* ⛔ Der Tageszaehler des WURZELMODUS (15.09.2026) — dritter Fall derselben
     Art, und wieder hat ihn `pruefe-kreislaeufe.mjs` gefunden und nicht ich:
     der Schluessel wurde in der Nacht der Ringe angelegt und der Abgleich
     vergessen. Block, juengerer Stempel gewinnt, genau wie die zwei Zeilen
     darueber.
     ⚠️ Der Wurzelmodus hat (noch) KEINEN Ring auf dem Startbildschirm —
     Elias: „mach im wurzelmodus selbst einen ring aber noch nicht in der heute
     ansicht bzw startbildschirm". Der Zaehler gehoert trotzdem in den
     Abgleich: er zaehlt schon, und sobald der Ring dazukommt, waeren sonst
     zwei getrennte Tagesziele da. [[zwischenstand_wird_nicht_mitgebaut]] */
  'vt_wurzelTag',
  /* ⭐ Welche Sure wann zuletzt gelesen wurde (15.09.2026, js/quran.js) —
     `{ Sure: 'JJJJ-MM-TT' }`. Sie speist die Wiederholungsrunde und die zwei
     Quran-Ringe auf dem Startbildschirm.
     ⚠️ EIGENER Merge-Zweig weiter unten, und der ist nicht optional: liest
     Elias auf dem Handy Sure 99 und am Tablet Sure 97, sind das zwei Fakten,
     nicht zwei Fassungen desselben. Als Block gemergt verschwaende der
     juengere Stempel die Lesung des anderen Geraets — und die Runde boete
     eine Sure erneut an, die er laengst durchhatte. */
  'vt_suraGelesen',
  /* ⛔⛔ Wann der Haken einer Sure zuletzt ANGEFASST wurde (17.09.2026,
     js/quran.js) — `{ Sure: Zeitpunkt in ms }`. Er steht hier NICHT als
     Beiwerk: seit dem 17.09. kann Elias das Abhaken zuruecknehmen, und eine
     Ruecknahme ist ein FEHLENDER Eintrag. Die Regel eine Zeile darueber („je
     Sure das juengere Datum") kennt aber nur Daten — sie haette den Haken beim
     naechsten Abgleich zurueckgebracht, weil der Server ihn noch hatte.
     ⚠️ Und zwar auch mit nur EINEM Geraet.
     Deshalb entscheidet der Zweig unten je Sure nach dem SPAETEREN Handgriff
     und faellt nur ohne Zeitstempel (Stand von vor dem 17.09.) auf das Datum
     zurueck. MUSS nach 'vt_suraGelesen' stehen: der Zweig dort liest die
     eigene Karte noch ungemischt. [[ausfall_ist_unsichtbar_gebaut]] */
  'vt_suraGelesenZeit',
  /* ⭐ Der stille Zielverlauf (15.09.2026, js/start.js) — je Tag, je Bereich
     `[stand, ziel]`, 120 Tage lang. Er wird in der App bewusst NICHT gezeigt;
     Elias: „du sollst messen wie oft ich täglich meinen soll pro tag erfülle
     und wie viel davon ausgefüllt ist täglich aber nicht mir sagen in app
     sondern nur messen."
     ⚠️ Ebenfalls eigener Zweig: je Tag und Bereich der HOEHERE Stand — ⛔ mit
     EINER Ausnahme seit dem 17.09.2026: die Surenringe von HEUTE (`mulk`,
     `wiederholen`, `neulernen`, seit 18.09. `zufall`) sind aus `vt_suraGelesen` abgeleitet und
     werden neu berechnet statt gemischt; sonst holte das Maximum eine
     zurueckgenommene Lesung zurueck. Begruendung am Zweig selbst. Ein
     Blockstempel loeschte ganze Tage des anderen Geraets — bei einer Messung,
     die gerade davon lebt, vollstaendig zu sein, waere das der schlimmste
     Fall. [[daten_ohne_zugang]] */
  'vt_zielverlauf',
  /* ⭐ Die stille Zeitmessung (08.09.2026). Eigener Merge-Zweig weiter unten,
     und der ist hier nicht optional: Zeit ist ADDITIV. Als Block gemergt
     verlöre ein Tag, an dem Elias auf beiden Geräten geübt hat, die Hälfte —
     genau der Fehler, den `vt_uebungstage` mit seinem Maximum bewusst in Kauf
     nimmt und den eine Zeitangabe nicht vertragen würde.
     ⚠️ `vt_geraetId` steht ABSICHTLICH NICHT hier: würde sie abgeglichen,
     hätten beide Geräte dieselbe Kennung und die Trennung wäre hinfällig. */
  'vt_zeit',
  /* ⭐ „Laut sagen": welche Karte wann zuletzt markiert war, und die laufende
     Rundennummer (07.09.2026). Ohne Abgleich wandert die Markierung auf jedem
     Geraet fuer sich — kein Datenverlust, aber „jedes Wort kommt mal dran"
     wird schlechter erfuellt, und genau das war Elias' Punkt.
     ⚠️ `vt_lautStand` bekommt einen eigenen Zweig (Maximum JE WORT): als Block
     verloere man die Markierungen des anderen Geraets. `vt_lautRunde` ist eine
     einzelne Zahl und laeuft ueber den Schlusszweig. */
  'vt_lautStand', 'vt_lautRunde',
  /* „Kenne ich schon" (17.08.2026). ⚠️ Wird JE WORT zusammengefuehrt, nicht als
     Block - siehe den eigenen Zweig in fuehreZusammen(). Als Block waere er ein
     Rueckschritt hinter genau den Fehler, der heute Nacht bei den Einstellungen
     behoben wurde: markiert Elias auf dem Handy drei Woerter und auf dem Tablet
     eins, verlöre der aeltere Stempel alle drei. */
  'vt_bekannt',
  /* ⛔⛔ Einzeln freigeschaltete Woerter (20.08.2026 nachgetragen, und das war
     ein FEHLER, kein Nachruesten). js/kern.js legt sie in derselben
     {an, zeit}-Form an wie vt_bekannt und begruendet das dort ausdruecklich
     damit, dass „beim Geraeteabgleich auch das ZURUECKNEHMEN ankommen" muss —
     die Form war fuer einen Abgleich gebaut, den es nicht gab.

     Die Folge war doppelt zu: syncGeaendert() steigt bei einem unbekannten
     Schluessel sofort aus, setzt also nicht einmal einen Stempel, und die
     Hochlade-Schleife laeuft ebenfalls nur ueber diese Liste. Der Schluessel
     verliess das Geraet in KEINER Richtung.

     ⚠️ Und Elias konnte es nicht bemerken: die Liste in den Einstellungen
     zeigt auf jedem Geraet genau das, was dieses Geraet gespeichert hat — also
     ueberall etwas Plausibles. Gefunden hat es ein Gegenpruefer.
     [[ausfall_ist_unsichtbar_gebaut]] */
  'vt_einzeln_frei',
  /* Welcher Eselsbruecken-Vorschlag auf der Karte steht (18.08.2026). Ebenfalls
     JE WORT, aus demselben Grund und ueber denselben Zweig. */
  'vt_vorschlagNr',
  /* Verworfene Vorschlaege (19.08.2026). ⚠️ Eigener Zweig in fuehreZusammen(),
     NICHT der von vt_vorschlagNr: dort gewinnt je Wort der juengere Eintrag,
     hier muessen sich zwei Geraete ERGAENZEN. Verwirft er auf dem Handy
     Vorschlag 1 und auf dem Tablet Vorschlag 2, sind das zwei Befunde. */
  'vt_vorschlagWeg',
  /* Seine Korrekturen an Buchvokabeln (18.08.2026). Auch je Wort: aendert er auf
     dem Handy zwei Woerter und am Rechner eins, duerfen die zwei nicht durch
     den aelteren Blockstempel verschwinden. */
  'vt_wortAenderungen',
  /* Ausgeblendete Fachbegriffe (18.08.2026). Je Wort, damit auch das
     Zurückholen auf dem anderen Gerät ankommt. */
  'vt_geloescht',
  /* Fortschritt je Grammatikregel (19.08.2026). Er speist Elias' Auswahl,
     welche Regeln im Satzmodus bleiben — auf EINEM Geraet gefuehrt waere die
     Zahl halb blind, er uebt auf Tablet UND Handy. ⚠️ Eigener Merge-Zweig:
     je Regel das FELDWEISE MAXIMUM. Ein Blockstempel wuerfe die Zaehlungen
     des anderen Geraets weg, Summieren zaehlte nach jedem Abgleich doppelt.
     Das Maximum verliert hoechstens, was BEIDE parallel geuebt haben, und
     richtig<=gestellt bleibt erhalten, weil es je Seite gilt. */
  'vt_regelStand',
  /* ⛔ Fortschritt je Uebungsmodus (06.09.2026). Zwoelf der dreizehn Modi
     hielten ihr Ergebnis vorher gar nicht fest — siehe merkeUebung() in
     js/kern.js. Gleiche Form wie vt_regelStand, laeuft deshalb ueber
     denselben Zweig: Maximum je Feld, juengstes Datum. */
  'vt_uebungStand',
  /* ⛔ Erreichte Meilensteine (06.09.2026 nachgetragen). Ohne sie feiert das
     zweite Geraet den Sieben-Tage-Konfetti ein zweites Mal — kein Datenverlust,
     aber Elias' Ziel lautet ausdruecklich „komplett identische daten […]
     einfach alles". Zusammengefuehrt wird je Marke mit dem FRUEHEREN Datum:
     wann ein Meilenstein erreicht wurde, aendert sich durch einen zweiten
     Blick nicht. */
  'vt_feiern',
  /* Welche Regel im Satzmodus schon ihre Karte gezeigt hat (19.12.2026, uebungErstRegel): sonst käme jede Karte
     auf dem zweiten Gerät noch einmal. Gleiche Form wie vt_feiern, darum derselbe Zweig. */
  'vt_uebungVorgestellt',
  /* ⭐ Die Regelsammlung (11.09.2026, js/regeln.js): seine Schalter „im
     Satzmodus", bearbeiteten Fassungen, Notizen, der Papierkorb und seine
     eigenen Regeln. Elias im Goal dazu: „Alles synchron Handy ↔ Tablet …
     Änderungen an zwei Geräten gehen nicht still verloren."
     ⚠️ Eigener Zweig in fuehreZusammen(): JE EINTRAG der jüngere, und bei
     Texten wird der ältere nicht weggeworfen, sondern unter `frueher`
     mitgeführt. Als Block verlöre eine Notiz am Handy gegen eine Bearbeitung
     am Tablet. */
  'vt_regeln'
];

/* ---------- ⛔ Die eine Ausnahme: die Quran-Ansicht (10.09.2026) ----------

   Elias:
     „ich hatte gesagt alles soll zwischen handy und tablet synchron sein, aber
      die koran einstellungen sollen getrennt sein. weil auf tablet hab ich viel
      größeres bildschirm und dann mache ich die arabische größe größer und
      jetzt auf handy ist es viel zu groß. deswegen nur die koran einstellungen
      sollen seperat sein"

   ⛔ Das ist eine AUSNAHME von seinem Ziel vom 06.09.2026 („komplett identische
   daten […] einfach alles"), und genau deshalb ist sie gefährdet: wer diese
   Zeilen bei der nächsten Vereinfachung sieht, hält sie für einen vergessenen
   Rest und gleicht das Feld wieder mit ab. Deshalb steht sein Wortlaut hier —
   und werkzeuge/pruefe-abgleich.mjs bewacht ihn.
   [[wirkung_an_der_quelle_stilllegen]] [[regel_gilt_nur_mit_begruendung]]

   ⭐ Warum die ganze Tafel und nicht nur die Schriftgröße: Er sagt „die koran
   einstellungen", nicht „die arabische größe". Die Größe ist sein BEISPIEL, der
   Grund ist der Bildschirm — und der gilt für jede Zeile der Ansichtstafel.
   Eine Ausnahme, die nur das genannte Beispiel abdeckt, ließe ihn beim nächsten
   Punkt derselben Tafel wieder anrufen.

   ⚠️ Die Regel greift am PRÄFIX des Einstellungsfeldes, nicht an einer Liste:
   jede Zeile der Tafel heißt `quran…` (quranAr, quranDe, quranModus,
   quranDarstellung, quranUeb, quranRezitation, quranRezitator, quranMitleseVers,
   quranMitleseWort, quranVerfolgen, quranSchrift, quranEnAusgabe). Eine Liste
   wäre am Tag der nächsten neuen Zeile still unvollständig.
   [[allgemeine_regel_statt_listeneintrag]]

   ⛔ `showQuran` ist NICHT betroffen — ob auf einer Vokabelkarte ein Quranvers
   erscheint, gehört zum Lernen und nicht zur Ansicht des Lesers. Das Feld
   beginnt mit `show` und trifft das Muster deshalb nicht; das ist Absicht.

   ⚠️ Ebenso wenig betroffen ist der echte STAND des Lesers: `vt_hifz`,
   `vt_hifzVerse`, `vt_quranFav` und `vt_lesestand` sind eigene Schlüssel und
   werden weiter abgeglichen. Getrennt ist die Ansicht, nicht das Auswendige. */
const GERAET_EIGENE_EINSTELLUNG = /^quran/;

/** Aus einer rohen `vt_settings`- oder `vt_settingsFeld`-Zeichenkette alles
 *  entfernen, was dem Gerät gehört.
 *
 *  ⚠️ Bei kaputtem JSON kommt der Text UNVERÄNDERT zurück. Lieber einmal zu
 *  viel übertragen als eine Einstellung wegwerfen, weil ein Parser stolpert.
 */
function ohneGeraetEinstellungen(roh){
  try {
    const o = JSON.parse(roh);
    if (!o || typeof o !== 'object' || Array.isArray(o)) return roh;
    const raus = {};
    let getroffen = false;
    for (const f of Object.keys(o)){
      if (GERAET_EIGENE_EINSTELLUNG.test(f)) getroffen = true;
      else raus[f] = o[f];
    }
    return getroffen ? JSON.stringify(raus) : roh;
  } catch (e){ return roh; }
}
/* Nur diese beiden Schlüssel tragen Einstellungsfelder. Als eigene Funktion,
   damit die drei Aufrufer unten nicht jeder ihre eigene Liste führen —
   dieselbe Frage, dieselbe Antwort. [[dieselbe_frage_zwei_antworten]] */
function traegtEinstellungsfelder(k){
  return k === 'vt_settings' || k === 'vt_settingsFeld';
}

/* Je Schluessel merken, wann er zuletzt lokal geaendert wurde. Ohne das kann
   nicht entschieden werden, welche Seite neuer ist. */
const STEMPEL_SCHLUESSEL = 'vt_syncStempel';

/* Was der letzte Abgleich ergeben hat - nur zum Anzeigen, nie zum Rechnen.
   ⚠️ Bewusst NICHT ueber LS.set gespeichert: das meldet jede Speicherung an
   syncGeaendert() zurueck, und ein Statusfeld, das einen neuen Abgleich
   ausloest, waere eine Schleife. */
const STATUS_SCHLUESSEL = 'vt_syncStatus';

let SYNC_LAEUFT = false;
let SYNC_GEPLANT = null;
/* Wann zuletzt wegen Sichtbarkeit abgeglichen wurde — siehe visibilitychange
   ganz unten. Bewusst im Speicher und nicht im localStorage: die Sperre soll
   ein schnelles Hin und Her daempfen, nicht einen Neustart. */
let SYNC_ZULETZT = 0;
/* ⛔ Ebenfalls am 06.09.2026 von einer Minute auf zehn Sekunden. Diese Sperre
   bremst das ABHOLEN beim Zurueckkommen — und genau darauf wartet Elias, wenn
   er vom Handy zum Tablet wechselt. Ein GET kostet kein Schreibkontingent;
   teuer ist nur das Ablegen, und das findet ohnehin nur bei einer echten
   Aenderung statt (SYNC_OFFEN). */
const SICHTBAR_ABSTAND = 3 * 1000;

/* ⭐ Liegt hier ueberhaupt etwas Ungesichertes? (05.09.2026)
   Der visibilitychange-Zweig fuers WEGLEGEN kann nicht erst holen und
   vergleichen — der Browser haelt die Seite nicht auf, ein `await` liefe ins
   Leere. Er schickte deshalb IMMER, bei jedem Wegtippen. Im Netzprotokoll des
   Pruefstands standen daraufhin PUT-Anfragen im Dutzend hintereinander, und
   KV erlaubt 1.000 Schreibvorgaenge am Tag.

   Diese Marke ist die Antwort: syncGeaendert() setzt sie, ein geglueckter
   Upload loescht sie. Ohne Aenderung wird beim Weglegen nichts geschickt.
   ⚠️ Sie steht im Speicher, nicht im localStorage: nach einem Neustart holt
   gleicheAb() ohnehin, und eine gespeicherte Marke koennte nach einem Absturz
   faelschlich „nichts zu tun" behaupten. */
let SYNC_OFFEN = false;

function syncStempel(){
  try { return JSON.parse(localStorage.getItem(STEMPEL_SCHLUESSEL) || '{}'); }
  catch (e){ return {}; }
}
function merkeAenderung(schluessel){
  const s = syncStempel();
  s[schluessel] = Date.now();
  localStorage.setItem(STEMPEL_SCHLUESSEL, JSON.stringify(s));
  /* ⭐ „Hier ist gerade etwas passiert" — der Takt schaltet dadurch auf schnell.
     Genau das haelt Elias' Anspruch („sofort auf dem anderen Geraet") am Leben,
     ohne im Leerlauf weiterzufeuern. Siehe SYNC_TAKT_AKTIV weiter unten.
     ⚠️ syncRegung() steht erst spaeter in der Datei — beim AUFRUF existiert es,
     weil merkeAenderung() nie vor dem Laden des ganzen Moduls lauft. Der
     typeof-Test kostet nichts und macht die Reihenfolge egal. */
  if (typeof syncRegung === 'function') syncRegung();
}

/* ---------- Wo der Abgleich ueberhaupt moeglich ist ---------- */

/* Die App laeuft an zwei Adressen: der neuen (Cloudflare, mit /api/stand) und
   vorerst noch der alten auf github.io, wo es diesen Endpunkt nicht gibt. Dort
   wuerde jeder Versuch mit 404 enden und die Anzeige mit einer Fehlermeldung
   fuellen, die nach einem Defekt aussieht - obwohl dort schlicht kein Abgleich
   vorgesehen ist. Deshalb vorher fragen, statt hinterher zu deuten. */
function aufAlterAdresse(){
  return /(^|\.)github\.io$/i.test(location.hostname);
}

/* ⭐ Derselbe Fall wie github.io, nur naeher dran: der lokale Vorschauserver.
   `npx serve` liefert statische Dateien aus und kennt keine Pages Functions —
   /api/stand endet dort IMMER mit 404, egal ob der echte Abgleich funktioniert.

   Elias am 06.09.2026 mit einem Bildschirmfoto von localhost:8124: „warum ist
   hier die fehlermeldung?" und, als Begruendung fuer die Antwort gleich mit:
   „auf dem pc bzw hier der lokale da übe ich ja nicht wirklich, das öffnen wir
   vorallem wenn wir an der app arbeiten also sind da die daten nicht
   repräsentativ." Dann: „ich will aber auch diese fehlermeldung dort nicht
   stehen haben."

   ⛔ Unterdrueckt wird NUR das rote Band, nicht der Abgleich selbst. Wer lokal
   mit `wrangler pages dev` arbeitet, hat die Function und bekommt sie weiter —
   und was der Versuch ergeben hat, steht unveraendert in der Statuszeile.
   Eine Warnung ganz abzuschalten, weil sie an einer Stelle stoert, waere der
   Fehler: auf seinem Geraet muss sie erscheinen. [[wirkung_an_der_quelle_stilllegen]] */
function aufLokalerVorschau(){
  return /^(localhost|127\.0\.0\.1|\[::1\]|.*\.local)$/i.test(location.hostname);
}

/* ⛔⛔ DER PC BLEIBT DRAUSSEN — Elias am 06.09.2026:
     „aber der pc bzw lokalhost hier soll nicht synchron sein mit handy und
      tablet weil hier übe ich nicht sondern hier testen wir und fixen wir
      sachen"

   Das ist keine Bequemlichkeit, sondern eine Sicherung. Der Stand auf dem PC
   ist nicht sein Lernstand: dort stehen 216 Karten mit einem Termin von heute,
   entstanden beim ersten Start aus data/boxen.json — er hat ausdruecklich
   gesagt, die Daten seien nicht repraesentativ. Ein Abgleich von hier aus
   koennte seinen echten Fortschritt ueberschreiben.

   ⚠️ Bis heute fiel das nicht auf, weil `npx serve` keine Pages Functions
   kennt und /api/stand hier ohnehin 404 gibt — der Abgleich scheiterte also
   von selbst. Mit `wrangler pages dev` haette er funktioniert, und seit dem
   laufenden Takt (unten) waere daraus ein Schreibvorgang alle zwanzig
   Sekunden geworden. Ein Schutz, der nur zufaellig haelt, ist keiner.
   [[pc_daten_sind_nicht_sein_lernstand]] [[ausfall_ist_unsichtbar_gebaut]] */
function syncMoeglich(){
  return /^https?:$/.test(location.protocol)
      && !aufAlterAdresse()
      && !aufLokalerVorschau();
}

/* ---------- Anzeigen, was los ist ---------- */

/* ⭐ `erfolg` wird MITGEFUEHRT, nicht ueberschrieben (05.09.2026): der
   Zeitpunkt des letzten GEGLUECKTEN Abgleichs ist die Zahl, an der ein stilles
   Auseinanderlaufen sichtbar wird. `zeit` allein sagt nur, wann zuletzt
   VERSUCHT wurde — und ein Versuch, der jede Minute scheitert, sieht in einer
   Zeile mit frischem Zeitstempel taeglich neu aus. */
function merkeStatus(ok, text){
  let erfolg = 0;
  try { erfolg = (JSON.parse(localStorage.getItem(STATUS_SCHLUESSEL) || 'null') || {}).erfolg || 0; }
  catch (e){ /* kaputter Status: dann gilt 0 Erfolge */ }
  if (ok) erfolg = Date.now();
  try {
    localStorage.setItem(STATUS_SCHLUESSEL, JSON.stringify({ ok, text, zeit: Date.now(), erfolg }));
  } catch (e){ /* voller Speicher darf den Abgleich nicht kippen */ }
  zeigeStatus();
  zeigeAbgleichWarnung();
}

function zeigeStatus(){
  const feld = document.getElementById('syncStand');
  if (!feld) return;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STATUS_SCHLUESSEL) || 'null'); } catch (e){ /* kaputter Status: dann gilt null */ }
  if (!s){ feld.textContent = 'Noch nicht abgeglichen'; return; }
  const d = new Date(s.zeit);
  const wann = d.toLocaleDateString('de-DE', { day:'2-digit', month:'2-digit' }) +
               ', ' + d.toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' });
  feld.textContent = (s.ok ? '✓ ' : '⚠ ') + wann + ' — ' + s.text;
}

/* ---------- Die Warnung auf dem Startbildschirm (05.09.2026) ---------------

   ⛔ Die Statuszeile in den Einstellungen gibt es seit dem 11.08.2026, und sie
   hat den Fehler trotzdem nicht aufgedeckt: niemand oeffnet die Einstellungen,
   um zu pruefen, ob etwas funktioniert, von dem er annimmt, dass es
   funktioniert. Elias hat es erst gemerkt, als er beide Geraete nebeneinander
   hielt — Handy 138/24/13/34/44, Tablet 166/14/23/37/13.
   [[ausfall_ist_unsichtbar_gebaut]]

   ⚠️ Die Schwelle haengt am letzten ERFOLG, nicht am letzten Versuch. Ein
   Versuch, der stuendlich scheitert, traegt einen frischen Zeitstempel und
   saehe in jeder anderen Rechnung gesund aus.

   ⚠️ Wer noch NIE abgeglichen hat, bekommt sie auch — aber erst, wenn ein
   Versuch stattgefunden hat und fehlschlug. Ohne diese Bedingung stuende sie
   beim allerersten Start einer frischen Installation da, wo sie nichts
   bedeutet. */
const ABGLEICH_FRIST = 24 * 60 * 60 * 1000;

function zeigeAbgleichWarnung(){
  const band = document.getElementById('syncWarnung');
  if (!band) return;
  const feld = document.getElementById('syncWarnungText');
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STATUS_SCHLUESSEL) || 'null'); } catch (e){ /* kaputter Status: dann gilt null */ }
  /* ⛔ aufLokalerVorschau() steht VOR der Statusprüfung: auf localhost gibt es
     keinen Endpunkt, der 404 sagt also nichts über den echten Abgleich. */
  if (aufLokalerVorschau() || !syncMoeglich() || !s || s.ok){ band.hidden = true; return; }

  const her = s.erfolg ? Date.now() - s.erfolg : null;
  if (her !== null && her < ABGLEICH_FRIST){ band.hidden = true; return; }

  const stunden = her === null ? null : Math.floor(her / 3600000);
  const wann = stunden === null ? 'noch nie'
             : stunden >= 48    ? ('vor ' + Math.floor(stunden/24) + ' Tagen')
                                : ('vor ' + stunden + ' Stunden');
  if (feld) feld.textContent = 'Dieses Gerät gleicht sich gerade nicht ab — zuletzt geglückt: '
    + wann + '. Grund: ' + s.text + '. Solange lernst du hier auf einem eigenen Stand, '
    + 'der auf deinen anderen Geräten nicht ankommt.';
  band.hidden = false;
}

/* Wie viele Woerter nach dem Abgleich lokal stehen. Das ist die Zahl, an der
   Elias erkennt, ob etwas angekommen ist - "abgeglichen" allein sagt nichts. */
/* ⛔⛔ NICHT `return 0` (bis 09.09.2026). Die Zahl steht in der Erfolgsmeldung:
   „12 Wörter, Stand aktualisiert". Wirft `localStorage` — und das kann es, im
   privaten Fenster, bei vollem Speicher oder wenn der Browser Websitedaten
   sperrt [[localstorage_kann_werfen]] —, dann las Elias dort „0 Wörter, Stand
   aktualisiert". Eine Erfolgsmeldung mit einer Null, die aussieht wie ein
   Messwert: der Abgleich hätte gerade alles gelöscht, und die Meldung sagt
   „geglückt". Genau der Satz, den er nachts um drei nicht sehen soll.
   [[vorgabewert_sieht_aus_wie_befund]] [[ausfall_ist_unsichtbar_gebaut]]
   `null` heißt „nicht gezählt" — der Aufrufer schreibt das dann auch hin. */
function wortzahl(){
  try { return Object.keys(JSON.parse(localStorage.getItem('vt_progress') || '{}')).length; }
  catch (e){ stillerFehler('sync.wortzahl', e); return null; }
}

/* ---------- Zusammenfuehren ---------- */

/* `fremdBeiGleichstand` (23.09.2026): ein Gerät, das noch nie abgeglichen hat
   (nieAbgeglichen()), überlässt dem Server jeden GLEICHSTAND. Gemessen im
   Nachbau mit seinem Stand: sonst bekamen 107 nie beantwortete Karten die
   Fälligkeit vom Tag des ersten Abgleichs statt 11.08. — der frische Eintrag
   (0 richtig, 0 falsch) gewann den Gleichstand, weil bisher das Lokale blieb. */
function fuehreFortschrittZusammen(hier, dort, fremdBeiGleichstand){
  const raus = {};
  const alle = new Set([...Object.keys(hier || {}), ...Object.keys(dort || {})]);
  alle.forEach(id => {
    const a = hier && hier[id];
    const b = dort && dort[id];
    if (!a) { raus[id] = b; return; }
    if (!b) { raus[id] = a; return; }
    if (a.ts || b.ts){
      const ta = a.ts || 0, tb = b.ts || 0;
      raus[id] = ta > tb ? a : (ta < tb ? b : (fremdBeiGleichstand ? b : a));
      return;
    }
    /* Kein Stempel auf beiden Seiten: Ersatzregel ueber die Antwortzahl. */
    const za = (a.correct||0) + (a.wrong||0);
    const zb = (b.correct||0) + (b.wrong||0);
    raus[id] = za > zb ? a : (za < zb ? b : (fremdBeiGleichstand ? b : a));
  });
  return raus;
}

/* Einstellungen feldweise mischen. Für jedes Feld entscheidet SEIN eigener
   Stempel, nicht der des ganzen Blocks.

   ⚠️ Kennt eine Seite ein Feld gar nicht, wird der fremde Wert uebernommen -
   sonst kaeme eine neu hinzugekommene Einstellung nie auf das andere Geraet.
   Bei Gleichstand bleibt das Lokale stehen: lieber nichts anfassen. */
/* `fremdGewinnt` = dieses Gerät hat noch nie abgeglichen (nieAbgeglichen()):
   dann gilt jedes fremde Feld, auch eines ohne Stempel — die Vorgaben eines
   frischen Geräts sind keine Entscheidung von Elias. */
function fuehreEinstellungenZusammen(hier, dort, stempelHier, stempelDort, fremdGewinnt){
  const raus = Object.assign({}, hier || {});
  Object.keys(dort || {}).forEach(f => {
    /* ⛔ Die Quran-Ansicht gehört dem Gerät: der fremde Wert wird nicht einmal
       angesehen, auch wenn er jünger ist. Begründung im Wortlaut bei
       GERAET_EIGENE_EINSTELLUNG ganz oben (Elias, 10.09.2026). */
    if (GERAET_EIGENE_EINSTELLUNG.test(f)) return;
    const a = (stempelHier && stempelHier[f]) || 0;
    const b = (stempelDort && stempelDort[f]) || 0;
    if (fremdGewinnt || b > a) raus[f] = dort[f];
    else if (!(f in raus)) raus[f] = dort[f];
  });
  return raus;
}

/* ---------- Die Regelsammlung zusammenfuehren (11.09.2026) ----------

   vt_regeln = { satz, text, notiz, weg, zeigen, eigene }, jeder Abschnitt
   { id: {…, zeit} }. Je Eintrag gewinnt die juengere `zeit` — ein Zurücksetzen
   oder Wiederherstellen ist selbst ein Eintrag mit Zeit, keine Luecke, und
   kommt deshalb genauso an wie das Bearbeiten.

   ⛔ „Änderungen an zwei Geräten gehen nicht still verloren" (Elias, Goal
   vom 11.09.2026). Bei VERSCHIEDENEN Einträgen ist das mit „je Eintrag" schon
   erfüllt. Bearbeitet er aber DIESELBE Notiz auf beiden Geräten, kann nur eine
   Fassung vorne stehen — die ältere wandert deshalb unter `frueher` (höchstens
   drei), statt zu verschwinden. Doppelt aufgenommen wird nichts: derselbe
   Abgleich darf zweimal laufen.

   ⚠️ Gleiche Zeit, verschiedener Inhalt: entschieden wird über den Text des
   Eintrags, damit beide Geräte DIESELBE Wahl treffen — sonst tauschten sie
   bei jedem Abgleich hin und her.

   ⚠️ Die Quran-Ausnahme (GERAET_EIGENE_EINSTELLUNG) gilt hier NICHT: sie
   betrifft Felder in vt_settings, und dieser Zweig liest sie absichtlich
   nicht. test-sync.mjs prueft das mit einem Eintrag, der `quran…` heisst. */
const REGELN_TEXTFELD = { text: 'kurz', notiz: 'text', eigene: 'kurz' };
function fuehreRegelnZusammen(hier, dort){
  const a = (hier && typeof hier === 'object' && !Array.isArray(hier)) ? hier : {};
  const b = (dort && typeof dort === 'object' && !Array.isArray(dort)) ? dort : {};
  const raus = Object.assign({}, b, a);
  const abschnitte = new Set([...Object.keys(a), ...Object.keys(b)]);
  abschnitte.forEach(ab => {
    const x = (a[ab] && typeof a[ab] === 'object' && !Array.isArray(a[ab])) ? a[ab] : null;
    const y = (b[ab] && typeof b[ab] === 'object' && !Array.isArray(b[ab])) ? b[ab] : null;
    if (!x || !y){ raus[ab] = x || y || a[ab]; return; }
    const zusammen = Object.assign({}, x);
    Object.keys(y).forEach(id => {
      const h = zusammen[id], d = y[id];
      if (!d || typeof d !== 'object') return;
      if (!h || typeof h !== 'object'){ zusammen[id] = d; return; }
      const zh = Number(h.zeit) || 0, zd = Number(d.zeit) || 0;
      let sieger = h, verlierer = d;
      if (zd > zh || (zd === zh && JSON.stringify(d) > JSON.stringify(h))){ sieger = d; verlierer = h; }
      const feld = REGELN_TEXTFELD[ab];
      if (feld){
        const alt = verlierer[feld];
        const liste = []
          .concat(Array.isArray(sieger.frueher) ? sieger.frueher : [])
          .concat(Array.isArray(verlierer.frueher) ? verlierer.frueher : []);
        if (typeof alt === 'string' && alt.trim() && alt !== sieger[feld])
          liste.push({ text: alt, zeit: Number(verlierer.zeit) || 0 });
        const gesehen = new Set();
        const frueher = liste
          .filter(f => f && typeof f.text === 'string' && f.text !== sieger[feld])
          .filter(f => { const s = f.zeit + '|' + f.text; if (gesehen.has(s)) return false; gesehen.add(s); return true; })
          .sort((p, q) => (q.zeit || 0) - (p.zeit || 0))
          .slice(0, 3);
        sieger = Object.assign({}, sieger);
        if (frueher.length) sieger.frueher = frueher; else delete sieger.frueher;
      }
      zusammen[id] = sieger;
    });
    raus[ab] = zusammen;
  });
  return raus;
}

/* Die Bereiche des stillen Zielverlaufs, die aus `vt_suraGelesen` ABGELEITET
   sind — die Namen vergibt quranRingDaten() in js/start.js (Feld `teil`).
   Warum sie eine eigene Regel brauchen, steht im Zweig für `vt_zielverlauf`.
   ⛔ Kommt ein Surenring dazu, gehört sein Name HIERHER — sonst kehrt beim
   Zurücknehmen genau für diesen Ring das Hin und Her vom 17.09. zurück.
   test-sync.mjs prüft, dass jeder `teil:` aus quranRingDaten() hier steht.
   Seit 18.09.2026: `zufall` (die zufällige Sure des Tages). */
const ZIELVERLAUF_ABGELEITET = new Set(['mulk', 'wiederholen', 'neulernen', 'zufall']);
/* ⚠️ `todayStr()` steht in js/kern.js. Fehlt es (Prüfstand ohne kern.js), gilt
   wieder das Maximum für alle Bereiche — dann ist die Regel wirkungslos, aber
   nichts geht kaputt. test-sync.mjs stellt es deshalb bereit UND prüft, dass
   js/kern.js es wirklich hat. */
function zielverlaufHeute(){
  return (typeof todayStr === 'function') ? todayStr(0) : null;
}

/* ⛔⛔ EIN GERÄT, DAS NOCH NIE ABGEGLICHEN HAT, ÜBERNIMMT ZUERST (23.09.2026).

   Gemessen im abgeschotteten Nachbau mit seinem Stand (KV 02:55): ein frisch
   eingerichtetes Gerät — neues Handy, gelöschte Websitedaten, ein anderer
   Browser — schreibt beim Start Vorgaben in seinen Speicher, und jede davon
   bekommt einen Zeitstempel von JETZT. Beim ersten Abgleich schlug dieser
   Stempel seine echten Einstellungen: abgelegt wurden „buecher" {"madina-1":
   [1…12], "bayna-yadayk-1":[1,2,3]} → {"madina-1":[]}, hoerZiel 10 → 5,
   direction "box" → "ar-de". Seine Buchauswahl wäre auf BEIDEN Geräten leer
   gewesen. Und scheitert der erste Abruf (kein Netz beim Start), legte das
   Weglegen der App einen Stand mit 6 statt 32 Schlüsseln ab — und
   functions/api/stand.js ERSETZT den ganzen Eintrag (kein Zusammenführen).

   ⭐ Die Regel: solange dieses Gerät noch nie erfolgreich abgeglichen hat
   (`erfolg` in vt_syncStatus fehlt), zählen seine eigenen Stempel nicht — was
   der Server hat, gewinnt. Und es legt nichts ab, bevor es einmal geholt hat
   (siehe visibilitychange unten). Für seine eingerichteten Geräte ändert sich
   nichts: dort steht `erfolg` längst. Geprüft von test-sync.mjs, mit Störtest.
   (Befund aus einem Helferbericht vom 23.09., 02:55; Regel und Bau von mir.)
   [[ausfall_ist_unsichtbar_gebaut]] */
function nieAbgeglichen(){
  try { return !((JSON.parse(localStorage.getItem(STATUS_SCHLUESSEL) || 'null') || {}).erfolg); }
  catch (e){
    /* Kaputter Status zählt wie in merkeStatus als 0 Erfolge: dann übernimmt
       das Gerät lieber den Serverstand, als ihn mit Vorgaben zu überschreiben.
       Gemeldet wird es trotzdem — die Diagnosekarte zeigt es. */
    if (typeof stillerFehler === 'function') stillerFehler('Abgleich: Status unlesbar', e);
    return true;
  }
}

function fuehreZusammen(fern){
  const zuerstFremd = nieAbgeglichen();
  const meine = zuerstFremd ? {} : syncStempel();
  const fremde = (fern && fern.stempel) || {};
  const fernDaten = (fern && fern.daten) || {};
  let etwasGeaendert = false;

  SYNC_SCHLUESSEL.forEach(k => {
    const hierRoh = localStorage.getItem(k);
    const dortRoh = fernDaten[k];
    if (dortRoh == null) return;                 /* Gegenseite kennt ihn nicht */
    if (hierRoh == null){                        /* wir kennen ihn nicht */
      /* ⛔ Auch der erste Abgleich eines frisch eingerichteten Geräts darf die
         Schriftgröße des Tablets nicht als Startwert bekommen. Ältere
         Nutzlasten tragen die Felder noch — bis zum 10.09.2026 wurden sie
         mit hochgeladen. */
      localStorage.setItem(k, traegtEinstellungsfelder(k) ? ohneGeraetEinstellungen(dortRoh) : dortRoh);
      etwasGeaendert = true;
      return;
    }
    if (hierRoh === dortRoh) return;

    /* ⭐ Einstellungen FELDWEISE, nicht als Block - siehe die lange Begruendung
       bei saveSettings() in js/kern.js. Ohne das verteidigt ein Kapitel-Chip
       die alte Lernrichtung gegen die neuere vom anderen Geraet. */
    if (k === 'vt_settings'){
      try {
        const zusammen = fuehreEinstellungenZusammen(
          JSON.parse(hierRoh), JSON.parse(dortRoh),
          (!zuerstFremd && typeof settingsFeldStempel === 'function') ? settingsFeldStempel() : {},
          JSON.parse(fernDaten['vt_settingsFeld'] || '{}'), zuerstFremd);
        const neu = JSON.stringify(zusammen);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }
    /* Die Stempelkarte selbst: je Feld der spaetere gewinnt. Sie steht in
       SYNC_SCHLUESSEL NACH vt_settings, damit oben noch der eigene Stand gilt. */
    if (k === 'vt_settingsFeld'){
      try {
        const a = JSON.parse(hierRoh), b = JSON.parse(dortRoh);
        const raus = Object.assign({}, a);
        Object.keys(b).forEach(f => {
          /* Dieselbe Ausnahme wie eine Ebene höher. Der Stempel eines Feldes,
             das nie von drüben kommt, hätte hier nichts zu entscheiden — aber
             ein fremder, jüngerer Stempel würde den eigenen überschreiben und
             wäre bei einer späteren Lockerung der Regel sofort schädlich. */
          if (GERAET_EIGENE_EINSTELLUNG.test(f)) return;
          /* Beim allerersten Abgleich wurde oben der fremde WERT übernommen —
             dann gehört auch der fremde Stempel dazu, nicht der von „jetzt". */
          if (zuerstFremd || (b[f]||0) > (raus[f]||0)) raus[f] = b[f];
        });
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
        /* ⛔ Faellt das aus, gilt die STEMPELKARTE als unveraendert — und
           damit gewinnt bei der naechsten Zusammenfuehrung von vt_settings
           womoeglich das aeltere Geraet. Ein stiller Datenverlust, der erst
           auffaellt, wenn eine Einstellung „von selbst zurueckspringt". */
      } catch (e){ stillerFehler('Abgleich: Stempelkarte zusammenfuehren', e); }
      return;
    }

    /* „Kenne ich schon": je Wort die SPAETERE Entscheidung. Der Eintrag ist
       {an:true|false, zeit:…}, das Zurücknehmen ist also eine Tatsache mit
       Datum und keine Luecke. Eine blosse Vereinigung der markierten Ids waere
       einfacher gewesen und stillschweigend falsch: sie holt ein
       zurueckgenommenes Wort vom anderen Geraet sofort wieder herein.

       ⭐ `vt_vorschlagNr` (18.08.2026) laeuft ueber denselben Zweig: der Eintrag
       ist {nr:…, zeit:…}, und gebraucht wird genau dasselbe - je Id gewinnt der
       spaetere Zeitstempel. Der Zweig liest ausser `zeit` nichts aus dem
       Eintrag, deshalb reicht die zweite Bedingung statt einer Kopie. */
    /* ⛔⛔ vt_hifz, vt_hifzVerse und vt_quranFav sind am 06.09.2026 dazugekommen,
       und das war eine BEHEBUNG, kein Nachruesten. Elias:

         „ich habe eben auf meinem tablet geguckt und die sura zalzala war nicht
          als gelernt markiert […] ich möchte das alles was sowohl auf meinem
          handy, als auch auf meinem tablat 1:1 identisch ist."

       Sie liefen ueber den Schlusszweig unten — „der juengere Stempel gewinnt",
       als ganzer Block. Markiert er auf dem Handy eine Sure und auf dem Tablet
       eine andere, ueberlebte nur die vom juengeren Geraet. Genau der Fehler,
       der hier fuer vt_bekannt und weiter unten fuer vt_notes schon behoben war.
       [[allgemeine_regel_statt_listeneintrag]] */
    /* ⭐ `vt_tajweed` (20.09.2026) laeuft ueber denselben Zweig. Der Eintrag
       ist dort {an, stellen, zeichen, farbe, notiz, zeit} — gebraucht wird
       genau dasselbe: je Wort gewinnt der spaetere Zeitstempel, und weil
       dieser Zweig ausser `zeit` NICHTS aus dem Eintrag liest, kommen Farbe
       und Notiz unangetastet mit. Deshalb steht der Schluessel hier und
       nicht in `zeitform` darunter: dort wuerde der Eintrag auf {an, zeit}
       zusammengestrichen und beides ginge verloren.
       [[allgemeine_regel_statt_listeneintrag]] */
    if (k === 'vt_bekannt' || k === 'vt_einzeln_frei' || k === 'vt_vorschlagNr' || k === 'vt_wortAenderungen' || k === 'vt_geloescht'
        || k === 'vt_hifz' || k === 'vt_hifzVerse' || k === 'vt_quranFav' || k === 'vt_tajweed'){
      try {
        /* ⚠️ Das andere Geraet kann noch die ALTE Fassung fahren und die alte
           Form schicken ({id: true}). Beide Seiten werden deshalb erst auf
           {an, zeit} gebracht. Zeit 0 heisst „schon immer" und verliert gegen
           jede echte Aenderung — ohne das gaebe es einen Datenverlust genau in
           der Uebergangszeit, in der Elias noch nicht beide Geraete neu
           geladen hat. */
        const reich = o => {
          const raus = {};
          for (const [id, v] of Object.entries(o || {}))
            raus[id] = (v && typeof v === 'object') ? { an: !!v.an, zeit: Number(v.zeit) || 0 }
                                                    : { an: !!v, zeit: 0 };
          return raus;
        };
        const zeitform = (k === 'vt_hifz' || k === 'vt_hifzVerse' || k === 'vt_quranFav');
        const a = zeitform ? reich(JSON.parse(hierRoh)) : (JSON.parse(hierRoh) || {});
        const b = zeitform ? reich(JSON.parse(dortRoh)) : (JSON.parse(dortRoh) || {});
        const raus = Object.assign({}, a);
        Object.keys(b).forEach(id => {
          const hier = raus[id], dort = b[id];
          if (!dort || typeof dort !== 'object') return;
          if (!hier || (dort.zeit || 0) > (hier.zeit || 0)) raus[id] = dort;
        });
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* Verworfene Vorschlaege: VEREINIGUNG je Wort UND je Nummer.
       { wortId: { nummer: {text, zeit} } }. Bei einem Treffer auf beiden Seiten
       gewinnt der FRUEHERE Zeitpunkt — er beantwortet die Frage "seit wann
       stoert ihn das", und die aendert sich durch einen zweiten Blick nicht. */
    if (k === 'vt_vorschlagWeg'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = {};
        for (const id of new Set([...Object.keys(a), ...Object.keys(b)])){
          const ha = (a[id] && typeof a[id] === 'object') ? a[id] : {};
          const hb = (b[id] && typeof b[id] === 'object') ? b[id] : {};
          const zusammen = {};
          for (const nr of new Set([...Object.keys(ha), ...Object.keys(hb)])){
            const x = ha[nr], y = hb[nr];
            if (!x) zusammen[nr] = y;
            else if (!y) zusammen[nr] = x;
            else zusammen[nr] = ((x.zeit || 0) <= (y.zeit || 0)) ? x : y;
          }
          if (Object.keys(zusammen).length) raus[id] = zusammen;
        }
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* ⛔⛔ SEINE EIGENEN TEXTE: VEREINIGUNG JE WORT, nicht Blockersatz.
       ==============================================================
       `vt_notes` (eigene Eselsbruecken) und `vt_notizen` (eigene Notizen) haben
       die Form { wortId: "Text" } — ohne Zeitstempel je Eintrag. Sie liefen bis
       zum 20.08.2026 ueber den Schlusszweig „der juengere Stempel gewinnt", und
       zwar als GANZER BLOCK.

       Die Folge: Schreibt Elias am Handy eine Notiz zu Wort A und am Tablet
       eine zu Wort B, ueberlebt nur die vom juengeren Geraet. Die andere ist
       weg — und es ist selbst geschriebener Text, den niemand wiederherstellen
       kann.

       Genau diesen Fehler beschreibt der Kommentar bei `vt_bekannt` weiter
       oben („verloere der aeltere Stempel alle drei"). Dort wurde er behoben,
       hier stand er noch. `vt_notizen` habe ich am 19.08.2026 selbst
       hinzugefuegt und den Zweig nicht mitgedacht.

       ⚠️ Ohne Zeitstempel je Wort ist ein Feld-fuer-Feld-Vergleich nicht
       moeglich. Deshalb: alles vereinigen, und wo BEIDE Seiten einen Text zum
       selben Wort haben, entscheidet der Blockstempel. Ein Wort, das nur eine
       Seite kennt, ueberlebt in jedem Fall — und das ist der haeufige Fall.
       [[ausfall_ist_unsichtbar_gebaut]] */
    if (k === 'vt_notes' || k === 'vt_notizen'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const fremdIstNeuer = (fremde[k] || 0) > (meine[k] || 0);
        const raus = Object.assign({}, a);
        Object.keys(b).forEach(id => {
          const hier = raus[id], dort = b[id];
          if (typeof dort !== 'string' || !dort.trim()) return;
          if (typeof hier !== 'string' || !hier.trim()){ raus[id] = dort; return; }
          if (hier !== dort && fremdIstNeuer) raus[id] = dort;
        });
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* Die Regelsammlung: je Abschnitt, je Eintrag der juengere — siehe
       fuehreRegelnZusammen() weiter unten. */
    if (k === 'vt_regeln'){
      try {
        const neu = JSON.stringify(fuehreRegelnZusammen(JSON.parse(hierRoh), JSON.parse(dortRoh)));
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* Fortschritt je Regel UND je Uebungsmodus: monotone Zaehler, feldweises
       Maximum. ⚠️ Das Maximum, nicht die Summe: derselbe Abgleich kann zweimal
       laufen, und eine Summe zaehlte dann Uebung, die nicht stattfand.
       [[zahlen_ohne_beleg]] */
    if (k === 'vt_regelStand' || k === 'vt_uebungStand'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        Object.keys(b).forEach(id => {
          const d = b[id];
          if (!d || typeof d !== 'object') return;
          const h = raus[id];
          if (!h){ raus[id] = d; return; }
          raus[id] = {
            gestellt: Math.max(h.gestellt || 0, d.gestellt || 0),
            richtig:  Math.max(h.richtig  || 0, d.richtig  || 0),
            zuletzt:  (String(h.zuletzt || '') >= String(d.zuletzt || '')) ? h.zuletzt : d.zuletzt
          };
          /* Regeln auffrischen (24.12.2026): `af` und `afAm` gehören zusammen und kommen von dem Gerät, das weiter ist,
             also dem mit dem späteren nächsten Tag; ohne Tag heißt „fertig“. Sonst verschwänden sie beim ersten Abgleich. */
          const weit = e => e.af === undefined ? '' : (e.afAm || '9999');
          const vorn = weit(d) > weit(h) ? d : h;
          if (vorn.af !== undefined){ raus[id].af = vorn.af; raus[id].afAm = vorn.afAm; }
        });
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* ⭐ Welche Sure wann zuletzt gelesen wurde (15.09.2026): je Sure das
       JUENGERE Datum. Zwei Geraete lesen verschiedene Suren — das sind zwei
       Fakten, keine zwei Fassungen. Als Block gemergt verloere die Runde die
       Lesung des anderen Geraets und boete eine Sure erneut an, die er
       durchhatte.
       ⚠️ Datumsvergleich als Zeichenkette: 'JJJJ-MM-TT' sortiert genau so,
       wie es soll, und kennt keine Zeitzone. */
    /* ⛔⛔ SEIT DEM 17.09.2026 ENTSCHEIDET DER SPAETERE HANDGRIFF, NICHT DAS
       JUENGERE DATUM. Elias kann das Abhaken zuruecknehmen: „damit es nicht
       mehr als gelesen gilt und auch der ring dann wieder nicht voll ist".
       Eine Ruecknahme ist ein FEHLENDER Eintrag — und ein fehlender Eintrag
       verliert jeden Datumsvergleich. Der Abgleich haette das heutige Datum
       vom Server zurueckgeholt und den Ring wieder gefuellt, ohne Meldung.
       Deshalb `vt_suraGelesenZeit` je Sure (js/quran.js): wer zuletzt
       angefasst hat, gewinnt — in BEIDE Richtungen.
       ⚠️ Ohne Zeitstempel bleibt es beim alten Datumsvergleich. Ein Geraet mit
       einem Stand von vor dem 17.09. verliert dadurch nichts. */
    if (k === 'vt_suraGelesen'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const zh = JSON.parse(localStorage.getItem('vt_suraGelesenZeit') || '{}') || {};
        const zd = JSON.parse(fernDaten['vt_suraGelesenZeit'] || '{}') || {};
        const raus = Object.assign({}, a);
        /* ⚠️ ALLE Suren, nicht nur die der Gegenseite: eine Ruecknahme steht
           dort gar nicht mehr, und genau sie soll hierher wirken. */
        const suren = new Set([].concat(Object.keys(a), Object.keys(b), Object.keys(zh), Object.keys(zd)));
        suren.forEach(sure => {
          const th = Number(zh[sure] || 0), td = Number(zd[sure] || 0);
          if (th || td){
            if (td > th){                      /* drueben zuletzt angefasst */
              if (b[sure] == null) delete raus[sure]; else raus[sure] = b[sure];
            } else if (th > td){               /* hier zuletzt angefasst: bleibt */
              if (a[sure] == null) delete raus[sure];
            } else {                           /* gleicher Zeitpunkt: wie frueher */
              if (String(b[sure] || '') > String(raus[sure] || '')) raus[sure] = b[sure];
            }
            return;
          }
          if (String(b[sure] || '') > String(raus[sure] || '')) raus[sure] = b[sure];
        });
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* Die Zeitkarte dazu: je Sure der SPAETERE Zeitpunkt. Sie steht in
       SYNC_SCHLUESSEL nach `vt_suraGelesen`, damit der Zweig darueber noch den
       eigenen Stand sieht — dieselbe Reihenfolge-Falle wie bei der
       Stempelkarte der Einstellungen. */
    if (k === 'vt_suraGelesenZeit'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        Object.keys(b).forEach(sure => {
          if (Number(b[sure] || 0) > Number(raus[sure] || 0)) raus[sure] = b[sure];
        });
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* ⭐ Der stille Zielverlauf (15.09.2026): je Tag UND je Bereich der
       hoehere Stand, das Ziel vom selben Eintrag — ⛔ ausser den drei
       Surenringen von HEUTE, siehe die Begruendung unten im Zweig.
       ⛔ Zwei Ebenen, nicht eine: `{ "2026-09-15": { karten:[9,10], … } }`.
       Ein Blockstempel loeschte ganze Tage des anderen Geraets, ein Merge nur
       auf Tagesebene die Bereiche, die dort nicht vorkamen.
       ⚠️ Das MAXIMUM, nicht die Summe — derselbe Grund wie bei vt_uebungstage:
       ein zweiter Abgleich desselben Tages zaehlte sonst auf, und die Messung
       behauptete Uebung, die nicht stattfand. Das Ziel wird vom gewinnenden
       Stand mitgenommen, weil es zu ihm gehoert: stellt Elias das Tagesziel
       an einem Geraet um, ist der Stand dort mit diesem Ziel gemessen.
       [[zahlen_ohne_beleg]] */
    if (k === 'vt_zielverlauf'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        Object.keys(b).forEach(tag => {
          const dort = b[tag];
          if (!dort || typeof dort !== 'object') return;
          const hier = raus[tag];
          if (!hier){ raus[tag] = dort; return; }
          const zusammen = Object.assign({}, hier);
          Object.keys(dort).forEach(teil => {
            const d = dort[teil], h = zusammen[teil];
            if (!Array.isArray(d)) return;
            /* ⛔⛔ DIE SURENRINGE VON HEUTE WERDEN NICHT GEMISCHT, SONDERN NEU
               BERECHNET (17.09.2026). Sie sind ABGELEITET: ob ein Ring voll
               ist, steht in `vt_suraGelesen` — und das wird je Sure sauber
               zusammengeführt. Das Maximum hier wäre also kein Gewinn, sondern
               ein Gedächtnis für einen Stand, den es nicht mehr gibt.

               Gemessen am 17.09.2026: nimmt Elias den Haken zurück, schreibt
               die App `wiederholen [0,1]`, das Maximum holt die [1,1] vom
               Server zurück, die App schreibt wieder [0,1] — bei JEDEM
               Abgleich. Und weil der Abgleich „etwas geändert" meldet, lief
               danach `ladeStandNeu()`, und das warf ihn aus der offenen Sure
               („ich habs gedrückt und wurde dann aus der sure rausgeschmissen").
               ⚠️ Nur HEUTE und nur die Surenringe: für `karten`, `saetze` und
               `hoeren` bleibt das Maximum richtig — das sind Zähler, die auf
               beiden Geräten getrennt wachsen. Vergangene Tage ändert niemand
               mehr. [[zwei_regeln_selber_selektor]] */
            if (tag === zielverlaufHeute() && ZIELVERLAUF_ABGELEITET.has(teil) && Array.isArray(h)) return;
            if (!Array.isArray(h) || (Number(d[0]) || 0) > (Number(h[0]) || 0)) zusammen[teil] = d;
          });
          raus[tag] = zusammen;
        });
        /* ⛔ Dieselbe 120-Tage-Grenze wie in merkeZielstand(): sonst waechst
           der Schluessel ueber den Abgleich unbegrenzt weiter, weil jedes
           Geraet die alten Tage des anderen wieder hereinholt. */
        const tage = Object.keys(raus).sort();
        while (tage.length > 120) delete raus[tage.shift()];
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* ⛔⛔ LISTEN UND SAMMLUNGEN, die bis zum 06.09.2026 ebenfalls als BLOCK
       ersetzt wurden — dieselbe Klasse wie vt_hifz, gefunden bei der Suche
       nach weiteren Faellen, nachdem Elias „alles andere an funktionen soll
       syncron sein" verlangt hatte.

       vt_personalVocab  seine SELBST ANGELEGTEN Vokabeln, Array mit `id`.
                         Legt er am Handy eine an und am Tablet eine andere,
                         ueberlebte nur die Liste des juengeren Geraets.
                         ⭐ Vereinigung ist hier sicher, weil das LOESCHEN
                         ueber einen eigenen Schluessel laeuft: `vt_geloescht`
                         (js/buecher.js prueft `weg[w.id] && weg[w.id].an`).
       vt_customCats     eigene Kategorien, Array mit `id` und `wordIds`.
                         Bei gleicher id werden die Wortlisten vereinigt.
                         ⚠️ Eine geloeschte Kategorie kann dadurch von einem
                         Geraet zurueckkommen, das die Loeschung nicht kennt —
                         sichtbar und mit einem Tipp wieder weg. Der Verlust
                         einer selbst angelegten Kategorie waere schlimmer.
       vt_uebungstage    der Uebungskalender, { "2026-09-06": 12 }. Vereinigung
                         je Tag, bei Kollision das MAXIMUM. Nicht die Summe:
                         ein zweiter Abgleich desselben Tages wuerde sonst
                         aufaddieren, und der Kalender behauptete Uebung, die
                         nicht stattgefunden hat. [[zahlen_ohne_beleg]] */
    if (k === 'vt_personalVocab' || k === 'vt_customCats'){
      try {
        const a = JSON.parse(hierRoh), b = JSON.parse(dortRoh);
        if (!Array.isArray(a) || !Array.isArray(b)) throw new Error('kein Array');
        const raus = a.slice();
        const stelle = new Map(raus.map((x, i) => [String(x && x.id), i]));
        for (const x of b){
          if (!x || x.id == null) continue;
          const i = stelle.get(String(x.id));
          if (i === undefined){ stelle.set(String(x.id), raus.length); raus.push(x); continue; }
          if (k === 'vt_customCats' && Array.isArray(raus[i].wordIds) && Array.isArray(x.wordIds)){
            raus[i] = Object.assign({}, raus[i],
              { wordIds: [...new Set([...raus[i].wordIds, ...x.wordIds])] });
          }
        }
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON oder unerwartete Form: lokal behalten */ }
      return;
    }

    /* ⛔ Die Serie (06.09.2026). Sie lief ebenfalls ueber den Blockersatz, und
       der Schaden ist hier subtiler als ein fehlender Eintrag: uebt Elias
       taeglich am Handy und einmal am Tablet, das seit Tagen nicht abgeglichen
       hat, sieht `touchStreak()` dort einen alten `last` — und setzt die Serie
       auf 1 zurueck. Vierzig Tage weg, ohne dass irgendetwas gemeldet wird.

       Regel: der juengere `last` gewinnt, denn er beschreibt den aktuelleren
       Stand. Bei GLEICHEM Tag gewinnt der hoehere `count` — dann haben beide
       Geraete denselben Tag gezaehlt, und die laengere Serie ist die wahre.
       `gnadeAm` reist mit dem gewinnenden Eintrag: es gehoert zu dessen
       Zaehlung und waere einzeln genommen eine Behauptung ueber einen Tag,
       den dieser Stand gar nicht kennt. */
    if (k === 'vt_streak'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const la = String(a.last || ''), lb = String(b.last || '');
        let sieger;
        if (la === lb) sieger = ((Number(a.count) || 0) >= (Number(b.count) || 0)) ? a : b;
        else sieger = (la > lb) ? a : b;
        const neu = JSON.stringify(sieger);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* Meilensteine: Vereinigung je Marke, der FRUEHERE Zeitpunkt gewinnt. */
    if (k === 'vt_feiern' || k === 'vt_uebungVorgestellt'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        for (const [marke, datum] of Object.entries(b))
          if (!raus[marke] || String(datum) < String(raus[marke])) raus[marke] = datum;
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    if (k === 'vt_uebungstage' || k === 'vt_regelkarteZahl'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        for (const [tag, n] of Object.entries(b))
          raus[tag] = Math.max(Number(raus[tag]) || 0, Number(n) || 0);
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* ⭐ Die Trefferquote je Tag (07.09.2026). Sie gehoert aus demselben Grund
       hierher wie `vt_uebungstage`: Elias uebt auf Handy UND Tablet, und eine
       Quote, die nur die Aufgaben EINES Geraets kennt, taugt fuer den
       Rauschversuch nicht.

       ⛔ MAXIMUM je Feld, NICHT Summe. Beide Geraete gleichen sich gegenseitig
       ab — eine Summe waere beim naechsten Durchlauf noch einmal summiert und
       die Zahl verdoppelte sich stillschweigend. Genau deshalb nimmt
       `vt_uebungstage` daneben ebenfalls das Maximum.

       ⚠️ Das UNTERSCHAETZT einen Tag, an dem er auf beiden Geraeten geuebt hat.
       Fuer den Vergleich zweier Zeitraeume ist das hinnehmbar (der Fehler
       trifft beide Seiten gleich), fuer eine absolute Aussage nicht — und
       genau deshalb steht die Zahl in der Statistik immer MIT ihrem Nenner.
       ⭐ `richtig` kann dabei nie ueber `gestellt` steigen: auf jedem Geraet
       gilt richtig ≤ gestellt, also gilt es auch fuer die beiden Maxima. */
    /* ⭐ „Laut sagen" je Wort: { wortId: Rundennummer }. Die HÖHERE Nummer
       gewinnt — sie heißt „zuletzt dran", und wer zuletzt dran war, ist auf
       beiden Geräten dieselbe Aussage. Ein Blockstempel würde die Markierungen
       des anderen Geräts wegwerfen; das Wort käme dort sofort wieder dran und
       ein anderes nie. */
    /* ⭐ Die stille Zeitmessung: { Tag: { Gerät: { learn, sentences, hoeren } } }.
       Vereinigt über beide Ebenen, je Modus das MAXIMUM.

       ⭐ Warum das Maximum hier verlustfrei ist, anders als bei
       `vt_uebungstage`: Dort steht eine Zahl JE TAG, und zwei Geräte
       überschreiben einander. Hier steht sie je Tag UND Gerät — innerhalb
       eines Geräts wächst der Zähler monoton, also ist der größere Wert immer
       der jüngere. Über die Geräte hinweg wird nichts verglichen, sondern
       nebeneinandergelegt; summiert wird erst beim Lesen in `zeitBericht()`. */
    if (k === 'vt_zeit'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = {};
        for (const tag of new Set([...Object.keys(a), ...Object.keys(b)])){
          raus[tag] = {};
          const ga = a[tag] || {}, gb = b[tag] || {};
          for (const g of new Set([...Object.keys(ga), ...Object.keys(gb)])){
            raus[tag][g] = {};
            const ma = ga[g] || {}, mb = gb[g] || {};
            for (const m of new Set([...Object.keys(ma), ...Object.keys(mb)]))
              raus[tag][g][m] = Math.max(Number(ma[m]) || 0, Number(mb[m]) || 0);
          }
        }
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }
    if (k === 'vt_lautStand'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        for (const [id, nr] of Object.entries(b))
          raus[id] = Math.max(Number(raus[id]) || 0, Number(nr) || 0);
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    if (k === 'vt_quoteTage'){
      try {
        const a = JSON.parse(hierRoh) || {}, b = JSON.parse(dortRoh) || {};
        const raus = Object.assign({}, a);
        for (const [tag, e] of Object.entries(b)){
          const hier = raus[tag] || {};
          /* ⛔⛔ ÜBER DIE FELDER LAUFEN, nicht zwei fest hinschreiben. Hier
             stand bis zum 07.09.2026 ein Objektliteral mit genau `gestellt`
             und `richtig` — als an diesem Tag `kGestellt`/`kRichtig` für die
             Karteikarten dazukamen, hätte es sie beim ersten Abgleich
             stillschweigend weggeworfen: das Literal ERSETZT den Eintrag, es
             ergänzt ihn nicht. Kein Fehler, keine Meldung, nur eine Zahl, die
             auf beiden Geräten wieder bei null steht.
             [[angleichen_loescht_handarbeit]] · [[ausfall_ist_unsichtbar_gebaut]] */
          const zusammen = {};
          for (const feld of new Set([...Object.keys(hier), ...Object.keys(e || {})]))
            zusammen[feld] = Math.max(Number(hier[feld]) || 0, Number(e && e[feld]) || 0);
          raus[tag] = zusammen;
        }
        const neu = JSON.stringify(raus);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    if (k === 'vt_progress'){
      try {
        const zusammen = fuehreFortschrittZusammen(JSON.parse(hierRoh), JSON.parse(dortRoh), zuerstFremd);
        const neu = JSON.stringify(zusammen);
        if (neu !== hierRoh){ localStorage.setItem(k, neu); etwasGeaendert = true; }
      } catch (e){ /* kaputtes JSON auf einer Seite: lokal behalten */ }
      return;
    }

    /* Alles andere: der juengere Stempel gewinnt. Bei Gleichstand bleibt das
       Lokale stehen - lieber nichts anfassen als etwas wegwerfen. */
    if ((fremde[k] || 0) > (meine[k] || 0)){
      localStorage.setItem(k, dortRoh);
      etwasGeaendert = true;
    }
  });
  return etwasGeaendert;
}

/* ---------- Uebertragen ---------- */

function baueNutzlast(){
  const daten = {};
  SYNC_SCHLUESSEL.forEach(k => {
    const v = localStorage.getItem(k);
    if (v === null) return;
    /* ⛔ Die Quran-Ansicht verlässt das Gerät gar nicht erst. Sie nur beim
       Zusammenführen zu überspringen hätte gereicht, damit nichts ankommt —
       aber dann läge die Tablet-Schriftgröße trotzdem im KV, und das nächste
       neu eingerichtete Gerät bekäme sie beim allerersten Abgleich.
       ⭐ Nebenwirkung, und eine erwünschte: eine Änderung an der Ansicht
       verändert die Nutzlast nicht mehr und kostet damit auch keinen
       Schreibvorgang des Tageskontingents. [[zweiter_fix_deckt_ersten_zu]] */
    daten[k] = traegtEinstellungsfelder(k) ? ohneGeraetEinstellungen(v) : v;
  });
  return { fassung: 1, geaendert: Date.now(), stempel: syncStempel(), daten };
}

/** Vergleichsform der Nutzlast — die Grundlage der Frage „muss geschrieben
 *  werden?".
 *
 *  ⛔ Zwei Dinge, die `JSON.stringify(daten)` NICHT leistet und die beide
 *  Schreibvorgänge gekostet haben:
 *
 *  1. Es hängt an der SCHLÜSSELREIHENFOLGE des Objekts. Die ferne Nutzlast
 *     kommt aus einer älteren Fassung von SYNC_SCHLUESSEL; kam dort ein
 *     Schlüssel in der Mitte dazu, meldete der Vergleich „ungleich", obwohl
 *     jeder Wert gleich war. Hier wird deshalb über SYNC_SCHLUESSEL gelaufen,
 *     nicht über Object.keys.
 *
 *  2. Es zählt die stillen Schlüssel mit. Genau das machte die Stille des
 *     Lesestands wirkungslos: er stieß zwar keinen Abgleich mehr an, aber der
 *     TAKT rief ohnehin alle 90 Sekunden `gleicheAb`, und dort war er wieder
 *     ein Grund zu schreiben. [[zweiter_fix_deckt_ersten_zu]]
 *
 *  @param mitStillen  true = alles vergleichen (》ist überhaupt etwas offen?《)
 *                     false = ohne die stillen (》muss JETZT geschrieben werden?《)
 */
function nutzlastVergleich(daten, mitStillen){
  const teile = [];
  for (const k of SYNC_SCHLUESSEL){
    if (!mitStillen && SYNC_STILLE_SCHLUESSEL.indexOf(k) >= 0) continue;
    const v = (daten || {})[k];
    if (v !== undefined && v !== null) teile.push(k + '\u0000' + v);
  }
  return teile.join('\u0001');
}

async function holeVomServer(){
  const antwort = await fetch('/api/stand', { headers: { 'accept': 'application/json' }});
  if (!antwort.ok) throw new Error('Abruf fehlgeschlagen: ' + antwort.status);
  /* ⚠️ Bei abgelaufener Anmeldung leitet Access auf die Loginseite um. Dann
     kommt HTML statt JSON - das darf NICHT als leerer Stand gelten, sonst
     ueberschriebe der naechste Upload den Server mit einem halben Stand. */
  if (antwort.redirected) throw new Error('nicht angemeldet');
  return antwort.json();
}

/* ⚠️ Gezaehlt wird HIER und nicht bei den Aufrufern: es gibt drei davon, und
   ein vierter wuerde sonst still am Zaehler vorbeischreiben.
   [[endpunkt_der_zuerst_steht]] */
async function schickeZumServer(absicht){
  /* ⛔⛔ UND GEBREMST WIRD AUCH HIER (09.09.2026).
     Der Kommentar oben stand seit gestern richtig da — und galt nur fuer den
     ZAEHLER. Die Bremse `syncDarfSchreiben()` hing weiter an genau EINEM der
     drei Aufrufer (`planeAbgleich`). Die anderen beiden schrieben daran
     vorbei: der Abgleich beim Start und der beim Weglegen der App.

     ⭐ Gemessen im Pruefbrowser: EIN Seitenaufbau erzeugte ACHT PUT-Anfragen,
     waehrend `syncDarfSchreiben()` gleichzeitig `false` sagte und der
     Tageszaehler auf 0 stand. Bei 1.000 erlaubten Schreibvorgaengen am Tag ist
     das genau der Weg, auf dem das Kontingent am 08.09. gerissen ist.
     [[endpunkt_der_zuerst_steht]] [[erst_ursache_dann_zweite_massnahme]]

     ⚠️ `absicht === 'knopf'` geht durch: das ist „Jetzt abgleichen". Wer den
     Knopf drueckt, will genau jetzt schreiben — ihn zu bremsen waere ein
     Knopf, der nichts tut. [[erfolgsmeldung_ohne_wirkung]]

     ⚠️ Rueckgabe `null` heisst „nicht geschrieben". Die Aufrufer duerfen
     `SYNC_OFFEN` dann NICHT loeschen, sonst faellt die Aenderung unter den
     Tisch — sie wartet stattdessen auf den naechsten Versuch. */
  if (absicht !== 'knopf' && !syncDarfSchreiben()) return null;
  SYNC_LETZTER_PUT = Date.now();
  /* ⛔ Die 60-Sekunden-Sperre steht VOR dem Versuch: sie soll Sturmlaeufe
     verhindern, und ein gescheiterter Versuch, der sofort wiederholt wird,
     ist genau so einer. Der TAGESZAEHLER dagegen steht unten. */
  const antwort = await fetch('/api/stand', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(baueNutzlast())
  });
  if (!antwort.ok) throw new Error('Ablegen fehlgeschlagen: ' + antwort.status);
  /* ⛔⛔ Der Tageszaehler erst NACH der Antwort — beim Nachmessen am
     08.09.2026 stand er ueber dem fetch, also zaehlte auch jeder Versuch mit,
     der nie ankam. Ein Geraet ohne Netz haette so sein Budget leergezaehlt,
     ohne ein einziges Mal geschrieben zu haben — und der Zaehler haette
     danach behauptet, es seien 250 Schreibvorgaenge gewesen.
     [[erfolgsmeldung_ohne_wirkung]] */
  syncPutGezaehlt();
  return antwort.json();
}

/* ---------- Ablauf ---------- */

/* ---------- Zurueck nach arabicroots (07.09.2026) ----------

   Elias mit Bild der Klassenrangliste: „damit der lehrer oder auch die anderen
   sehen können das ich noch weiter arbeite. weil der stand ist gleich geblieben
   seit dem ich meine vokabeltrainer app benutze."

   ⛔ NUR die Karteikarten-Zahlen (`correct`/`wrong` je Wort) und der
   Zeitstempel. Bewusst nicht der ganze Lernstand: drueben zaehlt eine
   Vokabelabfrage, und nur die ist mit dem vergleichbar, was die anderen zehn
   in der Liste gemacht haben — Elias' eigene Vorgabe („für die berechnung der
   quote soll nur die karteikarten übung zählen").

   ⚠️ Der Rest ist Sache von functions/api/arabicroots.js: was drueben schon
   steht, wie die Differenz gebildet wird, ob ueberhaupt Zugangsdaten
   eingerichtet sind. Hier wird nur geschickt und geschwiegen.

   ⛔ Und es MELDET NICHTS. Elias hat nichts gedrueckt — der Abgleich laeuft von
   selbst beim Weglegen der App. Ein Hinweis daraus waere genau das Briefing,
   das er abbestellt hat. [[keine_meldung_ohne_seine_handlung]] */
/* ⛔⛔ DER ZWEITE SCHREIBER — und er ist der größere (08.09.2026, 16:30)

   Auf Elias' Frage „sonst haben wir aber keine probleme ja" nachgesehen, wer
   außer /api/stand noch in KV schreibt. Es gibt genau einen:

     functions/api/arabicroots.js:153
     if (env.STAND && daten.refresh_token && daten.refresh_token !== gespeichert)
       await env.STAND.put(KV_REFRESH, daten.refresh_token);

   ⚠️ Supabase gibt bei jedem `refresh_token`-Grant standardmäßig einen NEUEN
   Refresh-Token zurück (Rotation). Ist das hier so — gemessen ist es nicht,
   das KV-Kontingent war bereits gesperrt —, dann trifft die Bedingung bei
   JEDEM Aufruf zu, und jeder Aufruf kostet einen Schreibvorgang.

   ⭐⭐ Und gerufen wurde bei JEDEM Abgleich. Der Kommentar an der Aufrufstelle
   sagte: „der Abgleich läuft ohnehin bei jedem Weglegen der App" — das stimmte,
   als er geschrieben wurde (07.09.). Seit dem 08.09. läuft der Abgleich im
   TAKT, alle 6 bzw. 90 Sekunden. Der Kommentar beschrieb einen Zustand, den es
   nicht mehr gab, und las sich dabei wie eine geprüfte Begründung.
   [[kommentar_beschreibt_absicht_markup_wirkung]]

   Gerechnet mit dem Ruhetakt: 86400 ÷ 90 = **960 Aufrufe pro Tag und Gerät**.
   Bei Aktivität (6 s) sind es 600 in der Stunde. Das Konto hat 1000
   Schreibvorgänge am Tag — für ALLE Geräte zusammen.

   ⭐ Die Reparatur ist nicht „seltener", sondern „nur wenn es etwas zu melden
   gibt": Der Fortschritt ändert sich, wenn Elias eine Karte beantwortet, nicht
   alle neunzig Sekunden. Verglichen wird der Inhalt, nicht die Uhr.

   ⚠️ Der Vergleichswert liegt im Speicher und nicht im localStorage: nach
   einem Neustart der App soll EINMAL geschrieben werden, auch wenn sich nichts
   geändert hat — das ist der Fall, in dem ein früherer Versuch fehlgeschlagen
   sein könnte. */
let AR_LETZTE_MELDUNG = null;
const AR_MINDESTABSTAND = 5 * 60 * 1000;
let   AR_LETZTE_ZEIT = 0;
/* ⭐ v707: die Zählweise, mit der diese Fassung schickt. 2 = „schwer" zählt
   drüben zur Hälfte als gewusst (Elias, 23.10.2026; Regel bei
   schwerZaehltAlsGewusst() in js/lernen.js). ⛔ Muss gleich ZAEHLWEISE in
   functions/api/arabicroots.js sein — eine ältere App ohne sie schreibt dort
   nichts mehr, siehe die Begründung an jener Stelle. test-schwer-halb.mjs
   hält beide Zahlen gegeneinander. */
const AR_ZAEHLWEISE = 2;

async function schickeNachArabicroots(){
  try {
    if (typeof PROGRESS === 'undefined' || !PROGRESS) return;
    const fortschritt = {};
    for (const [id, p] of Object.entries(PROGRESS)){
      if (!p) continue;
      const c = Number(p.correct) || 0, w = Number(p.wrong) || 0;
      if (!c && !w) continue;          /* nie beantwortet — nichts zu melden */
      const eintrag = { correct: c, wrong: w, ts: Number(p.ts) || 0 };
      /* v707: wie viele seiner „schwer" drüben als gewusst zählen. Sie stecken
         in `wrong`; umgerechnet wird erst in der Übertragung. Nur wenn es sie
         gibt — ein Wort ohne bleibt Zeichen für Zeichen wie bisher. */
      const sg = Number(p.schwerGewusst) || 0;
      if (sg > 0) eintrag.schwerGewusst = sg;
      fortschritt[id] = eintrag;
    }
    if (!Object.keys(fortschritt).length) return;
    /* ⛔ Nur melden, wenn sich wirklich etwas geändert hat. Sonst schreibt
       jeder Takt drüben einen neuen Refresh-Token in KV — 960 mal am Tag.
       Der Vergleich steht HIER und nicht beim Aufrufer: es gibt heute einen,
       aber ein zweiter würde sonst still daran vorbeischreiben.
       [[endpunkt_der_zuerst_steht]] */
    const merkmal = JSON.stringify(fortschritt);
    const jetzt = Date.now();
    if (merkmal === AR_LETZTE_MELDUNG) return;
    /* Und selbst bei echter Änderung nicht öfter als alle fünf Minuten: wer
       zehn Karten hintereinander beantwortet, erzeugt sonst zehn Meldungen.
       Drüben zählt der Stand, nicht der Weg dorthin. */
    if (AR_LETZTE_ZEIT && (jetzt - AR_LETZTE_ZEIT) < AR_MINDESTABSTAND) return;
    AR_LETZTE_MELDUNG = merkmal;
    AR_LETZTE_ZEIT = jetzt;
    await fetch('/api/arabicroots', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ zaehlweise: AR_ZAEHLWEISE, fortschritt }),
    });
  } catch (e){ /* offline, nicht eingerichtet, Zeitgrenze: alles folgenlos */ }
}

async function gleicheAb(still){
  if (SYNC_LAEUFT) return;
  if (!syncMoeglich()){
    merkeStatus(false, aufAlterAdresse()
      ? 'auf dieser alten Adresse nicht vorgesehen'
      : 'nur ueber das Netz moeglich');
    return;
  }
  SYNC_LAEUFT = true;
  try {
    const fern = await holeVomServer();
    let geaendert = fuehreZusammen(fern);
    /* ⭐ v653 (05.10.2026): der einmalige Schritt „20 nur angetippte Karten
       zurück auf neu" — Elias' „ja", Begründung und Regeln stehen bei
       neuStellenEinmalig() in js/kern.js.
       ⛔ GENAU HIER: nach dem Zusammenführen und im selben Atemzug (kein await
       dazwischen). Davor arbeitete er auf dem alten Stand dieses Geräts und
       überschriebe mit seinem frischen Stempel, was auf dem anderen Gerät
       inzwischen gelernt wurde. Und nur, wenn der Server wirklich einen
       Lernstand geliefert hat. Was er ändert, legt der Vergleich gleich
       darunter in diesem Lauf mit ab. */
    if (fern && fern.daten && fern.daten.vt_progress != null
        && typeof neuStellenEinmalig === 'function' && neuStellenEinmalig()) geaendert = true;
    /* ⛔⛔ SOFORT EINLESEN, VOR DEM WARTEN AUF DEN SERVER (19.12.2026, Fund der Englisch-Sitzung). Die App hält PROGRESS
       und SETTINGS im Speicher. Bis v829 stand dieser Aufruf erst hinter schickeZumServer(): speicherte die App in der
       Wartezeit, überschrieb sie das gerade Geholte mit ihrem alten Stand. Kein await zwischen hier und
       fuehreZusammen(). Bewacht von werkzeuge/pruefe-abgleich-luecke.mjs. */
    if (geaendert && typeof ladeStandNeu === 'function') ladeStandNeu();
    /* ⭐ Nur schreiben, wenn sich wirklich etwas unterscheidet (05.09.2026).
       KV erlaubt im Gratistarif 1.000 Schreibvorgaenge am Tag, aber 100.000
       Lesevorgaenge — ein Abruf ist also fast gratis, ein Ablegen nicht. Vorher
       schrieb JEDER Abgleich, auch der, bei dem beide Seiten schon gleich
       waren. Das ist die Voraussetzung dafuer, beim Zurueckkommen in die App
       abgleichen zu duerfen (siehe visibilitychange unten). */
    /* ⛔⛔ ZWEI Vergleiche, weil es zwei Fragen sind (09.09.2026).
       `gleichLaut` entscheidet, ob JETZT geschrieben wird — die stillen
       Schlüssel zählen dabei nicht mit. `gleich` entscheidet, ob überhaupt
       nichts mehr offen ist. Ein rein stiller Unterschied ist NICHT nichts:
       er fährt beim nächsten Vorgang mit, und bis dahin muss SYNC_OFFEN
       stehen bleiben, sonst ginge die gemessene Zeit still verloren.
       [[bedingung_wird_durch_die_handlung_ungueltig]] */
    const hier = baueNutzlast().daten;
    const dort = (fern && fern.daten) || {};
    const gleich     = nutzlastVergleich(hier, true)  === nutzlastVergleich(dort, true);
    const gleichLaut = nutzlastVergleich(hier, false) === nutzlastVergleich(dort, false);
    /* ⚠️ `still` unterscheidet den Takt vom Knopf: `gleicheAb(false)` kommt vom
       Knopf „Jetzt abgleichen" und darf die Bremse überholen.
       ⛔ Und `SYNC_OFFEN` wird nur gelöscht, wenn WIRKLICH geschrieben wurde
       (oder es nichts zu schreiben gab). Sonst hielte die App eine Änderung
       für gesichert, die die Bremse gerade abgewiesen hat. */
    let geschrieben = false;
    if (!gleichLaut) geschrieben = (await schickeZumServer(still ? undefined : 'knopf')) !== null;
    /* Gesichert ist der Stand, wenn wirklich geschrieben wurde ODER es nichts
       zu schreiben gab. Beim rein stillen Unterschied trifft beides nicht zu —
       SYNC_OFFEN bleibt stehen und das Weglegen der App erledigt es. */
    if (geschrieben || gleich) SYNC_OFFEN = false;
    /* `null` heisst: die Zahl liess sich nicht lesen (siehe wortzahl()). Dann
       wird das gesagt — eine erfundene Null waere hier die schlimmere Auskunft. */
    const zahl = wortzahl();
    merkeStatus(true, (zahl === null ? 'Wortzahl nicht lesbar' : zahl + ' Wörter')
      + (geaendert ? ', Stand aktualisiert' : ''));
    if (geaendert){
      /* ⭐ Von fern kam etwas — also sitzt er wahrscheinlich gerade an beiden
         Geraeten. Den Takt wach halten, damit die naechste Aenderung nicht
         90 Sekunden braucht. */
      if (typeof syncRegung === 'function') syncRegung();
      if (!still && typeof toast === 'function') toast('Lernstand abgeglichen.');
    }
    /* ⭐ v654 (05.10.2026): seit wann welches Kapitel freigeschaltet ist —
       Elias: „immer die aktuellsten und dann die zweit aktuellsten usw."
       (kapitelSeitNachziehen() in js/kern.js). HIER, nach dem Zusammenführen
       und dem Neueinlesen: erst jetzt steht die Kapitelauswahl des anderen
       Geräts im Arbeitsspeicher. Trägt er etwas nach, geht es über
       saveSettings() denselben Weg wie jede Einstellung. */
    if (fern && fern.daten && fern.daten.vt_settings != null
        && typeof kapitelSeitNachziehen === 'function') kapitelSeitNachziehen();
    /* ⭐ Und danach nach arabicroots zurueckschreiben (07.09.2026). Elias:
       „meine versuche sollen sich laufend aktualisiern die prozentzahl soll
       weiter auf der bisherigen aufbauen." Hier ist die Stelle dafuer: der
       Abgleich laeuft ohnehin bei jedem Weglegen der App, auf Handy wie
       Tablet, und der Stand ist gerade frisch zusammengefuehrt.

       ⛔ NACH dem Abgleich und bewusst OHNE `await` im Erfolgspfad: was drueben
       passiert, darf den Lernstand hier nie aufhalten. Ist arabicroots
       langsam, nicht eingerichtet oder gerade weg, ist das fuer den
       Vokabeltrainer folgenlos. [[fehler_trifft_mehr_als_gemeldet]] */
    schickeNachArabicroots();
  } catch (e){
    /* Offline oder abgemeldet ist kein Fehler, sondern der Normalfall
       unterwegs. Es wird nichts kaputtgemacht - beim naechsten Start laeuft es
       erneut. Gemeldet wird es aber sehr wohl, nur eben leise in die Statuszeile
       statt als Meldung mitten ins Lernen. */
    const grund = /nicht angemeldet|401|403/.test(e.message) ? 'nicht angemeldet — App neu laden'
                : (navigator.onLine === false)               ? 'offline'
                : 'nicht erreichbar (' + e.message + ')';
    merkeStatus(false, grund);
    if (!still && typeof toast === 'function') toast('Abgleich gerade nicht moeglich: ' + grund);
  } finally {
    SYNC_LAEUFT = false;
  }
}

/* Gebuendelt statt sofort: KV erlaubt im Gratistarif 1.000 Schreibvorgaenge am
   Tag. Nach jeder Karte zu senden waere bei 138 faelligen Woertern schon eine
   Runde am Limit.

   ⭐ Am 19.08.2026 von zehn Sekunden auf fuenf Minuten verlaengert. Elias:
   „vielleicht will ich nur mal kurz rein gucken oder was testen. da sind 5 min
   denke ich besser bevor was in gang gesetzt wird."

   Der Grund ist nicht das Schreibkontingent, sondern die Absicht: ein Blick in
   die App ist noch keine Entscheidung. Wer ein Kapitel antippt und es gleich
   wieder abwaehlt, soll damit keine Wartungsroutine ausloesen.

   ⚠️ Gefahrlos NUR wegen der Sicherung weiter unten: `visibilitychange`
   bricht die Wartezeit ab und gleicht sofort ab, sobald die App weggelegt
   wird. Ohne die waere jede Aenderung fuenf Minuten lang ungesichert — und
   auf dem Handy wird eine App selten fuenf Minuten lang bewusst geschlossen. */
/* ⛔ AM 06.09.2026 VON FUENF MINUTEN AUF ZEHN SEKUNDEN ZURUECK — auf Elias'
   ausdruecklichen Wunsch, und damit gegen seine eigene Entscheidung vom
   19.08.: „ich möchte das es auch nahtlos und sofort syncronisiert wird."

   Sein Grund von damals bleibt gueltig, trifft aber nicht: „ein Blick in die
   App ist noch keine Entscheidung" — der Takt startet nur ueber
   syncGeaendert(), also erst, wenn wirklich etwas gespeichert wurde. Wer nur
   hineinschaut, loest weiterhin nichts aus.

   ⚠️ Am selben Tag weiter auf FUENF Sekunden, zusammen mit einem laufenden
   Abholtakt von acht — Elias' Ziel lautet „das was auf dem einen gerät
   passiert auch auf dem anderen sofort passiert". Damit liegt die
   schlechteste Verzoegerung bei rund dreizehn Sekunden.

   ⭐ Am selben Tag noch einmal nachgeschaerft: senden nach 3 s, holen alle
   4 s — schlechtestenfalls rund SIEBEN Sekunden, typisch vier.

   ⚠️ Der Normalfall ist ohnehin schneller als jede dieser Zahlen: legt Elias
   ein Geraet weg, wird SOFORT geschickt (visibilitychange unten), und nimmt er
   das andere, wird SOFORT geholt. Die Sekundenwerte greifen nur, wenn beide
   Geraete gleichzeitig offen nebeneinanderliegen.

   ⚠️ Fuenf Sekunden buendeln eine Lernrunde noch: wer zuegig antwortet,
   erzeugt EINEN Schreibvorgang fuer mehrere Karten. Bei 216 Karten und je
   fuenf Sekunden Denkzeit waeren es im schlimmsten Fall 216 von 1.000
   erlaubten am Tag. Wird es je knapp, ist die Zahl hier zu erhoehen — nicht
   die Sicherung wegzunehmen.

   ⛔ Schneller geht es mit diesem Aufbau nicht ehrlich: KV kennt kein Push.
   Wirklich „sofort" braeuchte eine stehende Verbindung (SSE oder WebSocket),
   und die gibt es auf Pages Functions nicht ohne Durable Objects. Das waere
   ein eigener Umbau, keine Zahl. */
/* ============================================================================
   ⛔⛔ DIE SCHREIBBREMSE                                (08.09.2026, 15:30)
   ============================================================================

   Cloudflare, am selben Tag, drei Mails:

     12:17 UTC   50 % des Tageskontingents
     13:24 UTC   90 %
     13:24 UTC   ÜBERSCHRITTEN — „Operations are blocked until the limit
                 resets on 2026-09-09 at 00:00:00 UTC"

   ⛔⛔ UND DIE ZAHL, AN DER DIE GANZE FRÜHERE RECHNUNG SCHEITERTE:

       „daily Workers KV free tier limit of 1000 put operations"
       Operation: put   ·   Operation limit: 1000

   Am Vormittag desselben Tages war der Lesetakt von 4 auf 6/90 Sekunden
   gebremst worden — mit einer sauberen Rechnung gegen ein Limit von 100.000
   LESEoperationen. Die Rechnung stimmte, sie galt nur der falschen Größe: es
   reißt nicht das Lese-, sondern das SCHREIBlimit, und das ist hundertmal
   kleiner. [[kann_ist_nicht_ist]] · [[unmoegliche_zahl_ist_ein_geschenk]]

   ---------------------------------------------------------------------------
   ⭐⭐ WOHER DIE SCHREIBVORGÄNGE KAMEN
   ---------------------------------------------------------------------------

   Nachgegangen: `vt_lesestand` steht in SYNC_SCHLUESSEL. Geschrieben wird er
   in js/quran.js von `merkeLesestand()` — bei JEDEM Vers, der beim Rollen
   obenauf kommt. Und `LS.set` meldet jede Speicherung an `syncGeaendert()`,
   das drei Sekunden später einen PUT auslöst.

   Damit kostet **jeder gerollte Vers einen Schreibvorgang**. Al-Mulk hat 30.

   ⛔ Und seit dem 08.09.2026 rollt die App beim Rezitieren VON SELBST mit —
   das Mitlesen wurde am selben Vormittag gebaut. Eine durchgehörte Sure
   erzeugt seitdem eine Kette von Schreibvorgängen, ohne dass jemand etwas tut.
   Genau zwischen 12:17 und 13:24 UTC hat Elias rezitiert.

   ---------------------------------------------------------------------------
   DREI SCHICHTEN, WEIL EINE NICHT REICHT
   ---------------------------------------------------------------------------

   1. Der Lesestand LÖST NICHTS MEHR AUS. Er wird weiter abgeglichen — er fährt
      beim nächsten Schreibvorgang mit — aber er verursacht keinen mehr. Das
      ist die eigentliche Reparatur: „wird abgeglichen" und „ist ein Anlass zu
      schreiben" waren bisher dieselbe Liste, und das sind zwei Fragen.

   2. MINDESTABSTAND zwischen zwei Schreibvorgängen. Was in der Sperrzeit
      anfällt, wird gesammelt und danach in EINEM Vorgang geschickt.

   3. TAGESBUDGET. Ist es aufgebraucht, wird nur noch beim Weglegen der App
      geschrieben — der eine Vorgang, der wirklich zählt.

   ⚠️ Alle drei greifen nur beim AUTOMATISCHEN Schreiben. Das Weglegen der App
   und der Knopf „Jetzt abgleichen" gehen immer durch: dort steht Elias davor
   und erwartet eine Wirkung. */

/* Schlüssel, die mitfahren, aber keinen Abgleich anstoßen.

   ⛔⛔ 'vt_zeit' KAM AM 09.09.2026 DAZU, und der Fall ist derselbe wie beim
   Lesestand — nur teurer. Elias schickte um 03:20 eine zweite Cloudflare-Mail;
   sie war eine verspätete Zustellung vom Vortag (für den 09.09. kam weder eine
   50-%- noch eine 90-%-Warnung, und ohne 50 % gibt es keine 100 %). Beim
   Nachmessen fiel aber auf, WARUM das Kontingent überhaupt so schnell voll ist:

     js/zeitmessung.js:142   setInterval(zeitTakt, 5000)
     zeitTakt -> zeitGutschreiben -> LS.set('vt_zeit', ...)
     LS.set -> syncGeaendert('vt_zeit') -> planeAbgleich()

   Also alle fünf Sekunden ein Anlass zu schreiben, und das einzige, was ihn
   aufhielt, war der Mindestabstand von 60 Sekunden. Eine offene App schrieb
   damit rund 60-mal je Stunde — ohne dass Elias eine einzige Karte beantwortet
   hatte. Seine Diagnosekarte vom 09.09., 02:47 belegt es: 36 Schreibvorgänge
   in 47 Minuten, also einer alle 78 Sekunden.

   ⭐ Bei 250 je Gerät und drei Geräten sind das 750 von 1000 Schreibvorgängen
   des ganzen Kontos — verbraucht von einem Sekundenzähler.

   ⚠️ Die Zeit geht dadurch NICHT verloren: sie fährt beim nächsten echten
   Schreibvorgang mit, und das Weglegen der App holt sie ohnehin nach
   (SYNC_OFFEN bleibt gesetzt, siehe gleicheAb weiter oben).
   [[allgemeine_regel_statt_listeneintrag]] [[endpunkt_der_zuerst_steht]] */
const SYNC_STILLE_SCHLUESSEL = ['vt_lesestand', 'vt_zeit'];

const SYNC_MINDESTABSTAND = 60 * 1000;   /* zwischen zwei automatischen PUTs */
const SYNC_TAGESBUDGET    = 250;         /* von 1000 des ganzen Kontos */
let   SYNC_LETZTER_PUT    = 0;
let   SYNC_NACHZUEGLER    = null;

/** Der Zähler liegt im localStorage, nicht im Speicher: er muss einen
 *  Neustart der App überleben, sonst fängt jedes Öffnen wieder bei null an
 *  und das Budget ist wirkungslos.
 *
 *  ⚠️ Der Tag ist UTC — dasselbe Datum, nach dem Cloudflare zurücksetzt
 *  („resets 2026-09-09 at 00:00:00 UTC"). Ein lokaler Tageswechsel läge zwei
 *  Stunden daneben und wäre genau die Sorte Fehler, die niemand bemerkt. */
function syncPutZaehler(){
  const heute = new Date().toISOString().slice(0, 10);
  let z = null;
  try { z = JSON.parse(localStorage.getItem('vt_syncPuts') || 'null'); } catch (e){ /* kaputter Zaehler: faengt bei null wieder an */ }
  if (!z || z.tag !== heute) z = { tag: heute, n: 0 };
  return z;
}
function syncPutGezaehlt(){
  const z = syncPutZaehler();
  z.n++;
  try { localStorage.setItem('vt_syncPuts', JSON.stringify(z)); } catch (e){ /* nur der Zaehler der Diagnosekarte */ }
  return z.n;
}
/** Für die Diagnose auf SEINEM Gerät — eine Reparatur ohne Messung wäre hier
 *  die zweite in Folge. [[diagnose_statt_raten]] */
function syncPutStand(){
  const z = syncPutZaehler();
  /* ⚠️ „UTC" gehört ausdrücklich dazu. Der Zähler folgt bewusst NICHT dem
     Lerntag der App (der um 8 Uhr beginnt), sondern dem Tag, an dem Cloudflare
     sein Kontingent zurücksetzt — Mitternacht UTC. Ohne den Zusatz sieht die
     Zeile nachts falsch aus: oben steht der 9., hier der 8.
     [[dieselbe_frage_zwei_antworten]] [[tagesbegriff_der_app_ist_utc]] */
  return z.n + ' von ' + SYNC_TAGESBUDGET + ' Schreibvorgängen · Kontingenttag '
    + z.tag + ' (UTC)';
}

/** Darf jetzt automatisch geschrieben werden? */
function syncDarfSchreiben(){
  if (syncPutZaehler().n >= SYNC_TAGESBUDGET) return false;
  return (Date.now() - SYNC_LETZTER_PUT) >= SYNC_MINDESTABSTAND;
}

const SYNC_WARTEZEIT = 3 * 1000;
function planeAbgleich(){
  clearTimeout(SYNC_GEPLANT);
  SYNC_GEPLANT = setTimeout(()=>{
    /* ⛔ Darf gerade nicht geschrieben werden, wird der Vorgang NICHT
       verworfen, sondern auf das Ende der Sperrzeit gelegt. Sonst ginge die
       letzte Aenderung vor einer Pause verloren — und das waere schlimmer als
       ein Schreibvorgang zu viel. SYNC_OFFEN bleibt gesetzt, das Weglegen der
       App holt es ohnehin nach. */
    if (!syncDarfSchreiben()){
      clearTimeout(SYNC_NACHZUEGLER);
      const wartet = Math.max(1000, SYNC_MINDESTABSTAND - (Date.now() - SYNC_LETZTER_PUT));
      SYNC_NACHZUEGLER = setTimeout(()=>{ if (syncDarfSchreiben()) gleicheAb(true); }, wartet);
      return;
    }
    gleicheAb(true);
  }, SYNC_WARTEZEIT);
}

/* ⛔⛔ UND EIN LAUFENDER TAKT, SOLANGE DIE APP OFFEN IST (06.09.2026)
   ==================================================================
   Elias: „egal was ich auf welchem gerät mache wird auch sofort auf dem
   anderen gerät angezeigt".

   Bis hierher stimmte das nur fuer den Weg HIN: eine Aenderung ging nach zehn
   Sekunden hoch. Geholt wurde aber ausschliesslich beim Start und beim
   Sichtbarwerden — ein Tablet, das offen danebenliegt, bekam NICHTS mit,
   solange man es nicht wegtippte und zurueckkam. Genau die Lage, in der Elias
   fragt: er sitzt vor beiden Geraeten.

   ⚠️ Der Takt holt nur (GET). Das kostet kein Schreibkontingent — die 1.000
   Schreibvorgaenge am Tag gelten fuer PUT, und der laeuft weiterhin nur bei
   einer echten Aenderung. Zwanzig Sekunden ergeben bei vier Stunden offener
   App rund 720 Leseanfragen; die Grenze liegt bei 100.000.

   ⚠️ Nur bei SICHTBARER Seite. Ein Hintergrundtab soll nicht im Minutentakt
   ans Netz — und Android drosselt Timer dort ohnehin.
   [[hintergrund_tab_drosselt_timer]] */
/* ⛔⛔ HIER STAND `4 * 1000` — UND DER KOMMENTAR DARÜBER RECHNETE MIT ZWANZIG
   SEKUNDEN. Jemand hat den Wert gefuenftelt und die Begruendung stehen lassen;
   seitdem stimmte die Rechnung im Text nicht mehr mit dem Code ueberein.
   [[kommentar_beschreibt_absicht_markup_wirkung]]

   Cloudflare hat es am 08.09.2026 um 12:17 UTC gemeldet: „50% of the daily
   Workers KV free tier limit". Nachgerechnet:

     alle 4 s          =    15 Abrufe/Minute =   900/Stunde
     ein Geraet, 24 h  = 21.600 Abrufe/Tag
     Handy + Tablet + PC (der PC laeuft durch) ≈ 65.000/Tag
     Gratistarif                                100.000/Tag

   Reisst die Grenze, antwortet KV mit 429 — dann gleicht sich GAR NICHTS mehr
   ab, und zwar stumm. Der teure Teil war nie das Schreiben, sondern das
   ununterbrochene Lesen im Leerlauf.

   ⭐ Die Loesung ist nicht „einfach langsamer". Elias will „egal was ich auf
   welchem geraet mache wird auch sofort auf dem anderen geraet angezeigt" —
   also bleibt es schnell, SOLANGE ETWAS PASSIERT, und wird im Leerlauf ruhig:

     lokale Aenderung ODER Aenderung von fern  →  6 s, fuer 2 Minuten
     nichts davon                              →  90 s

   Gerechnet fuer einen Tag mit einer Stunde echter Nutzung und 23 Stunden
   offener App: 600 + 920 ≈ 1.500 Abrufe statt 21.600 — Faktor 14. */
const SYNC_TAKT_AKTIV = 6 * 1000;
const SYNC_TAKT_RUHE  = 90 * 1000;
/* Wie lange nach der letzten Regung schnell weitergetaktet wird. */
const SYNC_NACHLAUF   = 120 * 1000;
let SYNC_UHR = null;
let SYNC_LETZTE_REGUNG = 0;
let SYNC_TAKT_JETZT = 0;

/* Von merkeAenderung() und von gleicheAb() gerufen: „hier ist gerade etwas
   passiert, bleib eine Weile wach." */
function syncRegung(){
  SYNC_LETZTE_REGUNG = Date.now();
  /* Laeuft die Uhr gerade im Ruhetakt, sofort auf den schnellen umstellen —
     sonst wartet die naechste Abfrage bis zu 90 Sekunden. */
  if (SYNC_UHR && SYNC_TAKT_JETZT !== SYNC_TAKT_AKTIV) taktNeuSetzen();
}

function taktNeuSetzen(){
  const wach = (Date.now() - SYNC_LETZTE_REGUNG) < SYNC_NACHLAUF;
  const takt = wach ? SYNC_TAKT_AKTIV : SYNC_TAKT_RUHE;
  if (SYNC_UHR && takt === SYNC_TAKT_JETZT) return;   // nichts zu tun
  clearInterval(SYNC_UHR);
  SYNC_TAKT_JETZT = takt;
  SYNC_UHR = setInterval(()=>{
    /* ⚠️ Der Wechsel zurueck in den Ruhetakt passiert HIER und nicht ueber
       einen zweiten Timer: ein Intervall, das sich selbst neu setzt, ist eine
       Uhr weniger, die man vergessen kann. */
    const sollWach = (Date.now() - SYNC_LETZTE_REGUNG) < SYNC_NACHLAUF;
    if ((sollWach ? SYNC_TAKT_AKTIV : SYNC_TAKT_RUHE) !== SYNC_TAKT_JETZT){
      taktNeuSetzen();
      return;
    }
    if (document.hidden) return;
    gleicheAb(true);
  }, takt);
}

function taktStarten(){
  if (SYNC_UHR || !syncMoeglich()) return;
  /* Beim Start ist gerade etwas passiert — die App wurde geoeffnet. */
  SYNC_LETZTE_REGUNG = Date.now();
  taktNeuSetzen();
}
/* ⛔ HIER STAND `taktStoppen()` — entfernt am 09.09.2026.

   Sie war das symmetrische Gegenstueck zu `taktStarten()` und wurde von
   NIRGENDS gerufen: 526 Funktionen durchsucht, ihre eigene Definition war die
   einzige Fundstelle. [[werkzeug_ohne_aufrufer]]

   ⭐ Und sie kann auch nicht gebraucht werden, das ist der Unterschied zu
   einem Knopf, der nie angeschlossen wurde: `syncMoeglich()` haengt allein an
   Protokoll und Adresse, nicht an einer Einstellung. Es gibt in der App keinen
   Weg, den Abgleich im Betrieb abzuschalten — „der laufende Takt beginnt mit
   der Seite und endet mit ihr" (der Kommentar am Aufruf von `taktStarten()`).

   ⚠️ Sollte je ein Schalter dazukommen, gehoert sie zurueck — dann aber MIT
   dem Aufrufer, nicht wieder auf Vorrat. Eine Funktion auf Vorrat sieht bei
   jeder spaeteren Durchsicht aus wie ein vergessener Anschluss. */

/* Von aussen aufrufbar - LS.set() in js/kern.js meldet JEDE Speicherung hierher.
   Der Filter sitzt deshalb hier: die App muss nicht wissen, was abgeglichen
   wird, und ein neuer Schluessel taucht nicht versehentlich im Abgleich auf.
   ⚠️ vt_syncStempel selbst darf nie durchkommen - er wird von merkeAenderung()
   geschrieben, das waere eine Endlosschleife. Er laeuft ueber
   localStorage.setItem statt LS.set und kommt hier gar nicht erst an; der Test
   steht trotzdem, falls das jemand aendert. */
function syncGeaendert(schluessel){
  if (schluessel === STEMPEL_SCHLUESSEL) return;
  if (SYNC_SCHLUESSEL.indexOf(schluessel) < 0) return;
  merkeAenderung(schluessel);
  SYNC_OFFEN = true;
  /* ⛔ Der Lesestand faehrt mit, stoesst aber nichts an. Er aendert sich bei
     JEDEM gerollten Vers — und seit dem Mitlesen rollt die App von selbst.
     Begruendung bei der Schreibbremse weiter oben. */
  if (SYNC_STILLE_SCHLUESSEL.indexOf(schluessel) >= 0) return;
  planeAbgleich();
}

document.addEventListener('DOMContentLoaded', ()=>{
  /* Das Warnband auf der alten Adresse. Es haengt bewusst hier und nicht an
     einem eigenen Skript: sync.js ist genau das Modul, das auf der alten
     Adresse nichts tun kann - der Hinweis gehoert an dieselbe Stelle wie der
     Grund dafuer. */
  const band = document.getElementById('altAdresse');
  if (band && aufAlterAdresse()) band.hidden = false;
  const bleiben = document.getElementById('altAdresseBleiben');
  /* Nur fuer diesen Besuch weggeklickt, nicht dauerhaft: wer hier eine Sicherung
     zieht, soll das koennen - aber beim naechsten Start steht der Hinweis wieder
     da. Eine dauerhafte Abschaltung waere genau die Falle, die er verhindert. */
  if (bleiben && band) bleiben.addEventListener('click', ()=>{ band.hidden = true; });

  /* Die Abgleich-Zeile in den Einstellungen erscheint nur, wo es den Endpunkt
     gibt. Eine Zeile, die dauerhaft "nicht verfuegbar" sagt, ist schlechter als
     keine - sie sieht nach einem Defekt aus. */
  const zeile = document.getElementById('syncZeile');
  if (zeile && syncMoeglich()) zeile.hidden = false;
  /* Der laufende Takt beginnt mit der Seite und endet mit ihr. */
  taktStarten();
  zeigeStatus();
  /* Beim Start schon anzeigen, was der letzte Lauf ergeben hat — sonst stuende
     das Band erst da, wenn der erste Abgleich dieser Sitzung durch ist, und
     bei einem Geraet ohne Netz waere das nie. */
  zeigeAbgleichWarnung();

  const knopf = document.getElementById('btnAbgleich');
  if (knopf) knopf.addEventListener('click', async ()=>{
    const alt = knopf.textContent;
    knopf.disabled = true; knopf.textContent = 'Läuft …';
    await gleicheAb(false);          /* nicht still: hier will er eine Antwort */
    knopf.textContent = alt; knopf.disabled = false;
  });

  /* Beim Start einmal holen - damit ein Geraetewechsel sofort greift. */
  gleicheAb(true);
});

/* Beim Weglegen der App noch schnell sichern. `visibilitychange` ist dafuer der
   verlaessliche Weg; `beforeunload` feuert auf Android oft gar nicht. */
document.addEventListener('visibilitychange', ()=>{
  if (document.visibilityState === 'hidden'){
    clearTimeout(SYNC_GEPLANT);
    /* ⭐ Nur wenn hier wirklich etwas Ungesichertes liegt. Vorher schickte
       JEDES Wegtippen — im Netzprotokoll standen PUT-Anfragen im Dutzend. */
    if (!SYNC_OFFEN) return;
    /* ⛔⛔ Und nie, bevor dieses Gerät einmal geholt hat (23.09.2026). Hier wird
       OHNE vorheriges Holen abgelegt, und der Server ersetzt den ganzen
       Eintrag. Ein frisches Gerät, dessen erster Abruf scheiterte, legte im
       Nachbau 6 statt 32 Schlüssel ab. Begründung bei nieAbgeglichen(). Der
       nächste Start holt zuerst, führt zusammen und legt erst danach ab. */
    if (nieAbgeglichen()) return;
    /* Kein await moeglich - der Browser haelt die Seite nicht auf. sendBeacon
       waere zuverlaessiger, kann aber keine PUT-Anfrage. Der Versuch reicht:
       schlaegt er fehl, holt der naechste Start es nach. */
    /* ⛔ `SYNC_OFFEN` nur löschen, wenn wirklich geschrieben wurde. Weist die
       Bremse ab (`null`), bleibt die Änderung offen und der nächste Start holt
       sie nach — genau wie ein Fehlschlag. */
    /* ⚠️ Gemeldet, aber nicht dramatisiert: der naechste Start holt es nach,
       und beim Weglegen der App ist ein Fehlschlag der Normalfall (das Netz
       ist oft schon weg). In der Diagnosekarte steht er trotzdem — sonst ist
       „mein Tablet hat den Stand nicht" wieder eine Suche im Dunkeln. */
    schickeZumServer().then(a => { if (a !== null) SYNC_OFFEN = false; })
      .catch(e => stillerFehler('Abgleich beim Weglegen fehlgeschlagen', e));
    return;
  }

  /* ⭐⭐ UND BEIM ZURUECKKOMMEN WIRD GEHOLT (05.09.2026).
     Elias mit zwei Bildern desselben Augenblicks: „Auf meinem Tablet und Handy
     wird mir nicht die gleichen Vokabeln in den jeweiligen Boxen angezeigt …
     ich will das mein Tablet und Handy synchron sind und das immer."
     Handy 138/24/13/34/44, Tablet 166/14/23/37/13.

     ⛔ Der Abgleich war nur zur HAELFTE verdrahtet. Beim Weglegen wurde
     geschickt, beim Zurueckkommen aber nichts geholt — geholt wurde allein bei
     `DOMContentLoaded`. Auf Android bleibt eine installierte PWA tagelang
     geladen; wer zwischen Handy und Tablet wechselt, ohne die App wirklich zu
     BEENDEN, sieht auf dem zweiten Geraet weiter dessen alten Stand. Genau das
     zeigen seine beiden Bilder.

     Das ist die stille Sorte Fehler: nichts meldet sich, die Statuszeile in den
     Einstellungen steht auf „✓ abgeglichen" — sie sagt ja die Wahrheit ueber
     den letzten Abgleich, nur ist der Tage her. [[ausfall_ist_unsichtbar_gebaut]]

     ⚠️ Mit Mindestabstand, sonst loest jedes kurze Wegtippen einen Lauf aus.
     Eine Minute genuegt: die teure Haelfte (das Ablegen) findet seit heute nur
     noch statt, wenn sich wirklich etwas unterscheidet. */
  if (Date.now() - SYNC_ZULETZT < SICHTBAR_ABSTAND) return;
  SYNC_ZULETZT = Date.now();
  gleicheAb(true);
});
