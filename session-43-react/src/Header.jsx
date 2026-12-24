import { NavLink, useLocation, useNavigate } from "react-router";

const linkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-bold transition-all ${
    isActive
      ? "border-pink-400 bg-pink-500 text-white shadow-[0_2px_0_#f472b6]"
      : "border-pink-200 bg-white/90 text-slate-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
  }`;

export function PrimaryNav({ teamCount = 0 }) {
  return (
    <nav aria-label="Primary" className="flex flex-wrap items-center gap-2.5">
      <NavLink to="/" end className={linkClass}>
        Roster
      </NavLink>
      <NavLink to="/team" className={linkClass}>
        {({ isActive }) => (
          <>
            <span>Team</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                isActive
                  ? "bg-white/25 text-white"
                  : "bg-pink-100 text-pink-700"
              }`}
            >
              {teamCount}
            </span>
          </>
        )}
      </NavLink>
    </nav>
  );
}

// Scroll behavior for the page itself
export default function Header({ teamCount = 0 }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleBrowseClick() {
    if (pathname === "/") {
      document.getElementById("starter")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    navigate("/");
    window.requestAnimationFrame(() => {
      document.getElementById("starter")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  return (
    <header>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-10">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-pink-400 bg-white shadow-xs"
          >
            <span className="absolute inset-x-0 top-0 h-1/2 border-b-2 border-pink-400 bg-rose-300" />
            <span className="relative z-10 h-3 w-3 rounded-full border-2 border-pink-400 bg-white" />
          </span>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 md:text-3xl">
              My <span className="text-pink-500">Pokédex</span>
            </h1>
            <p className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
              Trainer Team Planner
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PrimaryNav teamCount={teamCount} />
          <button
            type="button"
            onClick={handleBrowseClick}
            className="cursor-pointer rounded-full border-2 border-amber-300 bg-amber-200 px-5 py-2 text-sm font-bold text-slate-800 shadow-[0_2px_0_#fcd34d] transition-all hover:translate-y-0.5 hover:bg-amber-300 hover:shadow-none"
          >
            Browse Pokémon
          </button>
        </div>
      </div>
    </header>
  );
}