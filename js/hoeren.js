/* hoeren.js -- Hoerverstehen: das Wort nur hoeren, dann die Bedeutung waehlen
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum.

   Warum ein eigener Modus: im Lernmodus steht das arabische Wort immer da.
   Wer es liest, uebt Lesen - nicht Hoeren. Hier ist die Schrift bis zur
   Antwort weg, es gibt nur den Ton.

   Die Ablenker sind nicht beliebig gewuerfelt. Seit dem 11.09.2026 kommen
   zuerst Woerter, die sich AEHNLICH ANHOEREN ODER AEHNLICH SCHREIBEN (Block
   „AEHNLICHE ABLENKER" weiter unten), danach wie vorher bevorzugt Woerter aus
   demselben Kapitel und mit derselben Wortart. Alle stammen aus seinem
   Lernbestand — ein Ablenker aus einem Buch, das er nie geoeffnet hat, macht
   die Aufgabe nur scheinbar schwerer.

   Der Fortschritt aus dem Leitner-System wird hier NICHT angefasst: Hoeren
   und Lesen sind verschiedene Faehigkeiten, und eine falsche Hoerantwort
   soll eine sicher gelesene Vokabel nicht zurueckwerfen. Der Modus zaehlt
   nur seine eigene Runde. */

const HOER = { wort: null, optionen: [], beantwortet: false, richtig: 0, gesamt: 0, fertig: false,
  /* ⭐ `zielOffen`: das Tagesziel ist erreicht, aber noch nicht gefeiert —
     siehe hoerZielPruefen(). Nur im Geh-Modus moeglich. */
  zielOffen: false,
  /* ⭐ Q8: bis wann das Weitertippen nach einer falschen Antwort wartet. */
  sperreBis: 0 };

/* ⭐ Fuenf Antworten statt vier (Elias, 11.09.2026: „beim Hörverstehen sollen
   5 Auswahl Möglichkeiten sein"). Die Zahl steht an EINER Stelle — die
   Vorratspruefung, die Ablenkerzahl und die Leermeldung lesen sie alle.
   ⚠️ Hier oben und nicht beim Block der Ablenker: `hoerbareVokabeln()` steht
   davor und liest sie ebenfalls. */
const HOER_ANTWORTEN = 5;

/* ---------- Tagesziel (Elias, 17.08.2026) ----------

   "es sollte beim hören auch ein tagesziel geben wie auch bei den wurzeln oder
   auch bei den karteikarten. einfach so ein paar machen ums tagesziel zu machen
   und es reicht. aktuell sieht es aus als gäbe es da kein ende."

   Er hatte recht: `naechsteHoerfrage()` rief sich schlicht immer weiter auf, es
   gab keinen Punkt, an dem man fertig war.

   ⭐ TAG, nicht Runde - und das ist der Unterschied zu den Karteikarten, wo
   beides existiert (20 Karten = Runde, leerer Vorrat = Tagesziel). Hier gibt es
   keinen "Vorrat", der leer werden koennte: die Fragen werden aus dem ganzen
   Wortschatz gewuerfelt und gingen nie aus. Deshalb ist die Zahl selbst das
   Ziel.

   ⚠️ Nach dem Ziel wird NICHT gesperrt. "es reicht" heisst: er soll wissen,
   wann genug ist - nicht, dass ihm die Uebung weggenommen wird. Der Zaehler
   laeuft weiter ("12 von 10"), der Zustand sieht nur deutlich anders aus.

   ⭐ Seit dem 08.09.2026 EINSTELLBAR (Einstellungen → "Wörter hören pro Tag").
   Elias: "ich will auch einstellen, was mein tagesziel beim hörmodus ist in den
   einstellungen und ich will erstmal nur 5 wörter machen als tagesziel."
   Die feste 10 war ein Jahr lang eine geratene Zahl; die neue Vorgabe ist 5,
   und der Grund dafuer steht bei den SETTINGS-Vorgaben in js/kern.js.

   ⛔ Die Zahl NICHT in einer Konstanten zwischenspeichern. Sie kann sich
   aendern, waehrend der Hoermodus offen ist - eine `const` am Dateianfang
   haette den alten Wert bis zum Neuladen festgehalten. */
const HOER_ZIEL_VORGABE = 5;
function hoerTagesziel(){
  const n = (typeof SETTINGS === 'object' && SETTINGS) ? Number(SETTINGS.hoerZiel) : NaN;
  return (Number.isFinite(n) && n >= 1) ? n : HOER_ZIEL_VORGABE;
}

function hoerTag(){
  const heute = todayStr(0);
  let t = LS.get('vt_hoerTag', null);
  if (!t || t.tag !== heute) t = { tag: heute, gesamt: 0, richtig: 0 };
  return t;
}
function hoerTagSpeichern(t){ LS.set('vt_hoerTag', t); }

/* ⭐⭐ EIN Weg zum Tagesziel, nicht zwei (08.09.2026)

   Elias: „wie wäre es wenn ich mein tagesziel beim hören und gemischte sätze
   (13 aufgaben) beendet habe das danach auch irgendwie konfetti kommt."

   Es GAB das Konfetti schon — 'hoer-tagesziel' steht seit v156 in js/feier.js.
   Nur kam es beim Laufen nie an: `vt_hoerTag.gesamt` waechst an ZWEI Stellen,
   beim Antworten und im Geh-Modus (gehSchleife), und die Feier hing nur an
   der ersten.

   ⛔ Und schlimmer als „einmal verpasst": die Schwelle war danach VERBRANNT.
   Die alte Bedingung fragte den UEBERGANG (`vorher < ziel && gesamt >= ziel`).
   Hatte der Geh-Modus `gesamt` schon ueber das Ziel geschoben, traf sie beim
   naechsten echten Antworten nicht mehr zu — der ganze Tag blieb ohne Feier,
   ohne dass irgendwo etwas meldet. [[ausfall_ist_unsichtbar_gebaut]]

   Deshalb fragt sie jetzt den ZUSTAND statt den Uebergang, steht an EINER
   Stelle und wird von jedem Weg aufgerufen. Dass daraus trotzdem genau eine
   Feier je Tag wird, macht der `einmalig`-Riegel in js/feier.js — die
   Buchfuehrung bleibt dort, wo sie ohnehin schon lag.
   [[endpunkt_der_zuerst_steht]] */
function hoerZielPruefen(){
  const t = hoerTag();
  if (t.gesamt < hoerTagesziel()) return;
  /* ⛔ Im Geh-Modus sieht niemand hin — er laeuft, das Handy steckt in der
     Tasche. Konfetti dort abzufeuern hiesse, den Anlass zu verbrennen, denn
     `einmalig` laesst ihn heute kein zweites Mal zu. Also vormerken und
     nachholen, sobald er wieder auf den Bildschirm schaut: beim Ausschalten
     des Geh-Modus oder beim naechsten Betreten des Hoermodus. Die ANSAGE
     uebernimmt gehSchleife(), die einzige Stelle, die sprechen kann. */
  if (typeof GEH === 'object' && GEH && GEH.an){ HOER.zielOffen = true; return; }
  /* ⛔⛔ UND: nur feiern, wenn er auch hinsieht (09.09.2026).
     Elias: „habe eben 5 wörter angehört und konfeti kam erst bei startseite,
     das soll aber doch kommen beim hörmodus".

     ⭐ Die Kette, nachgelesen statt geraten: Er hört im Geh-Modus, das Ziel
     fällt → oben wird vorgemerkt. Dann drückt er zurück. `zeigeBildschirm()`
     wechselt ZUERST den Bildschirm und schaltet ERST DANACH den Geh-Modus ab
     (js/navigation.js) — `gehModusSetzen(false)` holt die Feier nach, und die
     landet auf der Startseite. Der Aufschub war richtig, nur sein Endpunkt
     lag falsch. [[endpunkt_der_zuerst_steht]]

     ⭐ Diese eine Bedingung deckt ALLE Wege ab, nicht nur den Rückweg: auch
     der Pause-Knopf auf dem Sperrbildschirm ruft gehModusSetzen(false), und
     zwar während das Handy in der Tasche steckt. Konfetti dort verbrennt den
     `einmalig`-Riegel für den ganzen Tag.
     [[bedingung_wird_durch_die_handlung_ungueltig]]

     ⚠️ Verloren geht nichts: `openHoeren()` ruft hoerZielPruefen() bei jedem
     Betreten erneut, und der Riegel liegt in localStorage — die Feier wartet
     also auch über einen Neustart hinweg. */
  const sichtbar = document.visibilityState !== 'hidden'
    && !!document.getElementById('screen-hoeren')
    && document.getElementById('screen-hoeren').classList.contains('active');
  if (!sichtbar){ HOER.zielOffen = true; return; }
  HOER.zielOffen = false;
  if (typeof feiere === 'function') feiere('hoer-tagesziel', { zahl: t.gesamt, richtig: t.richtig });
  /* ⭐ Und danach: war das der dritte von drei? Ausserhalb des `einmalig`-
     Riegels oben, weil der Tag auch komplett werden kann, NACHDEM das
     Hoerziel laengst gefeiert wurde. */
  if (typeof tagKomplettPruefen === 'function') tagKomplettPruefen();
}

/* Die Standzeile fuehrt das Tagesziel mit - vorher stand dort nur "x von y
   richtig", also die Trefferquote der laufenden Sitzung. Die sagt nichts
   darueber, wie weit man ist. */
function hoerStandSchreiben(){
  const t = hoerTag();
  const ziel = hoerTagesziel();
  /* ⭐⭐ SEIT DEM 15.09.2026 STEHT HIER DASSELBE WIE BEI DEN KARTEIKARTEN —
     ein Balken, eine Zahl, sonst nichts. Elias mit Bild der Kopfzeile:

         „mach es hier einfach genau so wie bei den karteikarten. ohne richtig
          oder falsch einfach nur balken mit 1/10 und dann geht es hoch normal
          wie bei krateikarten"

     Davor standen dort DREI Dinge für eine Aussage: „1 von 1 richtig" links,
     ein Balken darunter und rechts ein Ring mit derselben Zahl.

     ⛔ Und „richtig" war dabei die falsche Aussage. Beim Üben will er wissen,
     WIE WEIT er ist, nicht WIE GUT — eine Quote, die nach der ersten falschen
     Antwort auf 0 % fällt, bremst genau den, der gerade weitermachen sollte.
     Deshalb ist es keine Verschiebung an eine ruhigere Stelle, sondern eine
     andere Größe: Fortschritt statt Leistung. [[adhs_enkodieren_ist_die_luecke]]

     ⚠️ DIE TREFFERQUOTE IST NICHT WEG, NUR NICHT MEHR HIER. `t.richtig` und
     `t.beantwortet` werden unverändert weitergeschrieben; sie stehen in der
     Statistik unter „Trefferquote in dieser App" und in `vt_hoerTag`. Wer die
     Felder für tot hält und aufräumt, löscht seinen Verlauf.

     ⚠️ Die Unterscheidung `beantwortet` ≠ `gesamt` (Geh-Modus, 08.09.2026:
     dort wächst `gesamt`, ohne dass jemand antwortet) gilt weiter und steckt
     in `hoerAntwort()`. Die Leiste hier zeigt bewusst `gesamt` — das Tagesziel
     zählt auch die Wörter, die im Gehen gelaufen sind.

     ⛔ Ebenfalls weg: der Ring. Elias am selben Abend zum Lernmodus, und es
     gilt hier genauso: „hier sind ring und balken, ring soll raus."
     Seine frühere Zustimmung zu Ring UND Balken („ich glaube das ist überall
     so aber das ist auch denke ich okay so", 15.09., 00:xx) ist damit
     überholt — sie war ein „okay", kein Wunsch. */
  rundenLeiste('hoerBalken', 'hoerCount', t.gesamt, ziel);
}

