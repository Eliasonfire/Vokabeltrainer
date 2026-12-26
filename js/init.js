/* init.js -- Start der App
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== INIT ===================== */
document.addEventListener('click', (e)=>{
  const chip = e.target.closest('.word-chip');
  // klick auf Chip im Pool/Kategorie ohne Drag = nichts (Drag uebernimmt), Platzhalter fuer spaeter
});

/* ⛔⛔ DAS MENÜ DES BROWSERS BLEIBT ZU (09.09.2026).

   Elias mit Bild des aufgeklappten Chrome-Menüs über dem Verstext: „habe
   lange drauf gehlaten an eine stelle und dann ist das auf gegangen, das soll
   eigentlich nicht passieren" — und auf die Rückfrage, ob nur im Leser:
   „grundsätzlich auf der app nichts zu suchen".

   ⭐ Das Menü gehört dem Browser („Zurück, Neu laden, Drucken, QR-Code für
   diese Seite"). In einer installierten App ist es sinnlos und verdeckt beim
   Lesen den halben Bildschirm — man hält den Finger schon mal still.

   ⛔⛔ MIT EINER AUSNAHME, und die ist keine Kür: In einem Eingabefeld ist das
   lange Drücken der einzige Weg zu „Einfügen". Ohne diese Abfrage könnte er in
   die Suche, ins Sprungfeld und ins Vokabelformular nichts mehr einsetzen —
   eine Fähigkeit weggenommen, die niemand zur Sprache gebracht hat.
   [[fehler_trifft_mehr_als_gemeldet]]

   ⚠️ `closest`, nicht `e.target.tagName`: getippt wird oft auf ein Kind des
   Feldes, und `contenteditable` gehört genauso dazu. */
document.addEventListener('contextmenu', (e)=>{
  if (e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
  e.preventDefault();
});

if ('serviceWorker' in navigator){
  /* ⛔⛔ „ES IST IMMER NOCH DA" — und die Fassung war längst behoben.
     (09.09.2026)

     Am 09.09. hat Elias zweimal hintereinander gemeldet, eine Lücke sei nicht
     weg, während sie im Quelltext seit zwei Auslieferungen behoben war. Seine
     Diagnosekarte zeigte es dann: die App lief auf der VORIGEN Fassung.

     ⭐ Die Ursache ist keine Nachlässigkeit, sondern der normale Ablauf: Der
     Service Worker holt die neue Fassung, `skipWaiting()` und `clients.claim()`
     lassen ihn sofort übernehmen — aber die BEREITS GELADENE Seite behält ihr
     altes JavaScript im Speicher. Es braucht ein zweites Öffnen, und das weiß
     niemand, dem es keiner sagt. [[alte_fassung_beim_nutzer]]

     ⚠️ `controllerchange` feuert auch beim ALLERERSTEN Mal, wenn vorher gar
     kein Service Worker da war. Dann ist nichts veraltet — deshalb wird
     gemerkt, ob beim Laden schon einer steuerte. Ohne diese Abfrage bekäme
     jeder Erststart eine Meldung über eine Aktualisierung, die es nicht gab.
     [[bedingung_wird_durch_die_handlung_ungueltig]]

     ⛔ NICHT von selbst neu laden. Wer mitten in einer Übungsrunde steht,
     verliert sonst seinen Stand — die Meldung fragt, sie handelt nicht. */
  /* ⛔⛔ HIER STAND EINE MELDUNG „Neue Fassung ist da · Jetzt laden" — eine
     halbe Stunde lang (v426 bis v428). Elias mit Bild davon: „und diese
     nachricht will ich auch nicht bekommen, ich lade schon selbst immer".

     Ersatzlos gestrichen, samt Markup und Stil. Was bleibt, ist die
     Versionszeile in der Diagnosekarte — die meldet sich nicht, man muss sie
     ansehen. Der Grund für die Meldung (die schon geladene Seite behält ihr
     altes JavaScript, bis sie ein zweites Mal geöffnet wird) gilt weiter;
     er ist im Gedächtnis festgehalten, nicht in der App.
     [[schweigen_ist_kein_auftrag]] [[keine_meldung_ohne_seine_handlung]] */
  /* ⛔⛔ NICHT MEHR STILL (09.09.2026). Scheitert die Anmeldung, hat die App
     KEINEN Offline-Betrieb und keinen Weg, sich zu erneuern — und niemand
     erfaehrt es. Das ist der teuerste geschluckte Fehler der ganzen App:
     ohne Service Worker ist sie ein Browser-Tab mit Internetzwang.
     Der Fehler wird weiter abgefangen (ein Absturz waere schlimmer), aber er
     steht jetzt in der Diagnosekarte. [[ausfall_ist_unsichtbar_gebaut]] */
  /* NEUE FASSUNG (26.12.2026). Die App startet sofort aus dem Vorrat auf dem Gerät (sw.js, SOFORT), also zuerst mit der
     Fassung von gestern. Ist im Hintergrund eine neue eingerichtet, wechselt die App von selbst zu ihr, aber nur, solange
     noch nichts angetippt ist; sonst erst, wenn sie auf der Startseite steht und weggelegt wird. Mitten in einer Runde
     wird nie neu geladen, und es gibt keine Meldung (Elias zum Hinweis „Neue Fassung ist da“: „diese nachricht will ich
     auch nicht bekommen, ich lade schon selbst immer“).
     Dasselbe für die Anmeldung bei Cloudflare: ist sie abgelaufen, leitet das Netz weiter; das merkt die App aus dem
     Vorrat sonst nicht, und der Abgleich stünde still. Bewacht von test-schneller-start.mjs. */
  let beruehrt = false, wartet = '';
  ['pointerdown', 'keydown'].forEach(art => document.addEventListener(art, () => { beruehrt = true; }, { capture: true, once: true }));
  const wechseln = () => {
    const ziel = wartet; wartet = '';
    if (ziel === 'neu') location.reload();
    if (ziel === 'anmelden') location.replace('./?anmelden=1');
  };
  const vormerken = ziel => { if (wartet !== 'anmelden') wartet = ziel; if (!beruehrt) wechseln(); };
  const lief = !!navigator.serviceWorker.controller;   /* beim allerersten Besuch gibt es nichts zu wechseln */
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (lief) vormerken('neu'); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && wartet && document.querySelector('#screen-home.active')) wechseln();
  });
  if (lief && location.protocol === 'https:' && !location.search.includes('anmelden')){
    (async () => {
      try { const r = await fetch('./?nachsehen=1', { redirect: 'manual', cache: 'no-store' }); if (r.type === 'opaqueredirect') vormerken('anmelden'); }
      catch { /* kein Netz: weiter aus dem Vorrat */ }
    })();
  }
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js')
      .catch(e => stillerFehler('Service Worker meldet sich nicht an — kein Offline-Betrieb', e));
  });
}

