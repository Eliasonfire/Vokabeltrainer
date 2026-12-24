/* einstellungen.js -- Einstellungen
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum. */
/* ===================== SETTINGS ===================== */
function renderSettings(){
  /* „Pluralformen anzeigen" und „Nur weit entfernte Mehrzahl" gibt es seit 14.10.2026 nicht mehr.
     Elias: „plural soll nciht hinter schaltern versteckt sein". „Mehrzahl mit eintippen" ist seit
     20.10.2026 wieder da, mit neuem Schlüssel und AUS (der Klick weiter unten). */
  /* „Plural als eigene Karten" ist seit 19.10.2026 ebenfalls weg — alle Mehrzahlen sind eigene Karten. */
  document.getElementById('toggleVerbFormen').classList.toggle('on', !!SETTINGS.showVerbFormen);
  const gvKnopf = document.getElementById('toggleGegenwartVergangenheit');
  if (gvKnopf) gvKnopf.classList.toggle('on', SETTINGS.gegenwartMitVergangenheit === true);
  document.getElementById('toggleQuran').classList.toggle('on', !!SETTINGS.showQuran);
  if (typeof zeigeTagesDeckel === 'function') zeigeTagesDeckel();
  if (typeof zeigeHoerZiel === 'function') zeigeHoerZiel();
  if (typeof zeigeSatzZielAutomatisch === 'function') zeigeSatzZielAutomatisch();
  document.getElementById('directionSelect').value = SETTINGS.direction || 'ar-de';
  zeigeRegelKarteWahl();
  zeigeRichtungHinweis();
  document.getElementById('toggleTippen').classList.toggle('on', !!SETTINGS.tippenAbBox4);
  /* An ist er nur nach SEINEM Klick (=== true): ein fehlender Eintrag heißt aus. */
  { const t = document.getElementById('toggleMehrzahlEintippen'); if (t) t.classList.toggle('on', SETTINGS.mehrzahlEintippen === true); }
  { const t = document.getElementById('toggleVerbKurzzeilen'); if (t) t.classList.toggle('on', !!SETTINGS.verbKurzzeilen); }
  /* Wurzelmodus. Die Ausrichtung ist standardmaessig AN, deshalb wird auf
     `!== false` geprueft und nicht auf Wahrheit - ein fehlender Eintrag ist
     hier "an", nicht "aus". */
  { const g = document.getElementById('schriftSelect'); if (g) g.value = SCHRIFT_STUFEN[SETTINGS.schriftGroesse] ? SETTINGS.schriftGroesse : 'normal'; }
  document.getElementById('wurzelFarbeSelect').value = SETTINGS.wurzelFarbe || 'normal';
  document.getElementById('wurzelNiveauSelect').value = SETTINGS.wurzelNiveau || 'stand';
  document.getElementById('toggleWurzelAusrichten')
    .classList.toggle('on', SETTINGS.wurzelAusrichten !== false);
  zeichneFarbwahl();
  if (typeof zeichneFlaechenwahl === 'function') zeichneFlaechenwahl();
  zeichneKenneSchonListe();
  zeichneEinzelnFreiListe();
  loadVoices();
  zeigeArabischTest();
  zaehleEinstGruppen();
}

/* Die Zahl im Kopf einer Gruppe: so viele Zeilen stehen darin (24.11.2026, aus Talib cf488a8). Gezählt, nicht
   fest im Markup: in Talib stimmte sie am 23.11.2026 in vier von neun Gruppen nicht mehr. Elias zur Liste der
   Unterschiede (Einstellungs-Gruppenköpfe mit Symbol und Zahl): „übernimm das in beiden apps“. Eine Zeile, die
   ausgeblendet ist, zählt nicht. Gezählt wird am Attribut und an der Klasse, nicht an der Anzeige: eine
   zugeklappte Gruppe behält ihre Zahl. */
function zaehleEinstGruppen(){
  document.querySelectorAll('.einst-gruppe').forEach(knopf => {
    const inhalt = document.getElementById(knopf.getAttribute('aria-controls'));
    const zahl = knopf.querySelector('.einst-gruppe-zahl');
    if (!inhalt || !zahl) return;
    const n = Array.from(inhalt.children).filter(z =>
      z.classList.contains('setting-row') && !z.hidden && !z.classList.contains('hidden')).length;
    zahl.textContent = String(n);
  });
}

/* ---------- „Arabisch testen" (v575, 23.09.2026) ----------

   Warum es den Knopf gibt, steht bei ARABISCH_OHNE_LISTE in
   js/sprachausgabe.js: auf seinen beiden Geräten ist Arabisch installiert,
   Chrome meldet es der App nur nicht. Elias: „ich habe hier die stimme
   ausgewählt aber beim hörmodus bekomme ich immer noch die fehlermeldung".

   ⭐ Die Frage „Klang das arabisch?" erscheint NUR, wenn ohne gemeldete Stimme
   gesprochen wurde — nur dann entscheidet seine Antwort etwas. Mit einer
   gemeldeten Stimme spricht die App ohnehin wie immer. */
function zeigeArabischTest(){
  const stand = document.getElementById('arabischTestStand');
  if (!stand) return;
  const n = (typeof arabischeStimmen === 'function') ? arabischeStimmen().length : 0;
  const antwort = LS.get(ARABISCH_OHNE_LISTE, null);
  if (n) stand.textContent = `Dieses Gerät meldet ${n} arabische ${n === 1 ? 'Stimme' : 'Stimmen'} — der Test spricht mit der gewählten.`;
  else if (antwort && antwort.ja === true) stand.textContent = 'Bestätigt: Die App spricht auf diesem Gerät arabisch, obwohl der Browser keine Stimme meldet. Klingt es doch falsch, noch einmal testen und „Nein" tippen.';
  else stand.textContent = 'Der Browser meldet keine arabische Stimme. Ist Arabisch trotzdem installiert, spricht der Test einen Satz — danach fragt die App, ob er arabisch klang.';
}

document.getElementById('btnArabischTesten').addEventListener('click', ()=>{
  /* Eine noch stehende Meldung (etwa der Weg hierher, bis zu 12 s) läge sonst
     über der Frage „Klang das arabisch?" — im Nachbau so gesehen. */
  const alt = document.getElementById('toast');
  if (alt) alt.classList.remove('show');
  const weg = arabischProbeSprechen();
  document.getElementById('arabischTestFrage').classList.toggle('hidden', weg !== 'ohne');
  zeigeArabischTest();
});
document.getElementById('btnArabischJa').addEventListener('click', ()=>{
  arabischOhneListeMerken(true);
  document.getElementById('arabischTestFrage').classList.add('hidden');
  loadVoices();
  zeigeArabischTest();
  toast('Gespeichert: Auf diesem Gerät spricht die App jetzt arabisch.');
});
document.getElementById('btnArabischNein').addEventListener('click', ()=>{
  arabischOhneListeMerken(false);
  document.getElementById('arabischTestFrage').classList.add('hidden');
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  loadVoices();
  zeigeArabischTest();
  toast(stimmeFehltText(true));
});

/* ---------- Der Rückweg aus „Kenne ich schon" (17.08.2026) ----------

   Ohne diese Liste wäre der Knopf eine Einbahnstraße: ein Fehlgriff, und das
   Wort wäre für immer weg - und nirgends stünde, welches. (Der Knopf steht
   seit dem 18.08.2026 im Hörmodus, vorher auf der Lernkarte. Hier ändert das
   nichts: die Liste ist der Rückweg für beide Fälle.)
   Genau daran ist die Idee beim Aufschreiben der Anleitung gescheitert („dann
   holst du es dir zurück, indem du …" - es gab kein Indem).

   ⛔ Bis zum 07.09.2026 stand hier, die Liste stehe „bewusst offen da und nicht
   hinter einem Aufklapper: sie ist normalerweise leer und stört dann nicht".
   Die Begründung war richtig — für DIESE Liste. Sie galt aber ungeprüft auch
   für die zweite darunter, und die ist nicht leer: 28 Einträge auf Elias' Bild.
   Beide liegen jetzt hinter `pflegeListenSchalter`, und der Schalter erscheint
   nur, wenn es etwas zu zeigen gibt — der leere Fall bleibt also so ruhig wie
   vorher. [[regel_gilt_nur_mit_begruendung]] */
/* ⭐ Die Wörter, die er einzeln freigeschaltet hat, obwohl ihr Kapitel noch zu
   ist (20.08.2026). Ohne diese Liste ist der Knopf in der Wortkarte eine
   Einbahnstraße: zurücknehmen ginge nur dort, wo man das Wort erst wieder
   suchen muss. Genau dieselbe Überlegung wie eine Liste weiter oben. */
/* ---------- Die beiden Listen hinter einen Aufklapper (07.09.2026) ----------

   Elias mit Bild der Einstellungen, auf dem 28 freigeschaltete Wörter
   untereinander standen: „ich möchte das diese auflistung der wörter in einem
   punkt gepackt werden und beim aufklappen dann eine liste ergeben, damit die
   einstellungen nicht zur hälfte von dieser riesen liste eingenommen werden."

   ⛔ Damit ist die Begründung über `zeichneKenneSchonListe` überholt, die Liste
   stehe „bewusst offen da": sie galt für den Fall, dass die Liste normalerweise
   leer ist. Bei den einzeln freigeschalteten Wörtern trifft das nicht zu — dort
   sind es 28. Der Kommentar dort ist entsprechend geändert; eine Begründung,
   die nicht mehr trägt, aber stehen bleibt, ist die nächste falsche Fährte.
   [[widerspruch_liegt_in_der_beschriftung]]

   ⭐ EIN Bauteil für beide Listen. Zwei getrennte Fassungen wären zwei Stellen
   für dieselbe Entscheidung. [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
function pflegeListenSchalter(knopfId, listenId, anzahl){
  const knopf = document.getElementById(knopfId);
  const liste = document.getElementById(listenId);
  if (!knopf || !liste) return;
  knopf.dataset.n = String(anzahl);
  knopf.classList.toggle('da', anzahl > 0);
  /* ⛔ Eine leer gewordene Liste muss auch ZUgehen. Sonst bliebe der Schalter
     auf „offen" stehen, verschwände (weil `.da` fällt), und beim nächsten Wort
     käme die Liste ohne Zutun aufgeklappt zurück — genau das Bild, das er
     nicht mehr sehen will. */
  if (!anzahl){
    liste.classList.add('hidden');
    knopf.setAttribute('aria-expanded', 'false');
  }
  beschrifteListenSchalter(knopf);
}

function beschrifteListenSchalter(knopf){
  const txt = knopf.querySelector('.txt');
  if (!txt) return;
  const offen = knopf.getAttribute('aria-expanded') === 'true';
  const n = Number(knopf.dataset.n || 0);
  /* Die Zahl gehört in den Schalter, nicht nur in den Stand darüber:
     zugeklappt ist sie sonst die einzige Auskunft, die fehlt. */
  txt.textContent = (offen ? 'Liste ausblenden' : 'Liste zeigen') + ' (' + n + ')';
}

function schalteListeUm(knopfId, listenId){
  const knopf = document.getElementById(knopfId);
  const liste = document.getElementById(listenId);
  if (!knopf || !liste) return;
  const zu = liste.classList.toggle('hidden');
  knopf.setAttribute('aria-expanded', String(!zu));
  beschrifteListenSchalter(knopf);
}

function zeichneEinzelnFreiListe(){
  const kasten = document.getElementById('einzelnFreiListe');
  const stand  = document.getElementById('einzelnFreiStand');
  const alle   = document.getElementById('btnEinzelnFreiAlle');
  if (!kasten || !stand) return;
  const woerter = (typeof einzelnFreigeschaltete === 'function') ? einzelnFreigeschaltete() : [];

  /* ⚠️ Der Text hiess bis zum 07.09.2026 „… laufen mit, obwohl das Kapitel
     noch zu ist“ — und das stimmt seit demselben Tag nicht mehr uneingeschränkt:
     passtZurAuswahl() behandelt diese Wörter jetzt wie eigene Vokabeln, sie
     laufen also nur mit, solange kein Kapitel eingeengt ist oder „Eigene“
     angehakt ist. Ein Stand, der mehr verspricht als er hält, ist schlimmer
     als keiner. [[widerspruch_liegt_in_der_beschriftung]] */
  stand.textContent = woerter.length
    ? `${woerter.length} ${woerter.length===1?'Wort ist':'Wörter sind'} freigeschaltet, obwohl das Kapitel noch zu ist — sie laufen wie deine eigenen Vokabeln mit`
    : 'Noch keins freigeschaltet';
  if (alle) alle.disabled = !woerter.length;

  const eintrag = (w, knopf, marke) =>
    `<div class="kenne-schon-eintrag">
       <div class="kenne-schon-wort">
         <span class="ar" lang="ar" dir="rtl">${escapeHtml(w.sg || w.ar)}</span>
         <span class="de">${escapeHtml(w.de)} · ${escapeHtml(kapitelBeschriftung(w))}</span>
       </div>
       <button class="kenne-schon-zurueck" ${marke}="${escapeHtml(String(w.id))}">${knopf}</button>
     </div>`;

  /* ⛔⛔ DER RUECKWEG (07.09.2026). Elias: „ich habe testweise mal aladhi zu
     gemacht und es ist verschwunden … warum man die dann nicht wieder aufmachen
     kann“

     Ueber dieser Funktion steht seit dem 20.08.2026, die Liste sei der
     Rueckweg, damit der Knopf in der Wortkarte keine Einbahnstrasse ist. Sie
     war dann selbst eine: „Wieder zumachen“ nahm das Wort aus genau der Liste,
     in der es danach haette stehen muessen.
     [[bedingung_wird_durch_die_handlung_ungueltig]]

     Die zugemachten stehen bewusst UNTEN und abgesetzt: sie sind der
     Ausnahmefall, und wer sie nicht braucht, soll sie nicht zuerst lesen. */
  const zu = (typeof einzelnZugemachte === 'function') ? einzelnZugemachte() : [];
  kasten.innerHTML =
    woerter.map(w => eintrag(w, 'Wieder zumachen', 'data-einzelnzurueck')).join('')
    + (zu.length
        ? `<div class="einzeln-zu-titel">Wieder zugemacht — ${zu.length === 1 ? 'läuft' : 'laufen'} nicht mehr mit</div>`
          + zu.map(w => eintrag(w, 'Wieder aufmachen', 'data-einzelnauf')).join('')
        : '');

  /* Die Kopierzeile erscheint nur, wenn es etwas zu kopieren gibt — und das
     ist seit dem 20.08.2026 MEHR als die freigeschalteten Wörter: auch seine
     eigenen Korrekturen an Vokabeln stehen nur im localStorage. */
  const zeile = document.getElementById('einzelnFreiExportZeile');
  if (zeile) zeile.hidden = !(woerter.length || aenderungsZahl());

  /* ⚠️ Der Schalter zählt BEIDE Gruppen — die freigeschalteten und die wieder
     zugemachten. Zählte er nur `woerter`, verschwände er, sobald Elias das
     letzte Wort zumacht, und mit ihm der einzige Weg zurück: die zugemachten
     stehen in derselben Liste. Genau die Einbahnstraße, die am 07.09.2026
     behoben wurde. [[bedingung_wird_durch_die_handlung_ungueltig]] */
  pflegeListenSchalter('btnEinzelnFreiListe', 'einzelnFreiListe', woerter.length + zu.length);
}

