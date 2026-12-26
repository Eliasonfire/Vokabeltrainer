// test-satzanalyse.mjs — die Satzanalyse sagt nichts Falsches (24.12.2026)
//
// Befunde beim Gegenlesen: In „Der Junge öffnete das Fenster“ galt das Fenster als Adjektiv im Nominativ, und die Übung „Welcher Fall?“
// wertete „Nominativ“ als richtig. kāna hatte ein Objekt, ḥawla „um … herum“ war die Aussage, und wo Rolle und Endung sich
// widersprachen, zeigte die App den falschen Fall trotzdem. Geprüft am echten Code mit allen Sätzen der App.
// Aufruf: node test-satzanalyse.mjs [verdorbene irab.js]   Exit 0 = alles richtig
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const c = { console, stillerFehler: (w, e) => { throw e; } }; c.window = c; vm.createContext(c);
const lies = f => readFileSync(f, 'utf8');
for (const f of ['vocab-data.js', 'lehrbuch-saetze.js', ...(existsSync('data/beispielsaetze.js') ? ['data/beispielsaetze.js'] : [])]) vm.runInContext(lies(f).replace(/^(?:const|let) /gm, 'var '), c);
const alle = c.VOCAB_DATA;
/* Alle Sätze der App, für die Zählung der Widersprüche */
const ALLE_SAETZE = { ...(c.BEISPIELSAETZE || {}) }; alle.forEach(w => { if (w.sentAr) ALLE_SAETZE[w.id] = w; });
/* Vier Prüfsätze aus Talib fehlen hier: ihre Wörter (Pizza, Verein, verdienen, Wesen) kennt der Vokabeltrainer nicht. */
/* Die Prüfsätze stehen hier fest (aus Talib, dort Karten-Kennungen), damit der Test nicht an der Buchauswahl hängt. */
const PRUEFSAETZE = {
  'w0224': { sentAr: "فَتَحَ الْوَلَدُ الشُّبَّاكَ." },
  'w1233': { sentAr: "أَنْقَذَ الطَّبِيبُ الْمَرِيضَ." },
  'w1273': { sentAr: "كَانَ الْجَوُّ بَارِدًا." },
  'w0358': { sentAr: "كَانَ أَيُّوبُ مَرِيضًا." },
  'w1717': { sentAr: "الْأَطْفَالُ حَوْلَ الشَّجَرَةِ." },
  'w3855': { sentAr: "جَلَسَ الْوَلَدُ بِجَانِبِ الْأُمِّ." },
  'w1711': { sentAr: "أَنَا هُنَا مُنْذُ أُسْبُوعٍ." },
  'w3867': { sentAr: "فِي الْمَسْجِدِ أَرْبَعُونَ رَجُلًا." },
  'w3866': { sentAr: "جَاءَ أَحَدَ عَشَرَ طَالِبًا." },
  'w1752': { sentAr: "إِنَّ الصَّلَاةَ مُهِمَّةٌ." },
  'w0045': { sentAr: "قَرَأَ الطَّالِبُ كِتَابًا فِي الْفَلَكِ." },
  'w1555': { sentAr: "الْيَوْمَ يَعُودُ أَبِي." },
  'w1276': { sentAr: "بَعَثَ الْأَبُ الْوَلَدَ مُبَكِّرًا." },
  'w1774': { sentAr: "كَلَّا، هٰذَا خَاطِئٌ." }
};
/* Seit 26.12.2026 gibt es Sätze zu den Verben aus Bayna Yadayk 1. Ihre Verben kennt die App erst mit diesem Buch, also braucht der Test es auch. */
if (existsSync('data/vokabeln-bayna-yadayk-1.js')) vm.runInContext(lies('data/vokabeln-bayna-yadayk-1.js'), c);
const lexikon = [...alle, ...((c.VOKABELN || {})['bayna-yadayk-1'] || [])];
const lade = text => { const m = { exports: {} }; vm.runInNewContext('(function(module){' + text + '\n})', { console, stillerFehler: c.stillerFehler })(m); m.exports.setzeLexikon(lexikon); return m.exports; };
const quelle = lies(process.argv[2] || 'js/irab.js').replace(/\r\n/g, '\n');

let ok = 0, schlecht = 0;
const fall = (was, b, dazu = '') => { if (b) { ok++; console.log('  ✔ ' + was); } else { schlecht++; console.log('  ✘ ' + was + (dazu ? ' — ' + dazu : '')); } };
console.log('test-satzanalyse.mjs — Rollen und Fälle in den Sätzen der App\n');

