import { useEffect, useState } from "react";

const API_BASE = "https://pokeapi.co/api/v2";
const CACHE_PREFIX = "pokeapi-details-v2:";

const STAT_LABELS = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

function readCache(id) {
  if (typeof window === "undefined" || !id) return null;
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${id}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.data ? parsed : null;
  } catch {
    return null;
  }
}

function writeCache(id, entry) {
  if (typeof window === "undefined" || !id) return;
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${id}`, JSON.stringify(entry));
  } catch {
    // Ignore quota or privacy-mode errors
  }
}

function formatName(name) {
  if (!name) return "Unknown";
  return name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatFetchedAt(timestamp) {
  const numeric = Number(timestamp);
  if (!Number.isFinite(numeric)) return null;
  return new Date(numeric).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

async function fetchFullDetails(id, signal) {
  const pokemonRes = await fetch(`${API_BASE}/pokemon/${encodeURIComponent(id)}/`, {
    cache: "no-store",
    signal,
  });
  if (pokemonRes.status === 404) {
    const err = new Error("Pokémon not found.");
    err.status = 404;
    throw err;
  }
  if (!pokemonRes.ok) {
    throw new Error(`HTTP ${pokemonRes.status}`);
  }
  const pokemon = await pokemonRes.json();

  const types = (pokemon.types ?? []).map((t) => t.type?.name).filter(Boolean);

  let species = null;
  try {
    const speciesRes = await fetch(`${API_BASE}/pokemon-species/${pokemon.id}/`, {
      signal,
    });
    if (speciesRes.ok) {
      species = await speciesRes.json();
    }
  } catch {
    // Species details are optional on partial network failures
  }

  const stats = (pokemon.stats ?? []).map((s) => ({
    name: s.stat?.name ?? "",
    value: s.base_stat ?? 0,
  }));
  const bst = stats.reduce((sum, s) => sum + s.value, 0);

  return {
    id: pokemon.id,
    name: pokemon.name,
    height: pokemon.height,
    weight: pokemon.weight,
    types,
    primaryType: types[0] ?? "unknown",
    abilities: (pokemon.abilities ?? []).map((a) => ({
      name: a.ability?.name ?? "",
      isHidden: Boolean(a.is_hidden),
    })),
    habitat: species?.habitat?.name ?? null,
    stats,
    bst,
    training: {
      eggGroups: (species?.egg_groups ?? []).map((g) => g.name).filter(Boolean),
      growthRate: species?.growth_rate?.name ?? null,
      captureRate: species?.capture_rate ?? null,
      baseHappiness: species?.base_happiness ?? null,
    },
  };
}

export default function PokemonDetails({ id }) {
  const [cacheEntry, setCacheEntry] = useState(() => readCache(id));
  const [source, setSource] = useState(() =>
    readCache(id)?.data ? "Saved offline" : "Live"
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) {
      setCacheEntry(null);
      setError("No Pokémon selected.");
      setIsRefreshing(false);
      return;
    }

    const controller = new AbortController();
    const cached = readCache(id);

    if (attempt === 0) {
      setCacheEntry(cached);
      setSource(cached?.data ? "Saved offline" : "Live");
    }
    setError("");
    setIsRefreshing(Boolean(cached?.data));

    async function loadDetails() {
      try {
        const data = await fetchFullDetails(id, controller.signal);
        const entry = { data, fetchedAt: Date.now() };
        writeCache(id, entry);

        if (!controller.signal.aborted) {
          setCacheEntry(entry);
          setSource("Live");
          setError("");
        }
      } catch (err) {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        if (cached?.data) {
          setCacheEntry(cached);
          setSource("Saved offline");
          setError("Could not refresh facts. Showing saved data.");
        } else {
          setError(
            err?.status === 404
              ? "Pokémon not found."
              : "Could not load Pokémon details."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsRefreshing(false);
        }
      }
    }

    loadDetails();
    return () => controller.abort();
  }, [id, attempt]);

  function handleRefresh() {
    setError("");
    setIsRefreshing(true);
    setAttempt((previous) => previous + 1);
  }

  const data = cacheEntry?.data;
  const lastFetchedLabel = formatFetchedAt(cacheEntry?.fetchedAt);

  if (error && !data) {
    return (
      <div className="w-full max-w-none space-y-2">
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <p role="status" className="w-full max-w-none text-sm text-slate-600">
        Loading Pokémon details…
      </p>
    );
  }

  return (
    <div className="w-full max-w-none space-y-5 text-sm text-[#5c3d4e]">
      {/* Source badge + Refresh */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
            source === "Live"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {source}
        </span>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="cursor-pointer rounded-full border border-[#f2c6d9] bg-white px-3 py-1 text-xs font-semibold text-[#d86c9f] hover:bg-[#fceaf2] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? "Refreshing…" : "Refresh facts"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="cursor-pointer font-semibold underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Height, Weight, Abilities, Habitat */}
      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-[#f2c6d9] bg-white/80 p-3.5 sm:grid-cols-4">
        <div>
          <dt className="text-xs font-semibold text-[#8c6779]">Height</dt>
          <dd className="font-bold text-[#4b2f3e]">{data.height / 10} m</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#8c6779]">Weight</dt>
          <dd className="font-bold text-[#4b2f3e]">{data.weight / 10} kg</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#8c6779]">Habitat</dt>
          <dd className="font-bold text-[#4b2f3e]">
            {data.habitat ? formatName(data.habitat) : "Unknown"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#8c6779]">Abilities</dt>
          <dd className="space-y-0.5 font-semibold text-[#4b2f3e]">
            {data.abilities.map((a) => (
              <div key={a.name}>
                {formatName(a.name)}
                {a.isHidden && (
                  <span className="ml-1 text-[10px] font-medium text-[#8c6779]">
                    (Hidden)
                  </span>
                )}
              </div>
            ))}
          </dd>
        </div>
      </dl>

      {/* Base Stats */}
      <section className="space-y-2 rounded-2xl border border-[#f2c6d9] bg-white/80 p-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#d86c9f]">
            Base Stats
          </h3>
          <span className="text-xs font-semibold text-[#8c6779]">
            Total: <strong className="text-[#4b2f3e]">{data.bst}</strong>
          </span>
        </div>

        <ul className="space-y-1.5">
          {data.stats.map((stat) => {
            const pct = Math.min(100, Math.round((stat.value / 255) * 100));
            return (
              <li
                key={stat.name}
                className="grid grid-cols-[68px_36px_1fr] items-center gap-2 text-xs"
              >
                <span className="font-semibold text-[#7a5869]">
                  {STAT_LABELS[stat.name] ?? formatName(stat.name)}
                </span>
                <span className="font-mono font-bold tabular-nums text-[#4b2f3e]">
                  {stat.value}
                </span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f5e3e0]">
                  <div
                    className="h-full rounded-full bg-[#d86c9f] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Training Facts */}
      <section className="space-y-2 rounded-2xl border border-[#f2c6d9] bg-white/80 p-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#d86c9f]">
          Training Facts
        </h3>
        <dl className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
          <div>
            <dt className="font-semibold text-[#8c6779]">Egg groups</dt>
            <dd className="font-bold text-[#4b2f3e]">
              {data.training.eggGroups.length > 0
                ? data.training.eggGroups.map(formatName).join(", ")
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#8c6779]">Growth rate</dt>
            <dd className="font-bold text-[#4b2f3e]">
              {data.training.growthRate
                ? formatName(data.training.growthRate)
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#8c6779]">Capture rate</dt>
            <dd className="font-bold text-[#4b2f3e]">
              {data.training.captureRate ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#8c6779]">Base happiness</dt>
            <dd className="font-bold text-[#4b2f3e]">
              {data.training.baseHappiness ?? "—"}
            </dd>
          </div>
        </dl>
      </section>

      {lastFetchedLabel && (
        <p className="text-xs text-[#8c6779]">
          Last fetched:{" "}
          <time dateTime={new Date(Number(cacheEntry.fetchedAt)).toISOString()}>
            {lastFetchedLabel}
          </time>
        </p>
      )}
    </div>
  );
}