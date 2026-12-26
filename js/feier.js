/* feier.js -- Meilensteine und Rueckmeldung
   Teil der App-Logik; wird in index.html in fester Reihenfolge geladen und
   teilt sich mit den uebrigen js/-Dateien den globalen Namensraum.

   ===================== Warum es dieses Modul gibt =====================
   Elias' Wunsch vom 29.07.2026, woertlich: "Wenn man zum Beispiel eine Woche
   lang dauerhaft gelernt hat, dann kommt zum Beispiel Konfetti … Wenn man
   fuenfmal hintereinander bei den Karteikarten richtig war, dann kann auch so
   eine schoene Animation kommen, damit man Dopamin ausstoesst." Am 30.07.
   nachgereicht: "gerne auch insgesamt mehr Animationen in der App oder coole
   visuelle Effekte, sei da kreativ."

   ⭐ UND DIE LEITLINIE, DIE ER SELBST GESCHAERFT HAT, als ich einen Effekt bei
   jeder Karte vorgeschlagen hatte: "das ist eine richtig schlechte idee, mach
   das bitte nicht. in dieser app soll nichts nerven. im gegenteil, sie soll
   spass machen."

   Deshalb die Regel, an der jeder Eintrag unten gemessen wird: EINE ANIMATION
   MUSS ETWAS BEDEUTEN. Elias hat an manchen Tagen 148 faellige Karten - ein
   Effekt, der bei jeder feuert, ist nach zehn Minuten kein Dopamin mehr,
   sondern eine Bremse. Also Meilensteine und echte Rueckmeldung, keine Deko.

   ===================== Bauform =====================
   Eine TABELLE von Anlaessen, kein Code je Effekt - dieselbe Bauform, die Elias
   beim Satz-Modus und bei den Uebungsmodi verlangt hat. Ein neuer Anlass ist ein
   Eintrag in FEIER_ANLAESSE, und die Ausloeser im uebrigen Code rufen alle
   dieselbe Funktion `feiere(anlass, daten)`.

   ===================== Drei technische Auflagen =====================
   1. KEIN FREMDCODE. Das Konfetti ist auf <canvas> selbst gezeichnet.
   2. REDUCED_MOTION wird UEBERALL geprueft. Wer Animationen reduziert haben
      will, bekommt den Endzustand sofort und keinen Effekt.
   3. ⚠️ EIN EFFEKT DARF NIE DEN ENDZUSTAND TRAGEN. Bei unsichtbarer Seite
      feuert `requestAnimationFrame` nicht - genau daran hat die Statistik
      einmal dauerhaft 0 gezeigt. Alles hier ist reine Zutat: nimmt man dieses
      Modul weg, bleibt die App vollstaendig funktionsfaehig.
   4. Meilensteine feiern EINMAL. Der 7-Tage-Konfetti darf nicht bei jedem Start
      des siebten Tages wiederkommen; erreichte Meilensteine stehen in einem
      eigenen localStorage-Schluessel.
   ===================================================================== */

const FEIER_KEY = 'vt_feiern';
let FEIERN = LS.get(FEIER_KEY, {});
const feierMerken = (marke) => { FEIERN[marke] = todayStr(0); LS.set(FEIER_KEY, FEIERN); };

/* Serien-Meilensteine. Sieben ist Elias' eigener Vorschlag; die uebrigen sind
   die naheliegende Fortsetzung und bewusst weit auseinander - ein Meilenstein
   alle drei Tage waere keiner mehr. */
const SERIE_MEILEN = [7, 14, 30, 100];

/* ---------- Werkzeuge ---------- */

/* Eine Schicht ueber der ganzen App, in der Effekte leben. Sie faengt keine
   Klicks ab (pointer-events:none in der CSS) - ein Effekt darf das Bedienen
   nicht blockieren. */
function feierBuehne(){
  let el = document.getElementById('feierBuehne');
  if (!el){
    el = document.createElement('div');
    el.id = 'feierBuehne';
    el.className = 'feier-buehne';
    document.body.appendChild(el);
  }
  return el;
}

/* Kurze Einblendung in der Mitte. `stufe` steuert nur die Groesse: 'gross' fuer
   den Tagesabschluss, 'mittel' fuer eine Runde, 'klein' fuer alles andere. */
