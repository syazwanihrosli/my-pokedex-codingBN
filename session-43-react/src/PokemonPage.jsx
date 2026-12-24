import { Link, useParams } from "react-router";
import PokemonDetails from "./PokemonDetails.jsx";
import TypeBadges from "./TypeBadges.jsx";
import { artworkUrl } from "./pokemon.js";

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
  const pokemon = currentIndex === -1 ? null : roster[currentIndex];

  if (!pokemon) {
    return (
      <MissingPage
        title="Pokémon not found"
        description="No Pokémon matches that ID in the Kanto roster."
        teamCount={teamIds.length}
      />
    );
  }

  const prevPokemon = currentIndex > 0 ? roster[currentIndex - 1] : null;
  const nextPokemon =
    currentIndex < roster.length - 1 ? roster[currentIndex + 1] : null;

  const isSelected = teamIds.includes(pokemon.id);
  const isCaptain = pokemon.id === captainId;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full border-2 border-pink-200 bg-pink-50 px-4 py-1.5 text-sm font-semibold text-pink-700 transition-colors hover:border-pink-300 hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
      >
        <span aria-hidden="true"></span>Back to roster
      </Link>

      <article className="mt-5 grid gap-6 rounded-2xl border border-stone-200 bg-[#fffdf8] p-5 shadow-sm sm:p-8 md:grid-cols-[1fr_1.2fr]">
        <div className="flex items-center justify-center rounded-xl bg-[#f4efe4] p-6">
          <img
            src={artworkUrl(pokemon.id)}
            alt={pokemon.name}
            className="h-56 w-56 max-w-full object-contain sm:h-64 sm:w-64"
          />
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600 tabular-nums">
              #{String(pokemon.id).padStart(3, "0")}
            </span>
            <TypeBadges type={pokemon.type} />
            {isCaptain && (
              <span className="rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                ★ Captain
              </span>
            )}
          </div>

          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">
              {pokemon.name}
            </h1>
            <p className="mt-1 text-stone-600">{pokemon.description}</p>
          </div>

          {onTeamToggle && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isReplacing && !isSelected}
                onClick={() => onTeamToggle(pokemon.id)}
                className="cursor-pointer rounded-full border border-pink-200 bg-pink-50 px-4 py-1.5 text-xs font-semibold text-pink-700 transition-colors hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSelected ? "Remove from team" : "Add to team"}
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

          <Details key={pokemon.id} id={pokemon.id} />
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
              className="inline-flex items-center gap-2 rounded-full border-2 border-pink-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
            >
              <span aria-hidden="true">←</span> Previous Pokémon ({prevPokemon.name})
            </Link>
          ) : (
            <span />
          )}

          {nextPokemon && (
            <Link
              to={`/pokemon/${nextPokemon.id}`}
              className="ml-auto inline-flex items-center gap-2 rounded-full border-2 border-pink-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
            >
              Next Pokémon ({nextPokemon.name}) <span aria-hidden="true">→</span>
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
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-[#fffdf8] p-8 shadow-sm">
        <p className="text-sm font-semibold tracking-[0.2em] text-red-700 uppercase">
          Kanto Pokédex
        </p>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="text-stone-600">{description}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
          >
            <span aria-hidden="true">←</span> Back to roster
          </Link>
          <Link
            to="/team"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
          >
            View team ({teamCount})
          </Link>
        </div>
      </section>
    </main>
  );
}