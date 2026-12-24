/* kategorien.js -- Kategorien, Wortliste, Ziehen und Ablegen
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== ⭐⭐ FORTSCHRITT JE KAPITEL (15.09.2026) ==============

   Die Kapitelliste zeigte bis heute nur eine nackte Zahl: „Kap. 5 — 14". Das
   sagt, wie viele Wörter drin sind, nicht wie weit man ist. Ein Kapitel, das
   ganz sitzt, sah aus wie eines, das nie angefasst wurde.

   ⛔ WELCHE WÖRTER ZÄHLEN — Elias' Regel im Wortlaut:
     „bei den kapiteln die die ich noch nicht angefangen habe weil ich einfach
      noch nicht bei einem kapitel bin sollten gar keinen ring anzeigen. nur
      sobald dort wirklich mindestens ein wort ist welches abgefragt wird soll
      ein ring angezeigt werden. sollten es dort jedoch nur wörter geben die
      ich eigenhändig früher freigeschalten habe noch bevor ich das kapitel
      freigeschalten habe sollen die gesamtheit der freigeschalteten wörter
      100% ergeben und dann abhängig davon wie viele wörter ich kann der ring
      hoch gehen. sollte ich aber dann das kapitel freischalten muss natürlich
      wieder alle wörter gelten."

   Also: Der Nenner ist das, was WIRKLICH abgefragt wird — nicht, was
   theoretisch im Kapitel steht.

   ⚠️ Der Einbruch beim Freischalten ist gewollt. Kapitel 24 mit drei einzeln
   freigeschalteten Wörtern steht bei zwei Dritteln; nach dem Freischalten
   zählen alle 19, und derselbe Ring fällt auf ein Zehntel. Elias dazu: „ja
   finde ich auch, so sollte auch sein."

   ⛔⛔ UND „IM KASTEN" HEISST NICHT „SITZT". Gemessen wird der Leitner-
   Füllstand, keine Schwelle: js/kern.js hält aus der ADHS-Recherche fest, dass
   Hulme u. a. 2019 KEINEN Schwellenwert fanden, ab dem ein Wort sitzt — der
   Zusammenhang ist linear, jeder Kontakt trägt seinen Anteil. Eine Anzeige
   „18 von 23 sitzen" würde eine Grenze erfinden, die die eigene Recherche
   verworfen hat. [[vokabeln_sind_der_teuerste_teil]] */
function kapitelFortschritt(ch, words){
  if (!Array.isArray(words) || !words.length) return '';
  /* Der Nenner: was aus diesem Kapitel überhaupt abgefragt wird. */
  /* ⭐ `istBekannt()` ist genau diese Frage und beantwortet sie schon:
     Lernbestand, einzeln freigeschaltet, eigene Auswahl, freigeschaltetes
     Kapitel — alles in einer Funktion (js/kern.js:147). Eine zweite Fassung
     hier wäre eine zweite Wahrheit. [[dieselbe_frage_zwei_antworten]] */
  const zaehlbar = (typeof istBekannt === 'function')
    ? words.filter(istBekannt) : [];
  if (!zaehlbar.length) return '';          /* kein Wort dabei → kein Balken */

  /* Füllstand aus den Leitner-Boxen. Box 1 ist der Anfang, die höchste Box das
     Ende (seit v603 Box 7, vorher Box 5 — `stufen` liest INTERVALS);
     ein nie abgefragtes Wort steht auf 0, nicht auf Box 1 — sonst wäre ein
     unangetastetes Kapitel schon zu einem Viertel gefüllt. */
  const stufen = (typeof INTERVALS === 'object') ? Object.keys(INTERVALS).length : 5;
  let summe = 0, begonnen = 0;
  zaehlbar.forEach(w => {
    const p = (typeof PROGRESS === 'object') ? PROGRESS[w.id] : null;
    if (!p) return;
    begonnen++;
    summe += Math.max(0, Math.min((Number(p.box) || 1) - 1, stufen - 1));
  });
  const anteil = summe / (zaehlbar.length * (stufen - 1));
  const proz = (typeof ringBogen === 'function') ? ringBogen(anteil) : anteil * 100;

  const text = !begonnen
    ? 'noch nicht begonnen'
    : Math.round(anteil * 100) + ' % gelernt'
      + (zaehlbar.length < words.length
          ? ' · ' + zaehlbar.length + ' von ' + words.length + ' freigeschaltet' : '');

  return '<div class="kap-balken"><i style="width:' + proz + '%"></i></div>'
       + '<div class="kap-stand">' + text + '</div>';
}

/* ===================== CATEGORIES ===================== */
document.querySelectorAll('.cat-tab').forEach(tab=>{
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.cat-tab').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.cat-pane').forEach(p=>p.classList.add('hidden'));
    document.getElementById('catPane-'+tab.dataset.cattab).classList.remove('hidden');
  });
});

/* ⛔ renderCustomCats() ist seit dem 11.09.2026 weg — mit dem Reiter „Eigene"
   (Elias: „weil ich das wirklich nicht nutze"). Seine gespeicherten
   Kategorien bleiben: renderWortfeldCats() zeigt sie weiter mit Stern oben in
   den Wortfeldern, openWordList('cat:…') öffnet sie, der Abgleich trägt sie. */
function renderCategories(){
  renderChapterCats();
  renderWortfeldCats();
}

function renderChapterCats(){
  /* Die Kapitelliste kommt jetzt aus dem aktiven Buch - fest 1-9 stimmte nur
     fuer Madina 1 und auch dort nur fuer die freigeschalteten Kapitel. */
  /* ⭐ „Eigene Vokabeln" und die Fachbegriffe stehen seit dem 18.08.2026 GANZ
     OBEN, mit Stern - vorher hingen sie hinter allen 24 Kapiteln.

     Elias: „in der vokabeltrainer app kann ich anscheinend keine eigenen
     begriffe rein machen. die funktion ging mal aber ich finde sie nirgends."

     ⭐ Nachgemessen: die Funktion war die ganze Zeit da. „Eigene Vokabeln" war
     die **26. von 27 Zeilen**, und das Eingabefeld darin (348 px, fuenf Felder)
     erscheint erst, wenn man die Liste geoeffnet hat. Nicht kaputt, sondern
     unauffindbar - und unauffindbar ist fuer ihn dasselbe wie kaputt.

     Dieselbe Entscheidung wie am 29.07.2026 bei den eigenen Kategorien, die er
     ausdruecklich oben haben wollte: seine eigenen sind ihm wichtiger als die
     automatischen, denn er hat sie ja gerade deshalb angelegt. */
  /* ⭐ Seit dem 20.08.2026 nur noch EIN Eintrag. Elias: „ich finde die
     kategorie ,,fachbegriffe" unnötig … sie sollen alle unter eigene
     vokabeln sein." Die fünfzehn Begriffe tragen jetzt selbst chapter
     'personal' und stehen damit in derselben Liste wie seine eigenen
     Wörter — es gibt keine zweite Kachel mehr. */
  /* ⛔⛔ JEDES BUCH, DAS ER LERNT, MIT ALLEN SEINEN KAPITELN (23.09.2026).

     Elias mit einem Bild dieser Liste (Madina 1, Kapitel 16 bis 24): „die
     vokabeln gehen nur bis medina 24, ich bin aber bayna yadayk." Und gleich
     danach: „am besten sobald ich neues buch freischalte soll neues buch kommen
     und alle kapteln gezeigt werden da".

     Hier stand `kapitelDesBuchs()` OHNE Buch — also nur das ERSTE gewählte
     (aktivesBuch(), js/buecher.js sagt selbst: „nur noch für Beschriftungen").
     Und die Zeilen zählten `w.chapter === ch` über ALLE gewählten Bücher.
     Gemessen mit seinem Stand (Madina 1 + Bayna Yadayk 1): 25 Zeilen, alle 17
     Kapitel von Bayna Yadayk fehlten, und 17 Madina-Zeilen zeigten eine falsche
     Zahl — „Kap. 1 — 53" statt 28, weil Bayna Yadayk Kapitel 1 mitgezählt war.
     Madina 2 anzutippen änderte an der Liste nichts.

     ⭐ Jetzt je Buch aus aktiveBuecher() eine Überschrift und darunter
     kapitelDesBuchs(buch) — ALLE Kapitel dieses Buchs, nicht nur die gewählten
     (dieselbe Entscheidung wie bei kapitelDesBuchs vom 30.07.: „es sollten alle
     kapitel zur verfuegung stehen"). Schaltet er ein Buch dazu, zieht
     nachAuswahlwechsel() diese Liste nach: das Buch steht ohne Neuladen da.
     ⚠️ Die Kapitelnamen (CHAPTER_NAMES) kommen aus dem Madina-Schlüssel 1 und
     gelten nur für Madina 1. Für die anderen Bücher bleibt die Nummer — einen
     Namen zu erfinden verbietet E.1.
     ⚠️ Der Schlüssel heißt jetzt `chapter:<buch>:<kapitel>`; openWordList()
     versteht beide Formen. */
  const eigeneOben = ['personal'];
  const chapters = [...eigeneOben, ...aktiveBuecher().flatMap(buch =>
    [{ kopf: buch }, ...kapitelDesBuchs(buch).map(ch => ({ buch, ch }))])];
  /* Kapitel 12 wäre sonst „Kap. 12" ohne Hinweis darauf, wie weit es sitzt.
     Der Balken steht zwischen Titel und Unterzeile — siehe kapitelFortschritt(). */
  const alleWoerter = buchVokabeln();   // einmal, nicht je Kapitel (23.12.2026)
  const html = chapters.map(eintrag=>{
    if (eintrag.kopf) return `<div class="kap-buch">${escapeHtml(buchTitel(eintrag.kopf))}</div>`;
    const buch = (typeof eintrag === 'object') ? eintrag.buch : null;
    const ch = (typeof eintrag === 'object') ? eintrag.ch : eintrag;
    const words = alleWoerter.filter(w=>w.chapter===ch && (!buch || w.book===buch));
    const name = (!buch || buch === 'madina-1') ? CHAPTER_NAMES[ch] : null;
    /* „Koran häufigste" (11.10.2026): ein Stück heißt nach seinen Plätzen
       („Platz 31–60"), nicht „Kap. 2" — koranStueck() in js/buecher.js. */
    const koranStk = (buch && typeof koranStueck === 'function') ? koranStueck(buch, ch) : '';
    const eigen = eigeneOben.includes(ch);
    /* Die Unterzeile sagt, was man dort TUN kann. Ohne sie ist „Eigene
       Vokabeln" nur eine Liste, und dass das Eingabefeld dahinter liegt, steht
       nirgends - genau daran ist er gescheitert. */
    const unterzeile = ch === 'personal'
      ? `<div class="list-row-sub">Hier trägst du eigene Wörter ein</div>`
      /* ⚠️ Hier standen erst zwei arabische Begriffe als Beispiel. Im
         Bildschirmfoto zerfiel die Zeile: arabischer Text mitten in einem
         deutschen Satz kehrt die Reihenfolge um, und das Komma dazwischen ist
         richtungsneutral und wandert. Rein deutsch ist hier das Richtige - die
         Begriffe selbst stehen ja eine Zeile weiter in der Liste. */
      : '';
    const label = eigen
      ? `<span class="eigen-stern">★</span><span>${name || ch}</span>`
      : koranStk ? `<span>Platz ${koranStk}</span>`
      : `<span>Kap. ${ch}${name ? ' — ' + name : ''}</span>`;
    return `<div class="list-row${eigen ? ' list-row-eigen' : ''}" data-openlist="chapter:${buch ? buch + ':' : ''}${ch}">
      <div class="list-row-haupt">
        <div class="list-row-title">${label}</div>
        ${kapitelFortschritt(ch, words)}
        ${unterzeile}
      </div>
      <div class="list-row-count">${words.length}</div>
    </div>`;
  }).join('');
  document.getElementById('catPane-chapters').innerHTML = html;
}

/* Wortfelder statt Wurzeln (Elias, 29.07.2026: "3 random arabische Buchstaben
   machen fuer mich als Wortstamm keinen Sinn"). Die Reihenfolge kommt aus
   wortfelder-data.js und ist bewusst NICHT nach Groesse sortiert: dort stehen
   erst die Wortarten, dann die Sachgebiete - eine Sortierung nach Anzahl
   wuerfelte "Verben" und "Farben" beliebig durcheinander.
   "Noch ohne Wortfeld" haengt sich hinten an und wird gedaempft dargestellt. */
function renderWortfeldCats(){
  const felder = wortfelder();
  const reihenfolge = (typeof WORTFELDER !== 'undefined') ? WORTFELDER.map(f=>f.name) : [];
  const namen = reihenfolge.filter(n => felder[n] && felder[n].length);
  if (felder[OHNE_WORTFELD]) namen.push(OHNE_WORTFELD);

  /* Elias' eigene Kategorien stehen GANZ OBEN und mit Stern - er hat am
     29.07.2026 zwischen zwei Moeglichkeiten die hier gewaehlt ("Moeglichkeit
     B"). Warum oben und nicht unten: seine eigenen sind ihm wichtiger als die
     automatischen, denn er hat sie ja gerade deshalb angelegt, weil ihm bei den
     automatischen etwas fehlte.

     Eine eigene Kategorie mit demselben Namen wie ein Wortfeld ("Tiere") ist
     KEIN Fehlerfall - der Stern unterscheidet sie, und die Zeilen zeigen auf
     verschiedene Schluessel (cat: gegen feld:).

     Leere eigene Kategorien werden mitgezeigt, im Unterschied zu leeren
     Wortfeldern: ein leeres Wortfeld ist nur eine Luecke in der Tabelle, eine
     leere eigene Kategorie hat Elias absichtlich angelegt und wartet darauf,
     gefuellt zu werden. Sie zu verstecken saehe aus wie ein Datenverlust. */
  const eigene = (typeof CUSTOM_CATS !== 'undefined' ? CUSTOM_CATS : []).map(cat=>
    `<div class="list-row list-row-eigen" data-openlist="cat:${escapeHtml(String(cat.id))}">
      <div class="list-row-title"><span class="eigen-stern">★</span><span>${escapeHtml(cat.name)}</span></div>
      <div class="list-row-count">${cat.wordIds.length}</div>
    </div>`).join('');

  const felderHtml = namen.map(name=>{
    const ids = felder[name];
    const rest = name === OHNE_WORTFELD;
    return `<div class="list-row${rest ? ' list-row-rest' : ''}" data-openlist="feld:${name}">
      <div class="list-row-title"><span>${escapeHtml(name)}</span></div>
      <div class="list-row-count">${ids.length}</div>
    </div>`;
  }).join('');

  /* Sagen, WORAUS die Felder gebaut sind. Ohne diese Zeile ist nicht zu sehen,
     warum unter "Tiere" nur ein Teil der Tiere des Buchs steht - und genau so
     eine unsichtbare Einschraenkung hat Elias heute schon einmal als Fehler
     gemeldet. */
  const umfang = (typeof freigeschalteteBeschriftung === 'function') ? freigeschalteteBeschriftung() : null;
  const kopf = umfang
    ? `<div class="pane-hinweis">Nur Wörter, die du kennst: ${escapeHtml(umfang)} und deine eigenen.</div>`
    : '';

  document.getElementById('catPane-roots').innerHTML = kopf +
    ((eigene || felderHtml)
      ? eigene + felderHtml
      : '<div class="empty-state">Für dieses Buch sind noch keine Wortfelder belegt.</div>');
}

