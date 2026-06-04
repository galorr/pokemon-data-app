import { recognizePokemonFromImage } from './cardRecognition';

const TEST_DIR = 'file:///sdcard/Pictures/PokemonTest/';

/** Filename stems that don't map 1:1 to PokeAPI keys */
const FILENAME_OVERRIDES: Record<string, string> = {
  farfetchd: "farfetch'd",
};

const TEST_STEMS = [
  'abra', 'arbok', 'arcanine', 'beedrill', 'bellsprout',
  'blastoise', 'bulbasaur', 'butterfree', 'caterpie', 'charizard', 'charmander',
  'charmeleon', 'clefable', 'clefairy', 'cloyster', 'cubone', 'dewgong',
  'diglett', 'dodrio', 'doduo', 'dragonite', 'drowzee', 'dugtrio',
  'ekans', 'electrode', 'exeggcute', 'exeggutor', 'farfetchd', 'fearow',
  'geodude', 'golbat', 'golduck', 'golem', 'graveler',
  'grimer', 'hitmonchan', 'hitmonlee', 'hypno',
  'ivysaur', 'jigglypuff', 'kadabra', 'kakuna', 'kingler', 'krabby',
  'lickitung', 'machamp', 'machoke',
  'mankey', 'marowak', 'meowth', 'metapod', 'mew', 'mewtwo', 'muk',
  'nidoking', 'nidoqueen', 'nidorina', 'nidorino', 'ninetales', 'oddish',
  'onix', 'parasect', 'pidgeot', 'pidgeotto', 'pidgey',
  'pikachu', 'poliwag', 'poliwhirl', 'poliwrath', 'ponyta', 'primeape',
  'psyduck', 'raichu', 'rapidash', 'raticate', 'rattata', 'sandshrew',
  'sandslash', 'shellder', 'slowbro', 'slowpoke',
  'spearow', 'squirtle', 'tentacool', 'tentacruel', 'venomoth', 'venonat',
  'venusaur', 'victreebel', 'vileplume', 'voltorb', 'vulpix', 'wartortle',
  'weedle', 'weepinbell', 'wigglytuff', 'zubat',
];

export async function runBatchTest(): Promise<void> {
  console.log(`[BATCH_TEST] Starting — ${TEST_STEMS.length} images`);
  let pass = 0;
  let fail = 0;

  for (const stem of TEST_STEMS) {
    const expected = FILENAME_OVERRIDES[stem] ?? stem;
    const uri = `${TEST_DIR}${stem}.jpg`;

    try {
      const result = await recognizePokemonFromImage(uri);
      const actual = result?.englishName ?? 'null';

      if (actual === expected) {
        console.log(`[BATCH_TEST] PASS  ${stem}`);
        pass++;
      } else {
        console.log(`[BATCH_TEST] FAIL  ${stem} → got "${actual}"`);
        fail++;
      }
    } catch (e) {
      console.log(`[BATCH_TEST] ERROR ${stem} → ${e}`);
      fail++;
    }
  }

  console.log(`[BATCH_TEST] DONE  ${pass}/${TEST_STEMS.length} passed, ${fail} failed`);
}
