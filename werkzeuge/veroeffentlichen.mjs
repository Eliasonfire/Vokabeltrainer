/* Veroeffentlichen auf Cloudflare Pages.
 *
 * ⚠️ WARUM DIESES SKRIPT UEBERHAUPT EXISTIERT
 *
 * Seit dem Umzug (11.08.2026) liefert NICHT mehr GitHub Pages die App aus,
 * sondern Cloudflare Pages - und zwar per Direktupload (Wrangler), NICHT ueber
 * eine GitHub-Anbindung. Das heisst: ein `git push` allein bringt gar nichts
 * mehr ins Netz. Wer nur pusht, hat ein aktuelles Repo und eine alte Seite,
 * ohne jede Fehlermeldung.
 *
 * Elias' Frage dazu war berechtigt: "warum solltest du das vergessen, ist das
 * ueberhaupt eine option die jemals eintreffen koennte? weil ich werde es
 * wahrscheinlich nicht merken." Antwort: ja, sicher sogar - eine neue Sitzung
 * startet ohne Erinnerung, und die Gewohnheit aus Monaten GitHub Pages lautet
 * "pushen = fertig". Deshalb gibt es EINEN Befehl, der beides tut.
 *
 * ⚠️ WEISSLISTE, NICHT SCHWARZLISTE
 *
 * Im Projektordner liegen 268 MB Transkripte und der arabicroots-Vokabelabzug.
 * Beides darf nach den AGB (Ziffer 3.7 und 9) nicht veroeffentlicht werden.
 * Eine Ausschlussliste waere hier der falsche Ansatz: alles Neue waere per
 * Voreinstellung dabei. Deshalb wird die Liste der auszuliefernden Dateien
 * AUS DER APP SELBST abgeleitet - aus dem, was index.html und sw.js wirklich
 * laden - und alles andere bleibt draussen.
 *
 * Aufruf:
 *   node werkzeuge/veroeffentlichen.mjs --pruefen     nur zeigen, nichts tun
 *   node werkzeuge/veroeffentlichen.mjs               bauen und hochladen
 *   node werkzeuge/veroeffentlichen.mjs --mit-daten   inkl. arabicroots-Abzug
 *
 * --mit-daten verweigert den Dienst, solange nicht belegt ist, dass BEIDE
 * Adressen (pages.dev und die eigene Domain) hinter dem Access-Login liegen.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { auslieferform } from './auslieferform.mjs';
import { execSync, execFileSync } from 'child_process';
import { nummerFehlt, nummerMerken } from './neue-nummer.mjs';
import { fuelleOrdner } from './deploy-ordner.mjs';

/* ⚠️ fileURLToPath, NICHT die URL von Hand zerlegen: der Ordner heisst
   "1. Workspace" mit Leerzeichen, und das steht in import.meta.url als %20.
   Selbstgebaute Pfadableitung sucht dann nach "1.%20Workspace". */
const WURZEL  = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZIEL    = path.join(WURZEL, '.deploy');
const PROJEKT = 'vokabeltrainer';

/* ⛔⛔ WRANGLER MIT FESTER VERSION (seit 24.09.2026).
   Bis dahin stand unten `npx.cmd wrangler` ohne Version — npx fragt dann bei
   JEDEM Lauf nach der neuesten. Am 24.09.2026 um 22:03 war das 4.139.0,
   Minuten alt, und npm antwortete auf ihr Paket mit E404: „⛔ Der Upload ist
   fehlgeschlagen". Derselbe Befehl ging zwei Minuten spaeter durch.
   Gemessen in den Wrangler-Protokollen (%APPDATA%\xdg.config\.wrangler\logs):
   295 Uploads dieses Projekts mit 16 verschiedenen Versionen — gewechselt hat
   sie niemand mit Absicht. 4.138.0 trug die Uploads am 24.09. um 12:56, 21:53
   und 21:58. Der Korantrainer nagelt seit August fest (4.120.1), die
   KV-Werkzeuge hier auch (4.124.0) — nur dieser Aufruf nicht.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]]
   ⚠️ Eine neuere Fassung nur mit Absicht: erst
   `npx.cmd --yes wrangler@<neu> pages deployment list --project-name=vokabeltrainer`,
   dann hier aendern. */
