import { NavLink } from "react-router";
import ThemeToggle from "./ThemeToggle.jsx";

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
        Field guide
      </NavLink>
      <NavLink to="/team" className={linkClass}>
        {({ isActive }) => (
          <>
            <span>Team builder</span>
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
  return (
    <header className="sticky top-0 z-40 w-full bg-[#f5e3e0]/95 backdrop-blur-sm">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 md:px-10">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-pink-400 bg-white shadow-xs"
          >
            <span className="absolute inset-x-0 top-0 h-1/2 border-b-2 border-pink-400 bg-rose-300" />
            <span className="relative z-10 h-3 w-3 rounded-full border-2 border-pink-400 bg-white" />
          </span>

          <div>
            <p className="text-2xl font-extrabold tracking-tight text-slate-800 md:text-3xl">
              My <span className="text-pink-500">Pokédex</span>
            </p>
            <p className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
              Trainer Team Planner
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PrimaryNav teamCount={teamCount} />
          <ThemeToggle />
        </div>
      </div>
      <hr className="border-0 border-t-2 border-[#f2c6d9]" />
    </header>
  );
}