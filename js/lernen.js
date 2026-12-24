/* lernen.js -- Lernkarten, Wischgeste, Antwortlogik (SRS)
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== LEARN / FLASHCARDS ===================== */
let SESSION = { words:[], idx:0, dirs:[], fertig:true };

/* ⭐ v605 (25.09.2026): Rollen in der Runde. `SESSION.rollen[i]` = 'info'
   (Infokarte eines neuen Wortes, nur „Weiter"), 'uebung' (Abfrage in der
   Mitte, zählt nicht) oder leer (eine Karte, die zählt). Ein neues Wort zählt
   als EINE Karte — sein Wunsch; der Zähler oben und das Auffüllen zählen nur
   die Karten ohne Rolle. Die Anordnung macht ersterTagAnordnen(). */
function rundenRolle(i){ return (SESSION.rollen && SESSION.rollen[i]) || null; }
function rundeGezaehlt(bis){
  const n = typeof bis === 'number' ? bis : SESSION.words.length;
  let z = 0;
  for (let i = 0; i < n; i++) if (!rundenRolle(i)) z++;
  return z;
}
/* ⭐⭐ v605 — DER ERSTE TAG EINES NEUEN WORTES (Teil A des Box-1-Plans)
   Elias, 25.09.2026: „also das neue wort in der lerngruppe wird mir an dem tag
   dann insgesamt 3x gezeigt. erstens ganz am anfang als info kartei
   sozusagen, danach wieder nach ein paar karten und ganz zum schluss wieder
   richtig? ich würde die neue karte ganz am anfang, in mitte und ganz am ende
   packen weil so kann man sich die dinger besser merken."
   Also: Infokarten ganz vorn (umgedreht, nur „Weiter"), die Übung in der
   Mitte (zählt nicht), die entscheidende Abfrage ganz am Ende — die
   entscheidet (nochmal/schwer → bleibt in der Lerngruppe, gut → Box 2,
   leicht → Box 3). Nur für ein NEUES Wort (nie beantwortet) an seinem
   Beitrittstag (`gruppe` = heute, lerngruppeAufnehmen() in js/kern.js). */
function ersterTagAnordnen(worte){
  const heute = todayStr(0);
  const neuHeute = worte.filter(w => {
    const p = PROGRESS[w.id];
    return p && p.gruppe === heute && p.gruppeArt === 'neu' && !(Number(p.correct) > 0) && !(Number(p.wrong) > 0);
  });
  if (!neuHeute.length) return { worte, rollen: worte.map(() => null) };
  const rest = worte.filter(w => !neuHeute.includes(w));
  const mitte = Math.floor(rest.length / 2);
  return {
    worte: neuHeute.concat(rest.slice(0, mitte), neuHeute, rest.slice(mitte), neuHeute),
    rollen: neuHeute.map(() => 'info').concat(rest.slice(0, mitte).map(() => null),
      neuHeute.map(() => 'uebung'), rest.slice(mitte).map(() => null), neuHeute.map(() => null))
  };
}

/* ---------- Eine angefangene Runde übersteht das Schließen der App ----------
   (19.09.2026)

   ⛔⛔ `SESSION` lag bis heute NUR im Arbeitsspeicher. Wer die App schloss, war
   seine angefangene Runde los — ohne Meldung und ohne Spur. In der Nacht zum
   19.09.2026 ist genau das passiert: Elias hatte 9 von 10 Karten bewertet und
   stand auf der zehnten, und ich hatte ihm nach einer Auslieferung gesagt „App
   schließen und neu öffnen". Danach war die zehnte Karte weg, der Kreis blieb
   bei 9, und für ihn sah es aus wie ein Zählfehler:
   „ich habe alle karteikarten gemacht, dennoch ist der kreis nicht komplett
   zu, das ein fehler" (03:48:30).

   ⭐ Gesichert wird nicht das ganze Wort, sondern seine KENNUNG. Ein Wort kann
   sich zwischen zwei Starts ändern (Bedeutung, Kapitel, Eselsbrücke) — die
   fortgesetzte Runde soll die heutige Fassung zeigen, nicht die von vorhin.

   ⭐ Und gesichert wird beim BEWERTEN, mit dem Stand DANACH — nicht erst, wenn
   `weiter()` 210 ms später `idx` hochzählt. Stirbt die Seite in diesem Fenster
   (Anruf, Speicher knapp, App geschlossen), käme die eben beantwortete Karte
   sonst noch einmal und würde ein zweites Mal gezählt.

   ⛔ Der Schlüssel wird NICHT abgeglichen (`SYNC_SCHLUESSEL` in js/sync.js).
   Eine Runde gehört dem Gerät, auf dem sie läuft: Handy und Tablet würden sich
   sonst gegenseitig Karten unterschieben. Und das Ende einer Runde ist ein
   FEHLENDER Eintrag — der verliert jeden „jüngerer Stempel gewinnt"-Vergleich
   und käme Sekunden später zurück. [[ausfall_ist_unsichtbar_gebaut]]

   ⛔ Sie gilt nur für den laufenden Lerntag (`todayStr(0)`, Beginn 8 Uhr). Am
   nächsten Tag ist die Tagesration neu gerechnet; unbewertete Karten bleiben
   ohnehin fällig und kommen von selbst wieder. */
const OFFENE_RUNDE = 'vt_offeneRunde';

function rundeSichern(erledigt){
  const idx = (typeof erledigt === 'number') ? erledigt : SESSION.idx;
  if (!SESSION.words.length || SESSION.fertig || idx >= SESSION.words.length){ rundeVergessen(); return; }
  LS.set(OFFENE_RUNDE, {
    tag: todayStr(0),
    ids: SESSION.words.map(w => String(w && w.id)),
    idx,
    /* Über die WÖRTER, nicht über die Zahlen: beim Fortsetzen kann eine Karte
       fehlen, dann verschieben sich alle Indizes. Dieselbe Umrechnung wie in
       `passeRundeAnAuswahlAn()` weiter unten. */
    lautIds: [...(SESSION.laut || [])].map(i => String(SESSION.words[i] && SESSION.words[i].id)),
    /* Die Größe beim Bau — damit das Fortsetzen weiß, bis wohin es auffüllt
       (offeneRundeFortsetzen(), seit 23.09.2026). */
    ziel: Number(SESSION.ziel) || rundeGezaehlt(),
    /* v605: Rollen je Eintrag (Infokarte/Übung eines neuen Wortes). */
    rollen: SESSION.words.map((_, i) => rundenRolle(i)),
    /* Für die Seite „Runde geschafft“ (24.11.2026, aus Talib d26eeba): wie viele gezählte Karten bisher gewusst waren. */
    gewusst: Number(SESSION.gewusst) || 0,
    zeit: Date.now()
  });
}

function rundeVergessen(){
  /* `LS` kennt kein Löschen. `null` ist hier dasselbe und geht denselben Weg —
     mit Fehlermeldung bei vollem Speicher. */
  LS.set(OFFENE_RUNDE, null);
}

/* Was ist noch offen? Liest nur, verändert nichts — damit fragt die Startseite,
   ob sie den Hinweis unter dem Lern-Knopf zeigt. */
function offeneRundeStand(){
  const g = LS.get(OFFENE_RUNDE, null);
  if (!g || !Array.isArray(g.ids) || typeof g.idx !== 'number') return null;
  if (g.tag !== todayStr(0)) return null;
  /* Dieselbe Größe wie beim Fortsetzen (aufgefüllt bis zum Tagesziel) — sonst
     stünde hier „6 Karten fehlen", und die Runde zeigte danach 0/10. */
  /* v605: nur Karten, die zählen (ohne Infokarte und Übung eines neuen Wortes). */
  const rollenG = Array.isArray(g.rollen) ? g.rollen : [];
  let gesamt = g.ids.filter((_, i) => !rollenG[i]).length;
  const erledigt = g.ids.slice(0, g.idx).filter((_, i) => !rollenG[i]).length;
  const ziel = rundenZiel(g);
  if (gesamt < ziel && typeof currentPool === 'function'){
    const drin = new Set(g.ids.map(String));
    /* v603: dieselbe Menge, aus der offeneRundeFortsetzen() auffüllt — das
       Fällige und, solange das Tagesziel offen ist, vorziehbare Karten. */
    const vorrat = (typeof vorziehVorrat === 'function' && typeof zielHeuteOffen === 'function' && zielHeuteOffen())
      ? vorziehVorrat(drin) : undefined;
    /* v604: mit Lerngruppe kommt nicht jede fällige Box-1-Karte in Frage —
       also genau die Rechnung, mit der offeneRundeFortsetzen() auffüllt. */
    const gruppe = (typeof lerngruppe === 'function') ? lerngruppe().filter(w => !drin.has(String(w.id))) : undefined;
    const rest = currentPool().filter(w => !drin.has(String(w.id)));
    const dazu = (typeof tagesAuswahl === 'function') ? tagesAuswahl(rest, ziel - gesamt, vorrat, gruppe).length : rest.length;
    gesamt = Math.min(ziel, gesamt + dazu);
  }
  const fehlt = gesamt - erledigt;
  return fehlt > 0 ? { fehlt, gesamt } : null;
}

/* ⛔⛔ Bis wohin eine fortgesetzte Runde aufgefüllt wird: SEIT 24.09.2026
   mindestens bis zum Tagesziel. Elias, mit Bild der Runde: „hier wird mir 0/6
   angezeigt obwohl mein tagesziel 10 sind. diesen fehler hatten wir schonmal.
   das muss dringend und schnell behoben werden". Eine Runde, die zu klein
   GEBAUT wurde (beim Bau weniger fällig, andere Auswahl, halber Bestand), blieb
   bis dahin so klein wie beim Bau — „eine bewusst kleinere Runde bleibt klein"
   war MEINE Annahme vom 23.09., nicht seine. Aufgefüllt wird weiter nur aus
   currentPool(), also nur Fälliges aus seiner JETZIGEN Auswahl: ist wirklich
   weniger fällig, bleibt die Runde kleiner. Deckel „Aus" (0): die Größe beim Bau. */
function rundenZiel(g){
  const deckel = (typeof tagesDeckel === 'function') ? (Number(tagesDeckel()) || 0) : 0;
  const beimBau = Number(g && g.ziel) > 0 ? Number(g.ziel) : ((g && g.ids) ? g.ids.length : 0);
  return Math.max(beimBau, deckel);
}

/* ⭐ Welche Karte hat eine getauschte ersetzt? (23.09.2026) Zuerst der Tausch
   DIESES Starts (GETAUSCHT in js/kern.js), dann der Vermerk `uebertragen`, den
   merkeUebertragen() bei einem Tausch mit Stand in vt_progress hinterlässt. */
function nachfolgerNachTausch(id){
  const k = String(id);
  if (typeof GETAUSCHT !== 'undefined' && GETAUSCHT && GETAUSCHT.has(k)) return String(GETAUSCHT.get(k));
  const p = (typeof PROGRESS !== 'undefined' && PROGRESS) ? PROGRESS[k] : null;
  return (p && p.uebertragen) ? String(p.uebertragen) : null;
}

/* ⭐⭐ v656 (06.10.2026) — AUCH BEIM AUFFÜLLEN BEKOMMT EIN NEUES WORT SEINEN ERSTEN TAG
   Elias am 05.10.2026 zur Karte „Gast": „das ist aus m1 kap13 das hat keine
   introduction bekommen. warum? das für mich komplett neues wort". Seine Regel
   vom 25.09.2026 steht oben bei ersterTagAnordnen(): Infokarte ganz am Anfang,
   Übung in der Mitte, die entscheidende Abfrage ganz am Ende.
   Bis v655 hängte das Auffüllen einer fortgesetzten Runde JEDE Karte ohne Rolle
   hinten an — auch ein nie bewertetes Wort, das dabei in die Lerngruppe rückte.
   Es kam dann ein einziges Mal, als gewöhnliche Abfrage, und galt danach nie
   mehr als neu (nieAbgefragt() in js/kern.js). Dasselbe traf ein neues Wort
   der Lerngruppe von heute, das noch nicht beantwortet war.
   Welches Wort „heute neu" ist, entscheidet weiter allein ersterTagAnordnen()
   — eine Stelle, eine Regel.

   ⚠️ MEINE Bauart. Seine Regel nennt Anfang, Mitte und Ende einer Runde, nicht
   den Fall „mittendrin weiter":
   - „Anfang" ist die Stelle, an der er weitermacht (`idx`).
   - „Mitte" ist die Mitte dessen, was von da an noch offen ist.
   - Die entscheidenden Abfragen bleiben zusammen das Ende der Runde: erst die
     der Wörter, die in dieser Runde schon eingeführt sind, dahinter die der
     neu dazugekommenen. Gewöhnliche Auffüllkarten rücken deshalb VOR diesen
     Schluss; bis v655 standen sie dahinter, und die entscheidende Abfrage war
     nach einem Auffüllen nicht mehr das Ende.
   ⛔ Eine Karte mit Rolle darf nie die letzte sein — answer() rückt von ihr
   nur weiter, wenn noch etwas folgt. Hier folgt ihr immer ihre Abfrage.
   Geprüft von test-auffuellen-einfuehrung.mjs, mit Störtests. */
function auffuellenEinordnen(words, rollen, idx, dazu){
  if (!dazu.length) return;
  const erster = ersterTagAnordnen(dazu);
  const neu = erster.worte.filter((_, i) => erster.rollen[i] === 'info');
  const gewoehnlich = dazu.filter(w => !neu.includes(w));
  /* Der Schluss: die Abfragen der Wörter, die in dieser Runde schon eine
     Infokarte oder Übung haben. */
  const eingefuehrt = new Set(words.filter((_, i) => rollen[i]).map(w => String(w.id)));
  let ende = words.length;
  while (ende > idx && !rollen[ende - 1] && eingefuehrt.has(String(words[ende - 1].id))) ende--;
  const offenW = words.slice(idx, ende).concat(gewoehnlich);
  const offenR = rollen.slice(idx, ende).concat(gewoehnlich.map(() => null));
  const schlussW = words.slice(ende), schlussR = rollen.slice(ende);
  const mitte = Math.floor(offenW.length / 2);
  words.splice(idx, words.length - idx,
    ...neu, ...offenW.slice(0, mitte), ...neu, ...offenW.slice(mitte), ...schlussW, ...neu);
  rollen.splice(idx, rollen.length - idx,
    ...neu.map(() => 'info'), ...offenR.slice(0, mitte), ...neu.map(() => 'uebung'), ...offenR.slice(mitte),
    ...schlussR, ...neu.map(() => null));
}

/* Baut die gesicherte Runde wieder auf. `true` heißt: der Lernbildschirm steht
   schon, es geht bei der Karte weiter, die noch offen war. */
function offeneRundeFortsetzen(){
  const g = LS.get(OFFENE_RUNDE, null);
  if (!g || !Array.isArray(g.ids) || typeof g.idx !== 'number') return false;
  if (g.tag !== todayStr(0)){ rundeVergessen(); return false; }
  const lautIds = Array.isArray(g.lautIds) ? g.lautIds.map(String) : [];
  const alleIds = g.ids.map(String);
  const words = [];
  const rollen = [];          /* v605: parallel zu words */
  let weg = 0;
  g.ids.forEach((id, i) => {
    let w = VOCAB_DATA.find(v => String(v.id) === String(id));
    /* ⭐ Seit dem 23.09.2026: eine inzwischen GETAUSCHTE Karte geht mit ihrer
       Karte aus dem Buch weiter, statt still wegzufallen. Elias: „warum ist
       hier von 8? ich hatte von 10 eingestellt". Nur, wenn die Buchkarte nicht
       ohnehin in der Runde steht; „laut sagen" wandert mit. Eine wirklich
       gelöschte Karte fällt weiter weg — dafür gibt es keinen Ersatz. */
    if (!w){
      const nach = nachfolgerNachTausch(id);
      const ersatz = (nach && !alleIds.includes(nach)) ? VOCAB_DATA.find(v => String(v.id) === nach) : null;
      if (ersatz && !words.includes(ersatz)){
        w = ersatz;
        if (lautIds.includes(String(id))) lautIds.push(String(ersatz.id));
      }
    }
    if (w){ words.push(w); rollen.push(Array.isArray(g.rollen) ? (g.rollen[i] || null) : null); }
    else if (i < g.idx) weg++;           /* fällt vor dem Zeiger weg: Zeiger mit */
  });
  const idx = Math.max(0, g.idx - weg);
  if (!words.length || idx >= words.length){ rundeVergessen(); return false; }
  /* ⭐ Fehlt dann noch eine Karte (wirklich gelöscht, oder eine Runde, die schon
     vor v574 geschrumpft war): aus dem heute Fälligen auffüllen, bis die Runde
     so groß ist wie beim Bau. Elias, 23.09.2026: „behebe vorallem den fehler das
     dort keine 8 sondern von 10 steht bei karteikarten".
     Eine Sicherung von vor v574 kennt ihre Größe nicht — dann gilt „Karten pro
     Tag" (tagesDeckel). Gibt das Fällige nicht genug her, bleibt sie kleiner:
     erfunden wird keine Karte. */
  const ziel = rundenZiel(g);
  const gezaehlt = () => rollen.filter(r => !r).length;
  if (gezaehlt() < ziel && typeof currentPool === 'function'){
    const drin = new Set(words.map(w => String(w.id)));
    /* ⭐ Seit 25.09.2026 nach DERSELBEN Regel wie beim Bau (tagesAuswahl:
       5 zu 5, ein Platz fürs am längsten falsche Wort, neue zuerst). Elias
       zu „Angefangene Runde auffüllen: nach genau dieser Regel": „das klingt
       gut. mach das". Vorher kamen die fehlenden Karten nur nach „am
       längsten fällig". */
    const rest = currentPool().filter(w => !drin.has(String(w.id)));
    /* v603: freie Plätze auch hier in seiner Reihenfolge (vorziehVorrat()). */
    const vorrat = (typeof vorziehVorrat === 'function' && typeof zielHeuteOffen === 'function' && zielHeuteOffen())
      ? vorziehVorrat(drin) : undefined;
    const gruppe = (typeof lerngruppe === 'function') ? lerngruppe().filter(w => !drin.has(String(w.id))) : undefined;
    const nach = (typeof tagesAuswahl === 'function') ? tagesAuswahl(rest, ziel - gezaehlt(), vorrat, gruppe) : rest;
    if (typeof lerngruppeAufnehmen === 'function') lerngruppeAufnehmen(nach);
    /* Je Wort EINE Karte, die zählt — auch ein neues (v605). Wohin die Karten
       kommen, entscheidet auffuellenEinordnen() oben (v656). */
    auffuellenEinordnen(words, rollen, idx, nach.slice(0, Math.max(0, ziel - gezaehlt())));
  }
  const laut = new Set();
  words.forEach((w, i) => { if (lautIds.includes(String(w.id))) laut.add(i); });
  /* `dirs` bleibt leer: die Abfragerichtung wird je Karte neu entschieden und
     hängt am Lernstand — der kann sich seit gestern geändert haben. */
  SESSION = { words, idx, dirs: [], fertig: false, laut, ziel, rollen, gewusst: Number(g.gewusst) || 0 };
  showScreen('learn');
  return true;
}

/* ⭐⭐ „JETZT LERNEN" WARTET, BIS DER BESTAND STEHT (23.09.2026)
   Elias, 02:53, mit dem Bild seiner Runde: „warum ist hier von 8? ich hatte von
   10 eingestellt".
   Die Bücher, vokabeln-eigene.js und die Tausche kommen erst NACH dem ersten
   Bild (DOMContentLoaded in js/buecher.js). Wer schneller tippte, bekam eine
   Runde aus dem halben Bestand — mit Karten, die Augenblicke später getauscht
   waren —, und ein Fortsetzen in dieser Zeit fand die Buchkarten noch nicht und
   ließ sie weg. Nachgestellt mit seinem Gerätestand: tippen nach 0 ms ergibt 10
   Karten mit „Fleisch", nach dem Neustart 0/9; bei sechsfach gedrosseltem
   Prozessor bis 120 ms nach dem Start.
   ⚠️ Höchstens START_WARTEN_MS: hängt der Start, geht es danach mit dem weiter,
   was da ist — wie vorher, nur nicht mehr sofort.
   ⚠️ Ein zweites Tippen während des Wartens tut nichts. Sonst entstünden zwei
   Runden, und „laut sagen" wanderte doppelt weiter.
   Geprüft von werkzeuge/pruefe-offene-runde.mjs. */
const START_WARTEN_MS = 6000;
let LERNEN_WARTET = false;
async function lernenBeginnen(){
  /* Eine laufende Runde im Arbeitsspeicher: sofort weiter, gebaut wird nichts. */
  if (SESSION.words.length && !SESSION.fertig){ showScreen('learn'); return; }
  if (LERNEN_WARTET) return;
  LERNEN_WARTET = true;
  try {
    if (typeof STARTBESTAND_BEREIT !== 'undefined')
      await Promise.race([STARTBESTAND_BEREIT, new Promise(f => setTimeout(f, START_WARTEN_MS))]);
  } finally { LERNEN_WARTET = false; }
  if (SESSION.words.length && !SESSION.fertig){ showScreen('learn'); return; }
  if (offeneRundeFortsetzen()) return;
  startLearningSession();
}

/* ---------- Jede sechste Karte ein Fachbegriff (17.08.2026) ----------

   Elias: „und da ist es auch wichtig, dass auch vorallem begriffe genutzt
   werden, die in meinem unterricht häufiger verwendet werden wie harfuljar
   oder so", und zum Umfang: „einen guten Teil von der Übung geben, nicht zu
   viel". Bei einer 20er-Runde sind das drei Karten (Platz 6, 12, 18).

   ⭐ Warum das aktiv gebaut werden muss und sich nicht von selbst einstellt:
   `currentPool()` ist nach Ueberfaelligkeit sortiert und wird danach auf die
   Rundengroesse ABGESCHNITTEN. Zehn Fachbegriffe unter 181 Woertern landen
   dabei fast nie in den ersten zwanzig - gemessen war ihr Anteil vorher
   **6 von 171 = 3,5 %**, und diese sechs lagen unter „Eigene".

   ⛔ Nicht faellige Fachbegriffe werden NICHT hereingezwungen. Das waere die
   naheliegende Abkuerzung („dann sind es garantiert immer drei"), sie wuerde
   aber die Leitner-Abstaende aushebeln: ein Wort, das erst in acht Tagen
   drankommen soll, wuerde jeden Tag wieder abgefragt. Solange die zehn frisch
   sind, sind sie ohnehin alle faellig; spaeter ruecken sie auseinander, und
   dann sind zwei Fachbegriffe in einer Runde die richtige Zahl, nicht drei. */
const FACH_TAKT = 6;

