/* =====================================================================
   Regeln auffrischen (24.12.2026)

   Elias zu Vorschlag 23: „dann mach das alles“, danach: „das mit den regeln kannst du auch in all meine apps machen“.
   Wer eine Regel liest oder übt, bekommt nach 1, 3, 7 und 16 Tagen zwei Fragen dazu (REGEL_ABSTAND, regelVormerken,
   regelAufgefrischt in js/kern.js). Höchstens drei Regeln auf einmal. Der Eintrag auf „Üben“ und „Regeln“ steht nur, wenn
   heute etwas dran ist. Lernboxen und Tagesziele bleiben unberührt. Vorbild: Talib, js/regeluebung.js.
   Der obere Teil ist in Englisch, Deutsch, Vokabeltrainer und Russisch derselbe, nur auffrischFragen() ganz unten ist je App
   eigen. Zahlen und Aufbau von Claude. Bewacht von test-auffrischen.mjs. */
const AUFFR_REGELN = 3, AUFFR_FRAGEN = 2;
let AUFFR = { liste: [], idx: 0, erste: 0, falsch: [], regeln: [], a: null };
let AUFFR_VORRAT = null;
const auffrTx = t => typeof inSprache === 'function' ? inSprache(t) : t;

function regelnFaellig(){
  const heute = todayStr(0);
  return Object.entries(REGEL_STAND).filter(([id, e]) => e && e.afAm && e.afAm <= heute && grammatikRegel(id) && !regelAusgeblendet(grammatikRegel(id)))
    .sort((a, b) => a[1].afAm < b[1].afAm ? -1 : a[1].afAm > b[1].afAm ? 1 : 0).map(([id]) => id);
}
/* Die Regeln der nächsten Runde mit ihren Fragen. Eine Regel, zu der es keine Frage gibt, wird nicht mehr vorgemerkt. */
function auffrischVorrat(){
  const faellig = regelnFaellig(), marke = todayStr(0) + '|' + faellig.join(' ');
  if (AUFFR_VORRAT && AUFFR_VORRAT.marke === marke) return AUFFR_VORRAT.regeln;
  const regeln = [];
  for (const id of faellig){
    if (regeln.length >= AUFFR_REGELN) break;
    let fragen = [];
    try { fragen = auffrischFragen(id, AUFFR_FRAGEN) || []; } catch (e) { console.warn('auffrischen', id, e); }
    if (fragen.length) regeln.push({ id, name: regelText(id).name, fragen });
    else { delete REGEL_STAND[id].af; delete REGEL_STAND[id].afAm; LS.set('vt_regelStand', REGEL_STAND); }   /* beim nächsten Lesen wieder */
  }
  AUFFR_VORRAT = { marke, regeln };
  return regeln;
}
function auffrischStarten(){
  const vorrat = auffrischVorrat();
  if (!vorrat.length) return false;
  const liste = vorrat.flatMap(r => r.fragen.map(f => ({ ...f, rid: r.id })));
  AUFFR = { liste, idx: 0, erste: liste.length, falsch: [], regeln: vorrat.map(r => ({ id: r.id, name: r.name, offen: r.fragen.length, gut: true })), a: null };
  AUFFR_VORRAT = null;
  auffrischAufgabe();
  return true;
}
function auffrischAufgabe(){
  const s = AUFFR.liste[AUFFR.idx];
  AUFFR.a = s ? { fertig: null, gewaehlt: null, ordnung: shuffle(s.opt.map((_, i) => i)) } : null;
}
function auffrischWahl(i){
  const s = AUFFR.liste[AUFFR.idx];
  if (!s || AUFFR.a.fertig || !(i in s.opt)) return;
  const gut = i === s.richtig;
  AUFFR.a.gewaehlt = i; AUFFR.a.fertig = gut ? 'gut' : 'schlecht';
  if (AUFFR.idx < AUFFR.erste){
    const r = AUFFR.regeln.find(x => x.id === s.rid);
    merkeRegel(s.rid, gut);
    r.offen--; r.gut = r.gut && gut;
    if (!gut || !r.offen) regelAufgefrischt(s.rid, r.gut);
  }
  if (!gut){ AUFFR.liste.push(s); if (!AUFFR.falsch.includes(s)) AUFFR.falsch.push(s); }
  auffrischZeichnen();
  /* Der gedrückte Knopf ist gesperrt: der Fokus geht auf die Rückmeldung, die Vorlesefunktion liest sie vor. */
  const m = document.querySelector('#auffrInhalt .ueb-rueck'), f = document.querySelector('#auffrInhalt .ueb-fuss');
  if (m){ m.tabIndex = -1; m.focus({ preventScroll: true }); }
  if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function auffrischWeiter(){
  if (!AUFFR.a || !AUFFR.a.fertig) return;
  AUFFR.idx++; auffrischAufgabe(); auffrischZeichnen();
  const k = document.getElementById('main');
  if (k) k.scrollTo({ top: 0, behavior: 'instant' });
}

const auffrText = (t, lang) => `<span lang="${lang || 'de'}" dir="auto"${lang === 'ar' ? ' class="auffr-ar"' : ''} data-nicht-uebersetzen>${escapeHtml(t)}</span>`;
/* `marke` = das Stück des Satzes, um das es geht. */
function auffrSatz(s){
  const i = s.marke ? s.gross.indexOf(s.marke) : -1;
  const innen = i < 0 ? escapeHtml(s.gross) : escapeHtml(s.gross.slice(0, i)) + '<mark class="auffr-marke">' + escapeHtml(s.marke) + '</mark>' + escapeHtml(s.gross.slice(i + s.marke.length));
  return `<div class="ueb-satz auffr-satz${s.lang === 'ar' ? ' auffr-ar' : ''}" lang="${s.lang || 'de'}" dir="auto" data-nicht-uebersetzen>${innen}</div>`;
}
function auffrischEndeHtml(){
  const mehr = regelnFaellig().length;
  return `<div class="ueb-box" id="auffrEnde">
      <div class="ueb-kopf"><span class="ueb-name">${auffrTx('Regeln aufgefrischt')}</span><span class="ueb-stand">${AUFFR.erste - AUFFR.falsch.length} / ${AUFFR.erste}</span></div>
      ${AUFFR.regeln.map(r => `<button type="button" class="auffr-regel" data-regelkarte="${escapeHtml(r.id)}"><span data-nicht-uebersetzen>${escapeHtml(r.name)}</span><span class="${r.gut ? 'gut' : 'schwach'}">${auffrTx(r.gut ? 'sitzt' : 'kommt morgen wieder')}</span></button>`).join('')}
      <div class="ueb-fuss"><div class="ueb-knoepfe">
        <button class="btn ${mehr ? 'btn-secondary' : 'btn-primary'} btn-klein" type="button" data-back>${auffrTx('Fertig')}</button>
        ${mehr ? `<button class="btn btn-primary btn-klein" type="button" data-auffrneu>${auffrTx('Weitere Regeln')}</button>` : ''}
      </div></div>
    </div>`;
}
function auffrischZeichnen(){
  const ziel = document.getElementById('auffrInhalt');
  if (!ziel) return;
  const s = AUFFR.liste[AUFFR.idx];
  if (!s){ ziel.innerHTML = auffrischEndeHtml(); return; }
  const zu = AUFFR.a.fertig, gut = zu === 'gut', lang = s.opt.some(o => String(o).length > 28);
  const knopf = i => `<button class="ueb-option${zu && i === s.richtig ? ' richtig' : zu && i === AUFFR.a.gewaehlt ? ' falsch' : ''}" type="button" data-auffrwahl="${i}"${zu ? ' disabled' : ''}>${auffrText(s.opt[i], s.optLang)}</button>`;
  ziel.innerHTML = `<div class="ueb-box" id="auffrKasten">
      <div class="ueb-kopf"><span class="ueb-name">${auffrTx(AUFFR.idx >= AUFFR.erste ? 'Noch einmal' : 'Regeln auffrischen')}</span><span class="ueb-stand">${AUFFR.idx + 1} / ${AUFFR.liste.length}</span></div>
      <div class="progress-track ueb-balken"><div class="progress-fill" style="width:${Math.round(100 * (AUFFR.idx + (zu ? 1 : 0)) / AUFFR.liste.length)}%"></div></div>
      <div class="ueb-frage">${escapeHtml(auffrTx(s.frage))}</div>
      ${s.gross ? auffrSatz(s) : ''}
      ${s.unter ? `<div class="ueb-de" data-nicht-uebersetzen>${escapeHtml(s.unter)}</div>` : ''}
      <div class="ueb-wahl auffr-wahl${lang ? ' ueb-wahl-lang' : ''}">${AUFFR.a.ordnung.map(knopf).join('')}</div>
      ${zu ? `<div class="ueb-rueck ${gut ? 'gut' : 'schlecht'}"><span>${auffrTx(gut ? 'Richtig.' : 'Nicht ganz.')}</span>${s.warum ? ` <span data-nicht-uebersetzen>${escapeHtml(s.warum)}</span>` : ''}
        <button class="ueb-warum" type="button" data-regelkarte="${escapeHtml(s.rid)}">${auffrTx('Warum?')} → <span data-nicht-uebersetzen>${escapeHtml(regelText(s.rid).name)}</span></button></div>` : ''}
      <div class="ueb-fuss"><div class="ueb-knoepfe">${zu ? `<button class="btn btn-primary btn-klein" type="button" id="btnAuffrWeiter">${auffrTx('Weiter')}</button>` : ''}</div></div>
    </div>`;
}
/* Der Eintrag steht auf „Regeln“ und „Üben“, nur wenn heute eine Regel dran ist. */
function regelAuffrischenZeigen(){
  const v = regelnFaellig().length ? auffrischVorrat() : [], n = v.length, fragen = v.reduce((z, r) => z + r.fragen.length, 0);
  document.querySelectorAll('[data-auffrischen]').forEach(k => {
    k.classList.toggle('hidden', !n);
    const s = k.querySelector('.uw-sub');
    if (s) s.textContent = auffrTx(n === 1 ? '1 Regel' : `${n} Regeln`) + ', ' + auffrTx(fragen === 1 ? '1 Frage' : `${fragen} Fragen`);
  });
}
/* Neu geladen: ohne laufende Runde gibt es die Seite nicht (js/navigation.js). */
const auffrischDa = () => AUFFR.erste > 0;
document.addEventListener('click', e => {
  const t = e.target.closest ? e.target : null;
  if (!t) return;
  if (t.closest('[data-auffrischen]')){ if (auffrischStarten()) showScreen('auffrischen'); return; }
  const wahl = t.closest('[data-auffrwahl]');
  if (wahl){ auffrischWahl(Number(wahl.dataset.auffrwahl)); return; }
  if (t.closest('#btnAuffrWeiter')){ auffrischWeiter(); return; }
  if (t.closest('[data-auffrneu]') && auffrischStarten()) auffrischZeichnen();
});

/* ---------- Fragen dieser App: Aufgaben des Satzmodus, deren „Warum?“ zu dieser Regel führt, sonst „Welche Regel zeigt die Stelle?“ ---------- */
let AUFFR_AUFGABEN = null;
function auffrAufgaben(){
  if (AUFFR_AUFGABEN) return AUFFR_AUFGABEN;
  const vorher = SENT.list, m = new Map();
  try {
    SENT.list = alleSaetze();
    for (const l of Object.values(uebungenAufbauen())) for (const a of l || []){
      if (!a || a.ohneSatz || !a.optionen || a.optionen.length < 2 || a.optionen.length > 5 || !a.zeilen || a.zeilen.length > 12) continue;
      const w = uebungWarum(a), id = w && w.id;
      if (!id) continue;
      if (!m.has(id)) m.set(id, []);
      if (m.get(id).length < 40) m.get(id).push(a);
    }
  } finally { SENT.list = vorher; }
  return AUFFR_AUFGABEN = m;
}
function auffrischFragen(id, n){
  const aus = [], nfc = t => String(t || '').normalize('NFC'), regel = grammatikRegel(id);
  /* 1. Eine Stelle aus einem markierten Satz; die falschen Regeln stehen nicht am selben Satz und gehören zu einer anderen Farbe. */
  const saetze = shuffle(alleSaetze().filter(s => s && s.sentAr && s.sentDe && (SENTENCE_TAGS[s.id] || []).some(t => t.ruleId === id && t.matchText && nfc(s.sentAr).includes(nfc(t.matchText)))));
  for (const s of saetze.slice(0, 1)){
    const tags = SENTENCE_TAGS[s.id], t = tags.find(x => x.ruleId === id && nfc(s.sentAr).includes(nfc(x.matchText))), hier = new Set(tags.map(x => x.ruleId));
    const zusammen = new Set((typeof UEBUNG_ZUSAMMEN !== 'undefined' ? UEBUNG_ZUSAMMEN : []).filter(g => g.includes(id)).flat());
    const falsch = shuffle(GRAMMAR_RULES.filter(r => !hier.has(r.id) && !zusammen.has(r.id) && r.color !== regel.color && !regelAusgeblendet(r))).slice(0, 2);
    if (falsch.length === 2) aus.push({ frage: 'Welche Regel zeigt die markierte Stelle?', gross: nfc(s.sentAr), marke: nfc(t.matchText), lang: 'ar', unter: s.sentDe,
      opt: [regelText(id).name, ...falsch.map(r => regelText(r.id).name)], optLang: 'de', richtig: 0 });
  }
  /* 2. Eine Aufgabe aus dem Satzmodus. */
  for (const a of shuffle((auffrAufgaben().get(id) || []).slice())){
    if (aus.length >= n) break;
    const i = a.wortIdx, opt = a.optionen.map(o => nfc(o.text)), r = a.optionen.findIndex(o => o.wert === a.loesung);
    if (r < 0 || new Set(opt).size !== opt.length) continue;
    const luecke = i != null && a.zeilen[i] && opt.some(o => nfc(a.zeilen[i].wort).includes(o) || nfc(a.zeilen[i].rein).includes(o));
    const worte = a.zeilen.map((z, k) => a.luecke && a.luecke[k] ? nfc(a.luecke[k]) : k === i && luecke ? '____' : nfc(z.wort));
    aus.push({ frage: String(a.frage || '').replace(/<[^>]+>/g, ''), gross: worte.join(' '), marke: i != null && !luecke ? worte[i] : '', lang: 'ar', unter: '',
      opt: [opt[r], ...opt.filter((_, k) => k !== r)], optLang: /[\u0600-\u06FF]/.test(opt[r]) ? 'ar' : 'de', richtig: 0, warum: String(a.aufloesung || '').replace(/<[^>]+>/g, '') });
  }
  return shuffle(aus.slice(0, n));
}
