/* pruefe-kreislaeufe.mjs -- was ist gebaut, aber nicht angeschlossen?
 *
 *   node werkzeuge/pruefe-kreislaeufe.mjs
 *
 * WARUM ES DAS GIBT (24.08.2026)
 * ==============================
 * Elias: „gibt es das vielleicht auch noch an anderen stellen die wir so in
 * der art haben? das waere nicht gut vorallem wenn wir es nicht bemerken."
 *
 * Anlass war `werkzeuge/vorschlaege-holen.mjs`: gebaut am 19.08.2026, tut
 * genau das Richtige — und niemand ruft es auf. Er tippt in der App auf
 * „Taugt nicht", der Stand wandert in den Abgleich, und dort bleibt er liegen.
 *
 * ⛔ DIESE FEHLERART MELDET SICH NIE VON SELBST. Alles sieht richtig aus: die
 * App speichert, der Abgleich synchronisiert, kein Werkzeug stuerzt ab. Es
 * passiert nur nichts. Genau deshalb braucht es eine Pruefung, die nicht nach
 * Fehlern sucht, sondern nach FEHLENDEN VERBINDUNGEN.
 *
 * Zwei Fragen, die sonst niemand stellt:
 *   1. Welchen Speicher der App wertet niemand aus?
 *   2. Welche erzeugte Datei ist aelter als ihre Quelle?
 *
 * ⚠️ Die dritte — „welches Werkzeug ruft niemand auf?" — stellt
 * `Automation/pruefe-freigaben.mjs` seit dem 18.08.2026 und fuehrt dafuer eine
 * eigene VON_HAND-Liste. Sie steht hier bewusst NICHT noch einmal: zwei Listen
 * ueber dieselbe Frage laufen auseinander, und die vergessene macht die andere
 * zur Luegnerin. [[dieselbe_frage_zwei_antworten]]
 *
 * ⚠️ JEDE AUSNAHME BRAUCHT IHREN GRUND. Eine Ausnahmeliste ohne Begruendung
 * wird zur Muellhalde: irgendwann steht alles darin und die Pruefung ist
 * gruen, ohne etwas zu pruefen. Deshalb ist der Grund hier Pflichtfeld —
 * wer etwas eintraegt, ohne ihn zu nennen, faellt selbst auf.
 * [[pruefwerkzeug_mit_eingebauter_antwort]]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(HIER, '..');
const AUTO = path.join(REPO, '..', 'Automation');

const lies = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

/* ---------------------------------------------------------------- Ausnahmen
   Werkzeuge, die BEWUSST keinen Aufrufer haben. Jeder Eintrag nennt, warum. */