/* Kennung des Satzes, Stelle des Wortes, Rolle (Anfang), Fall */
const SOLL = [
  ['w0224', 2, 'مَفْعُول بِهِ', 'nasb', 'das Fenster ist das Objekt'],
  ['w1233', 2, 'مَفْعُول بِهِ', 'nasb', 'der Arzt rettete den Kranken'],
  ['w1273', 1, 'اِسْمُ كَانَ', 'raf', 'kāna: das Subjekt'],
  ['w1273', 2, 'خَبَرُ كَانَ', 'nasb', 'kāna: die Aussage im Akkusativ'],
  ['w0358', 2, 'خَبَرُ كَانَ', 'nasb', 'kāna mit einem Namen'],
  ['w1717', 1, 'ظَرْف', null, 'ḥawla ist eine Ortsangabe'],
  ['w1717', 2, 'nach حَرْف جَرّ', 'jarr', 'nach ḥawla der Genitiv'],
  ['w3855', 2, 'ظَرْف', null, 'neben'],
  ['w1711', 3, 'nach حَرْف جَرّ', 'jarr', 'nach mundhu der Genitiv'],
  ['w3867', 3, 'تَمْيِيز', 'nasb', 'vierzig Männer: das Gezählte im Akkusativ'],
  ['w3866', 3, 'تَمْيِيز', 'nasb', 'elf Studenten: das Gezählte im Akkusativ'],
  ['w1752', 1, 'اِسْمُ إِنَّ', 'nasb', 'inna: das Wort dahinter im Akkusativ'],
  ['w1752', 2, 'خَبَر', 'raf', 'inna: die Aussage im Nominativ'],
  ['w0045', 4, 'nach حَرْف جَرّ', 'jarr', 'al-falaki: das -ki gehört zum Wort, es ist kein „dein“'],
  /* Gegenprobe vom 24.12.2026 */
  ['w1555', 0, 'ظَرْف', null, 'al-yawma „heute“ ist eine Zeitangabe, nicht unveränderlich'],
  ['w1276', 3, 'Umstandsangabe', 'nasb', '„früh“ ist kein zweites Objekt'],
  ['w1774', 0, 'unveränderlich', null, 'kallā „keineswegs“ ist kein Subjekt']
];
const pruefe = I => SOLL.filter(([k, i, rolle, fallSoll]) => { const t = I.analysiereSatz(PRUEFSAETZE[k].sentAr.normalize('NFC'))[i]; return !(t && t.rolle.startsWith(rolle) && (t.erwartet || null) === fallSoll && t.stimmt !== false); });
const I = lade(quelle), offen = pruefe(I);
for (const s of SOLL) fall(s[4], !offen.includes(s), offen.includes(s) ? s[0] + ' ' + JSON.stringify(I.analysiereSatz(PRUEFSAETZE[s[0]].sentAr)[s[1]]) : '');

const zahl = J => Object.values(ALLE_SAETZE).filter(v => v.sentAr && J.analysiereSatz(v.sentAr.normalize('NFC')).some(t => t.stimmt === false)).length;
const wid = zahl(I);
fall(`höchstens 25 Sätze, in denen Rolle und Endung sich widersprechen (${wid})`, wid <= 25, String(wid));
const mitArtikel = Object.entries(ALLE_SAETZE).filter(([, v]) => v.sentAr && I.analysiereSatz(v.sentAr.normalize('NFC')).some((t, i, z) => /^نَعْت \(richtet/.test(t.rolle) && i > 0 && /^فَاعِل$/.test(z[i - 1].rolle) && (!t.gelesen || !t.gelesen.kasus) && I.wortart(t.rein) === 'noun'));
fall('kein Nomen ohne sichtbare Endung gilt hinter dem Täter als Adjektiv', !mitArtikel.length, mitArtikel.slice(0, 4).map(x => x[0]).join(' '));

/* Was die App daraus macht */
const S = lies('js/saetze.js'), U = lies('js/uebung.js');
fall('die Zerlegung zeigt bei einem Widerspruch keinen Fall', /if \(t\.stimmt === false\) return `<div class="irab-zeile">/.test(S) && /hier nicht eindeutig/.test(S));
fall('„Welcher Fall?“ fragt bei einem Widerspruch nicht', /id:'kasus'[\s\S]{0,260}t\.stimmt !== false && !t\.manqus/.test(U));

/* Störproben: ohne die Berichtigung muss der Test anschlagen */
const STOER = [
  ['Artikel trägt keine Besitzendung', '(mitArtikel(roh) && ', '(false && '],
  ['kāna', "if (kanaSatz && ", 'if (false && '],
  ['Ortsangaben', '  if (istZarfMitFatha(w)) return true;\n', ''],
  ['inna', 'nachInna = true;', ''],
  ['Objekt wie ein Adjektiv', "&& !(imVerbalsatz && letzterKasus !== 'nasb'", "&& !(false && letzterKasus !== 'nasb'"]
];
if (!process.argv[2]) for (const [was, alt, neu] of STOER) { if (!quelle.includes(alt)) { fall('Störprobe ' + was, false, 'Stelle fehlt'); continue; } fall('Störprobe: ' + was, pruefe(lade(quelle.replace(alt, () => neu))).length > 0); }

console.log(`\n${ok} richtig, ${schlecht} falsch`);
process.exit(schlecht ? 1 : 0);
