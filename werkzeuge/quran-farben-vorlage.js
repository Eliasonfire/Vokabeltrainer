/* Der Teil von js/quran-farben.js, der die Farben in den Quran-Leser setzt. Wird von
   quran-farben-bauen.mjs hinter die Regeln des Korantrainers gehängt; die App lädt diese Datei nicht.

   Vorbild: faerbeAlles() in „Quran Trainer/web/js/koran.js“. Gefärbt wird NACH den markierten Stellen
   (tajweedZeichnen() in js/quran-markierung.js ruft quranFarbenZeichnen() als Letztes): deren Spannen
   bleiben stehen und behalten ihre Farbe, gefärbt wird nur der Text daneben. Elias am 18.12.2026 mit Bild
   aus 18:46 (Tajweed-Farbe über der Markierung): „die markierung wird überhaupt nicht angezeigt obwohl
   dort eine ist, das muss in allen apps gefixt werden“. textContent bleibt Zeichen für Zeichen gleich, darum
   zeigen gespeicherte Markierungen weiter auf ihren Buchstaben, ob die Farben an sind oder aus.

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

function quranFarbenWort(el, stuecke){
  if (!stuecke.length || el.querySelector('.qf')) return;
  const knoten = [];
  const lauf = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let k = lauf.nextNode(); k; k = lauf.nextNode()) knoten.push(k);
  let ab = 0;
  for (const k of knoten){
    const text = k.nodeValue, ende = ab + text.length;
    if (k.parentElement.closest('.tj-buchstabe')){ ab = ende; continue; }   // seine Markierung gewinnt
    const teile = document.createDocumentFragment();
    let bis = ab;
    for (const s of stuecke){
      const a = Math.max(s.von, bis), b = Math.min(s.bis, ende);
      if (a >= b) continue;
      if (a > bis) teile.append(text.slice(bis - ab, a - ab));
      const span = document.createElement('span');
      span.className = 'qf qf-' + s.farbe;
      span.textContent = text.slice(a - ab, b - ab);
      teile.append(span);
      bis = b;
    }
    if (bis > ab){
      if (bis < ende) teile.append(text.slice(bis - ab));
      k.replaceWith(teile);
    }
    ab = ende;
  }
}

function quranFarbenZeichnen(){
  const liste = document.getElementById('verseList');
  if (!liste) return;
  const an = quranFarbenAn();
  liste.classList.toggle('mit-farben', an);
  document.querySelectorAll('[data-qurantajweed]').forEach(b =>
    b.classList.toggle('active', (b.dataset.qurantajweed === 'an') === an));
  if (!an){
    liste.querySelectorAll('.qf').forEach(s => { const w = s.parentNode; s.replaceWith(...s.childNodes); w.normalize(); });
    return;
  }
  if (!document.getElementById('quranFarbenCss')){
    const css = document.createElement('style');
    css.id = 'quranFarbenCss';
    css.textContent = QURAN_FARBEN.css;
    document.head.append(css);
  }
  const verse = VERSE_CACHE[OFFENE_SURE];
  if (!verse) return;
  liste.querySelectorAll('.verse-item[data-versnr]').forEach(karte => {
    const vers = verse[Number(karte.dataset.versnr) - 1];
    if (!vers) return;
    const { worte, jeWort } = quranFarbenStuecke(String(vers.text_uthmani || ''));
    karte.querySelectorAll('.verse-ar .qw').forEach(el => {
      const i = Number(el.dataset.w) - 1;
      /* Nur wo genau der Text steht, den die Erkennung gesehen hat. Die zwei Wörter mit der hohlen Raute
         (11:41, 12:11) zeigt der Leser mit einem anderen Zeichen; sie bleiben lieber ungefärbt. */
      if (jeWort[i] && el.textContent === worte[i]) quranFarbenWort(el, jeWort[i]);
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
