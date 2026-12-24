/* navigation.js -- Bildschirmwechsel und Verlauf
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== Navigation =====================
   Jeder Bildschirmwechsel legt einen Eintrag in der Browser-Historie ab.
   Ohne das kannte der Browser nur EINEN Zustand: die Zurueck-Taste des Handys
   hat dann die ganze App verlassen, statt einen Schritt zurueckzugehen - und
   eine laufende Lernrunde war weg. */
function zeigeBildschirm(name){
  /* Lernbildschirm ohne laufende Runde ergibt keinen Sinn (z.B. wenn man per
     Zurueck-Taste dorthin zurueckkehrt, nachdem die Runde beendet wurde). */
  if (name === 'learn' && !(SESSION.words.length && !SESSION.fertig)) name = 'home';
  /* Die Seite „Runde geschafft“ ohne Ergebnis einer Runde ergibt ebenso wenig Sinn (Zurück-Taste, neu geladen).
     24.11.2026, aus Talib d26eeba; js/abschluss.js. */
  if (name === 'fertig' && !(typeof RUNDE_ERGEBNIS !== 'undefined' && RUNDE_ERGEBNIS)) name = 'home';

  /* ⛔⛔ EIN BILDSCHIRM, DEN ES NICHT GIBT, DARF NICHT INS LEERE FUEHREN.
     Bis zum 21.08.2026 stand hier `if (el) el.classList.add('active')` — war
     der Name unbekannt, blieb einfach KEIN Bildschirm sichtbar: eine leere
     App ohne jede Meldung. Aufgefallen beim Ausbau des Statistik-Bildschirms:
     dessen Name steckt nach einem Update noch in der Browser-Historie, und
     die Zurueck-Taste haette genau dorthin gefuehrt.
     [[ausfall_ist_unsichtbar_gebaut]] */
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  let el = document.getElementById('screen-'+name);
  if (!el){ name = 'home'; el = document.getElementById('screen-home'); }
  if (el) el.classList.add('active');
  if (typeof satzFokus === 'function') satzFokus();
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  /* Welcher Reiter unten leuchtet, wenn dieser Bildschirm offen ist.

     ⛔⛔ DIESE TABELLE MUSS ZUR LEISTE IN index.html PASSEN. Steht hier ein
     Reiter, den es nicht (mehr) gibt, leuchtet GAR KEINER — der Aufruf
     `querySelectorAll('.nav-btn[data-nav="…"]')` findet dann nichts und
     schweigt dazu. Kein Fehler in der Konsole, nur eine Leiste, die tot
     aussieht. [[ausfall_ist_unsichtbar_gebaut]]

     Stand 21.08.2026 — die Leiste hat fuenf Knoepfe:
       home · learn-entry · quranfull · hoeren · sentences
     Alles andere faellt bewusst auf 'home' zurueck: categories und wurzeln
     werden ueber eine Kachel des Startbildschirms erreicht, settings ueber
     das Zahnrad, `quran` ueber die Quran-Bezug-Kachel.

     ⚠️ `stats` steht hier NICHT mehr: den Bildschirm gibt es seit dem
     21.08.2026 gar nicht, die Statistik sitzt auf dem Start. Ein alter
     Historieneintrag landet ueber den Rueckfall weiter oben auf 'home'.

     ⚠️ `quran` ist NICHT der Leser, sondern „Vokabeln im Quran". Stuende
     hier 'quranfull', leuchtete der Quran-Reiter auf einem Bildschirm, den
     er gar nicht oeffnet. */
  /* ⚠️ `regeln` (11.09.2026) wie categories und wurzeln: erreicht über eine
     Kachel des Startbildschirms, unten leuchtet deshalb Start. Ebenso `suche`
     (11.09.2026 abends): erreicht über das Suchfeld auf dem Start. */
  /* ⭐ Seit 24.11.2026 (aus Talib e286fd6) hat die Leiste VIER Knöpfe:
       home · learn-entry · quranfull · ueben
     Hören, Wurzeln und Sätze stehen als Karten auf der Seite „Üben“ und lassen deshalb „Üben“ leuchten.
     Elias zur Liste der Unterschiede: „startbildschirm, hören, hot bar, statistik und übung sollst du
     übernehmen“. Die Zeilen oben zu den fünf Knöpfen sind der Stand vom 21.08.2026. Bewacht von
     test-ueben.mjs und validate.js (7c). */
  const navMap = {statistik:'statistik', home:'home', learn:'learn-entry', fertig:'learn-entry', categories:'home', ueben:'ueben', sentences:'ueben', wordlist:'home', quran:'home', quranfull:'quranfull', hoeren:'ueben', wurzeln:'ueben', quiz:'ueben', auffrischen:'ueben', regeln:'home', suche:'home', settings:'home'};
  const navName = navMap[name] || name;
  document.querySelectorAll(`.nav-btn[data-nav="${navName}"]`).forEach(b=>b.classList.add('active'));

  /* ⚠️ Jeder Bildschirmwechsel faengt oben an - und das musste erst repariert
     werden, obwohl unten seit jeher `window.scrollTo(0,0)` stand.

     Der Rollkasten dieser App ist NICHT das Fenster, sondern #main. Im Browser
     nachgemessen: `body{overflow:hidden}`, das Dokument ist gar nicht rollbar
     (scrollHeight = innerHeight), #main dagegen sehr wohl (2588 gegen 798 px
     sichtbar). Die Zeile am Ende hat also nie etwas bewirkt - sie sah nur so
     aus, als taete sie es.

     Weil sich ALLE Bildschirme denselben Kasten teilen, blieb dessen Stand
     beim Wechsel stehen. Gemessen: Kategorien auf 600 px gerollt, dann zur
     Surenliste - die oeffnete bei 600, die erste Sure stand 224 px oberhalb
     des sichtbaren Bereichs. Genau das hat Elias am 11.08.2026 gemeldet:
     "wenn ich den quran öffne um zu lesen und bei den suren komme, dann bin
     ich nicht ganz oben in der liste sondern etwas weiter drunter und muss
     immer manuell nach oben scrollen".

     ⚠️ VOR den Render-Aufrufen darunter, nicht danach: renderSurahList()
     stellt beim Rueckweg aus einer Sure den gemerkten Listenstand wieder her.
     Stuende der Sprung nach oben danach, wuerde er genau diese Wiederherstellung
     wieder kaputtmachen - also den Fehler von v119 ein zweites Mal einbauen.

     ⚠️ scrollTo({behavior:'instant'}) und nicht `scrollTop = 0`: #main traegt
     `scroll-behavior:smooth`, das gilt auch fuer eine Zuweisung. Sonst faehrt
     die Liste bei jedem Wechsel sichtbar nach oben. */
  const rollkasten = document.getElementById('main');
  if (rollkasten) rollkasten.scrollTo({ top: 0, behavior: 'instant' });

  /* ⚠️ Kein eigener renderStats()-Aufruf mehr: renderHome() ruft es selbst am
     Ende. Stuende es hier ZUSAETZLICH, liefe es beim Bildschirmwechsel
     zweimal — und die zweite Stelle waere die, die jemand beim naechsten
     Umbau vergisst. */
  if (name==='home') renderHome();
  if ((name==='ueben' || name==='regeln') && typeof regelAuffrischenZeigen === 'function') regelAuffrischenZeigen();
  if (name==='fertig' && typeof renderRundeFertig === 'function') renderRundeFertig();
  if (name==='learn') renderCard();          // laufende Runde an derselben Karte fortsetzen
  if (name==='categories') renderCategories();
  if (name==='sentences') openSentences();
  if (name==='quran') renderQuranList();
  if (name==='hoeren') openHoeren();
  if (name==='quiz') oeffneQuiz();
  if (name==='auffrischen') auffrischZeichnen();
  if (name==='wurzeln') oeffneWurzeln();
  if (name==='regeln' && typeof renderRegeln === 'function') renderRegeln();
  if (name==='lehrerblatt' && typeof zeichneLehrerblatt === 'function') zeichneLehrerblatt();
  /* Die Suche vom Start (11.09.2026 abends, js/kategorien.js): beim Öffnen und
     beim Zurückkommen neu zeichnen — der Begriff steht noch im Feld, und eine
     Regel kann inzwischen bearbeitet oder weggeworfen sein. */
  if (name==='suche' && typeof zeichneAlleSuche === 'function') zeichneAlleSuche();
  /* Der Regelfilter aus der Sammlung (js/saetze.js) gilt nur für den einen
     Besuch im Satzmodus — kommt er später über die Leiste zurück, soll dort
     wieder sein Thema stehen, nicht still die drei Sätze von damals. */
  if (name !== 'sentences' && typeof regelfilterLoesen === 'function') regelfilterLoesen();
  if (name==='quranfull') renderSurahList(document.getElementById('surahSearch').value);
  if (name==='statistik' && typeof renderStats === 'function') renderStats();
  if (name==='settings') renderSettings();
  /* Hier stand `window.scrollTo(0,0)`. Ersatzlos gestrichen: das Fenster rollt
     in dieser App nicht, die Zeile war ohne Wirkung. Der wirksame Sprung steht
     jetzt weiter oben, vor den Render-Aufrufen. */
  /* ⭐ Die stille Zeitmessung (08.09.2026, js/zeitmessung.js). Hier und nur
     hier, weil JEDER Bildschirmwechsel durch diese Funktion geht — auch der
     ueber die Zurueck-Taste. ⛔ Sie zeigt nichts an; das ist Elias' Vorgabe
     („am besten mir nicht sagen"), nicht ein vergessener Bildschirm. */
  if (typeof uebungenVorbauPlanen === 'function') uebungenVorbauPlanen();   /* Satzübungen im Hintergrund vorbereiten (js/uebung.js) */
  if (typeof zeitBildschirm === 'function') zeitBildschirm(name);
  /* ⛔ HIER STAND EINE KLASSE `leser`, die den roten Schein im Quran-Leser ganz
     abschaltete — eine halbe Stunde lang, dann nahm Elias es zurück: „dieser
     balken ist auf meinem handy so leicht rötlich … ich will aber das es so
     aussieht wie auf meinem handy also leicht rötlich da".
     ⭐ Gemeint war nie „kein Rot", sondern „kein Rot NEBEN der Leiste". Das
     steht jetzt im Stil (der Verlauf endet an der Inhaltsbreite) und braucht
     keine Klasse mehr. Ersatzlos gestrichen statt als wirkungslose Zeile
     stehenzubleiben. [[kann_ist_nicht_ist]] */
  /* ⛔⛔ Den Geh-Modus beim Verlassen abschalten (08.09.2026). Er spricht von
     allein weiter — ohne diese Zeile redete die App auf der Startseite, in den
     Einstellungen und im Quran-Leser einfach weiter, und man fände den
     Ausschalter nicht, weil er auf einem Bildschirm liegt, den man verlassen
     hat. ⚠️ `GEH.an` pruefen, nicht blind setzen: gehModusSetzen() ruft
     naechsteHoerfrage(), und das auf jedem Bildschirmwechsel zu tun waere
     Arbeit fuer nichts. */
  if (name !== 'hoeren' && typeof GEH === 'object' && GEH.an && typeof gehModusSetzen === 'function')
    gehModusSetzen(false);
  return name;
}

