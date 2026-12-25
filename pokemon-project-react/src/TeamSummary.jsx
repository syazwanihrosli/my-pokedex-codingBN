export default function TeamSummary({
  members,
  captainId = null,
  pendingPokemon,
  isReplacing = false,
  onMakeCaptain,
  onRemove,
  onConfirmReplace,
  onCancelReplace,
  onClear,
}) {
  return (
    <section
      aria-label="Your team"
      className="space-y-4 rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-50/80 via-white to-sky-50/70 p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-slate-800">Your team</h3>
        <span
          role="status"
          className="inline-flex items-center rounded-full border border-pink-200 bg-white/90 px-3 py-1 text-xs font-semibold text-pink-600 shadow-xs"
        >
          Team count: {members.length} / 6
        </span>
      </div>

      {members.length === 0 && (
        <p className="rounded-xl border border-dashed border-pink-200 bg-white/70 p-3 text-sm text-slate-500">
          Your team is empty. Select up to 6 Pokémon to get started!
        </p>
      )}

      {members.length > 0 && (
        <ol className="space-y-2">
          {members.map((pokemon, index) => {
            const isCaptain = pokemon.id === captainId;
            return (
              <li
                key={pokemon.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 shadow-xs transition-colors ${
                  isCaptain
                    ? "border-amber-300 bg-amber-50/80"
                    : "border-pink-100 bg-white/90 hover:border-pink-200"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-700">
                    Slot {index + 1}: {pokemon.name}{" "}
                    <span className="font-mono text-xs text-pink-400">
                      #{String(pokemon.id).padStart(3, "0")}
                    </span>
                  </span>

                  {isCaptain && (
                    <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      ★ Captain
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isReplacing || isCaptain}
                    onClick={() => onMakeCaptain?.(pokemon.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      isCaptain
                        ? "border-amber-200 bg-amber-100/70 text-amber-700 cursor-default"
                        : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    }`}
                  >
                    {isCaptain ? "Captain" : "Make captain"}
                  </button>

                  <button
                    type="button"
                    disabled={isReplacing}
                    onClick={() => onRemove(pokemon.id)}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Remove {pokemon.name}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {pendingPokemon && (
        <div
          role="dialog"
          aria-label="Choose a Pokémon to replace"
          className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 shadow-xs"
        >
          <p className="text-sm font-bold text-slate-800">
            <span className="text-pink-600">{pendingPokemon.name}</span> is waiting to join.
          </p>
          <p className="text-xs text-slate-600">
            Your team is full (6/6). Choose which current member to replace:
          </p>

          <div className="flex flex-wrap gap-2">
            {members.map((member, index) => (
              <button
                key={member.id}
                type="button"
                onClick={() => onConfirmReplace(member.id)}
                className="rounded-full border border-pink-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-pink-700 shadow-xs hover:bg-pink-100 transition-colors cursor-pointer"
              >
                Replace Slot {index + 1}: {member.name}
                {member.id === captainId ? " (★ Captain)" : ""}
              </button>
            ))}

            <button
              type="button"
              onClick={onCancelReplace}
              className="rounded-full border border-slate-300 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onClear}
        disabled={members.length === 0 || isReplacing}
        className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors enabled:hover:bg-pink-50 enabled:hover:border-pink-200 enabled:hover:text-pink-600 enabled:cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Clear team
      </button>
    </section>
  );
}