function feierBanner(text, unterzeile, stufe){
  const b = document.createElement('div');
  b.className = 'feier-banner feier-' + (stufe || 'klein');
  b.innerHTML = `<div class="fb-text">${escapeHtml(text)}</div>`
    + (unterzeile ? `<div class="fb-sub">${escapeHtml(unterzeile)}</div>` : '');
  const buehne = feierBuehne();
  buehne.appendChild(b);
  feierBannerPlatz(b, buehne);
  /* Der Effekt entfernt sich selbst. Ohne das sammeln sich die Knoten an, und
     nach einer langen Sitzung liegen hundert unsichtbare Banner im Baum. */
  setTimeout(()=>b.remove(), stufe === 'gross' ? 2600 : 1700);
}

/* ---------- Zwei Banner zur selben Zeit liegen nicht aufeinander ----------

   Elias am 02.10.2026, nach einer Karte, die aus Box 5 in Box 4 gefallen war
   und wieder in Box 5 kam: „dabei haben sich zwei benachrichtigungen überlappt
   einmal müsste es ‚sitzt' und ‚zurück' oder sowas sein. das soll jedenfalls
   nicht so sein. fix das"

   ⛔ Die Ursache: JEDES Banner sitzt per CSS auf derselben Stelle (left:50%,
   top:38%). 'box-5' und 'wort-zurueck' feuern in derselben Antwort — und
   genauso 'runde-fertig' mit 'alles-faellig' oder ein Tagesziel mit
   'tag-komplett'. Die Regel gilt deshalb für JEDES Paar und steht hier, am
   einzigen Ort, an dem ein Banner entsteht — nicht bei den zwei Anlässen, an
   denen es aufgefallen ist. [[allgemeine_regel_statt_listeneintrag]]

   Beide Meldungen bleiben, jede so lange wie bisher: steht an der Stelle des
   neuen Banners noch eines, rückt das neue UNTER das tiefste. Ein Banner
   allein sitzt weiter genau dort, wo es immer saß.

   ⚠️ `offsetTop`/`offsetHeight`, nicht getBoundingClientRect(): das sind
   Layoutwerte, die die laufende Animation (scale .82 → 1.04 → 1) nicht
   verfälscht. Wegen `transform:translate(-50%,-50%)` ist `offsetTop` die
   MITTE des Banners, nicht seine Oberkante — hängt also an der CSS-Regel
   `.feier-banner` in index.html (bewacht von test-feier-banner.mjs). */
const FEIER_BANNER_ABSTAND = 14;
function feierBannerPlatz(neu, buehne){
  const h = neu.offsetHeight;
  if (!h) return;                         // kein Layout (Bühne verborgen): nichts zu rücken
  const oben = neu.offsetTop - h / 2, unten = neu.offsetTop + h / 2;
  let tiefste = null, belegt = false;
  buehne.querySelectorAll('.feier-banner').forEach(a => {
    if (a === neu) return;
    const aOben = a.offsetTop - a.offsetHeight / 2, aUnten = a.offsetTop + a.offsetHeight / 2;
    if (aOben < unten + FEIER_BANNER_ABSTAND && aUnten > oben - FEIER_BANNER_ABSTAND) belegt = true;
    if (tiefste === null || aUnten > tiefste) tiefste = aUnten;
  });
  if (belegt) neu.style.top = (tiefste + FEIER_BANNER_ABSTAND + h / 2) + 'px';
}

/* Ein kleiner Chip, der aufsteigt und verblasst - fuer die Serie („5× richtig“).
   Er startet dort, wo das Auge schon ist: an der Karte. */
function feierChip(text, ton){
  const chip = document.createElement('div');
  chip.className = 'feier-chip' + (ton ? ' feier-chip-' + ton : '');
  chip.textContent = text;
  const karte = document.getElementById('flashcard');
  const r = karte ? karte.getBoundingClientRect() : null;
  /* ⚠️ Auf `r.width > 0` pruefen, nicht nur auf `karte`. Ein verborgenes Element
     EXISTIERT und liefert trotzdem lauter Nullen - der Chip landete dadurch in
     der linken obereren Ecke, im Browser nachgemessen (left: 0px). Nur ein
     Element mit Ausdehnung ist ein brauchbarer Anker. */
  if (r && r.width > 0){
    chip.style.left = (r.left + r.width / 2) + 'px';
    chip.style.top  = (r.top + r.height * 0.28) + 'px';
  } else {
    chip.style.left = '50%';
    chip.style.top = '38%';
  }
  feierBuehne().appendChild(chip);
  setTimeout(()=>chip.remove(), 1200);
}

