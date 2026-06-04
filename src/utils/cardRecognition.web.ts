import { matchPokemonName } from './pokemonNameMatcher';

export interface RecognitionResult {
  /** English name (PokeAPI-compatible) */
  englishName: string;
  /** Hebrew name */
  hebrewName: string;
  /** The raw text block that matched */
  matchedText: string;
}

/**
 * Web fallback: recognizes a Pokemon from an image URI by matching the filename.
 * e.g. "/path/pikachu.jpg" → matches "pikachu" → returns Pikachu result.
 *
 * This replaces the native @react-native-ml-kit/text-recognition which is
 * Android/iOS only. On web, Vite resolves .web.ts before .ts automatically.
 */
export async function recognizePokemonFromImage(
  imageUri: string
): Promise<RecognitionResult | null> {
  const filename = imageUri.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
  if (!filename) return null;

  const match = matchPokemonName([filename]);
  if (!match) return null;

  return {
    englishName: match.englishName,
    hebrewName: match.hebrewName,
    matchedText: match.matchedText,
  };
}
