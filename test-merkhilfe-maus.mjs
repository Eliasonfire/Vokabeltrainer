// Öffnet ein Klick auf die Merkhilfe der Lernkarte das Notizfenster, mit der Maus und mit dem Finger? (24.12.2026)
// Und bekommt jeder Knopf der Karte (Lautsprecher vorn, Merkhilfe, Notiz …) seinen Klick selbst? Den Lautsprecher fand die Chechenisch-Sitzung.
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
/* Wartet, bis die Karte fertig umgedreht ist und das Ziel wirklich unter dem Zeiger liegt (höchstens 5 s). Feste 700 ms
   reichten am 26.12.2026 nicht, als nebenher andere Prüfungen liefen: Der Klick traf die Karte mitten im Umdrehen. */
const bereit = async (s, wahl) => { for (let i = 0; i < 50; i++){ if (await s.e(new Function(`const x = document.querySelector('${wahl}'); if (!x) return false; x.scrollIntoView({ block: 'nearest' });
  if (document.getAnimations().some(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity)) return false;
  const r = x.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(14, r.height / 2)); return !!u && x.contains(u);`))) return; await warte(100); } };
async function lauf(finger, stoer, knoepfe){
  const s = await seite();
  try {
    if (stoer) await s.e(() => { document.getElementById('flashcard').addEventListener('pointerdown', e => { try { document.getElementById('flashcard').setPointerCapture(e.pointerId); } catch (x){} }); });
    await s.e(async () => { const w = VOCAB_DATA.find(v => v.chapter !== 'personal' && !v.istPlural && !v.istDual); PROGRESS[w.id] = { box: 3, correct: 3, wrong: 1, nextReview: todayStr(0) };
      SESSION = { words: [w, w], idx: 0, dirs: [], fertig: false, ziel: 2, rollen: [null, null], laut: new Set() }; showScreen('learn'); await new Promise(r => setTimeout(r, 500));
      const k = document.getElementById('flashcard'); if (!k.classList.contains('flipped')) k.click(); });
    await warte(700);
    if (knoepfe){
      const daneben = []; let zahl = 0; if (finger) await s.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
      await s.e(() => { window.__traf = null; window.addEventListener('click', e => { const b = e.target.closest('button, .gram-underline'); window.__traf = b ? b.dataset.probe || '' : ''; e.stopImmediatePropagation(); e.preventDefault(); }, true); });
      for (const seite of ['front', 'back']){
        await s.e(new Function(`document.getElementById('flashcard').classList.toggle('flipped', ${seite === 'back'})`)); await warte(700);
        const n = await s.e(new Function(`const l = [...document.querySelectorAll('.flashcard-${seite} button, .flashcard-${seite} .gram-underline')].filter(x => x.checkVisibility() && x.getBoundingClientRect().width); l.forEach((x, i) => { x.dataset.probe = '${seite}' + i; }); return l.map(x => x.id || x.className);`));
        for (let i = 0; i < n.length; i++){
          await bereit(s, `[data-probe="${seite}${i}"]`);
          const q = await s.e(new Function(`const x = document.querySelector('[data-probe="${seite}${i}"]'); x.scrollIntoView({ block: 'nearest' }); const r = x.getBoundingClientRect(); window.__traf = null; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(14, r.height / 2)) };`));
          if (finger){ await s.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] }); await warte(60); await s.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await warte(350); }
          else { for (const type of ['mousePressed', 'mouseReleased']) await s.cdp('Input.dispatchMouseEvent', { type, ...q, button: 'left', clickCount: 1 }); await warte(80); }
          zahl++; if (await s.e(() => window.__traf) !== seite + i) daneben.push(n[i]);
        }
      }
      return { zahl, daneben };
    }
    await bereit(s, '#cardNoteBox');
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
  for (const finger of [false, true]){ const r = await lauf(finger, false, true); sag(r.zahl >= 2 && !r.daneben.length, `${finger ? 'Finger' : 'Maus'}: ${r.zahl} Knöpfe der Karte bekommen ihren Klick selbst`, r); }
  const k = await lauf(false, true, true); sag(k.daneben.includes('btnSpeakWord'), 'Störprobe „die Karte fängt die Maus wieder ein“ trifft auch den Lautsprecher', k);
  const r = await lauf(false, true); sag(!r.offen, 'Störprobe „die Karte fängt die Maus wieder ein“ wird rot', r);
} finally { if (b) await b.ende(); }
console.log(rot ? `test-merkhilfe-maus: ${rot} FEHLER` : 'test-merkhilfe-maus: alles grün'); process.exit(rot ? 1 : 0);
