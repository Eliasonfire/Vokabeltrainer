/* pruefe-karten-programm.mjs — hat JEDE Karte der App einen Beispielsatz und eine Eselsbrücke?
 * ==========================================================================================
 *
 * Auftrag: Elias, 30.11.2026, mit Bild der Dualkarte „zwei Moscheen“ (keine Eselsbrücke, kein Satz):
 *   „hier fehlen eselsbrücken und beispielsatz. guck ob wir einen prüfer haben der prüft ob die neuen
 *    wörter volles programm bekommen. … alle dual und plural formen und generell alle vokabeln sollen
 *    volles programm bekommen.“
 * und auf den Befund (kein Prüfer zählt Mehrzahl- und Dualkarten): „dann richte prüfer für beide ein“.
 *
 * ⛔ WARUM IM BROWSER: Mehrzahl- und Dualkarten (`<id>#pl`, `<id>#du`) gibt es in keiner Datei — sie
 * entstehen erst beim Start der App (bauePluralKarte, baueDualKarte in js/kern.js). vorrat.mjs und
 * pruefe-eselsbruecken.js lesen Dateien und sahen sie deshalb nie. Hier wird die echte App geöffnet
 * (werkzeuge/browser.mjs, leerer Speicher) und VOCAB_DATA gezählt, genau so, wie die Karte es zeigt:
 *   Satz        = `sentAr` oder ein Koransatz (`koranSatz.ar`) — das, was die Lernkarte anzeigt;
 *   Eselsbrücke = vorschlagsListe(w) hat mindestens einen Eintrag — das, was der Kasten anzeigt.
 *
 * ⚠️ Gezählt wird, was die App mit LEEREM Speicher lädt (die Kapitel aus FREIGESCHALTET in js/kern.js).
 * Einzeln freigeschaltete Wörter aus anderen Büchern stehen nur in seinem Browser (vt_einzeln_frei) und
 * fehlen hier — dafür misst man im Pane mit bekannteVokabeln().
 *
 * Störprobe bei jedem Lauf: eine vollständige Karte wird kopiert, Satz bzw. Brücken entfernt — die
 * Zählung muss sie dann melden. Sonst ist der Prüfer selbst kaputt (Ausgang 1).
 *
 *   node werkzeuge/pruefe-karten-programm.mjs           # Ausgang 0 = alles da, 2 = Lücken, 1 = Prüfer kaputt
 *   node werkzeuge/pruefe-karten-programm.mjs --liste   # jede Lücke mit Kennung, Form und Bedeutung
 */
import { oeffneApp } from './browser.mjs';

