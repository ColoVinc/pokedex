# Pokédex Dashboard

Una web app **Pokédex** costruita con **React + Vite** che consuma la [PokeAPI](https://pokeapi.co/) per esplorare, cercare e filtrare i Pokémon. Ogni Pokémon mostra sprite, tipi, statistiche, altezza, peso e le debolezze calcolate dinamicamente in base ai suoi tipi.

## ✨ Funzionalità

- **Griglia di Pokémon** con sprite (official artwork), numero del Pokédex, nome e tipi colorati.
- **Ricerca per nome** in tempo reale.
- **Filtro per generazione** (Gen I, II, …).
- **Filtro per tipo** (fire, water, grass, …).
- **Paginazione "Load more"**: i Pokémon vengono caricati a blocchi di 20.
- **Modale di dettaglio** con:
  - sprite animato (con fallback all'official artwork),
  - statistiche base con barre di avanzamento,
  - altezza e peso,
  - **debolezze** calcolate combinando le relazioni di danno di tutti i tipi del Pokémon.
- **UI responsive** con stile retro (font *Press Start 2P*) e palette in stile Pokédex.
- **Caching intelligente** con TanStack Query: i dati già richiesti non vengono rifetchati (navigazione tra filtri e riapertura del modale istantanee).

## 🛠️ Stack tecnologico

- [React 19](https://react.dev/)
- [Vite 7](https://vite.dev/) – dev server e build
- [Tailwind CSS 3](https://tailwindcss.com/) – styling (con PostCSS + Autoprefixer)
- [TanStack Query 5](https://tanstack.com/query) – data fetching, caching e paginazione
- [Axios](https://axios-http.com/) – chiamate HTTP
- [PokeAPI](https://pokeapi.co/) – fonte dati (pubblica, nessuna API key)
- [ESLint 9](https://eslint.org/) – linting

## 📁 Struttura del progetto

```
pokedex/
├── index.html                 # Entry HTML, font e favicon
├── src/
│   ├── main.jsx               # Bootstrap dell'app React
│   ├── App.jsx                # Componente principale: stato, filtri, paginazione
│   ├── api.js                 # Wrapper Axios sugli endpoint della PokeAPI
│   ├── index.css              # Direttive Tailwind
│   └── components/
│       ├── PokemonCard.jsx        # Card in griglia
│       └── PokemonDetailModal.jsx # Modale di dettaglio
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── eslint.config.js
```

## 🚀 Avvio in locale

Requisiti: [Node.js](https://nodejs.org/) (versione 18+ consigliata) e npm.

```bash
# 1. Clona il repository
git clone https://github.com/ColoVinc/pokedex.git
cd pokedex

# 2. Installa le dipendenze
npm install

# 3. Avvia il dev server
npm run dev
```

L'app sarà disponibile su `http://localhost:5173` (porta di default di Vite).

## 📜 Script disponibili

| Comando            | Descrizione                                      |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Avvia il dev server con hot reload (HMR)         |
| `npm run build`    | Crea la build di produzione nella cartella `dist`|
| `npm run preview`  | Serve in locale la build di produzione           |
| `npm run lint`     | Esegue ESLint su tutto il progetto               |

## 🌐 Sorgente dati

Tutti i dati provengono dalla **PokeAPI** (`https://pokeapi.co/api/v2`). Gli endpoint utilizzati:

- `/pokemon` – lista dei Pokémon
- `/pokemon/{id}` – dettagli di un Pokémon
- `/generation` – lista delle generazioni
- `/type` – lista dei tipi e relazioni di danno

Nessuna autenticazione o variabile d'ambiente è richiesta.

## ☁️ Deploy

Il progetto è una SPA statica e può essere deployato su qualunque host per siti statici (Netlify, Vercel, GitHub Pages, ecc.).

Impostazioni di build:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

## 📄 Licenza

Distribuito con licenza MIT. Vedi il file [LICENSE](./LICENSE) per i dettagli.
