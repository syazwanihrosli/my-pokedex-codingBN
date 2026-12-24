import { useEffect, useState } from "react";

const ENDPOINT = "https://pokeapi.co/api/v2/pokemon";
const CACHE_PREFIX = "pokeapi-details:";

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

function normalizeDetails(result) {
  return {
    height: result.height,
    weight: result.weight,
    primaryType: result.types?.[0]?.type?.name ?? "unknown",
  };
}

function formatFetchedAt(timestamp) {
  const numeric = Number(timestamp);
  if (!Number.isFinite(numeric)) return null;
  return new Date(numeric).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function PokemonDetails({ id }) {
  const [cacheEntry, setCacheEntry] = useState(() => readCache(id));
  const [source, setSource] = useState(() =>
    readCache(id)?.data ? "Saved offline" : "Live"
  ); // "Live" | "Saved offline"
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
        const response = await fetch(`${ENDPOINT}/${id}/`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const entry = {
          data: normalizeDetails(result),
          fetchedAt: Date.now(),
        };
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
          setError("Could not load Pokémon details.");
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
      <div className="space-y-2">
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
      <p role="status" className="text-sm text-slate-600">
        Loading Pokémon details…
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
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
          className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? "Refreshing…" : "Refresh facts"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800"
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

      <dl className="grid grid-cols-2 gap-2 rounded-md bg-slate-100 p-3 text-sm">
        <div>
          <dt className="font-medium">Height</dt>
          <dd>{data.height / 10} m</dd>
        </div>
        <div>
          <dt className="font-medium">Weight</dt>
          <dd>{data.weight / 10} kg</dd>
        </div>
        <div>
          <dt className="font-medium">Primary type</dt>
          <dd>{data.primaryType}</dd>
        </div>
      </dl>

      {lastFetchedLabel && (
        <p className="text-xs text-slate-500">
          Last fetched:{" "}
          <time dateTime={new Date(Number(cacheEntry.fetchedAt)).toISOString()}>
            {lastFetchedLabel}
          </time>
        </p>
      )}
    </div>
  );
}