/* Der Teil von js/quran-farben.js, der die Farben in den Quran-Leser setzt. Wird von
   quran-farben-bauen.mjs hinter die Regeln des Korantrainers gehängt; die App lädt diese Datei nicht.

   Ein Wort wird immer in einem Zug gemalt (quranWortMalen): seine eigenen Markierungen und die Tajweed-Farben.
   · Ohne Tajweed-Farben hat der markierte Buchstabe die Farbe der Markierung.
   · Mit Tajweed-Farben behält er die Farbe der Regel, und die Markierung liegt als Feld dahinter, wie im
     Korantrainer (web/css/koran-zusatz.css). Elias, 18.12.2026: „wenn man keine tajweed farbe an hat sollen die
     markierten buchstaben so markiert bleiben wie sie heute schon sind, nur mit tajweed farben sollen sie wie bei
     qurantrainer diesen rahmen bekommen“.
   textContent bleibt Zeichen für Zeichen gleich, darum zeigen gespeicherte Markierungen weiter auf ihren
   Buchstaben, ob die Farben an sind oder aus.

   Der Schalter heißt SETTINGS.quranTajweed. Das Präfix „quran“ ist Absicht: solche Einstellungen
   gehören dem Gerät und werden nicht abgeglichen (GERAET_EIGENE_EINSTELLUNG in js/sync.js). */
/* AB HIER */
function quranFarbenAn(){ return SETTINGS.quranTajweed === 'an'; }

const QF_VERSE = new Map();
/* Je Wort eines Verses die Stücke mit Farbe: [{ von, bis, farbe }], gezählt ab Wortanfang. Erkannt wird
   am ganzen Vers, weil viele Regeln am Nachbarwort hängen. */
function quranFarbenStuecke(text){
  if (QF_VERSE.has(text)) return QF_VERSE.get(text);
  const worte = quranWorte(text);
  const anfang = [];
  let such = 0;
  for (const w of worte){ const i = text.indexOf(w, such); anfang.push(i); such = i + w.length; }
  const jeWort = worte.map(() => []);
  let pos = 0, wi = 0;
  for (const teil of QURAN_FARBEN.zerlege(text)){
    const von = pos, bis = pos + teil.text.length;
    pos = bis;
    const farbe = teil.art === 'einheit' && teil.regel ? QURAN_FARBEN.regelFarbe[teil.regel] : null;
    if (!farbe) continue;
    while (wi < worte.length - 1 && anfang[wi + 1] <= von) wi++;
    if (von < anfang[wi] || bis > anfang[wi] + worte[wi].length) continue;
    jeWort[wi].push({ von: von - anfang[wi], bis: bis - anfang[wi], farbe });
  }
  const raus = { worte, jeWort };
  QF_VERSE.set(text, raus);
  return raus;
}

/* ---------- Lam-Alif ----------
   Lam und Alif sind in der Schrift EIN Zeichen; der Browser kann es nur ganz färben. Elias, 18.12.2026, mit Bild von
   3:2: „ich habe nur das alif markiert und jetzt ist aber auch das lam markiert worden“. Darum bleibt das Zeichen in
   der Farbe des Textes, und darüber liegt dasselbe Zeichen noch einmal in Farbe, zugeschnitten auf den Arm des Alif
   oder auf das Lam. Die zwei Umrisse sind an der Schrift des Lesers abgemessen (in em ab der linken oberen Ecke):
   einer für das freistehende Zeichen, einer für das nach rechts verbundene. Bewacht von test-quran-lamalif-farbe.mjs. */
const QF_LAMALIF = /ل[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]*[اآأإٱ][\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]*/g;
const QF_VERBINDET_NICHT = /[اآأإٱدذرزوؤءةى\s]/;
function quranLamAlifStellen(text){
  const raus = [];
  for (const m of text.matchAll(QF_LAMALIF)){
    let k = m.index - 1;
    while (k >= 0 && /\p{M}/u.test(text[k])) k--;
    raus.push({ von: m.index, alif: m.index + m[0].search(/[اآأإٱ]/), bis: m.index + m[0].length,
      verbunden: k >= 0 && !QF_VERBINDET_NICHT.test(text[k]) });
  }
  return raus;
}

