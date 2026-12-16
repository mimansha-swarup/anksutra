/**
 * Devanagari → Latin, using the spellings people put on their IDs ("Ram", "Krishna")
 * rather than a scholarly scheme ("Rāma", "Kṛṣṇa"). Names have no single correct
 * spelling, so the UI always shows the result and lets people change it.
 */

const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", ळ: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
};

/** Consonants that change sound with a nukta dot (U+093C). */
const NUKTA_CONSONANTS: Record<string, string> = {
  क: "q", ज: "z", ड: "r", ढ: "rh", फ: "f",
};

const INDEPENDENT_VOWELS: Record<string, string> = {
  अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri",
  ए: "e", ऐ: "ai", ऍ: "e", ओ: "o", औ: "au", ऑ: "o",
};

const VOWEL_SIGNS: Record<string, string> = {
  "\u093E": "a", // ा
  "\u093F": "i", // ि
  "\u0940": "i", // ी
  "\u0941": "u", // ु
  "\u0942": "u", // ू
  "\u0943": "ri", // ृ
  "\u0945": "e", // ॅ
  "\u0947": "e", // े
  "\u0948": "ai", // ै
  "\u0949": "o", // ॉ
  "\u094B": "o", // ो
  "\u094C": "au", // ौ
};

const NUKTA = "\u093C";
const VIRAMA = "\u094D";
const CHANDRABINDU = "\u0901";
const ANUSVARA = "\u0902";
const VISARGA = "\u0903";

const DEVANAGARI = /\p{Script=Devanagari}/u;
const DEVANAGARI_WORD = /[\p{Script=Devanagari}\u200C\u200D]+/gu;

/** A consonant (or none) with its vowel. `inherent` marks the unwritten "a" of क, ख, ग… */
type Unit = { onset: string; vowel: string; inherent: boolean; nasal: boolean; visarga: boolean };

export function hasDevanagari(text: string): boolean {
  return DEVANAGARI.test(text);
}

export function transliterateDevanagari(text: string): string {
  return text.normalize("NFC").replace(DEVANAGARI_WORD, transliterateWord);
}

function transliterateWord(word: string): string {
  const units = parseUnits(Array.from(word.replace(/[\u200C\u200D]/g, "")));
  dropSilentVowels(units);
  return units
    .map((unit, i) => unit.onset + unit.vowel + nasalSound(unit, units[i + 1]) + (unit.visarga ? "h" : ""))
    .join("");
}

function parseUnits(chars: string[]): Unit[] {
  const units: Unit[] = [];
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const last = units.at(-1);

    if (char in CONSONANTS) {
      const hasNukta = chars[i + 1] === NUKTA;
      let onset = (hasNukta && NUKTA_CONSONANTS[char]) || CONSONANTS[char];
      if (hasNukta) i++;
      // ज्ञ is said "gy" in Hindi: ज्ञान is Gyan.
      if (char === "ज" && chars[i + 1] === VIRAMA && chars[i + 2] === "ञ") {
        onset = "gy";
        i += 2;
      }
      units.push({ onset, vowel: "a", inherent: true, nasal: false, visarga: false });
    } else if (char in INDEPENDENT_VOWELS) {
      units.push({ onset: "", vowel: INDEPENDENT_VOWELS[char], inherent: false, nasal: false, visarga: false });
    } else if (!last) {
      continue;
    } else if (char in VOWEL_SIGNS) {
      last.vowel = VOWEL_SIGNS[char];
      last.inherent = false;
    } else if (char === VIRAMA) {
      last.vowel = "";
      last.inherent = false;
    } else if (char === ANUSVARA || char === CHANDRABINDU) {
      last.nasal = true;
    } else if (char === VISARGA) {
      last.visarga = true;
    }
  }
  return units;
}

/**
 * Hindi drops many unwritten "a" sounds: राम is Ram, not Rama, and राजकुमार is Rajkumar.
 * It is dropped at the end of a word, and between single consonants that have vowels on
 * both sides. After a cluster it stays: कृष्ण is Krishna.
 */
function dropSilentVowels(units: Unit[]): void {
  for (let i = units.length - 1; i > 0; i--) {
    const unit = units[i];
    if (!unit.inherent || unit.nasal || unit.visarga) continue;
    const followsVowel = units[i - 1].vowel !== "";
    const next = units[i + 1];
    const isLast = !next;
    const beforeSyllable = next !== undefined && next.onset !== "" && next.vowel !== "";
    if (followsVowel && (isLast || beforeSyllable)) unit.vowel = "";
  }
}

function nasalSound(unit: Unit, next: Unit | undefined): string {
  if (!unit.nasal) return "";
  if (next?.onset === "h") return "ng"; // सिंह is Singh
  if (next && /^[pbm]/.test(next.onset)) return "m"; // अंबिका is Ambika
  return "n";
}