/* ⭐ NACH DEM AKTUALISIEREN DORT WEITER, WO ER WAR (25.09.2026). Elias: „wenn
   ich übrigens nach unten ziehe um die seite zu aktualisieren dann möchte ich
   nicht zum startbildschirm zurück geworfen werden sondern möchte da wieder
   landen wo ich auch davor war".
   Ein Neuladen behält den Historieneintrag samt `history.state` — darin legt
   showScreen() den Bildschirm ab. ⚠️ NUR beim Neuladen: wer die App schließt
   und neu öffnet, beginnt weiter auf der Startseite.
   ⚠️ Erst wenn der Bestand steht (STARTBESTAND_BEREIT, wie lernenBeginnen() in
   js/lernen.js) — sonst baute sich der Bildschirm mit halbem Bestand auf. Bis
   dahin steht die Startseite. Eine laufende Lernrunde nimmt lernenBeginnen()
   wieder auf; tippt er vorher selbst etwas an, gewinnt das. */
const VOR_DEM_NEULADEN = (() => {
  try {
    const n = performance.getEntriesByType('navigation')[0];
    const st = history.state || {};
    return (n && n.type === 'reload' && st.screen && st.screen !== 'home') ? String(st.screen) : null;
  } catch (e){
    /* Kein Messwert, sondern die bisherige Voreinstellung: ist nicht erkennbar,
       ob neu geladen wurde, beginnt die App wie immer auf der Startseite. */
    return null;
  }
})();
/* ⭐ UND OHNE DIE STARTSEITE ZU ZEIGEN (25.09.2026). Elias nach v597: „wenn
   ich runterziehe um seite zu aktualiseren dann komme ich ganz kurz wieder an
   die start seite und dann direkt wieder in den satzmodus wo ich auch davor
   war. ich möchte aber gar nciht die startseite sehen. geht das?"
   Die Startseite wird trotzdem aufgebaut (Wurzel der Historie, Kopfzeile) —
   nur UNSICHTBAR (Klasse `neuladen-wartet` am <html>, Regel in index.html),
   bis der alte Bildschirm steht. Bis dahin sieht er den leeren Hintergrund.
   ⛔ Die Klasse fällt auf JEDEM Weg wieder weg — auch wenn etwas wirft oder
   hängt (Zeitgrenze): eine App, die unsichtbar bleibt, wäre schlimmer als ein
   kurzer Blick auf die Startseite. */
const NEULADEN_KLASSE = 'neuladen-wartet';
if (VOR_DEM_NEULADEN) document.documentElement.classList.add(NEULADEN_KLASSE);
const neuladenAufdecken = () => document.documentElement.classList.remove(NEULADEN_KLASSE);
/* Startzustand als Wurzel der Historie festschreiben. */
history.replaceState({ screen:'home', tiefe:0 }, '');
showScreen('home', { ersetzen: true });
if (VOR_DEM_NEULADEN){
  const warteMs = typeof START_WARTEN_MS === 'number' ? START_WARTEN_MS : 3000;
  setTimeout(neuladenAufdecken, warteMs + 2000);
  (async () => {
    try {
      if (typeof STARTBESTAND_BEREIT !== 'undefined')
        await Promise.race([STARTBESTAND_BEREIT, new Promise(f => setTimeout(f, warteMs))]);
    } catch (e){ /* dann eben jetzt */ }
    try {
      const aktiv = document.querySelector('.screen.active');
      if (aktiv && aktiv.id !== 'screen-home') return;
      if (VOR_DEM_NEULADEN === 'learn'){ if (typeof lernenBeginnen === 'function') await lernenBeginnen(); return; }
      showScreen(VOR_DEM_NEULADEN);
    } finally { neuladenAufdecken(); }
  })();
}

