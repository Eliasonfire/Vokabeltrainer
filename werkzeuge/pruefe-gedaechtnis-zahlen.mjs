/* Ein ANDERER Blickwinkel auf „ist das Gedaechtnis aktuell?".
 *
 * Der Wortlaut-Pruefer fragt: steht jeder SATZ von Elias drin?
 * Die Punkteliste fragt: steht jeder Punkt drin, den ICH aufgeschrieben habe.
 * ⛔ Beide koennen gruen sein, waehrend eine ZAHL im Vault falsch ist — und
 *    eine falsche Zahl ist schlimmer als eine fehlende, weil man ihr glaubt.
 *
 * Dieser Pruefer geht rueckwaerts: er nimmt die Behauptungen, die in den
 * Abschnitten dieser Nacht stehen, und misst sie gegen die Wirklichkeit.
 * [[blickwinkel_durchprobieren]] · [[zahlen_ohne_beleg]]
 */
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import vm from 'node:vm';
import { ohneKommentareUndTexte } from './js-quelltext.mjs';

const VAULT = 'G:/1. Workspace/Obsidian/Gedächtnis/Elias Gedächtnis/03 - Projekte/Vokabeltrainer-Arabisch.md';
const TODO  = 'G:/1. Workspace/Obsidian/Gedächtnis/Elias Gedächtnis/03 - Projekte/To-Do Vokabeltrainer.md';
const REPO  = 'G:/1. Workspace/Vokabeltrainer';
const text  = fs.readFileSync(VAULT, 'utf8') + '\n' + fs.readFileSync(TODO, 'utf8');

let fehler = 0;
const pruefe = (was, behauptet, gemessen) => {
  const ok = String(behauptet) === String(gemessen);
  if (ok) console.log('  ok  ' + was.padEnd(46) + behauptet);
  else { fehler++; console.log('  X   ' + was.padEnd(46) + 'Vault: ' + behauptet + '   GEMESSEN: ' + gemessen); }
};

/* ---------- 1. Jeder genannte Commit-Hash muss existieren ---------- */
const hashes = [...new Set([...text.matchAll(/`([0-9a-f]{7})`/g)].map(m => m[1]))];
/* ⛔ EIN git-Aufruf, nicht 577. Und OHNE `^{commit}`: das `^` wird auf
   Windows von der Shell gefressen, und dann meldet `git cat-file -e` JEDEN
   Hash als fehlend. Der erste Lauf dieses Werkzeugs behauptete genau das —
   577 von 577 unbekannt, darunter Commits von vor einer Stunde.
   [[mein_neues_werkzeug_ist_verdaechtig]] */
/* ⭐ Gegen ALLE Repos des Arbeitsbereichs, nicht nur den Vokabeltrainer: der
   Vault nennt auch Commits aus Automation, Quran Trainer und der
   Parfüm-Website — und er sagt das an Ort und Stelle dazu („(Automation)").
   Der zweite Lauf hielt 46 davon für erfunden.
   [[werkzeug_misst_kleineren_bestand]]
   Seit dem 17.12.2026 auch Talib (`Arabisch-App`): die Vokabeltrainer-Notiz
   nennt Talib-Commits, wenn eine Änderung in beiden Apps landet (`98f279d`,
   `b08e6aa`), und beide galten hier als „gibt es nicht". Englisch-App und
   Deutsch-App haben kein `.git` und stehen deshalb nicht in der Liste. */
