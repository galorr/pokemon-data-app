import {
  POKEMON_NAMES_HE,
  POKEMON_NAMES_JA,
} from '../constants/translations';

export interface MatchResult {
  /** English name (lowercase, PokeAPI-compatible key) */
  englishName: string;
  /** Hebrew name */
  hebrewName: string;
  /** The OCR text block that matched */
  matchedText: string;
}

/**
 * Pre-computed lookup: all known names (English lowercase + Hebrew) → English key.
 */
const NAME_LOOKUP: Map<string, string> = new Map();

for (const [en, he] of Object.entries(POKEMON_NAMES_HE)) {
  NAME_LOOKUP.set(en.toLowerCase(), en);
  NAME_LOOKUP.set(he, en);
}
for (const [en, ja] of Object.entries(POKEMON_NAMES_JA)) {
  NAME_LOOKUP.set(ja, en);
}

/** All known names sorted longest-first so longer names match before shorter substrings. */
const KNOWN_NAMES = [...NAME_LOOKUP.keys()].sort((a, b) => b.length - a.length);

/**
 * Japanese cards list attack/effect text entirely in katakana/kanji, which can mention
 * other Pokémon. Restrict katakana name matching to the first few OCR blocks (card name area).
 */
const EARLY_BLOCK_COUNT = 4;
const isKatakana = (s: string) => /[\u30A0-\u30FF]/.test(s);
const JA_NAMES = KNOWN_NAMES.filter(isKatakana);
const NON_JA_NAMES = KNOWN_NAMES.filter(n => !isKatakana(n));

/**
 * Pokédex number → English name (Gen 1, 1–151).
 * Built from the insertion order of POKEMON_NAMES_HE.
 */
const POKEDEX_LOOKUP: Map<number, string> = new Map();
let _idx = 1;
for (const en of Object.keys(POKEMON_NAMES_HE)) {
  POKEDEX_LOOKUP.set(_idx++, en);
}

