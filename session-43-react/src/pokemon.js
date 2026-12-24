export const roster = [
  { id: 1, name: "Bulbasaur", type: "Grass", description: "A Grass-type starter Pokémon, evolve into Ivysaur.", },
  { id: 2, name: "Ivysaur", type: "Grass", description: "A Grass-type evolve into Venausaur.", },
  { id: 3, name: "Venusaur", type: "Grass", description: "A Grass-type final evolution of Bulbasaur.", },
  { id: 4, name: "Charmander", type: "Fire", description: "A Fire-type starter Pokémon.", },
  { id: 5, name: "Charmeleon", type: "Fire", description: "A Fire-type evolve into Charizard.", },
  { id: 6, name: "Charizard", type: "Fire", description: "A Fire-type final evolution of Charmander.", },  
  { id: 7, name: "Squirtle", type: "Water", description: "A Water-type starter Pokémon.", },
  { id: 8, name: "Wartortle", type: "Water", description: "A Water-type evolve into Blastoise.", },
  { id: 9, name: "Blastoise", type: "Water", description: "A Water-type final evolution of Squirtle.", },  
  { id: 25, name: "Pikachu", type: "Electric", description: "An Electric-type Pokémon that stores electricity in its cheeks.", },
  { id: 16, name: "Pidgey", type: "Normal / Flying", description: "A small bird Pokémon that kicks up sand with its wings.", },
  { id: 10, name: "Caterpie", type: "Bug", description: "A Bug-type Pokémon that feeds on leaves.", },
  { id: 133, name: "Eevee", type: "Normal", description: "A Normal-type Pokémon that can evolve into several different forms.", },
];

export function artworkUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export default roster;
