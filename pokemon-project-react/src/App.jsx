import { useEffect, useMemo, useState } from "react";
import { Route, Routes, useLocation, useSearchParams } from "react-router";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import PokemonCard from "./PokemonCard.jsx";
import PokemonPage, { MissingPage } from "./PokemonPage.jsx";
import PokemonDetails from "./PokemonDetails.jsx";
import Section from "./Section.jsx";
import TeamPage from "./TeamPage.jsx";
import TrainerNote from "./TrainerNote.jsx";
import { SAMPLE_POKEMON, loadPokemonRoster } from "./pokemon.js";
import useTeam from "./useTeam.js";

const PAGE_SIZE = 12;

const ALL_TYPES = [
  "bug",
  "dark",
  "dragon",
  "electric",
  "fairy",
  "fighting",
  "fire",
  "flying",
  "ghost",
  "grass",
  "ground",
  "ice",
  "normal",
  "poison",
  "psychic",
  "rock",
  "steel",
  "water",
];

const fieldClass =
  "w-full rounded-full border border-[#f2c6d9] bg-white px-4 py-2 text-sm text-[#4b2f3e] placeholder:text-[#b58fa1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d86c9f]";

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

  // Data loading (live PokéAPI with automatic sample fallback)
  const [dataMode, setDataMode] = useState("live");
  const [roster, setRoster] = useState(SAMPLE_POKEMON);
  const [dataSource, setDataSource] = useState("sample");
  const [dataNotice, setDataNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [openPokemonId, setOpenPokemonId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setProgress({ completed: 0, total: 0 });

    loadPokemonRoster({
      mode: dataMode,
      onProgress: (info) => {
        if (active) setProgress(info);
      },
    }).then((result) => {
      if (!active) return;
      setRoster(result.items);
      setDataSource(result.source);
      setDataNotice(result.notice);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [dataMode]);

  // Page titles
  const { pathname } = useLocation();
  useEffect(() => {
    const id = pathname.match(/^\/pokemon\/(\d+)$/)?.[1];
    const pokemon = roster.find((entry) => entry.id === Number(id));
    const titles = {
      "/": "Field guide",
      "/team": "Team builder",
    };
    const page =
      titles[pathname] ??
      (id ? pokemon?.name ?? `Pokémon #${id}` : "Page not found");
    document.title = `${page} | My Pokédex`;
  }, [pathname, roster]);

  // URL-synced filters, sort, pagination & view
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const selectedType = searchParams.get("type") ?? "";
  const sortBy = searchParams.get("sort") ?? "id";
  const viewMode = searchParams.get("view") === "list" ? "list" : "grid";
  const rawPage = Number(searchParams.get("page") ?? "1");
  const currentPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  function updateParams(updates, { resetPage = true } = {}) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (
            !value ||
            (key === "sort" && value === "id") ||
            (key === "view" && value === "grid") ||
            (key === "page" && Number(value) === 1)
          ) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });
        if (resetPage && !("page" in updates)) {
          next.delete("page");
        }
        return next;
      },
      { replace: false }
    );
  }

  function clearFilters() {
    setSearchParams(new URLSearchParams());
  }

  const members = teamIds
    .map((id) => roster.find((pokemon) => pokemon.id === id))
    .filter(Boolean);

  const pendingPokemon =
    pendingId === null
      ? null
      : roster.find((pokemon) => pokemon.id === pendingId) ?? null;

  // Filter by name or Pokédex number + 18 types, then sort
  const matchingPokemon = useMemo(() => {
    const query = search.trim().toLowerCase();
    const numericQuery = query.replace(/^#/, "");

    const filtered = roster.filter((pokemon) => {
      const types = Array.isArray(pokemon.types)
        ? pokemon.types.map((t) => t.toLowerCase())
        : String(pokemon.type ?? "")
            .toLowerCase()
            .split(" / ")
            .map((t) => t.trim());

      const matchesSearch =
        query === "" ||
        pokemon.name.toLowerCase().includes(query) ||
        String(pokemon.id) === numericQuery ||
        String(pokemon.id).padStart(3, "0").includes(numericQuery);

      const matchesType =
        selectedType === "" || types.includes(selectedType.toLowerCase());

      return matchesSearch && matchesType;
    });

    return filtered.sort((a, b) =>
      sortBy === "name" ? a.name.localeCompare(b.name) : a.id - b.id
    );
  }, [roster, search, selectedType, sortBy]);

  const totalPages = Math.max(1, Math.ceil(matchingPokemon.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = matchingPokemon.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const rosterPage = (
    <main className="w-full max-w-none flex-1 space-y-8 px-4 py-8 sm:px-6 md:px-10">
      <div className="space-y-6 rounded-3xl border border-[#f2c6d9] bg-[#fff6fa] p-4 shadow-sm sm:p-6">
        <section className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-[#4b2f3e] sm:text-5xl">
              Pokédex Field Guide
            </h1>
            <p className="max-w-2xl text-[#7a5869]">
              Browse the roster, check live stats, and build a balanced team of six.
            </p>
          </div>

          {/* Manual Live / Sample toggle */}
          <div className="inline-flex rounded-full border border-[#f2c6d9] bg-white p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setDataMode("live")}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 transition ${
                dataMode === "live"
                  ? "bg-[#d86c9f] text-white"
                  : "text-[#7a5869] hover:text-[#d86c9f]"
              }`}
            >
              Live API
            </button>
            <button
              type="button"
              onClick={() => setDataMode("sample")}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 transition ${
                dataMode === "sample"
                  ? "bg-[#d86c9f] text-white"
                  : "text-[#7a5869] hover:text-[#d86c9f]"
              }`}
            >
              Sample (25)
            </button>
          </div>
        </section>

        {/* Fallback notice banner */}
        {dataNotice && (
          <div
            role="status"
            className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
          >
            {dataNotice}
          </div>
        )}

        <section id="roster" className="space-y-5">
          {/* Controls */}
          <div className="rounded-2xl border border-[#f2c6d9] bg-white/80 p-5 shadow-sm">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_160px_auto] md:items-end">
              <label className="grid gap-1.5 text-sm font-semibold text-[#5c3d4e]">
                Search by name or #
                <input
                  type="search"
                  className={fieldClass}
                  value={search}
                  onChange={(e) => updateParams({ search: e.target.value })}
                  placeholder="Try Pikachu or 025"
                />
              </label>

              <label className="grid gap-1.5 text-sm font-semibold text-[#5c3d4e]">
                Type
                <select
                  className={fieldClass}
                  value={selectedType}
                  onChange={(e) => updateParams({ type: e.target.value })}
                >
                  <option value="">All 18 types</option>
                  {ALL_TYPES.map((type) => (
                    <option key={type} value={type} className="capitalize">
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm font-semibold text-[#5c3d4e]">
                Sort by
                <select
                  className={fieldClass}
                  value={sortBy}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                >
                  <option value="id">Pokédex #</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full border border-[#f2c6d9] bg-[#fff6fa] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => updateParams({ view: "grid" }, { resetPage: false })}
                    className={`cursor-pointer rounded-full px-3 py-1.5 transition ${
                      viewMode === "grid"
                        ? "bg-[#d86c9f] text-white"
                        : "text-[#7a5869] hover:text-[#d86c9f]"
                    }`}
                  >
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => updateParams({ view: "list" }, { resetPage: false })}
                    className={`cursor-pointer rounded-full px-3 py-1.5 transition ${
                      viewMode === "list"
                        ? "bg-[#d86c9f] text-white"
                        : "text-[#7a5869] hover:text-[#d86c9f]"
                    }`}
                  >
                    List
                  </button>
                </div>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="cursor-pointer rounded-full border border-[#f2c6d9] bg-white px-4 py-2 text-sm font-semibold text-[#d86c9f] transition hover:bg-[#fceaf2]"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Result count */}
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-[#4b2f3e]">
              Pokémon roster
              <span className="ml-2 text-xs font-medium text-[#8c6779]">
                ({dataSource === "live" ? "Live PokéAPI" : "Offline sample"})
              </span>
            </h2>
            <p role="status" className="text-sm font-medium text-[#7a5869]">
              {loading
                ? progress.total > 0
                  ? `Loading ${progress.completed} / ${progress.total}…`
                  : "Loading Pokémon…"
                : `${matchingPokemon.length} Pokémon found`}
            </p>
          </div>

          {/* Loading skeletons / Empty state / Cards */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-3xl border border-[#f2c6d9] bg-white/70 p-4"
                >
                  <div className="h-44 rounded-2xl bg-[#f5e3e0]" />
                  <div className="mt-4 h-5 w-1/2 rounded-full bg-[#f5e3e0]" />
                  <div className="mt-2 flex gap-2">
                    <div className="h-5 w-16 rounded-full bg-[#f5e3e0]" />
                    <div className="h-5 w-16 rounded-full bg-[#f5e3e0]" />
                  </div>
                </div>
              ))}
            </div>
          ) : matchingPokemon.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#f2c6d9] bg-white/70 p-8 text-center">
              <p className="font-semibold text-[#4b2f3e]">
                No Pokémon match your filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 cursor-pointer rounded-full bg-[#d86c9f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#c5598c]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div
              id="starter"
              className={
                viewMode === "list"
                  ? "flex flex-col gap-3"
                  : "grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3"
              }
            >
              {pageItems.map((pokemon) => (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  view={viewMode}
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

          {/* Pagination (only when more than 1 page) */}
          {!loading && totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-between gap-3 pt-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => updateParams({ page: safePage - 1 })}
                className="cursor-pointer rounded-full border border-[#f2c6d9] bg-white px-4 py-2 text-sm font-semibold text-[#d86c9f] transition hover:bg-[#fceaf2] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>

              <span className="text-sm font-medium text-[#7a5869]">
                Page <strong className="text-[#4b2f3e]">{safePage}</strong> of{" "}
                <strong className="text-[#4b2f3e]">{totalPages}</strong>
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => updateParams({ page: safePage + 1 })}
                className="cursor-pointer rounded-full border border-[#f2c6d9] bg-white px-4 py-2 text-sm font-semibold text-[#d86c9f] transition hover:bg-[#fceaf2] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>
            </nav>
          )}
        </section>

        <section className="rounded-3xl border border-[#f2c6d9] bg-white/70 p-4 sm:p-5">
          <Section title="Trainer note">
            <TrainerNote roster={roster} />
          </Section>
        </section>
      </div>
    </main>
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f5e3e0] text-[#5c3d4e]">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content").focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#fff6fa] focus:px-4 focus:py-2 focus:text-[#d86c9f]"
      >
        Skip to main content
      </a>
      <Header teamCount={members.length} />

      <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={children ?? rosterPage} />
          <Route
            path="/compare"
            element={
              <main className="mx-auto max-w-4xl p-8 text-center">
                <h1 className="text-3xl font-black text-[#4b2f3e]">Compare</h1>
                <p className="mt-2 text-[#7a5869]">Coming soon.</p>
              </main>
            }
          />
          <Route
            path="/quiz"
            element={
              <main className="mx-auto max-w-4xl p-8 text-center">
                <h1 className="text-3xl font-black text-[#4b2f3e]">Quiz</h1>
                <p className="mt-2 text-[#7a5869]">Coming soon.</p>
              </main>
            }
          />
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
      </div>

      <Footer />
    </div>
  );
}