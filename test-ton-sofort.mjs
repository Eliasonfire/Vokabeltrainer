/* test-ton-sofort.mjs — startet eine vorgeladene Aufnahme noch IN der Berührung? (01.12.2026)
 *
 * Elias, 01.12.2026: „die 4 stimmen [sind] zwar da … und direkt dann auch ein Wort in der Stimme gesprochen …,
 * jedoch dann die karteikarten weiterhin in der Geräte Stimme gesprochen“. Vermutete Ursache (nicht auf einem
 * iPhone gemessen): spieleTon() rief play() erst nach einem `await` — dann ist die Berührung vorbei, und das
 * iPhone darf ablehnen. Seit v801 liegen geholte Bündel im Arbeitsspeicher (TON_IM_SPEICHER), und play() kommt
 * ohne await davor.
 *
 * Geprüft im unsichtbaren Browser (werkzeuge/browser.mjs, leerer Speicher, nie Elias' Lernstand):
 *   1. tonVorladen() legt die Bündel in den Arbeitsspeicher.
 *   2. Ist das Bündel da, hat der Abspieler schon beim RÜCKKEHREN des Aufrufs spieleTon() die Aufnahme
 *      (blob:-Adresse) — also vor jedem await.
 *   3. Störprobe: ohne Arbeitsspeicher ist das NICHT so (die alte Fassung) — sonst prüft 2 nichts.
 * Aufruf: node test-ton-sofort.mjs   (Exitcode 1 bei einem Fehler)
 */
import { oeffneApp } from './werkzeuge/browser.mjs';

let fehler = 0;
const pruefe = (ok, text) => { if (!ok){ fehler++; console.log('  ✘ ' + text); } else console.log('  ✓ ' + text); };

const app = await oeffneApp({ breite: 375, hoehe: 812 });
try {
  await app.rechne(`new Promise((ok, nein) => { let n = 0; const t = () => (typeof TON !== 'undefined' && TON) ? ok(true) : (n++ > 100 ? nein(new Error('Verzeichnis kam nicht')) : setTimeout(t, 200)); t(); })`);
  const r = await app.rechne(`(async () => {
    const w = VOCAB_DATA.find(x => tonAdresse(sprechText(x)));
    const text = sprechText(w);
    const url = tonStelle(text).url;
    TON_IM_SPEICHER.clear();
    tonVorladen([text]);
    for (let i = 0; i < 100 && !TON_IM_SPEICHER.has(url); i++) await new Promise(r => setTimeout(r, 100));
    const vorgeladen = TON_IM_SPEICHER.has(url);
    TON_SPIELER.src = 'stille.wav';
    const p1 = spieleTon(text);
    const sofort = /^blob:/.test(String(TON_SPIELER.src));
    await p1; tonStopp();
    TON_IM_SPEICHER.clear();
    TON_SPIELER.src = 'stille.wav';
    const p2 = spieleTon(text);
    const ohneSpeicher = /^blob:/.test(String(TON_SPIELER.src));
    await p2; tonStopp();
    return { vorgeladen, sofort, ohneSpeicher, groesste: TON_IM_SPEICHER_MAX };
  })()`);
  pruefe(r.vorgeladen, 'tonVorladen() legt das Bündel in den Arbeitsspeicher');
  pruefe(r.sofort, 'mit vorgeladenem Bündel steht die Aufnahme schon beim Rückkehren von spieleTon() im Abspieler (play() ohne await davor)');
  pruefe(!r.ohneSpeicher, 'Störprobe: ohne Arbeitsspeicher kommt die Aufnahme erst nach einem await (sonst prüft der Fall darüber nichts)');
  pruefe(r.groesste > 0 && r.groesste <= 100, 'der Arbeitsspeicher ist begrenzt (' + r.groesste + ' Bündel)');
  pruefe(!app.fehler.length, 'keine Konsolenfehler' + (app.fehler.length ? ': ' + app.fehler.join(' | ') : ''));
} finally { await app.schliessen(); }
console.log('\ntest-ton-sofort: ' + (fehler ? fehler + ' Fehler' : 'alles grün'));
process.exit(fehler ? 1 : 0);
