/* ================================================================
   Übung „Quiz“ (21.12.2026), Seite „Üben“
   ================================================================
   Elias, 21.12.2026: „wir können eigentlich auch in all meinen apps so quiz hinzufügen“, zum Platz: „mach bei russisch
   einfach wie bei den anderen apps den ,,üben" bereich und dort pack dann das quiz hin, auch die anderen apps alle sollen
   es so machen. anosnsten bin ich zufrieden“, zum Tagesziel: „wenns eigen ist dann auch als tageziel in abwechslung mit
   den anderen beiden“, und zu falschen Sätzen als Antwort: „Ja, höchstens drei“.

   Zwölf Fragen: sechs zu Wörtern (Bedeutung in beide Richtungen, Mehrzahl), drei Lückensätze, höchstens drei „Welcher
   Satz ist richtig?“. Gebaut wie im Russisch-Trainer (js/quiz.js dort).
   · Wörter nur aus dem Hörvorrat (hoerbareVokabeln): schon gesehen, nicht Box 7, nicht „Nach hinten“.
   · Lücken und falsche Sätze sind Aufgaben des Satzmodus, und nur aus Übungen, die er dort schon geöffnet hat; sonst käme
     Stoff, dessen Regelkarte er nie gesehen hat. Reicht das nicht, füllen Wörter auf.
   · Ein falscher Satz ist ein Buchsatz, in dem EIN Wort durch die falsche Antwort derselben Aufgabe ersetzt ist, nie frei
     erfunden. Nach der Antwort steht der richtige mit dem Grund da.
   Falsches kommt am Ende noch einmal. Kein Ton von selbst. Lernboxen und Statistik bleiben unberührt; gezählt wird nur,
   dass heute ein Quiz fertig wurde (vt_quizTag). Das ist an Quiz-Tagen der zweite Tagesring (heuteExtraModus()).
   ⛔ Nur EINE Antwort darf passen: quizNah() und quizFalscherSatz(). Bewacht von werkzeuge/pruefe-quiz.mjs. */

const QUIZ_LAENGE = 12, QUIZ_LUECKEN = 3, QUIZ_PAARE = 3;
const QUIZ_SATZ_WORTE = 8;          /* länger wird ein Satz als Antwort auf dem Handy dreizeilig */
/* „verneinung“ fehlt: vor der Gegenwart gibt es auch mā, da wären zwei Antworten vertretbar. */
const QUIZ_LUECKEN_AUS = ['isara', 'fem-form', 'fragewort', 'pronomen', 'endungen', 'verb-einsetzen', 'mehrzahl-einsetzen'];
const QUIZ_PAARE_AUS = ['isara', 'fem-form', 'haraka'];
/* Karten, die sich kein deutsches Wort teilen und trotzdem dieselbe Frage beantworten könnten. Am 21.12.2026 beim Lesen
   aller Karten seiner Bücher (Madina 1, Bayna Yadayk 1 bis Kapitel 4) herausgeschrieben, Auswahl von Claude. */
const QUIZ_NAH = [
  ['45825', '45990', '47991', '45955'],                             /* Klassenzimmer/Kapitel · Einheit · Sure/Kapitel · Lektion */
  ['45772', '46006', '45918'],                                      /* Lehrer · Professorin */
  ['45910', '45838', '46005', '45919', '45900'],                    /* junge Frau · Mädchen · Tochter · Frau · Ehefrau */
  ['45902', '45762', '45830', '45901', 'gram-awlad'],               /* junger Mann · Junge · Sohn · Kind · Kinder */
  ['45764', '45920', '45902'],                                      /* Mann · Ehemann · junger Mann */
  ['45751', '46013', '46015'],                                      /* Haus · Unterkunft · Wohnung */
  ['45804', '45818', '45890'],                                      /* Geschäft · Markt · Buchladen */
  ['45817', '45895', '45908', '45819'],                             /* Schule · weiterführende · Mittelschule · Universität */
  ['45994', '45996'],                                               /* Zahl · Nummer */
  ['45933', '45827'],                                               /* Prophet · Gesandter */
  ['45763', '45899', '45985'],                                      /* Student · Mitschüler · Freund */
  ['47223', 'isl-allah', '47658'], ['47858', 'isl-zakat'],          /* Gottheit · Allah · der Barmherzige; Almosen · Zakat */
  ['47216', 'isl-haram'], ['isl-mumin', '50312', 'isl-muslima'],    /* heilig · verboten; Gläubiger · Muslim */
  ['isl-tawba', 'isl-maghfira'], ['48402', '45887', '45891'],       /* Reue · Vergebung; heute · Tag · jetzt */
  ['45973', '45977'], ['45975', '45972', '46027'],                  /* zuhören · hören; zeigen · anschauen */
  ['45999', '46025'], ['45811', 'gram-harf-an'],                    /* Wudu machen · waschen; auf · über */
  ['45812', '45834', '45836'], ['45774', 'isl-amin'], ['isl-s01', 'isl-s02']                /* in · hier · dort; ja · amen; lass uns beten · das Gebet verrichten */
];
/* Nomen, die männlich UND weiblich vorkommen (Markt, Messer, Weg, Himmel …): mit ihnen wäre der „falsche“ Satz richtig. */
const QUIZ_BEIDE_GESCHLECHTER = ['سوق', 'سكين', 'طريق', 'سماء', 'سبيل', 'روح', 'حال', 'لسان', 'ذراع', 'فرس', 'بلد', 'عنق', 'قدر'];
/* Sätze mit diesen Wörtern (Koran, Gesandter, Prophet, Hadith, Kaaba, Hölle, Sunna) bekommen keine falsche Fassung; Auswahl von
   Claude. Der Name Allahs wird in quizFalscherSatz() eigens erkannt. */
