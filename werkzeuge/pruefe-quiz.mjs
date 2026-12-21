#!/usr/bin/env node
/* pruefe-quiz.mjs — stimmt die Übung „Quiz“ (js/quiz.js)? (21.12.2026) In der laufenden App, leeres Profil, seine Bücher.
 *   A  30 Runden: zwölf Fragen, sechs Wörter, drei Lücken, höchstens drei falsche Sätze (Elias: „Ja, höchstens drei“), nichts doppelt
 *   B  nur eine Antwort passt: kein geteiltes deutsches Wort, keine Mehrzahl desselben Wortes, keine gleiche Antwort zweimal
 *   S  jeder mögliche falsche Satz: genau EIN Wort anders, und nicht in den Fällen, in denen er auch richtig wäre
 *   C  nur, was er hatte: Wörter gesehen, Sätze aus Übungen, die er im Satzmodus geöffnet hat; ohne solche füllen Wörter auf
 *   D  Ablauf: Falsches kommt wieder, zweimal antworten geht nicht, am Ende zählt ein Quiz, Lernboxen und Statistik unberührt
 *   W  die Fragen wechseln: zehn Quizze hintereinander ohne dieselbe Frage, auch nach Neuladen und am nächsten Tag; ist alles
 *      gefragt, kommt das Älteste zuerst (Elias, 21.12.2026: „nicht das jedesmal die selben 12 fragen kommen“)
 *   E  Tagesring: reihum Sätze, Hören, Quiz und nie dieselbe Übung wie Russisch (Elias, 20.11.2026)
 * Störtest: jede verdorbene Fassung muss ihren Punkt rot machen.
 */
import { oeffneApp } from './browser.mjs';