/* ---------- Rollstand je Historieneintrag (Elias, 16.08.2026) ----------

   "wenn ich auf zurück drücke will ich da raus kommen wo ich davor war."

   Das gab es bis dahin NUR in der Surenliste, als Sonderloesung mit einer
   eigenen Variablen. Ueberall sonst fing jeder Bildschirm nach der
   Zurueck-Taste wieder oben an. Gemessen am 16.08.2026 (375x812): Kategorien
   auf 900 gerollt, ein Kapitel geoeffnet, Zurueck-Taste - Stand 0.

   Der Stand gehoert an den HISTORIENEINTRAG, nicht an den Bildschirm: derselbe
   Bildschirm kann mehrfach in der Historie liegen, jedes Mal mit einem anderen
   Stand. Deshalb wird er beim Verlassen in den noch aktuellen Eintrag
   nachgetragen (replaceState) und beim popstate von dort gelesen.

   ⚠️ Der Quran-Leser ist ausgenommen, siehe popstate-Handler unten. Er hat mit
   LISTEN_ROLLSTAND eine eigene, feiner gebaute Loesung - sie unterscheidet
   Liste, Suche und offene Sure. Zwei Mechanismen auf demselben Rollkasten
   wuerden sich gegenseitig ueberschreiben; genau dieser Fehler war an
   demselben Morgen zu beheben. */