/* Wie viele Vokabeln hat Elias selbst korrigiert? Die Zahl steht in der
   Beschriftung, damit er sieht, dass da etwas ist. */
/* ⚠️ Die 0 im catch bleibt — als Beschriftungswert ist sie richtig, wenn nichts
   zu zeigen ist. Gemeldet wird sie trotzdem: sonst sähe „keine Korrekturen"
   genauso aus wie „die Korrekturen sind nicht lesbar", und auf der
   Diagnosekarte steht die Zahl als Messwert. [[vorgabewert_sieht_aus_wie_befund]] */
function aenderungsZahl(){
  /* Ohne die Vermerke „zurückgesetzt" (seit 24.09.2026, verwirfWortAenderung()
     in js/kern.js) — die tragen kein Feld und sind keine Korrektur. */
  try { return Object.keys(WORT_AENDERUNGEN || {}).filter(hatWortAenderung).length; }
  catch (e) { stillerFehler('einstellungen.aenderungsZahl', e); return 0; }
}

/* ---------- Die Liste für die Wartung herausgeben (20.08.2026) ----------

   ⛔ Ohne diesen Weg ist `vt_einzeln_frei` eine Sackgasse: die Wörter laufen im
   Lernstoff mit, aber kein Werkzeug außerhalb des Browsers weiß von ihnen. Die
   Wartung mittwochs und sonntags gibt deshalb genau diesen Wörtern KEIN volles
   Programm — sie sieht sie nicht. [[daten_ohne_zugang]]

   Das Format ist bewusst schlicht und für Menschen lesbar: eine Zeile je Wort
   mit Id, Wort und Buch. Ein JSON wäre für ein Werkzeug bequemer, aber Elias
   fügt das in einen Chat ein und soll dabei sehen, was er weitergibt. */
function einzelnFreiAlsText(){
  const woerter = (typeof einzelnFreigeschaltete === 'function') ? einzelnFreigeschaltete() : [];
  if (!woerter.length) return '';
  const zeilen = woerter.map(w =>
    `${w.id}\t${w.ar}\t${w.de}\t${w.book || '?'} Kap. ${w.chapter}`);
  return `Einzeln freigeschaltete Wörter (${woerter.length}), Stand `
    + new Date().toLocaleDateString('de-DE') + '\n'
    + 'Id\tArabisch\tDeutsch\tHerkunft\n' + zeilen.join('\n');
}

/* ---------- Seine eigenen Korrekturen (20.08.2026) ----------

   ⛔⛔ DIESELBE SACKGASSE, ein zweites Mal. `vt_wortAenderungen` nimmt auf, was
   Elias im Bearbeitungsformular ändert: Schreibung, Übersetzung, Plural,
   Wurzel, Beispielsatz — und seit heute die Wortart. Alles davon liegt in
   seinem localStorage und in keiner Datei.

   Die Folge ist derselbe Kreislauf wie bei den einzeln freigeschalteten
   Wörtern, nur andersherum: Er trägt einen Plural ein, `vorrat.mjs` sieht ihn
   nie und meldet das Wort beim nächsten Lauf wieder als unvollständig. Er
   bekommt also jede Woche dieselbe Frage zu einem Wort, das er längst
   beantwortet hat. [[daten_ohne_zugang]]

   ⭐ NUR die Felder, die wirklich abweichen. `speichereWortAenderung()` legt
   immer alle sieben ab, auch die unveränderten — ein Export davon wäre bei
   zwanzig Korrekturen 140 Zeilen, von denen fünf etwas sagen.

   Der Vergleichswert kommt aus `window.VOKABELN[buch]` und NICHT aus
   `VOCAB_DATA`: dort hat `wendeWortAenderungenAn()` den neuen Wert längst
   hineingeschrieben, ein Vergleich damit fände nie einen Unterschied. Am
   20.08.2026 im Browser gegengeprüft — dieselbe Vokabel las sich in VOCAB_DATA
   als „GEAENDERT" und in VOKABELN weiterhin als „Moschee".
   [[eingefrorenes_feld_ist_kein_zustand]] */
function aenderungenAlsText(){
  let eintraege;
  /* Der leere Text heisst „nichts zu berichten". Ist er in Wahrheit ein Ausfall,
     steht das wenigstens unter „Geschluckte Fehler" auf der Diagnosekarte. */
  try { eintraege = WORT_AENDERUNGEN || {}; }
  catch (e) { stillerFehler('einstellungen.aenderungenAlsText', e); return ''; }
  const ids = Object.keys(eintraege);
  if (!ids.length) return '';

  /* ⛔ NFC vor dem Vergleich. Am 20.08.2026 gemessen: derselbe Plural أَئِمَّةٌ
     stand einmal als م + Fatḥah + Schaddah (645 64e 651) und einmal als
     م + Schaddah + Fatḥah (645 651 64e) — gleiches Bild, andere Reihenfolge der
     kombinierenden Marken, und `===` sagt „geändert". NFC sortiert sie nach
     ihrer Combining Class und macht beide gleich. [[arabisch_vergleichen_nfc]] */
  const gleich = (a, b) =>
    String(a == null ? '' : a).trim().normalize('NFC') === String(b == null ? '' : b).trim().normalize('NFC');

  const FELDER = ['ar', 'de', 'pl', 'root', 'type', 'sentAr', 'sentDe'];
  const zeilen = [];
  ids.forEach(id => {
    const a = eintraege[id];
    if (!a || typeof a !== 'object') return;
    const w = VOCAB_DATA.find(x => String(x.id) === String(id));
    /* WORT_ORIGINAL wird in js/kern.js gefüllt, bevor überschrieben wird —
       es ist die einzige Stelle, an der der Vorher-Wert noch steht. */
    const o = (typeof WORT_ORIGINAL !== 'undefined' && WORT_ORIGINAL[id]) || null;
    const felder = FELDER
      .filter(f => typeof a[f] === 'string' && a[f].trim())
      /* Ohne Original wird alles gezeigt — lieber zu viel als eine stille
         Auslassung, die wie „nichts geändert" aussieht. */
      .filter(f => !o || !(f in o) || !gleich(o[f], a[f]))
      .map(f => {
        const vorher = o && (f in o) ? String(o[f] || '').trim() : '';
        return `${f}: ${vorher ? vorher + '  →  ' : '(war leer)  →  '}${a[f]}`;
      });
    if (!felder.length) return;
    const kopf = w ? `${id}\t${w.ar}\t${w.de}` : `${id}\t(Wort nicht mehr im Bestand)`;
    zeilen.push(kopf + '\n    ' + felder.join('\n    '));
  });
  if (!zeilen.length) return '';
  return `Deine eigenen Korrekturen (${zeilen.length}), Stand `
    + new Date().toLocaleDateString('de-DE') + '\n' + zeilen.join('\n');
}

/* Beides zusammen — ein Knopf, ein Einfügen. */
function wartungsExportAlsText(){
  return [einzelnFreiAlsText(), aenderungenAlsText()].filter(Boolean).join('\n\n');
}

async function kopiereEinzelnFrei(){
  const text = wartungsExportAlsText();
  if (!text){ toast('Nichts zu kopieren.'); return; }
  /* ⚠️ navigator.clipboard braucht einen sicheren Kontext UND kann trotzdem
     werfen (verweigerte Berechtigung, Fokus verloren). Der Rückfallweg über ein
     verstecktes Textfeld funktioniert überall — ohne ihn stünde bei einem Fehler
     nur eine Konsolenmeldung, die niemand sieht. [[ausfall_ist_unsichtbar_gebaut]] */
  try {
    if (navigator.clipboard && window.isSecureContext){
      await navigator.clipboard.writeText(text);
      toast('Liste kopiert — schick sie mir im Chat.');
      return;
    }
    throw new Error('kein clipboard');
  } catch (e) {
    const feld = document.createElement('textarea');
    feld.value = text;
    feld.setAttribute('readonly', '');
    feld.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0;';
    document.body.appendChild(feld);
    feld.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    document.body.removeChild(feld);
    toast(ok ? 'Liste kopiert — schick sie mir im Chat.'
             : 'Kopieren ging nicht. Mach ein Bildschirmfoto der Liste oben.');
  }
}

document.getElementById('einzelnFreiListe').addEventListener('click', (e)=>{
  /* ⭐ Beide Richtungen an EINEM Zuhoerer, damit sie nicht auseinanderlaufen
     koennen: was der eine Weg tut, muss der andere zurueckdrehen — dieselbe
     Neuzeichnung, derselbe Aufruf von nachAuswahlwechsel(). Zwei getrennte
     Zuhoerer waeren zwei Stellen fuer dieselbe Entscheidung.
     [[entscheidung_gilt_fuer_das_zweite_werkzeug]] */
  const auf = e.target.closest('[data-einzelnauf]');
  if (auf){
    const id = auf.dataset.einzelnauf;
    setzeEinzelnFrei(id, true);
    zeichneEinzelnFreiListe();
    if (typeof nachAuswahlwechsel === 'function') nachAuswahlwechsel();
    const w = VOCAB_DATA.find(x => String(x.id) === id);
    toast(w ? `${w.de} läuft wieder mit.` : 'Wieder aufgemacht.');
    return;
  }
  const knopf = e.target.closest('[data-einzelnzurueck]');
  if (!knopf) return;
  const id = knopf.dataset.einzelnzurueck;
  setzeEinzelnFrei(id, false);
  zeichneEinzelnFreiListe();
  /* ⚠️ Wie in der Wortkarte: Lernvorrat, Kategorien, Wortfelder und Statistik
     hängen alle an derselben Prüfung und stehen sonst mit der alten Liste da. */
  if (typeof nachAuswahlwechsel === 'function') nachAuswahlwechsel();
  const w = VOCAB_DATA.find(x => String(x.id) === id);
  toast(w ? `${w.de} ist wieder außer Reichweite.` : 'Zurückgenommen.');
});

document.getElementById('btnEinzelnFreiKopieren').addEventListener('click', kopiereEinzelnFrei);

document.getElementById('btnEinzelnFreiAlle').addEventListener('click', ()=>{
  const woerter = einzelnFreigeschaltete();
  if (!woerter.length) return;
  woerter.forEach(w => setzeEinzelnFrei(w.id, false));
  zeichneEinzelnFreiListe();
  if (typeof nachAuswahlwechsel === 'function') nachAuswahlwechsel();
  toast(`${woerter.length} ${woerter.length===1?'Wort ist':'Wörter sind'} wieder außer Reichweite.`);
});

function zeichneKenneSchonListe(){
  const kasten = document.getElementById('kenneSchonListe');
  const stand  = document.getElementById('kenneSchonStand');
  const alle   = document.getElementById('btnKenneSchonAlle');
  if (!kasten || !stand) return;
  const woerter = (typeof bekannteMarkierungen === 'function') ? bekannteMarkierungen() : [];

  stand.textContent = woerter.length
    ? `${woerter.length} ${woerter.length===1?'Wort wird':'Wörter werden'} nicht mehr abgefragt`
    : 'Noch keins ausgeblendet';
  if (alle) alle.disabled = !woerter.length;

  kasten.innerHTML = woerter.map(w =>
    `<div class="kenne-schon-eintrag">
       <div class="kenne-schon-wort">
         <span class="ar" lang="ar" dir="rtl">${escapeHtml(w.ar)}</span>
         <span class="de">${escapeHtml(w.de)}</span>
       </div>
       <button class="kenne-schon-zurueck" data-zurueck="${escapeHtml(String(w.id))}">Wieder abfragen</button>
     </div>`).join('');

  pflegeListenSchalter('btnKenneSchonListe', 'kenneSchonListe', woerter.length);
}

/* Ein Zuhörer für beide Schalter — sie tun dasselbe an zwei Listen. */
document.getElementById('btnKenneSchonListe')
  .addEventListener('click', ()=> schalteListeUm('btnKenneSchonListe', 'kenneSchonListe'));
document.getElementById('btnEinzelnFreiListe')
  .addEventListener('click', ()=> schalteListeUm('btnEinzelnFreiListe', 'einzelnFreiListe'));
/* ---------- Die Gruppen in den Einstellungen (08.09.2026) ----------

   Elias: „guck mal ob man in meiner app die einstellungen etwas aufräumen
   kann." Vorher standen 24 Zeilen in EINER Liste, ohne eine einzige
   Überschrift und in gewachsener statt sortierter Reihenfolge.

   ⭐ Dasselbe Bauteil wie `schalteListeUm()` eine Ebene tiefer, nur über
   `aria-controls` statt über ein zweites Argument — damit die Zuordnung im
   HTML steht und nicht in zwei Dateien gleichzeitig gepflegt werden muss.

   ⭐ DER ZUSTAND WIRD GEMERKT, und das ist der eigentliche Punkt. Welche
   Gruppe er täglich braucht, weiß ich nicht — er schon. Das HTML gibt nur
   den ERSTEN Eindruck vor („Daten & App" zu, der Rest offen); ab dem ersten
   eigenen Klick entscheidet, was er selbst zuletzt eingestellt hat.
   [[pc_daten_sind_nicht_sein_lernstand]] */
const EINST_GRUPPEN_SCHLUESSEL = 'vt_einstGruppen';

function schalteEinstGruppe(knopf){
  const inhalt = document.getElementById(knopf.getAttribute('aria-controls'));
  if (!inhalt) return;
  const zu = inhalt.classList.toggle('hidden');
  knopf.setAttribute('aria-expanded', String(!zu));
  merkeEinstGruppen();
}

function merkeEinstGruppen(){
  const stand = {};
  document.querySelectorAll('.einst-gruppe').forEach(k => {
    stand[k.id] = k.getAttribute('aria-expanded') === 'true';
  });
  LS.set(EINST_GRUPPEN_SCHLUESSEL, stand);
}

function stelleEinstGruppenHer(){
  const stand = LS.get(EINST_GRUPPEN_SCHLUESSEL, null);
  document.querySelectorAll('.einst-gruppe').forEach(knopf => {
    knopf.addEventListener('click', ()=> schalteEinstGruppe(knopf));
    /* ⛔ Kein gespeicherter Wert heisst NICHT „zugeklappt": dann gilt, was im
       HTML steht. Ein `stand[k.id] || false` haette beim allerersten Start
       ALLE Gruppen zugeklappt — und die Einstellungen wären leer gewesen.
       [[vorgabewert_greift_nicht_bei_null]] */
    if (!stand || !(knopf.id in stand)) return;
    const inhalt = document.getElementById(knopf.getAttribute('aria-controls'));
    if (!inhalt) return;
    const offen = stand[knopf.id] === true;
    inhalt.classList.toggle('hidden', !offen);
    knopf.setAttribute('aria-expanded', String(offen));
  });
}

stelleEinstGruppenHer();


document.getElementById('kenneSchonListe').addEventListener('click', (e)=>{
  const knopf = e.target.closest('[data-zurueck]');
  if (!knopf) return;
  const id = knopf.dataset.zurueck;
  setzeKennErSchon(id, false);
  zeichneKenneSchonListe();
  const w = VOCAB_DATA.find(x => String(x.id) === id);
  toast(w ? `${w.de} wird wieder abgefragt.` : 'Wieder in der Abfrage.');
});

document.getElementById('btnKenneSchonAlle').addEventListener('click', ()=>{
  const woerter = bekannteMarkierungen();
  if (!woerter.length) return;
  woerter.forEach(w => setzeKennErSchon(w.id, false));
  zeichneKenneSchonListe();
  toast(`${woerter.length} ${woerter.length===1?'Wort kommt':'Wörter kommen'} wieder in die Abfrage.`);
});