const QUIZ_UNVERAENDERT = ['قران', 'رسول', 'نبي', 'حديث', 'كعبة', 'جهنم', 'سنة'];
const quizSkelett = z => uebSkelett(quizOhnePunkt(z.rein || z.wort)).replace(/^[وفبلك]?ال/, '');
const quizOhnePunkt = x => String(x).normalize('NFC').replace(/[.،؛؟!:«»]/g, '');
const QUIZ_DE_STOPP = new Set(['der', 'die', 'das', 'ein', 'eine', 'einer', 'und', 'oder', 'mit', 'im', 'in', 'zu', 'al', 'ist', 'ich', 'es', 'gr', 'von', 'für']);

let QUIZ = { liste: [], idx: 0, erste: 0, falsch: [], gewaehlt: null, ordnung: [], deOffen: false, sperreBis: 0 };
/* ⭐ Schon gestellte Fragen, die ältesten zuerst; eine kommt erst wieder, wenn alles andere dran war. Elias, 21.12.2026
   (Talib-Sitzung): „aber das quiz routiert aucch mit seinen fragen und so ja? also nicht das jedesmal die selben 12 fragen
   kommen“. Gilt über Neuladen und Tage hinweg, je Gerät: abgeglichen wird die Liste nicht (wie vt_hoerGefragt). */
const QUIZ_GEFRAGT = 'vt_quizGefragt';
let QUIZ_GEHABT = new Set();
function quizGehabtLaden(){ const l = LS.get(QUIZ_GEFRAGT, []); QUIZ_GEHABT = new Set(Array.isArray(l) ? l : []); }
function quizMerken(k){ QUIZ_GEHABT.delete(k); QUIZ_GEHABT.add(k); }

/* ---------- Tagesziel: ein fertiges Quiz ---------- */
function quizTag(){
  const heute = todayStr(0), t = LS.get('vt_quizTag', null);
  return t && t.tag === heute ? t : { tag: heute, gesamt: 0 };
}
function quizTagesziel(){ return 1; }

/* ---------- Fragen zu Wörtern ---------- */
function quizFrisch(liste, schluessel){
  const neu = liste.filter(x => !QUIZ_GEHABT.has(schluessel(x)));
  const platz = new Map([...QUIZ_GEHABT].map((k, i) => [k, i]));
  return [...shuffle(neu), ...liste.filter(x => QUIZ_GEHABT.has(schluessel(x))).sort((a, b) => platz.get(schluessel(a)) - platz.get(schluessel(b)))];
}
/* Alle deutschen Wörter der Karte, auch die in Klammern: „sie (Pl. m.)“ steht nie neben „sie (Sg.)“. Kurze Wörter wie
   „von“ zählen, wenn die Karte aus nichts anderem besteht. */
