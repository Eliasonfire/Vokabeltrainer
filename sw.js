const CACHE_NAME = 'vokabeltrainer-v857';

/* ⚠️ In diese Liste gehoeren KEINE Kommentare zwischen die Eintraege.
   validate.js liest sie zeilenweise und hat am 18.08.2026 einen erklaerenden
   Mehrzeiler als Dateipfad gelesen ("sw.js cacht ' eigene Woerter von …'").
   Erklaerungen deshalb hier oben, nicht dazwischen.

   Zu './data/vokabeln-eigene.js' (C8, 18.08.2026): Elias' elf eigene Woerter
   von arabicroots. Sie stehen hier, weil sie bei JEDEM Start unter „Eigene
   Vokabeln" stehen. Ohne den Eintrag waeren offline ausgerechnet die Woerter
   weg, die er selbst eingetragen hat.

   ⭐ Und seit dem 16.09.2026 (v515) auch die acht Buchabzuege data/vokabeln-*.js.
   Bis dahin lud js/buecher.js ein Buch erst beim Antippen, und nur was er
   einmal mit Netz geoeffnet hatte, war unterwegs da. Auf seiner Seite gefragt
   „Sollen die Buchvokabeln ohne Netz da sein?" (1,67 MB je neuer Fassung
   zusaetzlich) — Elias: „soll unterwegs auch verfügbar sein als oja".
   ⛔ Diese Liste ist zugleich die Weissliste der Auslieferung (unten). Die
   Abzuege duerfen nur mit --mit-daten hoch; veroeffentlichen.mjs verweigert
   deshalb ohne den Schalter, sobald hier ein Buchabzug steht. */
/* ⛔⛔ DIESE LISTE IST AUCH DIE WEISSLISTE DER AUSLIEFERUNG.
   `werkzeuge/veroeffentlichen.mjs` liest sie mit `ausServiceWorker()`. Eine
   Datei, die nur in einem CSS-url() in index.html steht, kommt deshalb NICHT
   mit — sie fehlt dann still, und der Browser faellt auf eine Ersatzschrift
   zurueck, ohne dass irgendwo etwas meldet. Genau das waere am 21.08.2026
   mit der Wortmarke passiert: die Schrift stand nur im @font-face, gemessen
   waren 2 von 28 woff2 in der Weissliste und die neue nicht dabei.

   ⚠️ Zweiter Anlauf derselben Falle wie oben: Der Hinweis „keine Kommentare
   zwischen die Eintraege" stand seit dem 18.08.2026 hier oben — ich habe am
   21.08. trotzdem unten in der Liste kommentiert, weil ich dort arbeitete
   und den Kopf nicht gelesen hatte. Erst beendete eine eckige Klammer im
   Text die Liste vorzeitig (validate.js sah nur den Teil davor), nach dem
   Flicken sammelte ein einzelnes ASCII-Anfuehrungszeichen den halben
   Kommentar als Dateinamen ein. Beide Male meldete die Pruefung Fehler, die
   es nicht gab — und haette echte Luecken darunter verdecken koennen.

   ⚠️ `./wortmarke-talib.svg` ist am 21.08.2026 entfallen: die Marke ist
   wieder Text (Scheherazade New, #ff0000, siehe .brand-mark in index.html).
   Die Datei liegt noch im Ordner als Rueckweg, steht aber in keinem Markup
   mehr. */