/* Nur Vokabeln mit brauchbarer deutscher Bedeutung - ohne die gaebe es keine
   Antwortmoeglichkeiten. */
function hoerbareVokabeln(){
  /* ⚠️ `bekannteVokabeln()` und nicht `buchVokabeln()` — seit dem 17.08.2026.
     Elias: "sind beim hörmodus wirklich mit allen wörtern die ich aktuell
     lerne? es wäre wichtig das er alle hat aber auch immer mehr unlockt mit den
     kapiteln die ich dann auch kann. halt nur das was ich bereits weiß."

     Gemessen war der Vorrat **311** Wörter, davon **140 ausserhalb seines
     Lernbestands** — allein Kapitel 24 steuerte 67 bei, Kapitel 12–23 weitere.
     Der Modus fragte also Wörter ab, die er nie gesehen hat, und zwar sowohl
     als Frage wie als Ablenker. Beim Hören ist das schlimmer als beim Lesen:
     man kann nicht einmal raten, wenn man das Wort nie gehört hat.

     `bekannteVokabeln()` (js/kern.js) ist genau die gesuchte Menge und waechst
     von selbst mit: freigeschaltete Kapitel des jeweiligen Buchs + eigene
     Wörter + der handverlesene Lernbestand aus vocab-data.js. */
  /* ⛔⛔ UND NUR, WAS ER KENNT ODER SCHON GESEHEN HAT (20.10.2026). Elias, mit einem Bild der
     Hörfrage „schmerzhaft" (alīm, „Koran häufigste"): „die vokabel hab ich noch nie gesehen. du
     sollst sichergehen, dass ich wirklich nur die vokabeln dran genommen werden auch an plurals die
     ich bereits kenne oder zumindest mal gesehen habe. beim hören sind einige diesbezüglich falsch".
     Gemessen mit seinem Stand (20.10.2026, 05:15): 615 Wörter im Hörvorrat, 351 davon nie auf
     einer Lernkarte bewertet und in Box 1 — 212 aus „Koran häufigste", 69 Mehrzahlkarten, 50 aus
     Bayna Yadayk 1, 18 aus Madina 1, je eins aus Madina 2 und Bayna Yadayk 2. Was „gesehen" heißt,
     sagt schonGesehen() in js/kern.js. Es gilt für Fragen UND Ablenker, wie die Grenze vom 17.08.
     oben, und damit auch für den Geh-Modus (er fragt dieselbe Funktion). */
  /* ⛔⛔ UND NIE EIN WORT AUS BOX 7 (26.10.2026). Elias: „im hörmodus sollen grundsätzlich keine
     wörter auftauchen die ich in der 7ten box habe". Darum steht es in `brauchbar`: das gilt für
     alles, was in den Vorrat kommt — die Kapitel-Wörter hier und die Vereinigung weiter unten —,
     also für Fragen UND Ablenker und damit auch für den Geh-Modus und hoerFrageFortsetzbar()
     (alle fragen diese Funktion). Und die Kapitel-Einengung zählt so nur Wörter, die wirklich
     drankommen dürfen; sonst hielte sie eine Auswahl aus lauter Box-7-Wörtern für groß genug, und
     am Ende blieben zu wenige für alle Antworten. Es ist die Ausnahme zu seinem Satz vom 23.09.
     unten („alle vokabeln die abgefragt werden soll er haben"): die Kartei fragt Box 7 weiter ab,
     der Hörmodus nicht. Box 7 ist heute die letzte (HOECHSTE_BOX in js/kern.js, gemessen
     26.10.2026). Meine Lesart, nicht seine: `>=` statt `===`, damit eine spätere achte Box nicht
     wieder hereinrutscht, und es zählt die Box der Karte selbst (eine Mehrzahlkarte hat ihre
     eigene). Gemessen mit seinem Stand (KV, 26.10.2026, 17:15): vorher 10 von 271 Hörwörtern in
     Box 7, in 400 Hörfragen 15-mal gefragt und 62-mal als Antwort angeboten; danach 0 von 261.
     Bewacht von werkzeuge/pruefe-hoer-auswahl.mjs. */
  const HOER_OHNE_AB_BOX = 7;
  /* ⛔ UND NIE EIN WORT, DAS GERADE „NACH HINTEN“ LIEGT (08.12.2026). Seit „Nach hinten“ die Box nicht mehr
     auf 7 hebt, fiel so ein Wort nicht mehr von selbst aus dem Hören. Gefragt (in der Russisch-Sitzung)
     „Soll ein Wort, das du nach hinten legst, auch beim Hören wegbleiben?“ — Elias: „ja“; dazu sein
     „die hinten boxen müssen bei beiden vokabeltrainern verbessert werden“. Bis zum Tag hintenBis
     (istNachHinten() in js/kern.js), danach gilt wieder nur die Box-7-Grenze. Der Name bleibt, damit
     alle Aufrufer gleich bleiben. Gleich gebaut wie im Russisch-Trainer. */
  const nichtInBox7 = w => { const p = PROGRESS[w.id];
    if (typeof istNachHinten === 'function' && istNachHinten(w.id)) return false;
    return !(p && (Number(p.box) || 1) >= HOER_OHNE_AB_BOX); };
  const brauchbar = w => w.ar && w.de && String(w.de).trim().length > 1 && schonGesehen(w) && nichtInBox7(w);
  let pool = bekannteVokabeln().filter(brauchbar);
  /* Die Kapitelauswahl von der Startseite gilt auch hier - sonst uebt man das
     halbe Buch, obwohl oben "Kapitel 3" eingestellt ist. Nur wenn dabei zu
     wenig uebrig bleibt, um alle Antworten zu bilden, wird sie ignoriert;
     eine leere Karte waere unbrauchbarer als ein Ablenker aus Kapitel 4. */
  /* ⚠️ Seit dem 11.08.2026 je Buch: ein Wort zaehlt, wenn SEIN Buch keine
     Kapitel eingeengt hat oder sein Kapitel darin steht. Eine gemeinsame Liste
     waere hier falsch - Kapitel 3 aus Madina 1 wuerde sonst Kapitel 3 aus
     Bayna Yadayk freischalten. */
  if (typeof irgendwoEingeengt === 'function' && irgendwoEingeengt()){
    const eng = pool.filter(w => {
      if (w.chapter === 'personal') return true;
      if (w.book === 'grammar')     return true;   /* Fachbegriffe: kein Lehrwerk. ⛔ `book`, nicht `chapter` — seit dem 20.08.2026 sind sie chapter 'personal'. */
      const sel = kapitelAuswahl(w.book);
      return !sel.length || sel.indexOf(w.chapter) >= 0;
    });
    if (eng.length >= HOER_ANTWORTEN) pool = eng;
  }
  /* ⭐⭐ JEDE VOKABEL, DIE DIE KARTEI ABFRAGT, IST AUCH HIER (23.09.2026).

     Elias auf meine Frage „Soll er sie mitnehmen?" (die einzeln
     freigeschalteten Wörter): „ja, alle vokabeln die abgefragt werden soll er
     haben".

     Die Kapitelauswahl darüber warf alles weg, was nicht 'personal', nicht
     'grammar' und nicht im gewählten Kapitel steht — also auch jedes EINZELN
     FREIGESCHALTETE Wort aus einem späteren Kapitel. Die Kartei nimmt genau
     diese Wörter seit dem 07.09.2026 „wie eigene" mit (passtZurAuswahl() →
     wieEigene in js/kern.js). Gemessen mit seinem Stand vom 23.09., 20:36:
     die Kartei fragt 318 Wörter ab, hier standen 285 — 34 Kartei-Wörter
     fehlten, darunter Akkusativ, Genitiv und Nominativ aus Kapitel 24.

     ⛔ Eine VEREINIGUNG, keine Ersetzung: was vorher hier war, bleibt. Er hat
     gesagt, was dazukommen soll, nicht was wegfallen soll. Deshalb fragt die
     Zeile dieselbe Funktion wie die Kartei, statt ihre Bedingungen hier
     nachzubauen — eine Kopie liefe beim nächsten Umbau der Kartei still
     auseinander. [[zwei_stellen_eine_entscheidung]]
     ⚠️ Über VOCAB_DATA, nicht bekannteVokabeln(): die Kartei zieht aus
     VOCAB_DATA (dueWords), und ein einzeln freigeschaltetes Wort
     aus einem nicht gewählten Buch steht nicht in bekannteVokabeln().
     Ein Wort ohne deutsche Bedeutung bleibt draußen (meine Begründung, nicht
     seine: ohne Bedeutung gibt es keine Antwort zum Antippen). */
  if (typeof passtZurAuswahl === 'function'){
    const da = new Set(pool.map(w => String(w.id)));
    for (const w of VOCAB_DATA)
      if (!da.has(String(w.id)) && brauchbar(w) && passtZurAuswahl(w)) pool.push(w);
  }
  return pool;
}

/* ===== AEHNLICHE ABLENKER — Anfang =====
   ⛔ Diese Markierung und die am Ende NICHT entfernen: werkzeuge/pruefe-hoerablenker.mjs
   schneidet genau diesen Block heraus und misst ihn an den echten Vokabeln.

   Elias am 11.09.2026, unterwegs in einer Claude-Sitzung im Web: „Also beim
   Hörverstehen sollen 5 Auswahl Möglichkeiten sein und es soll schwerer
   gemacht werden und zwar in den man ähnliche Wörter die die sich entweder
   ähnlich anhören oder ähnlich geschrieben werden beim vokabeltrainer"

   ⭐ ZWEI BILDER JE WORT — beide ohne Ḥarakāt, ohne Artikel und ohne ة am Ende:
   - LAUTBILD: was ein deutsches Ohr leicht verwechselt, faellt zusammen —
     die s-Laute, die z-Laute, t/ṭ, d/ḍ, k/q, h/ḥ, Hamza/ʿAin, ḫ/ġ.
   - SCHRIFTBILD: was sich nur durch Punkte unterscheidet, faellt zusammen —
     am Wortende aber NICHT ن und ي, die dort eine eigene Form haben (sonst
     gaelte „jetzt" als Schriftzwilling von „Vater").
   Aehnlichkeit = 1 − Editierabstand / Laenge, der hoehere der beiden Werte.

   ⚠️ Die Vokale zaehlen bewusst NICHT mit: „Mann" und „Bein" (رجل) sind
   genau das Paar, das man hoerend auseinanderhalten soll.

   ⛔ NIE ALS ABLENKER: dasselbe Wort mit Artikel oder anderer Endung („Tag" /
   „heute", „Name" / „Nomen") und eine gleiche Bedeutung („groß (lang)" /
   „groß") — sonst stehen zwei richtige Antworten auf der Karte. Die alte
   Auswahl verglich nur den ganzen deutschen Text; gemessen vor dem Umbau
   (Lernbestand, 171 Woerter, je Wort 20 Karten, drei Laeufe) setzte sie 10,
   13 und 19 Mal zwei gleichwertige Antworten nebeneinander.
   ⚠️ Zusaetze in Klammern trennen dagegen: „du (m.)" und „du (w.)" sind zwei
   verschiedene Antworten und ein gutes Hoerpaar.

   ⭐⭐ NOCH SCHWERER — Elias am 11.09.2026, 20:38:46, am PC:
     „und das hörverstehen muss noch schwieriger gemacht werden. wie gesagt
      nimmt wörter in eine abfrage die entweder ähnlich geschrieben werden oder
      die selbe wortwuzel haben oder ähnlich sind wie zb mund und nase oder sonst
      was. ich glaube da kann man sich bei kategorien bei wortfelder etwas
      inspririeren lassen … weil sehr oft kann ich einfach per ausschluss
      kriterium das richtig machen"
   Gemessen VOR dem Umbau (vocab-data.js, 171 Woerter × 10 Karten): bei 52,4 %
   der Karten, fuer die es Woerter aus demselben Wortfeld gab, stand KEINES
   davon auf der Karte — die richtige Antwort war das einzige Thema, also per
   Ausschluss zu finden. Ein Wort derselben Wurzel kam bei 66,8 % der moeglichen
   Karten mit. Deshalb zwei weitere Arten von Aehnlichkeit mit festem Platz:
   - WURZEL: gleiche Wurzel (`root`), z. B. مَكْتَبٌ zu كِتَابٌ;
   - WORTFELD: gemeinsames Bedeutungsfeld aus wortfelder-data.js (Koerperteile:
     „Mund" zu „Nase") — nur die Bedeutungsfelder, nicht die Wortart-Felder,
     sonst waere jedes Nomen jedem Nomen „aehnlich". */

