/* uebung.js -- Uebungsmodi im Satz-Modus
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum.

   ===================== Warum es dieses Modul gibt =====================
   Der Satz-Modus konnte bisher nur ZEIGEN. Elias' Wunsch vom 29.07.2026 war
   ein Modus, in dem er selbst antworten muss - "eine Uebung, wo man das Wort
   antippen muss". Am 30.07. hat er meinem Einwand widersprochen, man solle
   erst mehr Material sammeln:

     "man kann ja immer Saetze und weitere Vokabeln hinzufuegen, aber dass das
      Geruest erstmal gebaut ist waere das Wichtigste. Du sollst schon bauen."

   Also alle dreizehn, auch die duennen. Gezaehlt wird trotzdem, aber als
   AUSKUNFT: jeder Modus zeigt seine Fragenzahl am Reiter, und einer ohne
   Fragen sagt das ehrlich statt ins Leere zu laufen.

   ===================== Bauform =====================
   Ein neuer Modus ist ein EINTRAG in UEBUNGEN, kein Umbau - Elias' Auflage,
   dieselbe wie beim Themenfilter. Jeder Eintrag sagt nur, wie die Frage
   lautet, welche Wortstellen richtig sind und welche Antworten zur Wahl
   stehen. Anzeige, Klick, Rueckmeldung und Zaehler macht der gemeinsame
   Ablauf darunter, EINMAL.

   Die Arten:
     'tippen'   ein Wort im Satz antippen, sofort ausgewertet — seit 16.09.2026
                von keiner Uebung mehr benutzt: es verriet, dass es genau eines ist
     'mehrfach' alle richtigen Woerter antippen, dann pruefen
     'wahl'     ein Wort ist hervorgehoben (oder verdeckt), Antwort auf Knoepfen
     'schreiben' den Satz ins Deutsche schreiben, dann pruefen (seit 22.09.2026)
     'bauen'    den Satz aus seinen Woertern selbst bilden, dann pruefen
                (seit 04.10.2026)

   ===================== Woher die Wahrheit kommt =====================
   Fast alles aus `analysiereSatz()` in js/irab.js: je Wort Satzrolle,
   erwarteter Fall, gelesene Endung. Dazu die Markierungen (SENTENCE_TAGS) fuer
   die Regelfrage und das Genusfeld der Vokabeln.

   ⚠️ Nichts wird erfunden (E.1). Wo die Analyse eine Rolle nicht sicher kennt,
   entsteht KEINE Frage - lieber ein Modus mit weniger Fragen als eine Frage
   mit falscher Antwort. Deshalb steht in `baue` ueberall `erwartet` bzw.
   `stimmt !== false` als Bedingung.

   ⚠️ Zaehlt NICHT in die Leitner-Boxen. Elias' Entscheidung vom 29.07.2026:
   die Boxen gehoeren dem Vokabelwissen, eine Grammatikuebung wuerde sie
   verwaessern. Der Zaehler hier gilt nur fuer die laufende Sitzung.
   ===================================================================== */

/* ---------- Nachschlagewerk: Wortform im Satz -> Vokabeleintrag ----------
   Gebraucht fuer Genus (Modus 11) und die weibliche Form (Modus 13).

   Drei Fassungen hat es gebraucht, und alle drei Fehlgriffe waren derselbe:
   ZU VIEL abgezogen - dieselbe Falle wie bei der Wortfeld-Suche.

   1. Ohne Vokalzeichen verglichen: الْمَدْرَسَةِ (Schule) landete auf
      مُدَرِّسَةٌ (Lehrerin), denn blank sind beide "مدرسة". Also MIT Taschkil.
   2. Angeschriebene Partikeln blind abgezogen: فَمٌ (Mund) wurde zu "م", weil
      das فَ als Anknuepfung galt; مَا (was) ebenfalls, weil das lange ا als
      Akkusativ-Alif galt. Deshalb wird die Form ERST so nachgeschlagen, wie
      sie ist, und nur wenn das nichts findet, Stueck fuer Stueck abgezogen.
   3. Den Artikel auch auf der DATENSEITE abgezogen: الْيَوْمُ (heute) und
      يَوْمٌ (Tag) fielen zusammen. Bei الْيَوْمُ gehoert der Artikel zum
      Eintrag - abgezogen wird nur an der Form aus dem Satz.

   Am 30.07.2026 gemessen: 335 Formen aus 171 Vokabeln, 530 der 732
   Wortvorkommen in den 186 Saetzen aufgeloest, eine Doppelung (أُخْت ist
   eigener Eintrag UND weibliche Form von أَخٌ; der eigene Eintrag gewinnt,
   weil `ar` zuerst eingetragen wird). Die nicht aufgeloesten stehen wirklich
   nicht im Wortschatz: هَذَا, ذَلِكَ, die Pronomen, die Fachbegriffe. */

/* Nur die Kasusendung abziehen. Das Alif nach Fathatan gehoert dazu
   (إِمَامًا), ein blankes Alif am Wortende NICHT (مَا, هُنَا).
   ⚠️ Die Endung kann VOR einem Schadda stehen: in قِطٌّ ist die Reihenfolge
   ط + Dammatan + Schadda, letztes Zeichen ist also das Schadda. Das ist die
   kanonische Unicode-Reihenfolge (Schadda hat die hoehere kombinierende
   Klasse), kein Datenfehler - aber ein `[Endung]$` trifft dann nichts. Genau
   daran ist الْقِطُّ zuerst durchgefallen. */
function uebungOhneEndung(s){
  const merk = uebungOhneEndung.m || (uebungOhneEndung.m = new Map());   /* je Wort einmal umgerechnet (23.12.2026) */
  let r = merk.get(s);
  if (r === undefined){
    if (merk.size > 60000) merk.clear();
    r = String(s || '').replace(/[.،؟!«»:؛]/g, '').trim()
    .replace(/ًا$/, '')
    .replace(/[ًٌٍَُِْ](ّ?)$/, '$1');
    merk.set(s, r);
  }
  return r;
}

/* Kandidaten aus einer Form IM SATZ, von der wortgetreuesten zur kuehnsten.
   ⚠️ Ein Schadda direkt hinter dem ersten Buchstaben kann es im Arabischen
   nicht geben - ein Wort faengt nie mit einem verdoppelten Laut an. Es ist
   immer das assimilierte Lam des Artikels vor einem Sonnenbuchstaben
   (الطَّبِيبُ = اَل + طَبِيب). Deshalb darf es weg. */
function uebungKandidaten(wort){
  const merk = uebungKandidaten.m || (uebungKandidaten.m = new Map()), da = merk.get(wort);
  if (da) return da.slice();
  const roh = uebungOhneEndung(wort);
  const k = [roh];
  k.push(roh.replace(/^أ[َ]?(?=[هأ])/, ''));           // Fragepartikel أَهَذَا
  const ohneUF = roh.replace(/^[وف][َُِ]?/, '');
  if (ohneUF !== roh) k.push(ohneUF);
  [roh, ohneUF].forEach(basis=>{
    const ohneAl = basis.replace(/^[اأ][َِ]?ل[ْ]?/, '');
    if (ohneAl !== basis){
      k.push(ohneAl);
      k.push(ohneAl.replace(/^(.[ًٌٍَُِْ]?)ّ/, '$1'));
    }
  });
  const alle = [...new Set(k.filter(Boolean))];
  if (merk.size > 30000) merk.clear();
  merk.set(wort, alle);
  return alle.slice();
}

let UEBUNG_LEX = null;
function uebungLexikon(){
  if (UEBUNG_LEX) return UEBUNG_LEX;
  UEBUNG_LEX = new Map();
  const eintragen = (form, w)=>{
    if (!form) return;
    String(form).split(/\s*[|/]\s*/).filter(Boolean).forEach(einzel=>{
      const k = uebungOhneEndung(einzel);
      if (k && !UEBUNG_LEX.has(k)) UEBUNG_LEX.set(k, w);
    });
  };
  /* ⛔ 13.11.2026: MEHRZAHLKARTEN (id „…#pl") KOMMEN NICHT HINEIN. Ihr `ar` ist die Mehrzahl, und
     weil `ar` zuerst eingetragen wird, verdeckten sie die Einzahlkarte: 213 Formen zeigten auf eine
     Karte ohne sg/pl/femSg/gender. Alle sieben Leser (Geschlecht, Einzahl klar, Verb danach,
     Übungen 11, 12, 16, 18) erwarten die Einzahlkarte — Übung 18 hatte dadurch 0 Aufgaben.
     Die Form fehlt nicht: sie steht als `pl` auf der Einzahlkarte. Bewacht von
     test-mehrzahl-einsetzen.mjs (2p) und werkzeuge/pruefe-lexikon-einzahl.mjs. */
  /* Die Dualkarte (…#du, seit 20.11.2026) genauso: ihr `ar` ist der Dual, nicht die Einzahl. */
  const zaehlt = w => !(w && (w.istDual || w.istGegenwart || (typeof istPluralKarte === 'function' && uebMzKern(() => istPluralKarte(String(w.id)), false))));
  const quelle = VOCAB_DATA.filter(zaehlt);
  /* `ar` in einem eigenen Durchgang zuerst: ein Wort, das selbst Vokabel ist,
     schlaegt die femSg-Angabe einer anderen Vokabel. */
  quelle.forEach(w=>eintragen(w.ar, w));
  quelle.forEach(w=>{ eintragen(w.sg, w); eintragen(w.femSg, w); eintragen(w.pl, w); });
  return UEBUNG_LEX;
}
function uebungVokabel(wort){
  const lex = uebungLexikon();
  for (const k of uebungKandidaten(wort)) if (lex.has(k)) return lex.get(k);
  return null;
}

/* ---------- Wortart, korrigiert nach Elias' Unterricht ----------
   ⚠️ NICHT das `type`-Feld des Abzugs nehmen. arabicroots fuehrt تَحْتَ und
   هُنَا als `particle`; Elias' Unterricht nennt sie ausdruecklich Nomen
   (`wortarten-01`, Folge 08 ca. 24:41: "Deshalb zaehlen im Arabischen auch
   Adjektive, Adverbien, Ortsangaben und die Hinweiswoerter … als Nomen").
   Die Ansicht folgt dem Unterricht, der Abzug bleibt unangetastet - dieselbe
   Entscheidung wie bei den Wortfeldern, siehe wortfelder-data.js.

   نَعَمْ und لَا behandelt der Unterricht nicht. Sie bleiben حَرْف, weil
   nichts anderes belegbar waere. */
const UEBUNG_ZARF_ALS_ISM = ['تحت','هنا','هناك','الآن','امام','أمام','خلف','فوق','بين','عند','بعد','قبل',
  /* 24.12.2026, Befund beim Gegenlesen: auch diese Ortsangaben, die Relativwörter, kilā und die Fragewörter sind Nomen (nur hal und a- sind Partikeln). */
  'حول','مع','وراء','أثناء','خلال','دون','لدى','تجاه','الذي','التي','الذين','كلا','كلتا','كم','أين','متى','كيف','ماذا','أنى','أي','أية'];
const UEBUNG_WORTART_OFFEN = ['ما','لماذا','لمن','إذا','مهما','لما','حتى'];   /* je nach Satz Nomen oder Partikel, oder aus zweien zusammengesetzt: nicht fragen */
/* Bei diesen Wörtern nennt das Wörterbuch beide Geschlechter (en.wiktionary): zwei richtige Antworten, also keine Aufgabe. */
const UEBUNG_BEIDE_GESCHLECHTER = ['طريق','سوق','سكين','لسان','عنق','سبيل','حال','إصبع','روح',
  /* 24.12.2026: Palmen stehen im Quran in beiden Geschlechtern (54:20 und 69:7); Waffe, Spinne, Arm, Eimer, Rüstung nach den Wörterbüchern ebenso. */
  'نخل','سلاح','عنكبوت','ذراع','دلو','درع'];
const uebungBeideGeschlechter = w => { const v = uebungVokabel(w); return !!v && v.type === 'noun' && UEBUNG_BEIDE_GESCHLECHTER.includes(uebungNackt(String(v.ar).split(/[|/]/)[0].trim())); };
function uebungWortart(wort){
  const blank = String(wort||'').replace(/[ً-ْٰـ]/g,'').replace(/[.،؟!«»:؛]/g,'').replace(/^[وف]/,'');
  if (/^مَن/.test(String(wort || '').normalize('NFC').replace(/^[وف]َ/, '')) && blank === 'من') return 'اِسْم';   /* man „wer“; min „von“ bleibt Partikel */
  if (UEBUNG_ZARF_ALS_ISM.includes(blank)) return 'اِسْم';
  if (UEBUNG_WORTART_OFFEN.includes(blank)) return null;
  /* ⛔ PERSONALPRONOMEN FRAGT DIESE ÜBUNG NICHT AB (25.09.2026). Die Karte هُوَ
     (gram-pron-huwa) trägt type 'particle' — als Lösung stand deshalb „حَرْف",
     gemessen in 44 von 1.250 Aufgaben seines Satzvorrats. Übung 1 nennt
     dasselbe هُوَ aber مُبْتَدَأ, und ein حَرْف kann nie مُبْتَدَأ sein. Sein
     Unterricht (wortarten-01) nennt die Hinweiswörter ausdrücklich Nomen, zu
     den Personalpronomen sagt er nichts — also keine Aussage statt einer
     falschen. */
  if (typeof PERSONALPRONOMEN !== 'undefined' && istInListe(wort, PERSONALPRONOMEN)) return null;
  const t = (typeof wortart === 'function') ? wortart(wort) : null;
  if (!t) return null;
  /* ⛔ DIE HINWEISWÖRTER SIND اِسْم (25.09.2026). Genau sie nennt wortarten-01
     ausdrücklich („… und die Hinweiswörter – اِسْمُ الإِشارَةِ … – als Nomen"),
     ihre Karten (50160–50163, Madina 1 Kap. 24) tragen aber type 'particle'.
     Im eigenen Tab gesehen: „هَذَا → حَرْف". Nur die Lösung wird berichtigt —
     gefragt wird wie bisher nur, wo das Lexikon das Wort kennt. */
  if (typeof HINWEISWOERTER !== 'undefined' && istInListe(wort, HINWEISWOERTER)) return 'اِسْم';
  if (typeof DUAL_HINWEIS !== 'undefined' && istInListe(wort, DUAL_HINWEIS)) return 'اِسْم';   /* „diese beiden“ genauso (20.12.2026) */
  if (t === 'verb') return 'فِعْل';
  if (t === 'particle' || t === 'grammar') return 'حَرْف';
  return 'اِسْم';
}

/* Wort ohne Zeichen und ohne Artikel — fuer die Frage „endet es auf ة?".
   Nicht `wortKern`: der wird zum VERGLEICHEN gebraucht und darf hier nicht
   die Endung mitnehmen. */
const uebungNackt = s => String(s||'')
  .replace(/[.،؟!«»:؛]+$/,'').replace(/[ً-ْٰـ]/g,'').replace(/^(?:وَ?|فَ?)?(?:ال|أل)/,'');

/* ⛔⛔ DER NAME DER RICHTIGEN ANTWORT DARF DAS GEFRAGTE WORT NICHT NENNEN.

   Elias am 06.09.2026 zu Uebung 10 an تِلْكَ, wo „تِلْكَ (jene)" zur Wahl
   stand: „man kann hier die antwort direkt schon sehen. entweder sind die
   antwortmoeglickeiten schlecht gewaehlt oder diese spezifische regel bzw
   frageform ist nicht gut umgesetzt und man muesste aendern oder raus nehmen
   aber so ist ja keine uebung."

   Er hat recht, und der Hinweis unter der Frage behauptete sogar das
   Gegenteil: „es reicht nicht, den Namen zu erkennen." Gemessen ueber alle
   387 Aufgaben: bei 85 traegt der Name der richtigen Regel das hervorgehobene
   Wort, und bei 70 davon traegt es KEIN Ablenker — die Aufgabe ist durch
   blosses Abgleichen loesbar, ohne die Regel zu kennen.

   ⛔ Bessere Ablenker koennen das nicht heilen: fuer 37 der 85 nennt im
   ganzen Bestand ueberhaupt keine zweite Regel dieses Wort, fuer 27 genau
   eine. Nur ein einziger Fall haette zwei. Deshalb wird die Aufgabe nicht
   gebaut, statt sie mit einer Notloesung zu retten.
   [[prueffrage_muss_scheitern_koennen]] */
const uebungOhneZeichen = s => String(s || '')
  .replace(/[ً-ْٰـ]/g, '').replace(/[.،؟!«»:؛]/g, '').trim();

/* `mindestStamm` (27.10.2026): uebungMitWahr() fragt mit 2, damit auch maʿaki
   seinen Stamm maʿa zeigt. Dort schliesst ein Treffer nur AUS — zu viel
   Treffen kostet eine falsche Antwort, nie eine richtige. Hier, beim Verrat,
   bleibt es bei 3 (Begruendung unten). */
function uebungHervorWorte(z, von, bis, mindestStamm){
  const out = [];
  for (let i = von; i <= bis && i < z.length; i++){
    const roh = uebungOhneZeichen((z[i] || {}).wort);
    if (!roh) continue;
    out.push(roh);
    /* Mit UND ohne Artikel: im Satz steht الْفَتَاةُ, die Regel heisst فَتَاة. */
    const ohneAl = roh.replace(/^(?:و|ف)?(?:ال|أل)/, '');
    if (ohneAl !== roh && ohneAl.length >= 2) out.push(ohneAl);
    /* ⛔ UND OHNE PRONOMENSUFFIX (06.09.2026, nachgemessen).
       Die Wortpruefung verglich nur ganze Woerter. Im Satz steht aber
       عِنْدِي, und die Regel heisst „لِ oder عِنْدَ?" — für mich zwei
       verschiedene Zeichenketten, für einen Lesenden dasselbe Wort. Genau
       ein Fall im Bestand, aber es ist derselbe Verrat, den Elias gemeldet
       hat. Der Stamm muss drei Zeichen behalten, sonst trifft er alles. */
    for (const suf of ['كما','كم','كن','هما','هم','هن','ها','نا','ي','ك','ه']){
      if (!ohneAl.endsWith(suf)) continue;
      const stamm = ohneAl.slice(0, -suf.length);
      if (stamm.length >= (mindestStamm || 3)) out.push(stamm);
      break;
    }
  }
  return out.filter(w => w.length >= 2);
}

function uebungNameNennt(rule, worte){
  const roh = rule && (rule.name || rule.text), merk = uebungNameNennt.m || (uebungNameNennt.m = new Map());
  let n = merk.get(roh);
  if (n === undefined) merk.set(roh, n = uebungOhneZeichen(roh));   /* der Name jeder Regel einmal umgerechnet */
  return !!n && worte.some(w => n.includes(w));
}

/* ⛔⛔ WORAN richtet sich die Form? — und die ehrliche Antwort „an nichts".

   Elias am 06.09.2026, nachdem die Genus-Uebung سَهْلَةٌ als maennlich
   gewertet hatte: „du sollst ja nicht nur dieses eine einzige wort verbessern
   sondern der fehler soll nicht mehr da sein."

   Beim Nachmessen ueber alle Aufgaben kam derselbe Fehler ein zweites Mal
   heraus, in Uebung 13: bei „هَذِهِ سَيَّارَةُ الْمُدِيرِ" stand als Begruendung
   „Es richtet sich nach سَيَّارَةُ." — das tut es nicht. الْمُدِيرِ ist
   مُضَاف إِلَيْه und traegt sein Geschlecht selbst; der Direktor kann eine
   Direktorin sein, ohne dass am Satz irgendetwas falsch waere. Wer der
   angegebenen Begruendung folgt, waehlt مُدِيرَةٌ und bekommt „falsch".

   Deshalb gibt diese Funktion `null` zurueck, wenn es KEIN Bezugswort gibt.
   Wer sie benutzt, baut die Aufgabe dann gar nicht erst. Gemessen am
   06.09.2026: 31 der 199 Aufgaben von Uebung 13 waren so nicht loesbar
   (16 مُبْتَدَأ am Satzanfang, 11 مُضَاف إِلَيْه, 3 nach حَرْف جَرّ, 1 فَاعِل).
   [[form_sagt_nicht_welche_beziehung]] */
/* Ist DIESE Wortform im Satz weiblich? — dieselbe Frage, die Uebung 11 stellt,
   hier als eigener Baustein, damit die Antwort an beiden Stellen gleich
   ausfaellt. [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
function uebungIstWeiblichImSatz(wort){
  const form = String(wort || '').replace(/[.،؟!«»:؛]+$/, '');
  /* Die Hinweiswoerter tragen ihr Geschlecht im Wort selbst und stehen in den
     Daten ohne `gender` — ohne diese vier Zeilen gilt ausgerechnet das
     haeufigste Bezugswort als „unbekannt". */
  const h = uebungNackt(form);
  if (h === 'هذه' || h === 'هٰذه' || h === 'تلك') return true;
  if (h === 'هذا' || h === 'هٰذا' || h === 'ذلك') return false;
  const v = uebungVokabel(form);
  if (!v) return null;
  const gleich = (a, b) => a && b && wortKern(a) === wortKern(b);
  if (gleich(form, v.femSg) || gleich(form, v.femPl)) return true;
  if (!gleich(form, v.ar) && !gleich(form, v.sg)
      && /ة$/.test(uebungNackt(form)) && !/ة$/.test(uebungNackt(v.ar))) return true;
  if (!v.gender) return null;
  return v.gender === 'feminine';
}

function uebungBezugswort(z, i, weiblich){
  const rolle = String((z[i] || {}).rolle || '');
  /* ⛔ Und das Gefundene wird GEGENGEPRUEFT, bevor es genannt wird.

     Bei „لِي أَخٌ وَاحِدٌ اسْمُهُ أُسَامَةُ، وَلِي أُخْتٌ وَاحِدَةٌ …" liest der
     Iʿrāb-Erklaerer alles ab dem zweiten Wort als خَبَر — die Suche nach dem
     مُبْتَدَأ landet deshalb ueber die Satzgrenze hinweg bei أَخٌ, obwohl
     وَاحِدَةٌ zu أُخْتٌ gehoert. Die erste Fassung schrieb dann „hier weiblich
     wegen أَخٌ", also die weibliche Form begruendet mit einem maennlichen
     Wort. Ein Bezug, der der eigenen Antwort widerspricht, wird verschwiegen,
     nicht behauptet. [[vergleichsfunktion_widerspricht_sich]] */
  /* ⚠️ „unbekannt" ist NICHT „widerspricht". Die erste Fassung warf beides in
     einen Topf und verwarf damit 164 richtige Bezuege — allen voran هَذَا,
     das haeufigste Bezugswort ueberhaupt. Verworfen wird nur, was dem eigenen
     Ergebnis nachweislich widerspricht. [[kennzeichen_mit_zwei_ursachen]] */
  const passt = w => {
    if (!w) return false;
    if (weiblich == null) return true;
    const f = uebungIstWeiblichImSatz(w);
    return f == null || f === weiblich;
  };
  /* نَعْت richtet sich nach dem Wort davor — ueber weitere نَعْت hinweg, denn
     „بَيْتٌ جَمِيلٌ وَنَظِيفٌ": نَظِيفٌ gehoert zu بَيْتٌ, nicht zu جَمِيلٌ. */
  if (/نَعْت/.test(rolle)){
    for (let k = i - 1; k >= 0; k--){
      if (!/نَعْت/.test(String((z[k]||{}).rolle||''))){
        const w = (z[k]||{}).rein || null;
        return passt(w) ? w : null;
      }
    }
    return null;
  }
  /* خَبَر richtet sich nach dem مُبْتَدَأ — und der wird BENANNT, nicht der
     linke Nachbar: bei „الطَّالِبُ الْجَدِيدُ جَالِسٌ" waere das sonst
     الْجَدِيدُ, also ein نَعْت statt des Satzgegenstands. */
  if (/خَبَر/.test(rolle)){
    for (let k = i - 1; k >= 0; k--){
      if (/مُبْتَدَأ/.test(String((z[k]||{}).rolle||''))){
        const w = (z[k]||{}).rein || null;
        return passt(w) ? w : null;
      }
    }
    return null;
  }
  return null;
}

/* ---------- Antwortvorraete ----------
   Einmal hier, damit dieselbe Frage in mehreren Modi gleich heisst. */
/* ⭐ FACHBEGRIFFE MIT ENDUNG (16.09.2026). Elias, gefragt „Sollen Fachbegriffe
   mit Endung stehen, also حَرْفُ جَرٍّ statt حَرْف جَرّ, so wie auf deiner
   Regelkarte?": „ja". Jede Form unten steht so in seinem eigenen Material
   (gezählt über vocab-data.js, grammar-data.js, regelsammlung-data.js,
   data/beispielsaetze.js, data/eselsbruecken.js und die Buchabzüge):
   مَرْفُوعٌ 8× · مَجْرُورٌ 22× · مَنْصُوبٌ 7× · مُبْتَدَأٌ 9× · خَبَرٌ 3× ·
   نَعْتٌ 7× · مُضَافٌ 10× · مُضَافٌ إِلَيْهِ 2× · حَرْفُ جَرٍّ 4× ·
   حُرُوفُ جَرٍّ 1× · اِسْمٌ 17× · فِعْلٌ 3× · حَرْفٌ 5×.
   ⛔ Ohne Beleg und deshalb NOCH OHNE Endung: مُذَكَّر (0×, arabdict nur
   مُذكَّر) — nicht selbst ergänzen. */
/* ⛔ AKKUSATIV ERST, WENN ER IHN GELERNT HAT (25.09.2026). Elias zu Übung 7:
   „natürlich akkusativ geht aktuell nicht weil ich es einfach noch nicht weiß
   aber sobald ich es weiß soll es natürlich auch hinzukommen". Schon früher:
   „die Regeln zum Akkusativ kenne ich auch nicht, unser Lehrer hatte es nur
   erwähnt" (grammar-data.js bei SATZ_THEMEN). Gemessen am 25.09.: in seiner
   Auswahl fragte keine Aufgabe nach dem Akkusativ — die Sperre hält das so,
   wenn Sätze mit Objekt dazukommen.
   ⭐ Von selbst frei: kommt der Akkusativ im Unterricht dran, bekommt seine
   Regel die Id `akkusativ-01` (Wartung, Schritt 1b.5) — dann fragen Übung 6 und
   7 ihn mit ab. Die Auswahl (مَنْصُوبٌ, Fatḥa, Fatḥatān) bleibt stehen. */
const UEB_AKKUSATIV_REGEL = 'akkusativ-01';
const uebAkkusativBekannt = () => typeof regelArt === 'function' && !!regelArt(UEB_AKKUSATIV_REGEL);
/* ⭐ DER ERSTE AKKUSATIV, DEN ER GELERNT HAT: NACH كَمْ (20.11.2026). Elias: „er hatte in der
   folge gesagt ‚wenn ein nomen unbestimmt mansub ist dann erhält es am ende ein alif', diese
   regel für akkusativ also mansub brauche ich und die soll auch im satzmodus irgendwie vor
   kommen". Sein Lehrer (Folge 33, 28:39): „Kam macht den Ism danach manṣūb". Deshalb fragen
   Übung 6 und 7 manṣūb jetzt AN DIESER STELLE ab (das Wort nach كَمْ und sein نَعْت), das Objekt
   (سَأَغْسِلُ الْمَلَابِسَ) bleibt gesperrt, bis akkusativ-01 kommt — gemessen: ganz offen kämen
   11 Objekt-Aufgaben dazu, die er nicht gelernt hat. Die Rollentexte setzt js/irab.js. */
const UEB_KAM_REGEL = 'mansub-nach-kam-01';
const UEB_KAM_ROLLEN = ['nach كَمْ (Einzahl, manṣūb)', 'نَعْت (zum Wort nach كَمْ)'];
const uebNasbErlaubt = t => uebAkkusativBekannt()
  || (typeof regelArt === 'function' && !!regelArt(UEB_KAM_REGEL) && !!t && UEB_KAM_ROLLEN.includes(t.rolle));
/* Der Grund einer Endung — die Rolle ohne Klammerzusatz („نَعْت (zum …)" →
   „نَعْت"). uebungMischen() zieht damit innerhalb einer Antwort reihum. */
const uebGrund = t => String((t && t.rolle) || '').replace(/\s*\(.*$/, '').trim() || null;
const KASUS_WAHL = [
  { wert:'raf',  text:'مَرْفُوعٌ · Nominativ' },
  { wert:'jarr', text:'مَجْرُورٌ · Genitiv' },
  { wert:'nasb', text:'مَنْصُوبٌ · Akkusativ' }
];
/* Die sechs Endzeichen, die in den Daten wirklich vorkommen (an vocab-data.js
   ausgezaehlt). Bewusst MIT Tanwin-Unterscheidung: genau daran korrigiert der
   Lehrer am haeufigsten - أَمامَ الطّالِبِ, nicht ṭālibu. */
/* ⭐ Die Tanwīn-Namen auf „-tayn" (25.09.2026). Elias: „bei den antworten mit
   tanweed sollte so dummatayn, kasratayn, fathatayn stehen und nicht tan".
   Geändert ist nur der ANGEZEIGTE Text; `wert` bleibt der Name aus endung()
   in js/irab.js — daran hängen Lösung und Vergleich. */
const HARAKA_WAHL = [
  { wert:'Damma',    text:'ـُ  Ḍamma' },
  { wert:'Dammatan', text:'ـٌ  Ḍammatayn' },
  { wert:'Kasra',    text:'ـِ  Kasra' },
  { wert:'Kasratan', text:'ـٍ  Kasratayn' },
  { wert:'Fatha',    text:'ـَ  Fatḥa' },
  { wert:'Fathatan', text:'ـً  Fatḥatayn' }
];
/* Der angezeigte Name eines Endzeichens („Kasratan" → „Kasratayn") — für die
   Auflösung von Übung 7, die sonst den inneren Namen zeigte. */
const uebZeichenName = z => { const h = HARAKA_WAHL.find(x => x.wert === z); return h ? h.text.replace(/^\S+\s+/, '') : z; };

/* ---------- Die Tabelle ----------
   `baue(zeilen, satz)` gibt eine Liste von Aufgaben zurueck, jede:
     { frage, ziele:[Wortindex…] }                          bei tippen/mehrfach
     { frage, wortIdx, optionen:[{wert,text}], loesung }     bei wahl
   Zusaetzlich moeglich: `verdeckt:true` (Wort wird als Strich gezeigt, weil es
   selbst die Antwort waere) und `aufloesung` (ein Satz nach der Antwort).
   Eine leere Liste ist erlaubt und heisst: dieser Satz taugt dafuer nicht. */
/* ⚠️ Jeder Reiter traegt den arabischen Fachbegriff UND eine deutsche
   Bezeichnung. Elias am 30.07.2026: "im satzmodus bei den uebungen die ich
   selbst beantworten kann da sind die kategorien nur auf arabisch betitelt. es
   sollte arabisch und die deutsche uebersetzung dazu sein."
   Der deutsche Teil ist absichtlich KURZ - die Leiste rollt waagerecht, und ein
   langer Zusatz macht aus zwei sichtbaren Reitern einen. Er benennt die Sache,
   er erklaert sie nicht; die Erklaerung steht im Hinweis unter der Aufgabe.

   Und alle arabischen Begriffe hier sind voll vokalisiert - seine stehende
   Vorgabe. مَجْرُور, مُضَاف, مَرْفُوع und مَنْصُوب standen vorher ohne die
   Damma auf dem dritten Buchstaben da. */
/* ⭐⭐ EINE STELLE FUER „es kann mehrere geben" (14.09.2026)

   Vier der dreizehn Modi bauten je Fundstelle eine eigene Aufgabe mit genau
   einem Ziel. Steht dieselbe Rolle zweimal im Satz, war die zweite Fundstelle
   eine zweite Aufgabe — und in jeder galt nur ein Wort, obwohl beide richtig
   sind. Elias hat das an „مَنْ مِنَ الصِّينِ؟ عَمَّارٌ مِنَ الصِّينِ."
   gemeldet: „hier sind aber beide antworten richtig".

   ⛔ Diese Funktion ist der Grund, warum es nicht wieder passiert: wer eine
   neue Tipp-Uebung baut, sammelt seine Treffer und gibt sie HIER ab, statt
   selbst `ziele:[i]` zu schreiben. `test-eindeutige-ziele.mjs` prueft das.
   [[wirkung_an_der_quelle_stilllegen]]

   ⛔⛔ SEIT DEM 16.09.2026 VERRÄT DIE FRAGE DIE ANZAHL NICHT MEHR.
   Hier stand: „`viele(n)` … muss die Zahl nennen, sonst raet man, wie viele
   noch fehlen" — und ein Treffer blieb ein Sofort-Antippen mit „Tippe DEN …".
   Genau das machte die Aufgaben per Ausschluss lösbar. Elias an dem Abend,
   zu „Tippe den مُضَاف an" auf عَمَّةُ الْوَلَدِ فِي الْبَيْتِ.:
   „hier sollte es auch ein etwas längerer satz sein mit mehr mudaf bzw etwas
   einfach schwieriger damit man so super leicht es einfach per ausschluss
   prinzip machen kann" — und zu „Alle مَجْرُور" („es ist genau eines"):
   „außerdem muss man das auch schwerer machen".
   Wer weiß, dass es genau eines ist, streicht die anderen und ist fertig.

   Deshalb ist jede Tipp-Aufgabe jetzt `mehrfach`: alle antippen, die man für
   richtig hält, dann „Prüfen" — auch bei nur einem Treffer. Die Frage sagt
   „alle", damit klar ist, dass es mehrere sein KÖNNEN (sein Wunsch vom
   14.09.: „das es mehrere gibt und das man mehrere antippen soll"), aber
   nie, wie viele. test-satzmodus-schwerer.mjs bewacht das. */
function uebungSammel(treffer, frage){
  if (!treffer || !treffer.length) return null;
  return { frage, ziele: treffer, art: 'mehrfach' };
}

/* Eine Orts- oder Zeitangabe (ظَرْف) mit einem Wort im Genitiv dahinter:
   أَمَامَ الْمَسْجِدِ, عِنْدَ الْبَابِ. Die Analyse (js/irab.js, Zweig istZarf,
   Liste ZURUF) nennt das erste „ظَرْف (Ortsangabe)" und das zweite
   „nach حَرْف جَرّ / ظَرْف". Mit angehängtem Pronomen (عِنْدِي) steht dahinter
   kein Genitiv — dann gilt es nicht. Wofür: siehe Übung `idafa`. */
/* Ein Nomen mit angehängtem „mein, dein, sein …“, kein Verb und kein Verhältniswort. */
function uebungBesitzEndung(t){
  if (!t || typeof hatSuffix !== 'function' || /فِعْل|لَيْسَ/.test(String(t.rolle || '')) || !hatSuffix(t.wort)) return false;
  const nackt = uebungOhneZeichen(t.wort), v = uebungVokabel(t.wort);
  if (UEB_ENDUNG_PRAEP.some(p => nackt.startsWith(p) && /^(ي|كم?|كن|ه[امن]?|نا)$/.test(nackt.slice(p.length)))) return false;
  return !(v && [v.ar, v.sg, v.pl, v.femSg].some(f => f && uebungOhneZeichen(f) === nackt));
}
function uebungZarfMitGenitiv(z, i){
  const t = z && z[i], n = z && z[i + 1];
  return !!(t && n && String(t.rolle || '').startsWith('ظَرْف')
    && String(n.rolle || '').startsWith('nach حَرْف جَرّ / ظَرْف'));
}

/* ⭐⭐ WARUM STEHT DAS WORT IM GENITIV? — für Übung 4 und 5 (25.09.2026).
   Elias mit Bild von Übung 5 (الْكِتَابُ عِنْدَ الْمُدَرِّسِ., ein einziges
   Wort im Genitiv): „ich hatte dir bereits gesagt das bei genitiv das zu
   leicht ist. es sollen mehrere sein im genitiv aus unterschiedlichsten
   gründen. lasse auch bei den genitiv präpositionen immer durchrutieren sodass
   ich jede mal sehe und auch die gründe warum es im gentiv ist. du musst das
   etwas schwerer machen". (Zuerst gesagt am 16.09.: „außerdem muss man das
   auch schwerer machen" — damals nahm ich nur die Anzahl aus der Frage.)
   Die vier Gründe sind die aus dem Hinweis von Übung 5: nach حَرْفُ جَرٍّ,
   nach ظَرْفٌ, als مُضَافٌ إِلَيْهِ, als نَعْتٌ zu einem Wort im Genitiv.
   `ausloeser` = die Präposition bzw. der ظَرْف davor (daran läuft das Reihum
   in uebungMischen), `text` = die Begründung, die nach der Antwort dasteht. */
const UEB_PRAEP_KERNE = ['في', 'من', 'على', 'إلى', 'الى', 'عن'];
function uebPraepKern(wort){
  const k = String(wort || '').replace(UEB_ZEICHEN, '').replace(/[.،؟?!«»:؛"„“”]/g, '').trim();
  const ohne = k.slice(1);
  const bekannt = x => UEB_PRAEP_KERNE.includes(x) || (typeof ZURUF !== 'undefined' && ZURUF.includes(x));
  return (/^[وف]/.test(k) && !bekannt(k) && bekannt(ohne)) ? ohne : k;
}
function uebGenitivGruende(z){
  const raus = [];
  z.forEach((t, i) => {
    if (!t || t.erwartet !== 'jarr') return;
    const r = String(t.rolle || ''), v = z[i - 1];
    if (r.startsWith('nach حَرْف جَرّ / ظَرْف') && v){
      const zarf = String(v.rolle || '').startsWith('ظَرْف');
      raus.push({ i, grund: zarf ? 'zarf' : 'praep', ausloeser: uebPraepKern(v.wort),
        text: `${t.rein} — nach ${zarf ? 'ظَرْفٌ' : 'حَرْفُ جَرٍّ'} ${v.rein}` });
    } else if (r.startsWith('nach angeschriebenem')){
      const p = (String(t.rein || t.wort).replace(/^[وف]َ?/, '').match(/^[بلك][َِ]?/) || [''])[0];
      raus.push({ i, grund: 'praep', ausloeser: p.charAt(0) + 'ـ', text: `${t.rein} — nach حَرْفُ جَرٍّ ${p}ـ` });
    } else if (r.startsWith('مُضَاف إِلَيْه')){
      let j = i - 1;
      while (j >= 0 && !String(z[j].rolle || '').includes('(مُضَاف)')) j--;
      raus.push({ i, grund: 'idafa', ausloeser: null, text: `${t.rein} — مُضَافٌ إِلَيْهِ${j >= 0 ? ' zu ' + z[j].rein : ''}` });
    } else if (r.startsWith('نَعْت')){
      let j = i - 1;
      while (j >= 0 && z[j].erwartet !== 'jarr') j--;
      raus.push({ i, grund: 'nat', ausloeser: null, text: `${t.rein} — نَعْتٌ${j >= 0 ? ' zu ' + z[j].rein : ''}` });
    } else raus.push({ i, grund: 'sonst', ausloeser: null, text: `${t.rein} — ${r}` });
  });
  return raus;
}

/* ⭐⭐ `hinweisVerraet` — PFLICHTFELD bei jeder Übung mit `hinweis` (22.09.2026).

   Elias: „Satzmodus-Hinweise: nur die verräterischen erst nach dem Versuch
   zeigen." Er hatte am 07.09.2026 schon Ja gesagt, dass Hinweise erst nach dem
   Versuch kommen sollen; offen war nur, ob bei ALLEN oder nur dort, wo der
   Hinweis die Antwort schon verrät. Die Antwort ist: **nur dort**.

   true  = der Hinweis nennt die Lösung oder eine Antwortoption. Er bleibt
           verborgen, bis beantwortet ist, und erscheint mit richtig/falsch.
           Klarster Fall ist Übung 10: der Hinweis zählt يَدٌ, عَيْنٌ, أُذُنٌ,
           رِجْلٌ und بِنْتٌ auf — das sind die Wörter, nach denen gefragt wird.
   false = der Hinweis ordnet nur ein und nimmt nichts vorweg. Er steht sofort
           da, so wie bisher.

   ⛔ KEIN VORGABEWERT, und das ist der ganze Zweck. Wer eine neue Übung mit
   Hinweis anlegt und das Feld vergisst, wird von `werkzeuge/pruefe-hinweise.mjs`
   rot gemeldet — statt still auf „verrät nichts" zu rutschen, was der bequeme
   und falsche Fall wäre. Elias ausdrücklich: „je Übung ein Pflichtfeld
   hinweisVerraet, kein Vorgabewert." [[vorgabewert_sieht_aus_wie_befund]]

   ⚠️ Übung 6 (kasus) hat gar keinen Hinweis und deshalb auch kein Feld.
   Übung 7 (haraka) trägt `aufgabe` statt `hinweis`: ihr Text IST die
   Aufgabenstellung („Das Wort steht ohne sein Endzeichen"), kein Hinweis —
   er bleibt immer sichtbar. */
/* ⭐⭐ EIN WORT AUS SEINER GRUPPE EINSETZEN (24.09.2026) — Übung 11
   (Hinweiswort), 14 (Fragewort) und 15 (Pronomen) bauen hierauf.

   Elias zu Übung 11: „die 11te übung bei satzmodus hat bisher nur hadha und
   hadhihi aber eigentlich könnte man das mit all diesen hinweiswörtern
   erweitern sodass ich nicht nur zwei übe. natürlich müssen die sätze
   dementsprechend angepasst werden." Um 22:49 zu den Fragewörtern und um
   22:55 zu den Pronomen, beide Male: „zur auswahl halt alle die ich habe und
   natürlich soll auch das immer aktuell bleiben also wenn ich neue lerne dann
   die auch impimentieren sobald sie da sind".

   ⭐ Deshalb steht hier KEINE Liste, die jemand nachpflegen müsste. Die Gruppe
   wird bei jedem Aufbau gelesen, aus zwei Quellen:
   1. seiner Regelkarte (FOLGE19_KARTEN in regelsammlung-data.js — die
      Musterlösung seines Lehrers), vokalisiert, wie er sie gelernt hat;
   2. seinen Karteikarten, die er schon abgefragt wird (istBekannt), wenn ihre
      Bedeutung zur Gruppe passt. Ein neues Fragewort aus einem neuen Kapitel
      steht damit ab dem Tag zur Wahl, an dem es bei ihm freigeschaltet ist.
   Bewacht von werkzeuge/pruefe-satzmodus-aktuell.mjs. */
const UEB_ZEICHEN = /[ً-ْٰـ]/g;
let UEB_WORTGRUPPEN = {};   // je Aufbau neu (uebungenAufbauen); ⛔ UEB_GRUPPEN ist der Wähler weiter unten
function uebSkelett(s){
  return String(s || '').replace(UEB_ZEICHEN, '').replace(/[.،؟?!«»:؛"„“”]/g, '')
    .replace(/[أإآٱ]/g, 'ا').trim();
}
/* Die Vokalzeichen je Grundbuchstabe. Ohne sie sehen أَنْتَ („du", m.) und
   أَنْتِ („du", f.) gleich aus — und مَنْ („wer?") wie مِنْ („von"). */
function uebZeichenJeBuchstabe(s){
  const out = [];
  for (const ch of String(s || '').normalize('NFC')){
    if (/[ً-ْٰ]/.test(ch)){ if (out.length) out[out.length - 1].z += ch; }
    else if (ch === 'ـ' || /[.،؟?!«»:؛\s"„“”]/.test(ch)) continue;
    else out.push({ b: ch, z: '' });
  }
  return out;
}
/* Passen die Zeichen des Wortes im Satz zur Form auf der Karte? Verglichen
   wird nur, wo BEIDE ein Zeichen tragen — der Satz ist oft sparsamer
   vokalisiert als die Karte (هذانِ gegen هَذَانِ). Schadda und Dolch-Alif
   entscheiden nichts; am letzten Buchstaben zählt ein Sukūn nicht, denn vor
   einem Artikel wird er zum Hilfsvokal (هُمْ → هُمُ الْ…).
   Rückgabe: Zahl der bestätigten Stellen, oder -1 bei Widerspruch. */
/* ⭐ kasusFrei (25.09.2026): trägt die Form auf seiner Karte am Ende Tanwīn,
   ist sie ein deklinierbares Nomen in der Nennform (أَيٌّ „welcher?"), und ihr
   letzter Vokal ist die Kasusendung — die richtet sich nach dem Satz: أَيُّ
   كِتَابٍ, فِي أَيِّ دَوْرٍ. Ohne diese Ausnahme traf die Karte nie ein Wort im
   Satz, und „welcher?" blieb in Übung 13 für immer „ohne Satz". Nur uebTreffer
   (Übungen 11, 13, 14) fragt so; die Endungen-Übung vergleicht streng weiter. */
function uebVertraeglich(wort, form, kasusFrei){
  const a = uebZeichenJeBuchstabe(wort), b = uebZeichenJeBuchstabe(form);
  if (a.length !== b.length) return -1;
  let bestaetigt = 0;
  for (let i = 0; i < a.length; i++){
    let va = a[i].z.replace(/[ّٰ]/g, ''), vb = b[i].z.replace(/[ّٰ]/g, '');
    if (i === a.length - 1 && (va === 'ْ' || vb === 'ْ')) continue;
    if (kasusFrei && i === a.length - 1 && /[ًٌٍ]/.test(vb)) continue;
    if (!va || !vb) continue;
    if (va !== vb) return -1;
    bestaetigt++;
  }
  return bestaetigt;
}
/* Was vor dem zweiten Grundbuchstaben steht: das وَ in وَهُوَ, das فَ in
   فَهِيَ, die Frage-Hamza in أَهَذَا — so, wie es im Satz steht. */
function uebVorsatz(wort){
  const s = String(wort || '');
  let n = 0;
  for (let i = 0; i < s.length; i++){
    if (!/[ً-ْٰـ]/.test(s[i])){ n++; if (n === 2) return s.slice(0, i); }
  }
  return '';
}
/* Welches Glied der Gruppe steht hier? `null`, wenn keins — oder wenn es
   nicht eindeutig ist (ein Wort ohne entscheidendes Vokalzeichen wird nicht
   gefragt, sonst wäre die Lösung geraten). */
function uebTreffer(wort, glieder){
  const sk = uebSkelett(wort);
  const versuche = [{ vorsatz: '', rest: wort, sk }];
  if (sk.length > 2 && /^[وفا]/.test(sk)){
    const v = uebVorsatz(wort);
    versuche.push({ vorsatz: v, rest: String(wort || '').slice(v.length), sk: sk.slice(1) });
  }
  for (const v of versuche){
    const kand = glieder.filter(g => g.skelett === v.sk);
    if (!kand.length) continue;
    const passt = kand.filter(g => uebVertraeglich(v.rest, g.form, true) >= 1);
    return passt.length === 1 ? { glied: passt[0], vorsatz: v.vorsatz } : null;
  }
  return null;
}
/* Die Glieder seiner Regelkarte: „هَذَا – dieser, m. Singular" → Form + Deutsch. */
function uebKartenGlieder(kartenId){
  const karten = (typeof FOLGE19_KARTEN !== 'undefined' && Array.isArray(FOLGE19_KARTEN)) ? FOLGE19_KARTEN : [];
  const k = karten.find(x => x && x.id === kartenId);
  const out = [];
  if (!k || !Array.isArray(k.gruppen)) return out;
  for (const g of k.gruppen) for (const m of (g.merkmale || [])){
    const teile = String(m).split(' – ');
    if (teile.length < 2) continue;
    let form = teile[0].trim(), de = teile.slice(1).join(' – ').trim();
    if (/\s/.test(form)){
      /* Ein ganzer Beispielsatz — so steht هَلْ auf der Fragewort-Karte. Dann
         zählt sein erstes Wort, wenn es kurz ist; أَأَنْتَ (die Frage-Hamza am
         Pronomen) ist kein eigenes Wort und fällt so heraus. Zwei Wörter wie
         مِنْ أَيْنَ ohne Fragezeichen am Ende ebenso. */
      if (!/[؟?]$/.test(form)) continue;
      const erstes = form.split(/\s+/)[0];
      if (uebSkelett(erstes).length > 2) continue;
      form = erstes; de = g.name;
    }
    out.push({ form, skelett: uebSkelett(form), de, gruppe: g.name });
  }
  return out;
}
/* ⛔⛔ NUR KARTEN, DIE ER SCHON GESEHEN HAT (20.10.2026).
   Elias, mit einem Bild der Hörfrage „schmerzhaft": „die vokabel hab ich noch nie gesehen. du
   sollst sichergehen, dass ich wirklich nur die vokabeln dran genommen werden auch an plurals die
   ich bereits kenne oder zumindest mal gesehen habe. beim hören sind einige diesbezüglich falsch".
   Auf meinen Bericht („Bei der Mehrzahl-Übung stammen 56 von 193 Karten von Wörtern, die du noch
   nie gesehen hast, zum Beispiel „Kollege" und „Ehefrau".") dann: „fix das".
   istBekannt() heißt nur „liegt in seiner Auswahl"; gesehen hat er eine Karte erst, wenn er sie
   bewertet hat oder sie über Box 1 steht — schonGesehen() in js/kern.js, dieselbe Grenze wie im
   Hörmodus. Sie gilt in den Wortgruppen der Übungen 11, 13, 14 (uebGruppe), 15 (uebEndungGlieder),
   18 (uebMehrzahlKarten) und in Übung 16: überall dort, wo eine KARTE gefragt wird oder zur Wahl steht.
   MEINE Entscheidungen, nicht seine:
   · Die Glieder seiner Regelkarten aus Folge 19 (uebKartenGlieder) bleiben — das ist Stoff aus dem
     Unterricht, keine Vokabel der Kartei.
   · „Gesehen" heißt bei Übung 16 und 18 die Karte des WORTES (bis v701 stand die Mehrzahl auf ihrer
     Rückseite). Nur Wörter zu nehmen, deren Mehrzahlkarte er schon hatte, wäre die strengere Lesart —
     die ist eine Frage an ihn (To-Do Vokabeltrainer, „Wartet auf Elias").
   ⚠️ Über uebMzKern() wie die Aufrufe in Übung 18: Prüfstände, die js/kern.js nur zum Teil laden,
   haben schonGesehen() schon, PROGRESS aber noch nicht — dort gilt dann die alte Auswahl. Dass die
   Grenze in der App wirkt, misst test-gesehen-uebungen.mjs mit den echten Funktionen. */
function uebGesehen(w){
  return uebMzKern(() => typeof schonGesehen !== 'function' || schonGesehen(w), true);
}
function uebGruppe(kartenId, passtKarte){
  if (UEB_WORTGRUPPEN[kartenId]) return UEB_WORTGRUPPEN[kartenId];
  const glieder = uebKartenGlieder(kartenId);
  const bekannt = (typeof istBekannt === 'function') ? istBekannt : null;
  if (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA)) for (const w of VOCAB_DATA){
    if (!w || !w.ar || (bekannt && !bekannt(w)) || !uebGesehen(w) || !passtKarte(w)) continue;
    const form = String(w.ar).split('/')[0].trim();
    const sk = uebSkelett(form);
    if (!form || /\s|ـ/.test(form) || sk.length < 2) continue;
    if (glieder.some(g => g.skelett === sk && uebVertraeglich(form, g.form) >= 0)) continue;
    glieder.push({ form, skelett: sk, de: String(w.de || ''), gruppe: 'Karte' });
  }
  return (UEB_WORTGRUPPEN[kartenId] = glieder);
}
/* ⭐⭐ DAS KÜRZEL UNTER DER ANTWORT (05.10.2026, v651). Elias mit Bild der Übung 11
   (zehn Hinweiswörter zur Wahl, er hatte هَذِهِ vor „die Mädchen" getippt):
   „bei den antwortmöglichkeiten sollte auch geschlecht, person und singlular
   oder plural stehen so als abkürzung".

   Es steht in den drei Übungen, deren Antworten sich genau darin unterscheiden:
   11 (Hinweiswörter), 14 (Pronomen), 15 (Besitzendungen). Immer sichtbar, auch
   vor dem Antworten — was der Satz verlangt, muss er weiter selbst ablesen.

   ⛔ MEINE Entscheidungen, nicht seine:
   · Die Schreibweise: „3. P. m. Sg." (Person, Geschlecht, Zahl). Wo es kein
     Geschlecht gibt (ich, wir, die Zweizahl, die Mehrzahl der Hinweiswörter),
     steht keins. Die Zweizahl heißt „Dual" wie auf seiner Karte.
   · Nah und fern steht NICHT dabei — er hat drei Dinge genannt, und das sagt
     die deutsche Zeile („diese" / „jene" bleibt dort lesbar).
   · Fragewörter (13) und die übrigen Übungen bekommen nichts: dort gibt es
     weder Person noch Geschlecht noch Zahl zu unterscheiden.

   Die Tabelle ist eine geschlossene Liste — mehr Formen gibt es in diesen drei
   Gruppen nicht. Eine Form, die hier fehlt, bekommt KEIN Kürzel (lieber keins
   als ein falsches); test-antwort-kuerzel.mjs meldet sie im Sammellauf.
   Verglichen wird in NFC; weicht nur die Schreibung der Vokalzeichen ab, zählt
   die eine Form mit demselben Gerüst, die sich verträgt (uebVertraeglich). */
const UEB_KUERZEL = [
  ['هَذَا', 'm. Sg.'], ['هَذِهِ', 'f. Sg.'], ['هَذَانِ', 'm. Dual'], ['هَاتَانِ', 'f. Dual'], ['هَؤُلَاءِ', 'Pl.'],
  ['ذَلِكَ', 'm. Sg.'], ['تِلْكَ', 'f. Sg.'], ['ذَانِكَ', 'm. Dual'], ['تَانِكَ', 'f. Dual'], ['أُولَئِكَ', 'Pl.'],
  ['هُوَ', '3. P. m. Sg.'], ['هِيَ', '3. P. f. Sg.'], ['هُمَا', '3. P. Dual'], ['هُمْ', '3. P. m. Pl.'], ['هُنَّ', '3. P. f. Pl.'],
  ['أَنْتَ', '2. P. m. Sg.'], ['أَنْتِ', '2. P. f. Sg.'], ['أَنْتُمَا', '2. P. Dual'], ['أَنْتُمْ', '2. P. m. Pl.'], ['أَنْتُنَّ', '2. P. f. Pl.'],
  ['أَنَا', '1. P. Sg.'], ['نَحْنُ', '1. P. Pl.'],
  ['ـِي', '1. P. Sg.'], ['ـنَا', '1. P. Pl.'],
  ['ـكَ', '2. P. m. Sg.'], ['ـكِ', '2. P. f. Sg.'], ['ـكُمَا', '2. P. Dual'], ['ـكُمْ', '2. P. m. Pl.'], ['ـكُنَّ', '2. P. f. Pl.'],
  ['ـهُ', '3. P. m. Sg.'], ['ـهَا', '3. P. f. Sg.'], ['ـهُمَا', '3. P. Dual'], ['ـهُمْ', '3. P. m. Pl.'], ['ـهُنَّ', '3. P. f. Pl.']
].map(([f, k]) => ({ form: f.normalize('NFC'), endung: f.startsWith('ـ'), skelett: uebSkelett(f), kuerzel: k }));
function uebFormKuerzel(form){
  const f = String(form == null ? '' : form).normalize('NFC').trim();
  if (!f) return '';
  const genau = UEB_KUERZEL.find(e => e.form === f);
  if (genau) return genau.kuerzel;
  /* Eine Endung wird nie mit einem ganzen Wort verwechselt (ـهُمْ und هُمْ haben
     dasselbe Gerüst) — und umgekehrt. */
  const endung = f.startsWith('ـ'), sk = uebSkelett(f);
  const nah = UEB_KUERZEL.filter(e => e.endung === endung && e.skelett === sk && uebVertraeglich(f, e.form) >= 0);
  return nah.length === 1 ? nah[0].kuerzel : '';
}
/* Steht hier eindeutig die Einzahl? Nur dann dürfen Dual und Plural als
   Ablenker stehen — bei هَذِهِ كُتُبٌ (Sachplural) wäre هَؤُلَاءِ sonst eine Falle. */
function uebKlarEinzahl(t){
  if (!t || typeof uebungVokabel !== 'function') return false;
  const v = uebungVokabel(t.wort);
  if (!v) return false;
  const formen = uebungKandidaten(t.wort);
  const hat = f => !!f && formen.includes(uebungOhneEndung(f));
  return (hat(v.ar) || hat(v.sg) || hat(v.femSg)) && !(hat(v.pl) || hat(v.femPl));
}
/* ⭐ DAS VERB DANACH ZEIGT DIE PERSON (Übung 14, 25.09.2026). „du", „sie" und
   „ihr" fragte die Übung nur, wenn das Wort danach ein Nomen mit Geschlecht
   war — bei einem Verb sagte uebungIstWeiblichImSatz „weiß nicht". Dabei zeigt
   gerade die Vergangenheit Person, Geschlecht und Zahl eindeutig, und genau so
   stehen die Pronomen auf seinen Karten: أَنْتَ ذَهَبْتَ, أَنْتِ ذَهَبْتِ,
   أَنْتُمْ ذَهَبْتُمْ … (data/fachbegriffe.js, gram-pron-*: „Vergangenheit auf
   ـْتَ" usw.; verb-madi-endungen-01, Folge 18). Gemessen vorher: 7 der 12
   Pronomen seiner Karte „ohne Satz", obwohl die Beispielsätze dieser Karten sie
   enthalten. Die längste passende Endung gewinnt (ذَهَبْتُمَا endet auch auf
   ـَا wie ذَهَبَا). Nur Vergangenheit: تَذْهَبُ kann أَنْتَ oder هِيَ sein. */
const UEB_MADI_PRONOMEN = [
  ['هُوَ', 'َ'], ['هِيَ', 'َتْ'], ['هُمَا', 'َا'], ['هُمَا', 'َتَا'], ['هُمْ', 'ُوا'], ['هُنَّ', 'ْنَ'],
  ['أَنْتَ', 'ْتَ'], ['أَنْتِ', 'ْتِ'], ['أَنْتُمَا', 'ْتُمَا'], ['أَنْتُمْ', 'ْتُمْ'], ['أَنْتُنَّ', 'ْتُنَّ'],
  ['أَنَا', 'ْتُ'], ['نَحْنُ', 'ْنَا']
].map(([p, e]) => [p.normalize('NFC'), e.normalize('NFC')]);
function uebMadiPronomen(wort){
  if (typeof istMadiForm !== 'function') return null;
  const w = String(wort || '').normalize('NFC').replace(/[.،؟?!«»:؛]+$/, '');
  if (!istMadiForm(w)) return null;
  let best = null, gleichLang = false;
  for (const [p, e] of UEB_MADI_PRONOMEN){
    if (!w.endsWith(e)) continue;
    if (!best || e.length > best.e.length){ best = { p, e }; gleichLang = false; }
    else if (e.length === best.e.length && p !== best.p) gleichLang = true;
  }
  return best && !gleichLang ? best : null;
}
/* ⭐⭐ VERB EINSETZEN (Übung 17, 13.10.2026) — die feste Formenliste

   Elias am 12.10.2026: „ich brauche auch eine sätze übung fürs konjugieren,
   tüftle eine sehr gute übung dafür aus". Gezeigt habe ich ihm am selben Abend
   eine Aufgabe (der Satz mit Lücke, darunter vier Formen desselben Verbs) und
   drei Stufen; auf „Übung „Verb einsetzen" bauen wie oben gezeigt, zuerst nur
   Stufe 1, und sie dir zeigen" kam am 13.10.2026: „passt so arbeite weiter".
   Hier steht Stufe 1. Die Übung selbst steht in UEBUNGEN (verb-einsetzen).

   ⛔ KEINE SELBST KONJUGIERTE FORM. js/lernen.js nennt eine selbst gebildete
   Verbform erfundene Grammatik (Goal-Prompt E.1). Deshalb steht hier jede Form
   ausgeschrieben, und jede ist zweimal belegt:
   1. durch die Regel seines Lehrers (verb-madi-endungen-01, Folge 18,
      10:14–24:22): der Stamm bleibt, nur die Endung wechselt. Die dreizehn
      Formen von ذَهَبَ stehen dort wörtlich, wie er sie vorgesagt hat;
   2. durch die Konjugationstabelle des Verbs bei en.wiktionary.org (Form I,
      Zeile „past indicative (perfect)", Aktiv), gelesen am 13.10.2026. Die
      Reihenfolge der Zellen ist an ذَهَبَ gegen die Regel geeicht; danach
      stimmen alle 169 Formen der dreizehn Verben mit „Stamm + Endung" überein.
      Seitenstände: ذَهَبَ 92393079 · خَرَجَ 92020632 · كَتَبَ 92727926 · دَرَسَ 93363735 · رَجَعَ 92739327 · ضَرَبَ 92980630 · فَعَلَ 93470011 · أَكَلَ 92969028 · طَبَخَ 91536966 · نَصَرَ 93351470 · طَلَبَ 93353487 · سَجَدَ 88562583 · شَكَرَ 93008913.
   test-verb-einsetzen.mjs rechnet beides bei jedem Sammellauf nach (die
   Tabellen liegen als Abzug in werkzeuge/verbformen-belege.json).

   ⭐ DIE LISTE = DIE VERBEN SEINES LEHRERS, sonst keine. Folge 18: ذَهَبَ,
   خَرَجَ, كَتَبَ vorkonjugiert, دَرَسَ, رَجَعَ, ضَرَبَ, فَعَلَ als Hausaufgabe.
   Folge 26: أَكَلَ und طَبَخَ, dazu neu نَصَرَ, طَلَبَ, سَجَدَ, شَكَرَ. Alle
   dreizehn sind regelmäßig. Ein neues Verb kommt nur dazu, wenn eine Folge es
   bringt (sein Lehrer, Folge 26: eine Verbliste führen) — mit seinen dreizehn
   Formen und dem Beleg im Abzug. جَلَسَ steht in seinem Buch (Kapitel 13),
   aber nicht auf der Liste des Lehrers, und wird deshalb nicht gefragt.

   ⛔ MEINE Entscheidungen, nicht seine:
   · Die deutschen Namen der Personen folgen seinen Pronomen-Karteikarten
     („sie (ab drei, männlich)"); nur bei „sie beide" steht „zwei Männer" /
     „zwei Frauen" statt „zwei Personen", weil das Verb dort verschieden ist.
   · Die Viererfelder (UEB_VERB_FELDER): welche vier Formen zusammen zur Wahl
     stehen. Im Entwurf stand „die richtige, ihr Gegenstück im Geschlecht, zwei
     aus demselben Dreierpaket" — dann wäre die Lösung immer die eine Form,
     deren Gegenstück danebensteht, und er könnte sie ablesen, ohne die Endung
     zu kennen. Jedes Feld hier dient vier Lösungen, und jede Person steht in
     mindestens zwei Feldern. Das Feld seiner Beispielaufgabe ist das erste.
   · Unter den Knöpfen steht KEIN Kürzel („3. P. m. Pl."), anders als in
     Übung 11, 14 und 15: hier ist genau diese Zuordnung die Frage. */
const UEB_VERB_PERSONEN = [
  ['huwa',    'هُوَ',      'er',                         '3m'],
  ['huma-m',  'هُمَا',     'sie beide (zwei Männer)',    '3m'],
  ['hum',     'هُمْ',      'sie (ab drei, männlich)',    '3m'],
  ['hiya',    'هِيَ',      'sie (eine)',                 '3f'],
  ['huma-f',  'هُمَا',     'sie beide (zwei Frauen)',    '3f'],
  ['hunna',   'هُنَّ',     'sie (ab drei, weiblich)',    '3f'],
  ['anta',    'أَنْتَ',    'du (männlich)',              '2m'],
  ['antuma',  'أَنْتُمَا', 'ihr beide (zwei Personen)',  '2m'],
  ['antum',   'أَنْتُمْ',  'ihr (ab drei, männlich)',    '2m'],
  ['anti',    'أَنْتِ',    'du (weiblich)',              '2f'],
  ['antunna', 'أَنْتُنَّ', 'ihr (ab drei, weiblich)',    '2f'],
  ['ana',     'أَنَا',     'ich',                        '1'],
  ['nahnu',   'نَحْنُ',    'wir',                        '1']
].map(([id, pron, de, paket], i) => ({ id, pron: pron.normalize('NFC'), de, paket, i }));
/* Die Dreierpakete seines Lehrers, mit seinen Namen (verb-madi-endungen-01:
   „Gemerkt wird in Dreierpaketen, nicht als ich-du-er-sie"). أَنْتُمَا steht in
   beiden Paketen der 2. Person — die Form ist für Männer und Frauen dieselbe. */
const UEB_VERB_PAKETE = {
  '3m': { name: '3. Person männlich', glieder: ['huwa', 'huma-m', 'hum'] },
  '3f': { name: '3. Person weiblich', glieder: ['hiya', 'huma-f', 'hunna'] },
  '2m': { name: '2. Person männlich', glieder: ['anta', 'antuma', 'antum'] },
  '2f': { name: '2. Person weiblich', glieder: ['anti', 'antuma', 'antunna'] },
  '1':  { name: '1. Person', glieder: ['ana', 'nahnu'] }
};
/* Je Verb die dreizehn Formen in der Reihenfolge von UEB_VERB_PERSONEN. */
const UEB_VERBEN = [
  { de:'gehen', folge:'Folge 18, vorkonjugiert', formen:'ذَهَبَ ذَهَبَا ذَهَبُوا ذَهَبَتْ ذَهَبَتَا ذَهَبْنَ ذَهَبْتَ ذَهَبْتُمَا ذَهَبْتُمْ ذَهَبْتِ ذَهَبْتُنَّ ذَهَبْتُ ذَهَبْنَا' },
  { de:'hinausgehen', folge:'Folge 18, vorkonjugiert', formen:'خَرَجَ خَرَجَا خَرَجُوا خَرَجَتْ خَرَجَتَا خَرَجْنَ خَرَجْتَ خَرَجْتُمَا خَرَجْتُمْ خَرَجْتِ خَرَجْتُنَّ خَرَجْتُ خَرَجْنَا' },
  { de:'schreiben', folge:'Folge 18, vorkonjugiert', formen:'كَتَبَ كَتَبَا كَتَبُوا كَتَبَتْ كَتَبَتَا كَتَبْنَ كَتَبْتَ كَتَبْتُمَا كَتَبْتُمْ كَتَبْتِ كَتَبْتُنَّ كَتَبْتُ كَتَبْنَا' },
  { de:'lernen', folge:'Folge 18, Hausaufgabe', formen:'دَرَسَ دَرَسَا دَرَسُوا دَرَسَتْ دَرَسَتَا دَرَسْنَ دَرَسْتَ دَرَسْتُمَا دَرَسْتُمْ دَرَسْتِ دَرَسْتُنَّ دَرَسْتُ دَرَسْنَا' },
  { de:'zurückkehren', folge:'Folge 18, Hausaufgabe', formen:'رَجَعَ رَجَعَا رَجَعُوا رَجَعَتْ رَجَعَتَا رَجَعْنَ رَجَعْتَ رَجَعْتُمَا رَجَعْتُمْ رَجَعْتِ رَجَعْتُنَّ رَجَعْتُ رَجَعْنَا' },
  { de:'schlagen', folge:'Folge 18, Hausaufgabe', formen:'ضَرَبَ ضَرَبَا ضَرَبُوا ضَرَبَتْ ضَرَبَتَا ضَرَبْنَ ضَرَبْتَ ضَرَبْتُمَا ضَرَبْتُمْ ضَرَبْتِ ضَرَبْتُنَّ ضَرَبْتُ ضَرَبْنَا' },
  { de:'tun', folge:'Folge 18, Hausaufgabe', formen:'فَعَلَ فَعَلَا فَعَلُوا فَعَلَتْ فَعَلَتَا فَعَلْنَ فَعَلْتَ فَعَلْتُمَا فَعَلْتُمْ فَعَلْتِ فَعَلْتُنَّ فَعَلْتُ فَعَلْنَا' },
  { de:'essen', folge:'Folge 26', formen:'أَكَلَ أَكَلَا أَكَلُوا أَكَلَتْ أَكَلَتَا أَكَلْنَ أَكَلْتَ أَكَلْتُمَا أَكَلْتُمْ أَكَلْتِ أَكَلْتُنَّ أَكَلْتُ أَكَلْنَا' },
  { de:'kochen', folge:'Folge 26', formen:'طَبَخَ طَبَخَا طَبَخُوا طَبَخَتْ طَبَخَتَا طَبَخْنَ طَبَخْتَ طَبَخْتُمَا طَبَخْتُمْ طَبَخْتِ طَبَخْتُنَّ طَبَخْتُ طَبَخْنَا' },
  { de:'helfen', folge:'Folge 26, neu', formen:'نَصَرَ نَصَرَا نَصَرُوا نَصَرَتْ نَصَرَتَا نَصَرْنَ نَصَرْتَ نَصَرْتُمَا نَصَرْتُمْ نَصَرْتِ نَصَرْتُنَّ نَصَرْتُ نَصَرْنَا' },
  { de:'verlangen', folge:'Folge 26, neu', formen:'طَلَبَ طَلَبَا طَلَبُوا طَلَبَتْ طَلَبَتَا طَلَبْنَ طَلَبْتَ طَلَبْتُمَا طَلَبْتُمْ طَلَبْتِ طَلَبْتُنَّ طَلَبْتُ طَلَبْنَا' },
  { de:'sich niederwerfen', folge:'Folge 26, neu', formen:'سَجَدَ سَجَدَا سَجَدُوا سَجَدَتْ سَجَدَتَا سَجَدْنَ سَجَدْتَ سَجَدْتُمَا سَجَدْتُمْ سَجَدْتِ سَجَدْتُنَّ سَجَدْتُ سَجَدْنَا' },
  { de:'danken', folge:'Folge 26, neu', formen:'شَكَرَ شَكَرَا شَكَرُوا شَكَرَتْ شَكَرَتَا شَكَرْنَ شَكَرْتَ شَكَرْتُمَا شَكَرْتُمْ شَكَرْتِ شَكَرْتُنَّ شَكَرْتُ شَكَرْنَا' }
].map(v => {
  const formen = v.formen.normalize('NFC').split(' ');
  return { de: v.de, folge: v.folge, formen, gerippe: formen.map(f => uebSkelett(f)) };
});
/* Welche vier Formen zusammen zur Wahl stehen — Begründung im Kopf oben. Das
   letzte Feld sind die vier, die ohne Vokalzeichen gleich aussehen (ذهبت). */
const UEB_VERB_FELDER = [
  ['huwa', 'hiya', 'hum', 'hunna'],
  ['huma-m', 'huma-f', 'hum', 'hunna'],
  ['huwa', 'hiya', 'huma-m', 'huma-f'],
  ['anta', 'anti', 'antum', 'antunna'],
  ['anta', 'antuma', 'antum', 'antunna'],
  ['anti', 'antuma', 'antum', 'antunna'],
  ['ana', 'nahnu', 'anta', 'anti'],
  ['ana', 'nahnu', 'hunna', 'huma-m'],
  ['ana', 'anta', 'anti', 'hiya']
];
/* Die vier Personen eines Feldes, in der Reihenfolge der Dreierpakete. Welches
   der passenden Felder, wird je Aufbau gewürfelt — so steht derselbe Satz in
   der nächsten Runde mit anderen Nachbarn da. */
function uebVerbFeld(personId){
  const passend = UEB_VERB_FELDER.filter(f => f.includes(personId));
  const feld = passend.length ? passend[Math.floor(Math.random() * passend.length)] : [personId];
  return UEB_VERB_PERSONEN.filter(p => feld.includes(p.id));
}
/* Steht hier eine Form der Liste? → { verb, person, form, vorsatz, satzzeichen }.
   `null`, wenn keine — oder wenn die Vokalzeichen im Satz nicht entscheiden,
   welche (ذهبت ohne Zeichen kann vier Formen sein): dann wäre die Lösung
   geraten. Vorn darf وَ, فَ oder die Frage-Hamza hängen (وَذَهَبَ, أَذَهَبْتَ);
   أَذْهَبُ („ich gehe") fällt an seinen Vokalen heraus. */
function uebVerbTreffer(wort){
  const roh = String(wort || '').normalize('NFC');
  const satzzeichen = (roh.match(/[.،؟?!:؛]+$/) || [''])[0];
  const w = roh.slice(0, roh.length - satzzeichen.length);
  const sk = uebSkelett(w);
  const versuche = [{ vorsatz: '', rest: w, sk }];
  if (sk.length > 3 && /^[وفا]/.test(sk)){
    const v = uebVorsatz(w);
    versuche.push({ vorsatz: v, rest: w.slice(v.length), sk: sk.slice(1) });
  }
  for (const v of versuche){
    const kand = [];
    for (const verb of UEB_VERBEN) verb.gerippe.forEach((g, k) => { if (g === v.sk) kand.push({ verb, k }); });
    if (!kand.length) continue;
    const passt = kand.filter(x => uebVertraeglich(v.rest, x.verb.formen[x.k]) >= 1);
    return passt.length === 1
      ? { verb: passt[0].verb, person: UEB_VERB_PERSONEN[passt[0].k], form: passt[0].verb.formen[passt[0].k], vorsatz: v.vorsatz, satzzeichen }
      : null;
  }
  return null;
}
/* Steht das Wort hinter dem Verb in der Mehrzahl oder Zweizahl? Dann bleibt
   das Verb im Arabischen trotzdem in der Einzahl (ذَهَبَ الطُّلَّابُ) — das hat
   sein Unterricht noch nicht gebracht, und ذَهَبُوا stünde als Falle daneben. */
function uebVerbMehrzahlDanach(t){
  if (!t) return false;
  const wort = String(t.rein || t.wort || '').normalize('NFC');
  if (/(ُونَ|ِينَ|َانِ|َيْنِ|َاتٌ|َاتُ)$/.test(wort)) return true;
  const v = (typeof uebungVokabel === 'function') ? uebungVokabel(t.wort) : null;
  if (!v || !v.pl) return false;
  const formen = uebungKandidaten(t.wort);
  return formen.includes(uebungOhneEndung(v.pl)) && !formen.includes(uebungOhneEndung(v.sg || v.ar));
}

const uebBedeutung = de => String(de || '').toLowerCase().replace(/[?„"“”]/g, '').trim();
const UEB_FRAGE_DE = /^(wer|was|wo|woher|wohin|wie|wie viele?|wann|warum|welche[rsnm]?)\s*\??$/i;

/* ⭐⭐ DIE ENDUNG EINSETZEN (Übung 15, 25.09.2026) — Elias, wörtlich: „wie wäre
   es auch mit einem satz übung wo ich die richtigen endungen hinzufügen muss
   wie zb ki für frau oder ha und hu usw.. also halt alle die bisher zur
   auswahl stehen".

   ⭐ „alle die bisher zur auswahl stehen" = seine Endungs-Karteikarten
   (data/fachbegriffe.js: gram-suffix-i/-ka/-ki/-hu/-ha, „die Besitzendung …").
   Gelesen bei JEDEM Aufbau aus VOCAB_DATA, gefiltert mit istBekannt — dieselbe
   Tür wie in uebGruppe(). Blendet er eine Karte aus oder kommt eine neue dazu
   (ـكُمْ, ـنَا …), ändert sich die Auswahl von selbst; die Erkennung unten
   kennt keine eigene Liste der Endungen.

   ⛔ KEINE SELBST GESETZTE ḤARAKA. Gezeigt wird das Wort aus dem Buch, von dem
   nur etwas WEGGENOMMEN ist: die Endung und der letzte Vokal davor (sonst
   verrät die Kasra von كِتَابِي das ـِي). Zur Wahl stehen die Formen seiner
   Karten, wie sie dort stehen. Kein Wort wird mit einer anderen Endung neu
   zusammengesetzt. */
const UEB_ENDUNG_NICHT = ['هناك', 'هنالك', 'ذلك', 'تلك', 'اولئك', 'كذلك', 'لذلك', 'ايها', 'ايتها', 'الذي', 'التي'];
/* Präpositionen und Ortsangaben, an denen dieselben Endungen hängen: لِي, لَكِ,
   فِيهَا, مَعَهُ, عِنْدَكَ. Verglichen wird das Gerippe dessen, was vor der Endung
   steht (عَلَيْكَ → علي). */
const UEB_ENDUNG_PRAEP = ['ل', 'ب', 'في', 'علي', 'الي', 'من', 'عن', 'مع', 'عند', 'لدي',
  'امام', 'خلف', 'فوق', 'تحت', 'بين', 'بعد', 'قبل'];
/* Was vorn am Wort hängen kann: Frage-Hamza (أَلَكِ), وَ/فَ (وَلِي), بِ/لِ (بِقَلَمِي). */
const UEB_ENDUNG_VORSATZ = [/^/, /^أَ/, /^[وف]َ/, /^[بل]ِ/, /^[وف]َ[بل]ِ/, /^أَ[وف]َ/];
/* Vor einer Endung wird ة zu ت (غُرْفَة → غُرْفَتِي). */
const uebEndungSkelett = s => uebSkelett(s).replace(/ة$/, 'ت');

function uebEndungGlieder(){
  if (UEB_WORTGRUPPEN.endungen) return UEB_WORTGRUPPEN.endungen;
  const bekannt = (typeof istBekannt === 'function') ? istBekannt : null;
  const out = [];
  if (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA)) for (const w of VOCAB_DATA){
    if (!w || (bekannt && !bekannt(w)) || !uebGesehen(w)) continue;
    const form = String(w.ar || '').normalize('NFC').trim();
    if (!/^ـ[ً-ْ]?[ء-ي]/.test(form)) continue;
    if (!/Besitzendung/i.test(String(w.de || '')) && !/^possessiv-/.test(String(w.regel || ''))) continue;
    if (out.some(g => g.form === form)) continue;
    const de = String(w.de || '').trim();
    out.push({ form, zeichen: form.slice(1), de,
      /* „dein" steht auf ZWEI Karten (ـكَ, ـكِ) — dann entscheidet der Zusatz
         der Karte („zu einem Mann" / „zu einer Frau"), siehe baue(). */
      bed: (de.match(/[„"“]([^“”"]+)[“”"]/) || [])[1] || '',
      zusatz: de.includes(' — ') ? de.split(' — ').slice(1).join(' — ').trim() : '',
      regel: w.regel || null,
      /* Reihenfolge wie in possessiv-endungen-01: ich, du, er/sie. */
      person: /ك/.test(form) ? 2 : /ه/.test(form) ? 3 : 1 });
  }
  out.sort((a, b) => a.person - b.person);
  return (UEB_WORTGRUPPEN.endungen = out);
}

/* Ist das, was vor der Endung steht, ein Nomen? ⛔ Nur, was in seinen Büchern
   steht — ein unbekannter Stamm wird nicht gefragt (E.1: lieber keine Frage als
   eine falsche). Dazu zählen auch spätere Kapitel seiner Bücher: زَوْجٌ kommt
   in Madina 1 erst in Kapitel 13, زَوْجُهَا steht schon auf Seite 55. Gelernt
   haben muss er das Wort dafür nicht — gefragt wird ja die Endung. */
function uebEndungNomen(){
  if (UEB_WORTGRUPPEN.endungenNomen) return UEB_WORTGRUPPEN.endungenNomen;
  const tab = new Map(), quellen = [];
  if (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA)) quellen.push(VOCAB_DATA);
  const buecher = (typeof SETTINGS === 'object' && SETTINGS && SETTINGS.buecher) || {};
  const vok = (typeof window !== 'undefined' && window && window.VOKABELN) || {};
  for (const b of Object.keys(buecher)) if (Array.isArray(vok[b]) && (buecher[b] || []).length) quellen.push(vok[b]);
  for (const liste of quellen) for (const w of liste){
    if (!w || ['verb', 'particle', 'pronoun'].includes(w.type)) continue;
    for (const f of [w.ar, w.sg, w.femSg, w.pl]) for (const einzel of String(f || '').split(/\s*[|/]\s*/)){
      if (!einzel || /\s|ـ/.test(einzel.trim())) continue;
      const form = uebungOhneEndung(einzel.normalize('NFC'));
      const sk = uebEndungSkelett(form);
      if (sk.length < 2) continue;
      if (!tab.has(sk)) tab.set(sk, []);
      tab.get(sk).push(form);
    }
  }
  return (UEB_WORTGRUPPEN.endungenNomen = tab);
}
function uebEndungNomenPasst(form){
  return (uebEndungNomen().get(uebEndungSkelett(form)) || []).some(f => uebVertraeglich(form, f) >= 0);
}
function uebEndungIstNomen(roh){
  const versuche = [roh,
    roh.replace(/(ُو|َا|ِي)$/, ''),   // die fünf Nomen: أَبُوكِ → أَب
    roh.replace(/َ?ت$/, '')];         // die weibliche Form eines bekannten Wortes: صَدِيقَتِي → صَدِيق
  return versuche.some((k, i) => k && (i === 0 || k !== roh) && uebEndungNomenPasst(k));
}
/* Die Endung abschneiden; zurück kommt der Stamm (noch mit seinem letzten Vokal)
   oder null. ⚠️ NFC stellt ein Schadda HINTER den Vokal: عَمِّي ist … ِ ّ ي. Beginnt
   die Endung mit einem Vokal (ـِي), darf dazwischen ein Schadda stehen — das
   gehört zum Stamm (عَمّ). */
function uebEndungAb(kern, zeichen){
  if (kern.endsWith(zeichen)) return kern.slice(0, -zeichen.length);
  if (/^[ً-ْ]/.test(zeichen)){
    const mit = zeichen[0] + 'ّ' + zeichen.slice(1);
    if (kern.endsWith(mit)) return kern.slice(0, -mit.length) + 'ّ';
  }
  return null;
}
/* Trägt dieses Wort eine seiner Endungen? → { glied, vorsatz, stamm, praep } oder null.
   ⛔ Nicht gefragt: ein Verb (Objekt-Endung, nicht seine Karte), ـهِ (عَلَيْهِ —
   steht so auf keiner Karte), ein Wort mit Artikel, ذَلِكَ/تِلْكَ/هُنَاكَ (das ك
   der Entfernung), الَّذِي, und ein Wort, das SELBST so im Wortschatz steht
   (سَمَكَ ist „Fisch", kein سَمـ + ـكَ). */
function uebEndungStelle(t, glieder){
  if (!t || /فِعْل/.test(String(t.rolle || ''))) return null;
  const rein = String(t.rein != null ? t.rein : (t.wort || '')).normalize('NFC')
    .replace(/[.،؟?!«»:؛"„“”]/g, '').trim();
  if (!rein || /\s/.test(rein)) return null;
  const nach = glieder.slice().sort((a, b) => b.zeichen.length - a.zeichen.length);
  for (const muster of UEB_ENDUNG_VORSATZ){
    const m = muster.exec(rein);
    if (!m) continue;
    const vorsatz = m[0], kern = rein.slice(vorsatz.length);
    if (UEB_ENDUNG_NICHT.includes(uebSkelett(kern))) return null;
    if (/^[اٱ]َ?ل/.test(kern)) continue;
    for (const g of nach){
      const stamm = uebEndungAb(kern, g.zeichen);
      if (stamm == null) continue;
      const roh = uebungOhneEndung(stamm);
      const sk = uebEndungSkelett(roh);
      if (!sk) continue;
      if (UEB_ENDUNG_PRAEP.includes(sk)) return { glied: g, vorsatz, stamm: roh, praep: true };
      if (sk.length < 2 || uebEndungNomenPasst(uebungOhneEndung(kern))) continue;
      if (uebEndungIstNomen(roh)) return { glied: g, vorsatz, stamm: roh, praep: false };
    }
  }
  return null;
}

/* ⭐ DIE ZEILE ZU هَذَا (30.09.2026, v638) — nur Übung 1.

   Elias am 29.09.2026 an «هَذَا يَوْمُ الْعَمَلِ.» (gefragt war der مُبْتَدَأ,
   er tippte يَوْمُ): „kann sein ich irre mich aber hadha ist doch kein
   subjekt? das ist doch nicht das über das etwas ausgesagt wird" und
   „generell das der begriff ,,dieser" das subjekt in dem satz sein soll macht
   für mich einfach keinen sinn". Der Knoten war die Übersetzung: ohne اَلْ
   danach heißt هَذَا „das", nicht „dieser". Auf meine Frage, ob die Übung
   dafür eine Zeile zeigen soll, am 30.09.2026: „ja bau die zeile ein".

   Die Zeile kommt nur, wenn der Zerleger هَذَا als مُبْتَدَأ liest und das
   Wort danach KEIN اَلْ trägt (oder هَذَا am Ende steht). Mit اَلْ danach
   („dieses Haus …") fragt die Übung ohnehin nur den خَبَر (v622). Gemessen
   am 30.09.2026: 76 von 446 Sätzen.
   Das Beispiel ist die eigene Übersetzung des Satzes, nach dem ersten Wort
   geteilt — aber nur, wenn sie mit „Dies ist" oder „Das ist" beginnt (68 der
   76). Bei Fragen („Was ist das?", „Ist dies …?") stimmt die Teilung nicht;
   dort steht die Zeile ohne Beispiel.
   ⚠️ Nur هَذَا, so wie er es bestätigt hat. هَذِهِ ist dieselbe Falle, aber
   dazu hat er nichts gesagt — erst auf sein Wort.
   ⛔ Die Zeile nennt die Lösung. Sie steht deshalb nur an einer Übung mit
   `hinweisVerraet:true` und erscheint erst nach der Antwort (renderUebung).
   Bewacht von werkzeuge/pruefe-hinweise.mjs, Zusicherung 4. */
function uebHadhaZeile(z, satz){
  const i = (z || []).findIndex((t, k) => uebSkelett(t.rein || t.wort) === 'هذا'
    && /^مُبْتَدَأ/.test(String(t.rolle || ''))
    && !(z[k + 1] && /^ال/.test(uebSkelett(z[k + 1].rein || z[k + 1].wort))));
  if (i < 0) return '';
  const teil = String((satz && satz.sentDe) || '').trim().match(/^(Dies|Das) (ist .+)$/);
  return teil
    ? `هَذَا heißt hier „${teil[1].toLowerCase()}“ und ist selbst der مُبْتَدَأٌ: „${teil[1]} | ${teil[2]}“`
    : 'هَذَا heißt hier „das“ und ist selbst der مُبْتَدَأٌ.';
}

/* ---------- Übung 16: welche Art Plural hat ein Wort? ----------
   Die Einordnung liest NUR die Karte (Einzahl und Mehrzahl, wie sie dort
   stehen) und folgt der Probe seines Lehrers aus Folge 25 (15:53): „Erkennst
   du hier eine der beiden Formen? Wenn nicht, dann ist es unregelmäßig."

   ⛔ STRENG, und das ist MEINE Entscheidung (04.10.2026), nicht seine:
   - 'm' nur, wenn die Mehrzahl genau die Einzahl plus ـُونَ ist (مُدَرِّسٌ →
     مُدَرِّسُونَ) — „indem man ein Una hinten an das Wort einfach dranhängt".
   - 'f' nur, wenn die Einzahl auf ة endet und die Mehrzahl dieselbe Form mit
     ـَات ist (سَيَّارَةٌ → سَيَّارَاتٌ) — „Tāʾ marbūṭa wird ersetzt durch Alif
     und Tāʾ".
   - 'g' nur, wenn KEINS der beiden Enden dasteht.
   Alles andere gibt null und wird nicht gefragt: zwei Pluralformen auf einer
   Karte (بَيْتٌ → بُيُوتٌ / أَبْيَاتٌ), ـَات ohne ة in der Einzahl (حَمَّامٌ →
   حَمَّامَاتٌ), Stammwechsel (بِنْتٌ → بَنَاتٌ, أُخْتٌ → أَخَوَاتٌ — der Schlüssel
   nennt sie unregelmäßig, das Ende sieht regelmäßig aus) und gebrochene Plurale,
   deren Gerüst zufällig auf ون oder ات endet (عُيُونٌ, أَبْيَاتٌ: das ن und das ت
   gehören dort zum Wort). An so einem Wort wäre jede der drei Antworten
   anfechtbar, und eine falsche Auflösung lernt sich mit.
   Gemessen an seiner Auswahl (04.10.2026, nach v648): 21 Wörter 'm', 21 'f',
   101 'g', 34 ohne Einordnung.

   ⛔⛔ ZAHLWÖRTER WERDEN NICHT GEFRAGT (v648, 04.10.2026 — mein Fehler aus v646).
   Bei eins und drei bis zehn steht im Feld `pl` keine Mehrzahl, sondern die
   Form beim weiblichen Nomen (خَمْسَةٌ → خَمْسٌ). So steht es seit dem
   16.09.2026 bei istZahlwort() in js/kern.js, und daran hängt dort, dass es
   keine Karte „fünf (Plural)" gibt. Diese Übung kannte die Entscheidung nicht
   und fragte von v646 bis v647 „fünf → …: gebrochen" — 25 Aufgaben an neun
   Karten, mit einer Auflösung, die Falsches lehrt.
   Die Erkennung steht NUR dort (an der Bedeutung, nicht an der Form: ein
   Formvergleich träfe auch غُرْفَةٌ → غُرَفٌ). Fehlt die Funktion — ein Prüfer,
   der js/kern.js nicht lädt —, wird NICHTS gefragt statt Falsches. Dass sie in
   der App da ist und wirkt, bewacht test-plural-uebung.mjs mit der ECHTEN
   Funktion aus js/kern.js (Punkt 9 und zwei Störtests). */
function uebPluralArt(v){
  if (!v || !v.pl) return null;
  if (typeof istZahlwort !== 'function' || istZahlwort(v)) return null;
  const pl = String(v.pl).trim(), sg = String(v.sg || v.ar || '').trim();
  if (!pl || !sg || /[\s\/|,،]/.test(pl)) return null;
  const p = ohneTaschkil(pl), s = ohneTaschkil(sg).replace(/^ال/, '');
  if (p === s + 'ون') return 'm';
  if (/(ون|ين)$/.test(p)) return null;
  if (/ات$/.test(p)) return (/ة$/.test(s) && p === s.slice(0, -1) + 'ات') ? 'f' : null;
  return 'g';
}
const UEB_PLURAL_WAHL = [
  { wert:'m', text:'regelmäßig männlich · ـُونَ' },
  { wert:'f', text:'regelmäßig weiblich · ـَاتٌ' },
  { wert:'g', text:'gebrochen · eigenes Muster' }
];
const UEB_PLURAL_GRUND = {
  m: 'regelmäßig männlich — ـُونَ ist angehängt.',
  f: 'regelmäßig weiblich — das ة ist durch ـَات ersetzt.',
  g: 'gebrochen — am Ende steht weder ـُونَ noch ـَات, das Wort hat sein eigenes Muster.'
};

/* ⭐⭐ REGELMÄSSIG ODER UNREGELMÄSSIG — DIE ANZEIGE (19.10.2026)
   Elias: „bei den plural vokabeln sollte noch irgendwie gekennzeichnet werden ob sie
   regelmässig sind oder unregelmässig". Die Wörter sind seine, vom 12.10.2026: „den
   begriff für regelmässig männlicher und weiblicher und unregelmässig …". Gezeigt auf der
   Mehrzahlkarte (kapitelBeschriftung() in js/kern.js) und in der Plural-Zeile der Einzahl
   (renderCard in js/lernen.js).

   Übung 16 fragt nur, was eindeutig ist (uebPluralArt oben, streng). Die Anzeige muss aber
   JEDE Mehrzahl benennen — deshalb steht sie hier, an derselben Stelle, und baut auf
   uebPluralArt auf: jede Form für sich (zwei Formen wie buyūt / abyāt), zuerst
   uebPluralArt; was die offen lässt, entscheidet die Probe seines Lehrers (Folge 25,
   15:53) „Erkennst du hier eine der beiden Formen? Wenn nicht, dann ist es unregelmäßig."
   — so, wie ICH sie auslege (19.10.2026):
   · regelmäßig männlich: die Einzahl unverändert plus -ūn oder -īn (wālidūn | wālidīn,
     dieselbe Mehrzahl in zwei Fällen)
   · regelmäßig weiblich: die Einzahl ohne Tāʾ marbūṭa, sonst unverändert, plus -āt
     (ḥammām → ḥammāmāt, tadrīb → tadrībāt), dazu die zwei Schreibregeln dieses Plurals:
     -āʾ wird -āwāt (samāʾ → samāwāt), ein Alif am Ende wird -ayāt (fatāh → fatayāt,
     mustashfā → mustashfayāt)
   · alles andere unregelmäßig — auch bint → banāt und ukht → akhawāt: das Ende sieht
     regelmäßig aus, der Schlüssel nennt sie unregelmäßig (Kommentar bei uebPluralArt).
   Gemessen an seiner Auswahl (19.10.2026): 174 Mehrzahlen, uebPluralArt ordnet 149 ein,
   die übrigen 25 entscheidet die Probe. Zahlwörter bekommen keinen Text — bei ihnen steht
   im Feld keine Mehrzahl (istZahlwort in js/kern.js); das prüft der Aufrufer.
   Die Zeichen stehen als Codepunkte da, nicht getippt. Bewacht von test-plural-platz.mjs. */
const PL_ART_TEXT = { m: 'regelmäßig männlich', f: 'regelmäßig weiblich', g: 'unregelmäßig' };
function pluralFormArt(sg, form){
  const streng = uebPluralArt({ sg: sg, pl: form, de: '' });
  if (streng) return streng;
  const z = c => String.fromCodePoint(c);
  const ALIF = z(0x627), TA = z(0x62A), TA_M = z(0x629), WAW = z(0x648), NUN = z(0x646),
        YA = z(0x64A), MAQ = z(0x649), HAMZA = z(0x621), ARTIKEL = ALIF + z(0x644);
  const p = ohneTaschkil(String(form || '').trim());
  let s = ohneTaschkil(String(sg || '').trim());
  if (s.startsWith(ARTIKEL)) s = s.slice(ARTIKEL.length);
  if (!p || !s) return null;
  const s0 = s.endsWith(TA_M) ? s.slice(0, -1) : s;
  if (p === s0 + WAW + NUN || p === s0 + YA + NUN) return 'm';
  if (p === s0 + ALIF + TA) return 'f';
  if (s.endsWith(ALIF + HAMZA) && p === s.slice(0, -1) + WAW + ALIF + TA) return 'f';
  if ((s0.endsWith(ALIF) || s0.endsWith(MAQ)) && p === s0.slice(0, -1) + YA + ALIF + TA) return 'f';
  return 'g';
}
/** „regelmäßig männlich" · „regelmäßig weiblich" · „unregelmäßig" — bei zwei Formen
    verschiedener Art beide, mit „und" (baqar / baqarāt). Leer ohne Mehrzahl. */
function pluralArtText(sg, pl){
  const einzahl = String(sg || '').split('/')[0].trim();
  const formen = String(pl || '').split(/[\/|]/).map(t => t.trim()).filter(Boolean);
  if (!einzahl || !formen.length) return '';
  const arten = [];
  for (const f of formen){ const a = pluralFormArt(einzahl, f); if (a && arten.indexOf(a) < 0) arten.push(a); }
  return arten.map(a => PL_ART_TEXT[a]).join(' und ');
}


/* ⭐⭐ MEHRZAHL EINSETZEN (Übung 18, 13.10.2026) — die Karten mit einer Mehrzahl

   Elias am 13.10.2026, als ihm Übung 17 gezeigt war: „denkst du mehr als nur
   verben macht sinn ?" und dazu: „ich meinte auch andere wörter wie mann hat ja
   auch mehrzahl, ob man solche übungen auch machen sollte also dann männer."
   Gezeigt wurde ihm danach eine Beispielaufgabe (Stufe 1 „Auswählen"). Ein
   ausdrückliches Ja zu genau dieser Übung gibt es nicht — er hat die
   Nachtschicht bauen lassen, was besprochen war. Gebaut ist deshalb nur
   Stufe 1; Stufe 2 („Selbst schreiben": die Einzahl steht in Klammern, er tippt
   die Mehrzahl) ist ihm nur beschrieben. Die Übung selbst steht in UEBUNGEN
   (mehrzahl-einsetzen).

   ⛔ KEINE SELBST GEBILDETE FORM. Jede Form auf einem Knopf steht so im Feld
   `pl` einer seiner Karten, und die Lücke ist ein Wort aus einem belegten
   Satz. Darum steht auf den Knöpfen die Form der KARTE (unbestimmt, im
   Nominativ) und nicht die gebeugte Form des Satzes: den Artikel oder eine
   Kasusendung an die Mehrzahl einer ANDEREN Karte zu setzen, wäre selbst
   gebildet. Die Lücke nimmt deshalb das ganze Wort mit seinem Artikel weg;
   wie es im Satz wirklich steht, sagt die Auflösung.

   Die Erkennung „dieses Satzwort ist die Mehrzahl einer Karte" ist die der
   Übung 16 (uebungVokabel, uebungKandidaten, uebungOhneEndung). Zahlwörter
   fragt auch diese Übung nicht: bei ihnen steht in `pl` die Form beim
   weiblichen Nomen (istZahlwort() in js/kern.js, die eine Stelle dafür) —
   fehlt die Funktion, wird nichts gefragt statt Falsches.

   ⛔ MEINE Entscheidungen (Claude), nicht seine:
   · Auch Karten mit zwei Formen und Karten ohne saubere Einordnung (Übung 16
     fragt sie nicht) werden hier gefragt: welches WORT fehlt, ist auch bei
     ihnen eindeutig. Als Lösung steht die Form da, die im Satz vorkommt.
   · Die drei falschen Antworten: zuerst Karten, deren Mehrzahl dasselbe
     Klangmuster hat (pluralMuster() in js/kern.js — so entscheiden die
     Buchstaben und nicht das Muster), dann Karten derselben Art (regelmäßig
     männlich, regelmäßig weiblich, gebrochen), dann der Rest. Innerhalb einer
     Stufe wird je Aufbau gewürfelt.
   · Nie zur Wahl steht eine Karte, deren deutsche Bedeutung sich mit der
     gesuchten überschneidet (zwei Wörter für „Lehrer"): die Übersetzung unter
     dem Satz könnte dann beide meinen. Ebenso wenig dasselbe Wort auf einer
     zweiten Karte.
   · Von der Übersetzung bleibt das deutsche Wort lesbar, das zur Bedeutung der
     Karte passt (uebMehrzahlDeKlar) — sein allgemeiner Satz zu den Lücken:
     „wenn da zb ein bestimmtes wort gesucht wird und ich muss es anhand der
     übersetzung einsetzen". Verglichen wird ohne Umlaute, weil die deutsche
     Mehrzahl sie oft erst bekommt (Mann → Männer, Buch → Bücher).

   Je Aufbau einmal gelesen (UEB_WORTGRUPPEN, wie die Gruppen der Übungen 11,
   14 und 15): eine Karte, die heute dazukommt, steht ab dem nächsten Aufbau
   zur Wahl. Bewacht von test-mehrzahl-einsetzen.mjs. */
const UEB_MZ_STOPP = new Set(['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einer', 'einen', 'einem', 'und', 'oder',
  'sich', 'etwas', 'jemand', 'jemanden', 'jemandem', 'von', 'vom', 'zum', 'zur', 'mit', 'für', 'fuer', 'auf', 'aus', 'bei',
  'nicht', 'sehr', 'sein', 'haben', 'werden', 'als', 'wie']);
const uebMzFalten = s => String(s || '').toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u')
  .replace(/ß/g, 'ss').replace(/ё/g, 'е').replace(/[^\p{L}]/gu, '');   /* auch kyrillisch: sonst wäre Russisch leer (24.12.2026) */
const uebMzGleich = (p, q) => { let n = 0; while (n < p.length && n < q.length && p[n] === q[n]) n++; return n; };
/* Die Bedeutungswörter einer Karte: ohne Klammerzusätze, ohne Artikel und Füllwörter, ohne Umlaute. */
function uebMehrzahlBedeutungen(de){
  return [...new Set(String(de || '').replace(/\([^)]*\)/g, ' ').split(/[^\p{L}]+/u)
    .filter(x => x.length >= 3 && !UEB_MZ_STOPP.has(x.toLowerCase())).map(uebMzFalten).filter(x => x.length >= 3))];
}
/* Welche Wörter der Übersetzung lesbar bleiben: die, die mit einem Bedeutungswort der Karte beginnen
   (mindestens vier gleiche Buchstaben, bei kürzeren Wörtern das ganze Wort). */
function uebMehrzahlDeKlar(bedeutungen){
  if (!bedeutungen || !bedeutungen.length) return null;
  return { test: w => { const k = uebMzFalten(w); return k.length > 1 && bedeutungen.some(x => uebMzGleich(k, x) >= Math.min(x.length, 4)); } };
}
/* ⚠️ Zwei Aufrufe gehen in js/kern.js (istPluralKarte, pluralMuster; pluralKlangPartner bis 15.10.2026). In der App
   sind sie immer da. Mehrere Prüfer laden js/kern.js aber nur ZUM TEIL: die Funktionen stehen dann
   schon im Kontext, ihre Konstanten (PLURAL_MARKE, PL_ZEICHEN …) noch nicht, und der Aufruf wirft
   („Cannot access 'PLURAL_MARKE' before initialization" — so stand die Übung am 13.10.2026 in
   werkzeuge/pruefe-hinweise.mjs mit 0 Aufgaben da). Dort gilt dann: keine Angabe zum Klang, die
   Aufgaben selbst bleiben richtig. Dass die drei in der App wirken, misst
   test-mehrzahl-einsetzen.mjs mit den echten Funktionen (Zusicherungen 4k und 9k). */
function uebMzKern(aufruf, ersatz){ try { return aufruf(); } catch (e){ return ersatz; } }
function uebMehrzahlFormen(pl){
  return String(pl || '').normalize('NFC').split(/\s*[\/|]\s*/).map(f => f.trim()).filter(f => f && !/\s/.test(f));
}
/* ⭐ MENSCH ODER DING — für die Mehrzahl von Dingen (Kapitel 16), seit 15.11.2026.
   Elias, wörtlich: „alles was menschlich ist das kannst du im code irgendwie markieren (ohne das ich
   es sehe) und einen prüfer machen." Die Karten haben dafür kein Feld; diese Listen sind es.
   Sie werden nirgends angezeigt.
   - MENSCH: alle Nomen mit Mehrzahl, die ein Wesen mit Verstand meinen. Elias, 15.11.2026:
     „auch engel und Jinn gehören zu den denkenden". Das sagt auch sein Lehrer (Regel zu Kapitel 16
     in grammar-data.js: Engel und Dschinn bei 23:23, Tiere nicht bei 10:09). Am 15.11.2026 gab es
     für Engel und Dschinn noch keine Karte; kommt eine, gehört sie HIERHER (pruefe-mensch-ding M5).
   - DING: alle übrigen Nomen mit Mehrzahl. Tiere stehen hier: sie haben im Sinn von Kapitel 16
     keinen Verstand (seine Worte: „dinge die keinen verstand haben"; der Lehrer bei 10:09).
   Ein Nomen, das in KEINER Liste steht, gilt als unbekannt und wird von keiner Übung als Ding
   behandelt. werkzeuge/pruefe-mensch-ding.mjs wird rot, sobald eine Karte mit Mehrzahl in keiner
   oder in beiden Listen steht — eine neue Karte muss also eingeordnet werden. Adjektive stehen in
   keiner Liste (sie sind weder Mensch noch Ding). */
const UEB_MENSCH_IDS = new Set(['45761','45762','45763','45764','45765','45772','45779','45820','45827','45829','45830','45835','45838','45845','45846','45847','45864','45866','45896','36e01b96-9367-4f09-acaf-31a82bdcf061','madina1-l6-ach','madina1-l6-ucht','45899','45900','45901','45902','45904','45905','45909','45910','45913','45917','45918','45919','45920','45924','45933','45951','50312','50387','50174','46913','isl-muslima','isl-mumin','50385','47223']);
const UEB_DING_IDS = new Set(['45751','45752','45753','45754','45755','45756','45757','45758','45759','45760','45766','45767','45768','45769','45770','45771','45773','45780','45782','45801','45802','45803','45804','45817','45818','45819','45821','45822','45823','45824','45825','45826','45831','45832','45839','45840','45841','45842','45843','45844','45848','45851','45852','45853','45854','45855','45856','45857','45858','45860','45862','45863','45865','45867','45869','45874','45875','45876','45877','45879','45885','45887','45889','45890','45892','45893','45895','59e30a8a-e400-4380-8adf-89e811852a1d','a540cdfa-cbaf-4d63-8250-b0b664d3b2b9','45906','45908','45912','45914','45916','45921','45922','45923','45925','45928','45934','45935','45936','45937','45939','45940','45941','45942','45943','45948','45949','45950','45952','45953','45954','45955','45966','45967','50338','50173','50176','50179','50180','50184','50187','50189','50190','50191','50193','50194','50195','46070','50339','isl-salah','isl-subha','isl-niyya','isl-masa','46552','47016','48038','47215','47944','47858','isl-khutba','46126','47991','46235']);
/* 'mensch' | 'ding' | null (nicht eingeordnet). Eine Mehrzahlkarte (…#pl) gilt wie ihre Einzahl. */
function uebMenschOderDing(w){
  if (!w) return null;
  const id = String(w.plVon || w.dualVon || w.gwVon || w.id || '').replace(/#(pl|du|pr)$/, '');
  return UEB_MENSCH_IDS.has(id) ? 'mensch' : UEB_DING_IDS.has(id) ? 'ding' : null;
}
function uebMehrzahlKarten(){
  if (UEB_WORTGRUPPEN.mehrzahl) return UEB_WORTGRUPPEN.mehrzahl;
  const out = [];
  const bekannt = (typeof istBekannt === 'function') ? istBekannt : null;
  const muster = (typeof pluralMuster === 'function') ? pluralMuster : null;
  if (typeof VOCAB_DATA !== 'undefined' && Array.isArray(VOCAB_DATA) && typeof istZahlwort === 'function') for (const w of VOCAB_DATA){
    if (!w || !w.pl || (bekannt && !bekannt(w)) || !uebGesehen(w) || istZahlwort(w)) continue;
    if (uebMzKern(() => typeof istPluralKarte === 'function' && istPluralKarte(w.id), false)) continue;
    const formen = uebMehrzahlFormen(w.pl);
    if (!formen.length) continue;
    out.push({ karte: w, formen,
      kern: formen.map(f => uebungOhneEndung(f)),
      gerippe: formen.map(f => uebSkelett(f)),
      muster: formen.map(f => uebMzKern(() => (muster ? muster(f, w.root) : null), null)),
      einzahl: uebSkelett(String(w.sg || w.ar || '')).replace(/^ال/, ''),
      art: uebPluralArt(w),
      bedeutungen: uebMehrzahlBedeutungen(w.de) });
  }
  return (UEB_WORTGRUPPEN.mehrzahl = out);
}
/* Ist dieses Satzwort die Mehrzahl einer seiner Karten? → { eintrag, k, davor, danach, imSatz }.
   `k` ist die Nummer der Form auf der Karte (bei zwei Formen die, die im Satz steht); `davor` und
   `danach` sind die Satzzeichen am Wort — sie bleiben an der Lücke stehen. `null`, wenn die Form
   auch die Einzahl der Karte sein könnte (dieselbe Vorsicht wie in Übung 16). */
function uebMehrzahlTreffer(t, karten){
  const wort = String((t && t.wort) || '').normalize('NFC');
  const m = wort.match(/^([«(„"]*)([\s\S]*?)([.،؟?!:؛»)“"]*)$/);
  if (!m || !m[2]) return null;
  let v = null;
  try { v = uebungVokabel(wort); } catch (e){ v = null; }
  /* Mehrzahlkarten stehen seit 13.11.2026 nicht mehr im Lexikon (uebungLexikon oben) — vorher
     fand es für رِجَالٌ die Mehrzahlkarte ohne `pl`, und diese Übung hatte 0 Aufgaben. */
  if (!v || !v.pl) return null;
  /* Die Mehrzahlkarten einmal nach Kennung geordnet statt für jedes Wort jedes Satzes abgesucht; bei doppelter gilt die erste. */
  const f = uebMehrzahlTreffer;
  if (f.karten !== karten || f.zahl !== karten.length){
    f.karten = karten; f.zahl = karten.length; f.nachId = new Map();
    for (const e of karten) if (!f.nachId.has(String(e.karte.id))) f.nachId.set(String(e.karte.id), e);
  }
  const eintrag = f.nachId.get(String(v.id));
  if (!eintrag) return null;
  const formen = uebungKandidaten(wort);
  const k = eintrag.kern.findIndex(f => formen.includes(f));
  const istEinzahl = formen.includes(uebungOhneEndung(v.sg || v.ar)) || formen.includes(uebungOhneEndung(v.ar));
  if (k < 0 || istEinzahl) return null;
  return { eintrag, k, davor: m[1], danach: m[3], imSatz: m[2] };
}
/* Bis zu n falsche Antworten für eine Stelle — Stufen und Sperren stehen im Kopf oben. */
function uebMehrzahlFalsche(st, n, satz){
  const ziel = st.eintrag, muster = ziel.muster[st.k];
  const ueberlappt = (a, b) => a.some(x => b.some(y => uebMzGleich(x, y) >= Math.min(x.length, y.length, 4)));
  /* „Die Kinder …“: steht auf der Karte „Junge“, wäre auch das andere Wort für Kinder richtig. */
  const imSatz = uebMehrzahlBedeutungen(satz && satz.sentDe).filter(x => x.length >= 4);
  const stufen = [[], [], []];
  for (const e of uebMehrzahlKarten()){
    if (e === ziel || e.einzahl === ziel.einzahl) continue;             /* dasselbe Wort auf einer zweiten Karte */
    if (ueberlappt(e.bedeutungen, ziel.bedeutungen) || ueberlappt(e.bedeutungen, imSatz)) continue;         /* die Übersetzung könnte beide meinen */
    const klang = muster ? e.muster.indexOf(muster) : -1;
    if (klang >= 0) stufen[0].push({ eintrag: e, k: klang });
    else stufen[(e.art || null) === (ziel.art || null) ? 1 : 2].push({ eintrag: e, k: 0 });
  }
  const aus = [], gesehen = new Set(ziel.gerippe);
  for (const stufe of stufen) for (const f of shuffle(stufe)){
    const g = f.eintrag.gerippe[f.k];
    if (gesehen.has(g)) continue;
    gesehen.add(g);
    const karte = f.eintrag.karte;
    aus.push({ eintrag: f.eintrag, form: f.eintrag.formen[f.k], einzahl: String(karte.sg || karte.ar || '').split('/')[0].trim(),
      de: String(karte.de || '').split('/')[0].trim(), stufe: stufen.indexOf(stufe) });
    if (aus.length >= n) return aus;
  }
  return aus;
}
/* Die Auflösung: wie das Wort im Satz steht, Einzahl → Mehrzahl mit Bedeutung, die Art, „klingt wie". */
function uebMehrzahlAufloesung(st){
  const e = st.eintrag, v = e.karte, form = e.formen[st.k];
  const teile = [`In die Lücke gehört ${st.imSatz}: ${String(v.sg || v.ar || '').split('/')[0].trim()} → ${form} (${String(v.de || '').split('/')[0].trim()}).`];
  if (e.formen.length > 1) teile.push(`Auf deiner Karte stehen ${e.formen.length === 2 ? 'zwei' : e.formen.length} Formen: ${e.formen.join(' / ')}.`);
  else {
    /* Die Art in den Worten der Knöpfe von Übung 16 — kurz (Elias, 13.10.2026, zu den Plural-Karten:
       „das zu lang … es gibt da kürzere begriffe"). Ohne saubere Einordnung steht nichts da. */
    const art = e.art ? UEB_PLURAL_WAHL.find(x => x.wert === e.art) : null;
    if (art) teile.push(`Art: ${art.text}.`);
  }
  /* ⛔ Hier stand bis zum 15.10.2026 „Klingt wie …" mit denselben Partnern wie auf der Lernkarte.
     Elias, 15.10.2026, zur Lernkarte: „dieses klingt wie ist quatsch, das soll raus" — es sind
     dieselben Partner, also auch hier weg (MEINE Folgerung, ihm gesagt). Bewacht von
     test-mehrzahl-einsetzen.mjs (9k). */
  return teile.join(' ');
}

/* ⭐ Übung 3: was in DIESEM Satz zusammengehört (19.12.2026). Elias, 12.12.2026, zum Satz „Muharram kommt nach
   Dhul-Hijja“: „Ich verstehe es nicht und glaube, es ist falsch, aber ich bin mir nicht sicher.“ Die Lösung war
   richtig, aber niemand sagte, dass dhī zugleich Besitzer und Besessenes ist, und „nach“ hieß dort Ortsangabe.
   Ein Satz je Beziehung; eine Kette steht zusätzlich als eigene Zeile da. Wortlaut von Claude.
   Aus Talib (56897c8). Bewacht von werkzeuge/pruefe-besitz-kette.mjs. */
const UEB_ZARF_ZEIT = ['بعد', 'قبل'], UEB_ZARF_ORT = ['تحت', 'فوق', 'خلف', 'وراء', 'أمام', 'امام'];
function uebBesitzErklaerung(z){
  const rein = i => String(z[i].rein || z[i].wort).replace(/[.،؟!«»:؛]/g, '');
  const roh = i => rein(i).normalize('NFC').replace(/[\u064B-\u0652\u0670]/g, '');
  const paare = [];
  z.forEach((t, i) => {
    if (uebungZarfMitGenitiv(z, i)) paare.push({ i, j: i + 1, zarf: true });
    else if (t.rolle.includes('(مُضَاف)')){
      let j = i + 1;
      while (j < z.length && /^unveränderlich/.test(z[j].rolle)) j++;
      if (z[j] && z[j].rolle.startsWith('مُضَاف إِلَيْه')) paare.push({ i, j });
    }
  });
  const teile = [], kette = [];
  paare.forEach(p => {
    const davor = paare.find(q => q.j === p.i);
    if (davor){
      if (!kette.length) kette.push(davor.i);
      kette.push(p.i, p.j);
      teile.push('„' + rein(p.i) + '“ zählt doppelt: Es ist der Besitzer von „' + rein(davor.i) + '“ und zugleich das Besessene von „' + rein(p.j) + '“.');
    } else if (p.zarf){
      teile.push(UEB_ZARF_ZEIT.includes(roh(p.i)) ? '„' + rein(p.i) + '“ ist eine Zeitangabe. „' + rein(p.j) + '“ steht dahinter wie ein Besitzer, also im Genitiv.'
        : UEB_ZARF_ORT.includes(roh(p.i)) ? '„' + rein(p.i) + '“ ist eine Ortsangabe. „' + rein(p.j) + '“ steht dahinter wie ein Besitzer, also im Genitiv.'
        : '„' + rein(p.i) + '“ ist eine Orts- oder Zeitangabe. „' + rein(p.j) + '“ steht dahinter wie ein Besitzer, also im Genitiv.');
    } else teile.push('„' + rein(p.j) + '“ ist der Besitzer von „' + rein(p.i) + '“.');
    if (istDhu(z[p.i].wort) && dhuKasus(z[p.i].wort) !== 'raf')
      teile.push('„' + rein(p.i) + '“ ist der Genitiv von „' + DHU_VOLL[0] + '“: Das lange ī zeigt den Fall, darum steht dort kein Kasra als Endung.');
  });
  const glieder = [...new Set(kette)].sort((a, b) => a - b);
  return { aufloesung: teile.join(' '), ...(glieder.length ? { kette: true, paket: glieder.map(i => ({ ar: rein(i) })) } : {}) };
}

const UEB_BI_VERSTECKT = /^(بجانب|بسم$)/;
const UEBUNGEN = [
  {
    id:'mubtada-khabar', nr:1, name:'مُبْتَدَأٌ / خَبَرٌ — Satzteile', art:'mehrfach',
    ruht:true,
    /* ⛔⛔ RUHT SEIT DEM 19.10.2026. Elias, mit Bild dieser Übung (Teil 2, „Tippe alle khabar
       (Aussage über das Subjekt) an"): „die satzübung können wir erstmal einstellen weil wir sie
       meine ich noch nicht offiziell besprochen haben und sie für mich noch keinen sinn macht.
       guck ob sich bei teil 1 und 2 die sortierung ändert dadurch das eines weniger ist."
       `ruht:true` nimmt sie aus „Gemischt", aus dem Tagesziel, aus der Auswahl-Liste und aus der
       Übungsstatistik (uebungAktiv()). Gebaut wird sie weiter, und nichts von seinem Stand wird
       gelöscht. Wieder einschalten heißt: die Zeile `ruht:true` löschen — nur auf sein Wort.
       ⭐ Seine Frage, gemessen an seinem Stand (KV 19.10.2026, 05:05; jede Zeit noch geschätzt):
       fiele sie einfach weg, wechselten fünf andere den Teil (Übung 4, 5, 6, 7 und 8). Deshalb
       verteilt satzTeile() weiter MIT ihr und nimmt sie erst danach heraus; so bleibt jede
       andere, wo sie war (MEINE Entscheidung, ihm gesagt). Teil 2 hat dadurch 10 statt 11
       Übungen, Teil 1 bleibt bei 9. Bewacht von werkzeuge/pruefe-satz-teile.mjs (Abschnitt 8). */
    /* ⭐ Dieser Modus ist aus Elias' eigener Rueckfrage vom 30.07. entstanden:
       "war es nicht so, dass mubtadi (nomen) und baat (adjektiv) zusammen
       sind?" Er hatte مُبْتَدَأ+خَبَر mit مَنْعُوت+نَعْت verwechselt. Der
       Unterschied: das erste Paar ist ein ganzer SATZ ("der Lehrer IST neu"),
       das zweite nur eine Wortgruppe ("eine grosse Moschee"), und entscheidend
       ist die Bestimmtheit (`nat-bestimmtheit-01`, Folge 13 ca. 3:11,
       Schluessel 1 L9 S. 30). Deshalb steht die Unterscheidung als Hinweis an
       der Aufgabe, nicht erst in der Aufloesung. */
    hinweis:'مُبْتَدَأٌ + خَبَرٌ bilden einen ganzen Satz („der Lehrer ist neu"). Ein Adjektiv, das nur beschreibt („eine große Moschee"), ist نَعْتٌ.',
    hinweisVerraet:true,
    baue(z, satz){
      const mub = [], kha = [];
      z.forEach((t,i)=>{
        if (/^مُبْتَدَأ/.test(t.rolle)) mub.push(i);
        else if (t.rolle === 'خَبَر') kha.push(i);
      });
      /* Die Zeile zu هَذَا (uebHadhaZeile, v638) — an beiden Fragen des Satzes. */
      const zusatz = uebHadhaZeile(z, satz);
      return [
        /* ⛔ Die deutschen Wörter stehen IN der Frage (16.09.2026). Hier stand
           „— worüber wird etwas gesagt?", und Elias an هَذَا قَلَمُكَ.: „hier
           sollte bei mubtada stehen subjekt oder danach bei worüber wird etwas
           gesagtr sollte stehen was ist das subjekt weil sonst verstehe ich
           nicht und weiß nicht was von mir verlangt wrid". Subjekt und Aussage
           sind die Wörter seiner Regelkarte (grammar-data.js: „مُبْتَدَأ وخَبَر
           (Subjekt und Aussage)").
           ⭐ Und die Form: ARABISCH MIT ENDUNG, DEUTSCH IN KLAMMERN. Elias um
           18:52:49: „du kannst sowohl arabisch als auch deutsch, am besten sogar
           auf arabisch und dann in klammern auf deutsch die übersetzung)" — und
           um 18:53:56 „ja" zu den Endungen (Belege bei KASUS_WAHL oben). */
        uebungSammel(mub, 'Tippe alle مُبْتَدَأٌ (Subjekt) an.'),
        uebungSammel(kha, 'Tippe alle خَبَرٌ (Aussage über das Subjekt) an.')
        /* Reihum nach der Art der Frage (25.09.2026, „bei all diesen aufgaben
           bei denen es geht" — uebungSchluessel). */
      ].map((a, k) => a && { ...a, reihum: [k ? 'khabar' : 'mubtada'], ...(zusatz ? { hinweisZusatz: zusatz } : {}) })
        .filter(Boolean);
    }
  },
  {
    id:'nat', nr:2, name:'نَعْتٌ / مَنْعُوتٌ — Adjektiv und sein Nomen', art:'mehrfach',
    hinweis:'Das نَعْتٌ stimmt mit seinem مَنْعُوتٌ (dem Nomen, das es beschreibt) in Fall, Zahl, Geschlecht UND Bestimmtheit überein. Ist die Bestimmtheit anders, ist das Adjektiv kein نَعْتٌ, sondern die Aussage (خَبَرٌ).',
    hinweisVerraet:true,
    baue(z){
      /* ⭐⭐ SCHWERER UND MIT DEM مَنْعُوت (25.09.2026). Elias mit Bild von
         „هَذَا كِتَابٌ جَدِيدٌ.": „hier müssen die sätze auch wesentlich länger
         werden und mit mehreren adjektiven. auch möchte ich im selben modus das
         du nach dem manut fragst. also den zweiten modus umbenennen irgendwie
         und beides fragen und wie gesagt schwerer mit mehreren drinne im satz"
         — und: „du kannst auch so sätze nehmen wo es nur einen unterschied gibt
         also zb nicht gleiche bestimmheit damit es zur verwirrung sorgt".
         Also nur Sätze mit mindestens ZWEI Adjektiven, mindestens eines davon
         نَعْت; das andere darf ein Adjektiv als خَبَر sein (andere
         Bestimmtheit) — genau seine Verwechslung. Gemessen in seiner Auswahl:
         43 Sätze, 14 davon mit dieser Verwechslung. Zwei Fragen, reihum.
         Das مَنْعُوت: rückwärts über weitere نَعْت zum Nomen; beim نَعْت zum
         مُضَاف das Wort mit „(مُضَاف)". Ist es ein Hinweiswort (هَذَا
         التَّاجِرُ), fällt der Satz weg — dort ist „مَنْعُوت" keine saubere
         Antwort. Längere Sätze kommen aus seinen Büchern (To-Do). */
      const nat = [], mant = [];
      let adjektive = 0, unsauber = false;
      z.forEach((t,i)=>{
        const r = String(t.rolle || '');
        if (r.includes('نَعْت')){
          nat.push(i); adjektive++;
          let j = i - 1;
          if (r.includes('zum مُضَاف')){ while (j >= 0 && !String(z[j].rolle || '').includes('(مُضَاف)')) j--; }
          else { while (j >= 0 && String(z[j].rolle || '').includes('نَعْت')) j--; }
          if (j < 0 || (typeof istIndeklinabel === 'function' && istIndeklinabel(z[j].wort))) unsauber = true;
          else if (!mant.includes(j)) mant.push(j);
        } else if (r === 'خَبَر' && typeof wortart === 'function' && wortart(t.wort) === 'adjective') adjektive++;
      });
      if (unsauber || !nat.length || adjektive < 2) return [];
      mant.sort((a,b)=>a-b);
      return [
        uebungSammel(nat, 'Tippe alle نَعْتٌ (Adjektiv zum Nomen) an.'),
        uebungSammel(mant, 'Tippe alle مَنْعُوتٌ (das beschriebene Nomen) an.')
      ].map((a,k) => a && { ...a, reihum: [k ? 'manut' : 'nat'] }).filter(Boolean);
    }
  },
  {
    id:'idafa', nr:3, name:'مُضَافٌ / مُضَافٌ إِلَيْهِ — Besitz', art:'mehrfach',
    /* ⚠️ „im Satz": der Begriff مُضَافٌ trägt als Name selbst ein Tanwīn — das
       Wort, das er bezeichnet, trägt im Satz keines. Ohne den Zusatz sähe der
       Hinweis aus, als widerspräche er sich. */
    hinweis:'Der مُضَافٌ trägt im Satz weder Tanwīn noch Artikel; das مُضَافٌ إِلَيْهِ steht im Genitiv.',
    hinweisVerraet:true,
    baue(z){
      /* ⛔ Vorher stand hier zweimal `findIndex` — das nahm nur das ERSTE
         Vorkommen. In „اسْمُ التَّاجِرِ مَحْمُودٌ وَاسْمُ الطَّبِيبِ سَعِيدٌ."
         stehen zwei Iḍāfa-Paare, und das zweite galt als falsch. */
      /* ⭐⭐ ORTS- UND ZEITANGABEN ZÄHLEN MIT (19.09.2026).
         Elias an „بَيْتُ التَّاجِرِ أَمَامَ الْمَسْجِدِ وَبَيْتُ الطَّبِيبِ خَلْفَ الْمَدْرَسَةِ.",
         wo أَمَامَ und خَلْفَ als falsch galten, 03:16:54: „sollten diese zwei
         als antowrt nicht eigentlich auch richtig sein?" — 03:46:10: „die beiden sind wie mudaf, wenn das der fall ist dann ist das ja auch grundsätzlich richtig"
         — 03:47:24: „lass die zwei dann gelten und auch andere ähnliche ortangaben oder zeitangeben"
         — 03:48:30: „aber nur wenn zeitangeben auch wirklich wie mudaf sind".
         Belegt beim Lehrer: Folge 14, 17:02–17:14 (عِنْدَ): „Und Aynel kann
         sowohl Ortsangabe sein, als auch Zeitangabe. Aynel ist ein Darf. Und
         wir haben gerade Darf, Macht, Modarf. Ileyhi. Oder es klappt wie ein
         Modarf." (Whisper-Mitschrift; gemeint: ظَرْف macht مُضَاف إِلَيْه),
         mit Zeit-Beispielen „Aynel Fajr", „zu Duhr".
         ⚠️ Vorher zählte die Übung sie mit Absicht NICHT — Folge 8, 25:49:
         „Die Ortsangabe ist ein Nomen. Funktioniert aber wie ein Modav. Aber
         ist selbst keins." (Karte zarf-als-mudaf-01). Elias hat das gehört
         und entschieden: weil sie wie ein مُضَاف funktioniert, ist sie richtig.
         Gilt für jede Orts- und Zeitangabe der Liste ZURUF (js/irab.js), und
         das Wort dahinter zählt dann als مُضَاف إِلَيْه. Die Analyse selbst
         nennt sie weiter „ظَرْف" — das ist der Name seines Lehrers. */
      const mudaf = [], zu = [];
      let mitZarf = false;
      z.forEach((t,i)=>{
        if (t.rolle.includes('(مُضَاف)') && !mudaf.includes(i)) mudaf.push(i);
        if (t.rolle.startsWith('مُضَاف إِلَيْه') && !zu.includes(i)) zu.push(i);
        if (uebungZarfMitGenitiv(z, i)){
          if (!mudaf.includes(i)) mudaf.push(i);
          if (!zu.includes(i + 1)) zu.push(i + 1);
          mitZarf = true;
        }
      });
      mudaf.sort((a,b)=>a-b); zu.sort((a,b)=>a-b);
      if (!mudaf.length || !zu.length) return [];
      /* „mein Haus“ ist selbst ein Besessenes (possessiv-ist-idafa-01): steht es daneben, wäre „alle“ nicht eindeutig (24.12.2026). */
      const mitEndung = z.some((t, i) => !mudaf.includes(i) && uebungBesitzEndung(t));
      /* ⭐ Zwei Aufgaben statt einer mit zwei Antippen bleibt: so sagt die
         Rueckmeldung, WELCHER Teil sass und welcher nicht. Neu ist nur, dass
         jede von beiden alle ihre Fundstellen kennt. */
      /* Steht eine Orts- oder Zeitangabe darin, erklärt „Warum?" mit SEINER
         Karte „Ortsangabe als مُضَافٌ" — die allgemeine Iḍāfa-Karte (f19-idafa)
         nennt Ortsangaben gar nicht (19.09.2026 nachgesehen). */
      /* ⭐ NUR NOCH SCHWERE AUFGABEN (22.09.2026). Elias auf die Frage, ob
         die Aufgaben mit mehreren Treffern zuerst kommen sollen: „lieber die
         schwereren, generell alle sollen so sein bei mudaf und ilayhi". Das
         setzt um, was er am 15.09. schon gewählt hatte („die einfachen
         aussortieren · mehr Sätze aufnehmen — so machen wir es"). Ein Satz
         mit einer einzigen Iḍāfa stellt hier deshalb keine Aufgabe mehr; die
         anderen Modi bekommen ihn weiter. Nachschub: satz-lang-09 … 18 in
         data/beispielsaetze.js. test-satzmodus-schwerer.mjs bewacht beides. */
      return [
        mudaf.length > 1 && !mitEndung ? uebungSammel(mudaf, 'Tippe alle مُضَافٌ (das Besessene) an.') : null,
        zu.length > 1 ? uebungSammel(zu, 'Tippe alle مُضَافٌ إِلَيْهِ (der Besitzer) an.') : null
        /* Reihum nach der Art der Frage (25.09.2026) — uebungSchluessel. */
      ].map((a, k) => a && { ...a, reihum: [k ? 'mudaf-ilayhi' : 'mudaf'] })
       .filter(Boolean).map(a => ({ ...a, ...uebBesitzErklaerung(z), ...(mitZarf ? { warum: 'zarf-als-mudaf-01' } : {}) }));
    }
  },
  {
    id:'jarr-paar', nr:4, name:'حَرْفُ جَرٍّ + مَجْرُورٌ — Präposition', art:'mehrfach',
    hinweis:'Der حَرْفُ جَرٍّ setzt das Nomen dahinter in den Genitiv.',
    hinweisVerraet:true,
    baue(z){
      /* ⛔ DER FALL, DEN ELIAS GEMELDET HAT. Vorher entstand je Partikel eine
         eigene Aufgabe mit genau einer gueltigen Stelle. In
         „مَنْ مِنَ الصِّينِ؟ عَمَّارٌ مِنَ الصِّينِ." sind beide مِنَ حَرْف جَرّ —
         wer das erste antippte, bekam „Nicht ganz". */
      /* ⛔⛔ DIE ZWEITE LISTE IST ENGER ALS DIE ERSTE — und das ist der Kern.
         In „مِنْ أَيْنَ أَنْتَ؟ أَنَا مِنَ الْيَابَانِ." sind BEIDE مِنْ ein
         حَرْف جَرّ, aber nur hinter dem zweiten steht ein Nomen im Genitiv:
         أَيْنَ ist مبني, die App führt es als „unveränderlich".

         Vorher hing die Partikel-Frage an derselben Bedingung wie die
         Genitiv-Frage — also galt das erste مِنْ als falsch, obwohl die Frage
         „Tippe den حَرْف جَرّ an" lautet. Beim Nachmessen nach der grossen
         Reparatur war das die EINE Aufgabe, die noch mehrdeutig blieb.
         [[bedingung_wird_durch_die_handlung_ungueltig]] */
      /* „gestern“ mit angeschriebenem bi- enthält selbst eine Präposition und steht im Genitiv, wäre hier aber keine Lösung (24.12.2026). */
      if (z.some(t => /^nach angeschriebenem/.test(t.rolle) || UEB_BI_VERSTECKT.test(uebSkelett(t.wort)))) return [];
      const partikel = [], nomen = [];
      z.forEach((t,i)=>{
        if (t.rolle !== 'حَرْف جَرّ') return;
        partikel.push(i);                       /* jeder حَرْف جَرّ zählt */
        const n = z[i+1];
        if (n && n.erwartet === 'jarr') nomen.push(i+1);   /* nur mit Nomen dahinter */
      });
      if (!partikel.length || !nomen.length) return [];
      /* ⭐⭐ NUR NOCH SCHWERE AUFGABEN (25.09.2026, 02:05) — wie Übung 5:
         mindestens ZWEI حُرُوفُ جَرٍّ mit je einem Nomen im Genitiv dahinter.
         Elias: „auch hier die sätze schwerer machen wie beim genitiv davor und
         mit mehr präpositionen im satz". Gemessen in seiner Auswahl: 7 von
         120 Sätzen erfüllen das; weitere kommen aus seinen Büchern
         (pruefe-satzmodus-aktuell, Teil F, zeigt die Zahl). Sätze mit nur einer
         Präposition bekommen weiter Übung 6 und 7. */
      if (partikel.length < 2 || nomen.length < 2) return [];
      /* ⭐ Reihum nach Präposition (25.09.2026, Elias: „lasse auch bei den
         genitiv präpositionen immer durchrutieren sodass ich jede mal sehe") —
         die Präpositionen des Satzes tragen die Aufgabe in ihren Korb
         (uebungMischen), innerhalb davon wechseln die beiden Fragen ab. */
      const reihum = [...new Set(partikel.map(i => uebPraepKern(z[i].wort)))];
      return [
        /* Deutsch mit dazu, aus demselben Grund wie beim مُبْتَدَأ: die Frage
           stand hier nur auf Arabisch. */
        uebungSammel(partikel, 'Tippe alle حُرُوفُ جَرٍّ (Präpositionen) an.'),
        /* ⭐ Elias, 27.10.2026 (Eingang unterwegs): „Das „dadurch“ bezieht sich auf nichts
           Sichtbares in der Frage und ist verwirrend." Nicht einfach streichen: „Dann würde die
           Frage „alle Wörter im Genitiv“ lauten, und in Sätzen mit Idafa (muḍāf ilayh) zählt das
           Genitiv-Wort sonst als falsch, obwohl es im Genitiv steht." Sein neuer Text, das
           Arabische (ḥarfu jarrin) über Codepunkte: */
        uebungSammel(nomen, 'Tippe alle Wörter an, die durch eine Präposition ('
          + String.fromCodePoint(0x62D, 0x64E, 0x631, 0x652, 0x641, 0x64F, 0x20, 0x62C, 0x64E, 0x631, 0x64D, 0x651)
          + ') im Genitiv stehen.')
      ].map((a, k) => a && { ...a, reihum, grundArt: k ? 'nomen' : 'partikel' }).filter(Boolean);
    }
  },
  {
    id:'alle-majrur', nr:5, name:'Alle مَجْرُورٌ — Genitiv', art:'mehrfach',
    hinweis:'Genitiv steht nach einem حَرْفُ جَرٍّ, nach einem ظَرْفٌ, als مُضَافٌ إِلَيْهِ — und als نَعْتٌ zu einem Wort im Genitiv.',
    hinweisVerraet:true,
    baue(z){
      /* ⛔ Hier stand „— es ist genau eines." bzw. „— es sind N.". Elias am
         16.09.2026 an genau dieser Aufgabe: „außerdem muss man das auch
         schwerer machen". Die Anzahl verraten heißt: die übrigen Wörter
         wegstreichen und fertig. Jetzt über uebungSammel wie die anderen. */
      /* ⭐⭐ NUR NOCH SCHWERE AUFGABEN (25.09.2026) — Wortlaut bei
         uebGenitivGruende(): mindestens ZWEI Wörter im Genitiv aus mindestens
         ZWEI verschiedenen Gründen. Ein Satz mit einem einzigen Genitiv stellt
         hier keine Aufgabe mehr; Übung 4, 6 und 7 bekommen ihn weiter. Nach der
         Antwort steht an jedem Wort sein Grund („… die gründe warum es im
         gentiv ist"). Reihum nach Präposition: uebungMischen. Bewacht von
         werkzeuge/pruefe-satzmodus-aktuell.mjs (Teil F). */
      /* Ein mit wa- angeschlossenes Wort steht mit im Genitiv, die Zerlegung lässt seinen Fall offen; „neben“ und „im Namen“ beginnen mit bi- (24.12.2026). */
      if (z.some(t => /^Anschluss mit/.test(t.rolle) || UEB_BI_VERSTECKT.test(uebSkelett(t.wort)))) return [];
      const gen = uebGenitivGruende(z);
      const arten = new Set(gen.map(g => g.grund));
      if (gen.length < 2 || arten.size < 2) return [];
      const a = uebungSammel(gen.map(g => g.i), 'Tippe alle مَجْرُورٌ (Wörter im Genitiv) an.');
      return a ? [{ ...a, reihum: [...new Set(gen.map(g => g.ausloeser).filter(Boolean))],
                    grundArt: [...arten].sort().join('+'),
                    aufloesung: gen.map(g => g.text).join(' · ') }] : [];
    }
  },
  {
    id:'kasus', nr:6, name:'Welcher Fall?', art:'wahl',
    baue(z){
      return z.map((t,i)=>(t.erwartet && t.stimmt !== false && !t.manqus && (t.erwartet !== 'nasb' || uebNasbErlaubt(t))) ? {
        frage:'In welchem Fall steht das hervorgehobene Wort?',
        wortIdx:i, optionen:KASUS_WAHL, loesung:t.erwartet, grund:uebGrund(t),
        aufloesung:`${typeof rolleAnzeige === 'function' ? rolleAnzeige(t.rolle) : t.rolle} → ${KASUS[t.erwartet].ar} (${KASUS[t.erwartet].de})`
      } : null).filter(Boolean);
    }
  },
  {
    id:'haraka', nr:7, name:'Welche Endung?', art:'wahl',
    /* ⭐ Der nuetzlichste der dreizehn, und der einzige, in dem Elias die
       Endung PRODUZIEREN muss statt sie nur zu benennen. Genau das korrigiert
       der Lehrer im Unterricht laufend. Deshalb wird das Wort ohne sein
       Endzeichen gezeigt und die sechs echten Zeichen stehen zur Wahl -
       inklusive der Unterscheidung mit und ohne Tanwin. */
    /* ⛔ `aufgabe`, nicht `hinweis` (22.09.2026). Dieser Text SAGT die Aufgabe:
       ohne ihn sieht Elias ein Wort mit fehlendem Endzeichen und weiß nicht,
       was von ihm verlangt wird. Ihn erst nach dem Versuch zu zeigen hieße,
       die Übung ohne Fragestellung zu stellen. Elias: „7 haraka: Text ist die
       Aufgabenstellung, nicht ein Hinweis -> Feld in aufgabe umbenennen,
       bleibt immer sichtbar." Deshalb trägt Übung 7 kein `hinweisVerraet`. */
    aufgabe:'Das Wort steht ohne sein Endzeichen. Welches gehört dahin? Achte auch darauf, ob ein Tanwīn dazugehört.',
    baue(z){
      return z.map((t,i)=>{
        if (!t.erwartet || !t.gelesen || t.stimmt === false) return null;
        /* ⛔ DER REGELMÄSSIGE MÄNNLICHE PLURAL WIRD HIER NICHT GEFRAGT (04.10.2026).
           Bei ـُونَ / ـِينَ zeigt ein BUCHSTABE den Fall (Wāw oder Yāʾ), nicht
           das letzte Zeichen — das Fatha auf dem Nūn ist keine Fallendung. Der
           Zerleger behauptet dort deshalb nichts (`stimmt` bleibt null, siehe
           dualOderPlural in js/irab.js), und null ist nicht `false`: das Wort
           kam trotzdem dran. Gemessen am ersten Satz mit so einem Plural
           (mb1-68-2, «أَهُمْ مُجْتَهِدُونَ؟», Folge 25): die Übung fragte nach
           dem Endzeichen von مُجْتَهِدُونَ und wertete „Fatha" als richtig — bei
           einem Wort im rafʿ. Wie man den Fall am Plural erkennt, hat sein
           Lehrer noch nicht unterrichtet.
           ⚠️ Bewusst NICHT `stimmt !== true`: dieselbe Null trägt jedes Wort auf
           ـَانِ, und das sind bei ihm fast nur gewöhnliche Wörter im Genitiv
           (الْيَابَانِ), deren Kasra sehr wohl die Endung ist. Gemessen: die
           breite Fassung nahm 12 solche Aufgaben mit weg (955 → 941). Ein echter
           Dual (اِثْنَانِ) wurde damit weiter nach seinem Kasra gefragt. Seit dem
           20.12.2026 nicht mehr: der Dual ist unterrichtet (muthanna-bildung-01),
           dualWortart() in js/irab.js trennt ihn von الْيَابَانِ. */
        if (typeof dualWortart === 'function' && dualWortart(t.rein)) return null;
        if (/(ُونَ|ِينَ)$/.test(String(t.rein || ''))) return null;
        if (t.erwartet === 'nasb' && !uebNasbErlaubt(t)) return null;
        if (!HARAKA_WAHL.some(h=>h.wert === t.gelesen.zeichen)) return null;
        return {
          frage:'Welche Endung gehört an das hervorgehobene Wort?',
          wortIdx:i, ohneEndung:true, optionen:HARAKA_WAHL, loesung:t.gelesen.zeichen, grund:uebGrund(t),
          aufloesung:`${typeof rolleAnzeige === 'function' ? rolleAnzeige(t.rolle) : t.rolle} → ${KASUS[t.erwartet].ar}, also ${uebZeichenName(t.gelesen.zeichen)}: ${t.rein}`
            /* Die Alif-Regel gleich dazu, wo sie greift (tanwin-fath-alif-01, Folge 33, 1:34 und 29:10). */
            + (t.gelesen.zeichen === 'Fathatan' && UEB_KAM_ROLLEN.includes(t.rolle)
                ? (/ة/.test(String(t.rein || '')) ? ' — nach ة ohne Alif' : ' — unbestimmt und manṣūb, deshalb hinten ein Alif')
                : '')
        };
      }).filter(Boolean);
    }
  },
  {
    id:'wortart', nr:8, name:'اِسْمٌ / فِعْلٌ / حَرْفٌ — Wortart', art:'wahl',
    hinweis:'Im Arabischen zählen auch Adjektive, Adverbien und Ortsangaben als اِسْمٌ — تَحْتَ und هُنَا also auch.',
    hinweisVerraet:false,
    baue(z){
      return z.map((t,i)=>{
        const a = uebungWortart(t.wort);
        if (!a) return null;
        return {
          frage:'Welche Wortart hat das hervorgehobene Wort?',
          wortIdx:i, loesung:a,
          /* `wert` bleibt ohne Endung — damit vergleicht uebungWortart(); nur
             die Anzeige trägt seit dem 16.09.2026 die Endung. */
          optionen:[{wert:'اِسْم',text:'اِسْمٌ · Nomen'},{wert:'فِعْل',text:'فِعْلٌ · Verb'},{wert:'حَرْف',text:'حَرْفٌ · Partikel'}]
        };
      }).filter(Boolean);
    }
  },
  /* ⛔ „Bestimmt?" (bisher Nr. 9) ist ENTFERNT, 16.09.2026. Elias mit einem
     Bildschirmfoto der Aufgabe: „diese übung können wir komplett raus nehmen
     aus dem satzmodus weil das ist auch viel zu einfach" — und gleich danach:
     „die regel soll natürlich in der app bleiben aber die übung im satzmodus
     brauche ich nicht weil die ist viel zu leicht".
     Die Regel al-tanwin-tilgung-01 bleibt also, nur die Übung ist weg. Nicht
     wieder einbauen; test-satzmodus-schwerer.mjs bewacht beides. */
  {
    id:'regel', nr:9, name:'Welche Regel?', art:'wahl',
    /* Die Ablenker kommen aus DEMSELBEN Thema. Vier zufaellige Regelnamen aus
       73 waeren zu leicht: "Sonnen- und Mondbuchstaben" gegen "Iḍāfa" verraet
       sich schon am Wort. */
    hinweis:'Die falschen Antworten stammen aus demselben Thema — es reicht nicht, den Namen zu erkennen.',
    hinweisVerraet:false,
    baue(z, satz){
      /* ⛔ uebungKeineRegel(): was keine Regel ist, wird hier weder gefragt
         noch als falsche Antwort angeboten (Elias, 19.09.2026 — der Satz
         steht bei der Funktion). Die Markierung selbst bleibt im Satz-Modus. */
      const tags = ((typeof SENTENCE_TAGS!=='undefined' && SENTENCE_TAGS[satz.id]) || [])
        .map(t=>({ t, rule: GRAMMAR_RULES.find(r=>r.id===t.ruleId) }))
        .filter(x=>x.rule && !regelAusgeblendet(x.rule) && !uebungKeineRegel(x.rule) && x.t.matchText);
      const out = [];
      /* Vorlauf: welche Stelle im Satz traegt WIE VIELE Markierungen? Muss vor
         der Schleife stehen, weil jede Aufgabe die Antwort auf ihre eigene
         Stelle braucht. Dieselbe Suche wie unten, deshalb als Funktion. */
      const spanneVon = (mt)=>{
        const w = String(mt).trim().split(/\s+/);
        if (w.length === 1){
          let i = z.findIndex(zeile=>zeile.rein === mt);
          if (i < 0) i = z.findIndex(zeile=>zeile.wort.includes(mt));
          return i < 0 ? null : (i + '-' + i);
        }
        for (let s2 = 0; s2 + w.length <= z.length; s2++){
          let passt = true;
          for (let k = 0; k < w.length; k++){
            if (z[s2+k].rein !== w[k] && !z[s2+k].wort.includes(w[k])){ passt = false; break; }
          }
          if (passt) return s2 + '-' + (s2 + w.length - 1);
        }
        return null;
      };
      const belegteStellen = new Map();
      tags.forEach(({t})=>{
        const sp = spanneVon(t.matchText);
        if (sp) belegteStellen.set(sp, (belegteStellen.get(sp) || 0) + 1);
      });
      tags.forEach(({t, rule})=>{
        /* Die Markierung sitzt auf einem Textstueck, nicht auf einem Wortindex —
           gesucht ist das Wort, in dem sie steckt. Erst wortgleich, dann
           enthalten.

           ⭐ Seit dem 19.08.2026 auch als WORTFOLGE: eine Markierung ueber
           mehrere Woerter (فِي الْحَقِيبَةِ) wurde vorher uebersprungen — damit
           fielen 21 der 95 Regeln komplett aus diesem Modus heraus und
           bekaemen nie einen Messwert in vt_regelStand. Elias' Auswahl saehe
           sie als „nie geuebt", obwohl sie nie GEFRAGT werden konnten.
           Gesucht werden aufeinanderfolgende Woerter, deren `rein` (ohne
           Satzzeichen, mit Harakat) der Folge entspricht. */
        const mtWorte = String(t.matchText).trim().split(/\s+/);
        let idx = -1, bis = -1;
        if (mtWorte.length === 1){
          idx = z.findIndex(zeile=>zeile.rein === t.matchText);
          if (idx < 0) idx = z.findIndex(zeile=>zeile.wort.includes(t.matchText));
          bis = idx;
        } else {
          for (let s = 0; s + mtWorte.length <= z.length; s++){
            let passt = true;
            for (let k = 0; k < mtWorte.length; k++){
              if (z[s+k].rein !== mtWorte[k] && !z[s+k].wort.includes(mtWorte[k])){ passt = false; break; }
            }
            if (passt){ idx = s; bis = s + mtWorte.length - 1; break; }
          }
        }
        if (idx < 0) return;
        /* ⚠️ Traegt dasselbe Wort mehrere Markierungen, ist die Frage nicht
           beantwortbar - dann sind zwei Antworten gleich richtig. Beim ersten
           Lauf am 30.07.2026 kam genau das heraus: an هَذَا standen drei
           Regeln zur Wahl, die alle ueber هَذَا sprechen. Solche Woerter
           werden uebersprungen, nicht willkuerlich einer Regel zugeschlagen.

           ⛔ GEPRUEFT WURDE ABER NUR DER GLEICHE matchText — und das ist nicht
           dieselbe Frage (06.09.2026 gemessen). In 45774
           „أَهَذَا كِتَابٌ؟ نَعَم، هَذَا كِتَابٌ." stehen zwei
           VERSCHIEDENE Markierungen: marfu-grundfall-01 auf „كِتَابٌ" und
           fragepartikel-erforderlich-01 auf „؟". Beide landen auf demselben
           Wort — كِتَابٌ؟ enthaelt beides. Ergebnis: zweimal dieselbe
           hervorgehobene Stelle mit zwei verschiedenen richtigen Antworten.
           Was Elias auch waehlt, einmal heisst es falsch.

           Jetzt zaehlt die STELLE, nicht der Text. Genau ein Fall im Bestand
           (320 Aufgaben), aber es ist derselbe Mangel, den der Kommentar
           darueber schon beschreibt. [[gegenprobe_sagt_wo_nicht_was]] */
        if (tags.filter(x=>x.t.matchText === t.matchText).length > 1) return;
        if (belegteStellen.get(idx + '-' + bis) > 1) return;
        /* Und die Ablenker duerfen nicht selbst in diesem Satz markiert sein -
           sie waeren dann ebenfalls richtig, nur an einem anderen Wort. */
        const imSatz = new Set(tags.map(x=>x.rule.id));
        /* ⛔ Verraet der Name der richtigen Regel das Wort? Dann Ablenker
           bevorzugen, die es AUCH tragen — und wenn davon weniger als zwei
           zusammenkommen, die Aufgabe gar nicht bauen. Warum das so streng
           ist, steht bei uebungNameNennt(). */
        const hervorWorte = uebungHervorWorte(z, idx, bis);
        const nenntWort   = r => uebungNameNennt(r, hervorWorte);
        const verraet     = hervorWorte.length > 0 && nenntWort(rule);
        /* ⛔ Und keine, die an DIESER Stelle mit der richtigen gilt (27.10.2026,
           Elias' Fall bintu — Begründung bei uebungMitWahr()). */
        const aus = new Set([...imSatz, ...uebungMitWahr(rule, z, idx, bis)]);
        const ablenker = uebungAblenker(rule, 3, aus, verraet ? nenntWort : null);
        if (ablenker.length < 2) return;   // sonst ist es keine Wahl
        if (verraet && ablenker.filter(nenntWort).length < 2) return;
        const optionen = shuffle([rule, ...ablenker]).map(r=>({ wert:r.id, text:r.name }));
        out.push({
          frage: bis > idx ? 'Welche Regel wird an der hervorgehobenen Stelle sichtbar?'
                           : 'Welche Regel wird am hervorgehobenen Wort sichtbar?',
          wortIdx:idx, wortIdxBis: bis > idx ? bis : undefined,
          optionen, loesung:rule.id,
          /* ⭐ Traegt die Markierung eine Glosse, steht sie MIT in der
             Aufloesung (26.08.2026). Elias' Fall: an اسْمُكِ wird nach der
             Regel gefragt, und die Antwort "Die Besitzendungen" sagt ihm
             nicht, dass das ـكِ die WEIBLICHE Anrede ist — das deutsche
             "dein" hat gar kein Geschlecht, die Uebersetzung des Satzes
             traegt die Information also nirgends. Genau dafuer gibt es das
             Feld `bedeutung` an der Markierung. Ohne diese Zeile haette es
             im Satzmodus gewirkt und in der Uebung nicht, und das waere
             niemandem aufgefallen. [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
          aufloesung: t.bedeutung ? rule.name + ' — ' + t.bedeutung : rule.name,
          /* Fuer den Fortschritt je Regel (19.08.2026). Steht ausdruecklich
             als eigenes Feld da und nicht als `loesung`: `loesung` ist die
             richtige ANTWORT dieser Aufgabe, `regelId` die Regel, die hier
             geuebt wird. In diesem Modus sind sie dasselbe — in einem
             kuenftigen Modus muessen sie es nicht sein. */
          regelId:rule.id
        });
      });
      return out;
    }
  },
  {
    id:'genus', nr:10, name:'مُذَكَّر / مُؤَنَّث — Geschlecht', art:'wahl',
    /* ⭐ Elias' Widerspruch vom 30.07., als ich den Reiter "Weiblich" aus dem
       Themenfilter genommen hatte: "nein das soll rein, es gibt ja auch
       Ausnahmen und Verkettungen von maennlichen und weiblichen Begriffen, das
       ist schon wichtig." Beides gilt gleichzeitig und ist kein Widerspruch:
       durchBLAETTERN wollte er das Thema nicht, GEPRUEFT werden schon. */
    /* ⛔ Der klarste Fall von `hinweisVerraet:true`: die fünf Wörter im
       Hinweis SIND die Wörter, nach denen gefragt wird. Wer den Hinweis vor
       dem Versuch liest, muss nichts mehr wissen. Genau diesen Fall fängt die
       zweite Zusicherung von `werkzeuge/pruefe-hinweise.mjs` mechanisch. */
    hinweis:'Meist zeigt ة das Weibliche an — aber nicht immer. Länder, يَدٌ, عَيْنٌ, أُذُنٌ, رِجْلٌ und بِنْتٌ sind weiblich ohne ة.',
    hinweisVerraet:true,
    baue(z){
      return z.map((t,i)=>{
        const v = uebungVokabel(t.wort);
        if (!v || !v.gender || uebungBeideGeschlechter(t.wort)) return null;
        /* ⛔⛔ GEFRAGT IST DAS WORT IM SATZ, NICHT DIE LEXIKONFORM.

           Elias am 06.09.2026 an اللُّغَةُ الْعَرَبِيَّةُ سَهْلَةٌ: „ich habe
           weiblich angetippt und mir wurde gesagt das es falsch ist. aber in
           diesem kontext ist das wort doch weiblich wegen ta marbuta und dem
           kontext des satzes. ja sahlun ist in seiner grundform männlich aber
           in diesem satz ist er weiblich."

           Er hat recht, und die Daten belegen es: سَهْلٌ traegt
           femSg: "سَهْلَةٌ" — genau die Form, die im Satz steht. Die Uebung
           las aber `v.gender` der GRUNDFORM und antwortete „maennlich", obwohl
           die Frage lautet „Ist das hervorgehobene Wort …?".

           ⚠️ Nicht einfach „hat ة also weiblich": مَاennliche Namen auf Taʾ
           marbuta (أُسَامَةُ, حَمْزَةُ) und خَلِيفَة waeren dann falsch. Deshalb
           wird gegen die GEPFLEGTEN weiblichen Formen verglichen — steht das
           Satzwort dort, ist es die abgeleitete Form; sonst gilt das Lexikon.
           [[form_sagt_nicht_welche_beziehung]] */
        /* ⚠️ Ohne Satzzeichen: t.wort ist das Wort SAMT Punkt, und in der
           Aufloesung stand dann „سَهْلَةٌ. ist die weibliche Form". */
        const satzform = String(t.wort || '').replace(/[.،؟!«»:؛]+$/, '');
        const gleich = (a, b) => a && b && wortKern(a) === wortKern(b);
        const gepflegteForm = gleich(satzform, v.femSg) || gleich(satzform, v.femPl);
        /* ⛔⛔ UND der Fall, den `femSg` NICHT abdeckt — der eigentliche Fehler.

           Nach Elias' Satz „der fehler soll nicht mehr da sein" ueber alle 507
           Aufgaben nachgemessen (06.09.2026). Der femSg-Vergleich allein deckte
           43 ab; uebrig blieb einer, und er war falsch gewertet:
           „لِي أُخْتٌ وَاحِدَةٌ" — وَاحِدَةٌ steht in den Daten als `pl` von
           وَاحِدٌ, also greift weder `femSg` noch `femPl`, und die Uebung
           antwortete „maennlich".

           Ein gepflegtes Feld ist also keine Bedingung mehr: traegt die
           Satzform ein ة, das die Lexikonform NICHT hat, ist sie die
           abgeleitete weibliche Form. Damit haengt die Antwort an dem, was
           dasteht, statt an der Vollstaendigkeit der Daten.

           ⚠️ Die zweite Haelfte der Bedingung ist die wichtige: خَلِيفَةٌ,
           أُسَامَةُ und حَمْزَةُ tragen das ة schon im Lexikon und bleiben
           maennlich. Gepruefte Wirkung: genau eine Aufgabe aendert sich. */
        const abgeleitetesTa = !gleich(satzform, v.ar) && !gleich(satzform, v.sg)
          && /ة$/.test(uebungNackt(satzform)) && !/ة$/.test(uebungNackt(v.ar));
        const istFemForm = gepflegteForm || abgeleitetesTa;
        const weiblich = istFemForm || v.gender === 'feminine';
        /* Woran es liegt, wird BENANNT — und nur, wenn es wirklich daran
           liegt. „weil das Wort davor es ist" stimmte bei einem مُضَاف إِلَيْه
           nicht, siehe uebungBezugswort(). */
        const bezug = uebungBezugswort(z, i, weiblich);
        /* ⚠️ „Ausnahme ohne ة" gilt nur fuer NOMEN. Seit dem 05.09.2026 tragen
           auch die acht eindeutigen Personalpronomen ein `gender` (هِيَ, هُنَّ,
           أَنْتِ, أَنْتُنَّ weiblich) — sie haben nie ein ة, und „eine der
           Ausnahmen, die man mitlernen muss" waere dort schlicht falsch: ihr
           Geschlecht steht im Wort selbst, nicht in einer Endung. */
        const hatTa = /ة/.test(String(v.ar).replace(/[ً-ْٰـ]/g,'')) || v.type !== 'noun';
        return {
          frage:'Ist das hervorgehobene Wort مُذَكَّر oder مُؤَنَّث?',
          wortIdx:i, loesung:weiblich ? 'f' : 'm',
          optionen:[{wert:'m',text:'مُذَكَّر · männlich'},{wert:'f',text:'مُؤَنَّث · weiblich'}],
          /* Dass es eine Ausnahme ist, gehoert in die Aufloesung und nicht in
             die Frage - in der Frage waere es die Antwort.
             ⭐ Bei einer abgeleiteten Form nennt die Aufloesung BEIDE Formen.
             Vorher stand dort nur die Grundform („سَهْلٌ — leicht"), obwohl im
             Satz سَهْلَةٌ steht — das las sich wie ein Widerspruch zur eigenen
             Antwort. [[zitierform_ist_nicht_satzkontext]] */
          aufloesung: istFemForm
            ? (bezug
                ? `${satzform} ist die weibliche Form von ${v.ar} (${v.de}) — hier weiblich wegen ${bezug}.`
                : `${satzform} ist die weibliche Form von ${v.ar} (${v.de}).`)
            : (weiblich && !hatTa)
              ? `${v.ar} (${v.de}) ist weiblich OHNE ة — eine der Ausnahmen, die man mitlernen muss.`
              : `${v.ar} — ${v.de}`
        };
      }).filter(Boolean);
    }
  },
  {
    id:'isara', nr:11, name:'هَذَا / ذَلِكَ — alle Hinweiswörter', art:'wahl',
    hinweis:'Das Hinweiswort richtet sich nach Geschlecht und Zahl des Wortes danach. Ob nah oder fern, zeigt die deutsche Zeile.',
    /* Diese Wörter der deutschen Zeile bleiben lesbar (renderUebung) — dieselben,
       an denen deNah/deFern unten nah und fern ablesen. */
    deKlar: /^(dies(e|er|es|en|em)?|jen(e|er|es|en|em)?|hier|dort)[.,;:!?]*$/i,
    hinweisVerraet:false,
    /* ⭐⭐ SEIT 24.09.2026 ALLE HINWEISWÖRTER SEINER KARTE, nicht nur zwei.
       Elias: „die 11te übung bei satzmodus hat bisher nur hadha und hadhihi
       aber eigentlich könnte man das mit all diesen hinweiswörtern erweitern
       sodass ich nicht nur zwei übe." Gemessen vorher: 141 Aufgaben, und JEDE
       bot genau zwei Wörter zur Wahl (هَذَا/هَذِهِ oder ذَلِكَ/تِلْكَ).

       Die zehn Formen kommen aus seiner Karte „Ism al-išāra" (FOLGE19_KARTEN,
       f19-isara: Nah und Fern, je Singular m./f., Dual m./f., Plural) — dazu
       jede Karteikarte, die er abgefragt wird und die „dies…"/„jen…" heißt.

       ⛔ Zur Wahl steht nur, was man AM SATZ entscheiden kann:
       - nah oder fern verrät der arabische Satz nicht (هَذَا بَيْتٌ und
         ذَلِكَ بَيْتٌ sind beide richtig). Die andere Entfernung steht deshalb
         nur zur Wahl, wenn die deutsche Zeile sie nennt (dies…/hier bzw.
         jen…/dort) — die deutsche Zeile steht in jeder Übung darunter.
       - Dual und Plural stehen als Ablenker nur, wenn das Wort danach
         eindeutig Einzahl ist, oder wenn die Lösung selbst Dual/Plural ist.
         Sonst wäre هَذِهِ vor einem Sachplural (كُتُبٌ) eine Falle. */
    baue(z, satz){
      const glieder = uebGruppe('f19-isara', w => /^(dies|jen)/i.test(String(w.de || '').trim()));
      if (glieder.length < 2) return [];
      const zahl = g => /beide/i.test(g.de) ? 'dual' : (/plural|\bpl\b/i.test(g.de) ? 'plural' : 'sg');
      const fern = g => g.gruppe === 'Fern' || (g.gruppe === 'Karte' && /^jen/i.test(g.de));
      const de = String((satz && satz.sentDe) || '');
      const deFern = /\b(jen(e|er|es|en|em)?|dort)\b/i.test(de);
      const deNah = /\b(dies(e|er|es|en|em)?|hier)\b/i.test(de);
      const out = [];
      z.forEach((t,i)=>{
        /* Ohne ein Wort danach gibt es nichts, woran man es erkennen koennte. */
        if (!z[i+1]) return;
        const tr = uebTreffer(t.rein, glieder);
        if (!tr) return;
        /* „dieses Messer“ geht männlich und weiblich, solange kein Adjektiv es zeigt (24.12.2026). */
        if (uebungBeideGeschlechter(z[i+1].wort) && !(z[i+2] && /^نَعْت/.test(z[i+2].rolle))) return;
        const L = tr.glied, lFern = fern(L);
        const deSagt = lFern ? (deFern && !deNah) : (deNah && !deFern);
        const einzahl = uebKlarEinzahl(z[i+1]);
        const wahl = glieder.filter(g => g === L
          || ((fern(g) === lFern || deSagt) && (zahl(L) !== 'sg' || zahl(g) === 'sg' || einzahl)));
        if (wahl.length < 2) return;
        out.push({
          frage:'Welches Hinweiswort gehört hierhin?',
          wortIdx:i, verdeckt:true,
          loesung: L.form,
          optionen: wahl.map(g => ({ wert:g.form, text: tr.vorsatz + g.form, kuerzel: uebFormKuerzel(g.form) })),
          aufloesung:`Es geht um ${z[i+1].rein}: ${L.form} heißt „${L.de}" (${lFern ? 'fern' : 'nah'}).`
        });
      });
      return out;
    }
  },
  {
    id:'fem-form', nr:12, name:'صَغِيرٌ / صَغِيرَةٌ — weibliche Form', art:'wahl',
    hinweis:'Männliche oder weibliche Form? Die Antwort steht im Wort davor — oder im Hinweiswort.',
    hinweisVerraet:false,
    baue(z){
      return z.map((t,i)=>{
        const v = uebungVokabel(t.wort);
        if (!v || !v.femSg) return null;
        /* Stehen zwei Formen auf der Karte, zählt die erste, die nicht zugleich die männliche ist; beide Antworten enden gleich (24.12.2026). */
        const teile = x => String(x || '').split(/\s*[|/]\s*/).filter(Boolean);
        const maennlich = teile(v.sg || v.ar)[0], weiblich = teile(v.femSg).find(f => uebungOhneEndung(f) !== uebungOhneEndung(maennlich));
        if (!maennlich || !weiblich) return null;
        const ungleich = /[\u064B-\u064D]$/.test(maennlich) !== /[\u064B-\u064D]$/.test(weiblich), zeig = f => ungleich ? f.replace(/[\u064B-\u0650]$/, '') : f;
        const formen = uebungKandidaten(t.wort);
        const istWeiblich = formen.includes(uebungOhneEndung(weiblich));
        const istMaennlich = formen.includes(uebungOhneEndung(maennlich));
        /* Nur fragen, wenn eindeutig ist, WELCHE der beiden Formen dasteht. */
        if (istWeiblich === istMaennlich) return null;
        /* ⛔⛔ UND nur fragen, wenn die Antwort AM SATZ ablesbar ist.

           Das Wort ist verdeckt — wer raten soll, braucht einen Anhaltspunkt.
           Bei „هَذِهِ سَيَّارَةُ الْمُدِيرِ" gibt es keinen: الْمُدِيرِ ist
           مُضَاف إِلَيْه, مُدِيرَةٌ waere genauso richtig. Die Aufgabe stand
           trotzdem da, mit der falschen Begruendung „Es richtet sich nach
           سَيَّارَةُ." — sie nannte einfach den linken Nachbarn.

           Am 06.09.2026 gemessen: 31 der 199 Aufgaben waren so gebaut, 11
           davon mit dieser irrefuehrenden Begruendung. Sie fallen jetzt weg;
           168 bleiben. [[bedingung_wird_durch_die_handlung_ungueltig]] */
        const bezug = uebungBezugswort(z, i, istWeiblich);
        if (!bezug || z.some((n, k) => k !== i && uebungBeideGeschlechter(n.wort))) return null;
        return {
          frage:'Welche Form gehört hierhin?',
          wortIdx:i, verdeckt:true,
          loesung: istWeiblich ? 'f' : 'm',
          optionen:[{wert:'m',text:zeig(maennlich)},{wert:'f',text:zeig(weiblich)}],
          aufloesung: `Es richtet sich nach ${bezug}.`
        };
      }).filter(Boolean);
    }
  },
  /* ⭐⭐ FRAGEWORT EINSETZEN — Elias am 24.09.2026, 22:49, mit Bild der Karte
     „wann": „wie wäre es mit einem satzmodus übung wo ich die passenden
     fragewörter in den satz einfügen muss und zur auswahl halt alle die ich
     habe und natürlich soll auch das immer aktuell bleiben also wenn ich neue
     lerne dann die auch impimentieren sobald sie da sind".
     Die Auswahl: seine Karte „Fragewörter" (f19-fragen) plus jede Karteikarte,
     die er abgefragt wird und die ein Fragewort ist — gelesen bei jedem
     Aufbau (uebGruppe oben), deshalb kommen neue von selbst dazu.
     ⛔ Drei Fallen, alle drei hier abgefangen:
     - „was?" heißt مَا UND مَاذَا — zwei richtige Antworten wären keine
       Aufgabe. Steht eins als Lösung, fehlt das andere in der Auswahl.
     - مِنْ أَيْنَ („woher") und إِلَى أَيْنَ („wohin") sind zwei Wörter; dort
       wird أَيْنَ nicht gefragt, weil es allein „wo" hieße.
     - مَا ist auch die Verneinung. Gefragt wird nur in einem Fragesatz. */
  {
    id:'fragewort', nr:13, name:'مَنْ / مَا / أَيْنَ … — Fragewort einsetzen', art:'wahl',
    hinweis:'Welches Fragewort gehört hierhin? Die deutsche Zeile sagt, wonach gefragt wird.',
    deKlar: /^(wer|wen|wem|wessen|was|wo|woher|wohin|wie|viele|wann|warum|weshalb|wieso|welche[rsnm]?|ob)[.,;:!?]*$/i,
    hinweisVerraet:false,
    baue(z, satz){
      const frage = /[؟?]\s*$/.test(String((satz && satz.sentAr) || ''))
        || /\?\s*$/.test(String((satz && satz.sentDe) || ''));
      if (!frage) return [];
      const glieder = uebGruppe('f19-fragen', w => {
        const de = String(w.de || '').trim();
        return /\?\s*$/.test(de)
          || (w.type === 'particle' && de.split(/[\/;,]/).some(x => UEB_FRAGE_DE.test(x.trim())));
      });
      const out = [];
      z.forEach((t,i)=>{
        const tr = uebTreffer(t.rein, glieder);
        if (!tr) return;
        const L = tr.glied;
        const davor = i > 0 ? uebSkelett(z[i-1].rein) : '';
        if (L.skelett === 'اين' && ['من', 'الى', 'الي'].includes(davor)) return;
        const bed = uebBedeutung(L.de);
        /* „Was ist die Zahl der …?“ heißt auf Deutsch „Wie viele …?“: dort passt auch „wie viele“ (24.12.2026). */
        const mass = L.skelett === 'ما' && z[i+1] && /^(عدد|عمر|طول|قيمة|مقدار|حجم)/.test(uebSkelett(z[i+1].wort));
        const wahl = glieder.filter(g => g === L || (uebBedeutung(g.de) !== bed && !(mass && g.skelett === 'كم')));
        if (wahl.length < 2) return;
        out.push({
          frage:'Welches Fragewort gehört hierhin?',
          wortIdx:i, verdeckt:true,
          loesung: L.form,
          optionen: wahl.map(g => ({ wert:g.form, text: tr.vorsatz + g.form })),
          aufloesung:`${L.form} heißt „${L.de}".`
        });
      });
      return out;
    }
  },
  /* ⭐⭐ PRONOMEN EINSETZEN — Elias am 24.09.2026, 22:55, mit Bild seiner Karte
     „الضمائر · Pronomen": „ein satzmodus übung die auch gut wäre, wäre wenn ich
     die jeweilis passenden pronomen in den satz einfügen muss und zur auswahl
     halt alle die ich habe und natürlich soll auch das immer aktuell bleiben".
     Die Auswahl: die zwölf Pronomen seiner Karte (f19-pronomen) plus jede
     Karteikarte vom Typ Pronomen, die er abgefragt wird.
     ⛔ „sie", „du" und „ihr" sind im Deutschen mehrdeutig (هِيَ/هُمْ/هُنَّ,
     أَنْتَ/أَنْتِ …). Dann wird nur gefragt, wenn das Wort danach Geschlecht
     oder Zahl zeigt — sonst wäre die Lösung geraten. */
  {
    id:'pronomen', nr:14, name:'هُوَ / هِيَ / أَنْتَ … — Pronomen einsetzen', art:'wahl',
    /* ⭐ Die Knöpfe laufen von RECHTS nach links (25.09.2026). Elias mit Bild:
       „kannst du mit huwa beginnen ganz rechts oben und dann der reihe nach so
       wie du es hier auch hast weiter machen aber halt einfach andersherum …
       ich will halt huwa, hiya, huma usw". Reihenfolge bleibt, nur gespiegelt. */
    optionenRtl: true,
    hinweis:'Welches Pronomen gehört hierhin? Person, Geschlecht und Zahl zeigen das Wort danach und die deutsche Zeile.',
    deKlar: /^(ich|du|er|sie|es|wir|ihr)[.,;:!?]*$/i,
    hinweisVerraet:false,
    baue(z){
      const glieder = uebGruppe('f19-pronomen', w => w.type === 'pronoun'
        && /^(ich|du|er|sie|es|wir|ihr)\b/i.test(String(w.de || '').trim()));
      if (glieder.length < 2) return [];
      const out = [];
      z.forEach((t,i)=>{
        const tr = uebTreffer(t.rein, glieder);
        if (!tr) return;
        const L = tr.glied;
        let verb = null;
        if (/^(sie|du|ihr)\b/i.test(L.de)){
          const n = z[i+1];
          if (!n) return;
          const nomen = typeof uebungIstWeiblichImSatz === 'function' && uebungIstWeiblichImSatz(n.wort) !== null;
          /* Sonst das Verb danach (uebMadiPronomen, oben): seine Endung muss
             genau zu DIESEM Pronomen gehören. */
          const m = nomen ? null : uebMadiPronomen(n.wort);
          if (!nomen && !(m && m.p === String(L.form).normalize('NFC'))) return;
          if (m) verb = { wort: n.rein, endung: 'ـ' + m.e };
        }
        out.push({
          frage:'Welches Pronomen gehört hierhin?',
          wortIdx:i, verdeckt:true,
          loesung: L.form,
          optionen: glieder.map(g => ({ wert:g.form, text: tr.vorsatz + g.form, kuerzel: uebFormKuerzel(g.form) })),
          aufloesung:`${L.form} heißt „${L.de}".` + (verb ? ` Das Verb ${verb.wort} endet auf ${verb.endung}.` : '')
        });
      });
      return out;
    }
  },
  /* ⭐⭐ ENDUNG EINSETZEN — Elias am 25.09.2026 (Wortlaut bei uebEndungGlieder
     oben): „wo ich die richtigen endungen hinzufügen muss wie zb ki für frau
     oder ha und hu usw.. also halt alle die bisher zur auswahl stehen".
     Das Wort steht ohne Endung da (قَلَمـ), zur Wahl stehen seine Endungen.
     ⛔ Drei Fallen, alle drei hier abgefangen:
     - „dein" sagt nicht, ob ein Mann oder eine Frau gemeint ist (ـكَ/ـكِ) —
       dann steht der Zusatz seiner Karte in der Frage („zu einer Frau").
     - Steht dasselbe Wort mit derselben Endung zweimal im Satz (مَعَهُ …
       مَعَهُ), verriete das zweite die Lösung: es steht dann auch ohne Endung
       da, und aus dem Paar wird EINE Aufgabe.
     - An Präpositionen hängen dieselben Endungen (لِي, فِيهَا, مَعَهُ) — sie
       werden mitgefragt; die deutsche Zeile sagt dort „mir", „darin", „mit ihm". */
  {
    id:'endungen', nr:15, name:'ـكِ / ـهَا / ـهُ … — Endung einsetzen', art:'wahl',
    /* Wie Übung 14: die Knöpfe von rechts nach links, in der Reihenfolge seiner
       Karte (ـِي, ـكَ, ـكِ, ـهُ, ـهَا) — seine Worte dort: „huwa, hiya, huma usw". */
    optionenRtl: true,
    hinweis:'Wer ist gemeint — ich, du, er oder sie? Das zeigt die deutsche Zeile.',
    deKlar: /^((mein|dein|sein|ihr|unser|eur|euer)(e|en|em|er|es)?|ich|du|er|sie|mir|dir|ihm|ihn|mich|dich|darin)[.,;:!?]*$/i,
    hinweisVerraet:false,
    baue(z){
      const glieder = uebEndungGlieder();
      if (glieder.length < 2) return [];
      const stellen = z.map(t => uebEndungStelle(t, glieder));
      const schluessel = st => uebEndungSkelett(st.stamm) + '|' + st.glied.form;
      const erledigt = new Set(), out = [];
      stellen.forEach((st, i) => {
        if (!st || erledigt.has(i)) return;
        const L = st.glied;
        const zwillinge = stellen.map((x, j) => (j !== i && x && schluessel(x) === schluessel(st)) ? j : -1).filter(j => j >= 0);
        zwillinge.forEach(j => erledigt.add(j));
        let zusatz = '';
        if (glieder.filter(g => g.bed && g.bed === L.bed).length > 1){
          /* Ohne Angabe, wer angesprochen ist, wäre die Lösung geraten. */
          if (!/^zu\s/i.test(L.zusatz)) return;
          zusatz = ` Gesprochen wird ${L.zusatz}.`;
        }
        /* Das Satzzeichen dahinter bleibt stehen (أَيْنَ أَبُوـ؟) — das „?" sagt
           mit, was für ein Satz das ist. Gemessen im eigenen Tab: ohne es fehlte
           das Fragezeichen, bis er geantwortet hatte. */
        const ohneSuffix = {};
        [i, ...zwillinge].forEach(j => { ohneSuffix[j] = stellen[j].vorsatz + stellen[j].stamm + 'ـ'
          + ((String(z[j].wort || '').match(/[.،؟?!:؛]+$/) || [''])[0]); });
        out.push({
          frage:'Welche Endung gehört an das hervorgehobene Wort?' + zusatz,
          wortIdx:i, ohneSuffix,
          loesung: L.form,
          optionen: glieder.map(g => ({ wert:g.form, text:g.form, kuerzel: uebFormKuerzel(g.form) })),
          aufloesung:`So heißt es: ${z[i].rein}. ${L.form} ist ${L.de}.`,
          warum: L.regel || undefined
        });
      });
      return out;
    }
  },
  /* ⭐⭐ PLURAL — Elias am 04.10.2026, nach Folge 25 (MB1 Kapitel 13): „wurde
     schon neue satzmodus übung gebaut für den plural der heute gemacht wurde
     im video?" Dazu sein Dauerauftrag vom 24.09.2026: „ich möchte das das
     automatisch geguckt wird ob man den satzmodus mit etwas erweitern kann."

     Was sein Lehrer in der Folge macht, ist die Vorlage: an jedem Plural des
     Dialogs fragt er „Was haben wir für eine Pluralform?" (13:24), und er gibt
     den Rat, die Mehrzahl mit jedem Wort mitzulernen (20:10) — denselben Rat
     gibt der Schlüssel zu Band 1 in Lektion 13.

     ⛔ Die Gestaltung ist MEINE (04.10.2026). Er hat sie am 05.10.2026
     bestätigt — auf meine offene Frage, „ob die Plural-Übung so bleiben
     soll", kam: „ist okay". Im Einzelnen:
     - Gefragt wird am Wort IM SATZ. Gemessen an seiner Auswahl stehen nur 5
       Satzwörter selbst in der Mehrzahl — eine Übung nur an Plural-Sätzen
       hätte keinen Stoff. 657 Stellen in 345 von 440 Sätzen tragen aber ein
       Wort, dessen Karte eine eindeutige Mehrzahl hat. Steht die Einzahl im
       Satz, muss er die Mehrzahl von der Karte wissen; steht die Mehrzahl
       selbst da, liest er ihr Ende — genau die Abfrage des Lehrers. Mit jedem
       neuen Plural-Satz wächst der zweite Teil von selbst.
     - Drei feste Antworten, keine Formen zur Wahl. Eine selbst gebildete
       falsche Form kann zufällig richtig sein (طَالِبُونَ gibt es), und die
       Mehrzahl eines ANDEREN Wortes erkennt man schon an den Buchstaben.
     - Die Auflösung nennt immer Einzahl und Mehrzahl von der Karte: jede
       Aufgabe zeigt die Form, die mitgelernt werden soll.
     - Was sich nicht sauber einordnen lässt, wird nicht gefragt (uebPluralArt).

     ⚠️ NUMMER 16, und Übersetzen und Satzbau rücken auf 17 und 18 — wie am
     25.09.2026, als die Endungen dazukamen. Auf dem Bildschirm stehen die
     Übungen nach Gruppen (UEB_GRUPPEN), und dort müssen die Nummern
     durchlaufen: eine Auswahl-Übung mit der Nummer 18 stünde zwischen 15 und
     16 (test-satzmodus-schwerer.mjs). `teilRang` sorgt dafür, dass sie trotz
     der kleineren Nummer als LETZTE auf seine zwei Teile verteilt wird —
     siehe satzTeile(). Bewacht von test-plural-uebung.mjs. */
  {
    id:'plural', nr:16, name:'مُدَرِّسُونَ / طُلَّابٌ — Welcher Plural?', art:'wahl',
    teilRang:99,
    /* Der Hinweis nennt die drei Enden NICHT: steht die Mehrzahl selbst im
       Satz, wäre das die Lösung. Er sagt nur, wohin man sehen soll. */
    hinweis:'Denk an die Mehrzahl des Wortes, wie sie auf deiner Karte steht — und sieh auf ihr Ende.',
    hinweisVerraet:false,
    baue(z){
      return z.map((t,i)=>{
        const v = uebungVokabel(t.wort);
        const art = uebPluralArt(v);
        /* ⛔ Nur Karten, die er schon gesehen hat (uebGesehen() bei uebGruppe, 20.10.2026). */
        if (!art || !uebGesehen(v)) return null;
        /* Nur fragen, wenn eindeutig ist, WELCHE Form dasteht: die Einzahl der
           Karte oder ihre Mehrzahl. Die weibliche Form eines Adjektivs
           (كَبِيرَةٌ) findet zwar die Karte, ist aber keins von beiden — ihre
           Mehrzahl wäre eine andere als die auf der Karte. */
        const formen = uebungKandidaten(t.wort);
        const istMehrzahl = formen.includes(uebungOhneEndung(v.pl));
        const istEinzahl = formen.includes(uebungOhneEndung(v.sg || v.ar)) || formen.includes(uebungOhneEndung(v.ar));
        if (istMehrzahl === istEinzahl) return null;
        /* ⛔ DIE FRAGE SAGT, WELCHE FORM IM SATZ STEHT (19.10.2026). Bis dahin hieß es nur
           „Welchen Plural hat das hervorgehobene Wort?" gegen „Welche Art Plural ist das
           hervorgehobene Wort?". Elias, mit Bild von «al-bābu mughlaqun.» (mb1-37-2), Antwort
           „gebrochen": „das ist falsch" und auf meine Rückfrage „die pluralform ist entweder
           falsch oder ungerade weil sie endet nicht mit waw und nun". Er hatte den SINGULAR im
           Satz für die Pluralform gehalten und die Probe seines Lehrers auf ihn angewandt —
           der Unterschied „hat" / „ist" war zu klein. Jetzt steht er im ersten Satz, und die
           Auflösung nennt beide Formen beim Namen. Bewacht von test-plural-uebung.mjs (5, 7). */
        return {
          frage: istMehrzahl ? 'Das hervorgehobene Wort steht im Plural. Welche Art Plural ist es?'
                             : 'Das hervorgehobene Wort steht im Singular. Denk an seinen Plural: Welche Art ist er?',
          wortIdx:i, loesung:art, optionen:UEB_PLURAL_WAHL,
          aufloesung:`Singular ${v.sg || v.ar} → Plural ${v.pl} (${v.de}): ${UEB_PLURAL_GRUND[art]}`
        };
      }).filter(Boolean);
    }
  },
  /* ⭐⭐ VERB EINSETZEN — Elias am 12.10.2026: „ich brauche auch eine sätze
     übung fürs konjugieren, tüftle eine sehr gute übung dafür aus". Auftrag,
     Belege und was davon MEINE Entscheidung ist, stehen bei UEB_VERB_PERSONEN
     oben. Dies ist Stufe 1 („Auswählen"); die Stufen 2 („Umformen" wie im Buch,
     Kapitel 13, Aufgabe 4) und 3 („Selbst bilden") sind ihm gezeigt, aber noch
     nicht gebaut — er wollte zuerst diese sehen.

     Das Gegenstück zu Übung 14: dort fehlt das Pronomen und das Verb steht da,
     hier fehlt das Verb. Zur Wahl stehen vier Formen DESSELBEN Verbs.
     ⛔ Vier Fallen, alle hier abgefangen:
     - Wer handelt, muss im Satz stehen: ein Pronomen oder ein Nomen (beim
       Zerleger مُبْتَدَأ oder فَاعِل). Steht keins da (مَتَى ذَهَبْتَ؟), sagt
       es die Frage dazu („Gemeint ist: du (männlich)") — sonst wäre zwischen
       ـْتَ und ـْتِ geraten.
     - Steht dieselbe Form zweimal im Satz (مَنْ خَرَجَ مَعَهُ؟ خَرَجَ مَعَهُ
       عَمِّي), verriete die zweite die Lösung: beide sind Lücke, und aus dem
       Paar wird EINE Aufgabe (wie in Übung 15).
     - Ein Nomen in der Mehrzahl HINTER dem Verb: das Verb bleibt dort in der
       Einzahl. Das hat der Unterricht noch nicht gebracht — keine Aufgabe.
     - Lösung und Auswahl tragen die PERSON als Wert ('hum'), nicht die Form:
       so zählt „je Antwort gleich viele" je Endung und nicht je Verb, und
       ذَهَبُوا und خَرَجُوا sind dieselbe Antwort.

     ⭐ Nach der Antwort steht das Dreierpaket seines Lehrers da, die gefragte
     Form umrandet (a.paket, gezeichnet in renderUebung). Bei einer falschen
     Wahl sagt ein Satz zuerst, wozu die GEWÄHLTE Form gehört (o.falsch).
     ⭐ `falschNochmal`: was falsch war, kommt in derselben Runde nach drei
     anderen Aufgaben noch einmal, höchstens zweimal (uebungAuswerten). Über
     mehrere Tage merkt sich die Übung es NOCH NICHT — das ist ihm so gesagt.

     ⚠️ NUMMER 17, Übersetzen und Satzbau rücken auf 18 und 19 — wie bei der
     Plural-Übung (04.10.2026), und aus demselben Grund: die Nummern laufen auf
     dem Bildschirm nach Gruppen durch. `teilRang:100` (größer als die 99 der
     Plural-Übung): sie wird als LETZTE auf seine zwei Teile verteilt, damit
     keine andere den Teil wechselt. Und sie steht nie im selben Teil wie
     Übung 14 (VERWANDT in satzTeile()) — beide fragen an denselben Sätzen
     seiner Pronomen-Karten. Bewacht von test-verb-einsetzen.mjs. */
  {
    id:'verb-einsetzen', nr:17, name:'ذَهَبَ / ذَهَبَتْ / ذَهَبُوا … — Verb einsetzen', art:'wahl',
    teilRang:100,
    /* Wie Übung 14 und 15: die Knöpfe von rechts nach links, in der Reihenfolge
       der Dreierpakete (هُوَ, هُمَا, هُمْ …). */
    optionenRtl: true,
    falschNochmal: 3,
    hinweis:'Wer handelt? Das zeigt ein Wort im Satz — ein Pronomen wie هُمْ oder ein Nomen wie الطُّلَّابُ — oder die Frage darüber.',
    deKlar: /^(ich|du|er|sie|es|wir|ihr)[.,;:!?]*$/i,
    hinweisVerraet:false,
    baue(z){
      const stellen = z.map(t => (/^فِعْل/.test(String((t && t.rolle) || '')) ? uebVerbTreffer(t.wort) : null));
      if (!stellen.some(Boolean)) return [];
      const hatAnker = z.some((t, j) => !stellen[j] && /^(فَاعِل|مُبْتَدَأ)/.test(String((t && t.rolle) || '')));
      const erledigt = new Set(), out = [];
      stellen.forEach((st, i) => {
        if (!st || erledigt.has(i)) return;
        const zwillinge = stellen.map((x, j) => (j !== i && x && x.verb === st.verb && x.person === st.person) ? j : -1).filter(j => j >= 0);
        zwillinge.forEach(j => erledigt.add(j));
        const danach = z[i + 1];
        if (danach && /^فَاعِل/.test(String(danach.rolle || '')) && uebVerbMehrzahlDanach(danach)) return;
        const P = st.person, formen = st.verb.formen;
        const luecke = {};
        [i, ...zwillinge].forEach(j => { luecke[j] = stellen[j].vorsatz + '____' + stellen[j].satzzeichen; });
        const pk = UEB_VERB_PAKETE[P.paket];
        out.push({
          frage: 'Welche Form des Verbs gehört in die Lücke?' + (hatAnker ? '' : ` Gemeint ist: ${P.de}.`),
          wortIdx:i, ohneSuffix: luecke,
          loesung: P.id,
          /* Welches Verb der Liste: daran erkennt ohneSatz() unten, welche Form schon einen Satz hat. */
          verbNr: UEB_VERBEN.indexOf(st.verb),
          optionen: uebVerbFeld(P.id).map(p => ({ wert: p.id, text: st.vorsatz + formen[p.i],
            falsch: `${formen[p.i]} gehört zu ${p.pron} — ${p.de}.` })),
          aufloesung: `In die Lücke gehört ${formen[P.i]} — die Form zu ${P.pron}, ${P.de}. Dein Lehrer merkt es so (${pk.name}):`,
          paket: pk.glieder.map(id => {
            const p = UEB_VERB_PERSONEN.find(x => x.id === id);
            return { ar: p.pron + ' ' + formen[p.i], gefragt: id === P.id };
          })
        });
      });
      return out;
    },
    /* ⭐ KURZE ZEILEN FÜR FORMEN OHNE SATZ (13.10.2026, Paket B der Nachtschicht)

       Lage: in seinen Sätzen kommen bisher nur drei der dreizehn Verben seines
       Lehrers vor, und „sie beide" (zwei Frauen) hat gar keinen Satz. Der
       Vorschlag an ihn (andere Sitzung, 13.10.2026, ca. 03:55): ganze Sätze
       bleiben der Hauptteil; kurze Zeilen aus Pronomen und Lücke, das Verb in
       Klammern dahinter, füllen nur die Formen, zu denen es keinen Satz gibt;
       kommt ein Satz dazu, fällt die Zeile für diese Form weg. Seine Antwort war
       eine Rückfrage zu etwas anderem — kein Ja, kein Nein.
       ⛔ Deshalb hinter einem Schalter, der AUS ist (SETTINGS.verbKurzzeilen,
       Einstellungen: „Verb einsetzen: kurze Zeilen"). Ohne ihn ändert sich an
       Übung 17 nichts. Kein Code schaltet ihn ein.

       ⛔ NICHTS ERFUNDEN: das Pronomen ist das seiner Pronomen-Karte, die Form
       eine der 169 belegten (UEB_VERBEN), das Verb in Klammern ist die erste
       Form derselben Reihe. Die Zeile ist KEIN Buchsatz und gibt sich nicht als
       einer aus: als Herkunft steht „Formenreihe deines Lehrers" mit der Folge
       (herkunft() in js/saetze.js), und die deutsche Zeile nennt Person und
       Verb statt einer Übersetzung.

       Aufgerufen von uebungenAufbauen() NACH dem Durchgang durch die Sätze, mit
       den Aufgaben, die baue() geliefert hat (`vorhanden`). Nur im Thema „alle":
       in einem einzelnen Thema fehlten sonst Formen nur deshalb, weil ihr Satz
       zu einem anderen Thema gehört.
       ⭐ Sätze zuerst: in einer Runde nur dieser Übung stehen die Satzaufgaben
       je Person vor den kurzen Zeilen (uebungReihum), und die gemischte Runde
       zieht aus dieser Übung erst die Sätze (uebungGemischteListe). */
    ohneSatz(vorhanden){
      if (!(typeof SETTINGS === 'object' && SETTINGS && SETTINGS.verbKurzzeilen)) return [];
      if (typeof SATZ_THEMA !== 'undefined' && SATZ_THEMA !== 'alle') return [];
      const mitSatz = new Set((vorhanden || []).map(a => a.verbNr + '|' + a.loesung));
      const zeilenAufgaben = [];
      UEB_VERBEN.forEach((verb, nr) => UEB_VERB_PERSONEN.forEach(person => {
        if (mitSatz.has(nr + '|' + person.id)) return;
        const reihe = verb.formen, gesucht = reihe[person.i], dreier = UEB_VERB_PAKETE[person.paket];
        zeilenAufgaben.push({
          /* Die Frage nennt die Person immer in Worten: bei „sie beide" und „ihr beide"
             unterscheidet das Pronomen allein nichts. */
          frage: `Welche Form des Verbs gehört in die Lücke? Gemeint ist: ${person.de}.`,
          wortIdx: 1, ohneSuffix: { 1: '____' },
          loesung: person.id, verbNr: nr, ohneSatz: true,
          optionen: uebVerbFeld(person.id).map(p => ({ wert: p.id, text: reihe[p.i],
            falsch: `${reihe[p.i]} gehört zu ${p.pron} — ${p.de}.` })),
          aufloesung: `In die Lücke gehört ${gesucht} — die Form zu ${person.pron}, ${person.de}. Dein Lehrer merkt es so (${dreier.name}):`,
          paket: dreier.glieder.map(id => {
            const p = UEB_VERB_PERSONEN.find(x => x.id === id);
            return { ar: p.pron + ' ' + reihe[p.i], gefragt: id === person.id };
          }),
          /* Die deutsche Zeile ist hier keine Übersetzung, die etwas verriete — sie bleibt ganz lesbar. */
          deKlar: { test: () => true },
          satz: { id: 'verbzeile-' + nr + '-' + person.id, sentAr: person.pron + ' ' + gesucht,
            sentDe: `${person.de} · ${verb.de} (Vergangenheit)`, verbZeile: verb.folge },
          zeilen: [{ wort: person.pron, rein: person.pron }, { wort: gesucht, rein: gesucht }, { wort: '(' + reihe[0] + ')', rein: reihe[0] }]
        });
      }));
      return zeilenAufgaben;
    }
  },

  /* ⭐⭐ MEHRZAHL EINSETZEN — Elias am 13.10.2026: „ich meinte auch andere wörter
     wie mann hat ja auch mehrzahl, ob man solche übungen auch machen sollte also
     dann männer." Auftrag, Belege und was davon MEINE Entscheidung ist, stehen
     bei uebMehrzahlKarten() oben. Dies ist Stufe 1 („Auswählen"); Stufe 2
     („Selbst schreiben") ist ihm nur beschrieben und nicht gebaut.

     Das Gegenstück zu Übung 16: dort steht das Wort da und er nennt die ART
     seiner Mehrzahl, hier fehlt das Wort in der Mehrzahl und er wählt es unter
     vier Mehrzahlformen seiner Karten. Welches Wort gemeint ist, sagt die
     Übersetzung unter dem Satz (das passende deutsche Wort bleibt lesbar).
     ⛔ Drei Fallen, alle hier abgefangen:
     - Steht dieselbe Mehrzahl zweimal im Satz (Frage und Antwort), verriete die
       zweite die Lösung: beide sind Lücke, und aus dem Paar wird EINE Aufgabe
       (wie in Übung 15 und 17).
     - Lösung und Auswahl tragen die KARTE als Wert ('k' + id), nicht die Form:
       so zählt „je Antwort gleich viele" je Wort, und eine Karte mit zwei
       Formen ist eine Antwort.
     - Gibt es keine einzige falsche Antwort (weniger als zwei Karten mit
       Mehrzahl), entsteht keine Aufgabe.

     ⭐ Nach der Antwort: wie das Wort im Satz steht, Einzahl → Mehrzahl mit
     Bedeutung und die Art („Klingt wie" stand hier bis zum 15.10.2026 — Elias:
     „dieses klingt wie ist quatsch, das soll raus"). Bei einer
     falschen Wahl sagt ein Satz zuerst, wessen Mehrzahl die GEWÄHLTE Form ist
     (o.falsch). `falschNochmal`: was falsch war, kommt in derselben Runde nach
     drei anderen Aufgaben noch einmal, höchstens zweimal (uebungAuswerten).

     ⚠️ NUMMER 18, Übersetzen und Satzbau rücken auf 19 und 20 — wie bei den
     Übungen 16 und 17, und aus demselben Grund: die Nummern laufen auf dem
     Bildschirm nach Gruppen durch. `teilRang:101` (größer als die 100 von
     Übung 17): sie wird als LETZTE auf seine zwei Teile verteilt, damit keine
     andere den Teil wechselt. Und sie steht nie im selben Teil wie Übung 16
     (VERWANDT in satzTeile()) — beide fragen an denselben Wörtern nach der
     Mehrzahl. Bewacht von test-mehrzahl-einsetzen.mjs. */
  {
    id:'mehrzahl-einsetzen', nr:18, name:'طُلَّابٌ / بُيُوتٌ … — Mehrzahl einsetzen', art:'wahl',
    teilRang:101,
    /* Wie Übung 14, 15 und 17: die Knöpfe von rechts nach links. */
    optionenRtl: true,
    falschNochmal: 3,
    hinweis:'Welches Wort fehlt, sagt die Übersetzung unter dem Satz. Gesucht ist seine Mehrzahl, so wie sie auf deiner Karte steht.',
    hinweisVerraet:false,
    baue(z, satz){
      const karten = uebMehrzahlKarten();
      if (karten.length < 2) return [];
      const stellen = z.map(t => uebMehrzahlTreffer(t, karten));
      if (!stellen.some(Boolean)) return [];
      const erledigt = new Set(), out = [];
      stellen.forEach((st, i) => {
        if (!st || erledigt.has(i)) return;
        const zwillinge = stellen.map((x, j) => (j !== i && x && x.eintrag === st.eintrag) ? j : -1).filter(j => j >= 0);
        zwillinge.forEach(j => erledigt.add(j));
        const falsche = uebMehrzahlFalsche(st, 3, satz);
        if (!falsche.length) return;
        const luecke = {};
        [i, ...zwillinge].forEach(j => { luecke[j] = stellen[j].davor + '____' + stellen[j].danach; });
        const v = st.eintrag.karte;
        out.push({
          frage: 'Welches Wort in der Mehrzahl gehört in die Lücke?',
          wortIdx:i, ohneSuffix: luecke,
          loesung: 'k' + v.id,
          optionen: shuffle([{ wert: 'k' + v.id, text: st.eintrag.formen[st.k] },
            ...falsche.map(f => ({ wert: 'k' + f.eintrag.karte.id, text: f.form,
              falsch: `${f.form} ist die Mehrzahl von ${f.einzahl} — ${f.de}.` }))]),
          deKlar: uebMehrzahlDeKlar(st.eintrag.bedeutungen),
          aufloesung: uebMehrzahlAufloesung(st)
        });
      });
      return out;
    }
  },

  /* ⭐⭐ MEHRZAHL VON DINGEN (Kapitel 16) — 15.11.2026. Elias: „und lasse eine übung im satzmodus
     auch dazu kommen bezogen auf plural mit dinge die keinen verstand haben damit da auch die
     regeln angewandt werden", Quelle der Wörter: „alle vokabeln die ich kenne können benutz
     werden". Auf den Entwurf (eine Lücke vor der Mehrzahl, Wahl des Hinweisworts, Dinge und
     Menschen gemischt): „ja bau so".
     Warum keine Buchsätze: gemessen (15.11.2026, 331 Sätze) passt genau einer.
     Die Regel: die Mehrzahl von Dingen ohne Verstand wird wie ein weibliches Wort in der Einzahl
     behandelt (هَذِهِ), die Mehrzahl von Menschen nimmt هَؤُلَاءِ. Ob ein Wort Mensch oder Ding ist,
     sagen UEB_MENSCH_IDS / UEB_DING_IDS (oben bei uebMenschOderDing, bewacht von
     werkzeuge/pruefe-mensch-ding.mjs). Ein nicht eingeordnetes Wort kommt nicht dran.
     ⛔ NICHTS ERFUNDEN: das Nomen ist die Mehrzahl, wie sie auf seiner Karte steht (bekannt und
     gesehen, uebMehrzahlKarten); die drei Hinweiswörter stehen so in grammar-data.js. Die Zeile
     ist KEIN Buchsatz: als Herkunft steht „Aus deinen Karten" (herkunft() in js/saetze.js).
     هَذَا steht als dritte Wahl da: der häufigste Fehler ist, die Mehrzahl wie ihre männliche
     Einzahl zu behandeln (كِتَابٌ ist männlich, كُتُبٌ nimmt trotzdem هَذِهِ) — MEINE Wahl.
     Nur im Thema „alle", wie die kurzen Zeilen von Übung 17.
     `teilRang:102`: wird als LETZTE verteilt, damit keine andere Übung den Teil wechselt. Nie im
     selben Teil wie Übung 11 (VERWANDT in satzTeile()) — beide fragen nach dem Hinweiswort.
     Bewacht von test-mehrzahl-dinge.mjs. */
  {
    id:'mehrzahl-dinge', nr:19, name:'هَذِهِ كُتُبٌ / هَؤُلَاءِ طُلَّابٌ — Mehrzahl von Dingen', art:'wahl',
    teilRang:102,
    optionenRtl: true,
    falschNochmal: 3,
    hinweis:'Meint die Mehrzahl Menschen oder Dinge? Dinge und Tiere haben im Sinn von Kapitel 16 keinen Verstand.',
    hinweisVerraet:false,
    baue(){ return []; },
    ohneSatz(){
      if (typeof SATZ_THEMA !== 'undefined' && SATZ_THEMA !== 'alle') return [];
      const HW = { ding: 'هَذِهِ', mensch: 'هَؤُلَاءِ', falle: 'هَذَا' };
      const out = [];
      for (const e of uebMehrzahlKarten()){
        const w = e.karte;
        if (!w || w.type !== 'noun') continue;
        const art = uebMenschOderDing(w);
        if (!art) continue;
        const form = e.formen[0], richtig = HW[art];
        const deMz = (typeof deMehrzahl === 'function' && deMehrzahl(w)) || (String(w.de) + ' (Mehrzahl)');
        /* ⛔ Kein „X: X Wort" am Ende (bis 15.11.2026, 23:2x): zwei arabische Stücke mit Doppelpunkt
           dazwischen ordnet der Browser von rechts nach links um, auf dem Handy stand „…حُجَّاجٌ :هَؤُلَاءِ".
           Das richtige Paar steht ohnehin oben in der Lücke. */
        const warum = art === 'ding'
          ? `${form} (${deMz}) sind Dinge ohne Verstand. Ihre Mehrzahl wird wie ein weibliches Wort in der Einzahl behandelt, also ${HW.ding}.`
          : `${form} (${deMz}) sind Menschen, also ${HW.mensch}.`;
        out.push({
          frage: 'Welches Hinweiswort gehört vor diese Mehrzahl?',
          wortIdx: 0, ohneSuffix: { 0: '____' },
          loesung: richtig, ohneSatz: true,
          optionen: [HW.falle, HW.ding, HW.mensch].map(t => ({ wert: t, text: t,
            falsch: t === HW.falle
              ? `${HW.falle} steht vor einem männlichen Wort in der Einzahl — ${form} ist eine Mehrzahl.`
              : t === HW.mensch
                ? `${HW.mensch} steht nur vor Menschen — ${form} (${deMz}) sind Dinge ohne Verstand.`
                : `${HW.ding} steht vor der Mehrzahl von Dingen — ${form} (${deMz}) sind Menschen.` })),
          aufloesung: warum,
          deKlar: { test: () => true },
          satz: { id: 'dinge-' + w.id, sentAr: richtig + ' ' + form, sentDe: 'diese ' + deMz, ausKarten: true },
          zeilen: [{ wort: richtig, rein: richtig }, { wort: form, rein: form }],
          karte: w.id, art
        });
      }
      return out;
    }
  },
  /* ⭐ ÜBUNG 20 — VERNEINUNG (17.12.2026; Übersetzen, Satzbau und Geschichte rücken auf 21–23). Elias, nachdem die Regel verb-verneinung-01 aus Folge 40
     eingebaut war, auf mein Beispiel (Satz zeigen, mā oder lā davor wählen): „Ja, bauen“.
     Gefragt wird nur an einem Satz, der die Markierung verb-verneinung-01 trägt, und nur dort, wo
     مَا oder لَا direkt vor einem Verb steht — so ist مَا als Fragewort (مَا اسْمُكِ؟) nie gemeint,
     und لَا، وَشُكْرًا (Komma, kein Verb dahinter) bleibt aus der Übung heraus.
     Zur Wahl stehen genau die beiden Partikeln der Regel. Die Auflösung sagt den Grund mit den
     Worten der Regel: مَا vor der Vergangenheit, لَا vor der Gegenwart.
     ⛔ `ausserhalbTeile`: wird in keinen Tagesteil verteilt, damit keine andere Übung den Teil
     wechselt (MEINE Entscheidung, wie bei Übung 22). „Gemischt“ nimmt sie in jedem Teil mit.
     Bewacht von werkzeuge/pruefe-uebung-verneinung.mjs. */
  {
    id:'verneinung', nr:20, name:'مَا / لَا — Verneinung einsetzen', art:'wahl',
    ausserhalbTeile:true,
    optionenRtl: true,
    hinweis:'Vergangenheit oder Gegenwart? Davon hängt ab, welches „nicht“ davor gehört.',
    hinweisVerraet:false,
    baue(z, satz){
      const tags = ((typeof SENTENCE_TAGS !== 'undefined' && satz && SENTENCE_TAGS[satz.id]) || []);
      if (!tags.some(t => t.ruleId === 'verb-verneinung-01')) return [];
      const regel = (typeof GRAMMAR_RULES !== 'undefined') ? GRAMMAR_RULES.find(r => r.id === 'verb-verneinung-01') : null;
      const name = regel ? regel.name : '';
      const ma = (name.match(/(\S+) vor der Vergangenheit/) || [])[1];
      const la = (name.match(/(\S+) vor der Gegenwart/) || [])[1];
      if (!ma || !la) return [];
      const out = [];
      z.forEach((t, i) => {
        const sk = uebSkelett(t.rein);
        if (sk !== 'ما' && sk !== 'لا') return;
        if (/[،,]/.test(String(t.wort || ''))) return;          // لَا، … — kein Verb dahinter
        const nach = z[i + 1];
        if (!nach) return;
        const istMa = sk === 'ما';
        out.push({
          frage:'Welches „nicht“ gehört hierhin?',
          wortIdx:i, verdeckt:true,
          loesung: istMa ? ma : la,
          optionen: [ma, la].map(f => ({ wert:f, text:f })),
          aufloesung: istMa
            ? `${nach.rein} ist Vergangenheit, darum ${ma}. Vor der Gegenwart stünde ${la}.`
            : `${nach.rein} ist Gegenwart, darum ${la}. Vor der Vergangenheit stünde ${ma}.`
        });
      });
      return out;
    }
  },

  /* ⭐⭐ ÜBERSETZEN — Elias' Auftrag vom 22.09.2026, 21:15, im Wortlaut:

     „es sollte auch im satzmodus eine übung geben, wo mir ein satz gegeben wird
      und den soll ich dann ins deutsche übersetzten. wenn ich falsch mache muss
      erkannt werden was falsch ist und warum und mir das dann zeigen"
     „und die richtige deutsche überstzung und halt warum"

     Die Prüfung selbst steht in js/uebersetzen.js — eigene Datei, damit sie im
     Pflegeplan auftaucht und in den Offline-Vorrat kommt. Hier steht nur, dass
     es die Übung gibt.

     ⛔⛔ `deVerbergen` IST DER GRUND, WARUM DIESE ÜBUNG SONST WERTLOS WÄRE.
     renderUebung() setzt die deutsche Übersetzung in JEDER Satzübung unter den
     arabischen Satz (`uebDe`). Bei allen anderen ist das eine Hilfe; hier
     stünde die Lösung über dem Eingabefeld. Das Feld ist neu und heißt nicht
     „verbergen", sondern sagt, WAS verborgen wird — ein Name wie `verbergen`
     wäre beim nächsten Lesen nicht mehr zuzuordnen.

     ⚠️ Kein `hinweisVerraet:true`: der Hinweis nennt die beiden Dinge, auf die
     zu achten ist, aber keine Lösung. Das Feld ist trotzdem Pflicht und steht
     deshalb ausdrücklich da (pruefe-hinweise.mjs). */
  {
    /* Seit v612 Nummer 16 (vorher 15): die Endungen-Übung ist eine Auswahl-Übung
       und steht in der Liste vor „Schreiben" — Elias: „ich möchte das die liste
       liniar von 1 bis 15 geht ohne das daraus salat gemacht wird". */
    id:'uebersetzen', nr:21, name:'Übersetzen — Arabisch ins Deutsche', art:'schreiben',
    hinweis:'Achte auf die Bestimmtheit (اَلْ oder Tanwīn) und darauf, wer in der إِضَافَة der Besitzer ist.',
    hinweisVerraet:false,
    deVerbergen:true,
    baue(z, satz){
      if (!satz || !String(satz.sentDe || '').trim()) return [];
      /* ⚠️ Ein Satz aus einem einzigen Wort ist keine Übersetzungsaufgabe —
         dort gäbe es nichts zu entscheiden, und jede der sieben Prüfungen
         liefe ins Leere. */
      if (!Array.isArray(z) || z.length < 2) return [];
      return [{
        frage:'Übersetze diesen Satz ins Deutsche.',
        art:'schreiben'
      }];
    }
  },
  /* ⭐⭐ SATZBAU — Elias' Aufgabe in Google Tasks (Liste „Meine Aufgaben",
     03.10.2026), im Wortlaut:

     „Claude Wörter haben und satzbau selber machen sodass man den Satz selbst bildet Claude"

     und im Chat am 04.10.2026: „bei google tasks hab ich dir eine aufgabe
     geschrieben für die app. es geht um wörter bauen als satz übung. guck mal
     nach und baue".

     Er bekommt die Wörter eines belegten Satzes durcheinander und tippt sie in
     der Reihenfolge an, in der sie im Satz stehen. Oben wächst sein Satz, unten
     liegt der Vorrat; „Prüfen" wertet aus.

     Das Folgende hat ER NICHT gesagt — es sind MEINE Entscheidungen, ihm am
     04.10.2026 so berichtet:
     · Die deutsche Übersetzung steht LESBAR über der Aufgabe (`deAlsAufgabe`).
       Seine Regel vom 25.09.2026 („die deutsche übersetzung blurst") galt dem
       Deutschen UNTER einem sichtbaren arabischen Satz. Hier ist der arabische
       Satz die Lösung und steht nicht da; ohne das Deutsche wäre nicht
       entscheidbar, welcher Satz gemeint ist (aus هَذَا كِتَابٌ وَذَلِكَ قَلَمٌ
       lassen sich zwei richtige Sätze bauen).
     · Erst ab UEB_BAU_MIN Wörtern: bei zwei Wörtern gibt es nur zwei
       Reihenfolgen, das wäre Raten.
     · Die Bausteine tragen keine Satzzeichen — ein Punkt am Wort verriete, dass
       es das letzte ist. Die Lösung zeigt den Satz danach mit Satzzeichen.
     · Richtig ist die Reihenfolge des belegten Satzes, nichts anderes: eine
       zweite „auch mögliche" Wortstellung wäre meine Erfindung (Pflicht 1).
       Zwei GLEICHE Wörter sind untereinander austauschbar.
     · Keine Sätze, die über Grammatik sprechen und Wörter in « » zitieren, und
       keine reinen Aufzählungen (صِفْرٌ، وَاحِدٌ، اِثْنَانِ. — jedes Wort vor dem
       letzten endet auf Komma oder Doppelpunkt): dort gibt es keinen Satzbau.

     ⚠️ Der gebaute Satz liegt in UEB.gewaehlt — ein Set merkt die Reihenfolge
     des Einfügens, und alle Stellen, die eine Aufgabe zurücksetzen, leeren es
     schon. Ein zweites Feld daneben könnte einer davon vergessen.
     Bewacht von test-satz-bauen.mjs. */
  {
    id:'satz-bauen', nr:22, name:'Satzbau — den Satz selbst bilden', art:'bauen',
    hinweis:'Tippe die Wörter in der Reihenfolge an, in der sie im Satz stehen. Ein Tipp auf ein Wort in deinem Satz nimmt es wieder heraus.',
    hinweisVerraet:false,
    deAlsAufgabe:true,
    baue(z, satz){
      if (!satz || !String(satz.sentDe || '').trim()) return [];
      if (!Array.isArray(z) || z.length < UEB_BAU_MIN) return [];
      if (UEB_ZITAT.test(String(satz.sentAr || ''))) return [];
      const bausteine = z.map(t => String((t && t.rein) || '').normalize('NFC'));
      if (bausteine.some(w => !w) || new Set(bausteine).size < 2) return [];
      if (z.slice(0, -1).every(t => /[،:]$/.test(String(t.wort || '')))) return [];
      return [{
        frage:'Bilde diesen Satz aus den Wörtern:',
        art:'bauen',
        bausteine
      }];
    }
  },
  /* ⭐ GESCHICHTE MIT LÜCKEN (09.11.2026). Elias am 08.11.: „ich finde geschichten mit lücken
     ganz interessant", „Im Satzmodus (A)"; am 09.11.2026, nachdem ich sie in den Lesemodus
     gebaut hatte: „ich möchte die geschichten im übungsmodus und nicht im lesemodus".
     Eine Geschichte = die mb1-Sätze einer Lektion seines Buches in Buchreihenfolge
     (geschichten(), geschichteSaetze() in js/saetze.js; Goal-Prompt E.1: nichts erfunden).
     Die schon gelesenen Sätze der Lektion stehen über dem jetzigen (a.bisher), wie bei Arabily.
     Die Knöpfe: das fehlende Wort und bis zu drei andere Zielwörter derselben Lektion, so wie
     sie im Buch stehen — keine erzeugte Form.
     ⛔ `reihenfolge`: nicht mischen (uebungStarten), sonst ist es keine Geschichte mehr.
     ⛔ `ausserhalbTeile`: wird in keinen Tagesteil verteilt (satzTeile) — MEINE Entscheidung,
     damit keine andere Übung den Teil wechselt. In „Gemischt" steht sie aber in JEDEM Teil
     (satzTeilAuswahl) — Elias, 09.11.2026: „in gemischt rein". Dort der Reihe nach, nicht
     gemischt (uebungGemischteListe). Bewacht von werkzeuge/pruefe-geschichten.mjs. */
  {
    id:'geschichte', nr:23, name:'Geschichte — eine Lektion der Reihe nach, Lücke füllen', art:'geschichte',
    hinweis:'Die Sätze darüber hast du schon gelesen. Welches Wort fehlt in diesem Satz?',
    hinweisVerraet:false,
    reihenfolge:true,
    ausserhalbTeile:true,
    baue(){ return []; },
    ohneSatz(){ return [...this.ohneSatzTeile()].flat(); },
    /* Satz für Satz, damit das Vorbauen im Hintergrund nirgends lange anhält (uebungenBau, 24.12.2026). */
    *ohneSatzTeile(){
      if (typeof geschichten !== 'function') return;
      for (const g of geschichten()){
        const liste = geschichteSaetze(g.id);
        for (const [k, s] of liste.entries()){
          const ziel = geschichteLuecke(s);
          if (!ziel) continue;
          const zeilen = analysiereSatz(s.sentAr);
          const idx = zeilen.findIndex(t => gleichesWortLose(t.wort, ziel));
          if (idx < 0) continue;
          /* Steht das Wort zweimal im Satz, wird es überall verdeckt (mb1-68-2). */
          const ohneSuffix = {};
          zeilen.forEach((t, i) => { if (i !== idx && gleichesWortLose(t.wort, ziel)) ohneSuffix[i] = '____'; });
          const grund = geschichteGrund(s, ziel);
          yield [{
            frage: `${g.name} · Welches Wort fehlt?`, art: 'wahl',
            satz: s, zeilen, wortIdx: idx, verdeckt: true, ohneSuffix,
            loesung: ziel,
            optionen: geschichteWahl(s, ziel, g.id).map(t => ({ wert: t, text: t })),
            /* grund ist der Name der Regel (Markierung) oder „Bedeutung“ der Karte (geschichteLuecke). */
            aufloesung: `Im Buch steht ${ziel}` + (grund ? (grund.startsWith('„') ? ` — ${grund}.` : ` — im Satz: ${grund}.`) : '.'),
            bisher: liste.slice(0, k).map(x => x.sentAr),
            geschichte: g.id
          }];
        }
      }
    }
  }
];

/* ⛔⛔ WAS KEINE REGEL IST, GEHOERT NICHT IN „WELCHE REGEL?" (19.09.2026)

   Elias, 03:10:57, mit einem Bildschirmfoto von „9. Welche Regel?" an
   هَذَا الْكِتَابُ خَفِيفٌ. Hervorgehoben war الْكِتَابُ, zur Wahl standen
   اَللّٰه (helle und dunkle Aussprache) · شَكْل (Vokalzeichen) ·
   اِلْتِقَاءُ السَّاكِنَيْن (zwei Vokallose treffen sich) · هَمْزَةُ الوَصْل:
   „helle und dunkle aussprache von allah ist hier komplett irrelevant. das hat hier nichts zu suchen. und schekel in diesem zusammenhang verstehe ich auch nicht. generell alle antowrtoptionen sind eigentlich keine regeln. was haben die hier zu suchen. mache das weg und alle die dem ähnlich oder gleich sind"

   Gemessen (Nachbau der Uebung ausserhalb der App, 221 Saetze, 294
   Aufgaben): alle vier stammen aus dem Thema „Schrift". Weil die Ablenker
   aus DEMSELBEN Thema kommen (uebungAblenker), sah jede der 27 Aufgaben mit
   einer Schrift-Antwort genau so aus. Das Allah-Wort war NIE die richtige
   Antwort und stand trotzdem rund 21-mal je Aufbau als falsche da.

   Hier faellt weg, als Frage UND als falsche Antwort:
   ① das ganze Thema „Schrift" — wie man Zeichen liest und schreibt. Ueber
     das Muster in SATZ_THEMEN, damit eine neue Schrift-Regel von selbst
     mitfaellt. Das ist „gleich".
   ② Eintraege, die schon im NAMEN sagen, dass sie keine Regel sind: eine
     Namenserklaerung, eine Merkhilfe, ein Ueberblick. An einem Wort
     „sichtbar" ist davon nichts. Das ist MEINE Lesart von „ähnlich";
     test-welche-regel.mjs wird rot, wenn ein neuer Eintrag so heisst und
     hier fehlt.
   ⚠️ Bewusst DRIN (meine Lesart, ihm so gesagt): Aussprache-Regeln, die an
   einem bestimmten Wort haengen — Sonnen-/Mondbuchstaben bei اَلْ (ein
   Pruefungsthema seines Lehrers), مِنَ vor اَلْ, لِلْ, لَكَ, فِيهِ.
   ⚠️ Die Regeln selbst bleiben in der App (Regelsammlung, Markierungen im
   Satz-Modus) — wie bei „Bestimmt?" am 16.09.: nur die Uebung laesst sie weg. */
/* ⭐ 04.10.2026 (v649): `jam-salim-taksir-01` dazu — „es gibt zwei Hauptarten des
   Plurals" ist ein Überblick (Fall ②). MEINE Lesart, ihm so berichtet. Der Anlass
   war messbar: seit es den Reiter „Plural" gibt (v647), kommen die Ablenker aus
   den übrigen Plural-Regeln — und an غُرَفٍ, wo der Überblick markiert ist, stand
   „Der gebrochene Plural" als FALSCHE Antwort zur Wahl, obwohl das Wort einer
   ist. An jedem einzelnen Wort trifft immer die genaue Regel mit zu. Der
   Überblick bleibt im Satzmodus markiert und in der Regelsammlung; nur diese
   Übung fragt und nennt ihn nicht. */
const UEBUNG_KEINE_REGEL = ['harf-jarr-name-01', 'schams-qamar-merkhilfe-01', 'istifham-uebersicht-01', 'jam-salim-taksir-01'];
function uebungKeineRegel(r){
  if (!r) return true;
  if (UEBUNG_KEINE_REGEL.includes(r.id)) return true;
  const schrift = (typeof SATZ_THEMEN !== 'undefined') ? SATZ_THEMEN.find(t => t.id === 'schrift') : null;
  return !!(schrift && schrift.muster && schrift.muster.test(r.id));
}

/* ⛔⛔ JE FRAGE NUR EINE RICHTIGE ANTWORT (27.10.2026)

   Elias, Eingang vom 25.10.2026 (Notiz „2026-10-25 Vokabeltrainer To-Do –
   Satz-Modus Mehrdeutigkeit"), M1 · Kap. 5, Satz hadhihi bintu l-mudarrisi,
   hervorgehoben bintu, gewertet „muḍāf (bestimmt ohne al)". Zur Wahl standen
   dazu „muḍāf erkennen", „Iḍāfa (Genitivverbindung)" und „Ortsangabe als
   muḍāf". Seine Sätze (das Arabische im ersten hier in Umschrift):
   „Außer ‚Ortsangabe als muḍāf (z.B. taḥta)' könnten alle Optionen richtig sein"
   „Die Distraktoren sind keine echten Falschantworten, sondern Beschreibungen derselben Regel."
   Sein Auftrag: Fragen/Distraktoren so prüfen, dass pro Frage nur eine Option
   eindeutig stimmt.

   Woran es lag: uebungAblenker() nimmt die falschen Antworten absichtlich aus
   DEMSELBEN Thema und schloss nur aus, was im Satz markiert ist. Ob eine
   falsche Antwort am hervorgehobenen Wort AUCH gilt, prüfte niemand. Im
   selben Thema gilt aber oft mehr als eine Regel zugleich: der Oberbegriff
   (Iḍāfa), das Erkennungsmerkmal (Nomen ohne Tanwin + Nomen), zwei
   Eigenschaften derselben Stelle (muḍāf, bestimmt ohne al).

   Deshalb steht hier, was am selben Wort zusammen gilt. ⚠️ Das ist MEINE
   Lesart der Regeltexte (shortExplanation), nicht seine Entscheidung, und im
   Zweifel steht eine Regel mit drin: eine Aufgabe weniger ist besser als zwei
   richtige Antworten. Bleiben keine zwei falschen übrig, entsteht die Aufgabe
   nicht (so arbeitet baue() seit dem 30.07.). Bewacht von
   test-welche-regel-eindeutig.mjs.

   So gilt eine Regel mit:
   ① UEBUNG_ZUSAMMEN — jede Regel einer Zeile gilt am selben Wort mit jeder anderen.
   ② UEBUNG_DAZU — ist die Regel links die Antwort, gelten die rechts mit.
     _MEHRWORTIG nur, wenn mehrere Wörter hervorgehoben sind; _AM_NOMEN nur,
     wenn das Wort laut Satzanalyse (js/irab.js) kein Verb ist. Ist das Wort
     laut Satzanalyse mitten in einer Iḍāfa-Kette, gelten alle Stellen der
     Iḍāfa mit (uebungKettenmitte).
   ③ UEBUNG_OBERBEGRIFF — Oberbegriff und Sonderfall gelten füreinander immer mit.
     _WORT: Sonderfälle, die an einem bestimmten Wort hängen. Ist der Sonderfall
     die Antwort, gilt der Oberbegriff mit. Ist der Oberbegriff die Antwort, gilt
     der Sonderfall nur dann mit, wenn sein Name das hervorgehobene Wort nennt
     („fī und ʿalā" bei fī l-bayti, nicht bei mina l-bayti).
   ④ Ist die Stelle mehrwortig und nennt der Name einer Regel JEDES ihrer Wörter,
     beschreibt er genau diese Stelle (bi-l-jāmiʿati oder fī l-jāmiʿati bei fī l-jāmiʿati). */
const UEBUNG_ZUSAMMEN = [
  ['mudaf-01', 'mudaf-ohne-al-01', 'idafa-erkennen-01'],          // erstes Wort der Iḍāfa (bintu)
  ['mansub-nach-kam-01', 'tanwin-fath-alif-01'],                   // كَمْ قَلَمًا: manṣūb UND das Alif (20.11.2026)
  ['mudaf-ilayh-01', 'idafa-zweitglied-01'],                       // zweites Wort (l-mudarrisi)
  ['ismul-isara-hadha-01', 'isara-genus-kongruenz-01'],            // hādhā
  ['ismul-isara-hadhihi-01', 'isara-genus-kongruenz-01'],          // hādhihi
  ['hadha-al-kein-satz-01', 'isara-genus-kongruenz-01'],           // hādhā d-darsu
  ['ismul-isara-dhalika-01', 'kaf-der-entfernung-01', 'isara-genus-kongruenz-01'],   // dhālika
  ['ismul-isara-tilka-01', 'kaf-der-entfernung-01', 'isara-genus-kongruenz-01'],     // tilka
  ['ismul-isara-ulaika-01', 'kaf-der-entfernung-01'],              // ulāʾika: auch das kāf am Ende
  ['harf-jarr-li-01', 'li-al-lil-01', 'lil-vs-li-01'],             // lil-mudarrisi
  ['harf-jarr-li-01', 'lil-vs-li-01', 'li-eigenname-01'],          // li-khālidin
  ['harf-jarr-li-01', 'li-mit-suffix-01', 'li-vs-inda-01'],        // lī, laka
  ['harf-jarr-li-01', 'istifham-liman-01', 'istifham-men-01', 'min-man-unterscheiden-01'],   // li-man
  ['harf-jarr-min-ila-01', 'mina-al-01', 'min-man-unterscheiden-01'],                        // mina l-bayti
  ['harf-jarr-min-ila-01', 'min-ayna-01', 'istifham-ayna-01', 'min-man-unterscheiden-01'],   // min ayna
  ['harf-jarr-bi-01', 'harf-jarr-bi-fi-01', 'tanwin-nach-harf-jarr-01'],  // bi-khayrin (der Regeltext sagt es selbst)
  ['fragepartikel-alif-01', 'fragepartikel-erforderlich-01'],      // a-hādhā
  ['alif-maqsura-01', 'alif-maqsura-unveraenderlich-01'],          // al-mustashfā
  ['schams-qamar-01', 'al-gesamtheit-01', 'al-tanwin-tilgung-01', 'nakira-marifa-01'],       // jedes Wort mit al
  ['jumla-ismiya-filiya-01', 'wortstellung-fokus-01'],             // das erste Wort des Satzes
  ['mubtada-khabar-01', 'mubtada-khabar-genus-01', 'satz-vs-wortgruppe-01'],                 // Satz aus mubtadaʾ und khabar
  ['nat-fem-01', 'mutabaqa-genus-01', 'nat-bestimmtheit-01', 'nat-wen-beschreibt-01'],       // madīnatun kabīratun
  ['ta-marbuta-fem-01', 'ta-marbuta-grenzen-01', 'fem-bildung-01'],                          // Wörter mit Tāʾ marbūṭa
  ['koerperteile-genus-01', 'fem-ohne-ta-marbuta-01'],             // ʿaynun, yadun
  ['possessiv-endungen-01', 'possessiv-ya-01', 'asma-khamsa-01'],  // kitābī, abūka, abī
  ['possessiv-endungen-01', 'hu-nach-kasra-01'],                   // fīhi
  ['verb-enthaelt-pronomen-01', 'verb-madi-endungen-01'],          // dhahaba: „er" steckt im Verb
  ['zarf-makan-rollenname-01', 'zuruf-makan-weitere-01'],          // amāma, fawqa
  /* 09.11.2026: ladayka (Madina-Schlüssel 3, L2, S. 23 „ein ẓarf … wie ʿinda") — im Zweifel zusammen. */
  ['zarf-lada-01', 'zarf-01', 'zarf-als-mudaf-01', 'zarf-makan-rollenname-01', 'zuruf-makan-weitere-01',
   'zarf-mansub-01', 'inda-ort-und-zeit-01', 'zarf-maa-inda-01'],
  ['mubtada-khabar-shibh-jumla-01', 'mubtada-khabar-01', 'satz-vs-wortgruppe-01']   // fī l-faṣli als khabar
];
const UEBUNG_IDAFA_STELLEN = ['mudaf-01', 'mudaf-ohne-al-01', 'idafa-erkennen-01', 'mudaf-ilayh-01', 'idafa-zweitglied-01'];
const UEBUNG_ZARF_IMMER = ['zarf-mansub-01', 'zarf-als-mudaf-01', 'zuruf-makan-weitere-01', 'zarf-makan-rollenname-01'];
const UEBUNG_LI_BI = ['harf-jarr-li-01', 'li-al-lil-01', 'lil-vs-li-01', 'li-eigenname-01', 'li-mit-suffix-01',
                      'li-vs-inda-01', 'harf-jarr-bi-01', 'harf-jarr-bi-fi-01'];
const UEBUNG_DAZU = {
  /* 17.12.2026, Folge 40: an مَا ذَهَبْتُ zeigt das Verb zugleich die Endung der Vergangenheit und
     das Pronomen „ich“; an لَا أَشْرَبُ den Anfang der Gegenwart und das Pronomen. An جَالِسٌ
     (Muster فَاعِلٌ) ist das Wort zugleich ein Ism (wortarten-01). Im Zweifel mit. */
  'verb-verneinung-01':    ['verb-madi-endungen-01', 'mudari-erkennen-01', 'verb-enthaelt-pronomen-01'],
  'wortarten-ism-fail-01': ['wortarten-01'],
  'mudaf-ilayh-01':        ['idafa-erkennen-01'],
  'idafa-zweitglied-01':   ['idafa-erkennen-01'],
  'idafa-erkennen-01':     ['mudaf-ilayh-01', 'idafa-zweitglied-01', 'idafa-ayyu-01'],   // auch an ayyu kitābin markiert
  'possessiv-ist-idafa-01': [...UEBUNG_IDAFA_STELLEN, 'possessiv-endungen-01', 'possessiv-ya-01', 'asma-khamsa-01'],
  'zarf-als-mudaf-01':     UEBUNG_IDAFA_STELLEN,   // seine Entscheidung vom 19.09.: Orts-/Zeitangabe vor Genitiv zählt als muḍāf
  'idafa-verkettung-01':   UEBUNG_IDAFA_STELLEN,
  'idafa-ayyu-01':         UEBUNG_IDAFA_STELLEN,
  'harf-jarr-idafa-01':    ['harf-jarr-fi-ala-01', 'harf-jarr-min-ila-01', ...UEBUNG_IDAFA_STELLEN],   // ʿalā maktabi l-mudarrisi
  'li-vs-inda-01':         ['inda-ort-und-zeit-01', 'zarf-maa-inda-01', 'zarf-01', 'possessiv-ya-01', ...UEBUNG_ZARF_IMMER],   // ʿindī
  'li-eigenname-01':       ['tanwin-nach-harf-jarr-01', 'tanwin-eigennamen-01', 'alif-maqsura-01', 'alif-maqsura-unveraenderlich-01'],
  'li-mit-suffix-01':      ['fragepartikel-alif-01'],     // a-laka
  'zuruf-makan-01':        UEBUNG_ZARF_IMMER,             // markiert am Nomen nach der Ortsangabe
  'zarf-makan-rollenname-01': ['zarf-als-mudaf-01'],
  'zuruf-makan-weitere-01':   ['zarf-als-mudaf-01'],
  'inda-ort-und-zeit-01':  ['zarf-maa-inda-01', 'li-vs-inda-01', 'zarf-als-mudaf-01'],
  'zarf-maa-inda-01':      ['inda-ort-und-zeit-01', 'li-vs-inda-01', 'zarf-als-mudaf-01', 'zuruf-makan-weitere-01', 'zarf-makan-rollenname-01'],
  'mubtada-khabar-01':     ['jumla-ismiya-filiya-01', 'wortstellung-fokus-01'],
  'badal-01':              ['mubtada-khabar-01', 'jumla-ismiya-filiya-01', 'wortstellung-fokus-01', 'satz-vs-wortgruppe-01'],
  'verb-enthaelt-pronomen-01': ['mudari-erkennen-01', 'mudari-sa-zukunft-01'],
  'mudari-sa-zukunft-01':  ['mudari-erkennen-01', 'verb-enthaelt-pronomen-01'],
  'mudari-erkennen-01':    ['verb-enthaelt-pronomen-01'],
  'marfu-grundfall-01':    ['tanwin-eigennamen-01', 'tanwin-maennername-ta-01', 'mamnu-min-as-sarf-01',
                            'mamnu-min-as-sarf-plural-01', 'mamnu-min-as-sarf-namen-01', 'ya-nida-01',
                            'mamnu-min-as-sarf-gruppen-01'],
  'tanwin-eigennamen-01':  ['marfu-grundfall-01', 'eigennamen-fem-ohne-tanwin-01'],
  'tanwin-nach-harf-jarr-01': ['tanwin-eigennamen-01', 'harf-jarr-01', 'harf-jarr-li-01', 'li-eigenname-01'],
  'ya-nida-01':            ['marfu-grundfall-01', 'tanwin-eigennamen-01'],
  'tanwin-maennername-ta-01': ['tanwin-eigennamen-01', 'marfu-grundfall-01', 'mamnu-min-as-sarf-namen-01'],
  'mamnu-min-as-sarf-01':  ['marfu-grundfall-01'],
  'mamnu-min-as-sarf-plural-01': ['marfu-grundfall-01', 'mamnu-min-as-sarf-namen-01', 'jam-taksir-01'],
  'mamnu-min-as-sarf-namen-01':  ['marfu-grundfall-01', 'tanwin-eigennamen-01', 'tanwin-maennername-ta-01', 'mamnu-min-as-sarf-plural-01'],
  'jam-taksir-01':         ['mamnu-min-as-sarf-plural-01'],
  'jam-ghayr-aqil-01':     ['jam-taksir-01'],   // kutubun (mb1-92-1) ist auch ein gebrochener Plural (08.11.2026)
  'eigennamen-fem-ohne-tanwin-01': ['tanwin-eigennamen-01', 'ta-marbuta-fem-01', 'ta-marbuta-grenzen-01', 'fem-bildung-01'],
  'adjektive-an-ohne-tanwin-01': ['nat-bestimmtheit-01', 'nat-wen-beschreibt-01', 'nakira-marifa-01'],
  'nat-eigenname-01':      ['nat-bestimmtheit-01', 'nat-wen-beschreibt-01', 'tanwin-eigennamen-01', 'mubtada-khabar-01'],
  'nat-bestimmtheit-01':   ['nat-bestimmter-mudaf-01', 'nat-eigenname-01'],
  'nat-bestimmter-mudaf-01': ['nat-bestimmtheit-01', 'nat-wen-beschreibt-01'],
  /* Zahlen 3–10 (24.11.2026): markiert ist die ganze Verbindung عَشَرَةُ طُلَّابٍ / سَبْعَةُ طُلَّابٍ.
     Dort gelten die allgemeinen Iḍāfa-Regeln mit, und beide Zahlenregeln füreinander.
     Bei der Geschlechterregel zusätzlich die Tāʾ-marbūṭa-Regeln: der Lehrer nennt die
     Form mit ة „weiblich“ — im Zweifel mit drin. */
  'adad-3-10-idafa-01':    ['adad-3-10-genus-01', 'idafa-01', 'idafa-erkennen-01', 'mudaf-01', 'mudaf-ohne-al-01',
                            'mudaf-ilayh-01', 'idafa-zweitglied-01', 'idafa-kein-adjektiv-01'],
  'adad-3-10-genus-01':    ['adad-3-10-idafa-01', 'idafa-01', 'idafa-erkennen-01', 'mudaf-01', 'mudaf-ohne-al-01',
                            'mudaf-ilayh-01', 'idafa-zweitglied-01', 'idafa-kein-adjektiv-01',
                            'ta-marbuta-fem-01', 'ta-marbuta-grenzen-01', 'fem-bildung-01'],
  /* 24.11.2026, eins und zwei (Folge 34, 14:15, „Taliban wahidun, Na't“): وَاحِدٌ ist ein
     نَعْتٌ — an أَخٌ وَاحِدٌ / أُخْتٌ وَاحِدَةٌ gelten die allgemeinen نَعْت-Regeln mit
     (vier Bedingungen, Geschlecht, Bestimmtheit, Endung). Die Angleichung des Prädikats
     (mutabaqa-genus-01) gilt dort NICHT: وَاحِدٌ ist kein خَبَر. */
  'adad-1-2-nat-01':       ['nat-vier-bedingungen-01', 'nat-fem-01', 'nat-bestimmtheit-01', 'nat-wen-beschreibt-01'],
  /* 16.12.2026, Genitiv mit Fatḥa (Folge 38, 2:45): das Wort, an dem das gilt, gehört
     immer zu einer der Gruppen ohne Tanwīn — welche, hängt am Wort. Im Zweifel alle mit. */
  'mamnu-min-as-sarf-genitiv-01': ['mamnu-min-as-sarf-namen-01', 'mamnu-min-as-sarf-plural-01', 'tanwin-maennername-ta-01',
                                   'eigennamen-fem-ohne-tanwin-01', 'tanwin-eigennamen-01', 'adjektive-an-ohne-tanwin-01'],
  /* An مَسَاجِدُ (45752#pl, Subjekt) ist das Wort zugleich im Nominativ — wie bei
     mamnu-min-as-sarf-plural-01. */
  'mamnu-min-as-sarf-gruppen-01': ['marfu-grundfall-01']
};
const UEBUNG_DAZU_MEHRWORTIG = {
  'mudaf-01':            ['mudaf-ilayh-01', 'idafa-zweitglied-01'],
  'mudaf-ohne-al-01':    ['mudaf-ilayh-01', 'idafa-zweitglied-01'],
  'mudaf-ilayh-01':      ['mudaf-01', 'mudaf-ohne-al-01'],
  'idafa-zweitglied-01': ['mudaf-01', 'mudaf-ohne-al-01'],
  'mubtada-khabar-genus-01': ['jumla-ismiya-filiya-01', 'wortstellung-fokus-01'],  // al-bābu mughlaqun
  'satz-vs-wortgruppe-01':   ['jumla-ismiya-filiya-01', 'wortstellung-fokus-01']
};
/* Am Verb (dhahaba) beginnt ein Verbalsatz — dort gilt nichts vom Nominalsatz. */
const UEBUNG_DAZU_AM_NOMEN = {
  'jumla-ismiya-filiya-01': ['mubtada-khabar-01', 'mubtada-khabar-genus-01', 'satz-vs-wortgruppe-01'],
  'wortstellung-fokus-01':  ['mubtada-khabar-01', 'mubtada-khabar-genus-01', 'satz-vs-wortgruppe-01']
};
const UEBUNG_OBERBEGRIFF = {
  'idafa-01':              UEBUNG_IDAFA_STELLEN,
  /* li- und bi- hängen am Wort; ihr Name nennt es nicht so, dass ③ es fände —
     deshalb hier und nicht bei _WORT. */
  'harf-jarr-01':          ['hurufu-jarr-bedeutungen-01', 'harf-jarr-idafa-01', ...UEBUNG_LI_BI],
  'hurufu-jarr-bedeutungen-01': ['harf-jarr-idafa-01', ...UEBUNG_LI_BI.filter(id => !id.startsWith('harf-jarr-bi'))],
  'zarf-01':               UEBUNG_ZARF_IMMER,
  'zarf-mansub-01':        ['zarf-als-mudaf-01', 'zuruf-makan-weitere-01', 'zarf-makan-rollenname-01'],
  'irab-drei-faelle-01':   ['marfu-grundfall-01', 'tanwin-fath-alif-01', 'mansub-nach-kam-01', 'tanwin-nach-harf-jarr-01', 'tanwin-eigennamen-01',
                            'ya-nida-01', 'tanwin-maennername-ta-01', 'mamnu-min-as-sarf-01', 'mamnu-min-as-sarf-plural-01',
                            'mamnu-min-as-sarf-namen-01', 'mamnu-min-as-sarf-gruppen-01', 'mamnu-min-as-sarf-genitiv-01'],
  'mamnu-min-as-sarf-01':  ['mamnu-min-as-sarf-plural-01', 'mamnu-min-as-sarf-namen-01', 'tanwin-maennername-ta-01',
                            'adjektive-an-ohne-tanwin-01', 'eigennamen-fem-ohne-tanwin-01', 'tanwin-eigennamen-01',
                            'mamnu-min-as-sarf-gruppen-01', 'mamnu-min-as-sarf-genitiv-01'],
  /* 16.12.2026: die acht Gruppen (Folge 38, 13:15) sind derselbe Oberbegriff wie
     mamnu-min-as-sarf-01, nur aus dem Unterricht — jede Einzelgruppe gilt mit. */
  'mamnu-min-as-sarf-gruppen-01': ['mamnu-min-as-sarf-01', 'mamnu-min-as-sarf-plural-01', 'mamnu-min-as-sarf-namen-01',
                            'tanwin-maennername-ta-01', 'adjektive-an-ohne-tanwin-01', 'eigennamen-fem-ohne-tanwin-01',
                            'tanwin-eigennamen-01', 'mamnu-min-as-sarf-genitiv-01'],
  'nat-vier-bedingungen-01': ['nat-fem-01', 'mutabaqa-genus-01', 'nat-bestimmtheit-01', 'nat-wen-beschreibt-01',
                              'nat-bestimmter-mudaf-01', 'nat-eigenname-01', 'adjektive-an-ohne-tanwin-01']
};
/* Bei der Iḍāfa sind Ortsangabe, Besitzendung, Verkettung, ayyu und die Iḍāfa nach
   einer Präposition Sonderfälle mit eigenem Merkmal: am bloßen kitābu ḥāmidin
   liegt keins davon vor, sie bleiben dort falsche Antworten. Ihr Merkmal zeigt
   der Name meist nicht — gilt eins davon an einem künftig markierten Wort doch,
   steht es in aller Regel im selben Satz markiert und fällt über imSatz heraus. */
const UEBUNG_OBERBEGRIFF_WORT = {
  'idafa-01':              ['idafa-ayyu-01', 'zarf-als-mudaf-01', 'possessiv-ist-idafa-01', 'idafa-verkettung-01', 'harf-jarr-idafa-01'],
  'harf-jarr-01':          ['harf-jarr-fi-ala-01', 'harf-jarr-min-ila-01', 'mina-al-01'],
  'hurufu-jarr-bedeutungen-01': ['harf-jarr-fi-ala-01', 'harf-jarr-min-ila-01', 'mina-al-01', 'harf-jarr-bi-fi-01'],
  'zarf-01':               ['zuruf-makan-01', 'inda-ort-und-zeit-01', 'zarf-maa-inda-01', 'zarf-al-yawma-heute-01'],
  'zarf-mansub-01':        ['zuruf-makan-01', 'inda-ort-und-zeit-01', 'zarf-maa-inda-01', 'zarf-al-yawma-heute-01'],
  'zarf-makan-rollenname-01': ['zuruf-makan-01', 'inda-ort-und-zeit-01'],
  'zuruf-makan-weitere-01':   ['zuruf-makan-01', 'inda-ort-und-zeit-01', 'zarf-maa-inda-01'],
  'wortarten-01':          ['huwa-hiya-01', 'huwa-hiya-weitere-01', 'verb-enthaelt-pronomen-01']
};
/* Die Rolle „Verb", wie js/irab.js sie schreibt (fiʿl). */
const UEBUNG_ROLLE_VERB = String.fromCodePoint(0x0641, 0x0650, 0x0639, 0x0652, 0x0644);
/* Die Rollen „muḍāf" und „muḍāf ilayh", wie js/irab.js sie schreibt. Mitten in
   einer Kette (masjidu rasūli llāhi) steht dort „muḍāf ilayh (muḍāf)": dasselbe
   Wort ist zweites Glied UND erstes Glied, und jede Stelle der Iḍāfa gilt dort
   mit. Am 27.10.2026 ist kein solches Wort einzeln markiert (nur die ganze Kette,
   an idafa-verkettung-01) — das hier fängt das erste ab. */
const UEBUNG_ROLLE_MUDAF = String.fromCodePoint(0x0645, 0x064F, 0x0636, 0x064E, 0x0627, 0x0641);
const UEBUNG_ROLLE_ILAYH = UEBUNG_ROLLE_MUDAF + ' ' + String.fromCodePoint(0x0625, 0x0650, 0x0644, 0x064E, 0x064A, 0x0652, 0x0647);
function uebungKettenmitte(w){
  const r = String((w && w.rolle) || '');
  return r.startsWith(UEBUNG_ROLLE_ILAYH) && r.includes('(' + UEBUNG_ROLLE_MUDAF + ')');
}

function uebungNenntJedesWort(r, z, von, bis){
  for (let i = von; i <= bis; i++) if (!uebungNameNennt(r, uebungHervorWorte(z, i, i, 2))) return false;
  return true;
}

/* Alle Regeln, die an der hervorgehobenen Stelle mit der richtigen gelten —
   sie dürfen dort keine falsche Antwort sein. */
function uebungMitWahr(rule, z, von, bis){
  const id = rule.id, mit = new Set();
  const dazu = liste => (liste || []).forEach(x => mit.add(x));
  UEBUNG_ZUSAMMEN.forEach(g => { if (g.includes(id)) dazu(g); });
  dazu(UEBUNG_DAZU[id]);
  if (bis > von) dazu(UEBUNG_DAZU_MEHRWORTIG[id]);
  if (!z.slice(von, bis + 1).some(w => w && w.rolle === UEBUNG_ROLLE_VERB)) dazu(UEBUNG_DAZU_AM_NOMEN[id]);
  if (z.slice(von, bis + 1).some(uebungKettenmitte)) dazu(UEBUNG_IDAFA_STELLEN);
  dazu(UEBUNG_OBERBEGRIFF[id]);
  Object.keys(UEBUNG_OBERBEGRIFF).forEach(o => { if (UEBUNG_OBERBEGRIFF[o].includes(id)) mit.add(o); });
  Object.keys(UEBUNG_OBERBEGRIFF_WORT).forEach(o => { if (UEBUNG_OBERBEGRIFF_WORT[o].includes(id)) mit.add(o); });
  const worte = uebungHervorWorte(z, von, bis, 2);
  (UEBUNG_OBERBEGRIFF_WORT[id] || []).forEach(s => {
    const r = GRAMMAR_RULES.find(x => x.id === s);
    if (r && uebungNameNennt(r, worte)) mit.add(s);
  });
  if (bis > von) GRAMMAR_RULES.forEach(r => { if (uebungNenntJedesWort(r, z, von, bis)) mit.add(r.id); });
  mit.delete(id);
  return mit;
}

/* Ablenker fuer Modus 10: Regeln aus demselben Thema. Faellt das Thema aus
   (eine Regel, die in keinem Muster steht), wird auf die Farbgruppe
   ausgewichen - die buendelt inhaltlich Verwandtes. */
/* ⚠️ Der Ablenker muss sich AM NAMEN unterscheiden lassen, sonst ist die Frage
   unfair. Beim ersten Lauf am 30.07.2026 standen zur Wahl: "هَذَا (dies)",
   "هَذَا (dies – nicht „das")" und "هَذَا (Alif wird gesprochen, nicht
   geschrieben)". Das sind drei verschiedene, korrekt belegte Regeln - aber an
   ihren Namen ist nicht zu entscheiden, welche gemeint ist.
   Die Ursache liegt in der Benennung in grammar-data.js, nicht in der Auswahl
   hier; geaendert werden die Namen aber NICHT (sie stehen so an vielen
   Stellen). Stattdessen galt ein Ablenker mit demselben Namensstamm - dem Teil
   vor der Klammer - als letzte Wahl. ⛔ Seit 27.10.2026 kommt er NIE mehr
   (Begruendung in uebungAblenker unten und beim Block „JE FRAGE NUR EINE
   RICHTIGE ANTWORT"). */
const uebungNamensstamm = r => String(r.name || '').split('(')[0].trim();

function uebungAblenker(rule, anzahl, verboten, bevorzugt){
  const aus = verboten || new Set();
  const stamm = uebungNamensstamm(rule);
  /* `erlaubt` legt uebungenAufbauen() für die Dauer eines Aufbaus an: vorher wurde für jede Aufgabe jede Regel neu gefragt, ob sie
     ausgeblendet ist (23.12.2026). Ohne den Aufbau wird wie immer gefragt. */
  const vorrat = uebungAblenker.erlaubt || GRAMMAR_RULES.filter(r => !regelAusgeblendet(r) && !uebungKeineRegel(r));
  const brauchbar = r => r.id !== rule.id && !aus.has(r.id);
  /* ⛔ `find` — die ERSTE passende Kategorie gewinnt, und drei Regeln passen
     auf zwei Muster: verb-enthaelt-pronomen-01 (wortarten + verben),
     zarf-als-mudaf-01 (idafa + zarf), adjektive-an-ohne-tanwin-01 (nat + al).
     Fuer sie entscheidet also die REIHENFOLGE in SATZ_THEMEN, welche Regeln
     als falsche Antworten angeboten werden.

     Am 26.08.2026 geprueft und bewusst SO GELASSEN: hier geht es nur um
     plausible Ablenker, und beide Kategorien liefern plausible. Ein Fehler
     waere es erst, wenn davon abhinge, was Elias LERNT.

     ⚠️ Deshalb wird SATZ_THEMEN selbst nicht sortiert. Die Anzeige im
     Satzmodus steht seit dem 26.08. nach Aktualitaet — das rechnet
     themenNachAktualitaet() in js/saetze.js auf einer KOPIE. Wer die Liste
     an der Quelle umsortiert, aendert hier still die Ablenker mit. */
  const thema = (typeof SATZ_THEMEN !== 'undefined')
    ? SATZ_THEMEN.find(t=>t.muster && t.muster.test(rule.id)) : null;
  const imThema = r => thema ? thema.muster.test(r.id) : r.color === rule.color;
  const kandidaten = vorrat.filter(brauchbar);
  /* Der Namensstamm jeder Regel während eines Aufbaus einmal (`stamm`, liegt an der Liste `erlaubt`). */
  const staemme = uebungAblenker.erlaubt ? (vorrat.stamm || (vorrat.stamm = new Map(vorrat.map(r => [r, uebungNamensstamm(r)])))) : null;
  const nah        = new Set(kandidaten.filter(r=>(staemme ? staemme.get(r) : uebungNamensstamm(r)) === stamm));
  const passend    = kandidaten.filter(r=>!nah.has(r) && imThema(r)), passendSet = new Set(passend);
  const rest       = kandidaten.filter(r=>!nah.has(r) && !passendSet.has(r));
  /* ⛔ 27.10.2026, zwei Änderungen (Begründung beim Block „JE FRAGE NUR EINE
     RICHTIGE ANTWORT" oben):
     · Gleicher Namensstamm (`nah`) kommt NIE mehr — bis dahin letzte Wahl. Am
       30.07. standen so drei hadhā-Regeln zur Wahl, die alle am selben Wort gelten.
     · Aus anderen Themen (`rest`) nur noch Regeln, deren Name das Wort nennt
       (der Verrat-Fall unten). Eine beliebige Regel aus einem anderen Thema
       kann am Wort ebenso gelten — al-ṭullābu ist zugleich Sonnenbuchstabe,
       marfūʿ und bestimmt —, und das prüft niemand.
       Dass die Fragen, die dadurch wegfallen, nicht mit falschen Antworten aus
       anderen Themen zurückkommen, hat Elias am 27.10.2026 entschieden: „Nein, die
       weggefallenen Fragen in „Welche Regel?“ sollen wegbleiben.“ Bewacht von
       test-welche-regel-eindeutig.mjs (Prüfung 7). */
  const reihe = shuffle(passend).concat(typeof bevorzugt === 'function' ? shuffle(rest.filter(bevorzugt)) : []);
  /* ⛐ Bevorzugte zuerst — aber NICHT gefiltert: wer nur sie zuliesse, saehe
     bei einem seltenen Wort gar keine Ablenker mehr und verloere die Aufgabe,
     obwohl der Aufrufer sie danach ohnehin selbst prueft. */
  if (typeof bevorzugt === 'function')
    return reihe.filter(bevorzugt).concat(reihe.filter(r=>!bevorzugt(r))).slice(0, anzahl);
  return reihe.slice(0, anzahl);
}

/* ===================== Ablauf =====================
   Ein Zustand, ein Aufbau, eine Auswertung - fuer alle dreizehn. */
let UEB = { modus:null, liste:[], idx:0, gewaehlt:new Set(), beantwortet:false,
            richtig:0, gestellt:0 };
/* Die Aufgabe, deren deutsche Übersetzung gerade aufgedeckt ist (sonst
   verschwommen — renderUebung, Begründung bei SENT_DE_OFFEN in js/saetze.js). */
let UEB_DE_OFFEN = null;

/* Aufgaben werden je Thema EINMAL gebaut und gemerkt. Ohne das liefe
   analysiereSatz() bei jedem Reiterwechsel 186 mal je Modus - also 2418 mal,
   nur um die Zahlen an die Reiter zu schreiben.

   ⛔ DAS THEMA ALLEIN REICHT ALS SCHLUESSEL NICHT.
   Am 20.08.2026 im Browser gemessen: Satzmodus offen (Cache voll), dann in den
   Einstellungen ein Kapitel abgewaehlt, dann zurueck in den Satzmodus.
   `openSentences()` baut SENT.list richtig neu - 251 Saetze wurden zu 220 -,
   aber SATZ_THEMA war unveraendert, also griff der Cache: die Leiste zeigte
   weiter 5032 Aufgaben statt 4424, und die Aufgaben stammten aus Saetzen, die
   gar nicht mehr im Vorrat sind.

   Das trifft genau den haeufigsten Fall: Elias hakt ein Kapitel an. Deshalb
   gehoert die Satzliste in den Schluessel. Ein Fingerabdruck aus den IDs statt
   nur der Laenge - zwei Listen koennen gleich lang und verschieden sein. */
let UEB_CACHE = { thema:null, liste:null, nachModus:null };
const uebListenAbdruck = () => (typeof SENT !== 'undefined' && SENT.list)
  ? SENT.list.map(s=>s.id).join(',') : '';

/* ⛔⛔ KEINE AUFGABE, DEREN ANTWORT IN DER DEUTSCHEN UEBERSETZUNG STEHT.

   Elias am 06.09.2026, nachdem der arabische Verrat in Uebung 10 behoben war:
   „wenn die deutsche uebersetzung von einer antwortmoeglichkeit bereits
   verraet (so wie bei unseren beispiel zb) dann muss das auch geaendert
   werden" — und danach: „guck ob es irgendsowas gibt".

   Es gibt es, und nicht nur in Uebung 10. Gemessen ueber alle dreizehn:
     10 regel     5 Aufgaben   „jenes"  in „dies ist Zucker und JENES ist Milch."
      8 wortart   6 Aufgaben   „Nomen"  in „«al-bayti» ist ein NOMEN im Genitiv."
      6 kasus     2 Aufgaben   „Genitiv" in „das sind die fuenf GENITIV-Praepositionen."
   Es sind Saetze, die selbst von Grammatik handeln — dort steht die Antwort
   auf Deutsch daneben.

   ⚠️ Verglichen wird WORTWEISE, nicht als Teilzeichenkette. Die erste Fassung
   meldete zusaetzlich fuenf Treffer in Uebung 7, weil „amma" aus „Ḍamma" in
   „Ammars Heft" und in „Muhammad" steckt. Das waren meine Fehler, nicht die
   der Uebung. [[stichworttreffer_ist_kein_inhaltstreffer]]

   ⭐ Die Schranke sitzt in uebungenAufbauen() und gilt damit fuer ALLE Modi,
   auch fuer kuenftige — statt in jedem baue() einzeln.
   [[allgemeine_regel_statt_listeneintrag]] */
const UEB_DE_STOPP = new Set(['dies','das','der','die','den','dem','ein','eine',
  'einer','eines','und','oder','nach','mit','ohne','wird','sind','ist','sich',
  'sein','seine','nicht','auch','beim','vom','zum','zur','für','aus','bei',
  'als','wie','vor','steht','stehen','zwei','drei','alle','man','kann','wenn',
  'dann','immer','nur','hier','dort','dieser','diese','dieses']);
const UEB_DE_WORT = /[a-zäöüß]+/g;
const uebungDeWorte = t => { const m = uebungDeWorte.m || (uebungDeWorte.m = new Map()); let r = m.get(t); if (r === undefined){ if (m.size > 30000) m.clear(); r = (String(t || '').toLowerCase().match(UEB_DE_WORT) || [])
  .filter(w => w.length >= 4 && !UEB_DE_STOPP.has(w)); m.set(t, r); } return r.slice(); };

/* ⛔⛔ EIN ZITIERTES WORT IST KEIN SATZGLIED (06.09.2026 gemessen).
 *
 * Die Fachbegriff-Saetze sprechen ueber Grammatik und zitieren dabei Woerter
 * in Guillemets: „فِي الْبَيْتِ: «الْبَيْتِ» اِسْمٌ مَجْرُورٌ." Das zweite
 * الْبَيْتِ steht dort in seiner ZITIERFORM — es ist Gegenstand der Aussage,
 * nicht Teil ihres Satzbaus.
 *
 * `analysiereSatz()` weiss das nicht und liest es als مُبْتَدَأ. Ergebnis:
 * eine Aufgabe „In welchem Fall steht das hervorgehobene Wort?" mit der
 * Loesung **raf** — waehrend im selben Satz daneben steht, es sei
 * مَجْرُور. Wer richtig antwortet, bekommt „falsch".
 *
 * Gemessen: 25 Aufgaben stehen auf einem Wort in Guillemets, 13 davon auf
 * einem, dessen Endung die Analyse fuer falsch haelt, dazu 8 Tipp-Aufgaben
 * mit einem Zitatwort als Ziel. Von 4715 sind das 0,5 % — der Verlust ist
 * kleiner als der Schaden einer Aufgabe, die sich selbst widerspricht.
 *
 * ⚠️ Es wird NICHT nach „Anfuehrungszeichen" gesucht, sondern nach den
 * Guillemets « » — die deutschen „ " kommen in den Uebersetzungen vor und
 * haetten die halbe Liste getroffen.
 * [[zitierform_ist_nicht_satzkontext]] [[erfundene_begruendung_schliesst_den_fall]] */
const UEB_ZITAT = /[«»]/;
function uebungAufZitat(a){
  if (!a || !a.zeilen && !a.wortIdx && !a.ziele) return false;
  const wortAn = i => String((a.zeilen && a.zeilen[i] && a.zeilen[i].wort) || '');
  if (a.wortIdx != null){
    /* Auch die Spanne pruefen: eine Markierung kann mehrere Woerter fassen. */
    const bis = a.wortIdxBis != null ? a.wortIdxBis : a.wortIdx;
    for (let i = a.wortIdx; i <= bis; i++) if (UEB_ZITAT.test(wortAn(i))) return true;
  }
  if (Array.isArray(a.ziele)) for (const i of a.ziele) if (UEB_ZITAT.test(wortAn(i))) return true;
  return false;
}

function uebungVerraetDeutsch(a, satz){
  if (!a || !a.optionen || a.loesung == null) return false;
  const de = String((satz && satz.sentDe) || '').toLowerCase();
  if (!de) return false;
  const f = uebungVerraetDeutsch;   /* die Wörter des letzten Satzes gemerkt: alle Aufgaben eines Satzes kommen hintereinander */
  if (f.de !== de){ f.de = de; f.worte = new Set(de.match(UEB_DE_WORT) || []); }
  const imSatz = f.worte;
  const treffer = a.optionen.filter(o => uebungDeWorte(o.text).some(w => imSatz.has(w)));
  return treffer.length === 1 && treffer[0].wert === a.loesung;
}

/* Ein Bau der Übungsaufgaben in kleinen Schritten: Wortverzeichnis, dann Satz für Satz, dann je Übung die Aufgaben ohne Satz.
   schritt() tut das nächste Stück und sagt, ob alles fertig ist. In einem Zug durchlaufen (uebungenAufbauen) kommt dasselbe heraus
   wie in vielen Teilen (uebungenVorbauPlanen), weil Reihenfolge und Zufall gleich bleiben. (24.12.2026) */
function uebungenBau(saetze, thema, abdruck, kurz, stand){
  const nachModus = {}, bau = { thema, abdruck, kurz, stand, nachModus, gruppen: {}, fertig: false };
  UEBUNGEN.forEach(m=>nachModus[m.id] = []);
  /* Für die Dauer dieses Baus gemerkt: die erlaubten Regeln und die Lücken und Wörter der Geschichten (23.12.2026). */
  const wahl = { saetze: new Map(), luecke: new Map(), worte: new Map() };
  let erlaubt = null, lexikon = null, k = 0, i = 0, j = 0, teile = null, dazu = [];

  /* Ein Satz, Übung für Übung. Dauert es länger als 4 ms (beim ersten Satz entstehen die Wortlisten), geht es im nächsten Schritt weiter.
     `voraus`: was bau.probe() schon gebaut hat; der Bau übernimmt es, statt es noch einmal zu bauen. */
  let offen = null;
  const voraus = new Map();
  const satzAnfang = satz => ({ zeilen: analysiereSatz(satz.sentAr), m: 0, je: null });
  const satzAufgaben = (m, satz, { zeilen }) => {
    let aufgaben = [];
    try { aufgaben = m.baue(zeilen, satz) || []; }
    catch(e){ aufgaben = []; }   // ein kaputter Modus darf nicht die anderen mitnehmen
    const gut = [];
    aufgaben.forEach(a=>{
      if (uebungVerraetDeutsch(a, satz)) return;
      /* ⛔ Die Zeilen muessen VOR der Pruefung dran sein — uebungAufZitat()
         schlaegt sonst im Leeren nach und laesst alles durch. */
      if (uebungAufZitat({ ...a, zeilen })) return;
      gut.push({ ...a, satz, zeilen, modus:m });
    });
    return gut;
  };
  const satzSchritt = satz => {
    if (!satz.sentAr) return true;
    if (!offen){ offen = voraus.get(satz) || satzAnfang(satz); voraus.delete(satz); }
    const anfang = Date.now();
    while (offen.m < UEBUNGEN.length){
      if (Date.now() - anfang > 4) return false;
      const m = UEBUNGEN[offen.m++];
      const da = (offen.je && offen.je.get(m.id)) || satzAufgaben(m, satz, offen);
      for (const a of da) nachModus[m.id].push(a);
    }
    offen = null;
    return true;
  };
  /* Ein Stück der Aufgaben ohne Satz; fällt eines aus, fehlen wie bisher alle dieser Übung, die anderen bleiben. */
  const ohneSatzSchritt = m => {
    let ende = true;
    try {
      if (typeof m.ohneSatzTeile === 'function'){
        if (!teile) teile = m.ohneSatzTeile(nachModus[m.id]);
        const s = teile.next();
        if (!s.done){ dazu.push(...s.value); ende = false; }
      } else if (typeof m.ohneSatz === 'function') dazu = m.ohneSatz(nachModus[m.id]) || [];
    } catch(e){ dazu = []; }
    if (!ende) return false;
    dazu.forEach(a=>nachModus[m.id].push({ ...a, modus:m }));
    teile = null; dazu = [];
    return true;
  };

  /* ⛔ Die gemerkten Werte gelten nur WÄHREND eines Schritts: dazwischen rechnen andere Seiten, und die müssen frisch rechnen. */
  const imBau = tu => {
    const vorher = UEB_WORTGRUPPEN;
    UEB_WORTGRUPPEN = bau.gruppen;
    uebungAblenker.erlaubt = erlaubt;
    if (typeof geschichteWahl === 'function') geschichteWahl.bau = wahl;
    try { return tu(); }
    finally {
      UEB_WORTGRUPPEN = vorher; uebungAblenker.erlaubt = null;
      if (typeof geschichteWahl === 'function') geschichteWahl.bau = null;
    }
  };
  bau.schritt = () => {
    if (bau.fertig) return true;
    imBau(() => {
      if (!lexikon && typeof lexikonLeer === 'function') lexikon = lexikonLeer();
      if (lexikon && k < VOCAB_DATA.length){
        lexikonFuellen(lexikon, VOCAB_DATA.slice(k, k + 300));
        k += 300;
        if (k >= VOCAB_DATA.length){
          lexikonNehmen(lexikon);
          if (typeof GRAMMAR_RULES !== 'undefined' && typeof regelAusgeblendet === 'function')
            erlaubt = GRAMMAR_RULES.filter(r => !regelAusgeblendet(r) && !uebungKeineRegel(r));
        }
      }
      else if (i < saetze.length){ if (satzSchritt(saetze[i])) i++; }
      else if (j < UEBUNGEN.length){ if (ohneSatzSchritt(UEBUNGEN[j])) j++; }
      else bau.fertig = true;
    });
    return bau.fertig;
  };
  /* Nur diese Sätze und nur diese Übungen, sofort (uebungenProbe). Was der Bau schon hat, wird genommen; was hier neu entsteht, übernimmt er. */
  bau.probe = (auswahl, modi) => {
    while (typeof lexikonLeer === 'function' && !bau.fertig && (!lexikon || k < VOCAB_DATA.length)) bau.schritt();
    const durch = new Set(saetze.slice(0, i)), schon = new Set(), aus = {};
    return imBau(() => {
      for (const m of modi) aus[m.id] = [];
      for (const satz of auswahl){
        if (!satz.sentAr || (offen && satz === saetze[i])) continue;
        if (durch.has(satz)){ schon.add(satz); continue; }
        const v = voraus.get(satz) || satzAnfang(satz);
        if (!v.je) v.je = new Map();
        voraus.set(satz, v);
        for (const m of modi){
          if (!v.je.has(m.id)) v.je.set(m.id, satzAufgaben(m, satz, v));
          aus[m.id].push(...v.je.get(m.id));
        }
      }
      if (schon.size) for (const m of modi) for (const a of nachModus[m.id]) if (!a.ohneSatz && schon.has(a.satz)) aus[m.id].push(a);
      return aus;
    });
  };
  return bau;
}

const uebungenKurz = () => !!(typeof SETTINGS === 'object' && SETTINGS && SETTINGS.verbKurzzeilen);
/* Alles, wovon die Aufgaben außer der Satzliste abhängen: je Karte „gesehen“ und „freigeschaltet“, geänderte und eigene Wörter, die
   ausgeblendeten Regeln (gemessen am 24.12.2026: mehr liest der Bau nicht). Nur für Vorgebautes: gilt es noch? */
function uebungenStand(){
  let karten = '';
  for (const w of VOCAB_DATA) karten += (typeof schonGesehen !== 'function' || schonGesehen(w) ? 1 : 0) + (typeof istBekannt !== 'function' || istBekannt(w) ? 2 : 0);
  /* Gibt es eine Angabe in dieser App nicht, kann sie sich auch nicht ändern: dann zählt sie als leer. */
  const text = x => { try { return JSON.stringify(x()); } catch (e){ /* Angabe fehlt, siehe oben */ return ''; } };
  return [VOCAB_DATA.length, karten, text(() => WORT_AENDERUNGEN), text(() => PERSONAL_VOCAB), text(() => localStorage.getItem('vt_regeln'))].join('|');
}
function uebungenNehmen(bau, geprueft){
  /* Die Wortgruppen der Übungen 11, 14, 15 gehören zu ihrem Bau: eine Karte, die heute freigeschaltet wurde, gehört ab jetzt zur Auswahl. */
  UEB_WORTGRUPPEN = bau.gruppen;
  UEB_CACHE = { thema:bau.thema, liste:bau.abdruck, nachModus:bau.nachModus, kurz:bau.kurz, stand:bau.stand, geprueft };
  if (UEB.vorlaeufig) uebungErgaenzen(bau.nachModus);
  if (UEB_VORBAU.zahlenOffen) renderUebungsLeiste();
}

/* Die fertigen Aufgaben, wenn sie zu dem passen, was jetzt gilt; sonst nichts. */
function uebungenDa(){
  if (!UEB_CACHE.nachModus || UEB_CACHE.thema !== SATZ_THEMA || UEB_CACHE.kurz !== uebungenKurz() || UEB_CACHE.liste !== uebListenAbdruck()) return null;
  /* Vorgebautes wird beim ersten Öffnen einmal nachgeprüft. Danach zählt wie immer nur die Satzliste. */
  if (UEB_CACHE.geprueft === false){
    if (UEB_CACHE.stand !== uebungenStand()) return null;
    UEB_CACHE.geprueft = UEB_VORBAU.warOffen = true;
  }
  return UEB_CACHE.nachModus;
}
/* Der Bau, der gerade läuft, wenn er noch gilt, sonst ein neuer. */
function uebungenBauHolen(){
  const abdruck = uebListenAbdruck(), kurz = uebungenKurz(), stand = uebungenStand(), b = UEB_VORBAU.bau;
  if (!(b && b.thema === SATZ_THEMA && b.kurz === kurz && b.abdruck === abdruck && b.stand === stand))
    UEB_VORBAU.bau = uebungenBau(SENT.list, SATZ_THEMA, abdruck, kurz, stand);
  UEB_VORBAU.warOffen = true;
  return UEB_VORBAU.bau;
}

function uebungenAufbauen(){
  const da = uebungenDa();
  if (da) return da;
  /* Läuft der Bau im Hintergrund noch, wird sein Rest hier in einem Zug fertig. */
  const bau = uebungenBauHolen();
  UEB_VORBAU.bau = null;
  while (!bau.schritt());
  uebungenNehmen(bau, true);
  return bau.nachModus;
}

/* ⭐ ZUERST NUR EINE PROBE (24.12.2026). Elias, zu 9 bis 10 Sekunden in Talib, wenn der Satzmodus gleich nach dem Start aufgeht: „wäre gut wenn man das noch
   weiter nach unten kriegen kann bis auf 5 sec“. Für die erste Aufgabe reichen einige zufällige Sätze und die Übungen des heutigen Teils. Alles
   andere holt uebungenNachholen() in den Pausen nach; dann ergänzt uebungErgaenzen() die Liste, als wäre sie von Anfang an ganz gewesen.
   Die Geschichte (feste Reihenfolge) und Aufgaben ohne Satz kommen erst mit der ganzen Liste. Bewacht von test-satz-probe.mjs. */
const UEB_PROBE_SAETZE = 40, UEB_PROBE_UEBUNGEN = 4;
function uebungenProbe(){
  const nur = satzTeilIds(), modi = UEBUNGEN.filter(m => nur.has(m.id) && !m.reihenfolge);
  const bau = uebungenBauHolen(), saetze = shuffle(SENT.list.slice()), aus = {};
  if (satzAnfang()){ const m = new Map(saetze.map(s => [s, satzAnfangMass(s)])); saetze.sort((a, b) => (m.get(a).fremd - m.get(b).fremd) || (m.get(a).lang - m.get(b).lang)); }
  let voll = 0;
  for (let i = 0; i < saetze.length && (!i || voll < Math.min(UEB_PROBE_UEBUNGEN, modi.length)); i += UEB_PROBE_SAETZE){
    const teil = bau.probe(saetze.slice(i, i + UEB_PROBE_SAETZE), modi);
    for (const m of modi) aus[m.id] = (aus[m.id] || []).concat(teil[m.id]);
    voll = modi.filter(m => aus[m.id].length).length;
  }
  if (!voll) return null;
  UEB_WORTGRUPPEN = bau.gruppen;
  return aus;
}
function uebungenNachholen(){
  if (UEB_VORBAU.nachholen) return;
  UEB_VORBAU.nachholen = true;
  uebungenPause(() => {
    UEB_VORBAU.nachholen = false;
    if (!uebungenDa()) uebungenVorbauWeiter(uebungenBauHolen());
    else if (UEB_VORBAU.zahlenOffen) renderUebungsLeiste();
  });
}
/* Die ganze Liste ist da: hinter der Aufgabe, die gerade offen ist, steht ab jetzt alles. Was schon dran war, zählt mit, und eine falsche
   Aufgabe, die noch einmal kommen soll, behält ihren Platz. */
function uebungErgaenzen(nachModus){
  UEB.vorlaeufig = false;
  if (UEB.modus !== UEB_GEMISCHT) return;
  const vorn = UEB.liste.slice(0, UEB.idx + 1), hinten = UEB.liste.slice(UEB.idx + 1);
  const neu = uebungGemischteListe(satzTeilAuswahl(nachModus), vorn.filter(a => !a.nochmal));
  hinten.forEach((a, i) => { if (a.nochmal) neu.splice(Math.min(i, neu.length), 0, a); });
  UEB.liste = vorn.concat(neu);
  if (uebungAktuell()) uebungStandZeichnen();
}

/* ⭐ VORBAUEN IM HINTERGRUND (24.12.2026). Elias, zu 7,6 Sekunden beim Öffnen des Satzmodus in Talib: „geht es noch schneller?“
   Fast die ganze Zeit ging in den Bau der Aufgaben. Er läuft jetzt schon, während die Startseite, „Üben“ oder das Ende einer Runde offen ist, in kleinen
   Stücken und nur in den Pausen des Browsers. Ändert sich etwas (neue Karte gesehen, Kapitel, Regel), wird beim nächsten Ruhen neu
   gebaut. ⛔ Nicht während der Lernrunde. Im Satzmodus nur, solange dort noch etwas fehlt (uebungenNachholen). */
const UEB_VORBAU = { bau:null, uhr:null, warten:2000, warOffen:false, nachholen:false, zahlenOffen:false };
function uebungenVorbauPlanen(){
  clearTimeout(UEB_VORBAU.uhr);
  UEB_VORBAU.uhr = setTimeout(uebungenVorbauStart, UEB_VORBAU.warten);
}
function uebungenVorbauDarf(){
  return !!document.querySelector('#screen-home.active, #screen-ueben.active, #screen-fertig.active')
    && typeof SENT !== 'undefined' && SATZ_THEMA === 'alle' && !SATZ_REGELFILTER;
}
/* Holt die nächste Pause des Browsers; ohne requestIdleCallback (Safari) höchstens 8 ms am Stück. */
function uebungenPause(tu){
  if (typeof requestIdleCallback === 'function') return requestIdleCallback(tu);
  setTimeout(() => { const bis = performance.now() + 8; tu({ timeRemaining: () => bis - performance.now() }); }, 24);
}
function uebungenVorbauStart(){
  if (!uebungenVorbauDarf()) return;
  uebungenPause(() => {
    if (!uebungenVorbauDarf()) return;
    const saetze = satzListe('alle'), abdruck = saetze.map(s=>s.id).join(','), kurz = uebungenKurz();
    uebungenPause(() => {
      if (!uebungenVorbauDarf()) return;
      const stand = uebungenStand(), gilt = b => b && b.thema === 'alle' && b.kurz === kurz && b.stand === stand;
      if (gilt(UEB_CACHE) && UEB_CACHE.liste === abdruck) return;
      if (!(gilt(UEB_VORBAU.bau) && UEB_VORBAU.bau.abdruck === abdruck))
        UEB_VORBAU.bau = uebungenBau(saetze, 'alle', abdruck, kurz, stand);
      uebungenVorbauWeiter(UEB_VORBAU.bau);
    });
  });
}
function uebungenVorbauWeiter(bau){
  if (bau.laeuft) return;
  bau.laeuft = true;
  uebungenPause(zeit => {
    bau.laeuft = false;
    /* Seite gewechselt: der Bau bleibt liegen und geht beim nächsten Ruhen weiter. Schon gebraucht oder ersetzt: fertig. */
    if (UEB_VORBAU.bau !== bau || !(uebungenVorbauDarf() || document.querySelector('#screen-sentences.active'))) return;
    do { if (bau.schritt()){ UEB_VORBAU.bau = null; uebungenNehmen(bau, UEB_VORBAU.warOffen); return; } } while (zeit.timeRemaining() > 4);
    uebungenVorbauWeiter(bau);
  });
}

/* Waehler mit Gruppen — Elias' Entscheidung vom 19.08.2026 (Entwurf B3).
   Gruppiert wird nach dem Feld `art`, das die Modi ohnehin tragen: die
   Ueberschrift sagt, WAS man tun muss, bevor man den Namen liest.

   ⛔ Der alte Streifen war 2061 px breit bei 13 Modi. Jeder neue Modus
   verlaengerte den Wischweg, ohne dass mehr zu sehen war — genau das, was
   Elias dreimal gemeldet hat. */
/* ⚠️ Seit dem 16.09.2026 sind alle Tipp-Übungen `mehrfach` (die Frage verrät
   die Anzahl nicht mehr, siehe uebungSammel). Die frühere Gruppe
   „Antippen" für `tippen` bliebe leer und fällt deshalb weg. */
const UEB_GRUPPEN = [
  ['Antippen',         'mehrfach'],
  ['Auswählen',        'wahl'],
  /* ⭐ Dritte Gruppe seit dem 22.09.2026 — die Übersetzungsübung. Die
     Überschrift sagt, WAS man tun muss, bevor man den Namen liest; „Schreiben"
     ist bei dieser Übung die eigentliche Information. */
  ['Schreiben',        'schreiben'],
  /* ⭐ Vierte Gruppe seit dem 04.10.2026 — der Satzbau (Übung 18). */
  ['Bauen',            'bauen'],
  /* ⭐ Fünfte Gruppe seit dem 09.11.2026 — die Geschichte (Übung 22). */
  ['Geschichte',       'geschichte']
];

/* ⛔ Eine Übung mit `ruht:true` (seit 19.10.2026, Übung 1 — Begründung an ihrem Eintrag) steht
   nicht in der Auswahl-Liste und nicht in der Übungsstatistik. Ihre Nummer bleibt: Elias nennt
   die Übungen beim Namen ihrer Zahl („Übung 16"), und keine andere rückt nach. In „Gemischt"
   und im Tagesziel fehlt sie schon über satzTeile(). */
function uebungAktiv(m){ return !!m && !m.ruht; }

function renderUebungsLeiste(){
  const blatt = document.getElementById('uebBlatt');
  if (!blatt) return;
  /* Noch nicht fertig: die Liste steht schon da, die Zahlen kommen nach. */
  const alle = uebungenDa();
  UEB_VORBAU.zahlenOffen = !alle;
  if (!alle) uebungenNachholen();
  const anzahl = m => alle ? uebungAnzahl(alle[m.id], m) : '…';
  const zeile = m => {
    /* Die Zahl einer Runde, nicht des ganzen Vorrats — seit „je Antwort gleich
       viele" (uebungAnzahl) ist das nicht mehr dasselbe. */
    const n = anzahl(m);
    /* Die Zahl steht dran, auch wenn sie 0 ist. Elias' Auflage: ein Modus
       ohne Fragen sagt das ehrlich, statt ins Leere zu laufen. */
    return `<button class="zeile${UEB.modus===m.id?' aktiv':''}${n?'':' leer'}" type="button" data-uebmodus="${m.id}"`
         + `${n?'':' title="In dieser Auswahl gibt es dazu keine Frage."'}>`
         /* ⭐ Die Nummer steht seit dem 06.09.2026 dabei. Elias: „oben
            nummeriert er die satzübung gemäß der reihenfolge in der liste, die
            liste selbst jedoch gibt keine zahlenreihenfolge wider. ich möchte
            das die liste auch diese zahlenreihenfolge hat damit ich nur die
            zahl sehen muss und dann potentiell in diese übung intensiver üben
            kann wenn ich will."
            Ueber der Aufgabe steht sie laengst („10. Welche Regel?"), nur in
            der Auswahl fehlte sie — dieselbe Zahl an zwei Orten, einer davon
            stumm. [[widerspruch_liegt_in_der_beschriftung]] */
         /* ⚠️ Die Nummer steht INNERHALB von .ar, nicht daneben: .links ist
            eine Spalte (flex-direction:column), ein Geschwisterknoten stuende
            also unter dem Namen statt davor. */
         /* ⚠️ arabischHervor() maskiert selbst — escapeHtml() daneben würde
            die eingesetzten <span> gleich wieder unkenntlich machen. Der Name
            traegt bei zehn der dreizehn Uebungen Arabisch („مُبْتَدَأ / خَبَر"),
            und das stand hier bei Faktor 1,00. */
         + `<span class="links"><span class="ar"><span class="unr">${m.nr}.</span>`
         + `${arabischHervor(m.name)}</span></span>`
         + `<span class="n">${n}</span></button>`;
  };
  /* ⚠️ Erst die bekannten Gruppen, danach alles, was in keine passt. Ohne den
     Rest-Zweig wuerde ein neuer Modus mit unbekannter `art` lautlos
     verschwinden — und das ist die Sorte Fehler, die niemand meldet. */
  const vergeben = new Set();
  let html = UEB_GRUPPEN.map(([titel, art])=>{
    const teil = UEBUNGEN.filter(m=>m.art===art && uebungAktiv(m));
    teil.forEach(m=>vergeben.add(m.id));
    if (!teil.length) return '';
    return `<div class="gruppe">${escapeHtml(titel)}</div>` + teil.map(zeile).join('');
  }).join('');
  const rest = UEBUNGEN.filter(m=>!vergeben.has(m.id) && uebungAktiv(m));
  if (rest.length) html += '<div class="gruppe">Weitere</div>' + rest.map(zeile).join('');

  /* Gemischt steht GANZ OBEN und in einer eigenen Gruppe — es ist keine der
     drei Antwortarten, sondern der Verzicht auf die Wahl. Elias' Anlass:
     „wenn man nicht weiß welchen man jetzt unbedingt üben sollte." Wer das
     sucht, sucht es vor der Liste, nicht dahinter. */
  /* v606: Gemischt zeigt den heutigen Teil (satzTeile()) — seit v618 den,
     der gerade dran ist (nach „geschafft" der andere, satzTeilStand()). */
  const teilHeute = satzTeilStand().jetzt, imTeil = satzTeilIds(teilHeute);
  const gesamt = alle ? UEBUNGEN.filter(m => imTeil.has(m.id)).reduce((s,m)=>s + uebungAnzahl(alle[m.id], m), 0) : '…';
  html = '<div class="gruppe">Ohne Auswahl</div>'
       + `<button class="zeile${UEB.modus===UEB_GEMISCHT?' aktiv':''}${gesamt?'':' leer'}" type="button"`
       + ` data-uebmodus="${UEB_GEMISCHT}"${gesamt?'':' title="In dieser Auswahl gibt es keine Frage."'}>`
       + '<span class="links"><span class="ar">Gemischt — Teil ' + teilHeute + ' (' + imTeil.size + ' Modi reihum)</span></span>'
       + `<span class="n">${gesamt}</span></button>`
       + html;
  blatt.innerHTML = html;

  const jetzt = UEBUNGEN.find(m=>m.id===UEB.modus);
  const wert = document.getElementById('uebWert');
  const zahl = document.getElementById('uebZahl');
  if (wert) wert.textContent = jetzt ? jetzt.name
                             : (UEB.modus===UEB_GEMISCHT ? 'Gemischt' : 'Modus wählen');
  if (zahl) zahl.textContent = jetzt ? `${anzahl(jetzt)} Fragen`
                             : (UEB.modus===UEB_GEMISCHT ? `${gesamt} Fragen`
                                                         : `${UEBUNGEN.filter(uebungAktiv).length} Modi`);
  /* „im Satzmodus üben“ von einer Regelkarte: hier steht, woraus die Aufgaben gebaut sind (bis 19.12.2026 stand es am Lesemodus). */
  if (zahl && UEB.modus && SATZ_REGELFILTER) zahl.textContent = `Regel: ${SATZ_REGELFILTER.name} · ${SENT.list.length} ${SENT.list.length === 1 ? 'Satz' : 'Sätze'}`;

}

/* ---------- Gemischt läuft beim Öffnen von selbst (07.09.2026) ----------

   Elias, nachdem der erste Versuch ein Knopf war: „ich will nicht diesen
   gemischt starten button haben sondern einfach das ich schon direkt drinnen
   bin in dem modus und direkt anfangen kann mit dem lesen der frage."

   ⛔ Nur, wenn gerade NICHTS läuft. Wer den Satzmodus mit einer laufenden
   Übung verlässt und zurückkommt, bekäme sonst statt seiner Übung den
   gemischten Modus — und der Zwischenstand („4 von 7 richtig") wäre weg, ohne
   dass etwas meldet. [[zweiter_aufruf_ueberschreibt_still]]

   ⚠️ `uebungStarten()` gibt bei leerer Auswahl selbst auf und meldet es per
   Hinweis. Das darf hier NICHT passieren — Elias hat nichts getan, es ist der
   Start. Deshalb wird vorher gezählt und bei null stillschweigend gelesen.
   [[keine_meldung_ohne_seine_handlung]] */
function starteGemischtFallsFrei(){
  if (UEB.modus) return;
  const probe = uebungenDa() ? null : uebungenProbe();
  if (probe){ uebungStarten(UEB_GEMISCHT, probe); return; }
  const alle = uebungenAufbauen();
  const gesamt = UEBUNGEN.reduce((s, m) => s + (alle[m.id] || []).length, 0);
  if (!gesamt) return;
  uebungStarten(UEB_GEMISCHT);
}

/* ⭐ JEDE ANTWORT UNGEFÄHR GLEICH OFT (25.09.2026). Elias mit Bild von Übung 11
   (Lösung هَذَا): „hier sind denke ich viele sätze auf hadha ausgelegt aber es
   sollen bewusst ungefähr gleichviele von jeder antwort geben damit jede
   antwort gleich oft ungefähr drankommt". Gemessen in seiner Auswahl: von 152
   Aufgaben hatten 98 die Lösung هَذَا und 34 هَذِهِ — in den ersten 15 kamen im
   Mittel fast zehnmal هَذَا, die übrigen sieben Formen zusammen kaum zweimal.
   Deshalb REIHUM nach Lösung statt einfach gemischt: je Lösung ein Korb,
   gezogen wird abwechselnd aus jedem — dieselbe Idee wie
   uebungGemischteListe() für die Modi. Die ersten Aufgaben enthalten so jede
   Antwort einmal, bevor eine zum zweiten Mal kommt. Kleine Körbe laufen
   früher aus; dann wird der Rest reihum weitergezogen.

   ⭐ FÜR ALLE AUSWAHL-ÜBUNGEN (art 'wahl', 6–14), nicht nur 11, 13, 14. Elias:
   „das sollte auch bei den anderen aufgaben so sein mit reihum die anderen bei
   denen es sinn macht und ich glaube das sollten alle sein bin mir aber nciht
   sicher" — und zu Übung 7: „hier möchte ich auch, dass alle
   antwortmöglichkeiten ungefähr gleich oft dran kommen". Nicht bei „Antippen"
   (1–5: dort gibt es keine einzelne Antwort) und nicht bei „Übersetzen" (15).
   Gemessen am 25.09. in seiner Auswahl: Übung 7 hatte 288 von 605 Aufgaben mit
   Ḍammatān, Übung 8 597 von 717 mit „Nomen", Übung 10 389 von 540 „männlich".

   ⭐ ZWEITE STUFE: DER GRUND. Trägt eine Aufgabe `grund` (Übung 6 und 7: die
   Rolle des Wortes), wird INNERHALB einer Antwort noch einmal reihum nach dem
   Grund gezogen. Elias zu Übung 7: „auch sollen die sätze so konzipiert sein
   das es zb im genitiv steht und deswegen ein kasra zb bekommt … generell auch
   beispielsweise könnte das ein adjektiv sein und deswegen die selbe endung
   bekommen wie das wort davor und ich muss das ganze halt herausfinden … in den
   meisten fällen ist es halt im nominativ und meist mit dumma tanween aber ich
   mcöhte mein kopf etwas bemühen". Kasra kommt dann abwechselnd nach einer
   Präposition, als مُضَاف إِلَيْه und als نَعْت — nicht immer aus demselben Grund. */
function uebungReihum(liste, schluessel, zweiter){
  const koerbe = new Map();
  for (const a of liste){
    const k = schluessel(a);
    if (!koerbe.has(k)) koerbe.set(k, []);
    koerbe.get(k).push(a);
  }
  let runde = shuffle([...koerbe.values()])
    /* ⭐ Aufgaben ohne Satz (a.ohneSatz, Übung 17) stehen in ihrem Korb HINTER den Satzaufgaben:
       die Sätze bleiben der Hauptteil. Das Sortieren ist stabil — unter Gleichen bleibt das Gemischte. */
    .map(k => (zweiter && k.some(a => zweiter(a) != null)) ? uebungReihum(k, zweiter, null)
      : shuffle(k).sort((x, y) => (x.ohneSatz ? 1 : 0) - (y.ohneSatz ? 1 : 0)));
  const raus = [];
  while (runde.length){
    /* Die Naht: die erste Antwort einer Runde soll nicht die letzte der
       vorigen sein — sonst käme dieselbe zweimal hintereinander. */
    const zuletzt = raus.length ? schluessel(raus[raus.length - 1]) : null;
    if (zuletzt !== null && runde.length > 1 && schluessel(runde[0][0]) === zuletzt) runde.push(runde.shift());
    for (const k of runde) raus.push(k.shift());
    runde = shuffle(runde.filter(k => k.length));
  }
  return raus;
}
/* Wonach reihum gezogen wird — oder null, wenn es nichts gibt.
   ⭐ Übung 1, 3, 4 und 5 tragen `reihum` (25.09.2026, Elias: „lasse auch bei
   den genitiv präpositionen immer durchrutieren sodass ich jede mal sehe und
   auch die gründe warum es im gentiv ist" — und für alle, „bei denen es
   geht"): bei 4/5 die Präpositionen bzw. ظُرُوف des Satzes, bei 1/3 die Art
   der Frage. Eine Aufgabe mit mehreren kommt in den Korb ihres SELTENSTEN —
   so hat jede Präposition, die überhaupt vorkommt, einen eigenen Korb.
   Sonst: die Lösung — entschieden an den AUFGABEN, nicht an m.art
   (test-eindeutige-ziele.mjs); „Antippen" ohne `reihum` und „Übersetzen"
   haben keine einzelne Lösung. */
function uebungSchluessel(liste){
  if (liste.some(a => a && Array.isArray(a.reihum))){
    const n = new Map();
    for (const a of liste) for (const k of (a.reihum || [])) n.set(k, (n.get(k) || 0) + 1);
    return a => {
      const ks = (a.reihum || []).slice().sort((x, y) => (n.get(x) - n.get(y)) || (x < y ? -1 : x > y ? 1 : 0));
      return ks.length ? ks[0] : '—';
    };
  }
  if (liste.some(a => a && a.loesung != null)) return a => String(a.loesung);
  return null;
}
/* ⭐⭐ JE ANTWORT UNGEFÄHR GLEICH VIELE SÄTZE (25.09.2026). Elias, mit Bild von
   Übung 6: „es ist auch wichtig das bei all diesen aufgaben bei denen es geht
   das sie pro antwort ungefähr alle gleich viele sätze haben. also in diesem
   fall wenn es ingesamt 30 sätze zu dieser übung gibt dann sollte jede antwort
   10 sätze haben bei der jene antwort richtig ist. das soll verhindern das zb
   nominativ 100 sätze hat bei der es als richtige antwort geht aber die
   anderen beiden haben nur jeweilis 10 sätze und so wird natürlich nominativ
   öfter dran kommen."
   Reihum allein reichte dafür nicht: sind die kleinen Körbe leer, bleibt am
   Ende nur der große übrig (gemessen: Übung 6 Nominativ 557, Genitiv 240).
   Also bekommt jede Antwort höchstens so viele Aufgaben wie die seltenste —
   aber mindestens UEB_JE_ANTWORT_MIN, sonst schrumpfte eine Übung mit einer
   sehr seltenen Antwort (Übung 7: nur 4 Sätze mit Kasratayn) auf eine
   Handvoll. Ich hatte 10 vorgeschlagen; Elias darauf: „mach mindestens 15". Welche
   Aufgaben einer großen Antwort drankommen, wird je Runde neu gewürfelt — so
   kommt über mehrere Runden jeder Satz dran. Die seltenen Antworten brauchen
   mehr Sätze aus seinen Büchern; das zeigt pruefe-satzmodus-aktuell. */
const UEB_JE_ANTWORT_MIN = 15;
function uebungDeckelJeAntwort(liste, schluessel){
  const n = new Map();
  for (const a of liste){ const k = schluessel(a); n.set(k, (n.get(k) || 0) + 1); }
  return n.size ? Math.max(Math.min(...n.values()), UEB_JE_ANTWORT_MIN) : 0;
}
function uebungGleichViele(liste, schluessel){
  const deckel = uebungDeckelJeAntwort(liste, schluessel), zaehl = new Map();
  /* ⭐ Aufgaben ohne Satz (a.ohneSatz, Übung 17 „kurze Zeilen") zählen ZULETZT: der Deckel streicht
     dann eine kurze Zeile und nie einen Satz. Gemessen am 13.10.2026: mit den Zeilen hatte eine Person
     mehr als 15 Aufgaben, und vier ihrer Satzaufgaben fielen heraus. Das Sortieren ist stabil. */
  return shuffle(liste.slice()).sort((x, y) => (x.ohneSatz ? 1 : 0) - (y.ohneSatz ? 1 : 0)).filter(a => {
    const k = schluessel(a), z = zaehl.get(k) || 0;
    if (z >= deckel) return false;
    zaehl.set(k, z + 1);
    return true;
  });
}
/* So viele Aufgaben kommen in einer Runde wirklich dran — für den Wähler, damit
   dort dieselbe Zahl steht wie später in der Aufgabe („1 / N"). */
/* Eine Einstellung hat die Aufgaben geändert, während eine Runde offen war: die Runde mit den neuen Aufgaben beginnen.
   Vorher zeigte der Kopf die neue Zahl und die Runde lief mit der alten Liste weiter (aus Talib v45, 24.12.2026). */
function uebungNachEinstellung(){
  if (!UEB || !UEB.modus) return;
  UEB_CACHE = {};
  uebungStarten(UEB.modus);
}

function uebungAnzahl(liste, modus){
  liste = liste || [];
  if (modus && modus.reihenfolge) return liste.length;   // Geschichte: läuft der Reihe nach, wird nie gekürzt
  const s = uebungSchluessel(liste);
  if (!s) return liste.length;
  const deckel = uebungDeckelJeAntwort(liste, s), n = new Map();
  for (const a of liste){ const k = s(a); n.set(k, (n.get(k) || 0) + 1); }
  let summe = 0;
  for (const v of n.values()) summe += Math.min(v, deckel);
  return summe;
}
function uebungMischen(m, liste){
  const s = uebungSchluessel(liste);
  if (!s) return shuffle(liste.slice());
  const zweiter = liste.some(a => a && Array.isArray(a.reihum))
    ? (a => (a.grundArt == null ? null : String(a.grundArt)))
    : (a => (a.grund == null ? null : String(a.grund)));
  return uebungReihum(uebungGleichViele(liste, s), s, zweiter);
}

function uebungStarten(modusId, probe){
  const alle = probe || uebungenAufbauen();
  /* Gemischt ordnet reihum an und ist deshalb schon fertig gemischt —
     ein zweites shuffle() unten wuerde genau die Abwechslung zerstoeren,
     fuer die Elias den Modus haben wollte. */
  const gemischt = modusId === UEB_GEMISCHT;
  /* v606: „Gemischt" = die Übungen des heutigen Teils reihum (satzTeilAuswahl). */
  const liste = gemischt ? uebungGemischteListe(satzTeilAuswahl(alle)) : (alle[modusId] || []);
  if (!liste.length){
    const m = UEBUNGEN.find(x=>x.id===modusId);
    toast(`${gemischt ? 'Gemischt' : (m ? m.name : 'Dieser Modus')}: in dieser Auswahl keine Frage. Anderes Thema wählen.`);
    return;
  }
  if (LUECKE.aktiv) beendeLuecke();
  const mod = UEBUNGEN.find(x=>x.id===modusId);
  /* Übung 22 (Geschichte) bleibt in Buchreihenfolge — Begründung an ihrem Eintrag. */
  UEB = { modus:modusId, liste: gemischt ? liste : (mod && mod.reihenfolge ? liste.slice() : uebungMischen(mod, liste)), idx:0, gewaehlt:new Set(),
          beantwortet:false, richtig:0, gestellt:0, vorlaeufig: !!probe,
          /* Ohne das stünde der Text der letzten Übersetzung noch im Feld, und ein
             leeres „Prüfen" würde ihn werten (18.12.2026). */
          eingabeLeeren:true,
          /* v618: für welchen Teil „Gemischt" gebaut ist (uebungWeiter() baut um). */
          teil: gemischt ? satzTeilStand().jetzt : null };
  document.getElementById('gramPopover').classList.remove('show');
  uebungAnsicht(true);
  renderUebungsLeiste();
  renderUebung();
}

function uebungBeenden(){
  const stand = UEB.gestellt ? `${UEB.richtig} von ${UEB.gestellt} richtig` : null;
  UEB.modus = null;
  uebungAnsicht(false);
  renderUebungsLeiste();
  renderSentence();
  if (stand) toast(stand);
}

/* ⛔ Die alte Satzansicht (#sentenceCard, .sent-nav) bleibt immer verborgen (19.12.2026, wie Talib 36562b9). Elias,
   26.11.2026, dort nach „Beenden“: „Das ist der alte Lesemodus und der sollte eigentlich komplett verschwinden. […] ich
   sollte darauf nicht kommen“; hier am 19.12.2026 zum Lesemodus: „Ja, rausnehmen“. Ohne Übung steht nur der Hinweis
   #satzLeer da, „Beenden“ und das Ende einer Übung führen zurück. Bewacht von test-satz-ohne-lesemodus.mjs. */
/* Während einer Aufgabe bleibt auf dem Handy oben nur eine schmale Zeile mit Zurück und Stand (24.12.2026). Elias zum
   Vorschlag „Weniger Kopf über der Aufgabe im Satz-Modus“: „dann mach das alles“. Logo, Flamme, Punkte, Titel und
   Übungsauswahl sind wieder da, sobald die Übung zu ist. Der Stil steht bei body.satz-fokus in index.html. */
function satzFokus(){
  const seite = document.getElementById('screen-sentences'), box = document.getElementById('uebBox');
  document.body.classList.toggle('satz-fokus', !!(seite && box && seite.classList.contains('active') && !box.classList.contains('hidden')));
}
function uebungAnsicht(an){
  document.getElementById('sentenceCard').classList.add('hidden');
  const nav = document.querySelector('.sent-nav');
  if (nav) nav.classList.add('hidden');
  document.getElementById('uebBox').classList.toggle('hidden', !an);
  if (typeof satzFokus === 'function') satzFokus();
  const leer = document.getElementById('satzLeer');
  if (leer) leer.classList.toggle('hidden', an);
}

/* „Beenden“ führt dahin zurück, wo man vorher war (wie die Zurück-Taste). */
function uebungBeendenUndZurueck(){
  uebungBeenden();
  if (typeof geheZurueck === 'function') geheZurueck();
}

function uebungAktuell(){ return UEB.liste[UEB.idx] || null; }

/* ⭐ Der Modus einer Aufgabe steht AN DER AUFGABE, nicht am Zustand.
   uebungenAufbauen() haengt jeder Aufgabe `modus:m` an. Solange nur ein Modus
   auf einmal lief, war das dasselbe wie UEBUNGEN.find(x=>x.id===UEB.modus) —
   im gemischten Modus ist es das nicht mehr, und dann ist die Aufgabe die
   Wahrheit. Der Rueckfall haelt die Stellen am Leben, die vor der ersten
   Aufgabe fragen. */
function uebungModusVon(a){
  return (a && a.modus) ? a.modus : UEBUNGEN.find(x=>x.id===UEB.modus);
}

/* ---------- Der gemischte Modus (05.09.2026) ---------------------------------
   Elias: „Beim satzmodus sollte es auch einen ‚gemischt' oder ‚Alle' Modus
   geben wo jedes drankommt und immer unterschiedliche. Damit man einfach alle
   üben kann wenn man nicht weiß welchen man jetzt unbedingt üben sollte."

   ⛔ Zwei Anforderungen, nicht eine. „wo jedes drankommt" heisst: kein Modus
   darf hinten liegenbleiben. „und immer unterschiedliche" heisst: nicht
   fuenfmal dieselbe Sorte hintereinander. Blosses shuffle() ueber alles
   erfuellt nur die erste — bei 1152 Aufgaben aus Modus 8 und 23 aus Modus 9
   waeren die ersten zwanzig Fragen mit hoher Wahrscheinlichkeit alle aus
   demselben Topf.

   Deshalb REIHUM statt gemischt: jede Modusliste wird fuer sich gemischt, dann
   wird abwechselnd eine Aufgabe je Modus gezogen. Leere Modi fallen weg, kurze
   laufen frueher aus — die Reihenfolge bleibt bis zuletzt durchmischt.

   ⚠️ Es ist KEIN Eintrag in UEBUNGEN. Ein Eintrag braucht ein eigenes baue(),
   und der gemischte Modus baut nichts eigenes — er ordnet nur an, was die
   dreizehn schon gebaut haben. Er stuende sonst in renderUebungsLeiste()
   zwischen den echten Modi und wuerde in uebungenAufbauen() eine leere Liste
   erzeugen. */
const UEB_GEMISCHT = 'gemischt';

/* `schon`: Aufgaben, die gerade schon dran waren (uebungErgaenzen). Sie werden behandelt, als hätte diese Liste sie gezogen: ihre Übung ist in
   diesem Durchgang fertig, ihr Satz kommt darin nicht noch einmal, ihre Antwort war dran. */
function uebungGemischteListe(nachModus, schon = []){
  /* ⛔ Auch der ERSTE Durchgang wird gemischt. Ohne das aeussere shuffle()
     begannen alle drei Probelaeufe im Browser mit exakt „1,2,3,…,13" — die
     Umsortierung griff erst ab Runde zwei, und die ersten dreizehn Fragen
     sahen bei jedem Start gleich aus. Genau die sieht Elias zuerst. */
  /* ⭐ uebungZiehen() nimmt vom ENDE eines Korbs. Aufgaben ohne Satz (Übung 17, kurze Zeilen)
     wandern deshalb an den ANFANG: in der gemischten Runde kommen erst die Sätze dran. */
  /* ⛔ `reihenfolge` (Übung 22, Geschichte): nicht mischen, sondern umgedreht in den Korb —
     uebungZiehen() nimmt vom ENDE, so kommen die Lücken einer Lektion der Reihe nach. */
  let koerbe = shuffle(UEBUNGEN.map(m => (m.reihenfolge ? (nachModus[m.id] || []).slice().reverse() : uebungMischen(m, nachModus[m.id] || []))
                                           .sort((x, y) => (y.ohneSatz ? 1 : 0) - (x.ohneSatz ? 1 : 0)))
                               .filter(k => k.length));
  const raus = [];
  let i = 0;
  let imDurchgang = new Set();   // Sätze, die in diesem Durchgang schon dran waren (uebungZiehen)
  if (schon.length){
    let dran = new Set();
    for (const a of schon){
      if (dran.has(a.modus)){ dran = new Set(); imDurchgang = new Set(); }
      dran.add(a.modus);
      if (a.satz && a.satz.sentAr) imDurchgang.add(a.satz.sentAr);
      const korb = koerbe.find(k => k.length && k[0].modus === a.modus);
      if (!korb) continue;
      const s = uebungSchluessel(korb), hier = korb.indexOf(a);
      let platz = korb.length - 1;
      if (s) while (platz > 0 && s(korb[platz]) !== s(a)) platz--;
      if (s && s(korb[platz]) !== s(a)) platz = hier;
      if (hier >= 0 && hier !== platz) korb[hier] = korb[platz];
      if (platz >= 0) korb.splice(platz, 1);
    }
    koerbe = koerbe.filter(k => k.length);
    const fertig = koerbe.filter(k => dran.has(k[0].modus));
    koerbe = fertig.concat(koerbe.filter(k => !dran.has(k[0].modus)));
    i = fertig.length;
  }
  while (koerbe.length){
    /* ⭐ Nach jedem vollen Durchgang wird die Reihenfolge der Modi NEU
       gemischt. Ohne das laeuft die Liste stur 1,2,3,…,13,1,2,3,… — im
       Browser gemessen, die ersten 26 Aufgaben waren genau das. Reihum
       allein erfuellt „wo jedes drankommt", aber nicht „und immer
       unterschiedliche": ab der zweiten Runde weiss man, was kommt. */
    if (i >= koerbe.length){
      i = 0;
      imDurchgang = new Set();
      const zuletzt = raus.length ? raus[raus.length-1].modus : schon.length ? schon[schon.length-1].modus : null;
      koerbe = shuffle(koerbe);
      /* Der erste des neuen Durchgangs darf nicht der letzte des alten sein —
         sonst erzeugt genau die Naht die Wiederholung, die das Mischen
         vermeiden soll. */
      if (zuletzt && koerbe.length > 1 && koerbe[0][koerbe[0].length-1].modus === zuletzt)
        koerbe.push(koerbe.shift());
    }
    raus.push(uebungZiehen(koerbe[i], imDurchgang));
    if (!koerbe[i].length) koerbe.splice(i, 1); else i++;
  }
  return raus;
}

/* ⭐ KEIN SATZ ZWEIMAL IN EINEM DURCHGANG (27.09.2026)
   Elias, mit Bild: „… nun diese nächste übung wo ich genau das selbe mache und
   sogar mit dem selben satz … gut durchmischt damit ich immer was anderes
   habe". Ein Durchgang ist eine Aufgabe je Übung des Teils, also genau ein
   Satz-Tag. Darin nimmt der Korb von hinten (dort zog pop()) die erste
   Aufgabe, deren Satz im Durchgang noch nicht dran war. Gibt es keine, bleibt
   es beim letzten Element — lieber ein Satz doppelt als eine Übung weniger.
   Bewacht von werkzeuge/pruefe-satz-teile.mjs (Abschnitt 7). */
function uebungZiehen(korb, benutzt){
  for (let j = korb.length - 1; j >= 0; j--){
    const s = korb[j] && korb[j].satz && korb[j].satz.sentAr;
    if (s && benutzt.has(s)) continue;
    if (s) benutzt.add(s);
    return korb.splice(j, 1)[0];
  }
  return korb.pop();
}

/* Der Satz mit antippbaren Woertern. Ein Wort kann verdeckt sein (dann ist es
   selbst die Antwort) oder ohne seine Endung stehen (Modus 7). */
function uebungSatzHtml(a){
  return a.zeilen.map((t,i)=>{
    const gewaehlt = UEB.gewaehlt.has(i);
    /* wortIdxBis: der Modus „Welche Regel?" kann seit dem 19.08.2026 eine
       WORTFOLGE hervorheben (فِي الْحَقِيبَةِ). Alles zwischen wortIdx und
       wortIdxBis gehoert zur Stelle — auch fuer die Gruen-Faerbung nach der
       Antwort. verdeckt/ohneEndung unten bleiben bewusst am einzelnen
       wortIdx: die Modi, die sie nutzen, setzen nie einen Bereich. */
    const imBereich = (a.wortIdxBis != null)
      ? (i >= a.wortIdx && i <= a.wortIdxBis) : (a.wortIdx === i);
    const ziel = a.ziele ? a.ziele.includes(i) : imBereich;
    let klassen = 'ueb-wort';
    if (imBereich) klassen += ' hervor';
    if (gewaehlt) klassen += ' gewaehlt';
    if (UEB.beantwortet && ziel) klassen += ' richtig';
    if (UEB.beantwortet && gewaehlt && !ziel) klassen += ' falsch';
    /* ⭐ Antippen: richtig getippt ist grün, übersehen ist umrandet und beschriftet (Elias' Auftrag vom 12.12.2026,
       „Idafa-Kette“: vorher waren beide gleich grün). */
    const uebersehen = !!(UEB.beantwortet && a.ziele && ziel && !gewaehlt);
    if (uebersehen) klassen += ' uebersehen';
    let text = t.wort;
    if (a.verdeckt && a.wortIdx === i && !UEB.beantwortet) text = '____';
    else if (a.ohneEndung && a.wortIdx === i && !UEB.beantwortet) text = uebungOhneEndung(t.wort);
    /* Übung 15: das Wort ohne seine Endung (قَلَمـ) — und ein gleiches Wort
       daneben ebenso, sonst verriete es die Lösung. Der Text kommt fertig aus
       baue(): dort ist nur weggenommen, nichts gesetzt. */
    else if (a.ohneSuffix && a.ohneSuffix[i] != null && !UEB.beantwortet) text = a.ohneSuffix[i];
    return `<span class="${klassen}" data-uebidx="${i}">${escapeHtml(text)}${uebersehen ? '<small class="ueb-marke" dir="ltr">übersehen</small>' : ''}</span>`;
  }).join(' ');
}

/* ---------- Satzbau (Übung 17, 04.10.2026) ----------
   Auftrag und Entscheidungen stehen am Eintrag in UEBUNGEN. Ein Baustein ist
   die NUMMER eines Wortes im Satz (0 … n-1); `a.bausteine[t]` ist sein Text
   ohne Satzzeichen. Die Lösung ist also 0, 1, 2 … — verglichen wird aber der
   TEXT, damit zwei gleiche Wörter austauschbar sind. */
const UEB_BAU_MIN = 3;

/* Eine Reihenfolge für den Vorrat, die NICHT schon die Lösung ist — sonst
   wäre die Aufgabe „von rechts nach links antippen". Fällt das Mischen
   zufällig auf die Lösung, tauscht das erste Wort mit dem ersten, das anders
   lautet (baue() lässt nur Sätze mit mindestens zwei verschiedenen zu). */
function uebungBauMischen(bausteine){
  const reihe = shuffle(bausteine.map((_, i) => i));
  if (reihe.every((t, k) => bausteine[t] === bausteine[k])){
    const j = reihe.findIndex(t => bausteine[t] !== bausteine[reihe[0]]);
    if (j > 0) [reihe[0], reihe[j]] = [reihe[j], reihe[0]];
  }
  return reihe;
}

/* true = richtig, false = falsch, null = es sind noch nicht alle Wörter gesetzt. */
function uebungBauRichtig(a, reihe){
  if (!a || !Array.isArray(a.bausteine) || !Array.isArray(reihe)) return null;
  if (reihe.length < a.bausteine.length) return null;
  if (reihe.length !== a.bausteine.length) return false;
  const gleich = soll => reihe.every((t, k) => a.bausteine[t] === a.bausteine[soll ? soll[k] : k]);
  return gleich(null) || uebungBauStellungen(a).some(gleich);
}
/* ⭐ Weitere richtige Wortstellungen (24.12.2026, „Der strenge Lerner“). Die Endungen auf den Bausteinen zeigen, wer handelt; darum sind
   im Arabischen oft mehrere Stellungen richtig: „Der Junge aß eine Nuss“ mit dem Verb vorn, mit dem Täter vorn und mit dem Objekt vor
   dem Täter. Jedes Stück (Verhältniswort + Nomen, Nomen + Adjektiv, Besitzverbindung) bleibt beisammen. Bewacht von test-satz-bauen.mjs. */
function uebungBauTeile(z){
  /* Passt eine Endung nicht zur erkannten Rolle, hat sich die Zerlegung geirrt; „fīmā baʿdu“ bleibt zusammen. */
  if (z.slice(0, -1).some(x => /[.،؟!:«»]/.test(x.wort)) || z.some(x => x.stimmt === false || /^(في|م|ع)ما$/.test(uebungOhneZeichen(x.wort)))) return null;
  const t = [];
  for (let i = 0; i < z.length; i++){
    const r = String(z[i].rolle || '');
    if (r === UEBUNG_ROLLE_VERB) t.push({ k: 'V', i: [i] });
    else if (/^فَاعِل/.test(r)) t.push({ k: 'S', i: [i] });
    else if (/^مَفْعُول بِهِ/.test(r)) t.push({ k: 'O', i: [i] });
    else if (r === 'حَرْف جَرّ' || /^ظَرْف/.test(r)){
      t.push({ k: 'P', i: [i] });
      if (z[i + 1] && /^nach حَرْف جَرّ \/ ظَرْف/.test(String(z[i + 1].rolle || ''))) t[t.length - 1].i.push(++i);
      else if (r === 'حَرْف جَرّ') return null;
    }
    else if (/^nach angeschriebenem/.test(r)) t.push({ k: 'P', i: [i] });
    /* Satz mit dem Täter vorn („Der Junge isst …“): er muss mit einem Nomen beginnen, kein Pronomen, kein Hinweiswort. */
    else if (!i && /^مُبْتَدَأ(?! \(unv)/.test(r)) t.push({ k: 'S', i: [i] });
    else if (/^(مُضَاف إِلَيْه|نَعْت)/.test(r) && t.length && t[t.length - 1].k !== 'V') t[t.length - 1].i.push(i);
    else return null;
  }
  const zahl = k => t.filter(x => x.k === k).length;
  if (zahl('S') !== 1 || zahl('V') > 1 || zahl('O') > 1 || zahl('P') > 1) return null;
  /* Ein angehängtes „sein/ihr“ zeigt zurück: dann bleibt die Reihenfolge fest. */
  if (z.some(x => /[^\u0627]ه(ا|م|ما|ن)?$/.test(uebungOhneZeichen(x.wort)) && !/^الل/.test(uebungOhneZeichen(x.wort)))) return null;
  return t;
}
/* Ist der Täter bestimmt und eine Einzahl? Nur dann darf er vor dem Verb stehen: hinter ihm richtete sich das Verb auch nach der Zahl. */
function uebungBauTaeterVorn(z, S){
  const w = z[S.i[0]].wort, v = uebungVokabel(w), f = uebungKandidaten(w), roh = uebungOhneZeichen(w);
  const einzahl = !!v && String(v.sg || v.ar).split(/\s*[|/]\s*/).some(x => f.includes(uebungOhneEndung(x)));
  if (/^ال/.test(roh)) return einzahl;
  if (S.i.length > 1) return einzahl && S.i.slice(1).some(i => /^مُضَاف إِلَيْه/.test(z[i].rolle) && /^ال/.test(uebungOhneZeichen(z[i].wort)));
  /* „mein Bruder“, „meine Großmutter“: ohne die Endung die Einzahl einer Karte. */
  const mein = /ي$/.test(roh) ? roh.slice(0, -1) : '';
  return !!mein && VOCAB_DATA.some(x => x.type === 'noun' && !String(x.id).includes('#')
    && [mein, mein.replace(/ت$/, 'ة')].includes(uebungOhneZeichen(String(x.sg || x.ar).split('|')[0])));
}
const UEB_BAU_ZEIT = /^(الْيَوْمَ|الْآنَ|غَدًا|دَائِمًا)$/;
/* Alle Stellungen (als Listen von Bausteinnummern), die neben der gezeigten auch richtig sind. */
function uebungBauStellungen(a){
  const z = a && a.zeilen;
  if (!z || !Array.isArray(a.bausteine) || z.length !== a.bausteine.length) return [];
  /* „heute, jetzt, morgen, immer“ steht vorn, in der Mitte oder hinten; der übrige Satz wird für sich geordnet. */
  const zeit = z.map((x, i) => UEB_BAU_ZEIT.test(uebungOhneSatzzeichen(x.wort)) ? i : -1).filter(i => i >= 0);
  const rest = z.map((_, i) => i).filter(i => zeit.length !== 1 || i !== zeit[0]);
  const aus = uebungBauOrdnungen(rest.map(i => z[i])).map(l => l.map(k => rest[k]));
  if (zeit.length !== 1) return aus;
  const alle = [], klebt = /^(مُضَاف إِلَيْه|نَعْت|nach |gehört)/;
  for (const l of [rest, ...aus]) for (let k = 0; k <= l.length; k++){
    const davor = k ? z[l[k - 1]] : null, danach = k < l.length ? z[l[k]] : null;
    if (danach && klebt.test(danach.rolle)) continue;
    /* Nicht vor oder gleich hinter Wörter wie „wie“, „nicht“, „vielleicht“: sie gehören zu dem, was folgt. */
    if (danach && uebungBauKlein(z[rest[0]]) && (!k || uebungBauKlein(davor))) continue;
    alle.push([...l.slice(0, k), zeit[0], ...l.slice(k)]);
  }
  return alle;
}
const uebungOhneSatzzeichen = s => String(s || '').replace(/[.،؟!«»:؛]/g, '').trim();
const uebungBauKlein = x => /^(unveränderlich|لَيْسَ|لَا |حَرْف (?!جَرّ))/.test(x.rolle) || /^(رُبَّمَا|لَنْ|لَمْ|قَدْ|هَلْ|مَا|لَا|هٰذَا|هٰذِهِ|ذٰلِكَ)$/.test(uebungOhneSatzzeichen(x.wort));
function uebungBauOrdnungen(z){
  if (z.length < 2) return [];
  /* kāna, laysa, ṣāra: „Das Haus ist nicht alt“ auch mit „das Haus“ vorn. */
  if (/^(فِعْل|لَيْسَ)/.test(z[0].rolle) && /^اِسْمُ (كَانَ|لَيْسَ)$/.test(z[1].rolle))
    return /[\u064F\u064C][^\u0621-\u064A]*$/.test(z[1].wort) && z[2] && !/^(نَعْت|مُضَاف)/.test(z[2].rolle) && uebungBauEinzahl(z[1].wort)
      ? [[1, 0, ...z.map((_, i) => i).slice(2)]] : [];
  const t = uebungBauTeile(z);
  if (!t) return [];
  const [V, S, O, P] = ['V', 'S', 'O', 'P'].map(k => t.find(x => x.k === k)), aus = [];
  const nimm = (...l) => aus.push(l.filter(Boolean).flatMap(x => x.i));
  const vorn = uebungBauTaeterVorn(z, S);
  /* „Mein Freund ist im Garten“: auch mit dem Ort vorn. */
  if (!V){ if (!O && P && t.length === 2 && vorn) nimm(P, S); return aus; }
  if (t[0].k === 'S' && !vorn) return [];
  /* Der Fall muss am Täter UND am Objekt zu sehen sein, sonst wäre unklar, wer handelt. */
  const zeigt = x => !!x && /[\u064B-\u0650](?=[^\u0621-\u064A]*$)|\u064B\u0627|\u0627\u064B/.test(z[x.i[0]].wort);
  nimm(V, S, O, P);
  if (O && P) nimm(V, S, P, O);
  if (P){ nimm(P, V, S, O); if (!O) nimm(V, P, S); }
  if (O && zeigt(S) && zeigt(O)) nimm(V, O, S, P);
  if (vorn){ nimm(S, V, O, P); if (O && P) nimm(S, V, P, O); }
  return aus;
}
const uebungBauEinzahl = w => { const v = uebungVokabel(w), f = uebungKandidaten(w); return !!v && String(v.sg || v.ar).split(/\s*[|/]\s*/).some(x => f.includes(uebungOhneEndung(x))); };

/* Der Vorrat wird je Aufgabe EINMAL gemischt — renderUebung() läuft nach jedem
   Tipp neu, und ein Vorrat, der dabei jedes Mal anders läge, wäre nicht zu
   treffen. Gemerkt an der Aufgabe selbst, wie bei UEB_DE_OFFEN. */
function uebungBauReihe(a){
  if (UEB.bauFuer !== a || !Array.isArray(UEB.bauReihe)){
    UEB.bauReihe = uebungBauMischen(a.bausteine);
    UEB.bauFuer = a;
  }
  return UEB.bauReihe;
}

/* Sein Satz: die gesetzten Wörter in der Reihenfolge, in der er sie angetippt
   hat (UEB.gewaehlt). Nach dem Prüfen ist jedes Wort grün, das an seiner
   Stelle steht, und rot, das woanders hingehört.
   ⚠️ `bau-platz` liegt unsichtbar darunter (visibility:hidden, aria-hidden)
   und hält die Höhe frei, die der fertige Satz braucht: ohne ihn rutschte der
   Vorrat nach unten, sobald sein Satz in die zweite Zeile umbricht — genau
   während er das nächste Wort antippen will.
   ⚠️ Er steht in der Reihenfolge des SATZES. Zuerst stand er in der des
   Vorrats; gemessen am 04.10.2026 bei 412 px an einem Satz aus sieben Wörtern:
   der Vorrat brach in drei Zeilen um, der gebaute Satz in zwei — eine leere
   Zeile blieb stehen, und andersherum wäre der Vorrat doch gerutscht. Wie
   viele Zeilen es werden, hängt an der Reihenfolge; die des Satzes passt
   genau dann, wenn er richtig baut. Zu sehen ist davon nichts. */
function uebungBauSatzHtml(a){
  const allesRichtig = UEB.beantwortet && uebungBauRichtig(a, [...UEB.gewaehlt]) === true;
  const stein = (t, k) => {
    let klassen = 'ueb-wort bau-wort';
    if (UEB.beantwortet) klassen += (allesRichtig || a.bausteine[t] === a.bausteine[k]) ? ' richtig' : ' falsch';
    return `<span class="${klassen}" data-uebidx="${t}">${escapeHtml(a.bausteine[t])}</span>`;
  };
  const platz = a.bausteine
    .map(w => `<span class="ueb-wort bau-wort">${escapeHtml(w)}</span>`).join(' ');
  return `<span class="bau-platz" aria-hidden="true">${platz}</span>`
       + `<span class="bau-zeile">${[...UEB.gewaehlt].map(stein).join(' ')}</span>`;
}

/* Der Vorrat. Ein gesetztes Wort hinterlässt seinen leeren Platz, statt dass
   die übrigen nachrücken — sonst läge nach jedem Tipp jedes Wort woanders. */
function uebungBankHtml(a){
  return uebungBauReihe(a).map(t => {
    const weg = UEB.gewaehlt.has(t);
    return `<button type="button" class="ueb-baustein${weg ? ' benutzt' : ''}" data-baustein="${t}"`
         + `${weg ? ' disabled aria-hidden="true"' : ''}>${escapeHtml(a.bausteine[t])}</button>`;
  }).join('');
}

/* Ein Wort aus dem Vorrat ans Ende seines Satzes setzen. */
function uebungBaustein(t){
  const a = uebungAktuell();
  if (!a || UEB.beantwortet || uebungArtVon(a) !== 'bauen') return;
  if (!Number.isInteger(t) || t < 0 || t >= a.bausteine.length || UEB.gewaehlt.has(t)) return;
  UEB.gewaehlt.add(t);
  renderUebung();
}

function uebungBauPruefen(){
  const a = uebungAktuell();
  if (!a || UEB.beantwortet) return;
  const richtig = uebungBauRichtig(a, [...UEB.gewaehlt]);
  /* Ein halber Satz ist keine falsche Antwort, sondern noch keine — dieselbe
     Überlegung wie beim leeren Feld der Übersetzung: sonst stünde ein Fehler
     in der Statistik, den er nie gemacht hat. */
  if (richtig === null){
    if (typeof toast === 'function') toast('Setz erst alle Wörter in deinen Satz.');
    return;
  }
  /* Beides hängt an der Aufgabe und bliebe für die nächste Runde stehen —
     deshalb bei JEDEM Prüfen gesetzt, auch auf leer. */
  a.aufloesung = richtig ? '' : 'Richtig ist:';
  a.loesungSatz = richtig ? null : a.zeilen.map(z => z.wort);
  uebungAuswerten(richtig);
}

/* „مَرْفُوع · Nominativ" wird zu zwei Zeilen — Arabisch oben, Deutsch
   darunter, ohne Trennpunkt. Warum, steht bei .opt-ar in index.html.

   ⚠️ Nicht jede Option ist ein Paar: „هَذَا" steht allein, „bestimmt (اَلْ)"
   traegt das Arabische MITTEN im deutschen Wort. Beide bleiben einzeilig und
   laufen weiter ueber arabischHervor() — sonst zerrisse die Klammer.

   Getrennt wird an „ · " oder an zwei Leerzeichen (الحركة-Optionen heissen
   „ـُ  Ḍamma"), und nur, wenn der linke Teil arabisch ist und der rechte
   nicht. */
const AR_ZEICHEN = /[؀-ۿݐ-ݿ]/;
function uebungOptionHtml(text){
  const t = String(text == null ? '' : text);
  const m = /^(.+?)(?:\s+·\s+|\s{2,})(.+)$/.exec(t);
  if (m && AR_ZEICHEN.test(m[1]) && !AR_ZEICHEN.test(m[2]))
    return `<span class="opt-ar" lang="ar">${escapeHtml(m[1].trim())}</span>`
         + `<span class="opt-de">${escapeHtml(m[2].trim())}</span>`;
  return arabischHervor(t);
}

/* Die Zeile „3 / 812 · 2 richtig“ mit Ring und Balken. Solange die Liste noch nicht ganz ist (uebungenProbe), steht statt der Gesamtzahl „…“. */
function uebungStandZeichnen(){
  /* ⭐ Die Standzeile fuehrt das Tagesziel mit (07.09.2026). Ohne das waere die
     Feier nach 13 Aufgaben eine Ueberraschung aus dem Nichts: man saehe nur
     „7 / 4750", also eine Zahl, die nie kleiner wird. Dieselbe Ueberlegung wie
     im Hoermodus, wo die Standzeile aus demselben Grund erweitert wurde. */
  const st = (typeof satzTag === 'function') ? satzTag() : null;
  /* ⭐ v618: die Zeile nennt den Teil. Vor „geschafft" das Tagesziel des
     Anfangsteils, danach den Teil, mit dem es von selbst weitergeht.
     ⚠️ Kurz gehalten: bei 375 px rutscht der Ring ab etwa 240 px Text in
     eine eigene Zeile (gemessen 25.09.2026 im eigenen Tab). */
  const ts = (st && typeof satzTeilStand === 'function') ? satzTeilStand() : null;
  const zielText = !ts ? ''
    /* ⚠️ Geschuetzte Leerzeichen (U+00A0) in den Zahlenpaaren: die Zeile
       darf an den Trennpunkten umbrechen, aber nie zwischen einer Zahl und
       ihrem Bezugswort. Sichtbar ist der Unterschied nicht, im Umbruch schon. */
    : !ts.geschafft
      ? ` · Teil ${ts.anfang}: ${ts.gesamt} von ${ts.ziel}`
      : ` · ${ts.fertig >= (ts.anzahl || 2) ? 'alle Teile' : ts.fertig >= 2 ? ts.fertig + ' Teile' : 'Teil ' + ts.anfang} geschafft · Teil ${ts.jetzt}: ${ts.stand} von ${ts.groesse}`;
  document.getElementById('uebStand').textContent =
    `${UEB.idx+1} / ${UEB.vorlaeufig ? '…' : UEB.liste.length} · ${UEB.richtig} richtig${zielText}`;
  /* ⭐ Ring und Balken (15.09.2026): der Ring zeigt den TAG, der Balken die
     RUNDE. Beides stand vorher nur als Text in der Zeile darüber. */
  const oben = document.getElementById('satzKopfStand');
  if (oben) oben.textContent = document.getElementById('uebStand').textContent;
  if (typeof modusRingZeichnen === 'function')
    modusRingZeichnen('satzRing', st.gesamt, satzTageszielHeute());
  if (typeof modusBalkenZeichnen === 'function')
    modusBalkenZeichnen('uebBalken', UEB.idx + 1, UEB.vorlaeufig ? Infinity : UEB.liste.length);
}

function renderUebung(){
  /* v606: Startzeit je Aufgabe — einmal je Aufgabe, nicht bei jedem Neuzeichnen. */
  if (typeof UEB === 'object' && UEB && UEB.zeitIdx !== UEB.idx){ UEB.zeitIdx = UEB.idx; UEB.startZeit = Date.now(); if (typeof aufgabeUhrStart === 'function') aufgabeUhrStart(); }
  const a = uebungAktuell();
  const m = uebungModusVon(a);
  if (!a || !m){ uebungBeenden(); return; }
  /* Einmal je Aufgabe (am Objekt, nicht am Index: eine neue Runde beginnt wieder bei 0). */
  if (UEB.erstRegelAufgabe !== a){ UEB.erstRegelAufgabe = a; uebungErstRegel(a); }

  /* ⛔ ARABISCH GEHÖRT ÜBERALL HERVORGEHOBEN, NICHT NUR IM ANTWORTKNOPF.

     Elias am 06.09.2026: „die sind so gross wie deutsches und das ist klein,
     kann schlecht lesen. die sollen etwas groesser sein." Er zeigte auf die
     Antwortknoepfe — die waren die EINZIGE Stelle, die überhaupt schon
     hervorgehoben war (Faktor 1,40). Name, Frage und Hinweis standen bei
     Faktor 1,00, also genau so gross wie das Deutsche daneben.

     `textContent` war der Grund: es setzt reinen Text, da kann kein `<span>`
     entstehen. Deshalb hier `innerHTML` mit arabischHervor(), das selbst
     maskiert. [[allgemeine_regel_statt_listeneintrag]] */
  document.getElementById('uebName').innerHTML = arabischHervor(`${m.nr}. ${m.name}`);
  uebungStandZeichnen();
  /* ⭐ Satzbau (Übung 17, 04.10.2026): die deutsche Übersetzung IST die Aufgabe
     und steht lesbar an der Frage (m.deAlsAufgabe); statt des arabischen Satzes
     steht sein eigener, darunter der Vorrat. Begründung am Eintrag in UEBUNGEN. */
  const baut = uebungArtVon(a) === 'bauen';
  document.getElementById('uebFrage').innerHTML = arabischHervor(a.frage)
    + (m.deAlsAufgabe ? `<span class="ueb-frage-de">${escapeHtml(a.satz.sentDe || '')}</span>` : '');
  /* Übung 22 (Geschichte): die schon gelesenen Sätze der Lektion stehen über dem jetzigen. */
  const bisherFeld = document.getElementById('uebGeschichteBisher');
  if (bisherFeld){
    const bisher = Array.isArray(a.bisher) ? a.bisher : [];
    bisherFeld.innerHTML = bisher.map(s => `<span class="gb-satz">${escapeHtml(s)}</span>`).join(' ');
    bisherFeld.classList.toggle('hidden', !bisher.length);
    if (bisher.length) bisherFeld.scrollTop = bisherFeld.scrollHeight;
  }
  const satzFeld = document.getElementById('uebSatz');
  satzFeld.innerHTML = baut ? uebungBauSatzHtml(a) : uebungSatzHtml(a);
  satzFeld.classList.toggle('bau', baut);
  /* Nach dem Prüfen ist der Vorrat leer (geprüft wird erst, wenn jedes Wort
     gesetzt ist) — dann weicht er der Rückmeldung. */
  const bank = document.getElementById('uebBank');
  if (bank){
    bank.innerHTML = baut ? uebungBankHtml(a) : '';
    bank.classList.toggle('hidden', !baut || !!UEB.beantwortet);
  }
  /* ⛔⛔ DIE DEUTSCHE ÜBERSETZUNG IST BEI EINER ÜBUNG DIE LÖSUNG (22.09.2026).

     Diese Zeile setzt sie in JEDER Satzübung unter den arabischen Satz. Bei
     zwölf Übungen ist das eine Hilfe — bei der dreizehnten („Übersetzen") stünde
     die Antwort direkt über dem Eingabefeld, und die ganze Übung wäre wertlos.
     Gefunden, bevor eine Zeile davon gebaut war; wäre sie es nicht, hätte Elias
     eine Übung bekommen, die sich selbst verrät.

     ⚠️ Der Text wird trotzdem GESETZT und nur die Klasse geschaltet — dieselbe
     Überlegung wie beim verräterischen Hinweis ein Stück weiter unten:
     renderUebung() läuft nach dem Beantworten noch einmal, und ein Feld, das
     nur die eine Hälfte der Fälle füllt, wäre nach dem Wechsel leer. */
  const deFeld = document.getElementById('uebDe');
  /* ⭐ Wo die deutsche Zeile die Antwort mitträgt (11: nah/fern, 13: das
     Fragewort, 14: das Fürwort — m.deKlar), bleibt DIESES Wort lesbar, der Rest
     verschwimmt. Elias an Übung 11 („Wer ist in diesem Haus?"): „in solch einem
     fall soll natürlich das gesuchte wort also in dem fall ,,diesem" nicht
     verschwommen sein aber der rest kann schon". */
  /* ⭐ Und grundsätzlich überall, wo ein Wort verdeckt ist und er es anhand der
     Übersetzung einsetzen muss (Elias: „das gilt aber auch grundsätzlich für
     die anderen übungen wenn da zb ein bestimmtes wort gesucht wird und ich
     muss es anhand der übersetzung einsetzen"): dann bleibt das deutsche Wort
     lesbar, das die Bedeutung des verdeckten Wortes trägt (uebDeKlarAusWort). */
  /* ⭐ Übung 18 (Mehrzahl einsetzen, 13.10.2026) bringt je AUFGABE mit, welches deutsche Wort lesbar
     bleibt (a.deKlar): es hängt an der Karte des fehlenden Wortes, nicht an der Übung. */
  const klar = a.deKlar || m.deKlar || (a.verdeckt ? uebDeKlarAusWort(a) : null);
  if (klar){
    deFeld.innerHTML = String(a.satz.sentDe || '').split(/(\s+)/).map(t => (!t || /^\s+$/.test(t)) ? escapeHtml(t)
      : `<span class="${klar.test(t) ? 'de-klar' : 'de-wort'}">${escapeHtml(t)}</span>`).join('');
    deFeld.classList.add('de-teilweise');
  } else {
    deFeld.textContent = a.satz.sentDe || '';
    deFeld.classList.remove('de-teilweise');
  }
  /* Beim Satzbau steht das Deutsche schon an der Frage — ein zweites Mal
     darunter wäre doppelt. */
  deFeld.classList.toggle('hidden', !!((m.deVerbergen && !UEB.beantwortet) || m.deAlsAufgabe));
  /* ⭐ Verschwommen, bis er antippt — jede neue Aufgabe wieder (Elias,
     25.09.2026; Wortlaut und Begründung bei SENT_DE_OFFEN in js/saetze.js). */
  if (UEB_DE_OFFEN !== a) UEB_DE_OFFEN = null;
  /* Das Wortfenster von „Übersetzen" (Übung 16) gehört zu genau einer Aufgabe — und nach dem
     Prüfen ist es überflüssig (die Rückmeldung steht da). */
  if (typeof uebWortFensterZu === 'function' && UEB_WORT_FENSTER && (UEB_WORT_FENSTER.a !== a || UEB.beantwortet)) uebWortFensterZu();
  if (typeof deVerschwommenSetzen === 'function') deVerschwommenSetzen(deFeld, UEB_DE_OFFEN === a);
  document.getElementById('uebHerkunft').textContent = herkunft(a.satz);

  /* Das Eingabefeld der Übersetzungsübung. Es steht nur dort, wo geschrieben
     wird, und wird nach dem Beantworten gesperrt statt versteckt: er soll
     sehen, was er geschrieben hat, während die Rückmeldung daneben steht. */
  const eingabe = document.getElementById('uebEingabe');
  if (eingabe){
    const schreibt = uebungArtVon(a) === 'schreiben';
    eingabe.classList.toggle('hidden', !schreibt);
    eingabe.disabled = !!UEB.beantwortet;
    if (schreibt && !UEB.beantwortet && UEB.eingabeLeeren){
      eingabe.value = '';
      UEB.eingabeLeeren = false;
    }
  }

  /* ⭐⭐ Verräterische Hinweise erst NACH dem Versuch (22.09.2026).
     Elias: „nur die verräterischen erst nach dem Versuch zeigen."

     Drei Fälle, und alle drei laufen durch dieselbe Zeile:
     · `aufgabe` (nur Übung 7) — die Fragestellung, immer sichtbar.
     · `hinweis` mit `hinweisVerraet:false` — ordnet ein, immer sichtbar.
     · `hinweis` mit `hinweisVerraet:true` — nennt die Lösung, erscheint erst
       zusammen mit richtig/falsch.

     ⚠️ Der Text wird auch im verborgenen Zustand GESETZT, nicht erst später
     eingefügt: `renderUebung()` läuft nach dem Beantworten noch einmal, und
     ein Feld, das nur die eine Hälfte der Fälle füllt, wäre nach dem Wechsel
     zur nächsten Aufgabe leer. Verborgen wird allein über die Klasse.
     ⛔ `hidden` versteckt, `visibility` nicht — sonst bliebe der Platz leer
     stehen und verriete, dass da noch etwas kommt. */
  const hinweis = document.getElementById('uebHinweis');
  const hinweisText = m.aufgabe || m.hinweis || '';
  const nochVerbergen = !!(m.hinweis && m.hinweisVerraet && !UEB.beantwortet);
  /* ⭐ Eine Zeile nur für DIESE Aufgabe (`a.hinweisZusatz`, seit v638 die Zeile
     zu هَذَا, uebHadhaZeile). Sie hängt am Hinweis der Übung und wird mit ihm
     verborgen — sie nennt die Lösung. */
  const hinweisZusatz = (!m.aufgabe && m.hinweis && a.hinweisZusatz) || '';
  hinweis.innerHTML = arabischHervor(hinweisText)
    + (hinweisZusatz ? '<br>' + arabischHervor(hinweisZusatz) : '');
  hinweis.classList.toggle('hidden', !hinweisText || nochVerbergen);

  const wahl = document.getElementById('uebWahl');
  if (a.optionen){
    wahl.innerHTML = a.optionen.map(o=>{
      let k = 'ueb-option';
      if (UEB.beantwortet && o.wert === a.loesung) k += ' richtig';
      if (UEB.beantwortet && UEB.gewaehlt.has(o.wert) && o.wert !== a.loesung) k += ' falsch';
      /* Das Kürzel (Person, Geschlecht, Zahl — uebFormKuerzel) steht als zweite
         Zeile unter der Form. `dir="ltr"`: in Übung 14 und 15 läuft das Gitter von
         rechts nach links, und ohne die Angabe wanderte der Punkt von „Sg." nach vorn. */
      const kuerzel = o.kuerzel ? `<span class="opt-de opt-kuerzel" lang="de" dir="ltr">${escapeHtml(String(o.kuerzel))}</span>` : '';
      return `<button class="${k}" data-uebwahl="${escapeHtml(String(o.wert))}" lang="ar">${uebungOptionHtml(o.text)}${kuerzel}</button>`;
    }).join('');
    wahl.classList.remove('hidden');
    /* Übung 14: von rechts oben nach links (m.optionenRtl). */
    if (m.optionenRtl) wahl.setAttribute('dir', 'rtl'); else wahl.removeAttribute('dir');
  } else wahl.classList.add('hidden');
  /* Traegt das CSS, das die arabischen Woerter erst nach dem Beantworten
     antippbar aussehen laesst — dieselbe Grenze wie im Klick-Handler. */
  wahl.classList.toggle('beantwortet', !!UEB.beantwortet);

  /* "Prüfen" gibt es nur bei Mehrfachauswahl - sonst zaehlt der erste Tipp,
     und ein zweiter Knopf waere ein Umweg. */
  /* Seit dem 22.09.2026 auch bei „Übersetzen": dort ist „Prüfen" der einzige
     Weg zur Antwort — ein Textfeld hat keinen Klick, der von selbst auswertet. */
  /* Seit dem 04.10.2026 auch beim Satzbau: er soll umstellen können, bevor
     gewertet wird. */
  const brauchtPruefen = ['mehrfach', 'schreiben', 'bauen'].includes(uebungArtVon(a));
  document.getElementById('btnUebPruefen').classList.toggle('hidden',
    !brauchtPruefen || UEB.beantwortet);
  const weiterKnopf = document.getElementById('btnUebWeiter');
  weiterKnopf.classList.toggle('hidden', !UEB.beantwortet);
  /* ⭐ Q8: der Zaehler laeuft im Knopf mit. `q8Sperre` ist gegen
     Mehrfachaufruf gesichert — renderUebung() laeuft oefter als einmal je
     Aufgabe. */
  if (typeof q8Sperre === 'function')
    q8Sperre(weiterKnopf, UEB.beantwortet ? (UEB.sperreBis || 0) : 0, 'Weiter');

  const rueck = document.getElementById('uebRueckmeldung');
  rueck.className = 'ueb-rueck' + (UEB.beantwortet ? (UEB.zuletztRichtig ? ' gut' : ' schlecht') : ' hidden');
  if (UEB.beantwortet){
    const teile = [UEB.zuletztRichtig ? 'Richtig.' : 'Nicht ganz.'];
    /* Verb einsetzen (Übung 17): bei einer falschen Wahl zuerst, wozu die
       GEWÄHLTE Form gehört — ein Feld der Antwort (`falsch`), keine Liste hier. */
    if (!UEB.zuletztRichtig && Array.isArray(a.optionen)){
      const gewaehlt = a.optionen.find(o => o && o.falsch && o.wert !== a.loesung
        && (UEB.gewaehlt.has(o.wert) || UEB.gewaehlt.has(String(o.wert))));
      if (gewaehlt) teile.push(gewaehlt.falsch);
    }
    if (a.aufloesung) teile.push(a.aufloesung);
    /* ⭐ innerHTML statt textContent, damit die arabischen Woerter in der
       Aufloesung dieselbe Behandlung bekommen wie in den Antwortknoepfen:
       groesser und antippbar. arabischHervor() maskiert selbst. */
    const warum = uebungWarum(a);
    /* Satzbau: der richtige Satz in einer EIGENEN Zeile von rechts nach links —
       mitten im deutschen Text stünde sein Punkt auf der falschen Seite. Jedes
       Wort einzeln, damit der Tipp darauf die Bedeutung zeigt wie überall in
       der Lösung (Handler an uebRueckmeldung). */
    const loesungSatz = Array.isArray(a.loesungSatz) && a.loesungSatz.length
      ? `<span class="ueb-rueck-satz" lang="ar" dir="rtl">`
        + a.loesungSatz.map(w => `<span class="ar-wort" lang="ar">${escapeHtml(w)}</span>`).join(' ')
        + '</span>'
      : '';
    /* Verb einsetzen (Übung 17): das Dreierpaket seines Lehrers in einer eigenen
       Zeile von rechts nach links, die gefragte Form umrandet (.gefragt). Jedes
       Wort einzeln, damit der Tipp darauf die Bedeutung zeigt wie in der Zeile
       des Satzbaus darüber. */
    const paket = Array.isArray(a.paket) && a.paket.length
      ? `<span class="ueb-rueck-paket" lang="ar" dir="rtl">`
        + a.paket.map(g => `<span class="ueb-paket-glied${g.gefragt ? ' gefragt' : ''}">`
            + String(g.ar).split(/\s+/).map(w => `<span class="ar-wort" lang="ar">${escapeHtml(w)}</span>`).join(' ')
            + '</span>').join('')
        + '</span>'
      : '';
    const imSatz = (!warum && !UEB.zuletztRichtig) ? uebungRegelnImSatz(a) : [];
    rueck.innerHTML = arabischHervor(teile.join(' '))
      + loesungSatz
      + paket
      + (imSatz.length ? '<div class="ueb-regeln"><span>' + (imSatz.length > 1 ? 'Regeln' : 'Regel') + ' in diesem Satz:</span>'
        + imSatz.map(r => `<button class="ueb-warum" type="button" data-regelkarte="${escapeHtml(r.id)}">${arabischHervor(r.name)}</button>`).join('')
        + '</div>' : '')
      + (warum ?`<button class="ueb-warum" type="button" data-regelkarte="${escapeHtml(warum.id)}">Warum? → ${arabischHervor(warum.name)}</button>` : '');
  }
}

/* ---------- Arabische Wörter größer und antippbar ----------

   Elias am 06.09.2026, an einer Aufgabe „Welche Regel?": „auch sind die
   arabischen antowrtmöglichkeiten die man da sieht recht klein und ich kann
   die nur schwer lesen, die sollen etwas größer gemacht werden und ich will
   auch, dass wenn ich auf die arabischen wörter bei der lösung oder erklärung
   klicke, dass mir dann eine übersetzung angezeigt wird weil manchmal weiß ich
   nicht wovon gesprochen wird."

   ⭐ Beides hängt an derselben Voraussetzung: die arabischen Stücke müssen
   EINZELN ansprechbar sein. Vorher war der ganze Knopf ein Textknoten mit
   `lang="ar"` — CSS kann darin arabische von deutschen Zeichen nicht
   unterscheiden, und ein Klickziel gab es auch nicht.

   ⛔ ZERLEGT WIRD MIT arabischHervorheben() AUS js/kern.js — nicht mit einer
   eigenen Fassung. Der erste Anlauf hatte genau das getan und dabei den Namen
   `AR_LAUF` ein zweites Mal vergeben; die App warf „Identifier 'AR_LAUF' has
   already been declared" und diese Datei lud überhaupt nicht mehr. `node
   --check` sah es nicht (es prüft je Datei), die Browser-Konsole schon.
   Die Funktion dort nimmt seitdem einen Klassennamen entgegen.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]] · [[ein_weg_geht_der_andere_nicht]] */
function arabischHervor(text){
  return (typeof arabischHervorheben === 'function')
    ? arabischHervorheben(text, 'ar-wort')
    : escapeHtml(String(text || ''));
}

/* ---------- „Warum? → Regel" (Goal, Punkt 8, 11.09.2026) ----------

   Elias am 11.09.2026: „vielleicht könnte dann auch im satzmodus sobald das
   steht dort irgendwie drauf hingewiesen werden als eine art begründung warum
   etwas richtig oder falsch ist."

   Nach „Richtig." / „Nicht ganz." steht ein Knopf, der die passende Karte der
   Regelsammlung ÜBER der Aufgabe öffnet — die Aufgabe bleibt, wie sie ist.

   ⭐ Zuordnung für alle zwölf Modi, und zuerst die Folge-19-Karte, wo es
   eine gibt: „primär will ich eigentlich die regeln von folge 19".
     1  mubtada-khabar  mubtada-khabar-01 (keine Folge-19-Karte zum Nominalsatz)
     2  nat             f19-nat
     3  idafa           f19-idafa
     4  jarr-paar       f19-jarr
     5  alle-majrur     f19-irab — der Genitiv hat mehrere Gründe, die Karte der Fälle nennt sie
     6  kasus           nach der ROLLE des Wortes (siehe warumNachRolle), sonst f19-irab
     7  haraka          ebenso
     8  wortart         wortarten-01
     9  regel           die gefragte Regel selbst (regelId)
     10 genus           f19-tanith
     11 isara           f19-isara
     12 fem-form        f19-tanith (das Adjektiv passt sich an — Merkmal auf der Karte)
   Keiner der zwölf bleibt ohne Karte. („Bestimmt?" mit al-tanwin-tilgung-01
   ist seit 16.09.2026 entfernt, siehe die Übungsliste.) */
const UEBUNG_WARUM = {
  'mubtada-khabar': 'mubtada-khabar-01', 'nat': 'f19-nat', 'idafa': 'f19-idafa',
  'jarr-paar': 'f19-jarr', 'alle-majrur': 'f19-irab', 'kasus': 'f19-irab', 'haraka': 'f19-irab',
  'wortart': 'wortarten-01', 'regel': null,
  'genus': 'f19-tanith', 'isara': 'f19-isara', 'fem-form': 'f19-tanith',
  'fragewort': 'f19-fragen', 'pronomen': 'f19-pronomen',
  /* Übung 15: die Karte der Endungen; eine Aufgabe mit ـِي bringt ihre eigene
     mit (a.warum = possessiv-ya-01, die Regel ihrer Karte). */
  'endungen': 'possessiv-endungen-01',
  /* ⛔ `null` IST HIER DIE RICHTIGE ANTWORT, kein vergessener Eintrag.
     Die Übersetzungsübung hat keine feste Regel: welche gilt, sagt erst der
     BEFUND der Prüfung — sie hängt ihn als `a.warum` an die Aufgabe, und
     uebungWarum() liest ihn von dort. Eine Vorgaberegel würde bei jedem
     anderen Fehler die falsche Karte öffnen, und das wäre schlimmer als gar
     keine. Erkennt die Prüfung nichts, steht nach einer falschen Antwort
     „Regeln in diesem Satz:" da (uebungRegelnImSatz, seit 18.12.2026).
     ⚠️ Der Eintrag steht trotzdem da: pruefe-regelsammlung.mjs verlangt, dass
     JEDE Übung genannt ist. Genau deshalb fiel er beim Bauen auf.
     [[vorgabewert_sieht_aus_wie_befund]] */
  'uebersetzen': null,
  /* Auch hier ist `null` die richtige Antwort: beim Satzbau (Übung 18) steht
     keine einzelne Regel hinter einer falschen Reihenfolge. Statt „Warum?"
     kommt nach einer falschen Antwort „Regeln in diesem Satz:"
     (uebungRegelnImSatz, seit 18.12.2026). */
  'satz-bauen': null,
  /* Geschichte (Übung 23, 09.11.2026): `null` — welche Regel hinter der Lücke steht, hängt am
     einzelnen Satz. Trägt die Lücke genau eine Markierung, nimmt uebungWarum() diese;
     sonst „Regeln in diesem Satz:" (uebungRegelnImSatz, seit 18.12.2026). */
  'geschichte': null,
  /* Die Plural-Übung (Nr. 16): die Regel mit der Einteilung und der Erkennungsprobe
     des Lehrers aus Folge 25 — von dort führen die drei Einzelregeln weiter. */
  'plural': 'jam-salim-taksir-01',
  /* Verb einsetzen (Nr. 17, 13.10.2026): die Regel mit den Endungen der
     Vergangenheit und den Dreierpaketen seines Lehrers aus Folge 18. */
  'verb-einsetzen': 'verb-madi-endungen-01',
  /* Mehrzahl einsetzen (Nr. 18, 13.10.2026): dieselbe Regel wie bei Übung 16 — die Einteilung der
     Mehrzahl und die Erkennungsprobe seines Lehrers aus Folge 25. */
  'mehrzahl-einsetzen': 'jam-salim-taksir-01',
  /* Mehrzahl von Dingen (Nr. 19, 15.11.2026): die Regel aus Kapitel 16, sein Lehrer in Folge 31 —
     die Mehrzahl ohne Verstand wird wie ein weibliches Wort in der Einzahl behandelt. */
  'mehrzahl-dinge': 'jam-ghayr-aqil-01',
  /* Verneinung einsetzen (Nr. 20, 17.12.2026): die Regel aus Folge 40 (33:15) und dem Schlüssel 2. */
  'verneinung': 'verb-verneinung-01'
};

/* ⭐⭐ UNSICHTBARE ENDUNG → DIE KARTE, DIE GENAU DAS ERKLÄRT (16.09.2026)

   Elias mit einem Bildschirmfoto von „Alle مَجْرُور", richtig beantwortet mit
   الْمُسْتَشْفَى: „und das wort steht gar nicht im genitiv weil es kein kasra
   hat. oder ist das irgendeine ausnahme oder so?"

   Es IST die Ausnahme, und sein Lehrer erklärt sie in Folge 12 mit genau
   diesem Wort (alif-maqsura-unveraenderlich-01). „Warum?" zeigte aber die
   allgemeine Karte der Fälle — also genau die Kasra, die er vermisst hat.

   Deshalb: Ist an einem Zielwort der Fall gefragt und seine Endung nach
   endungUnsichtbar() (js/irab.js) nicht zu sehen, weil es auf ى oder ا endet,
   öffnet „Warum?" diese Karte. Dieselbe Bedingung wie im I'rab-Erklärer
   (js/saetze.js): erwartet UND nichts gelesen. Ohne `!gelesen` hielte die
   Prüfung كِتَابًا für ein Wort „auf Alif".

   ⚠️ Nur wo es um den FALL geht: bei „Welcher Fall?" jedes Wort, sonst nur
   Wörter im Genitiv. إِلَى und عَلَى enden auch auf ى, sind aber Partikeln
   ohne erwarteten Fall und fallen so von selbst heraus. */
const UEBUNG_WARUM_UNSICHTBAR = 'alif-maqsura-unveraenderlich-01';
function uebungUnsichtbarerFall(a){
  if (!a || !a.modus || !a.zeilen || typeof endungUnsichtbar !== 'function') return false;
  const id = a.modus.id;
  if (!['kasus', 'alle-majrur', 'jarr-paar', 'idafa'].includes(id)) return false;
  const stellen = Array.isArray(a.ziele) ? a.ziele : (a.wortIdx != null ? [a.wortIdx] : []);
  return stellen.some(i => {
    const t = a.zeilen[i];
    if (!t || !t.erwartet || t.gelesen) return false;
    if (id !== 'kasus' && t.erwartet !== 'jarr') return false;
    const grund = String(endungUnsichtbar(t.wort) || '');
    return grund.startsWith('اِسْم مَقْصُور') || grund.startsWith('endet auf Alif');
  });
}

/* Bei „Welcher Fall?" und „Welche Endung?" entscheidet die Rolle des Wortes,
   WARUM es in diesem Fall steht — die allgemeine Karte der Fälle nur dann,
   wenn keine genauere passt. Die Rollennamen kommen aus js/irab.js. */
function warumNachRolle(rolle){
  const r = String(rolle || '');
  if (r.includes('مُضَاف إِلَيْه') || r.includes('(مُضَاف)')) return 'f19-idafa';
  if (r.includes('نَعْت')) return 'f19-nat';
  if (r.includes('حَرْف جَرّ') || r.includes('جَارّ وَمَجْرُور')) return 'f19-jarr';
  if (r.startsWith('مُبْتَدَأ') || r === 'خَبَر') return 'mubtada-khabar-01';
  if (r.startsWith('ظَرْف')) return 'zarf-01';
  if (r === 'مُنَادَى') return 'ya-nida-01';
  return null;
}

function uebungWarum(a){
  if (!a || !a.modus || typeof regelArt !== 'function') return null;
  let id = UEBUNG_WARUM[a.modus.id];
  if (a.modus.id === 'regel') id = a.regelId || null;
  if (a.modus.id === 'geschichte'){
    id = uebungRegelVon(a);
    if (!uebungRegelZeigbar(id)) id = null;
  }
  /* Eine Aufgabe kann ihre Karte selbst mitbringen (seit 19.09.2026: die
     Iḍāfa-Aufgaben mit einer Orts- oder Zeitangabe). */
  if (a.warum) id = a.warum;
  if ((a.modus.id === 'kasus' || a.modus.id === 'haraka') && a.zeilen && a.zeilen[a.wortIdx]){
    id = warumNachRolle(a.zeilen[a.wortIdx].rolle) || id;
    /* Das Wort nach أَمَامَ steht im Genitiv, weil es zur Ortsangabe gehört,
       nicht wegen einer Genitivpartikel. warumNachRolle() sieht nur
       „nach حَرْف جَرّ / ظَرْف" und zeigte deshalb die Karte der
       Genitivpartikel (19.09.2026, aus dem Code gelesen). */
    if (uebungZarfMitGenitiv(a.zeilen, a.wortIdx - 1) && regelArt('zarf-als-mudaf-01')) id = 'zarf-als-mudaf-01';
  }
  if (uebungUnsichtbarerFall(a) && regelArt(UEBUNG_WARUM_UNSICHTBAR)) id = UEBUNG_WARUM_UNSICHTBAR;
  if (!id || !regelArt(id)) return null;
  const t = (typeof regelText === 'function') ? regelText(id) : null;
  return { id, name: t ? t.name : id };
}

/* ⭐ Vor einer neuen Übung die Regelkarten DIESER Übung. Elias, 17.12.2026: „wenn man das erste mal im satzmodus eine
   übung  macht das man zu erst die übersicht jener regel lesen kann und man auch wirklich weiß was da eigentlich
   abgeht“; 20.12.2026 (Talib-Sitzung), mit einem Bild von „Welche Endung?“: „hier wurde mir naat als regel angezeigt …
   diese übung passt nicht zur regel. … du musst wirklich prüfen das jede regelkarte zur passenden übung erstmal angezeigt
   wird. wenn es mehr als eine regel ist so wie bei genitiv potentiell zb dann sollte 1 von x angezeigt werden. fix das in
   all meinen apps.“
   ⛔ Darum zählt die ÜBUNG, nie die Regel des einzelnen Wortes (uebungWarum; die gehört nur nach der Antwort hin). Bis
   v830 kam vor „Welcher Fall?“ und „Welche Endung?“ je nach Wort eine von sieben Karten.
   Jede Karte der Liste beantwortet die Frage ihrer Übung; am 20.12.2026 jede Karte gegen die Frage gelesen. Zuerst seine
   Karten aus Folge 19 und 37, weil sie eine Regel ganz zusammenfassen; keine, die er mit „streichen“ beurteilt hat. `null` = keine Karte: beim Übersetzen, beim Satzbau und
   in der Geschichte gibt es keine einzelne Regel, bei „Welche Regel?“ wäre die Karte die Lösung.
   Eine schon gesehene Karte kommt vor einer anderen Übung nicht noch einmal, bei einer schon gemachten Übung kommt keine.
   Diese zwei Ausnahmen und die Auswahl der Karten sind von Claude. Bewacht von werkzeuge/pruefe-erst-regel.mjs.
   Neue Übung → hier eine Zeile, sonst wird der Prüfer rot. */
const UEBUNG_KARTEN = {
  'mubtada-khabar': ['mubtada-khabar-01'],
  'nat': ['f19-nat'],
  'idafa': ['f19-idafa', 'zarf-als-mudaf-01'],
  'jarr-paar': ['f19-jarr'],
  'alle-majrur': ['f19-irab', 'f19-jarr', 'f19-idafa', 'zarf-als-mudaf-01'],
  'kasus': ['f19-irab', 'f19-jarr', 'f19-idafa', 'zarf-als-mudaf-01'],
  'haraka': ['f19-irab', 'f19-jarr', 'f19-idafa', 'zarf-als-mudaf-01'],
  'wortart': ['f37-wortarten'],
  'regel': null,
  'genus': ['f19-tanith'],
  'isara': ['f19-isara', 'f37-ghayr-aqil'],
  'fem-form': ['f19-tanith'],
  'fragewort': ['f19-fragen'],
  'pronomen': ['f19-pronomen'],
  'endungen': ['possessiv-endungen-01'],
  'plural': ['f37-plural'],
  'verb-einsetzen': ['verb-madi-endungen-01'],
  'mehrzahl-einsetzen': ['f37-plural'],
  'mehrzahl-dinge': ['f37-ghayr-aqil'],
  'verneinung': ['verb-verneinung-01'],
  'uebersetzen': null,
  'satz-bauen': null,
  'geschichte': null
};
/* { 'uebung:<id>': Tag, 'regel:<id>': Tag }. Schlüssel ohne Doppelpunkt stammen aus v824 bis v830 (Karte zum Wort). */
const UEBUNG_VORGESTELLT = 'vt_uebungVorgestellt';
function uebungKarten(a){
  return ((a && a.modus && UEBUNG_KARTEN[a.modus.id]) || []).filter(uebungRegelZeigbar);
}
/* Gerufen von der Regelkarte, sobald eine Karte der Reihe wirklich dasteht. */
function uebungKarteGezeigt(id){
  const v = LS.get(UEBUNG_VORGESTELLT, {}) || {};
  if (v['regel:' + id]) return;
  v['regel:' + id] = todayStr(0);
  LS.set(UEBUNG_VORGESTELLT, v);
}
/* ⭐⭐ WIE OFT DIE REGELKARTE KOMMT (23.12.2026)
   Elias: „dass vor jeder Übung, beziehungsweise vor jeder Aufgabe im Satzmodus, dass mir jedes Mal die Regel davor angezeigt
   werden soll“, einstellbar in allen Apps: „immer nur die Regelkarte jedes zweite Mal … jedes dritte Mal oder auch Benutzer
   definiert. Oder dass wir sagen, die ersten 10 Mal zeigen wir immer und danach nicht mehr.“ An in jeder App, „die einzige
   Ausnahme … ist der Vokabeltrainer“. „Aus“ heißt, von ihm gewählt: „Jede Regel einmal“, also wie vor dem 23.12.2026.
   Gezählt wird je Regel (er fragte „welche findest du besser?“, das hat Claude entschieden).
   SETTINGS.regelKarte: Zahl n = jedes n-te Mal, 'erste10', 'aus'. Einstellung: zeigeRegelKarteWahl(), js/einstellungen.js. */
const REGELKARTE_VORGABE = 'aus';
const REGELKARTE_ZAHL = 'vt_regelkarteZahl';   /* { <Regel>: wie oft eine Aufgabe zu ihr drankam } */
let REGELKARTE_ZULETZT = null;
function regelKarteWahl(){
  const w = String((typeof SETTINGS === 'object' && SETTINGS && SETTINGS.regelKarte) || REGELKARTE_VORGABE);
  return /^(aus|erste10|[1-9]\d?)$/.test(w) ? w : REGELKARTE_VORGABE;
}
function regelKarteNachZahl(a, liste, wahl){
  if (REGELKARTE_ZULETZT === a) return false;       /* dieselbe Aufgabe, nur neu gezeichnet */
  REGELKARTE_ZULETZT = a;
  const zahl = LS.get(REGELKARTE_ZAHL, {}) || {}, mal = id => Number(zahl[id]) || 0;
  const zeig = liste.filter(id => wahl === 'erste10' ? mal(id) < 10 : mal(id) % Number(wahl) === 0);
  for (const id of liste) zahl[id] = mal(id) + 1;
  LS.set(REGELKARTE_ZAHL, zahl);
  if (!zeig.length) return false;
  oeffneRegelKarte(zeig[0], 'ansehen', { reihe: zeig });
  return true;
}
function uebungErstRegel(a, jetzt){
  const liste = uebungKarten(a);
  if (!liste.length || typeof oeffneRegelKarte !== 'function') return false;
  const v = LS.get(UEBUNG_VORGESTELLT, {}) || {}, id = a.modus.id;
  const wahl = regelKarteWahl();
  if (wahl === 'aus' && v['uebung:' + id]) return false;
  /* ⛔ Beim Betreten des Satzmodus startet „Gemischt“ noch während showScreen() läuft; der Eintrag des Satzmodus im
     Verlauf fehlt dann noch. Sofort geöffnet, hinge die Karte am Eintrag von „Üben“, und Zurück verließe den Satzmodus
     (gefunden in der Deutsch-App, 18.12.2026). Darum dann erst im nächsten Schritt, mit der Aufgabe, die DANN dasteht. */
  const schirm = (typeof history === 'object' && history && history.state) ? history.state.screen : null;
  if (!jetzt && schirm && schirm !== 'sentences'){
    setTimeout(() => { if (UEB.modus && !UEB.beantwortet) uebungErstRegel(uebungAktuell(), true); }, 0);
    return false;
  }
  if (wahl !== 'aus'){
    v['uebung:' + id] = todayStr(0);
    LS.set(UEBUNG_VORGESTELLT, v);
    return regelKarteNachZahl(a, liste, wahl);
  }
  const stand = (typeof UEBUNG_STAND === 'object' && UEBUNG_STAND) ? UEBUNG_STAND[id] : null;
  /* Wer vor „Welcher Fall?“ oder „Welche Endung?“ die Karte zum einzelnen Wort bekam, sieht einmal die richtigen, auch
     wenn er die Übung schon gemacht hat. */
  const alteKarte = (id === 'kasus' || id === 'haraka') && Object.keys(v).some(k => !k.includes(':'))
    && !v['uebung:kasus'] && !v['uebung:haraka'];
  const neu = alteKarte ? liste : liste.filter(r => !v['regel:' + r] && !v[r]);
  v['uebung:' + id] = todayStr(0);
  LS.set(UEBUNG_VORGESTELLT, v);
  if ((stand && stand.gestellt && !alteKarte) || !neu.length) return false;
  oeffneRegelKarte(neu[0], 'ansehen', { reihe: neu });
  return true;
}

/* ⭐ „REGELN IN DIESEM SATZ:" NACH EINER FALSCHEN ANTWORT (18.12.2026)

   Elias am 18.12.2026, zuerst für Student, dann „mach das im vokabeltrainer
   auch": es soll „geguckt werden ob dann auch die regeln angezeigt werden
   damit man sich korrigieren kann". Gemessen: bei Satzbau, Geschichte und
   Übersetzen stand nach einer falschen Antwort oft keine (110 von 110,
   113 von 113, 45 von 121).

   Bei diesen drei steht nicht fest, welche Regel den Fehler gemacht hat.
   Deshalb nicht „Warum?", sondern höchstens drei Regeln, die in diesem Satz
   vorkommen. Nichts davon ist neu:
     · die Markierungen am Satz (SENTENCE_TAGS)
     · die Rolle jedes Wortes (warumNachRolle)
     · beginnt der Satz mit einem Verb: die Regel zum Verbalsatz
   Beim Satzbau zuerst die Rollen, denn sie bestimmen die Reihenfolge; sonst
   zuerst die Markierungen. Bei der Geschichte steht die Rolle der Lücke vorn.
   Je Thema (SATZ_THEMEN) nur eine, sonst stünden drei Regeln zur Iḍāfa da.
   Weg bleibt, was er ausgeblendet hat, und was keine Regel ist
   (uebungKeineRegel: das ganze Thema „Schrift"). Wird eine Übung ohne eigene
   Regel dazugebaut, gilt das für sie mit.
   Bewacht von werkzeuge/satzmodus-durchspielen.mjs. */
function uebungRegelZeigbar(id){
  if (!id || !regelArt(id)) return false;
  const r = grammatikRegel(id);
  return !r || (!regelAusgeblendet(r) && !uebungKeineRegel(r));
}
function uebungRegelnImSatz(a){
  if (!a || !a.modus || !a.satz || typeof regelArt !== 'function') return [];
  const marken = ((typeof SENTENCE_TAGS !== 'undefined' && SENTENCE_TAGS[a.satz.id]) || []).map(t => t.ruleId);
  const zeilen = a.zeilen || [];
  const rollen = zeilen.map(z => warumNachRolle(z && z.rolle));
  if (zeilen[0] && zeilen[0].rolle === 'فِعْل') rollen.push('jumla-ismiya-filiya-01');
  const luecke = (a.wortIdx != null && zeilen[a.wortIdx]) ? [rollen[a.wortIdx]] : [];
  const reihe = a.modus.id === 'satz-bauen' ? rollen.concat(marken) : luecke.concat(marken, rollen);
  const thema = id => {
    const kurz = id.replace(/^f19-jarr/, 'harf-jarr').replace(/^f19-/, '');
    const t = (typeof SATZ_THEMEN !== 'undefined') && SATZ_THEMEN.find(x => x.muster && x.muster.test(kurz));
    return t ? t.id : id;
  };
  const schon = new Set(), out = [];
  for (const id of reihe){
    if (out.length === 3) break;
    if (!uebungRegelZeigbar(id) || schon.has(thema(id))) continue;
    schon.add(thema(id));
    const t = (typeof regelText === 'function') ? regelText(id) : null;
    out.push({ id, name: t ? t.name : id });
  }
  return out;
}

/* Nachschlagen: erst im gepflegten Bestand, dann in den Fachbegriffen.
   ⛔ Verglichen wird über wortKern() aus js/saetze.js — dasselbe Maß, mit dem
   der Satzmodus seine Wörter findet. Zwei verschiedene Normalisierungen für
   dieselbe Frage wären genau die Sorte Fehler, die niemand meldet.
   [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
/* Wörter ohne Karte: die Orts- und Zeitangaben aus seiner Regel „Orts- oder Zeitangabe“ und die Namen aus den Sätzen
   (19.12.2026). Nur ganze Wörter, mit Vokalen verglichen. */
const UEB_FEST = { 'بَعْدَ': 'nach (zeitlich)', 'قَبْلَ': 'vor (zeitlich)', 'أَمَامَ': 'vor (örtlich)', 'خَلْفَ': 'hinter' };
const UEB_NAMEN = { 'حَامِد': 'Hamid', 'خَالِد': 'Khalid', 'آمِنَة': 'Amina', 'مُحَمَّد': 'Muhammad', 'عَمَّار': 'Ammar', 'مَحْمُود': 'Mahmud', 'سَعِيد': 'Said',
  'عِيسَى': 'Isa', 'مُوسَى': 'Musa', 'أُسَامَة': 'Usama', 'سُعَاد': 'Suad', 'بِلَال': 'Bilal', 'طَارِق': 'Tariq', 'فَاطِمَة': 'Fatima', 'أَحْمَد': 'Ahmad', 'حَمْزَة': 'Hamza',
  'سَعْد': 'Sad', 'رُقَيَّة': 'Ruqayya', 'زَيْنَب': 'Zaynab', 'عَدْنَان': 'Adnan', 'عَلِيّ': 'Ali', 'يَاسِر': 'Yasir', 'زَكَرِيَّا': 'Zakariyya', 'مَرْيَم': 'Maryam', 'لَيْلَى': 'Layla', 'جِبْرِيل': 'Dschibril' };
function uebFestesWort(form){
  const gleich = (a, b) => { const x = uebZeichenJeBuchstabe(a), y = uebZeichenJeBuchstabe(b);
    return x.length === y.length && x.every((z, i) => z.b === y[i].b && (i === x.length - 1 || !z.z || !y[i].z || z.z === y[i].z)); };
  for (const [a, de] of Object.entries(UEB_FEST)) if (gleich(form, a.normalize('NFC'))) return de;
  for (const [a, de] of Object.entries(UEB_NAMEN)) if (gleich(form, a.normalize('NFC'))) return 'ein Name: ' + de;
  return null;
}
/* Nachschlage-Verzeichnis über den ganzen Bestand, auch über Bücher, die er gerade nicht gewählt hat. Höchstens eine
   Minute alt: Änderungen an einer Karte kommen so von selbst an. */
let UEB_REIHE = null;
function uebNachschlageReihe(sauber, kahl, ohneAl){
  if (UEB_REIHE && Date.now() - UEB_REIHE.ms < 60000) return UEB_REIHE;
  const worte = new Map(), teile = new Map();
  const merke = (m, form, x, f) => { const k = kahl(form); if (k.length < 2) return; if (!m.has(k)) m.set(k, []); m.get(k).push({ form, x, f }); };
  const alle = ((typeof VOCAB_DATA !== 'undefined') ? VOCAB_DATA : []).concat(...Object.values((typeof window !== 'undefined' && window.VOKABELN) || {}).filter(Array.isArray),
    (typeof FACHBEGRIFF_VOKABELN !== 'undefined') ? FACHBEGRIFF_VOKABELN : []);
  for (const x of alle){
    if (!x || !x.de) continue;
    for (const f of ['ar', 'sg', 'pl', 'femSg', 'femPl', 'past', 'present', 'imperative']){
      const s = String(x[f] || '').trim();
      if (!s) continue;
      const stuecke = s.split(/\s+/);
      if (stuecke.length === 1){ const form = sauber(s), pur = ohneAl(form); merke(worte, form, x, f); if (pur !== form) merke(worte, pur, x, f); }
      else if (f === 'ar' && stuecke.length <= 3) for (const st of stuecke){ const form = sauber(st), pur = ohneAl(form); merke(teile, form, x, f); if (pur !== form) merke(teile, pur, x, f); }
    }
  }
  return (UEB_REIHE = { ms: Date.now(), worte, teile });
}
function uebersetzungFuer(stueck){
  if (typeof wortKern !== 'function') return null;
  const quelle = [];
  if (typeof bekannteVokabeln === 'function') quelle.push(...bekannteVokabeln());
  else if (typeof VOCAB_DATA !== 'undefined') quelle.push(...VOCAB_DATA);
  if (typeof FACHBEGRIFF_VOKABELN !== 'undefined') quelle.push(...FACHBEGRIFF_VOKABELN);

  const woerter = String(stueck || '').trim().split(/[\s ]+/).filter(Boolean);
  const gefunden = [];
  /* ⭐ Zweite Quelle: seine Regelkarten mit Hinweis-, Frage- und Fürwörtern
     (dieselben Gruppen wie Übung 11, 13 und 14). هَذَا und ذَلِكَ hat er von
     dort, nicht als Karteikarte — gemessen am 25.09.2026 in „Übersetzen":
     „أَذَلِكَ — dazu habe ich keine Vokabel". */
  let karten = [];
  if (typeof uebKartenGlieder === 'function'){
    for (const id of ['f19-isara', 'f19-fragen', 'f19-pronomen']){
      try { karten = karten.concat(uebKartenGlieder(id) || []); }
      catch (e){ /* eine fehlende Karte nimmt nur diese Quelle weg, nicht das Nachschlagen */ }
    }
  }
  /* ⛔ MIT DEN VOKALEN (25.09.2026). Nur über das Gerippe verglichen, hieß
     مَنْ („wer?") „von / aus" — das ist مِنْ. Gemessen beim Bau des Wortfensters
     für „Übersetzen"; eine falsche Übersetzung ist schlimmer als keine. Verglichen
     wird der Kern von hinten (Artikel und وَ stehen vorn), OHNE den letzten
     Buchstaben (dort wechselt die Kasusendung), und nur, wo beide ein Zeichen
     tragen und der Buchstabe derselbe ist. */
  const widerspricht = (wort, form, n) => {
    const a = uebZeichenJeBuchstabe(wort).slice(-n), b = uebZeichenJeBuchstabe(form).slice(-n);
    for (let i = 0; i < Math.min(a.length, b.length) - 1; i++){
      if (a[i].b !== b[i].b) continue;
      const va = a[i].z.replace(/[\u0651\u0670]/g, '').replace(/\u064B/g, '\u064E'), vb = b[i].z.replace(/[\u0651\u0670]/g, '').replace(/\u064B/g, '\u064E');
      if (va && vb && va !== vb) return true;
    }
    return false;
  };
  /* ⭐ NICHTS ABSCHNEIDEN, WAS ZUM WORT GEHÖRT (19.12.2026). Elias, 24.11.2026 (Eingang unterwegs): „Wort antippen im
     Satz-Modus zeigt ‚dazu habe ich keine Vokabel‘, obwohl die Übersetzung existiert“. Ursache: wortKern() nimmt JEDES
     Wāw oder Fāʾ am Anfang weg. Aus فِي wurde ein einzelner Buchstabe, und وَلَدٌ und الْوَلَدُ wurden verschieden.
     Dazu galt das Tanwīn im Wort (مُسْتَشْفًى) als anderer Vokal. Jetzt zuerst das Wort, wie es dasteht, dann ohne
     Artikel, dann ohne vorangestelltes وَ/فَ, بِ, لِ, كَ, أَ und zuletzt ohne angehängtes Fürwort, immer mit den
     Vokalen verglichen. Was weggenommen wurde, steht dabei. Bewacht von werkzeuge/pruefe-wort-antippen.mjs. */
  const M = '[\u064B-\u0652\u0670]*';
  const sauber = s => String(s || '').normalize('NFC').replace(/[^\u0621-\u0652\u0670\u0671]/g, '').replace(/\u0640/g, '').replace(/\u0671/g, 'ا');
  const kahl = s => ohneTaschkil(s);
  const ohneAl = s => s.replace(new RegExp('^ا' + M + 'ل' + M + '(?=[\u0621-\u064A]' + M + '[\u0621-\u064A])'), '');
  const VORN = [['و\u064E', ''], ['ف\u064E', ''], ['ب\u0650', 'vorn بِ: mit, in'], ['ل\u0650', 'vorn لِ: für, gehört'], ['ك\u064E', 'vorn كَ: wie'], ['أ\u064E', 'vorn أَ: Frage']];
  const HINTEN = [['ه' + M + 'ا', 'ihr'], ['ن\u064Eا', 'unser'], ['ك\u064Fم' + M, 'euer'], ['ه[\u064F\u0650]م' + M, 'ihr (mehrere)'],
    ['ه[\u064F\u0650]ن\u0651?\u064E\u0651?', 'ihr, Frauen'], ['ك[\u064E\u0650]', 'dein'], ['ه[\u064F\u0650]', 'sein'], ['(?<=\u0650)ي\u0652?', 'mein']];
  const ENDEN = [['\u064E?ان\u0650', 'zwei'], ['\u064Eي\u0652ن\u0650', 'zwei'], ['\u064Fون\u064E', 'mehrere'], ['\u0650ين\u064E', 'mehrere']];
  const PERSON = [['\u0652ت\u064F', 'ich'], ['\u0652ت\u064E', 'du'], ['\u0652ت\u0650', 'du, weiblich'], ['\u064Eت[\u0652\u0650]', 'sie'], ['\u0652ن\u064Eا', 'wir'],
    ['\u064Fو\u0652?ا', 'sie, mehrere'], ['\u0652ن\u064E', 'sie, mehrere Frauen'], ['\u0652ت\u064Fم[\u0652\u064F]?', 'ihr'], ['\u0652ت\u064Fن\u0651?\u064E\u0651?', 'ihr, Frauen'],
    ['\u0652ت\u064Fم\u064Eا', 'ihr zwei'], ['\u064Eت\u064Eا', 'sie zwei, weiblich'], ['\u064Eا', 'sie zwei']];
  const formen = wort => {
    const w = sauber(wort), raus = [[w, ''], [ohneAl(w), '']];
    for (const [v, h] of VORN){
      const r = w.replace(new RegExp('^' + v), '');
      if (r === w) continue;
      raus.push([r, h], [ohneAl(r), h]);
      /* لِلْوَلَدِ: nach لِ fällt das Alif des Artikels weg. */
      if (v[0] === 'ل') raus.push([r.replace(new RegExp('^ل' + M), ''), h]);
      /* وَبِـ, فَلِـ: zwei vorn */
      if (!h) for (const [v2, h2] of VORN.slice(2, 5)){ const r2 = r.replace(new RegExp('^' + v2), ''); if (r2 !== r) raus.push([r2, h2], [ohneAl(r2), h2], [r2.replace(new RegExp('^ل' + M), ''), h2]); }
    }
    /* Mit Artikel hängt nie ein Fürwort hinten (الْمَكَاوِي sind die Bügeleisen, nicht „mein …“). */
    if (!/^([وفبكأ][\u064E\u0650])?ا\u0652?ل\u0652/.test(w)) for (const [s, h] of raus.slice()) for (const [e, fuer] of HINTEN){
      const r = s.replace(new RegExp(e + '$'), '');
      if (r === s || kahl(r).length < 2) continue;
      const dazu = [h, 'hinten „' + fuer + '“'].filter(Boolean).join(', ');
      raus.push([r, dazu]);
      /* إِلَيْهِ gehört zu إِلَى, أَبْنَاؤُكَ zu أَبْنَاء, أَبُوكَ zu أَبٌ. */
      if (/\u064Eي\u0652$/.test(r)) raus.push([r.replace(/ي\u0652$/, 'ى'), dazu]);
      if (/ا[ؤئ][\u064B-\u0652]*$/.test(r)) raus.push([r.replace(/[ؤئ]([\u064B-\u0652]*)$/, 'ء$1'), dazu]);
      if (/^(أب|أخ)[ويا]$/.test(kahl(r))) raus.push([r.replace(/[\u064B-\u0652]*[ويا]$/, ''), dazu]);
      if (/ت[\u064B-\u0652]*$/.test(r)) raus.push([r.replace(/ت([\u064B-\u0652]*)$/, 'ة$1'), dazu]);
    }
    /* Endungen: Akkusativ mit Alif, zwei, mehrere; Verben in der Vergangenheit (nur bei Verben gesucht). */
    for (const [s, h] of raus.slice()){
      const dazu = (form, was, verb) => { if (form !== s && kahl(form).length >= 2) raus.push([form, [h, was].filter(Boolean).join(', '), verb]); };
      dazu(s.replace(/\u064Bا$|ا\u064B$/, ''), '');
      for (const [end, was] of ENDEN){
        const r = s.replace(new RegExp(end + '$'), '');
        dazu(r, was);
        if (r !== s && /ت[\u064B-\u0652]*$/.test(r)) dazu(r.replace(/ت([\u064B-\u0652]*)$/, 'ة$1'), was);
      }
      if (!/^ا\u0652?ل/.test(w) && !/hinten/.test(h)) for (const [end, was] of PERSON) dazu(s.replace(new RegExp(end + '$'), ''), was, 'past');
    }
    /* Gegenwart: die Karte steht bei „er“, hier mit anderer Person und vielleicht mit سَـ (Zukunft). */
    for (const [s, zukunft] of [[w, ''], [w.replace(/^[وف]\u064E/, ''), ''], [w.replace(/^س\u064E/, ''), 'vorn سَـ: Zukunft']]){
      const p = { 'أ': 'ich', 'ت': 'du oder sie', 'ن': 'wir', 'ي': '' }[s[0]];
      if (p === undefined || (s === w && zukunft)) continue;
      const er = 'ي' + s.slice(1);
      for (const [end, was] of [['', p], ['\u0650ين\u064E$', 'du, weiblich'], ['\u064Fون\u064E$', s[0] === 'ت' ? 'ihr' : 'sie, mehrere'], ['\u064Eان\u0650$', 'zwei']]){
        const r = end ? er.replace(new RegExp(end), '') : er;
        if (!end || r !== er) raus.push([r, [zukunft, was].filter(Boolean).join(', '), 'present']);
      }
    }
    /* Weibliche Form eines Adjektivs ohne eigenes Feld. */
    for (const [s, h] of raus.slice()) if (/\u064Eة[\u064B-\u0652]*$/.test(s)) raus.push([s.replace(/\u064Eة[\u064B-\u0652]*$/, ''), [h, 'weibliche Form'].filter(Boolean).join(', '), 'adjective']);
    return raus.filter(([s]) => kahl(s).length >= 2);
  };
  const reihe = uebNachschlageReihe(sauber, kahl, ohneAl);
  const meine = new Set(quelle.filter(Boolean).map(x => String(x.id)));
  /* الْيَوْمَ ist „heute“, الْيَوْمُ ist „der Tag“: eine Karte mit Artikel gilt nur mit derselben Endung. */
  const ende = s => (String(s).match(/[\u064B-\u0650]+(?=[\u0651\u0652]*$)/) || [''])[0];
  const andereEndung = (wort, form) => /^ا\u0652?ل/.test(form) && /^ا\u0652?ل/.test(wort) && ende(form) && ende(wort) && ende(form) !== ende(wort);
  const suche = (wort, art, nurMeine) => {
    const k = kahl(wort);
    const passend = (reihe.worte.get(k) || []).filter(e => (!art
      || (art === 'adjective' ? e.x.type === 'adjective' : (e.f === art || (art === 'past' && e.f === 'ar' && e.x.type === 'verb'))))
      && (!nurMeine || meine.has(String(e.x.id))) && !andereEndung(wort, e.form) && !widerspricht(wort, e.form, k.length));
    /* Seine Wörter vor denen aus Kapiteln, die noch zu sind; die Grundform vor der weiblichen (أُخْت ist die Schwester, nicht der Bruder). */
    const rang = e => (/^fem/.test(e.f) ? 2 : 0) + (meine.has(String(e.x.id)) ? 0 : 1);
    return passend.sort((a, b) => rang(a) - rang(b))[0] || null;
  };
  for (const w of woerter){
    let treffer = null;
    const roh = sauber(w);
    const ausKarten = form => karten.find(x => x && x.de && kahl(sauber(x.form)) === kahl(form) && !widerspricht(form, sauber(x.form), kahl(form).length));
    /* Erst seine eigenen Wörter und Regelkarten, auch mit etwas davor (وَلِي ist „und mir“, nicht das Verb waliya aus
       einem späteren Buch), dann alles andere. */
    for (const nurMeine of [true, false]){
      for (const [form, h, art] of formen(roh)){
        if (nurMeine && (art || /hinten/.test(h))) continue;
        const x = suche(form, art, nurMeine);
        const de = x ? x.x.de : art ? '' : (ausKarten(form) || {}).de || uebFestesWort(form);
        if (!de) continue;
        treffer = [de, [h, x && /^fem/.test(x.f) && !/weiblich/.test(h) ? 'weibliche Form' : ''].filter(Boolean).join(', ')];
        break;
      }
      if (treffer) break;
    }
    /* Teil eines festen Ausdrucks: الْخَمِيسِ steht nur als يَوْمُ الْخَمِيسِ im Bestand. */
    if (!treffer) for (const [form, h, art] of formen(w)){
      if (art || h) continue;
      const a = (reihe.teile.get(kahl(form)) || []).find(e => !widerspricht(form, e.form, kahl(form).length));
      if (a){ treffer = ['Teil von ' + a.x.ar + ': ' + a.x.de, '']; break; }
    }
    if (treffer) gefunden.push(`${w} — ${treffer[0]}${treffer[1] ? ' (' + treffer[1] + ')' : ''}`);
  }
  return gefunden.length ? gefunden.join(' · ') : null;
}

/* ⭐⭐ DAS TAGESZIEL IM SATZMODUS (B4, 07.09.2026)
   ================================================================
   Elias' eigener Vorschlag, im Wortlaut: „bei karteikarten braucht man das
   nicht aber bei dem gemischten satzmodus nach 13 aufgaben könnte man das
   einfügen. danach kann man noch weiter üben aber nach diesen 13 aufgaben
   könnte auch so eine animation kommen wie bei karteikarten die dann zeigt
   das man sein tagesziel erreicht hat"

   ⭐ WARUM 16, und warum das keine willkuerliche Zahl ist: der gemischte Modus
   zieht reihum eine Aufgabe je Uebungsart. Nach 16 ist jede der 16 Uebungsarten
   genau einmal drangewesen — eine natuerliche Grenze, keine gesetzte.
   ⭐ SEIT 25.09.2026 SECHZEHN: die Endungen-Übung (15) kam dazu, Übersetzen
   ist jetzt 16 — nach seiner Regel von unten: die Zahl, nach der er „alle
   mache", wächst mit der Zahl der Übungen, und die Einstellung bietet sie an.
   ⭐ SEIT 24.09.2026 FÜNFZEHN (vorher 13): Fragewort (14) und Pronomen (15)
   kamen dazu. Elias: „wenn ich richtig mitgezählt habe dann hätten wir mit
   den zwei neuen vorschlägen von mir insgesamt 15 sätze bei gemischt damit
   ich alle mache. aktuallisere das auch dann in den einstellungen als
   tagesziel als auswahl". test-satz-tagesziel.mjs vergleicht die Vorgabe mit
   der Zahl der Übungen — kommt eine dazu, wird er rot.

   ⚠️ SEIT DEM 16.09.2026 SIND ES ZWÖLF: „Bestimmt?" ist auf Elias' Wunsch
   entfernt. Die Vorgabe bleibt trotzdem 13, denn die Zahl stammt von ihm
   („nach 13 aufgaben"), und ob er sie aus der Zahl der Übungsarten hatte,
   hat er nie gesagt. Wirksam ist ohnehin seine Einstellung: auf seinem
   Bildschirmfoto vom 16.09.2026 steht „Tagesziel 0 von 7".

   ⭐ Der DRITTE Faelle nach demselben Muster: die Karteikarten haben
   'alles-faellig', der Hoermodus hat 'hoer-tagesziel' mit `vt_hoerTag`.
   Ein eigener Zaehler ist richtig, weil die drei Modi verschiedene Vorraete
   haben — ein gemeinsamer wuerde behaupten, 13 Satzaufgaben und 10 gehoerte
   Woerter seien dasselbe.

   ⚠️ NACH DEM ZIEL WIRD NICHT GESPERRT. „danach kann man noch weiter üben" —
   der Zaehler laeuft weiter, gefeiert wird `einmalig` je Tag.
   Dieselbe Entscheidung wie im Hoermodus (js/hoeren.js, Zeile 37).

   ⭐ SEIT DEM 14.09.2026 EINSTELLBAR. Elias an dem Tag: „man [soll] dort keine
   zahl haben, jedoch in den einstellungen einstellen kann wie viel das
   tagesziel ist" — fuer alle vier Modi, in einem eigenen Bereich. Die 13
   bleibt die Vorgabe, weil ihre Begruendung oben unveraendert gilt: sie ist
   die Zahl, nach der jede Uebungsart einmal dran war.

   ⛔ Als FUNKTION, nicht als Konstante — dieselbe Lehre wie im Hoermodus
   (js/hoeren.js, Zeile 60): „Die Zahl NICHT in einer Konstanten
   zwischenspeichern. Sie kann sich aendern, waehrend der Modus offen ist."
   Eine `const` haette den alten Wert bis zum Neuladen festgehalten.
   [[einstellung_wirkt_nicht_weil_zurueckgelesen]]

   ⛔⛔ SEIT v618 (25.09.2026) KEINE EINSTELLUNG MEHR. Die Zahl stellt sich
   selbst ein: ein Satz-Tag ist EIN Teil, jede Übung darin einmal
   (satzTageszielHeute() weiter unten). Elias: „ich stelle mir das so vor das
   die app automatisch meinen ring bzw mein tagesziel einstellt". Entfernt
   sind SATZ_ZIEL_VORGABE und satzTagesziel(); SETTINGS.satzZiel bleibt in
   seinen Einstellungen liegen und wird nicht mehr gelesen. Alles darüber ist
   Geschichte — die 16 sind heute beide Teile zusammen. */

function satzTag(){
  const heute = todayStr(0);
  let t = null;
  try { t = LS.get('vt_satzTag', null); } catch (e) { t = null; }
  if (!t || t.tag !== heute) t = { tag: heute, gesamt: 0, richtig: 0 };
  return t;
}
function satzTagSpeichern(t){ try { LS.set('vt_satzTag', t); } catch (e) { /* privates Fenster */ } }

/* ⭐⭐ v606 — DER SATZMODUS IN ZWEI TEILEN (25.09.2026)
   Elias, wörtlich: „übrigens wir haben mitlerweile vorallem mit den neuen satz
   aufgaben so viele modis das ich finde, dass ich die in zwei teilen sollte.
   also tag 1 satz teil 1, tag 2 hören, tag 3 satz teil 2 und dann wieder
   hören. es muss aber klappen, dass es nicht random ist weil sonst gehen
   einige modis unter und andere sind viel mehr. und dann auch dementsprechend
   das tagesziel darauf auslegen wie viel es ist um genau die hälte zu machen
   … und ich möchte das beide teile ungefähr gleich zeitaufwändig sind
   deswegen guck welche modis man in welches teil packt".
   · Aufteilung (satzTeile()): jede Übung nach ihrer Zeit je Aufgabe —
     GEMESSEN (uebZeitGemessen() in js/kern.js, ab 10 Antworten in 28 Tagen),
     sonst GESCHÄTZT nach ihrer Art (UEB_ZEIT_SCHAETZUNG — ⚠️ Annahme, keine
     Messung: Schreiben dauert länger als Antippen). Verteilt wird die längste
     zuerst, immer in den Teil mit weniger Zeit; so landet auch eine NEUE
     Übung von selbst im kürzeren Teil, und sobald Messungen da sind, gleicht
     sich die Aufteilung selbst aus.
   · Wechsel (satzTeilHeute()): fest, nicht zufällig — ein Satz-Tag nimmt
     immer den ANDEREN Teil als der letzte Tag, an dem er Sätze geübt hat
     (SETTINGS.satzTeil, wird mit abgeglichen). Der Takt Satz/Hören bleibt der
     Tageswechsel aus heuteExtraModus() in js/start.js.
   · „Gemischt" zieht nur die Übungen des heutigen Teils reihum; das
     Tagesziel ist genau ein Teil (satzTageszielHeute()): seine Einstellung
     anteilig. Die Einstellung selbst bleibt unverändert (satzTagesziel()).
   ⛔ Wechsel und Tagesziel sind seit v618 anders — der Block nach satzTeile().
   ⚠️ `bauen: 12` (Satzbau, 04.10.2026) ist KEINE Schätzung der Dauer, sondern
   die Zahl, bei der seine bisherige Aufteilung stehen bleibt. Gemessen an
   seinem Stand (KV, 04.10.2026; keine Übung hat 10 gemessene Antworten, also
   entscheidet die Schätzung): bei 30 hätten 13 der 16 Übungen den Teil
   gewechselt, bei 20 drei, bei 12 keine — die neue kommt als letzte dran und
   landet im kürzeren Teil (Teil 1, dann 8 und 9 Übungen). Wer hier eine
   „ehrlichere" Zahl einträgt, würfelt seine zwei Teile neu. Ab 10 Antworten
   gilt ohnehin die Messung.
   ⛔ Seit 15.11.2026 entscheidet diese Tabelle nur noch für eine Übung OHNE eigenen Eintrag:
   satzTeile() hat je Übung eine Schätzung aus seinen echten Zeiten (ZEIT_ELIAS). */
const UEB_ZEIT_SCHAETZUNG = { mehrfach: 20, wahl: 12, schreiben: 60, bauen: 12 };
/* ⭐ DIE ERSTEN TAGE IM SATZMODUS (24.12.2026). Wer erst zehn Wörter kannte, bekam als erste Aufgabe einen Lesetext mit fremden Wörtern und
   danach eine Regel mit 13 Verbformen. Elias zum Vorschlag „kurze Fragen mit bekannten Wörtern, bis man etwa 30 kennt“: „das kannst du in
   allen apps machen“. Bis dahin gibt es in „Gemischt“ nur diese Übungen, einen einzigen Teil und kurze Sätze ohne fremde Karten.
   Einzeln gewählt bleibt jede Übung offen. Welche Übungen leicht sind, hat Claude gewählt. Bewacht von test-satz-anfang.mjs. */
const SATZ_ANFANG_BIS = 30, SATZ_ANFANG_WORTE = 5, SATZ_ANFANG_JE = 12;
const SATZ_ANFANG_UEBUNGEN = ['genus', 'isara', 'fem-form', 'pronomen', 'fragewort', 'satz-bauen'];
function satzAnfang(){
  if (typeof PROGRESS !== 'object' || !PROGRESS) return false;
  let n = 0, da = false;
  for (const id in PROGRESS){ da = true; if (!id.includes('#') && Number((PROGRESS[id] || {}).correct) > 0 && ++n >= SATZ_ANFANG_BIS) return false; }
  return da;
}
/* Die Karte zu einem Wort im Satz, auch zu kleinen Wörtern und Formen; null heißt: am Anfang gilt es als fremd. */
let SATZ_ANFANG_KARTEN = null;
function satzAnfangKarte(wort){
  const k = (typeof geschichteKarte === 'function' && geschichteKarte(wort)) || (typeof uebungVokabel === 'function' && uebungVokabel(wort));
  if (k) return k;
  if (!SATZ_ANFANG_KARTEN || SATZ_ANFANG_KARTEN.zahl !== VOCAB_DATA.length){
    SATZ_ANFANG_KARTEN = new Map(); SATZ_ANFANG_KARTEN.zahl = VOCAB_DATA.length;
    for (const v of VOCAB_DATA) for (const f of [v.ar, v.sg, v.pl]) for (const t of String(f || '').split(/\s*[|/]\s*/)) if (t && !SATZ_ANFANG_KARTEN.has(wortKern(t))) SATZ_ANFANG_KARTEN.set(wortKern(t), v);
  }
  return SATZ_ANFANG_KARTEN.get(wortKern(wort)) || null;
}
/* Wie schwer ein Satz am Anfang ist: zuerst, ob überhaupt ein gelerntes Wort darin steht (sonst kamen mit zehn gelernten
   Wörtern Sätze, in denen alles fremd war), dann zählen Karten, die noch nicht dran waren, dann die Länge. */
function satzAnfangMass(satz){
  const worte = String((satz && satz.sentAr) || '').split(/\s+/).filter(Boolean);
  let ohne = 1;
  const fremd = worte.reduce((s, w) => { const k = satzAnfangKarte(w); if (k && schonGesehen(k)){ ohne = 0; return s; } return s + (k && k.type === 'particle' ? 0.5 : 1); }, 0);
  return { fremd, ohne, lang: worte.length };
}
function satzAnfangWahl(liste){
  const mass = new Map(), von = a => { const s = a.satz; if (!s) return { fremd: 0, ohne: 0, lang: 1 }; if (!mass.has(s)) mass.set(s, satzAnfangMass(s)); return mass.get(s); };
  const reihe = liste.slice().sort((a, b) => (von(a).ohne - von(b).ohne) || (von(a).fremd - von(b).fremd) || (von(a).lang - von(b).lang));
  const leicht = reihe.filter(a => !von(a).fremd && von(a).lang <= SATZ_ANFANG_WORTE);
  return leicht.length >= SATZ_ANFANG_JE ? leicht : reihe.slice(0, SATZ_ANFANG_JE);
}

function satzTeile(){
  /* ⭐ VERWANDTE ÜBUNGEN NIE IM SELBEN TEIL (27.09.2026)
     Elias, mit Bild (Teil 1, erst Übung 12, dann Übung 10, beide am Satz
     «هَذَا مُسْتَشْفًى نَظِيفٌ وَجَدِيدٌ.»): „die übung davor musste ich entscheiden
     zwischen sauber in männlich oder weiblich und die richtige form dann
     einfügen in den satz. nun diese nächste übung wo ich genau das selbe mache
     und sogar mit dem selben satz und in beiden fällen war es auch noch
     männlich. also ist das hier zufall oder??? am besten wenn beide übungen
     nicht am sleben tag statt finden. generell sollte ein tag nicht mit einer
     übung überfüllt sein sondern gut durchmischt damit ich immer was anderes
     habe"
     Gemessen (sein KV-Stand, 27.09.2026): keine Übung hat 10 gemessene
     Antworten, also entscheidet die Schätzung, und das Verteilen reihum legte
     die geraden Wahl-Übungen 6, 8, 10, 12, 14 in Teil 1 — 10 und 12 standen
     damit IMMER am selben Tag. Kein Zufall, eine Nebenwirkung der Nummern.
     Deshalb Paare, die dieselbe Entscheidung abfragen; sie kommen in
     verschiedene Teile, also nie an denselben Satz-Tag. Sein Paar ist das
     erste. Die anderen drei sind MEINE Auswahl nach seiner allgemeinen Regel
     (Fall und Endung · zweimal Genitiv nach Präposition · Hinweiswort und
     Pronomen einsetzen) — bisher auch getrennt, aber nur durch die Nummern.
     ⚠️ Hier drinnen und nicht als Konstante daneben: mehrere Prüfer schneiden
     satzTeile() allein aus dem Quelltext, eine Konstante draußen fehlte ihnen.
     Bewacht von werkzeuge/pruefe-satz-teile.mjs (Abschnitt 6). */
  /* ['pronomen', 'verb-einsetzen'] (13.10.2026) ist MEINE Ergänzung nach seiner
     allgemeinen Regel: Übung 14 nimmt aus «هُمْ ذَهَبُوا» das Pronomen heraus,
     Übung 17 aus demselben Satz das Verb — am selben Tag verriete die eine die
     andere. */
  /* ['plural', 'mehrzahl-einsetzen'] (13.10.2026) ist ebenfalls MEINE Ergänzung nach seiner
     allgemeinen Regel: Übung 16 zeigt das Wort und fragt nach der Art seiner Mehrzahl, Übung 18
     nimmt an denselben Sätzen das Wort in der Mehrzahl heraus — am selben Tag verriete die eine
     die andere. */
  /* ['isara', 'mehrzahl-dinge'] (15.11.2026), MEINE Ergänzung nach derselben Regel: beide fragen
     nach dem Hinweiswort, Übung 11 an هَذِهِ كُتُبٌ im Buchsatz, Übung 19 an derselben Mehrzahl. */
  const VERWANDT = [['genus', 'fem-form'], ['kasus', 'haraka'], ['jarr-paar', 'alle-majrur'], ['isara', 'pronomen'], ['plural', 'mehrzahl-einsetzen'], ['pronomen', 'verb-einsetzen'], ['isara', 'mehrzahl-dinge']];
  const partner = id => VERWANDT.filter(p => p.includes(id)).flat().filter(x => x !== id);
  /* ⭐⭐ SCHÄTZUNG JE ÜBUNG AUS SEINEN ECHTEN ZEITEN (15.11.2026). Elias, Google Tasks: „dass die
     3 Teile des satzmoduses im russisch und arabisch besser verteilt sein soll damit alle
     ungefähr gleich zeitaufwändig sind". Die Messung (uebZeitGemessen, ab 10 Antworten in 28
     Tagen) griff nie — keine Übung hat mehr als 8 Antworten —, also entschied die grobe
     Schätzung nach der Art (UEB_ZEIT_SCHAETZUNG), und die lag weit daneben: Welche Regel? ist
     eine Wahl-Übung (12) und dauert bei ihm 58 s, Verb einsetzen 77 s. Folge mit seinen echten
     Zeiten: Teil 1 etwa 130 s, Teil 2 etwa 200 s, Teil 3 etwa 290 s. Deshalb hier je Übung sein
     Mittel aus vt_quoteTage im KV (alle Tage, gelesen 15.11.2026, Sekunden je Aufgabe, in
     Klammern die Zahl der Antworten — wenige, also eine Annahme, keine Messung).
     ⚠️ Hier drinnen und nicht als Konstante daneben — die Prüfer schneiden satzTeile() allein aus.
     Ab 10 eigenen Antworten gilt wie bisher die Messung; eine neue Übung ohne Eintrag nimmt die
     Schätzung nach ihrer Art. */
  const ZEIT_ELIAS = {
    'verb-einsetzen': 76.5 /* 2 */, regel: 57.8 /* 6 */, nat: 54.0 /* 6 */, idafa: 49.6 /* 7 */,
    'satz-bauen': 46.3 /* 4 */, genus: 40.7 /* 6 */, 'mehrzahl-einsetzen': 37.0 /* 1 */,
    endungen: 30.7 /* 6 */, 'mubtada-khabar': 30.6 /* 5 */, uebersetzen: 30.4 /* 5 */,
    plural: 30.2 /* 5 */, wortart: 25.4 /* 5 */, isara: 23.2 /* 6 */, 'alle-majrur': 21.5 /* 8 */,
    pronomen: 18.0 /* 5 */, 'jarr-paar': 17.4 /* 5 */, fragewort: 15.5 /* 4 */, haraka: 15.3 /* 6 */,
    'fem-form': 14.3 /* 7 */, kasus: 12.6 /* 5 */,
    /* Übung 19 (15.11.2026) hat noch keine Antwort: die Schätzung für eine Wahl-Übung (12). So ist
       sie die kürzeste, wird als letzte verteilt, und keine andere wechselt den Teil. */
    'mehrzahl-dinge': 12 /* 0 */
  };
  const zeit = {}, quelle = {};
  /* ⛔ Übung 22 (Geschichte, `ausserhalbTeile`, 09.11.2026) wird NICHT verteilt: sie kam nach
     allen anderen dazu und soll keine davon in den anderen Teil schieben (MEINE Entscheidung).
     Sie steht in keinem Teil; „Gemischt" nimmt sie trotzdem in jedem Teil mit (satzTeilAuswahl,
     Elias 09.11.2026: „in gemischt rein"). */
  /* ⛔ EINE RUHENDE ÜBUNG (`ruht:true`, seit 19.10.2026) wird seit 15.11.2026 VOR dem Verteilen
     herausgenommen. Bis dahin wurde sie mitverteilt und erst danach entfernt, damit keine andere
     den Teil wechselt (MEINE Entscheidung vom 19.10., auf seine Frage „guck ob sich bei teil 1
     und 2 die sortierung ändert dadurch das eines weniger ist"). Mit seinen echten Zeiten fehlten
     dem Teil, der sie hielt, dann 31 s: 180 / 218 / 218 s, 21 % auseinander. Seine Vorgabe
     „gleich zeitaufwändig" geht vor meiner Entscheidung — jetzt etwa 201 / 202 / 214 s.
     Folge: kommt eine ruhende Übung zurück oder ruht eine neue, wird neu verteilt. */
  const UEBUNGEN_T = UEBUNGEN.filter(m => !m.ausserhalbTeile && !m.ruht);
  for (const m of UEBUNGEN_T){
    const g = (typeof uebZeitGemessen === 'function') ? uebZeitGemessen(m.id) : null;
    zeit[m.id] = g !== null ? g : (ZEIT_ELIAS[m.id] || UEB_ZEIT_SCHAETZUNG[m.art] || 15);
    quelle[m.id] = g !== null ? 'gemessen' : 'geschaetzt';
  }
  const nr = id => (UEBUNGEN.find(m => m.id === id) || {}).nr || 0;
  /* ⛔ teilRang (04.10.2026): eine Übung mit diesem Feld wird NACH allen anderen
     gleich langen verteilt. Gebraucht von der Plural-Übung: sie steht bei den
     Auswahl-Übungen und trägt deshalb die Nummer 16, käme nach der Nummer aber
     VOR dem Satzbau dran und nähme dessen Platz — der Satzbau wechselte den
     Teil. So bleibt, was er schon hat, wo es ist; die neue kommt nur dazu.
     Der Störtest in test-plural-uebung.mjs nimmt das Feld weg und misst den
     Wechsel. Die nächste neue Übung braucht einen GRÖSSEREN Rang als 99,
     wenn auch sie nichts verschieben soll. */
  const rang = m => m.teilRang || m.nr;
  const reihe = UEBUNGEN_T.slice().sort((a, b) => (zeit[b.id] - zeit[a.id]) || (rang(a) - rang(b)));
  /* ⭐⭐ DREI TEILE STATT ZWEI (09.11.2026). Elias, wörtlich: „ich fände es gut, wenn wir den
     satzmodus den ich fast täglich mache in 3 teilen. weil so wie es jetzt ist hab ich das
     gefühl es ist mir etwas zu viel pro tag deswegen". Verteilt wird wie bisher: die längste
     Übung zuerst, immer in den Teil mit der wenigsten Zeit (bei Gleichstand der mit weniger
     Übungen, dann der vordere), aber nie in einen Teil, in dem schon ihr Partner (VERWANDT)
     steht, solange es einen ohne gibt. Die Zahl steht HIER drinnen, weil die Prüfer
     satzTeile() allein ausschneiden; die anderen Funktionen lesen sie aus `anzahl`. */
  const ANZAHL = 3;
  const nummern = Array.from({ length: ANZAHL }, (_, i) => i + 1);
  const teil = {}, summe = {};
  for (const k of nummern){ teil[k] = []; summe[k] = 0; }
  for (const m of reihe){
    const pa = partner(m.id);
    const frei = nummern.filter(k => !pa.some(x => teil[k].includes(x)));
    const wo = (frei.length ? frei : nummern).slice()
      .sort((a, b) => (summe[a] - summe[b]) || (teil[a].length - teil[b].length) || (a - b))[0];
    teil[wo].push(m.id); summe[wo] += zeit[m.id];
  }
  for (const k of nummern) teil[k].sort((a, b) => nr(a) - nr(b));
  /* Die ruhenden (oben schon nicht verteilt) — für die Anzeige und die Prüfer. */
  const ruht = UEBUNGEN.filter(m => m.ruht).map(m => m.id);
  if (typeof satzAnfang === 'function' && satzAnfang()){
    const leicht = UEBUNGEN.filter(m => !m.ruht && SATZ_ANFANG_UEBUNGEN.includes(m.id)).map(m => m.id);
    if (leicht.length) return { 1: leicht, anzahl: 1, zeit, quelle, summe: { 1: leicht.reduce((s, id) => s + (zeit[id] || 0), 0) }, ruht };
  }
  return { ...teil, anzahl: ANZAHL, zeit, quelle, summe, ruht };
}
/* ⭐⭐ v618 — DIE TEILE LAUFEN VON SELBST (25.09.2026)
   Elias, wörtlich: „ich stelle mir das so vor das die app automatisch meinen
   ring bzw mein tagesziel einstellt (einfach so das ich innerhalb von 3 tagen
   halt beide teile mache (zwischendurch halt hören)) und das ich den einen
   teil dann halt am tag mache und wenn ich weiter machen will kommt halt
   automatisch der zweite teil. und am anderen tag halt andersherum, dann
   kommt der zweite teil und dann später der erste sollte ich weiter machen
   ganz automatisch. sollte ich mal an einem tag den satzmodus nicht machen
   dann wartet so lange der teil den ich hätte machen müssen bis ich ihn
   machen." Auf die Zusammenfassung (der Ring stellt sich selbst ein, danach
   kommt von selbst der andere Teil, der nächste Satz-Tag geht andersherum,
   ein Teil, der gar nicht oder nur halb geschafft ist, bleibt dran, der
   Wechsel Satz/Hören bleibt): „ja so will ich das".
   · Tagesziel = die Übungen des ANFANGSTEILS, jede einmal (satzTeile()).
   · SETTINGS.satzTeil = { teil: Anfangsteil, erledigt: Tag, an dem er
     geschafft wurde, oder null } — wird mit abgeglichen. Ein Tag NACH
     „erledigt" beginnt mit dem anderen Teil; ohne „erledigt" wartet der
     Teil, beliebig viele Tage.
   · Geschafft = der Tageszähler (satzTag()) erreicht das Ziel. Halb
     geschafft zählt nicht — der Zähler beginnt jeden Tag bei 0.
   · Danach zieht „Gemischt" den anderen Teil (satzTeilAuswahl(), und
     uebungWeiter() baut eine laufende Liste um).
   ⛔ Meine Entscheidung, nicht seine: nach BEIDEN Teilen geht es reihum
     weiter (Anfangsteil, anderer, …) — gesagt hat er nur, dass nach dem
     einen der zweite kommt. */
function satzTeilZustand(){
  const heute = todayStr(0);
  const st = (typeof SETTINGS === 'object' && SETTINGS && SETTINGS.satzTeil) || null;
  let teil = 1, erledigt = null;
  const anzahl = satzTeile().anzahl;
  if (st && Number.isInteger(st.teil) && st.teil >= 1 && st.teil <= anzahl){
    teil = st.teil;
    if ('erledigt' in st) erledigt = (typeof st.erledigt === 'string' && st.erledigt) ? st.erledigt : null;
    else if (st.tag && st.tag !== heute){
      /* Altes Format (v606–v617): { teil, tag } = der Teil des letzten Tages
         mit Sätzen. Ob er geschafft war, sagt der Tageszähler, wenn er noch
         von genau diesem Tag ist — sonst gilt die alte Regel: der nächste
         Satz-Tag nimmt den anderen Teil. */
      let roh = null;
      try { roh = LS.get('vt_satzTag', null); } catch (e) { roh = null; }
      const geschafft = !(roh && roh.tag === st.tag) || Number(roh.gesamt) >= satzTeile()[teil].length;
      erledigt = geschafft ? st.tag : null;
    }
  }
  /* Reihum 1 → 2 → 3 → 1 (seit 09.11.2026 drei Teile). */
  if (erledigt && erledigt < heute){ teil = teil % anzahl + 1; erledigt = null; }
  return { teil, erledigt, heute };
}
/** Der Tag in Teilen: `anfang` = der Teil, mit dem der Tag beginnt (Ring,
 *  „Satz 1/2"), `ziel` = seine Übungszahl, `geschafft`, `jetzt` = der Teil,
 *  den „Gemischt" gerade zieht, `stand` von `groesse` = wie weit darin,
 *  `fertig` = wie viele Teile heute schon geschafft sind. */
function satzTeilStand(){
  const z = satzTeilZustand();
  const teile = satzTeile();
  const n = {};
  for (let k = 1; k <= teile.anzahl; k++) n[k] = Math.max(1, teile[k].length);
  const naechster = k => k % teile.anzahl + 1;
  const a = z.teil, gesamt = satzTag().gesamt;
  const geschafft = gesamt >= n[a] || (!!z.erledigt && z.erledigt >= z.heute);
  let jetzt = a, stand = gesamt, fertig = 0;
  if (geschafft){
    jetzt = naechster(a); stand = Math.max(0, gesamt - n[a]); fertig = 1;
    while (stand >= n[jetzt]){ stand -= n[jetzt]; jetzt = naechster(jetzt); fertig++; }
  }
  return { anfang: a, ziel: n[a], geschafft, jetzt, stand, groesse: n[jetzt], fertig, gesamt, erledigt: z.erledigt, anzahl: teile.anzahl };
}
/** Der Anfangsteil des Tages. Mit `speichern` (nach jeder Satzantwort) wird
 *  der Stand abgelegt — und sobald das Ziel erreicht ist, der Tag als
 *  „erledigt". Gespeichert wird nur, was sich geändert hat. */
function satzTeilHeute(speichern){
  const s = satzTeilStand();
  if (speichern && typeof SETTINGS === 'object' && SETTINGS){
    const erledigt = s.geschafft ? (s.erledigt || todayStr(0)) : null;
    const alt = SETTINGS.satzTeil || null;
    if (!alt || alt.teil !== s.anfang || alt.erledigt !== erledigt || 'tag' in alt){
      SETTINGS.satzTeil = { teil: s.anfang, erledigt };
      if (typeof saveSettings === 'function') saveSettings();
    }
  }
  return s.anfang;
}
/** Das Satz-Tagesziel für HEUTE: die Übungen des Anfangsteils, jede einmal. */
function satzTageszielHeute(){ return satzTeilStand().ziel; }
/** Nur die Übungen des Teils, der gerade dran ist — für „Gemischt". */
/* Die Übungen eines Teils (ohne Angabe: des heutigen) und die, die in jedem Teil dabei sind. */
function satzTeilIds(teil){
  return new Set([...satzTeile()[teil || satzTeilStand().jetzt], ...(typeof satzAnfang === 'function' && satzAnfang() ? [] : UEBUNGEN.filter(m => m.ausserhalbTeile)).map(m => m.id)]);
}

function satzTeilAuswahl(alle){
  const anfang = typeof satzAnfang === 'function' && satzAnfang();
  /* ⭐ Übung 22 (Geschichte, `ausserhalbTeile`) gehört in JEDEN Teil von „Gemischt" —
     Elias, 09.11.2026, auf meine Frage, ob sie draußen bleiben soll: „in gemischt rein".
     Verteilt (satzTeile) wird sie weiter nicht, damit keine andere Übung den Teil wechselt. */
  const nur = satzTeilIds();
  const raus = {};
  for (const [id, l] of Object.entries(alle || {})) if (nur.has(id)) raus[id] = anfang ? satzAnfangWahl(l) : l;
  return raus;
}

/* ⭐⭐ DIE REGEL EINER AUFGABE, DIE KEINE regelId TRAEGT (15.09.2026)

   Elias: „ich habe ja zumindest einmal bei gemischt 13/13 durchgägngen gemacht
   und das bedeutet alle regeln die gemessen werden können wurden bereits
   einmal gemacht. das bedeutet das man das auch auf die regeln beziehen kann
   die nicht zu gemischt gehören sondern wirklich nur die regel ist die ich
   beantortet habe. zb wenn ich in gemischt weiblich richtig gemacht habe dann
   kann bei der isolierten regel weiblich ja auch ein fortschritt sein."

   Er hat recht, und es geht: jede Markierung am Satz traegt ihre `ruleId`.
   Bis heute zaehlte nur „Welche Regel?" mit — 315 von 4682 Aufgaben.

   ⛔ NUR BEI EINDEUTIGKEIT. Die Markierung wird ueber ihren TEXT gefunden
   (`matchText`), und derselbe Text kann im Satz mehrfach stehen. Passen zwei,
   ist nicht entscheidbar, welche Regel geuebt wurde — dann lieber nichts
   zaehlen als die falsche. Gemessen am 15.09.2026: von 4279 Aufgaben sind
   1297 eindeutig zuordenbar, 5 mehrdeutig, der Rest hat an der gefragten
   Stelle gar keine Markierung. [[kandidatenliste_ist_keine_fehlerliste]]

   ⚠️ Das Benennen („Welche Regel?") und das Anwenden (die uebrigen zwoelf)
   sind zwei verschiedene Nachweise. Beide landen hier im selben Zaehler —
   der Balken in der Statistik misst deshalb Bestaendigkeit, nicht Verstehen. */
function uebungRegelVon(a){
  if (!a || !a.zeilen || !a.satz) return null;
  if (typeof SENTENCE_TAGS === 'undefined') return null;
  const tags = SENTENCE_TAGS[a.satz.id] || [];
  if (!tags.length) return null;

  /* Die Regel an EINER Stelle (oder einer Wortfolge von..bis). Eindeutig oder
     gar nicht — zwei passende Markierungen heissen, dass die Aufgabe nicht
     sagt, welche gemeint war. */
  const regelAn = (von, bis) => {
    const stueck = a.zeilen.slice(von, bis + 1)
      .map(z => z.wort || '').join(' ').trim();
    if (!stueck) return null;
    const treffer = tags.filter(t => t.matchText
      && (t.matchText === stueck || stueck.indexOf(t.matchText) >= 0));
    return treffer.length === 1 ? treffer[0].ruleId : null;
  };

  /* ⛔⛔ MEHRFACHAUSWAHL (15.09.2026). Seit der Umstellung auf „mehrere
     antippen" tragen fuenf Modi `ziele:[…]` statt `wortIdx` —
     mubtada-khabar, nat, idafa, jarr-paar und alle-majrur. Die alte Fassung
     stieg bei fehlendem `wortIdx` in der ERSTEN Zeile aus, und damit zahlten
     **852 Aufgaben** auf gar keine Regel mehr ein.

     Gemerkt hat es Elias, nicht ich: „aber du hast jetzt gemacht, dass wenn
     ich bei gemischt die übungen mache das auch die einzelnen übungen von
     ihrer prozent hoch gehen ja? also das das nicht einfach alles nur unter
     gemischt betrachtet wird". Die Frage galt dem gemischten Modus — beim
     Nachmessen fiel diese zweite, groessere Luecke mit auf.

     ⭐ Die Bedingung ist streng: ALLE Ziele muessen auf DIESELBE Regel
     zeigen. Eine Aufgabe „tippe beide مُضَاف إِلَيْه an" ist ein Nachweis fuer
     genau eine Regel, auch wenn sie zwei Stellen hat. Zeigt auch nur ein Ziel
     woanders hin oder nirgendwohin, wird NICHTS gezaehlt — lieber keine Zahl
     als eine erfundene. [[kandidatenliste_ist_keine_fehlerliste]] */
  if (Array.isArray(a.ziele) && a.ziele.length){
    const regeln = a.ziele.map(i => regelAn(i, i));
    if (regeln.some(r => !r)) return null;
    return regeln.every(r => r === regeln[0]) ? regeln[0] : null;
  }

  if (a.wortIdx == null) return null;
  const bis = (a.wortIdxBis != null) ? a.wortIdxBis : a.wortIdx;
  return regelAn(a.wortIdx, bis);
}

/* Die Stelle hinter der letzten Aufgabe desselben Textes in derselben Übung, auch hinter schon eingereihten
   Wiederholungen (Geschichte, siehe uebungAuswerten). */
function uebungTextEnde(liste, idx){
  const a = liste[idx], art = x => x && x.modus && x.modus.id;
  let ende = idx;
  for (let i = idx + 1; i < liste.length; i++) if (liste[i].geschichte === a.geschichte && art(liste[i]) === art(a)) ende = i;
  return ende + 1;
}

/* Auswertung. Ein Aufruf, drei Arten - und die Zaehlung passiert genau hier,
   damit kein Modus sie vergessen kann. */
function uebungAuswerten(richtig){
  UEB.beantwortet = true;
  UEB.zuletztRichtig = richtig;
  /* ⭐⭐ Q8 (08.09.2026): nach einer FALSCHEN Antwort ist „Weiter" zwei
     Sekunden gesperrt, mit sichtbarem Zaehler. Die Loesung steht sofort da —
     gewollt ist nur, dass der Blick sie erreicht.
     ⛔ HIER und nicht in renderUebung(): dort wuerde die Sperre bei jedem
     Neuzeichnen von vorn beginnen, und das Neuzeichnen passiert oefter, als
     man denkt. Begruendung und Zahl bei `Q8_SPERRE_MS` in js/kern.js. */
  UEB.sperreBis = richtig ? 0
    : Date.now() + (typeof Q8_SPERRE_MS === 'number' ? Q8_SPERRE_MS : 2500);
  UEB.gestellt++;
  if (richtig) UEB.richtig++;
  /* ⭐ WAS FALSCH WAR, KOMMT NOCH EINMAL (13.10.2026, Übung 17 „Verb einsetzen").
     Ihm so gezeigt: „Was du falsch hattest, kommt öfter." Eine Übung mit
     `falschNochmal: n` bekommt ihre falsch beantwortete Aufgabe nach n anderen
     Aufgaben derselben Runde noch einmal vorgelegt — höchstens zweimal, sonst
     hinge er an einer Aufgabe fest. Am Ende der Liste kommt sie als letzte.
     ⚠️ Nur in dieser Runde: gespeichert wird nichts. Wechselt „Gemischt"
     danach den Teil (uebungWeiter), fällt eine noch ausstehende Wiederholung
     mit dem Rest der alten Liste weg.
     Die Geschichte (reihenfolge, aF.geschichte) wiederholt am Ende ihres Textes, bevor der nächste beginnt;
     nach drei anderen sprünge man mitten im Text zurück. Elias, 19.12.2026, auf diesen Vorschlag: „Ja, am
     Textende“, dann „mach das bei allen apps“. Bewacht von werkzeuge/pruefe-falsch-textende.mjs. */
  if (!richtig){
    const aF = uebungAktuell(), mF = uebungModusVon(aF);
    const amEnde = !!(aF && mF && mF.reihenfolge && aF.geschichte);
    if (aF && mF && (amEnde || mF.falschNochmal > 0) && (aF.nochmal || 0) < 2){
      const stelle = amEnde ? uebungTextEnde(UEB.liste, UEB.idx) : Math.min(UEB.idx + 1 + mF.falschNochmal, UEB.liste.length);
      UEB.liste.splice(stelle, 0, { ...aF, nochmal: (aF.nochmal || 0) + 1 });
    }
  }
  /* Fortschritt je Regel. Bewusst HIER und nicht in den drei Auswertern
     darueber — derselbe Grund, aus dem UEB.gestellt hier steht: kein Modus
     kann es vergessen. Aufgaben ohne regelId (zwoelf der dreizehn Modi)
     laufen wirkungslos durch, merkeRegel prueft das selbst. */
  if (typeof merkeRegel === 'function'){
    const a = uebungAktuell();
    const rid = (a && a.regelId) ? a.regelId : uebungRegelVon(a);
    if (rid) merkeRegel(rid, richtig);
  }
  /* ⛔ Und der Fortschritt je MODUS (06.09.2026). Bis dahin hinterliessen
     zwoelf der dreizehn Modi — 4367 von 4682 Aufgaben — keinerlei Spur, weil
     nur „Welche Regel?" eine regelId traegt. Elias' Ziel nennt „aufgaben und
     lösungen" ausdruecklich. Ebenfalls HIER und nicht in den Auswertern, aus
     demselben Grund: kein Modus kann es vergessen.

     ⛔⛔ DIE ART DER AUFGABE, NICHT DER GEWAEHLTE MODUS (15.09.2026).

     Hier stand bis heute `UEB.modus`. Im gemischten Modus ist das
     `'gemischt'` — jede Antwort landete unter diesem einen Schluessel, und
     alle dreizehn Uebungsarten blieben auf „nie" stehen, egal wie oft er sie
     gerade beantwortet hatte.

     Elias mit Bild der Statistik: „weil heute hab ich wieder 13 gemischte
     geübt und sehe jetzt das obwohl ich das erste scheinbar nie geübte heute
     tatsächlich geübt habe und sicherlich noch mehr." Er hatte recht: auf
     seinem Bild stehen die ersten vier Uebungsarten auf „nie", obwohl der
     gemischte Durchgang von jeder genau eine stellt.

     `a.modus` traegt die echte Art — uebungenAufbauen() haengt sie an jede
     Aufgabe (`{ ...a, satz, zeilen, modus:m }`), und uebungModusVon() liest
     schon seit dem 06.09. genau daraus.

     ⛔ NICHT zusaetzlich unter 'gemischt' mitzaehlen: renderUebungStand()
     geht allein UEBUNGEN durch, der Eintrag wuerde nie angezeigt — und zwei
     Zaehler fuer dieselbe Antwort sind zwei Wahrheiten.
     [[dieselbe_frage_zwei_antworten]] */
  if (typeof merkeUebung === 'function'){
    const aM = uebungAktuell();
    const art = (aM && aM.modus && aM.modus.id) ? aM.modus.id
              : (UEB && UEB.modus !== UEB_GEMISCHT ? UEB.modus : null);
    if (art) merkeUebung(art, richtig);
    /* v606: die Zeit dieser Aufgabe (einmal je Aufgabe). Der Teil des Tages
       wird seit v618 erst NACH dem Tageszähler unten gemerkt. */
    if (art && UEB.startZeit && typeof merkeUebZeit === 'function') merkeUebZeit(art, typeof aufgabeUhrSekunden === 'function' ? aufgabeUhrSekunden() : (Date.now() - UEB.startZeit) / 1000);
    UEB.startZeit = 0;
  }
  /* ⭐ Und die Trefferquote je TAG (07.09.2026) — die Grundlage für den
     Rauschversuch und für jede spätere Frage „hat das etwas gebracht".
     Ebenfalls HIER, aus demselben Grund wie die zwei Zeilen darüber: kein
     Modus kann es vergessen. Die Begründung steht bei `merkeQuote()`. */
  if (typeof merkeQuote === 'function') merkeQuote(richtig);
  /* ⭐ Der Tageszaehler des Satzmodus. HIER, aus demselben Grund wie
     UEB.gestellt und merkeUebung darueber: kein Modus kann es vergessen.
     ⛔ VOR renderUebung(), damit die Standzeile den neuen Stand zeigt und
     nicht den von vor der Antwort. */
  const satzT = satzTag();
  const satzVorher = satzT.gesamt;
  satzT.gesamt++;
  if (richtig) satzT.richtig++;
  satzTagSpeichern(satzT);
  /* v618: der Teil des Tages — NACH dem Zähler, damit „geschafft" diese
     Antwort schon mitzählt; VOR der Feier, damit der Tag als erledigt
     gespeichert ist, auch wenn die Feier wirft. */
  if (typeof satzTeilHeute === 'function') satzTeilHeute(true);
  /* ⛔ HIER FEHLT KEIN touchStreak() — das ist Absicht und Elias' Entscheidung
     vom 14.09.2026. Die Serie haengt allein an den Karteikarten
     (js/lernen.js, in answer()); ein Tag mit nur Saetzen zaehlt fuer sie
     nicht. Ihm genau so berichtet und angeboten, es zu aendern, seine
     Antwort: „nein ist gut so". Die ausfuehrliche Begruendung steht an der
     Aufrufstelle in js/lernen.js. ⛔ Nicht „nachruesten". */

  renderUebung();
  requestAnimationFrame(() => uebungInsBild('uebRueckmeldung'));
  /* Haken fuer die Feier-Effekte (Nachtplan Punkt 8). Solange es js/feier.js
     nicht gibt, passiert hier nichts - der Aufruf ist bewusst wegoptional. */
  if (typeof feiereUebung === 'function') feiereUebung(richtig, UEB);

  /* ⭐ Das Tagesziel — genau beim UEBERGANG, nicht bei jedem Stand darueber.
     Ohne den Vorher-Vergleich feuerte es bei Aufgabe 14, 15, 16 … erneut; dass
     der Anlass `einmalig` je Tag ist, faengt das zwar ab, aber eine Bedingung,
     die sich auf eine zweite Sperre verlaesst, ist eine Falle fuer den
     naechsten, der die Sperre anfasst. */
  if (satzVorher < satzTageszielHeute() && satzT.gesamt >= satzTageszielHeute()
      && typeof feiere === 'function'){
    feiere('satz-tagesziel', { zahl: satzT.gesamt, richtig: satzT.richtig });
  }
  /* ⭐ Und danach: war das der dritte von drei? Bewusst AUSSERHALB der
     Uebergangsbedingung darueber — der Tag kann auch bei Aufgabe 20 komplett
     werden, wenn Hoeren und Karten erst danach kamen. */
  if (typeof tagKomplettPruefen === 'function') tagKomplettPruefen();
}

/* ⭐⭐ DIE ART GEHOERT ZUR AUFGABE, NICHT NUR ZUM MODUS (14.09.2026)

   Elias mit einem Bildschirmfoto: „hier sind aber beide antworten richtig".
   Der Satz war „مَنْ مِنَ الصِّينِ؟ عَمَّارٌ مِنَ الصِّينِ." — zwei Mal مِنَ,
   beide حَرْف جَرّ, und die Aufgabe liess nur eines gelten.

   ⛔ Gemessen am selben Tag ueber alle 862 Tipp-Aufgaben: **179 waren
   mehrdeutig** — 107 in mubtada-khabar, 56 in nat, 13 in jarr-paar, 3 in
   idafa. Nur `alle-majrur` war sauber, und zwar weil es von vornherein nach
   ALLEN fragt. Genau dieses Muster bekommen die anderen jetzt auch.

   Elias' eigener Vorschlag dazu: „vielleicht kann man auch sagen das es
   mehrere gibt und das man mehrere antippen soll."

   Deshalb entscheidet ab jetzt die AUFGABE ueber ihre Art: ein Treffer bleibt
   `tippen` (ein Antippen, sofortige Rueckmeldung), mehrere werden `mehrfach`
   (alle antippen, dann „Pruefen"). Der Modus gibt nur noch die Vorgabe.
   [[kandidatenliste_ist_keine_fehlerliste]] */
function uebungArtVon(a){
  if (a && a.art) return a.art;
  const m = uebungModusVon(a);
  return m ? m.art : null;
}

function uebungWortTipp(i){
  const a = uebungAktuell();
  if (!a || UEB.beantwortet) return;
  const m = uebungModusVon(a);
  if (!m) return;
  /* ⭐⭐ BEIM ÜBERSETZEN ZEIGT EIN TIPP AUFS WORT SEINE BEDEUTUNG (25.09.2026).
     Elias, mit Bild von Übung 15 (Übersetzen, seit v612 Nr. 16): „beim überstetzten möchte ich, dass wenn ich
     auf das arabische wort tippe das ein kleines fenster mit der richtigen
     übersetzung steht weil manchmal weiß ich halt nicht was das wort bedeutet
     und dann kann ich es natürlich nciht übersetzten. diese übersetzung soll
     nur auftauchen wenn ich das wort anklicke".
     ⛔ Hier stand bis dahin ein `return` mit MEINER Begründung („ein Tipp aufs
     Wort verrät die Vokabel — die halbe Lösung"). Sein Wort schlägt sie. Das
     Fenster: uebWortFensterZeigen() unten; zweiter Tipp aufs selbe Wort macht
     es zu, die Tastatur bleibt offen (mousedown am Satz). */
  if (uebungArtVon(a) === 'schreiben'){ uebWortFensterZeigen(i); return; }
  /* Satzbau: ein Tipp auf ein Wort in SEINEM Satz legt es zurück in den Vorrat
     (i ist dort die Nummer des Bausteins, siehe uebungBauSatzHtml). */
  if (uebungArtVon(a) === 'bauen'){
    if (UEB.gewaehlt.delete(i)) renderUebung();
    return;
  }
  if (uebungArtVon(a) === 'mehrfach'){
    if (UEB.gewaehlt.has(i)) UEB.gewaehlt.delete(i); else UEB.gewaehlt.add(i);
    renderUebung();
    return;
  }
  if (uebungArtVon(a) !== 'tippen') return;
  UEB.gewaehlt = new Set([i]);
  uebungAuswerten(a.ziele.includes(i));
}

function uebungMehrfachPruefen(){
  const a = uebungAktuell();
  if (!a || UEB.beantwortet) return;
  /* „Prüfen" bedient seit dem 22.09.2026 zwei Arten. Die Weiche steht HIER und
     nicht im Knopf: der Knopf hat einen Handler, und zwei Handler auf einem
     Knopf sind zwei Wahrheiten darüber, was er tut. */
  if (uebungArtVon(a) === 'schreiben'){ uebungSchreibenPruefen(); return; }
  if (uebungArtVon(a) === 'bauen'){ uebungBauPruefen(); return; }
  /* Nichts angetippt ist keine falsche Antwort, sondern gar keine, wie beim Übersetzen und beim
     Satzbau. Elias am 18.12.2026 auf die Frage, ob leeres „Prüfen“ überall nicht zählen soll:
     „ja, mach das in allen apps so“. */
  if (!UEB.gewaehlt.size){
    if (typeof toast === 'function') toast('Tipp erst ein Wort an.');
    return;
  }
  const soll = new Set(a.ziele);
  const richtig = soll.size === UEB.gewaehlt.size && [...soll].every(i=>UEB.gewaehlt.has(i));
  uebungAuswerten(richtig);
}

/* ⭐⭐ Die Übersetzungsübung — Elias' Auftrag vom 22.09.2026, 21:15:
   „wenn ich falsch mache muss erkannt werden was falsch ist und warum und mir
   das dann zeigen" · „und die richtige deutsche überstzung und halt warum"

   Die Prüfung selbst steht in js/uebersetzen.js. Hier wird nur eingesammelt,
   was sie liefert, und an die Stellen gehängt, die renderUebung() ohnehin
   zeichnet: `aufloesung` trägt den Text, `warum` die Regelkarte.

   ⛔ Fehlt die Datei (Ladefehler, alter Offline-Vorrat), wird NICHT stumm
   ausgewertet. Eine Übung, die jede Antwort als falsch zählt, weil ihre
   Prüfung fehlt, ist schlimmer als eine, die sich abmeldet.
   [[ausfall_ist_unsichtbar_gebaut]] */
function uebungSchreibenPruefen(){
  const a = uebungAktuell();
  if (!a || UEB.beantwortet) return;
  const feld = document.getElementById('uebEingabe');
  const text = feld ? String(feld.value || '') : '';

  if (typeof uebersetzungPruefen !== 'function'){
    if (typeof toast === 'function') toast('Die Übersetzungsprüfung ist nicht geladen — App einmal schließen und neu öffnen.');
    return;
  }
  const erg = uebersetzungPruefen(a.satz, a.zeilen, text);
  /* Ein leeres Feld ist keine falsche Antwort, sondern gar keine. Sie zu werten
     hieße, ihm einen Fehler in die Statistik zu schreiben, den er nie gemacht
     hat. */
  if (erg.leer){
    if (typeof toast === 'function') toast(erg.text);
    return;
  }
  a.aufloesung = (typeof uebersetzungRueckmeldung === 'function')
    ? uebersetzungRueckmeldung(erg) : '';
  /* „Warum? → Regel" greift `a.warum` ab (uebungWarum). Kein Befund mit
     nennbarer Regel: dann bleibt der Knopf weg, statt irgendeine Karte zu
     zeigen. */
  a.warum = (typeof uebersetzungRegel === 'function') ? uebersetzungRegel(erg) : null;
  UEB.eingabeLeeren = false;
  uebungAuswerten(!!erg.richtig);
}

function uebungWahl(wert){
  const a = uebungAktuell();
  if (!a || UEB.beantwortet || !a.optionen) return;
  UEB.gewaehlt = new Set([wert]);
  uebungAuswerten(String(wert) === String(a.loesung));
}

function uebungWeiter(){
  /* ⭐ v618: „Gemischt" geht von selbst in den anderen Teil, sobald der Teil
     geschafft ist — Elias: „wenn ich weiter machen will kommt halt
     automatisch der zweite teil". Die Liste wurde beim Start für EINEN Teil
     gebaut; ab hier kommt der Rest aus dem Teil, der jetzt dran ist. */
  if (UEB.modus === UEB_GEMISCHT && UEB.teil && typeof satzTeilStand === 'function'){
    const jetzt = satzTeilStand().jetzt;
    if (jetzt !== UEB.teil){
      const neu = uebungGemischteListe(satzTeilAuswahl(uebungenAufbauen()));
      if (neu.length){ UEB.liste = UEB.liste.slice(0, UEB.idx + 1).concat(neu); UEB.teil = jetzt; }
    }
  }
  if (UEB.idx + 1 >= UEB.liste.length && UEB.vorlaeufig){
    const alle = uebungenAufbauen();
    if (UEB.vorlaeufig) uebungErgaenzen(alle);
  }
  if (UEB.idx + 1 >= UEB.liste.length){
    const stand = `Durch! ${UEB.richtig} von ${UEB.gestellt} richtig.`;
    UEB.modus = null;
    uebungAnsicht(false);
    renderUebungsLeiste();
    renderSentence();
    toast(stand);
    if (typeof geheZurueck === 'function') geheZurueck();   // nicht in die alte Satzansicht (uebungAnsicht)
    return;
  }
  UEB.idx++;
  UEB.gewaehlt = new Set();
  UEB.beantwortet = false;
  /* ⛔ Das Eingabefeld der Übersetzungsübung leeren — aber über eine Marke und
     nicht hier direkt: renderUebung() entscheidet ohnehin, ob es überhaupt
     sichtbar ist, und zwei Stellen, die dasselbe Feld setzen, laufen früher
     oder später auseinander. Ohne das Leeren stünde die Übersetzung des
     vorigen Satzes in der nächsten Aufgabe. */
  UEB.eingabeLeeren = true;
  renderUebung();
  requestAnimationFrame(() => uebungInsBild('uebFrage'));
}

/* Rollt das Element zwischen die Kopfleiste und die festen Knöpfe, aber nur,
   wenn es dort nicht schon ganz steht. Ohne das lag die Rückmeldung samt Regel
   nach einer falschen Antwort oft unter „Weiter": wer nicht rollte, sah weder
   Lösung noch Regel. Ebenso die neue Frage nach „Weiter". Ist das Element
   höher als der Platz, zählt sein Anfang. Aus Talib übernommen (18.12.2026),
   bewacht von werkzeuge/pruefe-satzmodus-knoepfe.mjs. */
function uebungInsBild(id){
  const el = document.getElementById(id), kasten = document.getElementById('main');   /* #main rollt, nicht das Fenster */
  const fuss = document.querySelector('.ueb-fuss'), kopf = document.querySelector('header.topbar');
  if (!el || !kasten || !fuss || el.classList.contains('hidden')) return;
  const r = el.getBoundingClientRect();
  const oben = (kopf ? Math.max(0, kopf.getBoundingClientRect().bottom) : 0) + 8, unten = fuss.getBoundingClientRect().top - 4;
  let weg = 0;
  if (r.top < oben) weg = r.top - oben;
  else if (r.bottom > unten) weg = Math.min(r.bottom - unten, r.top - oben);
  if (!weg) return;
  kasten.scrollBy({ top: weg, behavior: REDUCED_MOTION ? 'instant' : 'smooth' });
}

/* ---------- Verdrahtung ---------- */
document.getElementById('uebWaehler').addEventListener('click', ()=>{
  blattUmschalten('uebWaehler', 'uebBlatt');
});
document.getElementById('uebBlatt').addEventListener('click', (e)=>{
  const knopf = e.target.closest('[data-uebmodus]');
  if (!knopf) return;
  const id = knopf.dataset.uebmodus;
  /* Dieselbe Übung noch einmal gewählt: sie läuft weiter. Früher beendete das die Übung und zeigte die alte Satzansicht. */
  if (UEB.modus !== id) uebungStarten(id);
  /* Zu — sonst steht das Blatt ueber der Aufgabe, die es gerade gestartet hat. */
  blattUmschalten('uebWaehler', 'uebBlatt', false);
});
document.getElementById('uebSatz').addEventListener('click', (e)=>{
  const span = e.target.closest('[data-uebidx]');
  if (span) uebungWortTipp(Number(span.dataset.uebidx));
});
/* Der Vorrat des Satzbaus (Übung 18). ⚠️ Mit Abfrage: eine index.html aus einem
   älteren Vorrat hat das Element nicht, und ein Wurf hier nähme die ganze
   Verdrahtung darunter mit. */
{
  const bankEl = document.getElementById('uebBank');
  if (bankEl) bankEl.addEventListener('click', (e)=>{
    const stein = e.target.closest('[data-baustein]');
    if (stein) uebungBaustein(Number(stein.dataset.baustein));
  });
}
/* Beim Übersetzen bleibt das Eingabefeld im Fokus, wenn er ein Wort antippt —
   sonst klappte die Tastatur bei jedem Nachschlagen zu. */
document.getElementById('uebSatz').addEventListener('mousedown', (e)=>{
  const a = uebungAktuell();
  if (a && uebungArtVon(a) === 'schreiben' && e.target.closest('[data-uebidx]')) e.preventDefault();
});

/* ---------- Das kleine Fenster mit der Wortbedeutung („Übersetzen") ----------
   Steht direkt unter dem angetippten Wort, nicht unten als Meldung: dort
   läge es hinter der Handytastatur. Zu geht es beim zweiten Tipp aufs selbe
   Wort, bei einem Tipp daneben und mit jeder neuen Aufgabe (renderUebung). */
let UEB_WORT_FENSTER = null;   // { a, i } — offen für dieses Wort dieser Aufgabe
function uebWortFensterZu(){
  UEB_WORT_FENSTER = null;
  const el = document.getElementById('uebWortFenster');
  if (el) el.classList.add('hidden');
}
function uebWortFensterZeigen(i){
  const a = uebungAktuell();
  if (!a) return;
  if (UEB_WORT_FENSTER && UEB_WORT_FENSTER.a === a && UEB_WORT_FENSTER.i === i){ uebWortFensterZu(); return; }
  const span = document.querySelector(`#uebSatz [data-uebidx="${i}"]`);
  if (!span) return;
  let el = document.getElementById('uebWortFenster');
  if (!el){
    el = document.createElement('div');
    el.id = 'uebWortFenster';
    el.className = 'ueb-wort-fenster hidden';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  const stueck = span.textContent;
  const t = uebersetzungFuer(stueck);
  /* Auch das Nicht-Finden wird gesagt (wie zeigeUebersetzung). */
  el.innerHTML = arabischHervor(t || `${stueck} — dazu gibt es keine Karte.`);
  el.classList.remove('hidden');
  const r = span.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const links = Math.min(Math.max(8, r.left + r.width / 2 - b.width / 2), window.innerWidth - b.width - 8);
  el.style.left = `${Math.round(links)}px`;
  el.style.top = `${Math.round(r.bottom + 8)}px`;
  UEB_WORT_FENSTER = { a, i };
}
document.addEventListener('click', (e)=>{
  if (!UEB_WORT_FENSTER) return;
  if (e.target.closest('#uebWortFenster') || e.target.closest('#uebSatz [data-uebidx]')) return;
  uebWortFensterZu();
});
document.getElementById('uebWahl').addEventListener('click', (e)=>{
  /* ⛔ ZUERST das arabische Wort — aber NUR, wenn schon beantwortet ist.
     Vorher gehoert der Knopf der Antwortwahl; ein Tipp aufs Wort waere sonst
     zugleich eine Antwort, und Elias haette sich beim Nachschlagen die Frage
     verdorben. Er hat es selbst so eingegrenzt: „wenn ich auf die arabischen
     wörter BEI DER LÖSUNG ODER ERKLÄRUNG klicke". */
  const wort = e.target.closest('.ar-wort');
  if (wort && UEB.beantwortet){ zeigeUebersetzung(wort.textContent); return; }
  const knopf = e.target.closest('[data-uebwahl]');
  if (knopf) uebungWahl(knopf.dataset.uebwahl);
});

/* In der Aufloesung gibt es keine Antwortwahl — dort gilt der Tipp immer. */
document.getElementById('uebRueckmeldung').addEventListener('click', (e)=>{
  /* „Warum? → Regel" zuerst: der Knopf trägt selbst arabische Stücke, und ein
     Tipp darauf soll die Karte öffnen, nicht die Übersetzung eines Wortes. Die
     Karte öffnet der Handler in js/regeln.js. */
  if (e.target.closest('.ueb-warum')) return;
  const wort = e.target.closest('.ar-wort');
  if (wort) zeigeUebersetzung(wort.textContent);
});

function zeigeUebersetzung(stueck){
  const t = uebersetzungFuer(stueck);
  /* ⭐ Auch das NICHT-Finden wird gesagt. Ein Tipp, der wortlos nichts tut,
     sieht aus wie ein kaputter Knopf — und Elias haette keinen Anhalt, ob das
     Wort fehlt oder die Funktion. [[ausfall_ist_unsichtbar_gebaut]] */
  if (typeof toast === 'function') toast(t || `${stueck} — dazu gibt es keine Karte.`);
}
/* Welche deutschen Wörter zum verdeckten Wort gehören: seine Bedeutung aus den
   Vokabeln und Regelkarten (uebersetzungFuer), verglichen über den Wortanfang
   — „Student" trifft „Studentin", „dieser" trifft „diesem". */
function uebDeKlarAusWort(a){
  const t = a && a.zeilen && a.zeilen[a.wortIdx];
  const txt = t ? uebersetzungFuer(t.rein || t.wort) : null;
  if (!txt) return null;
  const klein = s => String(s).toLowerCase().replace(/[^a-zäöüß]/g, '');
  const woerter = (txt.split(' — ').slice(1).join(' ').toLowerCase().match(/[a-zäöüß]{2,}/g) || [])
    .filter(x => !['m', 'f', 'pl', 'sg', 'singular', 'plural', 'frage', 'vorn'].includes(x));
  if (!woerter.length) return null;
  const gleich = (p, q) => { let n = 0; while (n < p.length && n < q.length && p[n] === q[n]) n++; return n; };
  return { test: w => { const k = klein(w); return k.length > 1 && woerter.some(x => k === x || gleich(k, x) >= 4); } };
}
/* Die Übersetzung unter dem Satz: Tipp zeigt, zweiter Tipp verwischt wieder. */
document.getElementById('uebDe').addEventListener('click', ()=>{
  const a = uebungAktuell();
  if (!a) return;
  UEB_DE_OFFEN = (UEB_DE_OFFEN === a) ? null : a;
  if (typeof deVerschwommenSetzen === 'function') deVerschwommenSetzen(document.getElementById('uebDe'), UEB_DE_OFFEN === a);
});
document.getElementById('btnUebPruefen').addEventListener('click', uebungMehrfachPruefen);
document.getElementById('btnUebWeiter').addEventListener('click', uebungWeiter);
document.getElementById('btnUebBeenden').addEventListener('click', uebungBeendenUndZurueck);

if (typeof module !== 'undefined' && module.exports){
  module.exports = { UEBUNGEN, uebungOhneEndung, uebungKandidaten, uebungWortart };
}
