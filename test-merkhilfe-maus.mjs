// Öffnet ein Klick auf die Merkhilfe der Lernkarte das Notizfenster, mit der Maus und mit dem Finger? (24.12.2026)
// Die Karte fängt für das Wischen den Zeiger ein; mit der Maus landete der Klick darum auf der Karte und drehte sie um.
//   node test-merkhilfe-maus.mjs     mit Störprobe: ohne die Zeile in js/lernen.js geht es mit der Maus nicht
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const W = path.dirname(fileURLToPath(import.meta.url)), GROSS = fs.existsSync(path.join(W, 'werkzeuge/browser.mjs'));
const m = await import(GROSS ? './werkzeuge/browser.mjs' : './werkzeuge/satzmodus-browser.mjs'), b = GROSS ? null : await m.starten({ port: 8269 });
async function seite(){
  if (GROSS){ const a = await m.oeffneApp({ breite: 375, hoehe: 700 }); return { e: f => a.rechne('(' + f + ')()'), cdp: (n, p) => a.sende(n, p), zu: () => a.schliessen() }; }
  const s = await b.seite({ breite: 375, hoehe: 700, sprache: 'de', dunkel: true }), c = await s.kontext.newCDPSession(s.seite);
  return { e: f => s.seite.evaluate(f), cdp: (n, p) => c.send(n, p), zu: () => s.kontext.close() };
}
const warte = ms => new Promise(r => setTimeout(r, ms));
async function lauf(finger, stoer){
  const s = await seite();
  try {
    if (stoer) await s.e(() => { document.getElementById('flashcard').addEventListener('pointerdown', e => { try { document.getElementById('flashcard').setPointerCapture(e.pointerId); } catch (x){} }); });
    await s.e(async () => { const w = VOCAB_DATA.find(v => v.chapter !== 'personal' && !v.istPlural && !v.istDual); PROGRESS[w.id] = { box: 3, correct: 3, wrong: 1, nextReview: todayStr(0) };
      SESSION = { words: [w, w], idx: 0, dirs: [], fertig: false, ziel: 2, rollen: [null, null], laut: new Set() }; showScreen('learn'); await new Promise(r => setTimeout(r, 500));
      const k = document.getElementById('flashcard'); if (!k.classList.contains('flipped')) k.click(); });
    await warte(700);
    const p = await s.e(() => { const e = document.getElementById('cardNoteBox'); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; });
    if (finger){ await s.cdp('Emulation.setTouchEmulationEnabled', { enabled: true }); await s.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await warte(60); await s.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mousePressed', 'mouseReleased']) await s.cdp('Input.dispatchMouseEvent', { type, ...p, button: 'left', clickCount: 1 });
    await warte(500);
    return await s.e(() => ({ offen: !document.getElementById('noteEditor').classList.contains('hidden'), gedreht: document.getElementById('flashcard').classList.contains('flipped') }));
  } finally { await s.zu(); }
}
let rot = 0; const sag = (gut, t, x) => { if (!gut) rot++; console.log((gut ? '  ✔ ' : '  ✘ ') + t + (gut ? '' : ' ' + JSON.stringify(x))); };
try {
  for (const finger of [false, true]){ const r = await lauf(finger); sag(r.offen && r.gedreht, (finger ? 'Finger' : 'Maus') + ': die Merkhilfe öffnet das Notizfenster, die Karte bleibt umgedreht', r); }
  const r = await lauf(false, true); sag(!r.offen, 'Störprobe „die Karte fängt die Maus wieder ein“ wird rot', r);
} finally { if (b) await b.ende(); }
console.log(rot ? `test-merkhilfe-maus: ${rot} FEHLER` : 'test-merkhilfe-maus: alles grün'); process.exit(rot ? 1 : 0);