const LISTE = process.argv.includes('--liste');
let app;
try {
  app = await oeffneApp({ breite: 420, hoehe: 900 });
  /* Warten, bis die Kartenzahl 2 s lang gleich bleibt: die Bücher werden nach dem Start nachgeladen,
     ein früher Blick zählte am 30.11.2026 nur 268 statt 475 Lücken. */
  await app.rechne(`new Promise(r => { let n = -1, seit = Date.now(); const t = () => { const m = (typeof vorschlagsListe === 'function' && typeof VOCAB_DATA !== 'undefined') ? VOCAB_DATA.length : -1; if (m !== n){ n = m; seit = Date.now(); } if (m > 0 && Date.now() - seit > 2000) r(true); else setTimeout(t, 200); }; t(); })`);
  /* ⛔ Ohne Auswahl lädt die App nur Madina 1. Elias lernt auch Bayna Yadayk; dort fehlten bis 26.12.2026 bei 96 Mehrzahl-,
     Dual- und Gegenwartskarten die Sätze, und dieser Prüfer meldete 0 (Elias mit Bild der Karte „Spiegel“: „ich brauche zu
     jeder Vokabeln beispielsätze“). Darum werden beide Bücher geöffnet, in denen
     er lernt, mit ihren freien Kapiteln. Madina 2 ist frei, aber er lernt dort nicht (data/lernstand.json, 19.08.2026). */
  await app.rechne(`(() => { SETTINGS.buecher = { 'madina-1': FREIGESCHALTET['madina-1'], 'bayna-yadayk-1': FREIGESCHALTET['bayna-yadayk-1'] }; LS.set('vt_settings', SETTINGS); setTimeout(() => location.reload(), 50); return 1; })()`);
  await new Promise(r => setTimeout(r, 1500));
  await app.rechne(`new Promise(r => { let n = -1, seit = Date.now(); const t = () => { const m = (typeof vorschlagsListe === 'function' && typeof VOCAB_DATA !== 'undefined') ? VOCAB_DATA.length : -1;
    if (m !== n){ n = m; seit = Date.now(); } if (n > 0 && Date.now() - seit > 2500) return r(n); setTimeout(t, 200); }; t(); })`);
  const m = await app.rechne(`(() => {
    /* '#pr' = Gegenwartskarte (aus Talib übernommen, 30.11.2026): Elias' „alle dual und plural formen
       und generell alle vokabeln sollen volles programm bekommen“ gilt auch für sie. */
    const art = w => (String(w.id).match(/#(pl|du|pr)$/) || [])[1] || 'grund';
    /* Eine Wendung aus mehreren Wörtern (type 'expression', z. B. die 58 Sätze isl-s01 bis isl-s58
       „Komm, lass uns beten!“) IST schon ein Satz — sie braucht keinen zweiten. Meine (Claude)
       Abgrenzung vom 30.11.2026, nicht Elias'; ein Nomen wie „Tag des Gerichts“ (type noun) zählt weiter. */
    const istSelbstSatz = w => w.type === 'expression' && /\\s/.test(String(w.ar || '').trim());
    const satz = w => istSelbstSatz(w) || !!((w.sentAr && String(w.sentAr).trim()) || (w.koranSatz && w.koranSatz.ar));
    const esel = w => vorschlagsListe(w).length > 0;
    const z = {}, luecken = [];
    /* Die Buchdatei bringt alle Kapitel mit; gezählt wird nur, was drankommen kann. */
    const frei = w => !FREIGESCHALTET[w.book] || typeof w.chapter !== 'number' || FREIGESCHALTET[w.book].includes(w.chapter);
    const buecher = {};
    for (const w of VOCAB_DATA){
      if (!frei(w)) continue;
      buecher[w.book] = (buecher[w.book] || 0) + 1;
      const a = art(w);
      const e = z[a] = z[a] || { n: 0, ohneSatz: 0, ohneEsel: 0 };
      e.n++;
      const s = satz(w), b = esel(w);
      if (!s) e.ohneSatz++;
      if (!b) e.ohneEsel++;
      if (!s || !b) luecken.push({ id: String(w.id), ar: w.ar, de: w.de, book: w.book, chapter: w.chapter, satz: s, esel: b });
    }
    /* Störprobe: eine vollständige Grundkarte ohne Satz, eine ohne jede Brücke. */
    const voll = VOCAB_DATA.find(w => art(w) === 'grund' && satz(w) && esel(w) && w.sentAr);
    let stoer = 'keine vollständige Karte gefunden';
    if (voll){
      const ohneSatz = { ...voll, sentAr: '', koranSatz: null };
      const ohneEsel = { ...voll, id: 'stoerprobe-ohne-esel', mnemo: '' };
      stoer = (!satz(ohneSatz) && !esel(ohneEsel)) ? 'ok' : 'Störprobe nicht erkannt (Satz ' + satz(ohneSatz) + ', Brücke ' + esel(ohneEsel) + ')';
    }
    if (!(buecher['bayna-yadayk-1'] > 100)) stoer = 'Bayna Yadayk ist nicht geladen, nur ' + JSON.stringify(buecher);
    return { z, luecken, stoer };
  })()`);

  console.log('pruefe-karten-programm — jede Karte mit Beispielsatz und Eselsbrücke\n');
  const NAME = { grund: 'Grundkarten', pl: 'Mehrzahlkarten', du: 'Dualkarten', pr: 'Gegenwartskarten' };
  for (const a of ['grund', 'pl', 'du', 'pr']){
    const e = m.z[a] || { n: 0, ohneSatz: 0, ohneEsel: 0 };
    console.log('  ' + (e.ohneSatz || e.ohneEsel ? '⛔' : 'ok') + ' ' + NAME[a].padEnd(15) + String(e.n).padStart(5)
      + ' Karten · ohne Satz ' + e.ohneSatz + ' · ohne Eselsbrücke ' + e.ohneEsel);
  }
  if (LISTE) for (const l of m.luecken)
    console.log('     ' + l.id + '  ' + l.ar + '  ' + l.de + '  (' + l.book + ' ' + l.chapter + ')'
      + (l.satz ? '' : ' · Satz fehlt') + (l.esel ? '' : ' · Brücke fehlt'));
  else if (m.luecken.length) console.log('\n  Einzeln: node werkzeuge/pruefe-karten-programm.mjs --liste');
  if (app.fehler.length) console.log('\n  Konsolenfehler: ' + app.fehler.slice(0, 3).join(' | '));
  if (m.stoer !== 'ok'){ console.log('\n⛔ Prüfer kaputt: ' + m.stoer); process.exitCode = 1; }
  else if (m.luecken.length){ console.log('\n⛔ ' + m.luecken.length + ' Karte(n) ohne volles Programm (Störprobe ok).'); process.exitCode = 2; }
  else console.log('\n✅ Jede Karte hat Satz und Eselsbrücke (Störprobe ok).');
} catch (e){
  console.log('⛔ Prüfer konnte die App nicht öffnen: ' + (e && e.message || e));
  process.exitCode = 1;
} finally {
  if (app) await app.schliessen();
}
