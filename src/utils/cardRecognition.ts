import TextRecognition, { TextRecognitionScript } from '@react-native-ml-kit/text-recognition';
import { matchPokemonName, MatchResult } from './pokemonNameMatcher';

export interface RecognitionResult {
  /** English name (PokeAPI-compatible) */
  englishName: string;
  /** Hebrew name */
  hebrewName: string;
  /** The raw OCR text block that matched */
  matchedText: string;
}

/**
 * Recognizes a Pokemon from a card image using on-device OCR.
 *
 * Runs Japanese OCR first (for Japanese cards with katakana names), then falls
 * back to Latin OCR if no match is found (for English cards).
 *
 * @param imageUri - Local URI of the card image (from gallery picker or camera).
 * @returns The recognized Pokemon, or `null` if no match was found.
 */
export async function recognizePokemonFromImage(
  imageUri: string
): Promise<RecognitionResult | null> {
  // Run both scripts in parallel — Japanese cards need JAPANESE, English cards need LATIN.
  const [jaResult, latinResult] = await Promise.all([
    TextRecognition.recognize(imageUri, TextRecognitionScript.JAPANESE),
    TextRecognition.recognize(imageUri, TextRecognitionScript.LATIN),
  ]);

  const jaBlocks = jaResult.blocks.map((block) => block.text);
  const latinBlocks = latinResult.blocks.map((block) => block.text);

  // Merge blocks: Japanese first (name is typically at top), then Latin.
  // Dedup by exact string to avoid duplicate blocks when both scripts read the same text.
  const seen = new Set<string>();
  const textBlocks: string[] = [];
  for (const b of [...jaBlocks, ...latinBlocks]) {
    if (!seen.has(b)) {
      seen.add(b);
      textBlocks.push(b);
    }
  }

  console.log('[OCR] ja:', JSON.stringify(jaBlocks));
  console.log('[OCR] latin:', JSON.stringify(latinBlocks));

  if (textBlocks.length === 0) {
    console.log('[OCR] no text found');
    return null;
  }

  const match = matchPokemonName(textBlocks);
  console.log('[OCR] match:', match ? match.englishName : 'null');
  if (!match) {
    return null;
  }

  return {
    englishName: match.englishName,
    hebrewName: match.hebrewName,
    matchedText: match.matchedText,
  };
}
