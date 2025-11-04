// Initialize the app
function initializeApp() {
  populateTypeFilter();
  populateGenerationFilter();
  populateSelectors();
  document.getElementById('loading').classList.add('hidden');
  document.getElementById('comparison').classList.remove('hidden');
  console.log('App initialized with', POKEMON_DATA.length, 'Pokémon');
}

// Populate type filter
function populateTypeFilter() {
  const typeFilter = document.getElementById('typeFilter');
  const types = Object.keys(typeColors);

  types.forEach(type => {
    const option = new Option(type.charAt(0).toUpperCase() + type.slice(1), type);
    typeFilter.add(option);
  });

  typeFilter.addEventListener('change', updateFilters);
}

// Populate generation filter
function populateGenerationFilter() {
  const generationFilter = document.getElementById('generationFilter');
  const generations = [...new Set(POKEMON_DATA.map(p => p.generation))].sort();

  generations.forEach(gen => {
    const option = new Option(`Generation ${gen}`, gen);
    generationFilter.add(option);
  });

  generationFilter.addEventListener('change', updateFilters);
}

// Populate dropdown selectors
function populateSelectors() {
  const select1 = document.getElementById('pokemon1');
  const select2 = document.getElementById('pokemon2');

  // Clear existing options except first
  while (select1.options.length > 1) select1.remove(1);
  while (select2.options.length > 1) select2.remove(1);

  filteredPokemon.forEach(pokemon => {
    const option1 = new Option(pokemon.name, pokemon.id);
    const option2 = new Option(pokemon.name, pokemon.id);
    select1.add(option1);
    select2.add(option2);
  });

  select1.addEventListener('change', updateComparison);
  select2.addEventListener('change', updateComparison);
}

// Update filters
function updateFilters() {
  const typeFilter = document.getElementById('typeFilter').value;
  const generationFilter = document.getElementById('generationFilter').value;

  filteredPokemon = POKEMON_DATA.filter(pokemon => {
    const typeMatch = !typeFilter || pokemon.types.includes(typeFilter);
    const generationMatch = !generationFilter || pokemon.generation == generationFilter;
    return typeMatch && generationMatch;
  });

  populateSelectors();
  console.log('Filtered to', filteredPokemon.length, 'Pokémon');
}

// Calculate type effectiveness
function calculateEffectiveness(attackerTypes, defenderTypes) {
  let effectiveness = 1;
  defenderTypes.forEach(defenderType => {
    attackerTypes.forEach(attackerType => {
      effectiveness *= typeEffectiveness[attackerType]?.[defenderType] || 1;
    });
  });
  return effectiveness;
}

// Update comparison when Pokémon are selected
function updateComparison() {
  const pokemon1Id = document.getElementById('pokemon1').value;
  const pokemon2Id = document.getElementById('pokemon2').value;

  if (pokemon1Id && pokemon2Id) {
    const pokemon1 = POKEMON_DATA.find(p => p.id == pokemon1Id);
    const pokemon2 = POKEMON_DATA.find(p => p.id == pokemon2Id);

    if (pokemon1 && pokemon2) {
      displayPokemonCards(pokemon1, pokemon2);
      analyzeBattle(pokemon1, pokemon2);
    }
  }
}

// Display Pokémon cards
function displayPokemonCards(pokemon1, pokemon2) {
  const card1 = document.getElementById('pokemon1Card');
  const card2 = document.getElementById('pokemon2Card');

  card1.innerHTML = createCardHTML(pokemon1);
  card2.innerHTML = createCardHTML(pokemon2);
}

// Create card HTML
function createCardHTML(pokemon) {
  const typeBadges = pokemon.types.map(type =>
    `<span class="type-badge" style="background: ${typeColors[type]}">${type}</span>`
  ).join('');

  return `
    <h2>${pokemon.name}</h2>
    <div>${typeBadges}</div>
    <div style="margin-top: 10px; text-align: left;">
      <strong>Stats:</strong><br>
      HP: ${pokemon.stats.hp}<br>
      Attack: ${pokemon.stats.attack}<br>
      Defense: ${pokemon.stats.defense}<br>
      Sp. Atk: ${pokemon.stats.special_attack}<br>
      Sp. Def: ${pokemon.stats.special_defense}<br>
      Speed: ${pokemon.stats.speed}<br>
      <small>Generation: ${pokemon.generation}</small>
    </div>
  `;
}

// Analyze battle
function analyzeBattle(pokemon1, pokemon2) {
  const effectiveness1 = calculateEffectiveness(pokemon1.types, pokemon2.types);
  const effectiveness2 = calculateEffectiveness(pokemon2.types, pokemon1.types);

  const power1 = pokemon1.stats.attack * effectiveness1;
  const power2 = pokemon2.stats.attack * effectiveness2;

  let winner = '';
  if (power1 > power2) {
    winner = `${pokemon1.name} wins!`;
    document.getElementById('pokemon1Card').classList.add('winner');
    document.getElementById('pokemon2Card').classList.remove('winner');
  } else if (power2 > power1) {
    winner = `${pokemon2.name} wins!`;
    document.getElementById('pokemon2Card').classList.add('winner');
    document.getElementById('pokemon1Card').classList.remove('winner');
  } else {
    winner = "It's a tie!";
    document.getElementById('pokemon1Card').classList.remove('winner');
    document.getElementById('pokemon2Card').classList.remove('winner');
  }

  document.getElementById('winner').innerHTML = `<h3 style="color: #4CAF50;">${winner}</h3>`;

  document.getElementById('effectiveness1').innerHTML = `
    <strong>${pokemon1.name} → ${pokemon2.name}</strong><br>
    Type Effectiveness: ${effectiveness1.toFixed(2)}x<br>
    Attack Power: ${power1.toFixed(0)}
  `;

  document.getElementById('effectiveness2').innerHTML = `
    <strong>${pokemon2.name} → ${pokemon1.name}</strong><br>
    Type Effectiveness: ${effectiveness2.toFixed(2)}x<br>
    Attack Power: ${power2.toFixed(0)}
  `;
}

// Start the app
initializeApp();