function fachbegriffTakt(pool, size){
  const laenge = Math.min(size, pool.length);
  /* ⛔ `book`, nicht `chapter`. Seit dem 20.08.2026 tragen die Fachbegriffe
     chapter 'personal' (Elias wollte sie unter den eigenen Vokabeln). Wer hier
     weiter nach chapter fragt, findet keinen einzigen mehr — der Takt hörte
     auf zu wirken, ohne dass irgendetwas meldet. */
  const fach = pool.filter(w => w.book === 'grammar');
  if (!fach.length) return pool.slice(0, laenge);
  const rest = pool.filter(w => w.book !== 'grammar');

  /* Platz 6, 12, 18 … also Index 5, 11, 17. */
  const plaetze = [];
  for (let i = FACH_TAKT - 1; i < laenge; i += FACH_TAKT) plaetze.push(i);
  /* ⛔ KURZE RUNDEN HATTEN GAR KEINEN TAKT (06.09.2026).

     Bis heute war 10 die kleinste Rundengröße, und die Schleife oben lieferte
     immer mindestens einen Platz. Seit Elias eine eigene Zahl eintragen kann
     („letztens wollte ich aber 15 lernen"), sind auch 1 bis 5 möglich — und
     dort blieb `plaetze` LEER. Dann greift `nimm = 0` und die Funktion gibt
     den rohen Pool zurück.

     Gemessen bei Größe 5: Fachbegriffe auf den Plätzen 1, 2 und 4 — drei von
     fünf Karten, weil der Pool zufällig mit zweien beginnt. Aus „regelmäßig
     eingestreut" wurde „überwiegend Grammatik".

     Deshalb bekommt eine kurze Runde EINEN Platz, und zwar den letzten: so
     steht am Anfang das, wofür er die Runde gestartet hat.
     [[bedingung_wird_durch_die_handlung_ungueltig]] */
  if (!plaetze.length && laenge > 0) plaetze.push(laenge - 1);
  const nimm = Math.min(plaetze.length, fach.length);
  if (!nimm) return pool.slice(0, laenge);

  const gewaehlt = fach.slice(0, nimm);
  /* Uebrige Fachbegriffe hinten anhaengen statt wegwerfen: sind zufaellig
     mehr faellig als Plaetze da sind, duerfen sie ganz normal mitlaufen. */
  const fueller  = rest.concat(fach.slice(nimm)).slice(0, laenge - nimm);

  const runde = [];
  let fi = 0, ri = 0;
  for (let i = 0; i < laenge; i++){
    if (fi < nimm && plaetze[fi] === i) runde.push(gewaehlt[fi++]);
    else runde.push(fueller[ri++]);
  }
  return runde;
}

/* ⭐ Etwa die Hälfte der Runde bekommt „laut mitsprechen" — und zwar REIHUM.
   ================================================================
   Der Zustand liegt in `LAUT_STAND` (js/kern.js), dort steht auch, warum das
   Wandern kein Beiwerk ist: der Produktionseffekt ist ein Item-Effekt, und der
   Kontrast zu den nicht markierten Karten trägt ihn.

   Gewählt werden die Wörter, die am längsten nicht dran waren. `-1` für „nie
   dran" sorgt dafür, dass neue Wörter zuerst kommen; bei Gleichstand
   entscheidet die Stellung in der Runde, damit die Auswahl bei gleicher Lage
   reproduzierbar bleibt und nicht bei jedem Aufruf springt.

   ⚠️ Gibt der Speicher nichts her (privates Fenster, gelöschte Daten), ist
   `LAUT_STAND` ein leeres Objekt — dann sind alle „nie dran", und die erste
   Hälfte der Runde wird markiert. Das ist der richtige Rückfall: lieber die
   Hälfte ohne Gedächtnis als gar keine. [[localstorage_kann_werfen]] */
function waehleLautKarten(words){
  if (typeof LAUT_STAND !== 'object' || !LAUT_STAND) return new Set();
  if (!words.length) return new Set();
  /* Bei einer einzelnen Karte wäre „die Hälfte" 0 oder 1 — 1 ist richtig,
     sonst gäbe es in kurzen Runden nie eine Aufforderung. */
  const wieViele = Math.max(1, Math.round(words.length / 2));

  const reihe = words.map((w, i) => ({ i, id: String(w && w.id),
    zuletzt: Number.isFinite(LAUT_STAND[String(w && w.id)]) ? LAUT_STAND[String(w && w.id)] : -1 }));
  reihe.sort((a, b) => (a.zuletzt - b.zuletzt) || (a.i - b.i));

  LAUT_RUNDE = (Number(LAUT_RUNDE) || 0) + 1;
  const gewaehlt = new Set();
  for (const e of reihe.slice(0, wieViele)){
    gewaehlt.add(e.i);
    LAUT_STAND[e.id] = LAUT_RUNDE;
  }
  /* ⛔ Der Stand wird beim AUFBAU der Runde geschrieben, nicht am Ende.
     Bricht Elias mitten in der Runde ab — bei ADHS der Normalfall, nicht die
     Ausnahme —, wäre am Ende nichts gespeichert und dieselben Wörter kämen
     wieder. Genau das soll nicht passieren. */
  if (typeof saveLautStand === 'function') saveLautStand();
  return gewaehlt;
}

/* Die Taste „Erst 5 Karten zum Aufwärmen“ (aufwaermRunde() in js/kern.js). Eine laufende oder offene Runde geht vor. */
function aufwaermenBeginnen(){
  if (SESSION.words.length && !SESSION.fertig){ showScreen('learn'); return; }
  startLearningSession(aufwaermRunde());
}

function startLearningSession(vorgabe){
  /* ⭐ Die Runde kommt aus der TAGESRATION, nicht aus dem ganzen Rückstand.
     Ohne den Deckel bestünde sie bei 80 täglich fälligen Box-1-Wörtern
     praktisch immer aus Box 1 — die Wiederholungen aus Box 4 und 5 kämen nie
     dran. Die Begründung steht bei `tagesAuswahl()` in js/kern.js. */
  /* v603: tagesRunde() = das Fällige nach tagesAuswahl() und, solange das
     Tagesziel offen ist, freie Plätze mit noch nicht fälligen Karten. */
  let words = Array.isArray(vorgabe) && vorgabe.length ? vorgabe : (typeof tagesRunde === 'function') ? tagesRunde()
            : (typeof tagesPool === 'function') ? tagesPool() : currentPool();
  /* ⭐⭐ IMMER WEITERLERNEN (08.12.2026). Elias von unterwegs (Eingang 06.12. und 07.12.2026, dort
     „WICHTIG, GANZ OBEN“): „Man soll immer lernen können, auch wenn heute nichts mehr fällig ist.“ Die
     Notiz dazu: „Prüfen, ob der Arabisch-Trainer dasselbe Problem hat, und dort gleich mitfixen.“
     Bis hierher war die Runde nach erreichtem Tagesziel nur das Fällige (zielHeuteOffen() in
     js/kern.js, dort als MEINE Grenze vermerkt) — bei 0 Fälligen kam nur „Nichts fällig“. Jetzt baut
     dieselbe Auswahl in dem Fall die Runde wie vor dem Ziel: Karten vorziehen (Box 2/3, dann
     Lerngruppe, dann Box 4–7) und mit neuen Wörtern bis zum Pensum auffüllen. Eine vorgezogene Karte
     zählt bei der Antwort wie eine fällige (stufeErgebnis(), 17.11.2026). „Alles erledigt“ auf der
     Startseite bleibt stehen: tagesRunde() selbst ist unverändert. Deckel „Aus“: 10 Plätze.
     Gleich gebaut wie im Russisch-Trainer (dort zuerst, 08.12.2026); bewacht von
     werkzeuge/pruefe-weiterlernen.mjs. */
  if (!words.length && typeof tagesAuswahl === 'function' && typeof vorziehVorrat === 'function')
    words = tagesAuswahl(currentPool(), tagesDeckel() || 10, vorziehVorrat(),
      (typeof lerngruppe === 'function') ? lerngruppe() : undefined);
  /* v604: wer heute neu in die Lerngruppe rückt, wird JETZT aufgenommen —
     beim Bau der Runde, nie bei der Anzeige (lerngruppeAufnehmen()). */
  if (typeof lerngruppeAufnehmen === 'function') lerngruppeAufnehmen(words);
  if (words.length === 0){ toast('Nichts fällig – schau später wieder vorbei.'); showScreen('home'); return; }
  /* ⭐ Die Runde IST die Tagesration — seit dem 22.09.2026 gibt es keine
     zweite Zahl mehr daneben. Die Einstellung „Sitzungsgröße" ist an diesem
     Tag entfernt worden, weil sie nie zum Zug kam: `tagesPool()` hatte schon
     auf 10 geschnitten, bevor die 20 überhaupt gefragt wurde. Steht der Deckel
     auf „Aus", ist die Runde bewusst alles Fällige — genau das bedeutet „Aus".
     Die Begründung steht bei den SETTINGS-Vorgaben in js/kern.js. */
  const size = words.length;
  /* ⭐ Ohne Tagesdeckel schneidet erst der Takt unten auf die Rundengröße — dann
     müssen neue Vokabeln VORHER nach vorn, sonst gälte Elias' Regel („wenn neue
     vokabeln kommen … dann bekomen die immer den vorzug") nur mit Deckel.
     Mit Deckel hat tagesAuswahl() sie schon ausgewählt. neueZuerst() in js/kern.js. */
  if (typeof tagesDeckel === 'function' && !tagesDeckel() && typeof neueZuerst === 'function') words = neueZuerst(words);
  /* Auch wenn die ganze Auswahl in eine Runde passt: der Takt sortiert die
     Fachbegriffe auf die Plaetze 6/12/18, statt sie irgendwo zu lassen. */
  words = fachbegriffTakt(words, size);
  /* v605: neue Wörter am ersten Tag dreimal (ersterTagAnordnen() oben);
     `ziel` bleibt die Zahl der Karten, die zählen. */
  const ziel = words.length;
  const anordnung = ersterTagAnordnen(words);
  words = anordnung.worte;
  SESSION = { words, idx:0, dirs:[], fertig:false, laut: waehleLautKarten(words), ziel, rollen: anordnung.rollen };
  /* Aufnahmen dieser Runde schon im Hintergrund holen (aus Talib, 30.11.2026; Elias dort: „das hört sich gut an“). */
  if (typeof tonVorladen === 'function') tonVorladen(words.flatMap(w => [sprechText(w), w.sentAr]));
  /* Schon vor der ersten Antwort sichern: wer die App auf Karte 1 schließt,
     soll dieselbe Runde wiederfinden und nicht eine neu gewürfelte. */
  rundeSichern(0);
  showScreen('learn');
}

/* Zieht eine LAUFENDE Runde nach, wenn sich Buch oder Kapitelauswahl geaendert
   haben. Ohne das lernte Elias weiter Wörter aus Kapiteln, die er gerade
   abgewählt hatte (im Browser nachgestellt am 30.07.2026: Kapitel 13, 16, 18
   und 24 blieben in der Runde stehen).

   Bewusst NICHT die ganze Runde neu bauen: die schon beantworteten Karten
   sollen beantwortet bleiben. Es werden nur die Wörter entfernt, die nicht mehr
   zur Auswahl passen, und der Zeiger wird mitgezogen, damit er auf derselben
   Karte stehen bleibt wie vorher. Bleibt nichts übrig, ist die Runde vorbei. */
function passeRundeAnAuswahlAn(){
  if (!SESSION.words.length || SESSION.fertig) return false;
  const bisher = SESSION.words;
  const aktuellesWort = bisher[SESSION.idx];
  const behalten = bisher.map(w => passtZurAuswahl(w));
  const bleibt = bisher.filter((_, i) => behalten[i]);
  if (bleibt.length === bisher.length) return false;      // nichts zu tun

  const entfernt = bisher.length - bleibt.length;
  if (!bleibt.length){
    SESSION = { words:[], idx:0, dirs:[], fertig:true };
    rundeVergessen();
    showScreen('home', { ersetzen:true });
    toast('Diese Auswahl enthält keine fälligen Wörter mehr — Runde beendet.');
    return true;
  }
  /* Der Zeiger muss mitwandern: stand er auf Karte 12 und fallen davor drei
     Karten weg, ist dieselbe Karte jetzt Nummer 9. Sonst springt die Runde. */
  /* v605: über die Stellen zählen, nicht über indexOf — ein neues Wort steht
     am ersten Tag dreimal in der Runde. */
  let neuerIdx = behalten.slice(0, SESSION.idx).filter(Boolean).length;
  if (neuerIdx >= bleibt.length) neuerIdx = bleibt.length - 1;
  /* ⛔ Die Laut-Markierung hängt am INDEX, und der verschiebt sich hier genau
     so wie `idx`. Ohne diese Umrechnung trüge nach dem Abwählen eines Kapitels
     die falsche Karte das Zeichen — und niemand merkte es, weil beide
     Zustände für sich stimmig aussähen. Also über die WÖRTER umrechnen, nicht
     über die Zahlen. [[treffer_und_fundstelle_trennen]] */
  const lautWoerter = new Set([...(SESSION.laut || [])].map(i => bisher[i]));
  const neueLaut = new Set();
  bleibt.forEach((w, i) => { if (lautWoerter.has(w)) neueLaut.add(i); });
  /* `ziel` schrumpft mit: hier hat ER Kapitel abgewählt, das Fortsetzen soll
     die Runde nicht mit anderen Karten wieder auffüllen. */
  const neueRollen = (SESSION.rollen || []).filter((_, i) => behalten[i]);
  SESSION = { words: bleibt, idx: neuerIdx, dirs: [], fertig: false, laut: neueLaut, rollen: neueRollen,
    gewusst: Number(SESSION.gewusst) || 0,
    ziel:bleibt.filter((_, i) => !neueRollen[i]).length };
  /* Die gesicherte Runde zieht mit: sonst käme beim nächsten Start wieder die
     Fassung MIT den abgewählten Kapiteln. */
  rundeSichern();
  renderCard();
  toast(`${entfernt} Wort${entfernt===1?'':'e'} aus abgewählten Kapiteln entfernt.`);
  return true;
}

/* ⭐ „Nach Box" (11.09.2026 abends). Elias: „was hälst du dann davon wenn wir
   die ersten zwei boxen nur auf arabisch anzeigen lassen und ab box 3 wieder
   gemischt machen? wenn ich so doch besser lernen sollte" — und dann: „arbeite
   erstmal daran".

   Box 1 und 2 fragen nur Arabisch → Deutsch, ab Box 3 wie „Gemischt". Grund:
   Terai, Yamashita & Pasich 2021 — schwächere Lerner lernen in Richtung
   L2 → L1 wirksamer, stärkere in L1 → L2. ⚠️ Die Studie hat 28 Teilnehmer und
   teilt LERNER nach ihrem Niveau ein, nicht Wörter nach ihrer Box; dass die
   Box dafür ein brauchbares Maß ist, ist plausibel, aber nicht gemessen
   (Nachrecherche 08.09.2026, 04 - Wissen/Lernen-mit-ADHS.md). Die Grenze bei
   Box 3 ist Elias' Wahl, keine Zahl aus einer Studie.

   ⛔ „Gemischt (zufällig)" bleibt eine eigene Wahl und würfelt weiter bei JEDER
   Box — Elias am 07.09.2026: „option für gemischt soll trotzdem in
   einstellungen bleiben".

   ⚠️ Die Richtung wird je Karte EINMAL festgelegt (SESSION.dirs), auch bei
   „Nach Box" — sonst wechselte sie zwischen Vorderseite und Antwortprüfung,
   wenn die Bewertung die Box dazwischen verschiebt. Ein neues Wort ohne
   Fortschritt zählt als Box 1. Bewacht von test-richtung-nach-box.mjs. */
const RICHTUNG_NUR_ARABISCH_BIS_BOX = 2;

function cardDirection(idx){
  const wahl = SETTINGS.direction;
  if (wahl === 'mixed' || wahl === 'box'){
    if (SESSION.dirs[idx] === undefined){
      const w = SESSION.words[idx];
      const p = w ? PROGRESS[w.id] : null;
      const box = (p && p.box) || 1;
      SESSION.dirs[idx] = (wahl === 'box' && box <= RICHTUNG_NUR_ARABISCH_BIS_BOX)
        ? 'ar-de'
        : (Math.random() < 0.5 ? 'ar-de' : 'de-ar');
    }
    return SESSION.dirs[idx];
  }
  return wahl || 'ar-de';
}

