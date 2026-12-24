import { useEffect, useState } from "react";

const NOTES_STORAGE_KEY = "pokedex-trainer-notes";

function createNoteId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadInitialNotes() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function TrainerNote({ roster = [] }) {
  const [pokemonId, setPokemonId] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  const [notes, setNotes] = useState(loadInitialNotes);
  const [filterPokemonId, setFilterPokemonId] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [showNotes, setShowNotes] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [notes]);

  const trimmedNoteLength = text.trim().length;

  const filteredNotes =
    filterPokemonId === "all"
      ? notes
      : notes.filter(
          (note) => String(note.pokemonId) === String(filterPokemonId)
        );

  function getPokemonName(id) {
    const match = roster.find((p) => String(p.id) === String(id));
    return match ? match.name : `Pokémon #${id}`;
  }

  function clearFieldError(field) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function resetDraft() {
    setPokemonId("");
    setTitle("");
    setText("");
    setEditingId(null);
    setConfirmDeleteId(null);
    setErrors({});
  }

  function validate() {
    const nextErrors = {};
    const trimmedPokemonId = String(pokemonId).trim();
    const trimmedTitle = title.trim();
    const trimmedText = text.trim();

    if (!trimmedPokemonId) {
      nextErrors.pokemonId = "Please choose a Pokémon.";
    }

    if (trimmedTitle.length < 3 || trimmedTitle.length > 30) {
      nextErrors.title = "Title must be between 3 - 30 characters.";
    } else if (trimmedPokemonId) {
      const normalizedTitle = trimmedTitle.toLowerCase();
      const isDuplicate = notes.some(
        (note) =>
          note.id !== editingId &&
          String(note.pokemonId) === trimmedPokemonId &&
          note.title.trim().toLowerCase() === normalizedTitle
      );
      if (isDuplicate) {
        nextErrors.title = "This Pokémon already has a note with that title.";
      }
    }

    if (trimmedText.length < 5 || trimmedText.length > 80) {
      nextErrors.text = "Note must be between 5 - 80 characters.";
    }

    return nextErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const trimmedTitle = title.trim();
    const trimmedText = text.trim();
    const parsedId = Number(pokemonId);
    const normalizedPokemonId = Number.isFinite(parsedId) ? parsedId : pokemonId;

    if (editingId !== null) {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId
            ? {
                ...note,
                pokemonId: normalizedPokemonId,
                title: trimmedTitle,
                text: trimmedText,
              }
            : note
        )
      );
      setStatusMessage(`Updated "${trimmedTitle}".`);
    } else {
      const newNote = {
        id: createNoteId(),
        pokemonId: normalizedPokemonId,
        title: trimmedTitle,
        text: trimmedText,
      };
      setNotes((prev) => [newNote, ...prev]);
      setStatusMessage(`Saved note "${trimmedTitle}".`);
    }

    setShowNotes(true);
    resetDraft();
  }

  function handleEdit(note) {
    setPokemonId(String(note.pokemonId));
    setTitle(note.title);
    setText(note.text);
    setEditingId(note.id);
    setConfirmDeleteId(null);
    setErrors({});
    setShowNotes(true);
    setStatusMessage("");
  }

  function handleDelete(id) {
    setNotes((prev) => prev.filter((note) => note.id !== id));
    if (confirmDeleteId === id) {
      setConfirmDeleteId(null);
    }
    if (editingId === id) {
      resetDraft();
    }
    setStatusMessage("Note deleted.");
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label
            htmlFor="note-pokemon"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Pokémon
          </label>
          <select
            id="note-pokemon"
            value={pokemonId}
            onChange={(e) => {
              setPokemonId(e.target.value);
              clearFieldError("pokemonId");
            }}
            aria-invalid={Boolean(errors.pokemonId)}
            aria-describedby={errors.pokemonId ? "note-pokemon-error" : undefined}
            className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm"
          >
            <option value="">Choose a Pokémon</option>
            {roster.map((p) => (
              <option key={p.id} value={p.id}>
                #{String(p.id).padStart(3, "0")} {p.name}
              </option>
            ))}
          </select>
          {errors.pokemonId && (
            <p
              id="note-pokemon-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-600"
            >
              {errors.pokemonId}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="note-title"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Title
          </label>
          <input
            id="note-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearFieldError("title");
            }}
            placeholder="e.g. Gym training plan"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "note-title-error" : undefined}
            className="w-full rounded-xl border border-slate-300 p-2.5 text-sm"
          />
          {errors.title && (
            <p
              id="note-title-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-600"
            >
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="note-text"
              className="block text-sm font-medium text-slate-700"
            >
              Note
            </label>
            <span
              className={`text-xs font-medium ${
                trimmedNoteLength > 80 ? "text-rose-600" : "text-slate-500"
              }`}
            >
              {trimmedNoteLength}/80 characters
            </span>
          </div>
          <textarea
            id="note-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              clearFieldError("text");
            }}
            placeholder="Write a trainer note..."
            rows={3}
            aria-invalid={Boolean(errors.text)}
            aria-describedby={errors.text ? "note-text-error" : undefined}
            className="w-full rounded-xl border border-slate-300 p-2.5 text-sm"
          />
          {errors.text && (
            <p
              id="note-text-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-600"
            >
              {errors.text}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-pink-600 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-pink-700"
          >
            {editingId !== null ? "Update note" : "Save note"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={resetDraft}
              className="cursor-pointer rounded-full bg-stone-100 px-4 py-1.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-200"
            >
              Cancel
            </button>
          )}
        </div>

        {statusMessage && (
          <p role="status" className="text-xs font-medium text-emerald-700">
            {statusMessage}
          </p>
        )}
      </form>

      {notes.length > 0 && (
        <div className="space-y-3 border-t border-pink-100 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <label
                htmlFor="filter-note-pokemon"
                className="text-sm font-semibold text-slate-700"
              >
                Filter notes
              </label>
              <select
                id="filter-note-pokemon"
                value={filterPokemonId}
                onChange={(e) => setFilterPokemonId(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700"
              >
                <option value="all">All Pokémon</option>
                {roster.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowNotes((prev) => !prev)}
              className="cursor-pointer text-xs font-semibold text-pink-600 hover:underline"
            >
              {showNotes ? "Hide notes" : "Show notes"}
            </button>
          </div>

          <p className="text-xs font-medium text-slate-500">
            Showing {filteredNotes.length} of {notes.length}{" "}
            {notes.length === 1 ? "note" : "notes"}
          </p>

          {showNotes &&
            (filteredNotes.length === 0 ? (
              <div className="space-y-2 rounded-xl border border-pink-100 bg-pink-50/50 p-4 text-center">
                <p className="text-sm text-slate-600">
                  No notes for {getPokemonName(filterPokemonId)} yet.
                </p>
                <button
                  type="button"
                  onClick={() => setFilterPokemonId("all")}
                  className="cursor-pointer rounded-full border border-pink-200 bg-white px-3.5 py-1 text-xs font-semibold text-pink-600 transition-colors hover:bg-pink-100"
                >
                  Show all notes
                </button>
              </div>
            ) : (
              <ul className="space-y-2">
                {filteredNotes.map((note) => {
                  const isConfirmingDelete = confirmDeleteId === note.id;

                  return (
                    <li
                      key={note.id}
                      className="space-y-1.5 rounded-xl border border-pink-100 bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-800">
                          {note.title}
                        </p>
                        <span className="rounded-full border border-pink-100 bg-pink-50 px-2 py-0.5 text-xs font-semibold text-pink-600">
                          {getPokemonName(note.pokemonId)}
                        </span>
                      </div>
                      <p className="break-words text-sm text-slate-700">
                        {note.text}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {isConfirmingDelete ? (
                          <>
                            <span className="text-xs font-medium text-rose-700">
                              Delete this note?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDelete(note.id)}
                              className="cursor-pointer rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                            >
                              Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-200"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEdit(note)}
                              className="cursor-pointer rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-200"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(note.id)}
                              className="cursor-pointer rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-200"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ))}
        </div>
      )}
    </div>
  );
}