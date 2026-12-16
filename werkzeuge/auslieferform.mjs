/* auslieferform.mjs — die Form, in der eine Datei auf das Handy geht: ohne Kommentare.

   ⛔ DER ANLASS (16.12.2026). Gemessen: beim Start lädt der Vokabeltrainer 4,7 MB,
   davon 1,7 MB Kommentare (gepackt 1,2 MB statt 0,66 MB). Elias zu „Erklärungen im
   Code werden mit auf dein Handy geschickt": „fix all das".

   ⭐ Der Quelltext im Ordner behält jede Zeile — die Kommentare sind das Gedächtnis
   dieses Projekts. Nur die Kopie in .deploy/ verliert sie. Darum benutzen ZWEI Stellen
   diese eine Datei: veroeffentlichen.mjs (baut die Kopie) und pruefe-ausgeliefert.mjs
   (vergleicht die Kopie mit dem Ordner). Weicht eine davon ab, meldet der Vergleich
   jede JS-Datei als „nicht ausgeliefert". [[entscheidung_gilt_fuer_das_zweite_werkzeug]]

   ⚠️ Entfernt wird NUR, was ein Kommentar ist; eine Zeile, die dadurch leer wird,
   fällt weg, eine Zeile ohne Kommentar bleibt Zeichen für Zeichen gleich — auch
   Leerzeilen in Template-Literalen (innerHTML). Ob der Code danach derselbe ist,
   prüft werkzeuge/pruefe-auslieferform.mjs (esbuild vergleicht beide Fassungen
   ohne Leerraum). */
import { ohneKommentareUndTexte } from './js-quelltext.mjs';

/** Kommentare aus JS entfernen; Zeilen ohne Kommentar bleiben unverändert. */
export function jsOhneKommentare(quelle) {
  const ohne = ohneKommentareUndTexte(quelle, { texte: false, regexLeeren: false });
  const alt = quelle.split('\n'), neu = ohne.split('\n');
  if (alt.length !== neu.length) throw new Error('js-quelltext.mjs hat die Zeilenzahl geändert');
  const aus = [];
  for (let i = 0; i < alt.length; i++) {
    if (alt[i] === neu[i]) { aus.push(alt[i]); continue; }
    const z = neu[i].replace(/[ \t\r]+$/, '');
    if (z.trim() === '') continue;          // nur Kommentar auf dieser Zeile
    aus.push(alt[i].endsWith('\r') ? z + '\r' : z);
  }
  return aus.join('\n');
}

/** CSS-Kommentare entfernen (Zeichenketten in CSS mit „/*" kommen hier nicht vor). */
function cssOhneKommentare(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]+\r?\n/gm, '').replace(/\n(?:[ \t]*\r?\n){2,}/g, '\n\n');
}

/** index.html: HTML-Kommentare, und in <script>/<style> ohne src die Kommentare der Sprache. */
export function htmlOhneKommentare(html) {
  const teile = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/i);
  return teile.map((t, i) => {
    if (i % 2 === 0) return t.replace(/<!--[\s\S]*?-->/g, '').replace(/^[ \t]+\r?\n/gm, '').replace(/\n(?:[ \t]*\r?\n){2,}/g, '\n\n');
    const m = /^(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)$/i.exec(t);
    if (!m) return t;
    const [, auf, art, innen, zu] = m;
    if (art.toLowerCase() === 'style') return auf + cssOhneKommentare(innen) + zu;
    if (/\bsrc=/.test(auf) || /type=["'](?!text\/javascript|module)/i.test(auf)) return t;
    return auf + jsOhneKommentare(innen) + zu;
  }).join('');
}

/** Die Form für die Auslieferung; alles außer .js und .html bleibt, wie es ist (Buffer). */
export function auslieferform(relPfad, inhalt) {
  if (/\.js$/i.test(relPfad)) return Buffer.from(jsOhneKommentare(inhalt.toString('utf8')), 'utf8');
  if (/\.html$/i.test(relPfad)) return Buffer.from(htmlOhneKommentare(inhalt.toString('utf8')), 'utf8');
  return inhalt;
}