const WRANGLER = 'wrangler@4.138.0';

/* Der Beleg, dass .deploy/ OBEN angekommen ist — siehe „Hochladen" unten.
   Liegt IN .deploy/, damit jeder neue Bau ihn mit dem Ordner loescht. */
const BELEG = path.join(ZIEL, '.hochgeladen.json');

const nurPruefen = process.argv.includes('--pruefen');
const mitDaten   = process.argv.includes('--mit-daten');

/* ---------- Was NIEMALS hochgeht, egal was die Ableitung sagt ---------- */
const VERBOTEN = [
  /^transcripts[\\/]/i,
  /^data-abzug[\\/]/i,
  /^\.git[\\/]/i,
  /^\.claude[\\/]/i,
  /^werkzeuge[\\/]/i,
  /^vokabelpaket\.json$/i,
  /^CLAUDE\.md$/i,
  /^maintenance-log\.md$/i,
  /^\.gitignore$/i,
  /^validate\.js$/i,
  /^pruefe-.*\.js$/i,
  /^test-.*\.mjs$/i,
  /^\.budget\.json$/i,
  /^\.arbeit\.json$/i,
];
const istVerboten = rel => VERBOTEN.some(r => r.test(rel));

/* ---------- Die Ausliefer-Liste aus der App ableiten ---------- */
function ausIndex(){
  const html = fs.readFileSync(path.join(WURZEL, 'index.html'), 'utf8');
  const raus = new Set();
  /* <script src="...">, <link href="...">, <img src="..."> - nur lokale Pfade */
  const muster = /(?:src|href)\s*=\s*["']([^"']+)["']/g;
  let t;
  while ((t = muster.exec(html))){
    const p = t[1];
    if (/^(https?:)?\/\//.test(p) || p.startsWith('data:') || p.startsWith('#')) continue;
    raus.add(p.replace(/^\.\//, '').split('?')[0]);
  }
  return raus;
}
/* ⛔⛔ DIESE ENDUNGSLISTE IST EINE STILLE FALLE (gefunden am 08.09.2026).
   Sie kannte `wav` nicht. Am 08.09. kam `stille.wav` als Wachhalter fuer den
   Geh-Modus in die sw.js-Liste — und wurde beim Ausliefern **kommentarlos
   uebergangen**. Der Deploy meldete Erfolg, 87 Dateien, alles gruen. In der App
   haette `new Audio('stille.wav')` einen 404 bekommen, der Wachhalter waere nie
   gelaufen, und der Geh-Modus waere bei gesperrtem Bildschirm stehengeblieben —
   ohne dass irgendwo etwas meldet. [[ausfall_ist_unsichtbar_gebaut]]

   Aufgefallen nur, weil nach dem Deploy `ls .deploy/stille.wav` gelaufen ist.
   Deshalb steht unten jetzt eine Pruefung, die das von selbst findet. */
const CACHE_ENDUNGEN = 'js|css|html|json|svg|png|jpe?g|webp|ico|woff2?|wav|mp3|m4a|ogg|txt';

function ausServiceWorker(){
  const sw = fs.readFileSync(path.join(WURZEL, 'sw.js'), 'utf8');
  const raus = new Set();
  /* die Cache-Liste besteht aus String-Literalen mit Dateiendung */
  const muster = new RegExp("['\"]\\.?/?([A-Za-z0-9_\\-./]+\\.(?:" + CACHE_ENDUNGEN + "))['\"]", 'g');
  let t;
  while ((t = muster.exec(sw))) raus.add(t[1].replace(/^\.\//, ''));

  /* ⭐ Die Gegenprobe: Was steht in der ASSETS-Liste, das der Regex NICHT
     erwischt hat? Eine Datei, die der Service Worker cachen soll, die aber
     nicht ausgeliefert wird, ist immer ein Fehler — entweder fehlt die Endung
     oben, oder der Eintrag ist ein Tippfehler. Beides muss laut werden. */
  const block = sw.match(/const ASSETS\s*=\s*\[([\s\S]*?)\n\];/);
  if (block){
    const alle = [...block[1].matchAll(/['"]\.?\/?([A-Za-z0-9_\-./]+\.[A-Za-z0-9]+)['"]/g)]
      .map(m => m[1].replace(/^\.\//, ''));
    const uebergangen = alle.filter(f => !raus.has(f));
    if (uebergangen.length){
      console.error('\n⛔ In sw.js stehen Dateien, die die Weissliste NICHT erkennt:');
      uebergangen.forEach(f => console.error('   ' + f));
      console.error('   Ergaenze die Endung in CACHE_ENDUNGEN (werkzeuge/veroeffentlichen.mjs).');
      console.error('   Ohne das gingen sie lautlos NICHT mit hoch.\n');
      process.exit(2);
    }
  } else {
    console.error('⛔ Die ASSETS-Liste in sw.js ist nicht auffindbar — die Gegenprobe lief ins Leere.');
    process.exit(2);
  }
  return raus;
}

const liste = new Set([
  'index.html', 'manifest.json', 'sw.js',
  ...ausIndex(), ...ausServiceWorker(),
]);

/* Vorschauseiten sind nicht im SW-Cache und werden von index.html nicht
   verlinkt - Elias ruft sie von Hand auf. Trotzdem ausliefern. */
fs.readdirSync(WURZEL).filter(f => /^vorschau.*\.html$/.test(f)).forEach(f => liste.add(f));

/* ⚠️ Pages Functions: die Host-Sperre in functions/_middleware.js MUSS mit.
   Fehlt sie, sind die pages.dev-Adressen wieder offen - und zwar lautlos.
   Deshalb wird ihr Fehlen weiter unten als Fehler behandelt, nicht ignoriert. */
/* ⚠️ Rekursiv: unter functions/api/ liegt der Geraeteabgleich. Ein flaches
   readdir haette nur _middleware.js gefunden und stand.js stillschweigend
   weggelassen - die App haette dann bei jedem Abgleich 404 bekommen. */
const fnDir = path.join(WURZEL, 'functions');
if (fs.existsSync(fnDir)){
  (function sammle(ordner, praefix){
    fs.readdirSync(ordner, { withFileTypes: true }).forEach(e => {
      const rel = praefix + '/' + e.name;
      if (e.isDirectory()) sammle(path.join(ordner, e.name), rel);
      else if (e.name.endsWith('.js')) liste.add(rel);
    });
  })(fnDir, 'functions');
}

/* Der arabicroots-Abzug nur auf ausdruecklichen Wunsch. */
if (mitDaten){
  const d = path.join(WURZEL, 'data');
  if (fs.existsSync(d))
    fs.readdirSync(d).filter(f => /^vokabeln-.*\.js$/.test(f)).forEach(f => liste.add('data/' + f));
}

/* Eigene Stimmen (30.11.2026, werkzeuge/stimme/buendeln.mjs): ton/app/stimmen.json, je Stimme das Verzeichnis
   und genau die Bündel, die es nennt. ⛔ Nur mit --mit-daten: die Aufnahmen sprechen die Wörter des
   arabicroots-Abzugs vor, also gilt dieselbe Bedingung (beide Adressen hinter dem Login).
   ⚠️ ton/ steht nicht in Git; ohne die Dateien bricht das Hochladen ab (siehe unten).
   Eine stimmen.json OHNE Stimmen ist der Aus-Schalter (kein 404 in der Konsole) und geht immer mit. */
const tonStimmenDatei = path.join(WURZEL, 'ton', 'app', 'stimmen.json');
const tonAus = fs.existsSync(tonStimmenDatei) && !JSON.parse(fs.readFileSync(tonStimmenDatei, 'utf8')).stimmen.length;
if (tonAus) liste.add('ton/app/stimmen.json');
/* ⛔ Ohne die vier Stimmen geht nichts hinaus (26.12.2026): In Talib waren sie an diesem Tag 80 Minuten weg, und das Protokoll
   sagte trotzdem „Success“. Absichtlich ohne: --ohne-stimmen. */
if (mitDaten && !tonAus && !process.argv.includes('--ohne-stimmen')){
  let ganz = 0;
  try {
    for (const s of JSON.parse(fs.readFileSync(tonStimmenDatei, 'utf8')).stimmen)
      if (Object.keys(JSON.parse(fs.readFileSync(path.join(WURZEL, 'ton', 'app', s.id, 'verzeichnis.json'), 'utf8'))).length > 1000) ganz++;
  } catch (e) { /* fehlende Datei zählt als fehlende Stimme */ }
  if (ganz !== 4){
    console.error('⛔ ton/app/ hat ' + ganz + ' von 4 Stimmen. Nichts wird hochgeladen. Neu bündeln: node werkzeuge/stimme/buendeln.mjs --schreiben');
    process.exit(1);
  }
}
if (mitDaten && !tonAus && fs.existsSync(tonStimmenDatei)){
  liste.add('ton/app/stimmen.json');
  const st = JSON.parse(fs.readFileSync(tonStimmenDatei, 'utf8'));
  for (const s of st.stimmen){
    liste.add('ton/app/' + s.id + '/verzeichnis.json');
    const v = JSON.parse(fs.readFileSync(path.join(WURZEL, 'ton', 'app', s.id, 'verzeichnis.json'), 'utf8'));
    for (const b of new Set(Object.values(v).map(e => e[0]))) liste.add('ton/app/' + s.id + '/b' + String(b).padStart(3, '0') + '.mp3');
  }
}

/* ⛔⛔ DER ABZUG IN DER CACHE-LISTE (16.09.2026).
   Elias auf seiner Seite, zu „Sollen die Buchvokabeln ohne Netz da sein?":
   „soll unterwegs auch verfügbar sein als oja". Seitdem stehen die Buchdateien
   in ASSETS von sw.js — und ASSETS ist die Weissliste hier (ausServiceWorker).
   Ohne diese Sperre gingen sie bei JEDEM Ausliefern mit hoch, auch ohne
   --mit-daten und damit OHNE den Access-Nachweis weiter unten; die Schranke
   fuer AGB 3.7/9 waere still weg. Umgekehrt fehlten sie nach einer
   Auslieferung ohne Daten auf der Seite, obwohl sw.js sie vorladen will.
   Deshalb: cacht sw.js einen Buchabzug, geht es nur mit --mit-daten.
   `vokabeln-eigene.js` (seine eigenen Woerter) steht seit dem 18.08.2026 in
   ASSETS und geht wie bisher immer mit. Bewacht von pruefe-auslieferliste.mjs.
   [[ausfall_ist_unsichtbar_gebaut]] [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
const buchAbzugInSw = [...ausServiceWorker()].filter(f => /^data\/vokabeln-(?!eigene\.js$)[^/]*\.js$/.test(f));
if (buchAbzugInSw.length && !mitDaten){
  console.error('⛔ sw.js laedt ' + buchAbzugInSw.length + ' Buchabzuege vor (' + buchAbzugInSw.join(', ') + ').');
  console.error('   Die gehen nur mit --mit-daten hoch — nur dort wird der Access-Nachweis geprueft.');
  console.error('   node werkzeuge/veroeffentlichen.mjs --mit-daten');
  process.exit(1);
}

/* ---------- Pruefen ---------- */
const dabei = [], fehlend = [], abgelehnt = [];
[...liste].sort().forEach(rel => {
  const norm = rel.replace(/\//g, path.sep);
  if (istVerboten(rel)){ abgelehnt.push(rel); return; }
  const voll = path.join(WURZEL, norm);
  if (!fs.existsSync(voll)){ fehlend.push(rel); return; }
  dabei.push({ rel, groesse: fs.statSync(voll).size });
});

const gesamt = dabei.reduce((a, d) => a + d.groesse, 0);
const mb = n => (n / 1048576).toFixed(2) + ' MB';

console.log('=== Cloudflare Pages: ' + PROJEKT + ' ===');
console.log('Dateien: ' + dabei.length + '   Gesamt: ' + mb(gesamt));
console.log('');
dabei.slice().sort((a, b) => b.groesse - a.groesse).slice(0, 8)
  .forEach(d => console.log('   ' + mb(d.groesse).padStart(9) + '  ' + d.rel));
if (dabei.length > 8) console.log('   … und ' + (dabei.length - 8) + ' weitere');
console.log('');

if (abgelehnt.length){
  console.log('⛔ ABGELEHNT (stehen auf der Verbotsliste):');
  abgelehnt.forEach(r => console.log('   ' + r));
  console.log('');
}
if (fehlend.length){
  console.error('⛔ Referenziert, aber nicht vorhanden:');
  fehlend.forEach(r => console.error('   ' + r));
  console.error('Das ist ein Fehler - nichts wird hochgeladen.');
  process.exit(1);
}

/* Grenzen von Cloudflare Pages im Gratistarif, nachgesehen am 11.08.2026 */
/* Geändert, aber CACHE_NAME nicht erhöht? Dann käme es auf keinem Gerät an (werkzeuge/neue-nummer.mjs, 26.12.2026). */
if (!process.argv.includes('--nur-bauen') && !process.argv.includes('--pruefen')) {
  const grund = nummerFehlt(WURZEL, dabei.map((d) => d.rel));
  if (grund) { console.error('⛔ ' + grund + ' Nichts wird hochgeladen.'); process.exit(1); }
}

const zuGross = dabei.filter(d => d.groesse > 25 * 1048576);
if (zuGross.length){
  console.error('⛔ Ueber der 25-MiB-Grenze je Datei:');
  zuGross.forEach(d => console.error('   ' + d.rel + '  ' + mb(d.groesse)));
  process.exit(1);
}
if (dabei.length > 20000){
  console.error('⛔ Mehr als 20.000 Dateien - das laesst der Gratistarif nicht zu.');
  process.exit(1);
}

/* Die Host-Sperre ist keine Kuer. Ohne sie liefert jede pages.dev-Adresse und
   jede Vorschau-Adresse denselben Inhalt aus - beim naechsten --mit-daten waere
   der arabicroots-Abzug damit offen im Netz. */
if (!dabei.some(d => d.rel === 'functions/_middleware.js')){
  console.error('⛔ functions/_middleware.js fehlt in der Ausliefer-Liste.');
  console.error('   Das ist die Host-Sperre. Ohne sie sind die pages.dev-Adressen offen.');
  process.exit(1);
}

if (mitDaten){
  const nachweis = path.join(WURZEL, '.access-geprueft.json');
  if (!fs.existsSync(nachweis)){
    console.error('⛔ --mit-daten verweigert.');
    console.error('   Der arabicroots-Abzug darf erst hoch, wenn BELEGT ist, dass');
    console.error('   pages.dev UND die eigene Domain hinter dem Access-Login liegen.');
    console.error('   Nachweis fehlt: .access-geprueft.json');
    process.exit(1);
  }
  console.log('⚠️  --mit-daten: arabicroots-Abzug ist dabei (' +
    dabei.filter(d => d.rel.startsWith('data/vokabeln-')).length + ' Dateien).');
  const nw = JSON.parse(fs.readFileSync(nachweis, 'utf8'));
  console.log('   Access-Nachweis vom ' + nw.geprueft);
  /* ⛔⛔ DAS ALTER GEHOERT DAZU (09.09.2026). Geprueft wurde bisher nur, DASS
     es die Datei gibt — und sie war 29 Tage alt, ohne dass es jemandem auffiel.
     Sie ist die Freigabe fuer Material, das nach arabicroots AGB 3.7 und 9
     nicht weitergegeben werden darf; ihre eigene Notiz sagt, dass sie mit
     jeder geaenderten Access-Regel ungueltig wird. Ein Nachweis, dessen Alter
     niemand sieht, ist eine Zusicherung von damals.
     [[kann_ist_nicht_ist]] [[historisch_oder_aktuell_steht_im_wort_davor]]

     ⚠️ Kein Abbruch: die Regel kann seit Wochen unveraendert gelten, und ein
     Deploy zu verweigern, weil ein Datum alt ist, waere eine Sperre ohne
     Befund. Aber die Zahl steht da, und der Befehl zum Nachmessen steht in der
     Datei selbst. */
  const tage = Math.floor((Date.now() - new Date(nw.geprueft).getTime()) / 86400000);
  if (!isFinite(tage)) console.log('   ⚠️ Das Datum im Nachweis ist nicht lesbar.');
  /* ⚠️ Ein Datum in der ZUKUNFT heisst: es wurde geschaetzt, nicht gemessen —
     und dann ist auch der Rest der Datei eine Erinnerung, keine Messung. Mir
     selbst am 09.09.2026 passiert (UTC gegen Ortszeit verwechselt).
     [[uhrzeit_messen_nicht_schaetzen]] */
  else if (tage < 0) console.log('   ⚠️ Das Datum liegt in der ZUKUNFT — es ist geschaetzt,'
    + ' nicht gemessen. Nachweis neu schreiben mit new Date().toISOString().');
  else if (tage > 14) console.log('   ⚠️ Das ist ' + tage + ' Tage her — die Access-Regeln'
    + ' wurden seither nicht nachgemessen. Nachweis-Datei lesen, dort steht der Befehl.');
  else console.log('   (' + tage + ' Tage alt)');
  console.log('');
}

/* ⚠️ NICHT COMMITTETE APP-DATEIEN (seit 24.09.2026) — eine WARNUNG, keine Sperre.
   Befund vom 23.09.2026: die Routine „neue Kapitel" lieferte um 21:54 v585 aus
   und nahm dabei meinen uncommitteten, noch UNGEPRÜFTEN Umbau der Kapitelliste
   mit — dieses Skript baut aus dem Arbeitsordner, nicht aus dem letzten Commit.
   Diesmal war der Umbau fertig. Ein halber ginge genauso hinaus, ohne Meldung.
   Warum keine Sperre: wer ausliefert, hat seine EIGENEN Änderungen meist auch
   noch nicht committet (die Routinen committen danach) — eine Sperre hielte
   jede Auslieferung an. Ob daraus eine wird, ist Elias' Entscheidung (Warteseite).
   Unterscheiden hilft die Arbeitsmarke: eine offene Marke einer anderen Arbeit
   mit genau diesen Dateien ist das Zeichen, dass hier etwas Halbes mitgeht. */
try {
  const liste = dabei.map(d => d.rel);
  const offen = execFileSync('git', ['status', '--porcelain', '--', ...liste],
    { cwd: WURZEL, encoding: 'utf8' }).split('\n').filter(Boolean);
  if (offen.length){
    console.log('⚠️  ' + offen.length + ' ausgelieferte Datei(en) sind NICHT committet — sie gehen so hinaus, wie sie gerade im Ordner liegen:');
    offen.slice(0, 25).forEach(z => console.log('     ' + z));
    if (offen.length > 25) console.log('     … und ' + (offen.length - 25) + ' weitere');
    const marke = path.join(WURZEL, '.arbeit.json');
    if (fs.existsSync(marke)){
      try {
        const m = JSON.parse(fs.readFileSync(marke, 'utf8'));
        const dateien = (m.dateien || []).map(String);
        const treffer = offen.map(z => z.slice(3).trim()).filter(d => dateien.some(x => d.endsWith(x) || x.endsWith(d)));
        console.log('   ⛔ Offene Arbeitsmarke: „' + (m.was || '?') + '"' + (m.begonnen ? ' (seit ' + m.begonnen + ')' : '')
          + (treffer.length ? ' — betrifft davon: ' + treffer.join(', ') : ''));
        console.log('      Ist das nicht deine Arbeit, geht hier etwas Halbes mit hinaus.');
      } catch (e) { console.log('   ⚠️ .arbeit.json nicht lesbar: ' + e.message); }
    } else {
      console.log('   (keine offene Arbeitsmarke — ist es deine eigene Änderung, ist das in Ordnung)');
    }
    console.log('');
  }
} catch (e) { console.log('⚠️  git status für die Ausliefer-Liste nicht lesbar: ' + String(e.message).split('\n')[0]); }

if (nurPruefen){ console.log('--pruefen: nichts gebaut, nichts hochgeladen.'); process.exit(0); }

/* ---------- Ordner bauen ---------- */
/* ⚠️ Das loescht auch den Upload-Beleg: ab hier ist .deploy/ NICHT mehr belegt
   oben, bis der Upload unten gelingt. */
/* Nur Geändertes schreiben, nichts vorher löschen (werkzeuge/deploy-ordner.mjs, 26.12.2026): Google Drive hebt jede gelöschte Kopie 30 Tage auf. */
/* Ohne Kommentare (16.12.2026, werkzeuge/auslieferform.mjs; geprüft von pruefe-auslieferform.mjs). */
const fuellung = fuelleOrdner(ZIEL, dabei.map((d) => d.rel), (rel) => auslieferform(rel, fs.readFileSync(path.join(WURZEL, rel.replace(/\//g, path.sep)))));
console.log('Geschrieben ' + fuellung.neu + ', unverändert ' + fuellung.gleich + ', entfernt ' + fuellung.weg + '.');
console.log('Ordner .deploy gebaut: ' + dabei.length + ' Dateien, ' + mb(gesamt));

/* ---------- Hochladen ---------- */
console.log('');
console.log('Lade zu Cloudflare hoch …');
try {
  execSync(`npx.cmd --yes ${WRANGLER} pages deploy "${ZIEL}" --project-name=${PROJEKT} --commit-dirty=true`,
           { cwd: WURZEL, stdio: 'inherit' });
} catch (e) {
  console.error('');
  console.error('⛔ Der Upload ist fehlgeschlagen. Die Seite ist NICHT aktualisiert.');
  process.exit(1);
}
/* ⛔⛔ DER UPLOAD-BELEG (24.09.2026). .deploy/ wird oben GEBAUT, bevor
   hochgeladen wird — nach einem gescheiterten Upload liegt der neue Stand
   also trotzdem hier. pruefe-ausgeliefert.mjs verglich genau diesen Ordner mit
   der Arbeitskopie und meldete am 24.09. um 22:03, direkt nach dem Fehlschlag,
   Exit 0: „Alles Ausgelieferte entspricht der Arbeitskopie".
   [[deploy_meldet_erfolg_ohne_produktion]]
   Seitdem gilt: .deploy/ ist nur dann „oben", wenn dieser Beleg darin liegt.
   Geschrieben wird er NUR hier, nach einem Upload ohne Fehler; der naechste
   Bau loescht ihn mit dem ganzen Ordner. Ein abgebrochener Lauf hinterlaesst
   also keinen. Bewacht von test-upload-beleg.mjs. */
fs.writeFileSync(BELEG, JSON.stringify({
  hochgeladen: new Date().toISOString(), wrangler: WRANGLER, dateien: dabei.length,
}, null, 2) + '\n');
console.log('');
nummerMerken(WURZEL, dabei.map((d) => d.rel));
console.log('✅ Veroeffentlicht.');

/* ⭐ Gedächtnis-Spiegel (17.09.2026): was eben ausgeliefert wurde, steht danach
   auch lesbar in seinem Obsidian-Gedächtnis. Elias am 16.09.2026: „ja mein
   gedächtnis soll immer auf dem aktuellsten stand sein mit allem". Hier und
   nicht als eigener Routinenschritt, damit es keine zweite Stelle gibt, die
   man vergisst. ⚠️ Scheitert der Spiegel, ist die Auslieferung trotzdem
   geschehen — deshalb nur eine laute Warnung, kein Fehlercode. */
try {
  execSync('node "' + path.join(WURZEL, 'werkzeuge', 'gedaechtnis-spiegel.mjs') + '"', { cwd: WURZEL, stdio: 'inherit' });
} catch (e) {
  console.error('⚠️ Gedächtnis-Spiegel NICHT nachgezogen — von Hand: node werkzeuge/gedaechtnis-spiegel.mjs');
}