document.querySelectorAll('[data-openlist]').forEach(()=>{}); // delegated below
document.getElementById('main').addEventListener('click', (e)=>{
  const row = e.target.closest('[data-openlist]');
  if (row) openWordList(row.dataset.openlist);
});

function openWordList(key){
  let words, title;
  if (key.startsWith('chapter:')){
    /* ⭐ Seit dem 23.09.2026 `chapter:<buch>:<kapitel>` — vorher nur
       `chapter:<kapitel>`, und die Liste mischte die Bücher: „Kapitel 1" zeigte
       28 Wörter aus Madina 1 und 25 aus Bayna Yadayk 1 unter dem Madina-Namen
       (gemessen mit seinem Stand). `chapter:personal` bleibt, wie es ist; ein
       Schlüssel ohne Buch gilt für das erste gewählte, nie mehr für alle. */
    const teile = key.split(':');
    const ch = teile[teile.length - 1];
    const chNum = (ch==='personal') ? ch : Number(ch);
    const buch = (ch==='personal') ? null : (teile.length > 2 ? teile[1] : aktivesBuch());
    words = buchVokabeln().filter(w=>w.chapter===chNum && (!buch || w.book===buch));
    /* CHAPTER_NAMES kommt aus dem Madina-Schlüssel 1 und gilt nur für Madina 1.
       Für alle übrigen Bücher bleibt die Nummer - einen Namen zu erfinden
       verbietet E.1. */
    const kapName = (!buch || buch === 'madina-1') ? CHAPTER_NAMES[chNum] : null;
    const koranStk = (buch && typeof koranStueck === 'function') ? koranStueck(buch, chNum) : '';
    title = (ch==='personal')
      ? (kapName || ch)
      : buchTitel(buch) + ' · ' + (koranStk ? `Platz ${koranStk}`
          : kapName ? `Kapitel ${ch} — ${kapName}` : `Kapitel ${ch}`);
  } else if (key.startsWith('feld:')){
    /* Nicht an ':' zerlegen und das zweite Stueck nehmen - Feldnamen duerfen
       ein '&' und theoretisch auch weitere Zeichen enthalten ("Familie &
       Menschen"). Nur das Praefix abschneiden. */
    const name = key.slice('feld:'.length);
    const ids = new Set(wortfelder()[name] || []);
    words = buchVokabeln().filter(w=>ids.has(w.id));
    title = name;
  } else if (key.startsWith('cat:')){
    const cat = CUSTOM_CATS.find(c=>c.id===key.split(':')[1]);
    words = cat ? cat.wordIds.map(byId).filter(Boolean) : [];
    title = cat ? cat.name : 'Kategorie';
  } else if (key === 'neu'){
    words = bekannteVokabeln().filter(nochNeu);
    title = 'Noch neu';
  } else if (key.startsWith('box:')){
    const boxNum = Number(key.split(':')[1]);
    words = buchVokabeln().filter(w=>PROGRESS[w.id] && PROGRESS[w.id].box===boxNum && !nochNeu(w));
    /* Das Intervall gehört in die Überschrift (18.08.2026, Elias' Wunsch nach
       Transparenz). Aus INTERVALS gelesen, nicht hier noch einmal getippt. */
    const t = INTERVALS[boxNum];
    title = `Box ${boxNum} — ${t === 0 ? 'heute fällig' : t === 1 ? 'nach 1 Tag' : `nach ${t} Tagen`}`;
  } else if (key==='quran'){
    words = buchVokabeln().filter(w=>w.quran);
    title = 'Vokabeln im Quran';
  } else { words=[]; title=''; }

  AKTUELLE_LISTE = key;
  BOX_AUSWAHL = new Set();
  document.getElementById('wordlistTitle').textContent = title;
  /* escapeHtml auch hier. Bis zum 04.08.2026 stand `${w.ar}` unmaskiert im
     innerHTML. Bei den Buchvokabeln faellt das nicht auf, aber eigene Vokabeln
     tippt Elias selbst ein - ein '<' darin haette die Liste zerlegt. Im
     Quran-Teil war derselbe Fehler am 30.07. schon behoben, hier nicht. */
  /* ⚠️ Seit dem 18.08.2026 hat das Auswaehlen ein EIGENES Kaestchen. Vorher war
     die ganze Zeile der Schalter; jetzt oeffnet ein Tipp auf die Zeile die
     Wortkarte, und beides braucht getrennte Flaechen. Bewusst zwei feste
     Bedeutungen statt eines Auswahl-Modus: „mal dies, mal das, je nachdem ob
     schon etwas markiert ist" waere an derselben Stelle unvorhersehbar. */
  document.getElementById('wordList').innerHTML = words.map(w=>`
    <div class="word-list-item waehlbar" data-wordid="${escapeHtml(String(w.id))}">
      <button class="wl-wahl" data-wahl aria-label="Zum Verlegen auswählen">
        <span class="kasten"><svg class="ic"><use href="#ic-check"/></svg></span>
      </button>
      <div class="wl-text"><div class="wl-ar">${escapeHtml(w.ar)}</div><div class="wl-de">${escapeHtml(w.de)}</div></div>
      <span class="wl-box">Box ${Number(PROGRESS[w.id] && PROGRESS[w.id].box) || 1}</span>
    </div>
  `).join('') || '<div class="empty-state">Keine Wörter in dieser Kategorie.</div>';
  document.getElementById('personalVocabAddForm').style.display = key==='chapter:personal' ? 'flex' : 'none';
  zeichneBoxAuswahl();
  showScreen('wordlist');
}

/* ---------- Woerter in eine andere Leitner-Box verlegen ----------

   Elias' Wunsch vom 04.08.2026: "Ich will Woerter aus den Boxen selbstaendig in
   andere Boxen verlegen koennen."

   Dieselbe Geste wie beim Einsortieren in eigene Kategorien: antippen,
   markieren, unten das Ziel antippen. Bewusst KEIN Ziehen und Ablegen - die
   ausfuehrliche Begruendung steht weiter unten („Einsortieren durch ANTIPPEN") und gilt hier
   unveraendert, denn die Wortliste rollt genauso.

   ⚠️ Warum nextReview mitgesetzt werden MUSS: Die Box allein bestimmt nicht,
   wann eine Karte wieder drankommt - das tut nextReview (siehe dueWords() in
   kern.js). Ohne die zweite Zeile laege ein Wort in Box 5 und waere trotzdem
   morgen wieder faellig; der Umzug waere dann nur ein anderes Etikett.
   INTERVALS[1] ist 0, ein Wort zurueck in Box 1 ist also sofort wieder dran -
   genau so ist "ich kann das doch nicht" gemeint. */
let BOX_AUSWAHL = new Set();
let AKTUELLE_LISTE = '';

function boxAuswahlLeer(){
  BOX_AUSWAHL = new Set();
  zeichneBoxAuswahl();
}

function zeichneBoxAuswahl(){
  document.querySelectorAll('#wordList .word-list-item').forEach(zeile =>
    zeile.classList.toggle('gewaehlt', BOX_AUSWAHL.has(zeile.dataset.wordid)));

  const leiste = document.getElementById('boxZielLeiste');
  if (!leiste) return;
  const n = BOX_AUSWAHL.size;
  leiste.classList.toggle('hidden', n === 0);
  /* Platz unter der Liste schaffen, solange die Leiste steht - sie liegt fest
     ueber der Navigation und verdeckt sonst genau die Zeilen, die man gerade
     markiert hat. */
  const bildschirm = document.getElementById('screen-wordlist');
  if (bildschirm) bildschirm.classList.toggle('leiste-offen', n > 0);
  if (!n) return;

  document.getElementById('boxAuswahlZahl').textContent =
    n === 1 ? '1 Wort ausgewählt' : `${n} Wörter ausgewählt`;

  /* ⭐ Wie viele der markierten Wörter sind noch gar nicht dran? */
  const zu = [...BOX_AUSWAHL].filter(id => {
    const w = byId(id);
    return w && brauchtFreischalten(w);   /* auch neue Wörter in offenen Kapiteln (js/kern.js) */
  });
  const freiKnopf = document.getElementById('btnBoxFreischalten');
  if (freiKnopf){
    freiKnopf.classList.toggle('hidden', !zu.length);
    freiKnopf.textContent = zu.length === 1 ? '1 freischalten' : `${zu.length} freischalten`;
  }

  /* Die Faelligkeit steht mit am Knopf. Ohne sie ist "Box 4" eine blosse
     Nummer - mit "in 7 Tagen" sagt der Knopf, was er bewirkt. */
  const tage = t => t === 0 ? 'sofort' : t === 1 ? 'morgen' : `in ${t} Tagen`;
  document.getElementById('boxZiele').innerHTML =
    /* v603: alle Boxen aus INTERVALS, also bis Box 7 (Plan-Punkt g: er schiebt
       seine sicheren Wörter selbst nach Box 6 und 7). */
    Object.keys(INTERVALS).map(Number).map(b =>
      `<button class="kat-ziel" data-boxziel="${b}">Box ${b}<span class="box-ziel-tage"> · ${tage(INTERVALS[b])}</span></button>`
    ).join('');
}

/* Ein Tipp auf das Kaestchen markiert, ein Tipp auf den Rest der Zeile oeffnet
   die Wortkarte. */
document.getElementById('wordList').addEventListener('click', (e)=>{
  const zeile = e.target.closest('.word-list-item');
  if (!zeile || !zeile.dataset.wordid) return;
  const id = zeile.dataset.wordid;
  if (e.target.closest('[data-wahl]')){
    if (BOX_AUSWAHL.has(id)) BOX_AUSWAHL.delete(id); else BOX_AUSWAHL.add(id);
    zeichneBoxAuswahl();
    return;
  }
  zeigeWortKarte(id);
});

document.getElementById('btnBoxFreischalten').addEventListener('click', ()=>{
  const zu = [...BOX_AUSWAHL].filter(id => { const w = byId(id); return w && brauchtFreischalten(w); });
  if (!zu.length) return;
  const nurNeu = zu.every(id => istBekannt(byId(id)));   /* vor dem Freischalten fragen */
  zu.forEach(id => setzeEinzelnFrei(id, true));
  /* ⚠️ Lernvorrat, Kategorien, Wortfelder und Statistik hängen alle an
     derselben Prüfung — ohne diesen Aufruf stünden sie mit der alten Liste da. */
  if (typeof nachAuswahlwechsel === 'function') nachAuswahlwechsel();
  zeichneBoxAuswahl();
  toast(`${zu.length} ${zu.length===1?'Wort ist':'Wörter sind'} freigeschaltet — ${nurNeu ? 'als Nächstes dran, in Box 1' : 'der Rest des Kapitels bleibt zu'}.`);
});

document.getElementById('boxZiele').addEventListener('click', (e)=>{
  const knopf = e.target.closest('[data-boxziel]');
  if (!knopf || !BOX_AUSWAHL.size) return;
  const ziel = Number(knopf.dataset.boxziel);
  let bewegt = 0, schonDrin = 0;

  /* ⛔⛔ GESPERRTE WÖRTER BEIM VERLEGEN MITNEHMEN. Ohne das wäre der Umzug
     eine Scheinhandlung: das Wort stünde in Box 5 und käme trotzdem nie dran,
     weil passtZurAuswahl() es vorher aussortiert. Nichts würde melden, dass
     der Knopf wirkungslos war — und genau diesen Weg geht Elias gerade
     („ich schalte gerade ein paar wörter aus kapitel 24 frei … und will sie
     direkt in box 5 packen"). Der Toast unten nennt es, damit es keine stille
     Nebenwirkung ist. */
  let mitFreigeschaltet = 0;
  BOX_AUSWAHL.forEach(id => {
    const wort = byId(id);
    if (wort && typeof istBekannt === 'function' && !istBekannt(wort)
        && typeof setzeEinzelnFrei === 'function'){
      setzeEinzelnFrei(id, true);
      mitFreigeschaltet++;
    }
  });

  BOX_AUSWAHL.forEach(id => {
    /* Ein Wort ohne Fortschrittseintrag gibt es (die Liste zeigt dann "Box 1"
       als Anzeige). Beim Verlegen wird der Eintrag angelegt, sonst ginge der
       Umzug ins Leere. */
    if (!PROGRESS[id]) PROGRESS[id] = { box:1, nextReview: todayStr(0), correct:0, wrong:0 };
    if (PROGRESS[id].box === ziel){ schonDrin++; return; }
    PROGRESS[id].box = ziel;
    PROGRESS[id].nextReview = todayStr(INTERVALS[ziel]);
    /* Auch ein Verschieben von Hand ist eine Aenderung am Wort und braucht
       einen Stempel - sonst gewinnt beim Abgleich die aeltere Fassung des
       anderen Geraets. Siehe js/sync.js. */
    PROGRESS[id].ts = Date.now();
    bewegt++;
  });
  saveProgress();

  /* Die Liste NICHT neu aufbauen - das setzt die Rollposition auf den Anfang
     zurueck, und dann sucht man nach jedem Umzug die Stelle wieder. Stattdessen
     nur die Etiketten nachziehen. Einzige Ausnahme: In einer Box-Liste gehoert
     ein verlegtes Wort nicht mehr dazu, dort verschwindet die Zeile. */
  const istBoxListe = AKTUELLE_LISTE.startsWith('box:');
  BOX_AUSWAHL.forEach(id => {
    const zeile = document.querySelector(`#wordList .word-list-item[data-wordid="${CSS.escape(id)}"]`);
    if (!zeile) return;
    if (istBoxListe && Number(AKTUELLE_LISTE.split(':')[1]) !== ziel){ zeile.remove(); return; }
    if (AKTUELLE_LISTE === 'neu' && ziel > 1){ zeile.remove(); return; }
    const etikett = zeile.querySelector('.wl-box');
    if (etikett) etikett.textContent = `Box ${ziel}`;
  });

  boxAuswahlLeer();
  const teile = [];
  if (bewegt)    teile.push(`${bewegt} Wort${bewegt===1?'':'e'} → Box ${ziel}`);
  if (schonDrin) teile.push(`${schonDrin} lag${schonDrin===1?'':'en'} dort schon`);
  /* Die Mitnahme gehört in die Meldung. Eine Nebenwirkung, die niemand nennt,
     ist eine stille Nebenwirkung — und diese hier verändert seinen Lernvorrat. */
  if (mitFreigeschaltet) teile.push(`${mitFreigeschaltet} dabei freigeschaltet`);
  toast(teile.join(' · '));
  /* Die Startseite zeigt die Boxstaende - sonst stimmen sie nach einem Umzug
     nicht mehr mit dem ueberein, was die Wortliste gerade gezeigt hat. */
  if (typeof renderHome === 'function') renderHome();
});

