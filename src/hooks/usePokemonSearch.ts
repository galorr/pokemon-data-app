import { useState, useEffect, useRef, useCallback } from 'react';
import { PokemonSummary, PokemonType } from '../types/pokemon';
import { fetchPokemonById, toSummary } from '../api/pokemon';
import { POKEMON_NAMES_HE_TO_EN } from '../constants/translations';
import { usePokemonList } from './usePokemonList';

export function usePokemonSearch() {
  const list = usePokemonList();
  const [query, setQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<PokemonType[]>([]);
  const [searchResults, setSearchResults] = useState<PokemonSummary[] | null>(null);
  const [searching, setSearching] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (query.length < 2) {
      setSearchResults(null);
      return;
    }

    timerRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        // Try Hebrew → English lookup first
        const englishName = POKEMON_NAMES_HE_TO_EN[query] ?? query.toLowerCase();
        const raw = await fetchPokemonById(englishName);
        setSearchResults([toSummary(raw)]);
      } catch {
        // If exact match fails, filter locally
        const lowerQuery = query.toLowerCase();
        const filtered = list.items.filter(
          (p) =>
            p.nameEn.includes(lowerQuery) ||
            p.nameHe.includes(query)
        );
        setSearchResults(filtered);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, list.items]);

  const toggleType = useCallback((type: PokemonType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }, []);

  // Determine which items to show
  const displayItems = searchResults ?? list.items;

  // Apply type filter (only works on items that have types loaded)
  const filteredItems = selectedTypes.length > 0
    ? displayItems.filter((p) =>
        p.types.length === 0 || p.types.some((t) => selectedTypes.includes(t))
      )
    : displayItems;

  return {
    items: filteredItems,
    loading: list.loading,
    loadingMore: list.loadingMore,
    searching,
    error: list.error,
    query,
    setQuery,
    selectedTypes,
    toggleType,
    loadMore: list.loadMore,
    retry: list.retry,
    hasMore: searchResults === null && list.hasMore,
  };
}
