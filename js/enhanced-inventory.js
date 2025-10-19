class EnhancedInventory {
    constructor() {
        this.items = {
            pokeballs: {
                normal: 10, great: 3, ultra: 1,
                master: 0, safari: 0, premier: 0
            },
            healing: {
                potion: 5, superPotion: 2, hyperPotion: 0,
                maxPotion: 0, fullRestore: 0, revive: 2, maxRevive: 0
            },
            status: {
                antidote: 3, paralyzeHeal: 3, awaken: 3,
                iceHeal: 2, burnHeal: 2, fullHeal: 1
            },
            evolution: {
                thunderStone: 0, fireStone: 0, waterStone: 0,
                leafStone: 0, moonStone: 0, sunStone: 0,
                kingsRock: 0, metalCoat: 0, dragonScale: 0
            },
            battle: {
                xAttack: 1, xDefense: 1, xSpeed: 1,
                xSpecial: 1, direHit: 1, guardSpec: 1
            },
            berries: {
                oran: 3, sitrus: 1, lum: 0,
                pecha: 2, cheri: 2, rawst: 2
            },
            key: {
                bikeVoucher: 1, itemfinder: 0, expShare: 0,
                amuletCoin: 0, luckyEgg: 0
            },
            crafting: {
                iron: 2, herb: 5, berry: 8,
                honey: 3, pearl: 1, 'rare-berry': 0
            }
        };
        this.load();
    }

    addItem(category, item, quantity = 1) {
        if (this.items[category] && this.items[category][item] !== undefined) {
            this.items[category][item] += quantity;
            this.save();
            this.updateDisplay();
            return true;
        }
        return false;
    }

    useItem(category, item, quantity = 1) {
        if (this.items[category] && this.items[category][item] >= quantity) {
            this.items[category][item] -= quantity;
            this.save();
            this.updateDisplay();
            return true;
        }
        return false;
    }

    getItemCount(category, item) {
        return this.items[category]?.[item] || 0;
    }

    hasItem(category, item, quantity = 1) {
        return this.getItemCount(category, item) >= quantity;
    }

    hasCraftingMaterial(material, quantity = 1) {
        return this.getItemCount('crafting', material) >= quantity;
    }

    useCraftingMaterial(material, quantity = 1) {
        return this.useItem('crafting', material, quantity);
    }

    save() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        gameData.inventory = this.items;
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
    }

    load() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (gameData.inventory) {
            // Сохраняем старые значения, добавляем новые
            for (const category in this.items) {
                if (gameData.inventory[category]) {
                    for (const item in this.items[category]) {
                        if (gameData.inventory[category][item] !== undefined) {
                            this.items[category][item] = gameData.inventory[category][item];
                        }
                    }
                }
            }
        }
    }

    updateDisplay() {
        if (window.location.pathname.includes('profile.html') && typeof profileManager !== 'undefined') {
            profileManager.loadInventory();
        }
    }

    displayInventory() {
        return `
            <div class="item-category">
                <h3>📦 Покеболы</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="enhancedInventory.usePokeball('normal')">
                        <span>Покебол: ${this.items.pokeballs.normal}</span>
                        <small>Шанс: ×1</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.usePokeball('great')">
                        <span>Супербол: ${this.items.pokeballs.great}</span>
                        <small>Шанс: ×1.5</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.usePokeball('ultra')">
                        <span>Ультрабол: ${this.items.pokeballs.ultra}</span>
                        <small>Шанс: ×2</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.usePokeball('master')">
                        <span>Мастербол: ${this.items.pokeballs.master}</span>
                        <small>Шанс: 100%</small>
                    </div>
                </div>
            </div>
            
            <div class="item-category">
                <h3>💊 Лечение</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="enhancedInventory.useHealingItem('potion')">
                        <span>Зелье: ${this.items.healing.potion}</span>
                        <small>+20 HP</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useHealingItem('superPotion')">
                        <span>Суперзелье: ${this.items.healing.superPotion}</span>
                        <small>+50 HP</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useHealingItem('hyperPotion')">
                        <span>Гиперзелье: ${this.items.healing.hyperPotion}</span>
                        <small>+200 HP</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useHealingItem('revive')">
                        <span>Ревайв: ${this.items.healing.revive}</span>
                        <small>Воскрешение</small>
                    </div>
                </div>
            </div>
            
            <div class="item-category">
                <h3>🎯 Статусы</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="enhancedInventory.useStatusItem('antidote')">
                        <span>Антидот: ${this.items.status.antidote}</span>
                        <small>Лечит отравление</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useStatusItem('paralyzeHeal')">
                        <span>Парализа-Хил: ${this.items.status.paralyzeHeal}</span>
                        <small>Лечит паралич</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useStatusItem('fullHeal')">
                        <span>Фул Хил: ${this.items.status.fullHeal}</span>
                        <small>Все статусы</small>
                    </div>
                </div>
            </div>
            
            <div class="item-category">
                <h3>🫐 Ягоды</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="enhancedInventory.useBerry('oran')">
                        <span>Оран Ягода: ${this.items.berries.oran}</span>
                        <small>+10 HP</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useBerry('sitrus')">
                        <span>Ситрус Ягода: ${this.items.berries.sitrus}</span>
                        <small>+25 HP</small>
                    </div>
                    <div class="inventory-item" onclick="enhancedInventory.useBerry('pecha')">
                        <span>Печа Ягода: ${this.items.berries.pecha}</span>
                        <small>От яда</small>
                    </div>
                </div>
            </div>
            
            <div class="item-category">
                <h3>⚡ Эволюция</h3>
                <div class="inventory-grid">
                    <div class="inventory-item">
                        <span>Гром Камень: ${this.items.evolution.thunderStone}</span>
                        <small>Для эволюции</small>
                    </div>
                    <div class="inventory-item">
                        <span>Огненный Камень: ${this.items.evolution.fireStone}</span>
                        <small>Для эволюции</small>
                    </div>
                    <div class="inventory-item">
                        <span>Водный Камень: ${this.items.evolution.waterStone}</span>
                        <small>Для эволюции</small>
                    </div>
                </div>
            </div>
        `;
    }

    usePokeball(ballType) {
        if (currentBattle && currentBattle.phase === 'catching') {
            if (this.useItem('pokeballs', ballType)) {
                attemptCatch(ballType);
            } else {
                game.showNotification('Недостаточно покеболов!', 'error');
            }
        }
    }

    useHealingItem(item) {
        if (currentBattle && currentBattle.playerPokemon) {
            const healAmount = {
                potion: 20,
                superPotion: 50,
                hyperPotion: 200,
                maxPotion: 999,
                fullRestore: 999
            }[item] || 20;
            
            if (this.useItem('healing', item)) {
                const newHp = Math.min(
                    currentBattle.playerPokemon.stats.hp,
                    currentBattle.playerPokemon.currentHp + healAmount
                );
                currentBattle.playerPokemon.currentHp = newHp;
                
                game.showNotification(`Использовано ${this.getItemDisplayName(item)}. Восстановлено HP!`, 'success');
                updateBattleUI();
            }
        } else {
            game.showNotification('Используйте в битве!', 'info');
        }
    }

    useStatusItem(item) {
        if (this.useItem('status', item)) {
            game.showNotification(`Использовано ${this.getItemDisplayName(item)}. Статус излечен!`, 'success');
        }
    }

    useBerry(berryType) {
        if (this.useItem('berries', berryType)) {
            const effects = {
                oran: { message: 'Восстановлено 10 HP', hp: 10 },
                sitrus: { message: 'Восстановлено 25 HP', hp: 25 },
                lum: { message: 'Излечены все статусы', status: 'all' },
                pecha: { message: 'Излечено отравление', status: 'poison' },
                cheri: { message: 'Излечен паралич', status: 'paralysis' },
                rawst: { message: 'Излечен ожог', status: 'burn' }
            };
            
            const effect = effects[berryType];
            if (effect.hp && currentBattle) {
                currentBattle.playerPokemon.currentHp = Math.min(
                    currentBattle.playerPokemon.stats.hp,
                    currentBattle.playerPokemon.currentHp + effect.hp
                );
                updateBattleUI();
            }
            
            game.showNotification(`Использована ${this.getItemDisplayName(berryType)}. ${effect.message}`, 'success');
            return true;
        }
        return false;
    }

    useEvolutionItem(item, pokemonIndex) {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const pokemon = gameData.player?.pokemons?.[pokemonIndex];
        
        if (!pokemon) return false;
        
        const pokemonData = getPokemonData(pokemon.id);
        const evolution = pokemonData.evolution;
        
        if (evolution) {
            let canEvolve = false;
            
            if (evolution.item && evolution.item === item) {
                canEvolve = true;
            } else if (evolution.multiple) {
                const evolutionPath = evolution.multiple.find(e => e.item === item);
                if (evolutionPath) {
                    canEvolve = true;
                    evolution.to = evolutionPath.to;
                }
            }
            
            if (canEvolve && this.useItem('evolution', item)) {
                // Эволюционируем покемона
                pokemon.id = evolution.to;
                pokemon.stats = calculateStats(evolution.to, pokemon.level);
                pokemon.currentHp = pokemon.stats.hp;
                
                // Обновляем PP для новых атак
                const newPokemonData = getPokemonData(evolution.to);
                pokemon.movePP = {};
                newPokemonData.moves.forEach(move => {
                    pokemon.movePP[move.name] = move.pp;
                });
                
                localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
                game.showNotification(`${pokemonData.name} эволюционировал в ${newPokemonData.name}!`, 'success');
                
                if (typeof profileManager !== 'undefined') {
                    profileManager.loadTeam();
                }
                
                return true;
            }
        }
        
        return false;
    }

    getItemDisplayName(item) {
        const names = {
            'normal': 'Покебол',
            'great': 'Супербол',
            'ultra': 'Ультрабол',
            'master': 'Мастербол',
            'potion': 'Зелье',
            'superPotion': 'Суперзелье',
            'hyperPotion': 'Гиперзелье',
            'maxPotion': 'Макс Зелье',
            'fullRestore': 'Полное восстановление',
            'revive': 'Ревайв',
            'antidote': 'Антидот',
            'paralyzeHeal': 'Парализа-Хил',
            'awaken': 'Пробуждение',
            'fullHeal': 'Фул Хил',
            'oran': 'Оран Ягода',
            'sitrus': 'Ситрус Ягода',
            'pecha': 'Печа Ягода',
            'thunderStone': 'Гром Камень',
            'fireStone': 'Огненный Камень',
            'waterStone': 'Водный Камень'
        };
        
        return names[item] || item;
    }

    // Крафтинг система
    getCraftingRecipes() {
        return {
            'great-ball': {
                name: 'Супербол',
                ingredients: [
                    { material: 'normal', quantity: 3 },
                    { material: 'iron', quantity: 1 }
                ],
                result: { category: 'pokeballs', item: 'great', quantity: 1 }
            },
            'potion': {
                name: 'Зелье',
                ingredients: [
                    { material: 'berry', quantity: 2 },
                    { material: 'herb', quantity: 1 }
                ],
                result: { category: 'healing', item: 'potion', quantity: 1 }
            },
            'rare-candy': {
                name: 'Редкая Конфета',
                ingredients: [
                    { material: 'rare-berry', quantity: 1 },
                    { material: 'honey', quantity: 3 },
                    { material: 'pearl', quantity: 1 }
                ],
                result: { category: 'special', item: 'rare-candy', quantity: 1 }
            }
        };
    }

    canCraft(recipeId) {
        const recipes = this.getCraftingRecipes();
        const recipe = recipes[recipeId];
        
        if (!recipe) return false;
        
        return recipe.ingredients.every(ingredient => 
            this.hasCraftingMaterial(ingredient.material, ingredient.quantity)
        );
    }

    craftItem(recipeId) {
        const recipes = this.getCraftingRecipes();
        const recipe = recipes[recipeId];
        
        if (!recipe || !this.canCraft(recipeId)) {
            return false;
        }

        // Используем материалы
        recipe.ingredients.forEach(ingredient => {
            this.useCraftingMaterial(ingredient.material, ingredient.quantity);
        });

        // Создаем предмет
        this.addItem(
            recipe.result.category,
            recipe.result.item,
            recipe.result.quantity
        );
        
        game.showNotification(`Создан: ${recipe.name}`, 'success');
        return true;
    }
}

// Заменяем глобальный инвентарь на расширенный
const gameInventory = new EnhancedInventory();
const enhancedInventory = gameInventory;