/* Konfetti wie am Ende einer Lektion in eshkola. Elias, 21.12.2026: „ich will das konfetti in allen apps wie bei bawzi haben“
   (Bawzi selbst hat keins, gefilmt am selben Tag; seins ist das von eshkola).

   Ein Schwung Papierstreifen platzt oben in der Mitte auf, breitet sich in einer halben Sekunde über die Breite aus und
   segelt dann langsam herunter, in Grün, Rot, Gold und Weiß, ohne zu verblassen. Selbst gezeichnet, kein Fremdcode.
   Der Ort eines Streifens hängt nur an der Zeit, nicht an der Bildrate: auf einem 120-Hz-Handy fällt er gleich schnell. */
const KONFETTI_FARBEN = ['#4b7a50', '#b8121f', '#f5b900', '#ffffff'];
function feierKonfetti(anzahl){
  if (REDUCED_MOTION) return;
  const buehne = feierBuehne();
  const cv = document.createElement('canvas');
  cv.className = 'feier-canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const B = window.innerWidth, H = window.innerHeight;
  cv.width = B * dpr; cv.height = H * dpr;
  cv.style.width = B + 'px'; cv.style.height = H + 'px';
  buehne.appendChild(cv);
  const ctx = cv.getContext('2d');

  const zufall = (a, b) => a + Math.random() * (b - a);
  const teile = Array.from({ length: anzahl || 100 }, (_, i) => {
    const winkel = zufall(0, 2 * Math.PI), kraft = Math.sqrt(Math.random());
    return {
      wx: Math.cos(winkel) * kraft * B * 0.62,             // so weit trägt ihn der Stoß
      wy: Math.sin(winkel) * kraft * H * 0.13 + H * 0.02,
      fall: H * zufall(0.17, 0.33),                        // danach sinkt er gleichmäßig, je Sekunde
      pendel: zufall(3, 12), takt: zufall(1.5, 3.5), phase: zufall(0, 6.3),
      w: zufall(11, 19), h: zufall(7, 12),
      dreh: zufall(0, 6.3), dreht: zufall(-2.5, 2.5),      // in der Ebene
      kipp: zufall(0, 6.3), kippt: zufall(4, 9) * (Math.random() < 0.5 ? -1 : 1),   // um die eigene Achse, darum mal breit, mal schmal
      farbe: KONFETTI_FARBEN[i % KONFETTI_FARBEN.length]
    };
  });

  const DAUER = 6000, BREMSE = 3.2;
  let t0 = null;
  function schritt(jetzt){
    if (t0 === null) t0 = jetzt;
    const t = (jetzt - t0) / 1000, stoss = 1 - Math.exp(-BREMSE * t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    let zuSehen = false;
    for (const p of teile){
      const x = B / 2 + p.wx * stoss + p.pendel * Math.sin(p.phase + p.takt * t) * stoss;
      const y = -8 + p.wy * stoss + p.fall * (t - stoss / BREMSE);
      if (y > H + 20) continue;
      zuSehen = true;
      ctx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
      ctx.rotate(p.dreh + p.dreht * t);
      ctx.scale(1, Math.cos(p.kipp + p.kippt * t));
      ctx.rotate(p.phase);
      ctx.fillStyle = p.farbe;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    if (zuSehen && t * 1000 < DAUER) requestAnimationFrame(schritt);
    else cv.remove();
  }
  requestAnimationFrame(schritt);
  /* ⚠️ Zweiter Weg zum Aufräumen: auf einer unsichtbaren Seite feuert `requestAnimationFrame` gar nicht, das Canvas bliebe
     sonst für immer im Baum (gemessen: sieben Aufrufe in einem verborgenen Tab, sieben Canvasse übereinander). */
  setTimeout(() => cv.remove(), DAUER + 400);
}

/* Ein Element kurz eine Klasse tragen lassen. Das `void offsetWidth` erzwingt
   den Neuaufbau - ohne das feuert dieselbe Animation zweimal hintereinander
   nicht, weil sich die Klassenliste nicht wirklich geaendert hat. */
const FEIER_PULS_KLASSEN = ['feier-rand','feier-gut','feier-zittern','feier-aufleuchten'];
function feierPuls(el, klasse, ms){
  if (!el || REDUCED_MOTION) return;
  /* ⚠️ Erst ALLE Effektklassen weg, nicht nur die eigene. Sonst tragen zwei
     Effekte gleichzeitig an demselben Element: im Browser nachgemessen stand
     nach einer richtigen und einer schnell folgenden falschen Antwort
     "ueb-satz feier-gut feier-zittern" da - der gruene Schimmer der vorigen
     Antwort lag noch auf dem Zittern der neuen. Der Aufraeum-Timer des ersten
     Effekts war einfach noch nicht gelaufen. */
  FEIER_PULS_KLASSEN.forEach(k => el.classList.remove(k));
  void el.offsetWidth;
  el.classList.add(klasse);
  setTimeout(()=>el.classList.remove(klasse), ms || 700);
}

/* ---------- Die Tabelle ----------
   `einmalig(daten)` gibt eine Marke zurueck; ist sie schon gespeichert,
   passiert nichts. Fehlt die Funktion, darf der Anlass beliebig oft feuern -
   das ist bei Rueckmeldung am Ort der Antwort richtig und bei Meilensteinen
   falsch. */
/* ⭐ K2: die Schwellen fuer 'sitzt-meilenstein'. Bewusst als eigene Liste und
   nicht als Rechnung `zahl % 25 === 0` — so laesst sich der Abstand oben
   groesser machen, ohne die Bedingung anzufassen. */
const SITZT_MEILEN = [25, 50, 75, 100, 150, 200, 300];
const FEIER_ANLAESSE = {

  /* Elias' ausdruecklicher Wunsch, und der einzige Anlass mit Konfetti. Genau
     deshalb ist es Konfetti: es soll der seltenste Effekt der App bleiben. */
  'serie-meilenstein': {
    einmalig: d => `serie-${d.tage}`,
    effekt: d => {
      feierKonfetti(d.tage >= 30 ? 140 : 90);
      feierBanner(`${d.tage} Tage in Folge`, 'Serie gehalten — weiter so.', 'gross');
    }
  },

  /* Sein zweiter ausdruecklicher Wunsch. Bewusst KEIN Konfetti: fuenf richtige
     kommen mehrmals je Sitzung, und der Meilenstein oben wuerde entwertet. */
  'fuenf-richtig': {
    effekt: d => {
      const karte = document.getElementById('flashcard');
      feierPuls(karte, 'feier-rand', 900);
      feierChip(`${d.serie}× richtig`, 'gut');
    }
  },

  /* Der wichtigste Moment je Wort - und bisher voellig unsichtbar. Wer eine
     Vokabel in Box 5 (seit v603: oder hoeher) bringt, hat sie gelernt. Einmalig je Wort: faellt sie
     spaeter zurueck und steigt wieder auf, ist das keine Premiere mehr. */
  'box-5': {
    einmalig: d => `box5-${d.id}`,
    effekt: d => {
      feierKonfetti(38);
      /* Nur Konfetti, kein Text. Elias, 25.12.2026: „kam so ein kleines runde Benachrichtigung in der Mitte … Und ich möchte das nicht haben“, dazu „Konfetti soll bleiben, die anderen beiden Meldungen auch weg“. */
    }
  },

  /* ⭐ K2 (08.09.2026). Elias: „vielleicht kann man aber noch mehr davon in
     meine app einbauen vorallem vielleicht so etwas mehr wie das konfetti oder
     so." Der Beleg dafuer, dass das kein Spielzeug ist, steht im Artefakt
     „Elf Vorschlaege zur Wahl": drei Dinge schwaechen den Leistungsabfall bei
     Daueraufmerksamkeit messbar ab — Zielsetzung, sofortige Rueckmeldung und
     grosse Anreize (Silawi, Degani & Prior 2025). Der Trainer hat alle drei.

     ⛔ Ein Wort, das abgestuerzt war und seine alte Box WIEDER erreicht, ist
     der teuerste Erfolg der App — und war bisher voellig unsichtbar. Er zaehlt
     doppelt: einmal fuer das Wort, einmal dafuer, dass jemand an einem Wort
     drangeblieben ist, das ihm entglitten war.

     ⚠️ KEIN Konfetti. Die Auflage steht oben bei 'serie-meilenstein': Konfetti
     soll der seltenste Effekt bleiben. Ein Wort zurueckzuerobern ist selten,
     aber nicht so selten wie 30 Tage Serie. */
  /* Eine zurückgeholte Karte bekommt keine Meldung mehr („Zurückerobert“, bis 26.12.2026). Elias, 25.12.2026: „kam so ein kleines runde Benachrichtigung in der Mitte … Und ich möchte das nicht haben“, dazu „Konfetti soll bleiben, die anderen beiden Meldungen auch weg“. */

  /* ⭐ K2, zweiter Anlass: der Bestand als Ganzes. Die Einzelkarte hat ihren
     Moment ('box-5'), der GESAMTSTAND hatte keinen — und der ist das, was
     ueber Monate waechst.

     ⛔ Alle 25, nicht jede Zahl: bei 215 freigeschalteten Woertern sind das
     hoechstens acht Anlaesse ueber Monate hinweg. Und `einmalig` sorgt dafuer,
     dass eine Schwelle, die schon ueberschritten war, nicht nachtraeglich
     feiert — wer heute bei 80 steht, hoert erst bei 100 wieder etwas. */
  'sitzt-meilenstein': {
    einmalig: d => `sitzt-${d.zahl}`,
    effekt: d => {
      feierKonfetti(d.zahl >= 100 ? 120 : 70);
      /* Nur Konfetti, kein Text (siehe box-5). */
    }
  },
  /* Der Wechsel in eine andere Box bekommt keinen runden Hinweis („Box 2 → 3“) mehr, bei keiner Box. Elias, 26.12.2026: „mach bei den anderen auch weg bei allen“. */

  /* ⭐ Elias am 30.07. ausdruecklich nachgefordert: "du kannst auch eine schoene
     animation machen wenn ich meine vokabel karten fuer heute geuebt habe. also
     aktuell sinds 20 karten die ich uebe pro sitzung". */
  'runde-fertig': {
    effekt: d => {
      feierKonfetti(100);
      feierBanner('Runde geschafft', `${d.karten} Karten durch.`, 'mittel');
    }
  },

  /* ⚠️ NICHT dasselbe wie die Runde, und das ist der ganze Punkt. Bei 148
     faelligen Karten sind das sieben Runden - das Tagesziel ist der seltenere
     und damit groessere Anlass. Die beiden Effekte muessen sich deutlich
     unterscheiden, sonst wirkt der grosse entwertet. Einmal je Tag. */
  'alles-faellig': {
    einmalig: () => `tag-${todayStr(0)}`,
    effekt: d => {
      feierKonfetti(160);
      feierBanner('Karten für heute geschafft', d.zahl
        ? `${d.zahl} Karten heute wiederholt.` : 'Nichts mehr fällig.', 'gross');
    }
  },

  /* Hoerverstehen hat keinen Vorrat, der leer werden koennte - die Fragen
     werden gewuerfelt. Deshalb ist die Zahl selbst das Tagesziel, und der
     Anlass ist bewusst `einmalig` je Tag: er darf weiteruben, soll aber nicht
     bei jeder weiteren Antwort wieder gefeiert werden. Kleiner als
     'alles-faellig' - Hoeren ist ein Zusatzmodus, nicht die Hauptarbeit. */
  'hoer-tagesziel': {
    einmalig: () => `hoer-${todayStr(0)}`,
    effekt: d => {
      feierKonfetti(90);
      feierBanner('Hören: Tagesziel geschafft',
        `${d.zahl} Wörter gehört, ${d.richtig} richtig.`, 'mittel');
    }
  },

  /* ⭐ Der Satzmodus, seit dem 07.09.2026 — Elias' eigener Vorschlag: „nach 13
     aufgaben könnte auch so eine animation kommen wie bei karteikarten die dann
     zeigt das man sein tagesziel erreicht hat".

     ⛔ STAERKE WIE BEIM HOEREN, nicht wie bei 'alles-faellig'. Konfetti 90 und
     Banner 'mittel' — der grosse Anlass bleibt der leere Tagesvorrat der
     Karteikarten (160 / 'gross'). Elias am 30.07.2026 zu genau dieser
     Abstufung: „sonst wirkt der grosse entwertet."

     `einmalig` je Tag, aus demselben Grund wie beim Hoeren: er darf weiteruben,
     soll aber nicht bei jeder weiteren Aufgabe wieder gefeiert werden. */
  'satz-tagesziel': {
    einmalig: () => `satz-${todayStr(0)}`,
    effekt: d => {
      feierKonfetti(90);
      feierBanner('Satzmodus: Tagesziel geschafft',
        /* v613: seit v606 ist ein Satz-Tag EIN Teil — „jede Übungsart einmal"
           stimmte nur für beide Teile zusammen. */
        `${d.zahl} Aufgaben, ${d.richtig} richtig — Teil ${typeof satzTeilHeute === 'function' ? satzTeilHeute(false) : 1} geschafft.`, 'mittel');
    }
  },

  /* ⭐⭐ ALLE DREI TAGESZIELE AN EINEM TAG (08.09.2026)

     Elias' eigene Formulierung nannte beide zusammen: „wenn ich mein tagesziel
     beim hoeren UND gemischte saetze (13 aufgaben) beendet habe". Auf die
     Rueckfrage, ob es dafuer etwas Eigenes geben soll: „könnte man machen."

     ⛔ Der vierte Konfetti-Anlass — und der einzige, der ihn rechtfertigt.
     Seine Auflage vom 30.07.2026 lautet: „sonst wirkt der grosse entwertet."
     Genau deshalb steht dieser hier GANZ oben: Karteikarten leer UND Hoerziel
     UND 13 Satzaufgaben an einem Tag ist seltener als jedes einzelne davon.
     160 Konfetti wie 'alles-faellig', Banner 'gross'.

     ⚠️ Die Reihenfolge der Feiern bleibt richtig: der letzte der drei feiert
     zuerst sich selbst und danach den Tag — zwei Banner hintereinander, nicht
     gleichzeitig, weil tagKomplettPruefen() nach dem jeweiligen Anlass laeuft. */
  'tag-komplett': {
    einmalig: () => `tagkomplett-${todayStr(0)}`,
    effekt: () => {
      feierKonfetti(180);
      feierBanner('Alles geschafft', 'Alle Ringe für heute sind voll.', 'gross');
    }
  },

  /* Rueckmeldung genau dort, wo man hinsieht. Kein Meilenstein, darf oft. */
  'luecke-richtig': {
    /* Nicht der Satz: nach dem Loesen baut renderSentence() den Satz neu auf
       und die Luecke ist verschwunden - ein Puls darauf traefe ins Leere.
       Das Wort in der Antwortzeile steht dagegen sicher da. */
    effekt: () => feierPuls(document.querySelector('#lueckeAntwort .luecke-wort'), 'feier-aufleuchten', 900)
  },
  'uebung-richtig': {
    effekt: () => feierPuls(document.getElementById('uebSatz'), 'feier-gut', 620)
  },
  'uebung-falsch': {
    effekt: () => feierPuls(document.getElementById('uebSatz'), 'feier-zittern', 420)
  },

  /* Zehn richtige in einer Uebungsrunde - dieselbe Ueberlegung wie bei den
     fuenf Karten, nur im Satz-Modus. */
  'uebung-serie': {
    effekt: d => feierChip(`${d.serie}× richtig`, 'gut')
  }
};

/* ---------- Sind heute alle drei Tagesziele voll? ----------

   ⛔ Gefragt wird der ZUSTAND, nicht der Uebergang — dieselbe Lehre wie beim
   Hoer-Tagesziel am selben Tag: sonst zaehlt nur, welches Ziel zuletzt fiel,
   und wer die Reihenfolge anders waehlt, sieht nie etwas.
   [[bedingung_wird_durch_die_handlung_ungueltig]]

   ⛔⛔ Und die Karteikarten brauchen ZWEI Bedingungen, nicht eine. „Nichts
   mehr faellig" ist am Morgen von selbst wahr, bevor irgendetwas getan wurde —
   an einem Tag ohne faellige Karten waere das Ziel geschenkt. Deshalb
   zusaetzlich `vt_uebungstage`: hat er heute ueberhaupt eine Karte geuebt?
   [[leere_liste_ist_keine_messung]] */
function tagesZieleStand(){
  const heute = todayStr(0);
  const tage = (typeof getUebungstage === 'function') ? getUebungstage() : {};
  const heuteGeuebt = (Number(tage[heute]) || 0) > 0;
  const restVorrat = (typeof tagesPool === 'function') ? tagesPool().length : null;
  const h = (typeof hoerTag === 'function' && typeof hoerTagesziel === 'function') ? hoerTag() : null;
  /* v618: das Satzziel ist keine Einstellung mehr (satzTagesziel() entfernt) —
     es ist der Teil des Tages, satzTageszielHeute() in js/uebung.js. */
  const s = (typeof satzTag === 'function' && typeof satzTageszielHeute === 'function') ? satzTag() : null;
  /* ⛔⛔ ANGEGLICHEN am 15.09.2026 — vorher stand hier `restVorrat === 0`, und
     das wurde mit einem Tagesdeckel praktisch nie wahr.

     `tagesAuswahl()` gibt immer bis zu `deckel` Karten zurück, solange
     ueberhaupt etwas faellig ist. Bei 200 faelligen und Deckel 10 sind nach
     zehn Antworten wieder zehn da. Der Vorrat war also nur an einem Tag leer,
     an dem der ganze Rueckstand abgearbeitet war — und genau dafuer gibt es
     den Deckel ja nicht.

     Damit hat `tag-komplett` (Konfetti fuer alle drei Ziele) praktisch nie
     gefeuert. Gebaut, geprueft, ausgeliefert — und wirkungslos.
     [[ausfall_ist_unsichtbar_gebaut]]

     Jetzt gilt dieselbe Definition wie beim Ring auf dem Startbildschirm:
     „Karten pro Tag" IST das Ziel. Ohne Deckel bleibt es beim leeren Vorrat.
     ⛔ Zwei Stellen, eine Antwort. [[dieselbe_frage_zwei_antworten]] */
  const deckel = (typeof tagesDeckel === 'function') ? Number(tagesDeckel()) : 0;
  const heuteZahl = Number(tage[heute]) || 0;
  const kartenZiel = deckel > 0
    ? (heuteZahl >= deckel)
    : (heuteGeuebt && restVorrat === 0);

  return {
    karten: restVorrat === null ? null : kartenZiel,
    hoeren: h === null ? null : (h.gesamt >= hoerTagesziel()),
    saetze: s === null ? null : (s.gesamt >= satzTageszielHeute())
  };
}

/** Feiert den vollen Tag, sobald alle drei stehen. Beliebig oft aufrufbar —
 *  `einmalig` in der Tabelle laesst genau eine Feier je Tag zu. */
function tagKomplettPruefen(){
  const z = tagesZieleStand();
  /* ⚠️ `=== true`, nicht truthy: `null` heisst „diesen Teil der App gibt es
     hier nicht", und ein fehlender Teil darf den Tag nicht komplett machen. */
  if (z.karten === true && z.hoeren === true && z.saetze === true) feiere('tag-komplett', z);
}

/* ---------- Der einzige Eingang ----------
   Alle Ausloeser im uebrigen Code rufen diese Funktion. Sie ist absichtlich
   still, wenn etwas fehlt: ein unbekannter Anlass oder ein Fehler im Effekt
   darf niemals das Lernen unterbrechen. */
function feiere(anlass, daten){
  const a = FEIER_ANLAESSE[anlass];
  if (!a) return;
  const d = daten || {};
  if (a.einmalig){
    const marke = a.einmalig(d);
    if (FEIERN[marke]) return;
    feierMerken(marke);
  }
  /* REDUCED_MOTION: die Meilenstein-Marke wird trotzdem gesetzt (sonst feiert
     die App denselben Meilenstein spaeter nachtraeglich), nur der Effekt
     entfaellt. Ein Banner ohne Bewegung ist erlaubt und bleibt. */
  let fehler = null;
  try { a.effekt(d); } catch (e) { fehler = e; }
  feierNotiz(anlass, fehler);
}

/* ---------- Ankunft in Box 5: „Sitzt!" oder gar nichts ----------

   ⭐ v641 (02.10.2026). Elias, nachts beim Üben der Karteikarten: „da war eine
   vokabel die von der 5ten in die 4te box kam und jetzt habe ich sie wieder
   zurück in die 5ten gepackt. dabei haben sich zwei benachrichtigungen
   überlappt einmal müsste es ,,sitzt" und "zurück" oder sowas sein. das soll
   jedenfalls nicht so sein." v639 stellte die zwei Meldungen untereinander.
   Auf meine Frage danach — „Soll bei einer zurückgeholten Karte nur
   ‚Zurückerobert' kommen? Dann fällt das Konfetti weg." — er: „ja".

   Also: eine Karte, die aus Box 5 (oder höher) gefallen war, bekommt beim
   Wiederaufstieg KEIN „Sitzt!" und kein Konfetti. Ihre Meldung ist
   „Zurückerobert" ('wort-zurueck', ausgelöst in rate() in js/lernen.js).

   Woran man sie erkennt: am Merker `rueckfall` der Karte, so wie er VOR dieser
   Antwort stand (rate() sichert ihn, bevor er gelöscht wird). 5 oder mehr
   heißt: sie saß schon einmal. Die Marke `box5-<id>` allein reicht dafür
   nicht — bei seiner Karte fehlte sie, sonst hätte es „Sitzt!" gar nicht
   gegeben.

   ⚠️ MEINE Ableitung, nicht sein Satz: das gilt auch, wenn die Karte aus Box 6
   gefallen war und erst in Box 5 ankommt. „Zurückerobert" kommt dann später,
   bei Box 6; in Box 5 kommt nichts. Der Grund steht seit jeher bei 'box-5':
   „fällt sie später zurück und steigt wieder auf, ist das keine Premiere
   mehr."

   ⚠️ Unverändert: eine Karte, die aus Box 3 oder 4 gefallen war und mit
   „leicht" ZUM ERSTEN MAL in Box 5 ankommt, bekommt weiter beide Meldungen
   (untereinander, v639). Das ist eine echte Premiere; danach hat er nicht
   gefragt.

   Die Marke wird trotzdem gesetzt (feierStill): sonst käme „Sitzt!" nach,
   sobald der Merker einmal fehlt. Bewacht von test-zurueckerobert-allein.mjs.

   Seit 26.12.2026 gibt es beide Texte nicht mehr, nur noch das Konfetti bei der
   Premiere (siehe 'box-5' oben). Die Unterscheidung bleibt nötig: Eine
   zurückgeholte Karte bekommt weiter kein Konfetti. */
function feierStill(anlass, daten){
  const a = FEIER_ANLAESSE[anlass];
  if (!a || !a.einmalig) return;
  const marke = a.einmalig(daten || {});
  if (!FEIERN[marke]) feierMerken(marke);
}

function feiereAnkunftBoxFuenf(wort, boxVorher, boxJetzt, rueckfallVorher){
  if (!(boxJetzt >= 5 && boxVorher < 5)) return;
  if (rueckfallVorher >= 5){ feierStill('box-5', { id: wort.id }); return; }
  feiere('box-5', { id: wort.id, wort: wort.ar, box: boxJetzt });
}

/* ---------- Das Feier-Protokoll ----------

   ⭐ Der Anlass: „habe eben 5 wörter angehört und konfeti kam erst bei
   startseite, das soll aber doch kommen beim hörmodus" (Elias, 08.09.2026).
   Im Pruefbrowser kam das Konfetti sofort und an der richtigen Stelle — der
   Fall ist also nur AUF SEINEM GERAET zu sehen. Statt ein zweites Mal zu
   raten, schreibt jede Feier mit, WANN sie lief und AUF WELCHEM BILDSCHIRM.
   [[diagnose_statt_raten]]

   ⭐⭐ Der Bildschirm ist die eigentliche Frage, und er trennt zwei ganz
   verschiedene Ursachen:

   | im Protokoll steht | dann |
   |---|---|
   | `hoer-tagesziel` auf `screen-hoeren` | der Ausloeser sitzt richtig, sichtbar war der Effekt trotzdem nicht |
   | `hoer-tagesziel` auf `screen-home`   | die Feier kam wirklich zu spaet — erst nach dem Zurueckgehen |

   ⛔ Ein Fehler im Effekt wird weiter GESCHLUCKT — ein Effekt darf das Lernen
   nie unterbrechen, das bleibt richtig. Aber er wird nicht mehr vergessen: das
   leere `catch {}` hat genau diesen Fall unauffindbar gemacht.
   [[ausfall_ist_unsichtbar_gebaut]]

   ⚠️ Hoechstens 40 Eintraege und nur der laufende Tag — ein Protokoll, das
   mitwaechst, ist nach zwei Wochen das groessere Problem als der Fehler, den
   es finden soll. */
const FEIER_LOG_KEY = 'vt_feierLog';

function feierNotiz(anlass, fehler){
  try {
    let log = LS.get(FEIER_LOG_KEY, null);
    if (!log || log.tag !== todayStr(0)) log = { tag: todayStr(0), zeilen: [] };
    const zeile = {
      uhr: new Date().toTimeString().slice(0, 8),
      anlass: anlass,
      wo: (document.querySelector('.screen.active') || {}).id || '?'
    };
    if (fehler) zeile.fehler = String((fehler && fehler.message) || fehler);
    log.zeilen.push(zeile);
    if (log.zeilen.length > 40) log.zeilen = log.zeilen.slice(-40);
    LS.set(FEIER_LOG_KEY, log);
  } catch (e){ /* die Diagnose selbst darf erst recht nichts umwerfen */ }
}

/** Abruf: feierProtokoll() — dieselben Zeilen zeigt die Diagnosekarte in den
 *  Einstellungen, weil auf dem Handy niemand eine Konsole oeffnet. */
function feierProtokoll(){
  const log = LS.get(FEIER_LOG_KEY, null);
  return (log && log.tag === todayStr(0) && log.zeilen) ? log.zeilen : [];
}

/* Von js/uebung.js aufgerufen. Zaehlt die Serie innerhalb der Uebungsrunde. */
let UEBUNG_SERIE = 0;
function feiereUebung(richtig, stand){
  if (richtig){
    UEBUNG_SERIE++;
    feiere('uebung-richtig');
    if (UEBUNG_SERIE > 0 && UEBUNG_SERIE % 10 === 0) feiere('uebung-serie', { serie: UEBUNG_SERIE });
  } else {
    UEBUNG_SERIE = 0;
    feiere('uebung-falsch');
  }
}
