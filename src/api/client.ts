import { API_BASE_URL } from '../constants/config';

const cache = new Map<string, { data: unknown; ts: number }>();
const TTL = 5 * 60 * 1000;

export async function apiFetch<T>(path: string): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;

  const cached = cache.get(url);
  if (cached && Date.now() - cached.ts < TTL) {
    return cached.data as T;
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  const data = await res.json();
  cache.set(url, { data, ts: Date.now() });
  return data as T;
}