/* Schriftgröße (24.12.2026, js/darstellung.js) */
document.getElementById('schriftSelect').addEventListener('change', (e)=>{
  SETTINGS.schriftGroesse = SCHRIFT_STUFEN[e.target.value] ? e.target.value : 'normal';
  saveSettings();
  wendeSchriftAn();
});

/* Faerbung der Wurzel. Wirkt ueber ein Attribut am <body>, nicht ueber eine
   Klasse an jedem Wort: so laesst sie sich umschalten, ohne irgendetwas neu
   aufzubauen - und der Lesestand einer laufenden Uebung bleibt stehen. */
document.getElementById('wurzelFarbeSelect').addEventListener('change', (e)=>{
  SETTINGS.wurzelFarbe = e.target.value;
  saveSettings();
  document.body.dataset.wurzelfarbe = SETTINGS.wurzelFarbe;
  if (SETTINGS.wurzelFarbe === 'um'){
    toast('Umgekehrt: Wörter, die nur aus ihrer Wurzel bestehen, stehen dann ganz grau da.');
  }
});
document.getElementById('toggleWurzelAusrichten').addEventListener('click', ()=>{
  SETTINGS.wurzelAusrichten = (SETTINGS.wurzelAusrichten === false);
  saveSettings();
  renderSettings();
  if (typeof wzAusrichten === 'function') wzAusrichten();
});
/* ⚠️ Das Niveau baut den ganzen Bestand neu auf. Danach MUSS eine frische
   Sitzung beginnen - die laufende zeigte sonst noch Woerter vom alten Stand,
   und der Hinweis darunter naennte eine Zahl, die zu ihr nicht passt. */
document.getElementById('wurzelNiveauSelect').addEventListener('change', (e)=>{
  SETTINGS.wurzelNiveau = e.target.value;
  saveSettings();
  if (typeof oeffneWurzeln === 'function') oeffneWurzeln();
});
document.getElementById('toggleTippen').addEventListener('click', ()=>{
  SETTINGS.tippenAbBox4 = !SETTINGS.tippenAbBox4;
  saveSettings();
  renderSettings();
  /* Der Hinweis erklaert, warum nach dem Einschalten erst mal nichts passiert:
     Karten in Box 1 bis 3 bleiben unveraendert. */
  /* ⚠️ Der Satz muss sagen, was das Feld tut. Vom 07.09. bis 06.10.2026 wurde
     in BEIDEN Richtungen getippt; seit v657 (Elias, 07.10.2026: „ich möchte ab
     jetzt nur noch wenn mir die deutsche seite kommt das arabische
     hinschreiben") nur noch, wenn die Karte auf Deutsch fragt — renderTippfeld()
     in js/lernen.js. [[widerspruch_liegt_in_der_beschriftung]] */
  if (SETTINGS.tippenAbBox4 && (SETTINGS.direction || 'ar-de') === 'ar-de') toast('Das Eingabefeld kommt nur, wenn die Karte auf Deutsch fragt. Stell dafür „Lernrichtung“ auf „Gemischt“ oder „Nach Box“.');
  else if (SETTINGS.tippenAbBox4) toast('Ab Box 4: Fragt die Karte auf Deutsch, schreibst du das arabische Wort. Mit „Überspringen".');
});
/* „Mehrzahl mit eintippen": seit 20.10.2026 wieder da, Voreinstellung AUS. Elias: „und ich will
   erstmal bei ab box 4 die plural einschreiben erstmal aus machen weil ich die plurals noch gar
   nicht kenne, am besten eine einstellung die dierekt auf aus ist". Vom 14. bis zum 20.10.2026
   stand das zweite Feld ohne Schalter da (Elias, 14.10.2026: „plural soll nciht hinter schaltern
   versteckt sein"). Die Wirkung steht in tippPluralDran() in js/lernen.js.
   ⛔ Eigener, NEUER Schlüssel mehrzahlEintippen: der alte tippenPlural (13.10.2026) steht in seinem
   Stand noch auf true. Kein Hinweis beim Einschalten — der Text unter dem Schalter sagt, was er tut. */
document.getElementById('toggleMehrzahlEintippen').addEventListener('click', ()=>{
  SETTINGS.mehrzahlEintippen = SETTINGS.mehrzahlEintippen !== true;
  saveSettings();
  renderSettings();
});
/* Satzübung 17: kurze Zeilen für Formen ohne Satz (13.10.2026). Voreinstellung AUS — er
   schaltet selbst ein. uebungenAufbauen() in js/uebung.js liest den Schalter bei jedem Aufbau
   und baut die Liste neu, wenn er sich geändert hat. */
document.getElementById('toggleVerbKurzzeilen').addEventListener('click', ()=>{
  SETTINGS.verbKurzzeilen = !SETTINGS.verbKurzzeilen;
  saveSettings();
  renderSettings();
  if (typeof uebungNachEinstellung === 'function') uebungNachEinstellung();
  if (SETTINGS.verbKurzzeilen) toast('Verb einsetzen: Für Formen ohne Satz kommen jetzt kurze Zeilen dazu.');
});
document.getElementById('btnSettings').addEventListener('click', ()=>showScreen('settings'));
/* ---------- Pluralkarten ein- und ausschalten (18.08.2026) ----------

   Anders als die Schalter darueber aendert dieser nicht nur die Anzeige,
   sondern den BESTAND: beim Einschalten kommen rund 120 Karten dazu, beim
   Ausschalten verschwinden sie wieder. Deshalb drei Dinge, die die anderen
   Schalter nicht brauchen:

   1. `wendePluralKartenAn` baut VOCAB_DATA um.
   2. `initProgress()` traegt fuer die neuen Karten eine Startbox nach - ohne
      das saehe man sie in den Kategorien, aber nie in „Jetzt lernen".
   3. Der Startbildschirm und die Kategorien zeigen Zaehlungen, die sich
      dadurch aendern; ohne den Neuaufbau stimmten sie bis zum naechsten Start
      nicht.

   ⭐ Der Fortschritt bleibt beim Ausschalten erhalten. initProgress loescht
   nichts, es traegt nur Fehlendes nach - wer die Karten wieder einschaltet,
   findet seine Kaesten so vor, wie er sie verlassen hat. */
/* ⛔ DER SCHALTER IST SEIT 19.10.2026 WEG. Elias: „wir sollen jeden einzelnen plural als
   eigene vokabel behandeln weil sonst merke ich es mir nicht" (und am 14.10.: „plural soll
   nciht hinter schaltern versteckt sein"). pluralKartenStufe() in js/kern.js baut alle
   Pluralkarten immer; wann eine drankommt, entscheiden pluralBereit() und der Mehrzahl-Platz
   in lerngruppeHeute(). Bis dahin stand hier der Klick, der VOCAB_DATA umbaute — die drei
   Schritte oben gelten jetzt beim Start (wendePluralKartenAn, initProgress, Zählungen). */
/* Verbformen ein- und ausschalten (Elias' Wunsch vom 30.07.2026). Genau wie bei
   den Pluralformen: eine Umschaltung, kein eigener Bildschirm. */
document.getElementById('toggleVerbFormen').addEventListener('click', ()=>{
  SETTINGS.showVerbFormen = !SETTINGS.showVerbFormen;
  saveSettings();
  renderSettings();
});
/* Vergangenheit auf der Gegenwartskarte (30.11.2026, aus Talib, Vorgabe aus; Begründung am Markup in index.html). */
document.getElementById('toggleGegenwartVergangenheit').addEventListener('click', ()=>{
  SETTINGS.gegenwartMitVergangenheit = SETTINGS.gegenwartMitVergangenheit !== true;
  saveSettings();
  renderSettings();
});
/* Quran-Bezuege ein- und ausschalten (Elias' Wunsch vom 31.07.2026).
   renderHome() muss mit, weil die Kachel auf dem Startbildschirm daran haengt —
   ohne den Aufruf erschiene sie erst beim naechsten Start. */
document.getElementById('toggleQuran').addEventListener('click', ()=>{
  SETTINGS.showQuran = !SETTINGS.showQuran;
  saveSettings();
  renderSettings();
  if (typeof renderHome === 'function') renderHome();
});
/* ⛔ HIER STAND DIE SITZUNGSGRÖSSE — entfernt am 22.09.2026.

   Sie kam am 06.09.2026 auf Elias' Wunsch („letztens wollte ich aber 15 lernen
   und das ging nicht, keine option") und hatte feste Stufen plus ein eigenes
   Zahlenfeld. Am 08.09.2026 kam der Tagesdeckel dazu — und nahm ihr die
   Wirkung: er schneidet VORHER, und bei Elias standen beide auf 10. Auf die
   Frage „Sie ändert nichts, solange ‚Karten pro Tag' nicht größer ist — bei
   dir stehen beide auf 10. Raus oder bleiben?" kam am 22.09.2026 sein **„ja"**.

   ⚠️ Kein Ersatz, keine versteckte Zahl: die Runde ist jetzt die Tagesration.
   Wer sie ändern will, ändert „Karten pro Tag" — eine Stelle statt zwei.
   [[allgemeine_regel_statt_listeneintrag]] */

/* ⭐ Der Tagesdeckel — wie viele fällige Karten heute überhaupt angeboten
   werden. Die Rechnung dahinter steht bei `tagesAuswahl()` in js/kern.js.
   ⭐ Seit dem 22.09.2026 ist das die EINZIGE Zahl für die Länge eines Tages:
   die „Sitzungsgröße" daneben ist weggefallen, die Runde ist die Tagesration.
   ⚠️ Bewusst nur Stufen, kein eigenes Zahlenfeld — die Stufen von 5 bis 30
   sind breit genug, und „Aus" ist die wichtigste Option; sie muss ohne Umweg
   erreichbar sein. Verlangt Elias eine eigene Zahl, ist `ZIEL_FELDER` weiter
   unten das Vorbild (Auswahl plus Feld in einer Zeile, Klasse .sitzung-wahl —
   der Klassenname stammt noch von der alten Sitzungsgröße). */
function zeigeTagesDeckel(){
  const wahl = document.getElementById('tagesDeckelSelect');
  if (!wahl) return;
  const wert = String(Number.isFinite(SETTINGS.tagesDeckel) ? SETTINGS.tagesDeckel : 10);
  /* ⛔ Steht dort eine Zahl, die es als Option nicht gibt, bliebe die Auswahl
     LEER und sähe aus, als wäre nichts eingestellt — derselbe Fehler, der bei
     der Sitzungsgröße schon einmal auftrat. Dann lieber die nächstliegende
     Stufe zeigen als gar nichts. */
  const stufen = [...wahl.options].map(o => o.value);
  wahl.value = stufen.includes(wert) ? wert
    : String(stufen.map(Number).filter(n => n > 0)
        .reduce((a, b) => Math.abs(b - Number(wert)) < Math.abs(a - Number(wert)) ? b : a, 10));
}

const deckelWahl = document.getElementById('tagesDeckelSelect');
if (deckelWahl) deckelWahl.addEventListener('change', (e)=>{
  const n = Number(e.target.value);
  if (!Number.isFinite(n) || n < 0) return;
  SETTINGS.tagesDeckel = n;
  saveSettings();
  if (typeof renderHome === 'function') renderHome();
});

/* ⭐ Das Hör-Tagesziel (08.09.2026). Bis dahin stand es als feste `10` in
   js/hoeren.js. Vorgabe ist jetzt 5 — die Begründung steht bei den
   SETTINGS-Vorgaben in js/kern.js.

   ⭐ Mit eigener Zahl seit demselben Abend, eine halbe Stunde später. Elias:
   „ich will auch individuell eingeben können." Ich hatte oben noch geschrieben,
   die Stufen 3 bis 30 deckten den Bereich ab — dieselbe Fehleinschätzung wie
   am 06.09.2026 bei der Sitzungsgröße („letztens wollte ich aber 15 lernen und
   das ging nicht, keine option"). ⛔ Zweimal dieselbe Annahme, zweimal von ihm
   widerlegt: **Eine Stufenliste, die ich für ausreichend halte, ist keine
   Messung seines Bedarfs.** [[kann_ist_nicht_ist]]

   ⛔ Die Auswahl allein reicht nicht zum Anzeigen: `select.value = "7"` greift
   nur, wenn es die Option gibt — sonst bliebe sie LEER und sähe aus, als wäre
   nichts eingestellt. Deshalb entscheidet zeigeHoerZiel(), ob eine feste Stufe
   passt oder „Eigene Zahl" mit gefülltem Feld gezeigt wird. */
const HOER_STUFEN = ['3','5','10','15','20','30'];

function zeigeHoerZiel(){
  const wahl = document.getElementById('hoerZielSelect');
  const feld = document.getElementById('hoerZielEigen');
  if (!wahl || !feld) return;
  const wert = String(hoerTagesziel());
  const fest = HOER_STUFEN.indexOf(wert) >= 0;
  wahl.value = fest ? wert : 'eigen';
  feld.hidden = fest;
  if (!fest) feld.value = wert;
}

/* Grenzen wie bei der Sitzungsgröße, und aus demselben Grund weit: 1 Wort ist
   an einem schlechten Tag ein sinnvolles Ziel — genau dafür ist die Zahl da.
   Ein leeres oder unsinniges Feld ändert NICHTS, sonst stünde nach einem halb
   getippten „1" plötzlich ein Einer-Ziel in den Einstellungen. */
function setzeHoerZiel(zahl){
  const n = Math.round(Number(zahl));
  if (!Number.isFinite(n) || n < 1 || n > 999) return false;
  SETTINGS.hoerZiel = n;
  saveSettings();
  /* ⚠️ Die Rundenleiste im Hörmodus trägt die Zahl im Text („2/5"). Ohne
     dieses Nachziehen behauptet sie die alte Zahl weiter, bis der Modus neu
     geöffnet wird — der Klassiker: die Einstellung wirkt, aber man sieht es
     nicht, und das sieht aus wie ein Fehler.

     ⛔ Der Wächter fragt nach `hoerCount`, nicht mehr nach `hoerStand`: die
     Standzeile ist am 15.09.2026 entfallen (Elias: „ohne richtig oder falsch
     einfach nur balken mit 1/10"). Stünde hier weiter der alte Name, wäre die
     Bedingung für immer falsch und dieses Nachziehen lautlos abgeschaltet —
     kein Fehler, keine Meldung, nur eine Zahl, die nicht mitgeht.
     [[wirkung_an_der_quelle_stilllegen]] */
  if (typeof hoerStandSchreiben === 'function' && document.getElementById('hoerCount')) hoerStandSchreiben();
  return true;
}

const hoerZielWahl = document.getElementById('hoerZielSelect');
if (hoerZielWahl) hoerZielWahl.addEventListener('change', (e)=>{
  const feld = document.getElementById('hoerZielEigen');
  if (e.target.value === 'eigen'){
    feld.hidden = false;
    if (!feld.value) feld.value = String(hoerTagesziel());
    feld.focus();
    feld.select();
    return;                       /* erst die Zahl, dann wird gespeichert */
  }
  feld.hidden = true;
  setzeHoerZiel(e.target.value);
});

