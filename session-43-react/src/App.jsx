import { useState } from "react";
import { Route, Routes } from "react-router";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import PokemonCard from "./PokemonCard.jsx";
import PokemonPage, { MissingPage } from "./PokemonPage.jsx";
import PokemonDetails from "./PokemonDetails.jsx";
import Section from "./Section.jsx";
import TeamPage from "./TeamPage.jsx";
import TeamSummary from "./TeamSummary.jsx";
import TrainerNote from "./TrainerNote.jsx";
import roster from "./pokemon.js";
import useTeam from "./useTeam.js";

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
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";

export default function App({ Details = PokemonDetails, children }) {
  const {
    teamIds,
    captainId,
    pendingId,
    isReplacing,
    makeCaptain,
    toggleMember,
    confirmReplacement,
    cancelReplacement,
    clearTeam,
  } = useTeam();

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [openPokemonId, setOpenPokemonId] = useState(null);

  const members = teamIds
    .map((id) => roster.find((pokemon) => pokemon.id === id))
    .filter(Boolean);

  const pendingPokemon =
    pendingId === null
      ? null
      : roster.find((pokemon) => pokemon.id === pendingId) ?? null;

  const searchText = search.trim().toLowerCase();
  const matchingPokemon = roster.filter((pokemon) => {
    const matchesSearch = pokemon.name.toLowerCase().includes(searchText);
    const matchesType =
      selectedType === "" || pokemon.type.split(" / ").includes(selectedType);
    return matchesSearch && matchesType;
  });

  function clearFilters() {
    setSearch("");
    setSelectedType("");
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const rosterPage = (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 md:px-10">
      <div className="space-y-6 rounded-2xl border border-pink-200 bg-white/90 p-4 shadow-sm sm:p-6">
        <section className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
            Kanto Pokédex
          </h1>
          <p className="max-w-2xl text-stone-600">
            Browse the roster, check live facts, and build a team.
          </p>
        </section>

        <section id="roster" className="space-y-5">
          <div className="rounded-2xl border border-stone-200 bg-[#fffdf8] p-5 shadow-sm">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_200px_auto] md:items-end">
              <label className="grid gap-1.5 text-sm font-semibold text-stone-700">
                Search by name
                <input
                  type="search"
                  className={fieldClass}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Try Pikachu"
                />
              </label>

              <label className="grid gap-1.5 text-sm font-semibold text-stone-700">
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
                className="cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-slate-700">
            <TeamSummary
              members={members}
              captainId={captainId}
              pendingPokemon={pendingPokemon}
              isReplacing={isReplacing}
              onMakeCaptain={makeCaptain}
              onRemove={toggleMember}
              onConfirmReplace={confirmReplacement}
              onCancelReplace={cancelReplacement}
              onClear={clearTeam}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Pokémon roster
            </h2>
            <p role="status" className="text-sm text-stone-600">
              {matchingPokemon.length} Pokémon found
            </p>
          </div>

          {matchingPokemon.length === 0 ? (
            <p className="rounded-2xl border border-stone-200 bg-[#fffdf8] p-6 text-stone-700">
              No Pokémon match your filters.
            </p>
          ) : (
            <div
              id="starter"
              className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {matchingPokemon.map((pokemon) => (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  teamIds={teamIds}
                  captainId={captainId}
                  isReplacing={isReplacing}
                  onTeamToggle={toggleMember}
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
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          <Section title="Trainer note">
            <TrainerNote roster={roster} />
          </Section>
        </section>
      </div>
    </main>
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-yellow-50 via-yellow-50/40 to-white text-slate-900">
      <Header teamCount={members.length} />

      <Routes>
        <Route path="/" element={children ?? rosterPage} />
        <Route
          path="/team"
          element={
            <TeamPage
              members={members}
              captainId={captainId}
              pendingPokemon={pendingPokemon}
              isReplacing={isReplacing}
              onMakeCaptain={makeCaptain}
              onRemove={toggleMember}
              onConfirmReplace={confirmReplacement}
              onCancelReplace={cancelReplacement}
              onClear={clearTeam}
            />
          }
        />
        <Route
          path="/pokemon/:id"
          element={
            <PokemonPage
              roster={roster}
              teamIds={teamIds}
              captainId={captainId}
              isReplacing={isReplacing}
              onTeamToggle={toggleMember}
              onMakeCaptain={makeCaptain}
              Details={Details}
            />
          }
        />
        <Route path="*" element={<MissingPage title="Page not found" />} />
      </Routes>

      <Footer />

      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        title="Back to top"
        className="fixed right-6 bottom-6 z-40 flex cursor-pointer items-center gap-2 rounded-full border-2 border-pink-300 bg-white/95 px-3.5 py-2 text-xs font-bold text-pink-600 shadow-md transition-all hover:scale-105 hover:bg-pink-50 hover:shadow-lg"
      >
        <span
          aria-hidden="true"
          className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-pink-400 bg-white"
        >
          <span className="absolute inset-x-0 top-0 h-1/2 border-b border-pink-400 bg-rose-300" />
          <span className="relative z-10 h-2 w-2 rounded-full border border-pink-400 bg-white" />
        </span>
        <span>Top</span>
      </button>
    </div>
  );
}