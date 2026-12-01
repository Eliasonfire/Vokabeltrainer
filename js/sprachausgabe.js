/* sprachausgabe.js -- Sprachausgabe ueber die Web Speech API
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== TTS (Browser Web Speech API) =====================

   ⚠️ Diese Datei hatte bis zum 16.08.2026 KEINEN einzigen Fehlerpfad: schlug
   `speak()` fehl, passierte nichts - kein Ton, keine Meldung, kein Eintrag in
   der Konsole. Elias am 16.08.: "ich habe eben auf dem tablet geübt und wollte
   bei einer kartekarte den sound des wortes abspielen lassen, ging aber nicht.
   ton war an und ich hab auf handy probiert, da ging es aber beim tablet
   funktioniert es irgendwie nicht."

   Genau das ist die Sorte Fehler, die man nicht einkreisen kann: auf dem Gerät
   ist nichts zu sehen, und aus der Ferne ist nichts zu messen. Deshalb meldet
   die Ausgabe jetzt, WARUM sie schweigt.

   ⭐ Die Sprachausgabe gehoert dem GERAET, nicht der App. Eine Stimme, die auf
   dem Handy da ist, muss auf dem Tablet nicht existieren - und `SETTINGS`
   (mit `voiceURI`) wird zwischen beiden Geraeten abgeglichen. Eine auf dem
   Handy gewaehlte Stimme kann auf dem Tablet also ins Leere zeigen. */

let ARABIC_VOICES = [];

/* ⭐⭐ ARABISCH OHNE STIMMENLISTE — der Knopf „Arabisch testen" (v575, 23.09.2026).

   Elias hat in der Nacht auf den 23.09. Arabisch auf BEIDEN Geräten
   installiert (Pixel: „Sprachdienste von Google", Stimme II gewählt; Tablet:
   das Samsung-Modul zeigt „Arabisch (MSA)" als installiert) — und die App
   blieb stumm: „ich habe hier die stimme ausgewählt aber beim hörmodus bekomme
   ich immer noch die fehlermeldung", dann „geht immer noch nicht". Seine
   Diagnose danach (03:40): „keine arabische unter 92 Stimmen" — dieselbe Zahl
   wie vor der Installation.

   ⭐ Der Grund liegt in Chrome, nicht hier (gelesen im Quelltext von
   TtsPlatformImpl.java): in die Stimmenliste kommen nur Sprachen, die das
   Sprachmodul MIT Land meldet (`isLanguageAvailable(locale) > 0`). Beide
   Module führen allgemeines Arabisch ohne Land (Google „ar-XA", Samsung
   „MSA") — es fällt aus der Liste, obwohl es installiert ist. Beim Sprechen
   reicht Chrome `lang` dagegen direkt ans Modul weiter. Eine Äußerung mit
   `lang = 'ar-SA'` OHNE Stimme erreicht das installierte Arabisch also
   vermutlich trotzdem. ⚠️ Vermutung aus dem Quelltext, auf seinen Geräten
   NICHT gemessen — genau deshalb der Test.

   ⛔ Warum die App nicht einfach ohne Liste losspricht: sie kann „arabisch
   gesprochen" nicht von „arabischer Text, deutsch vorgelesen" unterscheiden.
   Genau das passierte am 22.09., und seit v570 gilt sein Auftrag, statt mit
   einer nicht-arabischen Stimme zu sprechen die Meldung mit dem Weg zu zeigen
   (siehe speakArabic). Also entscheidet ER, mit dem Ohr, einmal je Gerät:
   „Arabisch testen" (Einstellungen → Hören) spricht einen Satz ohne Stimme,
   und er antwortet Ja oder Nein. (Den Knopf habe ich vorgeschlagen, nicht er.)

   ⭐ Der Schlüssel gehört dem GERÄT und wird absichtlich NICHT abgeglichen
   (er steht nicht in SYNC_SCHLUESSEL, js/sync.js): auf dem Handy kann Arabisch
   klingen und auf dem Tablet nicht. Eingetragen mit Grund in
   pruefe-abgleich.mjs, pruefe-kreislaeufe.mjs und pruefe-sicherung.mjs.
   Bewacht von werkzeuge/pruefe-sprachausgabe.mjs, samt Störtest. */
const ARABISCH_OHNE_LISTE = 'vt_arabischOhneListe';

/** Hat er auf DIESEM Gerät bestätigt, dass Arabisch ohne Stimmenliste klingt? */
function arabischOhneListe(){
  const v = LS.get(ARABISCH_OHNE_LISTE, null);
  return !!(v && v.ja === true);
}

/** Seine Antwort auf „Klang das arabisch?" merken — mit Zeit, für die Diagnose.
 *  Ein Nein bleibt als `ja:false` stehen, statt den Schlüssel zu löschen: dann
 *  sagt die Diagnose „verneint am …" und nicht „nie getestet". */
function arabischOhneListeMerken(ja){
  LS.set(ARABISCH_OHNE_LISTE, { ja: !!ja, am: new Date().toISOString() });
}

/* Immer frisch nachsehen statt der zwischengespeicherten Liste zu glauben:
   Android fuellt `getVoices()` verzoegert, und die Liste aendert sich, wenn
   der Nutzer eine Stimme nachinstalliert. */
function arabischeStimmen(){
  if (!('speechSynthesis' in window)) return [];
  const alle = speechSynthesis.getVoices() || [];
  return alle.filter(v => v.lang && v.lang.toLowerCase().startsWith('ar'));
}