function showScreen(name, opt){
  opt = opt || {};
  const aktiv = document.querySelector('.screen.active');
  const schonDa = !!aktiv && aktiv.id === 'screen-' + name;
  /* VOR zeigeBildschirm() ablesen - das springt als Erstes nach oben. */
  const kasten = document.getElementById('main');
  const standVorher = kasten ? kasten.scrollTop : 0;
  const gezeigt = zeigeBildschirm(name);

  if (opt.ausHistorie) return;               // von popstate ausgeloest, nichts ablegen
  const alt = history.state || {};
  const tiefe = (typeof alt.tiefe === 'number') ? alt.tiefe : 0;
  /* ⭐ `ohneEbene` (02.10.2026): den Bildschirm zeigen, OHNE ihm einen eigenen
     Eintrag zu geben — für den Aufrufer, der gleich selbst eine Ebene anlegt
     (der Quran-Ring in js/start.js: openSurah() legt die Sure ab). Sonst läge
     zwischen Start und Sure die Surenliste, die er nie gesehen hat, und die
     Zurück-Geste landete dort. Der verlassene Eintrag bekommt trotzdem seinen
     Rollstand, damit „zurück" an derselben Stelle herauskommt. */
  if (opt.ohneEbene){
    if (!schonDa) history.replaceState(Object.assign({}, alt, { rollstand: standVorher }), '');
    return;
  }
  if (opt.ersetzen || schonDa){
    history.replaceState({ screen: gezeigt, tiefe }, '');
  } else {
    /* Erst den verlassenen Eintrag um seinen Stand ergaenzen, dann den neuen
       anlegen. Object.assign, damit `sure` und `suche` des Quran-Lesers dabei
       nicht verlorengehen. */
    history.replaceState(Object.assign({}, alt, { rollstand: standVorher }), '');
    history.pushState({ screen: gezeigt, tiefe: tiefe + 1 }, '');
  }
}