function renderCard(){
  const w = SESSION.words[SESSION.idx];
  const card = document.getElementById('flashcard');
  const inner = document.getElementById('flashcardInner');

  /* Karte ohne Animation auf die Vorderseite zuruecksetzen. Wuerde man die
     'flipped'-Klasse einfach entfernen, drehte die Karte sichtbar zurueck - und
     weil der neue Inhalt zu dem Zeitpunkt schon gesetzt ist, blitzte dabei die
     Rueckseite der NAECHSTEN Vokabel auf (Spoiler). Reihenfolge ist wichtig:
     erst Uebergaenge abschalten, dann zuruecksetzen, dann per Reflow festschreiben,
     erst danach die Uebergaenge wieder freigeben. */
  card.style.transition = 'none';
  inner.style.transition = 'none';
  card.classList.add('ohne-drehung');   // auch die Sichtbarkeit der Seiten schaltet sofort (index.html, .flashcard-face)
  card.style.transform = '';
  card.classList.remove('flipped');
  /* ⭐ Eine Karte „Neues Wort“ steht SOFORT auf der Rückseite, solange die Übergänge aus sind (30.11.2026, aus Talib).
     Elias dort über einen Freund mit iPhone: „wenn ein neues Wort gezeigt wird, dann erscheint dieses Wort für
     ungefähr 1 Sekunde, also ganz kurz, auf der Vorderseite und dreht dann zur Rückseite um. Bei neuen Wörtern soll
     das aber direkt nur auf der Rückseite sein, sodass man erst gar nicht die Vorderseite sieht.“ Vorher drehte sie
     erst weiter unten (rolle === 'info'), mit Übergang. */
  if (typeof rundenRolle === 'function' && rundenRolle(SESSION.idx) === 'info') card.classList.add('flipped');
  void card.offsetWidth;
  card.style.transition = '';
  inner.style.transition = '';
  card.classList.remove('ohne-drehung');

  /* ⛔ Den Rollstand der Rueckseite zuruecksetzen. Ohne das kommt die naechste
     Karte in der Stellung der vorigen hoch — nachgemessen am 21.08.2026: nach
     einem Rollen um 200 px stand die deutsche Antwort der NAECHSTEN Karte
     129 px oberhalb der Kartenkante, also ausser Sicht.

     Das ist ein Fehler, den bis heute niemand erleben konnte: rollen ging zwar
     immer, aber es sah niemand, dass es geht. Mit dem Rollhinweis wird er
     sofort erreichbar. [[fehler_den_der_entwickler_nie_erlebt]] */
  karteRueckseite().scrollTop = 0;

  /* Offenes Grammatik-Popover schliessen. Es haengt an `position:fixed` am
     Bildschirm, nicht an der Karte - beim Kartenwechsel blieb es deshalb
     stehen und verdeckte die naechste Karte. Elias' Meldung vom 30.07.2026:
     "wenn die Karte umgedreht ist und man auf den Satzbauhinweis drueckt und
     die Karte weg wischt, dann bleibt der Satzbau-Hinweis bestehen ... ich
     sehe schon die naechste Karte doch sie wird teilweise von dem Hinweis
     verdeckt."
     Hier statt im Wisch-Code, weil `renderCard` ALLE Wege abdeckt: Wischen,
     die vier Antwortknoepfe und den Rundenstart. */
  const pop = document.getElementById('gramPopover');
  if (pop) pop.classList.remove('show');

  /* ⛔ Auf der Mehrzahlkarte steht oben links KEINE Einzahl mehr (12.11.2026).
     Elias in Google Tasks: „Vokabeltrainer bei pluralkarte singular oben links weg
     machen lassen", dazu im Chat: „da möchte ich wegen pluralkarte das da singular
     nicht mehr angezeigt wird". Bis dahin stand hier kapitelBeschriftung() mit
     „… · Plural von <Einzahl>" — die Lösung stand vorne mit auf der Karte.
     Die Art bleibt („Plural · unregelmäßig"), die Einzahl steht weiter unten im
     Kästchen „Singular" (sein Satz vom 20.10.2026, Zeile „forms.push" unten).
     Nur hier: in Wortlisten und Suche bleibt „Plural von …" (kapitelBeschriftung). */
  const art = (w.istPlural && w.sgAr && typeof pluralArtText === 'function') ? pluralArtText(w.sgAr, w.ar) : '';
  document.getElementById('cardChapter').textContent = (w.istPlural && w.sgAr)
    ? 'Plural' + (art ? ' · ' + art : '')
    : kapitelBeschriftung(w);
  /* Dualkarte (seit 20.11.2026): oben nur „Dual", die Einzahl erst unten im Kästchen „Singular". */
  if (w.istDual) document.getElementById('cardChapter').textContent = 'Dual';
  if (w.istGegenwart) document.getElementById('cardChapter').textContent = 'Gegenwart';   // seit 30.11.2026, aus Talib

  /* ⭐ „Laut sagen" — auf etwa der Hälfte der Karten, reihum wechselnd.
     Die Auswahl trifft `waehleLautKarten()` beim Rundenaufbau; hier wird sie
     nur angezeigt. ⚠️ `hidden` per Klasse, wie bei `cardNoteDot`: ein
     `style.display` verliert gegen die Klassenregel, und dann steht das
     Zeichen auf jeder Karte. [[hidden_verliert_gegen_display]] */
  const lautChip = document.getElementById('cardLaut');
  if (lautChip) lautChip.classList.toggle('hidden',
    !(SESSION.laut && SESSION.laut.has && SESSION.laut.has(SESSION.idx)));

  const dir = cardDirection(SESSION.idx);
  const frontEl = document.getElementById('cardArabic');
  const backEl = document.getElementById('cardGerman');
  /* lang/dir IMMER auf beiden Seiten explizit setzen. Frueher wurde beim Wechsel
     zurueck auf ar-de nur `dir` entfernt - `lang="ar"` blieb am deutschen Text
     haengen, was Schriftwahl und Sprachausgabe des Browsers verfaelscht hat. */
  /* ⭐ Der Begriff der VORDERSEITE steht auf der Rueckseite noch einmal klein in
     Klammern daneben. Elias am 16.08.2026: "manchmal sehe ich dann den begriff
     auf der rückseite und hab schon vergessen wie er auf der vorderseite heißt
     weil ich ihn halt noch nicht kenne."

     Genau da liegt der Punkt: Bei einem Wort, das man SCHON kann, traegt man
     die Frage im Kopf mit. Bei einem neuen nicht - und die Karte dreht die
     Frage beim Umdrehen weg. Man sieht die Loesung dann ohne das, wozu sie die
     Loesung ist, und der Abgleich, auf dem das Lernen beruht, faellt aus.

     Es verraet nichts: auf der Rueckseite sind ohnehin beide Seiten offen.
     Der Echo-Span traegt seine Sprache als eigene Klasse und nicht ueber den
     Elternzustand `back-as-arabic` - sonst haengen zwei Regeln an einem
     Selektor und die spaetere gewinnt still.

     ⚠️ Der Abstand steht als echtes Leerzeichen VOR dem Span, nicht als
     `margin-inline-start` im CSS. Am 16.08. gemessen: der Span traegt
     `dir="rtl"`, und damit zeigt sein „inline-start" nach RECHTS — der Abstand
     landete auf der falschen Seite (`margin-right:12,16px`, links 0), und
     „weiß" klebte an der Klammer. Die Klassenpruefung war dabei gruen; gesehen
     hat es erst das Bildschirmfoto. Ein Leerzeichen kennt keine Richtung und
     erlaubt nebenbei den Zeilenumbruch auf schmalen Geraeten.

     ⭐ Das Echo steht in BEIDEN Richtungen rechts (Elias am 16.08.: „die
     ‚(fünf)' sollte auf der rechten seite sein"). Dafuer dreht sich die
     Reihenfolge im Markup: in einem `dir="rtl"`-Kasten steht das ERSTE Element
     ganz rechts, also kommt dort das Echo zuerst und die Antwort danach. Bei
     `ltr` genau umgekehrt. Wer beide Zweige gleich baut, bekommt das Echo je
     nach Abfragerichtung auf einer anderen Seite - und genau so sah es aus. */
  const echo = (roh, sprache) =>
    `<span class="vs-echo ist-${sprache}" lang="${sprache==='ar'?'ar':'de'}"` +
    `${sprache==='ar'?' dir="rtl"':''}>(${escapeHtml(roh)})</span>`;

  /* Nichts steht doppelt (aus Talib, 30.11.2026, Elias: „ich will aber nicht das es doppelt steht“): auf der
     Rückseite sagt das Abzeichen (cardZeit unten) „Plural“ oder „Dual“, darum fällt dort der Zusatz in Klammern weg.
     ⚠️ Anders als in Talib bleibt er in den DATEN und auf der Vorderseite bei Deutsch→Arabisch: dort gibt es kein
     Abzeichen, und ohne ihn hieße die Frage „Lehrer“ statt „Lehrer (Plural)“ (Grund am Kopf von bauePluralKarte()
     in js/kern.js; auch Wortlisten, Suche und Hörmodus lesen denselben Text). Meine Abgrenzung (Claude). */
  const deHinten = (w.istPlural || w.istDual) ? String(w.de || '').replace(/\s*\((Plural|Dual)\)\s*$/, '') : w.de;
  if (dir === 'de-ar'){
    frontEl.textContent = w.de;
    frontEl.classList.add('front-as-german');
    frontEl.setAttribute('dir','ltr'); frontEl.setAttribute('lang','de');
    /* rtl: erstes Element = ganz rechts, also Echo zuerst. */
    backEl.innerHTML = echo(deHinten, 'de') + ' ' + escapeHtml(w.ar);
    backEl.classList.add('back-as-arabic');
    backEl.setAttribute('dir','rtl'); backEl.setAttribute('lang','ar');
  } else {
    frontEl.textContent = w.ar;
    frontEl.classList.remove('front-as-german');
    frontEl.setAttribute('dir','rtl'); frontEl.setAttribute('lang','ar');
    /* ltr: letztes Element = ganz rechts, also Antwort zuerst. */
    backEl.innerHTML = escapeHtml(deHinten) + ' ' + echo(w.ar, 'ar');
    backEl.classList.remove('back-as-arabic');
    backEl.setAttribute('dir','ltr'); backEl.setAttribute('lang','de');
  }

  /* Nebenbedeutung: steht auf der Rueckseite, egal in welche Richtung abgefragt
     wird. Bei de-ar steht vorne nur die Lektionsbedeutung - die zweite waere
     dort ein Ratehinweis auf ein Wort, das man noch nennen soll. */
  const nebenEl = document.getElementById('cardNebenbedeutung');
  nebenEl.textContent = w.deNeben ? `auch: ${w.deNeben}` : '';
  nebenEl.classList.toggle('hidden', !w.deNeben);

  /* Geschlecht auf der Rueckseite (arabicroots-Paritaet D). Nur wo es etwas
     aussagt: Partikeln wie فِي oder هَلْ haben keins, dort steht in den Daten
     `null` - und ein leerer Platzhalter waere schlechter als gar keiner. */
  const genusEl = document.getElementById('cardGender');
  const GENUS = {
    masculine: { ar: 'مُذَكَّر', de: 'männlich', farbe: 'var(--gram-mubtada)' },
    feminine:  { ar: 'مُؤَنَّث', de: 'weiblich',  farbe: 'var(--gram-fem)' }
  };
  const genus = GENUS[w.gender];
  if (genus){
    genusEl.innerHTML = `<span class="ar" lang="ar" dir="rtl">${genus.ar}</span><span class="de">${genus.de}</span>`;
    genusEl.style.setProperty('--gender-role', genus.farbe);
    genusEl.classList.remove('hidden');
  } else {
    genusEl.classList.add('hidden');
  }

  /* ⭐ Abzeichen „Vergangenheit“ und Kartenart, übernommen aus Talib (30.11.2026). Elias: „von talib die änderungen
     brauche ich auch für vokabeltrainer arabisch also vorallem das kleine plural zeichen usw. gucke was da anders ist
     und übernehme“. In Talib dazu (über einen Freund mit iPhone): „bei den Verben noch mal irgendwie hinzuschreiben
     oder hinzufügen, dass das die Vergangenheit ist. Also, einfach auch vielleicht so 'n kleines Kästchen wie bei
     männlich und weiblich“, und zur Kartenart: „ich will aber nicht das es doppelt steht … das man so ein kasten hat
     der einem das dann sagt“. Arabisch (in Talib belegt, en.wiktionary): مَاضٍ „past tense“, جَمْع „(grammar) plural“,
     مُثَنًّى „dual“. Das Arabische bleibt im Markup, angezeigt wird es nicht (.karten-marken in index.html). */
  const zeitEl = document.getElementById('cardZeit');
  if (zeitEl){
    const vergangen = !w.istGegenwart && w.type === 'verb' && w.past && w.present && (w.ar === w.past || String(w.ar).startsWith(w.past + ' '));
    /* مُضَارِع — in Talib belegt: en.wiktionary „مضارع“ (noun) „non-past, imperfect tense“. */
    const ART = vergangen ? ['مَاضٍ', 'Vergangenheit', '--gram-nasab']
              : w.istGegenwart ? ['مُضَارِع', 'Gegenwart', '--karte-gegenwart']
              : w.istPlural ? ['جَمْع', 'Plural', '--karte-plural']
              : w.istDual ? ['مُثَنًّى', 'Dual', '--karte-dual']
              : null;
    if (ART){
      zeitEl.innerHTML = `<span class="ar" lang="ar" dir="rtl">${ART[0]}</span><span class="de">${ART[1]}</span>`;
      zeitEl.style.setProperty('--gender-role', `var(${ART[2]})`);
      zeitEl.classList.remove('hidden');
    } else {
      zeitEl.classList.add('hidden');
    }
  }

  // Die Formen-Zeile hat keinen Schalter (seit 14.10.2026, Elias: „plural soll nciht hinter
  // schaltern versteckt sein"). WAS darin steht, regelt seit dem 20.10.2026 sein Satz unten.
  // Label und arabische Form getrennt ausgeben: das Label bleibt klein und
  // lateinisch, die Form selbst wird gross und arabisch gesetzt.
  let forms = [];
  {
    /* formenAnzeige vereinheitlicht das Trennzeichen: der naechste
       arabicroots-Abzug bringt "|" mit, angezeigt wird immer " / ". */
    /* ⛔⛔ Seit dem 20.10.2026 steht die Mehrzahl NICHT mehr auf der Einzahlkarte, dafür die Einzahl auf
       der Mehrzahlkarte. Elias um 04:44, mit einem Bild der Rückseite von „Bruder" (Kasten „Plural ·
       unregelmäßig"): „die plurale sollen beim singular nicht angezeigt werden. ich will mich nur auf
       den singular konzentrieren. bei den plural karten selbst soll aber unten am besten noch stehen
       der singular davon".
       - Die Mehrzahlkarte (bauePluralKarte() in js/kern.js) bekommt das Kästchen „Singular" mit `sgAr`,
         an der Stelle, an der auf der Einzahlkarte die Mehrzahl stand — dasselbe Wort wie auf der
         Infokarte (sein Satz von 02:00, baueWortKarte() in js/kategorien.js).
       - „Fem." ist eine Einzahl und bleibt. „Fem. Pl." ist eine Mehrzahl und geht.
       - Beim Zahlwort ist `pl` keine Mehrzahl, sondern die Form beim weiblichen Nomen
         (plBeschriftung() in js/kern.js). Die bleibt; ohne istZahlwort() gilt `pl` als Mehrzahl.
       Die Art der Mehrzahl (19.10.2026: „bei den plural vokabeln sollte noch irgendwie gekennzeichnet
       werden ob sie regelmässig sind oder unregelmässig") steht weiter auf der Mehrzahlkarte selbst,
       vorne in der Herkunftszeile (kapitelBeschriftung() in js/kern.js). Vom 14. bis 20.10.2026 stand
       sie hier in der Zeile „Plural · …" der Einzahlkarte; die Zeile „Klingt wie" ist seit dem
       15.10.2026 weg („dieses klingt wie ist quatsch, das soll raus").
       Bewacht von test-plural-karte.mjs (L1 bis L8). */
    /* Klein neben den Abzeichen (aus Talib, 30.11.2026: „das wir in der vertikalen den platz sparen“). */
    if (w.istPlural && w.sgAr) forms.push({label:'Singular', value:formenAnzeige(w.sgAr), klein:true});
    if (w.istDual && w.sgAr) forms.push({label:'Singular', value:formenAnzeige(w.sgAr), klein:true});   // Dualkarte, 20.11.2026
    /* Nur mit dem Schalter (Vorgabe aus) und klein, aus Talib (30.11.2026, Elias dort: „das die vergangenheit
       angezeigt wird soll man in den einstellunge an und aus machen können, standart soll aus sein. und das muss viel
       kleiner sein“). */
    if (w.istGegenwart && w.vgAr && SETTINGS.gegenwartMitVergangenheit === true)
      forms.push({label:'Vergangenheit', value:formenAnzeige(w.vgAr), klein:true});
    /* Ebenfalls klein (02.12.2026). Elias, mit Bild der Karte „reich“ und dem großen Kasten „FEM.“: „das female bzw
       singular usw das soll alles auch wie bei talib sein also etwas kleiner halt“. */
    if (w.pl && typeof istZahlwort === 'function' && istZahlwort(w))
      forms.push({label:(typeof plBeschriftung === 'function' ? plBeschriftung(w) : 'Plural'), value:formenAnzeige(w.pl), klein:true});
    if (w.femSg) forms.push({label:'Fem.', value:formenAnzeige(w.femSg), klein:true});
  }
  /* ⚠️ Die arabische Form steht in einem EIGENEN inline-Element, nicht als
     nackter Text im Chip. Der Chip selbst ist `display:inline-flex` (er stellt
     Beschriftung und Form nebeneinander), und in einem Flex-Kasten wird jedes
     Kindelement zu einem eigenen Kasten. Solange die Form ein einziger
     Textknoten ist, faellt das nicht auf. Sobald aber Teile davon eingefaerbt
     werden - genau das kommt mit dem Wurzelmodus -, waeren es mehrere
     Elemente, und die verbundene arabische Schrift risse auseinander
     (gemessen +23 % Breite). Innerhalb von .wf-ar gilt wieder der normale
     Textfluss, dort ist das Einfaerben gefahrlos. */
  document.getElementById('cardForms').innerHTML = forms.map(f=>
    `<span${f.klein ? ' class="wf-klein"' : ''}><i class="lbl">${escapeHtml(f.label)}</i><span class="wf-ar">${escapeHtml(f.value)}</span></span>`
  ).join('');

  renderVerbFormen(w);

  /* Beispielsatz mit denselben farbigen Grammatik-Unterstreichungen wie im
     Satz-Modus (js/saetze.js). 284 der 316 Markierungen haengen an
     Vokabelsaetzen - ohne das blieb die Farbe ausgerechnet dort aus, wo Elias
     die meiste Zeit verbringt.
     `ohneLuecke`, weil LUECKE zum Satz-Bildschirm gehoert: sonst verschwaende
     eine dort offene Luecke ein Wort auch auf der Karte.
     `passiv`, weil ein Klick auf der Karte die Karte umdreht - siehe CSS zu
     `.gram-passiv`. Deshalb innerHTML statt textContent; buildSentenceHtml
     maskiert den Text selbst mit escapeHtml (js/kern.js). */
  const sentBox = document.getElementById('cardSentenceBox');
  const satzRef = document.getElementById('cardSentenceRef');
  if (satzRef){ satzRef.textContent = ''; satzRef.classList.add('hidden'); }
  /* Ein Koransatz steht nur da, wo die Karte keinen eigenen Satz hat (koranSatzHtml() unten). */
  const koranSatzDa = !w.sentAr && !!(w.koranSatz && w.koranSatz.ar);
  if (w.sentAr){
    sentBox.classList.remove('hidden');
    const satz = typeof kartenSatzHeute === 'function' ? kartenSatzHeute(w) : { ar: w.sentAr, de: w.sentDe };
    document.getElementById('cardSentenceAr').innerHTML =
      buildSentenceHtml({ ...w, sentAr: satz.ar }, { ohneLuecke:true, karteikarte:true });
    document.getElementById('cardSentenceDe').textContent = satz.de || '';
    /* Jede Karte kommt mit verschwommener Übersetzung — Begründung und sein
       Wortlaut bei kartenSatzDeVerwischen() weiter unten. */
    kartenSatzDeVerwischen();
  } else if (koranSatzDa){
    sentBox.classList.remove('hidden');
    document.getElementById('cardSentenceAr').innerHTML = koranSatzHtml(w.koranSatz);
    document.getElementById('cardSentenceDe').textContent = w.koranSatz.de || '';
    if (satzRef){ satzRef.textContent = w.koranSatz.quelle || `${w.koranSatz.surah} ${w.koranSatz.ayah}`; satzRef.classList.remove('hidden'); }
    kartenSatzDeVerwischen();
  } else sentBox.classList.add('hidden');

  const qBox = document.getElementById('cardQuranBox');
  /* Derselbe Vers zweimal untereinander hilft nicht: steht er schon als Koransatz da, bleibt der
     Quran-Bezug zu. */
  if (w.quran && SETTINGS.showQuran && !(koranSatzDa && w.koranSatz.ayah === w.quran.ayah)){
    qBox.classList.remove('hidden');
    document.getElementById('cardQuranAr').innerHTML = quranMitTreffer(w.quran.ar, w);
    document.getElementById('cardQuranRef').textContent = `${w.quran.surah} ${w.quran.ayah}`;
    document.getElementById('cardQuranNote').textContent = w.quran.de || w.quran.note || '';
  } else qBox.classList.add('hidden');

  renderNotiz(w);
  renderEselsbild(w);

  /* ⭐ Balken und Zahl kommen seit dem 15.09.2026 aus EINER Funktion
     (`rundenLeiste()` in js/start.js) — der Hörmodus hat dieselbe Leiste
     bekommen, und Elias' Auftrag dort lautete wörtlich „mach es hier einfach
     genau so wie bei den karteikarten". „Genau so" hält nur, wenn es eine
     Rechnung ist und nicht zwei gleich aussehende.
     Der Vorschuss („nicht nur bei 0") steckt darin.

     ⛔ Hier stand vom 15.09.2026, 00:xx bis 03:xx zusätzlich ein Tagesring.
     Elias mit Bild, beide Anzeigen rot umrandet: „hier sind ring und balken,
     ring soll raus." Er hatte recht — die Zahl stand ja schon daneben.

     ⚠️ `rundenLeiste` ist hier immer da: js/start.js steht in index.html VOR
     js/lernen.js, und beide sind klassische Skripte ohne `defer`. */
  rundenLeiste('learnProgressFill', 'learnCount', rundeGezaehlt(SESSION.idx), rundeGezaehlt());
  /* ⭐ v605: die Infokarte eines neuen Wortes ist gleich umgedreht und hat nur
     „Weiter"; die Übung in der Mitte trägt ein Schild (ersterTagAnordnen()). */
  const rolle = rundenRolle(SESSION.idx);
  document.getElementById('answerButtons').classList.toggle('hidden', rolle === 'info');
  document.getElementById('answerButtons').classList.toggle('uebung', rolle === 'uebung');
  const weiterKasten = document.getElementById('infoWeiter');
  if (weiterKasten) weiterKasten.classList.toggle('hidden', rolle !== 'info');
  const rollenSchild = document.getElementById('learnRolle');
  if (rollenSchild){
    rollenSchild.textContent = rolle === 'info' ? 'Neues Wort' : rolle === 'uebung' ? 'Übung' : '';
    rollenSchild.classList.toggle('hidden', !rolle);
  }
  if (rolle === 'info') card.classList.add('flipped');

  stufenVorschau();
  renderTippfeld(w);
  /* Erst NACH allen Kaesten: vorher steht die Hoehe der Rueckseite noch nicht
     fest, und der Hinweis rechnet mit ihr. */
  aktualisiereMehrHinweis();
}

/* ---------- „Es geht noch weiter" auf der Rueckseite (21.08.2026) ----------
   Elias mit Bild um 05:11: „da wurde einfach der beispielsatz bzw alles unter
   vorschlag abgeschnitten." Die Rueckseite ROLLT seit jeher (overflow-y:auto)
   — nur sagte das nichts.

   Gemessen bei 375x812 ueber alle 326 Karten (nach `document.fonts.ready`;
   davor kommen andere Zahlen heraus): 309 laufen ueber, im Mittel um 111 px.
   Der Beispielsatz war nur auf 33 von 317 Karten ganz zu sehen.

   Elias' Entscheidung: „sollst es so lassen also vorschläge oben und satz
   unten aber mach einfach eine funktion das man diese kartekarte so nach unten
   scrollen kann." Deshalb DREI Wege statt einem — die native Geste, ein Ziehen
   als Rueckfall (siehe setupSwipe) und dieser Knopf. Wer einen davon nicht
   findet, findet den naechsten.

   ⚠️ Funktionsdeklarationen, keine `const`: `renderCard` ruft sie auf und
   steht weiter oben in der Datei. [[werkzeug_ohne_aufrufer]] */
function karteRueckseite(){ return document.querySelector('.flashcard-back'); }

function kartenRestUnten(){
  const b = karteRueckseite();
  return b.scrollHeight - b.scrollTop - b.clientHeight;
}

function aktualisiereMehrHinweis(){
  const hinweis = document.getElementById('cardMehrHinweis');
  if (!hinweis) return;
  /* Nur auf der Rueckseite. Die Vorderseite steht auf `justify-content:center`
     und laeuft nie ueber — dort waere der Streifen eine Behauptung. */
  const zeigen = document.getElementById('flashcard').classList.contains('flipped')
              && kartenRestUnten() > 6;
  hinweis.classList.toggle('zeigen', zeigen);
  hinweis.setAttribute('aria-hidden', zeigen ? 'false' : 'true');
}

karteRueckseite().addEventListener('scroll', aktualisiereMehrHinweis, { passive:true });

/* Der Beispielsatz wechselt (24.12.2026, Vorschlag 26 aus Talib). Elias fragte „wie meinst du das“, nach der Erklärung: „dann mach das alles“.
   Beim ersten Mal steht der eigene Satz der Karte da, danach reihum bis zu drei weitere, in denen dasselbe Wort vorkommt: man soll das
   Wort erkennen, nicht die Karte. Es sind Sätze anderer Karten aus der eigenen Auswahl (istBekannt), zuerst von schon geübten. Ein Satz
   zählt nur, wenn seine Übersetzung die Bedeutung der Karte enthält: so bleiben gleich geschriebene Wörter mit anderer Bedeutung draußen. */