/* Ḥarakāt, Tanwīn, Šadda, Sukūn, Quranzeichen und Tatwīl — dieselben Bereiche
   wie SUCH_ZEICHEN in js/kategorien.js, dazu U+0640. ⛔ Als \u-Folgen, nie als
   sichtbare Zeichen: eine kopierte Klasse sieht gleich aus und trifft anderes. */
const HOER_TASCHKIL = /[ؐ-ًؚ-ٰٟۖ-ࣰۭ-ࣳـ]/g;

/* Je Gruppe steht der erste Buchstabe fuer alle. ⛔ Nur Codepunkte aus dem
   arabischen Grundblock U+0621–U+064A und U+0671 — ein persisches ی oder ک
   saehe gleich aus und traefe kein einziges Wort; der Pruefer eicht jede
   Gruppe an Buchstaben aus echten Vokabeln. */
const HOER_LAUTGRUPPEN = [
  'سصث',                          /* s-Laute:  sīn ṣād ṯāʾ */
  'زذظ',                          /* z-Laute:  zāy ḏāl ẓāʾ */
  'تطة',                          /* t-Laute:  tāʾ ṭāʾ tāʾ marbūṭa */
  'دض',                                /* dāl ḍād */
  'كق',                                /* kāf qāf */
  'هح',                                /* hāʾ ḥāʾ */
  'ءأإآؤئع',  /* Hamza in allen Formen, ʿAin */
  'خغ',                                /* ḫāʾ ġain */
  'يى',                                /* yāʾ, alif maqṣūra */
];
const HOER_SCHRIFTGRUPPEN = [
  'بتثنيىئ',  /* der Zahn: bāʾ tāʾ ṯāʾ nūn yāʾ */
  'جحخ',                          /* ǧīm ḥāʾ ḫāʾ */
  'دذ',                                /* dāl ḏāl */
  'رز',                                /* rāʾ zāy */
  'سش',                                /* sīn šīn */
  'صض',                                /* ṣād ḍād */
  'طظ',                                /* ṭāʾ ẓāʾ */
  'عغ',                                /* ʿain ġain */
  'فق',                                /* fāʾ qāf */
  'هة',                                /* hāʾ tāʾ marbūṭa */
  'اأإآٱ',              /* Alif in allen Formen */
  'وؤ',                                /* wāw */
];
function hoerKarte(gruppen){
  const karte = {};
  for (const g of gruppen) for (const z of g) karte[z] = g[0];
  return karte;
}
const HOER_LAUTKARTE = hoerKarte(HOER_LAUTGRUPPEN);
const HOER_SCHRIFTKARTE = hoerKarte(HOER_SCHRIFTGRUPPEN);

/* ⭐ Die Schwelle, gemessen am 11.09.2026 an seinen Woertern: 0,65 heisst bei
   drei bis vier Buchstaben hoechstens ein Unterschied, ab sechs hoechstens
   zwei. Das Band darunter (0,5 bis 0,6) war beim Durchsehen ueberwiegend
   Zufall — „Student" / „Hund", „alt" / „Stadt". */
const HOER_AEHNLICH = 0.65;
/* Aus wie vielen der naechstbesten gemischt wird — damit eine Karte nicht
   jedes Mal gleich aussieht und man sie am Ende wiedererkennt statt hinhoert. */
const HOER_BAND = 6;

/* Grundbuchstaben ohne Vokalzeichen; der Artikel ال faellt weg, weil er sonst
   jedes bestimmte Wort jedem anderen aehnlich machte. */
function hoerGeruest(text){
  let s = String(text || '').normalize('NFC')
    .replace(HOER_TASCHKIL, '')
    .replace(/[^ء-يٱ]/g, '');
  if (/^[اٱ]ل/.test(s) && s.length >= 4) s = s.slice(2);
  return s;
}

/* Das Wort ohne Artikel und ohne Endung, MIT seinen Vokalen — daran erkennt
   man dasselbe Wort in zwei Eintraegen („Tag" / „heute"), ohne die
   verschiedenen Woerter „Mann" / „Bein" zusammenzuwerfen. */
function hoerWortkern(text){
  let s = String(text || '').normalize('NFC').replace(/ـ/g, '').replace(/\s+/g, ' ').trim()
    .replace(/[آأإٱ]/g, 'ا');
  const artikel = s.match(/^الْ?/);
  if (artikel && s.length > artikel[0].length + 1){
    /* ⚠️ Beim Sonnenbuchstaben traegt der erste Buchstabe danach eine Šadda,
       die das Wort ohne Artikel nicht hat. */
    s = s.slice(artikel[0].length).replace(/^([^ً-ْ])([ً-ِْ]*)ّ/, '$1$2');
  }
  /* Endung weg; eine Šadda am letzten Buchstaben gehoert zum Wort und bleibt. */
  return s.replace(/[ً-ْ]+$/, m => (m.includes('ّ') ? 'ّ' : ''));
}

/* Die Bedeutungen einzeln, je mit ihrem Klammerzusatz. */
function hoerBedeutungen(w){
  return [w.de, w.deNeben].filter(Boolean).join('/')
    .toLowerCase()
    .split(/[\/;,]/)
    .map(t => ({
      kern: t.replace(/\([^)]*\)/g, ' ')
        .replace(/[.!?„“”"']/g, '')
        .replace(/^\s*(der|die|das|ein|eine|einen|to|a|an|the)\s+/, '')
        .replace(/\s+/g, ' ').trim(),
      zusatz: (t.match(/\([^)]*\)/g) || []).join(' ').replace(/[()]/g, '').replace(/\s+/g, ' ').trim(),
    }))
    .filter(b => b.kern);
}

/* ⚠️ Zwischengespeichert je Wortobjekt — jede Frage vergleicht das gefragte
   Wort mit dem ganzen Vorrat. Die vier Texte werden mitgemerkt und bei jedem
   Zugriff verglichen, damit ein bearbeitetes eigenes Wort nicht mit seiner
   alten Fassung weiterlaeuft. */
/* Die Wurzel als reine Buchstabenfolge: im Bestand steht sie mal „ك ت ب",
   mal ohne Leerzeichen; Hamza-Formen fallen zusammen (أ م م / ء م م). */
function hoerWurzel(w){
  const r = String((w && w.root) || '').normalize('NFC').replace(HOER_TASCHKIL, '')
    .replace(/[^ء-يٱ]/g, '').replace(/[أإآٱؤئ]/g, 'ء').replace(/ى/g, 'ي');
  return r.length >= 2 ? r : '';
}

/* Die Bedeutungsfelder eines Wortes — dieselbe Zuordnung wie im Reiter
   „Wortfelder" (passtInsFeld() in js/kern.js), aber ohne die Wortart-Felder. */
function hoerFelder(w){
  if (typeof WORTFELDER === 'undefined' || typeof passtInsFeld !== 'function') return [];
  return WORTFELDER.filter(f => !f.wortart && passtInsFeld(w, f)).map(f => f.name);
}

const HOER_MERKMALE = new WeakMap();
function hoerMerkmale(w){
  const alt = HOER_MERKMALE.get(w);
  if (alt && alt.ar === w.ar && alt.sg === w.sg && alt.de === w.de && alt.deNeben === w.deNeben
      && alt.type === w.type && alt.root === w.root) return alt;
  const text = sprechText(w);
  const voll = hoerGeruest(text);
  const g = voll.replace(/ة$/, '');
  let laut = Array.from(g, z => HOER_LAUTKARTE[z] || z).join('');
  /* Ein Alif am Wortanfang wird mit einem Stimmeinsatz gesprochen — fuer das
     Ohr dasselbe wie ein Hamza. */
  if (laut[0] === 'ا' || laut[0] === 'ٱ') laut = 'ء' + laut.slice(1);
  const letzter = g.length - 1;
  const schrift = Array.from(g, (z, i) => {
    if (i === letzter && z === 'ن') return 'ن';
    if (i === letzter && (z === 'ي' || z === 'ى' || z === 'ئ')) return 'ى';
    return HOER_SCHRIFTKARTE[z] || z;
  }).join('');
  const neu = { ar: w.ar, sg: w.sg, de: w.de, deNeben: w.deNeben, type: w.type, root: w.root, laut, schrift, laenge: voll.length,
    kern: hoerWortkern(text), bedeutungen: hoerBedeutungen(w), wurzel: hoerWurzel(w), felder: hoerFelder(w) };
  HOER_MERKMALE.set(w, neu);
  return neu;
}

/* Editierabstand mit zwei wiederverwendeten Zeilen — er laeuft je Frage einmal
   gegen jedes Wort des Vorrats, neue Arrays je Aufruf waeren reiner Muell. */
