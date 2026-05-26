export interface PokeApiListItem {
  name: string;
  url: string;
}

export interface PokeApiList {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokeApiListItem[];
}

export interface PokeApiPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other: {
      'official-artwork': {
        front_default: string | null;
      };
    };
  };
  types: Array<{
    slot: number;
    type: { name: string; url: string };
  }>;
  stats: Array<{
    base_stat: number;
    stat: { name: string; url: string };
  }>;
  abilities: Array<{
    ability: { name: string; url: string };
    is_hidden: boolean;
  }>;
  moves: Array<{
    move: { name: string; url: string };
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: { name: string };
    }>;
  }>;
  species: { name: string; url: string };
}

export interface PokeApiSpecies {
  id: number;
  name: string;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }>;
  evolution_chain: { url: string };
  genera: Array<{
    genus: string;
    language: { name: string };
  }>;
}

export interface PokeApiEvolutionChain {
  id: number;
  chain: EvolutionChainLink;
}

export interface EvolutionChainLink {
  species: { name: string; url: string };
  evolution_details: Array<{
    min_level: number | null;
    trigger: { name: string };
    item: { name: string } | null;
  }>;
  evolves_to: EvolutionChainLink[];
}

export interface PokeApiMove {
  id: number;
  name: string;
  power: number | null;
  pp: number;
  accuracy: number | null;
  type: { name: string };
  damage_class: { name: string };
}