const KARTEN_SAETZE = 4;
let KARTEN_SATZ_LISTE = null, KARTEN_SATZ_VON = '';
/* Zu welcher Karte gehört ein Satzwort? Das sagt uebungVokabel() in js/uebung.js. */
const satzKarteVon = t => { const v = uebungVokabel(t); return v ? String(v.id) : ''; };
const kartenSchluessel = w => String(w.id);
const satzWorteDe = t => String(t || '').toLowerCase().match(/\p{L}+/gu) || [];
const kartenSatzFest = w => !!(w.istPlural || w.istDual || w.istGegenwart || w.satzAusSchablone);
function kartenSatzListe(){
  const marke = VOCAB_DATA.length + '|' + bekannteVokabeln().length;   /* die Auswahl kann sich ändern */
  if (KARTEN_SATZ_LISTE && KARTEN_SATZ_VON === marke) return KARTEN_SATZ_LISTE;
  const m = new Map();
  for (const w of VOCAB_DATA){
    if (!w.sentAr || !w.sentDe || kartenSatzFest(w) || !istBekannt(w)) continue;
    const worte = w.sentAr.trim().split(/\s+/);
    if (worte.length > 8) continue;
    for (const k of new Set(worte.map(satzKarteVon))) if (k){ if (!m.has(k)) m.set(k, []); m.get(k).push(w); }
  }
  KARTEN_SATZ_VON = marke;
  return KARTEN_SATZ_LISTE = m;
}
function kartenSaetze(w){
  const eigen = { ar: w.sentAr, de: w.sentDe || '' }, geaendert = WORT_AENDERUNGEN[String(w.id)];
  /* Einen selbst geänderten Satz zeigt die Karte immer. */
  if (!w.sentAr || kartenSatzFest(w) || (geaendert && (geaendert.sentAr !== undefined || geaendert.sentDe !== undefined))) return [eigen];
  /* Kurze Bedeutungen müssen genau stehen, längere mit ihrem Anfang (Endungen wechseln). */
  const bed = String(w.de || '').split(/[,;/(]/).map(t => satzWorteDe(t).filter(x => !/^(der|die|das|ein|eine|einen|sich|etwas|jemanden|jemandem|jdn|jdm|zu)$/.test(x)).pop()).filter(Boolean);
  const passt = de => { const l = satzWorteDe(de); return bed.some(b => l.some(x => b.length < 5 ? x === b : x.startsWith(b.slice(0, Math.max(4, b.length - 2))))); };
  const gesehen = new Set([w.sentAr]), kennt = x => { const p = PROGRESS[x.id]; return !!(p && (p.correct || p.wrong)); };
  const mehr = (kartenSatzListe().get(kartenSchluessel(w)) || []).filter(x => x.id !== w.id && passt(x.sentDe) && !gesehen.has(x.sentAr) && gesehen.add(x.sentAr))
    .map(x => ({ ar: x.sentAr, de: x.sentDe, neu: kennt(x) ? 0 : 1 })).sort((a, b) => a.neu - b.neu || a.ar.length - b.ar.length || (a.ar < b.ar ? -1 : 1));
  return [eigen, ...mehr.slice(0, KARTEN_SAETZE - 1)];
}
function kartenSatzHeute(w){
  const p = PROGRESS[w.id] || {}, l = kartenSaetze(w);
  return l[((Number(p.correct) || 0) + (Number(p.wrong) || 0)) % l.length];
}

/* ---------- Verbformen (Elias' Wunsch vom 29.07.2026) ----------
   "Was ich brauche ist (für Verben) die (Zeit)formen (Vergangenheit,
    Gegenwart, Befehlsform, Verbalsubstantiv (laut arabicroots))"

   Die vier Formen liegen im arabicroots-Abzug an jedem Verb als
   past / present / imperative / masdar. Sie werden hier NUR angezeigt, nie
   gebildet: eine selbst konjugierte Form waere erfundene Grammatik (E.1).
   Fehlt eine Form im Abzug, bleibt ihr Platz weg statt geraten zu werden.

   Die Beschriftungen sind woertlich Elias' eigene aus der Meldung.

   Die ausgelieferte vocab-data.js (Madina 1, Kapitel 1-9) enthaelt kein
   einziges Verb - der Kasten bleibt dort also immer verborgen. Sichtbar wird
   er mit dem Vokabelpaket: dort stehen 1606 Verben mit allen vier Formen. */
const VERB_FORMEN = [
  { feld:'past',       label:'Vergangenheit' },
  { feld:'present',    label:'Gegenwart' },
  { feld:'imperative', label:'Befehlsform' },
  { feld:'masdar',     label:'Verbalsubstantiv' }
];

function renderVerbFormen(w){
  const kasten = document.getElementById('cardVerbForms');
  /* Abschaltbar wie die Pluralformen. Elias am 30.07.2026: "du solltest da die 4
     zeitformen nicht zeigen. die sollen da raus. am besten machen wir sogar eine
     einstellung bei der ich wie die 'plural einstellung' einstellen kann ob die
     unterschiedlichen 4 dinger auch angezeigt werden sollen bei verben."
     Standard ist AUS (siehe SETTINGS in js/kern.js). */
  if (!SETTINGS.showVerbFormen){ kasten.classList.add('hidden'); return; }
  const vorhanden = VERB_FORMEN.filter(f => w[f.feld]);
  if (!vorhanden.length){ kasten.classList.add('hidden'); return; }
  kasten.innerHTML = vorhanden.map(f =>
    `<div><span class="lbl">${escapeHtml(f.label)}</span>` +
    `<span class="frm" lang="ar" dir="rtl">${escapeHtml(formenAnzeige(w[f.feld]))}</span></div>`
  ).join('');
  kasten.classList.remove('hidden');
}

/* ---------- Das Wort im Koranvers hervorheben ----------
   Elias am 29.07.2026: "Es wäre nützlich, wenn bei den Koranbezügen das Wort
   auf das bezogen wird hervorgehoben wird, indem es zum Beispiel unterstrichen
   wird. Einfach weiß oder so."

   Das Wort steht im Vers fast nie so da wie im Vokabeleintrag: aus بَيْتٌ wird
   الْبَيْتَ, aus كِتَابٌ wird الْكِتَابُ. Verglichen wird deshalb der Wortkern -
   ohne Vokalzeichen, ohne اَلْ und ohne angeschriebene Partikel. Dieselbe Idee
   wie `wortKern` in js/saetze.js.

   Findet sich nichts, wird NICHTS hervorgehoben. Lieber keine Markierung als
   eine falsche - eine hervorgehobene Stelle behauptet "das ist dein Wort", und
   das muss stimmen. Auch die Wurzel wird bewusst NICHT als Rueckfallebene
   benutzt: sie traefe bei بَيْت auch أَبْيَات und bei كِتَاب auch كَتَبَ - dann
   waere etwas anderes markiert als angekuendigt. */
function quranKern(s){
  return String(s || '')
    /* Das Alif des Akkusativ-Tanwins gehoert nicht zum Wort: إِمَامًا ist
       dasselbe Wort wie إِمَامٌ, nur im Akkusativ - geschrieben mit einem
       zusaetzlichen Alif. Ohne diese Zeile blieb الإمام in 2:124 unmarkiert
       (im Browser am 29.07.2026 gemessen: 10 von 13 Versen getroffen, dieser
       war der einzige echte Fehltreffer). Muss VOR dem Entfernen der
       Vokalzeichen stehen, sonst ist das Fathatan schon weg und das Alif nicht
       mehr als Tanwin-Alif erkennbar. */
    .replace(/ًا$/, '')
    /* ⚠️ Drei Sorten Zeichen, die der Uthmani-Korantext traegt und ein
       Vokabeleintrag nie. Am 30.07.2026 an den Codepoints der Verse abgelesen,
       nicht vermutet - vorher blieben genau daran drei Verse unmarkiert:

         U+0653-U+0655  Hamza und Madda als EIGENES Zeichen ueber dem Alif.
                        فَأَيْنَ in 81:26 ist dort nicht ف+أ, sondern ف+ا+U+0654.
                        Ebenso أُذُنٌ in 69:12. Der Alif-Abgleich unten greift
                        deshalb nicht, das Zeichen bleibt stehen.
         U+06D6-U+06ED  Koranische Lesezeichen. رَجُلُۢ in 23:25 endet auf
                        U+06E2, und "رجلۢ" ist nicht "رجل".
         U+200E/U+200F  Richtungsmarken, unsichtbar und zaehlen doch mit.

       Alle drei sind reine Zutat: sie zu entfernen kann nie einen Treffer
       kosten, nur welche hinzufuegen. Als \u-Folgen geschrieben, weil ein
       arabischer Bereich mitten in einer Zeichenklasse sich zu leicht falsch
       liest - beim Bauen der Suche ist genau das passiert und hatte alle
       Buchstaben mitgeloescht. */
    .replace(/[ٓ-ٕۖ-ۭ‎‏]/g, '')
    .replace(/[ً-ْٰـ]/g, '')                 // Taschkil und Tatweel
    .replace(/[.،؟!«»:؛]/g, '')              // Satzzeichen
    .replace(/[ٱآأإ]/g, 'ا')                 // Alif in allen Schreibungen gleich lesen
    .trim();
}

/* Das hochgestellte Alif (U+0670) ist der zweite Uthmani-Sonderfall, und der
   einzige, bei dem "wegwerfen" und "als Alif lesen" BEIDE vorkommen koennen:
   ٱلْكِتَٰبُ meint كِتَاب (langes aa ohne eigenes Alif), aber اللّٰه meint الله.
   Deshalb wird hier nicht entschieden, sondern beides als Lesart angeboten -
   quranKern loescht das Zeichen, diese Fassung ersetzt es. Wer beide Lesarten
   vergleicht, kann nur mehr treffen als vorher, nie weniger. */
function quranKernMitAlif(s){
  return quranKern(String(s || '').replace(/ٰ/g, 'ا'));
}

/* Ein Wort im Vers kann angeschriebene Zeichen vor sich haben, das gesuchte
   Wort selbst hat sie nie. Deshalb werden die Vorsilben AUSSCHLIESSLICH vom
   Vers-Wort abgezogen, und zwar als Auswahl moeglicher Lesarten - nicht als
   eine feste Kette von Ersetzungen.

   Der Unterschied ist nicht theoretisch. Der erste Versuch zog auch dem
   gesuchten Wort ein fuehrendes و/ف/ب/ك/ل ab. Damit wurde aus بَيْتٌ "Haus" der
   Rest يت - das ب wurde fuer die Praeposition bi- gehalten. Im Browser
   nachgemessen am 29.07.2026: quranKern('بَيْتٌ') gab "يت". Getroffen haette
   das dann jedes Wort mit dem Rest "يت".

   Das Wort selbst wird also nur von اَلْ befreit (falls es ueberhaupt bestimmt
   im Abzug steht); alles andere bleibt Buchstabe fuer Buchstabe stehen. */
function quranLesarten(wortImVers){
  const lesarten = [];
  /* Beide Deutungen des hochgestellten Alifs, siehe quranKernMitAlif. Bei einem
     Wort ohne dieses Zeichen sind die zwei Fassungen gleich und die Menge
     bleibt so gross wie vorher. */
  for (const k of new Set([quranKern(wortImVers), quranKernMitAlif(wortImVers)])){
    lesarten.push(k);
    if (k.startsWith('ال')) lesarten.push(k.slice(2));
    if (/^[وفبكل]/.test(k)){
      const ohnePartikel = k.slice(1);
      lesarten.push(ohnePartikel);
      if (ohnePartikel.startsWith('ال')) lesarten.push(ohnePartikel.slice(2));
    }
  }
  return lesarten;
}

function quranMitTreffer(vers, w){
  const text = String(vers || '');
  /* Auch das gesuchte Wort in beiden Lesarten des hochgestellten Alifs - sonst
     waere die Normalisierung einseitig, und einseitig war jeder der bisherigen
     Fehlgriffe. */
  const ziele = [...new Set([quranKern(w.sg || w.ar), quranKernMitAlif(w.sg || w.ar)])]
    .map(z => z.replace(/^ال/, ''))
    .filter(z => z.length >= 2);
  if (!ziele.length) return escapeHtml(text);
  /* Ueber die Wortgrenzen des Verses gehen statt eine Zeichenkette zu suchen:
     so kann die Markierung nie mitten in einem Wort anfangen. */
  let getroffen = false;
  const html = text.split(/(\s+)/).map(stueck => {
    if (!getroffen && /\S/.test(stueck)
        && quranLesarten(stueck).some(l => ziele.includes(l))){
      getroffen = true;
      return `<span class="quran-treffer">${escapeHtml(stueck)}</span>`;
    }
    return escapeHtml(stueck);
  }).join('');
  return getroffen ? html : escapeHtml(text);
}

/* ---------- Der Koransatz (24.10.2026) ----------
   Elias, 23.10.2026: „für die koranwörter von den häufigsten gibt es keinen beispielsatz, da kannst du
   ruhig aus dem koran die nehmen vorallem wenn ich sie bereits kenne". Die Karten von „Koran häufigste"
   tragen deshalb `koranSatz` { surah, ayah, ar, de, w } (erzeugt von werkzeuge/koran-haeufig-bauen.mjs):
   zuerst eine Stelle aus seinem auswendigen Bereich, sonst ein kurzer Vers.
   Das Wort der Karte steht an Stelle `w` des Zitats — der Erzeuger hat dort GENAU die Form der Karte
   geprüft. Deshalb wird hier gezählt und nicht gesucht: eine Suche wie in quranMitTreffer() fände bei
   einer anderen Form (yuḥibbu zu aḥabba) nichts.
   Hervorgehoben wie im Quran-Bezug (`.quran-treffer`, sein Wunsch vom 29.07.2026).
   ⛔ Bewusst NICHT als `sentAr`: das läsen Satzmodus, Satzübungen und Iʿrāb-Erklärung (MEINE Bauart —
   ob die Verse auch dort hinein sollen, ist seine Frage). Bewacht von test-koran-haeufig.mjs. */
function koranSatzHtml(ks){
  const woerter = String((ks && ks.ar) || '').split(/\s+/).filter(Boolean);
  return woerter.map((x, i) => i + 1 === Number(ks && ks.w)
    ? `<span class="quran-treffer">${escapeHtml(x)}</span>` : escapeHtml(x)).join(' ');
}

/* ---------- Ab Box 4 eintippen ----------
   Umdrehen und "wusste ich" denken ist Wiedererkennung. Freier Abruf ist
   deutlich schwerer und naeher an dem, was im Unterricht verlangt wird - aber
   fuer eine frische Vokabel waere er nur frustrierend. Deshalb erst ab Box 4:
   dort sitzt das Wort schon, und die Frage ist, ob es auch ohne Vorlage kommt.

   Bewusst standardmaessig AUS. Arabisch auf einer Handytastatur zu tippen ist
   umstaendlich, und ob Elias eine eingerichtet hat, weiss die App nicht. Der
   Schalter steht in den Einstellungen. */
/* ⭐⭐ NUR NOCH DEUTSCH → ARABISCH (v657, 07.10.2026). Elias:

     „ich möchte ab jetzt nur noch wenn mir die deutsche seite kommt das
     arabische hinschreiben. andersherum finde ich machts keinen sinn bzw mache
     ich sowieso nciht. aber arabisch schreiben da muss ich mir wenigsten mühe
     machen es auch richtig zu schreiben, das bringt was"

   Getippt wird also nur, wenn die Karte auf Deutsch fragt: dann schreibt er
   das arabische Wort. Fragt sie auf Arabisch, bleibt es beim Umdrehen — kein
   Feld, kein „Überspringen".

   ⚠️ Das hebt seinen eigenen Wunsch vom 07.09.2026 auf (Kommentar am Vorschlag
   R2: „aber hier ist doch sinnvoll wenn ich in beide richtungen es eintippe
   oder?"). Vom 07.09. bis v656 stand das Feld in beiden Richtungen da; der
   Vergleich für die deutsche Eingabe ist mit v657 entfernt und steht in der
   Git-Geschichte (bis Commit 99ee22c).
   Unverändert: der Schalter in den Einstellungen, die Schwelle Box 4,
   „Überspringen" und der Vergleich ohne Vokalzeichen.
   Sprache und Laufrichtung des Felds (Arabisch, rtl) und sein Platzhalter
   stehen im HTML fest.
   Bewacht von test-tippen-nur-arabisch.mjs. */
/* ---------- Zweites Feld: die Mehrzahl mit eintippen (13.10.2026) ----------

   Elias, 12.10.2026: „man könnte auch ab box 4 den plural verlangen aber auch nur da
   wo es regelmässig ist".

   Unter dem Feld für das Wort steht dann ein zweites für die Mehrzahl — nur wenn das
   erste Feld dasteht (Schalter „Ab Box 4 eintippen", Kasten 4, die Karte fragt auf
   Deutsch), nur bei regelmäßiger Mehrzahl (pluralRegelmaessig() in js/kern.js, das
   fragt uebPluralArt()) und nur mit dem Schalter „Mehrzahl mit eintippen".
   Verglichen wird wie beim Wort ohne Vokalzeichen, gegen das Feld `pl` der Karte.
   Er bewertet sich weiter selbst; das Feld sagt nur „richtig" oder „noch nicht".

   ⛔ Der Schalter (SETTINGS.mehrzahlEintippen, seit 20.10.2026) steht von Anfang an AUS.
   Elias, 20.10.2026: „und ich will erstmal bei ab box 4 die plural einschreiben erstmal
   aus machen weil ich die plurals noch gar nicht kenne, am besten eine einstellung die
   dierekt auf aus ist". Vom 14. bis zum 20.10.2026 stand das Feld ohne Schalter da (sein
   Satz damals: „plural soll nciht hinter schaltern versteckt sein"). Für das Tippfeld ist
   der durch den Satz vom 20.10. überholt; die Formen auf der Karte und die Mehrzahlkarten
   bleiben ohne Schalter.
   ⛔⛔ NICHT den alten Schlüssel tippenPlural lesen. Den hat der erste Schalter „Mehrzahl
   mit eintippen" (13. bis 14.10.2026) geschrieben, und in seinem Stand steht er noch auf
   true (KV gelesen 20.10.2026, 01:58). Ein Schalter auf diesem Schlüssel stünde bei ihm
   sofort AN.
   Bewacht von test-plural-karte.mjs (T1, T10, Störtests S13, S37, S38). */
function tippPluralDran(w){
  if (!(typeof SETTINGS === 'object' && SETTINGS && SETTINGS.mehrzahlEintippen === true)) return false;
  return !!(w && w.pl && typeof pluralRegelmaessig === 'function' && pluralRegelmaessig(w));
}

/* ---------- Die Karte wächst mit dem Tippkasten (13.10.2026) ----------

   Die beiden Kartenseiten liegen übereinander (`position:absolute`, sonst ließe sich die
   Karte nicht umdrehen). Die Karte kann deshalb nicht von selbst mit ihrem Inhalt wachsen:
   ihre Höhe kommt allein aus `min-height` (index.html, `.flashcard`). Der Inhalt der
   Vorderseite sitzt mittig — ist er zu hoch, quillt er oben UND unten heraus.

   Gemessen am 13.10.2026 in der Seitenprobe an der Karte „Lehrer", die Tablet-Tasten von
   Hand eingeschaltet (Zahlen: Abstand vom oberen Fensterrand in px):

   | Fenster  | Felder | Karte   | Inhalt  | Befund                                            |
   | 800×1249 | eins   | 150…610 | 114…646 | Wort 36 px über der Karte; „Überspringen" 14 px   |
   |          |        |         |         | in den Bewertungsknöpfen (die beginnen bei 632)   |
   | 800×1249 | zwei   | 150…610 | 66…694  | Wort im Fortschrittsbalken; „Überspringen" mitten |
   |          |        |         |         | in den Knöpfen                                    |
   | 1280×800 | eins   | 157…749 | 178…728 | passt; „Überspringen" (695…728) liegt auf         |
   |          |        |         |         | „Antippen zum Umdrehen" (707…722)                 |
   | 1280×800 | zwei   | 157…749 | 124…782 | Wort 33 px über der Karte, „Überspringen" darunter|

   Am Handy (375×812, ohne Tasten, zwei Felder) passt alles: Kasten 337…568, Karte 151…611.

   Deshalb EINE Regel statt vier Zahlen: reicht die Vorderseite nicht, bekommt die Karte die
   fehlende Höhe. Gebraucht wird der Inhalt plus oben und unten ein Rand — der größte aus
   dem Polster der Seite, dem Platz der Marken (oben) und dem Platz von „Antippen zum
   Umdrehen" (unten); beide Male derselbe, weil der Inhalt mittig sitzt. Passt alles,
   ändert sich nichts.

   ⛔ Zuerst wird die Höhe ZURÜCKGESETZT, bei jeder Karte: eine Karte ohne Tippkasten darf
   die Höhe ihrer Vorgängerin nicht erben. Darum ruft renderTippfeld() das hier in BEIDEN
   Zweigen auf, und „Überspringen" ebenso.
   ⚠️ Gemessen wird beim Zeichnen der Karte, nicht beim Drehen des Geräts: wer mitten in
   einer Tippkarte das Tablet dreht, behält deren Höhe bis zur nächsten Karte.
   Die Regel ist MEINE (Claude) und nicht von Elias bestellt: sie behebt den gemessenen
   Überlauf, den das zweite Feld vergrößert hätte. Bewacht von test-plural-karte.mjs (H). */
function tippKarteHoehe(){
  const karte = document.getElementById('flashcard');
  if (!karte || !karte.style || typeof karte.querySelector !== 'function') return;
  const innen = karte.querySelector('.flashcard-inner'), vorn = karte.querySelector('.flashcard-front');
  const setze = h => { karte.style.minHeight = h; if (innen && innen.style) innen.style.minHeight = h; };
  setze('');
  const kasten = document.getElementById('cardTippBox');
  if (!vorn || !kasten || kasten.classList.contains('hidden') || typeof getComputedStyle !== 'function') return;
  const hoehe = vorn.clientHeight;
  const sichtbar = [...vorn.children].filter(k => k.offsetHeight);
  const fest = sichtbar.filter(k => getComputedStyle(k).position === 'absolute');
  const fluss = sichtbar.filter(k => !fest.includes(k));
  /* ⚠️ Gemessen wird die UNGEQUETSCHTE Höhe. In einer zu kleinen Karte drückt das Flex-Layout
     die Teile zusammen: der Lautsprecher-Knopf war 24 statt 54 px hoch (gemessen 13.10.2026,
     800×1249, zwei Felder). Wer das Gequetschte misst, gibt der Karte 30 px zu wenig — der
     Inhalt stand danach 29 px unter dem Kartenrand statt 44, mitten in der Zeile der Marken.
     Darum dürfen die Teile für die Dauer der Messung nicht schrumpfen. */
  const geschrumpft = fluss.map(k => k.style.flexShrink);
  for (const k of fluss) k.style.flexShrink = '0';
  let oben = Infinity, unten = -Infinity, rand = 0;
  for (const k of fluss){ oben = Math.min(oben, k.offsetTop); unten = Math.max(unten, k.offsetTop + k.offsetHeight); }
  for (const k of fest){                                    /* Marken oben, Hinweis unten: ihr Platz ist Rand */
    const o = k.offsetTop, u = o + k.offsetHeight;
    if (u <= hoehe / 2) rand = Math.max(rand, u);
    else if (o >= hoehe / 2) rand = Math.max(rand, hoehe - o);
  }
  fluss.forEach((k, i) => { k.style.flexShrink = geschrumpft[i]; });
  if (!(unten > oben)) return;
  const stil = getComputedStyle(vorn);
  rand = Math.max(rand, parseFloat(stil.paddingTop) || 0, parseFloat(stil.paddingBottom) || 0);
  const gebraucht = Math.ceil(unten - oben + 2 * rand);
  if (gebraucht > hoehe) setze((gebraucht + (vorn.offsetHeight - hoehe)) + 'px');
}

function renderTippfeld(w){
  const kasten = document.getElementById('cardTippBox');
  const p = PROGRESS[w.id];
  const dran = SETTINGS.tippenAbBox4 && p && p.box >= 4 && cardDirection(SESSION.idx) === 'de-ar';
  if (!dran){ kasten.classList.add('hidden'); if (typeof tippKarteHoehe === 'function') tippKarteHoehe(); return; }

  document.getElementById('cardTippEingabe').value = '';
  /* Das zweite Feld (Mehrzahl) — tippPluralDran() oben. Mit Abfragen, weil Prüfstände diese
     Funktion allein aus dem Quelltext schneiden und ihr Doppel das Feld nicht immer kennt. */
  const plFeld = document.getElementById('cardTippPlural');
  if (plFeld){
    plFeld.value = '';
    if (typeof tippPluralDran === 'function' && tippPluralDran(w)) plFeld.classList.remove('hidden');
    else plFeld.classList.add('hidden');
  }
  /* Die Tablet-Tasten schreiben wieder ins erste Feld, bis er das zweite antippt (tippTaste()). */
  if (kasten.dataset) kasten.dataset.ziel = 'cardTippEingabe';
  document.getElementById('cardTippAntwort').textContent = '';
  document.getElementById('cardTippAntwort').className = 'tipp-antwort';
  kasten.classList.remove('hidden');
  /* Am Tablet eigene arabische Tasten, am Handy nichts (siehe zeigeTippTasten() unten).
     Mit Abfrage, weil mehrere Prüfstände diese Funktion allein aus dem Quelltext schneiden. */
  if (typeof zeigeTippTasten === 'function') zeigeTippTasten();
  /* Erst NACH den Tasten: sie machen den Kasten höher (tippKarteHoehe() oben). */
  if (typeof tippKarteHoehe === 'function') tippKarteHoehe();
}

function pruefeTippen(){
  const w = SESSION.words[SESSION.idx];
  const eingabe = document.getElementById('cardTippEingabe').value;
  const feld = document.getElementById('cardTippAntwort');
  /* Das zweite Feld (Mehrzahl) zählt nur, wenn es für DIESE Karte dran ist. Gefragt wird die
     Regel (tippPluralDran()), nicht die Seite: ein verborgenes Feld sagt nichts. */
  const plFeld = (typeof tippPluralDran === 'function' && tippPluralDran(w)) ? document.getElementById('cardTippPlural') : null;
  const plEingabe = plFeld ? String(plFeld.value || '') : '';
  if (!eingabe.trim() && !plEingabe.trim()){ feld.className='tipp-antwort'; feld.textContent=''; return false; }

  /* Ohne Vokalzeichen vergleichen - getippt wird auf dem Handy, und die
     Taschkil ist hier nicht der Punkt. Die richtige Schreibweise steht auf
     der Rueckseite vollstaendig da. */
  /* Hamza zählt mit. Elias, 07.10.2026: „arabisch schreiben da muss ich mir wenigsten mühe machen es auch richtig zu schreiben“. */
  const roh = s => String(s||'').normalize('NFC').replace(/[ً-ْٰـ]/g,'').replace(/[.،؟!«»:؛]/g,'').trim();
  /* Stehen zwei Formen auf der Karte, genügt eine. */
  const eine = (s, karte) => !!roh(s) && (roh(s) === roh(karte) || String(karte || '').split(/[|\/]/).some(f => roh(f) === roh(s)));
  const richtig = eine(eingabe, w.ar) || eine(eingabe, w.sg);
  if (plFeld){
    /* Beide Felder zusammen: „richtig" erst, wenn Wort UND Mehrzahl stimmen — sonst sagt die
       Zeile, welches von beiden noch fehlt. */
    const plRichtig = eine(plEingabe, w.pl);
    feld.className = 'tipp-antwort ' + (richtig && plRichtig ? 'richtig' : 'falsch');
    feld.textContent = richtig && plRichtig ? 'Richtig — umdrehen und einordnen.'
      : richtig ? 'Das Wort stimmt — die Mehrzahl noch nicht.'
      : plRichtig ? 'Die Mehrzahl stimmt — das Wort noch nicht.' : 'Noch nicht.';
    return richtig && plRichtig;
  }
  feld.className = 'tipp-antwort ' + (richtig ? 'richtig' : 'falsch');
  /* Zwei Wörter mit derselben Bedeutung („Familie“): das andere ist kein Fehler, nur nicht das gesuchte. */
  const andere = !richtig && typeof VOCAB_DATA !== 'undefined' && typeof hoerGleicheBedeutung === 'function'
    && VOCAB_DATA.some(v => v.id !== w.id && (eine(eingabe, v.ar) || eine(eingabe, v.sg)) && hoerGleicheBedeutung(w, v));
  feld.textContent = richtig ? 'Richtig — umdrehen und einordnen.' : andere ? 'Auch richtig. Gesucht ist hier ein anderes Wort.' : 'Noch nicht.';
  return richtig;
}

/* ---------- Richtig getippt: die Karte dreht sich selbst um (20.10.2026) ----------

   Elias, 20.10.2026 um 04:50: „ich möchte, dass wenn ich das arabische bei den karteikarten
   richtig geschrieben habe und auf der tastatur auf enter drücke und es richtig ist, dass sich
   die karte dann direkt umdreht. nur wenn es falsch ist soll es so bleiben"

   pruefeTippen() sagt, ob alles stimmt; bei zwei Feldern heißt das Wort UND Mehrzahl. Nur dann
   dreht sich die Karte um. Sonst bleibt sie stehen, mit „Noch nicht." oder mit der Zeile, welches
   Feld noch fehlt. Eingeordnet wird nicht: die Stufe wählt er weiter selbst.

   MEINE Bauart (nicht sein Satz), jede Zeile für sich änderbar:
   - Die Taste „Prüfen" der Tablet-Tasten tut dasselbe. Sie steht dort für die Eingabetaste
     (tippTaste() unten).
   - Gedreht wird nur zur Rückseite hin (add, nicht toggle). Ein zweites Enter dreht nicht zurück.
   - Das Feld gibt den Fokus ab, damit die Tastatur des Handys zugeht. So endet es auch heute,
     wenn er die Karte antippt; sonst läge die Tastatur über der Rückseite.
   Bewacht von test-tippen-umdrehen.mjs. */
function tippPruefenUndUmdrehen(){
  if (!pruefeTippen()) return false;
  const aktiv = document.activeElement;
  if (aktiv && (aktiv.id === 'cardTippEingabe' || aktiv.id === 'cardTippPlural') && typeof aktiv.blur === 'function') aktiv.blur();
  document.getElementById('flashcard').classList.add('flipped');
  /* Wie beim Antippen (Klick auf die Karte, weiter unten): der Hinweis „es geht weiter" hängt
     daran, dass die Karte gedreht ist. */
  if (typeof aktualisiereMehrHinweis === 'function') aktualisiereMehrHinweis();
  return true;
}

document.getElementById('cardTippEingabe').addEventListener('click', (e)=>e.stopPropagation());
document.getElementById('cardTippEingabe').addEventListener('keydown', (e)=>{
  e.stopPropagation();
  if (e.key === 'Enter'){ e.preventDefault(); tippPruefenUndUmdrehen(); }
});
document.getElementById('cardTippEingabe').addEventListener('pointerdown', (e)=>e.stopPropagation());
/* Das zweite Feld (Mehrzahl) verhält sich wie das erste. Dazu merkt sich der Kasten, welches
   Feld zuletzt angetippt war — dorthin schreiben die Tablet-Tasten (tippTaste()). */
(function(){
  const kasten = document.getElementById('cardTippBox');
  for (const id of ['cardTippEingabe', 'cardTippPlural']){
    const f = document.getElementById(id);
    if (!f) continue;
    const merke = () => { if (kasten && kasten.dataset) kasten.dataset.ziel = id; };
    f.addEventListener('focus', merke);
    f.addEventListener('pointerdown', merke);
  }
  const pl = document.getElementById('cardTippPlural');
  if (!pl) return;
  pl.addEventListener('click', (e)=>e.stopPropagation());
  pl.addEventListener('keydown', (e)=>{
    e.stopPropagation();
    if (e.key === 'Enter'){ e.preventDefault(); tippPruefenUndUmdrehen(); }
  });
  pl.addEventListener('pointerdown', (e)=>e.stopPropagation());
})();

/* ---------- Arabische Tasten unter dem Tippfeld — NUR AM TABLET (11.10.2026) ----------

   Elias, 11.10.2026: „wenn ich bei karteikarten das arabische schreiben soll will ich
   das sich bei mir automatisch die arabische tastatur öffnet". Eine Web-App kann die
   Tastatur des Geräts nicht umschalten; mein Vorschlag waren eigene Tasten unter dem
   Feld. Seine Antwort: „für mein tablet wäre das praktisch, für mein handy will ich das
   nicht".

   ⛔ Also: am Tablet eigene Tasten — am Handy ALLES wie bisher. Dort kein Kasten und
   kein `inputmode`; die Tastatur des Handys geht auf wie immer.

   MEINE Bauart (nicht sein Satz), jede Zeile für sich änderbar:
   - Was ein Tablet ist: ein Gerät mit Berührung, dessen kürzere Bildschirmseite
     mindestens 600 Punkte misst. An seinen Geräten (Pixel 10 Pro XL, Galaxy Tab S9
     Ultra) ist das NICHT gemessen — ein PC mit Berührungsbildschirm zählt danach auch
     als Tablet.
   - Die Tastatur des Tablets bleibt dabei zu (`inputmode="none"`), sonst stünden zwei
     Tastaturen übereinander. Eine angesteckte Tastatur schreibt weiter ins Feld.
   - 36 Tasten in der Anordnung der arabischen Tastatur, dazu Löschen, Leerzeichen und
     „Prüfen" (das Feld prüft sonst mit der Eingabetaste, und die gibt es hier nicht).
     Keine Vokalzeichen: der Vergleich in pruefeTippen() lässt sie ohnehin weg.
   - Die Buchstaben stehen als Codepunkte da, nicht als getippte Zeichen.
   Bewacht von test-tippen-tablet.mjs. */
const TIPP_TASTEN = [
  [0x0636, 0x0635, 0x062B, 0x0642, 0x0641, 0x063A, 0x0639, 0x0647, 0x062E, 0x062D, 0x062C, 0x062F],
  [0x0634, 0x0633, 0x064A, 0x0628, 0x0644, 0x0627, 0x062A, 0x0646, 0x0645, 0x0643, 0x0637, 0x0630],
  [0x0626, 0x0621, 0x0624, 0x0631, 0x0649, 0x0629, 0x0648, 0x0632, 0x0638, 0x0623, 0x0625, 0x0622],
];

function istTablet(geraet, schirm){
  const g = geraet || (typeof navigator !== 'undefined' ? navigator : {});
  const s = schirm || (typeof screen !== 'undefined' ? screen : {});
  return (g.maxTouchPoints || 0) > 0 && Math.min(s.width || 0, s.height || 0) >= 600;
}

function baueTippTasten(){
  const feld = document.getElementById('cardTippTasten');
  if (!feld || feld.dataset.gebaut) return;
  const taste = (text, wert, klasse, name) => '<button type="button" class="tipp-taste' + (klasse ? ' ' + klasse : '')
    + '" data-taste="' + wert + '"' + (name ? ' aria-label="' + name + '"' : '') + '>' + text + '</button>';
  feld.innerHTML = TIPP_TASTEN.map(reihe => '<div class="tipp-reihe">'
      + reihe.map(c => taste(String.fromCodePoint(c), 'z' + c, '', '')).join('') + '</div>').join('')
    + '<div class="tipp-reihe">' + taste('⌫', 'weg', 'wort', 'Löschen')
    + taste('Leerzeichen', 'leer', 'wort leer', '') + taste('Prüfen', 'pruefen', 'wort', '') + '</div>';
  feld.dataset.gebaut = '1';
}

function zeigeTippTasten(){
  const tasten = document.getElementById('cardTippTasten');
  const ein = document.getElementById('cardTippEingabe');
  if (!tasten || !ein) return;
  const an = istTablet();
  if (an){ baueTippTasten(); ein.setAttribute('inputmode', 'none'); }
  else ein.removeAttribute('inputmode');
  /* Das zweite Feld (Mehrzahl) bekommt dasselbe — sonst ginge am Tablet beim Antippen die
     Tastatur des Geräts über den eigenen Tasten auf. */
  const pl = document.getElementById('cardTippPlural');
  if (pl){ if (an) pl.setAttribute('inputmode', 'none'); else pl.removeAttribute('inputmode'); }
  tasten.classList.toggle('hidden', !an);
  document.getElementById('cardTippBox').classList.toggle('mit-tasten', an);
}

/* Schreibt an der Schreibmarke: eine Auswahl wird ersetzt, „weg" löscht das Zeichen
   davor (oder die Auswahl), „pruefen" prüft wie die Eingabetaste und dreht die Karte bei
   richtiger Antwort um wie sie (tippPruefenUndUmdrehen() oben). */
function tippTaste(wert){
  if (wert === 'pruefen'){ tippPruefenUndUmdrehen(); return; }
  /* Geschrieben wird in das Feld, das zuletzt angetippt war (Wort oder Mehrzahl) — der Kasten
     merkt es sich in data-ziel. Ohne Merker, oder ist das gemerkte Feld verborgen: das Wort. */
  const kasten = document.getElementById('cardTippBox');
  const ziel = kasten && kasten.dataset && kasten.dataset.ziel;
  const gemerkt = ziel ? document.getElementById(ziel) : null;
  const ein = (gemerkt && !gemerkt.classList.contains('hidden')) ? gemerkt : document.getElementById('cardTippEingabe');
  const text = ein.value;
  const von = typeof ein.selectionStart === 'number' ? ein.selectionStart : text.length;
  const bis = typeof ein.selectionEnd === 'number' ? ein.selectionEnd : von;
  let neu, stelle;
  if (wert === 'weg'){
    if (von !== bis){ neu = text.slice(0, von) + text.slice(bis); stelle = von; }
    else if (von > 0){ neu = text.slice(0, von - 1) + text.slice(von); stelle = von - 1; }
    else return;
  } else {
    const zeichen = wert === 'leer' ? ' ' : String.fromCodePoint(Number(wert.slice(1)));
    neu = text.slice(0, von) + zeichen + text.slice(bis);
    stelle = von + zeichen.length;
  }
  ein.value = neu;
  try { ein.setSelectionRange(stelle, stelle); }
  catch(e){ /* Kennt das Feld keine Schreibmarke, steht der Text trotzdem richtig da — es fehlt nur die Marke. */ }
}

(function(){
  const tasten = document.getElementById('cardTippTasten');
  if (!tasten) return;
  /* pointerdown: das Feld behält seine Schreibmarke (kein Fokuswechsel), und die Karte
     dreht sich nicht um. Geschrieben wird beim Loslassen (click). */
  tasten.addEventListener('pointerdown', (e)=>{ e.preventDefault(); e.stopPropagation(); });
  tasten.addEventListener('click', (e)=>{
    e.stopPropagation();
    const t = e.target.closest('.tipp-taste');
    if (t) tippTaste(t.dataset.taste);
  });
})();

/* ---------- Überspringen (Elias, 07.09.2026) ----------

   „auch fände ich es gut wenn ich das eintippen überspringen kann wenn ich mal
   keine lust darauf habe oder die zeit mal eng ist."

   ⛔ Nur für DIESE Karte, nicht als heimlicher Dauerschalter: beim nächsten
   Wort baut `renderTippfeld()` das Feld wieder auf. Wer es dauerhaft nicht
   will, hat den Schalter in den Einstellungen — eine Übung, die sich beim
   ersten Zögern selbst abschaltet, wäre ein anderes Versprechen als das, das
   er angetippt hat. [[bedingung_wird_durch_die_handlung_ungueltig]]

   ⚠️ `stopPropagation` an BEIDEN Ereignissen: der Klick auf die Karte dreht
   sie um, und `pointerdown` läuft vor `click`. Ohne das erste stünde man nach
   dem Überspringen auf der Rückseite — mit der Antwort vor der Nase, also
   genau dem Gegenteil von „später nochmal". */
document.getElementById('btnTippUeberspringen').addEventListener('pointerdown', (e)=>e.stopPropagation());
document.getElementById('btnTippUeberspringen').addEventListener('click', (e)=>{
  e.stopPropagation();
  document.getElementById('cardTippBox').classList.add('hidden');
  /* Ohne Kasten braucht die Karte ihre Mehrhöhe nicht mehr (tippKarteHoehe() setzt sie zurück). */
  if (typeof tippKarteHoehe === 'function') tippKarteHoehe();
});

/* ---------- Quran-Vorkommen (Wurzel-Häufigkeit, aus dem Quranic Arabic Corpus) ---------- */
/* QURAN_FREQ[Wurzel] = [Anzahl, [[Sure, Vers], ...]]. Der Surenname stand
   frueher bei jedem einzelnen Vers ausgeschrieben in der Datei; seit die
   Tabelle alle acht Lehrwerke abdeckt (1038 statt 92 Wurzeln) waere das die
   dreifache Dateigroesse fuer dieselbe Information. Er kommt jetzt aus
   surah-data.js.

   ⛔ `surenName()` ist am 22.09.2026 mit dem Aufklapper weggefallen — er war
   ihr einziger Aufrufer. Gefunden von `werkzeuge/funktionen-ohne-aufrufer.mjs`
   gleich beim nächsten Sammellauf, nicht von mir.
   ⚠️ Wer den Namen einer Sure braucht: `SURAH_DATA` in surah-data.js, und im
   Quran-Leser gibt es die Anzeige schon (js/quran.js). Eine zweite Fassung
   hier wäre eine zweite Wahrheit. */

/* ⛔ `renderQuranFreqBadge` ist am 21.08.2026 entfallen. Elias mit Bild, in dem
   er das Abzeichen rot umrandet hat: „und wie oft es im quran ist das kann man
   aus den karteikarten komplett raus nehmen, so bekommen wir wieder etwas mehr
   platz."

   Die Funktion tat zwei Dinge, und beide gibt es nicht mehr: sie fuellte das
   Abzeichen, und sie MASS seine Breite, um sie als --abzeichen-breite an die
   Buehne zu haengen, damit die Marken links oben nicht darunter laufen. Der
   Summand ist in .front-marken ebenfalls entfernt.

   ⛔ AM 22.09.2026 IST DER AUFKLAPPER MIT WEGGEFALLEN. `openQuranFreqPopover`
   hatte seit dem 20.09. keinen Aufrufer mehr in der App — der Klick auf dieses
   Abzeichen war der einzige. Zwei Tage lang stand er nur noch da, weil
   `pruefe-oberflaeche.js` ihn aufrief; ein Aufrufer, den nur die Pruefung
   stellt, ist kein Aufrufer. Elias am 22.09. auf die Liste der offenen
   Aufraeumposten: „wenn nicht dann sollst du".
   Mit entfernt: `closeQuranFreqPopover()`, `oeffneVersImLeser()`, die beiden
   Horcher auf `qfpList`, der Eintrag in js/navigation.js und der Abschnitt in
   pruefe-oberflaeche.js. Geblieben sind die CSS-Klassen — sie tragen fuenf
   andere Aufsteller. [[werkzeug_ohne_aufrufer]]

   ⚠️ Wer die Fundstellen im Quran-Leser wiederhaben will, holt sich den Block
   aus `git show 6d2bc1b:js/lernen.js` (Zeilen 868–928). Der Weg dorthin gibt
   es weiter: `openSurah()` plus `hebeVersHervor()` in js/quran.js, genau wie
   ihn js/start.js:482 benutzt. */

/* ---------- Das Bild zur Eselsbruecke (v573, 23.09.2026) ----------

   Elias, 23.09.2026, 02:08: „Eselsbrücken-Bild: C · Mischung · die 72 + die 14
   Beziehungswörter · nur Rückseite". Ein Emoji, wo es das Wort selbst zeigt,
   sonst eine kleine Zeichnung — beides in data/eselsbilder.js.

   ⛔ NUR auf der Rueckseite: #cardEselsbild steht in `.flashcard-back`, und
   diese Funktion ist die einzige, die hineinschreibt. Gerufen wird sie in
   renderCard() NACH dem Zuruecksetzen auf die Vorderseite — derselbe Schutz,
   der auch die deutsche Antwort nicht aufblitzen laesst.
   Arabisch steht in den Zeichnungen nie von Hand, nur als {{ar:<kennung>}};
   eingesetzt wird es hier aus den Kartendaten, maskiert.
   Bewacht von werkzeuge/pruefe-eselsbilder.mjs. */
function renderEselsbild(w){
  const kasten = document.getElementById('cardEselsbild');
  if (!kasten) return;
  const id = String(w && w.id);
  const emoji = (typeof ESELSBILD_EMOJI !== 'undefined') ? ESELSBILD_EMOJI[id] : null;
  const bild = (typeof ESELSBILD_ZEICHNUNG !== 'undefined') ? ESELSBILD_ZEICHNUNG[id] : null;
  if (emoji){
    kasten.innerHTML = '<span class="eb-emoji" role="img" aria-label="Bild zur Eselsbrücke">'
      + escapeHtml(emoji) + '</span>';
  } else if (bild){
    const arabisch = k => {
      const v = VOCAB_DATA.find(x => String(x.id) === k);
      return v ? escapeHtml(v.ar) : '';
    };
    kasten.innerHTML = '<svg viewBox="' + escapeHtml(bild.viewBox) + '" role="img" aria-label="'
      + escapeHtml(bild.text) + '">'
      + bild.inhalt.replace(/\{\{ar:([^}]+)\}\}/g, (m, k) => arabisch(k)) + '</svg>';
  } else {
    kasten.innerHTML = '';
  }
  kasten.classList.toggle('hidden', !(emoji || bild));
}