document.getElementById('btnBoxAuswahlAus').addEventListener('click', boxAuswahlLeer);
document.getElementById('btnWordlistBack').addEventListener('click', geheZurueck);
document.getElementById('btnAddPersonalVocab').addEventListener('click', ()=>{
  const ar = document.getElementById('pvAr').value.trim();
  const de = document.getElementById('pvDe').value.trim();
  const sentAr = document.getElementById('pvSentAr').value.trim();
  const sentDe = document.getElementById('pvSentDe').value.trim();
  if (!ar || !de){ toast('Bitte Arabisch und Deutsch ausfüllen'); return; }
  addPersonalVocab({ar, de, sentAr, sentDe});
  document.getElementById('pvAr').value = '';
  document.getElementById('pvDe').value = '';
  document.getElementById('pvSentAr').value = '';
  document.getElementById('pvSentDe').value = '';
  toast('Vokabel hinzugefügt');
  openWordList('chapter:personal');
});

/* ---------- Einsortieren durch ANTIPPEN, nicht durch Ziehen ----------

   ⚠️ Hier stand bis zum 30.07.2026 ein Ziehen-und-Ablegen ueber Pointer-Events,
   zuletzt mit 400 ms Halten davor. Elias hat den Fehler DREIMAL gemeldet, das
   letzte Mal nach meinem Gesten-Fix: "bei der kategorie eigene ist der bug immer
   noch vorhanden. ich kann das wort nicht vernuenftig in die kategorie packen."

   Deshalb ist die Geste ganz weg. Der Grund ist nicht ein Fehler im Code, sondern
   die Aufgabe selbst: Die Wortliste ist auf 38vh gedeckelt und muss rollen. Auf
   einer rollenden Flaeche muessen sich Ziehen und Wischen dieselbe Beruehrung
   teilen, und die Entscheidung faellt aus Zeit und Weg - also aus einer Schaetzung,
   was gemeint war. Jede Verbesserung an dieser Schaetzung verschiebt nur, welcher
   der beiden Faelle daneben liegt. Antippen braucht diese Entscheidung nicht.

   So geht es jetzt:
     1. Woerter antippen - sie werden markiert, mehrere gleichzeitig moeglich.
     2. Unten erscheint eine Leiste mit den Kategorien.
     3. Kategorie antippen - alle markierten Woerter landen dort.
   Ein Wort IN einer Kategorie antippen nimmt es wieder heraus.

   Mehrfachauswahl ist kein Beiwerk: Elias sortiert 171 Woerter ein. Einzeln
   waeren das 171 mal zwei Tipper, mit Auswahl deutlich weniger.

   ⛔ Die Werkbank, fuer die das gebaut war, ist seit dem 11.09.2026 weg (Reiter
   „Eigene", Elias: „weil ich das wirklich nicht nutze"). Der Kommentar bleibt
   stehen, weil seine Begruendung weiter gilt: das Verlegen in andere Boxen
   (BOX_AUSWAHL weiter oben) benutzt dieselbe Antipp-Geste aus demselben Grund.
   [[erledigt_heisst_nicht_wertlos]] */

/* ---------- Die Wortkarte zum Nachschlagen (Elias, 18.08.2026) ----------

   „ich will wenn ich in einer box bin oder auch in den kategorien, dass sich
   die karteikarte öffnet damit ich da auch die vorschläge und den satz sehen
   kann. natürlich soll die box weiterhin frei in andere boxen ver[schieben]
   können … möchte aber im selben modus bleiben. also einfach nur im prinzip
   wie ein pop up der karteikarte."

   ⛔ Sie ruehrt den Leitner-Stand NICHT an - keine Bewertung, keine neue
   Faelligkeit, kein Zaehler. Nachschlagen ist kein Ueben; sonst verschoebe
   jedes Nachsehen den Rhythmus einer Karte. Verlegt wird weiterhin ausschliess-
   lich ueber die Kaestchen und die Leiste unten, genau wie vorher.

   ⚠️ Beide Seiten der Lernkarte stehen untereinander statt hintereinander. Zum
   Nachschlagen ist Umdrehen sinnlos - er weiss ja, welches Wort er angetippt
   hat, er will die Rueckseite sehen. */
let WK_WORT = null;

/* ---------- Eselsbrücke auf der Wortkarte: seine eigene UND die Vorschläge ----------

   ⭐⭐ Elias, 11.10.2026: „wenn ich eine notiz hinzufüge dann will ich das die
   eselsbrücken nicht einfach verschwinden, sie sollen da bleiben auch wenn ich eine
   notiz mache".

   Bis dahin galt hier „seine eigene Notiz schlägt jeden Vorschlag" (Punkt 8 vom
   10.08.2026, harte Rangfolge): sobald er etwas Eigenes schrieb, verschwanden die
   Vorschläge. Von Punkt 8 bleibt der KERN: ein Vorschlag überschreibt seine eigene
   Eselsbrücke nie und wird nie still übernommen. AUFGEHOBEN ist nur das Verdrängen —
   beides steht jetzt untereinander.

   ⭐⭐ DIE REIHENFOLGE — seit dem 12.10.2026 steht der VORSCHLAG zuerst und seine
   eigene DARUNTER. (Vom 11.10. bis zum 12.10.2026 stand seine zuerst; das war mein
   Bau, sein Satz vom 11.10. nannte keine Reihenfolge.) Für die Lernkarte sagte er am
   12.10.2026: „wenn ich eine notiz bei karteikarten habe beim lernen dann will ich
   das die unter dem vorschlag steht …". Auf meine Frage „Soll die Notiz auch auf
   der Infokarte unter die Eselsbrücke?" antwortete er am selben Tag: „ja".
   („Notiz" ist in seinen Wörtern sein eigener Text, „Eselsbrücke" der Vorschlag.)

   Eigene Funktion, damit test-vorschlag-bleibt.mjs sie allein fahren kann.
   ⛔ Neben seiner eigenen ist der Vorschlagskasten KEIN Knopf (`data-wkmerk` fehlt):
   zum Ändern tippt er auf seine eigene; die Blätterknöpfe arbeiten weiter. */
function wkEselsbruecke(w){
  const t = [];
  const notiz = getNote(w.id);
  const liste = (typeof vorschlagsListe === 'function') ? vorschlagsListe(w) : [];
  if (liste.length){
    const nr = gewaehlterVorschlag(w.id, liste.length);
    const huelle = notiz ? 'class="wk-abschnitt" data-wkvorschlag'
      : 'class="wk-abschnitt wk-tippbar" data-wkmerk role="button" tabindex="0" aria-label="Eigene Eselsbrücke schreiben"';
    t.push(`<div ${huelle}>
      <div class="wk-marke"><span>Merkhilfe</span>
        <span>${liste.length>1?`${nr+1} von ${liste.length}`:''}
        ${notiz ? '' : `<span class="wk-stift" aria-hidden="true">${icon('note')}eigene</span>`}</span></div>
      <div class="de">${arabischHervorheben(liste[nr])}</div>
      ${liste.length>1?`<div class="wk-blaettern">
        <button class="btn btn-secondary btn-klein" data-wkblatt="-1">← Vorherige</button>
        <button class="btn btn-secondary btn-klein" data-wkblatt="1">Andere →</button>
      </div>`:''}
    </div>`);
  }
  if (notiz){
    t.push(`<div class="wk-abschnitt wk-tippbar" data-wkmerk role="button" tabindex="0" aria-label="Eselsbrücke ändern">
      <div class="wk-marke"><span>Deine Eselsbrücke</span>
        <span class="wk-stift" aria-hidden="true">${icon('note')}ändern</span></div>
      <div class="de">${arabischHervorheben(notiz)}</div>
    </div>`);
  } else if (!liste.length){
    t.push(`<div class="wk-abschnitt wk-tippbar" data-wkmerk role="button" tabindex="0" aria-label="Eselsbrücke schreiben">
      <div class="wk-marke"><span>Eselsbrücke</span>
        <span class="wk-stift" aria-hidden="true">${icon('note')}schreiben</span></div>
      <div class="de" style="color:var(--text-faint)">Noch keine — schreib dir eine.</div>
    </div>`);
  }
  return t.join('');
}

