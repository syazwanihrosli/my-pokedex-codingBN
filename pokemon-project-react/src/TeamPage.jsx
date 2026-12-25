import { Link } from "react-router";
import TypeBadges from "./TypeBadges.jsx";
import { MAX_TEAM_SIZE } from "./useTeam.js";

function getArtworkUrl(pokemon) {
  return (
    pokemon.image ||
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`
  );
}

export default function TeamPage({
  members = [],
  captainId = null,
  pendingPokemon = null,
  isReplacing = false,
  onMakeCaptain,
  onRemove,
  onConfirmReplace,
  onCancelReplace,
  onClear,
}) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 text-[#5c3d4e] sm:px-6 md:px-10">
      <section className="space-y-6 rounded-3xl border border-[#f2c6d9] bg-[#fff6fa] p-5 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f2c6d9]/80 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d86c9f] uppercase">
              Pokédex Field Guide
            </p>
            <h1 className="text-3xl font-black tracking-tight text-[#4b2f3e] sm:text-4xl">
              Your Team
            </h1>
            <p className="text-sm text-[#7a5869]">
              {members.length} / {MAX_TEAM_SIZE} Pokémon selected
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="rounded-full border border-[#f2c6d9] bg-white px-4 py-2 text-sm font-semibold text-[#d86c9f] transition hover:bg-[#fceaf2]"
            >
              ← Back to roster
            </Link>
            {members.length > 0 && onClear && (
              <button
                type="button"
                disabled={isReplacing}
                onClick={onClear}
                className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear team
              </button>
            )}
          </div>
        </div>

        {isReplacing && pendingPokemon && (
          <div
            role="status"
            className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
          >
            <p className="font-semibold">
              Team is full ({MAX_TEAM_SIZE}/{MAX_TEAM_SIZE}). Choose a member to
              replace with{" "}
              <span className="capitalize">{pendingPokemon.name}</span>:
            </p>
            <div className="flex flex-wrap gap-2">
              {members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onConfirmReplace?.(member.id)}
                  className="cursor-pointer rounded-full bg-[#d86c9f] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#c5598c]"
                >
                  Replace {member.name}
                </button>
              ))}
              <button
                type="button"
                onClick={onCancelReplace}
                className="cursor-pointer rounded-full border border-[#f2c6d9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5c3d4e] transition hover:bg-[#fceaf2]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {members.length === 0 ? (
          <div className="space-y-4 rounded-2xl border border-dashed border-[#f2c6d9] bg-[#f5e3e0]/45 p-8 text-center">
            <h2 className="text-xl font-bold text-[#4b2f3e]">
              No Pokémon on your team yet
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#7a5869]">
              Head to the roster to pick up to {MAX_TEAM_SIZE} Pokémon, look at
              their details, and set a team captain.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#d86c9f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c5598c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d86c9f]"
            >
              Browse roster <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((pokemon) => {
              const isCaptain = pokemon.id === captainId;
              const typeValue = Array.isArray(pokemon.types)
                ? pokemon.types.join(" / ")
                : pokemon.type ?? "";

              return (
                <li
                  key={pokemon.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white/85 p-5 shadow-sm transition ${
                    isCaptain
                      ? "border-[#d86c9f] ring-2 ring-[#f2c6d9]"
                      : "border-[#f2c6d9]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#8c6779]">
                        #{String(pokemon.id).padStart(3, "0")}
                      </span>
                      {isCaptain && (
                        <span className="rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          ★ Captain
                        </span>
                      )}
                    </div>

                    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-[#f2c6d9] bg-[#f5e3e0]/70">
                      <img
                        src={getArtworkUrl(pokemon)}
                        alt={pokemon.name}
                        className="h-24 w-24 object-contain"
                      />
                    </div>

                    <div className="space-y-1.5 text-center">
                      <h2 className="text-xl font-bold capitalize text-[#4b2f3e]">
                        {pokemon.name}
                      </h2>
                      <div className="flex justify-center">
                        <TypeBadges type={typeValue} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f5e3e0] pt-3">
                    <Link
                      to={`/pokemon/${pokemon.id}`}
                      className="text-sm font-semibold text-[#d86c9f] underline-offset-4 hover:underline"
                    >
                      View details →
                    </Link>

                    <div className="flex items-center gap-2">
                      {!isCaptain && onMakeCaptain && (
                        <button
                          type="button"
                          disabled={isReplacing}
                          onClick={() => onMakeCaptain(pokemon.id)}
                          className="cursor-pointer rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Make captain
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isReplacing}
                        onClick={() => onRemove?.(pokemon.id)}
                        className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}