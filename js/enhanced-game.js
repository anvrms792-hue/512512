class EnhancedGame extends GameEngine {
    constructor() {
        super();
        this.weather = 'clear';
        this.timeOfDay = 'day';
        this.season = 'spring';
        this.weatherModifier = {};
        this.fishingSpots = {};
        this.dayCare = {
            pokemon1: null,
            pokemon2: null,
            startTime: null,
            egg: null
        };
        this.recipes = {};
        
        this.initEnhancedFeatures();
    }

    initEnhancedFeatures() {
        this.updateTimeAndWeather();
        this.initCraftingSystem();
        this.initFishingSystem();
        this.initBreedingSystem();
        this.startWeatherCycle();
    }

    updateTimeAndWeather() {
        // Динамическая смена времени и погоды
        const hours = new Date().getHours();
        this.timeOfDay = hours >= 6 && hours < 18 ? 'day' : 'night';
        
        const weatherTypes = ['clear', 'rain', 'storm', 'snow', 'fog'];
        this.weather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        
        this.applyWeatherEffects();
        this.updateWeatherDisplay();
    }

    applyWeatherEffects() {
        const weatherModifiers = {
            rain: { water: 1.5, electric: 1.2, fire: 0.7, grass: 1.1 },
            storm: { electric: 2.0, flying: 0.5, water: 1.3 },
            snow: { ice: 2.0, fire: 0.5, water: 0.8 },
            fog: { ghost: 1.5, psychic: 1.2, dark: 1.1 },
            clear: { normal: 1.1, flying: 1.1 }
        };
        
        this.weatherModifier = weatherModifiers[this.weather] || {};
    }

    updateWeatherDisplay() {
        const weatherElement = document.getElementById('weather-display');
        const timeElement = document.getElementById('time-display');
        
        if (weatherElement) {
            const weatherIcons = {
                clear: '☀️',
                rain: '🌧️',
                storm: '⛈️',
                snow: '❄️',
                fog: '🌫️'
            };
            
            weatherElement.innerHTML = `
                <div class="weather-info">
                    <span class="weather-icon">${weatherIcons[this.weather]}</span>
                    <span class="weather-text">${this.getWeatherName(this.weather)}</span>
                </div>
            `;
        }
        
        if (timeElement) {
            const timeIcons = {
                day: '🌞',
                night: '🌙'
            };
            
            timeElement.innerHTML = `
                <div class="time-info">
                    <span class="time-icon">${timeIcons[this.timeOfDay]}</span>
                    <span class="time-text">${this.timeOfDay === 'day' ? 'День' : 'Ночь'}</span>
                </div>
            `;
        }
    }

    getWeatherName(weather) {
        const names = {
            clear: 'Ясно',
            rain: 'Дождь',
            storm: 'Гроза',
            snow: 'Снег',
            fog: 'Туман'
        };
        return names[weather] || weather;
    }

    startWeatherCycle() {
        // Меняем погоду каждые 5 минут
        setInterval(() => {
            this.updateTimeAndWeather();
        }, 5 * 60 * 1000);
    }

    initCraftingSystem() {
        this.recipes = {
            'great-ball': { 
                ingredients: { 'normal': 3, 'iron': 1 },
                result: { category: 'pokeballs', item: 'great', quantity: 1 }
            },
            'potion': {
                ingredients: { 'berry': 2, 'herb': 1 },
                result: { category: 'healing', item: 'potion', quantity: 1 }
            },
            'rare-candy': {
                ingredients: { 'rare-berry': 1, 'honey': 3, 'pearl': 1 },
                result: { category: 'special', item: 'rare-candy', quantity: 1 }
            }
        };
    }

    craftItem(recipeId) {
        const recipe = this.recipes[recipeId];
        if (!recipe) return false;

        // Проверка ингредиентов
        for (const [ingredient, quantity] of Object.entries(recipe.ingredients)) {
            if (!gameInventory.hasCraftingMaterial(ingredient, quantity)) {
                game.showNotification(`Не хватает материалов для крафта!`, 'error');
                return false;
            }
        }

        // Создание предмета
        for (const [ingredient, quantity] of Object.entries(recipe.ingredients)) {
            gameInventory.useCraftingMaterial(ingredient, quantity);
        }
        
        gameInventory.addItem(
            recipe.result.category, 
            recipe.result.item, 
            recipe.result.quantity
        );
        
        game.showNotification(`Предмет создан успешно!`, 'success');
        return true;
    }

    initFishingSystem() {
        this.fishingSpots = {
            'pallet-town': { 
                common: ['magikarp', 'goldeen'], 
                rare: ['gyarados', 'seaking'],
                superRare: ['dratini']
            },
            'cerulean-city': { 
                common: ['psyduck', 'poliwag'], 
                rare: ['poliwhirl', 'slowpoke'] 
            },
            'fuchsia-city': { 
                common: ['krabby', 'horsea'], 
                rare: ['kingler', 'seadra'] 
            }
        };
    }

    startFishing(location) {
        const spot = this.fishingSpots[location];
        if (!spot) {
            game.showNotification('Здесь нельзя рыбачить!', 'error');
            return null;
        }

        const catchRoll = Math.random();
        let availablePokemons;
        
        if (catchRoll < 0.01) { // 1% шанс супер-редкого
            availablePokemons = spot.superRare || spot.rare;
        } else if (catchRoll < 0.1) { // 9% шанс редкого
            availablePokemons = spot.rare;
        } else { // 90% шанс обычного
            availablePokemons = spot.common;
        }
        
        if (!availablePokemons || availablePokemons.length === 0) {
            availablePokemons = ['magikarp']; // Запасной вариант
        }
        
        const pokemonId = availablePokemons[Math.floor(Math.random() * availablePokemons.length)];
        const level = 5 + Math.floor(Math.random() * 15);
        
        game.showNotification(`Поклевка! Это... ${getPokemonData(pokemonId)?.name || 'покемон'}!`, 'success');
        
        return this.createWildPokemon(pokemonId, level);
    }

    createWildPokemon(pokemonId, level) {
        const wildPokemon = {
            id: pokemonId,
            level: level,
            stats: this.calculateStats(pokemonId, level),
            currentHp: this.calculateStats(pokemonId, level).hp
        };
        
        return wildPokemon;
    }

    initBreedingSystem() {
        this.dayCare = {
            pokemon1: null,
            pokemon2: null,
            startTime: null,
            egg: null,
            steps: 0
        };
        
        this.loadDayCareData();
    }

    leaveAtDayCare(pokemonIndex, slot) {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const pokemon = gameData.player?.pokemons?.[pokemonIndex];
        
        if (!pokemon) {
            game.showNotification('Покемон не найден!', 'error');
            return false;
        }
        
        if (this.dayCare[`pokemon${slot}`]) {
            game.showNotification('Этот слот уже занят!', 'error');
            return false;
        }

        this.dayCare[`pokemon${slot}`] = pokemon;
        this.dayCare.startTime = Date.now();
        
        // Удаляем покемона из команды
        gameData.player.pokemons.splice(pokemonIndex, 1);
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        
        this.saveDayCareData();
        game.showNotification(`${getPokemonData(pokemon.id)?.name} оставлен в детском саду!`, 'success');
        
        // Проверяем возможность появления яйца
        this.checkForEgg();
        
        return true;
    }

    takeFromDayCare(slot) {
        const pokemon = this.dayCare[`pokemon${slot}`];
        if (!pokemon) {
            game.showNotification('В этом слоте нет покемона!', 'error');
            return false;
        }

        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (!gameData.player.pokemons) gameData.player.pokemons = [];
        
        // Добавляем покемона обратно в команду
        gameData.player.pokemons.push(pokemon);
        this.dayCare[`pokemon${slot}`] = null;
        
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        this.saveDayCareData();
        
        game.showNotification(`${getPokemonData(pokemon.id)?.name} забран из детского сада!`, 'success');
        return true;
    }

    checkForEgg() {
        if (this.dayCare.pokemon1 && this.dayCare.pokemon2) {
            const eggGroups1 = this.getEggGroups(this.dayCare.pokemon1.id);
            const eggGroups2 = this.getEggGroups(this.dayCare.pokemon2.id);
            
            // Проверяем совместимость
            const compatible = eggGroups1.some(group => eggGroups2.includes(group));
            
            if (compatible) {
                const timeTogether = Date.now() - this.dayCare.startTime;
                const eggChance = Math.min(timeTogether / (60 * 60 * 1000), 0.8); // Макс 80% шанс
                
                if (Math.random() < eggChance && !this.dayCare.egg) {
                    this.dayCare.egg = this.generateEgg();
                    this.saveDayCareData();
                    game.showNotification('Появилось яйцо покемона!', 'success');
                    return true;
                }
            }
        }
        return false;
    }

    getEggGroups(pokemonId) {
        const eggGroups = {
            'pikachu': ['field', 'fairy'],
            'eevee': ['field'],
            'magikarp': ['water2', 'dragon'],
            'charmander': ['monster', 'dragon'],
            'squirtle': ['monster', 'water1'],
            'bulbasaur': ['monster', 'grass']
        };
        
        return eggGroups[pokemonId] || ['field'];
    }

    generateEgg() {
        // Определяем яйцо на основе родителей
        const parent1 = this.dayCare.pokemon1.id;
        const parent2 = this.dayCare.pokemon2.id;
        
        // Простая логика - 50/50 шанс получить покемона одного из родителей
        const eggPokemonId = Math.random() < 0.5 ? parent1 : parent2;
        
        return {
            pokemonId: eggPokemonId,
            stepsToHatch: 1000 + Math.floor(Math.random() * 4000),
            currentSteps: 0,
            hatched: false
        };
    }

    addStepsToEgg(steps) {
        if (this.dayCare.egg && !this.dayCare.egg.hatched) {
            this.dayCare.egg.currentSteps += steps;
            
            if (this.dayCare.egg.currentSteps >= this.dayCare.egg.stepsToHatch) {
                this.hatchEgg();
            } else {
                this.saveDayCareData();
            }
        }
    }

    hatchEgg() {
        if (!this.dayCare.egg) return;
        
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (!gameData.player.pokemons) gameData.player.pokemons = [];
        
        const newPokemon = {
            id: this.dayCare.egg.pokemonId,
            level: 1,
            experience: 0,
            stats: this.calculateStats(this.dayCare.egg.pokemonId, 1),
            currentHp: this.calculateStats(this.dayCare.egg.pokemonId, 1).hp,
            movePP: {}
        };
        
        // Инициализация PP
        const pokemonData = getPokemonData(this.dayCare.egg.pokemonId);
        pokemonData.moves.forEach(move => {
            newPokemon.movePP[move.name] = move.pp;
        });
        
        gameData.player.pokemons.push(newPokemon);
        this.dayCare.egg.hatched = true;
        this.dayCare.egg = null;
        
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        this.saveDayCareData();
        
        game.showNotification(`Яйцо покемона вылупилось! Это ${pokemonData.name}!`, 'success');
        
        if (typeof profileManager !== 'undefined') {
            profileManager.loadTeam();
        }
    }

    saveDayCareData() {
        localStorage.setItem('pokemonDayCare', JSON.stringify(this.dayCare));
    }

    loadDayCareData() {
        const savedData = localStorage.getItem('pokemonDayCare');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.dayCare = { ...this.dayCare, ...data };
        }
    }

    // Новые методы для расширенной карты
    getLocationNPCs(location) {
        return npcSystem.getNPCs(location);
    }

    showNPCInteraction(npc, location) {
        const interaction = npcSystem.interact(npc.id, location);
        
        if (interaction.type !== 'error') {
            this.displayNPCInteraction(interaction);
        }
    }

    displayNPCInteraction(interaction) {
        const npc = interaction.npc;
        
        let interactionHTML = `
            <div class="npc-interaction" id="npc-interaction">
                <div class="npc-header">
                    <span class="npc-sprite">${npc.sprite}</span>
                    <h3>${npc.name}</h3>
                </div>
                <div class="npc-dialogue">
                    ${interaction.dialogue}
                </div>
                <div class="npc-options">
        `;
        
        interaction.options.forEach(option => {
            interactionHTML += `
                <button class="btn btn-secondary" onclick="${option.action.toString().replace('function', '').replace('()', '')}">
                    ${option.text}
                </button>
            `;
        });
        
        interactionHTML += `
                </div>
            </div>
        `;
        
        // Удаляем старый диалог если есть
        const oldInteraction = document.getElementById('npc-interaction');
        if (oldInteraction) {
            oldInteraction.remove();
        }
        
        document.body.insertAdjacentHTML('beforeend', interactionHTML);
    }

    // Система достижений
    checkAchievements() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const achievements = JSON.parse(localStorage.getItem('pokemonAchievements') || '{}');
        
        const playerPokemons = gameData.player?.pokemons || [];
        const uniquePokemons = new Set(playerPokemons.map(p => p.id)).size;
        
        // Проверяем достижения
        if (uniquePokemons >= 10 && !achievements.pokemonCollector) {
            achievements.pokemonCollector = true;
            game.showNotification('Достижение: Коллекционер (10 разных покемонов)', 'success');
        }
        
        if (gameData.player?.level >= 20 && !achievements.expertTrainer) {
            achievements.expertTrainer = true;
            game.showNotification('Достижение: Эксперт-Тренер (20 уровень)', 'success');
        }
        
        if (gameData.player?.badges?.length >= 3 && !achievements.gymChallenger) {
            achievements.gymChallenger = true;
            game.showNotification('Достижение: Претендент на Лигу (3 значка)', 'success');
        }
        
        localStorage.setItem('pokemonAchievements', JSON.stringify(achievements));
    }
}

// Заменяем глобальную игровую систему
const gameEngine = new EnhancedGame();