import { useState, useEffect } from 'react';
import { PokemonDetail } from '../types/pokemon';
import { fetchFullDetail } from '../api/pokemon';

export function usePokemonDetail(id: number) {
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const detail = await fetchFullDetail(id);
        if (!cancelled) setPokemon(detail);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [id]);

  return { pokemon, loading, error };
}
