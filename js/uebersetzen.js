
/* Erst das, was nur die Zielsprache braucht (Englisch: „isn't“ → „is not“; Russisch: ё → е), dann
   das Gemeinsame. In Deutsch ändert der erste Schritt nichts. */
function uebsNorm(s){
  return uebsNormKern(UEBS_AKT.vor(String(s == null ? '' : s).normalize('NFC').toLowerCase()));
}
function uebsNormKern(s){
  return String(s == null ? '' : s)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[„“”»«"']/g, ' ')
    .replace(/[.,;:!?()\[\]–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function uebsWorte(s){
  const n = uebsNorm(s);
  return n ? n.split(' ').filter(Boolean) : [];
}

const UEBS_ENDUNGEN = ['en', 'em', 'er', 'es', 'e', 'n', 's'];
function uebsStamm(w){
  return UEBS_AKT.stamm(uebsNorm(w));
}
function uebsStammDe(x){
  x = x.replace(/ß/g, 'ss');
  for (let weiter = true; weiter; ){
    weiter = false;
    for (const e of UEBS_ENDUNGEN){
      if (e === 's' && x.endsWith('ss')) continue;   // v635: weiß ≠ weise, siehe oben
      const bleibt = (e === 'n' || e === 's') ? 4 : 3;
      if (x.length - e.length >= bleibt && x.endsWith(e)){
        x = x.slice(0, -e.length);
        weiter = true;
        break;
      }
    }
  }
  return x;
}

const UEBS_FUELLWORTE = new Set([
  'der','die','das','den','dem','des','ein','eine','einen','einem','eines','einer',
  'ist','sind','bin','bist','seid','war','waren','wird','werden',
  'und','oder','aber','auch','noch','nicht','kein','keine','keinen',
  'in','im','ins','an','am','ans','auf','aus','bei','beim','mit','nach','von','vom','zu','zum','zur',
  'vor','hinter','neben','unter','ueber','über','zwischen','gegenueber','gegenüber',
  'sich','es','da','hier','dort','wo','wer','was','wie','warum'
]);

const UEBS_KOPULA   = new Set(['ist','sind','bin','bist','seid','war','waren']);
const UEBS_BESTIMMT = new Set(['der','die','das','den','dem','des','im','am','vom','zum','zur','beim']);
const UEBS_UNBESTIMMT = new Set(['ein','eine','einen','einem','eines','einer']);
const UEBS_HINWEIS  = new Set(['dies','dieser','diese','dieses','diesen','diesem','jener','jene','jenes','das']);

/* Deutsch: „das“ ist Artikel ODER Hinweiswort („Das ist ein Buch.“). Englisch und Russisch haben so
   ein Wort nicht (zeigDas ist dort leer), dann zeigt hier nie etwas. */
function uebsDasZeigt(worte, i){
  const sp = UEBS_AKT;
  if (!sp.zeigDas || worte[i] !== sp.zeigDas) return false;
  const vor = worte[i - 1], nach = worte[i + 1];
  if (sp.kopula.has(nach) || sp.zeigOrte.has(nach)) return true;
  if (!sp.kopula.has(vor)) return false;
  return nach === undefined || sp.fuellworte.has(nach);
}

/* Steht dieser Stamm in seiner Eingabe? Das ist die eine Frage, die die
   Vollständigkeit stellt — an drei Stellen, und deshalb nur hier beantwortet. */
function uebsEingabeHat(k, stamm){
  if (k.eingabeStamm.includes(stamm)) return true;
  if (uebsGleichesWort(k, stamm) || uebsIstStattSteht(k, stamm)) return true;
  return UEBS_AKT.hinweisStamm.has(stamm) && k.eingabeDasZeigt;
}
const UEBS_BESITZ   = {
  mein: ['mein','meine','meinen','meinem','meiner','meines'],
  dein: ['dein','deine','deinen','deinem','deiner','deines'],
  sein: ['sein','seine','seinen','seinem','seiner','seines'],
  ihr:  ['ihr','ihre','ihren','ihrem','ihrer','ihres'],
  unser:['unser','unsere','unseren','unserem','unserer','unseres'],
  euer: ['euer','eure','euren','eurem','eurer','eures']
};

function uebsInhalt(worte){
  return worte.filter(w => !UEBS_AKT.fuellworte.has(w) && (w.length > 1 || (UEBS_AKT.code === 'en' && w === 'i') || (UEBS_AKT.code === 'ru' && w === 'я')));
}

/* ---------- Arabisch: die Belege ---------- */

/* Trägt das Wort اَلْ? Gemessen am reinen Wort, ohne Endzeichen — und die
   Verschmelzungen mit einer Präposition zählen mit (بِالْ, لِلْ, فِي الْ).
   ⚠️ Ein Wort, das mit ال beginnt, hat nicht immer den Artikel: bei einem
   Eigennamen kann ال Teil des Wortes sein. Falsch herum ist das hier
   ungefährlich — die Bestimmtheitsprüfung unten verlangt zusätzlich, dass
   Muster und Eingabe sich genau in den Artikeln unterscheiden. */
function uebsHatAl(wort){
  const w = String(wort || '').normalize('NFC').replace(/[ً-ْٰۖ-ۭ]/g, '');
  return /^(?:[وفبكل])?(?:ال|اﻟ)/.test(w) || /^لل/.test(w);
}

const UEBS_KEIN_BESITZ_YA = new Set(['في', 'علي', 'على', 'الذي', 'التي', 'اي', 'هي']);
function uebsHatBesitzYa(wort){
  const w = String(wort || '').normalize('NFC').replace(/[ً-ْٰۖ-ۭ]/g, '');
  if (UEBS_KEIN_BESITZ_YA.has(w)) return false;
  return /ي$/.test(w) && w.length >= 4;
}

function uebsBedeutung(wort){
  if (typeof wortKern !== 'function') return null;
  const k = wortKern(String(wort || ''));
  if (!k || k.length < 2) return null;
  const quelle = [];
  if (typeof bekannteVokabeln === 'function') quelle.push(...bekannteVokabeln());
  else if (typeof VOCAB_DATA !== 'undefined') quelle.push(...VOCAB_DATA);
  if (typeof FACHBEGRIFF_VOKABELN !== 'undefined') quelle.push(...FACHBEGRIFF_VOKABELN);
  const t = quelle.find(v => v && (wortKern(v.ar || '') === k
                                || wortKern(v.sg || '') === k
                                || wortKern(v.pl || '') === k));
  return (t && t.de) ? String(t.de) : null;
}

function uebsBedeutungsWorte(de){
  const teile = String(de || '').split(UEBS_AKT.trenner);
  const raus = [];
  for (const t of teile){
    for (const w of uebsInhalt(uebsWorte(t))) raus.push(uebsStamm(w));
  }
  return [...new Set(raus)];
}

/* Steht eines der deutschen Wörter dieser Vokabel in der Eingabe? */
function uebsStehtDrin(bedeutungen, stammListe){
  return bedeutungen.some(b => stammListe.includes(b));
}

/* Position eines Stammes in einer Wortliste, oder -1. */
function uebsPos(stammListe, stamm){ return stammListe.indexOf(stamm); }

/* Die erste Position, an der irgendeine Fassung dieser Vokabel steht. */
function uebsErstePos(stammListe, bedeutungen){
  let best = -1;
  for (const b of bedeutungen){
    const i = uebsPos(stammListe, b);
    if (i >= 0 && (best < 0 || i < best)) best = i;
  }
  return best;
}

function uebsRegelErlaubt(id){
  if (!id) return false;
  if (typeof regelArt === 'function' && !regelArt(id)) return false;
  if (typeof regelAusgeblendet === 'function' && typeof grammatikRegel === 'function'){
    const r = grammatikRegel(id);
    if (r && regelAusgeblendet(r)) return false;
  }
  return true;
}

function uebsRegelName(id){
  if (typeof regelText === 'function'){
    const t = regelText(id);
    if (t && t.name) return t.name;
  }
  return id;
}

function uebsBefund(art, text, regelId){
  return { art, text, regelId: regelId || null };
}

/* Nennt die Karte eines Wortes mehrere Bedeutungen („Lohn, Belohnung“), gilt im Satz jede davon. Geliefert werden die Stämme aus dem
   Muster, für die eine andere Bedeutung desselben Wortes ganz in der Eingabe steht (wie in der Deutsch-App, 24.12.2026). */
function uebsAndereBedeutungen(k){
  const gilt = new Set();
  for (const z of k.zeilen){
    const de = uebsBedeutung(z.rein || z.wort);
    if (!de) continue;
    /* Am Strichpunkt beginnt eine ANDERE Bedeutung („Vertrag; Kontrakt, Abkommen“): die gilt im Satz nicht. Nur was durch Komma
       nebeneinander steht, heißt dasselbe. */
    for (const sinn of String(de).replace(/\([^)]*\)/g, ' ').split(';')){
      const jede = sinn.split(UEBS_AKT.trenner).map(t => uebsInhalt(uebsWorte(t)).map(uebsStamm)).filter(t => t.length);
      for (const t of jede) if (jede.some(a => a !== t && a.every(b => uebsEingabeHat(k, b)))) t.forEach(s => gilt.add(s));
    }
  }
  return gilt;
}

function uebsPruefeAuslassung(k){
  const fehlen = [];
  for (const z of k.zeilen){
    const wort = z.rein || z.wort;
    if (!wort) continue;
    const de = uebsBedeutung(wort);
    if (!de) continue;
    const bed = uebsBedeutungsWorte(de);
    if (!bed.length) continue;
    if (!uebsStehtDrin(bed, k.musterStamm)) continue;   // das Muster benutzt es nicht
    if (bed.some(b => uebsEingabeHat(k, b))) continue;  // er hat es
    fehlen.push({ wort, de });
  }
  if (fehlen.length){
    const liste = fehlen.map(f => `${f.wort} (${f.de})`).join(' · ');
    return uebsBefund('ausgelassen',
      fehlen.length === 1
        ? `Ein Wort fehlt: ${liste}. Jedes Wort des arabischen Satzes muss in der Übersetzung vorkommen.`
        : `${fehlen.length} Wörter fehlen: ${liste}. Jedes Wort des arabischen Satzes muss in der Übersetzung vorkommen.`,
      null);
  }

  const fehlendeWorte = [];
  const gesehen = new Set();
  for (const w of k.musterInhalt){
    const st = uebsStamm(w);
    if (gesehen.has(st)) continue;
    gesehen.add(st);
    if (!uebsEingabeHat(k, st) && !(k.andereBedeutung && k.andereBedeutung.has(st))) fehlendeWorte.push(w);
  }
  if (!fehlendeWorte.length) return null;
  const liste = fehlendeWorte.map(w => UEBS_AKT.zitat ? UEBS_AKT.zitat(w) : `„${w}"`).join(' · ');
  return uebsBefund('ausgelassen',
    fehlendeWorte.length === 1
      ? `In deiner Übersetzung fehlt ${liste}. Jedes Wort des arabischen Satzes muss vorkommen.`
      : `In deiner Übersetzung fehlen ${fehlendeWorte.length} Wörter: ${liste}. Jedes Wort des arabischen Satzes muss vorkommen.`,
    null);
}

function uebsPruefeAussage(k){
  const musterHat  = k.musterWorte.some(w => UEBS_AKT.kopula.has(w));
  const eingabeHat = k.eingabeWorte.some(w => UEBS_AKT.kopula.has(w) || uebsMehr().wieIst.has(w));   /* „es gibt“, „steht“, „liegt“ sagen es auch */
  if (!musterHat || eingabeHat) return null;

  const hatKhabar = k.zeilen.some(z => /خَبَر/.test(String(z.rolle || '')));
  return uebsBefund('aussage',
    hatKhabar
      ? 'Das ist eine Wortgruppe, kein Satz — das „ist" fehlt. Der arabische Satz hat einen خَبَر, also eine Aussage über das Subjekt: nicht „die große Moschee", sondern „die Moschee ist groß".'
      : 'Das „ist" fehlt — so ist es eine Wortgruppe und kein Satz.',
    hatKhabar ? 'nat-bestimmtheit-01' : null);
}

function uebsHinweisDas(worte){
  return worte.filter((w, i) => uebsDasZeigt(worte, i)).length;
}
function uebsHinweisVorNomen(worte){
  const sp = UEBS_AKT;
  return worte.filter((w, i) => w !== sp.zeigDas && sp.hinweis.has(w)
    && worte[i + 1] !== undefined && !sp.kopula.has(worte[i + 1]) && !sp.fuellworte.has(worte[i + 1])).length;
}
function uebsPruefeBestimmtheit(k){
  const hatAl  = k.zeilen.some(z => uebsHatAl(z.rein || z.wort));
  const hatTan = k.zeilen.some(z => /[ًٌٍ]/.test(String(z.wort || '')));
  if (!hatAl && !hatTan) return null;
  const mH = uebsHinweisDas(k.musterWorte), eH = uebsHinweisDas(k.eingabeWorte);
  if (k.musterInhalt.length + mH !== k.eingabeInhalt.length + eH) return null;

  const zaehle = (worte, menge) => worte.filter(w => menge.has(w)).length;
  const mB = zaehle(k.musterWorte,  UEBS_AKT.bestimmt) - mH + uebsHinweisVorNomen(k.musterWorte);
  const eB = zaehle(k.eingabeWorte, UEBS_AKT.bestimmt) - eH + uebsHinweisVorNomen(k.eingabeWorte);
  const mU = zaehle(k.musterWorte,  UEBS_AKT.unbestimmt);
  const eU = zaehle(k.eingabeWorte, UEBS_AKT.unbestimmt);
  if (mB === eB && mU === eU) return null;

  const zuUnbestimmt = eB < mB && eU > mU;
  const zuBestimmt   = eB > mB && eU < mU;
  if (!zuUnbestimmt && !zuBestimmt) return null;

  return uebsBefund('bestimmtheit',
    zuUnbestimmt
      ? 'Die Bestimmtheit stimmt nicht: im Arabischen steht اَلْ, also „der/die/das" — du hast „ein/eine" geschrieben. اَلْ und Tanwīn schließen einander aus, das eine ist bestimmt, das andere unbestimmt.'
      : 'Die Bestimmtheit stimmt nicht: das Wort trägt Tanwīn und kein اَلْ, also „ein/eine" — du hast „der/die/das" geschrieben. اَلْ und Tanwīn schließen einander aus.',
    'al-tanwin-tilgung-01');
}

const UEBS_MENGE = /^[وفبلك]?(?:كل|جميع|بعض)$/;
function uebsPruefeIdafa(k){
  for (let i = 0; i < k.zeilen.length - 1; i++){
    const a = k.zeilen[i], b = k.zeilen[i + 1];
    if (!/\(مُضَاف\)/.test(String(a.rolle || ''))) continue;
    if (!String(b.rolle || '').startsWith('مُضَاف إِلَيْه')) continue;
    /* „Alle Leute sind hier“ und „Die Leute sind alle hier“: hinter alle, ganz und einige steht kein Besitzer */
    if (UEBS_MENGE.test(String(a.rein || a.wort || '').normalize('NFC').replace(/[ً-ْٰ]/g, ''))) continue;
    /* «У верблюда сильная спина»: „у“ vor dem Besitzer sagt dasselbe */
    if (UEBS_AKT.code === 'ru' && k.eingabeWorte.includes('у')) continue;

    const bedA = uebsBedeutungsWorte(uebsBedeutung(a.rein || a.wort));
    const bedB = uebsBedeutungsWorte(uebsBedeutung(b.rein || b.wort));
    if (!bedA.length || !bedB.length) continue;

    const mA = uebsErstePos(k.musterStamm,  bedA), mB2 = uebsErstePos(k.musterStamm,  bedB);
    const eA = uebsErstePos(k.eingabeStamm, bedA), eB2 = uebsErstePos(k.eingabeStamm, bedB);
    if (mA < 0 || mB2 < 0 || eA < 0 || eB2 < 0) continue;
    /* Im Muster muss die Reihenfolge überhaupt erkennbar sein. */
    if (mA === mB2 || eA === eB2) continue;
    if (UEBS_AKT.idafaBesitzer){
      /* Englisch: die Reihenfolge allein sagt nichts („the teacher's book“ und „the book of the
         teacher“ sind beide richtig). Gefragt wird, WER dort der Besitzer ist: im Muster muss es
         das zweite arabische Wort sein, in der Eingabe das erste — nur dann ist etwas belegt. */
      if (UEBS_AKT.idafaBesitzer(k.musterWorte, mA, mB2) !== 'b') continue;
      if (UEBS_AKT.idafaBesitzer(k.eingabeWorte, eA, eB2) !== 'a') continue;
    } else if ((mA < mB2) === (eA < eB2)) continue;   // gleiche Reihenfolge, alles gut

    return uebsBefund('idafa',
      `Die إِضَافَة steht verkehrt herum. ${a.rein || a.wort} ist der مُضَاف und kommt zuerst, ${b.rein || b.wort} ist der مُضَافٌ إِلَيْهِ — der Besitzer, und der steht im Deutschen hinten: „das Buch des Lehrers", nicht „der Lehrer des Buches". Das zweite Wort ist immer مَجْرُور, daran erkennt man es.`,
      'mudaf-ilayh-01');
  }
  return null;
}

function uebsPruefeBesitzer(k){
  const traeger = k.zeilen.find(z => uebsHatBesitzYa(z.rein || z.wort));
  if (!traeger) return null;
  const hat = (worte, formen) => worte.some(w => formen.includes(w));
  const sp = UEBS_AKT;
  if (!hat(k.musterWorte, sp.besitz[sp.mein])) return null;
  if (hat(k.eingabeWorte, sp.besitz[sp.mein])) return null;
  /* Russisch: „свой“ steht auch für „mein“ («Я люблю свою мать»). Es steht darum in keiner Liste
     unten und kann nie als falscher Besitzer gemeldet werden. */

  for (const [wessen, formen] of Object.entries(sp.besitz)){
    if (wessen === sp.mein) continue;
    if (!hat(k.eingabeWorte, formen)) continue;
    return uebsBefund('besitzer',
      `Der falsche Besitzer: ${traeger.rein || traeger.wort} endet auf ـي, und das heißt „mein" — nicht „${wessen}". Aus رَبُّ wird رَبِّي „mein Herr".`,
      'possessiv-ya-01');
  }
  return null;
}

const UEBS_ISARA = /^(?:و?)(?:هذا|هذه|ذلك|تلك|هؤلاء|أولئك|اولئك)$/;
const UEBS_GENUS_FORMEN = new Set(['dieser', 'diese', 'dieses', 'jener', 'jene', 'jenes']);
function uebsHinweisFolge(worte){
  const raus = [];
  worte.forEach((w, i) => {
    if (UEBS_AKT.zeigDas && w === UEBS_AKT.zeigDas){ if (uebsDasZeigt(worte, i)) raus.push(w); return; }
    if (UEBS_AKT.hinweis.has(w)) raus.push(w);
  });
  return raus;
}
function uebsPruefeGenus(k){
  const hin = k.zeilen.find(z => UEBS_ISARA.test(
    String(z.rein || z.wort || '').normalize('NFC').replace(/[ً-ْٰ]/g, '')));
  if (!hin) return null;
  const m = uebsHinweisFolge(k.musterWorte);
  const e = uebsHinweisFolge(k.eingabeWorte);
  if (!m.length || m.length !== e.length) return null;

  const nackt = z => String(z.rein || z.wort || '').normalize('NFC').replace(/[ً-ْٰ]/g, '');
  const einziges = k.zeilen.filter(z => UEBS_ISARA.test(nackt(z))).length === 1;
  const arWeiblich = /^(?:و?)(?:هذه|تلك)$/.test(nackt(hin));
  const arMaennlich = /^(?:و?)(?:هذا|ذلك)$/.test(nackt(hin));
  for (let i = 0; i < m.length; i++){
    if (m[i] === e[i]) continue;
    /* Nur Deutsch: dort hat das Hinweiswort ein Geschlecht (dieser, diese, dieses). */
    if (UEBS_AKT.code === 'de' && m[i] === 'dies' && einziges && (arWeiblich || arMaennlich)){
      const eWeiblich = e[i] === 'diese' || e[i] === 'jene';
      const eMaennlich = e[i] === 'dieser' || e[i] === 'jener';
      if ((arWeiblich && eMaennlich) || (arMaennlich && eWeiblich)){
        return uebsBefund('genus',
          `Das Hinweiswort passt nicht: im Arabischen steht ${hin.rein || hin.wort}, also ${arWeiblich ? 'weiblich („diese")' : 'männlich („dieser" oder einfach „dies")'} — du hast „${e[i]}" geschrieben. Es richtet sich nach dem Geschlecht des Wortes, auf das gezeigt wird — هَذَا bei männlichen, هَذِهِ bei weiblichen.`,
          'isara-genus-kongruenz-01');
      }
    }

    const mNF = UEBS_AKT.nahFern(m[i]), eNF = UEBS_AKT.nahFern(e[i]);
    if (mNF && eNF && mNF !== eNF){
      return uebsBefund('ausgelassen',
        `An dieser Stelle fehlt „${m[i]}" — du hast „${e[i]}" geschrieben. „dies-" zeigt auf etwas Nahes (هَذَا), „jen-" auf etwas Fernes (ذَلِكَ).`,
        null);
    }
    if (!UEBS_AKT.genusFormen.has(m[i]) || !UEBS_AKT.genusFormen.has(e[i])) continue;
    if (m[i].slice(0, 3) !== e[i].slice(0, 3)) continue;   // dies- gegen jen-: oben schon entschieden
    return uebsBefund('genus',
      `Das Hinweiswort passt nicht: es heißt „${m[i]}", nicht „${e[i]}". Im Arabischen richtet es sich nach dem Geschlecht des Wortes, auf das gezeigt wird — هَذَا bei männlichen, هَذِهِ bei weiblichen —, und im Deutschen nach dem deutschen Wort.`,
      'isara-genus-kongruenz-01');
  }
  return null;
}

function uebsPruefeAdjektivBezug(k){
  if (typeof uebungBezugswort !== 'function') return null;
  for (let i = 0; i < k.zeilen.length; i++){
    const z = k.zeilen[i];
    if (!/نَعْت/.test(String(z.rolle || ''))) continue;
    const bezug = uebungBezugswort(k.zeilen, i, null);
    if (!bezug) continue;

    const bedAdj   = uebsBedeutungsWorte(uebsBedeutung(z.rein || z.wort));
    const bedBezug = uebsBedeutungsWorte(uebsBedeutung(bezug));
    if (!bedAdj.length || !bedBezug.length) continue;

    const pAdj   = uebsErstePos(k.eingabeStamm, bedAdj);
    const pBezug = uebsErstePos(k.eingabeStamm, bedBezug);
    if (pAdj < 0 || pBezug < 0) continue;

    /* Gibt es ein anderes Nomen des Satzes, das in seiner Eingabe NÄHER am
       Adjektiv steht als das Bezugswort? Nur dann ist etwas belegt. */
    let naeher = null;
    for (const andere of k.zeilen){
      const w = andere.rein || andere.wort;
      if (!w || w === bezug || w === (z.rein || z.wort)) continue;

      if (/نَعْت|حَرْف|ضَمِير/.test(String(andere.rolle || ''))) continue;
      const bedX = uebsBedeutungsWorte(uebsBedeutung(w));
      if (!bedX.length) continue;
      const pX = uebsErstePos(k.eingabeStamm, bedX);
      if (pX < 0) continue;
      if (Math.abs(pX - pAdj) < Math.abs(pBezug - pAdj)) naeher = w;
    }
    if (!naeher) continue;

    const mAdj   = uebsErstePos(k.musterStamm, bedAdj);
    const mBezug = uebsErstePos(k.musterStamm, bedBezug);
    if (mAdj < 0 || mBezug < 0) continue;
    const bedN = uebsBedeutungsWorte(uebsBedeutung(naeher));
    const mN   = uebsErstePos(k.musterStamm, bedN);
    if (mN >= 0 && Math.abs(mN - mAdj) <= Math.abs(mBezug - mAdj)) continue;

    return uebsBefund('adjektivbezug',
      `Das Adjektiv beschreibt das falsche Wort: ${z.rein || z.wort} gehört zu ${bezug}, nicht zu ${naeher}. Im Arabischen zeigt die Endung, wen ein نَعْتٌ beschreibt — es stimmt mit seinem Wort in Fall, Zahl, Geschlecht und Bestimmtheit überein.`,
      'nat-wen-beschreibt-01');
  }
  return null;
}

const UEBS_KOPULA_EZ = new Set(['ist', 'war']);
const UEBS_KOPULA_MZ = new Set(['sind', 'waren']);
function uebsPruefeZahl(k){
  const zaehle = (worte, menge) => worte.filter(w => menge.has(w)).length;
  const sp = UEBS_AKT;
  /* Englisch: „you are“ ist Einzahl ODER Mehrzahl. Steht „you“ im Muster oder in der Eingabe,
     belegt „are“ nichts. */
  if (sp.mzNichtBei && (k.musterWorte.some(w => sp.mzNichtBei.has(w)) || k.eingabeWorte.some(w => sp.mzNichtBei.has(w)))) return null;
  const mEZ = zaehle(k.musterWorte, sp.kopulaEz), mMZ = zaehle(k.musterWorte, sp.kopulaMz);
  const eEZ = zaehle(k.eingabeWorte, sp.kopulaEz), eMZ = zaehle(k.eingabeWorte, sp.kopulaMz);
  if (mEZ && !mMZ && eMZ && !eEZ)
    return uebsBefund('zahl', 'Die Zahl stimmt nicht: der arabische Satz spricht von EINEM — im Deutschen also „ist" und die Einzahl, nicht „sind".', null);
  if (mMZ && !mEZ && eEZ && !eMZ)
    return uebsBefund('zahl', 'Die Zahl stimmt nicht: der arabische Satz spricht von MEHREREN — im Deutschen also „sind" und die Mehrzahl, nicht „ist".', null);
  return null;
}

/* ---------- Die Sprache, in die übersetzt wird ----------

   Elias, 23.11.2026, als Übung 20 in Englisch und Russisch noch Deutsch verlangte: „das soll natürlich
   nciht so sein, dass kannst du aber später machen, das muss aber auf jeden fall gemacht werden“, und
   am 25.11.2026: „Mach übersetzen übung jetzt“.

   Geprüft wird seitdem gegen den Satz der GEWÄHLTEN Sprache (satz.sentDe; der deutsche steht dann in
   sentDeUr). Alles, was am Wort der Zielsprache hängt — Füllwörter, Endungen, Artikel, „ist“,
   Hinweiswörter, Besitzwörter —, steht je Sprache in UEBS_SPRACHEN. Deutsch nimmt die Listen von
   oben, unverändert. Die Listen für Englisch und Russisch sind von Claude, nicht gegengelesen.

   ⛔ Eine Prüfung, für die eine Sprache keine Wörter hat, schweigt dort (leere Menge). Russisch hat
   keinen Artikel und in der Gegenwart kein „ist“: also keine Meldung zu Bestimmtheit, Aussage und
   Zahl. Das Geschlecht des Hinweisworts prüft nur Deutsch. Lieber keine Meldung als eine falsche. */

function uebsVorEn(x){
  return x.replace(/[’‘]/g, "'")
    .replace(/\bcannot\b/g, 'can not')
    .replace(/\bcan't\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/n't\b/g, ' not')
    .replace(/\b(it|that|this|he|she|there|here|what|who|where)'s\b/g, '$1 is')
    .replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\bi'm\b/g, 'i am');
}

/* Englisch: ein Durchgang, kein Kreis. Kurze Wörter (bis drei Buchstaben) und die Hinweiswörter
   bleiben, wie sie sind — sonst würde aus „this“ ein „thi“ und aus „his“ ein „hi“. */
const UEBS_EN_UNREGEL = { goes: 'go', does: 'do', has: 'have', men: 'man', women: 'woman', children: 'child',
  feet: 'foot', teeth: 'tooth', mice: 'mouse', wives: 'wife', knives: 'knife', leaves: 'leaf' };
const UEBS_EN_FEST = new Set(['this', 'that', 'these', 'those', 'hers', 'ours', 'yours', 'theirs', 'always', 'perhaps']);
function uebsStammEn(x){
  if (UEBS_EN_UNREGEL[x]) x = UEBS_EN_UNREGEL[x];
  if (x.length <= 3 || UEBS_EN_FEST.has(x)) return x;
  const ab = (e, bleibt) => x.endsWith(e) && x.length - e.length >= bleibt;
  let verb = false;
  if (ab('ies', 2)) x = x.slice(0, -3) + 'y';            // cities → city
  else if (ab('ied', 2)) x = x.slice(0, -3) + 'y';       // studied → study
  else if (ab('ing', 3)){ x = x.slice(0, -3); verb = true; }
  else if (ab('ed', 3)){ x = x.slice(0, -2); verb = true; }
  else if (ab('es', 3)) x = x.slice(0, -2);              // houses → hous, wie house unten
  else if (ab('s', 3) && !x.endsWith('ss')) x = x.slice(0, -1);
  if (verb && /([bcdfghjkmnpqrtvwxz])\1$/.test(x)) x = x.slice(0, -1);   // running → run, stopped → stop
  if (x.length >= 4 && x.endsWith('e')) x = x.slice(0, -1);              // write, writes, writing → writ
  return x;
}

/* Russisch: die längste passende Endung fällt weg, einmal, und es bleiben mindestens drei
   Buchstaben. Wörter bis drei Buchstaben bleiben ganz (он, она, они, мой, моя). */
const UEBS_RU_ENDUNGEN = ['ами', 'ями', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ешь', 'ишь', 'ете', 'ите',
  'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ый', 'ий', 'ой', 'ей', 'ую', 'юю', 'ым', 'им', 'ом', 'ем', 'ах', 'ях',
  'ов', 'ев', 'ам', 'ям', 'ть', 'ти', 'ет', 'ит', 'ют', 'ят', 'ут', 'ат', 'ла', 'ло', 'ли',
  'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й', 'л'];
function uebsStammRu(x){
  if (x.length <= 3) return x;
  if (x.length > 5 && (x.endsWith('ся') || x.endsWith('сь'))) x = x.slice(0, -2);
  for (const e of UEBS_RU_ENDUNGEN){
    if (x.endsWith(e) && x.length - e.length >= 3) return x.slice(0, -e.length);
  }
  return x;
}

/* Englisch: Wer ist der Besitzer von zwei Wörtern an den Stellen pA und pB? Steht „of“ dazwischen,
   ist es das hintere („the book of the teacher“), sonst das vordere („the teacher's book“,
   „the school door“). Antwort: 'a' oder 'b'. */
function uebsBesitzerEn(worte, pA, pB){
  const lo = Math.min(pA, pB), hi = Math.max(pA, pB);
  const hinten = pA > pB ? 'a' : 'b', vorn = pA > pB ? 'b' : 'a';
  return worte.slice(lo + 1, hi).includes('of') ? hinten : vorn;
}

const UEBS_LEER = new Set();
const UEBS_RU_FORMEN = st => [st + 'й', st + 'я', st + 'е', st + 'и', st + 'его', st + 'ей', st + 'ему', st + 'им', st + 'ем', st + 'ю', st + 'их', st + 'ими'];
const UEBS_RU_UNSER = st => [st, st + 'а', st + 'е', st + 'и', st + 'его', st + 'ей', st + 'ему', st + 'им', st + 'ем', st + 'у', st + 'их', st + 'ими'];

const UEBS_SPRACHEN = {
  de: {
    code: 'de',
    vor: x => x,
    stamm: uebsStammDe,
    trenner: /[,;/()]| oder /,
    fuellworte: UEBS_FUELLWORTE,
    kopula: UEBS_KOPULA, kopulaEz: UEBS_KOPULA_EZ, kopulaMz: UEBS_KOPULA_MZ, mzNichtBei: null,
    bestimmt: UEBS_BESTIMMT, unbestimmt: UEBS_UNBESTIMMT,
    hinweis: UEBS_HINWEIS, zeigDas: 'das', zeigOrte: new Set(['hier', 'da', 'dort']),
    genusFormen: UEBS_GENUS_FORMEN,
    nahFern: w => /^dies/.test(w) ? 'nah' : (/^jen/.test(w) ? 'fern' : null),
    besitz: UEBS_BESITZ, mein: 'mein',
    zitat: null,   /* Anführungszeichen um ein fehlendes Wort: Deutsch wie bisher */
    idafaBesitzer: null
  },
  en: {
    code: 'en',
    vor: uebsVorEn,
    stamm: uebsStammEn,
    trenner: /[,;/()]| or /,
    fuellworte: new Set([
      'the', 'a', 'an',
      'is', 'are', 'am', 'was', 'were', 'be', 'been', 'will', 'do', 'does', 'did',
      'and', 'or', 'but', 'also', 'too', 'still', 'yet', 'not', 'no',
      'in', 'on', 'at', 'from', 'with', 'to', 'of', 'by', 'out', 'into', 'onto',
      'after', 'before', 'behind', 'beside', 'next', 'front', 'under', 'over', 'above', 'between', 'opposite',
      'it', 'there', 'here', 'where', 'who', 'what', 'how', 'why'
    ]),
    kopula: new Set(['is', 'are', 'am', 'was', 'were']),
    kopulaEz: new Set(['is', 'was']), kopulaMz: new Set(['are', 'were']), mzNichtBei: new Set(['you']),
    bestimmt: new Set(['the']), unbestimmt: new Set(['a', 'an']),
    hinweis: new Set(['this', 'that', 'these', 'those']), zeigDas: null, zeigOrte: UEBS_LEER,
    genusFormen: UEBS_LEER,
    nahFern: w => (w === 'this' || w === 'these') ? 'nah' : ((w === 'that' || w === 'those') ? 'fern' : null),
    besitz: {
      my: ['my', 'mine'], your: ['your', 'yours'], his: ['his'], her: ['her', 'hers'],
      our: ['our', 'ours'], their: ['their', 'theirs']
    },
    mein: 'my',
    zitat: w => '“' + w + '”',
    idafaBesitzer: uebsBesitzerEn
  },
  ru: {
    code: 'ru',
    vor: x => x.replace(/ё/g, 'е'),
    stamm: uebsStammRu,
    trenner: /[,;/()]| или /,
    fuellworte: new Set([
      'и', 'или', 'но', 'а', 'тоже', 'также', 'еще', 'не', 'нет', 'ни',
      'в', 'во', 'на', 'у', 'из', 'с', 'со', 'к', 'ко', 'от', 'до', 'по', 'о', 'об', 'за',
      'перед', 'под', 'над', 'между', 'около', 'рядом', 'напротив', 'после',
      'ли', 'же', 'там', 'здесь', 'тут', 'где', 'кто', 'что', 'как', 'почему',
      'есть', 'был', 'была', 'было', 'были', 'будет'
    ]),
    kopula: UEBS_LEER, kopulaEz: UEBS_LEER, kopulaMz: UEBS_LEER, mzNichtBei: null,
    bestimmt: UEBS_LEER, unbestimmt: UEBS_LEER,
    hinweis: UEBS_LEER, zeigDas: null, zeigOrte: UEBS_LEER,
    genusFormen: UEBS_LEER,
    nahFern: () => null,
    besitz: {
      'мой': UEBS_RU_FORMEN('мо'), 'твой': UEBS_RU_FORMEN('тво'),
      'его': ['его'], 'её': ['ее'], 'наш': UEBS_RU_UNSER('наш'), 'ваш': UEBS_RU_UNSER('ваш'), 'их': ['их']
    },
    mein: 'мой',
    zitat: w => '«' + w + '»',
    idafaBesitzer: null
  }
};

/* Die Sprache der laufenden Prüfung. Steht außerhalb einer Prüfung immer auf Deutsch. */
let UEBS_AKT = UEBS_SPRACHEN.de;
for (const sp of Object.values(UEBS_SPRACHEN)){
  UEBS_AKT = sp;
  sp.hinweisStamm = new Set([...sp.hinweis].filter(w => w !== sp.zeigDas).map(uebsStamm));
}
UEBS_AKT = UEBS_SPRACHEN.de;

/* In welcher Sprache steht der Satz, gegen den geprüft wird? Ist er übersetzt (sentDeUr trägt dann den
   deutschen), in der Sprache der App; sonst Deutsch. `sprache` ausdrücklich: für die Tests. */
function uebsSpracheFuer(satz, sprache){
  const code = (typeof sprache === 'string') ? sprache
    : ((satz && typeof satz.sentDeUr === 'string' && typeof SPRACHE === 'string') ? SPRACHE : 'de');
  return UEBS_SPRACHEN[code] ? code : 'de';
}

/* ---------- Strenger und gerechter zugleich (24.12.2026) ----------
   Bis dahin fragte die Prüfung nur, ob ein Wort des Musters FEHLT. „Dieser Stift ist nicht besser.“ galt darum als Übersetzung von
   „Dieser Stift ist besser.“, und jedes angehängte Wort blieb unbemerkt (gemessen: in allen Sätzen). Umgekehrt galt das Perfekt
   als falsch („Sie hat geschrieben“ statt „Sie schrieb“).
   Alles, was am Wort einer Sprache hängt, steht in UEBS_MEHR. Wortlisten von Claude, nicht gegengelesen.
   ⛔ Diese Prüfungen reden nur, wenn die älteren nichts gefunden haben: ein Befund reicht. */
const uebsListe = t => new Set(t.split(' ').filter(Boolean));
const uebsPaare = t => { const m = new Map(); for (const x of t.split(' ').filter(Boolean)){ const [a, b] = x.split(':'); m.set(a, b.split('/')); } return m; };
const UEBS_MEHR = {
  de: {
    nein: uebsListe('nicht nie niemals kein keine keinen keinem keiner keines'),
    /* Nur Verhältniswörter mit fester Bedeutung; „in“, „an“, „bei“ und „von“ dürfen wechseln. */
    lage: { vor: 'vor', hinter: 'hinter', unter: 'unter', 'über': 'ueber', neben: 'neben', zwischen: 'zwischen', ohne: 'ohne', mit: 'mit', aus: 'aus' },
    hilf: uebsListe('habe hab hast hat haben habt hatte hatten ist bin bist sind seid wird wurde'),
    jetzt: uebsListe('ist bin bist sind seid'), frueher: uebsListe('war warst waren wart'),
    wieIst: uebsListe('gibt befindet befinde befinden steht stehen liegt liegen sitzt sitzen'),
    frage: uebsListe('wo was wer wen wem wie warum wann woher wohin wieso weshalb wessen'),
    frageGleich: { wieso: 'warum', weshalb: 'warum' },
    darf: 'gerade jetzt doch ja mal nun sehr gibt gab befindet befinde befinden steht stehen liegt liegen sitzt sitzen habe hab hast hat haben habt hatte hatten worden dies diese dieser dieses diesen diesem sein seine seinen ihr ihre ihren hause haus dann so eben ins',
    perfektMit: uebsListe('habe hab hast hat haben habt ist bin bist sind seid'),
    teile: uebsPaare('gegangen:ging gegessen:aß genommen:nahm geschrieben:schrieb gelesen:las gekommen:kam gezogen:zog gehalten:hielt geschlafen:schlief gefunden:fand gelassen:ließ gegeben:gab geblieben:blieb gewaschen:wusch gefallen:fiel getrunken:trank gebrochen:brach gefahren:fuhr erhalten:erhielt getreten:trat erschaffen:erschuf bekommen:bekam zerbrochen:zerbrach gesprochen:sprach gesessen:saß geschlossen:schloss gebeten:bat geliehen:lieh gestanden:stand getan:tat gefressen:fraß vergessen:vergaß geflogen:flog getroffen:traf gesehen:sah verlassen:verließ gestiegen:stieg geworfen:warf geschlagen:schlug gezwungen:zwang gestochen:stach gewiesen:wies gewonnen:gewann verloren:verlor gestritten:stritt getragen:trug gegriffen:griff gelaufen:lief ertragen:ertrug begangen:beging geschworen:schwor geflohen:floh genossen:genoss geschnitten:schnitt gerissen:riss geschrien:schrie begonnen:begann begeben:begab gewachsen:wuchs gestohlen:stahl gesprungen:sprang verdorben:verdarb betreten:betrat verglichen:verglich widersprochen:widersprach geboten:bot geschwommen:schwamm gemessen:maß verborgen:verbarg verraten:verriet entworfen:entwarf geworden:wurde gewesen:war gedacht:dachte gebracht:brachte gekannt:kannte gewusst:wusste gerufen:rief geholfen:half gestoßen:stieß gebissen:biss bewiesen:bewies verstanden:verstand beschrieben:beschrieb geschossen:schoss gegossen:goss gebogen:bog gehoben:hob versprochen:versprach empfangen:empfing verboten:verbot geschoben:schob geschwiegen:schwieg geritten:ritt gesungen:sang gestorben:starb verziehen:verzieh erschienen:erschien geschehen:geschah unterbrochen:unterbrach gehangen:hing befohlen:befahl gegraben:grub gefroren:fror gerannt:rannte gebrannt:brannte genannt:nannte gewandt:wandte gelegen:lag gesunken:sank geschienen:schien entschieden:entschied gestrichen:strich gefangen:fing entkommen:entkam verschwunden:verschwand gelogen:log'),
    vorsilbe: /^(zurück|zusammen|weiter|weg|hinunter|hinauf|hinein|heraus|herein|nieder|statt|teil|fest|vorbei|auf|aus|ab|an|ein|vor|nach|mit|zu|um|her|hin|los)(ge.+(?:t|en))$/,
    schwach: p => /^ge.{3,}t$/.test(p) ? [p.slice(2) + 'e'] : (/^(be|er|ver|zer|ent|miss|über|unter|wieder).{3,}t$|.iert$/.test(p) ? [p + 'e'] : null),
    gleich: 'großmutter/oma großvater/opa mutter/mama vater/papa zimmer/raum laden/geschäft lokomotive/lok jacht/yacht auto/wagen fahrrad/rad samstag/sonnabend karotte/möhre sofa/couch arzt/doktor orange/apfelsine klug/schlau reich/wohlhabend abendessen/abendbrot tischler/schreiner separat/getrennt erhielt/bekam',
    nurHin: 'ehefrau:frau ehemann:mann bauernhof:hof pachthof:hof kieselstein:kiesel handy:telefon'
  },
  en: {
    nein: uebsListe('not no never'),
    lage: { before: 'vor', after: 'nach', behind: 'hinter', under: 'unter', over: 'ueber', above: 'ueber', between: 'zwischen', without: 'ohne', with: 'mit', out: 'aus', next: 'neben', beside: 'neben' },
    hilf: uebsListe('has have had did was were is are am'),
    jetzt: uebsListe('is am are'), frueher: uebsListe('was were'),
    wieIst: uebsListe('has have stands lies sits'),
    frage: uebsListe('where what who whom whose how why when'), frageGleich: {},
    darf: 'down has have had just now currently there one that this got very so his her their',
    perfektMit: uebsListe('has have'),
    teile: uebsPaare('gone:went been:was eaten:ate taken:took written:wrote broken:broke fallen:fell given:gave drunk:drank drawn:drew spoken:spoke flown:flew grown:grew forgotten:forgot shaken:shook stolen:stole risen:rose overcome:overcame run:ran hidden:hid beaten:beat thrown:threw woken:woke swum:swam sworn:swore chosen:chose begun:began come:came become:became frozen:froze done:did seen:saw known:knew ridden:rode bitten:bit torn:tore worn:wore gotten:got'),
    vorsilbe: null, schwach: () => null,
    gleich: 'grandmother/grandma grandfather/grandpa mother/mom/mum father/dad shop/store rich/wealthy big/large small/little bike/bicycle phone/telephone film/movie doctor/physician clever/smart sofa/couch trousers/pants holiday/vacation garbage/trash/rubbish colour/color favourite/favorite centre/center theatre/theater neighbour/neighbor grey/gray levelled/leveled travelled/traveled kilometre/kilometer metre/meter jewellery/jewelry forest/woods sick/ill present/gift answer/reply street/road yacht/boat',
    nurHin: ''
  },
  ru: {
    nein: uebsListe('не нет никогда'),
    lage: { 'перед': 'vor', 'до': 'vor', 'после': 'nach', 'под': 'unter', 'над': 'ueber', 'между': 'zwischen', 'без': 'ohne', 'из': 'aus', 'за': 'hinter', 'позади': 'hinter' },
    hilf: uebsListe('был была было были'), jetzt: new Set(), frueher: uebsListe('был была было были'),
    wieIst: new Set(),
    frage: uebsListe('где что кто кого как почему когда куда откуда сколько чей чья чье чьи зачем'), frageGleich: { 'зачем': 'почему' },
    darf: 'позади сидит стоит лежит находится это этот эта эти этого сейчас вот уже идет свой свою своего своей своих один одна одно',
    perfektMit: null, teile: new Map(), vorsilbe: null, schwach: () => null,
    gleich: 'мать/мама отец/папа врач/доктор автомобиль/машина жена/супруга муж/супруг отель/гостиница учитель/преподаватель урок/занятие магазин/лавка',
    nurHin: ''
  }
};
const uebsMehr = () => UEBS_MEHR[UEBS_AKT.code];
const uebsEines = (l, menge) => l.some(w => menge.has(w));
/* Aus den geschriebenen Wörtern werden Stämme, einmal je Sprache. */
function uebsStaemme(){
  const m = uebsMehr();
  if (m.gleichStamm) return m;
  m.gleichStamm = new Map();
  const dazu = (a, b) => { const s = uebsStamm(a); if (!m.gleichStamm.has(s)) m.gleichStamm.set(s, new Set()); m.gleichStamm.get(s).add(uebsStamm(b)); };
  for (const g of m.gleich.split(' ').filter(Boolean)){ const l = g.split('/'); for (const a of l) for (const b of l) if (a !== b) dazu(a, b); }
  for (const p of m.nurHin.split(' ').filter(Boolean)) dazu(...p.split(':'));
  m.darfStamm = new Set(m.darf.split(' ').map(uebsStamm));
  return m;
}
/* Ein anderes Wort, das sicher dasselbe heißt („Oma“ für „Großmutter“, „color“ für „colour“). Von Hand, bewusst kurz. */
function uebsGleichesWort(k, stamm){
  const g = uebsStaemme().gleichStamm.get(stamm);
  return !!g && [...g].some(s => k.eingabeStamm.includes(s));
}

/* „Der Computer ist auf dem Tisch“ für „steht auf dem Tisch“ */
function uebsIstStattSteht(k, stamm){
  const M = uebsMehr();
  return uebsEines(k.eingabeWorte, M.jetzt) && !uebsEines(k.musterWorte, M.jetzt) && [...M.wieIst].some(w => uebsStamm(w) === stamm);
}

/* Wo steht das Wort des Musters in der Eingabe? Zuerst dasselbe Wort, dann derselbe Stamm („Arbeiter“ und „Arbeit“ haben denselben). */
const uebsStelle = (k, i) => { const j = k.eingabeWorte.indexOf(k.musterWorte[i]); return j >= 0 ? j : k.eingabeStamm.indexOf(k.musterStamm[i]); };

/* Klammern im Satz („zu einem Mann“) sind ein Hinweis an den Lernenden, kein Teil der Übersetzung. */
const uebsOhneKlammer = t => t.replace(/\([^)]*\)/g, ' ');

/* Perfekt und Präteritum sagen dasselbe. Steht ein Partizip neben haben/sein, wird es zur einfachen Vergangenheit; `gegen` ist die
   andere Seite, daraus wählt die Funktion Einzahl oder Mehrzahl („schreef“ oder „schreven“). */
function uebsPerfekt(worte, gegen){
  const m = uebsMehr();
  if (!m.perfektMit || !uebsEines(worte, m.perfektMit)) return worte;
  const wandle = p => { if (gegen.includes(p)) return null; const l = m.teile.get(p) || m.schwach(p); return l ? (l.find(x => gegen.includes(x)) || l[0]) : null; };
  const aus = [];
  for (const w of worte){
    const ganz = wandle(w), t = !ganz && m.vorsilbe && w.match(m.vorsilbe), teil = t && wandle(t[2]);
    if (ganz) aus.push(ganz); else if (teil) aus.push(teil, t[1]); else aus.push(w);
  }
  return aus;
}
/* Umgewandelt wird nur, wenn dann mehr zusammenpasst. Steht das Perfekt im MUSTER, fällt dort auch das Hilfsverb weg. */
function uebsPerfektPasst(k){
  const zahl = (a, b) => { const s = new Set(a.map(uebsStamm)); return b.filter(w => s.has(uebsStamm(w))).length; };
  const e = uebsPerfekt(k.eingabeWorte, k.musterWorte);
  if (e !== k.eingabeWorte && zahl(k.musterWorte, e) > zahl(k.musterWorte, k.eingabeWorte)){ k.eingabeWorte = e; return; }
  const mit = uebsMehr().perfektMit;
  if (!mit || uebsEines(k.eingabeWorte, mit)) return;
  const neu = uebsPerfekt(k.musterWorte, k.eingabeWorte), letzt = k.musterWorte[k.musterWorte.length - 1];
  if (neu === k.musterWorte || (neu.includes(letzt) && !mit.has(letzt))) return;   // das Partizip steht am Ende, sonst ist es keines
  const ohne = neu.filter(w => !mit.has(w)), da = new Set(k.eingabeWorte.map(uebsStamm)), fehlt = l => uebsInhalt(l).filter(w => !da.has(uebsStamm(w))).length;
  if (fehlt(ohne) < fehlt(k.musterWorte)) k.musterWorte = ohne;
}

/* A. Verneinung: steht sie nur auf einer Seite, ist die Aussage das Gegenteil. */
function uebsPruefeVerneinung(k){
  const nein = uebsMehr().nein, m = uebsEines(k.musterWorte, nein), e = uebsEines(k.eingabeWorte, nein);
  if (m === e) return null;
  return uebsBefund('verneinung', m ? 'Der Satz ist verneint, deine Übersetzung nicht.' : 'Deine Übersetzung ist verneint, der Satz nicht.', null);
}

/* B. Ort, Richtung, Mittel: Verhältniswörter, die einander ausschließen. */
function uebsPruefeLage(k){
  const L = uebsMehr().lage, c = UEBS_AKT.code, hol = l => new Set(l.map(w => L[w]).filter(Boolean)), m = hol(k.musterWorte), e = hol(k.eingabeWorte);
  /* „aus“ und „von“ sind oft beide richtig */
  const von = w => w === 'von' || w === 'vom' || w === 'van';
  if (k.eingabeWorte.some(von)) m.delete('aus');
  if (k.musterWorte.some(von)) e.delete('aus');
  /* eine abgetrennte Vorsilbe am Satzende („sah … vor“, „kam … aus“) ist kein Verhältniswort */
  if (c === 'de' || c === 'nl') for (const l of [k.musterWorte, k.eingabeWorte]){ const x = L[l[l.length - 1]]; if (x){ m.delete(x); e.delete(x); } }
  /* „von der Arbeit“ gegen „zur Arbeit“ */
  const her = l => l.some(w => /^(von|vom|aus)$/.test(w)), hin = l => l.some(w => /^(zu|zum|zur|nach)$/.test(w)), a = k.musterWorte, b = k.eingabeWorte;
  const verkehrt = c === 'de' && ((her(a) && !hin(a) && hin(b) && !her(b)) || (hin(a) && !her(a) && her(b) && !hin(b)));
  if (!verkehrt && ![...e].some(x => !m.has(x)) && ![...m].some(x => !e.has(x))) return null;
  return uebsBefund('verhaeltniswort', 'Ein kleines Wort passt nicht: Wo, wohin oder womit? Vergleiche es mit dem Satz.', null);
}

/* C. Zeit: „war“ statt „ist“, „kochte“ statt „kocht“, „worked“ statt „works“. Nie, wenn ein Hilfsverb dabei steht. */
function uebsZeitForm(w){
  if (UEBS_AKT.code === 'en') return /ed$/.test(w) ? 'v' : 'g';
  return /(л|ла|ло|ли|лся|лась|лось|лись)$/.test(w) ? 'v' : (/(ет|ит|ют|ят|ут|ат|ешь|ишь|ете|ите|ем|им)(ся|сь)?$/.test(w) ? 'g' : '');
}
function uebsPruefeZeit(k){
  const c = UEBS_AKT.code, M = uebsMehr();
  const mv = uebsEines(k.musterWorte, M.frueher), ev = uebsEines(k.eingabeWorte, M.frueher), mg = uebsEines(k.musterWorte, M.jetzt), eg = uebsEines(k.eingabeWorte, M.jetzt);
  const melde = () => uebsBefund('zeit', 'Die Zeit stimmt nicht: Gegenwart oder Vergangenheit?', null);
  if (c === 'ru' ? (mv !== ev && !k.zeilen.some(z => /^فِعْل/.test(String(z.rolle || '')))) : ((mv && eg && !ev) || (mg && ev && !mv && !eg))) return melde();
  if (c === 'nl' || uebsEines(k.eingabeWorte, M.hilf) || uebsEines(k.musterWorte, M.hilf)) return null;
  for (let i = 0; i < k.musterWorte.length; i++){
    const w = k.musterWorte[i], j = uebsStelle(k, i);
    if (j < 0) continue;
    const x = k.eingabeWorte[j];
    if (w === x) continue;
    if (c === 'de'){ if ((/te$/.test(w) && x === w.slice(0, -1)) || (/te$/.test(x) && w === x.slice(0, -1))) return melde(); }
    else { const a = uebsZeitForm(w), b = uebsZeitForm(x); if (a && b && a !== b) return melde(); }
  }
  return null;
}

/* D. Wer tut es, und wem? „der Lehrer“ gegen „den Lehrer“; ohne Fälle: erstes und letztes Wort getauscht. */
function uebsPruefeTausch(k){
  const c = UEBS_AKT.code, melde = () => uebsBefund('tausch', 'Wer tut es, und wem oder was gilt es? Das steht in deiner Übersetzung vertauscht.', null);
  if (c === 'de'){
    for (let i = 1; i < k.musterWorte.length; i++){
      const j = uebsStelle(k, i);
      if (j < 1 || UEBS_AKT.fuellworte.has(k.musterWorte[i])) continue;
      const a = k.musterWorte[i - 1], b = k.eingabeWorte[j - 1], ob = x => x === 'den' || x === 'dem';
      if ((a === 'der' && ob(b)) || (ob(a) && b === 'der')) return melde();
    }
    /* „Dieser Stuhl ist niedriger als das Bett“: bei einem Vergleich zählt, was vor und was hinter „als“ steht */
    const m = k.musterWorte.indexOf('als'), e = k.eingabeWorte.indexOf('als');
    if (m > 0 && e > 0 && /er$/.test(k.musterWorte[m - 1]) && /er$/.test(k.eingabeWorte[e - 1])){
      const vor = new Set(uebsInhalt(k.eingabeWorte.slice(0, e)).map(uebsStamm)), nach = uebsInhalt(k.musterWorte.slice(m + 1)).map(uebsStamm);
      if (nach.length && nach.every(s => vor.has(s))) return melde();
    }
  } else if (c === 'nl') return null;   /* „Een krant leest de vrouw“ geht auch, und Fälle gibt es nicht */
  else if (c === 'en'){
    const m = k.musterInhalt.map(uebsStamm), e = k.eingabeInhalt.map(uebsStamm), n = m.length;
    if (n < 3 || e.length !== n || k.eingabeWorte.includes('by')) return null;
    const lage = k.musterWorte.some(w => /^(in|on|at|from|to|of|under|behind|with|into|after|before)$/.test(w));
    if (!lage && m[0] === e[n - 1] && m[n - 1] === e[0] && m[0] !== m[n - 1]) return melde();
  } else {
    let anders = 0;
    k.musterWorte.forEach((w, i) => { const j = uebsStelle(k, i);
      if (j < 0 || uebsZeitForm(w) === 'v' || UEBS_AKT.fuellworte.has(w)) return; const x = k.eingabeWorte[j]; if (x !== w && !uebsZeitForm(x).startsWith('v')) anders++; });
    if (anders >= 2) return melde();
  }
  return null;
}

/* E. Ein anderes Fragewort, oder eine Frage statt einer Aussage. */
function uebsPruefeFrage(k){
  const M = uebsMehr(), gleich = w => M.frageGleich[w] || w, h = l => l.filter(w => M.frage.has(w)).map(gleich), m = h(k.musterWorte), e = h(k.eingabeWorte);
  if (m.length && e.length && !e.some(w => m.includes(w)) && /\?\s*$/.test(k.muster)) return uebsBefund('fragewort', 'Das Fragewort stimmt nicht.', null);
  if (!/\?/.test(k.muster) && /\?\s*$/.test(k.roh)) return uebsBefund('fragewort', 'Der Satz ist eine Aussage, keine Frage.', null);
  return null;
}

/* F. Wörter, die der Satz nicht hat. Erlaubt sind kleine Wörter und solche, die nur den Ton ändern. */
function uebsZuviel(k){
  const M = uebsStaemme(), kennt = new Set(k.musterStamm);
  for (const z of k.zeilen) uebsBedeutungsWorte(uebsBedeutung(z.rein || z.wort)).forEach(s => kennt.add(s));
  for (const s of k.musterStamm) (M.gleichStamm.get(s) || []).forEach(x => kennt.add(x));
  if (k.eingabeWorte.some(w => /^befind/.test(w))) ['mich', 'dich', 'uns', 'euch'].forEach(w => kennt.add(uebsStamm(w)));
  return k.eingabeInhalt.filter(w => { const s = uebsStamm(w); return !kennt.has(s) && !M.darfStamm.has(s); });
}
function uebsPruefeZuviel(k){
  const zuviel = uebsZuviel(k);
  return zuviel.length ? uebsBefund('zuviel', 'Das steht nicht im Satz: ' + zuviel.join(' · ') + '.', null) : null;
}

/* G. Einzahl oder Mehrzahl hinter dem Artikel: „die Hefte“ statt „das Heft“, „the books“ statt „the book“. */
function uebsPruefeMehrzahl(k){
  const c = UEBS_AKT.code; if (c === 'ru') return null;
  for (let i = 1; i < k.musterWorte.length; i++){
    const j = uebsStelle(k, i); if (j < 1) continue;
    const w = k.musterWorte[i], x = k.eingabeWorte[j], a = k.musterWorte[i - 1], b = k.eingabeWorte[j - 1];
    if (w === x || UEBS_AKT.fuellworte.has(w)) continue;
    let anders = false;
    if (c === 'de'){ const ez = y => /^(das|der|den|dem|ein|einen|dieser|dieses|diesen)$/.test(y); anders = (ez(a) && b === 'die') || (ez(b) && a === 'die');
      /* „das Haar“ und „die Haare“ sagen dasselbe */
      if (/^haar/.test(w)) anders = false; }
    else if (c === 'en') anders = a === 'the' && b === 'the' && (x === w + 's' || w === x + 's' || x === w + 'es' || w === x + 'es' || UEBS_EN_UNREGEL[x] === w || UEBS_EN_UNREGEL[w] === x);
    else { const art = y => y === 'de' || y === 'het'; anders = art(a) && art(b) && /(en|s)$/.test(w) !== /(en|s)$/.test(x); }
    if (anders) return uebsBefund('zahl', 'Einzahl oder Mehrzahl? Das stimmt nicht mit dem Satz überein.', null);
  }
  return null;
}

/* Genau ein Wort ist anders. Ob beides dasselbe heißt, kann die App nicht wissen; sie sagt darum nicht „fehlt“. */
function uebsEinWortAnders(k, fehlend){
  const f = [...new Set(fehlend)], z = uebsZuviel(k);
  if (f.length !== 1 || z.length !== 1) return null;
  const wort = k.musterInhalt.find(w => uebsStamm(w) === f[0]);
  return wort ? uebsBefund('anderes-wort', `Bei dir steht „${z[0]}“, im Satz „${wort}“. Heißt beides dasselbe, war deine Übersetzung richtig.`, null) : null;
}

/* ---------- Die Prüfung ---------- */

/* Die Reihenfolge ist die Rangfolge: was weiter oben steht, erklärt mehr.
   Ein ausgelassenes Wort ist der gröbste Fall und kommt zuerst; die
   Bestimmtheit ist der feinste und kommt zuletzt. */
const UEBS_PRUEFUNGEN = [
  uebsPruefeAuslassung,
  uebsPruefeIdafa,
  uebsPruefeAdjektivBezug,
  uebsPruefeBesitzer,
  uebsPruefeGenus,
  uebsPruefeAussage,
  uebsPruefeZahl,
  uebsPruefeBestimmtheit,
  /* Ab hier nur, wenn noch nichts gefunden ist: ein Befund reicht. */
  k => k.schon ? null : uebsPruefeVerneinung(k),
  k => k.schon ? null : uebsPruefeLage(k),
  k => k.schon ? null : uebsPruefeZeit(k),
  k => k.schon ? null : uebsPruefeTausch(k),
  k => k.schon ? null : uebsPruefeFrage(k),
  k => k.schon ? null : uebsPruefeZuviel(k),
  k => k.schon ? null : uebsPruefeMehrzahl(k)
];

function uebersetzungPruefen(satz, zeilen, eingabe, sprache){
  const code = uebsSpracheFuer(satz, sprache);
  UEBS_AKT = UEBS_SPRACHEN[code];
  try { return uebersetzungPruefenIn(code, satz, zeilen, eingabe); }
  finally { UEBS_AKT = UEBS_SPRACHEN.de; }
}

function uebersetzungPruefenIn(code, satz, zeilen, eingabe){
  /* Geprüft wird gegen den Satz der GEWÄHLTEN Sprache: satz.sentDe. Nur wenn die Prüfung auf Deutsch
     läuft, der gezeigte Satz aber übersetzt ist (eine Sprache ohne eigene Wortlisten), gilt der
     deutsche aus sentDeUr. */
  const muster = String((satz && ((code === 'de' && typeof satz.sentDeUr === 'string') ? satz.sentDeUr : satz.sentDe)) || '').trim();
  const roh    = String(eingabe == null ? '' : eingabe).trim();

  if (!muster){
    return { richtig: false, leer: false, ohneMuster: true, befunde: [], muster: '',
             text: 'Zu diesem Satz ist keine Musterübersetzung hinterlegt — deshalb kann hier nichts geprüft werden.' };
  }
  if (!roh){
    return { richtig: false, leer: true, befunde: [], muster,
             text: 'Da steht noch nichts. Schreib zuerst die Übersetzung ins Feld.' };
  }

  const k = {
    zeilen: Array.isArray(zeilen) ? zeilen : [],
    muster, roh,
    musterWorte:  uebsWorte(uebsOhneKlammer(muster)),
    eingabeWorte: uebsWorte(uebsOhneKlammer(roh))
  };
  if (!k.musterWorte.length) k.musterWorte = uebsWorte(muster);
  if (!k.eingabeWorte.length) k.eingabeWorte = uebsWorte(roh);
  /* „The man's guilty“: ein ’s ist hier „is“, wenn das Muster eines hat und die Eingabe keines */
  if (code === 'en' && k.musterWorte.includes('is') && !k.musterWorte.includes('s') && !k.eingabeWorte.includes('is')) k.eingabeWorte = k.eingabeWorte.map(w => w === 's' ? 'is' : w);
  uebsPerfektPasst(k);
  k.musterStamm   = k.musterWorte.map(uebsStamm);
  k.eingabeStamm  = k.eingabeWorte.map(uebsStamm);
  k.musterInhalt  = uebsInhalt(k.musterWorte);
  k.eingabeInhalt = uebsInhalt(k.eingabeWorte);
  k.eingabeDasZeigt = k.eingabeWorte.some((w, i) => uebsDasZeigt(k.eingabeWorte, i));

  k.andereBedeutung = uebsAndereBedeutungen(k);
  const fehlend = uebsInhalt(k.musterWorte).map(uebsStamm)
    .filter(s => !uebsEingabeHat(k, s) && !k.andereBedeutung.has(s));

  const befunde = [];
  for (const p of UEBS_PRUEFUNGEN){
    let b = null;
    /* ⛔ Eine kaputte Einzelprüfung darf die anderen nicht mitnehmen — dieselbe
       Vorsichtsmaßnahme wie in uebungenAufbauen(). */
    try { b = p(k); } catch(e){ b = null; }
    if (b){ befunde.push(b); k.schon = true; }
  }

  if (befunde.length === 1 && befunde[0].art === 'ausgelassen'){ const b = uebsEinWortAnders(k, fehlend); if (b) befunde[0] = b; }

  const richtig = !fehlend.length && !befunde.length;

  const ratlos = !richtig && !befunde.length;

  return { richtig, leer: false, ratlos, befunde, muster, sprache: code,
           fehlend: fehlend.length,
           text: richtig ? 'Richtig.' : null };
}

/* Die Rückmeldung als fertiger Text — was falsch ist, warum, und die richtige
   Übersetzung. Die Regelnamen stehen dabei, und zwar nur die, die im Satzmodus
   auch gelten dürfen (siehe uebsRegelErlaubt). */
function uebersetzungRueckmeldung(erg){
  if (!erg) return '';
  if (erg.richtig) return 'Richtig.';
  if (erg.leer || erg.ohneMuster) return erg.text || '';

  const teile = [];
  if (erg.ratlos){
    teile.push('Das ist nicht die Musterübersetzung. Vielleicht ist es nur anders formuliert und trotzdem richtig.');
  } else {
    for (const b of erg.befunde){
      const name = (b.regelId && uebsRegelErlaubt(b.regelId)) ? uebsRegelName(b.regelId) : null;
      teile.push(name ? `${b.text} (Regel: ${name})` : b.text);
    }
  }
  teile.push(`So heißt der Satz: „${erg.muster}"`);
  /* Englisch und Russisch: jeder Teil ist ein eigener Text des Katalogs; zusammengesetzt erkennt ihn
     der Übersetzer nicht immer (ein Teil mit „(Regel: …)“ endet ohne Punkt). In Deutsch gibt
     inSprache() den Text unverändert zurück. */
  return teile.map(t => (typeof inSprache === 'function') ? inSprache(t) : t).join(' ');
}

function uebersetzungRegel(erg){
  if (!erg || !erg.befunde) return null;
  for (const b of erg.befunde){
    if (b.regelId && uebsRegelErlaubt(b.regelId)) return b.regelId;
  }
  return null;
}

if (typeof module !== 'undefined' && module.exports){
  module.exports = {
    uebersetzungPruefen, uebersetzungRueckmeldung, uebersetzungRegel,
    uebsNorm, uebsWorte, uebsStamm, uebsInhalt,
    uebsHatAl, uebsHatBesitzYa, uebsBedeutungsWorte,
    uebsStammDe, uebsStammEn, uebsStammRu, uebsSpracheFuer,
    UEBS_PRUEFUNGEN, UEBS_SPRACHEN
  };
}