function quizDeWorte(w){
  const alle = String(w.de || '').toLowerCase().match(/[a-zäöüß]+/g) || [], ohne = alle.filter(t => t.length > 1 && !QUIZ_DE_STOPP.has(t));
  return ohne.length ? ohne : alle;
}
const quizText = w => String(w.sg || w.ar || '').normalize('NFC').split(/[|\/]/)[0].trim();
const quizIstSatz = w => quizText(w).split(/\s+/).length >= 3 || /[.!?؟]$/.test(quizText(w));
/* Könnten beide Karten dieselbe Frage richtig beantworten? Ganze Sätze stehen nur neben ihresgleichen, sonst verrät die
   Form die Antwort. */
function quizNah(a, b){
  /* Dieselbe arabische Form steht nie zweimal da: „Jugend“ und die Mehrzahl von „junger Mann“ sind beide shabāb (24.12.2026). */
  if (!hoerTaugtAlsAblenker(a, b) || quizIstSatz(a) !== quizIstSatz(b) || quizText(a) === quizText(b)) return true;
  const da = new Set(quizDeWorte(a)), x = String(a.id), y = String(b.id);
  return quizDeWorte(b).some(t => da.has(t)) || QUIZ_NAH.some(g => g.includes(x) && g.includes(y));
}
function quizFalsche(w, vorrat){
  let pool = vorrat.filter(x => !quizNah(w, x));
  const art = pool.filter(x => x.type === w.type);
  if (art.length >= 12) pool = art;
  for (let i = 0; i < 8; i++){
    const f = waehleAblenker(w, pool, 3);
    if (f.length < 3) return null;
    /* auch untereinander nichts Gleichwertiges: das spätere fällt weg, dann noch einmal */
    const weg = f.find((x, k) => f.slice(0, k).some(y => quizNah(x, y)));
    if (!weg) return f;
    pool = pool.filter(x => x !== weg);
  }
  return null;
}
function quizMehrzahl(w){
  const eintrag = uebMehrzahlKarten().find(e => e.karte === w);
  if (!eintrag) return null;
  const f = uebMehrzahlFalsche({ eintrag, k: 0 }, 3);
  return f.length < 3 ? null : { art: 'mehrzahl', wort: w, frage: 'Was ist die Mehrzahl?', opt: [eintrag.formen[0], ...f.map(x => x.form)], richtig: 0,
    unter: [null, ...f.map(x => `${x.einzahl} · ${x.de}`)], alle: eintrag.formen };
}
function quizWoerter(anzahl){
  const einzeln = w => !/#(pl|du|pr)$/.test(String(w.id));
  let vorrat = hoerbareVokabeln().filter(einzeln);
  if (vorrat.length < 20) vorrat = bekannteVokabeln().filter(w => einzeln(w) && w.ar && w.de);
  /* Jede dritte Frage geht nach der Mehrzahl. Sie wird eigens gemerkt: dasselbe Wort darf einmal nach der Bedeutung und ein
     andermal nach der Mehrzahl gefragt werden. */
  const aus = [], mehrzahlen = Math.floor(anzahl / 3);
  for (const art of ['m', 'w']) for (const w of quizFrisch(vorrat, w => art + w.id)){
    if (aus.length === (art === 'm' ? mehrzahlen : anzahl)) break;
    if (aus.some(s => quizText(s.wort) === quizText(w) || s.wort.de === w.de)) continue;
    let s = null;
    if (art === 'm') s = quizMehrzahl(w);
    else {
      const f = quizFalsche(w, vorrat);
      if (f) s = aus.length % 2
        ? { art: 'zurueck', wort: w, frage: 'Wie heißt das auf Arabisch?', opt: [w, ...f].map(quizText), unter: [null, ...f.map(x => x.de)], richtig: 0 }
        : { art: 'hin', wort: w, frage: 'Was heißt das?', opt: [w, ...f].map(x => x.de), richtig: 0 };
    }
    if (!s) continue;
    quizMerken(art + w.id);
    aus.push(s);
  }
  return aus;
}