/* ---------- Overlays und die Zurueck-Taste ----------

   Elias am 19.08.2026: "wenn ich gerade einen vorschlag angucke und im
   textfeld bin ... da habe ich die zurueck taste von meinem handy gedrueckt
   und das vorschlag pop up ist immer noch da geblieben, jedoch bin ich auf die
   startseite der app dadurch gekommen".

   ⛔ Die Ursache: der popstate-Handler unten kannte nur BILDSCHIRME. Ein
   offenes Overlay stand in der Historie ueberhaupt nicht, also ging die
   Zurueck-Taste eine Bildschirmebene zurueck und liess das Overlay stehen —
   schwebend ueber einem Bildschirm, zu dem es nicht gehoert.

   ⚠️ Gemessen am 19.08.2026: BETROFFEN WAREN ALLE VIER Overlays, nicht nur das
   gemeldete. Keines legte einen Historieneintrag an.

   Die Loesung ist eine eigene Ebene in der Historie: das Oeffnen legt einen
   Eintrag an, die Zurueck-Taste verbraucht genau diesen. Damit gilt sie erst
   dem Overlay und danach dem Bildschirm — so, wie man es von Android kennt.

   ⭐ Warum der Weg ueber die Historie und nicht "beim popstate einfach
   zumachen": ohne eigenen Eintrag wuerde die Zurueck-Taste einen
   BILDSCHIRM-Eintrag aufbrauchen. Die Historie waere danach eine Ebene zu
   flach, und der naechste Druck spraenge zwei Schritte auf einmal.

   ⚠️ Die Nav-Leiste ist waehrenddessen nicht erreichbar: der Backdrop liegt
   auf z-index 650, die Leiste auf 30. Die Zurueck-Taste war also der einzige
   Weg in diesen Zustand — deshalb braucht es keine zweite Absicherung in
   showScreen(). */
