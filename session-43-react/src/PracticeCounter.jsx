import { useState } from "react";

export default function PracticeCounter() {
  const [count, setCount] = useState(0);

  function addOne() {
    setCount((previousCount) => previousCount + 1);
  }

  function minusOne() {
    setCount((previousCount) => previousCount - 1);
  }

  function resetCount() {
    setCount(0);
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <p className="w-full text-xs font-semibold text-slate-500">
        Level count: <span className="text-pink-600 font-bold">{count}</span>
      </p>

      <button type="button" onClick={minusOne} className="px-3 py-1 rounded-full text-xs font-semibold bg-pink-50 text-pink-600 border border-pink-200 hover:bg-pink-100 transition-colors">
        -1
      </button>

      <button type="button" onClick={resetCount} className="px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-stone-200 hover:bg-stone-200 transition-colors">
        Reset
      </button>

      <button type="button" onClick={addOne} className="px-3 py-1 rounded-full text-xs font-semibold bg-pink-400 text-white hover:bg-pink-500 shadow-sm transition-colors">
        +1
      </button>
    </div>
  );
}