/* ---------- Eigene Eselsbruecke pro Vokabel (arabicroots-Paritaet D) ---------- */
function renderNotiz(w){
  const kasten = document.getElementById('cardNoteBox');
  const text   = document.getElementById('cardNoteText');
  const punkt  = document.getElementById('cardNoteDot');
  const notiz  = getNote(w.id);
  /* ⭐ Elias' Punkt 8 (10.08.2026). Vorgeschlagene Eselsbruecken duerfen seine
     eigenen NIE ueberschreiben - das Feld war und bleibt sein Eingabefeld.
     Deshalb die harte Rangfolge: eigene Notiz schlaegt Vorschlag, immer. Der
     Vorschlag erscheint nur, solange nichts Eigenes dasteht, und ist als
     Vorschlag beschriftet, damit er nicht wie eigene Arbeit aussieht.
     Er liegt in `w.mnemo` (vocab-data.js), also NICHT in `vt_notes` - eine
     Uebernahme kann er also gar nicht versehentlich ausloesen.

     ⭐ Seit dem 18.08.2026 steht hier NICHT mehr fest `w.mnemo`, sondern der
     Vorschlag, zu dem er zuletzt geblaettert hat (js/kern.js). Ohne Blaettern
     ist das Nummer 0 - und die ist `w.mnemo`, das Verhalten aendert sich fuer
     alle unberuehrten Woerter also nicht. */
  const liste = vorschlagsListe(w);
  /* ⭐⭐ Seit dem 11.10.2026 bleibt der Vorschlag AUCH neben seiner eigenen stehen.
     Elias: „wenn ich eine notiz hinzufüge dann will ich das die eselsbrücken nicht
     einfach verschwinden, sie sollen da bleiben auch wenn ich eine notiz mache".
     Von Punkt 8 bleibt der Kern (ein Vorschlag überschreibt seine eigene nie und
     wird nie still übernommen); aufgehoben ist nur das Verdrängen. (Vom 11.10. bis
     zum 12.10.2026 stand dabei seine eigene im Kasten und der Vorschlag als Zeile
     darunter, ohne Knopf — seit dem 12.10. ist es umgekehrt, siehe unten.) */
  const gewaehlt = liste.length ? liste[gewaehlterVorschlag(w.id, liste.length)] : '';
  /* ⭐⭐ Seit dem 12.10.2026 steht der VORSCHLAG oben im Kasten und seine eigene
     DARUNTER. Elias: „wenn ich eine notiz bei karteikarten habe beim lernen dann
     will ich das die unter dem vorschlag steht und das ich trotzdem noch die
     vorschläge aufrufen kann und da weiter normal das menü bedienen kann".
     Am 11.10. war es andersherum gebaut (seine im Kasten, der Vorschlag als
     Zeile darunter, ohne Knopf) — die Reihenfolge stammte von mir, sein Satz
     vom 11.10. nannte keine. Jetzt: der Kasten oben ist immer der Vorschlag,
     sobald es einen gibt, und öffnet wie gewohnt das Fenster mit den
     Vorschlägen; seine eigene steht in `cardNoteEigene` darunter und öffnet
     dasselbe Fenster. Ohne Vorschlag steht seine eigene wie bisher im Kasten. */
  const vorschlag = gewaehlt;
  const darunter = (notiz && gewaehlt) ? notiz : '';
  const eigene = document.getElementById('cardNoteEigene');
  if (eigene){
    const eigeneText = document.getElementById('cardNoteEigeneText');
    if (eigeneText) eigeneText.innerHTML = darunter ? arabischHervorheben(darunter) : '';
    eigene.classList.toggle('hidden', !darunter);
  }
  /* innerHTML statt textContent, damit die arabischen Woerter im Text gross
     gesetzt werden koennen (arabischHervorheben, js/kern.js). Die Funktion
     maskiert selbst - `notiz` ist Elias' eigener Text und darf nicht roh in
     den Zusammenhang. Gilt fuer den Vorschlag UND seine eigene Notiz: das
     Leseproblem ist in beiden Faellen dasselbe. */
  text.innerHTML = arabischHervorheben(vorschlag || notiz || 'Eselsbrücke hinzufügen');
  kasten.classList.toggle('hat-notiz', !!notiz && !vorschlag);
  kasten.classList.toggle('ist-vorschlag', !!vorschlag);
  /* Der Punkt sitzt auf der VORDERSEITE. Er verraet die Loesung nicht, sagt
     aber "zu diesem Wort hast du dir schon etwas notiert" - genau der Hinweis,
     den man beim Ueberlegen brauchen kann.
     Ein VORSCHLAG loest ihn bewusst nicht aus: der Punkt ist die Auskunft
     "davon weiss ich selbst schon etwas", und die waere sonst gelogen. */
  punkt.classList.toggle('hidden', !notiz);

  /* ⭐ r6: der Ruf ueber dem Kasten. Er erscheint NUR, wenn es auch etwas zu
     lesen gibt — eine eigene Notiz oder einen Vorschlag. Ueber einem leeren
     „Eselsbruecke hinzufuegen" waere er eine Aufforderung zum Tippen mitten
     im Abfragen, und genau das will hier niemand.

     ⚠️ `w.id` und nicht `SESSION.words[SESSION.idx]`: renderNotiz wird auch
     aus dem Vorschlags-Fenster gerufen, und dort ist der Index nicht
     zwangslaeufig derselbe. */
  const ruf  = document.getElementById('cardNoteRuf');
  const vonBox = (PROGRESS[w.id] && PROGRESS[w.id].rueckfall) || 0;
  const zeigen = !!vonBox && !!(notiz || vorschlag);
  if (ruf){
    ruf.textContent = zeigen
      ? `Das saß schon mal — aus Box ${vonBox} gefallen. Lies die Eselsbrücke nochmal.`
      : '';
    ruf.classList.toggle('hidden', !zeigen);
  }
  kasten.classList.toggle('braucht-hilfe', zeigen);

  /* ⭐ Seine eigene Notiz (20.08.2026): „notizfeld soll auch erstmal bei den
     karteikarten angezeigt werden."

     ⛔ Nur ANZEIGEN, nicht bearbeiten. Geschrieben wird sie auf der Infokarte
     — zwei Eingabewege auf denselben Text wären zwei Stellen, an denen
     dasselbe schiefgehen kann, und beim Abfragen will man ohnehin nicht
     tippen. Deshalb ein <div> und kein <button>.

     ⚠️ Der Kasten steht auf der Rückseite und verschwindet ganz, wenn keine
     Notiz da ist — anders als die Eselsbrücke, die als Einladung auch leer
     dasteht. Die Notiz hat hier keine Einladung zu sein: dafür ist die
     Infokarte da. */
  const nBox  = document.getElementById('cardNotizBox');
  const nText = document.getElementById('cardNotizText');
  if (nBox && nText){
    const eigene = (typeof getNotiz === 'function') ? getNotiz(w.id) : '';
    nText.innerHTML = eigene ? arabischHervorheben(eigene) : '';
    nBox.classList.toggle('hidden', !eigene);
  }
}

/* ---------- Mehrere Vorschlaege je Wort (Elias, 16.08.2026) ----------

   "so einen knopf hat der einen neuen vorschlag von dir machen lässt, jedoch
   den alten noch speichert und man auswählen kann ob der neue besser ist oder
   ob man den alten wieder zurück haben will."

   ⛔ Erzeugt wird nichts - die App hat keine KI. Geblaettert wird durch einen
   VORRAT aus data/eselsbruecken-alt.js. Elias' Wahl aus drei vorgelegten Wegen
   ("mach A"), weil das offline funktioniert und nichts kostet.

   Der ERSTE Eintrag ist immer `w.mnemo`, danach kommen die Alternativen. Nichts
   wird gespeichert: Geblaettert wird nur im offenen Fenster, und erst
   "Uebernehmen" + "Speichern" macht daraus seine Notiz. Damit bleibt die alte
   Regel unangetastet, dass es keine stille Uebernahme gibt - und der Rueckweg
   zum alten Vorschlag ist einfach ein Schritt zurueck. */
