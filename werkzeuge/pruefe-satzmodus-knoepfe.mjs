/* Steht im Satzmodus nichts unter oder über den festen Knöpfen, und schließt ein Doppeltipp nur die Regelkarte?
 *
 *   node werkzeuge/pruefe-satzmodus-knoepfe.mjs [--je 12] [--port 8397]
 *   … --stoertest      nimmt die vier Abhilfen weg, muss rot werden (Exit 0, wenn alle vier Fehler auffallen)
 *   … --messen         nur Zahlen, immer Exit 0
 *
 * Elias, 18.12.2026: „manchmal kommt kein weiter knopf oder andere sonstige fehler … und geguckt werden ob dann auch
 * die regeln angezeigt werden damit man sich korrigieren kann“.
 *
 * R  Nach jeder falschen Antwort stehen Rückmeldung und Regelknopf zwischen Kopfleiste und Knöpfen (375 × 667).
 *    Ist die Rückmeldung höher als der Platz, muss ihr Anfang oben stehen.
 * F  Nach „Weiter“ steht die neue Frage im Bild.
 * S  Das Schild mit der Herkunft liegt über keinem Knopf; der Tipp auf jeden Knopf trifft den Knopf.
 * D  Zweimal schnell auf Schließen: die Regelkarte geht zu, der Satzmodus bleibt.
 * L  Eine neu gestartete Schreibübung beginnt mit leerem Feld; „Prüfen“ wertet dann nichts.
 *
 * Eigenes, leeres Edge-Profil, Ton aus. Seine Auswahl aus .stand-app.json, wenn vorhanden.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const arg = (n, v) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : v; };
const APP = arg('app', path.resolve(import.meta.dirname, '..'));
const PORT = Number(arg('port', 8397)), JE = Number(arg('je', 12));
const STOER = process.argv.includes('--stoertest'), MESSEN = process.argv.includes('--messen');
const STAND = path.join(APP, '.stand-app.json');
const AUSWAHL = fs.existsSync(STAND) ? JSON.parse(fs.readFileSync(STAND, 'utf8')).buecher : null;
const { chromium } = createRequire('G:/1. Workspace/Quran Trainer/package.json')('playwright');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const srv = spawn('node', [APP + '/werkzeuge/server.mjs', String(PORT)], { cwd: APP, stdio: 'ignore' });
await warte(900);
if (srv.exitCode !== null) { console.error(`Port ${PORT} ist belegt, bitte --port ändern.`); process.exit(3); }
const b = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
let e;
const fehler = [];
try {
  /* reducedMotion: dann rollt die App sofort statt weich, und gemessen wird der Endstand. */
  const ctx = await b.newContext({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', (x) => fehler.push(x.message.slice(0, 120)));
  await p.goto(`http://localhost:${PORT}/`); await warte(1500);
  await p.evaluate((buecher) => { if (typeof einstiegMerken === 'function') einstiegMerken({}); if (buecher) { SETTINGS.buecher = buecher; LS.set('vt_settings', SETTINGS); } }, AUSWAHL);
  await p.reload(); await warte(1800);
  if (STOER) {
    await p.addStyleTag({ content: '.ueb-fuss .chip{position:absolute!important;min-width:auto!important;overflow:visible!important}' });
    await p.evaluate(() => { window.uebungInsBild = () => {}; });
  }
  /* Die Karte einer neuen Regel läge sonst über den Knöpfen; sie prüft pruefe-erst-regel.mjs. */
  await p.evaluate(() => { window.uebungErstRegel = () => false; });
  await p.evaluate(() => { for (const w of bekannteVokabeln()) PROGRESS[w.id] = { ...(PROGRESS[w.id] || {}), box: 2, correct: 1, wrong: 0 }; showScreen('sentences'); });
  await warte(700);
  e = await p.evaluate(async ({ je, stoer }) => {
    const $ = (id) => document.getElementById(id);
    const bild = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    const warte = (ms) => new Promise((r) => setTimeout(r, ms));
    const aus = { antworten: 0, rueck: [], regel: [], frage: [], schild: [], langeSchilder: 0, hoch: 0 };
    const platz = () => ({ oben: Math.max(0, (document.querySelector('header.topbar') || document.body).getBoundingClientRect().bottom), unten: document.querySelector('.ueb-fuss').getBoundingClientRect().top });
    const drin = (el) => { const r = el.getBoundingClientRect(), q = platz(); if (r.height > q.unten - q.oben - 12) return Math.abs(r.top - q.oben) < 12; return r.top >= q.oben - 1 && r.bottom <= q.unten + 1; };
    const knoepfeFrei = (wo) => {
      for (const id of ['btnUebBeenden', 'btnUebPruefen', 'btnUebWeiter']) {
        const k = $(id); if (!k.getClientRects().length) continue;
        const r = k.getBoundingClientRect();
        for (const x of [r.left + 4, r.left + r.width / 2, r.right - 4]) {
          const t = document.elementFromPoint(x, r.top + r.height / 2);
          if (!t || !k.contains(t)) { aus.schild.push(wo + ' ' + id + ' → ' + (t ? (t.id || t.className || t.tagName) : 'nichts')); return; }
        }
      }
    };
    const alle = uebungenAufbauen();
    for (const m of UEBUNGEN) {
      const liste = alle[m.id] || [], schritt = Math.max(1, Math.ceil(liste.length / je));
      for (let n = 0; n < liste.length; n += schritt) {
        const a = { ...liste[n] }, c = { ...liste[(n + 1) % liste.length] }, wo = m.id + ' #' + (a.satz && a.satz.id);
        UEB = { modus: m.id, liste: [a, c], idx: 0, gewaehlt: new Set(), beantwortet: false, richtig: 0, gestellt: 0, teil: null, eingabeLeeren: true };
        uebungAnsicht(true); renderUebung(); $('main').scrollTop = 0; await bild();
        const schild = $('uebHerkunft'); if (schild.scrollWidth > schild.clientWidth + 1) aus.langeSchilder++;
        knoepfeFrei(wo);
        uebungAuswerten(false); await bild();
        aus.antworten++;
        const r = $('uebRueckmeldung');
        if (!drin(r)) aus.rueck.push(wo);
        const k = r.querySelector('[data-regelkarte]');
        if (r.getBoundingClientRect().height > platz().unten - platz().oben - 12) aus.hoch++;
        else if (k && !drin(k)) aus.regel.push(wo);
        knoepfeFrei(wo);
        UEB.sperreBis = 0;
        uebungWeiter(); await bild();
        if (!drin($('uebFrage'))) aus.frage.push(wo);
      }
    }
    /* Schreibübung zu Ende, dann neu gestartet */
    if (stoer) { const echt = renderUebung; window.renderUebung = () => { if (UEB.idx === 0 && !UEB.gestellt) UEB.eingabeLeeren = false; echt(); }; }
    uebungStarten('uebersetzen'); UEB.liste = UEB.liste.slice(0, 1);
    $('uebEingabe').value = 'Elefant'; $('btnUebPruefen').click(); const gewertet = UEB.beantwortet;
    UEB.sperreBis = 0; uebungWeiter(); uebungStarten('uebersetzen');
    const feld = $('uebEingabe').value; $('btnUebPruefen').click();
    aus.leer = { gewertet, feld, leeresGewertet: UEB.beantwortet };
    uebungBeenden();
    /* Doppeltipp auf Schließen */
    const regel = GRAMMAR_RULES.find((r) => regelArt(r.id)).id;
    showScreen('home'); await warte(200); showScreen('sentences'); await warte(300);
    oeffneRegelKarte(regel); await warte(250);
    const offen = !$('regelKarte').classList.contains('hidden');
    const zu = $('regelKarteBackdrop');
    zu.click(); if (stoer) OVERLAY_ZU_SEIT = 0; zu.click(); await warte(600);
    aus.doppel = { offen, schirm: document.querySelector('.screen.active').id, karteOffen: !$('regelKarte').classList.contains('hidden') };
    return aus;
  }, { je: JE, stoer: STOER });
} finally { await b.close(); srv.kill(); }

const zeile = (was, liste) => console.log(`  ${liste.length ? '✘' : '✔'} ${was}: ${liste.length} von ${e.antworten}` + (liste.length ? '   z. B. ' + liste.slice(0, 3).join(' · ') : ''));
console.log('pruefe-satzmodus-knoepfe.mjs' + (STOER ? ' — Störtest' : '') + `\n  ${e.antworten} falsche Antworten, ${e.hoch} mit einer Rückmeldung höher als der Platz, ${e.langeSchilder} gekürzte Schilder`);
zeile('R  Rückmeldung nicht ganz im Bild', e.rueck);
zeile('R  Regelknopf unter den Knöpfen', e.regel);
zeile('F  neue Frage nicht im Bild', e.frage);
zeile('S  Schild über einem Knopf', e.schild);
const doppelOk = e.doppel.offen && e.doppel.schirm === 'screen-sentences' && !e.doppel.karteOffen;
console.log(`  ${doppelOk ? '✔' : '✘'} D  Doppeltipp auf Schließen: ${JSON.stringify(e.doppel)}`);
const leerOk = e.leer.gewertet && !e.leer.feld && !e.leer.leeresGewertet;
console.log(`  ${leerOk ? '✔' : '✘'} L  Schreibfeld nach Neustart leer: ${JSON.stringify(e.leer)}`);
if (fehler.length) console.log('  ✘ Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
const rot = [e.rueck.length + e.regel.length > 0, e.schild.length > 0, !doppelOk, !leerOk];
if (MESSEN) process.exit(0);
if (STOER) { const ok = rot.every(Boolean); console.log(ok ? '\n✅ Störtest: alle vier Fehler fallen auf' : '\n✘ Störtest: ein Fehler bleibt unbemerkt'); process.exit(ok ? 0 : 1); }
const gut = !rot.some(Boolean) && !e.frage.length && !fehler.length && e.antworten > 50;
console.log(gut ? '\n✅ alles frei' : '\n✘ siehe oben');
process.exit(gut ? 0 : 1);
