import { recognizePokemonFromImage } from './cardRecognition';

const TEST_DIR = 'file:///sdcard/Pictures/PokemonTest/';

/** Filename stems that don't map 1:1 to PokeAPI keys */
const FILENAME_OVERRIDES: Record<string, string> = {
  farfetchd: "farfetch'd",
  hooh: 'ho-oh',
  mrmime: 'mr-mime',
  // Mega variant stems (Charizard X/Y, Mewtwo X/Y)
  charizardx: 'charizard',
  charizardy: 'charizard',
  mewtwox: 'mewtwo',
  mewtwoy: 'mewtwo',
};

/** Strip variant suffix to get base Pokémon name, then apply overrides */
const VARIANT_SUFFIXES = ['_altart', '_fullart', '_goldstar', '_vmax', '_mega', '_v'];

function getExpectedName(stem: string): string {
  if (FILENAME_OVERRIDES[stem]) return FILENAME_OVERRIDES[stem];
  for (const suffix of VARIANT_SUFFIXES) {
    if (stem.endsWith(suffix)) {
      const base = stem.slice(0, -suffix.length);
      return FILENAME_OVERRIDES[base] ?? base;
    }
  }
  return stem;
}

const TEST_STEMS = [
  // Gen 1
  'abra', 'aerodactyl', 'arbok', 'arcanine', 'articuno',
  'beedrill', 'bellsprout', 'blastoise', 'bulbasaur', 'butterfree',
  'caterpie', 'chansey', 'charizard', 'charmander', 'charmeleon',
  'clefable', 'clefairy', 'cloyster', 'cubone', 'dewgong', 'diglett',
  'ditto', 'dodrio', 'doduo', 'dragonite', 'dratini',
  'drowzee', 'dugtrio', 'ekans', 'electabuzz', 'electrode',
  'exeggcute', 'exeggutor', 'farfetchd', 'fearow', 'flareon',
  'geodude', 'golbat', 'goldeen', 'golduck',
  'golem', 'graveler', 'grimer', 'gyarados',
  'hitmonchan', 'hitmonlee', 'horsea', 'hypno',
  'ivysaur', 'jigglypuff', 'jolteon', 'kabuto', 'kabutops',
  'kadabra', 'kakuna', 'kingler', 'koffing', 'krabby',
  'lapras', 'lickitung', 'machamp', 'machoke',
  'magmar', 'mankey', 'marowak', 'meowth',
  'metapod', 'mew', 'mewtwo', 'moltres', 'mrmime', 'muk',
  'nidoking', 'nidoqueen', 'nidorina', 'nidorino', 'ninetales', 'oddish',
  'omanyte', 'omastar', 'onix', 'parasect',
  'pidgeot', 'pidgeotto', 'pidgey', 'pikachu', 'pinsir',
  'poliwag', 'poliwhirl', 'poliwrath', 'ponyta', 'porygon', 'primeape',
  'psyduck', 'raichu', 'rapidash', 'raticate', 'rattata',
  'rhydon', 'rhyhorn', 'sandshrew', 'sandslash', 'scyther',
  'seadra', 'seaking', 'shellder', 'slowbro', 'slowpoke',
  'spearow', 'squirtle', 'starmie', 'staryu',
  'tangela', 'tauros', 'tentacool', 'tentacruel',
  'venomoth', 'venonat', 'venusaur', 'victreebel', 'vileplume',
  'voltorb', 'vulpix', 'wartortle', 'weedle', 'weepinbell', 'weezing',
  'wigglytuff', 'zubat',
  // Gen 2
  'ampharos', 'ariados', 'azumarill', 'bayleef', 'bellossom',
  'blissey', 'celebi', 'chikorita', 'chinchou',
  'crobat', 'croconaw', 'cyndaquil', 'donphan', 'dunsparce',
  'elekid', 'entei', 'espeon', 'feraligatr', 'flaaffy', 'forretress',
  'furret', 'girafarig', 'gligar', 'heracross', 'hitmontop',
  'hoothoot', 'hoppip', 'houndoom', 'houndour', 'igglybuff',
  'jumpluff', 'lanturn', 'larvitar', 'ledian', 'ledyba',
  'lugia', 'magcargo', 'mantine',
  'meganium', 'miltank', 'murkrow', 'natu',
  'phanpy', 'pichu', 'piloswine', 'pineco', 'politoed',
  'porygon2', 'pupitar', 'quagsire', 'quilava', 'raikou',
  'remoraid', 'scizor', 'sentret', 'shuckle', 'skarmory', 'skiploom',
  'slowking', 'slugma', 'smoochum', 'sneasel', 'snubbull',
  'spinarak', 'stantler', 'steelix', 'sudowoodo', 'sunflora',
  'sunkern', 'swinub', 'teddiursa', 'togepi', 'togetic',
  'typhlosion', 'tyranitar', 'tyrogue', 'unown', 'ursaring',
  'wobbuffet', 'wooper', 'xatu', 'yanma',
  // Gen 3
  'aggron', 'aron', 'azurill', 'beautifly', 'blaziken', 'breloom',
  'cascoon', 'combusken', 'delcatty', 'dustox', 'electrike',
  'grovyle', 'hariyama', 'kirlia', 'lairon', 'linoone',
  'lotad', 'loudred', 'ludicolo', 'makuhita',
  'marshtomp', 'masquerain', 'mawile', 'medicham', 'meditite', 'mightyena',
  'minun', 'nincada', 'ninjask', 'nosepass', 'nuzleaf',
  'pelipper', 'poochyena', 'ralts', 'sableye', 'sceptile',
  'seedot', 'shiftry', 'shroomish', 'skitty',
  'slakoth', 'surskit', 'swellow',
  'torchic', 'treecko', 'vigoroth', 'volbeat', 'whismur', 'wingull',
  'wurmple', 'zigzagoon',
  // Variant cards — V
  'arceus_v', 'blastoise_v', 'blaziken_v', 'calyrex_v',
  'celebi_v', 'charizard_v', 'deoxys_v', 'dialga_v', 'dragonite_v',
  'eevee_v', 'eternatus_v', 'garchomp_v', 'genesect_v',
  'gengar_v', 'giratina_v', 'glaceon_v', 'greninja_v',
  'groudon_v', 'gyarados_v', 'hoopa_v', 'jirachi_v',
  'keldeo_v', 'kyogre_v',
  'latias_v', 'latios_v', 'leafeon_v', 'lucario_v',
  'lugia_v', 'machamp_v', 'meloetta_v', 'mew_v',
  'mewtwo_v', 'palkia_v', 'pikachu_v', 'rayquaza_v',
  'regidrago_v', 'regieleki_v', 'sceptile_v', 'snorlax_v',
  'swampert_v', 'sylveon_v', 'urshifu_v', 'venusaur_v',
  'victini_v', 'volcanion_v', 'xerneas_v', 'yveltal_v',
  'zacian_v', 'zamazenta_v', 'zygarde_v',
  // Variant cards — VMAX
  'alakazam_vmax', 'alcremie_vmax', 'appletun_vmax',
  'blastoise_vmax', 'butterfree_vmax', 'calyrex_vmax',
  'charizard_vmax',
  'centiskorch_vmax', 'cinderace_vmax', 'coalossal_vmax',
  'copperajah_vmax', 'corviknight_vmax', 'dragapult_vmax',
  'dragonite_vmax', 'duraludon_vmax', 'eevee_vmax',
  'espeon_vmax', 'eternatus_vmax', 'flapple_vmax',
  'flareon_vmax', 'garchomp_vmax', 'gengar_vmax',
  'glaceon_vmax', 'grimmsnarl_vmax', 'gyarados_vmax',
  'hatterene_vmax', 'inteleon_vmax', 'jolteon_vmax',
  'lapras_vmax', 'leafeon_vmax', 'lucario_vmax',
  'machamp_vmax', 'mew_vmax', 'mewtwo_vmax',
  'orbeetle_vmax', 'pikachu_vmax', 'polteageist_vmax',
  'rayquaza_vmax', 'regidrago_vmax', 'regieleki_vmax',
  'rillaboom_vmax', 'snorlax_vmax', 'sylveon_vmax',
  'toxapex_vmax', 'umbreon_vmax', 'urshifu_vmax',
  'vaporeon_vmax', 'venusaur_vmax', 'zacian_vmax', 'zamazenta_vmax',
  // Variant cards — Mega
  'abomasnow_mega', 'absol_mega', 'aerodactyl_mega', 'aggron_mega',
  'alakazam_mega', 'altaria_mega', 'ampharos_mega',
  'audino_mega', 'banette_mega', 'beedrill_mega',
  'blastoise_mega', 'blaziken_mega', 'camerupt_mega',
  'charizard_mega', 'charizardx_mega', 'charizardy_mega',
  'diancie_mega', 'gallade_mega', 'garchomp_mega',
  'gardevoir_mega', 'gengar_mega', 'glalie_mega',
  'gyarados_mega', 'heracross_mega', 'houndoom_mega',
  'kangaskhan_mega', 'latias_mega', 'latios_mega',
  'lopunny_mega', 'lucario_mega', 'manectric_mega',
  'mawile_mega', 'medicham_mega', 'metagross_mega',
  'mewtwo_mega', 'mewtwox_mega', 'mewtwoy_mega',
  'pidgeot_mega', 'pinsir_mega', 'rayquaza_mega',
  'sableye_mega', 'salamence_mega', 'sceptile_mega',
  'scizor_mega', 'sharpedo_mega', 'slowbro_mega',
  'steelix_mega', 'swampert_mega', 'tyranitar_mega',
  'venusaur_mega',
  // Variant cards — Gold Star
  'alakazam_goldstar', 'arceus_goldstar', 'articuno_goldstar',
  'blastoise_goldstar', 'blaziken_goldstar', 'celebi_goldstar',
  'charizard_goldstar', 'cyndaquil_goldstar', 'darkrai_goldstar', 'dragonite_goldstar',
  'eevee_goldstar', 'entei_goldstar', 'espeon_goldstar',
  'flareon_goldstar', 'gengar_goldstar', 'groudon_goldstar',
  'gyarados_goldstar', 'ho-oh_goldstar', 'jirachi_goldstar',
  'jolteon_goldstar', 'kabutops_goldstar', 'kyogre_goldstar',
  'latias_goldstar', 'latios_goldstar', 'lucario_goldstar',
  'lugia_goldstar', 'machamp_goldstar', 'mew_goldstar',
  'mewtwo_goldstar', 'moltres_goldstar', 'mudkip_goldstar',
  'pikachu_goldstar', 'raichu_goldstar', 'raikou_goldstar',
  'rayquaza_goldstar', 'regice_goldstar', 'regirock_goldstar',
  'registeel_goldstar',
  'salamence_goldstar', 'sceptile_goldstar', 'snorlax_goldstar',
  'suicune_goldstar', 'swampert_goldstar', 'torchic_goldstar',
  'totodile_goldstar', 'treecko_goldstar', 'umbreon_goldstar',
  'vaporeon_goldstar', 'venusaur_goldstar', 'zapdos_goldstar',
  // Variant cards — Full Art
  'arceus_fullart', 'blaziken_fullart', 'calyrex_fullart', 'celebi_fullart',
  'charizard_fullart', 'decidueye_fullart', 'deoxys_fullart', 'dialga_fullart',
  'eevee_fullart', 'eternatus_fullart', 'garchomp_fullart',
  'genesect_fullart', 'gengar_fullart', 'greninja_fullart',
  'hoopa_fullart', 'incineroar_fullart', 'jirachi_fullart',
  'keldeo_fullart', 'latias_fullart', 'latios_fullart',
  'lucario_fullart', 'lugia_fullart', 'lunala_fullart',
  'magearna_fullart', 'marshadow_fullart', 'melmetal_fullart',
  'meloetta_fullart', 'mew_fullart', 'mewtwo_fullart',
  'necrozma_fullart', 'hooh_fullart', 'pikachu_fullart',
  'primarina_fullart', 'rayquaza_fullart',
  'regidrago_fullart', 'regieleki_fullart',
  'sceptile_fullart', 'snorlax_fullart', 'solgaleo_fullart',
  'swampert_fullart', 'sylveon_fullart',
  'urshifu_fullart', 'victini_fullart', 'volcanion_fullart',
  'xerneas_fullart', 'yveltal_fullart',
  'zacian_fullart', 'zamazenta_fullart', 'zeraora_fullart', 'zygarde_fullart',
  // Variant cards — Alt Art
  'alcremie_altart', 'arceus_altart', 'calyrex_altart', 'celebi_altart',
  'charizard_altart', 'cresselia_altart', 'darkrai_altart', 'deoxys_altart',
  'dialga_altart', 'dragapult_altart', 'drampa_altart',
  'eevee_altart', 'espeon_altart', 'eternatus_altart',
  'garchomp_altart', 'gengar_altart', 'giratina_altart',
  'glaceon_altart', 'grimmsnarl_altart', 'hatterene_altart',
  'hoopa_altart', 'jirachi_altart',
  'keldeo_altart', 'latias_altart', 'latios_altart',
  'leafeon_altart', 'lucario_altart', 'lugia_altart',
  'magearna_altart', 'manaphy_altart', 'marshadow_altart',
  'melmetal_altart', 'meloetta_altart',
  'mew_altart', 'mewtwo_altart', 'palkia_altart',
  'pikachu_altart', 'rayquaza_altart',
  'regidrago_altart', 'regieleki_altart',
  'shaymin_altart', 'snorlax_altart', 'sylveon_altart',
  'umbreon_altart', 'urshifu_altart',
  'victini_altart', 'volcanion_altart',
  'zacian_altart', 'zamazenta_altart', 'zeraora_altart',
];

export async function runBatchTest(): Promise<void> {
  console.log(`[BATCH_TEST] Starting — ${TEST_STEMS.length} images`);
  let pass = 0;
  let fail = 0;

  for (const stem of TEST_STEMS) {
    const expected = getExpectedName(stem);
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