function loadVoices(){
  ARABIC_VOICES = arabischeStimmen();
  const sel = document.getElementById('voiceSelect');
  if (sel){
    sel.innerHTML = ARABIC_VOICES.length
      ? ARABIC_VOICES.map(v=>`<option value="${v.voiceURI}">${v.name} (${v.lang})</option>`).join('')
      /* ⛔ „System-Standard wird genutzt" stand hier bis zum 22.09.2026 und war
         irreführend: genutzt wird dann irgendeine der Stimmen des Geräts, und
         die liest arabischen Text deutsch vor. Seit v570 spricht die App in
         diesem Fall gar nicht mehr, sondern nennt den Weg — die Auswahl sagt
         jetzt dasselbe. Elias' Diagnose: „keine arabische unter 92 Stimmen".
         ⚠️ Seit v575 heißt es „gemeldet", nicht „auf diesem Gerät": auf
         seinen beiden Geräten IST Arabisch installiert, Chrome meldet es nur
         nicht (siehe ARABISCH_OHNE_LISTE oben). */
      /* Kurz, weil die Auswahl auf dem Pixel (448 px) nach ~45 Zeichen
         abschneidet — der Knopf „Arabisch testen" steht direkt darunter. */
      : (arabischOhneListe()
          ? `<option value="">Arabisch per Test bestätigt</option>`
          : `<option value="">Keine arabische Stimme gemeldet</option>`);
    /* Nur setzen, wenn es die Stimme auf DIESEM Geraet ueberhaupt gibt.
       Sonst stuende im Feld ein leerer Wert, und ein spaeteres Antippen der
       Auswahl schriebe ihn in die abgeglichenen Einstellungen zurueck. */
    if (SETTINGS.voiceURI && ARABIC_VOICES.some(v=>v.voiceURI===SETTINGS.voiceURI)){
      sel.value = SETTINGS.voiceURI;
    }
  }
}
if ('speechSynthesis' in window){
  speechSynthesis.onvoiceschanged = loadVoices;
  loadVoices();
}

/* Die Fehlercodes der Web Speech API in Saetze uebersetzen, die sagen, was zu
   TUN ist. `interrupted` und `canceled` kommen von unserem eigenen cancel()
   weiter unten und sind KEIN Fehler - dafuer gibt es bewusst keine Meldung. */
/* ⭐ DER WEG ZUM INSTALLIEREN, und zwar der, der auf SEINEM Gerät gilt.

   Elias liest die Meldung auf dem Handy oder dem Tablet — beides Android
   (gemessen 22.09.2026: Pixelverhältnis 3 bzw. 1,75, beide „installierte App
   (standalone)"). Ein allgemeines „in den Geräte-Einstellungen nachrüsten"
   lässt ihn suchen; der Pfad steht deshalb ausgeschrieben.

   ⛔ Kein Link und kein Knopf, der irgendwo hinführt: eine Seite kann die
   Sprachausgabe-Einstellungen des Geräts nicht öffnen, und ein Knopf, der
   nichts tut, ist schlimmer als ein Satz, der den Weg nennt.
   ⚠️ Die Erkennung ist bewusst grob und nennt im Zweifel BEIDE Wege — ein
   falsch geratener Pfad schickt ihn in ein Menü, das es nicht gibt.
   [[kann_ist_nicht_ist]] */
function stimmeFehltText(nachTest){
  const ua = String((navigator && navigator.userAgent) || '');
  const android = /Android/i.test(ua);
  const apple = /iPhone|iPad|iPod/i.test(ua);
  /* ⛔ Seit v573 KEIN Herstellerpfad mehr. Bis v572 stand hier für jedes
     Android-Gerät der Samsung-Weg („Allgemeine Verwaltung"). Elias am
     23.09.2026: „ich habe ein pixel 10 pro xl und samsung galaxy tablet S9
     ultra" — auf dem Pixel gibt es dieses Menü nicht. Genau der Fall aus dem
     Kommentar oben.
     Unterscheiden lässt sich das hier nicht: Chrome nennt im userAgent statt
     des Modells nur „K" (User-Agent-Reduktion). Das ist bekannt, auf seinen
     Geräten aber NICHT gemessen — die Diagnose führt den userAgent nicht. Die
     Suche in den Einstellungen gibt es auf beiden Geräten.
     ⚠️ Auch die Wörter hier (Zahnrad, „Sprachdaten installieren") sind nicht
     auf seinen Geräten nachgesehen. Nennt er andere, hier eintragen.
     Bewacht von werkzeuge/pruefe-sprachausgabe.mjs.

     ⭐ Seit v575 steht der Test VOR dem Weg zum Installieren: auf seinen
     beiden Geräten ist Arabisch installiert, nur meldet Chrome es nicht
     (siehe ARABISCH_OHNE_LISTE oben). „Dieses Gerät hat keine arabische
     Stimme" stimmte dort nie — es heißt jetzt „meldet der App".
     `nachTest` = er hat im Test „Nein" gesagt; dann nur noch der Weg.

     ⚠️ Auch der Satz für unbekannte Geräte führt jetzt über die Suche. Ein
     Helfer vermutete am 23.09.2026, Chrome fordere auf dem großen Tablet die
     Desktop-Seite an — dann fehlt „Android" im userAgent, und hier stand der
     Menüname „Text-zur-Sprache", den es auf dem Tablet so nicht gibt.
     Vermutung, nicht gemessen; die Suche stimmt in beiden Fällen. */
  const anfang = nachTest
    ? 'Dann fehlt Arabisch in der Sprachausgabe dieses Geräts. '
    : 'Dieses Gerät meldet der App keine arabische Stimme — deshalb kein Ton. '
      + 'Ist Arabisch schon installiert: in der App unter Einstellungen → Hören auf „Arabisch testen" tippen. ';
  if (android)
    return anfang + 'Zum Installieren die Einstellungen des Geräts öffnen und oben nach „Sprachausgabe" suchen. '
         + 'Dort beim Sprachmodul (Google oder Samsung) aufs Zahnrad tippen → Sprachdaten installieren → '
         + 'Arabisch. Danach hier „Arabisch testen".';
  if (apple)
    return anfang + 'Zum Installieren: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Arabisch laden. '
         + 'Danach die App einmal schließen und neu öffnen.';
  return anfang + 'Zum Installieren in den Einstellungen des Geräts nach „Sprachausgabe" suchen und dort '
       + 'Arabisch nachinstallieren. Danach hier „Arabisch testen".';
}

