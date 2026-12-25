import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import PokemonDetails from "./PokemonDetails.jsx";
import TypeBadges from "./TypeBadges.jsx";
import { MAX_TEAM_SIZE } from "./useTeam.js";

const POKEAPI_BASE = "https://pokeapi.co/api/v2";

function getArtworkUrl(pokemon) {
  return (
    pokemon.image ||
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`
  );
}

function pickEnglishFlavorText(speciesData) {
  const entry = speciesData?.flavor_text_entries?.find(
    (item) => item.language?.name === "en"
  );
  return entry ? entry.flavor_text.replace(/[\f\n\r]+/g, " ").trim() : "";
}

async function fetchPokemonFallback(id, signal) {
  const res = await fetch(`${POKEAPI_BASE}/pokemon/${encodeURIComponent(id)}`, {
    signal,
  });
  if (res.status === 404) {
    const err = new Error("Pokémon not found");
    err.status = 404;
    throw err;
  }
  if (!res.ok) {
    const err = new Error(`Failed to load Pokémon (${res.status})`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  let description = "";
  let habitat = null;

  try {
    const speciesRes = await fetch(
      `${POKEAPI_BASE}/pokemon-species/${data.id}`,
      { signal }
    );
    if (speciesRes.ok) {
      const species = await speciesRes.json();
      description = pickEnglishFlavorText(species);
      habitat = species.habitat?.name ?? null;
    }
  } catch {
    // Species details are optional for the page shell
  }

  const stats = Array.isArray(data.stats)
    ? data.stats.map((s) => ({
        name: s.stat?.name ?? "",
        value: s.base_stat ?? 0,
      }))
    : [];

  const bst = stats.reduce((sum, s) => sum + s.value, 0);

  return {
    id: data.id,
    name: data.name,
    types: (data.types ?? []).map((t) => t.type?.name).filter(Boolean),
    image:
      data.sprites?.other?.["official-artwork"]?.front_default ||
      data.sprites?.front_default ||
      null,
    description,
    height: data.height,
    weight: data.weight,
    abilities: (data.abilities ?? []).map((a) => ({
      name: a.ability?.name ?? "",
      isHidden: Boolean(a.is_hidden),
    })),
    habitat,
    stats,
    bst,
    rawApi: data,
  };
}

export default function PokemonPage({
  roster = [],
  teamIds = [],
  captainId = null,
  isReplacing = false,
  onTeamToggle,
  onMakeCaptain,
  Details = PokemonDetails,
}) {
  const { id } = useParams();
  const currentIndex = roster.findIndex((item) => String(item.id) === id);
  const rosterPokemon = currentIndex === -1 ? null : roster[currentIndex];

  const [fetchedPokemon, setFetchedPokemon] = useState(null);
  const [status, setStatus] = useState("idle"); // "idle" | "loading" | "error" | "not-found"
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setFetchedPokemon(null);
      setStatus("not-found");
      return;
    }

    if (rosterPokemon) {
      setFetchedPokemon(null);
      setStatus("idle");
      setErrorMessage("");
      return;
    }

    const controller = new AbortController();
    setStatus("loading");
    setErrorMessage("");

    fetchPokemonFallback(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setFetchedPokemon(data);
        setStatus("idle");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err?.status === 404) {
          setStatus("not-found");
          setErrorMessage(`No Pokémon matches ID "${id}".`);
        } else {
          setStatus("error");
          setErrorMessage(
            err?.message || "Could not load Pokémon details from the network."
          );
        }
      });

    return () => controller.abort();
  }, [id, rosterPokemon, attempt]);

  const pokemon = rosterPokemon ?? fetchedPokemon;

  if (status === "loading" && !pokemon) {
    return (
      <main className="w-full max-w-none flex-1 px-4 py-8 text-[#5c3d4e] sm:px-6 md:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#f2c6d9] bg-[#fff6fa] px-4 py-1.5 text-sm font-semibold text-[#d86c9f] shadow-sm transition-colors hover:border-[#d86c9f]/70 hover:bg-[#fceaf2]"
        >
          <span aria-hidden="true">←</span> Back to roster
        </Link>
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid animate-pulse gap-6 rounded-3xl border border-[#f2c6d9] bg-[#fff6fa] p-5 shadow-sm sm:p-8 md:grid-cols-[1fr_1.2fr]"
        >
          <div className="h-64 rounded-2xl bg-[#f5e3e0]" />
          <div className="space-y-4">
            <div className="h-6 w-32 rounded-full bg-[#f5e3e0]" />
            <div className="h-10 w-2/3 rounded-xl bg-[#f5e3e0]" />
            <div className="h-4 w-full rounded bg-[#f5e3e0]" />
            <div className="h-40 w-full rounded-2xl bg-[#f5e3e0]" />
          </div>
        </div>
      </main>
    );
  }

  if (status === "not-found" || (!pokemon && status !== "error")) {
    return (
      <MissingPage
        title="Pokémon not found"
        description={
          errorMessage || "No Pokémon matches that ID in the current roster."
        }
        teamCount={teamIds.length}
      />
    );
  }

  if (status === "error" && !pokemon) {
    return (
      <MissingPage
        title="Couldn't load Pokémon"
        description={errorMessage}
        teamCount={teamIds.length}
        onRetry={retry}
      />
    );
  }

  const prevPokemon = currentIndex > 0 ? roster[currentIndex - 1] : null;
  const nextPokemon =
    currentIndex !== -1 && currentIndex < roster.length - 1
      ? roster[currentIndex + 1]
      : null;

  const isSelected = teamIds.includes(pokemon.id);
  const isCaptain = pokemon.id === captainId;
  const isTeamFull = !isSelected && teamIds.length >= MAX_TEAM_SIZE;
  const isTeamActionDisabled = (isReplacing && !isSelected) || isTeamFull;

  // Works with both `pokemon.types` (array) and `pokemon.type` (string)
  const typeValue = Array.isArray(pokemon.types)
    ? pokemon.types.join(" / ")
    : pokemon.type ?? "";

  return (
    <main className="w-full max-w-none flex-1 px-4 py-8 text-[#5c3d4e] sm:px-6 md:px-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full border border-[#f2c6d9] bg-[#fff6fa] px-4 py-1.5 text-sm font-semibold text-[#d86c9f] shadow-sm transition-colors hover:border-[#d86c9f]/70 hover:bg-[#fceaf2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d86c9f]"
      >
        <span aria-hidden="true">←</span> Back to roster
      </Link>

      <article className="mt-5 grid gap-6 rounded-3xl border border-[#f2c6d9] bg-[#fff6fa] p-5 shadow-sm sm:p-8 md:grid-cols-[1fr_1.2fr]">
        <div className="flex items-center justify-center rounded-2xl border border-[#f5e3e0] bg-[#f5e3e0]/65 p-6">
          <img
            src={getArtworkUrl(pokemon)}
            alt={pokemon.name}
            className="h-56 w-56 max-w-full object-contain drop-shadow-sm sm:h-64 sm:w-64"
          />
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#f2c6d9] bg-white px-3 py-0.5 font-mono text-xs font-semibold text-[#8c6779] tabular-nums">
              #{String(pokemon.id).padStart(3, "0")}
            </span>
            <TypeBadges type={typeValue} />
            {isCaptain && (
              <span className="rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                ★ Captain
              </span>
            )}
          </div>

          <div>
            <h1 className="text-4xl font-black capitalize tracking-tight text-[#4b2f3e]">
              {pokemon.name}
            </h1>
            {pokemon.description && (
              <p className="mt-1 text-sm text-[#7a5869]">{pokemon.description}</p>
            )}
            {pokemon.bst != null && (
              <p className="mt-2 text-xs font-medium text-[#8c6779]">
                Base Stat Total:{" "}
                <strong className="text-[#4b2f3e]">{pokemon.bst}</strong>
              </p>
            )}
          </div>

          {onTeamToggle && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isTeamActionDisabled}
                title={
                  isTeamFull
                    ? `Team is full (${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE}). Remove a Pokémon to add another.`
                    : undefined
                }
                onClick={() => onTeamToggle(pokemon.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "cursor-pointer bg-[#d86c9f] text-white hover:bg-[#c5598c] disabled:cursor-not-allowed disabled:opacity-50"
                    : isTeamActionDisabled
                    ? "cursor-not-allowed border border-[#e8d3dc] bg-[#fff6fa] text-[#bfa2b0]"
                    : "cursor-pointer border border-[#f2c6d9] bg-white text-[#d86c9f] hover:bg-[#fceaf2]"
                }`}
              >
                {isSelected
                  ? "Remove from team"
                  : isTeamFull
                  ? `Team full (${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE})`
                  : "Add to team"}
              </button>

              {isSelected && !isCaptain && onMakeCaptain && (
                <button
                  type="button"
                  disabled={isReplacing}
                  onClick={() => onMakeCaptain(pokemon.id)}
                  className="cursor-pointer rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Make captain
                </button>
              )}
            </div>
          )}

          <Details key={pokemon.id} id={pokemon.id} pokemon={pokemon} />
        </div>
      </article>

      {(prevPokemon || nextPokemon) && (
        <nav
          aria-label="Pokémon pagination"
          className="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          {prevPokemon ? (
            <Link
              to={`/pokemon/${prevPokemon.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#f2c6d9] bg-[#fff6fa] px-4 py-2 text-sm font-semibold capitalize text-[#5c3d4e] shadow-sm transition-colors hover:border-[#d86c9f]/70 hover:bg-[#fceaf2] hover:text-[#d86c9f]"
            >
              <span aria-hidden="true">←</span> {prevPokemon.name}
            </Link>
          ) : (
            <span />
          )}

          {nextPokemon && (
            <Link
              to={`/pokemon/${nextPokemon.id}`}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-[#f2c6d9] bg-[#fff6fa] px-4 py-2 text-sm font-semibold capitalize text-[#5c3d4e] shadow-sm transition-colors hover:border-[#d86c9f]/70 hover:bg-[#fceaf2] hover:text-[#d86c9f]"
            >
              {nextPokemon.name} <span aria-hidden="true">→</span>
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}

export function MissingPage({
  title,
  description = "Head back to the roster to keep browsing.",
  teamCount = 0,
  onRetry,
}) {
  return (
    <main className="w-full max-w-none flex-1 px-4 py-12 text-[#5c3d4e] sm:px-6 md:px-10">
      <section className="space-y-4 rounded-3xl border border-[#f2c6d9] bg-[#fff6fa] p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#d86c9f] uppercase">
          Pokédex Field Guide
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[#4b2f3e] sm:text-4xl">
          {title}
        </h1>
        <p className="text-[#7a5869]">{description}</p>
        <div className="flex flex-wrap items-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d86c9f] bg-[#fff6fa] px-5 py-2.5 text-sm font-semibold text-[#d86c9f] transition-colors hover:bg-[#fceaf2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d86c9f]"
            >
              Try again
            </button>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#d86c9f] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c5598c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d86c9f]"
          >
            <span aria-hidden="true">←</span> Back to roster
          </Link>
          <Link
            to="/team"
            className="inline-flex items-center gap-2 rounded-full border border-[#f2c6d9] bg-white px-5 py-2.5 text-sm font-semibold text-[#d86c9f] transition-colors hover:bg-[#fceaf2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d86c9f]"
          >
            View team ({teamCount})
          </Link>
        </div>
      </section>
    </main>
  );
}