export function filterRoster(roster, query, type) {
  const text = query.trim().toLowerCase();
  return roster.filter(pokemon => {
    const nameMatches = pokemon.name.toLowerCase().includes(text);
    const typeMatches = type === "All" || pokemon.type === type;
    return nameMatches && typeMatches;
  });
}