function tonFehlertext(code, stimmenZahl){
  switch (code){
    case 'interrupted':
    case 'canceled':              return null;
    case 'not-allowed':           return 'Der Browser hat den Ton blockiert — Seite antippen und noch einmal probieren.';
    case 'language-unavailable':
    case 'voice-unavailable':     return stimmeFehltText();
    case 'audio-busy':            return 'Der Ton ist gerade belegt — einen Moment warten.';
    case 'synthesis-unavailable':
    case 'synthesis-failed':      return 'Die Sprachausgabe des Geräts hat abgelehnt.';
    default:
      return stimmenZahl
        ? 'Sprachausgabe fehlgeschlagen (' + (code || 'ohne Angabe') + ')'
        : stimmeFehltText();
  }
}

/* ⭐ EIGENE STIMMEN (30.11.2026). Elias, 26.11.2026: „kannst du die gebündelten stimmen auch in mein
   vokabeltrainer arabisch rein machen jetzt schon? oder geht nicht?“ — und schon am 25.11.2026: „die stimmen
   sollen auch zum vokabeltrainer kommen übrigens. in den einstellungen soll man einstellen welche stimme man
   nehmen möchte“. Übernommen aus Talib (G:\1. Workspace\Arabisch-App\js\sprachausgabe.js, Stand 26.11.2026),
   dort nachzulesen, warum jede Regel so ist (Freigabe des Abspielers, Hörprobe beim Wechsel, Zähler).
   Vier Stimmen von Google Cloud TTS (Chirp 3 HD): Alnilam, Sadaltager (männlich), Autonoe, Leda (weiblich).
   Die Aufnahmen liegen je Stimme in Bündeln (ton/app/<stimme>/b001.mp3 …), ton/app/<stimme>/verzeichnis.json
   sagt je Schlüssel [Bündel, Anfang, Länge]; gebaut von werkzeuge/stimme/buendeln.mjs. Steht ein Text darin,
   spielt die App die Aufnahme, sonst spricht wie bisher die Stimme des Geräts — auch wenn die Datei nicht kommt
   (kein Netz, Fehler). Ohne ton/app/stimmen.json ist alles wie vor diesem Tag.
   ⛔ tonText und tonSchluessel stehen gleich in werkzeuge/stimme/ton-schluessel.mjs (test-stimme.mjs) und in
   Talib: derselbe Text hat in beiden Apps denselben Schlüssel, darum lassen sich Talibs Aufnahmen übernehmen.
   Eigener Speicher TON_SPEICHER, den sw.js beim Wechsel der Fassung nicht löscht. */
const TON_SPEICHER = 'vt-ton';
/* Die gewählte Stimme steht in SETTINGS.tonStimme ('geraet' = Stimme des Geräts). Anders als in Talib (dort nur
   dieses Gerät) läuft sie damit im Geräteabgleich und in der Sicherung mit — Elias' Ziel für den Vokabeltrainer:
   „ich will das handy und tablet die beiden komplett identische daten haben“ (js/sync.js). */
/* Vorgabe Leda wie in Talib (Elias, 26.11.2026, für Talib: „jeder der neu in die app kommt soll Leda als
   standart sprecher haben“). Für den Vokabeltrainer übernommen von Claude; die Wahl steht unter
   Einstellungen → Hören → „Vorlesestimme“. */
