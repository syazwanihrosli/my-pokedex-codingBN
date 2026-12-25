export const MAX_NATIONAL_DEX_ID = 1025;
export const DEFAULT_TIMEOUT_MS = 8000;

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
  image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`,
  stats: null,
}));

function extractIdFromUrl(url) {
  const match = String(url).match(/\/pokemon\/(\d+)\/?$/);
  return match ? Number(match[1]) : null;
}

async function fetchWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, runWorker);
  await Promise.all(workers);
  return results;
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
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${d.id}.png`,
  };
}

/**
 * Loads Pokémon data for `mode` ('live' | 'sample').
 * In 'live' mode, fetches National Dex 1..1025 (excluding alternate forms).
 * On timeout or error, automatically falls back to SAMPLE_POKEMON with a notice.
 */
export async function loadPokemonRoster({
  mode = 'live',
  timeoutMs = DEFAULT_TIMEOUT_MS,
  onProgress,
} = {}) {
  if (mode === 'sample') {
    return {
      items: SAMPLE_POKEMON,
      source: 'sample',
      notice: 'Showing the bundled 25-Pokémon sample.',
    };
  }

  try {
    const listData = await fetchWithTimeout(
      `https://pokeapi.co/api/v2/pokemon?limit=${MAX_NATIONAL_DEX_ID}&offset=0`,
      timeoutMs
    );


    const canonicalEntries = (listData.results ?? [])
      .map((entry) => ({ ...entry, id: extractIdFromUrl(entry.url) }))
      .filter((entry) => entry.id && entry.id >= 1 && entry.id <= MAX_NATIONAL_DEX_ID)
      .sort((a, b) => a.id - b.id);

    let completed = 0;
    const detailed = await mapWithConcurrency(canonicalEntries, 20, async (entry) => {
      const d = await fetchWithTimeout(entry.url, timeoutMs);
      completed += 1;
      onProgress?.({ completed, total: canonicalEntries.length });
      return normalizePokemonDetail(d);
    });

    return {
      items: detailed,
      source: 'live',
      notice: null,
    };
  } catch (err) {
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





// export const roster = [
//   { id: 1, name: "Bulbasaur", type: "Grass", description: "A Grass-type starter Pokémon, evolve into Ivysaur.", },
//   { id: 2, name: "Ivysaur", type: "Grass", description: "A Grass-type evolve into Venausaur.", },
//   { id: 3, name: "Venusaur", type: "Grass", description: "A Grass-type final evolution of Bulbasaur.", },
//   { id: 4, name: "Charmander", type: "Fire", description: "A Fire-type starter Pokémon.", },
//   { id: 5, name: "Charmeleon", type: "Fire", description: "A Fire-type evolve into Charizard.", },
//   { id: 6, name: "Charizard", type: "Fire", description: "A Fire-type final evolution of Charmander.", },  
//   { id: 7, name: "Squirtle", type: "Water", description: "A Water-type starter Pokémon.", },
//   { id: 8, name: "Wartortle", type: "Water", description: "A Water-type evolve into Blastoise.", },
//   { id: 9, name: "Blastoise", type: "Water", description: "A Water-type final evolution of Squirtle.", },  
//   { id: 25, name: "Pikachu", type: "Electric", description: "An Electric-type Pokémon that stores electricity in its cheeks.", },
//   { id: 16, name: "Pidgey", type: "Normal / Flying", description: "A small bird Pokémon that kicks up sand with its wings.", },
//   { id: 10, name: "Caterpie", type: "Bug", description: "A Bug-type Pokémon that feeds on leaves.", },
//   { id: 133, name: "Eevee", type: "Normal", description: "A Normal-type Pokémon that can evolve into several different forms.", },
// ];

// export function artworkUrl(id) {
//   return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
// }

// export default roster;