/* ---------- Fragen zu Sätzen ---------- */
/* Übungen, die er im Satzmodus schon geöffnet oder beantwortet hat. */
function quizGeuebt(ids){
  const v = LS.get(UEBUNG_VORGESTELLT, {}) || {}, stand = (typeof UEBUNG_STAND === 'object' && UEBUNG_STAND) || {};
  return ids.filter(id => v['uebung:' + id] || (stand[id] && stand[id].gestellt > 0));
}
function quizLuecken(anzahl, alle, weg){
  const aus = [], name = a => 'l' + a.modus.nr + '|' + a.satz.id + '|' + a.wortIdx;
  /* je Übung gleich viele, sonst kämen fast nur Hinweiswörter und Adjektive */
  const vorrat = quizGeuebt(QUIZ_LUECKEN_AUS).flatMap(id => quizFrisch((alle[id] || []).filter(a => !a.ohneSatz && a.zeilen.length >= 3 && a.zeilen.length <= 14), name).slice(0, 20));
  /* erst drei verschiedene Übungen, dann irgendeine */
  for (const streng of [true, false]) for (const a of quizFrisch(vorrat, name)){
    if (aus.length === anzahl) break;
    if (weg.has(a.satz.sentAr) || aus.some(s => s.auf.satz.sentAr === a.satz.sentAr || (streng && s.auf.modus === a.modus))) continue;
    /* höchstens vier Antworten, in der festen Reihenfolge der Übung */
    const falsch = shuffle(a.optionen.filter(o => o.wert !== a.loesung)).slice(0, 3);
    const opt = a.optionen.filter(o => o.wert === a.loesung || falsch.includes(o));
    quizMerken(name(a));
    aus.push({ art: 'luecke', auf: a, frage: a.frage, opt: opt.map(o => o.text), unter: opt.map(o => o.kuerzel || null), richtig: opt.findIndex(o => o.wert === a.loesung), warum: a.aufloesung });
  }
  return aus;
}

const quizZeilenText = (a, i, neu) => a.zeilen.map((t, k) => k === i ? neu : String(t.wort).normalize('NFC')).join(' ');
/* Der Satz mit EINEM falschen Wort, oder null, wenn der falsche auch richtig sein könnte. */
function quizFalscherSatz(a){
  const i = a.wortIdx, z = a.zeilen[i];
  if (i == null || !z || a.zeilen.length < 2 || a.zeilen.length > QUIZ_SATZ_WORTE) return null;
  const wort = String(z.wort).normalize('NFC'), rein = String(z.rein || '').normalize('NFC'), davor = a.zeilen[i - 1];
  /* Sätze mit dem Namen Allahs und Sätze, die ein Wort nur anführen («…»), werden nicht verändert. */
  if (/الل[َّٰ]*ه|لِل[َّٰ]*ه/.test(String(a.satz.sentAr).normalize('NFC')) || /[«»]/.test(a.satz.sentAr)) return null;
  if (a.zeilen.some(t => QUIZ_UNVERAENDERT.includes(quizSkelett(t)))) return null;
  if (a.modus.id === 'haraka'){
    /* Nur direkt hinter einer Genitivpartikel, dort ist jede andere Endung falsch. Hinter Kāf und Hāʾ kann der letzte Vokal
       zu „dein“ oder „sein“ gehören. */
    if (!davor || !istHarfJarr(davor.wort) || /[كه]$/.test(uebSkelett(rein))) return null;
    const m = /[\u064B-\u0650](?=[^\u0621-\u064A]*$)/.exec(wort), statt = m && { '\u064D': '\u064C', '\u0650': '\u064F', '\u064E': '\u064F' }[m[0]];
    return statt ? quizZeilenText(a, i, wort.slice(0, m.index) + statt + wort.slice(m.index + 1)) : null;
  }
  if (a.zeilen.some(t => QUIZ_BEIDE_GESCHLECHTER.includes(quizSkelett(t)))) return null;
  /* „im Haus der neuen Lehrerin“: hinter einem Besitz könnte sich das Adjektiv auch auf das erste Wort beziehen. */
  if (a.modus.id === 'fem-form' && davor && /مُضَاف إِلَيْه/.test(String(davor.rolle))) return null;
  /* „Ich bin Lehrer“ und „Ich bin Lehrerin“ stimmen beide. */
  if (a.modus.id === 'fem-form' && a.zeilen.some(t => ['انا', 'نحن'].includes(quizSkelett(t)))) return null;
  const text = o => String(o.text).normalize('NFC'), richtig = a.optionen.find(o => o.wert === a.loesung);
  if (!richtig || text(richtig) !== rein || !wort.includes(rein)) return null;
  let falsch = a.optionen.filter(o => o.wert !== a.loesung && !/[|\/]/.test(o.text));
  if (a.modus.id === 'isara'){
    /* „Was ist das?“, „Das ist für Khalid“, „Das ist verboten“: ohne ein Nomen dahinter stimmen beide Formen. */
    const danach = a.zeilen[i + 1];
    if (!danach || /[؟.،]$/.test(wort) || String(danach.wort).normalize('NFC').startsWith('لِ') || ['حرام', 'حلال'].includes(quizSkelett(danach))) return null;
    /* nur dieser gegen diese und jener gegen jene; nah gegen fern wäre im Arabischen beides richtig */
    const paar = [['هذا', 'هذه'], ['ذلك', 'تلك']].find(p => p.includes(uebSkelett(rein)));
    falsch = paar ? falsch.filter(o => paar.includes(uebSkelett(o.text))) : [];
  }
  return falsch.length === 1 ? quizZeilenText(a, i, wort.replace(rein, text(falsch[0]))) : null;
}
function quizPaare(anzahl, alle){
  const vorrat = quizGeuebt(QUIZ_PAARE_AUS).flatMap(id => alle[id] || []), aus = [], name = a => 'p' + a.satz.id;
  for (const streng of [true, false]) for (const a of quizFrisch(vorrat, name)){
    if (aus.length === anzahl) break;
    if (aus.some(s => s.auf.satz.sentAr === a.satz.sentAr || (streng && s.auf.modus === a.modus))) continue;
    const falsch = quizFalscherSatz(a);
    if (!falsch) continue;
    quizMerken(name(a));
    aus.push({ art: 'paar', auf: a, frage: 'Welcher Satz ist richtig?', opt: [quizZeilenText(a), falsch], richtig: 0, warum: a.aufloesung });
  }
  return aus;
}

