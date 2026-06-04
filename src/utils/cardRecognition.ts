import TextRecognition from '@react-native-ml-kit/text-recognition';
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
 * @param imageUri - Local URI of the card image (from gallery picker or camera).
 * @returns The recognized Pokemon, or `null` if no match was found.
 */
export async function recognizePokemonFromImage(
  imageUri: string
): Promise<RecognitionResult | null> {
  const result = await TextRecognition.recognize(imageUri);

  // Extract text blocks ordered top-to-bottom (ML Kit returns them this way)
  const textBlocks = result.blocks.map((block) => block.text);

  console.log('[OCR] blocks:', JSON.stringify(textBlocks));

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