function vorschlagsListe(w){
  const liste = [];
  if (w && w.mnemo){
    const s = String(w.mnemo).trim();
    if (s) liste.push(s);
  }
  const alt = (typeof ESELSBRUECKEN_ALT !== 'undefined') && w && ESELSBRUECKEN_ALT[String(w.id)];
  if (Array.isArray(alt)){
    alt.forEach(t => {
      const s = String(t || '').trim();
      /* Doppelte aussortieren: sonst zeigt der Knopf zweimal dasselbe, und es
         sieht aus, als haette er nicht funktioniert. */
      if (s && liste.indexOf(s) < 0) liste.push(s);
    });
  }

  /* ---------- Die Buchkarte erbt von der Karte, die sie ersetzt hat (23.09.2026) ----------
     Warum: siehe vorgaengerVon() in js/kern.js — „Fleisch" und „faul" standen
     nach dem Tausch ohne eine einzige Eselsbrücke da. Dieselbe Sperre wie bei
     den Pluralkarten unten: was er an der alten Karte verworfen hat, kommt
     nicht wieder. Ohne Vorbemerkung, denn es ist DASSELBE Wort. */
  if (w && typeof vorgaengerVon === 'function'){
    for (const v of vorgaengerVon(w.id)){
      const texte = [];
      const m0 = String(v.mnemo || '').trim();
      if (m0) texte.push(m0);
      const altV = (typeof ESELSBRUECKEN_ALT !== 'undefined') && ESELSBRUECKEN_ALT[String(v.id)];
      if (Array.isArray(altV)) altV.forEach(t => {
        const s = String(t || '').trim();
        if (s && texte.indexOf(s) < 0) texte.push(s);
      });
      texte.forEach((t, i) => {
        if (typeof istVorschlagVerworfen === 'function' && istVorschlagVerworfen(v.id, i, t)) return;
        if (liste.indexOf(t) < 0) liste.push(t);
      });
    }
  }

  /* ---------- Die Koranwörter erben von ihrer Buchkarte (20.12.2026) ----------
     Gemessen: 44 Karten der Gruppe „Koran häufigste“ zeigten keine Eselsbrücke, obwohl die Buchkarte DESSELBEN Wortes
     (`gleich`) eine hat — die Vorschläge hängen an deren Kennung. Fund der Talib-Sitzung, dort genauso gelöst. Was er an
     der Buchkarte verworfen hat, kommt auch hier nicht wieder. */
  if (w && Array.isArray(w.gleich)){
    for (const g of w.gleich.map(String)){
      const buchkarte = (typeof VOCAB_DATA !== 'undefined') ? VOCAB_DATA.find(x => String(x.id) === g) : null;
      const altG = (typeof ESELSBRUECKEN_ALT !== 'undefined') && ESELSBRUECKEN_ALT[g];
      const texte = [buchkarte && buchkarte.mnemo, (typeof BUCH_ESELSBRUECKEN !== 'undefined') && BUCH_ESELSBRUECKEN[g]]
        .concat(Array.isArray(altG) ? altG : []).map(t => String(t || '').trim()).filter((t, i, l) => t && l.indexOf(t) === i);
      texte.forEach((t, i) => {
        if (typeof istVorschlagVerworfen === 'function' && istVorschlagVerworfen(g, i, t)) return;
        if (liste.indexOf(t) < 0) liste.push(t);
      });
    }
  }

  /* ---------- Pluralkarten erben vom Singular (09.09.2026) ----------

     ⛔⛔ GEMESSEN, nicht vermutet: Die App kennt 521 Woerter. 192 davon hatten
     KEINEN einzigen Vorschlag — und alle 192 waren Pluralkarten. **132 davon
     stehen in Elias' aktivem Lernbestand.** Bei ihnen blieb der Kasten leer,
     nicht weil nichts passte, sondern weil niemand nachgesehen hat.

     ⭐ Der Rueckweg ist im Namen eingebaut: eine Pluralkarte heisst
     `<id-des-singulars>#pl` (PLURAL_MARKE in js/kern.js). Der Singular ist
     also immer auffindbar — es fehlte nur der Griff danach.

     ⚠️ MIT ANSAGE, nicht heimlich. Der Text spricht vom Singular („نَجْمٌ"),
     die Karte zeigt den Plural („نُجُومٌ") — ohne die Vorbemerkung saehe das
     nach einem falschen Vorschlag aus. Sie nennt das Wort, zu dem er gehoert.
     [[historisch_oder_aktuell_steht_im_wort_davor]]

     ⚠️ Erst NACH den eigenen: haette eine Pluralkarte einmal einen eigenen
     Vorschlag, stuende der vorn. Heute hat keine einen. */
  if (w && typeof istPluralKarte === 'function' && istPluralKarte(w.id)
      && typeof PLURAL_MARKE === 'string'){
    const sgId = String(w.id).slice(0, -PLURAL_MARKE.length);
    const sg = (typeof VOCAB_DATA !== 'undefined')
      ? VOCAB_DATA.find(x => String(x.id) === sgId) : null;
    /* ⚠️ Der Riegel gegen einen Kreislauf: waere der „Singular" selbst wieder
       eine Pluralkarte (`x#pl#pl`), riefe sich die Funktion endlos auf. Das
       gibt es heute nicht — ein Riegel, den man erst nach dem Absturz einbaut,
       ist einer zu spaet. [[bedingung_wird_durch_die_handlung_ungueltig]] */
    if (sg && !istPluralKarte(sg.id)){
      const vorn = '⭐ Vom Singular ' + (sg.ar || sgId) + ' — die Karte hier fragt den Plural: ';
      /* ⭐ Wer den Plural erklaert, kommt zuerst (09.09.2026). Manche
         Eselsbruecken des Singulars sprechen ausdruecklich ueber die
         Pluralbildung (نَجْمٌ → نُجُومٌ, dasselbe Muster wie بَيْتٌ → بُيُوتٌ) —
         auf einer Pluralkarte ist genau die die nuetzlichste. Die uebrigen
         erklaeren die BEDEUTUNG und sind auch hier richtig, nur eben zweite
         Wahl. Sortiert wird stabil: gleichrangige behalten ihre Reihenfolge.
         ⚠️ Erkannt am Wort „Plural" ODER an der Pluralform selbst im Text —
         zwei Kennzeichen, weil das eine deutsch und das andere arabisch ist. */
      const plForm = String(w.ar || '').split('/')[0].trim();
      const passt = (t) => /\bPlural\b/i.test(t) || (plForm && t.indexOf(plForm) >= 0);
      /* ⛔⛔ WAS ER AM SINGULAR WEGGEWORFEN HAT, KOMMT HIER NICHT WIEDER
         (09.09.2026). Sonst muesste er denselben Text zweimal ablehnen — und
         beim zweiten Mal saehe er ihn mit einer Vorbemerkung davor, also nicht
         einmal als denselben. Genau darueber hat er sich heute Nacht
         beschwert: „bei dem wort stern da habe ich alle 3 vorschläge damals
         schon als unbrauchbar markiert."

         ⚠️ Heute trifft es 0 Karten (122 Woerter mit Pluralkarte, 372 geerbte
         Texte, gemessen am 09.09.2026) — weil die abgelehnten Texte beim
         Ersetzen aus den Listen verschwunden sind. Es ist der Riegel fuer das
         NAECHSTE Mal, dass er den Knopf drueckt. Bewacht von
         pruefe-eselsbruecken.js. [[bedingung_wird_durch_die_handlung_ungueltig]] */
      const geerbt = vorschlagsListe(sg).filter((t, i) =>
        !(typeof istVorschlagVerworfen === 'function' && istVorschlagVerworfen(sg.id, i, t)));
      const sortiert = geerbt.filter(passt).concat(geerbt.filter(t => !passt(t)));
      sortiert.forEach(t => {
        const s = vorn + t;
        if (liste.indexOf(s) < 0) liste.push(s);
      });
    }
  }
  /* Gegenwartskarte (30.11.2026, aus Talib): erbt die Eselsbrücken ihres Verbs, wie die Mehrzahlkarte die der
     Einzahl. Die Brücke handelt vom Wort selbst und gilt für beide Zeiten. Eine eigene unter '<Verb>#pr' in
     data/eselsbruecken-alt.js steht oben schon vorn (ESELSBRUECKEN_ALT[w.id]). */
  if (w && w.istGegenwart && w.gwVon && typeof VOCAB_DATA !== 'undefined'){
    const vg = VOCAB_DATA.find(x => String(x.id) === String(w.gwVon));
    if (vg && !vg.istGegenwart){
      const vorn = '⭐ Von der Vergangenheit ' + (vg.ar || w.gwVon) + ' — die Karte hier fragt die Gegenwart: ';
      vorschlagsListe(vg).forEach((t, i) => {
        if (typeof istVorschlagVerworfen === 'function' && istVorschlagVerworfen(vg.id, i, t)) return;
        const s = vorn + t;
        if (liste.indexOf(s) < 0) liste.push(s);
      });
    }
  }
  return liste;
}

let VORSCHLAEGE = [];
let VORSCHLAG_NR = 0;

function zeigeVorschlag(){
  const text = VORSCHLAEGE[VORSCHLAG_NR] || '';
  document.getElementById('neVorschlagText').innerHTML = arabischHervorheben(text);
  const mehrere = VORSCHLAEGE.length > 1;
  document.getElementById('neVorschlagBlaettern').classList.toggle('hidden', !mehrere);
  /* ⭐ Am 19.08.2026 gemessen: 135 der 321 geladenen Woerter haben genau EINEN
     Vorschlag — alle in madina-1, Kapitel 12 bis 24. Freigeschaltet ist davon
     heute noch keines, aber mit dem naechsten Kapitel werden es neun.

     Vorher stand am Knopf immer „Taugt nicht — bitte ersetzen". Bei diesen 135
     wird nichts ersetzt: der Vorschlag bleibt stehen und ist nur als „taugt
     nicht" markiert. Der Knopf versprach also etwas, das die App nicht halten
     kann — und die App kann es grundsaetzlich nicht, sie hat keine KI und kein
     Backend, sie blaettert nur durch einen Vorrat.

     Deshalb sagt sie jetzt beides ehrlich: die Marke nennt „einziger", und der
     Knopf verspricht keinen Ersatz mehr, sondern merkt sich nur die Ablehnung.
     Elias sieht damit VOR dem Tippen, woran er ist. */
  document.getElementById('neVorschlagZaehler').textContent =
    mehrere ? ` ${VORSCHLAG_NR + 1} von ${VORSCHLAEGE.length}` : ' · einziger';
  /* Den Zustand des „Taugt nicht"-Knopfs mitziehen. Ohne das zeigte er beim
     Blaettern noch die Antwort des vorigen Vorschlags an — und man haette
     zweimal getippt, um einen zu verwerfen, den man gar nicht meinte. */
  const w = SESSION.words[SESSION.idx];
  /* ⛔ MIT DEM TEXT fragen (09.09.2026). Seine Ablehnungen stammen vom
     24./25.08.; seitdem sind Eselsbruecken dazugekommen und umsortiert worden.
     Nur ueber die Nummer gefragt, trug ein Vorschlag, den er NIE gesehen hat,
     seine Marke „taugt nicht" — und einer, den er wirklich abgelehnt hat,
     stand wieder blank da. [[eingefrorenes_feld_ist_kein_zustand]] */
  const weg = !!(w && istVorschlagVerworfen(w.id, VORSCHLAG_NR, text));
  const knopf = document.getElementById('btnVorschlagWeg');
  if (knopf){
    knopf.setAttribute('aria-pressed', String(weg));
    knopf.textContent = weg
      /* 17.11.2026, Elias: „einfach das der knopf die eselsbrücke durchschtreicht und du
         dann das ersetzt. unten ist halt der speichen knopf und ich befürchtete das ich auch
         speichern muss und das wollte ich nicht." — darum steht es am Knopf. */
      /* „kein Speichern nötig" wieder heraus — Elias, 17.11.2026: „mach das ,,kein speichern
         nötig" einfach weg falls du das da hin gemacht hast". */
      ? 'Gemerkt ✓ — wird ersetzt'
      : (mehrere ? 'Taugt nicht — bitte ersetzen' : 'Taugt nicht — merken');
    knopf.title = mehrere ? '' : 'Für dieses Wort gibt es nur diese eine Merkhilfe.';
  }
  document.getElementById('neVorschlag').classList.toggle('ist-weg', weg);
}

function blaettereVorschlag(schritt){
  if (VORSCHLAEGE.length < 2) return;
  /* Rundherum statt am Ende anzustossen: er soll nie in eine Sackgasse tippen. */
  VORSCHLAG_NR = (VORSCHLAG_NR + schritt + VORSCHLAEGE.length) % VORSCHLAEGE.length;
  zeigeVorschlag();
  /* Die Wahl ueberdauert das Fenster (18.08.2026). Das ist KEINE Uebernahme -
     siehe den langen Kommentar an setzeGewaehltenVorschlag() in js/kern.js. */
  const w = SESSION.words[SESSION.idx];
  if (!w) return;
  setzeGewaehltenVorschlag(w.id, VORSCHLAG_NR);
  renderNotiz(w);   /* die Karte dahinter sofort mitziehen, nicht erst beim naechsten Aufbau */
}

function oeffneNotizEditor(){
  const w = SESSION.words[SESSION.idx];
  if (!w) return;
  document.getElementById('neWort').textContent = w.ar;
  const feld = document.getElementById('neText');
  /* ⚠️ Hier steht IMMER nur seine eigene Notiz, nie der Vorschlag. Ein
     vorgefuelltes Feld waere die stille Uebernahme, die Punkt 8 ausschliesst -
     er soll den Vorschlag lesen und dann entscheiden. */
  feld.value = getNote(w.id);
  const vorschlagKasten = document.getElementById('neVorschlag');
  /* ⭐⭐ Seit dem 12.10.2026 bleiben die Vorschläge im Fenster, auch wenn er
     etwas Eigenes geschrieben hat (Elias: „… das ich trotzdem noch die
     vorschläge aufrufen kann und da weiter normal das menü bedienen kann").
     Bis dahin stand hier `getNote(w.id) ? [] : vorschlagsListe(w)` — mit einer
     eigenen Eselsbrücke war die Liste leer, und Blättern, „Taugt nicht" und
     „Übernehmen" waren nicht mehr zu erreichen. */
  VORSCHLAEGE = vorschlagsListe(w);
  /* Dort weitermachen, wo er stehengeblieben ist - sonst faengt das Blaettern
     bei jedem Oeffnen wieder bei Nummer 1 an, waehrend die Karte dahinter
     laengst Nummer 3 zeigt. */
  VORSCHLAG_NR = gewaehlterVorschlag(w.id, VORSCHLAEGE.length);
  zeigeVorschlag();
  vorschlagKasten.classList.toggle('hidden', !VORSCHLAEGE.length);
  document.getElementById('btnDeleteNote').style.visibility = getNote(w.id) ? 'visible' : 'hidden';
  document.getElementById('noteBackdrop').classList.remove('hidden');
  document.getElementById('noteEditor').classList.remove('hidden');
  /* ⛔⛔ KEIN `feld.focus()` MEHR — Elias am 22.08.2026:
     „mich stört es, dass wenn ich bei den karteikarten auf einen vorschlag
      drauf drücke, weil ich den nächsten mir zb angucken möchte, dass sich
      dann immer meine tastatur auf macht und alles nach oben rückt. […] erst
      wenn ich wirklich aufs textfeld drücke um was zu schreiben, erst dann
      soll es sich öffnen."

     ⚠️ Der Fokus stand hier, damit man sofort tippen kann. Auf dem Handy
     kostet das aber mehr, als es bringt: die Tastatur schiebt den halben
     Bildschirm hoch — und dieser Kasten ist zuerst zum LESEN da. Er zeigt
     Vorschläge zum Durchblättern; geschrieben wird erst danach, wenn
     ueberhaupt.

     Wer tippen will, tippt ins Feld — dann oeffnet der Browser die Tastatur
     von selbst. Das ist genau der Zeitpunkt, den er beschreibt.
     [[verbesserung_hinter_dem_aufklapper]] */
  overlayAuf('noteEditor');
}
function schliesseNotizEditor(){
  if (overlayZuUeberHistorie('noteEditor')) return;
  document.getElementById('noteBackdrop').classList.add('hidden');
  document.getElementById('noteEditor').classList.add('hidden');
}
document.getElementById('cardNoteBox').addEventListener('click', (e)=>{
  e.stopPropagation();          // sonst dreht sich die Karte gleich mit um
  oeffneNotizEditor();
});
/* Seine eigene Eselsbrücke unter dem Vorschlag (12.10.2026) öffnet dasselbe
   Fenster: dort steht sie im Feld, und die Vorschläge stehen daneben. */
{
  const eigeneKnopf = document.getElementById('cardNoteEigene');
  if (eigeneKnopf) eigeneKnopf.addEventListener('click', (e)=>{
    e.stopPropagation();
    oeffneNotizEditor();
  });
}
/* „Übernehmen" fuellt nur das Feld. Gespeichert wird weiterhin ausschliesslich
   ueber „Speichern" - der Vorschlag wird also erst dann zu seiner Notiz, wenn
   er das zweimal bestaetigt und dazwischen aendern kann.

   ⛔ Steht schon etwas Eigenes im Feld, wird der Vorschlag DARUNTER angehängt
   und nicht darübergeschrieben (12.10.2026). Seit die Vorschläge auch neben
   seiner eigenen Eselsbrücke im Fenster stehen, läge sonst zwischen seinem
   Text und dessen Verlust nur „Übernehmen" und „Speichern" — und der Kern von
   Punkt 8 (10.08.2026) ist, dass ein Vorschlag seine eigene nie überschreibt.
   Das Anhängen ist MEINE Auslegung dieses Kerns, nicht sein Wortlaut.
   Eigene Funktion, damit test-vorschlag-bleibt.mjs sie allein fahren kann. */
function uebernimmVorschlag(){
  const feld = document.getElementById('neText');
  const vorschlag = String(document.getElementById('neVorschlagText').textContent || '');
  const eigenes = String(feld.value || '').trim();
  if (!eigenes) feld.value = vorschlag;
  else if (eigenes.indexOf(vorschlag.trim()) < 0) feld.value = eigenes + '\n\n' + vorschlag;
  document.getElementById('neVorschlag').classList.add('hidden');
  /* ⚠️ Auch hier kein `focus()` — aus demselben Grund wie oben. „Uebernehmen"
     heisst oft: so passt es, jetzt nur noch speichern. Wer doch aendern will,
     tippt ins Feld. */
}
document.getElementById('btnVorschlagUebernehmen').addEventListener('click', uebernimmVorschlag);
/* „Taugt nicht": merkt den Vorschlag als abgelehnt und blaettert weiter, wenn
   es noch einen gibt. Das Weiterblaettern ist Absicht — er hat gesagt, der
   Vorschlag solle „ausgetauscht werden durch einen besseren", also soll gleich
   der naechste dastehen statt der abgelehnte. Beim Zuruecknehmen wird NICHT
   geblaettert, sonst spraenge die Ansicht bei jedem Antippen. */
document.getElementById('btnVorschlagWeg').addEventListener('click', ()=>{
  const w = SESSION.words[SESSION.idx];
  if (!w || !VORSCHLAEGE.length) return;
  const jetztWeg = schalteVorschlagWeg(w.id, VORSCHLAG_NR, VORSCHLAEGE[VORSCHLAG_NR]);
  if (jetztWeg && VORSCHLAEGE.length > 1) blaettereVorschlag(1);
  else zeigeVorschlag();
  /* Keine Meldung unten (17.11.2026, Elias: „die kleine pop up benachrichtigung das es
     gemerkt ist und ersetzt wird kannst du auch aus beiden apps wieder raus nehmen"). */
});
document.getElementById('btnVorschlagWeiter').addEventListener('click', ()=> blaettereVorschlag(1));
document.getElementById('btnVorschlagZurueck').addEventListener('click', ()=> blaettereVorschlag(-1));
document.getElementById('btnCloseNote').addEventListener('click', schliesseNotizEditor);
document.getElementById('noteBackdrop').addEventListener('click', schliesseNotizEditor);
document.getElementById('btnSaveNote').addEventListener('click', ()=>{
  const w = SESSION.words[SESSION.idx];
  setNote(w.id, document.getElementById('neText').value);
  renderNotiz(w);
  schliesseNotizEditor();
  toast(getNote(w.id) ? 'Eselsbrücke gespeichert.' : 'Eselsbrücke entfernt.');
});
document.getElementById('btnDeleteNote').addEventListener('click', ()=>{
  const w = SESSION.words[SESSION.idx];
  setNote(w.id, '');
  renderNotiz(w);
  schliesseNotizEditor();
  toast('Eselsbrücke entfernt.');
});

let __suppressCardClick = false;

/* ⛔ HIER STAND markierungUnterKlick (entfallen am 26.08.2026 mit der
   Grammatik auf den Karteikarten). Der Befund darin ist zu teuer, um ihn
   mitzuloeschen — falls je wieder etwas auf der Karte anklickbar wird:

   `e.target` reicht auf dieser Karte NICHT. Elias' Meldung vom 29.07.2026:
   "ich kann die Satzbau-Hinweise nicht anklicken, es wird einfach nur direkt
   die Karte wieder umgedreht". Die Karte ist eine 3D-Drehung —
   `.flashcard-inner` steht auf `transform-style:preserve-3d`, die Rueckseite
   auf `rotateY(180deg)`. In dieser Anordnung benennt Chrome als Klickziel
   nicht immer das Element, das man sieht: im Browser nachgemessen ergab
   `document.elementFromPoint` auf der Markierung mal `flashcard-inner`, mal
   die abgewandte Vorderseite. Die Loesung war, zusaetzlich den ganzen Stapel
   unter dem Zeiger zu befragen — `elementsFromPoint` liefert das Ziel auch
   dann, ohne Annahme darueber, wie ein Browser 3D-Ebenen trifft.
   [[erledigt_heisst_nicht_wertlos]] */

/* ⭐⭐ DIE DEUTSCHE ÜBERSETZUNG AM BEISPIELSATZ IST ERST VERSCHWOMMEN (05.10.2026, v651).
   Elias, wörtlich: „auch bei den karteikarten bei vokabeln üben sollen die
   deutschen überstzungen beim satz erstmal verschwommen sein das wie beim
   satzmodus. also das ich erstmal den arabischen satz lesen muss und beim
   antippen dann erst detusch sichtbar wird".

   „Wie beim Satzmodus" heißt: dieselbe Funktion (deVerschwommenSetzen in
   js/saetze.js), dieselbe Stärke (--de-unschaerfe in index.html), und ein
   zweites Antippen verwischt wieder (sein Satz vom 25.09.2026, dort zitiert).

   Jede Karte kommt verschwommen: renderCard() ruft kartenSatzDeVerwischen()
   bei JEDEM Zeichnen. Dasselbe Wort kommt in einer Runde mehrmals (Infokarte,
   Übung, Abfrage — ersterTagAnordnen()), und ein Aufdecken beim ersten Mal
   wäre sonst der Freifahrtschein für die nächsten. Gemerkt wird deshalb
   nichts außer der Klasse am Element.

   ⛔ MEINE Entscheidungen, nicht seine — wer sie ändert, braucht sein Wort nicht:
   · Die Tippfläche ist der untere Teil des Satzkastens: alles unter dem
     arabischen Satz, in voller Kastenbreite. Die Textzeile allein ist rund
     20 px hoch, und ein Tipp knapp daneben dreht die Karte um.
   · Ein Tipp auf den ARABISCHEN Satz dreht die Karte um, wie bisher.
   · Die Übersetzung im Kasten „Quran-Bezug" bleibt lesbar — er hat „beim
     satz" gesagt.

   ⚠️ Getroffen wird nach der STELLE des Tippens, nicht nur nach e.target: auf
   dieser 3D-gedrehten Karte nannte der Browser schon einmal nicht das Element,
   das man sieht (Befund vom 29.07.2026, im Kommentar direkt darüber).
   Bewacht von test-karten-satz-de.mjs. */