const OVERLAYS = [
  { id: 'noteEditor',       zu: 'schliesseNotizEditor'  },
  /* ⛔ Hier stand der Koran-Häufigkeits-Aufsteller. Er ist am 22.09.2026 mit
     seinem Auslöser weggefallen — die Begründung steht in js/lernen.js. Ein
     Eintrag auf ein Element, das es nicht mehr gibt, ist still wirkungslos:
     `overlayZu()` fände `null` und täte nichts, die Zurück-Taste hätte einen
     Eintrag ins Leere. */
  { id: 'ayahPopover',      zu: 'schliesseAyahListe'    },
  { id: 'wortKarte',        zu: 'schliesseWortKarte'    },
  /* Die Regelkarte (11.09.2026, js/regeln.js) — dieselbe Ebene in der
     Historie, sonst liesse die Zurück-Taste sie über dem Bildschirm stehen. */
  { id: 'regelKarte',       zu: 'schliesseRegelKarte'   },
  /* Die Markierkarte im Koran-Leser (20.09.2026, js/quran-markierung.js) —
     dieselbe Ebene, sonst bliebe sie bei der Zurück-Taste über dem Leser
     stehen. */
  { id: 'tajweedKarte',     zu: 'tajweedKarteSchliessen' },
  /* Die Übersicht der markierten Stellen (09.11.2026, js/quran-markierung.js). */
  { id: 'tjUebersicht',     zu: 'tajweedUebersichtSchliessen' }
];

/* Welches Overlay liegt gerade oben? Gelesen wird der DOM, nicht eine
   mitgefuehrte Variable — eine Variable koennte auseinanderlaufen, die Klasse
   `hidden` ist die Wahrheit, die auch Elias auf dem Schirm sieht. */
function offenesOverlay(){
  for (const o of OVERLAYS){
    const el = document.getElementById(o.id);
    if (el && !el.classList.contains('hidden')) return o;
  }
  return null;
}

/* Beim Oeffnen aufzurufen, als LETZTE Zeile — erst steht das Overlay, dann
   bekommt es seinen Eintrag. */
function overlayAuf(id){
  const alt = history.state || {};
  history.pushState(Object.assign({}, alt, { overlay: id }), '');
}

/* Am ANFANG jeder Schliessfunktion aufzurufen. Liefert true, wenn das
   Schliessen ueber die Historie laeuft — dann hoert die Schliessfunktion
   sofort auf, und der popstate-Handler ruft sie gleich noch einmal, diesmal
   ohne Eintrag. So gibt es genau EINEN Weg zum Zumachen, egal ob das X, der
   Hintergrund oder die Zurueck-Taste benutzt wurde.

   ⚠️ history.back() wirkt erst im naechsten Zug. Fuer den Nutzer ist das
   unsichtbar, aber wer direkt danach den geschlossenen Zustand abfragt,
   bekommt noch den alten. */
/* ⛔ Zweimal schnell auf Schließen getippt, ging es zwei Schritte zurück: der
   zweite Tipp kam, bevor das erste Zurück wirkte. Aus dem Satzmodus flog man
   so heraus, ohne „Weiter" (gefunden von der Sitzung der Deutsch-App,
   18.12.2026). Solange ein Zurück unterwegs ist, zählt der zweite Tipp nicht;
   nach 1 s gilt es als verloren. Bewacht von
   werkzeuge/pruefe-satzmodus-knoepfe.mjs. */
