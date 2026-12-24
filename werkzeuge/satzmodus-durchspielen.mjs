/* Spielt den Satzmodus im echten Browser durch: jede Übungsart, jede Aufgabe, richtig UND falsch.
 *
 *   node werkzeuge/satzmodus-durchspielen.mjs                 alles (Edge, frisches Profil)
 *   node werkzeuge/satzmodus-durchspielen.mjs --je 40         höchstens 40 Aufgaben je Übungsart
 *   node werkzeuge/satzmodus-durchspielen.mjs --nur kasus,nat  bestimmte Übungsarten
 *   … --app "G:/1. Workspace/Arabisch-App" --port 8162        eine Schwester-App
 *   … --frisch                                                leeres Gerät statt seiner Auswahl
 *   … --stoertest                                             nimmt die Regeln weg, muss rot werden
 *
 * Liegt in der App eine .stand-app.json, gilt SEINE Kapitelauswahl, und jede Karte darin gilt als gesehen.
 * Ohne das hat Übung 15 (Endungen) keine Aufgabe: sie fragt nur Karten, die er schon hatte (uebGesehen).
 *
 * Elias, 18.12.2026 (zuerst für Student, dann „mach das im vokabeltrainer auch“): „manchmal kommt kein weiter
 * knopf oder andere sonstige fehler, da soll man so richtig alles geprüft werden und alles durchgeklickt und
 * probiert werden sowohl richtige als auch falsche antworten und geguckt werden ob dann auch die regeln
 * angezeigt werden damit man sich korrigieren kann“
 *
 * Teil 1 (Masse): jede Aufgabe wird gezeigt, über die echten Knöpfe beantwortet und angesehen. Die Wartezeit
 *   nach einer falschen Antwort wird übersprungen.
 * Teil 2 (echte Maus): je Übungsart zwei Aufgaben mit echten Klicks auf 375 und 768 px, samt Wartezeit,
 *   Regelkarte auf und zu, Weiter, und der letzten Aufgabe einer Runde.
 *
 * Alles in einem Lauf ist zu viel für eine Seite (sie stürzt ab): in Gruppen mit --nur teilen.
 *
 * Exit 1 bei jeder Sackgasse, jeder falschen Wertung und jeder falschen Antwort ohne Regel. Nur gezählt wird ein
 * Satz, an dem keine Regel hängt: keine Markierung, keine Rolle mit eigener Karte, kein Verb am Anfang. Kein Ton, kein Schreiben außerhalb des Testprofils.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const arg = (n, v) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : v; };
const APP = arg('app', path.resolve(import.meta.dirname, '..'));
const PORT = Number(arg('port', 8161));
const JE = Number(arg('je', 100000));
const NUR = arg('nur', null);
const TEIL = arg('teil', '12');   // '1' nur Masse, '2' nur echte Maus: so laufen beide nebeneinander
const BREITEN = arg('breite', '375,768').split(',').map(Number);
const STOER = process.argv.includes('--stoertest');
const STAND = path.join(APP, '.stand-app.json');
const AUSWAHL = !process.argv.includes('--frisch') && fs.existsSync(STAND) ? JSON.parse(fs.readFileSync(STAND, 'utf8')).buecher : null;
const { chromium } = createRequire('G:/1. Workspace/Quran Trainer/package.json')('playwright');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const srv = spawn('node', [APP + '/werkzeuge/server.mjs', String(PORT)], { cwd: APP, stdio: 'ignore' });
await warte(900);
/* Belegt: dort läuft vielleicht eine andere App, und gemessen würde die (18.12.2026 so passiert). */
if (srv.exitCode !== null) { console.error(`Port ${PORT} ist belegt, bitte --port ändern.`); process.exit(3); }
const b = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
const funde = new Map();
const fund = (art, was, wo) => { const k = art + ' · ' + was; if (!funde.has(k)) funde.set(k, { zahl: 0, wo }); funde.get(k).zahl++; };

