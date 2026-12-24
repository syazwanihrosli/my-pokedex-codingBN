import { useEffect, useState } from "react";
import { Link } from "react-router";
import PokemonDetails from "./PokemonDetails.jsx";

const MAX_TRAINING_LEVEL = 5;
const MIN_TRAINING_LEVEL = 1;
const MAX_TEAM_SIZE = 3;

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
  Grass: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  Fire: "bg-orange-100 text-orange-700 border border-orange-200",
  Water: "bg-sky-100 text-sky-700 border border-sky-200",
  Electric: "bg-amber-100 text-amber-700 border border-amber-200",
  Normal: "bg-stone-100 text-stone-700 border border-stone-200",
  Rock: "bg-amber-50 text-stone-700 border border-amber-200",
  Fairy: "bg-pink-100 text-pink-700 border border-pink-200",
  Ghost: "bg-purple-100 text-purple-700 border border-purple-200",
};

export default function PokemonCard({
  pokemon,
  teamIds = [],
  captainId = null,
  isReplacing = false,
  onTeamToggle,
}) {
  const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;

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
  const isTeamActionDisabled = isReplacing || isTeamFull;
  const isMaxLevel = trainingLevel >= MAX_TRAINING_LEVEL;
  const primaryType = String(pokemon.type ?? "").split(" / ")[0];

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

  return (
    <article
      className={`rounded-2xl border bg-white/90 p-5 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-md ${
        isCaptain
          ? "border-amber-400 ring-2 ring-amber-200"
          : isSelected
          ? "border-amber-400 ring-2 ring-pink-200"
          : "border-amber-200 hover:border-pink-300"
      }`}
    >
      {/* captain badge + pokemon id */}
      <div className="flex items-center justify-between">
        {isCaptain ? (
          <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
            ★ Captain
          </span>
        ) : (
          <span />
        )}
        <p className="font-mono text-xs font-semibold text-pink-400">
          #{String(pokemon.id).padStart(3, "0")}
        </p>
      </div>

      {/* pokemon image */}
      <div className="mx-auto my-2 flex h-28 w-28 items-center justify-center rounded-full bg-pink-50/70">
        <img
          src={imageUrl}
          alt={pokemon.name}
          className="h-24 w-24 object-contain drop-shadow-sm"
        />
      </div>

      {/* pokemon name */}
      <h2 className="mt-1 text-lg font-bold text-slate-800">
        {pokemon.name}
      </h2>

      {/* pokemon type */}
      <span
        className={`mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
          typeColors[primaryType] ||
          "border border-pink-200 bg-pink-50 text-slate-600"
        }`}
      >
        {pokemon.type}
      </span>

      {/* buttons for view detail and select team */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={toggleDetails}
          className="cursor-pointer rounded-full border border-pink-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-pink-600 transition-colors hover:bg-pink-100"
        >
          {showDetails ? "Hide details" : "Show details"}
        </button>

        <button
          type="button"
          aria-pressed={isSelected}
          disabled={isTeamActionDisabled}
          onClick={toggleTeam}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
            isSelected
              ? "cursor-pointer bg-pink-500 text-white hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
              : isTeamActionDisabled
              ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400"
              : "cursor-pointer bg-pink-100 text-pink-700 hover:bg-pink-200"
          }`}
        >
          {isSelected
            ? "Selected for team"
            : isTeamFull
            ? `Team full (${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE})`
            : "Select for team"}
        </button>
      </div>

      {/* route link */}
      <p className="mt-4 border-t border-stone-200 pt-3">
        <Link
          to={`/pokemon/${pokemon.id}`}
          className="inline-flex items-center gap-2 rounded-full border-2 border-pink-200 bg-pink-50 px-4 py-1.5 text-sm font-semibold text-pink-700 transition-colors hover:border-pink-300 hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
        >
          Open {pokemon.name} page <span aria-hidden="true"></span>
        </Link>
      </p>

      {/* status text */}
      <p className="mt-1.5 text-xs text-slate-500">
        {isCaptain
          ? "Selected · Captain"
          : isSelected
          ? "Selected"
          : "Not selected"}
      </p>

      {/* expandable details area */}
      {showDetails && (
        <div className="mt-3 space-y-3 rounded-xl border border-pink-100 bg-pink-50/60 p-3 text-sm leading-relaxed text-slate-600">
          <PokemonDetails key={pokemon.id} id={pokemon.id} />
          <p>{pokemon.description}</p>

          {/* adding, decreasing, reset lvl */}
          <div className="border-t border-pink-100 pt-2">
            <p className="text-xs font-semibold text-slate-700">
              Training level:{" "}
              <span className="font-bold text-pink-600">
                {trainingLevel} / {MAX_TRAINING_LEVEL}
              </span>
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={decreaseLevel}
                disabled={trainingLevel <= MIN_TRAINING_LEVEL}
                className="cursor-pointer rounded-full border border-pink-200 bg-white px-3 py-1 text-xs font-semibold text-pink-600 transition-colors hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                −1
              </button>

              <button
                type="button"
                onClick={resetLevel}
                className="cursor-pointer rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 transition-colors hover:bg-stone-200"
              >
                Reset level
              </button>

              <button
                type="button"
                onClick={increaseLevel}
                disabled={isMaxLevel}
                className="cursor-pointer rounded-full bg-pink-400 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-40"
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