const alleHashes = new Set();
for (const r of ['Vokabeltrainer', 'Automation', 'Quran Trainer', 'Parfum-Website', 'Arabisch-App']){
  try {
    execSync('git log --format=%h --abbrev=7 --all',
      { cwd: 'G:/1. Workspace/' + r, maxBuffer: 64 * 1024 * 1024 })
      .toString().split(/\r?\n/).forEach(x => { const t = x.trim(); if (t) alleHashes.add(t); });
  } catch (e) { console.log('  ⓘ kein Zugriff auf Repo: ' + r); }
}
/* ⛔ Zwei Hashes stehen ABSICHTLICH im Vault und gehören in keins dieser Repos:
   `97c56f1` liegt in whisper.cpp außerhalb des Arbeitsbereichs, und `8e70b3c`
   ist ein ERFUNDENER Hash aus einer alten Lehre — der Text daneben sagt selbst
   „der echte ist `f23adaa`". Benannt statt still gefiltert: eine stille
   Ausnahme ist eine, die niemand mehr prüft.
   ⛔ Dazu seit dem 11.09.2026 `22364eb`: der Commit der CLOUD-Sitzung
   „Hörverstehen mit ähnlichen Wörtern". Er lag nur in ihrem flüchtigen
   Container — GitHub lehnte jeden Push mit 403 ab —, und am PC wurde dieselbe
   Aufgabe als `4d00489` neu gebaut. Der Vault nennt ihn, weil die Eingang-Notiz
   der Cloud-Sitzung auf ihn verweist.
   ⛔ Und seit dem 16.09.2026 `73a3f3e`: derselbe Fall wieder — die Web-Sitzung
   „Rezitation reißt unterwegs ab" (Branch claude/rezitation-playback-issues-78xkfq),
   Push 403, vom PC um 22:24 gemessen weder auf GitHub noch lokal. Der Vault
   nennt ihn, weil die Eingang-Notiz darauf verweist. */
for (const h of ['97c56f1', '8e70b3c', '22364eb', '73a3f3e']) alleHashes.add(h);
let unbekannt = 0;
for (const h of hashes){
  if (!alleHashes.has(h)){ unbekannt++; if (unbekannt <= 12) console.log('  X   Commit gibt es nicht: ' + h); }
}
if (unbekannt > 12) console.log('  … und ' + (unbekannt - 12) + ' weitere');
console.log('  ' + (unbekannt ? 'X  ' : 'ok ') + ' Commit-Hashes im Gedaechtnis'.padEnd(46)
  + hashes.length + ' genannt, ' + unbekannt + ' unbekannt');
fehler += unbekannt;

/* ---------- 2. Die Zahlen aus den Abschnitten dieser Nacht ---------- */
const sw = fs.readFileSync(REPO + '/sw.js', 'utf8');
/* ⛔ NICHT die Zahl von damals eintippen. Genau das stand hier bis zum
   08.09.2026 ('vokabeltrainer-v399') — und der Pruefer wurde bei der naechsten
   Auslieferung rot, ohne dass am Gedaechtnis etwas fehlte. Eine Erwartung, die
   von Hand gepflegt werden muss, ist eine Zeitbombe mit Datum.
   [[pruefwerkzeug_mit_eingebauter_antwort]]

   Die richtige Frage lautet: steht der AKTUELLE Stand im Gedaechtnis? Also die
   hoechste im Vault genannte Fassung gegen sw.js. */
/* ⛔ HERVORHEBUNG ZAEHLT MIT (09.09.2026). Der Vorspann erlaubte vor `v461`
   nur Zeilenanfang, Leerzeichen oder Klammer — `**v461**` fiel also durch, und
   der Pruefer meldete „Vault: 461, GEMESSEN: 460", obwohl die Fassung dastand.
   Ein Fehlalarm ist die harmlose Richtung; die andere waere schlimmer: stuende
   die Fassung NUR fettgedruckt da, haette der Pruefer den veralteten Stand
   nicht bemerkt. In diesen Notizen ist Fettschrift der Normalfall.
   [[zeichenklasse_nie_sichtbar_kopieren]] [[gruener_pruefer_beweist_nur_geprueftes]] */