/** Count characters that match at the same index (positional overlap). */
function samePositionCount(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  let count = 0;
  for (let i = 0; i < len; i++) {
    if (a[i] === b[i]) count++;
  }
  return count;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/**
 * Normalize apostrophe variants so OCR output matches stored names.
 * Hebrew geresh (׳), curly quotes, and straight apostrophe are all treated the same.
 */
function normalizeApostrophes(s: string): string {
  return s.replace(/['\u2018\u2019\u05F3\u02BC]/g, "'");
}

/**
 * Try to extract a Pokédex number from OCR text blocks.
 * Only uses explicit prefix patterns (No.025, #025) to avoid false positives
 * from HP/damage values on the card.
 */
function extractPokedexNumber(textBlocks: string[]): { num: number; block: string } | null {
  // Only match with explicit "No." prefix — bare # can appear in set IDs like "ID#71-I".
  // \b before No ensures we don't match "No" inside words like "Hypno130".
  // Negative lookahead (?![\w-]) prevents matching set numbers like "No.077-ex220".
  const prefixRe = /\bNo\.?\s*0*(\d{1,3})(?![\w-])/gi;
  for (const block of textBlocks) {
    let m: RegExpExecArray | null;
    prefixRe.lastIndex = 0;
    while ((m = prefixRe.exec(block)) !== null) {
      const num = parseInt(m[1], 10);
      if (num >= 1 && num <= 386) {
        return { num, block };
      }
    }
  }

  // Zero-padded 3-digit number: require NOT followed by dash or alphanumeric
  // to avoid matching set numbers like "077-ex220" or "077/102".
  const paddedRe = /\b(0\d{2})(?![\w/-])/g;
  for (const block of textBlocks) {
    let m: RegExpExecArray | null;
    paddedRe.lastIndex = 0;
    while ((m = paddedRe.exec(block)) !== null) {
      const num = parseInt(m[1], 10);
      if (num >= 1 && num <= 386) {
        return { num, block };
      }
    }
  }

  return null;
}

/**
 * 4-pass matching against Gen 1–3 Pokémon.
 *
 * Pass 0: Pokédex number — language-independent, works on any card.
 * Pass 1: Exact substring of known name (English, Hebrew, or Japanese katakana).
 * Pass 2: Word-level exact match.
 * Pass 3: Fuzzy (Levenshtein) — early blocks only; up to 40% edit distance; requires ≥1 same-position char match.
 *
 * @param textBlocks - OCR text blocks, ordered top-to-bottom.
 * @returns The best match, or `null` if nothing matched.
 */
export function matchPokemonName(textBlocks: string[]): MatchResult | null {
  // Pass 0: Pokédex number (language-independent)
  const numResult = extractPokedexNumber(textBlocks);
  if (numResult) {
    const en = POKEDEX_LOOKUP.get(numResult.num);
    if (en) {
      return {
        englishName: en,
        hebrewName: POKEMON_NAMES_HE[en],
        matchedText: numResult.block,
      };
    }
  }

  const earlyBlocks = textBlocks.slice(0, EARLY_BLOCK_COUNT);

  // Pass 1: Exact substring
  // Japanese katakana names are restricted to early blocks to avoid attack-text false positives.
  for (const [blocks, names] of [
    [textBlocks, NON_JA_NAMES],
    [earlyBlocks, JA_NAMES],
  ] as [string[], string[]][]) {
    for (const block of blocks) {
      const normalized = normalizeApostrophes(block);
      const lower = normalized.toLowerCase();
      for (const name of names) {
        if (name.length >= 3 && lower.includes(name)) {
          const en = NAME_LOOKUP.get(name)!;
          return {
            englishName: en,
            hebrewName: POKEMON_NAMES_HE[en],
            matchedText: block,
          };
        }
      }
    }
  }

  // Pass 2: Word-level exact
  for (const [blocks, jaOnly] of [
    [textBlocks, false],
    [earlyBlocks, true],
  ] as [string[], boolean][]) {
    for (const block of blocks) {
      const words = normalizeApostrophes(block).split(/\s+/);
      for (const word of words) {
        if (jaOnly !== isKatakana(word)) continue;
        const lower = word.toLowerCase();
        const en = NAME_LOOKUP.get(lower);
        if (en) {
          return {
            englishName: en,
            hebrewName: POKEMON_NAMES_HE[en],
            matchedText: block,
          };
        }
      }
    }
  }

  // Pass 3a: Fuzzy NON_JA — restricted to earlyBlocks to prevent attack-text false positives.
  // Min word length 4 to avoid garbage short tokens matching short names (e.g. "mez"→"mew").
  for (const block of earlyBlocks) {
    const words = normalizeApostrophes(block).split(/\s+/);
    for (const word of words) {
      const lower = word.toLowerCase();
      if (lower.length < 4) continue;

      let bestMatch: string | null = null;
      let bestDist = Infinity;

      for (const name of NON_JA_NAMES) {
        if (name.length < 3) continue;
        if (Math.abs(lower.length - name.length) > 3) continue;

        const dist = levenshtein(lower, name);
        const threshold = Math.round(name.length * 0.4);
        if (dist <= threshold && dist < bestDist && samePositionCount(lower, name) >= 1) {
          bestDist = dist;
          bestMatch = name;
        }
      }

      if (bestMatch) {
        const en = NAME_LOOKUP.get(bestMatch)!;
        return { englishName: en, hebrewName: POKEMON_NAMES_HE[en], matchedText: block };
      }
    }
  }

  // Pass 3b: Fuzzy JA — restricted to earlyBlocks.
  // Min word length 3 (katakana Pokémon names can be as short as 3 chars, e.g. プテラ).
  // Strips leading non-katakana OCR noise before comparing (e.g. 「テッカニン → テッカニン).
  // Accepts match if name ends with the normalized word, to handle OCR dropping the first char.
  for (const block of earlyBlocks) {
    const words = normalizeApostrophes(block).split(/\s+/);
    for (const word of words) {
      if (!isKatakana(word)) continue;
      const normalized = word.replace(/^[^\u30A0-\u30FF]+/, '');
      if (normalized.length < 3) continue;

      let bestMatch: string | null = null;
      let bestDist = Infinity;

      for (const name of JA_NAMES) {
        if (name.length < 3) continue;
        if (Math.abs(normalized.length - name.length) > 3) continue;

        const dist = levenshtein(normalized, name);
        const threshold = Math.round(name.length * 0.4);
        // Accept if samePositionCount ≥ 1, OR if the name ends with the OCR fragment
        // (handles OCR dropping the first katakana character of the name).
        if (dist <= threshold && dist < bestDist &&
            (samePositionCount(normalized, name) >= 1 || name.endsWith(normalized))) {
          bestDist = dist;
          bestMatch = name;
        }
      }

      if (bestMatch) {
        const en = NAME_LOOKUP.get(bestMatch)!;
        return { englishName: en, hebrewName: POKEMON_NAMES_HE[en], matchedText: block };
      }
    }
  }

  return null;
}