/* Speicher der App, die von aussen NICHT ausgewertet werden muessen. */
const SPEICHER_AUSNAHMEN = {
  'vt_settings':      'Einstellungen — die App liest sie selbst',
  'vt_settingsFeld':  'Zeitstempel je Feld, nur fuer den Abgleich',
  'vt_syncStatus':    'Zustand des letzten Abgleichs, reine Anzeige',
  'vt_syncStempel':   'Zeitstempel des Abgleichs',
  'vt_geloescht':     'Grabsteine fuer den Abgleich',
  'vt_feiern':        'welche Meilensteine schon gefeiert wurden',
  'vt_hoerTag':       'Tageszaehler des Hoermodus',
  'vt_quizTag':       'heute fertige Quiz (21.12.2026) — wie vt_hoerTag ein reiner App-Zustand',
  'vt_satzTag':       'Tageszaehler des Satzmodus (07.09.2026) — wie vt_hoerTag ein reiner App-Zustand',
  'vt_lautStand':     'welche Karte wann zuletzt „laut sagen“ trug — die Auswahl trifft die App beim Rundenaufbau',
  'vt_lautRunde':     'die laufende Rundennummer dazu; sie hat ausserhalb der App keine Bedeutung',
  'vt_offeneRunde':   'die angefangene Kartenrunde (19.09.2026) — Kennungen, Zeiger und Lerntag, damit das Schliessen der App die offene Karte nicht mehr verschluckt. Sie wird sehr wohl ausgewertet, nur nicht von einem Werkzeug: offeneRundeFortsetzen() baut sie beim Tippen auf „Jetzt lernen" wieder auf und offeneRundeStand() speist den Hinweis auf der Startseite (beide js/lernen.js). ⛔ Absichtlich NICHT im Abgleich: eine Runde gehoert dem Geraet, auf dem sie laeuft, und ihr Ende ist ein FEHLENDER Eintrag — der verliert jeden „juengerer Stempel gewinnt"-Vergleich und kaeme zurueck. Geprueft von werkzeuge/pruefe-offene-runde.mjs',
  'vt_lesestand':     'wo er im Leser stehengeblieben ist',
  'vt_quranFav':      'seine Lesezeichen im Quran',
  'vt_customCats':    'eigene Kategorien, reine Ansichtssache',
  'vt_einstGruppen':  'welche Einstellungsgruppe zugeklappt ist (08.09.2026) — eine Anzeigevorliebe des Geraets, an dem man gerade sitzt',
  'vt_bekannt':       'seine „kenne ich schon"-Auswahl — wirkt ueber istBekannt() in der App',
  'vt_streak':        'Serie; der Kalender darunter wertet sie aus',
  'vt_uebungstage':   'Uebungskalender, seit 21.08.2026 — die App zeichnet ihn selbst',
  'vt_vorschlagNr':   'welcher Vorschlag gerade gilt; die ABLEHNUNGEN stehen in vt_vorschlagWeg',
  'vt_einzeln_frei':  'einzeln freigeschaltete Woerter — nur in seinem Speicher, absichtlich',
  'vt_hifzVerse':     'seit 24.08.2026 ueber data/auswendig.json ausgewertet',
  'vt_hifz':          'seit 24.08.2026 ueber data/auswendig.json ausgewertet',
  'vt_notizen':       'seine eigenen Notizen zum Wort — seit 24.08.2026 in eigene-woerter.json unter `eigeneNotizen`',
  /* ⛔⛔ Die zwei Schluessel der stillen Zeitmessung (08.09.2026). Sie stehen
     hier NICHT, weil die Auswertung vergessen wurde, sondern weil Elias
     ausdruecklich verlangt hat, dass die Zahl NICHT in der Oberflaeche
     erscheint: „am besten mir nicht sagen aber wenn ich es bei dir wissen
     will".

     ⭐ Der Abrufweg ist deshalb `zeitBericht()` in der laufenden App — von mir
     im Browser-Pane aufgerufen, genau wie `bekannteVokabeln()`. Ein Werkzeug
     hier koennte es gar nicht: die Daten entstehen beim Ueben und liegen in
     seinem localStorage; kein Werkzeug in diesem Ordner greift auf /api/stand
     zu (gemessen am 08.09.2026). Dieselbe Lage wie bei vt_uebungStand und
     vt_regelStand eine Zeile darunter. */
  /* ⚠️ `vt_geraetId` stand hier beim Nachtragen kurz ZWEIMAL — ein Objekt
     nimmt das klaglos an, der letzte Eintrag gewinnt, und die verwaiste Zeile
     haette fuer immer wie eine gueltige Begruendung ausgesehen. Sofort wieder
     entfernt. [[zweiter_aufruf_ueberschreibt_still]] */
  'vt_gehLog':        'Diagnose des Geh-Modus (08.09.2026) — misst BEIM NUTZER, ob die Sprachausgabe bei gesperrtem Bildschirm anspringt; abgerufen mit gehProtokoll() im Browser-Pane UND seit dem 09.09.2026 in der Diagnosekarte (Einstellungen → Daten & App), weil auf dem Handy niemand eine Konsole oeffnet',
  /* ⭐ Diese beiden werden sehr wohl ausgewertet — nur nicht von einem Werkzeug
     HIER, und das ist ihr ganzer Zweck. Sie entstehen auf SEINEM Geraet und
     sollen dort ablesbar sein, ohne Konsole und ohne Kabel: die Diagnosekarte
     gibt sie als Text aus, den er abfotografieren kann. Ein Werkzeug in diesem
     Ordner koennte sie gar nicht lesen — kein Werkzeug greift auf /api/stand
     zu, und in KV stehen sie ohnehin nicht. [[diagnose_statt_raten]] */
  'vt_feierLog':      'Feier-Protokoll (09.09.2026) — welche Feier wann und auf WELCHEM Bildschirm lief. Der Anlass: „konfeti kam erst bei startseite"; die Frage nach dem Bildschirm trennt „Ausloeser sitzt falsch" von „Effekt war unsichtbar". Ausgewertet in der Diagnosekarte und mit feierProtokoll()',
  'vt_syncPuts':      'Tageszaehler der KV-Schreibvorgaenge (08.09.2026) — die Messung, mit der das Cloudflare-Kontingent ueberhaupt beobachtbar wurde. Ausgewertet in der Diagnosekarte und mit syncPutStand(); ein Werkzeug hier saehe nur den eigenen Rechner, gebraucht wird die Zahl von SEINEN Geraeten',
  'vt_zeit':          'stille Zeitmessung (08.09.2026) — absichtlich nicht in der Oberflaeche; abgerufen mit zeitBericht() im Browser-Pane',
  'vt_quranEn':       'Zwischenspeicher der englischen Uebersetzung von api.quran.com — abgerufener Fremdtext, kein Lernstand. Er gehoert absichtlich NICHT auf andere Geraete: jedes holt sich beim Lesen selbst, was es braucht, und ein Abgleich wuerde nur Text hin- und herschieben, den die API ohnehin liefert. Verworfen wird er von selbst (QURAN_EN_MAX in js/quran.js)',
  'vt_wortQuote':     'Q3, Trefferquote je Wort (08.09.2026) — absichtlich NICHT angezeigt, genau darin liegt ihr Wert; ausgewertet mit wortQuoteBericht() im Browser-Pane, das die Interferenzfrage beantwortet (Woerter mit Wurzelgeschwistern gegen Einzelgaenger)',
  /* ---- Die drei Schluessel aus der Nacht der Ringe (15.09.2026) ----

     ⛔⛔ Sie standen hier NICHT, und das war kein Streit ueber Zustaendigkeit,
     sondern schlicht vergessen: gebaut in der Nacht, eingetragen erst, als
     dieser Pruefer sie meldete. Genau die Regel aus Vokabeltrainer\\CLAUDE.md
     — neue Funktion = Pflegeplan im selben Zug — und sie wurde verfehlt,
     obwohl sie seit dem 11.09. dasteht. [[werkzeug_ohne_aufrufer]] */
  'vt_wurzelTag':     'Tageszaehler des Wurzelmodus (15.09.2026) — wie vt_satzTag und vt_hoerTag ein reiner App-Zustand: er zaehlt, was heute im Wurzelmodus lief, und wird vom Ring im Kopf der Seite selbst gelesen (wzRingZeichnen in js/wurzel.js). ⚠️ Der Wurzelmodus hat auf Elias\' Wunsch noch KEINEN Ring auf dem Startbildschirm („mach im wurzelmodus selbst einen ring aber noch nicht in der heute ansicht bzw startbildschirm") — sobald er dazukommt, liest ihn auch renderTagesringe()',
  'vt_suraGelesen':   'welche Sure wann zuletzt gelesen wurde (15.09.2026) — er wird sehr wohl ausgewertet, nur nicht von einem Werkzeug: wdhVorrat() und wdhHeute() in js/quran.js bauen daraus die Wiederholungsrunde, und zwei der Quran-Ringe auf dem Startbildschirm zeigen sein Ergebnis. Gefuellt wird er vom Lesebeobachter, wenn der LETZTE Vers sichtbar war',
  'vt_suraGelesenZeit': 'wann der Haken je Sure zuletzt ANGEFASST wurde (17.09.2026) — reine Entscheidungshilfe fuer den Geraeteabgleich, wie vt_settingsFeld fuer die Einstellungen. Ausgewertet wird er im Zweig fuer vt_suraGelesen in js/sync.js: seit Elias den Haken zuruecknehmen kann („damit es nicht mehr als gelesen gilt"), gewinnt je Sure der SPAETERE Handgriff und nicht mehr das juengere Datum — sonst holte der Abgleich jede Ruecknahme wieder zurueck. Geprueft von test-sync.mjs',
  /* ⭐⭐ Der einzige der drei, fuer den eine Ausnahme NICHT gereicht haette.
     Elias hat die Messung ausdruecklich bestellt: „du sollst messen wie oft
     ich täglich meinen soll pro tag erfülle und wie viel davon ausgefüllt ist
     täglich aber nicht mir sagen in app sondern nur messen." Wer nur sammelt
     und nie nachsieht, hat den Auftrag zur Haelfte erfuellt — und zwar der
     Haelfte, die man nicht sieht. Deshalb gibt es jetzt den Bericht.
     [[zwischenstand_wird_nicht_mitgebaut]] */
  'vt_zielverlauf':   'der stille Zielverlauf (15.09.2026) — je Tag und Bereich [stand, ziel], 120 Tage. Absichtlich NICHT in der Oberflaeche, genau das war Elias\' Vorgabe; ausgewertet mit zielverlaufBericht() im Browser-Pane, das je Bereich zeigt, an wie vielen Tagen das Ziel erfuellt war und wie weit der Ring im Schnitt kam. Dieselbe Lage wie vt_zeit und vt_wortQuote: die Daten entstehen beim Ueben und liegen in seinem localStorage, ein Werkzeug hier koennte sie gar nicht lesen',
  'vt_geraetId':      'trennt die Zeitzweige der Geraete; wird bewusst NICHT abgeglichen und hat ausserhalb der App keine Bedeutung',
  /* ⛔ Kein Werkzeug kann ihn lesen, und das ist kein Versaeumnis: er entsteht
     beim UEBEN und liegt nur in Elias' localStorage. Dasselbe gilt fuer
     vt_regelStand, das aus demselben Grund nie hier stand. Ausgewertet wird er
     in der App selbst — renderUebungStand() in js/statistik.js zeigt je
     Uebungsart, wie oft sie dran war und wie gut sie sass. Ein Werkzeug hier
     koennte nur behaupten, was es nicht weiss. [[daten_ohne_zugang]] */
  'vt_uebungStand':   'Fortschritt je Uebungsmodus — liegt nur auf seinem Geraet, die App zeigt ihn unter „Wie gut sitzen die Übungsarten?"',
  /* ⛔⛔ BERICHTIGT 11.09.2026, abends — gemessen, nicht gefolgert.
     Hier stand zu vt_regeln: „Ein Werkzeug HIER koennte den Stand gar nicht
     lesen (er liegt in seinem localStorage und in KV)". Das war falsch, und
     dieselbe Begruendung steht oben bei vt_zeit und vt_uebungStand. Der
     abgeglichene Stand im KV (`stand:<mail>`) enthielt an diesem Abend 28
     Schluessel, darunter vt_uebungStand, vt_regelStand und vt_zeit — lesbar mit
     `wrangler kv key get`, wie es werkzeuge/vorschlaege-holen.mjs seit dem
     19.08.2026 tut. Fuer JEDEN Schluessel in SYNC_SCHLUESSEL (js/sync.js) gilt
     also: ein Werkzeug KANN ihn lesen. Wo oben „kein Werkzeug kann ihn lesen"
     als Grund steht, traegt nur der andere Teil — „die App zeigt ihn selbst".
     Nicht im KV und damit wirklich nur beim Nutzer: vt_gehLog, vt_feierLog,
     vt_syncPuts, vt_geraetId.
     vt_regeln steht deshalb nicht mehr in dieser Liste: seit dem 11.09.2026
     liest werkzeuge/regeln-holen.mjs ihn in der Wartung (Schritt 1d) — auf
     Elias' Frage, ob die Routinen die Regelsammlung kennen muessen. Der
     Rueckweg seiner Fassungen nach grammar-data.js bleibt seine Entscheidung.
     [[zusicherung_im_kommentar_ist_keine_pruefung]] */
};

