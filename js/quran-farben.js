/* Tajweed-Farben im Quran-Leser. ERZEUGT von Vokabeltrainer/werkzeuge/quran-farben-bauen.mjs,
   nicht von Hand ändern. Die Datei ist in allen Apps mit Quran-Leser dieselbe. */
const QURAN_FARBEN = (() => {
  const STOPP_NACH_ZEICHEN = { "ۙ": 1, "ۖ": 1, "ۚ": 1, "ۗ": 1, "ۘ": 1, "ۛ": 1 };
  const Z = (k) => String.fromCodePoint(k);
  const IM_STANDARD = /* @__PURE__ */ new Map([
    [Z(1623), Z(1611)],
    // versetztes Tanwīn Fatḥ  → Fatḥatān
    [Z(1630), Z(1612)],
    // versetztes Tanwīn Ḍamm  → Ḍammatān
    [Z(1622), Z(1613)],
    // versetztes Tanwīn Kasr  → Kasratān
    [Z(1761), Z(1618)]
    // Sukūn des Muṣḥaf         → Sukūn (wie bis v154 kodiert)
  ]);
  function getauscht(text) {
    let aus = "";
    for (const c of String(text)) aus += IM_STANDARD.get(c) || c;
    return aus;
  }
  function einheitImStandard(einheit) {
    return getauscht(einheit).normalize("NFD");
  }
  const KOMBINIEREND = /[ً-ٰٟۖ-ۭ]/;
  const BUCHSTABE = /[ؠ-يٮ-ە]/;
  const SCHADDA = "ّ";
  const SUKUN = "ْ";
  const MADDAH = "ٓ";
  const FATHA = "َ";
  const DAMMA = "ُ";
  const KASRA = "ِ";
  const TANWIN_F = "ً";
  const TANWIN_D = "ٌ";
  const TANWIN_K = "ٍ";
  const NULL_RUND = "۟";
  const NULL_ECKIG = "۠";
  const QALQALAH = /* @__PURE__ */ new Set(["ق", "ط", "ب", "ج", "د"]);
  const ALIF = "ا";
  const WAW = "و";
  const YA = "ي";
  const NUN = "ن";
  const MIM = "م";
  const MADD_TRAEGER = /* @__PURE__ */ new Set([ALIF, WAW, YA, "ى"]);
  const KLEIN_ALIF = "ٰ";
  const KLEIN_WAW = "ۥ";
  const KLEIN_YA = "ۦ";
  const VOKALE = /* @__PURE__ */ new Set([FATHA, DAMMA, KASRA, TANWIN_F, TANWIN_D, TANWIN_K]);
  const TANWIN = /* @__PURE__ */ new Set([TANWIN_F, TANWIN_D, TANWIN_K]);
  const IZHAR = /* @__PURE__ */ new Set(["ء", "أ", "إ", "آ", "ٱ", "ا", "ح", "خ", "ع", "غ", "ه"]);
  const IDGHAM_MIT_GUNNAH = /* @__PURE__ */ new Set(["ي", "ن", "م", "و"]);
  const IDGHAM_OHNE_GUNNAH = /* @__PURE__ */ new Set(["ر", "ل"]);
  const MIM_KLEIN = "ۢ";
  const HAMZA_OBEN = "ٔ";
  const HAMZA_UNTEN = "ٕ";
  const TATWIL = "ـ";
  const HAMZA_FREI = String.fromCodePoint(1569);
  const TASHIL = "۬";
  const SITZ = /* @__PURE__ */ new Set([ALIF, "ى"]);
  function zerlegeVers(text) {
    const roh = [];
    let i = 0;
    while (i < text.length) {
      const stopp = STOPP_NACH_ZEICHEN[text[i]];
      if (stopp) {
        roh.push({ art: "stopp", text: text[i], stopp });
        i++;
      } else if (BUCHSTABE.test(text[i])) {
        let ende = i + 1;
        while (ende < text.length && KOMBINIEREND.test(text[ende]) && !STOPP_NACH_ZEICHEN[text[ende]]) ende++;
        const stueck = text.slice(i, ende);
        const std = einheitImStandard(stueck);
        roh.push({
          art: "einheit",
          text: stueck,
          basis: std[0],
          zeichen: std.slice(1),
          regel: null
        });
        i = ende;
      } else {
        let ende = i + 1;
        while (ende < text.length && !BUCHSTABE.test(text[ende]) && !STOPP_NACH_ZEICHEN[text[ende]]) ende++;
        roh.push({ art: "sonst", text: text.slice(i, ende) });
        i = ende;
      }
    }
    const einheiten = [];
    let luecke = false;
    for (const t of roh) {
      if (t.art === "einheit") {
        t.getrennt = luecke;
        einheiten.push(t);
        luecke = false;
      } else if (t.art === "sonst" && /\s/.test(t.text)) luecke = true;
    }
    einheiten.forEach((e, k) => {
      const n = einheiten[k + 1];
      e.hamzaSitz = !!n && !n.getrennt && n.basis === HAMZA_FREI && e.zeichen.includes(KLEIN_ALIF) && ![...n.zeichen].some((z) => VOKALE.has(z));
    });
    einheiten.forEach((e, k) => {
      e.regel = bestimmeRegel(e, einheiten[k - 1], einheiten, k);
    });
    return roh;
  }
  function bestimmeRegel(e, vorher, folge, k) {
    if (istStumm(e, vorher)) return "nicht-gesprochen";
    if ((e.basis === NUN || e.basis === MIM) && e.zeichen.includes(SCHADDA)) {
      return "ghunnah-schadda";
    }
    if (QALQALAH.has(e.basis) && e.zeichen.includes(SUKUN)) {
      return "qalqalah";
    }
    if (e.zeichen.includes(MADDAH)) {
      if (e.zeichen === MADDAH && !MADD_TRAEGER.has(e.basis)) return "madd-lang";
      const danach = naechsterGesprochener(e, folge, k);
      const n = danach ? danach.zeichen : "";
      const langer = n.includes(SCHADDA) || n.includes(SUKUN);
      return langer ? "madd-lang" : "madd-mittel";
    }
    if (istVerlaengerung(e, vorher)) return "madd-normal";
    return nunSakinahRegel(e, folge, k);
  }
  function nunSakinahRegel(e, folge, k) {
    if (e.zeichen.includes(MIM_KLEIN)) return "iqlab";
    const hatTanwin = [...e.zeichen].some((z) => TANWIN.has(z));
    if (!hatTanwin) {
      if (e.basis !== NUN || e.zeichen.includes(SCHADDA)) return null;
      for (const z of e.zeichen) if (VOKALE.has(z)) return null;
      if (e.zeichen.includes(SUKUN)) return null;
    }
    const n = naechsterGesprochener(e, folge, k);
    if (!n) return null;
    const laut = lautVon(n);
    if (IZHAR.has(laut)) return null;
    if (n.getrennt && IDGHAM_MIT_GUNNAH.has(laut)) return "idgham-gunnah";
    if (n.getrennt && IDGHAM_OHNE_GUNNAH.has(laut)) return "idgham-ohne";
    return "ikhfa";
  }
  function hatHamza(e) {
    return e.zeichen.includes(HAMZA_OBEN) || e.zeichen.includes(HAMZA_UNTEN);
  }
  function istStumm(e, vorher) {
    if (e.zeichen.includes(NULL_RUND) || e.zeichen.includes(NULL_ECKIG)) return true;
    if (!e.zeichen.includes(SUKUN) || hatHamza(e)) return false;
    if (e.basis === ALIF) return true;
    const v = vorher ? vorher.zeichen : "";
    if (e.basis === WAW) return v.includes(DAMMA);
    if (e.basis === YA) return v.includes(KASRA);
    return false;
  }
  function naechsterGesprochener(e, folge, k) {
    let j = k + 1;
    const hatFathatan = e.zeichen.includes(TANWIN_F) || e.zeichen.includes(MIM_KLEIN) && e.zeichen.includes(FATHA);
    if (hatFathatan && folge[j] && SITZ.has(folge[j].basis) && folge[j].zeichen === "") j++;
    while (folge[j] && istStumm(folge[j], folge[j - 1])) j++;
    return folge[j] || null;
  }
  function lautVon(n) {
    if (n.zeichen.includes(HAMZA_OBEN) || n.zeichen.includes(HAMZA_UNTEN)) return "ء";
    return n.basis;
  }
  function istVerlaengerung(e, vorher) {
    if (e.zeichen.includes(KLEIN_ALIF) || e.zeichen.includes(KLEIN_WAW) || e.zeichen.includes(KLEIN_YA)) {
      if (e.zeichen.includes(KLEIN_ALIF) && (hatHamza(e) || e.hamzaSitz) && e.basis !== ALIF && e.basis !== TATWIL) {
        return false;
      }
      return true;
    }
    if (e.basis !== ALIF && e.basis !== WAW && e.basis !== YA) return false;
    for (const z of e.zeichen) if (VOKALE.has(z)) return false;
    if (e.zeichen.includes(SCHADDA)) return false;
    if (hatHamza(e) || e.zeichen.includes(SUKUN)) return false;
    if (e.zeichen.includes(TASHIL)) return false;
    if (!vorher) return false;
    const v = vorher.zeichen;
    if (e.basis === ALIF && SITZ.has(e.basis) && e.zeichen === "" && v.includes(MIM_KLEIN) && v.includes(FATHA)) {
      return false;
    }
    if (e.basis === ALIF) return v.includes(FATHA);
    if (e.basis === YA) return v.includes(KASRA);
    if (e.basis === WAW) return v.includes(DAMMA);
    return false;
  }
  return {
    regelFarbe: { "ghunnah-schadda": "ghunnah", "nicht-gesprochen": "nicht-gesprochen", "madd-lang": "madd-lazim", "madd-mittel": "madd-wadschib", "ikhfa": "ghunnah", "idgham-gunnah": "ghunnah", "idgham-ohne": "nicht-gesprochen", "iqlab": "ghunnah", "qalqalah": "qalqalah", "madd-normal": "madd-tabii" },
    css: ':root{--qf-madd-lazim:#bf857e;--qf-madd-wadschib:#f36a5f;--qf-madd-tabii:#b79357;--qf-ghunnah:#618d6b;--qf-nicht-gesprochen:#908976;--qf-qalqalah:#5792c2}\n:root[data-erscheinung="hell"]{--qf-madd-lazim:#a75c53;--qf-madd-wadschib:#bd524a;--qf-madd-tabii:#8b7042;--qf-ghunnah:#567d5f;--qf-nicht-gesprochen:#797464;--qf-qalqalah:#4878a0}\n#verseList .qf-madd-lazim{color:var(--qf-madd-lazim)}\n#verseList .qf-madd-wadschib{color:var(--qf-madd-wadschib)}\n#verseList .qf-madd-tabii{color:var(--qf-madd-tabii)}\n#verseList .qf-ghunnah{color:var(--qf-ghunnah)}\n#verseList .qf-nicht-gesprochen{color:var(--qf-nicht-gesprochen)}\n#verseList .qf-qalqalah{color:var(--qf-qalqalah)}\n#verseList .qw.laeuft .qf{color:inherit}',
    zerlege: zerlegeVers
  };
})();
function quranFarbenAn() {
  return SETTINGS.quranTajweed === "an";
}
const QF_VERSE = /* @__PURE__ */ new Map();
function quranFarbenStuecke(text) {
  if (QF_VERSE.has(text)) return QF_VERSE.get(text);
  const worte = quranWorte(text);
  const anfang = [];
  let such = 0;
  for (const w of worte) {
    const i = text.indexOf(w, such);
    anfang.push(i);
    such = i + w.length;
  }
  const jeWort = worte.map(() => []);
  let pos = 0, wi = 0;
  for (const teil of QURAN_FARBEN.zerlege(text)) {
    const von = pos, bis = pos + teil.text.length;
    pos = bis;
    const farbe = teil.art === "einheit" && teil.regel ? QURAN_FARBEN.regelFarbe[teil.regel] : null;
    if (!farbe) continue;
    while (wi < worte.length - 1 && anfang[wi + 1] <= von) wi++;
    if (von < anfang[wi] || bis > anfang[wi] + worte[wi].length) continue;
    jeWort[wi].push({ von: von - anfang[wi], bis: bis - anfang[wi], farbe });
  }
  const raus = { worte, jeWort };
  QF_VERSE.set(text, raus);
  return raus;
}
function quranFarbenWort(el, stuecke) {
  if (!stuecke.length || el.querySelector(".qf")) return;
  const knoten = [];
  const lauf = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let k = lauf.nextNode(); k; k = lauf.nextNode()) knoten.push(k);
  let ab = 0;
  for (const k of knoten) {
    const text = k.nodeValue, ende = ab + text.length;
    if (k.parentElement.closest(".tj-buchstabe")) {
      ab = ende;
      continue;
    }
    const teile = document.createDocumentFragment();
    let bis = ab;
    for (const s of stuecke) {
      const a = Math.max(s.von, bis), b = Math.min(s.bis, ende);
      if (a >= b) continue;
      if (a > bis) teile.append(text.slice(bis - ab, a - ab));
      const span = document.createElement("span");
      span.className = "qf qf-" + s.farbe;
      span.textContent = text.slice(a - ab, b - ab);
      teile.append(span);
      bis = b;
    }
    if (bis > ab) {
      if (bis < ende) teile.append(text.slice(bis - ab));
      k.replaceWith(teile);
    }
    ab = ende;
  }
}
function quranFarbenZeichnen() {
  const liste = document.getElementById("verseList");
  if (!liste) return;
  const an = quranFarbenAn();
  liste.classList.toggle("mit-farben", an);
  document.querySelectorAll("[data-qurantajweed]").forEach((b) => b.classList.toggle("active", b.dataset.qurantajweed === "an" === an));
  if (!an) {
    liste.querySelectorAll(".qf").forEach((s) => {
      const w = s.parentNode;
      s.replaceWith(...s.childNodes);
      w.normalize();
    });
    return;
  }
  if (!document.getElementById("quranFarbenCss")) {
    const css = document.createElement("style");
    css.id = "quranFarbenCss";
    css.textContent = QURAN_FARBEN.css;
    document.head.append(css);
  }
  const verse = VERSE_CACHE[OFFENE_SURE];
  if (!verse) return;
  liste.querySelectorAll(".verse-item[data-versnr]").forEach((karte) => {
    const vers = verse[Number(karte.dataset.versnr) - 1];
    if (!vers) return;
    const { worte, jeWort } = quranFarbenStuecke(String(vers.text_uthmani || ""));
    karte.querySelectorAll(".verse-ar .qw").forEach((el) => {
      const i = Number(el.dataset.w) - 1;
      if (jeWort[i] && el.textContent === worte[i]) quranFarbenWort(el, jeWort[i]);
    });
  });
}
document.addEventListener("click", (e) => {
  const k = e.target.closest && e.target.closest("[data-qurantajweed]");
  if (!k) return;
  SETTINGS.quranTajweed = k.dataset.qurantajweed;
  saveSettings();
  quranFarbenZeichnen();
});
