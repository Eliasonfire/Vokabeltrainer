/* browser.mjs — öffnet die Arabisch-App in einem unsichtbaren Browser, für Prüfer.
 * ==========================================================================
 *
 * Auftrag: Elias, 12.11.2026, in der Sitzung zur Russisch-App, auf die Frage nach fehlenden
 * Prüfern (Punkt 5: „ein Prüfer, der die App selbst öffnet und jeden Bildschirm durchklickt“):
 * „alle hören sich gut an, der letzte wäre auch für arabisch sicherlich gut“ und „mach den 5ten
 * prüfer auch für arabisch“. Eine KOPIE von Vokabeltrainer-Russisch/werkzeuge/browser.mjs (die
 * Projekte werden kopiert, nicht verlinkt); hier geändert: Port 8149 und der Name im Kopf.
 *
 * ⭐ Es wird NICHTS installiert. Edge (oder Chrome) liegt schon auf dem Rechner, und Node hat
 * seit Fassung 22 selbst einen WebSocket. Gesteuert wird über das DevTools-Protokoll, dasselbe,
 * das die Entwicklerwerkzeuge des Browsers benutzen. Gemessen 12.11.2026: Node v24.18.0, Edge
 * unter „C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe“.
 *
 * Benutzung:
 *   import { oeffneApp } from './browser.mjs';
 *   const app = await oeffneApp({ breite: 375, hoehe: 812 });
 *   const wert = await app.rechne(`document.title`);      // Ausdruck im Fenster, await erlaubt
 *   app.fehler                                             // Konsolenfehler und Ausnahmen
 *   await app.schliessen();
 *
 * ⛔ Jeder Lauf hat einen LEEREN Browserspeicher (eigenes Profil in %TEMP%, danach gelöscht) —
 * also nie Elias' Lernstand; und der lokale Server läuft auf einem eigenen Port (8149), nicht
 * auf dem der Vorschau (8124) und nicht auf dem des Russisch-Prüfers (8139) — beide Sammelläufe
 * dürfen gleichzeitig laufen.
 * ⛔ Fehlt der Browser, wirft oeffneApp() — ein Prüfer, der darauf baut, ist dann ROT, nicht
 * still grün.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/* Freier Port je Prüfer (24.12.2026; vorher fest 8149): zwei Browser-Prüfer gleichzeitig wurden sonst rot, ohne dass etwas kaputt war. */
const PORT = await new Promise((ok, nein) => { const s = net.createServer(); s.on('error', nein); s.listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const BROWSER = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];

const warte = ms => new Promise(r => setTimeout(r, ms));

async function bisDa(pruefe, ms, was) {
  const ende = Date.now() + ms;
  for (;;) {
    const w = await pruefe();
    if (w) return w;
    if (Date.now() > ende) throw new Error('Zeit abgelaufen: ' + was);
    await warte(100);
  }
}

export async function oeffneApp({ breite = 375, hoehe = 812, pfad = '/' } = {}) {
  const exe = BROWSER.find(p => fs.existsSync(p));
  if (!exe) throw new Error('Kein Edge und kein Chrome gefunden (gesucht: ' + BROWSER.join(' | ') + ')');

  const server = spawn(process.execPath, [path.join(WURZEL, 'werkzeuge', 'server.mjs'), String(PORT)], { cwd: WURZEL, stdio: ['ignore', 'pipe', 'pipe'] });
  let serverText = '';
  server.stdout.on('data', d => { serverText += d; });
  server.stderr.on('data', d => { serverText += d; });
  await bisDa(() => serverText.includes('laeuft auf') || (server.exitCode !== null && Promise.reject(new Error('Server beendet: ' + serverText))), 10000, 'Server startet');

  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'ar-pruefer-'));
  const browser = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profil,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio',
    '--window-size=' + breite + ',' + hoehe, 'about:blank'], { stdio: 'ignore' });
  const portDatei = path.join(profil, 'DevToolsActivePort');
  const portText = await bisDa(() => fs.existsSync(portDatei) && fs.readFileSync(portDatei, 'utf8').trim(), 20000, 'Browser startet');
  const cdpPort = portText.split(/\r?\n/)[0];

  const ziele = await (await fetch('http://127.0.0.1:' + cdpPort + '/json/list')).json();
  const seite = ziele.find(z => z.type === 'page');
  const ws = new WebSocket(seite.webSocketDebuggerUrl);
  await new Promise((ok, nein) => { ws.onopen = ok; ws.onerror = () => nein(new Error('DevTools-Verbindung scheitert')); });

  let nr = 0;
  const offen = new Map();
  const fehler = [];
  const ereignisse = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && offen.has(m.id)) { const { ok, nein } = offen.get(m.id); offen.delete(m.id); m.error ? nein(new Error(m.error.message)) : ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') fehler.push('Ausnahme: ' + ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') fehler.push('console.error: ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') fehler.push('Browser: ' + m.params.entry.text.slice(0, 200) + (m.params.entry.url ? ' (' + m.params.entry.url + ')' : ''));
    if (m.method === 'Page.loadEventFired') ereignisse.push('geladen');
  };
  const sende = (method, params = {}) => new Promise((ok, nein) => { const id = ++nr; offen.set(id, { ok, nein }); ws.send(JSON.stringify({ id, method, params })); });

  await sende('Runtime.enable');
  await sende('Log.enable');
  await sende('Page.enable');
  /* Die Schutzregel aus index.html (24.12.2026) verbietet eval, die Prüfer rechnen aber damit in der Seite. Nur hier im
     Prüfbrowser aus; dass die Regel in der App steht und stimmt, prüft test-schutzregel.mjs. */
  await sende('Page.setBypassCSP', { enabled: true });
  await sende('Emulation.setDeviceMetricsOverride', { width: breite, height: hoehe, deviceScaleFactor: 1, mobile: breite < 768 });

  async function rechne(ausdruck) {
    const r = await sende('Runtime.evaluate', { expression: '(async () => (' + ausdruck + '))()', awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('Im Browser: ' + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text).split('\n')[0]);
    return r.result.value;
  }
  async function laden(p = pfad) {
    ereignisse.length = 0;
    await sende('Page.navigate', { url: 'http://localhost:' + PORT + p });
    await bisDa(() => ereignisse.includes('geladen'), 20000, 'Seite lädt');
    await bisDa(() => rechne(`typeof showScreen === 'function' && document.readyState === 'complete'`).catch(() => false), 20000, 'App bereit');
    /* Regelkarte vor jeder Aufgabe (23.12.2026) hier aus, wie es vorher war; pruefe-regelkarte-zahl.mjs prüft die Vorgabe. */
    await rechne(`(typeof regelKarteWahl === 'function' && (SETTINGS.regelKarte = 'aus'), 1)`);
  }
  async function schliessen() {
    try { await sende('Browser.close'); } catch (e) { /* Browser schon zu: dann gibt es nichts mehr zu schließen */ }
    try { ws.close(); } catch (e) { /* Verbindung schon zu: ebenso */ }
    server.kill();
    await warte(300);
    if (browser.exitCode === null) browser.kill();
    for (let i = 0; i < 10; i++) {
      try { fs.rmSync(profil, { recursive: true, force: true }); break; } catch (e) { await warte(300); /* Edge hält das Profil kurz nach dem Schließen noch fest */ }
    }
  }

  try { await laden(); } catch (e) { await schliessen(); throw e; }
  return { rechne, laden, schliessen, fehler, sende, url: 'http://localhost:' + PORT };
}