let HOER_ZEILE_VORHER = new Int32Array(64), HOER_ZEILE_JETZT = new Int32Array(64);
function hoerAbstand(a, b){
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (b.length + 1 > HOER_ZEILE_VORHER.length){
    HOER_ZEILE_VORHER = new Int32Array(b.length + 1);
    HOER_ZEILE_JETZT = new Int32Array(b.length + 1);
  }
  let vorher = HOER_ZEILE_VORHER, jetzt = HOER_ZEILE_JETZT;
  for (let j = 0; j <= b.length; j++) vorher[j] = j;
  for (let i = 1; i <= a.length; i++){
    jetzt[0] = i;
    for (let j = 1; j <= b.length; j++){
      jetzt[j] = Math.min(vorher[j] + 1, jetzt[j - 1] + 1,
        vorher[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    [vorher, jetzt] = [jetzt, vorher];
  }
  return vorher[b.length];
}
function hoerMass(a, b){
  const n = Math.max(a.length, b.length);
  return n ? 1 - hoerAbstand(a, b) / n : 0;
}

function hoerAehnlichkeit(ziel, w){
  const a = hoerMerkmale(ziel), b = hoerMerkmale(w);
  const laut = hoerMass(a.laut, b.laut);
  const schrift = hoerMass(a.schrift, b.schrift);
  const wert = Math.max(laut, schrift);
  /* ⚠️ Unter drei Buchstaben nur bei vollem Gleichklang: bei zwei Buchstaben
     waere sonst jedes Wort aehnlich, das einen davon teilt. */
  const kurz = Math.min(a.laenge, b.laenge) < 3;
  return { wert, laut, schrift, aehnlich: wert >= HOER_AEHNLICH && (!kurz || wert === 1) };
}

function hoerGleicheBedeutung(a, b){
  const liste = hoerMerkmale(b).bedeutungen;
  for (const x of hoerMerkmale(a).bedeutungen) for (const y of liste){
    if (x.kern !== y.kern) continue;
    if (!x.zusatz || !y.zusatz || x.zusatz === y.zusatz) return true;
  }
  return false;
}

/* Zwillinge aus QUIZ_NAH in js/quiz.js („Haus“ und „Wohnung“), auch für ihre Mehrzahl-, Zweizahl- und Gegenwartskarten (24.12.2026). */
function hoerInListe(a, b){
  if (typeof QUIZ_NAH === 'undefined') return false;
  const k = w => String(w.id).split('#')[0], x = k(a), y = k(b);
  return x !== y && QUIZ_NAH.some(g => g.includes(x) && g.includes(y));
}

function hoerTaugtAlsAblenker(ziel, w){
  return w.id !== ziel.id
    && hoerMerkmale(w).kern !== hoerMerkmale(ziel).kern
    && !hoerGleicheBedeutung(ziel, w)
    && !hoerInListe(ziel, w);
}

/* Wie viele Plaetze aus demselben Wortfeld kommen: EINER immer, ein ZWEITER
   nur, wenn es kein Hoerpaar oder kein Wort derselben Wurzel gab.
   ⭐ Gemessen am 11.09.2026 (171 Woerter × 10 Karten): mit zwei festen
   Plaetzen fiel das Hoeren zurueck — nur noch Ø 0,68 Ablenker ueber der
   Klang-/Schriftschwelle statt 1,02 —, mit einem festen Platz Ø 0,90, und das
   Thema verriet die Antwort in beiden Faellen auf 0,0 % der Karten. Der
   zweite Platz springt deshalb nur ein, wo er keinem Hoerpaar den Platz nimmt
   — so bekommt „Mund" (kein Hoerpaar) im Mittel 2,0 Koerperteile. */
const HOER_FELD_PLAETZE = 1;
const HOER_FELD_PLAETZE_HOECHSTENS = 2;

function waehleAblenker(ziel, pool, anzahl){
  const zm = hoerMerkmale(ziel);
  /* Gemischt VOR dem Sortieren: die Sortierung ist stabil, Gleichstaende
     bleiben also zufaellig verteilt. Bei gleichem Wert zuerst das Hoerpaar. */
  const kandidaten = shuffle(pool.filter(w => hoerTaugtAlsAblenker(ziel, w)))
    .map(w => {
      const m = hoerMerkmale(w);
      return { w, ...hoerAehnlichkeit(ziel, w),
        wurzel: !!zm.wurzel && m.wurzel === zm.wurzel,
        feld: zm.felder.some(f => m.felder.includes(f)),
        typ: !!ziel.type && w.type === ziel.type };
    })
    .sort((a, b) => (b.wert - a.wert) || (b.laut - a.laut));
  const raus = [];
  const nimm = x => {
    if (raus.length >= anzahl || raus.includes(x.w)) return false;
    /* Auch untereinander keine zwei gleichwertigen Antworten. */
    if (raus.some(r => !hoerTaugtAlsAblenker(r, x.w))) return false;
    raus.push(x.w);
    return true;
  };

  /* 1. Der aehnlichste kommt immer mit — genau dieses Paar soll er
     auseinanderhalten lernen. */
  const aehnlich = kandidaten.filter(x => x.aehnlich);
  if (aehnlich.length) nimm(aehnlich[0]);
  /* 2. Ein Wort DERSELBEN WURZEL, wenn es eines gibt — zufaellig gewaehlt.
     Es teilt Buchstaben UND Bedeutungsnaehe: „Buch" neben „Bibliothek". */
  for (const x of shuffle(kandidaten.filter(x => x.wurzel))) if (nimm(x)) break;
  /* 3. Aus DEMSELBEN WORTFELD, gleiche Wortart zuerst — damit das Thema die
     richtige Antwort nicht verraet („Mund" unter lauter Nicht-Koerperteilen).
     Was Schritt 1 oder 2 schon aus dem Feld gebracht haben, zaehlt mit. */
  const imFeld = w => zm.felder.some(f => hoerMerkmale(w).felder.includes(f));
  /* ⚠️ Erster Versuch: der zweite Platz auch dann, wenn es kein Wort derselben
     Wurzel gab. Das trifft auf fast jedes Wort zu (nur 190 von 1710 Karten
     haben ueberhaupt einen Wurzelpartner) — gemessen fiel das Hoeren wieder auf
     Ø 0,69. Nur ein fehlendes HOERPAAR gibt den Platz frei. */
  const feldPlaetze = Math.min(HOER_FELD_PLAETZE_HOECHSTENS, HOER_FELD_PLAETZE + (aehnlich.length ? 0 : 1));
  let feld = raus.filter(imFeld).length;
  for (const x of [...shuffle(kandidaten.filter(x => x.feld && x.typ)), ...shuffle(kandidaten.filter(x => x.feld && !x.typ))]){
    if (feld >= feldPlaetze || raus.length >= anzahl) break;
    if (nimm(x)) feld++;
  }
  /* 4. Dazu weitere Hoerpaare aus den naechstbesten, gemischt. Ein Platz
     bleibt frei: waeren alle vier Ablenker fest, saehe die Karte zu diesem
     Wort jedes Mal gleich aus. */
  for (const x of shuffle(aehnlich.slice(1, 1 + HOER_BAND))){
    if (raus.length >= Math.max(1, anzahl - 1)) break;
    nimm(x);
  }
  /* 5. Der Rest — erst gleiche Wortart im Kapitel, dann gleiche Wortart, dann
     das Kapitel, dann alles; innerhalb jeder Stufe die aehnlicheren zuerst.
     Gezogen wird aus einem Fenster, das immer etwas groesser ist als noetig:
     sonst liefert ein Kapitel mit genau vier passenden Woertern jedes Mal
     dieselben vier (gemessen vor v469: 8 von 171 Woertern mit immer gleichem
     Satz, danach 0). */
  const stufen = [
    x => x.typ && x.w.chapter === ziel.chapter,
    x => x.typ,
    x => x.w.chapter === ziel.chapter,
    () => true,
  ];
  const rest = [];
  const eingereiht = new Set();
  for (const passt of stufen) for (const x of kandidaten){
    if (passt(x) && !eingereiht.has(x)){ eingereiht.add(x); rest.push(x); }
  }
  while (raus.length < anzahl && rest.length){
    const fenster = Math.min(rest.length, Math.max(HOER_BAND, anzahl - raus.length + 2));
    const [x] = rest.splice(Math.floor(Math.random() * fenster), 1);
    nimm(x);
  }
  return raus;
}
/* ===== AEHNLICHE ABLENKER — Ende ===== */

/* ===== HOERSAETZE (08.11.2026) =====

   Elias: „der Hörmodus soll jetzt auch kleinere einfache sätze machen die vorallem im alltag
   gebrauchbar sind". Auf meine Rueckfragen: „Nur bekannte Wörter" und „ich finde es sollte jedes
   zweiter mal sätze sein". Und dazu: „ich würde gerne primär alltagssätze haben … aber auch
   allgemeine sätze sind okay damit ich einfach mein hörverständnis verbessere".

   ⛔ JEDE ZWEITE FRAGE: Wort, Satz, Wort, Satz … — gezaehlt in HOER_ZUG, nur im Arbeitsspeicher.
   Gibt es (noch) zu wenige Saetze fuer alle Antworten, kommt an der Stelle ein Wort; eine Frage
   mit weniger als fuenf Antworten waere leichter als die anderen.
   ⛔ NUR BEKANNTE WOERTER: ein Satz kommt nur, wenn JEDE Kennung in seinem `w` im Hoervorrat
   liegt (hoerbareVokabeln(): gesehen, nicht Box 7, nicht ganz hinten, Kapitelauswahl). Dieselbe
   Grenze gilt fuer die Ablenker. Dass `w` vollstaendig ist, prueft werkzeuge/pruefe-hoersaetze.mjs.
   ⚠️ MEINE Lesart: der Geh-Modus wechselt genauso ab, denn er ist Teil des Hoermodus.
   ⚠️ Ein Satz hat keine Karteikarte: er zaehlt fuers Tagesziel und die Tagesquote, aber nicht
   in der Quote je Wort, und „Kenne ich schon" gibt es fuer ihn nicht. */
let HOER_ZUG = 0;

/* ⭐ KEINE KARTE ZWEIMAL IN EINEM LAUF (19.12.2026, aus der Russisch-App). Elias dort, mit einem Bild bei 8/10:
   „Ich hatte das jetzt zweimal in diesem Lauf, das soll so nicht sein.“ Am 19.12.2026 für alle: „fix das auch bei
   allen apps“. Vorher wurde jede Frage neu aus allen Wörtern gezogen: 32 von 150 Läufen zu zehn Fragen mit einer
   Doppelten. Jetzt kommt heute Gefragtes erst wieder, wenn alles andere dran war, und auch dann nie etwas aus den
   letzten Fragen eines Laufs (Tagesziel).
   Verglichen wird der arabische Text mit Vokalzeichen, nicht die Kennung: dasselbe Wort steht in mehreren Büchern.
   ⛔ Die Liste hat einen eigenen Schlüssel und steht bewusst nicht im Abgleich (anders als in Russisch): sie ändert
   sich bei jeder Frage, und jede Änderung an vt_hoerTag wäre ein Schreibvorgang auf dem Server mehr.
   Bewacht von werkzeuge/pruefe-hoer-doppelt.mjs. */
const HOER_GEFRAGT = 'vt_hoerGefragt';
function hoerTextSchluessel(w){
  return String((w && w.ar) || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}
function hoerGefragt(){
  const g = LS.get(HOER_GEFRAGT, null);
  return (g && g.tag === todayStr(0) && Array.isArray(g.liste)) ? g.liste : [];
}
function hoerFrisch(liste){
  const war = hoerGefragt();
  const ohne = weg => { const s = new Set(weg); return liste.filter(w => !s.has(hoerTextSchluessel(w))); };
  const heuteNeu = ohne(war);
  return heuteNeu.length ? heuteNeu : ohne(war.slice(-Math.max(1, hoerTagesziel() - 1)));
}
/* Zieht die nächste Karte für beide Wege, Antippen und Geh-Modus: jedes zweite Mal einen Satz (ab `mindestens`
   Sätzen im Vorrat), sonst ein Wort. „Kenne ich schon“ gilt nur für die Frage, nicht für die Ablenker: ein Wort, das
   Elias sicher kann, ist als falsche Antwort besonders brauchbar, denn er erkennt es und schließt es aus. */
function hoerZiehen(pool, mindestens){
  const fragbar = pool.filter(w => !(typeof kennErSchon === 'function' && kennErSchon(w)));
  const woerter = fragbar.length ? fragbar : pool;
  const saetze = hoerSatzDran() ? hoerSatzVorrat(pool) : [];
  const satz = saetze.length >= mindestens ? shuffle(hoerFrisch(saetze))[0] : null;   /* keiner mehr frisch: ein Wort */
  const w = satz || shuffle(hoerFrisch(woerter))[0] || shuffle(woerter)[0];
  LS.set(HOER_GEFRAGT, { tag: todayStr(0), liste: hoerGefragt().concat(hoerTextSchluessel(w)).slice(-300) });
  return { w, saetze };
}
const HOER_SATZ_KARTE = new Map();
function hoerSatzKarte(s){
  if (!HOER_SATZ_KARTE.has(s.k))
    HOER_SATZ_KARTE.set(s.k, { id: 'hs:' + s.k, ar: s.ar, de: s.de, satz: true, w: s.w.map(String) });
  return HOER_SATZ_KARTE.get(s.k);
}
function hoerSatzVorrat(pool){
  if (typeof HOER_SAETZE === 'undefined' || !Array.isArray(HOER_SAETZE)) return [];
  const da = new Set(pool.map(w => String(w.id)));
  return HOER_SAETZE
    .filter(s => s && s.k && s.ar && s.de && Array.isArray(s.w) && s.w.length && s.w.every(id => da.has(String(id))))
    .map(hoerSatzKarte);
}
/* Ist an dieser Stelle ein Satz dran? Zaehlt den Zug weiter — einmal je neuer Frage aufrufen. */
function hoerSatzDran(){ HOER_ZUG++; return HOER_ZUG % 2 === 0; }
/* Ablenker: zuerst Saetze, die moeglichst viele Woerter mit dem gefragten teilen („Wo ist die
   Toilette?" neben „Wo ist das Badezimmer?") — sonst waere die Antwort per Ausschluss zu finden,
   wie bei den Woertern vor dem 11.09.2026. Gleichstand wird gewuerfelt. */
function waehleSatzAblenker(ziel, vorrat, anzahl){
  const meine = new Set(ziel.w);
  const geteilt = s => s.w.filter(id => meine.has(id)).length;
  const kand = shuffle(vorrat.filter(s => s.id !== ziel.id && s.de !== ziel.de));
  kand.sort((a, b) => geteilt(b) - geteilt(a));
  return kand.slice(0, anzahl);
}
/* Liegt eine Antwort (Wort oder Satz) noch ganz im Vorrat? */
function hoerImVorrat(o, da){
  if (!o) return false;
  return o.satz ? o.w.every(id => da.has(String(id))) : da.has(String(o.id));
}

function naechsteHoerfrage(){
  const pool = hoerbareVokabeln();
  const leer = document.getElementById('hoerLeer');
  const karte = document.getElementById('hoerKarte');
  /* Der „Kenne ich schon"-Knopf gehoert zum GERADE GELOESTEN Wort. Er wird
     deshalb bei jeder neuen Frage weggeschaltet, auch im Leer-Fall - sonst
     zeigte er auf das Wort davor und wuerde das Falsche ausblenden. */
  document.getElementById('hoerKenneSchonZeile').classList.add('hidden');
  if (pool.length < HOER_ANTWORTEN){
    karte.classList.add('hidden');
    leer.classList.remove('hidden');
    /* Alle gewaehlten Buecher nennen, nicht nur das erste - sonst sucht man in
       einem Buch nach der Ursache, waehrend die Auswahl aus dreien besteht. */
    const namen = (typeof aktiveBuecher === 'function' ? aktiveBuecher() : [aktivesBuch()])
      .map(buchTitel).join(', ');
    leer.textContent = `In ${namen} stehen zu wenige Vokabeln mit Bedeutung `
      + `(${pool.length}), um ${HOER_ANTWORTEN} Antworten anzubieten. Wähle auf der Startseite mehr aus.`;
    return;
  }
  karte.classList.remove('hidden');
  leer.classList.add('hidden');

  const { w: gezogen, saetze } = hoerZiehen(pool, HOER_ANTWORTEN);
  HOER.wort = gezogen;
  HOER.optionen = shuffle([gezogen, ...(gezogen.satz ? waehleSatzAblenker(gezogen, saetze, HOER_ANTWORTEN - 1)
                                                     : waehleAblenker(gezogen, pool, HOER_ANTWORTEN - 1))]);
  HOER.beantwortet = false;
  HOER.fertig = false;
  HOER.sperreBis = 0;

  hoerStandSchreiben();
  document.getElementById('hoerHinweis').textContent = HOER.wort.satz ? 'Was bedeutet der Satz?' : 'Was bedeutet das Wort?';
  document.getElementById('hoerLoesung').classList.add('hidden');
  document.getElementById('hoerOptionen').innerHTML = HOER.optionen.map((w, i)=>
    `<button class="hoer-option" data-hoerwahl="${i}">${escapeHtml(w.de)}</button>`).join('');
  /* ⚠️ Seit es fuenf Antworten sind (11.09.2026): bei den laengsten Bedeutungen
     — den Fachbegriffen — lag die fuenfte gemessen 23 px UNTER der unteren
     Leiste, in 3 von 300 Fragen (Browser 375×812, Vorrat 215 Woerter). Nichts
     deutete darauf hin, dass da noch eine Antwort steht. freiRollen() rollt
     nur, wenn wirklich etwas verdeckt ist. */
  freiRollen(document.getElementById('hoerOptionen'));

  /* ⛔ BEIM BETRETEN WIRD NICHT ABGESPIELT (15.09.2026). Elias: „ich will wenn
     ich auf den hörmodus gehe das es nicht direkt abspielt sondern erst dann
     wenn ich auf den ton button drauf drücke."

     ⚠️ Nur das ERSTE Wort. Ab dem zweiten spielt es weiter von selbst — sonst
     wäre der Modus ein Knopfdrücken zwischen zwei Knopfdrücken, und genau das
     ist er nicht: er heißt Hörverstehen, und der Ton IST die Aufgabe. Was er
     abgestellt haben wollte, ist der Ton, der losgeht, während man noch
     ankommt — womöglich neben jemandem, der schläft.
     [[pane_ist_nicht_meine_werkbank]] */
  if (HOER_ERSTES_WORT){ HOER_ERSTES_WORT = false; }
  else hoerAbspielen();
}

/* ---------- Langsam nur mit der Schnecken-Taste (23.11.2026) ----------

   Elias, 23.11.2026 (über die Talib-Sitzung, für alle seine Apps): „wir sollten
   beim hören modus auch so ein schnecken zeichen haben statt alle drei mal es
   langsamer zu machen. das sollst du für all meine apps machen".

   Vorher (17.11.2026, Elias: „Im Hörmodus soll derselbe Ton beim dritten
   Abspielen langsamer wiedergegeben werden") sprach die App ab dem dritten
   Abspielen desselben Worts von selbst langsamer. Das ist weg: der Lautsprecher
   spricht immer im normalen Tempo, die Schnecke rechts daneben immer langsam.
   Das Vorsprechen nach der Antwort ist normal. Der Geh-Modus bleibt unberührt.

   ⛔ MEINE Wahl, nicht seine (aus der alten Fassung übernommen): das Tempo 0,6
   (normal ist 0,85). Vorlage: Talib, Commit 2ada84d.
   Bewacht von werkzeuge/pruefe-hoer-langsam.mjs. */
const HOER_LANGSAM_TEMPO = 0.6;

function hoerAbspielen(langsam){
  if (!HOER.wort) return;
  const knopf = document.getElementById(langsam ? 'btnHoerLangsam' : 'btnHoerPlay');
  if (knopf){ knopf.classList.add('spielt'); setTimeout(()=>knopf.classList.remove('spielt'), 600); }
  /* Die Vollform mit Endung sprechen, nicht die nackte Schreibweise - so
     hoert Elias das Wort, wie es im Satz klingt. */
  speakArabic(sprechText(HOER.wort), undefined, langsam ? HOER_LANGSAM_TEMPO : undefined);
}

function beantworteHoerfrage(i){
  if (HOER.beantwortet) return;
  HOER.beantwortet = true;
  HOER.gesamt++;
  const gewaehlt = HOER.optionen[i];
  const richtig = gewaehlt.id === HOER.wort.id;
  if (richtig) HOER.richtig++;

  document.querySelectorAll('#hoerOptionen .hoer-option').forEach((b, j)=>{
    b.disabled = true;
    if (HOER.optionen[j].id === HOER.wort.id) b.classList.add('richtig');
    else if (j === i) b.classList.add('falsch');
  });

  const w = HOER.wort;
  const l = document.getElementById('hoerLoesung');
  l.innerHTML = `<div class="hl-ar" lang="ar" dir="rtl">${escapeHtml(w.sg || w.ar)}</div>`
    /* ⚠️ Die Wurzel stand hier bis zum 30.07.2026 dahinter. Elias: "bei dem
       hoerverstehen sollen die wurzeln weg, da soll einfach nur die uebersetzung
       stehen." Dieselbe Entscheidung wie bei den Wortfeldern, wo er den
       Wurzel-Reiter abgewaehlt hat: "3 random arabische Buchstaben machen fuer
       mich als Wortstamm keinen Sinn." Die Wurzel bleibt in den Daten. */
    + `<div class="hl-de">${escapeHtml(w.de)}</div>`;
  l.classList.remove('hidden');
  zeichneHoerKenneSchon();

  /* Tageszaehler fortschreiben, BEVOR die Standzeile neu geschrieben wird -
     sonst zeigt sie den Stand von vor dieser Antwort. */
  const t = hoerTag();
  const vorher = t.gesamt;
  t.gesamt++;
  /* ⭐ Der Zaehler der WIRKLICH beantworteten Fragen (08.09.2026). Er trennt
     sich hier von `gesamt`, weil der Geh-Modus mitzaehlt, ohne dass jemand
     antwortet — siehe hoerStandSchreiben(). */
  t.beantwortet = (t.beantwortet ?? 0) + 1;
  if (richtig) t.richtig++;
  hoerTagSpeichern(t);
  /* ⛔ HIER FEHLT KEIN touchStreak() — das ist Absicht und Elias' Entscheidung
     vom 14.09.2026. Die Serie haengt allein an den Karteikarten
     (js/lernen.js, in answer()); ein Tag mit nur Hoeren zaehlt fuer sie nicht,
     obwohl der Hoermodus ein eigenes Tagesziel hat. Ihm genau so berichtet und
     angeboten, es zu aendern, seine Antwort: „nein ist gut so". Die
     ausfuehrliche Begruendung steht an der Aufrufstelle in js/lernen.js.
     ⛔ Nicht „nachruesten". */
  hoerStandSchreiben();

  /* ⭐ Die Trefferquote je TAG (07.09.2026). Der Hoermodus zaehlt mit, weil
     „richtig" hier objektiv feststeht — anders als bei den vier
     Bewertungsstufen der Karteikarte, wo Elias selbst einschaetzt. Die
     Begruendung steht bei `merkeQuote()` in js/kern.js. */
  /* ⭐ Q3 (08.09.2026): und je WORT. Der Hoermodus ist neben der Karteikarte
     die zweite Stelle, an der eine Antwort eindeutig EINEM Wort gehoert. */
  /* Ein Hoersatz ist keine Vokabel — er zaehlt nur in der Tagesquote, nicht je Wort. */
  if (typeof merkeQuote === 'function') merkeQuote(richtig, 'hoeren', w && !w.satz ? w.id : undefined);

  const ziel = hoerTagesziel();
  const zielJetztErreicht = vorher < ziel && t.gesamt >= ziel;
  if (zielJetztErreicht){
    HOER.fertig = true;
    document.getElementById('hoerHinweis').textContent =
      'Tagesziel geschafft — tippe, wenn du trotzdem weitermachen willst.';
  } else {
    document.getElementById('hoerHinweis').textContent = richtig
      ? 'Richtig — tippe auf die Karte für die nächste Frage.'
      : 'Nicht ganz — sieh dir die Lösung an.';
  }
  /* ⭐⭐ Q8 (08.09.2026): nach einer FALSCHEN Antwort zwei Sekunden Sperre.
     Hier gibt es keinen Knopf, sondern einen Tipp auf die Karte — gesperrt
     wird deshalb die Zeit, nicht ein Element. Die Loesung steht trotzdem
     sofort da; nur das Weitertippen wartet.
     Begruendung und Zahl bei `Q8_SPERRE_MS` in js/kern.js. */
  HOER.sperreBis = richtig ? 0
    : Date.now() + (typeof Q8_SPERRE_MS === 'number' ? Q8_SPERRE_MS : 2500);
  if (!richtig) setTimeout(() => {
    /* Nur wenn immer noch dieselbe Frage steht — sonst ueberschreibt die
       Meldung den Hinweis der naechsten. */
    if (HOER.beantwortet && Date.now() >= HOER.sperreBis)
      document.getElementById('hoerHinweis').textContent = 'Tippe auf die Karte für die nächste Frage.';
  }, (typeof Q8_SPERRE_MS === 'number' ? Q8_SPERRE_MS : 2500) + 30);

  /* ⭐ AUSSERHALB des Uebergangs, und deshalb auch dann, wenn das Ziel schon
     im Geh-Modus gefallen ist: hier wird die aufgeschobene Feier nachgeholt.
     Ein zweites Mal am selben Tag passiert dabei nichts — `einmalig`. */
  hoerZielPruefen();

  /* ⛔ Nach der Antwort spricht die App NICHT noch einmal von selbst (bis 26.12.2026 tat sie es nach 320 ms).
     Elias: „beim hörmodus soll sobald man die antwort geklickt hat nicht nochmals automatisch das wort gesprochen
     bekommen, das gilt für all meine apps“. Wer es noch einmal hören will, tippt auf den Lautsprecher. */
}

document.getElementById('hoerOptionen').addEventListener('click', (e)=>{
  const b = e.target.closest('[data-hoerwahl]');
  if (!b || HOER.beantwortet) return;
  /* ⚠️ Diesen einen Klick markieren. Er blubbert gleich weiter zur Karte, und
     dort steht `beantwortet` dann schon auf true - ohne die Marke wuerde
     derselbe Fingertipp erst antworten und sofort weiterschalten, die Loesung
     waere nie zu sehen. Am ZIEL des Klicks ist das nicht zu unterscheiden: nach
     dem Antworten liegt der Knopf am selben Fleck und ist dann abgeschaltet. */
  e._hatBeantwortet = true;
  beantworteHoerfrage(Number(b.dataset.hoerwahl));
});
/* ---------- Weiter durch Tippen auf die Karte (Elias, 17.08.2026) ----------

   "ich will aber eigentlich sobald ich eine antwort gegeben habe auf dem grauen
   feld auf der karte einfach klicken damit das nächste kommt."

   Vorher hoerten nur zwei kleine Ziele darauf: der Lautsprecher und die
   Hinweiszeile. Der Hinweis sagte zwar schon "tippe für das nächste Wort", die
   Flaeche dazu war aber nur die Textzeile selbst - man tippt aber dorthin, wo
   man gerade hinschaut, und das sind die Antwortfelder.

   ⚠️ EIN Zuhoerer an der Karte statt drei einzelne. Der Lautsprecher liegt auf
   der Karte; ein eigener Zuhoerer dort wuerde zusaetzlich hochblubbern und
   naechsteHoerfrage() zweimal ausloesen - also ein Wort ueberspringen, ohne
   dass es wie ein Fehler aussieht. Deshalb entscheidet eine Stelle, was der
   Klick bedeutet.

   ⚠️ Ein Klick auf ein Antwortfeld ist KEIN Weiter: `#hoerOptionen` beantwortet
   die Frage, danach setzt der Browser die Knoepfe auf `disabled`. Damit die
   Karte darunter den Klick trotzdem bekommt, tragen abgeschaltete Knoepfe
   `pointer-events:none` (siehe index.html). */
document.getElementById('hoerKarte').addEventListener('click', (e)=>{
  if (e._hatBeantwortet) return;                        /* genau dieser Klick war die Antwort */
  /* ⭐⭐ DER LAUTSPRECHER SPIELT IMMER DASSELBE WORT — auch nach der Antwort
     (24.09.2026). Elias: „wenn ich beim hörmodus bereits eine lösung gegeben
     habe und wieder auf das ton zeichen tippe möchte ich, dass es mir den
     selben ton wieder abspielt und nicht zum nächsten geht."
     Bis dahin stand diese Zeile HINTER dem Weiter-Zweig darunter: nach der
     Antwort war der Lautsprecher ein Teil der Karte wie jeder andere Fleck und
     schaltete weiter. Deshalb steht sie jetzt davor — und gilt auch während
     der Q8-Sperre nach einer falschen Antwort: die Sperre hält das Weiterblättern
     auf, nicht das Hinhören. Überall sonst auf der Karte geht es weiter wie
     bisher. Bewacht von werkzeuge/pruefe-hoer-ton.mjs. */
  if (e.target.closest('#btnHoerPlay')){ hoerAbspielen(false); return; }
  if (e.target.closest('#btnHoerLangsam')){ hoerAbspielen(true); return; }
  if (HOER.beantwortet){
    /* ⛔ Q8: waehrend der Sperre passiert nichts — auch keine Fehlermeldung.
       Ein Ton oder ein Ruckeln waere Strafe; gewollt ist nur, dass der Blick
       zwei Sekunden auf der Loesung bleibt. */
    if (HOER.sperreBis && Date.now() < HOER.sperreBis) return;
    naechsteHoerfrage(); return; /* egal wo auf der Karte, auch nach dem Tagesziel — nur nicht auf dem Lautsprecher (oben) */
  }
});

/* ---------- „Kenne ich schon" (hier seit 18.08.2026) ----------

   Elias: „das ist an der falschen stelle, das sollte eigentlich beim hörmodus
   doch sein." Vorher stand der Knopf unter den vier Stufen der Lernkarte.

   ⭐ Warum der Hoermodus die richtige Stelle ist: die Karteikarte hat mit
   „Leicht" laengst eine Stufe fuer „das kann ich" - dort war der Knopf eine
   fuenfte Bewertung neben vier bestehenden. Der Hoermodus hat gar keine
   Bewertung (er fasst den Leitner-Stand bewusst nicht an), und man hoert einem
   Wort sofort an, ob es selbstverstaendlich ist.

   Ein Tipp, und das Wort wird nicht mehr GEFRAGT - weder hier noch bei den
   Karteikarten, denn `kennErSchon` haengt in kern.js `passtZurAuswahl`. Als
   Ablenker bleibt es (siehe naechsteHoerfrage). Bewusst OHNE Rueckfrage: der
   Fehlgriff ist folgenlos, weil derselbe Knopf ihn sofort zuruecknimmt und die
   Liste in den Einstellungen ihn dauerhaft zurueckholt.

   ⚠️ Es wird NICHT weitergeschaltet. Wer gerade die Loesung liest, will sie zu
   Ende lesen; das Wort faellt ab der naechsten Frage weg. */
function zeichneHoerKenneSchon(){
  const zeile = document.getElementById('hoerKenneSchonZeile');
  const b     = document.getElementById('btnHoerKenneSchon');
  if (!zeile || !b || !HOER.wort) return;
  /* Fuer einen Hoersatz gibt es kein „Kenne ich schon" — er hat keine Karte, die man ausblenden koennte. */
  if (HOER.wort.satz){ zeile.classList.add('hidden'); return; }
  const markiert = (typeof kennErSchon === 'function') && kennErSchon(HOER.wort);
  zeile.classList.remove('hidden');
  b.classList.toggle('ist-markiert', markiert);
  b.querySelector('span').textContent = markiert
    ? 'Ausgeblendet — wieder abfragen'
    : 'Kenne ich schon — nicht mehr abfragen';
  freiRollen(zeile);
}

/* ⚠️ Gemessen am 18.08.2026: bei den vier laengsten Bedeutungen aus seinem
   eigenen Hoervorrat (186 Woerter; die Fachbegriffe haben lange deutsche
   Erklaerungen wie „Genitivverbindung — zwei Nomen werden ein Ausdruck") wird
   die Karte so hoch, dass die Knopfzeile **54 px unter der unteren Leiste**
   landet. Der Bildschirm laesst sich zwar rollen - 78 px Weg -, er sieht aber
   nicht danach aus.

   ⛔ `scrollIntoView({block:'nearest'})` hilft hier NICHT, und zwar ohne
   Fehlermeldung: fuer den Browser liegt die Zeile im sichtbaren Bereich von
   `main`. Die `.bottombar` ist `position:fixed`, also ein Ueberzug DARUEBER und
   kein Teil des Rollbereichs - gemessen blieb `scrollTop` auf 0. Deshalb wird
   der verdeckte Teil hier selbst ausgerechnet.

   Gerollt wird nur, wenn wirklich etwas verdeckt ist. Ein Bildschirm, der nach
   jeder Antwort springt, waere derselbe Fehler wie der Hinweis, der frueher die
   naechste Lernkarte verdeckt hat. */
function freiRollen(el){
  const roller = el.closest('main');
  const leiste = document.querySelector('.bottombar');
  if (!roller) return;
  const grenze = leiste ? leiste.getBoundingClientRect().top : window.innerHeight;
  const zuviel = el.getBoundingClientRect().bottom - grenze;
  if (zuviel > 0) roller.scrollTop += zuviel + 8;   /* 8 px Luft, nicht auf Kante */
}

document.getElementById('btnHoerKenneSchon').addEventListener('click', ()=>{
  const w = HOER.wort;
  if (!w || w.satz) return;
  const jetztAn = !kennErSchon(w);
  setzeKennErSchon(w.id, jetztAn);
  zeichneHoerKenneSchon();
  if (typeof zeichneKenneSchonListe === 'function') zeichneKenneSchonListe();
  toast(jetztAn
    ? `${w.de} kommt nicht mehr — zurückholen in den Einstellungen.`
    : `${w.de} wird wieder abgefragt.`);
});

/* ================= GEH-MODUS (08.09.2026) =================

   Elias am 08.09.2026 um 01:1x, nachdem ich ihm den Modus beschrieben hatte:

     "klingt gut aber am besten kann ich ihn im modus selbst an und ausschalten"

   ⭐ Deshalb sitzt der Schalter im Hoermodus selbst und NICHT in den
   Einstellungen: Man schaltet ihn ein, wenn man die Wohnung verlaesst — nicht
   vorher am Schreibtisch, wo man noch gar nicht weiss, ob man laufen wird.

   ---------- Was er tut ----------

   Wort (arabisch) → Pause zum Selbstantworten → Bedeutung (deutsch) → weiter.
   Kein Tippen, kein Hinsehen, kein Ende ausser dem Ausschalten.

   ---------- Der Beleg, und der Widerspruch dazu ----------

   Schmidt-Kassow u. a. 2013 (N=81, Polnisch-Vokabeln ueber Kopfhoerer):
   Bewegung WAEHREND des Lernens schlug Sitzen mit d = 0,84 nach 48 h; bei den
   anfangs schwachen Lernern d = 1,2. Bewegung VORHER brachte nichts.
   ⚠️ Amico & Schaefer 2020 fanden denselben Effekt NUR bei Kindern, nicht bei
   jungen Erwachsenen (Ø 21,5 J.). Beide stehen nebeneinander in
   Lernen-mit-ADHS.md, Teil 18 — der Widerspruch ist nicht aufgeloest.

   ---------- Drei Entscheidungen, die man im Code nicht sieht ----------

   ⭐ 1. ER ZAEHLT AUFS TAGESZIEL, ABER NICHT AUF DIE TREFFERQUOTE.
   `t.gesamt` waechst, `t.richtig` und `t.beantwortet` bleiben unberuehrt, und
   `merkeQuote()` wird NICHT gerufen. Hier gibt es keine objektiv richtige oder
   falsche Antwort — niemand tippt etwas an. Eine Quote, die stillschweigend
   Ungemessenes mitzaehlt, waere schlimmer als keine.
   [[kennzeichen_mit_zwei_ursachen]]

   ⭐ 2. `zeitRegung()` BEI JEDEM WORT. Die stille Zeitmessung pausiert nach
   60 s ohne Beruehrung — und im Geh-Modus beruehrt er 20 Minuten lang nichts.
   Ohne diese Zeile haette die Messung ausgerechnet die Uebungsform nicht
   gesehen, fuer die sie am interessantesten ist. Gefunden beim Bauen, nicht
   beim Testen. [[ausfall_ist_unsichtbar_gebaut]]

   ⭐ 3. DER LEITNER-FORTSCHRITT WIRD NICHT ANGEFASST — wie im uebrigen
   Hoermodus auch. Hoeren und Lesen sind verschiedene Faehigkeiten.

   ⚠️ WAS ER NICHT KANN: Sperrt das Handy den Bildschirm, drosseln Android und
   iOS die Timer der Seite, und die Kette kann stehenbleiben. Bildschirm an
   lassen. Ein Modus, der das ueberlebt, braeuchte die Media Session API mit
   echtem Audio — das ist ein eigener Bau, kein Zusatz hier. */
const GEH = { an:false, lauf:0 };

const GEH_PAUSE_ANTWORT = 4500;   /* Zeit zum Selbstantworten */
const GEH_PAUSE_DANACH  = 1800;   /* Luft vor dem naechsten Wort */

/* ================= BEI GESPERRTEM BILDSCHIRM (08.09.2026) =================

   Elias: "kann man es auch zum funktionieren bringen auch bei ausgeschaltetem
   bildschrim, das wäre mir wichtig"

   ---------- Was das Problem ist ----------

   Sperrt das Handy den Bildschirm, friert der Browser die Seite ein (Page
   Lifecycle: `frozen`). `setTimeout` laeuft nicht mehr, die Kette bleibt
   stehen. ⛔ Die EINE Ausnahme, die der Browser macht: **eine Seite, die
   Audio abspielt, wird nicht eingefroren** — sonst wuerde jede Musik-App beim
   Sperren verstummen.

   ---------- Was hier deshalb gebaut ist ----------

   1. ⭐ Ein **stiller Ton in Endlosschleife** (`stille.wav`, 5 s, 39 KB) laeuft,
      solange der Geh-Modus an ist. Damit gilt die Seite als "spielt Medien ab"
      und bleibt wach. Die Datei ist echte Stille (8-bit-Mitte 128), kein
      Rauschen — man hoert sie nicht, der Browser sieht sie.

   2. ⭐ **MediaSession**: Auf dem Sperrbildschirm erscheint eine Steuerung, mit
      der er den Geh-Modus **anhalten kann, ohne das Handy zu entsperren**. Das
      ist unabhaengig vom Rest ein Gewinn.

   3. ⛔ **Ein Protokoll, das BEIM NUTZER misst.** Ob die Sprachausgabe bei
      gesperrtem Bildschirm wirklich spricht, ist geraeteabhaengig und konnte
      hier nicht geprueft werden: Der Pruefbrowser hat keinen Sperrbildschirm.
      Statt zu raten, schreibt jedes Wort einen Eintrag mit Zeitstempel,
      Sichtbarkeit und der Frage, ob `speechSynthesis` ueberhaupt angefangen
      hat. Nach dem Spaziergang steht dort, ob es lief — und wenn nicht, wo es
      aufhoerte. [[diagnose_statt_raten]]

   ⚠️ EHRLICHE GRENZE: Punkt 1 haelt die TIMER am Leben, das ist gut belegt.
   Ob Android die SPRACHAUSGABE im gesperrten Zustand zulaesst, ist es nicht —
   die Recherche am 08.09.2026 fand dazu nur Plattform-Beschraenkungen ohne
   verlaesslichen Ausweg. Bleibt sie stumm, ist der naechste Schritt, die
   Woerter als echte Audiodateien vorzurendern; dann spielt der Geh-Modus
   Dateien statt TTS und funktioniert wie ein Podcast. Das ist ein eigener Bau
   und erst sinnvoll, wenn das Protokoll zeigt, dass er noetig ist. */
let GEH_STILLE = null;

/* ⛔⛔ Zwei Stimmen gleichzeitig (09.09.2026)

   Der Geh-Modus und der Quran-Leser sind zwei unabhaengige Tonquellen, und
   beide beschriften DIESELBE Mediensitzung (`navigator.mediaSession` gibt es
   im Fenster nur einmal). Wer zuletzt schreibt, gewinnt — die Folge waere eine
   Benachrichtigung, die „Vokabeln hören" anzeigt, deren Pause-Knopf aber die
   Rezitation anhaelt, oder umgekehrt. Genau so entsteht „ich kann ihn hier
   nicht anhalten".

   ⭐ Deshalb schliessen sie einander aus: wer anfaengt, beendet den anderen.
   Die umgekehrte Richtung steht in `audioSpiele()` in js/quran-audio.js — an
   BEIDEN Stellen, weil jede fuer sich zuerst dran sein kann.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
function gehAnderenTonAus(){
  try {
    if (QAUDIO && QAUDIO.sure !== null && typeof audioAus === 'function') audioAus();
  } catch (e){ gehNotiz('quran-aus-fehler'); }
}

function gehStilleAn(){
  gehAnderenTonAus();
  try {
    if (!GEH_STILLE){
      GEH_STILLE = new Audio('stille.wav');
      GEH_STILLE.loop = true;
      GEH_STILLE.volume = 1;          /* die DATEI ist still, nicht der Regler —
                                         ein Element auf volume 0 zaehlt bei
                                         manchen Browsern nicht als Wiedergabe */
    }
    /* ⚠️ Braucht eine Nutzergeste. Der Schalter IST eine — deshalb wird das
       hier und nirgends sonst gestartet. */
    const p = GEH_STILLE.play();
    if (p && p.catch) p.catch(()=>{ gehNotiz('stille-abgelehnt'); });
  } catch (e){ gehNotiz('stille-fehler'); }

  if ('mediaSession' in navigator){
    try {
      /* ⛔ NICHT „Geh-Modus". Elias am 08.09.2026 mit einem Bild der
         Benachrichtigung: „auch die betitelung soll geändert werden, ich will
         nicht geh modus da stehen haben." Der Name ist eine INTERNE
         Bezeichnung; auf dem Sperrbildschirm steht er neben Musik-Apps und
         sagt niemandem etwas.
         ⚠️ Bewusst NICHT das laufende Wort: das waere die Loesung, bevor er
         geraten hat — auf dem Sperrbildschirm und in jeder Vorschau. */
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Vokabeln hören', artist: 'Vokabeltrainer', album: 'Arabisch'
      });
      navigator.mediaSession.playbackState = 'playing';
      /* Beide Wege belegen, damit der Knopf auf dem Sperrbildschirm in jedem
         Fall etwas tut: manche Oberflaechen schicken `pause`, andere `stop`. */
      navigator.mediaSession.setActionHandler('pause', ()=>gehModusSetzen(false));
      navigator.mediaSession.setActionHandler('stop',  ()=>gehModusSetzen(false));
      navigator.mediaSession.setActionHandler('play',  ()=>gehModusSetzen(true));
      /* ⚠️ Wirft schon `new MediaMetadata(...)`, sind die drei Knoepfe
         darunter NIE angemeldet worden — der Sperrbildschirm zeigt dann
         Knoepfe, die nichts tun. Von aussen sieht das aus wie ein haengender
         Geh-Modus. [[befund_vor_dem_ende_der_funktion]] */
    } catch (e){ stillerFehler('Hoeren: Sperrbildschirm einrichten', e); }
  }
}