const QF_MARKEN = new WeakMap();
/* marken: [{ i, len, klasse }] seine Markierungen; stuecke: [{ von, bis, farbe }] die Tajweed-Farben. */
function quranWortMalen(el, text, marken, stuecke){
  quranFarbenStil();
  QF_MARKEN.set(el, marken);
  if (!marken.length && !stuecke.length){ if (el.childElementCount) el.textContent = text; return; }
  const felder = quranFarbenAn() && !!el.closest('#verseList');
  const marke = new Array(text.length).fill(null), regel = new Array(text.length).fill(null);
  for (const m of marken) for (let i = m.i; i < m.i + m.len && i < text.length; i++) marke[i] = m;
  for (const s of stuecke) for (let i = s.von; i < s.bis; i++) regel[i] = s;
  const raus = document.createDocumentFragment();
  const spanne = (klasse, inhalt) => { const s = document.createElement('span'); s.className = klasse; s.append(inhalt); return s; };
  /* Ein Stück ohne Lam-Alif: je Markierung ein Span, darin je Regel einer. */
  const gewoehnlich = (a, b) => {
    for (let i = a; i < b;){
      let e = i; while (e < b && marke[e] === marke[i]) e++;
      const teil = document.createDocumentFragment();
      for (let j = i; j < e;){
        let f = j; while (f < e && regel[f] === regel[j]) f++;
        teil.append(regel[j] ? spanne('qf qf-' + regel[j].farbe, text.slice(j, f)) : text.slice(j, f));
        j = f;
      }
      raus.append(marke[i] ? spanne('tj-buchstabe ' + marke[i].klasse, teil) : teil);
      i = e;
    }
  };
  let ab = 0;
  for (const l of quranLamAlifStellen(text)){
    const seite = (a, b) => {
      let m = null, r = null;
      for (let i = a; i < b; i++){ m = m || marke[i]; r = r || regel[i]; }
      const ton = m && 'var(--' + m.klasse + ')';
      return { farbe: (felder || !ton) ? (r && 'var(--qf-' + r.farbe + ')') : ton, feld: felder && ton };
    };
    const lam = seite(l.von, l.alif), alif = seite(l.alif, l.bis);
    if (!lam.farbe && !alif.farbe && !lam.feld && !alif.feld) continue;
    gewoehnlich(ab, l.von);
    const s = spanne('qla' + (l.verbunden ? ' qla-v' : '') + (lam.farbe ? ' qla-lam' : '') + (alif.farbe ? ' qla-alif' : '')
      + (lam.feld || alif.feld ? ' qla-feld' : ''), text.slice(l.von, l.bis));
    /* Der Verbindungsstrich davor holt die verbundene Form; der Zuschnitt lässt ihn weg. Das unsichtbare Zeichen
       U+200D reicht nur in Chromium, WebKit zeichnet damit das freistehende Lam-Alif (gemessen 19.12.2026). */
    s.dataset.qla = (l.verbunden ? '\u0640' : '') + text.slice(l.von, l.bis);
    for (const [name, wert] of [['--qla-lam', lam.farbe], ['--qla-alif', alif.farbe], ['--qla-feld-lam', lam.feld], ['--qla-feld-alif', alif.feld]])
      if (wert) s.style.setProperty(name, wert);
    raus.append(s);
    ab = l.bis;
  }
  gewoehnlich(ab, text.length);
  el.textContent = '';
  el.append(raus);
}

function quranFarbenStil(){
  if (document.getElementById('quranFarbenCss')) return;
  const css = document.createElement('style');
  css.id = 'quranFarbenCss';
  css.textContent = QURAN_FARBEN.css;
  document.head.append(css);
}

/* Malt alle Wörter der offenen Sure neu. Läuft nach jedem Aufbau und bei jedem Umschalten, darum wechselt auch die
   Markierung ihr Aussehen sofort mit. Elias: „wenn man von ohne auf tajweed farben und umgekehrt wechselt, das die
   markierung auch sich mit verändert“. */
function quranFarbenZeichnen(){
  const liste = document.getElementById('verseList');
  if (!liste) return;
  const an = quranFarbenAn();
  liste.classList.toggle('mit-farben', an);
  document.querySelectorAll('[data-qurantajweed]').forEach(b =>
    b.classList.toggle('active', (b.dataset.qurantajweed === 'an') === an));
  const verse = VERSE_CACHE[OFFENE_SURE];
  liste.querySelectorAll('.verse-item[data-versnr]').forEach(karte => {
    const vers = an && verse && verse[Number(karte.dataset.versnr) - 1];
    const { worte, jeWort } = vers ? quranFarbenStuecke(String(vers.text_uthmani || '')) : { worte: [], jeWort: [] };
    karte.querySelectorAll('.verse-ar .qw').forEach(el => {
      const i = Number(el.dataset.w) - 1;
      const text = el.textContent;
      const marken = el.classList.contains('tj-hat') ? (QF_MARKEN.get(el) || []) : [];
      /* Nur wo genau der Text steht, den die Erkennung gesehen hat. Die zwei Wörter mit der hohlen Raute
         (11:41, 12:11) zeigt der Leser mit einem anderen Zeichen; sie bleiben lieber ungefärbt. */
      const stuecke = (jeWort[i] && text === worte[i]) ? jeWort[i] : [];
      if (stuecke.length || el.childElementCount) quranWortMalen(el, text, marken, stuecke);
    });
  });
}

document.addEventListener('click', e => {
  const k = e.target.closest && e.target.closest('[data-qurantajweed]');
  if (!k) return;
  SETTINGS.quranTajweed = k.dataset.qurantajweed;
  saveSettings();
  quranFarbenZeichnen();
});