function baueWortKarte(w){
  const t = [];
  const box = Number(PROGRESS[w.id] && PROGRESS[w.id].box) || 1;

  /* ⭐ Einzeln freigeschaltet? — Elias am 20.08.2026. Beide Angaben werden
     gebraucht und sind NICHT dasselbe: `istBekannt` sagt bereits Ja, sobald
     ein Wort einzeln frei ist. Wer nur danach frägt, könnte den Rückweg nie
     anbieten, weil das Wort dann wie jedes andere aussieht. */
  const wkEinzeln   = (typeof istEinzelnFrei === 'function') && istEinzelnFrei(w);
  const wkNochNicht = (typeof istBekannt === 'function') && !istBekannt(w);
  const wkEigen     = w.chapter === 'personal';
  const wkZu        = kapitelIstZu(w);   /* ohne die Einzel-Freischaltung noch nicht dran (js/kern.js) */
  const wkVor       = vorgeholt(w);      /* kommt als nächstes neues Wort */
  const wkNimmtZurueck = wkEinzeln && (wkZu || wkVor);

  /* ⭐ KOPF DER KARTE, FASSUNG A (24.11.2026), wie Talib (Arabisch-App, Commit aac7a15).
     Elias in der Talib-Sitzung zu drei gezeichneten Fassungen: „ich finde a am besten aber das
     nomen ganz oben steht find ich nicht so gut“, und danach: „lasse in allen apps die karten so
     sein“. Darum: das Wort groß in einem leuchtenden Feld, darunter die Bedeutung, dann EINE
     graue Zeile mit Wortart, Buch · Kapitel und Box (jedes Stück ein eigenes <span>, die Punkte
     setzt das CSS), dann die Taste „Anhören“. Keine Marke über dem Wort.
     Die Reihenfolge vom 18.08.2026 bleibt: „die deutsche übersetzung sollte direkt unter dem
     arabischen sein … die deutsche übersetzung sollte über dem ton zeichen sein." */
  const wkWort = w.sg || w.ar;
  const wkArt = (w.type && w.type !== 'vocab' && w.type !== 'other')
    ? (WORTART_WAHL.find(([k]) => k === w.type) || [])[1] || '' : '';
  /* Lange Ausdrücke kleiner (in Talib gemessen: 46 Zeichen machten den Kopf 645 px hoch). */
  const wkLaenge = String(wkWort).length;
  t.push(`<div class="wk-held${wkLaenge > 24 ? ' wk-sehr-lang' : wkLaenge > 12 ? ' wk-lang' : ''}">
    <button class="icon-btn wk-zu" id="btnCloseWortKarte" aria-label="Schließen"><svg class="ic"><use href="#ic-close"/></svg></button>
    <div class="wk-ar" lang="ar" dir="rtl">${escapeHtml(wkWort)}</div>
    <div class="wk-de">${escapeHtml(w.de)}</div>
    ${w.deNeben ? `<div class="wk-neben">auch: ${escapeHtml(w.deNeben)}</div>` : ''}
    <div class="wk-meta">
      ${wkArt ? `<span class="wk-meta-teil">${escapeHtml(wkArt)}</span>` : ''}
      <span class="wk-meta-teil">${escapeHtml(kapitelBeschriftung(w))}</span>
      <span class="wk-meta-teil">Box ${box}</span>
    </div>
    ${(wkNimmtZurueck || wkNochNicht) ? `<div class="wk-meta wk-meta-hinweis">
      ${wkNimmtZurueck ? `<span class="wk-meta-teil">einzeln freigeschaltet</span>` : ''}
      ${wkNochNicht ? `<span class="wk-meta-teil">noch nicht dran</span>` : ''}
    </div>` : ''}
    <div class="wk-ton">
      <button class="btn btn-primary wk-hoeren" data-wksprich aria-label="Vorlesen"><svg class="ic"><use href="#ic-speaker"/></svg>Anhören</button>
    </div>
  </div>`);

  /* Wurzel und Mehrzahl als zwei Felder (Fassung A). Die Buchstaben der Wurzel führen zur Suche
     mit dieser Wurzel, die alle Wörter der Familie zeigt. Bei Zahlwörtern ist `pl` die Form beim
     weiblichen Nomen, kein Plural — plBeschriftung() in js/kern.js. */
  const wkWurzel = String(w.root || '').trim().split(/\s+/).filter(Boolean);
  const wkFelder = [];
  if (wkWurzel.length) wkFelder.push(`<button class="wk-feldkarte wk-wurzel" data-wkwurzel="${escapeHtml(w.root)}"
      aria-label="Alle Wörter der Wurzel ${escapeHtml(w.root)}">
      <span class="wk-feldname">Wurzel</span>
      <span class="wk-chips" lang="ar" dir="rtl">${wkWurzel.map(b => `<span class="wk-zeichen">${escapeHtml(b)}</span>`).join('')}</span>
      <span class="wk-alle">alle Wörter</span>
    </button>`);
  /* Elias, 20.10.2026: „ich will das hier bei den pluralkarten genauso der singular neben den wurzel
     steht." Seit Fassung A ein Feld neben der Wurzel, so wie die Mehrzahl auf der Einzahlkarte.
     Bewacht von test-plural-karte.mjs (W1). */
  /* Schritt 2 der Karte (24.11.2026, aus Talib 3a5bdfb): auch Weiblich und Weiblich Plural sind eigene Felder
     in derselben, kleineren Größe, keine Pillen mehr darunter. Elias in Talib zur Karte von „Bruder“:
     „vielleicht kann man statt wurzel so groß zu haben da eher dieses männlich und weiblich hinpacken das die
     dann einheitlich groß sind. jetzt sticht das so raus“, zum Bild mit vier Feldern „mach die viel kleiner“,
     und laut der Talib-Sitzung für alle Apps bestätigt. Die Einzahl bleibt direkt neben der Wurzel (unsere
     Regel vom 20.10.2026 oben). Unabhängig von SETTINGS.showPlural: dieser Kasten ist zum Nachschlagen da;
     auf der Lernkarte wäre die Form ein Ratehinweis. */
  const wkForm = (name, wert) => `<div class="wk-feldkarte"><span class="wk-feldname">${escapeHtml(name)}</span><span class="wk-feld-ar" lang="ar" dir="rtl">${wkFormenHtml(wert)}</span></div>`;
  if (w.istPlural && w.sgAr) wkFelder.push(wkForm('Singular', w.sgAr));
  if (w.istGegenwart && w.vgAr) wkFelder.push(wkForm('Vergangenheit', w.vgAr));   // Gegenwartskarte, 30.11.2026
  if (w.pl) wkFelder.push(wkForm(typeof plBeschriftung === 'function' ? plBeschriftung(w) : 'Plural', w.pl));
  if (w.femSg) wkFelder.push(wkForm('Weiblich', w.femSg));
  if (w.femPl) wkFelder.push(wkForm('Weiblich Plural', w.femPl));
  /* Mit den kleineren Kästchen passen vier Buchstaben in ein halbes Feld (in Talib gemessen); ab fünf wird es
     eng. Drei Felder mit Wurzel und Plural: die dritte Form unter der Wurzel, der Plural über beide Zeilen;
     sonst bei ungerader Zahl das letzte Feld über die ganze Breite (Aufteilung von Claude, in Talib). */
  const wkUntereinander = wkFelder.length === 1 || wkWurzel.length > 4;
  const wkPlZweites = wkWurzel.length && w.pl && !(w.istPlural && w.sgAr);
  const wkAufteilung = wkUntereinander ? ' wk-ein-feld'
    : (wkFelder.length === 3 && wkPlZweites) ? ' wk-drei'
    : (wkFelder.length % 2) ? ' wk-ungerade' : '';
  if (wkFelder.length) t.push(`<div class="wk-felder${wkAufteilung}">${wkFelder.join('')}</div>`);

  /* ⭐⭐ WAS IST DIESES WORT? — Elias am 20.08.2026: „ich würde auch gerne bei
     den infokarten, dass ihre funktion auch gezeigt wird also wie zb bei inda
     (bei) soll angezeigt werden das es orts- und zeitangabe ist aber auch das
     es ein genitivpräposition ist … natürlich können bei einigen auch mehr
     stehen, das ist dann auch okay“

     Die Angaben kommen aus funktionenVon() in js/irab.js — aus denselben
     Listen, mit denen der Iʿrāb-Erklärer die Sätze zerlegt. Damit kann die
     Karte nicht etwas anderes behaupten als die Satzanalyse.

     ⚠️ Direkt unter der Bedeutung und ÜBER dem Lautsprecher: die Funktion
     gehört zum Wort, nicht zu den Zusatzangaben weiter unten. */
  /* Seit Fassung A (24.11.2026): was die graue Zeile im Kopf schon sagt („Nomen“), steht hier
     nicht noch einmal; der Lautsprecher ist jetzt die Taste „Anhören“ im Kopf. */
  const wkFunktionen = ((typeof funktionenVon === 'function') ? funktionenVon(w) : []).filter(f => f !== wkArt);
  if (wkFunktionen.length)
    t.push(`<div class="wk-funktionen">` + wkFunktionen.map(f =>
      `<span class="wk-funktion">${arabischHervorheben(f)}</span>`).join('') + `</div>`);

  /* ⭐ DIE EINZAHL NEBEN DER WURZEL, auf jeder Mehrzahlkarte (20.10.2026). Elias um 02:00,
     mit einem Bild der Infokarte von aṣdiqāʾ („Freund (Plural)"), auf der unter dem
     Lautsprecher nur die Wurzel stand: „ich will das hier bei den pluralkarten genauso der
     singular neben den wurzel steht." Genauso wie auf der Einzahlkarte die Mehrzahl neben
     der Wurzel steht. Die Form ist `sgAr` aus bauePluralKarte() in js/kern.js; ändert er
     das Wort, zieht pluralKarteNachziehen() sie sofort mit.
     Seit Fassung A (24.11.2026) stehen Einzahl, Mehrzahl und Wurzel als Felder oben (wkFelder),
     die Einzahl direkt neben der Wurzel. Bewacht von test-plural-karte.mjs (W1).
     Seit Schritt 2 (24.11.2026) stehen auch Weiblich und Weiblich Plural dort als Felder; die Pillen
     „Fem.“ und „Fem. Pl.“ an dieser Stelle sind weg. */
  /* Eselsbruecke: seine eigene Notiz schlaegt jeden Vorschlag - dieselbe harte
     Rangfolge wie auf der Lernkarte (Punkt 8 vom 10.08.2026). */
  /* ⭐ Elias, 18.08.2026: „abgesehen davon kann ich die vorschläge nicht mehr
     abändern wenn ich das wollte." Stimmte: auf der Lernkarte öffnet ein Tipp
     auf den Eselsbrücken-Kasten den Notizeditor, hier gab es nichts dergleichen
     — man konnte nur blättern. Jetzt steht in beiden Fällen ein Stift daneben. */
  /* ⭐⭐ DER GANZE KASTEN IST DER KNOPF — Elias am 20.08.2026: „ich will einfach
     nur aufs textfeld klicken und dann das bearbeiten können, ich will nicht
     auf ‚schreiben‘ oder ‚eigene‘ klicken um da meinen text einfügen zu können
     oder bearbeiten zu können."

     Der Stift daneben bleibt stehen, aber nur noch als Auskunft (`<span>`,
     `aria-hidden`) — er sagt, DASS der Kasten etwas tut. Das Ziel für den
     Daumen ist jetzt der ganze Kasten statt eines 60 px breiten Wortes.

     ⛔ Die Blätterknöpfe liegen INNERHALB dieses Kastens. Ihr Handler steht
     weiter unten im Klick-Ablauf, also muss der Kasten-Handler sie ausnehmen
     — sonst öffnete „Anderer →" das Formular, statt zu blättern. Die Ausnahme
     steht bei `data-wkmerk` im Handler. */
  /* ⭐⭐ Seit dem 11.10.2026 stehen seine eigene Eselsbrücke UND die Vorschläge
     untereinander — der Bau steht in wkEselsbruecke() direkt über dieser Funktion,
     dort auch sein Satz dazu. Der Kommentar oben („schlaegt jeden Vorschlag") gilt
     nur noch im Kern: ein Vorschlag überschreibt seine eigene nie. */
  t.push(wkEselsbruecke(w));

  /* ⭐ NACH HINTEN (26.11.2026) — Elias: „ich möchte vokabeln frei nach hinten packen so das ich sie
     ertsmal lange nicht sehen muss“, zur Länge: „Länge selbst wählen“. Der Platz zwischen Vorschlag und
     Notiz war der, den ich ihm vorher als Beispiel gezeigt hatte. Beim Ansehen dann, mit einem Bild des
     Kastens: „mach das am besten ganz nach unten“ — darum wird er hier nur gebaut und steht als LETZTES auf
     der Karte (zweimal angehängt, weil die Mehrzahlkarte früher zurückkehrt). Die Rechnung steht in
     legeNachHinten() (js/kern.js). Nicht bei einem Wort, das er noch gar nicht hat: das käme ohnehin nicht dran. */
  let wkHinten = '';
  if (!wkNochNicht && typeof NACH_HINTEN_TAGE !== 'undefined'){
    const naechst = PROGRESS[w.id] && PROGRESS[w.id].nextReview;
    const spaeter = naechst && naechst > todayStr(0);
    const datum = spaeter ? naechst.split('-').reverse().join('.') : '';
    wkHinten = `<div class="wk-abschnitt wk-hinten">
      <div class="wk-marke"><span>Nach hinten</span>${spaeter ? `<span class="wk-hinten-stand">wieder am ${datum}</span>` : ''}</div>
      <div class="de">Erst wieder abfragen in …</div>
      <div class="wk-hinten-wahl">${NACH_HINTEN_TAGE.map(n =>
        `<button class="kat-ziel" data-wkhinten="${n}">${n} Tagen</button>`).join('')}</div>
    </div>`;
  }

  /* ⭐⭐ EIGENE NOTIZ — Elias am 20.08.2026: „ich will am besten eine notiz
     funktion haben ähnlich wie die vorschlag funktion … ich wollte eben zu
     ‚die Besitzendung mein‘ als notiz dazu schreiben, dass es das vorherige
     buchstaben mit einem kasrah macht statt dummah, jedoch habe ich aktuell
     kein feld dafür."

     Sie steht ÜBER dem Beispielsatz, nicht unter den Aktionen: was er selbst
     zu einem Wort herausgefunden hat, ist für ihn wichtiger als alles, was die
     App dazu beisteuert.

     ⭐⭐ SIE STEHT IMMER DA, auch leer — Elias eine halbe Stunde später:
     „und die notiz soll so in der infokartei liegen wie die vorschläge. nicht
     so versteckt unten als einzelnen knopf". Mein erster Entwurf zeigte den
     Kasten nur, wenn schon etwas drinstand, und ließ sonst nur einen Knopf
     ganz unten bei „Bearbeiten"/„Löschen". Damit war das Feld genau für den
     Fall unsichtbar, für den er es gebaut haben wollte: wenn ihm beim Ansehen
     einer Karte etwas auffällt und er es aufschreiben will. Ein Kasten, den
     man erst findet, nachdem man ihn benutzt hat, ist kein Feld, sondern ein
     Versteck. Der leere Zustand sagt jetzt dasselbe wie bei der Eselsbrücke:
     hier ist Platz, und er gehört dir.

     `arabischHervorheben` wie bei der Eselsbrücke: er wird arabische Wörter
     hineinschreiben, und die brauchen ihre eigene Schrift und Laufrichtung. */
  const eigeneNotiz = (typeof getNotiz === 'function') ? getNotiz(w.id) : '';
  t.push(`<div class="wk-abschnitt wk-notiz wk-tippbar" data-wknotiz role="button" tabindex="0"
      aria-label="${eigeneNotiz ? 'Notiz ändern' : 'Notiz schreiben'}">
    <div class="wk-marke"><span>Deine Notiz</span>
      <span class="wk-stift" aria-hidden="true">${icon('note')}${eigeneNotiz ? 'ändern' : 'schreiben'}</span></div>
    ${eigeneNotiz
      ? `<div class="de">${arabischHervorheben(eigeneNotiz)}</div>`
      : `<div class="de" style="color:var(--text-faint)">Noch keine — schreib dir auf, was dir an diesem Wort auffällt.</div>`}
  </div>`);

  if (w.sentAr){
    /* ⭐ Sagen, woher der Satz kommt. Ein von der App gebauter Satz ist richtig,
       aber schlicht („Das ist ein Buch.") — wer nicht weiß, dass er von der App
       stammt, hält ihn für etwas Ausgesuchtes und ersetzt ihn nie. */
    t.push(`<div class="wk-abschnitt">
      <div class="wk-marke"><span>Beispielsatz</span>${w.satzAusSchablone ? '<span class="wk-quelle">von der App gebaut</span>' : ''}</div>
      <div class="ar" lang="ar" dir="rtl">${buildSentenceHtml(w, { ohneLuecke:true, karteikarte:true })}</div>
      <div class="de">${escapeHtml(w.sentDe || '')}</div>
    </div>`);
  } else if (w.koranSatz && w.koranSatz.ar && typeof koranSatzHtml === 'function'){
    /* Der Koransatz einer Karte von „Koran häufigste" (koranSatzHtml() in js/lernen.js) — derselbe
       Satz wie auf der Lernkarte, mit Sure und Vers als Quelle. Elias, 23.10.2026: „für die
       koranwörter von den häufigsten gibt es keinen beispielsatz, da kannst du ruhig aus dem koran
       die nehmen vorallem wenn ich sie bereits kenne". */
    t.push(`<div class="wk-abschnitt">
      <div class="wk-marke"><span>Beispielsatz</span><span class="wk-quelle">${w.koranSatz.quelle ? 'aus deiner ' + escapeHtml(w.koranSatz.quelle) : 'aus dem Koran, ' + escapeHtml(w.koranSatz.surah + ' ' + w.koranSatz.ayah)}</span></div>
      <div class="ar" lang="ar" dir="rtl">${koranSatzHtml(w.koranSatz)}</div>
      <div class="de">${escapeHtml(w.koranSatz.de || '')}</div>
    </div>`);
  }

  /* ⛔ HIER STAND DER QURAN-BEZUG. Elias am 20.08.2026: „koranbezug kannst du
     überall weg machen aus den infokarten".

     Der Grund liegt auf der Hand, sobald man seine Karte ansieht: bei لَحْمٌ
     stand al-Wāqiʿah 56:21 — eine Sure, die er nicht auswendig kann. Auswendig
     kann er die Fātiḥa, al-Mulk und die Suren 93–114; alles andere ist für ihn
     ein fremder Vers, der Platz einnimmt und nichts stützt.
     (Stand 20.08.2026. Seit dem 30.09.2026 zählen nur seine Haken plus
     Sure 93 und 94 — werkzeuge/auswendig.js.)
     [[quranbezug_nur_auswendiges]]

     ⚠️ NUR DIE ANZEIGE IN DER WORTKARTE ist weg. Das Feld `w.quran` bleibt in
     den Daten, die Kategorie „Wörter mit Quran-Bezug" (Zeile 266) bleibt, und
     auf der Lernkarte und im Satzmodus hängt es an seinem eigenen Schalter
     `SETTINGS.showQuran`. Wollte er es auch dort weg, ist das ein zweiter
     Handgriff — aber er hat ausdrücklich „aus den infokarten" gesagt. */

  /* Bearbeiten und Loeschen (Elias, 18.08.2026): „ich will auch die vokabeln
     bearbeiten können, alle. aber vorallem will ich auch die möglichkeit haben
     meine eigenen vokabeln auch wieder zu löschen. das kann ich aktuell nicht."

     ⭐ Seit 18.11.2026 hat JEDE Karte den Knopf, auch Buchkarten. Elias: „ich möchte
     die vokabelkarten auch löschen können anstatt nur bearbeiten. füge auch einen
     löschen knopf hinzu" und „Ja, Arabisch auch". Die frühere Sorge (hier stand: eine
     Buchvokabel zu löschen wäre eine Scheinfunktion, der nächste Abzug brächte sie
     zurück) ist gelöst: vt_geloescht wird beim Einhängen der Bücher gelesen
     (js/buecher.js). Mehrzahlkarten sind ausgenommen, ihr Zweig kehrt vorher zurück. */
  /* ⚠️ Auch die Fachbegriffe (18.08.2026, Elias: „fachbegriffe möchte ich auch
     löschen können"). Sie liegen in einer ausgelieferten Datei und werden nicht
     wirklich gelöscht, sondern beim Laden übersprungen — für ihn ist das
     dasselbe. ⛔ Diese Zeile stand zuerst nur auf 'personal', während kern.js
     schon beide erlaubte: der Knopf erschien nie, obwohl die Funktion dahinter
     fertig war. Aufgefallen nur, weil ich es im Browser durchgeklickt habe. */
  /* ⛔ „Auf Original zurück" (24.09.2026): seit speichereWortAenderung() JEDE
     Änderung nach vt_wortAenderungen schreibt, gibt es ein Original auch bei
     seiner arabicroots-Eigenliste und bei den Fachbegriffen — beide stehen in
     einer Datei. Hier stand `!eigen && geaendert`: dort wäre jede Änderung eine
     Einbahnstraße gewesen. Nur ein in der App angelegtes Wort (`p_…`) hat kein
     Original außer sich selbst — dort ändert das Formular den Eintrag direkt. */
  const geaendert = (typeof hatWortAenderung === 'function') && hatWortAenderung(w.id);
  const nurImGeraet = (typeof PERSONAL_VOCAB !== 'undefined') && PERSONAL_VOCAB.some(x => String(x && x.id) === String(w.id));

  /* ⭐⭐ EINZELN FREISCHALTEN — Elias am 20.08.2026: „teilweise benutzt mein
     lehrer begriffe die wir in späteren kapiteln finden … ich möchte aber nur
     die vereinzelnen wörter haben ohne den rest des kapitels zu haben."

     Der Knopf steht in der Wortkarte, weil die Suche schon über den GANZEN
     Bestand geht — auch über zugesperrte Kapitel. Wer نَعْت sucht, findet es
     heute schon; bis jetzt konnte er es nur ansehen und nicht mitnehmen.

     ⭐ Seit dem 19.12.2026 auch bei neuen Wörtern in offenen Kapiteln und bei eigenen Vokabeln: dort holt er das
     Wort nach vorn (brauchtFreischalten() und vorgeholt() in js/kern.js). */
  /* Formkarten (Mehrzahl, Dual, Gegenwart) warten auf ihr Grundwort, auch bei eigenen Vokabeln: sie brauchen den
     Knopf genauso (19.12.2026, siehe pluralBereit in js/kern.js). */
  const wkFormKarte = !!(w.istPlural || w.istDual || w.istGegenwart);
  const wkFreiKnopf = (wkNimmtZurueck
    ? `<button class="btn btn-secondary btn-klein" data-wkeinzeln="0">Freischaltung zurücknehmen</button>`
    : (brauchtFreischalten(w) ? `<button class="btn btn-primary btn-klein" data-wkeinzeln="1">${icon('check')}${!wkNochNicht ? 'Freischalten' : wkFormKarte ? 'Diese Karte freischalten' : 'Nur dieses Wort freischalten'}</button>` : ''));
  /* Kapitel offen, Wort noch neu: es käme irgendwann von selbst, der Knopf holt es nach vorn. */
  const wkNeuHinweis = wkZu ? '' : wkVor ? '<div class="wk-hinweis">Kommt als nächstes neues Wort dran, in Box 1.</div>'
    : (!wkNochNicht && brauchtFreischalten(w)) ? '<div class="wk-hinweis">Neu für dich. Freischalten holt es nach vorn: Es kommt als nächstes neues Wort dran, in Box 1.</div>' : '';
  const wkFormHinweis = !wkFormKarte ? '' : wkNeuHinweis ? wkNeuHinweis
    : wkNochNicht ? '<div class="wk-hinweis">Diese Karte kommt von selbst, sobald ihr Grundwort in Box 2 ist. Freischalten holt sie schon jetzt, sie beginnt dann in Box 1.</div>'
    : wkNimmtZurueck ? '<div class="wk-hinweis">Diese Karte hast du einzeln freigeschaltet.</div>' : '';

  /* ⭐⭐ BOX VON HAND WÄHLEN — Elias am 20.08.2026: „ich will auch, dass wenn
     ich auf einer infokarte von einem wort bin, dass ich sie auch beliebig in
     die boxen packen kann … will sie direkt in box 5 packen."

     Die Fälligkeit steht mit am Knopf, genau wie bei der Mehrfachauswahl in der
     Wortliste: „Box 4" allein ist eine bloße Nummer, „in 7 Tagen" sagt, was
     passiert. ⛔ Pluralkarten bekommen die Reihe auch — sie haben einen eigenen
     Fortschritt und werden einzeln abgefragt. */
  const wkTage = t => t === 0 ? 'sofort' : t === 1 ? 'morgen' : `in ${t} Tagen`;
  t.push(`<div class="wk-abschnitt wk-boxwahl">
    <div class="wk-marke"><span>In welcher Box?</span></div>
    <div class="wk-boxziele">${Object.keys(INTERVALS).map(Number).map(b =>
      `<button class="kat-ziel${b === box ? ' ist-drin' : ''}" data-wkbox="${b}"${b === box ? ' aria-current="true"' : ''}>Box ${b}<span class="box-ziel-tage"> · ${wkTage(INTERVALS[b])}</span></button>`
    ).join('')}</div>
  </div>`);

  /* ⭐ MEHRZAHLKARTEN LASSEN SICH BEARBEITEN (20.10.2026).
     Elias um 02:24: „außerdem will ich auch direkt die pluralkarten bearbeiten können jedoch
     finde ich es gut das wenn ich eine karte in der bedeutung ändere das sich dann auch plural
     ändert also das die zusammenhängen".
     Bis dahin stand hier nur „Zur Grundvokabel", mit der Begründung vom 18.08.2026: die Karten
     werden bei jedem Start aus dem `pl`-Feld der Einzahl neu gebaut, eine Änderung wäre beim
     nächsten Start weg. Das stimmte (im eigenen Edge nachgemessen) und ist jetzt behoben: was
     ihm an der Mehrzahlkarte gehört (MEHRZAHL_EIGENE in js/kern.js), legt
     wendePluralAenderungenAn() nach jedem Neubau wieder darauf. Die arabische Form speichert
     speicherePluralKartenAenderung() als Mehrzahl der Einzahl, damit beide Karten dieselbe zeigen.
     Die eigene Eselsbrücke ging schon immer: sie hängt an der Id, nicht am Datensatz.
     ⚠️ Die Box-Reihe darüber bekommt die Mehrzahlkarte erst seit diesem Tag. Ihr Kommentar sagt
     seit dem 20.08.2026 „Pluralkarten bekommen die Reihe auch", aber der alte Block hier stand
     VOR ihr und kehrte vorher zurück (im eigenen Edge gemessen: 0 Box-Knöpfe auf „Felder
     (Plural)", 7 auf „Feld"). */
  if (w.istPlural){
    t.push(`<div class="wk-aktionen">
      ${wkFreiKnopf}
      <button class="btn btn-secondary btn-klein" data-wkbearbeiten>${icon('note')}Bearbeiten</button>
      <button class="btn btn-secondary btn-klein" data-wkgrundwort="${escapeHtml(w.plVon)}">Zur Grundvokabel</button>
      ${geaendert ? `<button class="btn btn-secondary btn-klein" data-wkzuruecksetzen>Auf Original zurück</button>` : ''}
    </div>
    <div class="wk-hinweis">Diese Karte hängt am Singular: Änderst du dort die Bedeutung, ändert sie sich hier mit.</div>${wkFormHinweis}`);
    t.push(wkHinten);
    return t.join('');
  }
  /* Gegenwartskarte (30.11.2026, aus Talib): wird beim Start aus ihrem Verb gebaut, eine Änderung hätte keinen Ort
     (speichereWortAenderung lehnt '#pr' ab) — darum nur der Weg zum Verb. */
  if (w.istGegenwart){
    t.push(`<div class="wk-aktionen">
      ${wkFreiKnopf}
      <button class="btn btn-secondary btn-klein" data-wkgrundwort="${escapeHtml(w.gwVon)}">Zur Grundvokabel</button>
    </div>${wkFormHinweis}`);
    t.push(wkHinten);
    return t.join('');
  }

  t.push(`<div class="wk-aktionen">
    ${wkFreiKnopf}
    <button class="btn btn-secondary btn-klein" data-wkbearbeiten>${icon('note')}Bearbeiten</button>
    <button class="btn btn-secondary btn-klein wk-loeschen" data-wkloeschen>${icon('trash')}Löschen</button>
    ${(geaendert && !nurImGeraet) ? `<button class="btn btn-secondary btn-klein" data-wkzuruecksetzen>Auf Original zurück</button>` : ''}
  </div>`);

  /* ⭐⭐ WAS FEHLT DIESER KARTE NOCH? — Elias am 20.08.2026: „einfach alles um
     die karteikarte vollständig zu machen".

     ⛔ Die App kann Wurzel, Plural und eine tragende Eselsbrücke nicht selbst
     erzeugen — kein Backend, keine KI, und Geratenes stünde als Tatsache auf
     einer Lernkarte. Was sie kann: sagen, was leer ist, statt es still leer zu
     lassen. Der Knopf führt direkt ins Formular, in dem alle diese Felder
     stehen. */
  const fehlt = (typeof wasFehlt === 'function') ? wasFehlt(w) : [];
  if (fehlt.length && !w.istPlural){
    t.push(`<div class="wk-hinweis wk-unvollstaendig">
      Noch offen: <b>${fehlt.join(', ')}</b>.
      <button class="wk-stift" data-wkbearbeiten>${icon('note')}nachtragen</button>
    </div>`);
  }

  /* Sagen, was der Knopf tut — und vor allem, was er NICHT tut. Ohne den Satz
     läge der Verdacht nahe, damit werde das ganze Kapitel aufgemacht.
     ⚠️ Hier stand bis zum 12.09.2026 „Kategorien" — der Satz zaehlt Orte in der
     App auf, und der Bereich heisst seit dem Tag „Vokabeln" (Begruendung an der
     Kachel in index.html). Ein alter Name in einem Hinweistext schickt ihn
     suchen. */
  if (wkFormKarte) t.push(wkFormHinweis);
  else if (wkNeuHinweis) t.push(wkNeuHinweis);
  else if (wkNochNicht && !wkEigen)
    t.push(`<div class="wk-hinweis">Steht in einem Kapitel, das du noch nicht hast. Freischalten holt <b>nur dieses eine Wort</b> in deine Karteikarten, Vokabeln, Sätze und Statistik — der Rest des Kapitels bleibt zu.</div>`);
  else if (wkNimmtZurueck)
    t.push(`<div class="wk-hinweis">Dieses Wort hast du einzeln freigeschaltet, obwohl sein Kapitel noch zu ist.</div>`);

  t.push(wkHinten);
  return t.join('');
}