/* Erzeugte Dateien und ihre Quellen: veraltet die eine gegen die andere? */
const ERZEUGNISSE = [
  { datei: 'artefakte/regeln.json', quellen: ['grammar-data.js', 'data/beispielsaetze.js'],
    werkzeug: 'werkzeuge/regeln-sammeln.mjs',
    zweck: 'Grundlage des Regelpruefungs-Artefakts' },
];

/* ------------------------------------------------------- Quellen einsammeln */
const quellen = [];
const sammle = (ordner, tiefe = 0) => {
  if (!fs.existsSync(ordner) || tiefe > 2) return;
  for (const e of fs.readdirSync(ordner, { withFileTypes: true })){
    if (['node_modules', '.git', '.deploy', 'logs', 'transcripts'].includes(e.name)) continue;
    const p = path.join(ordner, e.name);
    if (e.isDirectory()) sammle(p, tiefe + 1);
    else if (/\.(mjs|js|json|md)$/.test(e.name)) quellen.push(p);
  }
};
sammle(REPO);
sammle(path.join(AUTO, 'prompts'));
[path.join(AUTO, 'routines.json'), path.join(AUTO, 'README.md')]
  .filter(f => fs.existsSync(f)).forEach(f => quellen.push(f));

/* ⛔⛔ DIESE DATEI DARF SICH NICHT SELBST ALS BELEG ZAEHLEN.
   Beim ersten Lauf meldete die Pruefung „91 Werkzeuge, 1 ohne Aufrufer" statt
   17 — weil in der Ausnahmeliste oben JEDER Werkzeugname steht. Jeder Name
   war damit „irgendwo gefunden", und zwar hier. Dasselbe bei den Speichern:
   0 statt 15.

   Eine Pruefung, die ihre eigene Ausnahmeliste als Aufruf liest, kann nie rot
   werden. [[pruefwerkzeug_mit_eingebauter_antwort]] */
