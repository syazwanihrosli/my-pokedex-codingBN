# My Pokédex

A simple React app for browsing Pokémon, checking their stats, and building a team of up to six.

## What It Does

- **Field Guide (`/`)**: Browse Pokémon from the PokéAPI or switch to a 25-Pokémon offline sample. You can search by name or number, filter by type, sort, switch between grid and list views, and flip through pages.
- **Pokémon Details (`/pokemon/:id`)**: Open any Pokémon by link to see its artwork, types, description, height, weight, abilities, habitat, base stats, and training facts. Details are saved in your browser so you can still view them offline.
- **Trainer Notes (`/TrainerNote`)**: Write, edit, delete, and filter short notes for any Pokémon (titles 3–30 characters and unique per Pokémon; notes 5–80 characters).
- **Team Builder (`/team`)**: Pick up to 6 different Pokémon for your team. Your team is saved in your browser so it stays after you refresh the page.
  - Empty slots link back to the Field Guide so you can add more Pokémon.
  - Asks before clearing your team.

## Built With

- React & React Router
- Tailwind CSS
- PokéAPI (`https://pokeapi.co/api/v2`)
- Browser `localStorage`

## How to Run

1. Install packages:
   ```bash
   npm install
   npm run dev