function gehStilleAus(){
  try { if (GEH_STILLE) GEH_STILLE.pause(); } catch (e){ /* nichts zu pausieren ist kein Fehler */ }
  if ('mediaSession' in navigator){
    try { navigator.mediaSession.playbackState = 'paused'; } catch (e){ /* ohne MediaSession gibt es nichts zu setzen */ }
    /* ⛔ Die Knoepfe werden WIEDER FREIGEGEBEN. Ohne das bliebe der
       Pause-Handler des Geh-Modus liegen, und der naechste Ton der App —
       eine Rezitation — bekaeme auf dem Sperrbildschirm einen Knopf, der den
       falschen Modus anhaelt. Der Quran-Leser macht dasselbe beim Beenden
       (`quranMedienKnoepfe(false)`); es fehlte nur auf dieser Seite.
       [[wirkung_an_der_quelle_stilllegen]] */
    ['play', 'pause', 'stop'].forEach(n => {
      try { navigator.mediaSession.setActionHandler(n, null); } catch (e){ /* Abmelden einer nie angemeldeten Taste */ }
    });
  }
}

/* ---------- Das Protokoll ----------

   ⚠️ Nur die letzten 200 Eintraege, und nur der laufende Tag. Es ist ein
   Diagnosewerkzeug, kein Archiv — ein unbegrenzt wachsender Speicher waere
   nach zwei Wochen das groessere Problem als der Fehler, den er finden soll. */
