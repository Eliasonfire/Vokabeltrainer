// Fünf Dinge vom 24.12.2026 (Elias: „dann mach das alles“): Regeln auffrischen, wechselnder Beispielsatz, „Deine Woche“,
// Schriftgröße in den Einstellungen, weniger Kopf während einer Aufgabe im Satz-Modus.
// Aufruf: node test-woche-auffrischen.mjs [--bilder <Ordner>]   (mit Bildern: alle drei Breiten in allen Sprachen)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { oeffneApp } from './werkzeuge/browser.mjs';
const W = path.dirname(fileURLToPath(import.meta.url)), bi = process.argv.indexOf('--bilder'), BILDER = bi > 0 ? process.argv[bi + 1] : '';
const SPRACHEN = ['de'];
const MINDEST = 0.6;
let schlecht = 0, OHNE = false; const sag = (gut, t, was) => { if (OHNE) return; if (!gut) schlecht++; console.log((gut ? '  ✔ ' : '  ✘ ') + t + (gut || was === undefined ? '' : '   gemessen: ' + (typeof was === 'string' ? was : JSON.stringify(was)))); };
/* Der Abgleich zweier Geräte behält die Merker: das Gerät, das weiter ist, gewinnt (js/sync.js). */
{ const q = fs.readFileSync(path.join(W, 'js/sync.js'), 'utf8').replace(/\r/g, ''), i = q.indexOf("if (k === 'vt_regelStand'"), a = q.indexOf('Object.keys(b).forEach(id => {', i), e = q.indexOf('\n        });', a) + 12;
  const f = i > 0 && a > i ? new Function('a', 'b', 'const raus = Object.assign({}, a);' + q.slice(a, e) + ' return raus;') : () => ({});
  const g = (h, d) => { const r = f({ x: { gestellt: 1, richtig: 1, zuletzt: '2026-01-01', ...h } }, { x: { gestellt: 2, richtig: 1, zuletzt: '2026-01-02', ...d } }).x || {}; return r.af + '|' + r.afAm; };
  const w = [g({ af: 1, afAm: '2026-01-09' }, { af: 0, afAm: '2026-01-03' }), g({ af: 2, afAm: '2026-01-02' }, { af: 0, afAm: '2026-01-04' }), g({ af: 3, afAm: '2026-01-20' }, { af: 4, afAm: null }), g({}, { af: 0, afAm: '2026-01-03' }), g({}, {})];
  sag(w.join() === '1|2026-01-09,0|2026-01-04,4|null,0|2026-01-03,undefined|undefined', 'Abgleich zweier Geräte behält die vorgemerkten Regeln', w); }
/* Zwei Funktionen mit gleichem Namen: die spätere Datei gewinnt still (24.12.2026, kartenSatz in kern.js und lernen.js: Mehrzahlkarten hätten ihren Satz verloren). */
{ const wo = {}; for (const d of fs.readdirSync(path.join(W, 'js')).filter(x => x.endsWith('.js'))) for (const m of fs.readFileSync(path.join(W, 'js', d), 'utf8').matchAll(/^(?:async )?function ([\w$]+)/gm)) (wo[m[1]] = wo[m[1]] || []).push(d);
  const zwei = Object.entries(wo).filter(([, l]) => l.length > 1); sag(Object.keys(wo).length > 300 && !zwei.length, 'js/: kein Name doppelt vergeben', zwei); }
/* Dieselbe Hülle wie das Gerüst in Talib: evaluate, waitForTimeout, screenshot, reload. */
const b = { async seite({ breite, hoehe }){ const app = await oeffneApp({ breite, hoehe });
    const seite = { evaluate: (f, x) => app.rechne('(' + f + ')(' + (x === undefined ? '' : JSON.stringify(x)) + ')'), waitForTimeout: ms => new Promise(r => setTimeout(r, ms)),
      screenshot: async ({ path: p }) => fs.writeFileSync(p, Buffer.from((await app.sende('Page.captureScreenshot', { format: 'png' })).data, 'base64')), reload: () => app.laden() };
    return { seite, fehler: app.fehler, kontext: { close: () => app.schliessen() } }; }, async ende(){} };