async function seite(breite, hoehe) {
  const ctx = await b.newContext({ viewport: { width: breite, height: hoehe }, serviceWorkers: 'block', hasTouch: breite < 800 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fund('Seite', 'Fehler: ' + e.message.slice(0, 120), ''));
  await p.goto(`http://localhost:${PORT}/`); await warte(1500);
  await p.evaluate(() => { if (typeof einstiegMerken === 'function') einstiegMerken({}); });
  if (AUSWAHL) await p.evaluate((buecher) => { SETTINGS.buecher = buecher; LS.set('vt_settings', SETTINGS); }, AUSWAHL);
  await p.reload(); await warte(1800);
  if (AUSWAHL) await p.evaluate(() => { for (const w of bekannteVokabeln()) PROGRESS[w.id] = { ...(PROGRESS[w.id] || {}), box: 2, correct: 1, wrong: 0 }; });
  if (STOER) await p.evaluate(() => { window.uebungRegelnImSatz = () => []; });
  await p.evaluate(() => { showScreen('sentences'); });
  await warte(800);
  return p;
}

/* Läuft in der Seite. */
function masse({ je, nur }) {
  const $ = (id) => document.getElementById(id);
  const sicht = (el) => !!el && !el.classList.contains('hidden') && el.getClientRects().length > 0;
  const alle = uebungenAufbauen();
  const bericht = { arten: {}, funde: [] };
  const melde = (art, was, a) => bericht.funde.push([art, was, (a.satz && a.satz.sentAr || '').slice(0, 60) + ' #' + (a.satz && a.satz.id)]);
  const stelle = (a) => {
    UEB = { modus: a.modus.id, liste: [a, a], idx: 0, gewaehlt: new Set(), beantwortet: false, richtig: 0, gestellt: 0, teil: null, eingabeLeeren: true };
    uebungAnsicht(true); renderUebung();
  };
  const klickWort = (i) => { const e = document.querySelector(`#uebSatz [data-uebidx="${i}"]`); if (e) e.click(); return !!e; };
  /* Hängt an diesem Satz überhaupt eine Regel? Eigene Zählung, nicht die der App. */
  const satzHatRegel = (a) => (a.satz && (SENTENCE_TAGS[a.satz.id] || []).some((t) => !uebungKeineRegel(GRAMMAR_RULES.find((r) => r.id === t.ruleId))))
    || (a.zeilen || []).some((z, i) => /مُبْتَدَأ|خَبَر|مُضَاف|نَعْت|جَرّ|ظَرْف|مُنَادَى/.test(z.rolle || '') || (i === 0 && z.rolle === 'فِعْل'));
  const beantworte = (a, richtig) => {
    const art = uebungArtVon(a);
    if (art === 'mehrfach' || art === 'tippen') {
      if (art === 'mehrfach') {
        const vor = UEB.gestellt;
        $('btnUebPruefen').click();
        if (UEB.beantwortet || UEB.gestellt !== vor) return 'leeres „Prüfen“ wurde gewertet';
      }
      const alleIdx = a.zeilen.map((_, i) => i);
      if (richtig) { const z = art === 'tippen' ? a.ziele.slice(0, 1) : a.ziele; for (const i of z) if (!klickWort(i)) return 'Wort nicht antippbar'; }
      else { const f = alleIdx.find((i) => !a.ziele.includes(i)); if (f === undefined) return null; if (!klickWort(f)) return 'Wort nicht antippbar'; }
      if (art === 'mehrfach') { if (!sicht($('btnUebPruefen'))) return 'Prüfen fehlt'; $('btnUebPruefen').click(); }
      return true;
    }
    if (art === 'schreiben') {
      if (!sicht($('uebEingabe')) || $('uebEingabe').disabled) return 'Eingabefeld fehlt';
      $('btnUebPruefen').click();
      if (UEB.beantwortet) return 'leere Eingabe wurde gewertet';
      $('uebEingabe').value = richtig ? a.satz.sentDe : 'Elefant';
      $('btnUebPruefen').click();
      return true;
    }
    if (art === 'bauen') {
      const n = a.bausteine.length;
      $('btnUebPruefen').click();
      if (UEB.beantwortet) return 'leerer Satz wurde gewertet';
      let reihe = a.bausteine.map((_, i) => i);
      /* 24.12.2026: Umgedreht ist nicht immer falsch („Heute hat der Junge gefastet“ geht im Arabischen in jeder Folge). Gesucht wird eine
         Reihenfolge, die keine richtige ist; gibt es keine, entfällt die falsche Antwort. Die Stellungen selbst prüft test-satz-bauen.mjs. */
      if (!richtig) { reihe = ((a, x) => { const gilt = r => (typeof uebungBauStellungen === 'function' ? uebungBauStellungen(a) : []).concat([x.slice().sort((p, q) => p - q)]).some(l => l.every((t, k) => a.bausteine[t] === a.bausteine[r[k]])); const l = [x.slice().reverse()]; for (let d = 1; d < x.length; d++) l.push([...x.slice(d), ...x.slice(0, d)]); for (let d = 1; d < x.length; d++) { const y = x.slice(); [y[d - 1], y[d]] = [y[d], y[d - 1]]; l.push(y); } return l.find(r => !gilt(r)) || null; })(a, reihe); if (!reihe) return null; }
      for (const t of reihe) { const s = document.querySelector(`#uebBank [data-baustein="${t}"]`); if (!s || s.disabled) return 'Baustein nicht antippbar'; s.click(); }
      $('btnUebPruefen').click();
      return UEB.gewaehlt.size === n ? true : 'Bausteine fehlen';
    }
    const knoepfe = [...document.querySelectorAll('#uebWahl [data-uebwahl]')];
    if (!sicht($('uebWahl')) || knoepfe.length < 2) return 'keine Auswahl (' + knoepfe.length + ' Knöpfe)';
    const ziel = knoepfe.find((k) => (k.dataset.uebwahl === String(a.loesung)) === richtig);
    if (!ziel) return richtig ? 'Lösung steht nicht zur Wahl' : 'keine falsche Wahl';
    const texte = knoepfe.map((k) => k.textContent.trim());
    if (new Set(texte).size !== texte.length) melde(a.modus.id, 'zwei gleiche Antworten zur Wahl', a);
    if (texte.some((t) => !t)) melde(a.modus.id, 'leere Antwort zur Wahl', a);
    ziel.click();
    return true;
  };
  for (const m of UEBUNGEN) {
    if (nur && !nur.split(',').includes(m.id)) continue;
    const liste = alle[m.id] || [];
    const st = bericht.arten[m.id] = { nr: m.nr, art: m.art, aufgaben: liste.length, richtig: 0, falsch: 0, ohneRegel: 0, regeln: {} };
    const schritt = Math.max(1, Math.ceil(liste.length / je));
    for (let n = 0; n < liste.length; n += schritt) for (const richtig of [true, false]) {
      const a = { ...liste[n] };
      let was;
      try {
        stelle(a);
        if (!$('uebFrage').textContent.trim()) melde(m.id, 'keine Frage zu sehen', a);
        if (/undefined|null|NaN|\[object/.test($('uebBox').textContent)) melde(m.id, 'Platzhaltertext in der Frage', a);
        was = beantworte(a, richtig);
      } catch (e) { melde(m.id, 'Absturz: ' + e.message.slice(0, 90), a); continue; }
      if (was === null) continue;
      if (was !== true) { melde(m.id, was, a); continue; }
      st[richtig ? 'richtig' : 'falsch']++;
      if (!UEB.beantwortet) { melde(m.id, 'Antwort wird nicht gewertet', a); continue; }
      if (UEB.zuletztRichtig !== richtig) { melde(m.id, richtig ? 'richtige Antwort gilt als falsch' : 'falsche Antwort gilt als richtig', a); }
      UEB.sperreBis = 0; q8Sperre($('btnUebWeiter'), 0, 'Weiter');
      const w = $('btnUebWeiter');
      if (!sicht(w) || w.disabled) melde(m.id, 'kein Weiter-Knopf', a);
      if (sicht($('btnUebPruefen'))) melde(m.id, 'Prüfen steht noch da', a);
      const r = $('uebRueckmeldung');
      if (!sicht(r) || !r.textContent.trim()) melde(m.id, 'keine Rückmeldung', a);
      if (/undefined|null|NaN|\[object/.test(r.textContent)) melde(m.id, 'Platzhaltertext in der Rückmeldung', a);
      if (!richtig) {
        const loesungZuSehen = document.querySelector('#uebSatz .richtig, #uebWahl .richtig, #uebRueckmeldung .ueb-rueck-satz') || (a.aufloesung && r.textContent.length > 14);
        if (!loesungZuSehen) melde(m.id, 'falsch beantwortet, Lösung nicht zu sehen', a);
        if (a.optionen && !document.querySelector('#uebWahl .falsch')) melde(m.id, 'gewählte falsche Antwort nicht rot', a);
        const k = r.querySelector('[data-regelkarte]');
        if (!k) { st.ohneRegel++; melde(m.id, satzHatRegel(a) ? 'falsch beantwortet, keine Regel' : 'am Satz hängt keine Regel', a); }
        else st.regeln[k.dataset.regelkarte] = (st.regeln[k.dataset.regelkarte] || 0) + 1;
      }
      w.click();
      if (UEB.idx !== 1 && UEB.liste.length >= 2) melde(m.id, 'Weiter reagiert nicht', a);
      else if (UEB.beantwortet || sicht(w) || sicht(r)) melde(m.id, 'nächste Aufgabe beginnt nicht frisch', a);
    }
  }
  /* „Gemischt“: eine laufende Runde, abwechselnd richtig und falsch, die Übungen wechseln von selbst. */
  if (!nur || nur.split(',').includes('gemischt')) {
    uebungStarten('gemischt');
    const st = bericht.arten.gemischt = { nr: '', art: 'alle', aufgaben: UEB.liste.length, richtig: 0, falsch: 0, ohneRegel: 0, regeln: {} };
    const halt = Math.min(UEB.liste.length - 1, 80);
    for (let k = 0; k < halt; k++) {
      const a = uebungAktuell(), vorher = UEB.idx, richtig = k % 2 === 0;
      let was; try { was = beantworte(a, richtig); } catch (e) { was = 'Absturz: ' + e.message.slice(0, 90); }
      if (was === null) was = beantworte(a, true);
      if (was !== true || !UEB.beantwortet) { melde('gemischt', a.modus.id + ': ' + was, a); break; }
      st[UEB.zuletztRichtig ? 'richtig' : 'falsch']++;
      UEB.sperreBis = 0; q8Sperre($('btnUebWeiter'), 0, 'Weiter');
      if (!sicht($('btnUebWeiter')) || $('btnUebWeiter').disabled) { melde('gemischt', a.modus.id + ': kein Weiter-Knopf', a); break; }
      $('btnUebWeiter').click();
      if (UEB.idx !== vorher + 1 || UEB.beantwortet) { melde('gemischt', a.modus.id + ': Weiter reagiert nicht', a); break; }
    }
    uebungBeenden();
  }
  return bericht;
}

if (TEIL.includes('1')) {
const p = await seite(375, 812);
const vor = await p.evaluate(() => ({ saetze: SENT.list.length, thema: SATZ_THEMA, mehr: UEBUNGEN.length }));
const t0 = Date.now();
const r = await p.evaluate(masse, { je: JE, nur: NUR });
for (const [art, was, wo] of r.funde) fund(art, was, wo);
console.log(`Sätze ${vor.saetze}, Thema ${vor.thema}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
let summe = 0;
for (const [id, s] of Object.entries(r.arten)) {
  summe += s.richtig + s.falsch;
  console.log(`${String(s.nr).padStart(3)} ${id.padEnd(20)} ${String(s.art).padEnd(9)} Aufgaben ${String(s.aufgaben).padStart(5)} · gespielt richtig ${String(s.richtig).padStart(5)}, falsch ${String(s.falsch).padStart(5)} · falsch ohne Regel ${s.ohneRegel} · Regeln ${Object.keys(s.regeln).length}`);
}
/* Öffnet sich jede genannte Regelkarte, und geht sie wieder zu? */
const regeln = [...new Set(Object.values(r.arten).flatMap((s) => Object.keys(s.regeln)))];
const kaputt = await p.evaluate(async (ids) => {
  const aus = [];
  for (const id of ids) {
    const k = document.createElement('button'); k.dataset.regelkarte = id; document.getElementById('uebBox').append(k); k.click(); k.remove();
    await new Promise((f) => setTimeout(f, 30));
    const karte = document.getElementById('regelKarte');
    if (karte.classList.contains('hidden') || karte.textContent.trim().length < 40) aus.push(id + ': leer oder zu');
    schliesseRegelKarte(); await new Promise((f) => setTimeout(f, 60));
    if (!karte.classList.contains('hidden')) aus.push(id + ': geht nicht zu');
  }
  return aus;
}, regeln);
for (const k of kaputt) fund('Regelkarte', k, '');
console.log(`\n${summe} Antworten gespielt, ${regeln.length} verschiedene Regeln geöffnet, davon auffällig ${kaputt.length}.`);
await p.context().close();
}

/* Teil 2: echte Maus. */
let echt = 0;
if (TEIL.includes('2')) for (const br of BREITEN) {
  const q = await seite(br, br < 600 ? 667 : 1024);
  /* Die Karte einer neuen Regel ginge sonst über die Aufgabe; sie prüft pruefe-erst-regel.mjs. */
  await q.evaluate(() => { window.uebungErstRegel = () => false; if (!document.getElementById('regelKarte').classList.contains('hidden')) schliesseRegelKarte(); });
  await warte(400);
  const arten = (await q.evaluate(() => { const a = uebungenAufbauen(); return UEBUNGEN.filter((m) => (a[m.id] || []).length).map((m) => m.id).concat('gemischt'); })).filter((x) => !NUR || NUR.split(',').includes(x));
  for (const id of arten) for (const richtig of [false, true]) {
    const wo = `${br} px, ${richtig ? 'richtig' : 'falsch'}`;
    const plan = await q.evaluate(({ id, richtig }) => {
      uebungStarten(id);
      if (!UEB.modus) return { zu: true };
      UEB.liste = UEB.liste.slice(0, 2);
      const a = uebungAktuell(), art = uebungArtVon(a);
      if (art === 'mehrfach' || art === 'tippen') return { art, klicks: (richtig ? (art === 'tippen' ? a.ziele.slice(0, 1) : a.ziele) : [a.zeilen.findIndex((_, i) => !a.ziele.includes(i))]).map((i) => `#uebSatz [data-uebidx="${i}"]`) };
      if (art === 'schreiben') return { art, text: richtig ? a.satz.sentDe : 'Elefant' };
      if (art === 'bauen') { let x = a.bausteine.map((_, i) => i); if (!richtig) x = ((a, x) => { const gilt = r => (typeof uebungBauStellungen === 'function' ? uebungBauStellungen(a) : []).concat([x.slice().sort((p, q) => p - q)]).some(l => l.every((t, k) => a.bausteine[t] === a.bausteine[r[k]])); const l = [x.slice().reverse()]; for (let d = 1; d < x.length; d++) l.push([...x.slice(d), ...x.slice(0, d)]); for (let d = 1; d < x.length; d++) { const y = x.slice(); [y[d - 1], y[d]] = [y[d], y[d - 1]]; l.push(y); } return l.find(r => !gilt(r)) || null; })(a, x) || x.reverse(); return { art, klicks: x.map((t) => `#uebBank [data-baustein="${t}"]`) }; }
      const i = [...document.querySelectorAll('#uebWahl [data-uebwahl]')].findIndex((k) => (k.dataset.uebwahl === String(a.loesung)) === richtig);
      return { art, klicks: [`#uebWahl [data-uebwahl] >> nth=${i}`] };
    }, { id, richtig });
    if (plan.zu) { fund(id, 'startet nicht', wo); continue; }
    const klick = async (sel, name) => {
      try { await q.locator(sel).click({ timeout: 4500 }); return true; }
      catch (e) { fund(id, `${name} lässt sich nicht antippen: ${(/<[^>]*>[^\n]*intercepts/.exec(e.message) || ['nicht sichtbar oder gesperrt'])[0].slice(0, 110)}`, wo); return false; }
    };
    let ok = true;
    if (plan.text !== undefined) await q.locator('#uebEingabe').fill(plan.text);
    for (const s of plan.klicks || []) ok = ok && await klick(s, 'Antwort');
    if (ok && ['mehrfach', 'schreiben', 'bauen'].includes(plan.art)) ok = await klick('#btnUebPruefen', 'Prüfen');
    if (!ok) continue;
    echt++;
    await warte(120);
    if (!richtig) {
      const regel = q.locator('#uebRueckmeldung [data-regelkarte]');
      if (await regel.count()) {
        if (await klick('#uebRueckmeldung [data-regelkarte] >> nth=0', 'Regelknopf')) {
          await warte(350);
          if (!await q.locator('#regelKarte').isVisible()) fund(id, 'Regelkarte geht nicht auf', wo);
          else {
            /* Schmal über den Knopf, breit über die Zurück-Taste: beide Wege führen zurück zur Aufgabe. */
            if (br < 600) await klick('#regelKarte [data-rkzu] >> nth=0', 'Regelkarte schließen'); else await q.goBack();
            await warte(350);
            if (await q.locator('#regelKarte').isVisible()) fund(id, 'Regelkarte geht nicht zu', wo);
            if (!await q.evaluate(() => UEB.beantwortet && UEB.idx === 0) || !await q.locator('#uebRueckmeldung').isVisible()) fund(id, 'nach der Regelkarte ist die Aufgabe weg', wo);
          }
        }
      }
    }
    if (!await klick('#btnUebWeiter', 'Weiter')) continue;
    await warte(80);
    if (!await q.evaluate(() => UEB.idx === 1 && !UEB.beantwortet)) { fund(id, 'nach Weiter keine neue Aufgabe', wo); continue; }
    /* Zweite und letzte Aufgabe: danach muss die Runde sauber enden. `teil = null`: sonst geht „Gemischt“
       nach einem geschafften Teil von selbst in den nächsten (gewollt, v618). */
    await q.evaluate(() => { UEB.teil = null; UEB.liste = UEB.liste.slice(0, 2); uebungAuswerten(true); });
    if (!await klick('#btnUebWeiter', 'Weiter am Ende')) continue;
    if (await q.evaluate(() => UEB.modus !== null || !document.getElementById('uebBox').classList.contains('hidden'))) fund(id, 'Runde endet nicht', wo);
  }
  await q.context().close();
}
console.log(`${echt} Antworten mit echter Maus.`);

const hart = [...funde].filter(([k]) => !/hängt keine Regel$/.test(k));
console.log(funde.size ? (hart.length ? '\nBefunde:' : '\n✅ Keine Sackgasse, jede Wertung stimmt. Nur gezählt:') : '\n✅ Keine Sackgasse, jede Wertung stimmt, zu jeder falschen Antwort eine Regel.');
for (const [k, v] of [...funde].sort((x, y) => y[1].zahl - x[1].zahl)) console.log(`  ${String(v.zahl).padStart(5)}×  ${k}   z. B. ${v.wo}`);
await b.close(); srv.kill();
if (STOER) {
  const rot = hart.some(([k]) => /, keine Regel$/.test(k));
  console.log(rot ? '\n✅ Störtest: ohne die Regeln wird der Prüfer rot.' : '\n✘ Störtest: ohne die Regeln bleibt der Prüfer grün.');
  process.exit(rot ? 0 : 1);
}
process.exit(hart.length ? 1 : 0);