const GEH_LOG_SCHLUESSEL = 'vt_gehLog';

function gehNotiz(was, dazu){
  try {
    let log = LS.get(GEH_LOG_SCHLUESSEL, null);
    if (!log || log.tag !== todayStr(0)) log = { tag: todayStr(0), zeilen: [] };
    log.zeilen.push(Object.assign({
      uhr: new Date().toTimeString().slice(0,8),
      was: was,
      sichtbar: document.visibilityState
    }, dazu || {}));
    if (log.zeilen.length > 200) log.zeilen = log.zeilen.slice(-200);
    LS.set(GEH_LOG_SCHLUESSEL, log);
    /* ⛔⛔ Das ist das MESSWERKZEUG selbst. Faellt es aus, zeigt die
       Diagnosekarte „(nicht gelaufen)" — und wir suchen den Fehler dann im
       Geh-Modus statt im Protokoll. Ein Werkzeug, das still ausfaellt,
       verfaelscht jede Messung, die danach kommt.
       [[leere_liste_ist_keine_messung]] */
  } catch (e){ stillerFehler('Geh-Protokoll schreiben', e); }
}

/** Die Zeilen des laufenden Tages, ohne Ausgabe. Die Diagnosekarte in den
 *  Einstellungen liest sie — auf dem Handy öffnet niemand eine Konsole.
 *  ⚠️ Der Tag wird geprüft: ein Protokoll von gestern wäre kein Befund über
 *  heute, sondern eine falsche Fährte. */