const TON_VORGABE = 'leda';
let TON = null;                      // { stand, stimme, verzeichnis: { Schlüssel: [Bündel, Anfang, Länge] } }
let TON_STIMMEN = null;              // Inhalt von ton/app/stimmen.json
const TON_ZAEHLER = { aufnahme: 0, ohneVerzeichnis: 0, ohneText: 0, fehlt: 0, abgelehnt: 0, lade: 0 };  // siehe tonDiagnose
let TON_OHNE_TEXT = '';              // Anfang des letzten Textes, für den es keine Aufnahme gab
function tonText(roh){
  return String(roh || '').normalize('NFC').replace(/\s+/g, ' ').trim();
}
function tonSchluessel(text){
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++){
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function tonGewaehlt(){
  return (typeof SETTINGS !== 'undefined' && SETTINGS && SETTINGS.tonStimme) || TON_VORGABE;
}
/* Für die Zähler: warum die Gerätestimme spricht, obwohl eine eigene Stimme gewählt ist. */
function tonGeraetZaehlen(text){
  if (!TON_STIMMEN || tonGewaehlt() === 'geraet') return;
  if (!TON) TON_ZAEHLER.ohneVerzeichnis++;
  else { TON_ZAEHLER.ohneText++; TON_OHNE_TEXT = tonText(text).slice(0, 24); }
}
/* JSON vom Netz; ohne Netz aus TON_SPEICHER, damit die Aufnahmen auch offline spielen. Die Anmeldeseite
   (Cloudflare Access) ist kein JSON und zählt darum als „nicht da“. */
async function tonJson(adresse){
  let speicher = null;
  try { speicher = await caches.open(TON_SPEICHER); } catch (e){ speicher = null; }
  try {
    const r = await fetch(adresse);
    if (r.ok && /json/.test(r.headers.get('content-type') || '')){
      if (speicher) speicher.put(adresse, r.clone()).catch(e => stillerFehler('Stimme: Verzeichnis nicht gespeichert', e));
      return await r.json();
    }
  } catch (e){ /* ohne Netz: Vorrat */ }
  try { const da = speicher && await speicher.match(adresse); return da ? await da.json() : null; } catch (e){ /* Vorrat fehlt oder ist kaputt: dann ohne Aufnahme, es spricht die Gerätestimme */ return null; }
}
function tonStimmenLaden(){
  if (typeof fetch !== 'function' || typeof caches === 'undefined') return;
  tonJson('ton/app/stimmen.json').then(d => {
    if (!d || typeof d.stand !== 'string' || !Array.isArray(d.stimmen) || !d.stimmen.length) return;
    TON_STIMMEN = d;
    tonWahlZeigen();
    tonVerzeichnisLaden();
    tonAltesLoeschen(d.stand);
  }).catch(e => stillerFehler('Stimme: stimmen.json', e));
}
tonStimmenLaden();
/* Antwort (Versprechen): true, sobald das Verzeichnis der gewählten Stimme da ist. */
function tonVerzeichnisLaden(){
  TON = null;
  const st = TON_STIMMEN && TON_STIMMEN.stimmen.find(s => s.id === tonGewaehlt());
  if (!st) return Promise.resolve(false);            // „Stimme des Geräts“ gewählt
  TON_ZAEHLER.lade++;
  return tonJson('ton/app/' + st.id + '/verzeichnis.json?v=' + TON_STIMMEN.stand).then(v => {
    if (!v || tonGewaehlt() !== st.id) return false;
    TON = { stand: TON_STIMMEN.stand, stimme: st.id, verzeichnis: v };
    return true;
  });
}
/* Hörprobe beim Wechsel (aus Talib, 26.11.2026): „Arabisch testen“ prüft mit Absicht immer die Stimme des
   GERÄTS; darum liest die neu gewählte Stimme sofort einen Satz vor. */
function tonProbe(){
  if (typeof speakArabic !== 'function') return;
  const liste = (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA)) ? VOCAB_DATA : [];
  const mitTon = TON ? liste.find(x => x && typeof x.sentAr === 'string' && tonAdresse(x.sentAr)) : null;
  const text = mitTon ? mitTon.sentAr : (typeof arabischProbeText === 'function' ? arabischProbeText() : '');
  if (text) speakArabic(text);
}
/* Einstellungen → Hören → „Vorlesestimme“: die vier Stimmen und die Stimme des Geräts. */
function tonWahlZeigen(){
  const wahl = document.getElementById('tonStimmeWahl'), zeile = document.getElementById('zeileTonStimme');
  if (!wahl || !zeile || !TON_STIMMEN) return;
  wahl.innerHTML = '';
  for (const s of TON_STIMMEN.stimmen){
    const o = document.createElement('option');
    o.value = s.id;
    o.textContent = s.name + (s.geschlecht === 'w' ? ' (weiblich)' : ' (männlich)');
    wahl.appendChild(o);
  }
  const g = document.createElement('option');
  g.value = 'geraet'; g.textContent = 'Stimme des Geräts';
  wahl.appendChild(g);
  wahl.value = TON_STIMMEN.stimmen.some(s => s.id === tonGewaehlt()) ? tonGewaehlt() : 'geraet';
  wahl.onchange = () => {
    SETTINGS.tonStimme = wahl.value;
    saveSettings();
    tonStopp();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const gewollt = wahl.value;
    /* Noch innerhalb der Berührung: gibt den Abspieler frei, auch wenn vorher „Stimme des Geräts“ galt. */
    if (gewollt !== 'geraet') tonFreigeben(true);
    /* Erst wenn das Verzeichnis da ist, und nur für die zuletzt gewählte Stimme (schnelles Umschalten). */
    tonVerzeichnisLaden().then(() => { if (wahl.value === gewollt) tonProbe(); });
  };
  zeile.classList.remove('hidden');
}
/* Bündel eines älteren Stands (neu gebündelt) aus dem Vorrat nehmen. */
function tonAltesLoeschen(stand){
  caches.open(TON_SPEICHER).then(c => c.keys().then(ks => ks.forEach(k => {
    if (!k.url.includes('v=' + stand) && !/stimmen\.json$/.test(k.url)) c.delete(k);
  }))).catch(e => stillerFehler('Stimme: alte Bündel aufräumen', e));
}
function tonStelle(text){
  if (!TON) return null;
  const e = TON.verzeichnis[tonSchluessel(tonText(text))];
  if (!Array.isArray(e) || e.length !== 3) return null;
  return { url: 'ton/app/' + TON.stimme + '/b' + String(e[0]).padStart(3, '0') + '.mp3?v=' + TON.stand, anfang: e[1], laenge: e[2] };
}
/* Wahr (eine Zeichenkette), wenn es für den Text eine Aufnahme gibt; die Aufrufer fragen nur danach. */
function tonAdresse(text){
  const s = tonStelle(text);
  return s ? s.url + '#' + s.anfang : '';
}
const TON_UNTERWEGS = new Map();     // gleichzeitige Anfragen an dasselbe Bündel teilen sich einen Abruf
/* ⭐ BÜNDEL IM ARBEITSSPEICHER (01.12.2026). Elias: „die 4 stimmen [sind] zwar da … und direkt dann auch ein
   Wort in der Stimme gesprochen …, jedoch dann die karteikarten weiterhin in der Geräte Stimme gesprochen“ —
   nach dem Neustart der App stimmte es plötzlich; dasselbe bei einem Freund in Talib.
   Vermutete Ursache (am Rechner nachgestellt, NICHT auf einem iPhone gemessen): spieleTon() holte das Bündel
   mit `await` aus dem Vorrat und rief play() erst danach — also nicht mehr in der Berührung. Ob das iPhone das
   erlaubt, hing allein daran, ob der Abspieler vorher schon einmal wirklich frei geworden war (tonFreigeben);
   sonst lehnte es ab, und es sprach die Gerätestimme. Jetzt liegen geholte Bündel auch hier im Speicher, und
   liegt die Aufnahme schon da, startet play() noch IN der Berührung, ohne ein einziges `await` davor.
   tonVorladen() füllt das beim Beginn einer Lernrunde. Höchstens TON_IM_SPEICHER_MAX Bündel (je etwa 200 KB). */