const SELBST = path.resolve(fileURLToPath(import.meta.url));
const quellenOhneSelbst = quellen.filter(q => path.resolve(q) !== SELBST);
if (quellenOhneSelbst.length === quellen.length){
  console.error('⛔ Diese Datei steht nicht in der eigenen Quellenliste — der');
  console.error('   Selbstausschluss greift ins Leere und die Zahlen unten sind falsch.');
  process.exit(3);
}
quellen.length = 0;
quellen.push(...quellenOhneSelbst);

let fehler = 0, hinweise = 0;
const melde  = (t) => { fehler++;   console.log('  ⛔ ' + t); };
const merke  = (t) => { hinweise++; console.log('  ⚠️  ' + t); };

/* ============ 1. Werkzeuge ohne Aufrufer — macht ein anderer =============
   ⛔ NICHT hier, obwohl es der Anlass war. `Automation/pruefe-freigaben.mjs`
   stellt diese Frage seit dem 18.08.2026 und fuehrt dafuer eine eigene
   VON_HAND-Liste. Eine zweite Fassung haette zwei Listen zu pflegen — und die
   erste, die jemand vergisst, macht die andere zur Luegnerin.
   [[dieselbe_frage_zwei_antworten]]

   Diese Pruefung stellt die zwei Fragen, die SONST NIEMAND stellt. */