const ASSETS = [
  './',
  './js/rettung.js',
  './js/kern.js',
  './js/vokabelpaket.js',
  './js/buecher.js',
  './js/irab.js',
  './js/darstellung.js',
  './js/feier.js',
  './js/navigation.js',
  './js/start.js',
  './js/lernen.js',
  './js/abschluss.js',
  './js/sprachausgabe.js',
  './js/kategorien.js',
  './uebersichten-data.js',
  './js/uebersicht.js',
  './js/regeln.js',
  './js/saetze.js',
  './js/lehrerblatt.js',
  './lehrerblatt-data.js',
  './lesetexte-data.js',
  './js/uebersetzen.js',
  './js/uebung.js',
  './js/quran.js',
  './js/quran-audio.js',
  './js/quran-farben.js',
  './js/quran-markierung.js',
  './js/hoeren.js',
  './js/quiz.js',
  './js/auffrischen.js',
  './hoersaetze-data.js',
  './js/wurzel.js',
  './js/statistik.js',
  './js/zeitmessung.js',
  './stille.wav',
  './stille-lang.wav',
  './js/einstellungen.js',
  './js/sync.js',
  './js/init.js',
  './vocab-data.js',
  './data/buecher.js',
  './data/eselsbruecken.js',
  './data/eselsbruecken-alt.js',
  './data/eselsbilder.js',
  './data/beispielsaetze.js',
  './data/fachbegriffe.js',
  './data/kalender.js',
  './data/feld-ausnahmen.js',
  './data/de-mehrzahl.js',
  './data/vokabeln-eigene.js',
  './data/vokabeln-madina-1.js',
  './data/vokabeln-madina-2.js',
  './data/vokabeln-madina-3.js',
  './data/vokabeln-bayna-yadayk-1.js',
  './data/vokabeln-bayna-yadayk-2.js',
  './data/vokabeln-bayna-yadayk-3.js',
  './data/vokabeln-bayna-yadayk-4.js',
  './data/vokabeln-quran.js',

  /* Die Schriften, seit 18.08.2026 lokal (C7). Sie MUESSEN hier stehen —
     genau ihr Fehlen war der Anlass: ohne Cache-Eintrag haengt die Schrift
     offline am Browser-Cache, und ein weggeworfener Cache laesst die
     Harakat verrutschen, ohne einen Fehler zu melden. */
  /* ⭐ KFGQPC Uthmanic Hafs (08.09.2026), umschaltbar in den Quran-Einstellungen.
     ⛔ Diese Zeile ist der ganze Unterschied zwischen einer Datei, die im
     Ordner liegt, und einer, die offline da ist — genau der Fall, den
     validate.js hier gemeldet hat. ⚠️ Und KEINE einfachen Anfuehrungszeichen
     im Kommentar: der Pruefer liest jede solche Zeichenkette als Dateipfad,
     auch im Kommentar. [[stichworttreffer_im_kommentar]] */
  './fonts/kfgqpc-hafs-18.woff2',
  './fonts/amiri-400-ar.woff2',
  './fonts/amiri-400-latext.woff2',
  './fonts/amiri-400-lat.woff2',
  './fonts/amiri-700-ar.woff2',
  './fonts/amiri-700-latext.woff2',
  './fonts/amiri-700-lat.woff2',
  './fonts/inter-400-latext.woff2',
  './fonts/inter-400-lat.woff2',
  './fonts/inter-500-latext.woff2',
  './fonts/inter-500-lat.woff2',
  './fonts/inter-600-latext.woff2',
  './fonts/inter-600-lat.woff2',
  './fonts/inter-700-latext.woff2',
  './fonts/inter-700-lat.woff2',
  './fonts/inter-800-latext.woff2',
  './fonts/inter-800-lat.woff2',
  './fonts/noto-naskh-arabic-400-ar.woff2',
  './fonts/noto-naskh-arabic-400-latext.woff2',
  './fonts/noto-naskh-arabic-400-lat.woff2',
  './fonts/noto-naskh-arabic-500-ar.woff2',
  './fonts/noto-naskh-arabic-500-latext.woff2',
  './fonts/noto-naskh-arabic-500-lat.woff2',
  './fonts/noto-naskh-arabic-600-ar.woff2',
  './fonts/noto-naskh-arabic-600-latext.woff2',
  './fonts/noto-naskh-arabic-600-lat.woff2',
  './fonts/noto-naskh-arabic-700-ar.woff2',
  './fonts/noto-naskh-arabic-700-latext.woff2',
  './fonts/noto-naskh-arabic-700-lat.woff2',
  './fonts/scheherazade-new-400-ar.woff2',
  './surah-data.js',
  './quran-seiten.js',
  './quran-verszeichen.js',
  './grammar-data.js',
  './regelsammlung-data.js',
  './wortfelder-data.js',
  './lehrbuch-saetze.js',
  './koran-haeufig-data.js',
  './namen-allahs-data.js',
  './quran-text.js',
  './manifest.json',
  './icon.svg',
  './icon-maskable.svg'
];

/* Jede Datei einzeln ablegen statt per addAll: addAll ist alles-oder-nichts -
   scheitert eine einzige Anfrage, bleibt der Cache komplett leer und die App
   ist offline unbenutzbar. Einzeln abgelegt fehlt im schlechtesten Fall eine
   Datei, der Rest steht. Was nicht geklappt hat, holt der fetch-Handler beim
   naechsten Aufruf nach. */