function gehProtokollZeilen(){
  const log = LS.get(GEH_LOG_SCHLUESSEL, null);
  return (log && log.tag === todayStr(0) && log.zeilen) ? log.zeilen : [];
}

/* Abruf in der Konsole: gehProtokoll() */
function gehProtokoll(){
  const log = LS.get(GEH_LOG_SCHLUESSEL, null);
  if (!log || !log.zeilen || !log.zeilen.length){ console.log('Noch kein Geh-Modus gelaufen.'); return []; }
  console.table(log.zeilen);
  const stumm = log.zeilen.filter(z => z.was === 'wort' && z.sprach === false).length;
  const woerter = log.zeilen.filter(z => z.was === 'wort').length;
  console.log(`${woerter} Wörter · davon ${stumm} ohne Ton`
    + ` · ${log.zeilen.filter(z => z.sichtbar === 'hidden').length} bei ausgeschaltetem Bildschirm`);
  return log.zeilen;
}

/* Sprechen mit Warten auf das Ende. ⛔ Die Notbremse ist keine Kuer: manche
   Geraete melden weder `onend` noch `onerror`, und ohne sie bliebe die Kette
   fuer immer stehen — lautlos, mitten im Gehen. */
function gehSprich(text, sprache){
  /* Eigene Stimme zuerst (spieleTon in js/sprachausgabe.js, 30.11.2026, wie in Talib); kommt die Aufnahme
     nicht, wie bisher. */
  if (sprache.startsWith('ar') && typeof tonAdresse === 'function' && tonAdresse(text)){
    return new Promise((fertig)=>{
      const uhr = setTimeout(()=>fertig(true), 15000);   // Notbremse wie unten
      spieleTon(text, undefined, ()=>{ clearTimeout(uhr); fertig(true); }).then(ok => {
        if (!ok){ clearTimeout(uhr); gehSprichGeraet(text, sprache).then(fertig); }
      });
    });
  }
  return gehSprichGeraet(text, sprache);
}
function gehSprichGeraet(text, sprache){
  return new Promise((fertig)=>{
    if (!('speechSynthesis' in window) || !text) return fertig();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = sprache;
    if (sprache.startsWith('ar')){
      const stimme = ARABIC_VOICES.find(v => v.voiceURI === SETTINGS.voiceURI) || ARABIC_VOICES[0];
      if (stimme) u.voice = stimme;
      u.rate = 0.85;
    } else {
      u.rate = 0.95;
    }
    /* ⭐ `begonnen` ist die Diagnose fuer den gesperrten Bildschirm: Kommt
       `onstart` nicht, hat die Sprachausgabe gar nicht angefangen — genau der
       Fall, den wir bei ausgeschaltetem Bildschirm vermuten und nicht selbst
       messen koennen. Das Ergebnis wandert ins Protokoll. */
    let raus = false, begonnen = false;
    const ende = ()=>{ if (!raus){ raus = true; clearTimeout(uhr); fertig(begonnen); } };
    const uhr = setTimeout(ende, 8000);
    u.onstart = ()=>{ begonnen = true; };
    u.onend = ende; u.onerror = ende;
    /* Wie in speakArabic(): Android laesst die Sprachausgabe gelegentlich
       PAUSIERT zurueck, nimmt danach jede Aeusserung an und sagt nichts. */
    if (speechSynthesis.paused) speechSynthesis.resume();
    speechSynthesis.speak(u);
  });
}

