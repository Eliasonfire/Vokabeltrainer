#!/usr/bin/env node
/* pruefe-abgleich.mjs — steht JEDER gespeicherte Zustand im Geräteabgleich?
 *
 * ⛔ WARUM ES DIESE DATEI GIBT (06.09.2026)
 *
 * Elias' Ziel, im Wortlaut:
 *   „ich will das handy und tablet die beiden komplett identische daten haben,
 *    immer aktuell sind und das was auf dem einen gerät passiert auch auf dem
 *    anderen sofort passiert inklusive allen funktionen und aufgaben und
 *    lösungen usw, einfach alles"
 *
 * Ein neuer `localStorage`-Schlüssel entsteht beiläufig — jemand baut eine
 * Funktion, speichert etwas, und niemand denkt an `SYNC_SCHLUESSEL`. Der
 * Ausfall ist dann unsichtbar: auf jedem Gerät steht etwas Plausibles, nur
 * eben Verschiedenes.
 *
 * ⭐ Genau so ist `vt_einzeln_frei` monatelang liegengeblieben (siehe die
 * Begründung dort in js/sync.js: „Der Schluessel verliess das Geraet in KEINER
 * Richtung"), und `vt_hifz` lief zwar mit, aber über den Blockersatz — Elias'
 * Sure az-Zalzala verschwand deshalb vom Tablet.
 *
 * Diese Prüfung ist die allgemeine Regel statt des nächsten Einzeleintrags:
 * sie meldet jeden Schlüssel, den die App schreibt und der Abgleich nicht
 * kennt. [[allgemeine_regel_statt_listeneintrag]] [[ausfall_ist_unsichtbar_gebaut]]
 *
 * ⚠️ Sie misst NICHT, ob die Zusammenführung inhaltlich richtig ist — das tut
 * test-hifz-sync.mjs an echten Fällen. Hier geht es nur um die Frage: ist der
 * Schlüssel überhaupt dabei?
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ohneKommentareUndTexte } from './js-quelltext.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..');
let fehler = 0;
const sag = (ok, text) => { if (!ok) fehler++; console.log('  ' + (ok ? 'ok  ' : '⛔  ') + text); };

/* ---------- Was der Abgleich kennt ---------- */
/* ⛔ OHNE KOMMENTARE. Vier Zusicherungen weiter unten behaupten „dieses Stueck
   steht im Quelltext" — und js/sync.js ist voller Kommentare, die genau solche
   Stuecke ZITIEREN. Eine geloeschte Schreibbremse waere unbemerkt geblieben,
   weil die Begruendung darueber sie weiterhin nennt. Nachgemessen: heute
   treffen alle vier auch kommentarfrei, sie waren also nicht falsch, sondern
   falsch ERFUELLBAR — dieselbe Lage wie in validate.js an diesem Tag.
   ⚠️ `texte: false`: SYNC_SCHLUESSEL und der Anker 'visibilitychange' sind
   String-Literale und muessen stehen bleiben. Die Laenge bleibt gleich, alle
   `indexOf`/`slice` weiter unten passen also weiter.
   [[stichworttreffer_im_kommentar]] */
const SYNC = ohneKommentareUndTexte(
  fs.readFileSync(path.join(REPO, 'js', 'sync.js'), 'utf8'), { texte: false });