let OVERLAY_ZU_SEIT = 0;
window.addEventListener('popstate', () => { OVERLAY_ZU_SEIT = 0; });
function overlayZuUeberHistorie(id){
  if ((history.state || {}).overlay !== id) return false;
  if (OVERLAY_ZU_SEIT && Date.now() - OVERLAY_ZU_SEIT < 1000) return true;
  OVERLAY_ZU_SEIT = Date.now();
  history.back();
  return true;
}

/* Zurueck-Taste des Geraets: innerhalb der App navigieren statt sie zu verlassen. */
window.addEventListener('popstate', (e)=>{
  /* Liegt ein Overlay oben, gilt die Zurueck-Taste ihm — der Bildschirm
     darunter bleibt unberuehrt. Der Eintrag, den sie gerade verbraucht hat,
     ist genau der, den overlayAuf() beim Oeffnen angelegt hat; deshalb bleibt
     die Tiefe der Historie stimmig, ohne dass hier etwas nachgelegt wird.

     ⚠️ Die Schliessfunktion wird ueber ihren NAMEN geholt, nicht als
     Verweis: js/navigation.js wird vor js/lernen.js geladen, ein Verweis
     waere zum Zeitpunkt der Liste noch undefined. */
  const obenauf = offenesOverlay();
  if (obenauf){
    const zu = window[obenauf.zu];
    if (typeof zu === 'function') zu();
    else {
      /* Notnagel, falls eine Schliessfunktion einmal umbenannt wird: dann
         wenigstens zuklappen, statt das Overlay stehen zu lassen. Genau
         dieser Zustand war der gemeldete Fehler. */
      const el = document.getElementById(obenauf.id);
      if (el) el.classList.add('hidden');
      document.querySelectorAll('.qfp-backdrop').forEach(b=>b.classList.add('hidden'));
    }
    return;
  }
  const st = e.state || {};
  const ziel = st.screen || 'home';
  /* VOR showScreen() ablesen: renderSurahList() setzt OFFENE_SURE gleich auf
     null, danach waere nicht mehr zu erkennen, ob wir aus einer Sure kommen. */
  const kamAusSure = (typeof OFFENE_SURE !== 'undefined' && OFFENE_SURE !== null);
  showScreen(ziel, { ausHistorie: true });
  /* Der Quran-Leser hat Ebenen INNERHALB seines Bildschirms - eine geoeffnete
     Sure und eine laufende Suche. showScreen() stellt immer die Surenliste her;
     was darueber lag, zieht js/quran.js nach. Ohne das spraenge die
     Zurueck-Taste aus einer Sure ueber die ganze Liste hinweg zur Startseite
     (Elias, 04.08.2026). */
  if (ziel === 'quranfull' && typeof stelleQuranEbeneHer === 'function'){
    stelleQuranEbeneHer(st);
    /* Drei Wege enden hier, und nur einer braucht den allgemeinen Rollstand:
       - aus einer Sure zurueck in die Liste: LISTEN_ROLLSTAND hat das schon
         erledigt, und zwar feiner - er unterscheidet Liste, Suche und Sure;
       - zurueck in eine OFFENE Sure: openSurah() springt ueber LESESTAND auf
         die Ayah, nicht auf einen Pixelwert. Der waere nach dem Neuaufbau der
         Verse ohnehin bedeutungslos;
       - von einem ANDEREN Bildschirm zurueck in die Surenliste: da stellt
         niemand etwas wieder her. Gemessen am 16.08.2026: Liste auf 400,
         Statistik geoeffnet, Zurueck-Taste -> Stand 0. Genau dieser Weg faellt
         deshalb unten durch. */
    if (kamAusSure || st.sure) return;
  }
  /* Ueberall sonst: den beim Verlassen gemerkten Rollstand wiederherstellen.
     NACH showScreen(), denn zeigeBildschirm() springt zuerst nach oben und baut
     den Bildschirm neu auf - davor waere der Kasten noch zu kurz und der Wert
     wuerde auf die alte Hoehe beschnitten.

     ⚠️ scrollTo({behavior:'instant'}) und nicht `scrollTop = x`: #main traegt
     `scroll-behavior:smooth`, das gilt auch fuer eine Zuweisung. Sonst faehrt
     der Bildschirm bei jedem Zurueck sichtbar von oben nach unten. */
  if (typeof st.rollstand === 'number' && st.rollstand > 0){
    const kasten = document.getElementById('main');
    if (kasten) kasten.scrollTo({ top: st.rollstand, behavior: 'instant' });
  }
});

