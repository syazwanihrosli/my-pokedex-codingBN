import { useEffect, useState } from "react";
import { Link } from "react-router";
import PokemonDetails from "./PokemonDetails.jsx";
import { MAX_TEAM_SIZE } from "./useTeam.js";

const MAX_TRAINING_LEVEL = 5;
const MIN_TRAINING_LEVEL = 1;

function getStorageKey(pokemonId) {
  return `pokemon-training-level:${pokemonId}`;
}

function loadTrainingLevel(pokemonId) {
  if (typeof window === "undefined") return MIN_TRAINING_LEVEL;
  try {
    const saved = window.localStorage.getItem(getStorageKey(pokemonId));
    const parsed = Number(saved);
    if (!Number.isInteger(parsed)) return MIN_TRAINING_LEVEL;
    return Math.min(MAX_TRAINING_LEVEL, Math.max(MIN_TRAINING_LEVEL, parsed));
  } catch {
    return MIN_TRAINING_LEVEL;
  }
}

const typeColors = {
  grass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  poison: "bg-purple-50 text-purple-700 border-purple-200",
  fire: "bg-orange-50 text-orange-700 border-orange-200",
  water: "bg-sky-50 text-sky-700 border-sky-200",
  electric: "bg-amber-50 text-amber-700 border-amber-200",
  normal: "bg-stone-50 text-stone-700 border-stone-200",
  rock: "bg-[#f5e3e0] text-[#7a5869] border-[#e8cfd0]",
  fairy: "bg-[#fff6fa] text-[#d86c9f] border-[#f2c6d9]",
  ghost: "bg-violet-50 text-violet-700 border-violet-200",
  flying: "bg-indigo-50 text-indigo-700 border-indigo-200",
  ground: "bg-amber-50 text-amber-800 border-amber-200",
  bug: "bg-lime-50 text-lime-700 border-lime-200",
  fighting: "bg-rose-50 text-rose-700 border-rose-200",
  psychic: "bg-pink-50 text-pink-700 border-pink-200",
  ice: "bg-cyan-50 text-cyan-700 border-cyan-200",
  dragon: "bg-blue-50 text-blue-700 border-blue-200",
  dark: "bg-slate-100 text-slate-700 border-slate-300",
  steel: "bg-zinc-100 text-zinc-700 border-zinc-300",
};