const block = SYNC.match(/const SYNC_SCHLUESSEL = \[([\s\S]*?)\n\];/);
if (!block) { console.error('⛔ SYNC_SCHLUESSEL nicht gefunden — hat sync.js einen neuen Aufbau?'); process.exit(1); }
const imAbgleich = new Set([...block[1].matchAll(/['"`](vt_[A-Za-z0-9_]+)['"`]/g)].map(m => m[1]));

/* ---------- Was die App wirklich schreibt ---------- */
/* ⛔ Zwei Schlüssel gehören AUSDRÜCKLICH nicht hinein, und der Grund steht in
   js/sync.js: sie sind die Buchführung des Abgleichs selbst. Ein Stempel, der
   sich selbst abgleicht, ist eine Endlosschleife. Benannt statt still
   gefiltert — eine stille Ausnahme ist eine, die niemand mehr prüft. */
const AUSGENOMMEN = new Map([
  ['vt_syncStempel', 'die Zeitstempel des Abgleichs selbst — würde sich endlos abgleichen'],
  ['vt_quranEn',     'Zwischenspeicher der englischen Uebersetzung von api.quran.com — abgerufener Fremdtext, kein Lernstand. Er gehoert absichtlich NICHT auf andere Geraete: jedes holt sich beim Lesen selbst, was es braucht, und ein Abgleich wuerde nur Text hin- und herschieben, den die API ohnehin liefert. Verworfen wird er von selbst (QURAN_EN_MAX in js/quran.js)'],
  ['vt_syncStatus',  'der Zustand der letzten Übertragung, gilt nur für DIESES Gerät'],
  /* ⭐ Drei weitere, deren Begründung bis zum 08.09.2026 nur im
     KREISLAUFprüfer stand. Dieselbe Entscheidung, zwei Werkzeuge — und das
     zweite blieb deshalb rot, ohne dass etwas offen gewesen wäre.
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
  ['vt_einstGruppen', 'welche Einstellungsgruppe zugeklappt ist — eine Anzeigevorliebe des Geräts, an dem man gerade sitzt. Über den Abgleich getragen hieße: ein Griff am Handy baut die Ansicht am Tablet um, ohne dass dort jemand etwas getan hat'],
  ['vt_gehLog',       'Diagnose des Geh-Modus — misst auf DIESEM Gerät, ob die Sprachausgabe bei gesperrtem Bildschirm anspringt; genau diese Gerätebindung ist der Zweck'],
  /* ⭐ Die angefangene Runde (19.09.2026). Der Grund ist hier nicht „nur
     Gerätezustand", sondern schärfer: das ENDE einer Runde ist ein fehlender
     Eintrag, und ein fehlender Eintrag verliert jeden „jüngerer Stempel
     gewinnt"-Vergleich — die beendete Runde käme vom anderen Gerät zurück und
     schöbe Elias Karten unter, die er schon gemacht hat.
     [[ausfall_ist_unsichtbar_gebaut]] */
  ['vt_offeneRunde',  'die angefangene Kartenrunde dieses Geräts — Kennungen, Zeiger, Lerntag. Sie gehört dem Gerät, auf dem sie läuft; über den Abgleich getragen käme eine beendete Runde zurück, weil ihr Ende ein FEHLENDER Eintrag ist. Fortgesetzt wird sie von offeneRundeFortsetzen() in js/lernen.js, geprüft von werkzeuge/pruefe-offene-runde.mjs'],
  /* ⭐ 05.10.2026 (v653): der Merker zum einmaligen Schritt „20 nur angetippte
     Karten zurück auf neu" (neuStellenEinmalig() in js/kern.js). */
  ['vt_neuGestellt',  'sagt nur „dieses Gerät hat seinen Durchgang gehabt". Was zurückgestellt wurde, reist als Vermerk am Eintrag in vt_progress. Abgeglichen wäre der Merker falsch: functions/api/stand.js ersetzt den ganzen Stand, eine ältere App-Fassung auf dem anderen Gerät würfe ihn beim Ablegen weg — und das erste Gerät hielte den Schritt dann für nie gelaufen'],
  ['vt_geraetId',     'trennt die Zeitzweige der Geräte. Abgeglichen wäre sie auf beiden gleich und könnte nichts mehr trennen'],
  /* ⭐ Zwei Diagnoseschlüssel vom 09.09.2026. Beide sind absichtlich
     gerätegebunden — und beim zweiten wäre der Abgleich sogar widersinnig:
     der Zähler misst die Schreibvorgänge DIESES Geräts gegen ein Kontingent,
     das sich alle Geräte teilen. Übertragen würde er sich gegenseitig
     überschreiben, und jedes Gerät läse die Zahl eines anderen.
     ⛔ Und er ist der einzige Schlüssel, dessen Abgleich das kostet, was er
     misst: jedes Übertragen wäre selbst ein Schreibvorgang.
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
  ['vt_feierLog',     'Feier-Protokoll — welche Feier auf WELCHEM Bildschirm lief. Eine Messung an diesem Gerät; die Feiern eines anderen Geräts hier zu sehen wäre eine falsche Fährte'],
  ['vt_quizGefragt', 'welche Fragen das Quiz schon gestellt hat (21.12.2026), damit sie erst wiederkommen, wenn alles andere dran war — kein Lernstand; geht die Liste verloren, beginnt nur der Wechsel von vorn'],
  ['vt_hoerGefragt', 'was der Hörmodus heute schon gefragt hat (19.12.2026), damit nichts zweimal in einem Lauf kommt — gilt nur heute, kein Lernstand; ändert sich bei jeder Frage, abgeglichen wäre das je Frage ein Schreibvorgang'],
  ['vt_syncPuts',     'Tageszähler der KV-Schreibvorgänge dieses Geräts. Abgeglichen würde er sich gegenseitig überschreiben — und jedes Übertragen wäre selbst ein Schreibvorgang, also genau das, was er begrenzen soll'],
  /* ⭐ 23.09.2026 (v575), eingetragen im selben Zug wie gebaut. */
  ['vt_arabischOhneListe', 'seine Antwort auf „Arabisch testen": ob die Sprachausgabe DIESES Geräts ohne gemeldete Stimme arabisch klingt. Abgeglichen hieße ein Ja am Handy, dass das Tablet ungeprüft spricht — auf dem einen kann Arabisch klingen und auf dem anderen nicht. Begründung in js/sprachausgabe.js'],
  /* ⛔ 20.09.2026, NACHGETRAGEN: seit v542 (03:00) im Quelltext, hier erst mit
     v545 eingetragen — dieser Prüfer war drei Auslieferungen lang rot, und ich
     habe es nicht gesehen, weil alle-pruefer.mjs mit Exit 0 nur meldet, dass
     alle GELAUFEN sind. */
]);

/* ⛔ Alle drei Zitierweisen UND Ziffern (09.09.2026). Bis dahin fand diese
   Zeile nur `'vt_x'` — ein `"vt_x"` oder `vt_hifz2` war unsichtbar, und ein
   Schluessel, den das Werkzeug nicht sieht, kann auch nicht fehlen. Aufgefallen
   an einem Stoertest in pruefe-sicherung.mjs, das dieselbe Erhebung machte;
   pruefe-kreislaeufe.mjs war schon breiter. Drei Werkzeuge, eine Frage — jetzt
   auch dieselbe Antwort. [[entscheidung_gilt_fuer_das_zweite_werkzeug]]
   [[gruener_pruefer_beweist_nur_geprueftes]] */
const gefunden = new Map();          /* schlüssel -> datei */
for (const datei of fs.readdirSync(path.join(REPO, 'js'))) {
  if (!datei.endsWith('.js')) continue;
  const text = fs.readFileSync(path.join(REPO, 'js', datei), 'utf8');
  for (const m of text.matchAll(/['"`](vt_[A-Za-z0-9_]+)['"`]/g))
    if (!gefunden.has(m[1])) gefunden.set(m[1], 'js/' + datei);
}

/* ---------- ⛔ Der blinde Fleck dieser Erhebung (09.09.2026) ----------

   Die Sammlung oben sucht `vt_*` als ZEICHENKETTE. Das trägt genau so lange,
   wie jeder Schlüssel irgendwo einmal am Stück dasteht — auch wenn er über
   eine Konstante benutzt wird (`const FEIER_LOG_KEY = 'vt_feierLog'`, gemessen:
   17 der 37 Schlüssel laufen so).

   ⛔ Es trägt NICHT mehr, sobald ein Schlüssel aus Teilen gebaut wird
   (`'vt_' + name`, `` `vt_${name}` ``). Der stünde dann nirgends am Stück, die
   Erhebung sähe ihn nicht, und er fehlte still im Geräteabgleich — also genau
   der Ausfall, gegen den diese Datei geschrieben wurde. Dieselbe Lücke wie bei
   den zusammengesetzten CSS-Klassen in klassen-ohne-fundstelle.mjs.
   [[funktion_als_referenz_sieht_tot_aus]] [[gruener_pruefer_beweist_nur_geprueftes]]

   ⭐ Heute gemessen: **null** solche Stellen. Deshalb kein Aufwand, sie zu
   erkennen — nur die Bedingung, unter der die Erhebung gilt, wird bewacht.
   Kommt eine dazu, sagt diese Zeile es, statt dass die Sammlung stillschweigend
   unvollständig wird. */
{
  const gebaut = [];
  for (const datei of fs.readdirSync(path.join(REPO, 'js'))){
    if (!datei.endsWith('.js')) continue;
    const text = ohneKommentareUndTexte(
      fs.readFileSync(path.join(REPO, 'js', datei), 'utf8'), { texte: false });
    for (const m of text.matchAll(/['"`]vt_[A-Za-z0-9_]*['"`]\s*\+|`vt_[A-Za-z0-9_]*\$\{/g))
      gebaut.push('js/' + datei + ': ' + m[0].replace(/\s+/g, ' '));
  }
  sag(!gebaut.length, gebaut.length
    ? gebaut.length + ' Schlüssel wird/werden aus Teilen gebaut — die Erhebung unten sieht ihn/sie NICHT: '
      + gebaut.slice(0, 4).join(' · ')
    : 'Kein Schlüssel wird aus Teilen gebaut — die Erhebung unten kann vollständig sein.');
}

console.log('=== Schlüssel im Geräteabgleich ===\n');
console.log('  Die App schreibt ' + gefunden.size + ' Schlüssel, der Abgleich kennt ' + imAbgleich.size + '.');

const fehlend = [...gefunden].filter(([k]) => !imAbgleich.has(k) && !AUSGENOMMEN.has(k));
sag(!fehlend.length, fehlend.length
  ? fehlend.length + ' Schlüssel stehen NICHT im Abgleich: '
    + fehlend.map(([k, f]) => k + ' (' + f + ')').join(', ')
  : 'Jeder Schlüssel der App steht im Abgleich oder ist benannt ausgenommen.');
for (const [k, grund] of AUSGENOMMEN)
  console.log('     (' + k + ': ' + grund + ')');

/* Und die Gegenrichtung: ein Schlüssel im Abgleich, den niemand mehr schreibt,
   ist eine Leiche — sie kostet bei jeder Übertragung Platz und lässt vermuten,
   die Funktion gäbe es noch. */
const verwaist = [...imAbgleich].filter(k => !gefunden.has(k));
sag(!verwaist.length, verwaist.length
  ? verwaist.length + ' Schlüssel stehen im Abgleich, werden aber nirgends geschrieben: ' + verwaist.join(', ')
  : 'Kein verwaister Schlüssel im Abgleich.');

/* ---------- Wird das Geholte auch angezeigt? ---------- */
/* ⛔ Der zweite Weg, auf dem Elias' Hifz-Stand verschwand: der Abgleich holte
   ihn, aber die laufende Seite arbeitete mit ihrer Modulvariablen weiter und
   schrieb sie beim nächsten Speichern zurück. Wer eine Variable im Speicher
   hält, MUSS sie in ladeStandNeu() nachlesen. */
console.log('');
console.log('=== Wird das Geholte in die laufende Seite übernommen? ===\n');
const KERN = fs.readFileSync(path.join(REPO, 'js', 'kern.js'), 'utf8');
const laden = (KERN.match(/function ladeStandNeu\(\)\{[\s\S]*?\n\}/) || [''])[0];
const QURAN = fs.readFileSync(path.join(REPO, 'js', 'quran.js'), 'utf8');
const quranLaden = (QURAN.match(/function ladeQuranStandNeu\(\)\{[\s\S]*?\n\}/) || [''])[0];
const zusammen = laden + quranLaden;

const PFLICHT = [
  ['PROGRESS',       /PROGRESS = /],
  ['SETTINGS',       /SETTINGS, frisch|Object\.assign\(SETTINGS/],
  ['BEKANNT',        /BEKANNT = /],
  ['PERSONAL_VOCAB', /PERSONAL_VOCAB = /],
  ['CUSTOM_CATS',    /CUSTOM_CATS = /],
  ['HIFZ',           /HIFZ = /],
  ['HIFZ_VERSE',     /HIFZ_VERSE = /],
  ['QURAN_FAV',      /QURAN_FAV = /],
  ['UEBUNG_STAND',   /UEBUNG_STAND = /],
];
for (const [name, muster] of PFLICHT)
  sag(muster.test(zusammen), name + ' wird nach einem Abgleich neu eingelesen');

/* ---------- Zeigt der Bildschirm das Geholte auch an? ---------- */
/* ⛔ ladeStandNeu() ruft die Zeichenfunktionen ueber `typeof x === 'function'`.
   Das ist richtig — die Module werden einzeln geladen. Es verschluckt aber
   auch einen TIPPFEHLER: ein Aufruf auf einen Namen, den es nicht gibt, tut
   still gar nichts. Beim Bau am 06.09.2026 genau passiert: `renderWurzelBaum`
   und `CARD_ANSWERED` waren geraten, js/wurzel.js hat gar keine solche
   Funktion. [[werkzeug_ohne_aufrufer]] [[pruefung_fragt_einen_stellvertreter_ab]] */
console.log('');
console.log('=== Gibt es jede Funktion, die ladeStandNeu() aufruft? ===');
const alleJs = fs.readdirSync(path.join(REPO, 'js'))
  .filter(f => f.endsWith('.js'))
  .map(f => fs.readFileSync(path.join(REPO, 'js', f), 'utf8')).join(String.fromCharCode(10));
const gerufen = [...laden.matchAll(/typeof (\w+) === 'function'/g)].map(m => m[1]);
const tot = gerufen.filter(n => !alleJs.includes('function ' + n + '('));
console.log('  ' + gerufen.length + ' Funktionen gerufen: ' + gerufen.join(', '));
/* ⛔ 10.11.2026: Dieselbe Falle wie beim Abholtakt unten. Findet das Muster
   ladeStandNeu() nicht, sind null Funktionen gerufen, `tot` ist leer — und die
   Zeile waere gruen, ohne etwas geprueft zu haben. */
sag(gerufen.length > 0 && !tot.length, !gerufen.length
  ? 'ladeStandNeu() nicht gefunden oder ruft keine Zeichenfunktion — nichts geprüft'
  : tot.length
  ? tot.length + ' davon gibt es NICHT: ' + tot.join(', ')
  : 'Jede gerufene Zeichenfunktion existiert.');

/* ---------- Wie schnell kommt es an? ---------- */
/* ⛔ Elias' Ziel heisst „sofort". Erreichbar ist das mit KV nicht (kein Push),
   ABER sein Normalfall — Handy weglegen, Tablet nehmen — ist es praktisch:
   beim Verstecken wird SOFORT geschickt, beim Sichtbarwerden SOFORT geholt.
   Die Sekundenwerte greifen nur, wenn beide Geraete gleichzeitig offen sind.

   Diese Pruefung haelt genau das fest. Wer eine der drei Zahlen erhoeht oder
   den Sofort-Pfad entfernt, macht das Ziel kaputt — und zwar unsichtbar, weil
   nichts fehlt, sondern nur alles langsamer wird. */
console.log('');
console.log('=== Wie schnell kommt eine Aenderung an? ===');
const zahl = (name, muster) => {
  const m = SYNC.match(muster);
  return m ? Number(m[1]) * (m[2] ? Number(m[2]) : 1) : null;
};
/* ⛔ 10.11.2026: Hier stand `SYNC_TAKT = …`. Seit dem Umbau auf zwei Takte
   heisst die Konstante SYNC_TAKT_AKTIV (dazu SYNC_TAKT_RUHE). Das Muster traf
   nichts, `holen` war null — und `null <= 15000` ist in JavaScript `true`. Der
   Abholtakt war also gruen, ohne gemessen zu sein. Aufgefallen beim Uebernehmen
   in die Russisch-Kopie. Gemessen wird der AKTIVE Takt: er traegt „sofort auf
   dem anderen Geraet", der Ruhetakt laeuft nur, solange niemand etwas tut.
   Deshalb jetzt: eine nicht gefundene Zahl ist ein Befund, kein Gruen.
   [[gruener_pruefer_beweist_nur_geprueftes]] */
const senden  = zahl('senden',  /SYNC_WARTEZEIT = (\d+) \* (\d+)/);
const holen   = zahl('holen',   /SYNC_TAKT_AKTIV = (\d+) \* (\d+)/);
const zurueck = zahl('zurueck', /SICHTBAR_ABSTAND = (\d+) \* (\d+)/);
const sek = w => w === null ? 'NICHT GEFUNDEN' : (w / 1000) + ' s';
console.log('  senden nach einer Aenderung: ' + sek(senden)
  + ' | laufender Abholtakt: ' + sek(holen)
  + ' | Sperre beim Zurueckkommen: ' + sek(zurueck));
const frist = (wert, grenze, konstante, text) => sag(wert !== null && wert <= grenze,
  wert === null ? konstante + ' nicht in js/sync.js gefunden — UNGEMESSEN: ' + text : text);
frist(senden,  10000, 'SYNC_WARTEZEIT',   'gesendet wird spaetestens nach 10 s');
frist(holen,   15000, 'SYNC_TAKT_AKTIV',  'geholt wird spaetestens alle 15 s, solange die App offen ist');
frist(zurueck,  5000, 'SICHTBAR_ABSTAND', 'beim Zurueckkommen wird fast ohne Sperre geholt');

/* Der Sofort-Pfad: beim Weglegen schicken, ohne auf den Takt zu warten. */
const versteckt = SYNC.slice(SYNC.indexOf(String.fromCharCode(39) + 'visibilitychange'));
/* ⚠️ Das Fenster war 400 Zeichen und riss am 09.09.2026, als zwischen die
   beiden Marken eine Begründung geschrieben wurde. Ein Abstandsmaß in
   ZEICHEN misst die Länge der Kommentare, nicht die Nähe der Anweisungen —
   deshalb großzügig, die Marken tragen die Aussage.
   [[pruefung_fragt_einen_stellvertreter_ab]] */
sag(/if \(!SYNC_OFFEN\) return;[\s\S]{0,1200}schickeZumServer\(/.test(versteckt),
    'beim Weglegen wird SOFORT geschickt (nicht erst nach der Sammelfrist)');
/* ⛔ Und seit dem 09.09.2026 gilt eine zweite Zusicherung an derselben Stelle:
   Die Bremse darf den Versuch abweisen (`null`), und dann muss `SYNC_OFFEN`
   STEHEN BLEIBEN. Andernfalls hielte die App eine Änderung für gesichert, die
   nie abging — die schlimmste der drei möglichen Ausgänge, weil sie sich nie
   von selbst meldet. [[erfolgsmeldung_ohne_wirkung]] */
sag(/schickeZumServer\(\)\.then\(\s*a\s*=>\s*\{\s*if \(a !== null\) SYNC_OFFEN = false/.test(versteckt),
    'eine abgewiesene Übertragung gilt NICHT als gesichert');
/* Und die Bremse sitzt an der Stelle, durch die alle drei Wege müssen. */
sag(/async function schickeZumServer\(absicht\)\{[\s\S]{0,1600}if \(absicht !== .knopf. && !syncDarfSchreiben\(\)\) return null;/.test(SYNC),
    'die Schreibbremse sitzt in schickeZumServer(), nicht bei einem Aufrufer');
sag(/gleicheAb\(false\)/.test(SYNC) && /still \? undefined : .knopf./.test(SYNC),
    '„Jetzt abgleichen" überholt die Bremse (sonst täte der Knopf nichts)');
/* ⚠️ Der Handler prueft `document.visibilityState === 'hidden'`, nicht
   `document.hidden` — mein erstes Muster suchte das Falsche und meldete einen
   Mangel, den es nicht gab. Gepruefte Bedingung statt gerater Schreibweise.
   [[testfehler_kann_echten_mangel_zeigen]] */
sag(/visibilityState/.test(versteckt) && /gleicheAb\(true\)/.test(versteckt),
    '… und beim Zurueckkommen sofort geholt');

/* ---------- Die eine Ausnahme: die Quran-Ansicht (10.09.2026) ---------- */
/* ⛔ WARUM DIESER ABSCHNITT DIE WICHTIGSTE ZEILE DIESER DATEI IST
 *
 * Alles darüber bewacht dieselbe Richtung: kein Schlüssel darf FEHLEN. Hier
 * steht die Gegenrichtung — ein Feld, das ausdrücklich NICHT mitfahren soll:
 *
 *   „ich hatte gesagt alles soll zwischen handy und tablet synchron sein, aber
 *    die koran einstellungen sollen getrennt sein. weil auf tablet hab ich viel
 *    größeres bildschirm und dann mache ich die arabische größe größer und
 *    jetzt auf handy ist es viel zu groß."
 *
 * ⭐ Eine Ausnahme ist das, was bei der nächsten Vereinfachung als „unnötig"
 * wegfällt — sie sieht ja aus wie ein vergessener Sonderfall, und der Abgleich
 * läuft danach scheinbar sauberer. Deshalb wird hier nicht nur die Technik
 * geprüft, sondern SEIN SATZ: steht die Begründung nicht mehr im Quelltext,
 * ist die Regel bereits verwaist, auch wenn sie technisch noch greift.
 * [[wirkung_an_der_quelle_stilllegen]] [[regel_gilt_nur_mit_begruendung]]
 *
 * ⚠️ Der Wortlaut wird am ROHEN Quelltext gesucht, nicht an `SYNC`: er steht in
 * einem Kommentar, und `SYNC` ist genau davon befreit. Hier ist das kein
 * Fehler, sondern der Zweck — die Zusicherungen darunter dagegen laufen weiter
 * über `SYNC`. [[stichworttreffer_im_kommentar]] */
console.log('');
console.log('=== Bleibt die Quran-Ansicht auf ihrem Gerät? ===');
const SYNC_ROH = fs.readFileSync(path.join(REPO, 'js', 'sync.js'), 'utf8');
sag(/die koran einstellungen sollen getrennt sein/.test(SYNC_ROH),
    'Elias’ Begründung steht im Wortlaut in js/sync.js');
/* ⚠️ ZWEI Zusicherungen, weil jede nur an ihrer eigenen Quelle gilt — und der
   erste Anlauf prüfte beide an der falschen. `ohneKommentareUndTexte` leert
   auch REGEX-Literale (längentreu): dort steht `/      /`, das Muster `^quran`
   ist im kommentarfreien Text also gar nicht mehr da. Umgekehrt beweist erst
   der kommentarfreie Text, dass die Zeile ECHTER CODE ist und nicht eine
   Erwähnung in einem der langen Kommentare darüber.
   [[stichworttreffer_im_kommentar]] [[zeichen_sind_nicht_bytes]] */
sag(/const GERAET_EIGENE_EINSTELLUNG = \//.test(SYNC),
    'die Ausnahme ist eine echte Anweisung, nicht nur ein Kommentar');
sag((SYNC_ROH.match(/const GERAET_EIGENE_EINSTELLUNG = \/\^quran\/;/g) || []).length === 1,
    'sie greift am Präfix `quran`, nicht an einer Liste einzelner Felder');

/* Alle vier Stellen einzeln. Drei hätten gereicht, damit auf dem anderen Gerät
   nichts ankommt — die vierte (das Hochladen) entscheidet, ob der Wert
   überhaupt das Gerät verlässt. Genau so eine halbe Reparatur war der Fall
   „zweiter Fix deckt den ersten zu". [[zweiter_fix_deckt_ersten_zu]] */
const zusammenfuehren = (SYNC.match(/function fuehreEinstellungenZusammen\([\s\S]*?\n\}/) || [''])[0];
const nutzlast        = (SYNC.match(/function baueNutzlast\(\)\{[\s\S]*?\n\}/) || [''])[0];
sag(/GERAET_EIGENE_EINSTELLUNG\.test\(/.test(zusammenfuehren),
    'beim Zusammenführen wird der fremde Wert übersprungen');
sag(/k === 'vt_settingsFeld'[\s\S]{0,800}GERAET_EIGENE_EINSTELLUNG\.test\(/.test(SYNC),
    '… und der fremde Stempel ebenfalls');
sag(/ohneGeraetEinstellungen\(/.test(nutzlast),
    'die Felder werden gar nicht erst hochgeladen');
/* ⚠️ 600 statt der zuerst geschätzten 300: gemessen liegen 391 Zeichen
   dazwischen, weil der Stripper die Begründung LÄNGENTREU leert statt sie zu
   entfernen. Ein Abstandsmaß in Zeichen misst hier die Länge der Kommentare,
   nicht die Nähe der Anweisungen. [[pruefung_fragt_einen_stellvertreter_ab]] */
sag(/if \(hierRoh == null\)\{[\s\S]{0,600}ohneGeraetEinstellungen\(/.test(SYNC),
    'auch der allererste Abgleich eines neuen Geräts erbt sie nicht');

/* ⛔ HIER STAND eine Probe, die verlangte, dass die Ansichtstafel den Satz
   „Diese Ansicht gilt nur auf diesem Gerät …" zeigt. Die Begründung dafür
   („eine stille Sonderregel sieht für Elias aus wie ein kaputter Abgleich")
   war MEINE. Elias am 20.09.2026, 03:19, mit Bild, beide Hinweise rot
   umrandet: „die zwei texte können weg". Sein Satz gilt, die Probe ist weg —
   dass der Text NICHT mehr dasteht, bewacht pruefe-spieler-leiste.mjs.
   Die vier Proben darüber (die Regel selbst) bleiben unverändert. */

/* ---------- Störtest ---------- */
console.log('');
const probe = 'vt_gibtesnicht';
sag(!imAbgleich.has(probe), 'Störtest: ein erfundener Schlüssel gilt als fehlend');
sag(!/vt_gibtesnicht/.test(zusammen), 'Störtest: eine erfundene Variable gilt als nicht nachgelesen');
sag(!alleJs.includes('function rendergibtesnicht('),
    'Störtest: eine erfundene Zeichenfunktion gilt als nicht vorhanden');
/* ⚠️ Nur Aussagen ÜBER DAS WERKZEUG. Ein „die Ausnahme greift" gehörte hier
   nicht hin — dann meldete ein echter Mangel oben den Störtest als kaputt und
   der Rückgabewert benennte die falsche Ursache. Dreimal passiert. */
sag(!/GERAETGIBTESNICHT\.test\(/.test(zusammenfuehren),
    'Störtest: eine erfundene Ausnahme gilt als nicht angewandt');
/* Der Störtest zum Hinweistext ist mit der Probe gegangen (20.09.2026). */

console.log('');
if (fehler) { console.log('⛔ ' + fehler + ' Befund(e).'); process.exit(1); }
console.log('✅ Jeder gespeicherte Zustand steht im Abgleich und wird danach neu eingelesen.');
process.exit(0);