/* Das Bearbeitungsformular liegt IN der Wortkarte, nicht in einem zweiten
   Fenster: ein Fenster ueber einem Fenster ist auf dem Handy kaum noch
   wegzutippen, und er soll beim Aendern sehen, was daneben steht. */
/* ---------- Die Wortart als Auswahl (20.08.2026) ----------

   Elias mit einem Bildschirmfoto von لَحْمٌ: „anstatt bei solchen wörtern
   einfach nur wort zu schreiben, schreibe lieber Nomen oder so hin."

   „Wort" stand dort, weil eigene Vokabeln beim Anlegen `type:'vocab'` bekamen
   — das Formular hat nie nach der Wortart gefragt. `erschlosseneWortart()` in
   js/irab.js fängt jetzt die sicheren Fälle ab (alles mit Tanwīn ist ein
   Nomen), aber die ehrliche Lösung ist diese hier: ER weiß es, also fragt ihn
   das Formular.

   ⛔ Die Auswahl steht bei JEDER Vokabel, nicht nur bei den eigenen. Bei einer
   Buchvokabel ist sie eine Korrektur wie jede andere im Formular auch und
   landet in `WORT_AENDERUNGEN` — mit demselben „Auf Original zurück" daneben.
   Die Namen sind die, die auch auf der Karte erscheinen; „Wort" bleibt als
   Möglichkeit stehen, damit ein Datensatz ohne Wortart nicht gezwungen wird,
   eine zu behaupten. */
const WORTART_WAHL = [
  ['noun', 'Nomen'], ['verb', 'Verb'], ['adjective', 'Adjektiv'],
  ['particle', 'Partikel'], ['adverb', 'Adverb'], ['expression', 'Wendung'],
  ['vocab', '(keine Angabe)']
];
function wortartFeld(w){
  const jetzt = w.type || 'vocab';
  /* Ein unbekannter Typ (z. B. 'grammar' oder 'phrase') darf nicht stillschweigend
     auf 'Nomen' springen, nur weil er in der Liste fehlt — dann steht er mit drin. */
  const liste = WORTART_WAHL.some(([k]) => k === jetzt)
    ? WORTART_WAHL : [...WORTART_WAHL, [jetzt, jetzt]];
  return `<label class="wk-feld">
      <span>Wortart</span>
      <select id="wkType">${liste.map(([k, n]) =>
        `<option value="${escapeHtml(k)}"${k === jetzt ? ' selected' : ''}>${escapeHtml(n)}</option>`).join('')}</select>
    </label>`;
}