/* ---------- Ablauf ---------- */
function quizNeu(){
  /* Derselbe Vorrat wie beim Öffnen des Satzmodus (openSentences in js/saetze.js). */
  SATZ_THEMA = 'alle';
  SENT.list = satzListe(SATZ_THEMA);
  if (SENT.idx >= SENT.list.length) SENT.idx = 0;
  quizGehabtLaden();
  const alle = uebungenAufbauen(), paare = quizPaare(QUIZ_PAARE, alle);
  const luecken = quizLuecken(QUIZ_LUECKEN, alle, new Set(paare.map(s => s.auf.satz.sentAr)));
  const liste = shuffle([...paare, ...luecken, ...quizWoerter(QUIZ_LAENGE - paare.length - luecken.length)]);
  QUIZ = { liste, idx: 0, erste: liste.length, falsch: [] };
  LS.set(QUIZ_GEFRAGT, [...QUIZ_GEHABT].slice(-3000));
  quizAufgabe();
}
/* Die Formen einer Lücke bleiben in ihrer festen Reihenfolge, alles andere wird gemischt. */
function quizAufgabe(){
  const s = QUIZ.liste[QUIZ.idx], nr = s ? s.opt.map((_, i) => i) : [];
  QUIZ.gewaehlt = null; QUIZ.deOffen = false; QUIZ.sperreBis = 0; QUIZ.ordnung = s && s.art === 'luecke' ? nr : shuffle(nr);
}
function quizWahl(i){
  const s = QUIZ.liste[QUIZ.idx];
  if (!s || QUIZ.gewaehlt !== null || !(i in s.opt)) return;
  QUIZ.gewaehlt = i;
  if (i !== s.richtig){
    QUIZ.sperreBis = Date.now() + Q8_SPERRE_MS;             /* wie beim Hören und im Satzmodus: erst lesen, dann weiter */
    QUIZ.liste.push(s);
    if (!QUIZ.falsch.includes(s)) QUIZ.falsch.push(s);
  }
  renderQuiz();
  const r = document.querySelector('#quizInhalt .ueb-rueck');
  if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function quizWeiter(){
  if (QUIZ.gewaehlt === null || QUIZ.sperreBis > Date.now()) return;
  QUIZ.idx++;
  quizAufgabe();
  if (QUIZ.idx >= QUIZ.liste.length){
    const t = quizTag();
    t.gesamt++; LS.set('vt_quizTag', t);
    if (typeof feierKonfetti === 'function') feierKonfetti(100);
  }
  renderQuiz();
  const k = document.getElementById('main');
  if (k) k.scrollTo({ top: 0, behavior: 'instant' });
}

/* ---------- Anzeige ---------- */
const quizAr = (t, klasse) => `<span class="${klasse || 'quiz-ar'}" lang="ar" dir="rtl">${escapeHtml(t)}</span>`;
function quizSatzHtml(a, offen){
  return a.zeilen.map((t, i) => {
    let text = t.wort;
    if (!offen && a.verdeckt && i === a.wortIdx) text = '____';
    else if (!offen && a.ohneSuffix && a.ohneSuffix[i] != null) text = a.ohneSuffix[i];
    return `<span class="ueb-wort${i === a.wortIdx ? ' hervor' + (offen ? ' richtig' : '') : ''}">${escapeHtml(text)}</span>`;
  }).join(' ');
}
/* Wie im Satzmodus: das Deutsche ist verschwommen, bis er antippt; das gesuchte Wort bleibt lesbar. */
function quizDeHtml(a, offen){
  const klar = a.deKlar || a.modus.deKlar || (a.verdeckt ? uebDeKlarAusWort(a) : null);
  const text = !klar ? escapeHtml(a.satz.sentDe || '') : String(a.satz.sentDe || '').split(/(\s+)/).map(t => !t || /^\s+$/.test(t) ? t : `<span class="${klar.test(t) ? 'de-klar' : 'de-wort'}">${escapeHtml(t)}</span>`).join('');
  return `<div class="ueb-de${klar ? ' de-teilweise' : ''} de-tippbar${offen ? '' : ' de-verschwommen'}" data-quizde>${text}</div>`;
}
function quizFrageHtml(s, zu){
  if (s.art === 'luecke') return `<div class="ueb-satz" lang="ar" dir="rtl">${quizSatzHtml(s.auf, zu)}</div>${quizDeHtml(s.auf, zu || QUIZ.deOffen)}`;
  if (s.art === 'paar') return `<div class="ueb-de">${escapeHtml(s.auf.satz.sentDe || '')}</div>`;
  if (s.art === 'zurueck') return `<div class="quiz-gross">${escapeHtml(s.wort.de)}</div>`;
  return `<div class="quiz-gross">${quizAr(quizText(s.wort))}</div>${s.art === 'mehrzahl' ? `<div class="ueb-de">${escapeHtml(s.wort.de)}</div>` : ''}`;
}
/* Die Lösung als Zeile: Arabisch und Deutsch untereinander, nie gemischt in einer Zeile. */
function quizLoesungHtml(s){
  if (s.auf) return quizAr(quizZeilenText(s.auf)) + `<span class="quiz-de">${escapeHtml(s.auf.satz.sentDe || '')}</span>`;
  return quizAr(quizText(s.wort)) + (s.art === 'mehrzahl' ? quizAr(s.alle.join(' / ')) : '') + `<span class="quiz-de">${escapeHtml(s.wort.de)}</span>`;
}
function quizRueckHtml(s, gut){
  /* Verb und Mehrzahl einsetzen sagen, wozu die gewählte Form gehört. */
  const gewaehlt = !gut && s.art === 'luecke' ? s.auf.optionen.find(o => o.text === s.opt[QUIZ.gewaehlt]) : null;
  const text = [gewaehlt && gewaehlt.falsch, s.warum].filter(Boolean).join(' ');
  const warum = s.auf ? uebungWarum(s.auf) : null;
  return `<div class="ueb-rueck ${gut ? 'gut' : 'schlecht'}">${gut ? 'Richtig.' : 'Nicht ganz.'}${text ? ' ' + arabischHervor(text) : ''}
      ${s.auf || (gut && s.art !== 'mehrzahl') ? '' : `<div class="quiz-loesung">${quizLoesungHtml(s)}</div>`}
      ${warum ? `<button class="ueb-warum" type="button" data-regelkarte="${escapeHtml(warum.id)}">Warum? → ${arabischHervor(warum.name)}</button>` : ''}</div>`;
}
function quizEndeHtml(){
  return `<div class="ueb-box" id="quizEnde">
      <div class="ueb-kopf"><span class="ueb-name">Quiz fertig</span><span class="ueb-stand">${QUIZ.erste - QUIZ.falsch.length}\u00A0von\u00A0${QUIZ.erste} gleich richtig</span></div>
      <div class="ueb-frage">${QUIZ.falsch.length ? 'Diese schau dir noch einmal an:' : 'Alles richtig.'}</div>
      ${QUIZ.falsch.map(s => s.wort ? `<button class="quiz-nochmal" type="button" data-quizkarte="${escapeHtml(String(s.wort.id))}">${quizLoesungHtml(s)}</button>` : `<div class="quiz-nochmal">${quizLoesungHtml(s)}</div>`).join('')}
      <div class="ueb-fuss"><div class="ueb-knoepfe">
        <button class="btn btn-secondary btn-klein" type="button" data-back>Beenden</button>
        <button class="btn btn-primary btn-klein" type="button" data-quizneu>Noch ein Quiz</button>
      </div></div>
    </div>`;
}
function renderQuiz(){
  const ziel = document.getElementById('quizInhalt');
  if (!ziel) return;
  if (!QUIZ.erste){ ziel.innerHTML = '<div class="empty-state">Für das Quiz brauchst du erst ein paar Wörter. Lerne zuerst einige Karten.</div>'; return; }
  const s = QUIZ.liste[QUIZ.idx];
  if (!s){ ziel.innerHTML = quizEndeHtml(); return; }
  const nochmal = QUIZ.idx >= QUIZ.erste, zu = QUIZ.gewaehlt !== null, gut = QUIZ.gewaehlt === s.richtig, arabisch = s.art !== 'hin';
  const knoepfe = QUIZ.ordnung.map(i => {
    const unter = s.unter && s.unter[i] && (zu || s.art === 'luecke') ? s.unter[i] : '';
    return `<button class="ueb-option${!zu ? '' : i === s.richtig ? ' richtig' : i === QUIZ.gewaehlt ? ' falsch' : ''}" type="button" data-quizwahl="${i}"${zu ? ' disabled' : ''}>${arabisch ? quizAr(s.opt[i], 'opt-ar') : escapeHtml(s.opt[i])}${unter ? `<span class="opt-de${s.art === 'luecke' ? ' opt-kuerzel' : ''}" dir="ltr">${arabischHervor(unter)}</span>` : ''}</button>`;
  }).join('');
  const lang = s.art === 'paar' || s.opt.some(t => t.length > (arabisch ? 40 : 34));
  ziel.innerHTML = `<div class="ueb-box">
      <div class="ueb-kopf"><span class="ueb-name">${nochmal ? 'Noch einmal' : 'Quiz'}</span><span class="ueb-stand">${nochmal ? 'noch ' + (QUIZ.liste.length - QUIZ.idx) : (QUIZ.idx + 1) + '\u00A0/\u00A0' + QUIZ.erste}</span></div>
      <div class="progress-track ueb-balken"><div class="progress-fill" style="width:${Math.round(100 * (QUIZ.idx + (zu ? 1 : 0)) / QUIZ.liste.length)}%"></div></div>
      <div class="ueb-frage">${arabischHervor(s.frage)}</div>
      ${quizFrageHtml(s, zu)}
      <div class="ueb-wahl${lang ? ' quiz-lang' : ''}${zu ? ' beantwortet' : ''}"${s.art === 'luecke' ? ' dir="rtl"' : ''}>${knoepfe}</div>
      ${zu ? quizRueckHtml(s, gut) : ''}
      <div class="ueb-fuss"><div class="ueb-knoepfe">
        <button class="btn btn-secondary btn-klein" type="button" data-back>Beenden</button>
        ${zu ? '<button class="btn btn-primary btn-klein" type="button" id="btnQuizWeiter" data-quizweiter>Weiter</button>' : ''}
      </div></div>
    </div>`;
  if (zu && typeof q8Sperre === 'function') q8Sperre(document.getElementById('btnQuizWeiter'), QUIZ.sperreBis, 'Weiter');
}

/* Beim Öffnen: ein angefangenes Quiz läuft weiter, ein fertiges beginnt neu (js/navigation.js). */
function oeffneQuiz(){
  if (!QUIZ.erste || QUIZ.idx >= QUIZ.liste.length) quizNeu();
  renderQuiz();
}

(function(){
  const ziel = document.getElementById('quizInhalt');
  if (!ziel) return;
  ziel.addEventListener('click', e => {
    const wahl = e.target.closest('[data-quizwahl]'), karte = e.target.closest('[data-quizkarte]');
    if (wahl){ quizWahl(Number(wahl.dataset.quizwahl)); return; }
    if (karte){ zeigeWortKarte(karte.dataset.quizkarte); return; }
    if (e.target.closest('[data-quizde]')){ QUIZ.deOffen = !QUIZ.deOffen; renderQuiz(); return; }
    if (e.target.closest('[data-quizweiter]')){ quizWeiter(); return; }
    if (e.target.closest('[data-quizneu]')){ quizNeu(); renderQuiz(); }
  });
})();
