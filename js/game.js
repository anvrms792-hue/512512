class GameEngine {
    constructor() {
        this.currentLocation = 'pallet-town';
        this.playerPokemons = [];
    }

    initGame() {
        this.loadPlayerData();
        this.updatePlayerPosition();
        
        if (window.location.pathname.includes('battle.html')) {
            this.initBattle();
        }
    }

    loadPlayerData() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        this.playerPokemons = gameData.player?.pokemons || [];
        this.currentLocation = gameData.player?.currentLocation || 'pallet-town';
        
        if (this.playerPokemons.length === 0) {
            this.createStarterPokemon();
        }
    }

    createStarterPokemon() {
        const userData = JSON.parse(localStorage.getItem('pokemonUser') || '{}');
        const starterId = userData.starter || 'pikachu';
        
        const starterPokemon = {
            id: starterId,
            level: 5,
            experience: 0,
            stats: this.calculateStats(starterId, 5),
            currentHp: this.calculateStats(starterId, 5).hp,
            movePP: {}
        };
        
        const pokemonData = getPokemonData(starterId);
        if (pokemonData?.moves) {
            pokemonData.moves.forEach(move => {
                starterPokemon.movePP[move.name] = move.pp;
            });
        }
        
        this.playerPokemons = [starterPokemon];
        this.savePlayerData();
    }

    calculateStats(pokemonId, level) {
        const base = getPokemonData(pokemonId)?.baseStats || {
            hp: 50, attack: 50, defense: 50, speed: 50, specialAttack: 50, specialDefense: 50
        };
        
        return {
            hp: Math.floor((2 * base.hp * level) / 100) + level + 10,
            attack: Math.floor((2 * base.attack * level) / 100) + 5,
            defense: Math.floor((2 * base.defense * level) / 100) + 5,
            speed: Math.floor((2 * base.speed * level) / 100) + 5,
            specialAttack: Math.floor((2 * base.specialAttack * level) / 100) + 5,
            specialDefense: Math.floor((2 * base.specialDefense * level) / 100) + 5
        };
    }

    savePlayerData() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        gameData.player = gameData.player || {};
        gameData.player.pokemons = this.playerPokemons;
        gameData.player.currentLocation = this.currentLocation;
        gameData.player.level = gameData.player.level || 1;
        gameData.player.experience = gameData.player.experience || 0;
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
    }

    updatePlayerPosition() {
        const playerAvatar = document.getElementById('player-avatar');
        if (!playerAvatar) return;
        
        const locationElement = document.querySelector(`[data-location="${this.currentLocation}"]`);
        if (locationElement) {
            const rect = locationElement.getBoundingClientRect();
            const mapRect = document.querySelector('.world-map')?.getBoundingClientRect();
            
            if (mapRect) {
                playerAvatar.style.left = (rect.left - mapRect.left + rect.width / 2 - 15) + 'px';
                playerAvatar.style.top = (rect.top - mapRect.top - 30) + 'px';
            }
        }
        
        const locationNameElement = document.getElementById('current-location');
        if (locationNameElement) {
            locationNameElement.textContent = this.getLocationName(this.currentLocation);
        }
    }

    getLocationName(locationId) {
        const names = {
            'pallet-town': 'Деревня Паллет',
            'viridian-forest': 'Лес Вердиант',
            'pewter-city': 'Город Пьютер',
            'cerulean-city': 'Город Сериулан'
        };
        return names[locationId] || locationId;
    }

    searchForPokemon() {
        const wildPokemonId = this.getRandomWildPokemon(this.currentLocation);
        const pokemonLevel = Math.floor(Math.random() * 5) + 3;
        
        const wildPokemon = {
            id: wildPokemonId,
            level: pokemonLevel,
            stats: this.calculateStats(wildPokemonId, pokemonLevel),
            currentHp: this.calculateStats(wildPokemonId, pokemonLevel).hp
        };
        
        game.showNotification(`Дикий ${getPokemonData(wildPokemonId)?.name || 'Покемон'} появился!`, 'success');
        
        localStorage.setItem('wildPokemon', JSON.stringify(wildPokemon));
        
        setTimeout(() => {
            window.location.href = 'battle.html';
        }, 2000);
    }

    getRandomWildPokemon(location) {
        const locationPokemons = {
            'pallet-town': [
                { id: 'pikachu', chance: 0.1 },
                { id: 'rattata', chance: 0.4 },
                { id: 'pidgey', chance: 0.5 }
            ],
            'viridian-forest': [
                { id: 'caterpie', chance: 0.5 },
                { id: 'pidgey', chance: 0.3 },
                { id: 'pikachu', chance: 0.2 }
            ]
        };
        
        const available = locationPokemons[location] || locationPokemons['pallet-town'];
        const rand = Math.random();
        let cumulative = 0;
        
        for (const pokemon of available) {
            cumulative += pokemon.chance;
            if (rand <= cumulative) {
                return pokemon.id;
            }
        }
        
        return available[0].id;
    }

    moveToLocation(direction) {
        const connections = {
            'pallet-town': { north: 'viridian-forest' },
            'viridian-forest': { north: 'pewter-city', south: 'pallet-town' },
            'pewter-city': { north: 'cerulean-city', south: 'viridian-forest' },
            'cerulean-city': { south: 'pewter-city' }
        };
        
        const newLocation = connections[this.currentLocation]?.[direction];
        if (newLocation) {
            this.currentLocation = newLocation;
            this.savePlayerData();
            this.updateLocationView();
            game.showNotification(`Вы переместились в ${this.getLocationName(newLocation)}`, 'success');
        } else {
            game.showNotification('Нельзя пойти в этом направлении', 'error');
        }
    }

    updateLocationView() {
        const locationNameElement = document.getElementById('location-name');
        if (locationNameElement) {
            locationNameElement.textContent = this.getLocationName(this.currentLocation);
        }
    }
}

// Initialize game engine
const gameEngine = new GameEngine();

// Global game functions
function enterLocation() {
    window.location.href = 'location.html';
}

function startPokemonSearch() {
    gameEngine.searchForPokemon();
}

function goToMap() {
    window.location.href = 'map.html';
}

function moveToLocation(direction) {
    gameEngine.moveToLocation(direction);
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (window.location.pathname.includes('map.html') || 
            window.location.pathname.includes('location.html') ||
            window.location.pathname.includes('battle.html')) {
            gameEngine.initGame();
        }
    });
} else {
    if (window.location.pathname.includes('map.html') || 
        window.location.pathname.includes('location.html') ||
        window.location.pathname.includes('battle.html')) {
        gameEngine.initGame();
    }
}