/* Bei einer NEUEN Fassung gilt (24.12.2026, aus Talib): fehlt nach zwei Versuchen auch nur eine Datei, scheitert die Einrichtung.
   Dann bleibt die alte Fassung mit ihrem vollen Vorrat in Dienst, und der Browser versucht es beim nächsten Öffnen wieder.
   Vorher räumte „activate“ den alten Vorrat auch dann weg, wenn das Netz mittendrin abbrach, und ohne Internet ging
   nichts mehr. Nur beim allerersten Mal genügt, was da ist. */
self.addEventListener('install', (e)=>{
  e.waitUntil((async ()=>{
    const frueher = (await caches.keys()).some(k=>k!==CACHE_NAME && k!=='vt-ton');
    const cache = await caches.open(CACHE_NAME);
    const alle = ASSETS;
    let fehlend = alle;
    for (let versuch = 0; versuch < 2 && fehlend.length; versuch++){
      const ergebnisse = await Promise.allSettled(fehlend.map(a=>cache.add(a)));
      fehlend = fehlend.filter((a, i)=>ergebnisse[i].status==='rejected');
    }
    if (fehlend.length){
      const text = `[sw] ${fehlend.length} von ${alle.length} Dateien nicht vorab gecacht`;
      if (frueher) throw new Error(text + ', die alte Fassung bleibt');
      console.warn(text);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e)=>{
  e.waitUntil(
    /* 'vt-ton' gehört den eigenen Stimmen (js/sprachausgabe.js, 30.11.2026): die Aufnahmen ändern sich nie,
       sie bleiben über jede Fassung hinweg. */
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME && k!=='vt-ton').map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

/* ---------- Was fehlt im Vorrat? (09.09.2026) ----------

   ⛔ ANLASS: Der install-Handler oben zaehlt Fehlschlaege und schreibt eine
   Konsolenwarnung — auf dem Handy sieht die niemand. Faellt eine Datei durch,
   fehlt sie OFFLINE, und die App merkt es erst, wenn sie gebraucht wird. Genau
   die Sorte Ausfall, um die es in dieser Nacht dreimal ging.
   [[ausfall_ist_unsichtbar_gebaut]]

   ⭐ Gefragt wird nicht nach dem, was der letzte Lauf gemeldet hat, sondern
   nach dem ZUSTAND DES CACHES. Ein Service Worker wird zwischendurch beendet
   und neu gestartet; eine Liste im Arbeitsspeicher waere dann leer und saehe
   aus wie „alles in Ordnung". Der Cache dagegen ist die Wahrheit.
   [[eingefrorenes_feld_ist_kein_zustand]]

   Antwort geht ueber den MessagePort zurueck, den der Frager mitschickt —
   damit kann die Diagnosekarte gezielt warten statt zu lauschen. */
self.addEventListener('message', (e)=>{
  if (!e.data || e.data.frage !== 'vorrat') return;
  const port = e.ports && e.ports[0];
  if (!port) return;
  e.waitUntil((async ()=>{
    try {
      const cache = await caches.open(CACHE_NAME);
      const fehlend = [];
      for (const a of ASSETS){
        const treffer = await cache.match(a);
        if (!treffer) fehlend.push(a.replace(/^\.\//, ''));
      }
      /* ---------- Und die Buchdateien, die NICHT in ASSETS stehen ----------

         ⛔ Die Schleife darueber sieht nur den Vorrat, der beim Einbau angelegt
         wird. Bis v514 standen die Buchvokabeln nicht darin: von den neun
         `data/vokabeln-*.js` war nur `vokabeln-eigene.js` in ASSETS, die
         uebrigen acht kamen erst hierher, NACHDEM Elias das Buch einmal mit
         Netz geoeffnet hatte (der fetch-Handler unten legt jede 200er-Antwort
         ab). Seit v515 stehen alle neun in ASSETS (sein „ja", siehe oben);
         diese Liste bleibt, weil sie zeigt, was WIRKLICH im Cache liegt —
         auch eine zehnte Buchdatei, die noch in keiner Liste steht.

         ⭐ Gemeldet werden TATSACHEN (was liegt im Cache), nicht ein Urteil.
         Welche Buecher das sind, weiss die Seite: dort steht BUECHER mit den
         Dateinamen. Der Worker kennt die Liste nicht und soll sie nicht raten.
         [[endpunkt_der_zuerst_steht]] */
      const daten = [];
      for (const req of await cache.keys()){
        const t = new URL(req.url).pathname.match(/\/data\/(vokabeln-[^/]+\.js)$/);
        if (t) daten.push('data/' + t[1]);
      }
      port.postMessage({ cache: CACHE_NAME, gesamt: ASSETS.length, fehlend, daten });
    } catch (err){
      port.postMessage({ fehler: String((err && err.message) || err) });
    }
  })());
});

/* Netz zuerst, Cache als Rueckfallebene — seit 15.12.2026 mit ZEITGRENZE
 * (ganz unten): ein langsames Netz zaehlt nach 3 Sekunden wie keines.
 *
 * Vorher lief hier "Cache zuerst, im Hintergrund erneuern". Das ist schnell,
 * liefert aber grundsaetzlich den Stand von gestern - eine Aenderung wird
 * fruehestens beim uebernaechsten Start sichtbar. Genau daran ist am 27. und
 * 28.07.2026 mehrfach eine Fehlersuche gescheitert: die Korrektur war im
 * Browser, wirkte aber nicht, weil der Service Worker die alte Datei
 * ausgeliefert hat. Auf dem Handy hat Elias denselben Effekt gehabt.
 *
 * `cache: 'reload'` umgeht zusaetzlich den HTTP-Cache des Browsers - ohne das
 * schiebt der noch eine zweite alte Ebene dazwischen, die der Service Worker
 * gar nicht sieht.
 *
 * Offline bleibt alles benutzbar: schlaegt die Netzanfrage fehl, kommt die
 * gecachte Fassung. Der Preis ist eine Netzanfrage je Datei beim Start - bei
 * dieser App ein paar hundert Kilobyte, das faellt nicht ins Gewicht. */
/* ---------- Anmeldeseite erkennen (seit dem Umzug hinter Cloudflare Access) ----------
 *
 * ⚠️ Der gefaehrliche Fall ist NICHT "offline". Offline schlaegt fetch fehl,
 * der catch-Zweig greift und der Cache liefert - das hat immer funktioniert.
 *
 * Gefaehrlich ist "online mit abgelaufener Sitzung": Access antwortet mit einer
 * Weiterleitung auf cloudflareaccess.com, fetch FOLGT ihr, und heraus kommt die
 * Anmeldeseite mit HTTP 200. Ohne diese Pruefung landete die unter index.html,
 * js/kern.js und jeder anderen Adresse im Cache - die App wuerde danach
 * Anmelde-HTML ausliefern, wo sie JavaScript erwartet, und zwar auch offline
 * und auch nach erfolgreicher Anmeldung. Der Cache waere dauerhaft vergiftet.
 *
 * Erkennungsmerkmal: die Antwort kommt von einer anderen Adresse als der
 * angefragten. */
function istAnmeldeAntwort(resp){
  if (!resp) return false;
  if (resp.redirected) return true;
  try { return new URL(resp.url).origin !== self.location.origin; }
  catch(err){ return false; }
}

self.addEventListener('fetch', (e)=>{
  if (e.request.method !== 'GET') return;
  /* ⚠️ /api/ NIE anfassen. Dort liegt der Geraeteabgleich (js/sync.js). Wuerde
     der Service Worker die Antwort cachen, bekaeme das Geraet beim naechsten
     Start den Stand von gestern statt den vom anderen Geraet - und wuerde ihn
     danach als "aktuell" wieder hochladen. Der Abgleich haette dann die Arbeit
     zerstoert, die er schuetzen soll. */
  if (new URL(e.request.url).pathname.startsWith('/api/')) return;
  /* Die eigenen Stimmen (30.11.2026): Bündel, Verzeichnisse und stimmen.json speichert die App selbst in
     'vt-ton' (tonHolen in js/sprachausgabe.js); hier nicht noch einmal in den Vorrat. */
  if (/\/ton\//.test(new URL(e.request.url).pathname)) return;
  /* ⛔ Die Rezitation (26.09.2026, v625) geht am Service Worker VORBEI.
     Bis v624 lief jede Vers-Datei durch den Zweig unten, und der holt mit
     `cache: 'reload'` — also IMMER übers Netz, auch den Vers, der in der
     Schleife gerade zum zehnten Mal kommt. Der Browser-Cache hätte ihn: die
     Dateien kommen mit `Cache-Control: max-age=25600000` (gemessen an
     verses.quran.com, 26.09.2026).
     ⚠️ Und seit v625 misst js/quran-audio.js die Stille am Anfang und Ende
     jeder Datei (audioStilleHolen) mit einem eigenen `fetch`. Der lief hier
     durch, bekäme `type 'cors'` und Status 200 — und landete unten per
     `cache.put` im App-Cache: jede je gehörte Ayah, 150 bis 280 KB das Stück,
     ohne Grenze. Ohne diese Zeile wächst der Speicher mit jeder Sure. */
  const wirt = new URL(e.request.url).hostname;
  if (wirt === 'verses.quran.com' || wirt === 'mirrors.quranicaudio.com') return;
  const istSeite = e.request.mode === 'navigate';
  const fenster = istSeite ? e.resultingClientId : e.clientId;
  const adresse = new URL(e.request.url);
  /* Die Startseite liegt nur EINMAL im Vorrat, unter „./“ (22.12.2026, Claude; Elias: „Ja, in allen“). Die installierte App
     öffnet ./index.html (start_url im Manifest), und Cloudflare leitet das auf „/“ weiter. Unter ./index.html lag darum
     eine weitergeleitete Antwort im Vorrat; die nimmt der Browser beim Öffnen einer Seite nicht an, und ohne
     Internet ging die App gar nicht auf (net::ERR_FAILED). Bewacht von test-start-ohne-netz.mjs. */
  const eigen = adresse.origin === self.location.origin;
  const vorratsSchluessel = (eigen && adresse.pathname.endsWith('/index.html'))
    ? adresse.origin + adresse.pathname.slice(0, -'index.html'.length) : e.request;

  /* SOFORT AUS DEM VORRAT (26.12.2026). Elias: „all meine apps extrem langsam auf gehen das erste mal … das ist richtig
     dringend“. Bis dahin holte jedes Öffnen alle Startdateien neu aus dem Netz, obwohl sie hier lagen.
     Eine neue Fassung kommt vollständig über install; js/init.js wechselt dann von selbst zu ihr, solange noch nichts
     angetippt ist. ?anmelden und ?nachsehen gehen ans Netz vorbei: damit merkt js/init.js, dass die Anmeldung abgelaufen ist.
     Nur über https. Auf http://localhost (Vorschau beim Bauen) gilt weiter „Netz zuerst“, sonst sähe man alte Dateien.
     Bewacht von test-schneller-start.mjs. */
  if (SOFORT && adresse.origin === self.location.origin){
    if (adresse.searchParams.has('anmelden') || adresse.searchParams.has('nachsehen')) return;
    e.respondWith(caches.match(vorratsSchluessel).then(da=> da || ausDemNetz(e.request, { zuSpaet: false }, vorratsSchluessel)
      .catch(()=> istSeite ? caches.match('./') : Response.error())));
    return;
  }

  /* Dieses Fenster startet schon aus dem Vorrat (siehe ZEITGRENZE unten):
     alles Weitere auch von dort, ohne noch einmal zu warten. Nur wenn eine
     Datei im Vorrat fehlt, geht es doch ins Netz. */
  if (!istSeite && fenster && AUS_DEM_VORRAT.has(fenster)){
    e.respondWith(caches.match(vorratsSchluessel).then(cached=> cached || ausDemNetz(e.request, { zuSpaet: false }, vorratsSchluessel)));
    return;
  }

  const lauf = { zuSpaet: false, abbruch: new AbortController() };
  const netz = ausDemNetz(e.request, lauf, vorratsSchluessel);
  const ersatz = ()=> caches.match(vorratsSchluessel).then(cached=>{
    if (cached){
      if (fenster){
        if (AUS_DEM_VORRAT.size > 50) AUS_DEM_VORRAT.clear();
        AUS_DEM_VORRAT.add(fenster);
      }
      /* Der Abruf wird abgebrochen: seine Antwort käme ohnehin nicht mehr in
         den Vorrat (zuSpaet), und auf einer dünnen Leitung nähme er nur den
         Dateien die Bandbreite, die wirklich fehlen. */
      netz.catch(()=>{});
      lauf.abbruch.abort();
      return cached;
    }
    /* Nichts im Vorrat: dann bleibt nur das Netz, auch wenn es langsam ist.
       Bei einem Seitenaufruf ohne Netz und ohne Treffer wenigstens die
       Startseite zeigen statt des Browser-Fehlers. */
    return netz.catch(()=> istSeite ? caches.match('./') : Response.error());
  });
  e.respondWith(new Promise(fertig=>{
    const uhr = setTimeout(()=>{ lauf.zuSpaet = true; fertig(ersatz()); }, ZEITGRENZE_MS);
    netz.then(resp=>{ clearTimeout(uhr); fertig(resp); },
              ()=>{ clearTimeout(uhr); fertig(ersatz()); });
  }));
});

/* ---------- ZEITGRENZE: schwaches Netz (15.12.2026) ----------
   Elias: „bei wenig internet oder kaum lädt das einfach nicht".
   Gemessen am 15.12.2026 (Vorschau hinter einem gedrosselten Proxy, alles
   schon im Vorrat): bei rund 500 kbit/s stand die App erst nach 36 Sekunden,
   bei rund 120 kbit/s nach 144 Sekunden. Der Grund war „Netz zuerst" OHNE
   Grenze: der Worker wartete auf jede der 53 Dateien, obwohl jede im Vorrat
   lag. Ohne Netz ging es schnell (der Abruf scheitert sofort) — nur das
   langsame Netz scheitert nie, es dauert bloß.

   Jetzt: Antwortet das Netz nicht binnen ZEITGRENZE_MS, kommt die Datei aus
   dem Vorrat, und das ganze Fenster lädt ab da aus dem Vorrat
   (AUS_DEM_VORRAT) — so passen alle Dateien eines Starts zueinander, statt
   je Datei neu zu warten. Mit gutem Netz ändert sich nichts: Neuladen holt
   weiter die neueste Fassung (Elias: „ich lade schon selbst immer").

   ⚠️ Eine Antwort, die erst NACH der Grenze kommt, wird nicht mehr in den
   Vorrat gelegt (`zuSpaet`). Sonst stünde beim nächsten Start eine neue
   index.html neben altem JavaScript. Neue Fassungen kommen vollständig über
   den install-Schritt eines neuen Workers in den Vorrat.

   ⚠️ Die Merkliste lebt nur im Speicher des Workers. Beendet der Browser ihn
   zwischendurch, wartet die nächste Datei wieder höchstens ZEITGRENZE_MS.

   ⚠️ Die Grenze gilt für die GANZE Datei, nicht nur für die erste Antwort.
   Gemessen beim ersten Versuch: die Kopfzeilen der index.html kamen nach
   0,5 Sekunden, die Datei selbst erst nach 5,3 — die Grenze war „eingehalten"
   und die App stand trotzdem erst nach 11 Sekunden. Deshalb liest
   ausDemNetz() eine erfolgreiche Antwort ganz, bevor sie zählt. */
const SOFORT = self.location.protocol === 'https:';
const ZEITGRENZE_MS = 3000;
const AUS_DEM_VORRAT = new Set();

function ausDemNetz(anfrage, lauf, schluessel){
  const signal = lauf.abbruch ? lauf.abbruch.signal : undefined;
  return fetch(new Request(anfrage, { cache: 'reload', signal })).then(resp=>{
    if (istAnmeldeAntwort(resp)){
      /* Bei einem Seitenaufruf muss die Anmeldeseite durch - sonst koennte
         Elias sich nie wieder anmelden. Bei allem anderen (Skripte, Daten)
         lieber die gecachte Fassung als HTML an einer JS-Adresse. */
      if (anfrage.mode === 'navigate') return resp;
      return caches.match(schluessel).then(cached=> cached || resp);
    }
    if (!(resp && resp.status===200 && resp.type !== 'opaque')) return resp;
    return resp.arrayBuffer().then(inhalt=>{
      const ganz = new Response(inhalt, { status: resp.status, statusText: resp.statusText, headers: resp.headers });
      if (!lauf.zuSpaet){
        const clone = ganz.clone();
        caches.open(CACHE_NAME).then(cache=>cache.put(schluessel, clone));
      }
      return ganz;
    });
  });
}
