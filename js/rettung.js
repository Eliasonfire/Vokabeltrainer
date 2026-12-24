/* Beschädigter Lernstand (24.12.2026). Elias zu Paket 4, Nummer 19 („Ist der gespeicherte Lernstand kaputt, fängt Talib
   heute still bei null an. Neu: aus der Sicherung geholt“): „ansosten mach alle anderen punkte“.
   Diese Datei lädt VOR js/kern.js: kern.js legt für einen unlesbaren Lernstand sofort einen leeren an, danach wäre der
   Schaden nicht mehr zu sehen. Zwei Fälle: Ein Eintrag vt_… lässt sich nicht lesen, oder es gibt gar keinen Eintrag vt_…,
   obwohl die automatische Sicherung (js/einstellungen.js: sichereAutomatisch) einen Lernstand kennt.
   Zurückgeholt werden nur die kaputten Einträge, im zweiten Fall alle. Danach startet die App neu und sagt es.
   Ohne brauchbare Sicherung ändert sich nichts. Bewacht von test-rettung.mjs. */
const RETTUNG_DB = 'vokabeltrainer', RETTUNG_STORE = 'pakete', RETTUNG_SCHLUESSEL = 'auto-sicherung', RETTUNG_NOTIZ = 'geholt';

function rettungLesbar(schluessel, roh){
  let w;
  try { w = JSON.parse(roh); } catch (e){ return false; /* kein lesbares JSON: genau das wird hier gefragt */ }
  return schluessel !== 'vt_progress' || (!!w && typeof w === 'object' && !Array.isArray(w));
}
/* Was ist kaputt? Liste der Schlüssel, 'alles' (kein einziger Eintrag da) oder null (gesund). */
function rettungBefund(speicher){
  const da = [];
  for (let i = 0; i < speicher.length; i++){ const k = speicher.key(i); if (/^vt_/.test(k)) da.push(k); }
  if (!da.length) return 'alles';
  const kaputt = da.filter(k => !rettungLesbar(k, speicher.getItem(k)));
  return kaputt.length ? kaputt : null;
}
/* Was davon kann die Sicherung ersetzen? { schluessel: wert } oder null. Ein Eintrag, der auch in der Sicherung kein JSON
   ist, war nie eins (oder ist dort genauso kaputt): Finger weg. */
function rettungWerte(befund, sicherung){
  const daten = sicherung && sicherung.daten;
  if (!befund || !daten || typeof daten !== 'object') return null;
  const gut = k => typeof daten[k] === 'string' && rettungLesbar(k, daten[k]);
  if (befund === 'alles'){
    if (!gut('vt_progress')) return null;
    const p = JSON.parse(daten.vt_progress);
    if (!Object.keys(p).some(k => p[k] && (Number(p[k].correct) > 0 || Number(p[k].wrong) > 0))) return null;
  }
  const werte = {};
  for (const k of befund === 'alles' ? Object.keys(daten) : befund) if (/^vt_/.test(k) && gut(k)) werte[k] = daten[k];
  return Object.keys(werte).length ? werte : null;
}
function rettungSicherungLesen(){
  return new Promise(fertig => {
    let a;
    try { a = indexedDB.open(RETTUNG_DB); } catch (e){ return fertig(null); }
    /* Es gibt noch keine Datenbank (allererster Start): keine anlegen, das macht die App selbst. */
    a.onupgradeneeded = () => a.transaction.abort();
    a.onerror = () => fertig(null);
    a.onsuccess = () => {
      const db = a.result;
      try {
        const q = db.transaction(RETTUNG_STORE, 'readonly').objectStore(RETTUNG_STORE).get(RETTUNG_SCHLUESSEL);
        q.onsuccess = () => { db.close(); fertig(q.result || null); };
        q.onerror = () => { db.close(); fertig(null); };
      } catch (e){ db.close(); fertig(null); }
    };
  });
}
/* Solange das läuft, schreibt die automatische Sicherung nicht: Sie überschriebe die gute mit dem leeren Stand. */
let rettungLaeuft = false;
(async () => {
  let befund = null;
  try { befund = rettungBefund(localStorage); } catch (e){ return; }
  if (!befund) return;
  rettungLaeuft = true;
  try {
    const sicherung = await rettungSicherungLesen(), werte = rettungWerte(befund, sicherung);
    if (!werte) return;
    for (const k in werte) localStorage.setItem(k, werte[k]);
    sessionStorage.setItem(RETTUNG_NOTIZ, JSON.stringify({ zeit: sicherung.erstellt }));
    /* Bis zum Neustart darf nichts mehr schreiben: Im Speicher der laufenden App steht der leere Stand. */
    Storage.prototype.setItem = () => {};
    Storage.prototype.removeItem = () => {};
    location.reload();
  } catch (e){ console.warn('Lernstand nicht zurückgeholt:', e); }
  finally { rettungLaeuft = false; }
})();

/* Nach dem Neustart: einmal sagen, was passiert ist. Aufgerufen, sobald alle Programme geladen sind. */
function rettungSatz(zeit, jetzt){
  const t = new Date(zeit);
  if (isNaN(t)) return 'Er wurde aus der automatischen Sicherung zurückgeholt.';
  const zwei = n => String(n).padStart(2, '0'), uhr = zwei(t.getHours()) + ':' + zwei(t.getMinutes());
  const tag = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
  const vor = Math.round((tag(jetzt || new Date()) - tag(t)) / 864e5);
  const datum = zwei(t.getDate()) + '.' + zwei(t.getMonth() + 1) + '.' + t.getFullYear();
  return vor === 0 ? `Er wurde aus der automatischen Sicherung von heute, ${uhr} Uhr, zurückgeholt.`
    : vor === 1 ? `Er wurde aus der automatischen Sicherung von gestern, ${uhr} Uhr, zurückgeholt.`
    : `Er wurde aus der automatischen Sicherung vom ${datum} zurückgeholt.`;
}
function rettungZeigen(){
  let notiz = null;
  try { notiz = JSON.parse(sessionStorage.getItem(RETTUNG_NOTIZ) || 'null'); } catch (e){ /* dann gibt es nichts zu sagen */ }
  if (!notiz) return;
  sessionStorage.removeItem(RETTUNG_NOTIZ);
  const worte = Object.keys(PROGRESS).filter(k => !k.includes('#') && Number(PROGRESS[k].correct) > 0).length;
  const serie = Number(getStreak().count) > 0 ? serieAnzeigeZahl() : 0;
  const kachel = (zahl, was) => zahl > 0 ? '<div class="rettung-kachel"><b>' + zahl + '</b><em>' + was + '</em></div>' : '';
  const h = document.createElement('div');
  h.className = 'rettung';
  h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-labelledby', 'rettungTitel');
  h.innerHTML = '<div class="rettung-seite"><h1 id="rettungTitel">Dein Lernstand war beschädigt</h1><p>'
    + rettungSatz(notiz.zeit)
    + '</p><div class="rettung-kacheln">' + kachel(worte, worte === 1 ? 'Wort' : 'Wörter') + kachel(serie, serie === 1 ? 'Tag in Folge' : 'Tage in Folge')
    + '</div></div><button type="button" class="btn btn-primary">Weiter lernen</button>';
  document.body.appendChild(h);
  const knopf = h.querySelector('button');
  knopf.addEventListener('click', () => { h.remove(); });
  knopf.focus();
}
document.addEventListener('DOMContentLoaded', rettungZeigen);