function kartenSatzDeVerwischen(){
  deVerschwommenSetzen(document.getElementById('cardSentenceDe'), false);
}
function kartenSatzDeTreffer(e){
  const karte = document.getElementById('flashcard');
  const kasten = document.getElementById('cardSentenceBox');
  const de = document.getElementById('cardSentenceDe');
  const ar = document.getElementById('cardSentenceAr');
  if (!karte || !kasten || !de || !ar) return false;
  if (!karte.classList.contains('flipped')) return false;     // die Vorderseite zeigt keinen Satz
  if (kasten.classList.contains('hidden')) return false;      // Wort ohne Beispielsatz
  if (!String(de.textContent || '').trim()) return false;     // Satz ohne Übersetzung
  if (e.target === de || (e.target && e.target.closest && e.target.closest('#cardSentenceDe'))) return true;
  const k = kasten.getBoundingClientRect();
  const a = ar.getBoundingClientRect();
  if (!(k.width > 0 && k.height > 0)) return false;
  return e.clientX >= k.left && e.clientX <= k.right && e.clientY > a.bottom && e.clientY <= k.bottom;
}
function kartenSatzDeUmschalten(){
  const de = document.getElementById('cardSentenceDe');
  deVerschwommenSetzen(de, de.classList.contains('de-verschwommen'));
}

document.getElementById('flashcard').addEventListener('click', (e)=>{
  if (e.target.id === 'btnSpeakWord') return;
  if (e.target.closest('#cardNoteBox')) return;   // hat einen eigenen Klick
  if (e.target.closest('#cardTippBox')) return;   // Tippen dreht die Karte nicht um
  if (__suppressCardClick){ __suppressCardClick = false; return; }
  /* Die verschwommene Übersetzung am Beispielsatz: zeigen oder wieder
     verwischen, ohne die Karte umzudrehen (kartenSatzDeTreffer() darüber). */
  if (kartenSatzDeTreffer(e)){ kartenSatzDeUmschalten(); return; }
  /* ⛔ HIER STAND bis zum 26.08.2026 der Weg zur Regelerklaerung: ein Klick
     auf eine Markierung oeffnete das Popover, statt die Karte umzudrehen.
     Seit die Karte keine Markierungen mehr traegt (buildSentenceHtml in
     js/saetze.js gibt fuer opts.karteikarte blanken Text zurueck), kann kein
     Klick mehr eine treffen. Mit dem Zweig ist markierungUnterKlick entfallen,
     das nur er aufrief. */
  document.getElementById('flashcard').classList.toggle('flipped');
  /* Der Hinweis haengt an BEIDEN Bedingungen — gedreht UND es geht weiter.
     Umdrehen aendert die erste, also muss hier nachgerechnet werden; ein
     `scroll`-Ereignis kommt dabei ja nicht. */
  aktualisiereMehrHinweis();
});
document.getElementById('btnSpeakWord').addEventListener('click', (e)=>{
  e.stopPropagation();
  speakArabic(sprechText(SESSION.words[SESSION.idx]));
});
/* ⛔ „Kenne ich schon" saß bis zum 18.08.2026 hier, als Zeile unter den vier
   Stufen. Elias: „das ist an der falschen stelle, das sollte eigentlich beim
   hörmodus doch sein." Er hat recht: die Karteikarte hat mit „Leicht" schon
   eine Stufe für „das kann ich", der Hörmodus hatte keine. Der Knopf steht
   jetzt in js/hoeren.js; die WIRKUNG ist unverändert global (kern.js
   `passtZurAuswahl`, deshalb greift sie hier weiterhin). */

/* Das X beendet die Runde bewusst - danach startet "Lernen" wieder eine neue. */
document.getElementById('btnExitLearn').addEventListener('click', ()=>{
  SESSION.fertig = true;
  /* Das X ist eine Entscheidung, kein Unfall — die Runde soll danach auch
     nicht wiederkommen. (Das Schließen der APP ist etwas anderes: dort wird
     fortgesetzt, siehe `offeneRundeFortsetzen()`.) */
  rundeVergessen();
  showScreen('home', { ersetzen: true });
});

/* ---------- Swipe-Gesten (rechts=richtig, links=falsch) ---------- */
(function setupSwipe(){
  const card = document.getElementById('flashcard');
  const hintR = document.getElementById('swipeHintRight');
  const hintL = document.getElementById('swipeHintLeft');
  let startX=0, startY=0, dx=0, dragging=false, achse=null, zeiger=null;
  /* Fuer den Rueckfall beim senkrechten Ziehen — siehe die Begruendung im
     pointermove-Zweig `achse === 'y'`. */
  let letzterY=0, rollAnfang=0, rollProben=0, rollenSelbst=false;

  card.addEventListener('pointerdown', (e)=>{
    /* Sobald die Karte angefasst wird, verschwindet eine offene Erklaerung.
       `renderCard` schliesst sie ebenfalls - das hier ist der frueher wirkende
       Weg: das Popover soll schon beim Anfassen weg sein und nicht erst, wenn
       die naechste Karte steht. Ein Wisch ist kein Klick, der globale
       Klick-Handler in js/saetze.js greift also nicht. */
    const pop = document.getElementById('gramPopover');
    if (pop && !e.target.closest('.gram-underline')) pop.classList.remove('show');
    startX=e.clientX; startY=e.clientY; dx=0; dragging=true; achse=null;
    letzterY=e.clientY; rollAnfang=karteRueckseite().scrollTop; rollProben=0; rollenSelbst=false;
    /* Den Zeiger einfangen: sonst landet das pointerup auf dem Element, ueber
       dem der Finger gerade ist, sobald er die Karte verlaesst - und das
       passiert bei 90px Schwelle staendig. endDrag laeuft dann nie, die Karte
       bleibt schraeg stehen und die naechste Beruehrung wirkt wie ein Klick. */
    zeiger = e.pointerId;
    try { card.setPointerCapture(zeiger); } catch(_){ /* Zeiger schon losgelassen: die Geste laeuft ohne Fang weiter */ }
  });
  card.addEventListener('pointermove', (e)=>{
    if (!dragging) return;
    const dxRoh = e.clientX - startX;
    const dy = e.clientY - startY;
    /* Richtung einmal festlegen und dann dabei bleiben. Vorher wurde dx auch
       bei einer senkrechten Bewegung mitgezaehlt; eine schraege Wischbewegung
       zum Scrollen konnte am Ende ueber der Schwelle landen und eine Vokabel
       ungefragt als richtig oder falsch verbuchen. */
    if (!achse && (Math.abs(dxRoh) > 10 || Math.abs(dy) > 10)){
      achse = Math.abs(dxRoh) > Math.abs(dy) ? 'x' : 'y';
    }
    /* ---------- Senkrecht heisst ROLLEN, nicht Wischen ----------
       Eigentlich erledigt das der Browser selbst: `.flashcard-back` steht auf
       `overflow-y:auto`, und `touch-action:pan-y` laesst senkrechtes Rollen
       ausdruecklich zu. Nur ist das hier kein gewoehnlicher Rollbereich — er
       liegt in einer 3D-gedrehten Flaeche (`preserve-3d` + `rotateY(180deg)`),
       und schon beim pointerdown faengt die Karte den Zeiger ein
       (`setPointerCapture`). Ob die Fingergeste unter diesen Umstaenden
       ankommt, haengt an der Engine — auf Elias' Geraet kam sie nicht an.

       ⭐ Deshalb wird GEMESSEN statt vermutet: bewegt sich `scrollTop` trotz
       deutlicher Fingerbewegung nicht, uebernimmt dieser Zweig das Rollen. Wo
       die native Geste laeuft, ist er unerreichbar — dann bewegt sich
       `scrollTop` ja, und die Bedingung trifft nie zu. Ein Rueckfall, der sich
       selbst abschaltet, statt zweier Rollwege, die sich addieren.
       [[ein_weg_geht_der_andere_nicht]] */
    if (achse === 'y'){
      const back = karteRueckseite();
      if (!rollenSelbst && back.scrollHeight > back.clientHeight + 2){
        rollProben++;
        if (rollProben >= 3 && Math.abs(dy) > 24 && back.scrollTop === rollAnfang) rollenSelbst = true;
      }
      if (rollenSelbst){
        if (e.cancelable) e.preventDefault();
        back.scrollTop -= (e.clientY - letzterY);
      }
      letzterY = e.clientY;
      return;
    }
    if (achse !== 'x') return;
    /* Sobald feststeht, dass gewischt wird, dem Browser die Geste wegnehmen.
       Ohne das kann er sie auf der GEDREHTEN Karte noch an sich ziehen: die
       Rueckseite ist ein eigener Rollbereich (`.flashcard-back` steht auf
       overflow-y:auto), und eine leicht schraege Bewegung darauf wird dann als
       Rollen ausgelegt - der Zeiger kommt als pointercancel zurueck, die Karte
       federt zurueck und das Wischen wirkt kaputt. Genau Elias' Meldung vom
       29.07.2026: "wenn die Vokabelkarte umgedreht ist kann ich sie nicht nach
       links oder rechts wischen".
       Auf der Vorderseite aendert die Zeile nichts - dort gibt es nichts zu
       rollen. `pointermove` ist nicht passiv, preventDefault greift also. */
    if (e.cancelable) e.preventDefault();
    dx = dxRoh;
    card.classList.add('swiping');
    card.style.transform = `translateX(${dx}px) rotate(${dx/22}deg)`;
    hintR.classList.toggle('show', dx>40);
    hintL.classList.toggle('show', dx<-40);
  });
  function endDrag(e){
    if (!dragging) return;
    dragging=false;
    if (zeiger !== null){ try { card.releasePointerCapture(zeiger); } catch(_){ /* nie gefangen oder schon frei */ } zeiger = null; }
    card.classList.remove('swiping');
    hintR.classList.remove('show'); hintL.classList.remove('show');
    const threshold = 90;
    if (Math.abs(dx) > threshold){
      __suppressCardClick = true;
      const goingRight = dx>0;
      card.style.transition = 'transform .22s ease';
      card.style.transform = `translateX(${goingRight?600:-600}px) rotate(${goingRight?25:-25}deg)`;
      /* ⭐ Seit 25.09.2026 (v603) links = „schwer" (bleibt in der Box), rechts =
         „gut" (eine Box hoch). Elias, wörtlich: „ich möchte auch, dass bei den
         karteikarten das nach links wischen bedetuet das es schwierig ist also
         bleibt auf der selben box. und rechts wischen bedeutet gut also geht
         eine box hoch." Vorher war links „nochmal" (eine Box runter). */
      setTimeout(()=>{ answer(goingRight ? 'gut' : 'schwer'); }, 180);
    } else {
      card.style.transform = '';
    }
    dx=0;
  }
  /* Den Browser am senkrechten Rollen hindern, sobald die Geste waagerecht ist.
     27.11.2026, aus Talib übernommen (Elias' Freund auf dem iPhone: „ich wische nach rechts oder links
     dann bewegt es sich manchmal hoch oder runter statt direkt nach links oder rechts“; Elias: „Ja
     einbauen und hochladen überall“). Ursache: touch-action:pan-y erlaubt Safari, den senkrechten
     Anteil einer schraegen Wischbewegung selbst als Rollen zu nehmen; dann rollt die Seite, und er
     schickt pointercancel, die Karte springt zurueck. preventDefault im pointermove haelt das Rollen
     NICHT auf, nur ein touchmove mit passive:false. Solange die Richtung noch offen ist, wird schon
     gesperrt, wenn der Finger eher waagerecht laeuft: auf dem iPhone ist ein Rollen, das einmal
     begonnen hat, nicht mehr aufzuhalten. pointermove kommt vor touchmove, `achse` ist hier also
     schon gesetzt. Senkrecht (achse 'y') rollt alles wie bisher. */
  let tStartX=0, tStartY=0;
  card.addEventListener('touchstart', (e)=>{
    const t = e.touches[0];
    if (t){ tStartX = t.clientX; tStartY = t.clientY; }
  }, { passive: true });
  card.addEventListener('touchmove', (e)=>{
    if (!dragging || e.touches.length !== 1 || !e.cancelable) return;
    const t = e.touches[0];
    const waagerecht = Math.abs(t.clientX - tStartX) >= Math.abs(t.clientY - tStartY);
    if (achse === 'x' || (!achse && waagerecht)) e.preventDefault();
  }, { passive: false });
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);
  /* Zusaetzlich am Fenster, nicht nur an der Karte. setPointerCapture kann
     fehlschlagen (aeltere WebViews, oder der Browser hat den Zeiger schon fuer
     eine eigene Geste beansprucht). Ohne diesen zweiten Weg bliebe die Karte
     dann schraeg stehen, weil das pointerup nie bei ihr ankommt. endDrag
     laeuft durch das dragging-Flag hoechstens einmal. */
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
})();

/* ---------- Vier Stufen statt richtig/falsch ----------
   Ein binaeres Urteil wirft zwei sehr verschiedene Faelle zusammen: "wusste
   ich sofort" und "hab ich mit Mueh und Not zusammengekratzt" landen beide in
   derselben Box. Vier Stufen geben je Wiederholung mehr Information, und das
   Leitner-System kann damit besser einteilen.

   Was jede Stufe mit der Box macht:
     nochmal  eine Box runter (mindestens 1) - nicht gewusst
     schwer   bleibt in derselben Box         - gewusst, aber muehsam
     gut      eine Box rauf  - das bisherige "richtig"
     leicht   zwei Boxen rauf - sass sofort, laenger nicht noetig

   ⭐ Umgestellt am 16.08.2026 auf Elias' Wunsch: "nochmal sollte die selbe
   funktion haben wie schwer, also dass man einfach nur eine einzige box weiter
   runter geht. und schwer sollte die funktion haben, dass man in der selben
   box bleibt."

   Vorher warf "nochmal" die Vokabel IMMER auf Box 1 zurueck - aus Box 5 also
   sechzehn Tage Fortschritt in einem Tippen. Jetzt ist die Reihe durchgehend
   gleichmaessig: -1 / 0 / +1 / +2. Damit ist auch die Reue billiger, wenn man
   den falschen der vier Knoepfe erwischt.

   ⚠️ Eine Folge, die man kennen muss: "schwer" haelt die Box UND damit deren
   Abstand. Ein muehsames Wort aus Box 5 kommt also erst in 16 Tagen wieder,
   nicht in 7 wie vorher. Wer es frueher wiedersehen will, nimmt "nochmal".

   Die Wischgeste war bis zum 25.09.2026 nochmal/gut; seitdem ist links
   „schwer" und rechts „gut" (sein Wunsch, siehe setupSwipe()). Fuer die
   Statistik zaehlen "nochmal" und "schwer" weiterhin als
   Fehlversuch, "gut" und "leicht" als Treffer - daran wurde bewusst NICHTS
   geaendert, sonst waere die Trefferquote nicht mehr mit den frueheren Werten
   vergleichbar.
   ⚠️ Nur bei arabicroots zaehlt "schwer" seit v707 zur Haelfte als gewusst
   (Elias, 23.10.2026) - siehe schwerZaehltAlsGewusst() ueber answer(). */
const STUFEN = {
  nochmal: { box: (b) => Math.max(1, b - 1),     richtig: false, feedback: 'answer-wrong' },
  schwer:  { box: (b) => b,                      richtig: false, feedback: 'answer-wrong' },
  gut:     { box: (b) => Math.min(HOECHSTE_BOX, b + 1), richtig: true,  feedback: 'answer-right' },
  /* v603: weiter GENAU zwei Boxen, nur bei der hoechsten Box (7) gekappt.
     Elias, 25.09.2026: „ja aber der knopf ,,leicht" soll nicht alles direkt in
     box 7 packen sondern nur 2 boxen höher, das ist ein kleiner aber feiner
     unterschied". */
  leicht:  { box: (b) => Math.min(HOECHSTE_BOX, b + 2), richtig: true,  feedback: 'answer-right' }
};

/* ⭐⭐ WAS EINE ANTWORT BEWIRKT — für answer() UND die Knopfvorschau aus EINER
   Rechnung (v603, 25.09.2026). Neu ist die VORGEZOGENE Karte: eine noch nicht
   fällige Karte, die an einem Tag mit freien Plätzen einspringt
   (vorziehVorrat() in js/kern.js).
   · Box 2/3 vorgezogen: alles wie immer, richtig steigt auf. Elias: „so kann
     man die auch weiter hoch bringen und ich meine trotzdessen das ihre zeit
     noch nicht gekommen ist".
   · ⛔ AUFGEHOBEN am 17.11.2026 (siehe unten im Rumpf): „Box 4–7 vorgezogen
     und richtig: Box UND Termin bleiben" — MEIN Vorschlag vom 25.09.2026. Jetzt
     steigt auch eine vorgezogene Box-4–7-Karte mit gut/leicht auf.
   · falsch („nochmal"/„schwer"): wie immer.
   Ergebnis { box, tage, frueh, bleibt } — tage = in wie vielen Tagen sie
   wiederkommt. Fehlt der Fortschritt, gilt Box 1 (wie in der ganzen App). */
function stufeErgebnis(stufe, p, heute){
  const s = STUFEN[stufe] || STUFEN.nochmal;
  const box = (p && p.box) || 1;
  const t = heute || todayStr(0);
  const frueh = !!(p && p.nextReview && String(p.nextReview) > t);
  const mitglied = !!(p && p.gruppe && box <= 1);
  /* v604: ein Mitglied der Lerngruppe, das als andere Hälfte vorgezogen
     einspringt, übt nur — Box und Termin bleiben. Elias: „dann kann einfach ein
     wort aus dem zweiten teil der lerngruppe für den heutigen tag einspringen
     und dann morgen auch wo es normalerweise dran wäre". */
  /* 17.11.2026: eine vorgezogene Karte steigt mit „gut"/„leicht" auf wie eine
     fällige — auch ein Lerngruppen-Mitglied, auch Box 4–7. Die Sonderregel
     „Box 4–7 vorgezogen → Box und Termin bleiben" (v603, MEIN Vorschlag) ist
     heraus. Sie war im Russisch-Trainer die Ursache von drei gemeldeten
     „Box-Bugs"; Elias, 16.11.2026: „Den Arabisch-Trainer auf dieselbe
     Schwachstelle prüfen und denselben Test dort einsetzen."
     Bewacht von werkzeuge/pruefe-boxen.mjs. Nur „nochmal"/„schwer" lassen ein
     vorgezogenes Mitglied, wo es ist. */
  if (frueh && mitglied && !(s.richtig && s.box(box) > 1))
    return { box, tage: Math.max(0, tageZwischen(t, p.nextReview)), frueh, bleibt: true, gruppe: 'bleibt' };
  const nach = s.box(box);
  /* v604: ein fälliges Mitglied verlässt die Gruppe mit „gut" (Box 2) oder
     „leicht" (Box 3); mit „nochmal"/„schwer" bleibt es und kommt in
     GRUPPE_ABSTAND Tagen wieder — jeden 2. Tag, wie vereinbart. */
  if (mitglied)
    return nach > 1 ? { box: nach, tage: INTERVALS[nach], frueh, bleibt: false, gruppe: 'raus' }
                    : { box: 1, tage: GRUPPE_ABSTAND, frueh, bleibt: false, gruppe: 'bleibt' };
  return { box: nach, tage: INTERVALS[nach], frueh, bleibt: false, gruppe: null };
}

/* Was unter den Knoepfen steht: in welche Box die Vokabel wandert und wann sie
   dann wiederkommt. Ohne das waere die Wahl zwischen "gut" und "leicht" reine
   Bauchsache.

   Die Box-Zeile kam am 10.08.2026 dazu, Elias' Wunsch war "sehen zu koennen in
   welche box die vokabel rein geht". Sie steht bewusst SCHON VOR dem Tippen auf
   allen vier Knoepfen und nicht als Meldung danach - der Zweck ist die
   Entscheidung, nicht die Rueckmeldung. Die Feier "Box 1 -> 2" nach dem Tippen
   bleibt daneben bestehen; sie ist der Belohnungsmoment, nicht die Auskunft.

   Beide Zeilen kommen aus DERSELBEN Rechnung: erst `STUFEN[k].box(...)`, dann
   `INTERVALS[box]`. Waeren es zwei Rechnungen, koennte auf einem Knopf "Box 4"
   und darunter das Intervall von Box 3 stehen.

   Fehlt der Fortschrittseintrag, wird von Box 1 ausgegangen - so haelt es die
   ganze App (js/kategorien.js). Frueher brach die Funktion hier ab; seit die
   Box mit angezeigt wird, waere das schlimmer als eine Annahme: auf den
   Knoepfen stuenden dann die Zahlen der VORIGEN Karte. */
function stufenVorschau(){
  const w = SESSION.words[SESSION.idx];
  if (!w) return;
  const box = (PROGRESS[w.id] && PROGRESS[w.id].box) || 1;
  /* Kurzform statt "in 16 Tagen". Gemessen am 10.08.2026: bei 375 px sind die
     vier Knoepfe je 69,4 px breit, davon rund 58 px Innenraum - "in 16 Tagen"
     wird dort abgeschnitten. Vor der Box-Zeile brach es einfach um, jetzt waere
     das die dritte Zeile im Knopf. Die Boxliste unter "Woerter verschieben"
     (js/kategorien.js) behaelt die lange Form, ihre Knoepfe sind breit genug. */
  const text = (tage) => tage === 0 ? 'heute' : tage === 1 ? 'morgen' : `${tage} Tage`;
  const ziel = { nochmal:'Nochmal', schwer:'Schwer', gut:'Gut', leicht:'Leicht' };
  /* v605: die Übung in der Mitte ändert nichts — dann sagen die Knöpfe das. */
  if (rundenRolle(SESSION.idx) === 'uebung'){
    Object.keys(STUFEN).forEach(k => {
      const el = document.getElementById('stufe' + ziel[k]);
      if (el) el.innerHTML = '<i>zählt nicht</i>';
    });
    return;
  }
  Object.keys(STUFEN).forEach(k=>{
    const el = document.getElementById('stufe' + ziel[k]);
    if (!el) return;
    /* v603: Box UND Tage aus stufeErgebnis() — derselben Rechnung wie in
       answer(). (Das Stehenbleiben vorgezogener Box-4–7-Karten ist seit
       17.11.2026 aufgehoben.) */
    const e = stufeErgebnis(k, PROGRESS[w.id] || { box });
    el.innerHTML = `<b>Box ${e.box}</b><i>${text(e.tage)}</i>`;
  });
}