const ABLAUF = `(async () => {
  const deutsch = s => (String(s).toLowerCase().match(/[a-zäöüß]{3,}/g) || []).filter(w => !['der','die','das','ein','eine','einer','und','oder','mit','von','für','ist','ich'].includes(w));
  const kahl = t => String(t).normalize('NFC').replace(/[\\u064B-\\u0652\\u0670.،؛؟!:«»]/g, '').replace(/[أإآٱ]/g, 'ا');
  const zustand = (n, geuebt) => { Object.keys(PROGRESS).forEach(k => delete PROGRESS[k]); localStorage.removeItem('vt_quizGefragt');
    bekannteVokabeln().filter(w => !/#/.test(w.id)).slice(0, n).forEach(w => { PROGRESS[w.id] = { box: 2, correct: 1, wrong: 0, nextReview: '2026-12-01' }; });
    const v = {}; geuebt.forEach(id => v['uebung:' + id] = '2026-12-01'); LS.set('vt_uebungVorgestellt', v); UEBUNG_STAND = {}; };
  const alleIds = UEBUNGEN.map(m => m.id);
  function pruefe(runden){
    const r = new Set(); zustand(9999, alleIds);
    for (let d = 0; d < runden; d++){
      quizNeu(); const l = QUIZ.liste, zahl = a => l.filter(s => a.includes(s.art)).length, m = [zahl(['hin', 'zurueck', 'mehrzahl']), zahl(['luecke']), zahl(['paar'])];
      if (l.length !== 12 || m.join() !== '6,3,3') r.add('A Mischung ' + m);
      if (new Set(l.map(s => s.wort ? quizText(s.wort) : s.auf.satz.sentAr)).size !== l.length) r.add('A Frage doppelt');
      for (const s of l){
        if (new Set(s.opt).size !== s.opt.length || s.opt.length < 2 || s.opt.length > 4 || !(s.richtig in s.opt)) r.add('B Antworten ' + s.opt.join(' / '));
        if (s.wort && !schonGesehen(s.wort)) r.add('C nicht gesehen: ' + s.wort.de);
        if (s.art === 'hin' || s.art === 'zurueck'){
          const de = [s.wort.de, ...(s.art === 'hin' ? s.opt : s.unter).slice(1)];
          if (de.length !== 4) r.add('B nicht vier Antworten');
          de.forEach((x, i) => de.slice(0, i).forEach(y => { if (deutsch(x).some(w => deutsch(y).includes(w))) r.add('B geteiltes Wort: ' + x + ' / ' + y); }));
        }
        if (s.art === 'mehrzahl' && (!String(s.wort.pl).normalize('NFC').includes(s.opt[0]) || s.opt.slice(1).some(o => String(s.wort.pl).normalize('NFC').includes(o)))) r.add('B Mehrzahl ' + s.wort.de + ': ' + s.wort.pl + ' gegen ' + s.opt.join(' · '));
        if (s.art === 'luecke' && (s.opt[s.richtig] !== s.auf.optionen.find(o => o.wert === s.auf.loesung).text)) r.add('B Lücke ' + s.auf.satz.sentAr);
        if (s.art === 'paar' && (s.opt.length !== 2 || s.opt[0] !== s.auf.zeilen.map(t => t.wort.normalize('NFC')).join(' '))) r.add('S Satz ' + s.opt[0]);
      }
    }
    /* jeder falsche Satz, der vorkommen kann */
    const alle = uebungenAufbauen(); let saetze = 0;
    for (const id of QUIZ_PAARE_AUS) for (const a of alle[id]){
      const f = quizFalscherSatz(a); if (!f) continue; saetze++;
      const x = a.zeilen.map(t => t.wort.normalize('NFC')), y = f.split(' '), i = a.wortIdx, w = x.map(kahl);
      if (x.length !== y.length || x.filter((t, k) => t !== y[k]).length !== 1 || x[i] === y[i]) r.add('S nicht genau ein Wort anders: ' + f);
      if (/الل[\\u0651\\u064E\\u0670]*ه/.test(x.join(' ')) || /[«»]/.test(f) || w.some(t => /(قران|رسول|نبي)$/.test(t))) r.add('S sollte unverändert bleiben: ' + f);
      if (w.some(t => /^(ال|وال)?(سوق|سكين|طريق|سماء|قدر)$/.test(t)) && id !== 'haraka') r.add('S Wort mit beiden Geschlechtern: ' + f);
      if (id === 'fem-form' && w.includes('انا')) r.add('S „ich“ passt zu beiden: ' + f);
      if (id === 'isara' && (/[؟]$/.test(x[i]) || !x[i + 1] || /^لِ/.test(x[i + 1]) || /^حرام/.test(w[i + 1]))) r.add('S beide Hinweiswörter passen: ' + f);
      if (id === 'haraka' && !istHarfJarr(a.zeilen[i - 1].wort)) r.add('S nicht hinter einer Genitivpartikel: ' + f);
    }
    if (saetze < 200) r.add('S nur ' + saetze + ' falsche Sätze möglich');
    /* Wechsel der Fragen */
    { zustand(9999, alleIds); const war = new Set(), echtTag = todayStr, frage = s => s.auf ? s.art + s.auf.modus.id + s.auf.satz.id + '|' + s.auf.wortIdx : (s.art === 'mehrzahl' ? 'm' : 'w') + s.wort.id;
      for (let i = 0; i < 10; i++){ if (i === 5) window.todayStr = () => '2027-01-15'; QUIZ_GEHABT = new Set(); quizNeu();
        QUIZ.liste.forEach(s => { const k = frage(s); if (war.has(k)) r.add('W schon gefragt: ' + k); war.add(k); }); }
      window.todayStr = echtTag;
      zustand(24, []); const bald = []; for (let i = 0; i < 12; i++){ quizNeu(); bald.push(QUIZ.liste.filter(s => s.art !== 'mehrzahl').map(s => s.wort.id)); }
      for (let i = 1; i < 12; i++) if (bald[i].filter(x => bald[i - 1].includes(x)).length > 3) r.add('W kleiner Vorrat: gleich noch einmal dieselben'); }
    /* nichts geöffnet: keine Satzfragen, trotzdem zwölf; zwei geöffnet: nur aus diesen */
    zustand(9999, []); quizNeu(); if (QUIZ.liste.some(s => s.auf) || QUIZ.liste.length !== 12) r.add('C ohne geöffnete Übung ' + QUIZ.liste.length);
    zustand(9999, ['fem-form']); quizNeu(); if (QUIZ.liste.some(s => s.auf && s.auf.modus.id !== 'fem-form') || !QUIZ.liste.some(s => s.auf)) r.add('C nur „fem-form“ geöffnet');
    zustand(60, []); for (let i = 0; i < 5; i++){ quizNeu(); QUIZ.liste.forEach(s => { if (!schonGesehen(s.wort)) r.add('C nicht gesehen: ' + s.wort.de); }); }
    /* Ablauf */
    zustand(9999, alleIds); localStorage.removeItem('vt_quizTag'); quizNeu();
    const stand = () => JSON.stringify([PROGRESS, QUOTE_TAGE, WORT_QUOTE, UEBUNG_STAND, satzTag(), hoerTag()]), vorher = stand(), s0 = QUIZ.liste[0];
    quizWahl(s0.opt.findIndex((_, i) => i !== s0.richtig));
    if (QUIZ.liste.length !== 13 || QUIZ.liste[12] !== s0) r.add('D Falsches kommt nicht wieder');
    const g = QUIZ.gewaehlt; quizWahl(s0.richtig); if (QUIZ.gewaehlt !== g) r.add('D zweimal antworten geht');
    quizWeiter(); if (QUIZ.idx !== 0) r.add('D nach einem Fehler geht es sofort weiter');
    let html = '';
    for (let i = 0; i < 40 && QUIZ.idx < QUIZ.liste.length; i++){ if (quizTag().gesamt) r.add('D zählt zu früh'); if (QUIZ.gewaehlt === null) quizWahl(QUIZ.liste[QUIZ.idx].richtig); html += document.getElementById('quizInhalt').innerHTML; QUIZ.sperreBis = 0; quizWeiter(); }
    html += document.getElementById('quizInhalt').innerHTML;
    if (quizTag().gesamt !== 1) r.add('D fertiges Quiz zählt ' + quizTag().gesamt);
    if (!/11&nbsp;von&nbsp;12 gleich richtig/.test(html) || /undefined|null|NaN|\\[object/.test(html)) r.add('D Anzeige');
    if (stand() !== vorher) r.add('D Lernstand oder Statistik verändert');
    /* Tagesring */
    const echt = todayStr, folge = []; let gleich = 0;
    for (let i = 0; i < 9; i++){ const t = new Date(Date.UTC(2026, 11, 21 + i)); window.todayStr = () => t.toISOString().slice(0, 10); const m = heuteExtraModus(); folge.push(m);
      if (m === ['saetze', 'hoeren', 'quiz'][(Math.floor(t / 864e5) + 1) % 3]) gleich++; }
    window.todayStr = echt;
    if (gleich || folge.join() !== 'saetze,hoeren,quiz,saetze,hoeren,quiz,saetze,hoeren,quiz') r.add('E ' + folge.join());
    { const alt = heuteExtraModus; window.heuteExtraModus = () => 'quiz'; const x = ringExtra(); renderTagesringe(); window.heuteExtraModus = alt;
      if (x.nav !== 'quiz' || x.stand !== 1 || x.ziel !== 1) r.add('E Ring ' + JSON.stringify(x));
      const z = (LS.get('vt_zielverlauf', {}) || {})[todayStr(0)] || {}; if (String(z.quiz) !== '1,1') r.add('E Zielverlauf ' + JSON.stringify(z)); }
    return [...r];
  }
  const funde = pruefe(30), stoer = [];
  const verderbe = (punkt, name, fn, a, b) => { const alt = window[fn], q = alt.toString(), neu = q.replace(a, b);
    if (neu === q){ stoer.push([punkt, name, 'griff nicht']); return; }
    window[fn] = (0, eval)('(' + neu + ')'); let e; try { e = pruefe(6); } catch (f){ e = [punkt + ' Fehler ' + f.message]; } window[fn] = alt;
    stoer.push([punkt, name, e.some(x => x[0] === punkt) ? '' : 'blieb grün']); };
  verderbe('A', 'vier falsche Sätze', 'quizNeu', 'QUIZ_PAARE, alle', '4, alle');
  verderbe('B', 'verwandte Bedeutung', 'quizNah', /return quizDeWorte.*;/, 'return false;');
  verderbe('S', '„ich“ mit Lehrerin', 'quizFalscherSatz', "['انا', 'نحن']", '[]');
  verderbe('S', 'Frage „Was ist das?“', 'quizFalscherSatz', '/[؟.،]$/.test(wort)', 'false');
  verderbe('S', 'Endung überall', 'quizFalscherSatz', '!istHarfJarr(davor.wort)', 'false');
  verderbe('S', 'Markt und Messer', 'quizFalscherSatz', 'QUIZ_BEIDE_GESCHLECHTER.includes', '[].includes');
  verderbe('W', 'nichts gemerkt', 'quizMerken', 'QUIZ_GEHABT.add(k);', '');
  verderbe('W', 'nach Neuladen vergessen', 'quizGehabtLaden', 'LS.get(QUIZ_GEFRAGT, [])', '[]');
  verderbe('C', 'ungesehene Wörter', 'quizWoerter', 'hoerbareVokabeln()', 'bekannteVokabeln()');
  verderbe('C', 'ungeöffnete Übungen', 'quizGeuebt', /return ids\\.filter.*;/, 'return ids;');
  verderbe('D', 'Falsches kommt nicht wieder', 'quizWahl', 'QUIZ.liste.push(s);', '');
  verderbe('D', 'fertiges Quiz zählt nicht', 'quizWeiter', 't.gesamt++;', '');
  verderbe('D', 'Boxen verändert', 'quizWahl', 'QUIZ.gewaehlt = i;', 'QUIZ.gewaehlt = i; if (s.wort) PROGRESS[s.wort.id] = { box: 1 };');
  verderbe('E', 'gleicher Tag wie Russisch', 'heuteExtraModus', '[tage % 3]', '[(tage + 1) % 3]');
  return { funde, stoer };
})()`;
let app, e;
try {
  app = await oeffneApp();
  await app.rechne("(() => { SETTINGS.buecher = {'madina-1':[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],'bayna-yadayk-1':[1,2,3,4]}; saveSettings(); return 1; })()");
  await app.laden(); await new Promise(r => setTimeout(r, 1500));
  await app.rechne("showScreen('quiz')");
  e = await app.rechne(ABLAUF);
}
catch (f) { console.log('⛔ pruefe-quiz: ' + f.message); process.exitCode = 1; }
finally { if (app) await app.schliessen(); }
if (e) {
  const funde = e.funde.concat(app.fehler.map(f => 'Fehler im Browser: ' + f));
  for (const f of funde.slice(0, 30)) console.log('   BEFUND ' + f);
  for (const [p, n, m] of e.stoer) if (m) console.log(`   Störtest ${p} „${n}“ ${m}`);
  const taub = e.stoer.filter(x => x[2]).length;
  console.log(`${funde.length || taub ? '✘' : '✔'} Quiz: 30 Runden, ${funde.length} Befunde, Störtests ${e.stoer.length - taub} von ${e.stoer.length}`);
  if (funde.length || taub) process.exitCode = 1;
}