/* ---------- ⭐⭐ Satz- und Wurzelziel (15.09.2026) ----------

   Elias: „ich glaube es wäre gut bei den karteikarten, hören sätze und
   wurzeln, dass man dort keine zahl hat, jedoch in den einstellungen
   einstellen kann wie viel das tagesziel ist."

   ⭐ EINE Fassung für beide statt zweimal derselbe Code. Das Hörziel darüber
   ist bewusst nicht mit umgebaut: es hat eine Eigenheit, die die anderen
   nicht haben (es zieht die Standzeile im Hörmodus nach). Zwei Ziele, die
   sich gleich verhalten, gehören zusammen; ein drittes, das es nicht tut,
   hineinzuzwingen wäre die teurere Vereinfachung.
   [[allgemeine_regel_statt_listeneintrag]] */
/* ⛔ v618 (25.09.2026): das Satzziel steht hier nicht mehr — es stellt sich
   selbst ein (ein Teil je Satz-Tag, jede Übung darin einmal). Elias: „ich
   stelle mir das so vor das die app automatisch meinen ring bzw mein
   tagesziel einstellt". Die Zeile in den Einstellungen zeigt nur noch, was
   gilt (zeigeSatzZielAutomatisch() unten) — kein Schalter, der nichts tut. */
const ZIEL_FELDER = [
  { id:'wurzel', stufen:['4','8','12','16','24'],   schluessel:'wurzelZiel',
    lies:()=> (typeof wurzelTagesziel === 'function') ? wurzelTagesziel() : 8,
    nachziehen:()=>{ if (typeof wzRingZeichnen === 'function') wzRingZeichnen(); } }
];

function zeigeZielFeld(z){
  const wahl = document.getElementById(z.id + 'ZielSelect');
  const feld = document.getElementById(z.id + 'ZielEigen');
  if (!wahl || !feld) return;
  const wert = String(z.lies());
  const fest = z.stufen.indexOf(wert) >= 0;
  wahl.value = fest ? wert : 'eigen';
  feld.hidden = fest;
  if (!fest) feld.value = wert;
}

/* Grenzen wie beim Hörziel und aus demselben Grund weit: 1 Aufgabe ist an
   einem schlechten Tag ein sinnvolles Ziel. Ein leeres oder unsinniges Feld
   ändert NICHTS — sonst stünde nach einem halb getippten „1" plötzlich ein
   Einer-Ziel in den Einstellungen. */
function setzeZielFeld(z, zahl){
  const n = Math.round(Number(zahl));
  if (!Number.isFinite(n) || n < 1 || n > 999) return false;
  SETTINGS[z.schluessel] = n;
  saveSettings();
  try { z.nachziehen(); } catch (e){ /* Modus gerade nicht offen */ }
  if (typeof renderTagesringe === 'function') renderTagesringe();
  return true;
}

ZIEL_FELDER.forEach(z => {
  const wahl = document.getElementById(z.id + 'ZielSelect');
  const feld = document.getElementById(z.id + 'ZielEigen');
  if (!wahl || !feld) return;
  wahl.addEventListener('change', (e)=>{
    if (e.target.value === 'eigen'){
      feld.hidden = false;
      if (!feld.value) feld.value = String(z.lies());
      feld.focus(); feld.select();
      return;                       /* erst die Zahl, dann wird gespeichert */
    }
    feld.hidden = true;
    setzeZielFeld(z, e.target.value);
  });
  feld.addEventListener('input', (e)=>{ setzeZielFeld(z, e.target.value); });
  feld.addEventListener('blur', ()=>{ zeigeZielFeld(z); });
  zeigeZielFeld(z);
});

/* v618: was beim Satzziel gilt — die Zahlen live aus satzTeile(), weil sich
   die Teile mit seinen gemessenen Zeiten verschieben können. */
function zeigeSatzZielAutomatisch(){
  const el = document.getElementById('satzZielAnzeige');
  if (!el || typeof satzTeile !== 'function') return;
  const t = satzTeile();
  /* zwei Zeilen — .satz-ziel-anzeige in index.html hält den Umbruch (pre) */
  el.textContent = Array.from({ length: t.anzahl || 2 }, (_, i) => `Teil ${i + 1}: ${t[i + 1].length}`).join('\n');
}
zeigeSatzZielAutomatisch();

const hoerZielFeld = document.getElementById('hoerZielEigen');
if (hoerZielFeld){
  hoerZielFeld.addEventListener('input', (e)=>{ setzeHoerZiel(e.target.value); });
  /* Beim Verlassen zurueck auf den gespeicherten Stand, falls die Eingabe
     unbrauchbar war — sonst behauptet das Feld eine Zahl, die nicht gilt. */
  hoerZielFeld.addEventListener('blur', ()=>{ zeigeHoerZiel(); });
}

/* ⛔ Hier hingen die drei Horcher der Sitzungsgröße (Auswahl, Zahlenfeld,
   Verlassen). Sie sind am 22.09.2026 mit der Einstellung selbst entfernt
   worden; die Begründung steht oben, wo die Funktionen standen. */
/* Regel vor der Aufgabe im Satzmodus (23.12.2026, regelKarteWahl() in js/uebung.js). */
function zeigeRegelKarteWahl(){
  const wahl = document.getElementById('regelKarteSelect'), feld = document.getElementById('regelKarteEigen');
  if (!wahl || !feld || typeof regelKarteWahl !== 'function') return;
  const wert = regelKarteWahl(), fest = [...wahl.options].some(o => o.value === wert);
  wahl.value = fest ? wert : 'eigen';
  feld.hidden = fest;
  if (!fest) feld.value = wert;
}
function setzeRegelKarteWahl(wert){
  if (!/^(aus|erste10|[1-9]\d?)$/.test(String(wert))) return;
  SETTINGS.regelKarte = String(wert);
  saveSettings();
}
(function(){
  const wahl = document.getElementById('regelKarteSelect'), feld = document.getElementById('regelKarteEigen');
  if (!wahl || !feld) return;
  wahl.addEventListener('change', () => {
    feld.hidden = wahl.value !== 'eigen';
    if (wahl.value !== 'eigen'){ setzeRegelKarteWahl(wahl.value); return; }
    if (!feld.value) feld.value = '5';
    setzeRegelKarteWahl(feld.value);
    feld.focus(); feld.select();
  });
  feld.addEventListener('input', () => setzeRegelKarteWahl(Math.round(Number(feld.value))));
  feld.addEventListener('blur', zeigeRegelKarteWahl);
})();

document.getElementById('directionSelect').addEventListener('change', (e)=>{
  SETTINGS.direction = e.target.value;
  saveSettings();
  zeigeRichtungHinweis();
});
/* Die Unterzeile sagt bei „Nach Box", was die Wahl tut — der Name allein
   verrät es nicht, und für eine lange Beschriftung ist die Auswahl auf dem
   Handy zu schmal. Elias, 11.09.2026 abends: „die ersten zwei boxen nur auf
   arabisch … und ab box 3 wieder gemischt". */
function zeigeRichtungHinweis(){
  const unter = document.getElementById('directionSub');
  if (!unter) return;
  unter.textContent = (SETTINGS.direction === 'box')
    ? 'Box 1–2 nur Arabisch → Deutsch, ab Box 3 gemischt'
    : 'Was zuerst auf der Karte steht';
}
document.getElementById('voiceSelect').addEventListener('change', (e)=>{
  SETTINGS.voiceURI = e.target.value;
  saveSettings();
});
/* ---------- Sicherung ----------
   Alles, was Elias selbst erarbeitet hat, steht im localStorage dieses einen
   Browsers: Leitner-Boxen, eigene Eselsbruecken, abgehakte Verse, eigene
   Vokabeln, eigene Kategorien. Ein geleerter Browserspeicher, ein neues Handy
   oder ein anderer Browser - und es ist weg. Die App hat kein Backend und soll
   auch keines bekommen (Goal-Prompt), also ist eine Datei der richtige Weg:
   sie liegt bei ihm, geht durch keine fremde Hand und funktioniert offline.

   Der Wortschatz selbst wird NICHT mitgesichert. Der steht in den Datendateien
   der App und kommt beim naechsten Aufruf ohnehin wieder - ihn mitzuschreiben
   blaehte die Sicherung von wenigen Kilobyte auf ueber ein Megabyte auf. */
const SICHERUNGS_SCHLUESSEL = [
  'vt_progress', 'vt_notes', 'vt_settings', 'vt_streak',
  'vt_uebungstage', /* Uebungskalender (21.08.2026) — nicht wiederherstellbar */
  'vt_personalVocab', 'vt_customCats', 'vt_hifz', 'vt_hifzVerse',
  'vt_tajweed',   /* markierte Fehlerstellen im Korantext (20.09.2026) — seine
                     eigene Arbeit am Text, nicht wiederherstellbar */
  'vt_hoerTag',   /* Tageszaehler Hoermodus, 17.08.2026 */
  'vt_bekannt',   /* „Kenne ich schon" — seine Auswahl, nicht wiederherstellbar */
  'vt_vorschlagNr', /* welcher Eselsbrücken-Vorschlag gilt (18.08.2026) — dito */
  'vt_vorschlagWeg', /* welche Vorschläge er abgelehnt hat (19.08.2026) — dito */
  'vt_wortAenderungen', /* seine Korrekturen an Buchvokabeln (18.08.2026) */
  'vt_geloescht',   /* ausgeblendete Fachbegriffe (18.08.2026) */
  /* Beide am 04.08.2026 nachgetragen. `vt_quranFav` (Favoriten-Suren) war seit
     seiner Einfuehrung am selben Tag nicht dabei - aufgefallen erst, als
     `vt_lesestand` dazukam und die Liste noch einmal gelesen wurde. Wer eine
     Sicherung einspielte, verlor die Favoriten lautlos. */
  'vt_quranFav', 'vt_lesestand',
  /* Seine eigenen Grammatiknotizen an den Wortkarten (20.08.2026). Sie stehen
     nirgends sonst — geht die Liste hier daran vorbei, ist die Sicherung eine
     Sicherung ohne sie, und das faellt erst beim Einspielen auf. */
  'vt_notizen',

  /* ---------- Elf Schluessel, nachgetragen am 09.09.2026 ----------

     ⛔⛔ ZWEIMAL stand oben schon der Satz „wer eine Sicherung einspielte,
     verlor X lautlos" — beim dritten Mal ist es kein Einzelfall mehr, sondern
     eine fehlende Regel. Gemessen: die App schreibt 37 Schluessel, der
     Geraeteabgleich kennt 29, die Sicherung kannte nur 18. Diese elf standen
     im ABGLEICH und fehlten in der SICHERUNG.

     ⭐ Die Regel, die daraus folgt und die `pruefe-sicherung.mjs` jetzt
     durchsetzt: **was es wert ist, auf ein anderes Geraet getragen zu werden,
     ist es auch wert, ein Einspielen zu ueberleben.** Ein Schluessel darf hier
     nur fehlen, wenn er benannt ausgenommen ist.
     [[allgemeine_regel_statt_listeneintrag]]

     ⚠️ Was ohne sie beim Einspielen still verloren ging: der Uebungsstand, die
     einzeln freigeschalteten Woerter, die Aussprache-Runde, die gemessene
     Lernzeit und der Riegel, der jede Feier nur einmal am Tag zulaesst. */
  'vt_feiern',        /* welche Feier heute schon lief — der `einmalig`-Riegel */
  'vt_regelStand',    /* Fortschritt in den Grammatikregeln */
  'vt_uebungStand',   /* laufende Uebung */
  'vt_uebungVorgestellt', /* welche Regel im Satzmodus schon ihre Karte gezeigt hat (uebungErstRegel) */
  'vt_regelkarteZahl', /* wie oft jede Regel im Satzmodus drankam (regelKarteNachZahl) */
  'vt_quoteTage',     /* Tage der Tagesquote */
  'vt_wortQuote',     /* Wortquote */
  'vt_einzeln_frei',  /* einzeln freigeschaltete Woerter — steht nirgends sonst */
  'vt_settingsFeld',  /* Stempelkarte je Einstellungsfeld; ohne sie gewinnt beim
                         naechsten Abgleich womoeglich das aeltere Geraet */
  'vt_lautStand',     /* Aussprache: Stand */
  'vt_lautRunde',     /* Aussprache: laufende Runde */
  'vt_satzTag',       /* Tageszaehler Satzmodus */
  'vt_quizTag',       /* heute fertige Quiz (js/quiz.js, 21.12.2026) */
  'vt_wurzelTag',     /* Tageszaehler Wurzelmodus (15.09.2026) */
  'vt_suraGelesen',   /* welche Sure wann gelesen wurde — speist die
                         Wiederholungsrunde und zwei der Quran-Ringe */
  'vt_suraGelesenZeit', /* wann der Haken je Sure zuletzt angefasst wurde
                         (17.09.2026). ⛔ Ohne ihn waere eine eingespielte
                         Sicherung schlimmer als keine: der Abgleich entscheidet
                         damit, ob eine Ruecknahme oder ein Abhaken gilt —
                         fehlt die Karte, faellt er auf „juengeres Datum"
                         zurueck und holt jeden zurueckgenommenen Haken wieder */
  'vt_zielverlauf',   /* der stille Zielverlauf, 120 Tage. ⛔ Gerade WEIL ihn
                         niemand in der App sieht, faellt sein Fehlen beim
                         Einspielen nicht auf — und die Messung, um die Elias
                         gebeten hat, hat dann eine Luecke, die niemand bemerkt */
  'vt_zeit',          /* die gemessene Lernzeit */
  'vt_regeln'         /* Regelsammlung (11.09.2026): seine Fassungen, Notizen,
                         eigenen Regeln, Papierkorb — steht nirgends sonst */
];

function baueSicherung(){
  const daten = {};
  SICHERUNGS_SCHLUESSEL.forEach(k=>{
    const v = localStorage.getItem(k);
    if (v !== null) daten[k] = v;
  });
  return {
    art: 'vokabeltrainer-sicherung',
    fassung: 1,
    erstellt: new Date().toISOString(),
    vokabelnImGeraet: VOCAB_DATA.length,   // nur zur Orientierung beim Einlesen
    daten
  };
}