export default function PokemonCard({
  pokemon,
  view = "grid",
  teamIds = [],
  captainId = null,
  isReplacing = false,
  onTeamToggle,
}) {
  const imageUrl =
    pokemon.image ||
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;

  const [showDetails, setShowDetails] = useState(false);
  const [trainingLevel, setTrainingLevel] = useState(() =>
    loadTrainingLevel(pokemon.id)
  );

  useEffect(() => {
    setTrainingLevel(loadTrainingLevel(pokemon.id));
    setShowDetails(false);
  }, [pokemon.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        getStorageKey(pokemon.id),
        String(trainingLevel)
      );
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [pokemon.id, trainingLevel]);

  const isSelected = teamIds.includes(pokemon.id);
  const isCaptain = pokemon.id === captainId;
  const isTeamFull = !isSelected && teamIds.length >= MAX_TEAM_SIZE;
  const isMaxLevel = trainingLevel >= MAX_TRAINING_LEVEL;

  // Only disable while another swap is already in progress
  const isTeamActionDisabled = isReplacing;

  const typesList = Array.isArray(pokemon.types)
    ? pokemon.types
    : String(pokemon.type ?? "")
        .split("/")
        .map((t) => t.trim())
        .filter(Boolean);

  const bst =
    pokemon.bst ??
    (Array.isArray(pokemon.stats)
      ? pokemon.stats.reduce((sum, s) => sum + (s.base_stat ?? s.value ?? 0), 0)
      : null);

  function toggleTeam() {
    onTeamToggle?.(pokemon.id);
  }

  function toggleDetails() {
    setShowDetails((previous) => !previous);
  }

  function decreaseLevel() {
    setTrainingLevel((previous) => Math.max(MIN_TRAINING_LEVEL, previous - 1));
  }

  function increaseLevel() {
    setTrainingLevel((previous) => Math.min(MAX_TRAINING_LEVEL, previous + 1));
  }

  function resetLevel() {
    setTrainingLevel(MIN_TRAINING_LEVEL);
  }

  const buttonTitle = isReplacing
    ? "Finish choosing a team member to swap first"
    : isSelected
    ? "Remove from team"
    : isTeamFull
    ? `Team full (${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE}) — click to swap in`
    : "Add to team";

  const buttonLabel = isSelected ? "✓" : isTeamFull ? "⇄" : "+";

  const buttonStyle = isSelected
    ? "cursor-pointer border-[#d86c9f] bg-[#d86c9f] text-white hover:bg-[#c5598c] disabled:cursor-not-allowed disabled:opacity-60"
    : isReplacing
    ? "cursor-not-allowed border-[#e8d3dc] bg-[#fff6fa]/70 text-[#bfa2b0]"
    : isTeamFull
    ? "cursor-pointer border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
    : "cursor-pointer border-[#f2c6d9] bg-[#fff6fa] text-[#d86c9f] hover:bg-[#fceaf2]";

  // List layout
  if (view === "list") {
    return (
      <article
        className={`flex flex-wrap items-center gap-4 rounded-3xl border bg-[#fff6fa] p-3.5 text-[#5c3d4e] shadow-sm transition hover:shadow-md ${
          isCaptain
            ? "border-[#d86c9f] ring-2 ring-[#f2c6d9]"
            : isSelected
            ? "border-[#e39ab9] ring-2 ring-[#fceaf2]"
            : "border-[#f2c6d9] hover:border-[#d86c9f]/70"
        }`}
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#f5e3e0] bg-[#f5e3e0]/65 p-1.5">
          <img
            src={imageUrl}
            alt={pokemon.name}
            loading="lazy"
            className="h-14 w-14 object-contain"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-[#8c6779]">
              #{String(pokemon.id).padStart(3, "0")}
            </span>
            <h2 className="truncate text-base font-bold capitalize text-[#4b2f3e]">
              {pokemon.name}
            </h2>
            {isCaptain && (
              <span className="text-xs font-bold text-amber-700">★</span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {typesList.map((t) => (
              <span
                key={t}
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
                  typeColors[t.toLowerCase()] ||
                  "border-[#f2c6d9] bg-white text-[#7a5869]"
                }`}
              >
                {t}
              </span>
            ))}
            {bst != null && (
              <span className="ml-1 text-xs text-[#8c6779]">
                BST <strong className="text-[#4b2f3e]">{bst}</strong>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={isSelected}
            disabled={isTeamActionDisabled}
            onClick={toggleTeam}
            title={buttonTitle}
            className={`flex h-9 items-center justify-center gap-1 rounded-full border px-3 text-xs font-semibold transition ${buttonStyle}`}
          >
            <span>{buttonLabel}</span>
            <span>
              {isSelected ? "On team" : isTeamFull ? "Swap" : "Add"}
            </span>
          </button>
          <Link
            to={`/pokemon/${pokemon.id}`}
            className="rounded-full border border-[#f2c6d9] bg-white px-3.5 py-2 text-xs font-semibold text-[#d86c9f] transition hover:bg-[#fceaf2]"
          >
            Details 
          </Link>
        </div>
      </article>
    );
  }

  // Grid layout
  return (
    <article
      className={`flex flex-col rounded-3xl border bg-[#fff6fa] p-4 text-[#5c3d4e] shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
        isCaptain
          ? "border-[#d86c9f] ring-2 ring-[#f2c6d9]"
          : isSelected
          ? "border-[#e39ab9] ring-2 ring-[#fceaf2]"
          : "border-[#f2c6d9] hover:border-[#d86c9f]/70"
      }`}
    >
      {/* Rounded artwork frame */}
      <div className="relative flex h-44 w-full items-center justify-center rounded-2xl border border-[#f5e3e0] bg-[#f5e3e0]/65 p-4">
        <span className="absolute top-3 left-3 font-mono text-xs font-medium text-[#8c6779]">
          #{String(pokemon.id).padStart(3, "0")}
          {isCaptain ? " · ★" : ""}
        </span>

        <button
          type="button"
          aria-pressed={isSelected}
          disabled={isTeamActionDisabled}
          onClick={toggleTeam}
          title={buttonTitle}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-xl border text-base font-medium transition ${buttonStyle}`}
        >
          {buttonLabel}
        </button>

        <img
          src={imageUrl}
          alt={pokemon.name}
          loading="lazy"
          className="h-32 w-32 object-contain drop-shadow-sm"
        />
      </div>

      {/* Name + type pills */}
      <div className="mt-3.5 px-0.5">
        <h2 className="text-lg font-bold capitalize tracking-tight text-[#4b2f3e]">
          {pokemon.name}
        </h2>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {typesList.map((t) => (
            <span
              key={t}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                typeColors[t.toLowerCase()] ||
                "border-[#f2c6d9] bg-white text-[#7a5869]"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Footer row matching BST + Details ↗ */}
      <div className="mt-4 flex items-center justify-between border-t border-[#f2c6d9]/80 pt-3 text-xs">
        <div className="flex items-center gap-2 text-[#8c6779]">
          {bst != null ? (
            <span>
              BST{" "}
              <strong className="font-semibold text-[#4b2f3e]">{bst}</strong>
            </span>
          ) : (
            <span>
              {isCaptain
                ? "Captain"
                : isSelected
                ? "On team"
                : isTeamFull
                ? "Team full · Swap"
                : "Not on team"}
            </span>
          )}

          {/* removing the dropdown the detail */}
          {/* <button
            type="button"
            aria-expanded={showDetails}
            onClick={toggleDetails}
            className="cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium text-[#d86c9f] transition hover:bg-[#fceaf2]"
          >
            {showDetails ? "Hide" : "Quick Detail"}
          </button> */}
        </div>

        <Link
          to={`/pokemon/${pokemon.id}`}
          className="inline-flex items-center gap-1 font-semibold text-[#d86c9f] transition hover:text-[#b84d7f]"
        >
          Details <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {/* Expandable quick details + training level */}
      {showDetails && (
        <div className="mt-3 space-y-2.5 rounded-2xl border border-[#f2c6d9] bg-white/80 p-3 text-xs text-[#6f4f60]">
          <PokemonDetails key={pokemon.id} id={pokemon.id} />
          {pokemon.description && (
            <p className="leading-relaxed">{pokemon.description}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f5e3e0] pt-2">
            <span className="font-medium">
              Lv. <strong className="text-[#d86c9f]">{trainingLevel}</strong>/
              {MAX_TRAINING_LEVEL}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={decreaseLevel}
                disabled={trainingLevel <= MIN_TRAINING_LEVEL}
                className="cursor-pointer rounded-full border border-[#f2c6d9] bg-[#fff6fa] px-2.5 py-0.5 font-semibold text-[#d86c9f] hover:bg-[#fceaf2] disabled:cursor-not-allowed disabled:opacity-40"
              >
                −1
              </button>
              <button
                type="button"
                onClick={resetLevel}
                className="cursor-pointer rounded-full border border-[#e8d3dc] bg-[#f5e3e0]/60 px-2.5 py-0.5 font-medium text-[#7a5869] hover:bg-[#f5e3e0]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={increaseLevel}
                disabled={isMaxLevel}
                className="cursor-pointer rounded-full bg-[#d86c9f] px-2.5 py-0.5 font-semibold text-white hover:bg-[#c5598c] disabled:cursor-not-allowed disabled:opacity-40"
              >
                +1
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}