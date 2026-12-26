export const MAX_NATIONAL_DEX_ID = 1025;
export const DEFAULT_TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const LIST_CACHE_KEY = 'pokeapi-list-1025';
const DETAIL_CACHE_PREFIX = 'pokeapi-detail:';

const memoryCache = new Map();
const inflightDetails = new Map();

export function artworkUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export const SAMPLE_POKEMON = [
  { id: 1, name: 'bulbasaur', types: ['grass', 'poison'], bst: 318 },
  { id: 2, name: 'ivysaur', types: ['grass', 'poison'], bst: 405 },
  { id: 3, name: 'venusaur', types: ['grass', 'poison'], bst: 525 },
  { id: 4, name: 'charmander', types: ['fire'], bst: 309 },
  { id: 5, name: 'charmeleon', types: ['fire'], bst: 405 },
  { id: 6, name: 'charizard', types: ['fire', 'flying'], bst: 534 },
  { id: 7, name: 'squirtle', types: ['water'], bst: 314 },
  { id: 8, name: 'wartortle', types: ['water'], bst: 405 },
  { id: 9, name: 'blastoise', types: ['water'], bst: 530 },
  { id: 10, name: 'caterpie', types: ['bug'], bst: 195 },
  { id: 12, name: 'butterfree', types: ['bug', 'flying'], bst: 395 },
  { id: 16, name: 'pidgey', types: ['normal', 'flying'], bst: 251 },
  { id: 25, name: 'pikachu', types: ['electric'], bst: 320 },
  { id: 35, name: 'clefairy', types: ['fairy'], bst: 323 },
  { id: 39, name: 'jigglypuff', types: ['normal', 'fairy'], bst: 270 },
  { id: 52, name: 'meowth', types: ['normal'], bst: 290 },
  { id: 54, name: 'psyduck', types: ['water'], bst: 320 },
  { id: 66, name: 'machop', types: ['fighting'], bst: 305 },
  { id: 74, name: 'geodude', types: ['rock', 'ground'], bst: 300 },
  { id: 92, name: 'gastly', types: ['ghost', 'poison'], bst: 310 },
  { id: 94, name: 'gengar', types: ['ghost', 'poison'], bst: 500 },
  { id: 131, name: 'lapras', types: ['water', 'ice'], bst: 535 },
  { id: 133, name: 'eevee', types: ['normal'], bst: 325 },
  { id: 143, name: 'snorlax', types: ['normal'], bst: 540 },
  { id: 149, name: 'dragonite', types: ['dragon', 'flying'], bst: 600 },
].map((p) => ({
  ...p,
  image: artworkUrl(p.id),
  stats: null,
}));

function readStorageCache(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeStorageCache(key, data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({ savedAt: Date.now(), data })
    );
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function extractIdFromUrl(url) {
  const match = String(url).match(/\/pokemon\/(\d+)\/?$/);
  return match ? Number(match[1]) : null;
}

async function fetchWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS, signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

export function normalizePokemonDetail(d) {
  const stats = Array.isArray(d.stats)
    ? d.stats.map((s) => ({
        name: s.stat?.name ?? '',
        baseStat: s.base_stat ?? 0,
      }))
    : [];

  const bst = stats.reduce((sum, s) => sum + s.baseStat, 0);

  return {
    id: d.id,
    name: d.name,
    types: (d.types ?? []).map((t) => t.type?.name).filter(Boolean),
    height: d.height ?? null,
    weight: d.weight ?? null,
    stats,
    bst,
    image:
      d.sprites?.other?.['official-artwork']?.front_default ||
      d.sprites?.front_default ||
      artworkUrl(d.id),
  };
}

/**
 * Fetches full details for a single Pokémon with memory + localStorage caching
 * and deduplication of in-flight requests.
 */
export async function fetchPokemonDetail(
  id,
  { timeoutMs = DEFAULT_TIMEOUT_MS, signal } = {}
) {
  const numId = Number(id);
  if (memoryCache.has(numId)) return memoryCache.get(numId);

  const cached = readStorageCache(`${DETAIL_CACHE_PREFIX}${numId}`);
  if (cached) {
    memoryCache.set(numId, cached);
    return cached;
  }

  if (inflightDetails.has(numId)) return inflightDetails.get(numId);

  const promise = fetchWithTimeout(
    `https://pokeapi.co/api/v2/pokemon/${numId}`,
    timeoutMs,
    signal
  )
    .then((raw) => {
      const normalized = normalizePokemonDetail(raw);
      memoryCache.set(numId, normalized);
      writeStorageCache(`${DETAIL_CACHE_PREFIX}${numId}`, normalized);
      return normalized;
    })
    .finally(() => {
      inflightDetails.delete(numId);
    });

  inflightDetails.set(numId, promise);
  return promise;
}

/**
 * Loads Pokémon roster for `mode` ('live' | 'sample').
 * In 'live' mode, fetches the National Dex 1..1025 index once and caches it.
 * Individual details (types, BST, stats) are fetched lazily via `fetchPokemonDetail`.
 */
export async function loadPokemonRoster({
  mode = 'live',
  timeoutMs = DEFAULT_TIMEOUT_MS,
  signal,
} = {}) {
  if (mode === 'sample') {
    return {
      items: SAMPLE_POKEMON,
      source: 'sample',
      notice: 'Showing the bundled 25-Pokémon sample.',
    };
  }

  const cachedList = readStorageCache(LIST_CACHE_KEY);
  if (cachedList?.length) {
    return {
      items: cachedList,
      source: 'live',
      notice: null,
    };
  }

  try {
    const listData = await fetchWithTimeout(
      `https://pokeapi.co/api/v2/pokemon?limit=${MAX_NATIONAL_DEX_ID}&offset=0`,
      timeoutMs,
      signal
    );

    const items = (listData.results ?? [])
      .map((entry) => {
        const id = extractIdFromUrl(entry.url);
        return id && id >= 1 && id <= MAX_NATIONAL_DEX_ID
          ? {
              id,
              name: entry.name,
              types: [],
              bst: null,
              stats: null,
              image: artworkUrl(id),
            }
          : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.id - b.id);

    writeStorageCache(LIST_CACHE_KEY, items);

    return {
      items,
      source: 'live',
      notice: null,
    };
  } catch (err) {
    if (signal?.aborted) throw err;
    const isTimeout = err?.name === 'AbortError';
    return {
      items: SAMPLE_POKEMON,
      source: 'sample',
      notice: isTimeout
        ? 'Live PokéAPI timed out—switched to the 25-Pokémon sample.'
        : 'Live PokéAPI is unavailable—switched to the 25-Pokémon sample.',
    };
  }
}

export default SAMPLE_POKEMON;