function baueWortFormular(w){
  const feld = (id, beschriftung, wert, arabisch) => `
    <label class="wk-feld">
      <span>${escapeHtml(beschriftung)}</span>
      <input type="search" enterkeyhint="done" id="${id}" value="${escapeHtml(wert || '')}"
             ${arabisch ? 'lang="ar" dir="rtl"' : ''} autocomplete="off" spellcheck="false">
    </label>`;
  /* ⭐ Eine Mehrzahlkarte zeigt nur, was ihr gehört (20.10.2026, MEHRZAHL_EIGENE in js/kern.js),
     dazu die arabische Form, die als Mehrzahl der Einzahl gespeichert wird. Wortart, Wurzel und
     Plural sind die der Einzahl und werden dort geändert („Zur Grundvokabel"). */
  if (w.istPlural) return `<div class="wk-kopfzeile">
      <div class="wk-marken"><span class="chip chip-chapter">Bearbeiten</span></div>
      <button class="icon-btn" id="btnCloseWortKarte" aria-label="Schließen"><svg class="ic"><use href="#ic-close"/></svg></button>
    </div>
    ${feld('wkAr', 'Arabisch', w.ar, true)}
    ${feld('wkDe', 'Deutsch', w.de, false)}
    ${feld('wkSentAr', 'Beispielsatz Arabisch (optional)', w.sentAr, true)}
    ${feld('wkSentDe', 'Beispielsatz Deutsch (optional)', w.sentDe, false)}
    <div class="wk-aktionen">
      <button class="btn btn-secondary btn-klein" data-wkabbrechen>Zurück zur Karte</button>
    </div>
    <div class="wk-hinweis">Wird beim Zurückgehen und beim Schließen von selbst gespeichert. Die arabische Form ändert sich auch auf dem Singular.</div>`;
  return `<div class="wk-kopfzeile">
      <div class="wk-marken"><span class="chip chip-chapter">Bearbeiten</span></div>
      <button class="icon-btn" id="btnCloseWortKarte" aria-label="Schließen"><svg class="ic"><use href="#ic-close"/></svg></button>
    </div>
    ${feld('wkAr', 'Arabisch', w.ar, true)}
    ${feld('wkDe', 'Deutsch', w.de, false)}
    ${wortartFeld(w)}
    ${feld('wkPl', (typeof plBeschriftung === 'function' && plBeschriftung(w) !== 'Plural' ? 'Form ' + plBeschriftung(w) : 'Plural') + ' (optional)', w.pl, true)}
    ${feld('wkRoot', 'Wurzel (optional, z. B. \u0643 \u062a \u0628)', w.root, true)}
    ${feld('wkSentAr', 'Beispielsatz Arabisch (optional)', w.sentAr, true)}
    ${feld('wkSentDe', 'Beispielsatz Deutsch (optional)', w.sentDe, false)}
    <div class="wk-aktionen">
      <button class="btn btn-secondary btn-klein" data-wkabbrechen>Zurück zur Karte</button>
    </div>
    <div class="wk-hinweis">Wird beim Zurückgehen und beim Schließen von selbst gespeichert.</div>`;
}

/* ---------- Eselsbrücke schreiben oder ändern ----------

   ⛔ Ein LEERES Feld löscht die eigene Notiz und lässt den Vorschlag wieder
   erscheinen. Das ist der Rückweg, ohne den die Funktion eine Einbahnstraße
   wäre — derselbe Gedanke wie bei der Liste in den Einstellungen.

   ⚠️ Vorgefüllt wird ausschließlich mit SEINEM Text, nie mit dem Vorschlag.
   Punkt 8 vom 10.08.2026: ein vorgefüllter Vorschlag wäre die stille
   Übernahme, die es nicht geben soll. Wer den Vorschlag als Grundlage will,
   kopiert ihn bewusst — er steht direkt darüber. */
function baueMerkFormular(w){
  return `<div class="wk-kopfzeile">
      <div class="wk-marken"><span class="chip chip-chapter">Eselsbrücke</span></div>
      <button class="icon-btn" id="btnCloseWortKarte" aria-label="Schließen"><svg class="ic"><use href="#ic-close"/></svg></button>
    </div>
    <div class="wk-ar" lang="ar" dir="rtl" style="font-size:clamp(1.8rem,8vw,2.6rem)">${escapeHtml(w.sg || w.ar)}</div>
    <label class="wk-feld">
      <span>Deine eigene Eselsbrücke — leer lassen, um wieder die Merkhilfe zu sehen</span>
      <textarea id="wkMerkText" rows="5" lang="de" placeholder="Wie merkst du dir dieses Wort?">${escapeHtml(getNote(w.id))}</textarea>
    </label>
    <div class="wk-aktionen">
      <button class="btn btn-secondary btn-klein" data-wkabbrechen>Zurück zur Karte</button>
    </div>
    <div class="wk-hinweis">Wird beim Zurückgehen und beim Schließen von selbst gespeichert.</div>`;
}

/* ---------- Eigene Notiz schreiben oder ändern (20.08.2026) ----------

   ⛔ KEIN Vorschlag und kein vorgefüllter Text. Bei der Eselsbrücke gibt es
   beides zu erklären („leer lassen, um wieder den Vorschlag zu sehen"); hier
   heißt leer schlicht leer, und der Hinweis darunter darf entsprechend kurz
   bleiben.

   Sein eigenes Beispiel steht als `placeholder` da — nicht als Vorgabe, aber
   als Beleg dafür, wofür das Feld gedacht ist. Ein leeres Feld mit „Notiz"
   darüber lässt offen, ob eine Vokabel oder eine Regel hineingehört. */
function baueNotizFormular(w){
  return `<div class="wk-kopfzeile">
      <div class="wk-marken"><span class="chip chip-chapter">Notiz</span></div>
      <button class="icon-btn" id="btnCloseWortKarte" aria-label="Schließen"><svg class="ic"><use href="#ic-close"/></svg></button>
    </div>
    <div class="wk-ar" lang="ar" dir="rtl" style="font-size:clamp(1.8rem,8vw,2.6rem)">${escapeHtml(w.sg || w.ar)}</div>
    <label class="wk-feld">
      <span>Deine Notiz zu diesem Wort — was es tut, was dir aufgefallen ist</span>
      <textarea id="wkNotizText" rows="6" lang="de"
        placeholder="z. B.: macht den Buchstaben davor mit Kasrah statt Dammah">${escapeHtml(typeof getNotiz === 'function' ? getNotiz(w.id) : '')}</textarea>
    </label>
    <div class="wk-aktionen">
      <button class="btn btn-secondary btn-klein" data-wkabbrechen>Zurück zur Karte</button>
    </div>
    <div class="wk-hinweis">Wird beim Zurückgehen und beim Schließen von selbst gespeichert. Arabisches darfst du hineinschreiben — es bekommt seine eigene Schrift.</div>`;
}

/* Formen in den Feldern der Karte (24.11.2026, aus Talib 3a5bdfb): jede Form eine Zeile, nie mitten im Wort
   getrennt. In Talib gemessen: bei 267 von 3225 Formen war das halbe Feld auf 375 px zu schmal, und die Form
   brach mitten im Wort um. Eine zu breite Form wird kleiner gesetzt, bis sie passt (nicht unter 18 px); eine
   Form aus mehreren Wörtern darf an der Lücke umbrechen. */
function wkFormenHtml(wert){
  return formen(wert).map(f => `<span class="wk-form${/\s/.test(f.trim()) ? ' wk-mehrwort' : ''}">${escapeHtml(f)}</span>`).join('');
}
function wkFormenEinpassen(karte){
  karte.querySelectorAll('.wk-form').forEach(f => {
    f.style.fontSize = '';
    const platz = f.parentElement.clientWidth, breite = f.scrollWidth;
    if (!platz || breite <= platz) return;
    const basis = parseFloat(getComputedStyle(f).fontSize);
    f.style.fontSize = Math.max(18, Math.floor(basis * platz / breite)) + 'px';
  });
}
if (typeof document !== 'undefined') {
  const karte = document.getElementById('wortKarte');
  if (karte && typeof MutationObserver === 'function') {
    new MutationObserver(() => wkFormenEinpassen(karte)).observe(karte, { childList: true });
    window.addEventListener('resize', () => { if (!karte.classList.contains('hidden')) wkFormenEinpassen(karte); });
  }
}

function zeigeWortKarte(id){
  const w = byId(id);
  if (!w) return;
  WK_WORT = w;
  const karte = document.getElementById('wortKarte');
  karte.innerHTML = baueWortKarte(w);
  karte.scrollTop = 0;                       /* nicht dort anfangen, wo das letzte Wort aufhoerte */
  karte.classList.remove('hidden');
  document.getElementById('wortKarteBackdrop').classList.remove('hidden');
  overlayAuf('wortKarte');
}

/* ---------- Von selbst speichern (20.08.2026) ----------

   Elias: „ich möchte einfach diese infokarte bearbeiten und dann raus gehen
   (entweder auf das kreuz drücken oder die zurück taste machen) und es soll
   automatisch gespeichert sein ohne das ich auf speichern drücken muss weil oft
   vergesse ich das zu drücken und das ist nervig"

   ⛔ EIN Ort für alle Auswege. Es gibt vier, aus denen man ein offenes Formular
   verlassen kann — Kreuz, Zurück-Taste, Tipp neben die Karte und der Knopf
   „Zurück zur Karte“. Wäre das Speichern an den einzelnen Knöpfen hängen
   geblieben, wäre genau der Weg, den er am häufigsten nimmt, der ungesicherte.

   ⚠️ Erkannt wird das offene Formular an seinen Feldern im DOM, nicht an einer
   Merkvariablen: die Karte wird an mehreren Stellen über innerHTML neu gebaut,
   und eine Variable daneben wäre irgendwann nicht mehr synchron. Was im DOM
   steht, ist immer die Wahrheit.

   ⚠️ Leeres Arabisch oder Deutsch wird NICHT gespeichert — das wäre keine
   Vokabel mehr. Weil es hier keinen Knopf mehr gibt, an dem eine Fehlermeldung
   hängen könnte, sagt es der Toast, und die Karte bleibt unverändert. */
function speichereOffenesFormular(){
  const wert = id => { const e = document.getElementById(id); return e ? e.value.trim() : null; };

  /* a) Das Bearbeitungsformular */
  if (document.getElementById('wkAr') && WK_WORT){
    const ar = wert('wkAr'), de = wert('wkDe');
    if (!ar || !de){ toast('Nicht gespeichert — Arabisch und Deutsch dürfen nicht leer sein'); return 'fehler'; }
    const typ = wert('wkType');
    /* Ein Feld, das im Formular gar nicht steht, zählt nicht als geändert: `wert()` gibt dort
       null. Die Mehrzahlkarte hat weder Plural noch Wurzel noch Wortart (20.10.2026); ohne diese
       Ausnahme hätte jedes Schließen ihres Formulars als Änderung gegolten. */
    const anders = (id, feld) => { const v = wert(id); return v !== null && v !== (WK_WORT[feld] || ''); };
    const geaendert = ar !== (WK_WORT.ar || '') || de !== (WK_WORT.de || '')
      || anders('wkPl', 'pl') || anders('wkRoot', 'root')
      || anders('wkSentAr', 'sentAr') || anders('wkSentDe', 'sentDe')
      || (typ !== null && typ !== (WK_WORT.type || 'vocab'));
    if (!geaendert) return 'nichts';
    speichereWortAenderung(WK_WORT.id, {
      ar, de, pl: wert('wkPl'), root: wert('wkRoot'),
      sentAr: wert('wkSentAr'), sentDe: wert('wkSentDe'),
      ...(typ !== null ? { type: typ } : {})
    });
    zeichneHerkunftNeu();
    toast('Gespeichert');
    return 'gespeichert';
  }

  /* b) Das Eselsbrücken-Formular */
  if (document.getElementById('wkMerkText') && WK_WORT){
    const text = wert('wkMerkText');
    if (text === getNote(WK_WORT.id)) return 'nichts';
    setNote(WK_WORT.id, text);
    toast(text ? 'Eselsbrücke gespeichert' : 'Eigene Eselsbrücke entfernt — die Merkhilfe steht wieder da.');
    return 'gespeichert';
  }

  /* c) Das Notizformular (20.08.2026).
     ⛔ Diese drei Zweige dürfen sich nicht überschneiden: `wkNotizText` gibt es
     nur im Notizformular, `wkMerkText` nur im Eselsbrücken-Formular. Hingen
     beide an derselben Feld-Id, würde der erste Zweig den zweiten still
     schlucken und eine der beiden Eingaben ginge bei jedem Schließen verloren,
     ohne dass irgendetwas meldet. */
  if (document.getElementById('wkNotizText') && WK_WORT){
    const text = wert('wkNotizText');
    if (text === getNotiz(WK_WORT.id)) return 'nichts';
    setNotiz(WK_WORT.id, text);
    toast(text ? 'Notiz gespeichert' : 'Notiz entfernt');
    return 'gespeichert';
  }
  return 'nichts';
}

/* ⭐ NACH LÖSCHEN UND SPEICHERN BLEIBT ER, WO ER WAR (19.10.2026)
   Elias, mit Bild einer leeren Liste ohne Überschrift („Keine Wörter in dieser Kategorie."):
   „ich habe gerade wörter gelöscht und bin jetzt hier gekommen. ich will aber eigentlich in
   die liste da zurück wo ich davor war".
   Ursache: nach dem Löschen (und nach dem Speichern einer Änderung) rief die Wortkarte fest
   openWordList(AKTUELLE_LISTE) — und das WECHSELT auf den Bildschirm der Wortliste. Kam die
   Karte aus einer der beiden Suchen, hatte er dort nie eine Liste geöffnet: AKTUELLE_LISTE war
   leer, und er landete in einer leeren Liste ohne Titel (oder in einer alten Liste).
   Jetzt wird nur neu gezeichnet, was gerade zu sehen ist — gewechselt wird nie. Die
   Wortliste zeichnet openWordList() neu (dort ist er schon, showScreen legt nichts ab), die
   Suchen zeichnen ihre Treffer neu, damit das gelöschte Wort verschwindet. */
function zeichneHerkunftNeu(){
  const aktiv = document.querySelector('.screen.active');
  if (aktiv && aktiv.id === 'screen-wordlist'){
    if (AKTUELLE_LISTE) openWordList(AKTUELLE_LISTE);
    return;
  }
  const sichtbar = id => { const el = document.getElementById(id); return !!el && !el.classList.contains('hidden'); };
  if (sichtbar('sucheTreffer') && typeof zeichneSuche === 'function') zeichneSuche();
  if (sichtbar('alleSucheTreffer') && typeof zeichneAlleSuche === 'function') zeichneAlleSuche();
}

