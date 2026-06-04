import {
  POKEMON_NAMES_HE,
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

/** All known names sorted longest-first so longer names match before shorter substrings. */
const KNOWN_NAMES = [...NAME_LOOKUP.keys()].sort((a, b) => b.length - a.length);

/**
 * Pokédex number → English name (Gen 1, 1–151).
 * Built from the insertion order of POKEMON_NAMES_HE.
 */
const POKEDEX_LOOKUP: Map<number, string> = new Map();
let _idx = 1;
for (const en of Object.keys(POKEMON_NAMES_HE)) {
  POKEDEX_LOOKUP.set(_idx++, en);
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
  // Only match with explicit prefix — bare numbers are too ambiguous (HP, damage, etc.)
  const prefixRe = /(?:No\.?\s*|#\s*)0*(\d{1,3})\b/gi;
  for (const block of textBlocks) {
    let m: RegExpExecArray | null;
    prefixRe.lastIndex = 0;
    while ((m = prefixRe.exec(block)) !== null) {
      const num = parseInt(m[1], 10);
      if (num >= 1 && num <= 151) {
        return { num, block };
      }
    }
  }

  // Zero-padded 3-digit number only (e.g. "025") — less ambiguous than bare 2-digit
  const paddedRe = /\b(0\d{2})\b/g;
  for (const block of textBlocks) {
    let m: RegExpExecArray | null;
    paddedRe.lastIndex = 0;
    while ((m = paddedRe.exec(block)) !== null) {
      const num = parseInt(m[1], 10);
      if (num >= 1 && num <= 151) {
        return { num, block };
      }
    }
  }

  return null;
}

/**
 * 4-pass matching against all 151 Gen 1 Pokémon.
 *
 * Pass 0: Pokédex number — language-independent, works on any card.
 * Pass 1: Exact substring of known name (English or Hebrew).
 * Pass 2: Word-level exact match.
 * Pass 3: Fuzzy (Levenshtein) — up to 30% errors for English, 40% for Hebrew.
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

  // Pass 1: Exact substring — check if any known name appears as a substring in each block
  for (const block of textBlocks) {
    const normalized = normalizeApostrophes(block);
    const lower = normalized.toLowerCase();
    for (const name of KNOWN_NAMES) {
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

  // Pass 2: Word-level exact — split blocks by whitespace, check each word
  for (const block of textBlocks) {
    const words = normalizeApostrophes(block).split(/\s+/);
    for (const word of words) {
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

  // Pass 3: Fuzzy (Levenshtein)
  // Hebrew words get a slightly higher tolerance since OCR errors are more common.
  const isHebrew = (s: string) => /[\u05D0-\u05EA]/.test(s);

  for (const block of textBlocks) {
    const words = normalizeApostrophes(block).split(/\s+/);
    for (const word of words) {
      if (word.length < 3) continue;
      const lower = word.toLowerCase();

      let bestMatch: string | null = null;
      let bestDist = Infinity;

      for (const name of KNOWN_NAMES) {
        if (name.length < 3) continue;
        if (Math.abs(lower.length - name.length) > 3) continue;

        const dist = levenshtein(lower, name);
        const tolerance = isHebrew(name) ? 0.4 : 0.3;
        const threshold = Math.floor(name.length * tolerance);
        if (dist <= threshold && dist < bestDist) {
          bestDist = dist;
          bestMatch = name;
        }
      }

      if (bestMatch) {
        const en = NAME_LOOKUP.get(bestMatch)!;
        return {
          englishName: en,
          hebrewName: POKEMON_NAMES_HE[en],
          matchedText: block,
        };
      }
    }
  }

  return null;
}
