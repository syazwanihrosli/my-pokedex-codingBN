const typeStyles = {
  Bug: "border-lime-200 bg-lime-100 text-lime-900",
  Electric: "border-amber-200 bg-amber-100 text-amber-950",
  Fire: "border-orange-200 bg-orange-100 text-orange-900",
  Flying: "border-indigo-200 bg-indigo-50 text-indigo-900",
  Grass: "border-emerald-200 bg-emerald-100 text-emerald-900",
  Normal: "border-stone-200 bg-stone-100 text-stone-800",
  Water: "border-sky-200 bg-sky-100 text-sky-900",
};

const fallbackStyle = "border-stone-200 bg-stone-100 text-stone-800";

export default function TypeBadges({ type = "" }) {
  const types = String(type)
    .split(" / ")
    .map((name) => name.trim())
    .filter(Boolean);

  if (types.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {types.map((name, index) => (
        <span
          key={`${name}-${index}`}
          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            typeStyles[name] ?? fallbackStyle
          }`}
        >
          {name}
        </span>
      ))}
    </div>
  );
}