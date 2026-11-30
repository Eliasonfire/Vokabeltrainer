/* Schlüssel einer Aufnahme: aus dem gesprochenen Text gerechnet (30.11.2026, übernommen aus Talib,
   G:\1. Workspace\Arabisch-App\werkzeuge\stimme\ton-schluessel.mjs). Dieselbe Rechnung wie dort, damit
   die fertigen Talib-Aufnahmen eines gleichen Textes hier wiederverwendet werden können.
   ⛔ Dieselbe Rechnung steht in js/sprachausgabe.js (tonSchluessel, tonText); ändert sich eine, müssen
   beide geändert werden — test-stimme.mjs vergleicht sie.
   cyrb53 (gemeinfrei, bryc), 53 Bit, als Zahl zur Basis 36. */
export function tonText(roh){
  return String(roh || '').normalize('NFC').replace(/\s+/g, ' ').trim();
}
export function tonSchluessel(text){
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++){
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
