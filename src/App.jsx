import { useState, useEffect, useMemo } from 'react';
import { useQuery, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import {
  getPokemonList,
  getPokemonDetails,
  getGenerations,
  getTypes,
  getPokemonByGeneration,
  getTypeDetails,
} from './api';
import PokemonCard from './components/PokemonCard';
import PokemonDetailModal from './components/PokemonDetailModal';

const POKEMON_PER_PAGE = 20;
const ALL_POKEMON_LIMIT = 2000;

function App() {
  const queryClient = useQueryClient();

  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGeneration, setSelectedGeneration] = useState('');
  const [selectedType, setSelectedType] = useState('');

  // Debounce della ricerca: evitiamo di rigenerare la lista (e la cache della
  // infinite query) ad ogni singolo tasto premuto.
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  // --- Dati globali immutabili: una sola fetch, poi sempre dalla cache ---
  const { data: generations = [] } = useQuery({
    queryKey: ['generations'],
    queryFn: getGenerations,
  });

  const { data: types = [] } = useQuery({
    queryKey: ['types'],
    queryFn: getTypes,
  });

  const {
    data: allPokemon = [],
    isLoading: isLoadingAll,
    isError: isErrorAll,
  } = useQuery({
    queryKey: ['allPokemon'],
    queryFn: () => getPokemonList(ALL_POKEMON_LIMIT, 0),
  });

  // --- Liste dei filtri: fetch SOLO quando il filtro è attivo (`enabled`) ---
  // `select` trasforma il dato in un Set di nomi senza alterare ciò che finisce
  // in cache, così la chiave ['type', name] resta condivisa con il modale.
  const { data: genPokemonNames } = useQuery({
    queryKey: ['generation', selectedGeneration],
    queryFn: () => getPokemonByGeneration(selectedGeneration),
    enabled: !!selectedGeneration,
    select: (list) => new Set(list.map((p) => p.name)),
  });

  const { data: typePokemonNames } = useQuery({
    queryKey: ['type', selectedType],
    queryFn: () => getTypeDetails(selectedType),
    enabled: !!selectedType,
    select: (data) => new Set(data.pokemon.map((p) => p.pokemon.name)),
  });

  // --- Lista filtrata: dato DERIVATO, nessuno stato e nessun effetto ---
  const filteredBasicInfo = useMemo(() => {
    let results = allPokemon;
    if (selectedGeneration && genPokemonNames) {
      results = results.filter((p) => genPokemonNames.has(p.name));
    }
    if (selectedType && typePokemonNames) {
      results = results.filter((p) => typePokemonNames.has(p.name));
    }
    if (debouncedSearch) {
      const term = debouncedSearch.toLowerCase();
      results = results.filter((p) => p.name.toLowerCase().includes(term));
    }
    return results;
  }, [allPokemon, selectedGeneration, genPokemonNames, selectedType, typePokemonNames, debouncedSearch]);

  // I filtri attivi devono avere i loro dati pronti prima di paginare,
  // altrimenti la prima pagina verrebbe calcolata sulla lista non filtrata.
  const filtersReady =
    (!selectedGeneration || !!genPokemonNames) &&
    (!selectedType || !!typePokemonNames);

  // --- Paginazione + dettagli: useInfiniteQuery ---
  // La chiave include i filtri: cambiandoli, la paginazione riparte da zero.
  const {
    data: pages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingPage,
    isError: isErrorPage,
  } = useInfiniteQuery({
    queryKey: ['pokemonPage', { search: debouncedSearch, gen: selectedGeneration, type: selectedType }],
    queryFn: async ({ pageParam }) => {
      const slice = filteredBasicInfo.slice(pageParam, pageParam + POKEMON_PER_PAGE);
      // Ogni dettaglio è messo in cache individualmente (key ['pokemon', url]):
      // viene riutilizzato tra pagine, filtri e riaperture senza rifetch.
      return Promise.all(
        slice.map((p) =>
          queryClient.fetchQuery({
            queryKey: ['pokemon', p.url],
            queryFn: () => getPokemonDetails(p.url),
          })
        )
      );
    },
    initialPageParam: 0,
    getNextPageParam: (_lastPage, allPages) => {
      const loaded = allPages.reduce((acc, page) => acc + page.length, 0);
      return loaded < filteredBasicInfo.length ? loaded : undefined;
    },
    enabled: !isLoadingAll && allPokemon.length > 0 && filtersReady,
  });

  const pokemonList = useMemo(() => pages?.pages.flat() ?? [], [pages]);

  const isFilterLoading =
    (!!selectedGeneration && !genPokemonNames) ||
    (!!selectedType && !typePokemonNames);
  const isInitialLoading =
    isLoadingAll || isFilterLoading || (isLoadingPage && pokemonList.length === 0);
  const isError = isErrorAll || isErrorPage;

  // --- Event Handlers ---
  const handleCardClick = (pokemon) => setSelectedPokemon(pokemon);
  const handleCloseModal = () => setSelectedPokemon(null);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setSelectedGeneration('');
    setSelectedType('');
  };

  const handleGenerationChange = (event) => {
    setSelectedGeneration(event.target.value);
    setSearchTerm('');
    setDebouncedSearch('');
  };

  const handleTypeChange = (event) => {
    setSelectedType(event.target.value);
    setSearchTerm('');
    setDebouncedSearch('');
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-red-600 p-4 shadow-md sticky top-0 z-10">
        <div className='flex gap-4 items-center justify-center '>
          <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Pokeball" className="w-10 h-10" />
          <h1 className="text-3xl font-bold text-center text-white" style={{ fontFamily: "'Press Start 2P', cursive" }}>
            Pokédex
          </h1>
        </div>
      </header>
      <main className="p-4">

        <div className="flex flex-col md:flex-row gap-4 mb-8 justify-center">
          <input
            type="text"
            placeholder="Search Pokemon..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="p-2 border rounded-md shadow-sm w-full md:w-1/3"
          />
          <select value={selectedGeneration} onChange={handleGenerationChange} className="p-2 border rounded-md shadow-sm w-full md:w-1/4">
            <option value="">All generations</option>
            {generations.map(gen => (
              <option key={gen.name} value={gen.name} className='uppercase'>{gen.name.charAt(0).toUpperCase() + gen.name.slice(1).replace('-', ' ')}</option>
            ))}
          </select>
          <select value={selectedType} onChange={handleTypeChange} className="p-2 border rounded-md shadow-sm w-full md:w-1/4">
            <option value="">All types</option>
            {types.map(type => (
              <option key={type.name} value={type.name}>{type.name.charAt(0).toUpperCase() + type.name.slice(1)}</option>
            ))}
          </select>
        </div>

        {isInitialLoading && <p className="text-center text-gray-700 text-2xl" style={{ fontFamily: "'Press Start 2P', cursive" }}>Loading...</p>}
        {isError && <p className="text-center text-red-500">Si è verificato un errore nel caricamento dei dati.</p>}

        {!isInitialLoading && !isError && pokemonList.length === 0 && (
          <p className="text-center text-gray-500 text-xl" style={{ fontFamily: "'Press Start 2P', cursive" }}>Nessun Pokémon trovato.</p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {pokemonList.map(pokemon => (
            <PokemonCard key={pokemon.id} pokemon={pokemon} onCardClick={handleCardClick}  />
          ))}
        </div>

        {hasNextPage && !isInitialLoading && (
          <div className="flex justify-center mt-8">
            <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full disabled:bg-gray-400">
              {isFetchingNextPage ? 'Loading...' : 'Load more'}
            </button>
          </div>
        )}
      </main>

      {selectedPokemon && (
        <PokemonDetailModal pokemon={selectedPokemon} onClose={handleCloseModal} />
      )}
    </div>
  );
}

export default App;