function gehWarte(ms){ return new Promise(f => setTimeout(f, ms)); }

/* ⚠️ Nach JEDEM await pruefen, ob dieser Lauf noch der aktuelle ist. Wer den
   Schalter zweimal schnell drueckt, haette sonst zwei Schleifen, die sich
   gegenseitig ins Wort fallen — und zwar hoerbar. */
async function gehSchleife(){
  const meiner = ++GEH.lauf;
  const gilt = () => GEH.an && GEH.lauf === meiner;

  while (gilt()){
    const pool = hoerbareVokabeln();
    if (!pool.length){
      document.getElementById('hoerHinweis').textContent =
        'Keine Wörter zum Hören — wähle auf der Startseite mehr aus.';
      gehModusSetzen(false);
      return;
    }
    /* Jede zweite Ansage ein Hoersatz, wie beim Antippen (Block HOERSAETZE). Hier braucht es
       keine fuenf Saetze — es gibt keine Antworten, nur Ansage und Loesung. */
    const { w } = hoerZiehen(pool, 1);
    HOER.wort = w;                     /* damit der Lautsprecherknopf weiterhin dieses Wort spricht */
    HOER.beantwortet = false;

    /* ⭐ Die Zeitmessung wachhalten — hier wird 20 Minuten lang nichts berührt. */
    if (typeof zeitRegung === 'function') zeitRegung();

    document.getElementById('hoerHinweis').textContent = 'Hör hin — was bedeutet es?';
    document.getElementById('hoerLoesung').classList.add('hidden');
    const knopf = document.getElementById('btnHoerPlay');
    knopf.classList.add('spielt');
    const sprach = await gehSprich(sprechText(w), 'ar-SA');
    knopf.classList.remove('spielt');
    /* ⛔ Der Eintrag steht NACH dem Sprechen, nicht davor: `sprach` ist die
       eigentliche Frage („hat die Stimme ueberhaupt angefangen?"), und
       `sichtbar` sagt, ob der Bildschirm da gerade aus war. Zusammen
       beantworten die beiden, was ich hier nicht pruefen kann. */
    gehNotiz('wort', { wort: w.de, sprach: sprach, stille: !!(GEH_STILLE && !GEH_STILLE.paused) });
    if (!gilt()) return;

    await gehWarte(GEH_PAUSE_ANTWORT);
    if (!gilt()) return;

    /* Erst jetzt die Schrift zeigen: Wer doch hinsieht, soll die Lösung sehen,
       nicht die Frage. Wer nicht hinsieht, verliert nichts. */
    const loesung = document.getElementById('hoerLoesung');
    /* ⛔ `hl-ar` / `hl-de` — genau die Klassen, die beantworteHoerfrage() setzt.
       Ich hatte hier zuerst eigene Namen erfunden; die haetten keine CSS-Regel
       getroffen, und die Schrift waere lateinisch-klein und ohne RTL erschienen,
       ohne dass irgendwo etwas meldet. [[klasse_ohne_css_regel]] */
    loesung.innerHTML = `<div class="hl-ar" lang="ar" dir="rtl">${escapeHtml(w.sg || w.ar)}</div>`
      + `<div class="hl-de">${escapeHtml(w.de)}</div>`;
    loesung.classList.remove('hidden');
    document.getElementById('hoerHinweis').textContent = '';
    await gehSprich(w.de, 'de-DE');
    if (!gilt()) return;

    /* ⛔ Tagesziel ja, Trefferquote nein — die Begründung steht im Kopf. */
    const t = hoerTag();
    const zielVorher = t.gesamt;
    t.gesamt++;
    hoerTagSpeichern(t);
    hoerStandSchreiben();

    /* ⭐ Das Ziel kann genau hier fallen, und bis zum 08.09.2026 blieb das
       folgenlos. Gesehen wird beim Laufen nichts — also SAGEN wir es, und
       hoerZielPruefen() hebt die sichtbare Feier auf, bis er hinschaut. */
    if (zielVorher < hoerTagesziel() && t.gesamt >= hoerTagesziel()){
      hoerZielPruefen();
      await gehSprich('Tagesziel geschafft. ' + t.gesamt + ' Wörter.', 'de-DE');
      if (!gilt()) return;
    }

    await gehWarte(GEH_PAUSE_DANACH);
  }
}

function gehModusSetzen(an){
  GEH.an = !!an;
  GEH.lauf++;                                   /* laufende Schleife ungültig machen */
  const schalter = document.getElementById('toggleGehModus');
  if (schalter) schalter.classList.toggle('on', GEH.an);
  document.getElementById('screen-hoeren').classList.toggle('geht', GEH.an);
  if (GEH.an){
    gehStilleAn();                 /* ⛔ VOR der Schleife: der Klick auf den Schalter
                                      ist die Nutzergeste, die `play()` erlaubt.
                                      Nach dem ersten `await` waere sie verbraucht. */
    gehNotiz('start');
    gehSchleife();
  } else {
    gehStilleAus();
    gehNotiz('stop');
    /* ⭐ Jetzt schaut er wieder hin: eine im Laufen aufgeschobene Feier wird
       hier faellig. Ohne dieses eine Wort waere die Aufschiebung oben eine
       Beerdigung. [[werkzeug_ohne_aufrufer]] */
    hoerZielPruefen();
    try { speechSynthesis.cancel(); } catch (e){ /* nichts zu unterbrechen ist kein Fehler */ }
    /* Zurück in den normalen Betrieb: eine frische Frage mit Antwortknöpfen.
       Ohne das stünde die letzte Lösung da und nichts ginge weiter. */
    if (document.getElementById('screen-hoeren').classList.contains('active')) naechsteHoerfrage();
  }
}

document.getElementById('toggleGehModus').addEventListener('click', ()=>{
  gehModusSetzen(!GEH.an);
});

/* ⭐ Der letzte Weg zurück zur aufgeschobenen Feier (09.09.2026).
   Ohne ihn bliebe eine Lücke: Wer im Geh-Modus sein Ziel erreicht und den
   PAUSE-Knopf auf dem SPERRBILDSCHIRM drückt, bleibt anschließend im
   Hörmodus — `openHoeren()` läuft dann nicht mehr, weil der Bildschirm gar
   nicht gewechselt wird. Die Feier wartete bis zum nächsten Wechsel.
   ⚠️ `hoerZielPruefen()` prüft selbst, ob überhaupt etwas offen ist; ein
   Aufruf bei jedem Zurückschalten kostet nichts. [[werkzeug_ohne_aufrufer]] */
document.addEventListener('visibilitychange', ()=>{
  if (document.visibilityState !== 'visible') return;
  const s = document.getElementById('screen-hoeren');
  if (s && s.classList.contains('active') && typeof hoerZielPruefen === 'function') hoerZielPruefen();
});

/* ⛔ Beim Betreten des Modus bleibt das erste Wort stumm — Elias' Vorgabe vom
   15.09.2026. Die Marke wird hier gesetzt und in hoerZeigeWort() einmal
   verbraucht. Siehe dort. */
let HOER_ERSTES_WORT = true;

/* Steht noch eine Frage, zu der er zurückkehren kann? Nur, wenn die Karte sie zeigt und
   jedes ihrer Wörter — das gefragte und die vier anderen Antworten — noch in seinem
   Vorrat liegt. Sonst stünde nach einem Auswahlwechsel ein Wort da, das er gerade
   abgewählt hat. */
function hoerFrageFortsetzbar(){
  if (!HOER.wort || !Array.isArray(HOER.optionen) || HOER.optionen.length < 2) return false;
  const karte = document.getElementById('hoerKarte');
  if (!karte || karte.classList.contains('hidden')) return false;
  if (!document.querySelector('#hoerOptionen [data-hoerwahl]')) return false;
  const da = new Set(hoerbareVokabeln().map(w => String(w.id)));
  return HOER.optionen.every(w => hoerImVorrat(w, da));
}

function openHoeren(){
  HOER_ERSTES_WORT = true;
  /* Ohne arabische Stimme waere der Modus stumm und damit sinnlos - das
     lieber sagen als eine leere Karte zeigen. */
  if (!('speechSynthesis' in window)){
    document.getElementById('hoerKarte').classList.add('hidden');
    const leer = document.getElementById('hoerLeer');
    leer.classList.remove('hidden');
    leer.textContent = 'Dieser Browser kann keine Sprachausgabe. Ohne sie funktioniert der Hörmodus nicht.';
    return;
  }
  /* ⭐⭐ ZURÜCK ZUR SELBEN FRAGE (23.10.2026, v710). Elias um 23:38:50: „ich war eben im
     hörmodus und habe die antwort geklickt und habe dann eine vokabel im wörterbuch
     nachgeguckt, als ich dann wieder zu dem hören gekommen bin wurden mir nicht mehr die
     altern vokabeln angezeigt sondern die näcshte runde. das möchte ich nicht."
     Bis v709 begann JEDES Betreten mit naechsteHoerfrage(): die Frage, an der er war, samt
     ihren fünf Antworten und der Lösung, war weg. Jetzt bleibt eine angefangene Frage
     stehen — beantwortet oder nicht —, genau wie die Lernkarte ihre Runde an derselben
     Karte fortsetzt (js/navigation.js). Neu gewürfelt wird nur, wenn es keine Frage gibt
     (erstes Betreten nach dem Start der App) oder wenn ein Wort der Frage nicht mehr zu
     seinem Vorrat gehört (andere Auswahl). Geprüft von test-hoeren-fortsetzen.mjs. */
  if (hoerFrageFortsetzbar()){
    /* Die fortgesetzte Frage gilt als das erste Wort: sie spielt nicht von selbst (seine
       Vorgabe vom 15.09.2026), das nächste nach dem Weitertippen wieder schon. */
    HOER_ERSTES_WORT = false;
    hoerStandSchreiben();
    hoerZielPruefen();
    return;
  }
  HOER.richtig = 0; HOER.gesamt = 0;
  naechsteHoerfrage();
  /* ⭐ Der dritte Weg, und der einzige, der einen App-Neustart ueberlebt:
     `HOER.zielOffen` liegt nur im Arbeitsspeicher, der `einmalig`-Riegel
     dagegen in localStorage. Wer im Geh-Modus sein Ziel erreicht und die App
     schliesst, bekommt seine Feier beim naechsten Oeffnen. */
  hoerZielPruefen();
}