/* ⭐ v707 (23.10.2026): „schwer" zählt bei arabicroots zur HÄLFTE als gewusst.
   Elias, wörtlich: „ich möchte, dass wenn ich bei karteikarten auf ,,schwer"
   tippe also das es bei der box bleiben soll, dass es bei arabicroots die
   hälfte davon als gewusst eingetragen wird und die andere als nicht nicht
   gewusst".

   Hier in der App ändert sich NICHTS: „schwer" bleibt in der Box und zählt in
   `p.wrong` weiter als Fehlversuch (Trefferquote und Statistik wie oben bei
   STUFEN). Neu sind zwei Zähler am Wort, die nur die Übertragung liest
   (js/sync.js → functions/api/arabicroots.js, offeneVersuche()):
     schwerGewusst       dieses „schwer" kommt drüben als gewusst an
     schwerNichtGewusst  dieses „schwer" kommt drüben als nicht gewusst an

   Welche Hälfte ein Tippen bekommt, entscheidet die Summe über ALLE Wörter:
   gewusst, solange bisher nicht mehr „schwer" als gewusst gezählt haben als
   als nicht gewusst. Es wechselt also ab — gewusst, nicht gewusst, gewusst … —
   und die Hälfte gilt für alle seine „schwer" zusammen, auch wenn jedes Wort
   nur ein einziges hat. Die Zähler stehen im Lernstand; nach dem Abgleich
   rechnen Handy und Tablet mit derselben Summe und gleichen einen Vorsprung
   von selbst aus. (Das Abwechseln über alle Wörter ist MEINE Umsetzung seines
   Satzes, die Hälfte ist seine Vorgabe.)

   ⛔ Gezählt wird erst ab v707. Die „schwer" davor stehen drüben schon als
   nicht gewusst, und die Übertragung legt nur an, was fehlt — sie löscht nie.

   ⛔ Und nur Wörter, die hinübergehen: eine Kennung NUR AUS ZIFFERN, dieselbe
   Grenze wie in der Übertragung (functions/api/arabicroots.js). Ein
   Fachbegriff (gram-…), ein eigenes Wort oder eine Mehrzahlkarte kommt dort
   nie an — zählte sein „schwer" mit, fehlte drüben genau die Hälfte, die es
   bekommen hat. Gemessen in der Probe mit seinem Stand (20.10.): von acht
   „schwer" fiel ein „nicht gewusst" auf gram-zarf, drüben wären 4 gewusst und
   3 nicht gewusst angekommen. Von seinen 284 beantworteten Wörtern haben 76
   keine Ziffern-Kennung; die 208 anderen stehen alle in den arabicroots-
   Büchern. */
function istArabicrootsWort(id){ return /^\d+$/.test(String(id)); }
function schwerZaehltAlsGewusst(fortschritt){
  let gewusst = 0, nicht = 0;
  for (const e of Object.values(fortschritt || {})){
    if (!e) continue;
    gewusst += Number(e.schwerGewusst) || 0;
    nicht   += Number(e.schwerNichtGewusst) || 0;
  }
  return gewusst <= nicht;
}

function answer(stufe){
  /* Schutz gegen Doppelauslösung: waehrend das Antwort-Feedback laeuft, wird ein
     zweiter Klick/Swipe ignoriert - sonst ueberspringt die Runde eine Karte. */
  if (answer._busy) return;
  /* ⛔⛔ UND nach der letzten Karte ist Schluss (09.09.2026).
     `answer._busy` deckt nur die 210 ms des Farbsignals ab. Danach bleibt der
     Bildschirm noch **900 ms** stehen, bevor `showScreen('home')` greift — und
     in diesem Fenster sind die Antwortknoepfe weiter anklickbar. Ein zweiter
     Tipp lief dann noch einmal durch das Rundenende: Kartenstand ein zweites
     Mal fortgeschrieben, `runde-fertig` ein zweites Mal gefeiert.
     ⭐ Gemessen im Pruefbrowser, und zwar erst durch das neue Feier-Protokoll:
        runde-fertig  01:28:46  @ screen-learn
        runde-fertig  01:28:48  @ screen-home     ← zwei Sekunden spaeter
     Das zweite Konfetti faellt auf der STARTSEITE — dasselbe Bild, das Elias
     am 08.09. vom Hoermodus gemeldet hat, nur auf einem anderen Weg dorthin.
     [[zweiter_aufruf_ueberschreibt_still]] [[endpunkt_der_zuerst_steht]] */
  if (SESSION.fertig) return;
  /* Die Wischgeste und aeltere Aufrufe geben weiter true/false herein. */
  if (stufe === true) stufe = 'gut';
  if (stufe === false) stufe = 'nochmal';
  /* ⭐ v605: Infokarte („Weiter") und Übung in der Mitte ändern NICHTS — kein
     Fortschritt, keine Quote, kein Tageszähler. Die entscheidende Abfrage steht
     ganz am Ende der Runde, deshalb ist so ein Eintrag nie der letzte. */
  const rolle = rundenRolle(SESSION.idx);
  if (rolle || stufe === 'weiter'){
    if (rolle && SESSION.idx < SESSION.words.length - 1){
      rundeSichern(SESSION.idx + 1);
      SESSION.idx++;
      renderCard();
    }
    return;
  }
  const s = STUFEN[stufe] || STUFEN.nochmal;

  const w = SESSION.words[SESSION.idx];
  const p = PROGRESS[w.id];
  const boxVorher = p.box;
  const heute = todayStr(0);
  /* ⭐ v603: EINE Rechnung für Box und Termin — stufeErgebnis() oben, dieselbe
     wie auf den Knöpfen. */
  const erg = stufeErgebnis(stufe, p, heute);
  const markiertVorher = !!p.vorgezogen;
  const erstesMal = !(Number(p.correct) > 0) && !(Number(p.wrong) > 0);
  p.box = erg.box;

  /* ⭐ r6 (08.09.2026): faellt ein Wort aus Box 3 oder hoeher zurueck, wird das
     am Fortschritt vermerkt. Beim naechsten Mal faellt die Eselsbruecke dann
     auf — siehe renderNotiz(). Elias' Vorschlag im Wortlaut: „Ein Wort, das
     aus Box 4 herunterfaellt, hat sie nicht mehr — genau in dem Moment, in dem
     es sie braeuchte."

     ⛔ Erst ab Box 3, nicht bei jedem Rueckfall. Von 2 auf 1 ist der Alltag
     eines neuen Wortes; erst wer eine Karte schon zweimal richtig hatte und
     sie dann verliert, hat etwas verloren, das er konnte. Bei jedem Fehler
     waere der Ruf dauernd da und damit unsichtbar.

     ⛔ Und er verschwindet erst beim AUFSTIEG, nicht schon beim naechsten
     Richtig auf derselben Box („schwer" laesst die Box stehen). Sonst waere er
     genau eine Karte lang zu sehen — und wer in dem Moment nicht hinschaut,
     saehe ihn nie. [[bedingung_wird_durch_die_handlung_ungueltig]] */
  if (p.box < boxVorher && boxVorher >= 3 && !(p.rueckfall >= boxVorher))
    p.rueckfall = boxVorher;

  /* ⭐⭐ K2 (08.09.2026) — und zugleich eine Korrektur an r6 von vor zwei
     Stunden. Bis eben verschwand der Merker beim ERSTEN Aufstieg: ein Wort,
     das aus Box 4 auf 2 gefallen war, verlor den Ruf schon bei Box 3, obwohl
     es noch zwei Stufen unter seinem alten Stand lag. Jetzt bleibt er, bis die
     alte Box WIEDER ERREICHT ist — und dieser Moment ist der Anlass.

     ⛔ Der Wert wird vor dem Loeschen gesichert, sonst steht in der Feier eine
     Zahl, die es nicht mehr gibt. [[bedingung_wird_durch_die_handlung_ungueltig]] */
  /* v641: der Merker, wie er vor dem Löschen stand. feiereAnkunftBoxFuenf()
     (js/feier.js) liest daran ab, ob die Karte schon einmal in Box 5 saß. */
  const rueckfallVorher = p.rueckfall || 0;
  let zurueckerobert = 0;
  if (p.rueckfall && p.box >= p.rueckfall){
    zurueckerobert = p.rueckfall;
    delete p.rueckfall;
  }
  if (s.richtig) p.correct = (p.correct||0)+1;
  else           p.wrong   = (p.wrong||0)+1;
  /* v707: welche Hälfte dieses „schwer" bei arabicroots ist — Elias' Satz und
     die Regel stehen bei schwerZaehltAlsGewusst() direkt über answer(). Die
     Summe wird VOR dem Hochzählen gebildet, sonst zählte dieses Tippen sich
     selbst schon mit. */
  if (s === STUFEN.schwer && istArabicrootsWort(w.id)){
    if (schwerZaehltAlsGewusst(PROGRESS)) p.schwerGewusst = (Number(p.schwerGewusst) || 0) + 1;
    else p.schwerNichtGewusst = (Number(p.schwerNichtGewusst) || 0) + 1;
  }
  /* Vorgezogen und richtig in Box 4–7 (v603) oder als andere Hälfte der
     Lerngruppe (v604): der Termin bleibt. Sonst sagt stufeErgebnis() die Tage —
     für ein Mitglied, das bleibt, GRUPPE_ABSTAND statt INTERVALS[1]. */
  if (!erg.bleibt) p.nextReview = todayStr(erg.tage);
  /* v604: raus aus der Lerngruppe mit „gut"/„leicht"; ein Wort, das aus Box 2
     oder höher nach Box 1 fällt, bekommt Vorrang für den nächsten freien
     Gruppenplatz (sein „ganz vorne in die schlage"). */
  if (erg.gruppe === 'raus'){ delete p.gruppe; delete p.gruppeArt; }
  if (boxVorher >= 2 && p.box <= 1 && !p.gruppe) p.zurueck = heute;
  /* ⭐ Vorgezogene Karten MARKIEREN (v603, Plan-Punkt d, 25.09.2026): ob das
     Vorziehen hilft, zeigt keine Rechnung. Die Wartung misst, ob markierte
     Karten später in Box 4/5 so gut halten wie die anderen (Felder v4g/v4r …
     in vt_quoteTage, siehe merkeQuote()). */
  if (erg.frueh && boxVorher >= 2){
    p.vorgezogen = (Number(p.vorgezogen) || 0) + 1;
    p.vorgezogenAm = heute;
  }
  /* Zeitstempel fuer den Geraeteabgleich (js/sync.js). Er ist der einzige
     verlaessliche Weg zu entscheiden, welche von zwei Fassungen desselben
     Wortes die juengere ist - ohne ihn wuerde ein Geraet mit altem Stand die
     Arbeit des anderen ueberschreiben. Bewusst pro WORT und nicht pro Datei:
     morgens am Handy und abends am PC gelernt heisst, dass beide Seiten
     Aenderungen haben, die erhalten bleiben muessen. */
  p.ts = Date.now();
  saveProgress();
  /* ⛔⛔ DIE EINZIGE STELLE, die die Serie fortschreibt — und das ist Elias'
     ausdrueckliche Entscheidung vom 14.09.2026, nicht ein Versehen.

     Er fragte an dem Tag: „und die streak wird auch nur fortgesetzt wenn das
     tagesziel der karteikarten erreicht ist richtig?" Nachgemessen und ihm so
     berichtet: nein — EINE beantwortete Karte genuegt, richtig oder falsch,
     ein Tagesziel wird nirgends geprueft. Dabei faellt zwangslaeufig das hier
     auf: Satzmodus (js/uebung.js) und Hoermodus (js/hoeren.js) haben eigene
     Tagesziele, ruehren die Serie aber nicht an. Ein Tag mit nur Saetzen oder
     nur Hoeren reisst sie ab. Angeboten, das zu aendern; seine Antwort:
     **„nein ist gut so"**.

     ⛔ Also NICHT „reparieren". Wer in uebung.js oder hoeren.js ein fehlendes
     touchStreak() vermutet, liest hier, dass es dort nie hingehoert hat.
     Dieselbe Entscheidung steht als Hinweis an beiden Stellen.
     [[antwort_auf_meine_frage_ist_keine_freigabe]]

     ⭐⭐ ABGELÖST am 24.11.2026 für die Karteikarten, von Elias selbst: „lasse bei den flammen erst der tag als
     ,,gelernt" markiert werden … wenn die hälfte durch geklickt ist an karten die man täglich lernen möchte“.
     Eine Karte genügt also nicht mehr: touchStreak() zählt den Tag erst ab der Hälfte von „Karten pro Tag“
     (serieSchwelle() in js/kern.js). Darum zählt tagZaehlen() jetzt ZUERST — die Karte, die gerade beantwortet
     wurde, muss in der Zahl schon stecken. Sätze und Hören rühren die Serie weiter nicht an (sein Satz oben).

     Der Kalender zaehlt eine Zeile weiter mit — beide meinen dasselbe
     Ereignis: heute wurde geuebt. Der Unterschied ist, dass die Serie nur den
     letzten Tag behaelt und der Kalender jeden. ⭐ Dass beide an DERSELBEN
     Stelle haengen, ist der Grund, warum Kalender und Serie nie
     auseinanderlaufen koennen. [[dieselbe_frage_zwei_antworten]] */
  if (typeof tagZaehlen === 'function') tagZaehlen();
  touchStreak();
  /* ⭐ Und im selben Zug die angefangene Runde sichern, mit dem Stand NACH
     dieser Karte (19.09.2026). Sie steht bewusst direkt bei `tagZaehlen()`:
     beide halten denselben Augenblick fest — „diese Karte ist erledigt" —, und
     was hier auseinanderläuft, ist genau der Fehler, der Elias in der Nacht
     zum 19.09. eine Karte gekostet hat. */
  /* Für die Seite „Runde geschafft“: nur gezählte Karten (keine Infokarte, keine Übung eines neuen Wortes).
     VOR dem Sichern, damit die Zahl ein Schließen der App übersteht. */
  if (s.richtig && !rundenRolle(SESSION.idx)) SESSION.gewusst = (Number(SESSION.gewusst) || 0) + 1;
  rundeSichern(SESSION.idx + 1);
  /* ⭐ Die Trefferquote je Tag (07.09.2026). Elias: „trefferquote sollte doch
     auch die karteikarten zählen weil der fortschritt da ist ja wirklich sehr
     wichtig." Die Karte schreibt in eigene Felder (`kGestellt`/`kRichtig`) —
     die Begründung steht bei `merkeQuote()` in js/kern.js.

     ⛔ `s.richtig` und nichts Eigenes: dieselbe Grenze wie `p.correct` drei
     Zeilen darüber und wie die Gesamtstatistik. Eine zweite Definition von
     „richtig" daneben hieße, dass zwei Ansichten dasselbe Üben verschieden
     zählen. [[dieselbe_frage_zwei_antworten]] */
  /* ⭐ Q3 (08.09.2026): dieselbe Antwort zaehlt jetzt auch JE WORT — dritter
     Parameter. Kein zweiter Aufruf und keine zweite Definition von „richtig",
     aus demselben Grund wie oben. [[dieselbe_frage_zwei_antworten]] */
  if (typeof merkeQuote === 'function')
    merkeQuote(s.richtig, 'karte', w.id, { box: boxVorher, frueh: erg.frueh, markiert: markiertVorher, neu: erstesMal });

  /* ---------- Meilensteine (js/feier.js) ----------
     Erst gespeichert, DANN gefeiert. Ein Effekt darf den Endzustand nie tragen:
     bei unsichtbarer Seite feuert requestAnimationFrame nicht, und dann waere
     der Fortschritt weg. Fehlt js/feier.js ganz, passiert hier gar nichts.

     Die Serie richtiger Antworten haengt an SESSION und nicht am Fortschritt:
     sie meint "fuenf hintereinander in DIESER Runde", nicht "fuenf richtige
     ueberhaupt". */
  if (typeof feiere === 'function'){
    SESSION.serie = s.richtig ? (SESSION.serie || 0) + 1 : 0;
    if (p.box !== boxVorher)
      feiere(p.box > boxVorher ? 'box-auf' : 'box-ab', { von: boxVorher, nach: p.box });
    /* v603: „sitzt" heißt ab Box 5. Seit es Box 6 und 7 gibt, kann „leicht"
       aus Box 4 direkt in Box 6 springen — die Premiere darf das nicht
       verpassen. */
    /* v641 (02.10.2026): eine Karte, die aus Box 5 oder höher gefallen war,
       bekommt hier kein „Sitzt!" — ihre Meldung ist „Zurückerobert". Sein
       Wort dazu und die Begründung stehen bei feiereAnkunftBoxFuenf() in
       js/feier.js. */
    feiereAnkunftBoxFuenf(w, boxVorher, p.box, rueckfallVorher);
    /* ⭐ K2: der teuerste Erfolg der App — ein Wort, das entglitten war, ist
       wieder oben. Er steht NACH 'box-5', damit die Premiere in Box 5 nicht
       von der Rueckkehr ueberdeckt wird, wenn beides zusammenfaellt (seit
       v641 nur noch möglich, wenn die Karte aus Box 3 oder 4 gefallen war). */
    if (zurueckerobert) feiere('wort-zurueck', { wort: w.ar, box: zurueckerobert });
    /* ⭐ K2: der Gesamtstand. Nur zaehlen, wenn gerade eine Karte in Box 5
       angekommen ist — sonst liefe die Schleife ueber alle 331 Eintraege bei
       JEDER Antwort, und zwar fuer nichts. */
    if (p.box >= 5 && boxVorher < 5 && typeof SITZT_MEILEN !== 'undefined'){
      const sitzen = Object.values(PROGRESS).filter(e => e && e.box >= 5).length;
      if (SITZT_MEILEN.includes(sitzen)) feiere('sitzt-meilenstein', { zahl: sitzen });
    }
    /* Alle fuenf, nicht nur beim fuenften: eine Serie von zehn soll zweimal
       etwas sagen. Aber bewusst nicht bei jeder Karte - genau das hat Elias
       abgelehnt. */
    if (SESSION.serie >= 5 && SESSION.serie % 5 === 0)
      feiere('fuenf-richtig', { serie: SESSION.serie });
  }

  const card = document.getElementById('flashcard');
  const feedback = s.feedback;

  function weiter(){
    answer._busy = false;
    card.classList.remove('answer-right','answer-wrong');
    if (SESSION.idx < SESSION.words.length-1){
      SESSION.idx++;
      renderCard();
    } else {
      /* ⛔ Balken UND Zahl, seit dem 19.09.2026. Hier stand nur die Breite auf
         100 %; die Zahl daneben blieb bei „9/10" stehen, seit sie die fertigen
         Karten zählt (`rundenLeiste()` in js/start.js). Der letzte Handgriff
         einer Runde ist genau der, den Elias sehen will. */
      rundenLeiste('learnProgressFill', 'learnCount', rundeGezaehlt(), rundeGezaehlt());
      SESSION.fertig = true;
      /* Die Runde ist zu Ende — der gesicherte Stand darf sie nicht wieder
         auferstehen lassen. */
      rundeVergessen();
      /* ⭐ Zwei verschiedene Anlaesse, und der Unterschied ist Absicht (Elias am
         30.07.): RUNDE FERTIG sind die 20 Karten einer Sitzung, ALLES FAELLIG
         ist das Tagesziel. Bei 148 faelligen Karten sind das sieben Runden -
         das Tagesziel ist der seltenere und deshalb groessere Anlass. Waeren
         beide gleich, wuerde der grosse entwertet.
         Gemessen wird das Tagesziel an currentPool(): ist der Vorrat nach dieser
         Runde leer, ist fuer heute nichts mehr faellig.

         ⛔⛔ SEIT DEM TAGESDECKEL (07.09.2026) an `tagesPool()`, NICHT an
         `currentPool()`. Sonst feiert „alles faellig" NIE mehr: der Rueckstand
         ist ja absichtlich groesser als die Tagesration, und `currentPool()`
         bliebe dauerhaft gefuellt. Das Tagesziel waere still unerreichbar
         geworden — eine Funktion, die es noch gibt und die niemand mehr
         auslösen kann. [[bedingung_wird_durch_die_handlung_ungueltig]] */
      const restVorrat = (typeof tagesPool === 'function') ? tagesPool().length
                       : (typeof currentPool === 'function') ? currentPool().length : 0;
      /* 24.11.2026 (aus Talib d26eeba): nach jeder Runde kommt die Seite „Runde geschafft“ (js/abschluss.js)
         statt nur ein Banner und die Startseite. Das Ergebnis wird JETZT festgehalten, solange SESSION noch
         die Runde ist. */
      const mitSeite = typeof rundeAbschlussMerken === 'function' && rundeAbschlussMerken();
      if (typeof feiere === 'function'){
        /* Mit Seite nur das Konfetti: „Runde geschafft“ steht dann groß auf der Seite, nicht doppelt im Banner. */
        if (mitSeite){ if (typeof feierKonfetti === 'function' && !REDUCED_MOTION) feierKonfetti(100); }
        else feiere('runde-fertig', { karten: rundeGezaehlt() });
        if (!restVorrat) feiere('alles-faellig', { zahl: rundeGezaehlt() });
        /* ⭐ Und danach: war das der dritte von drei? */
        if (typeof tagKomplettPruefen === 'function') tagKomplettPruefen();
      } else if (!mitSeite) toast('Runde geschafft!');
      /* Beendete Runde ersetzt den Lern-Eintrag in der Historie, statt einen
         neuen anzulegen - sonst landet die Zurueck-Taste auf einer Runde,
         die es nicht mehr gibt.
         Steht gerade das große Banner („Alles für heute geschafft“, 2,6 s), wartet die Seite, bis es weg ist:
         sonst liegt es quer über „Runde geschafft“ (in Talib gesehen am 23.11.2026 auf 375 px). */
      const grossesBanner = mitSeite && !!document.querySelector('.feier-banner.feier-gross');
      setTimeout(()=>showScreen(mitSeite ? 'fertig' : 'home', { ersetzen: true }),
        mitSeite ? (grossesBanner ? 2700 : 350) : 900);
    }
  }

  if (REDUCED_MOTION){ weiter(); return; }
  /* Kurzes Farbsignal auf der Karte, bevor die naechste kommt: gruener Rahmen
     bei richtig, roter bei falsch. Bewusst kurz gehalten, damit der Lernfluss
     nicht ausgebremst wird. */
  answer._busy = true;
  card.classList.add(feedback);
  setTimeout(weiter, 210);
}
/* Zweimal schnell getippt gilt als einmal (24.12.2026): die nächste Karte steht nach 210 ms da, bei „Neues Wort“ und „Übung“
   sofort, und der zweite Finger beantwortete sie ungesehen. */
const ANTWORT_RUHE_MS = 400;
let ANTWORT_ZULETZT = -ANTWORT_RUHE_MS;
function zuSchnellGetippt(e){
  if (e.timeStamp - ANTWORT_ZULETZT < ANTWORT_RUHE_MS) return true;
  ANTWORT_ZULETZT = e.timeStamp;
  return false;
}
document.getElementById('answerButtons').addEventListener('click', (e)=>{
  const b = e.target.closest('[data-stufe]');
  if (b && !zuSchnellGetippt(e)) answer(b.dataset.stufe);
});
/* v605: „Weiter" auf der Infokarte eines neuen Wortes. */
(function(){
  const k = document.getElementById('btnInfoWeiter');
  if (k) k.addEventListener('click', e => { if (!zuSchnellGetippt(e)) answer('weiter'); });
})();

/* ---------- ?start=lernen: aus der anderen App direkt ins Lernen (06.12.2026) ----------
   Elias (über die Talib-Sitzung): „ich will das diese end bildschirme mich auch zur nächsten
   app weiter leiten also arabisch zu russisch und umgekehrt … die app soll sich öffnen und
   mich ins lernen rein setzten“. Die Taste „Weiter mit Russisch“ auf „Runde geschafft“
   (index.html, #rfAndereApp) ist das Gegenstück im Russisch-Trainer.
   Der Parameter wird sofort aus der Adresse genommen, damit ein Neuladen nicht wieder
   ins Lernen springt. lernenBeginnen() wartet selbst, bis der Bestand steht. */
function appStartParameter(){
  let p;
  try { p = new URLSearchParams(location.search); } catch { return; }
  if (p.get('start') !== 'lernen') return;
  p.delete('start');
  const rest = p.toString();
  /* Ohne replaceState (sehr alter Browser) bleibt nur der Parameter in der Adresse stehen;
     das Lernen öffnet trotzdem, nichts geht verloren. */
  try { history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash); } catch { /* siehe oben */ }
  setTimeout(() => { if (typeof lernenBeginnen === 'function') lernenBeginnen(); }, 0);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appStartParameter);
else appStartParameter();