const ueberlauf = s => s.evaluate(() => { const m = document.getElementById('main'); return Math.max(0, document.documentElement.scrollWidth - innerWidth, m.scrollWidth - m.clientWidth); });
try {
  for (const sprache of SPRACHEN) for (const breite of BILDER ? [375, 768, 1280] : [375, 768]){
    const { seite, fehler, kontext } = await b.seite({ breite, hoehe: breite < 700 ? 667 : 900, sprache, dunkel: sprache !== 'en' });
    const wo = `${sprache}, ${breite} px`, bild = async n => { if (BILDER) await seite.screenshot({ path: path.join(BILDER, `${n}-${sprache}-${breite}.png`) }); };
    /* Auf Russisch haben die Regelsätze der Deutsch-App keine Übersetzung, darum gibt es dort keine Fragen. */
    const REGELN = await seite.evaluate(() => GRAMMAR_RULES.some(r => auffrischFragen(r.id, 1).length));
    /* Stand: gelernte Wörter, zwei Wochen mit Zahlen, zwei fällige Regeln und eine von morgen */
    const regeln = await seite.evaluate(() => {
      const t = todayStr(0), wtag = (new Date(t).getDay() + 6) % 7, alle = GRAMMAR_RULES.map(x => x.id), r = {}, gut = alle.filter((x, i) => i % 5 === 0 && auffrischFragen(x, 2).length === 2); r[20] = gut[1]; r[40] = gut[3]; r[50] = gut[4];
      QUOTE_TAGE[t] = { gestellt: 12, richtig: 9, kGestellt: 20, kRichtig: 15, neu: 7 };
      QUOTE_TAGE[todayStr(-wtag - 3)] = { gestellt: 30, richtig: 20, kGestellt: 10, kRichtig: 9 };
      if (alle.length) REGEL_STAND[r[20]] = { gestellt: 3, richtig: 2, zuletzt: todayStr(-1), af: 0, afAm: t };
      if (alle.length) REGEL_STAND[r[40]] = { gestellt: 3, richtig: 2, zuletzt: todayStr(-4), af: 3, afAm: todayStr(-2) };
      if (alle.length) REGEL_STAND[r[50]] = { gestellt: 3, richtig: 2, zuletzt: t, af: 0, afAm: todayStr(1) };
      showScreen('statistik'); return [r[20], r[40], r[50]];
    });
    await seite.waitForTimeout(900);
    const woche = await seite.evaluate(() => { const k = document.getElementById('deineWoche'); k.scrollIntoView({ block: 'center' }); return { v: [...k.querySelectorAll('.v')].map(x => x.textContent), davor: [...k.querySelectorAll('.woche-davor i')].map(x => x.textContent),
      schmal: [...k.querySelectorAll('.l,.v')].some(x => x.scrollWidth > x.clientWidth + 1) }; });
    sag(woche.v.join() === '7,1,32' && !woche.schmal, `${wo}: „Deine Woche“ zählt 7 neue Wörter, 1 Lerntag, 32 Aufgaben`, woche);
    sag(woche.davor.join() === '1,40', `${wo}: letzte Woche ohne die Zahl, die es damals noch nicht gab`, woche.davor);
    sag(!(await ueberlauf(seite)), `${wo}: Statistik läuft nicht über`); await bild('statistik');

    OHNE = !REGELN;
    if (REGELN){
    await seite.evaluate(() => showScreen('ueben')); await seite.waitForTimeout(400);
    const eintrag = await seite.evaluate(() => { const k = document.querySelector('#screen-ueben [data-auffrischen]'); return k.offsetHeight ? k.querySelector('.uw-sub').textContent : ''; });
    sag(/2/.test(eintrag) && /4/.test(eintrag), `${wo}: „Üben“ bietet zwei Regeln mit vier Fragen an`, eintrag); await bild('ueben');
    const lauf = await seite.evaluate(async ([a, alt]) => {
      document.querySelector('#screen-ueben [data-auffrischen]').click();
      const n = AUFFR.erste, offen = document.querySelector('.screen.active').id;
      let erste = true;
      for (let i = 0; i < 20 && AUFFR.idx < AUFFR.liste.length; i++){
        const f = AUFFR.liste[AUFFR.idx], falsch = erste && f.rid === a; if (falsch) erste = false;
        auffrischWahl(falsch ? (f.richtig + 1) % f.opt.length : f.richtig); auffrischWeiter();
      }
      return { n, offen, a: REGEL_STAND[a], alt: REGEL_STAND[alt], morgen: todayStr(1), ende: document.querySelectorAll('#auffrEnde .auffr-regel').length, uebrig: regelnFaellig().length };
    }, regeln);
    await seite.waitForTimeout(500);
    sag(lauf.offen === 'screen-auffrischen' && lauf.n === 4 && lauf.ende === 2, `${wo}: vier Fragen, am Ende beide Regeln`, lauf);
    sag(lauf.a.af === 0 && lauf.a.afAm === lauf.morgen, `${wo}: eine falsche Antwort holt die Regel morgen wieder`, lauf.a);
    sag(lauf.alt.af === 4 && lauf.alt.afAm === null && !lauf.uebrig, `${wo}: nach dem vierten Mal ist Schluss`, lauf.alt);
    sag(!(await ueberlauf(seite)), `${wo}: Ende läuft nicht über`); await bild('auffrischen');
    const gelesen = await seite.evaluate(async () => { const id = GRAMMAR_RULES[60].id; showScreen('regeln'); const zu = !document.querySelector('#screen-regeln [data-auffrischen]').offsetHeight; oeffneRegelKarte(id); const e = REGEL_STAND[id]; schliesseRegelKarte(); return { zu, gut: e && e.af === 0 && e.afAm === todayStr(1) && e.gestellt === 0 }; });
    sag(gelesen.zu && gelesen.gut, `${wo}: gelesene Regel ist für morgen vorgemerkt, ohne fällige Regel steht kein Eintrag da`, gelesen);

    /* Jede Regel: wie viele haben Fragen, und ist jede Frage in Ordnung? (nur einmal je Sprache) */
    if (breite === 375 || sprache === 'de' && breite === 768){
      const fr = await seite.evaluate(() => { const aus = { mit: 0, von: 0, schlecht: [] }; for (const r of GRAMMAR_RULES){ aus.von++; const l = auffrischFragen(r.id, 2); if (l.length) aus.mit++; for (const f of l) if (f.opt.length < 2 || new Set(f.opt).size !== f.opt.length || f.opt.some(o => !String(o).trim() || /undefined|null|NaN|ZIEL/.test(o)) || !f.frage || /undefined|ZIEL/.test(f.gross + f.optLang + (f.lang || ''))) aus.schlecht.push(r.id + ': ' + JSON.stringify(f).slice(0, 160)); } return aus; });
      console.log(`     ${wo}: ${fr.mit} von ${fr.von} Regeln haben Fragen`); sag(!fr.schlecht.length && fr.mit >= fr.von * MINDEST, `${wo}: jede Frage hat verschiedene Antworten`, fr.schlecht.slice(0, 3));
    }
    }
    OHNE = false;
    /* Satz-Modus */
    await seite.evaluate(() => { showScreen('sentences'); uebungStarten((UEBUNGEN.find(m => m.id === 'endung' || m.nr === 1) || UEBUNGEN[0]).id); }); await seite.waitForTimeout(900);
    const satz = await seite.evaluate(() => { const da = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && e.offsetWidth > 1; };
      return { an: document.body.classList.contains('satz-fokus'), leiste: da('.topbar'), wahl: da('.ueb-leiste'), titel: da('#screen-sentences h2'), stand: da('#satzKopfStand') ? document.getElementById('satzKopfStand').textContent : '', oben: Math.round(document.getElementById('uebBox').getBoundingClientRect().top) }; });
    const handy = breite < 700;
    sag(satz.an && satz.leiste === !handy && satz.wahl === !handy && satz.titel === !handy && !!satz.stand === handy, `${wo}: ${handy ? 'nur Zurück und Stand über der Aufgabe' : 'auf der breiten Seite bleibt alles stehen'}`, satz);
    if (handy) sag(satz.oben < 90, `${wo}: die Aufgabe beginnt oben (${satz.oben} px)`, satz.oben);
    sag(!(await ueberlauf(seite)), `${wo}: Satz-Modus läuft nicht über`); await bild('satz');
    await seite.evaluate(() => showScreen('home')); await seite.waitForTimeout(200);
    sag(await seite.evaluate(() => !document.body.classList.contains('satz-fokus') && document.querySelector('.topbar').offsetHeight > 30), `${wo}: danach ist die Leiste wieder da`);

    /* Beispielsatz */
    const saetze = await seite.evaluate(() => {
      const w = VOCAB_DATA.find(x => x.sentAr && kartenSaetze(x).length > 3), l = kartenSaetze(w), aus = [];
      for (let i = 0; i < l.length + 1; i++){ PROGRESS[w.id] = { ...(PROGRESS[w.id] || { box: 1 }), correct: i, wrong: 0 }; aus.push(kartenSatzHeute(w)); }
      WORT_AENDERUNGEN[w.id] = { sentAr: w.sentAr }; const geaendert = kartenSaetze(w).length; delete WORT_AENDERUNGEN[w.id];
      SESSION.words = [w]; SESSION.idx = 0; SESSION.fertig = false; PROGRESS[w.id].correct = 1; showScreen('learn'); renderCard(); document.getElementById('flashcard').classList.add('flipped');
      return { l: l.length, eigen: aus[0].ar === w.sentAr, verschieden: new Set(aus.map(x => x.ar)).size, wieder: aus[l.length].ar === aus[0].ar, de: aus.every(x => x.de), geaendert, zeigt: document.getElementById('cardSentenceAr').textContent === aus[1].ar && document.getElementById('cardSentenceDe').textContent === aus[1].de, texte: aus.map(x => x.de) };
    });
    await seite.waitForTimeout(700);
    sag(saetze.l === 4 && saetze.eigen && saetze.verschieden === 4 && saetze.wieder && saetze.de && saetze.zeigt, `${wo}: vier Sätze reihum, zuerst der eigene`, saetze);
    sag(saetze.geaendert === 1, `${wo}: ein selbst geänderter Satz bleibt stehen`); await bild('karte');

    const mz = await seite.evaluate(() => { const l = VOCAB_DATA.filter(x => x.istPlural), m = l.filter(x => x.sentAr && x.sentDe); return { karten: l.length, mit: m.length, eigen: Object.keys(BEISPIELSAETZE).some(k => k.endsWith('#pl')) }; });
    sag(!mz.eigen || mz.mit > mz.karten * 0.5, `${wo}: Mehrzahlkarten haben ihren Satz (${mz.mit} von ${mz.karten})`, mz);

    /* Schriftgröße */
    const schrift = await seite.evaluate(async () => {
      const w = document.getElementById('schriftSelect'), g = () => parseFloat(getComputedStyle(document.documentElement).fontSize), aus = {};
      showScreen('settings'); const vor = g();
      for (const s of ['klein', 'gross', 'sehrgross']){ w.value = s; w.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 120)); aus[s] = Math.round(100 * g() / vor); }
      return { ...aus, wahl: [...w.options].map(o => o.textContent) };
    });
    sag(schrift.klein === 90 && schrift.gross === 115 && schrift.sehrgross === 130, `${wo}: drei andere Größen wirken`, schrift);
    for (const s of ['home', 'learn', 'ueben', 'statistik', 'regeln', 'settings']){ await seite.evaluate(n => showScreen(n), s); await seite.waitForTimeout(250); const zu = await ueberlauf(seite); sag(!zu, `${wo}: „sehr groß“, ${s} läuft nicht über`, zu && await seite.evaluate(() => { const r = document.getElementById('main').getBoundingClientRect().right; return [...document.querySelectorAll('.screen.active *')].filter(e => { if (e.getBoundingClientRect().right <= r + 1) return false; for (let p = e.parentElement; p && p.id !== 'main'; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) return false; return true; }).slice(0, 4).map(e => e.className + ' ' + e.textContent.trim().slice(0, 30)).join(' | '); }) + ' ' + zu); if (s === 'home' || s === 'learn') await bild('gross-' + s); }
    await seite.reload({ waitUntil: 'commit' });
    sag(await seite.evaluate(() => document.documentElement.style.fontSize === '130%'), `${wo}: nach dem Neuladen sofort wieder groß`);
    sag(!fehler.length, `${wo}: keine Fehler auf der Seite`, fehler.slice(0, 2));
    await kontext.close();
  }
} finally { await b.ende(); }
console.log(schlecht ? `test-woche-auffrischen: ${schlecht} FEHLER` : 'test-woche-auffrischen: alles grün'); process.exit(schlecht ? 1 : 0);