function schliesseWortKarte(){
  /* ⛔ VOR overlayZuUeberHistorie — das kehrt frueh zurueck und alles danach
     liefe beim Zurueckgehen ueber die Geraetetaste nie. Genau der Weg, den er
     im Auftrag ausdruecklich nennt. */
  if (speichereOffenesFormular() === 'fehler') return;
  if (overlayZuUeberHistorie('wortKarte')) return;
  WK_WORT = null;
  document.getElementById('wortKarte').classList.add('hidden');
  document.getElementById('wortKarteBackdrop').classList.add('hidden');
}

/* Von der Wurzel auf der Karte zur Suche mit dieser Wurzel (Fassung A, 24.11.2026, wie Talib
   wkZurWurzel()). ⚠️ Das Schließen läuft meist über history.back() und wirkt erst im nächsten Zug
   (overlayZuUeberHistorie): erst danach die Suche zeigen, sonst nähme das Zurück den neuen
   Bildschirm gleich wieder mit. */
function wkZurWurzel(wurzel){
  if (!wurzel) return;
  const zeigen = () => {
    document.getElementById('alleSuche').value = wurzel;
    if (typeof showScreen === 'function') showScreen('suche');
    if (typeof zeichneAlleSuche === 'function') zeichneAlleSuche();
  };
  const ueberVerlauf = (history.state || {}).overlay === 'wortKarte';
  if (ueberVerlauf) window.addEventListener('popstate', () => setTimeout(zeigen, 0), { once: true });
  schliesseWortKarte();
  if (!ueberVerlauf && document.getElementById('wortKarte').classList.contains('hidden')) zeigen();
}

document.getElementById('wortKarteBackdrop').addEventListener('click', schliesseWortKarte);
document.getElementById('wortKarte').addEventListener('click', (e)=>{
  if (e.target.closest('#btnCloseWortKarte')) { schliesseWortKarte(); return; }
  if (e.target.closest('[data-wksprich]') && WK_WORT){ speakArabic(sprechText(WK_WORT)); return; }
  const wurzelKnopf = e.target.closest('[data-wkwurzel]');
  if (wurzelKnopf){ wkZurWurzel(wurzelKnopf.getAttribute('data-wkwurzel')); return; }
  const karte = document.getElementById('wortKarte');

  /* Von der Pluralkarte zur Grundvokabel. `zeigeWortKarte` baut die offene
     Karte um, statt eine zweite darueberzulegen - zwei Fenster uebereinander
     sind auf dem Handy kaum noch wegzutippen. */
  const zurGrund = e.target.closest('[data-wkgrundwort]');
  if (zurGrund){
    const zielId = zurGrund.getAttribute('data-wkgrundwort');
    if (zielId && VOCAB_DATA.some(x => x.id === zielId)) zeigeWortKarte(zielId);
    return;
  }

  /* ⚠️ Steht VOR allen anderen Zweigen und baut die Karte neu — sonst zeigt
     die Marke im Kopf weiter die alte Box, und es sähe aus, als hätte der
     Knopf nichts getan. */
  const boxKnopf = e.target.closest('[data-wkbox]');
  if (boxKnopf && WK_WORT){
    const ziel = Number(boxKnopf.getAttribute('data-wkbox'));
    /* ⭐ In eine Box legen heißt lernen: eine Karte, die noch nicht dran ist, wird dabei freigeschaltet. Vorher blieb
       sie zu, und Box 1 sagte bei einer neuen Karte nur „Steht schon in Box 1“, also ging nur Box 2 (Elias,
       12.12.2026, siehe pluralBereit in js/kern.js). */
    const warZu = typeof istBekannt === 'function' && !istBekannt(WK_WORT);
    if (warZu) setzeEinzelnFrei(WK_WORT.id, true);
    const bewegt = verschiebeInBox(WK_WORT.id, ziel);
    karte.innerHTML = baueWortKarte(WK_WORT);
    if (typeof renderHome === 'function') renderHome();
    if (warZu && typeof nachAuswahlwechsel === 'function') nachAuswahlwechsel();
    if (warZu && !bewegt){ toast('Freigeschaltet. Die Karte lernst du ab jetzt mit.'); return; }
    toast(bewegt ? `In Box ${ziel} gelegt — ${ziel === 1 ? 'sofort wieder dran' : 'wieder dran ' + (INTERVALS[ziel] === 1 ? 'morgen' : 'in ' + INTERVALS[ziel] + ' Tagen')}.`
                 : `Steht schon in Box ${ziel}.`);
    return;
  }
  const hintenKnopf = e.target.closest('[data-wkhinten]');
  if (hintenKnopf && WK_WORT){
    const tage = Number(hintenKnopf.getAttribute('data-wkhinten'));
    const oben = karte.scrollTop;
    if (legeNachHinten(WK_WORT.id, tage)){
      karte.innerHTML = baueWortKarte(WK_WORT);
      karte.scrollTop = oben;
      if (typeof renderHome === 'function') renderHome();
      zeichneHerkunftNeu();
      toast(`Nach hinten gelegt — kommt erst in ${tage} Tagen wieder.`);
    }
    return;
  }
  const einzelnKnopf = e.target.closest('[data-wkeinzeln]');
  if (einzelnKnopf && WK_WORT){
    const an = einzelnKnopf.getAttribute('data-wkeinzeln') === '1';
    const warZu = kapitelIstZu(WK_WORT), warNeu = nochNeu(WK_WORT);
    setzeEinzelnFrei(WK_WORT.id, an);
    karte.innerHTML = baueWortKarte(WK_WORT);
    karte.scrollTop = 0;
    /* ⚠️ Nicht nur die Karte neu zeichnen. Die Freischaltung wirkt auf den
       Lernvorrat, die Kategorien, die Wortfelder und die Statistik — stehen
       die noch mit der alten Liste da, sieht es aus, als hätte der Knopf
       nichts getan. Genau derselbe Fall wie bei der Buchauswahl. */
    /* ⚠️ nachAuswahlwechsel() und sonst NICHTS als Ausweich — der zweite Name,
       den ich hier zuerst stehen hatte (frischeKategorienAuf), gibt es gar
       nicht. Ein Ausweichzweig auf eine Funktion, die nirgends steht, sieht
       nach Absicherung aus und ist eine Attrappe. */
    if (typeof nachAuswahlwechsel === 'function') nachAuswahlwechsel();
    if (typeof zeichneSuche === 'function') zeichneSuche();
    toast(an ? (warNeu && !warZu ? 'Freigeschaltet — kommt als nächstes neues Wort dran.' : 'Freigeschaltet — das Wort lernst du ab jetzt mit.')
             : (warZu ? 'Zurückgenommen — das Wort ist wieder außer Reichweite.' : 'Zurückgenommen — das Wort kommt, wenn es an der Reihe ist.'));
    return;
  }
  if (e.target.closest('[data-wkbearbeiten]') && WK_WORT){
    karte.innerHTML = baueWortFormular(WK_WORT);
    karte.scrollTop = 0;
    return;
  }
  /* Notiz (20.08.2026). Der Cursor steht sofort im Feld — er hat den Knopf
     gedrückt, weil er etwas schreiben will, nicht um ein Feld anzusehen. */
  if (e.target.closest('[data-wknotiz]') && WK_WORT){
    karte.innerHTML = baueNotizFormular(WK_WORT);
    karte.scrollTop = 0;
    const feld = document.getElementById('wkNotizText');
    if (feld) feld.focus();
    return;
  }
  /* ⛔ `[data-wkblatt]` ZUERST ausschliessen. Seit der ganze Vorschlagskasten
     `data-wkmerk` traegt (20.08.2026), liegen die Blaetterknoepfe darin — und
     ihr eigener Handler steht weiter unten. Ohne diese Ausnahme oeffnete
     „Anderer →" das Eselsbruecken-Formular, statt den naechsten Vorschlag zu
     zeigen. Ein Blaettern waere damit unmoeglich geworden, ohne dass
     irgendetwas nach einem Fehler aussieht. */
  if (e.target.closest('[data-wkmerk]') && !e.target.closest('[data-wkblatt]') && WK_WORT){
    karte.innerHTML = baueMerkFormular(WK_WORT);
    karte.scrollTop = 0;
    document.getElementById('wkMerkText').focus();
    return;
  }
  /* ⚠️ Die beiden Zweige für die Speichern-Knöpfe standen hier bis zum
     20.08.2026. Sie sind weg, weil es die Knöpfe nicht mehr gibt — ihre Arbeit
     macht speichereOffenesFormular() an allen vier Auswegen. */
  if (e.target.closest('[data-wkabbrechen]') && WK_WORT){
    /* Der Knopf heißt nicht mehr „Abbrechen“, sondern „Zurück zur Karte“ — und
       tut jetzt genau das: sichern und zurück. Ein Abbrechen wäre neben dem
       automatischen Speichern der drei anderen Auswege ein Widerspruch. */
    if (speichereOffenesFormular() === 'fehler') return;
    karte.innerHTML = baueWortKarte(WK_WORT);
    return;
  }
  /* ⚠️ Hier stand bis zum 20.08.2026 der Zweig fuer den Speichern-Knopf des
     Bearbeitungsformulars. Der Knopf ist weg (Elias: „generell diese taste soll
     weg“), also waere der Zweig toter Code, der so aussieht, als gaebe es den
     Knopf noch. Seine Arbeit macht speichereOffenesFormular(). */
  if (e.target.closest('[data-wkzuruecksetzen]') && WK_WORT){
    /* Nur die eigene Fassung wegwerfen; das Original steht in vocab-data.js und
       ist nach dem Neuladen wieder da. Ohne Neuladen bliebe die geaenderte
       Fassung im Speicher stehen - deshalb der ausdrueckliche Hinweis. */
    const mehrzahl = !!WK_WORT.istPlural;
    verwirfWortAenderung(WK_WORT.id);
    schliesseWortKarte();
    /* Eine Mehrzahlkarte zieht verwirfWortAenderung() sofort nach (20.10.2026): dann stimmt der
       Hinweis auf den nächsten Start nicht, und die Liste dahinter zeigt schon das Neue. */
    if (mehrzahl) zeichneHerkunftNeu();
    toast(mehrzahl ? 'Zurückgesetzt — die Karte folgt wieder dem Singular.'
                   : 'Zurückgesetzt — beim nächsten Start steht wieder das Original da.');
    return;
  }
  if (e.target.closest('[data-wkloeschen]') && WK_WORT){
    /* ⚠️ HIER eine Rueckfrage, anders als beim „Kenne ich schon"-Knopf. Der
       Unterschied ist die Umkehrbarkeit: dort holt derselbe Knopf das Wort
       sofort zurueck, hier ist es endgueltig weg - mitsamt Fortschritt, Notiz
       und Zuordnung. Eine Sicherheitsfrage bei etwas Unwiederbringlichem ist
       keine Belaestigung. */
    const w = WK_WORT;
    if (!confirm(`„${w.ar}" (${w.de}) wirklich löschen? Das lässt sich nicht rückgängig machen.`)) return;
    if (loeschePersonalVocab(w.id)){
      schliesseWortKarte();
      zeichneHerkunftNeu();
      if (typeof renderCategories === 'function') renderCategories();
      toast('Vokabel gelöscht');
    } else {
      toast('Diese Karte lässt sich nicht löschen');
    }
    return;
  }

  const blatt = e.target.closest('[data-wkblatt]');
  if (blatt && WK_WORT){
    const liste = vorschlagsListe(WK_WORT);
    if (liste.length < 2) return;
    const jetzt = gewaehlterVorschlag(WK_WORT.id, liste.length);
    const neu = (jetzt + Number(blatt.dataset.wkblatt) + liste.length) % liste.length;
    /* Dieselbe Ablage wie im Notizfenster (js/kern.js). Wer hier blaettert,
       aendert damit auch, was auf der Lernkarte steht - genau so ist Elias'
       Wunsch vom selben Tag gemeint, und es ist weiterhin KEINE Uebernahme. */
    setzeGewaehltenVorschlag(WK_WORT.id, neu);
    const stand = karte.scrollTop;
    karte.innerHTML = baueWortKarte(WK_WORT);
    karte.scrollTop = stand;                 /* sonst springt die Karte bei jedem Blaettern nach oben */
  }
});
/* Escape schliesst - dieselbe Erwartung wie bei jedem anderen Fenster. */
document.addEventListener('keydown', (e)=>{
  if (e.key === 'Escape' && !document.getElementById('wortKarte').classList.contains('hidden')) schliesseWortKarte();
});

/* Ein <div role="button"> hoert NICHT von selbst auf Enter und Leertaste - das
   tut nur ein echtes <button>. Ohne diese Zeilen waeren die tippbaren Kaesten
   mit der Tastatur zwar erreichbar (tabindex), aber nicht auslösbar: erreichbar
   und tot ist schlechter als gar nicht erreichbar. */
document.getElementById('wortKarte').addEventListener('keydown', (e)=>{
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const kasten = e.target.closest('.wk-tippbar');
  if (!kasten || e.target !== kasten) return;   /* nicht, wenn ein Knopf darin den Fokus hat */
  e.preventDefault();
  kasten.click();
});

/* ---------- Suche ueber den ganzen Wortschatz (Elias, 18.08.2026) ----------

   „außerdem möchte ich auch eine funktion haben, wo ich nach einem begriff
   suchen kann. das fehlt uns aktuell noch sehr. am besten soll mir das dann
   auch die karteikarte anzeigen wenn ich drauf drücke und soll auch anzeigen
   wie oft es dieses wort im quran gibt. … ich will wegen der suche sowas
   ähnliches wie arabic roots."

   ⭐ Arabisch wird OHNE Vokalzeichen verglichen. Wer „كتاب" eintippt, hat keine
   Ḥarakāt getippt — mit einem strengen Vergleich faende er كِتَابٌ nie, und die
   Suche saehe kaputt aus, obwohl das Wort da ist.

   ⛔ Die Zeichenklasse steht als \u-Folgen da und wird NIE sichtbar kopiert.
   Eine kopierte Klasse sieht Zeichen fuer Zeichen gleich aus und trifft etwas
   anderes; am 17.08.2026 hat genau das ein Werkzeug lautlos unbrauchbar
   gemacht. Geeicht wird sie von `pruefe-suche.js`.

   ⚠️ Beide Saetze waren bis zum 06.09.2026 UNWAHR, und zwar in derselben
   Zeile, die vor genau dieser Falle warnt: die Klasse stand mit sichtbaren
   arabischen Zeichen da, und `pruefe-suche.js` gab es nicht — `git log --all`
   kennt keinen einzigen Eintrag dazu. Nachgemessen war sie trotzdem richtig
   (61 Zeichen, kein Grundbuchstabe), aber das war Glueck: eine Zusicherung,
   die niemand prueft, ist keine. Seitdem stimmt beides — die Folgen unten
   sind die fuenf gemessenen Spannen, und der Pruefer liest sie aus DIESER
   Datei, statt sie abzutippen.
   [[erfundene_begruendung_schliesst_den_fall]] [[werkzeug_ohne_aufrufer]]

   ⭐ Gesucht wird ueber VOCAB_DATA, nicht ueber bekannteVokabeln(): wer sucht,
   will wissen, OB es das Wort gibt. Treffer aus gesperrten Kapiteln werden
   angezeigt und als „noch nicht dran" markiert - weglassen waere eine
   unsichtbare Einschraenkung, und genau die hat Elias schon einmal als Fehler
   gemeldet. */
