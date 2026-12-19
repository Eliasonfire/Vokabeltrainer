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
    regelFarbe: { "ghunnah-schadda": "ghunnah", "nicht-gesprochen": "nicht-gesprochen", "madd-lang": "madd-lazim", "madd-mittel": "madd-wadschib", "ikhfa": "ikhfa", "idgham-gunnah": "idgham-gunnah", "idgham-ohne": "idgham-ohne", "iqlab": "iqlab", "qalqalah": "qalqalah", "madd-normal": "madd-tabii" },
    css: ':root{--qf-madd-lazim:#bf857e;--qf-madd-wadschib:#f36a5f;--qf-madd-tabii:#b79357;--qf-ghunnah:#618d6b;--qf-nicht-gesprochen:#908976;--qf-qalqalah:#5792c2;--qf-ikhfa:#b98cf0;--qf-idgham-gunnah:#3fc1b0;--qf-iqlab:#e3cf5a;--qf-idgham-ohne:#f59ad0}\n:root[data-erscheinung="hell"]{--qf-madd-lazim:#a75c53;--qf-madd-wadschib:#bd524a;--qf-madd-tabii:#8b7042;--qf-ghunnah:#567d5f;--qf-nicht-gesprochen:#797464;--qf-qalqalah:#4878a0;--qf-ikhfa:#7f3fbf;--qf-idgham-gunnah:#00696f;--qf-iqlab:#665c00;--qf-idgham-ohne:#a81f7d}\n#verseList .qf-madd-lazim{color:var(--qf-madd-lazim)}\n#verseList .qf-madd-wadschib{color:var(--qf-madd-wadschib)}\n#verseList .qf-madd-tabii{color:var(--qf-madd-tabii)}\n#verseList .qf-ghunnah{color:var(--qf-ghunnah)}\n#verseList .qf-nicht-gesprochen{color:var(--qf-nicht-gesprochen)}\n#verseList .qf-qalqalah{color:var(--qf-qalqalah)}\n#verseList .qf-ikhfa{color:var(--qf-ikhfa)}\n#verseList .qf-idgham-gunnah{color:var(--qf-idgham-gunnah)}\n#verseList .qf-iqlab{color:var(--qf-iqlab)}\n#verseList .qf-idgham-ohne{color:var(--qf-idgham-ohne)}\n#verseList.mit-farben .tj-buchstabe{color:inherit;border-radius:.16em}\n#verseList.mit-farben .tj-buchstabe.tj-rot{background:color-mix(in srgb,var(--tj-rot) 30%,transparent)}\n#verseList.mit-farben .tj-buchstabe.tj-orange{background:color-mix(in srgb,var(--tj-orange) 32%,transparent)}\n#verseList.mit-farben .tj-buchstabe.tj-blau{background:color-mix(in srgb,var(--tj-blau) 30%,transparent)}\n#verseList.mit-farben .tj-buchstabe.tj-lila{background:color-mix(in srgb,var(--tj-lila) 30%,transparent)}\n.qla{position:relative}\n.qla-lam::before,.qla-alif::after{content:attr(data-qla);position:absolute;left:0;top:0;line-height:normal;white-space:pre;pointer-events:none}\n.qla-lam::before{color:var(--qla-lam);clip-path:polygon(evenodd,-1em -1em,2em -1em,2em 3em,-1em 3em,-1em -1em,-0.4em -0.4em,0.31em -0.4em,0.31em 0.43em,0.42em 0.445em,0.435em 0.6em,0.44em 0.8em,0.418em 0.94em,0.442em 0.975em,0.53em 1em,0.53em 1.11em,0.45em 1.11em,0.418em 1.027em,0.403em 0.99em,0.3em 1.09em,0.24em 1.12em,0.24em 1.23em,0.36em 1.23em,0.36em 1.9em,-0.4em 1.9em,-1em -1em)}\n.qla-alif::after{color:var(--qla-alif);clip-path:polygon(-0.4em -0.4em,0.31em -0.4em,0.31em 0.43em,0.42em 0.445em,0.435em 0.6em,0.44em 0.8em,0.418em 0.94em,0.442em 0.975em,0.53em 1em,0.53em 1.11em,0.45em 1.11em,0.418em 1.027em,0.403em 0.99em,0.3em 1.09em,0.24em 1.12em,0.24em 1.23em,0.36em 1.23em,0.36em 1.9em,-0.4em 1.9em)}\n.qla-v.qla-lam::before{clip-path:polygon(evenodd,-1em -1em,.695em -1em,.695em 3em,-1em 3em,-1em -1em,-0.4em -0.4em,0.27em -0.4em,0.27em 0.47em,0.45em 0.47em,0.47em 0.75em,0.45em 0.9em,0.43em 0.985em,0.41em 1.012em,0.28em 1.11em,0.08em 1.2em,0.08em 1.27em,0.35em 1.27em,0.35em 1.9em,-0.4em 1.9em,-1em -1em)}\n.qla-v.qla-alif::after{clip-path:polygon(-0.4em -0.4em,0.27em -0.4em,0.27em 0.47em,0.45em 0.47em,0.47em 0.75em,0.45em 0.9em,0.43em 0.985em,0.41em 1.012em,0.28em 1.11em,0.08em 1.2em,0.08em 1.27em,0.35em 1.27em,0.35em 1.9em,-0.4em 1.9em)}\n.qla-feld{--x:.36em;border-radius:.16em;background:linear-gradient(to right,color-mix(in srgb,var(--qla-feld-alif,transparent) 30%,transparent) var(--x),color-mix(in srgb,var(--qla-feld-lam,transparent) 30%,transparent) var(--x))}\n.qla-v.qla-feld{--x:.44em}\n#verseList .qw.laeuft .qf,#verseList .qw.laeuft .qla::before,#verseList .qw.laeuft .qla::after{color:inherit}',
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
const QF_LAMALIF = /ل[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]*[اآأإٱ][\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]*/g;
const QF_VERBINDET_NICHT = /[اآأإٱدذرزوؤءةى\s]/;
function quranLamAlifStellen(text) {
  const raus = [];
  for (const m of text.matchAll(QF_LAMALIF)) {
    let k = m.index - 1;
    while (k >= 0 && /\p{M}/u.test(text[k])) k--;
    raus.push({
      von: m.index,
      alif: m.index + m[0].search(/[اآأإٱ]/),
      bis: m.index + m[0].length,
      verbunden: k >= 0 && !QF_VERBINDET_NICHT.test(text[k])
    });
  }
  return raus;
}
const QF_MARKEN = /* @__PURE__ */ new WeakMap();
function quranWortMalen(el, text, marken, stuecke) {
  quranFarbenStil();
  QF_MARKEN.set(el, marken);
  if (!marken.length && !stuecke.length) {
    if (el.childElementCount) el.textContent = text;
    return;
  }
  const felder = quranFarbenAn() && !!el.closest("#verseList");
  const marke = new Array(text.length).fill(null), regel = new Array(text.length).fill(null);
  for (const m of marken) for (let i = m.i; i < m.i + m.len && i < text.length; i++) marke[i] = m;
  for (const s of stuecke) for (let i = s.von; i < s.bis; i++) regel[i] = s;
  const raus = document.createDocumentFragment();
  const spanne = (klasse, inhalt) => {
    const s = document.createElement("span");
    s.className = klasse;
    s.append(inhalt);
    return s;
  };
  const gewoehnlich = (a, b) => {
    for (let i = a; i < b; ) {
      let e = i;
      while (e < b && marke[e] === marke[i]) e++;
      const teil = document.createDocumentFragment();
      for (let j = i; j < e; ) {
        let f = j;
        while (f < e && regel[f] === regel[j]) f++;
        teil.append(regel[j] ? spanne("qf qf-" + regel[j].farbe, text.slice(j, f)) : text.slice(j, f));
        j = f;
      }
      raus.append(marke[i] ? spanne("tj-buchstabe " + marke[i].klasse, teil) : teil);
      i = e;
    }
  };
  let ab = 0;
  for (const l of quranLamAlifStellen(text)) {
    const seite = (a, b) => {
      let m = null, r = null;
      for (let i = a; i < b; i++) {
        m = m || marke[i];
        r = r || regel[i];
      }
      const ton = m && "var(--" + m.klasse + ")";
      return { farbe: felder || !ton ? r && "var(--qf-" + r.farbe + ")" : ton, feld: felder && ton };
    };
    const lam = seite(l.von, l.alif), alif = seite(l.alif, l.bis);
    if (!lam.farbe && !alif.farbe && !lam.feld && !alif.feld) continue;
    gewoehnlich(ab, l.von);
    const s = spanne("qla" + (l.verbunden ? " qla-v" : "") + (lam.farbe ? " qla-lam" : "") + (alif.farbe ? " qla-alif" : "") + (lam.feld || alif.feld ? " qla-feld" : ""), text.slice(l.von, l.bis));
    s.dataset.qla = (l.verbunden ? "ـ" : "") + text.slice(l.von, l.bis);
    for (const [name, wert] of [["--qla-lam", lam.farbe], ["--qla-alif", alif.farbe], ["--qla-feld-lam", lam.feld], ["--qla-feld-alif", alif.feld]])
      if (wert) s.style.setProperty(name, wert);
    raus.append(s);
    ab = l.bis;
  }
  gewoehnlich(ab, text.length);
  el.textContent = "";
  el.append(raus);
}
function quranFarbenStil() {
  if (document.getElementById("quranFarbenCss")) return;
  const css = document.createElement("style");
  css.id = "quranFarbenCss";
  css.textContent = QURAN_FARBEN.css;
  document.head.append(css);
}
function quranFarbenZeichnen() {
  const liste = document.getElementById("verseList");
  if (!liste) return;
  const an = quranFarbenAn();
  liste.classList.toggle("mit-farben", an);
  document.querySelectorAll("[data-qurantajweed]").forEach((b) => b.classList.toggle("active", b.dataset.qurantajweed === "an" === an));
  const verse = VERSE_CACHE[OFFENE_SURE];
  liste.querySelectorAll(".verse-item[data-versnr]").forEach((karte) => {
    const vers = an && verse && verse[Number(karte.dataset.versnr) - 1];
    const { worte, jeWort } = vers ? quranFarbenStuecke(String(vers.text_uthmani || "")) : { worte: [], jeWort: [] };
    karte.querySelectorAll(".verse-ar .qw").forEach((el) => {
      const i = Number(el.dataset.w) - 1;
      const text = el.textContent;
      const marken = el.classList.contains("tj-hat") ? QF_MARKEN.get(el) || [] : [];
      const stuecke = jeWort[i] && text === worte[i] ? jeWort[i] : [];
      if (stuecke.length || el.childElementCount) quranWortMalen(el, text, marken, stuecke);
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
