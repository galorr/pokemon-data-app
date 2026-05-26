import {
  POKEMON_NAMES_HE,
  POKEMON_NAMES_HE_TO_EN,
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
 * 3-pass matching against all 151 Gen 1 Pokemon names.
 *
 * @param textBlocks - OCR text blocks, ordered top-to-bottom (Pokemon name is at the top of the card).
 * @returns The best match, or `null` if nothing matched.
 */
export function matchPokemonName(textBlocks: string[]): MatchResult | null {
  // Pass 1: Exact substring — check if any known name appears as a substring in each block
  for (const block of textBlocks) {
    const lower = block.toLowerCase();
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
    const words = block.split(/\s+/);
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

  // Pass 3: Fuzzy (Levenshtein) — allow up to 30% character errors
  for (const block of textBlocks) {
    const words = block.split(/\s+/);
    for (const word of words) {
      if (word.length < 3) continue;
      const lower = word.toLowerCase();

      let bestMatch: string | null = null;
      let bestDist = Infinity;

      for (const name of KNOWN_NAMES) {
        if (name.length < 3) continue;
        // Only compare words of similar length
        if (Math.abs(lower.length - name.length) > 2) continue;

        const dist = levenshtein(lower, name);
        const threshold = Math.floor(name.length * 0.3);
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