const TON_IM_SPEICHER = new Map();
const TON_IM_SPEICHER_MAX = 60;
function tonMerken(url, blob){
  if (!blob) return blob;
  TON_IM_SPEICHER.delete(url);
  TON_IM_SPEICHER.set(url, blob);
  while (TON_IM_SPEICHER.size > TON_IM_SPEICHER_MAX) TON_IM_SPEICHER.delete(TON_IM_SPEICHER.keys().next().value);
  return blob;
}
function tonBuendel(url){
  if (TON_IM_SPEICHER.has(url)) return Promise.resolve(TON_IM_SPEICHER.get(url));
  if (TON_UNTERWEGS.has(url)) return TON_UNTERWEGS.get(url);
  const p = (async () => {
    let speicher = null;
    try { speicher = await caches.open(TON_SPEICHER); const da = await speicher.match(url); if (da) return tonMerken(url, await da.blob()); }
    catch (e){ speicher = null; }
    const r = await fetch(url);
    if (!r.ok || !/^audio\//.test(r.headers.get('content-type') || '')) return null;
    if (speicher) await speicher.put(url, r.clone()).catch(e => stillerFehler('Stimme: Bündel nicht gespeichert', e));
    return tonMerken(url, await r.blob());
  })().finally(() => TON_UNTERWEGS.delete(url));
  TON_UNTERWEGS.set(url, p);
  return p;
}
async function tonHolen(stelle){
  const b = await tonBuendel(stelle.url);
  return b ? b.slice(stelle.anfang, stelle.anfang + stelle.laenge, 'audio/mpeg') : null;
}
/* Lädt die Bündel zu diesen Texten im Hintergrund, eins nach dem anderen, ohne zu spielen. */
function tonVorladen(texte){
  if (!TON || !Array.isArray(texte)) return;
  const urls = [...new Set(texte.filter(Boolean).map(tonStelle).filter(Boolean).map(s => s.url))];
  (async () => { for (const u of urls){ try { await tonBuendel(u); } catch (e){ /* später beim Antippen */ } } })();
}
/* EIN Abspieler für alles. Er wird frei, sobald er einmal INNERHALB einer Berührung gespielt hat (stille.wav).
   Aus Talib (26.11.2026): auf das LOSLASSEN horchen (touchend, pointerup, click, keydown), und zwar so lange,
   bis wirklich etwas gespielt hat (TON_FREI) — nie nach einem bloßen Versuch aufhören. */
const TON_SPIELER = (typeof Audio === 'function') ? new Audio() : null;
let TON_URL = '';
let TON_FREI = false;                // der Abspieler hat schon einmal wirklich gespielt
let TON_LETZTER = null;              // für die Diagnose: { art: 'ok' | 'nein' | 'fehlt', stimme, grund }
const TON_BERUEHRUNG = ['touchend', 'pointerup', 'click', 'keydown'];
function tonFreiMerken(){
  if (TON_FREI) return;
  TON_FREI = true;
  for (const e of TON_BERUEHRUNG) document.removeEventListener(e, tonFreigeben, true);
}
function tonFreigeben(sofort){
  /* Erst wenn es Aufnahmen gibt: ein stiller Ton hielte sonst grundlos fremde Musik an. */
  if (TON_FREI || !TON_SPIELER) return;
  if (!TON && sofort !== true) return;
  if (TON_SPIELER._anlauf || TON_SPIELER._fertig) return;
  const stille = /stille\.wav$/;
  if (!stille.test(String(TON_SPIELER.src || ''))) TON_SPIELER.src = 'stille.wav';
  let p = null;
  try { p = TON_SPIELER.play(); } catch (e){ p = null; }
  if (!p || typeof p.then !== 'function') return;
  p.then(() => {
    tonFreiMerken();
    if (!TON_SPIELER._anlauf && !TON_SPIELER._fertig && stille.test(String(TON_SPIELER.src || ''))) TON_SPIELER.pause();
  }, () => { /* abgelehnt oder von einer Aufnahme überholt: bei der nächsten Berührung wieder */ });
}
if (TON_SPIELER) for (const e of TON_BERUEHRUNG) document.addEventListener(e, tonFreigeben, true);
/* Eine Zeile für die Diagnosekarte: welche Stimme gilt und ob Aufnahmen wirklich spielen. */
function tonDiagnose(){
  const wahl = tonGewaehlt();
  const z = TON_ZAEHLER;
  const zahlen = ' · seit dem Öffnen: Aufnahme ' + z.aufnahme + '×, Gerätestimme ' + (z.ohneVerzeichnis + z.ohneText + z.fehlt + z.abgelehnt) + '×'
    + ' (Verzeichnis fehlte ' + z.ohneVerzeichnis + ', Text ohne Aufnahme ' + z.ohneText + (TON_OHNE_TEXT ? ' [' + TON_OHNE_TEXT + ']' : '')
    + ', Datei kam nicht ' + z.fehlt + ', abgelehnt ' + z.abgelehnt + ')'
    + ' · Verzeichnis-Ladeversuche ' + z.lade;
  if (!TON_STIMMEN) return 'keine Aufnahmen geladen (ton/app/stimmen.json kam nicht) — es spricht die Stimme des Geräts' + zahlen;
  if (wahl === 'geraet') return 'gewählt: Stimme des Geräts' + zahlen;
  return 'gewählt: ' + wahl
    + ' · Verzeichnis ' + (TON && TON.stimme === wahl ? 'geladen' : 'NICHT geladen')
    + ' · Abspieler ' + (TON_FREI ? 'frei' : 'noch nicht frei')
    + ' · letzte Aufnahme: ' + (!TON_LETZTER ? 'noch keine'
      : TON_LETZTER.art === 'ok' ? 'gespielt (' + TON_LETZTER.stimme + ')'
      : TON_LETZTER.art === 'nein' ? 'abgelehnt (' + TON_LETZTER.grund + ', ' + TON_LETZTER.stimme + ')'
      : 'Datei kam nicht')
    + zahlen;
}
function tonStopp(){
  if (!TON_SPIELER) return;
  try { TON_SPIELER.pause(); } catch (e){ /* nichts zu unterbrechen */ }
  if (TON_SPIELER._fertig){ const f = TON_SPIELER._fertig; TON_SPIELER._fertig = null; f(); }
}
/* Spielt die Aufnahme. Antwort: true, sobald sie läuft; false, wenn es keine gibt oder sie nicht kommt —
   dann spricht der Aufrufer mit der Gerätestimme. `beiEnde` kommt genau einmal: am Ende, bei einem Fehler
   oder wenn ein anderer Ton sie abbricht. `tempo` wie bei der Gerätestimme (0.85 = normal). */
async function spieleTon(text, tempo, beiEnde){
  const stelle = tonStelle(text);
  if (!stelle || !TON_SPIELER) return false;
  const meiner = (spieleTon._nr = (spieleTon._nr || 0) + 1);
  let datei = null;
  /* ⛔ Liegt das Bündel schon im Arbeitsspeicher, KEIN await bis zum play() — sonst ist die Berührung vorbei
     (siehe TON_IM_SPEICHER oben). */
  const schonDa = TON_IM_SPEICHER.get(stelle.url);
  if (schonDa) datei = schonDa.slice(stelle.anfang, stelle.anfang + stelle.laenge, 'audio/mpeg');
  else {
    try { datei = await tonHolen(stelle); } catch (e){ datei = null; }
    if (meiner !== spieleTon._nr) return true;      // ein neuerer Ton ist unterwegs: nichts nachsprechen
  }
  if (!datei){ TON_LETZTER = { art: 'fehlt' }; TON_ZAEHLER.fehlt++; return false; }
  tonStopp();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (TON_URL) URL.revokeObjectURL(TON_URL);
  TON_URL = URL.createObjectURL(datei);
  let einmal = false;
  const fertig = () => { if (einmal) return; einmal = true; TON_SPIELER._fertig = null; if (beiEnde) beiEnde(); };
  TON_SPIELER.onended = fertig;
  TON_SPIELER.onerror = fertig;
  TON_SPIELER.src = TON_URL;
  TON_SPIELER.playbackRate = (typeof tempo === 'number' && tempo > 0) ? Math.min(1.5, Math.max(0.5, tempo / 0.85)) : 1;
  const stimme = TON ? TON.stimme : '';
  TON_SPIELER._anlauf = meiner;                   // tonFreigeben() fährt jetzt nicht dazwischen
  try { await TON_SPIELER.play(); }
  catch (e){
    if (meiner !== spieleTon._nr){ if (!einmal){ einmal = true; if (beiEnde) beiEnde(); } return true; }
    if (TON_SPIELER._anlauf === meiner) TON_SPIELER._anlauf = 0;
    TON_SPIELER.onended = TON_SPIELER.onerror = null;
    TON_LETZTER = { art: 'nein', stimme, grund: (e && e.name) || '?' };
    TON_ZAEHLER.abgelehnt++;
    return false;
  }
  if (TON_SPIELER._anlauf === meiner) TON_SPIELER._anlauf = 0;
  TON_SPIELER._fertig = fertig;
  TON_LETZTER = { art: 'ok', stimme };
  TON_ZAEHLER.aufnahme++;
  tonFreiMerken();
  return true;
}

/* `probe` = der Knopf „Arabisch testen": sprechen, als wäre Arabisch ohne
   Liste schon bestätigt — genau so, wie die App es nach seinem Ja tut. Der
   Test geht also durch DIESELBEN Wachen (onend, 1400-ms-Uhr) wie jedes Wort. */
/* `tempo` (17.11.2026, optional): Sprechtempo statt der üblichen 0,85 — der
   Hörmodus spricht langsamer, wenn die Schnecken-Taste gedrückt wird
   (hoerAbspielen(true) in js/hoeren.js, seit 23.11.2026). */
/* `zweiterVersuch` (22.11.2026): intern, siehe u.onerror. */
function speakArabic(text, probe, tempo, zweiterVersuch){
  /* Eigene Stimme zuerst (oben, 30.11.2026). Die Probe „Arabisch testen“ prüft die Stimme des GERÄTS und
     nimmt darum nie die Aufnahme. */
  /* `typeof`: Prüfstände schneiden speakArabic einzeln aus (werkzeuge/pruefe-sprachausgabe.mjs). */
  if (probe !== true && !zweiterVersuch && !speakArabic._geraet && typeof tonAdresse === 'function'){
    if (tonAdresse(text)){
      spieleTon(text, tempo).then(ok => {
        if (ok) return;
        speakArabic._geraet = true;
        try { speakArabic(text, probe, tempo); } finally { speakArabic._geraet = false; }
      });
      return;
    }
    tonGeraetZaehlen(text);
  }
  if (typeof tonStopp === 'function') tonStopp();
  if (!('speechSynthesis' in window)){
    toast('Sprachausgabe wird von diesem Browser nicht unterstützt');
    return;
  }
  const jetzt = arabischeStimmen();
  if (jetzt.length) ARABIC_VOICES = jetzt;
  /* ⭐ v575: Keine Stimme in der Liste, aber er hat auf diesem Gerät gehört,
     dass es arabisch klingt → ohne Stimme sprechen, nur mit `lang`. Begründung
     bei ARABISCH_OHNE_LISTE oben. */
  const ohneListe = !ARABIC_VOICES.length && (probe === true || arabischOhneListe());

  /* ⭐⭐ KEINE ARABISCHE STIMME: SOFORT SAGEN, NICHT ERST NACH 1,4 SEKUNDEN.

     Elias' Diagnose vom 22.09.2026, auf BEIDEN Geräten gleich:
     „Arabische Stimmen: keine arabische unter 92 Stimmen". Es ist also kein
     Fehler der App — auf keinem seiner Geräte ist eine arabische Stimme
     installiert. Trotzdem nahm die App die Äußerung entgegen, der Browser
     griff sich irgendeine der 92 Stimmen, und heraus kam arabischer Text,
     deutsch vorgelesen. Erst 1,4 Sekunden später kam die Meldung.

     Sein Auftrag: die App soll es am Lautsprecherknopf sagen und den Weg zum
     Installieren nennen, statt stumm mit einer nicht-arabischen Stimme zu
     sprechen.

     ⛔ Der Sprechversuch entfällt hier bewusst. Ein Wort in deutscher
     Aussprache ist beim Vokabellernen schlimmer als gar kein Ton: er würde
     sich die falsche Lautung einprägen. [[vokabeln_sind_der_teuerste_teil]]

     ⚠️ Geprüft wird die FRISCH gelesene Liste, nicht die gemerkte: Android
     liefert die Stimmen verzögert nach, und eine alte leere Liste würde die
     Ansage auch dann zeigen, wenn inzwischen eine Stimme da ist.
     [[eingefrorenes_feld_ist_kein_zustand]]

     ⭐ Seit v575 mit EINER Ausnahme: er hat auf diesem Gerät per „Arabisch
     testen" gehört, dass es ohne Liste arabisch klingt (`ohneListe`). Die
     Regel oben bleibt damit unangetastet — nur entscheidet jetzt sein Ohr,
     nicht mehr Chromes Liste, ob die Stimme arabisch ist. */
  if (!ARABIC_VOICES.length && !ohneListe){
    toast(stimmeFehltText());
    return;
  }

  speechSynthesis.cancel();
  /* ⚠️ Android laesst `speechSynthesis` gelegentlich PAUSIERT zurueck - etwa
     nachdem die App im Hintergrund war. Danach nimmt speak() die Aeusserung
     entgegen und sagt nichts, ohne Fehler. resume() kostet nichts, wenn gar
     nichts pausiert ist. */
  if (speechSynthesis.paused) speechSynthesis.resume();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-SA';
  const gewaehlt = ARABIC_VOICES.find(v=>v.voiceURI===SETTINGS.voiceURI) || ARABIC_VOICES[0];
  if (gewaehlt && !zweiterVersuch) u.voice = gewaehlt;
  /* Bei `ohneListe` bleibt `u.voice` absichtlich leer (die Liste ist ja leer):
     dann reicht Chrome nur `lang` ans Sprachmodul des Geräts weiter. */
  u.rate = (typeof tempo === 'number' && tempo > 0) ? tempo : 0.85;
  /* Ohne Liste gibt es keine „andere Stimme", die man wählen könnte — der Weg
     zurück ist der Test, bei dem er „Nein" sagen kann. */
  const KEIN_TON_OHNE_LISTE = 'Kein Ton — die Sprachausgabe des Geräts hat nichts gesprochen. '
    + 'Zum Prüfen: Einstellungen → Hören → „Arabisch testen".';

  let gemeldet = false;
  let begonnen = 0;
  speakArabic._aktuell = u;
  u.onstart = ()=>{ gemeldet = true; begonnen = Date.now(); };
  u.onerror = (e)=>{
    /* Ohne Liste, aber bestätigt, zählt wie „eine Stimme ist da": ein
       unbekannter Fehler nennt dann seinen Code statt des Installierwegs. */
    const code = e && e.error;
    /* ⭐ ZWEITER VERSUCH (22.11.2026). Elias, mit Bildern aus beiden Apps (Arabisch
       03:16, Russisch 03:19, beide „Die Sprachausgabe des Geräts hat abgelehnt."):
       „Ich hab keine sprachausgabe plötzlich, das muss später auch gefixt werden",
       dann „Fix das". Beide Sprachmodule waren seit dem 17.11. unverändert — der
       Code `synthesis-failed` kommt vom Sprachdienst des Geräts. Ein bekannter
       Auslöser ist eine gewählte Stimme, die das Gerät nicht mehr bereitstellt
       (meine Annahme, auf seinem Gerät NICHT gemessen). Darum einmal neu: ohne
       `u.voice`, nur mit `lang`, nach einem frischen cancel(). Erst wenn auch das
       scheitert, kommt die Meldung — mit dem Rat, das Gerät neu zu starten. */
    if ((code === 'synthesis-failed' || code === 'synthesis-unavailable') && !zweiterVersuch){
      gemeldet = true;
      clearTimeout(speakArabic._uhr);
      setTimeout(()=>speakArabic(text, probe, tempo, true), 200);
      return;
    }
    let txt = tonFehlertext(code, ARABIC_VOICES.length || (ohneListe ? 1 : 0));
    if (!txt) return;                       // eigenes cancel(), nicht melden
    if (zweiterVersuch && (code === 'synthesis-failed' || code === 'synthesis-unavailable'))
      txt += ' Auch der zweite Versuch mit der Standardstimme kam nicht durch — bitte das Gerät einmal neu starten.';
    gemeldet = true;
    toast(txt);
  };
  /* ⛔⛔ Der Fall, der Elias' Tablet erklaert - und der gefaehrlichste, weil er
     wie ein Erfolg aussieht: Fehlt die arabische Stimme, nimmt der Browser die
     Aeusserung an, meldet `onstart` und **acht Millisekunden spaeter** `onend`.
     Kein Fehler, kein Ausbleiben, nichts zum Abfangen. Am 16.08.2026 im
     Prüfbrowser gemessen (3 Stimmen, 0 arabische): 17301 ms -> 17309 ms.

     Gesprochen werden kann das nicht: كِتَابٌ braucht bei Tempo 0,85 ein paar
     Hundert Millisekunden. Eine Dauer unter einer Viertelsekunde heisst also
     "es kam kein Ton", egal was die Ereignisse behaupten.

     ⚠️ Nur fuer die JÜNGSTE Aeusserung auswerten. Wer zweimal schnell tippt,
     bricht die erste ab - manche Browser melden das als `onend` statt als
     Fehler, und dann stuende die Meldung da, obwohl alles in Ordnung ist. */
  u.onend = ()=>{
    if (speakArabic._aktuell !== u || !begonnen) return;
    if (Date.now() - begonnen >= 250) return;
    if ((text || '').trim().length < 2) return;
    toast(ARABIC_VOICES.length
      ? 'Kein Ton — die Stimme hat nichts gesprochen. Einstellungen → andere Stimme wählen.'
      : KEIN_TON_OHNE_LISTE);
  };
  speechSynthesis.speak(u);

  /* ⭐ Der haeufigste Fall meldet GAR NICHTS: die Aeusserung wird angenommen,
     und es passiert einfach nie etwas. Ohne diese Uhr bliebe genau der Fall
     unsichtbar, den Elias auf dem Tablet hatte. `pending` und `speaking`
     zaehlen als Erfolg - langsame Geraete brauchen den Vorlauf. */
  clearTimeout(speakArabic._uhr);
  speakArabic._uhr = setTimeout(()=>{
    if (gemeldet || speechSynthesis.speaking || speechSynthesis.pending) return;
    toast(ARABIC_VOICES.length
      ? 'Kein Ton — die arabische Stimme antwortet nicht. Einstellungen → andere Stimme wählen.'
      : KEIN_TON_OHNE_LISTE);
  }, 1400);
}

/* ---------- Der Knopf „Arabisch testen" (v575) ----------
   Ein Satz aus den eigenen Daten, kein selbst geschriebenes Arabisch: der
   erste Beispielsatz im Lernbestand. Ein ganzer Satz statt eines Wortes,
   damit er am Klang hört, ob es arabisch ist. */
function arabischProbeText(){
  const w = (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA))
    ? VOCAB_DATA.find(x => x && typeof x.sentAr === 'string' && x.sentAr.trim())
    : null;
  return w ? w.sentAr.trim() : '';
}

/* Spricht den Probesatz und sagt, auf welchem Weg: 'liste' (eine gemeldete
   Stimme — wie immer, eine Frage braucht es dann nicht), 'ohne' (keine
   gemeldet — gesprochen nur mit `lang`, genau wie nach seinem Ja) oder ''
   (dieser Browser kann gar nicht sprechen, oder es gibt keinen Satz). */
function arabischProbeSprechen(){
  if (!('speechSynthesis' in window)){
    toast('Sprachausgabe wird von diesem Browser nicht unterstützt');
    return '';
  }
  const text = arabischProbeText();
  if (!text){ toast('Kein Probesatz gefunden — die Wortliste ist noch nicht geladen.'); return ''; }
  const weg = arabischeStimmen().length ? 'liste' : 'ohne';
  speakArabic(text, true);
  return weg;
}