const SUCH_ZEICHEN = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F3]/g;
function suchFlach(s){
  return String(s || '')
    .replace(SUCH_ZEICHEN, '')
    .replace(/ـ/g, '')                       /* Tatwīl, reine Streckung */
    .replace(/[آأإٱ]/g, 'ا')  /* آ أ إ ٱ -> ا */
    .replace(/ى/g, 'ي')                 /* ى -> ي */
    .replace(/ة/g, 'ه')                 /* ة -> ه */
    .trim();
}

function sucheTreffer(begriff){
  const roh = String(begriff || '').trim();
  if (roh.length < 2) return [];
  const de = roh.toLowerCase();
  const ar = suchFlach(roh);
  const arWurzel = ar.replace(/\s+/g, '');
  return VOCAB_DATA.filter(w => {
    if ((w.de || '').toLowerCase().includes(de)) return true;
    if ((w.deNeben || '').toLowerCase().includes(de)) return true;
    if (suchFlach(w.ar).includes(ar)) return true;
    if (w.sg && suchFlach(w.sg).includes(ar)) return true;
    if (w.pl && suchFlach(w.pl).includes(ar)) return true;
    if (w.root && suchFlach(w.root).replace(/\s+/g, '').includes(arWurzel)) return true;
    return false;
  }).sort((a, b) => {
    /* Was er lernt, zuerst - dann die Wörter aus noch gesperrten Kapiteln. */
    const ka = istBekannt(a) ? 0 : 1, kb = istBekannt(b) ? 0 : 1;
    if (ka !== kb) return ka - kb;
    /* Ein Treffer, der GENAU das Gesuchte ist, steht vor einem, der es nur
       enthält: wer „باب" tippt, will بَابٌ oben sehen, nicht أَبْوَاب. */
    const ga = (suchFlach(a.ar) === ar || (a.de || '').toLowerCase() === de) ? 0 : 1;
    const gb = (suchFlach(b.ar) === ar || (b.de || '').toLowerCase() === de) ? 0 : 1;
    return ga - gb;
  });
}

/* ⛔ HIER STAND quranHaeufigkeit(w) — wie oft die WURZEL im Quran steht, als rotes
   Abzeichen „☪ 6×" rechts in jeder Wortzeile der Suche. Elias am 20.10.2026 um 02:04,
   mit einem Bild der Suche nach „Gast": „ich möchte das mir rechts nicht angezeigt wird
   wie oft es im koran vor kommt". Das Abzeichen war die letzte Stelle, die die Zahl
   zeigte (auf der Lernkarte ist sie seit dem Umbau der Vorderseite weg, siehe den
   Kommentar bei #flashcard in index.html), also ist die Funktion ohne Aufrufer und
   mit ihr gegangen. QURAN_FREQ selbst bleibt: der Wurzelmodus und das Quran-Lesen
   brauchen es. Bewacht von werkzeuge/pruefe-suchorte.mjs (Teil 6). */

/* ---------- Welche Suche findet was (Elias, 11.09.2026, 22:39) ----------

   „ich möchte das wenn ich bei den kategorien suche es wirklich nur die wörter
   finden soll und nicht die regeln und wenn ich bei den regeln bin dann soll es
   auch wirklich nur nach regeln suchen. im startbildschirm kann es nach beidem
   suchen aber die wörter sollen immer über den regeln angezeigt werden"

     Kategorien   nur Wörter                zeichneSuche()
     Regeln       nur Regeln                renderRegeln() in js/regeln.js
     Start        Wörter, DARUNTER Regeln   zeichneAlleSuche(), Bildschirm „Suche"

   ⛔ Bis dahin (Goal Regelsammlung, Punkt 10 — am selben Tag gebaut) stand in
   den Kategorien ein Regelblock ÜBER den Wörtern, und das Feld auf dem Start
   reichte in die Kategorien durch. Beides hat er damit aufgehoben.

   ⭐ Der Start reicht deshalb auf einen EIGENEN Bildschirm durch und nicht mehr
   in die Kategorien — sonst zeigten die Kategorien je nach Weg einmal Regeln
   und einmal nicht. Gesucht wird weiter mit genau einer Funktion je Art:
   sucheTreffer() für Wörter, regelSuche() für Regeln. Zweimal gibt es nur den
   Ort, und beide Orte zeichnen über zeichneSuchfeld().
   Bewacht von werkzeuge/pruefe-suchorte.mjs — er schneidet diesen Block bis
   zur Zeile „Ende: Welche Suche findet was" heraus und fährt ihn.
   [[dieselbe_frage_zwei_antworten]] */

/* Die Wortzeilen, an beiden Orten dieselben. */
function suchWortZeilenHtml(liste){
  return liste.slice(0, 60).map(w => {
    /* Keine Koran-Zahl mehr rechts — Elias, 20.10.2026: „ich möchte das mir rechts nicht
       angezeigt wird wie oft es im koran vor kommt" (Begründung oben, wo quranHaeufigkeit stand). */
    const fremd = !istBekannt(w);
    return `<div class="word-list-item" data-suchwort="${escapeHtml(String(w.id))}">
      <div class="wl-text">
        <div class="wl-ar">${escapeHtml(String(w.sg || w.ar).split('|').map(s => s.trim()).join(' / '))}</div>
        <div class="wl-de">${escapeHtml(w.de)} · ${escapeHtml(kapitelBeschriftung(w))}</div>
      </div>
      <div class="wl-marken">
        ${fremd ? `<span class="wl-fremd">noch nicht dran</span>` : ''}
      </div>
    </div>`;
  }).join('');
}

/* ort = { feld, treffer, hinweis, leeren }: die Ids der vier Elemente;
   mitRegeln: ob Regeln dazugehören; beimSuchen(sucht): was sonst noch
   umschaltet, sobald gesucht wird (in den Kategorien die Reiter). */
function zeichneSuchfeld(ort){
  const feld    = document.getElementById(ort.feld);
  const treffer = document.getElementById(ort.treffer);
  const hinweis = document.getElementById(ort.hinweis);
  const leeren  = document.getElementById(ort.leeren);
  if (!feld || !treffer || !hinweis) return;
  const begriff = feld.value.trim();

  if (leeren) leeren.classList.toggle('hidden', !begriff);
  const sucht = begriff.length >= 2;
  if (ort.beimSuchen) ort.beimSuchen(sucht);
  treffer.classList.toggle('hidden', !sucht);
  hinweis.classList.toggle('hidden', !begriff);

  if (!sucht){
    hinweis.textContent = begriff ? 'Mindestens zwei Zeichen eingeben.' : '';
    treffer.innerHTML = '';
    return;
  }

  const liste = sucheTreffer(begriff);

  if (!ort.mitRegeln){
    hinweis.textContent = liste.length
      ? `${liste.length} Treffer für „${begriff}“`
      : `Nichts gefunden für „${begriff}“. Arabisch geht auch ohne Ḥarakāt.`;
    treffer.innerHTML = suchWortZeilenHtml(liste);
  } else {
    /* Die Regelsuche steht in js/regeln.js (regelSuche) — dieselbe, die oben in
       „Regeln" sucht; hier wird nur gezeichnet. Ein Tipp auf eine Regel öffnet
       die Karte über den globalen Handler dort. */
    const regeln = (typeof regelSuche === 'function') ? regelSuche(begriff) : [];
    hinweis.textContent = (liste.length || regeln.length)
      ? `${liste.length} ${liste.length === 1 ? 'Wort' : 'Wörter'} · ${regeln.length} ${regeln.length === 1 ? 'Regel' : 'Regeln'} für „${begriff}“`
      : `Nichts gefunden für „${begriff}“. Arabisch geht auch ohne Ḥarakāt, Regeln auch in Umschrift (mudaf, idafa).`;
    /* ⛔ Die Reihenfolge IST seine Vorgabe: „die wörter sollen immer über den
       regeln angezeigt werden" — auch bei einer Regel, die genau den Begriff
       im Namen trägt. Die Zahl im Hinweis oben sagt, dass unten Regeln kommen. */
    const wortBlock = liste.length
      ? `<div class="such-block"><div class="such-kopf">Wörter · ${liste.length}</div>${suchWortZeilenHtml(liste)}</div>`
      : '';
    const regelBlock = (regeln.length && typeof regelSuchZeilenHtml === 'function')
      ? `<div class="such-block"><div class="such-kopf">Regeln · ${regeln.length}</div>${regelSuchZeilenHtml(regeln)}</div>`
      : '';
    treffer.innerHTML = wortBlock + regelBlock;
  }

  /* Sagen, dass gekürzt wurde. Eine stille Obergrenze sieht aus wie „mehr gibt
     es nicht" — und das wäre gelogen. */
  if (liste.length > 60){
    hinweis.textContent += ort.mitRegeln ? ` — die ersten 60 Wörter werden gezeigt.` : ` — die ersten 60 werden gezeigt.`;
  }
}

function zeichneSuche(){
  zeichneSuchfeld({
    feld: 'sucheEingabe', treffer: 'sucheTreffer', hinweis: 'sucheHinweis', leeren: 'btnSucheLeeren',
    mitRegeln: false,
    /* Bei leerer Suche sind die Reiter wieder da. Sie zu verstecken, solange
       nichts gesucht wird, nähme ihm den normalen Weg durch die Kategorien. */
    beimSuchen: sucht => {
      const tabs = document.getElementById('catTabs');
      if (tabs) tabs.classList.toggle('hidden', sucht);
      document.querySelectorAll('.cat-pane').forEach(p => p.classList.toggle('such-aus', sucht));
    }
  });
}

function zeichneAlleSuche(){
  zeichneSuchfeld({
    feld: 'alleSuche', treffer: 'alleSucheTreffer', hinweis: 'alleSucheHinweis', leeren: 'btnAlleSucheLeeren',
    mitRegeln: true
  });
}

document.getElementById('sucheEingabe').addEventListener('input', zeichneSuche);
document.getElementById('alleSuche').addEventListener('input', zeichneAlleSuche);

/* ---------- Die Suche vom Startbildschirm aus (24.08.2026) ----------

   Elias wollte die Suche auch auf dem Start haben. Sie ist deshalb NICHT
   zweimal gebaut: das Feld dort reicht durch — seit 11.09.2026 abends auf den
   Bildschirm „Suche" (Wörter UND Regeln, die Wörter oben), vorher in die
   Kategorien, die seitdem nur noch Wörter zeigen.

   ⛔ Warum keine zweite Umsetzung: `sucheTreffer()` entscheidet, was ein
   Treffer ist, in welcher Reihenfolge er steht und was „noch nicht dran"
   heisst. Zwei Fassungen davon liefen frueher oder spaeter auseinander — und
   beide saehen richtig aus. [[handliste_neben_echter_quelle]]

   ⚠️ Der Wechsel haengt am `focus`. Beim `input` steht er noch einmal als
   Netz: auf manchen Handytastaturen kommt das erste Zeichen an, bevor das
   Feld den Fokus meldet. Beide Wege enden im selben Aufruf, und `uebergeben`
   ist gegen den zweiten Durchlauf abgesichert — sonst zeichnete die Suche
   zweimal und der Cursor spraenge. */
(function(){
  const start = document.getElementById('startSuche');
  if (!start) return;
  const ziel = document.getElementById('alleSuche');
  let laeuft = false;
  function uebergeben(){
    if (laeuft) return;
    laeuft = true;
    ziel.value = start.value;
    start.value = '';
    /* Erst den Wert setzen, DANN wechseln: zeigeBildschirm() zeichnet die
       Suche beim Öffnen (js/navigation.js) — mit dem Begriff, der dann schon
       im Feld steht. */
    if (typeof showScreen === 'function') showScreen('suche');
    /* Hier ist der Fokus ausdruecklich gewollt — er hat auf die Suche
       getippt, um zu suchen. Das ist der Fall, den Elias am 24.08. vom
       Notiz-Editor abgegrenzt hat: dort las er, hier schreibt er. */
    ziel.focus();
    laeuft = false;
  }
  start.addEventListener('focus', uebergeben);
  start.addEventListener('input', uebergeben);
})();
document.getElementById('btnSucheLeeren').addEventListener('click', ()=>{
  document.getElementById('sucheEingabe').value = '';
  zeichneSuche();
  document.getElementById('sucheEingabe').focus();
});
document.getElementById('btnAlleSucheLeeren').addEventListener('click', ()=>{
  document.getElementById('alleSuche').value = '';
  zeichneAlleSuche();
  document.getElementById('alleSuche').focus();
});
/* Ein Tipp auf einen Treffer öffnet die Wortkarte — Elias' ausdrücklicher
   Wunsch: „am besten soll mir das dann auch die karteikarte anzeigen wenn ich
   drauf drücke." Kein Kästchen zum Auswählen: hier wird nachgeschlagen, nicht
   einsortiert. Eine Regelzeile trägt kein data-suchwort; sie öffnet ihre
   Karte über den globalen Handler in js/regeln.js. */
function suchTrefferAntippen(e){
  const zeile = e.target.closest('[data-suchwort]');
  if (zeile) zeigeWortKarte(zeile.dataset.suchwort);
}
document.getElementById('sucheTreffer').addEventListener('click', suchTrefferAntippen);
document.getElementById('alleSucheTreffer').addEventListener('click', suchTrefferAntippen);
/* ---------- Ende: Welche Suche findet was ---------- */