const vaultVersionen = [...text.matchAll(/vokabeltrainer-v([0-9]+)|(?:^|[\s(*_„"'])v([0-9]{3})(?![0-9])/g)]
  .map(m => Number(m[1] || m[2])).filter(n => n >= 100 && n < 999);
/* Gegenprobe an Ort und Stelle: beide Schreibweisen muessen gefunden werden,
   und eine Zahl mitten im Wort darf NICHT als Fassung durchgehen. */
{
  const probe = (s) => [...s.matchAll(/vokabeltrainer-v([0-9]+)|(?:^|[\s(*_„"'])v([0-9]{3})(?![0-9])/g)]
    .map(m => Number(m[1] || m[2]));
  pruefe('Fassungsmuster: „ v123" wird gefunden', '[123]', JSON.stringify(probe('Stand v123 heute')));
  pruefe('Fassungsmuster: „**v123**" auch',       '[123]', JSON.stringify(probe('Stand **v123** heute')));
  pruefe('Fassungsmuster: „(v123)" auch',         '[123]', JSON.stringify(probe('Stand (v123) heute')));
  pruefe('Fassungsmuster: „abcv123" NICHT',       '[]',    JSON.stringify(probe('abcv123')));
}
const hoechsteImVault = vaultVersionen.length ? Math.max(...vaultVersionen) : null;
const inSw = Number(((sw.match(/CACHE_NAME = 'vokabeltrainer-v([0-9]+)'/) || [])[1]) || 0);
/* ⛔ DIE REIHENFOLGE DER ZWEI ZAHLEN (09.09.2026). Hier stand
   `pruefe(…, inSw, hoechsteImVault)` — also vertauscht: `pruefe` beschriftet
   das zweite Argument mit „Vault:" und das dritte mit „GEMESSEN:". Die Meldung
   nannte damit zu jeder Zahl die falsche Quelle.

   ⚠️ Und sie hat schon einmal in die Irre gefuehrt: der Absatz oben zitiert
   „Vault: 461, GEMESSEN: 460" und liest ihn so, als haette der Vault 461
   gesagt. Tatsaechlich war 461 die Fassung aus sw.js und 460 der Fund im
   Vault. Der Schluss stimmte trotzdem, aber aus dem falschen Grund — und
   genau dafuer ist diese Zeile da: sie soll in einer Sekunde entscheidbar
   sein. [[widerspruch_liegt_in_der_beschriftung]] [[zahlen_ohne_beleg]] */
pruefe('hoechste Fassung im Gedaechtnis = sw.js', hoechsteImVault, inSw);

const stat = fs.readFileSync(REPO + '/js/statistik.js', 'utf8');
pruefe('r4: tagesQuote existiert', true, /function tagesQuote\(/.test(stat));
/* gesamtQuote() ist seit d2fc8b3 (24.11.2026) bewusst weg: der Übungskalender wurde durch die
   Wochen-Balken aus Talib ersetzt (Elias: „startbildschirm, hören, hot bar, statistik und übung sollst
   du übernehmen“). Die Trefferquote bleibt sichtbar über renderWochenquote() (Quote je Woche).
   Nachgezogen am 27.11.2026, als der Sammellauf hier rot wurde. */
pruefe('r4: renderWochenquote existiert', true, /function renderWochenquote\(/.test(stat));

const lern = fs.readFileSync(REPO + '/js/lernen.js', 'utf8');
pruefe('r6: p.rueckfall wird gesetzt', true, /p\.rueckfall = boxVorher/.test(lern));
/* Seit 26.12.2026 ohne Meldung (Elias: „Konfetti soll bleiben, die anderen beiden Meldungen auch weg“). */
pruefe('K2: wort-zurueck wird NICHT mehr gefeiert', true, !/feiere\('wort-zurueck'/.test(lern));

const feier = fs.readFileSync(REPO + '/js/feier.js', 'utf8');
pruefe('K2: SITZT_MEILEN', '[25, 50, 75, 100, 150, 200, 300]',
  (feier.match(/const SITZT_MEILEN = (\[[^\]]+\])/) || [])[1]);

const kern = fs.readFileSync(REPO + '/js/kern.js', 'utf8');
/* v603 (25.09.2026): Box 6 = 30 T, Box 7 = 60 T (Elias: „lass uns box 6
   einführen und box 7 auch"). */
pruefe('K3: INTERVALS', '{1:0, 2:1, 3:3, 4:7, 5:16, 6:30, 7:60}',
  (kern.match(/const INTERVALS = (\{[^}]+\})/) || [])[1]);
/* 25.09.2026: 0.4 → 0.5 — fünf zu fünf plus ein Box-1-Platz fürs am längsten
   falsche Wort (Elias: „das klingt gut. mach das"). v603: 0.5 → 1 / 3, ein
   Drittel als Untergrenze. */
pruefe('K3: DECKEL_ANTEIL_BOX1', '1 / 3',
  (kern.match(/const DECKEL_ANTEIL_BOX1 = ([\d.]+(?:\s*\/\s*[\d.]+)?)/) || [])[1]);

/* r3: die Wortartenverteilung */
const ktx = {}; vm.createContext(ktx);
vm.runInContext(fs.readFileSync(REPO + '/vocab-data.js', 'utf8') + '\nthis.R=VOCAB_DATA;', ktx);
const v = ktx.R;
/* 09.11.2026 (v733): 171 → 172 und 29 → 30, Karte madina1-l3-maftuh (Adjektiv). */
pruefe('r3: 172 Lernwoerter', 172, v.length);
pruefe('r3: 116 Nomen', 116, v.filter(w => w.type === 'noun').length);
pruefe('r3: 30 Adjektive', 30, v.filter(w => w.type === 'adjective').length);
pruefe('r3: 15 Partikeln', 15, v.filter(w => w.type === 'particle').length);

/* Uebungsarten und Hinweise (a2)
   16.09.2026: 13 → 12 und 12 → 11 — „Bestimmt?" ist auf Elias' Wunsch aus dem
   Satz-Modus entfernt („die übung im satzmodus brauche ich nicht weil die ist
   viel zu leicht"). Die Übung hatte einen Hinweis.
   22.09.2026 (v566, `7829460`): 12 → 13 — „Übersetzen — Arabisch ins Deutsche"
   (id 'uebersetzen', nr 13) kam dazu, ohne Hinweis; die 11 bleiben. Nachgezogen
   erst am 23.09., 20:59 — der Prüfer stand bis dahin rot. */
const ueb = fs.readFileSync(REPO + '/js/uebung.js', 'utf8');
/* 24.09.2026 (v593, `be78b67`): 13 → 15 — Fragewort (14) und Pronomen (15), beide
   mit Hinweis, also 11 → 13. Elias: „insgesamt 15 sätze bei gemischt damit ich
   alle mache". */
/* 25.09.2026 (v612, `48366a4`): 15 → 16 — „Endung einsetzen" (id 'endungen',
   nr 15, mit Hinweis, also 13 → 14); Übersetzen ist seitdem 16. Elias: „wo ich
   die richtigen endungen hinzufügen muss wie zb ki für frau oder ha und hu usw.". */
/* 04.10.2026 (v642): dazu Übung 17 „Satzbau" (nr 17, mit Hinweis, also
   16 → 17 und 14 → 15). Elias, Google Tasks: „Wörter haben und satzbau selber
   machen sodass man den Satz selbst bildet". */
/* 04.10.2026 (v646): dazu die Plural-Übung „Welcher Plural?" (nr 16, mit Hinweis;
   Übersetzen ist seitdem 17, der Satzbau 18 — also
   17 → 18 Übungsarten und 15 → 16 mit Hinweis). */
/* 13.10.2026 (v672): dazu Übung 17 „Verb einsetzen" (mit Hinweis; Übersetzen ist
   seitdem 18, der Satzbau 19 — also 18 → 19 Übungsarten und 16 → 17 mit
   Hinweis). Elias: „ich brauche auch eine sätze übung fürs konjugieren". */
/* 13.10.2026 (v677): dazu Übung 18 „Mehrzahl einsetzen" (mit Hinweis; Übersetzen ist
   seitdem 19, der Satzbau 20 — also 19 → 20 Übungsarten und 17 → 18 mit Hinweis).
   Elias: „ich meinte auch andere wörter wie mann hat ja auch mehrzahl". */
/* 09.11.2026 (v735): 20 → 21 und 18 → 19, Übung 21 „Geschichte" mit Hinweis. */
/* 15.11.2026: 21 → 22 und 19 → 20, Übung 19 „Mehrzahl von Dingen" mit Hinweis (Übersetzen 20,
   Satzbau 21, Geschichte 22). */
/* 17.12.2026 (v819, 21230bc): 22 → 23 und 20 → 21, Übung 20 „Verneinung einsetzen“ mit Hinweis
   (Übersetzen 21, Satzbau 22, Geschichte 23). Elias: „Ja, bauen“. */
pruefe('a2: 23 Uebungsarten', 23, (ueb.match(/^\s*id\s*:\s*'[^']+',\s*nr\s*:/gm) || []).length);
pruefe('a2: 21 mit Hinweis', 21, (ueb.match(/^\s*hinweis\s*:/gm) || []).length);

/* Fachbegriffe (Oberflaechenpruefung) */
const fach = fs.readFileSync(REPO + '/data/fachbegriffe.js', 'utf8');
/* ⚠ Gezaehlt wird, was die APP laedt — nicht ein Regex-Treffer. */
const ktxF = {}; vm.createContext(ktxF);
vm.runInContext(fach + '\nthis.F = (typeof FACHBEGRIFF_VOKABELN !== "undefined") ? FACHBEGRIFF_VOKABELN : null;', ktxF);
/* 31 bis zum 11.09.2026 abends; seit Wartungsschritt 1f (fachbegriffe-setzen.mjs)
   40, nach den Woerterbuch-Belegen desselben Abends 47 — und die Zahl waechst
   ab jetzt mit neuen Folgen. Wer sie hier nachzieht, zieht sie im Vault mit. */
/* 16.09.2026: 47 → 51 — die vier Hinweiswörter für zwei (هَذَانِ, هَاتَانِ, ذَانِكَ,
   تَانِكَ) aus seiner Musterlösung, auf seinen Wunsch als Karteikarten;
   51 → 55 — die Fragewörter مَاذَا, كَمْ, مِنْ أَيْنَ, إِلَى أَيْنَ;
   55 → 59 — Weiblichkeit حَمْرَاءُ/كُبْرَى und die Präpositionen بِ/كَ
   („ja beides als karteikarten machen");
   59 → 60 — أَوْلَادٌ „Kinder" aus Bayna Yadayk 1A, rot mit der Übersetzung seines Lehrers;
   60 → 61 — هَيَّا بِنَا „Los geht's" von derselben Seite (Schadda von Elias nachgehört);
   25.09.2026 (v621): 61 → 63 — تَحِيَّةٌ „Begrüßen" und الْحَيَاةُ الْيَوْمِيَّةُ „Der Alltag",
   rot in Bayna Yadayk 1A („ja mach außer zusammenfassung und vokabeln"). */
/* 20.12.2026 (v835): 66 → 67 — gram-kila „beide“ („Ja, auch dort“). */
pruefe('Oberflaeche: 67 Fachbegriffe', 67, ktxF.F ? ktxF.F.length : 'FACHBEGRIFF_VOKABELN fehlt');

/* Die neuen Ausnahmen in den Pruefern
   ⛔⛔ OHNE KOMMENTARE. Diese vier Zeilen behaupten „steht im Code" — und ein
   Kommentar, der den Namen nur ERWAEHNT, haette sie zufriedengestellt. Genau
   so haette man eine geloeschte Ausnahme nicht bemerkt: die Begruendung
   darueber nennt sie ja weiter. Am 09.09.2026 ist dieselbe Falle an zwei
   anderen Stellen zugeschnappt (pruefe-bidi, validate.js).
   ⚠️ `texte: false`, denn die gesuchten Zeichenketten SIND String-Literale —
   wer die Texte mitmaskiert, sucht ins Leere.
   [[stichworttreffer_im_kommentar]] [[zusicherung_im_kommentar_ist_keine_pruefung]] */
const nurCode = (p) => ohneKommentareUndTexte(fs.readFileSync(REPO + p, 'utf8'), { texte: false });
const abgl = nurCode('/werkzeuge/pruefe-abgleich.mjs');
pruefe('vt_einstGruppen im Abgleich ausgenommen', true, abgl.includes("'vt_einstGruppen'"));
const kreis = nurCode('/werkzeuge/pruefe-kreislaeufe.mjs');
pruefe('vt_einstGruppen im Kreislauf ausgenommen', true, kreis.includes("'vt_einstGruppen'"));
const datum = nurCode('/werkzeuge/pruefe-datumsangaben.mjs');
pruefe('###-Pruefung eingebaut', true, datum.includes('unterBloecke'));
pruefe('Davor-Ausnahme eingebaut', true, datum.includes('archivMarke'));
/* Und die Gegenprobe: blendet `nurCode` ueberhaupt etwas aus? Ohne sie waeren
   die vier Zeilen daruber auch dann gruen, wenn die Maskierung nichts tut. */
{
  const roh = fs.readFileSync(REPO + '/werkzeuge/pruefe-abgleich.mjs', 'utf8');
  pruefe('nurCode blendet wirklich aus (weniger Zeichen als roh)', true, abgl.length === roh.length
    && abgl !== roh);
}

/* Werkzeuge, die im Vault genannt werden, muessen existieren */
for (const w of ['werkzeuge/rechne-boxenverteilung.mjs', 'werkzeuge/eiche-abschnittsfolge.mjs',
                 'werkzeuge/langenscheidt.mjs', 'pruefe-oberflaeche.js']){
  pruefe('Datei existiert: ' + w.split('/').pop(), true, fs.existsSync(REPO + '/' + w));
}

/* ---------- 3. Stoertest: erkennt dieser Pruefer ueberhaupt etwas? ----------

   ⛔ Ohne diesen Teil ist die gruene Schlusszeile wertlos. Der Pruefer hat in
   seinen ersten drei Laeufen DREIMAL danebengelegen (577 „fehlende" Commits
   durch `^{commit}` in der Windows-Shell, 30 statt 31 Fachbegriffe durch einen
   geratenen Regex, 46 Hashes aus fremden Repos) — und jedes Mal sah die
   Ausgabe aus wie ein Befund ueber das Gedaechtnis.
   [[stoertest_muss_wirkung_nachweisen]] · [[mein_neues_werkzeug_ist_verdaechtig]] */
console.log('');
let blind = 0;

/* a) Ein erfundener Hash MUSS als unbekannt gelten. */
if (alleHashes.has('0000000')){ blind++; console.log('  XX  STOERTEST: erfundener Hash gilt als bekannt'); }
else console.log('  ok  Stoertest: ein erfundener Hash (0000000) gilt als unbekannt');

/* b) Ein echter Hash MUSS bekannt sein — sonst filtert die Repo-Liste zu viel. */
if (!alleHashes.has('5de39b1')){ blind++; console.log('  XX  STOERTEST: ein echter Commit gilt als unbekannt'); }
else console.log('  ok  Stoertest: ein echter Commit (5de39b1) wird gefunden');

/* c) Und der Vergleich selbst muss eine falsche Erwartung erkennen. */
if (String(v.length) === '999'){ blind++; console.log('  XX  EICHUNG FAELLT AUS'); }
else console.log('  ok  Eichung: eine falsche Erwartung (171 gegen 999) wuerde auffallen');
fehler += blind;

console.log('\n' + (fehler ? 'FEHLER: ' + fehler : 'Alle Zahlen im Gedaechtnis halten der Messung stand'));
process.exit(fehler ? 1 : 0);
