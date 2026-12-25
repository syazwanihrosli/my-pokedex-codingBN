import { useState } from "react";
import PokemonCard from "./PokemonCard.jsx";
import Section from "./Section.jsx";
import roster from "./pokemon.js";

const pokemonTypes = [
  "Bug",
  "Electric",
  "Fire",
  "Flying",
  "Grass",
  "Normal",
  "Water",
];

const fieldClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

export default function Pokedex({
  children,
  Details,
  teamIds = [],
  captainId = null,
  isReplacing = false,
  onTeamToggle,
  teamSummary,
}) {
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [openPokemonId, setOpenPokemonId] = useState(null);

  const searchText = search.trim().toLowerCase();
  const matchingPokemon = roster.filter((pokemon) => {
    const matchesSearch = pokemon.name.toLowerCase().includes(searchText);
    const types = (pokemon.type ?? "").split(" / ");
    const matchesType = selectedType === "" || types.includes(selectedType);
    return matchesSearch && matchesType;
  });

  function clearFilters() {
    setSearch("");
    setSelectedType("");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div id="roster">
        <Section title="Pokémon Roster">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
            <label className="grid gap-1 text-sm font-medium text-slate-700">
              Search by name
              <input
                type="search"
                className={fieldClass}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Try Pikachu"
              />
            </label>

            <label className="grid gap-1 text-sm font-medium text-slate-700">
              Pokémon type
              <select
                className={fieldClass}
                value={selectedType}
                onChange={(event) => setSelectedType(event.target.value)}
              >
                <option value="">All Types</option>
                {pokemonTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 whitespace-nowrap transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

          {teamSummary}

          <p role="status" className="text-sm text-slate-600">
            {matchingPokemon.length} Pokémon found
          </p>

          {matchingPokemon.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700">
              No Pokémon match your filters.
            </p>
          ) : (
            <div
              id="starter"
              className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6"
            >
              {matchingPokemon.map((pokemon) => (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  selected={teamIds.includes(pokemon.id)}
                  teamIds={teamIds}
                  captainId={captainId}
                  isReplacing={isReplacing}
                  onTeamToggle={onTeamToggle}
                  Details={Details}
                  open={openPokemonId === pokemon.id}
                  onToggle={() =>
                    setOpenPokemonId((openId) =>
                      openId === pokemon.id ? null : pokemon.id
                    )
                  }
                />
              ))}
            </div>
          )}
        </Section>
      </div>

      {children}

      <Section title="Trainer’s Guide">
        <div className="rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-50/80 via-white to-sky-50/70 p-5 shadow-sm">
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-3 rounded-xl border border-pink-100 bg-white/80 p-3 shadow-xs transition-colors hover:border-pink-200">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-xs font-bold text-pink-600">
                1
              </span>
              <p className="leading-relaxed">
                Use{" "}
                <span className="font-semibold text-pink-600">
                  Add to team
                </span>{" "}
                or{" "}
                <span className="font-semibold text-pink-600">
                  Remove from team
                </span>{" "}
                to change your team.
              </p>
            </li>

            <li className="flex items-start gap-3 rounded-xl border border-sky-100 bg-white/80 p-3 shadow-xs transition-colors hover:border-sky-200">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-600">
                2
              </span>
              <p className="leading-relaxed">
                Open a Pokémon’s{" "}
                <span className="font-semibold text-sky-600">details</span> to
                adjust its training level from{" "}
                <span className="font-semibold text-sky-600">1 to 5</span>.
              </p>
            </li>

            <li className="flex items-start gap-3 rounded-xl border border-amber-100 bg-white/80 p-3 shadow-xs transition-colors hover:border-amber-200">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-600">
                3
              </span>
              <p className="leading-relaxed">
                Use{" "}
                <span className="font-semibold text-amber-600">
                  Reset level
                </span>{" "}
                to return that Pokémon to level 1.
              </p>
            </li>
          </ul>
        </div>
      </Section>
    </div>
  );
}