/* Der Zurueck-Pfeil in der App verhaelt sich genauso wie die Geraetetaste -
   er geht einen Schritt zurueck, nicht stur zur Startseite. */
function geheZurueck(){
  const tiefe = (history.state && history.state.tiefe) || 0;
  if (tiefe > 0) history.back();
  else showScreen('home', { ersetzen: true });
}

document.addEventListener('click', (e)=>{
  if (e.target.closest('[data-back]')){ geheZurueck(); return; }
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn){
    const target = navBtn.dataset.nav;
    if (target === 'learn-entry'){
      /* Laufende Runde fortsetzen statt neu zu starten, eine gesicherte (seit
         dem 19.09.2026) wieder aufnehmen, sonst eine neue beginnen — alles in
         lernenBeginnen() in js/lernen.js. Seit dem 23.09.2026 geschieht das erst,
         wenn der Bestand beim Start vollständig steht; die Begründung steht dort. */
      lernenBeginnen();
      return;
    }
    showScreen(target);
  }
  const chBtn = e.target.closest('[data-chfilter]');
  if (chBtn){
    const val  = chBtn.dataset.chfilter;
    /* Seit dem 11.08.2026 traegt jeder Kapitel-Chip sein Buch mit sich. Ohne
       das waere "3" bei mehreren gewaehlten Buechern nicht mehr eindeutig. Der
       "Eigene"-Chip hat bewusst kein Buch - eigene Vokabeln gehoeren zu keinem. */
    const buch = chBtn.dataset.chbuch;
    if (val === 'personal'){
      SETTINGS.eigeneGewaehlt = !SETTINGS.eigeneGewaehlt;
      /* ⭐ Ab jetzt ist es SEINE Entscheidung und wird nicht mehr angefasst.
         Die einmalige Umstellung in js/buecher.js (eigeneChipNachziehen) läuft
         nur, solange dieser Merker fehlt. */
      SETTINGS.eigeneChipEntschieden = true;
    } else {
      if (!SETTINGS.buecher || typeof SETTINGS.buecher !== 'object') SETTINGS.buecher = {};
      const slug = buch || (typeof aktivesBuch === 'function' ? aktivesBuch() : 'madina-1');
      let sel = Array.isArray(SETTINGS.buecher[slug]) ? SETTINGS.buecher[slug] : [];
      if (val === 'all') sel = [];
      else {
        const nr = Number(val);
        sel = sel.indexOf(nr) >= 0 ? sel.filter(x => x !== nr) : sel.concat([nr]);
      }
      SETTINGS.buecher[slug] = sel;
    }
    saveSettings();
    /* ⭐ Mit den Kapiteln ändert sich, welche Wörter er kennt — und damit, ob für ein
       Wort der Gruppe „Koran häufigste" ihre eigene Karte steht oder seine
       Kapitelkarte (11.10.2026, koranKartenEinordnen() in js/buecher.js). Ohne den
       Aufruf käme ein Wort aus einem eben angehakten Kapitel bis zum nächsten
       Start doppelt. */
    if (typeof koranKartenEinordnen === 'function') koranKartenEinordnen();
    renderHome();
    /* Eine laufende Runde mitziehen, sonst laeuft sie mit der ALTEN Auswahl
       weiter - genau der Fehler, den Elias am 30.07.2026 gemeldet hat. */
    if (typeof passeRundeAnAuswahlAn === 'function') passeRundeAnAuswahlAn();
    return;
  }
});

