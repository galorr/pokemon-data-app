import { useState, useEffect, useCallback } from 'react';
import { PokemonSummary } from '../types/pokemon';
import { fetchPokemonList, toSummaryFromList } from '../api/pokemon';
import { PAGE_SIZE } from '../constants/config';

export function usePokemonList() {
  const [items, setItems] = useState<PokemonSummary[]>([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (currentOffset: number, append: boolean) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      const data = await fetchPokemonList(currentOffset, PAGE_SIZE);
      const summaries = data.results.map(toSummaryFromList);

      setItems((prev) => (append ? [...prev, ...summaries] : summaries));
      setHasMore(data.next !== null);
      setOffset(currentOffset + PAGE_SIZE);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    load(0, false);
  }, [load]);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      load(offset, true);
    }
  }, [load, offset, loadingMore, hasMore]);

  const retry = useCallback(() => {
    load(0, false);
  }, [load]);

  return { items, loading, loadingMore, hasMore, error, loadMore, retry };
}
