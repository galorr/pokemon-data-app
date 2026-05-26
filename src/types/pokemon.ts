export type PokemonType =
  | 'normal' | 'fire' | 'water' | 'grass' | 'electric' | 'ice'
  | 'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug'
  | 'rock' | 'ghost' | 'dragon' | 'dark' | 'steel' | 'fairy';

export interface PokemonStat {
  nameEn: string;
  nameHe: string;
  value: number;
}

export interface PokemonMove {
  nameEn: string;
  type: PokemonType;
  power: number | null;
  learnedAtLevel: number;
}

export interface EvolutionStage {
  id: number;
  nameEn: string;
  nameHe: string;
  spriteUrl: string;
  minLevel: number | null;
  triggerName: string;
}

export interface PokemonSummary {
  id: number;
  nameEn: string;
  nameHe: string;
  types: PokemonType[];
  spriteUrl: string;
  artworkUrl: string;
}

export interface PokemonDetail extends PokemonSummary {
  heightM: number;
  weightKg: number;
  speciesGenus: string;
  flavorText: string;
  stats: PokemonStat[];
  abilities: string[];
  moves: PokemonMove[];
  evolutionChain: EvolutionStage[];
}
