/* test-still-und-zu.mjs — zwei Wünsche von Elias vom 26.12.2026, im echten Browser gemessen:
   1. „beim hörmodus soll sobald man die antwort geklickt hat nicht nochmals automatisch das wort gesprochen bekommen“
   2. „wenn man die app neu lädt oder neu startet das dann die einstellungen alle wieder zu geklappt sind“ */
import { oeffneApp } from './werkzeuge/browser.mjs';
const warte = ms => new Promise(r => setTimeout(r, ms));
let rot = 0; const sag = (gut, t, x) => { if (!gut) rot++; console.log((gut ? '  ✔ ' : '  ✘ ') + t + (gut ? '' : ' ' + JSON.stringify(x))); };
const a = await oeffneApp({ breite: 375, hoehe: 760 }), e = f => a.rechne('(' + f + ')()');
const gruppen = () => e(() => [...document.querySelectorAll('.einst-gruppe')].map(k => ({ zu: k.getAttribute('aria-expanded') === 'false', weg: document.getElementById(k.getAttribute('aria-controls')).classList.contains('hidden') })));
const alleZu = g => g.length >= 5 && g.every(x => x.zu && x.weg), alleAuf = g => g.length >= 5 && g.every(x => !x.zu && !x.weg);
try {
  /* 1. Hören: eine richtige und eine falsche Antwort */
  await e(() => { window.__laut = []; window.speakArabic = t => { window.__laut.push(String(t)); return true; }; showScreen('hoeren'); });
  await warte(700);
  for (const richtig of [true, false]){
    const r = await e(new Function(`naechsteHoerfrage(); return new Promise(ok => setTimeout(() => { const vorher = window.__laut.length, i = HOER.optionen.findIndex(o => (o.id === HOER.wort.id) === ${richtig}); beantworteHoerfrage(i);
      setTimeout(() => ok({ optionen: HOER.optionen.length, vorher, nachher: window.__laut.length, beantwortet: HOER.beantwortet }), 1200); }, 900))`));
    sag(r.beantwortet && r.optionen >= 2 && r.vorher > 0, `Hören: Frage wird vorgelesen und ${richtig ? 'richtig' : 'falsch'} beantwortet`, r);
    sag(r.nachher === r.vorher, `Hören: nach der ${richtig ? 'richtigen' : 'falschen'} Antwort bleibt es still`, r);
    await warte(richtig ? 100 : 2700);
  }
  const l = await e(() => { const n = window.__laut.length; hoerAbspielen(); return new Promise(ok => setTimeout(() => ok(window.__laut.length - n), 300)); });
  sag(l === 1, 'Hören: der Lautsprecher spricht weiter', l);
  /* 2. Einstellungen */
  sag(alleZu(await gruppen()), 'Einstellungen: beim Start ist jede Gruppe zu', await gruppen());
  await e(() => { LS.set('vt_einstGruppen', { 'grp-aussehen': true, 'grp-karte': true }); showScreen('settings'); document.querySelectorAll('.einst-gruppe').forEach(k => k.click()); });
  sag(alleAuf(await gruppen()), 'Einstellungen: jede Gruppe lässt sich öffnen', await gruppen());
  await e(() => { setTimeout(() => location.reload(), 50); return 1; }); await warte(2500);
  sag(alleZu(await gruppen()), 'Einstellungen: nach dem Neuladen ist wieder jede zu', await gruppen());
  sag(await e(() => localStorage.getItem('vt_einstGruppen')) === null, 'der alte Speicher vt_einstGruppen ist weg');
} finally { await a.schliessen(); }
console.log(rot ? `test-still-und-zu: ${rot} FEHLER` : 'test-still-und-zu: alles grün'); process.exit(rot ? 1 : 0);