document.getElementById('btnSicherung').addEventListener('click', ()=>{
  const inhalt = JSON.stringify(baueSicherung(), null, 1);
  const url = URL.createObjectURL(new Blob([inhalt], {type:'application/json'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = `vokabeltrainer-sicherung-${todayStr(0)}.json`;
  a.click();
  /* Erst nach dem Klick freigeben - sonst ist die URL weg, bevor der Browser
     sie gelesen hat. */
  setTimeout(()=>URL.revokeObjectURL(url), 2000);
  toast('Sicherung gespeichert.');
});

document.getElementById('btnSicherungLaden').addEventListener('click', ()=>{
  document.getElementById('sicherungDatei').click();
});

document.getElementById('sicherungDatei').addEventListener('change', (e)=>{
  const datei = e.target.files && e.target.files[0];
  e.target.value = '';                      // damit dieselbe Datei erneut geht
  if (!datei) return;
  const leser = new FileReader();
  leser.onload = ()=>{
    let sicherung;
    try { sicherung = JSON.parse(leser.result); }
    catch { toast('Das ist keine lesbare Sicherungsdatei.'); return; }
    if (!sicherung || sicherung.art !== 'vokabeltrainer-sicherung' || !sicherung.daten){
      toast('Diese Datei stammt nicht aus dem Vokabeltrainer.');
      return;
    }
    const wann = sicherung.erstellt ? sicherung.erstellt.slice(0,10) : 'unbekannt';
    if (!confirm(`Sicherung vom ${wann} einlesen?\n\nDer aktuelle Stand auf diesem Gerät wird dabei ersetzt — Boxen, Eselsbrücken, Hifz, eigene Vokabeln.`)) return;
    /* Nur die bekannten Schluessel uebernehmen. Eine Sicherungsdatei ist eine
       fremde Datei; ungepruefte Schluessel aus ihr in den localStorage zu
       schreiben waere unnoetig grosszuegig. */
    SICHERUNGS_SCHLUESSEL.forEach(k=>{
      if (typeof sicherung.daten[k] === 'string') localStorage.setItem(k, sicherungWert(sicherung.daten[k]));
      else localStorage.removeItem(k);
    });
    toast('Sicherung eingelesen — die App startet neu.');
    /* Neu laden statt den halben Zustand im Speicher nachzuziehen: PROGRESS,
       NOTES, SETTINGS, HIFZ und die eigenen Vokabeln haengen an Modulvariablen,
       die beim Start gefuellt werden. */
    setTimeout(()=>location.reload(), 900);
  };
  leser.onerror = ()=> toast('Die Datei liess sich nicht lesen.');
  leser.readAsText(datei);
});

/* HIER STAND „Lernfortschritt zurücksetzen" (alle Karten auf Box 1). Am 24.11.2026 entfernt, Elias: „das brauchen
   wir nicht, in keinen meiner apps“ und „Ja, raus“. Bewacht von werkzeuge/pruefe-kein-zuruecksetzen.mjs. */
/* HIER STAND „Streak zurücksetzen". Am 29.07.2026 auf Elias' Wunsch entfernt.
   Der Schlüssel `vt_streak` bleibt selbstverständlich — nur der Knopf ist weg. */

/* ---------- Quran-Markierungen aufräumen (09.09.2026) ----------

   Elias mit Bild der Surenliste: „und mach überall auf dem pc die fav und
   gelernten markierung weg, nur mulk kann beides bleiben".

   ⛔ Drei Speicher, nicht einer — und der dritte ist der, den man vergisst:
     `QURAN_FAV`   Stern je Sure          → saveQuranFav()
     `HIFZ`        Auswendig-Haken je Sure → saveHifz()
     `HIFZ_VERSE`  Haken je EINZELVERS     → saveHifzVerse()
   Bliebe der dritte stehen, sähe die Liste aufgeräumt aus und beim Öffnen
   einer Sure wären die Verse weiter abgehakt. [[fehler_trifft_mehr_als_gemeldet]]

   ⭐ Al-Mulk ist Sure 67 — die Zahl steht hier EINMAL als Konstante, damit
   niemand sie in drei Schleifen einzeln pflegen muss.

   ⚠️ `saveHifz()` & Co. schreiben die Zeitstempel-Form: ein Eintrag, dessen
   Zustand sich ändert, bekommt `Date.now()`. Damit gewinnt das Aufräumen im
   Abgleich gegen die alten Marken auf Handy und Tablet — das ist gewollt
   („überall"), und genau deshalb steht es auch in der Rückfrage. */
const QURAN_MARKEN_BEHALTEN = 67;

document.getElementById('btnQuranMarkenWeg')?.addEventListener('click', ()=>{
  const zaehle = (o) => Object.keys(o || {}).length;
  const sterne = zaehle(typeof QURAN_FAV === 'object' ? QURAN_FAV : {});
  const haken  = zaehle(typeof HIFZ === 'object' ? HIFZ : {});
  const verse  = zaehle(typeof HIFZ_VERSE === 'object' ? HIFZ_VERSE : {});
  if (!sterne && !haken && !verse){ toast('Es gibt keine Markierungen zum Aufräumen.'); return; }

  const frage = 'Sterne und Auswendig-Haken entfernen?\n\n'
    + sterne + ' Sterne · ' + haken + ' abgehakte Suren · ' + verse + ' abgehakte Verse\n\n'
    + 'Al-Mulk (67) behält beides. Das gilt nach dem Abgleich auf allen Geräten.';
  if (!confirm(frage)) return;

  let weg = 0;
  const nurMulk = (o) => {
    for (const k of Object.keys(o)){
      if (Number(k) === QURAN_MARKEN_BEHALTEN) continue;
      delete o[k]; weg++;
    }
  };
  if (typeof QURAN_FAV === 'object'){ nurMulk(QURAN_FAV); saveQuranFav(); }
  if (typeof HIFZ === 'object'){ nurMulk(HIFZ); saveHifz(); }
  /* ⛔ Die Verse tragen `sure:vers`, nicht die Surennummer allein — hier zählt
     der Teil VOR dem Doppelpunkt. Ein `Number(k)` auf „67:12" ergibt NaN und
     hätte auch al-Mulks Verse gelöscht. [[regex_erzwingt_zweite_zahl]] */
  if (typeof HIFZ_VERSE === 'object'){
    for (const k of Object.keys(HIFZ_VERSE)){
      if (Number(String(k).split(':')[0]) === QURAN_MARKEN_BEHALTEN) continue;
      delete HIFZ_VERSE[k]; weg++;
    }
    saveHifzVerse();
  }
  toast(weg + ' Markierungen entfernt — al-Mulk ist geblieben.');
  if (typeof renderSurahList === 'function')
    renderSurahList(document.getElementById('surahSearch').value);
  if (typeof renderHome === 'function') renderHome();
});

/* ---------- Diagnose ----------

   ⭐ Anlass: „habe eben 5 wörter angehört und konfeti kam erst bei startseite,
   das soll aber doch kommen beim hörmodus" (Elias, 08.09.2026). Im Prüfbrowser
   kam das Konfetti sofort und an der richtigen Stelle — der Fall ist nur auf
   SEINEM Gerät zu sehen. Eine zweite Reparatur ohne Messung wäre geraten.
   [[diagnose_statt_raten]]

   ⛔ Ausgegeben wird TEXT, kein Diagramm: Elias schickt Bildschirmfotos, das
   ist sein eingespielter Weg. Ein Text, den man abfotografieren kann, kommt
   damit vollständig an — eine Konsole auf dem Handy nicht.

   ⚠️ Jede Quelle wird EINZELN abgesichert. Fehlt ein Modul (der Hörmodus wird
   erst bei Bedarf geladen), darf das nicht die ganze Karte leeren — sonst
   sieht man statt der Diagnose nichts und weiß wieder nicht, warum.
   [[ausfall_ist_unsichtbar_gebaut]] */
/* ⛔⛔ EINE ZEILE DER KARTE NACHTRAGEN — und warum das eine eigene Funktion ist.
 *
 * Zwei Angaben stehen erst da, wenn eine asynchrone Antwort kommt (die Fassung
 * aus `caches.keys()`, der Offline-Vorrat vom Service Worker). Bis dahin steht
 * ein Platzhalter im Text, der danach ersetzt wird.
 *
 * ⛔ `String.replace` liest im ERSATZ Sonderzeichen: `$&`, `$'`, `` $` `` und
 * `$1`. Ein einziges `$'` in einer Fehlermeldung wuerde den ganzen Rest der
 * Karte ein zweites Mal einfuegen — auf dem einzigen Bildschirmfoto, das Elias
 * schickt, und ausgerechnet im Fehlerfall. Die Funktionsform ist dagegen
 * dicht: was sie zurueckgibt, wird woertlich eingesetzt.
 * [[replace_dollar_ist_sonderzeichen]]
 *
 * ⚠️ Findet sich der Platzhalter nicht mehr (die Karte wurde inzwischen neu
 * aufgebaut), passiert nichts — das ist richtig so, aber es wird GEMELDET,
 * damit ein dauerhaft leerer Platz nicht wie eine Auskunft aussieht.
 * [[ausfall_ist_unsichtbar_gebaut]] */
function trageNach(platzhalter, neu){
  const kasten = document.getElementById('diagnoseText');
  if (!kasten || kasten.classList.contains('hidden')) return false;
  if (kasten.textContent.indexOf(platzhalter) < 0){
    stillerFehler('Diagnose: Platzhalter weg', new Error(platzhalter.split(':')[0]));
    return false;
  }
  kasten.textContent = kasten.textContent.replace(platzhalter, () => neu);
  return true;
}

function diagnoseText(){
  const zeilen = [];
  const dazu = (name, wert) => zeilen.push(name + ': ' + wert);
  const sicher = (name, fn) => {
    try { dazu(name, fn()); } catch (e){ dazu(name, '— (' + (e && e.message) + ')'); }
  };

  dazu('Stand', new Date().toLocaleString('de-DE'));
  /* ⭐ DIE WARNZEILE GANZ OBEN (09.09.2026). Die Karte ist auf 36 Zeilen
     gewachsen und passt heute knapp auf ein Bildschirmfoto (674 von 812 px bei
     375 px Breite). Kommen geschluckte Fehler dazu, wandert der wichtigste
     Abschnitt aus dem Bild — und der steht ganz unten.
     ⛔ Deshalb hier oben EINE Zeile, die sagt, dass es etwas zu sehen gibt.
     Sie erscheint nur, wenn es wirklich etwas gibt: eine Zeile, die immer
     dasteht, liest nach drei Tagen niemand mehr.
     [[keine_meldung_ohne_seine_handlung]] */
  try {
    const n = (typeof STILLE_FEHLER !== 'undefined') ? STILLE_FEHLER.length : 0;
    if (n) zeilen.push('⛔ ' + n + ' geschluckte(r) Fehler — ganz unten in dieser Karte');
  } catch (e){ /* die Warnzeile darf die Karte nicht kippen */ }
  /* ⭐ Der LERNTAG neben der Uhrzeit (09.09.2026). Seine Karte um 02:46 zeigte
     „Hören heute: 5 gehört · Ziel 5" und darunter „Feiern heute: (noch
     keine)" — das sah nach einem Fehler aus und war keiner: um 02:46 läuft
     noch der Lerntag vom Vortag (Tagesgrenze 8 Uhr), und dessen Feier war am
     Nachmittag längst durch. Ohne diese Zeile muss man das wissen; mit ihr
     steht es da. [[tagesbegriff_der_app_ist_utc]] */
  sicher('Lerntag', () => (typeof todayStr === 'function' ? todayStr(0) : '—')
    + ' (beginnt 8 Uhr — davor zählt der Vortag)');
  /* ⭐ Die Selbstmeldung zum Dark-Reader-Riegel (09.09.2026). Das
     `<meta name="darkreader-lock">` im Kopf sperrt die Erweiterung aus — aber
     ein Gegenmittel, das still ausfallen kann, ist dieselbe Falle wie vorher,
     nur unsichtbarer. In Dark Reader 4.9.86 gab es einen Fehler, durch den das
     Tag ignoriert wurde. [[ausfall_ist_unsichtbar_gebaut]]
     ⚠️ Die Erweiterung setzt ihre Marken ERST NACH dem Laden. Sofort gefragt
     meldete sie im Korantrainer fälschlich „nicht aktiv" — hier wird deshalb
     zum Zeitpunkt des Knopfdrucks gemessen, und das ist lange danach. */
  sicher('Dark Reader', () => {
    const marke = document.documentElement.dataset.darkreaderMode
               || document.documentElement.dataset.darkreaderScheme;
    const knoten = document.querySelectorAll('style.darkreader, style[class*="darkreader"]').length;
    if (!marke && !knoten) return 'ausgesperrt (Farben stimmen)';
    return '⛔ LÄUFT TROTZDEM (' + (marke || 'ohne Marke') + ', ' + knoten
      + ' Stilknoten) — die Farben auf diesem Gerät sind nicht die der App';
  });
  sicher('Akzentfarbe', () => {
    const w = getComputedStyle(document.documentElement).getPropertyValue('--red').trim();
    const soll = (typeof SETTINGS === 'object' && SETTINGS && SETTINGS.akzentFarbe) || '#ff1744';
    return w + (w.toLowerCase() === soll.toLowerCase() ? ' (wie eingestellt)' : ' — eingestellt ist ' + soll);
  });
  /* ⭐ WELCHE ARABISCHE STIMME DIESES GERÄT HAT (22.09.2026).
     Elias' Frage stand seit Tagen offen: „welche arabische stimme haben handy
     und tablet". Sie war mit dem, was da war, NICHT zu beantworten — und das
     ist der eigentliche Befund:
       · Die App liest die Stimmen nur ÖRTLICH (`speechSynthesis.getVoices()`
         in `arabischeStimmen()`), jedes Gerät hat andere.
       · Im Geräteabgleich steht nur `SETTINGS.voiceURI`, also die GEWÄHLTE
         Stimme — nicht die vorhandenen. Gemessen am 22.09.2026 im Cloudflare-KV
         (`stand:abdurahman.tunk@gmail.com`): **`voiceURI: null`**. Er hat also
         nie eine ausgesucht, und selbst diese eine Angabe sagte nichts.
     Die Liste gehört deshalb dorthin, wo er sie mit einem Knopfdruck schicken
     kann. [[daten_ohne_zugang]] [[werkzeug_ohne_aufrufer]]
     ⚠️ Android füllt `getVoices()` verzögert; die Karte wird aber erst auf
     Knopfdruck gebaut, also lange nach dem Laden. Ist die Liste trotzdem leer,
     steht genau das da — statt „keine Stimme", was etwas anderes hieße. */
  /* ⭐ Seit v575 steht dabei, was er beim Knopf „Arabisch testen" geantwortet
     hat — ohne das wäre „keine arabische unter 92 Stimmen" nicht mehr die
     ganze Wahrheit: mit seinem Ja spricht die App trotzdem. */
  sicher('Arabische Stimmen', () => {
    if (!('speechSynthesis' in window)) return 'dieses Gerät kann gar nicht sprechen';
    const stimmen = (typeof arabischeStimmen === 'function') ? arabischeStimmen() : [];
    if (!stimmen.length) {
      const alle = (speechSynthesis.getVoices() || []).length;
      const probe = LS.get(ARABISCH_OHNE_LISTE, null);
      const test = !probe ? ' · „Arabisch testen": noch nie'
        : ' · „Arabisch testen": ' + (probe.ja === true ? 'Ja (spricht ohne Liste)' : 'Nein')
          + (probe.am ? ' am ' + new Date(probe.am).toLocaleString('de-DE') : '');
      return (alle
        ? 'keine arabische unter ' + alle + ' Stimmen'
        : '⚠️ die Liste ist noch leer (Android füllt sie verzögert) — Karte gleich nochmal öffnen') + test;
    }
    const gewaehlt = SETTINGS && SETTINGS.voiceURI
      ? stimmen.find(v => v.voiceURI === SETTINGS.voiceURI) : null;
    const benutzt = gewaehlt || stimmen[0];
    return stimmen.length + ': ' + stimmen.map(v => v.name + ' (' + v.lang + ')').join(' · ')
      + ' — benutzt wird ' + benutzt.name
      + (gewaehlt ? ' (von dir gewählt)' : ' (nichts gewählt, also die erste)');
  });
  /* Die eigenen Stimmen (01.12.2026). Elias: „die 4 stimmen [sind] zwar da … jedoch dann die karteikarten
     weiterhin in der Geräte Stimme gesprochen“ — die Zähler aus tonDiagnose() (js/sprachausgabe.js) sagen,
     WARUM: Verzeichnis fehlte, Text ohne Aufnahme, Datei kam nicht oder vom Handy abgelehnt. Die Zeile
     stand bisher nirgends. */
  sicher('Vorlesestimme', () => typeof tonDiagnose === 'function' ? tonDiagnose() : 'tonDiagnose fehlt');
  /* ⛔⛔ DIE VERSION MUSS OBEN STEHEN (09.09.2026). „Service Worker aktiv"
     sagte nur, DASS einer läuft — nicht WELCHE Fassung er ausliefert. Genau
     das war zweimal hintereinander die offene Frage („die lücke beim tablet
     ist immer noch da"): behoben oder nur nicht angekommen?
     ⭐ Gelesen wird der Name des Zwischenspeichers, denn der ist die Wahrheit
     darüber, was die Seite gerade bedient — nicht eine Zahl, die jemand ins
     Markup schreibt und beim nächsten Mal vergisst.
     [[alte_fassung_beim_nutzer]] [[frischeprobe_braucht_geaenderte_zahl]] */
  zeilen.push('Version: … (wird geladen)');
  const versionZeile = zeilen.length - 1;
  try {
    if (window.caches && caches.keys) caches.keys().then(namen => {
      const v = namen.filter(n => /vokabeltrainer-v/.test(n)).sort().join(', ') || 'kein Zwischenspeicher';
      trageNach('Version: … (wird geladen)',
        'Version: ' + v + (navigator.serviceWorker && navigator.serviceWorker.controller ? '' : ' (SW steuert nicht)'));
    });
  } catch (e){ stillerFehler('Diagnose: Version lesen', e); }

  /* ---------- Was fehlt im Offline-Vorrat? (09.09.2026) ----------
     ⛔ Der Service Worker legt jede Datei einzeln ab und zaehlt Fehlschlaege
     nur in die Konsole — die sieht auf dem Handy niemand. Gefragt wird deshalb
     nach dem ZUSTAND des Zwischenspeichers, nicht nach dem, was der letzte
     Lauf gemeldet hat. Antwort kommt asynchron und wird nachgetragen, genau
     wie die Versionszeile darueber. */
  zeilen.push('Offline-Vorrat: … (wird gefragt)');
  /* ⛔⛔ ZWEITE ZEILE, weil „Vorrat vollständig" die Frage NICHT beantwortet,
     die Elias unterwegs hat. Die Buchvokabeln stehen nicht in ASSETS (eine von
     neun Dateien tut es); die übrigen liegen erst im Zwischenspeicher, nachdem
     er das Buch einmal mit Netz geöffnet hat. Ein Buch, das er nur ausgewählt,
     aber nie geladen hat, fehlt in der U-Bahn — und bis v462 verschwand
     deswegen sogar die ganze Buchzeile. Die Karte sagt jetzt, welche wirklich
     da sind. [[diagnose_statt_raten]] */
  zeilen.push('Bücher offline: … (wird gefragt)');
  /* ⛔ BEIDE Eintragungen stehen VOR dem try, und beide Ausfallwege füllen
     BEIDE Zeilen. Beim ersten Anlauf lagen sie innen: antwortete der Worker
     nicht, bekam „Offline-Vorrat" seine ehrliche Fehlanzeige — und „Bücher
     offline" blieb für immer bei „wird gefragt". Also genau der Zustand, gegen
     den der Hinweis darunter geschrieben wurde, nur eine Zeile tiefer.
     [[zweiter_fix_deckt_ersten_zu]] */
  const eintragen = (text) => trageNach('Offline-Vorrat: … (wird gefragt)', 'Offline-Vorrat: ' + text);
  const eintragenBuch = (text) => trageNach('Bücher offline: … (wird gefragt)', 'Bücher offline: ' + text);
  try {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (!sw) throw new Error('kein Service Worker steuert diese Seite');
    const kanal = new MessageChannel();
    /* ⚠️ Mit Zeitgrenze: antwortet der Worker nicht, muss in der Karte etwas
       stehen. Ein Platzhalter, der ewig „wird gefragt" sagt, ist schlimmer als
       eine ehrliche Fehlanzeige. [[ausfall_ist_unsichtbar_gebaut]] */
    let beantwortet = false;
    kanal.port1.onmessage = (ev) => {
      beantwortet = true;
      const d = ev.data || {};
      if (d.fehler){ eintragenBuch('— (' + d.fehler + ')'); return eintragen('— (' + d.fehler + ')'); }
      eintragen(d.fehlend && d.fehlend.length
        ? '⛔ ' + d.fehlend.length + ' von ' + d.gesamt + ' Dateien FEHLEN: ' + d.fehlend.slice(0, 6).join(', ')
          + (d.fehlend.length > 6 ? ' …' : '')
        : 'vollständig (' + d.gesamt + ' Dateien)');
      /* ⚠️ Die Deutung passiert HIER, nicht im Service Worker: er meldet, was
         im Zwischenspeicher liegt, und die Seite weiß über BUECHER, welche
         Datei zu welchem Buch gehört. Fehlt `daten` ganz, läuft noch die alte
         Fassung des Workers — dann sagt die Zeile das, statt „0 von 7" zu
         behaupten. [[alte_fassung_beim_nutzer]] */
      if (!Array.isArray(d.daten)) return eintragenBuch('— (Service Worker meldet es noch nicht; App schließen und neu öffnen)');
      const buecher = (typeof BUECHER !== 'undefined' ? BUECHER : []);
      if (!buecher.length) return eintragenBuch('— (kein Buchverzeichnis geladen)');
      const da = new Set(d.daten);
      const fehlen = buecher.filter(b => !da.has(b.datei));
      /* ⚠️ GEKAPPT wie die Zeile darüber. Gemessen am 09.09.2026 standen hier
         sieben Namen und die Zeile war 177 Zeichen lang — auf 375 px sind das
         vier bis fünf gedruckte Zeilen für eine Angabe. Die Karte ist Elias'
         einziger Kanal und muss auf ein Bildschirmfoto passen; die ZAHL ist
         die Aussage, die Namen sind der Hinweis. */
      eintragenBuch((buecher.length - fehlen.length) + ' von ' + buecher.length
        + (fehlen.length
            ? ' · ohne Netz fehlen: ' + fehlen.slice(0, 4).map(b => b.slug).join(', ')
              + (fehlen.length > 4 ? ' …' : '') + ' (einmal mit Netz antippen)'
            : ' · alle da'));
    };
    sw.postMessage({ frage: 'vorrat' }, [kanal.port2]);
    setTimeout(() => {
      if (beantwortet) return;
      eintragen('— (keine Antwort vom Service Worker)');
      eintragenBuch('— (keine Antwort vom Service Worker)');
    }, 3000);
  } catch (e){
    setTimeout(() => {
      eintragen('— (' + (e && e.message) + ')');
      eintragenBuch('— (' + (e && e.message) + ')');
    }, 0);
  }

  sicher('Bildschirm', () => window.innerWidth + '×' + window.innerHeight
    + ' · Gerät ' + (screen && screen.width) + '×' + (screen && screen.height)
    + ' · Pixelverhältnis ' + (window.devicePixelRatio || 1));
  /* ⛔⛔ WO LÄUFT DIE APP? (09.09.2026, nach der fünften Meldung „lücke ist
     immer noch da und der weiße streifen auch"). Alles, was die App selbst
     malt, ist gemessen schwarz — bleibt ein heller Streifen, kommt er von dem,
     was AUSSEN HERUM ist: Chromes eigene Leiste, das Fenster eines geteilten
     Bildschirms, die Systemleiste. Ob die App installiert läuft oder im
     Browser, ob das Fenster das ganze Gerät ausfüllt und ob eine
     Sicherheitszone oben liegt, entscheidet, welche dieser drei es ist.
     [[diagnose_statt_raten]] */
  sicher('Läuft als', () => {
    const modi = ['standalone', 'fullscreen', 'minimal-ui', 'browser'];
    const m = modi.find(x => window.matchMedia('(display-mode: ' + x + ')').matches) || '?';
    return (m === 'browser' ? 'Browser-Tab (nicht installiert)' : 'installierte App (' + m + ')');
  });
  sicher('Sicherheitszone oben', () => {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--safe-top').trim();
    const px = document.createElement('div');
    px.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);width:1px;visibility:hidden';
    document.body.appendChild(px);
    const h = px.getBoundingClientRect().height; px.remove();
    return v + ' (gemessen ' + Math.round(h) + ' px)';
  });
  sicher('Fenster füllt Gerät', () => {
    const vv = window.visualViewport;
    const fenster = window.innerWidth + '×' + window.innerHeight;
    const sicht = vv ? Math.round(vv.width) + '×' + Math.round(vv.height) + ' (Versatz ' + Math.round(vv.offsetTop) + ')' : '—';
    const voll = (screen.width === window.innerWidth) ? 'ja' : 'NEIN — ' + (screen.width - window.innerWidth) + ' px schmaler';
    return voll + ' · Fenster ' + fenster + ' · sichtbar ' + sicht;
  });
  sicher('Oberste 3 px', () => {
    /* Was liegt ganz oben, und wie wird es GEMALT — Farbe UND Bild. Ein
       Verlauf hat backgroundColor rgb(0,0,0) und ist trotzdem rot. */
    const e = document.elementFromPoint(Math.round(window.innerWidth / 2), 1);
    if (!e) return 'nichts (Punkt außerhalb der Seite)';
    const s = getComputedStyle(e);
    return (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0])
      + ' · Farbe ' + s.backgroundColor + ' · Bild ' + (s.backgroundImage === 'none' ? 'keins' : s.backgroundImage.slice(0, 38) + '…');
  });
  /* ⭐ Die Kopfzeile, Zahl für Zahl — der Fall, an dem zwei Reparaturen
     gescheitert sind. Wer diese vier Werte sieht, weiß sofort, WO die Lücke
     entsteht: passt die Polsterung nicht zur gemessenen Höhe, oder wurde gar
     nicht gemessen? [[diagnose_statt_raten]] */
  sicher('Kopfzeile', () => {
    const tb = document.querySelector('header.topbar');
    const main = document.getElementById('main');
    if (!tb || !main) return '—';
    const h = Math.round(tb.getBoundingClientRect().height);
    const gesetzt = document.documentElement.style.getPropertyValue('--topbar-h').trim() || '(nicht gesetzt)';
    const pad = Math.round(parseFloat(getComputedStyle(main).paddingTop) || 0);
    /* ⛔⛔ OHNE DIESE ZEILE ZEIGT DIE DIAGNOSE AUF DIE FALSCHE URSACHE.

       Seine Handy-Diagnose vom 22.09.2026 meldete „Polsterung 0 → Lücke -79 px"
       und sah damit aus wie ein Layoutfehler. Nachgemessen am Quelltext: auf
       schmalen Bildschirmen steht `.topbar` IM FLUSS (`flex-shrink:0`, kein
       `position:fixed`), und `main{padding-top:0}` ist dort genau richtig —
       gesetzt am 20.08.2026, weil ein `position:sticky`-Header sonst an der
       Padding-Box klebt und darunter ein Streifen offen bleibt. Erst die
       Medienabfragen ab 700 px nehmen die Kopfzeile aus dem Fluss, und erst
       dort MUSS `main` ihre Höhe auspolstern.

       Die Zeile rechnete also eine Differenz aus, die nur in einem der beiden
       Fälle etwas bedeutet. Sein Tablet zeigte „Lücke 0", sein Handy „-79" —
       und beide Geräte waren in Ordnung. Ein Befund, der auf die falsche
       Ursache zeigt, kostet mehr Zeit als gar keiner.
       [[kennzeichen_mit_zwei_ursachen]] · [[vorgabewert_sieht_aus_wie_befund]]

       ⚠️ Gemessen wird die WIRKLICHE Position, nicht die Fensterbreite: eine
       Medienabfrage nachzubauen hieße, sie an zwei Stellen zu pflegen. */
    const pos = getComputedStyle(tb).position;
    const imFluss = pos === 'static' || pos === 'relative';
    if (imFluss)
      return 'hoch ' + h + ' · gemessen ' + gesetzt + ' · Polsterung ' + pad
        + ' → im Fluss (' + pos + '), Polsterung wird nicht gebraucht — in Ordnung';
    return 'hoch ' + h + ' · gemessen ' + gesetzt + ' · Polsterung ' + pad
      + ' → ' + pos + ', Lücke ' + (pad - h) + ' px';
  });
  sicher('Quran-Kopf', () => {
    const tb = document.querySelector('header.topbar');
    const sh = document.querySelector('#screen-quranfull .screen-header');
    if (!tb || !sh) return '—';
    const a = tb.getBoundingClientRect().bottom, b = sh.getBoundingClientRect().top;
    if (!sh.offsetParent) return 'Leser gerade nicht offen';
    return 'Abstand Kopfzeile → Surentitel: ' + Math.round(b - a) + ' px';
  });
  /* ⭐ Der Juz-Ring (15.09.2026). Elias sah ihn nach dem Ausliefern nicht, und
     ich habe dreimal geraten statt gemessen — die Diagnose soll das künftig
     beantworten, ohne dass er den Leser offen haben muss.
     ⛔ Alle vier Teile einzeln: gibt es das Element, rechnet die Tabelle, was
     kommt heraus, und wird der Knopf gezeigt? Ein einzelnes „geht nicht"
     sagt nicht, WELCHER Teil fehlt. [[fehler_trifft_mehr_als_gemeldet]] */
  sicher('Juz-Ring', () => {
    const el = document.getElementById('juzRing');
    if (!el) return '⛔ Element fehlt — alte index.html';
    if (typeof QURAN_VERSZEICHEN === 'undefined') return '⛔ quran-verszeichen.js nicht geladen';
    if (typeof juzStand !== 'function') return '⛔ juzStand() fehlt — altes js/quran.js';
    const s = juzStand();
    if (!s) return '⛔ Tabelle leer (SURAH_DATA oder Seitengrenzen fehlen)';
    const teile = [];
    teile.push(s.seiten.toFixed(2).replace('.', ',') + ' von '
      + s.einJuz.toFixed(2).replace('.', ',') + ' Seiten = ' + Math.round(s.anteil * 100) + ' %');
    /* ⛔⛔ `el.hidden` IST KEINE SICHTBARKEITSMESSUNG, sondern ein Attribut.

       Seine Handy-Diagnose vom 22.09.2026 meldete „sichtbar · Breite 0 px" —
       ein Widerspruch, der wie ein Fehler aussieht und dreimal nachgemessen
       werden musste. Beides stimmte: das Attribut war weg, und das Element
       hatte trotzdem keine Breite.

       Der Grund ist banal und steht jetzt in der Zeile: der Ring liegt auf dem
       STARTBILDSCHIRM, und die Diagnose wird in den EINSTELLUNGEN gelesen. Ein
       Element auf einem nicht aktiven Bildschirm hat Breite 0, weil sein
       Vorfahr `display:none` ist — das ist kein Defekt, sondern der Normalfall.

       Gemessen wird deshalb der Grund mit, nicht nur die Zahl:
       `offsetParent === null` heißt „hängt an einem verborgenen Vorfahren".
       ⚠️ Sichtbarkeit nur über getComputedStyle und getBoundingClientRect,
       nie über ein Attribut oder eine Klasse. [[ausfall_ist_unsichtbar_gebaut]] */
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    const breite = Math.round(r.width);
    teile.push(el.hidden ? 'Attribut hidden: JA' : 'Attribut hidden: nein');
    if (breite > 0){
      teile.push('Breite ' + breite + ' px — steht im Layout');
    } else if (el.hidden){
      teile.push('Breite 0 — weil hidden gesetzt ist');
    } else if (el.offsetParent === null && st.position !== 'fixed'){
      teile.push('Breite 0 — sein Bildschirm ist gerade nicht offen (kein Defekt; '
               + 'die Diagnose wird in den Einstellungen gelesen, der Ring steht auf Start)');
    } else if (st.display === 'none'){
      teile.push('⛔ Breite 0 — display:none am Element selbst');
    } else {
      teile.push('⛔ Breite 0, obwohl sichtbar und im Layout — das ist ein echter Befund');
    }
    return teile.join(' · ');
  });
  /* Woraus sich das rechnet — sonst steht oben eine Zahl ohne Herkunft. */
  sicher('Auswendig', () => {
    if (typeof HIFZ === 'undefined') return '—';
    const suren = Object.keys(HIFZ).filter(k => HIFZ[k]);
    const verse = (typeof HIFZ_VERSE !== 'undefined')
      ? Object.keys(HIFZ_VERSE).filter(k => HIFZ_VERSE[k]).length : 0;
    return suren.length + ' ganze Sure(n)' + (suren.length ? ' [' + suren.join(', ') + ']' : '')
      + ' · ' + verse + ' einzelne Verse';
  });
  sicher('Abgleich', () => (typeof syncPutStand === 'function') ? syncPutStand() : '—');
  sicher('Hören heute', () => {
    if (typeof hoerTag !== 'function') return '—';
    const t = hoerTag();
    return t.gesamt + ' gehört, ' + t.richtig + ' richtig · Ziel '
      + (typeof hoerTagesziel === 'function' ? hoerTagesziel() : '?');
  });

  zeilen.push('');
  zeilen.push('Feiern heute:');
  let feiern = [];
  /* ⛔ Ohne Meldung waere ein Fehler hier die schlimmste Sorte: die Karte
     zeigte dann „(noch keine)" — also einen BEFUND, wo in Wahrheit die
     Messung ausgefallen ist. [[leere_liste_ist_keine_messung]] */
  try { feiern = (typeof feierProtokoll === 'function') ? feierProtokoll() : []; }
  catch (e){ stillerFehler('Diagnose: Feier-Protokoll', e); }
  if (!feiern.length) zeilen.push('  (noch keine)');
  else feiern.forEach(z => zeilen.push('  ' + z.uhr + '  ' + z.anlass + '  @ ' + z.wo
    + (z.fehler ? '  ⛔ ' + z.fehler : '')));

  zeilen.push('');
  zeilen.push('Geh-Modus heute:');
  let geh = [];
  /* ⛔ Gleiche Falle wie oben: „(nicht gelaufen)" waere sonst eine Aussage
     ueber den Geh-Modus, obwohl sie eine ueber das Auslesen ist. */
  try { geh = (typeof gehProtokollZeilen === 'function') ? gehProtokollZeilen() : []; }
  catch (e){ stillerFehler('Diagnose: Geh-Protokoll', e); }
  if (!geh.length) zeilen.push('  (nicht gelaufen)');
  else {
    const woerter = geh.filter(z => z.was === 'wort');
    const stumm   = woerter.filter(z => z.sprach === false).length;
    const dunkel  = geh.filter(z => z.sichtbar === 'hidden').length;
    zeilen.push('  ' + woerter.length + ' Wörter · ' + stumm + ' ohne Ton · '
      + dunkel + ' bei ausgeschaltetem Bildschirm');
    /* Nur die letzten acht Zeilen — der Rest passt auf kein Bildschirmfoto. */
    geh.slice(-8).forEach(z => zeilen.push('  ' + z.uhr + '  ' + z.was + '  ' + z.sichtbar
      + (z.sprach === false ? '  ⛔ stumm' : '')));
  }

  /* ---------- Aufgebrauchte Eselsbrücken (09.09.2026) ----------
     ⛔⛔ Elias: „bei dem wort stern da habe ich alle 3 vorschläge damals schon
     als unbrauchbar markiert. scheinbar hast du alle eselsbrücken gemacht aber
     sie nicht ersetzt bzw live gemacht."
     Seine Ablehnungen stehen nur in SEINEM Browser — ohne diese Zeilen erfährt
     niemand je, für welches Wort eine neue Eselsbrücke fällig ist. Ein
     Bildschirmfoto der Karte genügt jetzt. [[einzeln_frei_ist_nur_im_browser]] */
  zeilen.push('');
  try {
    const g = (typeof vorschlaegeAbgelehntGesamt === 'function') ? vorschlaegeAbgelehntGesamt() : null;
    const leer = (typeof vorschlaegeAufgebraucht === 'function') ? vorschlaegeAufgebraucht() : [];
    if (!g) zeilen.push('Eselsbrücken: — (Zählung fehlt)');
    else {
      zeilen.push('Eselsbrücken abgelehnt: ' + g.ablehnungen + ' bei ' + g.woerter + ' Wörtern');
      /* ⭐ Verwaiste Marken sichtbar machen (09.09.2026): eine Ablehnung von
         damals zeigt auf eine Nummer, an der heute ein anderer Text steht.
         Ohne diese Zeile sieht das Verschwinden einer Marke wie ein Fehler
         aus. [[eingefrorenes_feld_ist_kein_zustand]]

         ⛔ ÜBERHOLT am 20.09.2026: Hier stand „⚠️ N von M Marken zeigen ins
         Leere — der Text an der Stelle hat sich geändert". Das war MEINE
         Formulierung, und sie liest sich wie ein Schaden. Nachgemessen (Elias:
         „kümmere dich um die eselsbrücken"): von seinen 45 Ablehnungen steht
         KEIN einziger Text mehr irgendwo im Bestand — nicht an der Nummer,
         nicht unter einer anderen, nicht bei einem anderen Wort, auch nicht
         nach dem Angleichen von Anführungszeichen und Leerraum. Die Commits
         sagen, warum: fdc1f33 („25 abgelehnte Eselsbruecken ersetzt", v324)
         und ba10bff („zehn abgelehnte … ersetzt", v513). Eine verwaiste Marke
         ist hier also die QUITTUNG für erledigte Arbeit.

         ⚠️ Die Zeile behauptet trotzdem nicht mehr, als sie weiß: verwaist
         heißt „der abgelehnte Text steht für dieses Wort nicht mehr in der
         Liste". Warum er verschwand, weiß die App nicht. */
      const vm = (typeof vorschlaegeVerwaisteMarken === 'function') ? vorschlaegeVerwaisteMarken() : null;
      if (vm && vm.verwaist)
        zeilen.push('  ℹ️ ' + vm.verwaist + ' von ' + vm.gesamt + ' abgelehnten Texten stehen für ihr Wort nicht mehr in der Liste — sie wurden ersetzt');
      /* ⭐ Die Vorwarnung: Wörter mit nur EINEM Vorschlag sind der nächste
         Stern-Fall. Heute sind es null in seinem Bestand — steht hier je eine
         Zahl, ist eine zweite Eselsbrücke fällig, BEVOR er sie braucht. */
      const knapp = (typeof vorschlaegeKnapp === 'function') ? vorschlaegeKnapp() : [];
      if (knapp.length){
        zeilen.push('  ⚠️ nur EIN Vorschlag (nächster Stern-Fall): ' + knapp.length + ' Wörter');
        knapp.slice(0, 8).forEach(w => zeilen.push('    ' + w.ar + '  ' + w.de));
        if (knapp.length > 8) zeilen.push('    … und ' + (knapp.length - 8) + ' weitere');
      }
      if (!leer.length) zeilen.push('  kein Wort ist aufgebraucht — überall steht noch einer offen');
      else {
        zeilen.push('  AUFGEBRAUCHT (alle Vorschläge weg) — hier fehlt eine neue:');
        leer.slice(0, 12).forEach(w => zeilen.push('    ' + w.ar + '  ' + w.de + '  (' + w.anzahl + ' Vorschläge, alle weg)'));
        if (leer.length > 12) zeilen.push('    … und ' + (leer.length - 12) + ' weitere');
      }
    }
  } catch (e){ stillerFehler('Diagnose: Eselsbrücken-Zählung', e); zeilen.push('Eselsbrücken: — (Zählung ausgefallen)'); }

  /* ---------- Geschluckte Fehler (09.09.2026) ----------
     ⭐⭐ Der Abschnitt, der den Konfetti-Fall in einer Zeile geloest haette.
     Er steht ZULETZT und damit unten auf dem Bildschirmfoto — davor stehen
     die Werte, die man in jedem Fall braucht. Ist er leer, ist das eine
     echte Aussage: seit dem Start ist kein Fehler geschluckt worden.
     [[ausfall_ist_unsichtbar_gebaut]] */
  /* ⛔ Hier stand die Zeile „Ton-Protokoll: N Zeilen". Das Protokoll ist am
     22.09.2026 entfernt worden (js/quran-audio.js), die Zeile mit ihm. */

  zeilen.push('');
  zeilen.push('Geschluckte Fehler seit dem Start:');
  let still = [];
  try { still = (typeof stilleFehlerZeilen === 'function') ? stilleFehlerZeilen() : ['  — (Protokoll fehlt)']; }
  catch (e){ still = ['  — (Protokoll unlesbar: ' + (e && e.message) + ')']; }
  if (!still.length) zeilen.push('  (keine — gut)');
  else stilleFehlerFuerKarte(still).forEach(z => zeilen.push(z));

  return zeilen.join('\n');
}

/* ⛔⛔ DIE KARTE MUSS AUF EIN BILDSCHIRMFOTO PASSEN (09.09.2026).
 *
 * Sie ist Elias' einziger Kanal: er fotografiert sie und schickt das Bild.
 * Bei 375 px Breite belegt sie 674 von 812 px — knapp, gemessen. Das
 * Ringprotokoll fasst aber bis zu 30 Einträge, und die stehen ganz unten.
 * Kämen sie alle, wäre die Karte doppelt so lang wie der Bildschirm, und
 * ausgerechnet in dem Moment, in dem sie am meisten zu sagen hat, wäre sie
 * nicht mehr in einem Bild zu erfassen.
 *
 * ⭐ Die Zahl steht trotzdem vollständig da — oben in der Warnzeile und hier
 * im „… und N weitere". Gekürzt wird die Liste, nicht die Auskunft.
 * [[zwischenstand_wird_nicht_mitgebaut]] */
const KARTE_FEHLER_MAX = 6;
function stilleFehlerFuerKarte(zeilen, max = KARTE_FEHLER_MAX){
  const alle = Array.isArray(zeilen) ? zeilen : [];
  if (alle.length <= max) return alle.slice();
  return alle.slice(0, max)
    .concat(['  … und ' + (alle.length - max) + ' weitere (die neuesten stehen oben)']);
}

document.getElementById('btnDiagnose')?.addEventListener('click', ()=>{
  const kasten = document.getElementById('diagnoseText');
  const knopf  = document.getElementById('btnDiagnose');
  if (!kasten) return;
  /* ⚠️ `hidden` als KLASSE, nicht als Attribut — die App führt beides, und die
     Klasse `.hidden` gewinnt gegen ein `display` aus der Regel darüber.
     [[hidden_verliert_gegen_display]] */
  const zu = kasten.classList.contains('hidden');
  if (zu) kasten.textContent = diagnoseText();
  kasten.classList.toggle('hidden', !zu);
  if (knopf) knopf.textContent = zu ? 'Verbergen' : 'Anzeigen';
  /* Die Weitergabe-Knöpfe erscheinen mit dem Text und verschwinden mit ihm. */
  document.getElementById('diagnoseKnoepfe')?.classList.toggle('hidden', !zu);
});

/* ---------- ⭐ Die Diagnose weitergeben (15.09.2026) ----------

   Elias: „es sollte bei dieser diagnose auch einen knopf geben wo ich dir die
   ganze diagnose einfach per knopf zuschicken kann in der app."

   ⛔ Die App hat kein Backend und kann nichts verschicken — sie kann den Text
   nur bereitlegen. Zwei Wege, beide ohne Bildschirmfoto:
     „Kopieren" in die Zwischenablage, dann einfügen wo er will,
     „Teilen"    über den Teilen-Dialog des Geräts (nur wo es ihn gibt).

   ⚠️ `navigator.clipboard` gibt es nur in sicheren Kontexten und kann trotzdem
   abgelehnt werden (Fokus, Berechtigung). Deshalb der Rückfall über ein
   verstecktes Textfeld und `execCommand` — veraltet, aber es ist der einzige
   Weg, der auch dann noch greift. Ohne ihn stünde am Ende ein Knopf, der
   nichts tut und nichts sagt. [[ausfall_ist_unsichtbar_gebaut]] */
/** Was NICHT auf die sichtbare Karte passt, aber mit zu Claude soll.
 *
 *  ⛔ Zurzeit ist das NICHTS. Bis zum 22.09.2026 hing hier das Ton-Protokoll
 *  des Rezitators; es ist mit seiner Baustelle weggefallen. Die Funktion
 *  bleibt stehen, weil sie an drei Stellen hängt („Schicken", „Kopieren",
 *  „Teilen") und der nächste Anhang genau hier hineingehört — sie zu
 *  entfernen hieße, dieselben drei Stellen zweimal anzufassen.
 *  ⛔ Wirft nie. */
function diagnoseAnhang(){
  try {
    return '';
  } catch (e){
    if (typeof stillerFehler === 'function') stillerFehler('diagnoseAnhang', e);
    return '';
  }
}

async function diagnoseInZwischenablage(){
  const text = (document.getElementById('diagnoseText')?.textContent || diagnoseText()) + diagnoseAnhang();
  try {
    if (navigator.clipboard && window.isSecureContext){
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e){ /* weiter zum Rückfall */ }
  try {
    const feld = document.createElement('textarea');
    feld.value = text;
    feld.setAttribute('readonly', '');
    feld.style.cssText = 'position:fixed;top:-1000px;opacity:0;';
    document.body.appendChild(feld);
    feld.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(feld);
    return ok;
  /* ⛔ `false` ist hier KEIN plausibler Messwert, sondern die ehrliche
     Antwort: „das Kopieren hat nicht geklappt". Der Aufrufer schreibt sie
     sofort in den Knopf, Elias sieht es also. Gemeldet wird trotzdem —
     scheitert auch der Rueckfallweg, will ich in der Diagnose sehen, woran.
     [[ausfall_ist_unsichtbar_gebaut]] */
  } catch (e){
    if (typeof stillerFehler === 'function') stillerFehler('diagnoseInZwischenablage/execCommand', e);
    return false;
  }
}

document.getElementById('btnDiagnoseKopieren')?.addEventListener('click', async (e)=>{
  const knopf = e.currentTarget;
  const ok = await diagnoseInZwischenablage();
  /* ⛔ Die Rückmeldung steht im Knopf selbst, nicht in einem Toast: wer gerade
     auf den Knopf gesehen hat, sieht sie dort auch. */
  knopf.textContent = ok ? 'Kopiert ✓' : 'Ging nicht — bitte markieren';
  setTimeout(()=>{ knopf.textContent = 'Kopieren'; }, 2600);
});

/* ---------- ⭐⭐ „An Claude schicken" (15.09.2026) ----------

   Elias, nachdem er mir die Diagnose zweimal abfotografiert hatte und beide
   Male der Text abgeschnitten war: „der soll direkt zu dir gehen das ich
   einfach nur sagen muss hab die diagnose geschickt."

   Der Weg: PUT auf /api/diagnose, dieselbe Cloudflare-Ablage wie beim
   Lernstand. Claude liest sie mit `node werkzeuge/diagnose-holen.mjs`.

   ⛔ Der Knopf sagt, was WIRKLICH passiert ist. Ein „Geschickt ✓", das auch
   bei einem Fehler erscheint, ist schlimmer als kein Knopf: Elias sagt dann
   „hab die diagnose geschickt", und auf meiner Seite liegt nichts.
   [[ausfall_ist_unsichtbar_gebaut]] */
document.getElementById('btnDiagnoseSenden')?.addEventListener('click', async (e)=>{
  const knopf = e.currentTarget;
  const text = (document.getElementById('diagnoseText')?.textContent || diagnoseText()) + diagnoseAnhang();
  const zurueck = () => setTimeout(()=>{ knopf.textContent = 'An Claude schicken';
                                         knopf.disabled = false; }, 3200);
  knopf.disabled = true;
  knopf.textContent = 'Wird geschickt …';
  try {
    /* ⛔⛔ DIE GERÄTEKENNUNG MUSS MIT — sonst löscht das zweite Gerät das erste.
       Bis zum 22.09.2026 lag die Diagnose unter `diagnose:<mailadresse>`, und
       `put()` überschreibt: Elias schickte erst vom Tablet (Serverzeit
       20:23:10Z), dann vom Handy (20:37:37Z), und der Tablet-Bericht war weg.
       Mein Baufehler, nicht seiner.
       ⭐ `zeitGeraet()` gibt es schon (js/zeitmessung.js) und sie wird bewusst
       NICHT abgeglichen (js/sync.js Zeile 125) — genau deshalb ist sie je
       Gerät eindeutig und hier die richtige Kennung. Eine zweite zu würfeln
       wäre eine zweite Wahrheit über dasselbe Gerät.
       ⚠️ Fehlt die Funktion (alte Fassung im Cache), geht der Kopf leer raus
       und der Server fällt auf den alten Schlüssel zurück — lieber eine
       Diagnose ohne Gerätenamen als gar keine. */
    const kopfzeilen = { 'content-type': 'text/plain; charset=utf-8' };
    if (typeof zeitGeraet === 'function'){
      try { kopfzeilen['X-Geraet'] = zeitGeraet(); } catch(e){
        console.warn('[diagnose] Gerätekennung nicht lesbar:', e && e.message);
      }
    }
    const antwort = await fetch('/api/diagnose', {
      method: 'PUT',
      headers: kopfzeilen,
      body: text
    });
    if (antwort.ok){
      knopf.textContent = 'Geschickt ✓ — sag Claude Bescheid';
    } else {
      /* Die Zahl mitgeben: 401 heisst „nicht angemeldet", 404 „Funktion nicht
         da" — zwei ganz verschiedene Ursachen, und beide sieht man sonst nicht. */
      let grund = '';
      try { const d = await antwort.json(); grund = d && d.fehler ? ' (' + d.fehler + ')' : ''; }
      catch (x){ /* keine JSON-Antwort */ }
      knopf.textContent = 'Ging nicht: ' + antwort.status + grund;
    }
  } catch (err){
    /* Offline oder kein Netz — das ist der haeufigste Fall und kein Fehler. */
    knopf.textContent = 'Kein Netz — bitte „Kopieren"';
  }
  zurueck();
});

/* Der Teilen-Knopf erscheint nur, wenn das Gerät ihn wirklich anbietet.
   Auf dem PC gibt es `navigator.share` meist nicht — ein Knopf, der dort
   nichts tun kann, wäre schlimmer als keiner. */
(function teilenKnopfVorbereiten(){
  const knopf = document.getElementById('btnDiagnoseTeilen');
  if (!knopf || typeof navigator.share !== 'function') return;
  knopf.classList.remove('hidden');
  knopf.addEventListener('click', async ()=>{
    const text = (document.getElementById('diagnoseText')?.textContent || diagnoseText()) + diagnoseAnhang();
    try {
      await navigator.share({ title: 'Vokabeltrainer — Diagnose', text });
    } catch (e){
      /* Abbrechen ist kein Fehler: wer den Dialog wegwischt, will nichts sehen. */
      if (e && e.name !== 'AbortError')
        knopf.textContent = 'Ging nicht';
      setTimeout(()=>{ knopf.textContent = 'Teilen'; }, 2600);
    }
  });
})();

/* ---------- App aktualisieren ----------
   Notausgang aus einem Kreislauf, in dem Elias am 30.07.2026 festhing: Die
   Ziehgeste zum Aktualisieren war kaputt, also kam kein neuer Stand an — auch
   nicht der Fix für die Geste. In der installierten App gibt es weder
   Adressleiste noch Neuladen-Knopf des Browsers.

   Es reicht NICHT, einfach `location.reload()` zu rufen: der Service Worker
   liefert seit v27 zwar Netz zuerst, aber der HTTP-Cache des Browsers ist eine
   zweite, stillere Ebene darunter. Genau daran ist beim Prüfen zweimal ein
   scheinbar alter Stand entstanden, obwohl der Server längst das Neue auslieferte.
   Deshalb wird jede eingebundene Datei einzeln mit `cache:'reload'` geholt —
   das entwertet ihren HTTP-Cache-Eintrag — und danach neu geladen. */
document.getElementById('btnAktualisieren').addEventListener('click', async ()=>{
  const knopf = document.getElementById('btnAktualisieren');
  knopf.disabled = true;
  knopf.textContent = 'lädt …';
  try {
    const dateien = [...document.querySelectorAll('script[src]')]
      .map(s => s.getAttribute('src'))
      .filter(s => s && !/^https?:/.test(s))
      .concat(['index.html', 'manifest.json']);
    /* Einzeln und mit abgefangenem Fehler: eine Datei, die gerade nicht
       erreichbar ist, darf das Aktualisieren nicht verhindern.
       ⛔ Gemeldet wird sie trotzdem. Genau hier entsteht sonst der Fall, an
       dem Elias am 18.08.2026 stundenlang Fehler gemeldet hat, die laengst
       behoben waren: der Knopf sagt „fertig", eine Datei blieb aber alt, und
       niemand erfaehrt welche. [[alte_fassung_beim_nutzer]] */
    for (const d of dateien){
      try { await fetch(d, { cache: 'reload' }); }
      catch(e){ stillerFehler('Aktualisieren: ' + d, e); }
    }
    /* Den Service-Worker-Cache mitnehmen, sonst liefert er beim nächsten
       Offline-Start weiter den alten Stand. */
    if ('caches' in window){
      const namen = await caches.keys();
      await Promise.all(namen.map(n => caches.delete(n)));
    }
  } catch (e) {
    console.warn('Aktualisieren nur teilweise möglich:', e);
  }
  location.reload();
});

/* ---------- Automatische Sicherung ----------
   Elias am 29.07.2026: "Außerdem sollte die Fortschrittssicherung automatisch
   immer passieren."

   Was hier automatisch geht und was nicht, ist wichtig zu trennen:
   Eine DATEI kann die App nicht von sich aus schreiben — jeder Download braucht
   eine Nutzergeste, sonst blockt der Browser. Automatisch geht deshalb eine
   Sicherung IM GERÄT: derselbe Datenstand, unter einem eigenen Schlüssel im
   IndexedDB, unabhängig von den laufenden localStorage-Einträgen.

   Was das rettet und was nicht — ehrlich, damit niemand sich in falscher
   Sicherheit wiegt:
     ✓ versehentliches „Fortschritt zurücksetzen"
     ✓ ein kaputtgeschriebener localStorage-Eintrag
     ✗ geleerte Browserdaten, neues Handy, anderer Browser
   Für den zweiten Fall braucht es weiterhin die Datei — deshalb bleibt der
   Knopf „Fortschritt sichern" stehen und die Notiz darunter sagt es. */
const AUTO_SICHERUNG_KEY = 'auto-sicherung';

async function sichereAutomatisch(grund){
  /* js/rettung.js holt gerade den guten Stand, oder der jetzige ist unlesbar: die gute Sicherung bleibt. */
  if (rettungLaeuft || !rettungLesbar('vt_progress', localStorage.getItem('vt_progress'))) return;
  try {
    const db = await paketDbOeffnen();
    await new Promise((fertig, fehler)=>{
      const t = db.transaction(PAKET_STORE, 'readwrite');
      t.objectStore(PAKET_STORE).put(
        Object.assign(baueSicherung(), { grund, automatisch: true }), AUTO_SICHERUNG_KEY);
      t.oncomplete = ()=>{ fertig(); db.close(); };
      t.onerror    = ()=>{ fehler(t.error); db.close(); };
    });
  } catch (e) {
    /* Bewusst still: eine fehlgeschlagene Hintergrundsicherung darf den
       Lernfluss nicht mit einer Meldung unterbrechen. Sie steht in der Konsole,
       falls jemand nachsieht. */
    console.warn('Automatische Sicherung nicht möglich:', e);
  }
}

/* `visibilitychange` statt `beforeunload`: Auf Android wird eine App oft gar
   nicht "verlassen", sondern nur weggewischt — `beforeunload` feuert dann
   nicht. `hidden` ist das einzige Ereignis, auf das bei mobilen Browsern
   Verlass ist. Zusätzlich beim Rundenende, weil dort der meiste Fortschritt
   auf einmal entsteht. */
document.addEventListener('visibilitychange', ()=>{
  if (document.visibilityState === 'hidden') sichereAutomatisch('App in den Hintergrund');
});
window.addEventListener('pagehide', ()=>sichereAutomatisch('Seite verlassen'));


/* ---------- Vokabelpaket ----------
   Holt alle acht Lehrwerke auf dieses Geraet, ohne dass arabicroots'
   Datenbankarbeit im oeffentlichen Repo stehen muss. Die Datei baut Elias
   lokal mit `node werkzeuge/baue-vokabelpaket.mjs`; Hintergrund und
   Speicherweg stehen in js/vokabelpaket.js.

   Anders als "Sicherung einlesen" wird hier NICHTS ersetzt: das Paket bringt
   nur Vokabeln mit, Boxen und Eselsbruecken bleiben unberuehrt. Deshalb auch
   keine Rueckfrage und kein Neustart. */
function zeigePaketStand(){
  const ziel = document.getElementById('paketStand');
  if (!ziel) return;
  if (typeof PAKET_STAND !== 'undefined' && PAKET_STAND){
    const wann = PAKET_STAND.erzeugt ? PAKET_STAND.erzeugt.slice(0,10) : 'unbekannt';
    ziel.textContent = `${PAKET_STAND.buecher} Bücher, ${PAKET_STAND.vokabeln} Vokabeln — Stand ${wann}`;
  } else {
    ziel.textContent = 'Alle acht Lehrwerke auf dieses Gerät holen';
  }
}

document.getElementById('btnPaketLaden').addEventListener('click', ()=>{
  document.getElementById('paketDatei').click();
});

document.getElementById('paketDatei').addEventListener('change', async (e)=>{
  const datei = e.target.files && e.target.files[0];
  e.target.value = '';                        // damit dieselbe Datei erneut geht
  if (!datei) return;
  try {
    toast('Lese Vokabelpaket …');
    const paket = await paketEinlesen(datei);
    await paketUebernehmen(paket);
    zeigePaketStand();
    if (typeof renderChapterFilterChips === 'function') renderChapterFilterChips();
    if (typeof renderHome === 'function') renderHome();
    toast(`${PAKET_STAND.buecher} Bücher, ${PAKET_STAND.vokabeln} Vokabeln eingelesen.`);
  } catch (err){
    toast(err.message || 'Das Vokabelpaket liess sich nicht einlesen.');
  }
});

/* Beim Start anzeigen, was auf diesem Geraet liegt - erst wenn das Paket
   wirklich gelesen ist, sonst stuende dort immer der Leertext. */
if (typeof PAKET_BEREIT !== 'undefined') PAKET_BEREIT.then(zeigePaketStand);

/* ---------- Akzentfarbe waehlen (20.08.2026) ----------
   Elias hat aus acht Vorschlaegen fuenf behalten. Die Kacheln stehen in
   index.html; hier haengt nur die Bedienung dran.

   ⭐ Kein Neuaufbau der Oberflaeche: die Farbe wirkt ueber CSS-Variablen am
   <html>, also aendert sich alles gleichzeitig und ohne dass eine laufende
   Uebung ihren Stand verliert. Dasselbe Prinzip wie bei der Wurzelfaerbung. */
function zeichneFarbwahl(){
  const kasten = document.getElementById('farbwahl');
  if (!kasten) return;
  const jetzt = SETTINGS.akzentFarbe || '#ff1744';
  kasten.querySelectorAll('.farbe').forEach(b =>
    b.setAttribute('aria-checked', b.dataset.hex === jetzt ? 'true' : 'false'));
}

(function(){
  const kasten = document.getElementById('farbwahl');
  if (!kasten) return;
  kasten.addEventListener('click', (e) => {
    const b = e.target.closest('.farbe');
    if (!b) return;
    const hex = b.dataset.hex;
    if (!hex || hex === (SETTINGS.akzentFarbe || '#ff1744')) return;
    SETTINGS.akzentFarbe = wendeAkzentfarbeAn(hex);
    saveSettings();
    zeichneFarbwahl();
    const name = (b.querySelector('.farbe-name') || {}).textContent || hex;
    toast('Akzentfarbe: ' + name);
  });
})();

/* Flächenfarbe (30 %), 24.11.2026 aus Talib übernommen (Elias: „auch die flächenfarben“): dieselben Knöpfe wie
   bei der Akzentfarbe. Das Feld zeigt die Fläche so, wie sie auf dem Grund wirkt (Ton zu 35 % in die Fläche
   gemischt); „Grau“ zeigt die Fläche ohne Ton. */
function zeichneFlaechenwahl(){
  const kasten = document.getElementById('flaechenwahl');
  if (!kasten || typeof FLAECHEN_FARBEN === 'undefined') return;
  const jetzt = FLAECHEN_FARBEN.some(f => f.id === SETTINGS.flaeche) ? SETTINGS.flaeche : FLAECHE_VORGABE;
  if (!kasten.children.length){
    kasten.innerHTML = FLAECHEN_FARBEN.map(f =>
      '<button class="farbe" type="button" role="radio" data-flaeche="' + f.id + '" title="' + f.name + '">'
      + '<span class="farbe-feld" style="background:' + (f.ton ? 'color-mix(in srgb, #1b1b1e, ' + f.ton + ' 35%)' : '#2a2a2f') + ';outline:1px solid var(--border)"></span>'
      + '<span class="farbe-name">' + f.name + '</span></button>').join('');
    kasten.addEventListener('click', (e) => {
      const b = e.target.closest('.farbe');
      if (!b) return;
      SETTINGS.flaeche = wendeFlaecheAn(b.dataset.flaeche);
      saveSettings();
      zeichneFlaechenwahl();
    });
  }
  kasten.querySelectorAll('.farbe').forEach(b =>
    b.setAttribute('aria-checked', b.dataset.flaeche === jetzt ? 'true' : 'false'));
}
zeichneFlaechenwahl();

/* ⛔ Die Sicherungsdatei kann von jemand anderem kommen. Ein < oder " in einem Wert käme sonst als Programmcode in die Seite
   (24.12.2026, in Talib im Browser gemessen). Beide Zeichen werden beim Zurückholen ersetzt; in Notizen steht danach ‹ und ”. */
function sicherungSauber(v){
  if (typeof v === 'string') return v.replace(/</g, '‹').replace(/"/g, '”');
  if (Array.isArray(v)) return v.map(sicherungSauber);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [sicherungSauber(k), sicherungSauber(x)]));
  return v;
}
function sicherungWert(roh){
  try { return JSON.stringify(sicherungSauber(JSON.parse(roh))); } catch (e){ return sicherungSauber(roh); }
}
