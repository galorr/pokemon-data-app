import { apiFetch } from './client';
import {
  PokeApiList,
  PokeApiPokemon,
  PokeApiSpecies,
  PokeApiEvolutionChain,
  EvolutionChainLink,
} from '../types/api';
import {
  PokemonSummary,
  PokemonDetail,
  PokemonStat,
  PokemonMove,
  EvolutionStage,
  PokemonType,
} from '../types/pokemon';
import { extractIdFromUrl, getSpriteUrl, getArtworkUrl } from '../constants/config';
import { POKEMON_NAMES_HE, STAT_NAMES_HE } from '../constants/translations';

export function fetchPokemonList(offset: number, limit: number) {
  return apiFetch<PokeApiList>(`/pokemon?offset=${offset}&limit=${limit}`);
}

export function fetchPokemonById(idOrName: number | string) {
  return apiFetch<PokeApiPokemon>(`/pokemon/${idOrName}`);
}

export function fetchPokemonSpecies(id: number) {
  return apiFetch<PokeApiSpecies>(`/pokemon-species/${id}`);
}

export function fetchEvolutionChain(url: string) {
  return apiFetch<PokeApiEvolutionChain>(url);
}

export function toSummary(raw: PokeApiPokemon): PokemonSummary {
  return {
    id: raw.id,
    nameEn: raw.name,
    nameHe: POKEMON_NAMES_HE[raw.name] ?? raw.name,
    types: raw.types.map((t) => t.type.name as PokemonType),
    spriteUrl: raw.sprites.front_default ?? getSpriteUrl(raw.id),
    artworkUrl:
      raw.sprites.other['official-artwork'].front_default ??
      getArtworkUrl(raw.id),
  };
}

export function toSummaryFromList(item: { name: string; url: string }): PokemonSummary {
  const id = extractIdFromUrl(item.url);
  return {
    id,
    nameEn: item.name,
    nameHe: POKEMON_NAMES_HE[item.name] ?? item.name,
    types: [],
    spriteUrl: getSpriteUrl(id),
    artworkUrl: getArtworkUrl(id),
  };
}

function flattenChain(link: EvolutionChainLink, stages: EvolutionStage[] = []): EvolutionStage[] {
  const id = extractIdFromUrl(link.species.url);
  const detail = link.evolution_details[0];
  stages.push({
    id,
    nameEn: link.species.name,
    nameHe: POKEMON_NAMES_HE[link.species.name] ?? link.species.name,
    spriteUrl: getSpriteUrl(id),
    minLevel: detail?.min_level ?? null,
    triggerName: detail?.trigger?.name ?? 'base',
  });
  if (link.evolves_to.length > 0) {
    flattenChain(link.evolves_to[0], stages);
  }
  return stages;
}

export async function fetchFullDetail(id: number): Promise<PokemonDetail> {
  const [raw, species] = await Promise.all([
    fetchPokemonById(id),
    fetchPokemonSpecies(id),
  ]);

  const chainUrl = species.evolution_chain.url;
  const chainData = await fetchEvolutionChain(chainUrl);

  const flavorEntry = species.flavor_text_entries.find(
    (e) => e.language.name === 'en'
  );
  const genusEntry = species.genera.find((g) => g.language.name === 'en');

  const stats: PokemonStat[] = raw.stats.map((s) => ({
    nameEn: s.stat.name,
    nameHe: STAT_NAMES_HE[s.stat.name] ?? s.stat.name,
    value: s.base_stat,
  }));

  const levelUpMoves = raw.moves
    .filter((m) =>
      m.version_group_details.some(
        (d) => d.move_learn_method.name === 'level-up' && d.level_learned_at > 0
      )
    )
    .slice(0, 20);

  const moves: PokemonMove[] = levelUpMoves.map((m) => {
    const detail = m.version_group_details.find(
      (d) => d.move_learn_method.name === 'level-up'
    );
    return {
      nameEn: m.move.name.replace(/-/g, ' '),
      type: 'normal' as PokemonType,
      power: null,
      learnedAtLevel: detail?.level_learned_at ?? 0,
    };
  }).sort((a, b) => a.learnedAtLevel - b.learnedAtLevel);

  const summary = toSummary(raw);

  return {
    ...summary,
    heightM: raw.height / 10,
    weightKg: raw.weight / 10,
    speciesGenus: genusEntry?.genus ?? '',
    flavorText: flavorEntry?.flavor_text.replace(/[\n\f]/g, ' ') ?? '',
    stats,
    abilities: raw.abilities.map((a) => a.ability.name.replace(/-/g, ' ')),
    moves,
    evolutionChain: flattenChain(chainData.chain),
  };
}