console.log('');
console.log('=== 1. Werkzeuge ohne Aufrufer ===');
console.log('  ⓘ  prueft Automation/pruefe-freigaben.mjs (eigene VON_HAND-Liste).');

/* ======================= 2. Speicher ohne Auswertung ====================== */
console.log('');
console.log('=== 2. Speicher der App, den niemand auswertet ===');
const appText = fs.readdirSync(path.join(REPO, 'js')).filter(f => f.endsWith('.js'))
  .map(f => lies(path.join(REPO, 'js', f))).join('\n');
const schluessel = [...new Set([...appText.matchAll(/['"](vt_[A-Za-z0-9_]+)['"]/g)].map(m => m[1]))].sort();
/* ⛔ Der Abgleich und die Sicherung zaehlen NICHT als Auswertung: sie schieben
   die Daten nur weiter bzw. retten sie. Genau darin lag der Irrtum bei
   vt_vorschlagWeg — es sah versorgt aus, weil es synchronisiert wurde. */
const nichtAuswertung = /(js[\\/]sync|js[\\/]einstellungen|test-sync)/;
let ohneAuswertung = 0;
for (const s of schluessel){
  const orte = quellen.filter(q => !/[\\/]js[\\/]/.test(q) && lies(q).includes(s))
    .filter(q => !nichtAuswertung.test(q));
  if (orte.length) continue;
  ohneAuswertung++;
  const grund = SPEICHER_AUSNAHMEN[s];
  if (grund) console.log('  ok   ' + s.padEnd(22) + '(' + grund + ')');
  else melde(s + ' wird gesammelt, aber von keinem Werkzeug gelesen.'
    + ' Entweder auswerten oder als Ausnahme mit Grund eintragen.');
}
console.log('  ' + schluessel.length + ' Schluessel, ' + ohneAuswertung + ' ohne Auswertung ausserhalb der App.');

/* ==================== 3. Erzeugnisse aelter als ihre Quelle =============== */
console.log('');
console.log('=== 3. Erzeugte Dateien gegen ihre Quellen ===');
for (const e of ERZEUGNISSE){
  const ziel = path.join(REPO, e.datei);
  if (!fs.existsSync(ziel)){
    merke(e.datei + ' fehlt — ' + e.zweck + '. Erzeugen: node ' + e.werkzeug);
    continue;
  }
  const zeitZiel = fs.statSync(ziel).mtimeMs;
  const juenger = e.quellen.filter(q => {
    const p = path.join(REPO, q);
    return fs.existsSync(p) && fs.statSync(p).mtimeMs > zeitZiel;
  });
  if (juenger.length)
    melde(e.datei + ' ist AELTER als ' + juenger.join(', ')
      + ' — neu erzeugen: node ' + e.werkzeug);
  else
    console.log('  ok   ' + e.datei.padEnd(32) + 'aktuell gegen ' + e.quellen.length + ' Quelle(n)');
}

/* ================================== Schluss =============================== */
console.log('');
if (fehler){
  console.log('⛔ ' + fehler + ' unfertige(r) Kreislauf/Kreislaeufe.');
  console.log('   Das ist die Fehlerart, die sich nie von selbst meldet:');
  console.log('   alles sieht richtig aus, es passiert nur nichts.');
  process.exit(1);
}
/* ---------- ⛔ STOERTEST (09.09.2026) ----------

   ⭐ Dieser Pruefer sucht die Fehlerart, „die sich nie von selbst meldet".
   Genau deshalb muss er selbst beweisen, dass er ueberhaupt etwas sieht:
   findet er nichts, weil er nichts FINDET, oder weil er nichts SUCHT? Ohne
   diese Probe sind beide Ausgaenge identisch — und in derselben Nacht hat der
   Stoertest eines anderen Pruefers einen Fehler in vier weiteren aufgedeckt.
   [[stoertest_muss_wirkung_nachweisen]] [[leere_liste_ist_keine_messung]]

   Drei Faelle, deren Antwort unabhaengig feststeht. */
console.log('');
console.log('=== Stoertest ===');
let stoer = 0;
const sProbe = (was, ist, soll) => {
  if (ist !== soll){ stoer++; console.log('  ⛔  ' + was + ': ' + ist + ' statt ' + soll); }
  else console.log('  ok   ' + was);
};

/* 1. Die Schluesselerhebung muss ueberhaupt Schluessel finden. Am 09.09.2026
   waren es 37; faellt die Zahl unter zehn, liest sie js/ nicht mehr. */
sProbe('die App-Schluessel werden gefunden (>= 10)', schluessel.length >= 10, true);

/* 2. Ein erfundener Schluessel darf NICHT als „ausgewertet" durchgehen — er
   steht nirgends, also findet ihn auch kein Werkzeug. */
const erfunden = 'vt_gibtEsGarNichtXyz';
const orteErfunden = quellen.filter(q => !/[\\/]js[\\/]/.test(q) && lies(q).includes(erfunden))
  .filter(q => !nichtAuswertung.test(q));
sProbe('ein erfundener Schluessel hat keine Auswertung', orteErfunden.length, 0);

/* 3. ⛔ Und der Kern: der Abgleich zaehlt NICHT als Auswertung. Genau darin lag
   der Irrtum bei vt_vorschlagWeg — es sah versorgt aus, weil es
   synchronisiert wurde. Die Ausnahme muss also greifen. */
sProbe('js/sync.js gilt nicht als Auswertung', nichtAuswertung.test('werkzeuge/../js/sync.js'), true);
sProbe('ein echtes Werkzeug gilt als Auswertung', nichtAuswertung.test('werkzeuge/vorrat.mjs'), false);

if (stoer){
  console.log('');
  console.log('⛔ ' + stoer + ' Stoertest(s) gescheitert — dieser Pruefer misst nicht,');
  console.log('   und damit ist sein „alles geschlossen" wertlos.');
  process.exit(1);
}

console.log('');
console.log('✅ Jeder Kreislauf ist geschlossen'
  + (hinweise ? ' (' + hinweise + ' Hinweis(e) oben).' : '.'));
process.exit(0);
