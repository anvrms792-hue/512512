class NPCSystem {
    constructor() {
        this.npcs = {
            'pallet-town': [
                {
                    id: 'professor-oak',
                    name: 'Профессор Оук',
                    type: 'quest',
                    sprite: '👨‍🔬',
                    dialogue: [
                        "Приветствую, тренер! Как продвигаются твои исследования?",
                        "Не забывай изучать повадки покемонов - это ключ к успеху!",
                        "Принеси мне 5 разных покемонов для исследования, и я дам тебе награду!"
                    ],
                    quest: {
                        type: 'collect_pokemon',
                        required: 5,
                        reward: { exp: 500, items: [{category: 'pokeballs', item: 'ultra', quantity: 3}] },
                        completed: false
                    }
                },
                {
                    id: 'fisherman',
                    name: 'Рыбак Том',
                    type: 'trade',
                    sprite: '🎣',
                    dialogue: [
                        "Эх, сегодня не клюет...",
                        "У меня есть редкий Мэджикарп, хочешь обменять на что-нибудь?"
                    ],
                    trade: {
                        gives: 'magikarp',
                        wants: ['pikachu', 'eevee'],
                        level: 5
                    }
                },
                {
                    id: 'item-seller',
                    name: 'Торговец Луис',
                    type: 'merchant',
                    sprite: '🛒',
                    dialogue: [
                        "Добро пожаловать в мой магазин!",
                        "У меня есть все необходимое для путешествия."
                    ],
                    items: [
                        { category: 'pokeballs', item: 'normal', price: 200 },
                        { category: 'pokeballs', item: 'great', price: 600 },
                        { category: 'healing', item: 'potion', price: 300 },
                        { category: 'status', item: 'antidote', price: 100 }
                    ]
                }
            ],
            'pewter-city': [
                {
                    id: 'brock',
                    name: 'Брок',
                    type: 'gym_leader',
                    sprite: '💪',
                    dialogue: [
                        "Я Брок, лидер спортзала Пьютер Сити!",
                        "Мои каменные покемоны несокрушимы! Осмелься бросить вызов!"
                    ],
                    team: [
                        {id: 'geodude', level: 12},
                        {id: 'onix', level: 14}
                    ],
                    reward: { badge: 'Boulder Badge', exp: 1000, items: [{category: 'evolution', item: 'rock', quantity: 1}] }
                },
                {
                    id: 'museum-curator',
                    name: 'Куратор Музея',
                    type: 'info',
                    sprite: '🏛️',
                    dialogue: [
                        "Добро пожаловать в наш музей!",
                        "Здесь мы изучаем историю покемонов и их эволюцию."
                    ]
                }
            ],
            'cerulean-city': [
                {
                    id: 'misty',
                    name: 'Мисти',
                    type: 'gym_leader',
                    sprite: '🌊',
                    dialogue: [
                        "Я Мисти, лидер спортзала Сериулан Сити!",
                        "Мои водные покемоны смоют любого противника!"
                    ],
                    team: [
                        {id: 'staryu', level: 18},
                        {id: 'starmie', level: 21}
                    ],
                    reward: { badge: 'Cascade Badge', exp: 1500 }
                }
            ],
            'celadon-city': [
                {
                    id: 'erika',
                    name: 'Эрика',
                    type: 'gym_leader',
                    sprite: '🌸',
                    dialogue: [
                        "Цветы и покемоны... Какая красота!",
                        "Мои травяные покемоны покажут тебе свою силу!"
                    ],
                    team: [
                        {id: 'victreebel', level: 29},
                        {id: 'tangela', level: 24},
                        {id: 'vileplume', level: 29}
                    ],
                    reward: { badge: 'Rainbow Badge', exp: 2500 }
                }
            ],
            'saffron-city': [
                {
                    id: 'sabrina',
                    name: 'Сабрина',
                    type: 'gym_leader',
                    sprite: '🔮',
                    dialogue: [
                        "Я вижу твое будущее... и в нем поражение!",
                        "Мои психокинетические способности непобедимы!"
                    ],
                    team: [
                        {id: 'kadabra', level: 38},
                        {id: 'mr-mime', level: 37},
                        {id: 'alakazam', level: 43}
                    ],
                    reward: { badge: 'Marsh Badge', exp: 3000 }
                }
            ]
        };
        
        this.quests = JSON.parse(localStorage.getItem('pokemonQuests') || '{}');
    }

    getNPCs(location) {
        return this.npcs[location] || [];
    }

    interact(npcId, location) {
        const npc = this.npcs[location]?.find(n => n.id === npcId);
        if (!npc) return { type: 'error', message: 'NPC не найден' };

        const interaction = {
            npc: npc,
            dialogue: this.getRandomDialogue(npc),
            options: this.generateOptions(npc)
        };

        return interaction;
    }

    getRandomDialogue(npc) {
        return npc.dialogue[Math.floor(Math.random() * npc.dialogue.length)];
    }

    generateOptions(npc) {
        const options = [];
        
        switch(npc.type) {
            case 'quest':
                if (npc.quest && !this.quests[npc.id]) {
                    options.push({ 
                        text: 'Принять задание', 
                        action: () => this.acceptQuest(npc.id) 
                    });
                } else if (this.quests[npc.id] && !this.quests[npc.id].completed) {
                    options.push({ 
                        text: 'Проверить прогресс', 
                        action: () => this.checkQuestProgress(npc.id) 
                    });
                }
                break;
                
            case 'trade':
                options.push({ 
                    text: 'Предложить обмен', 
                    action: () => this.startTrade(npc.id) 
                });
                break;
                
            case 'gym_leader':
                options.push({ 
                    text: 'Бросить вызов', 
                    action: () => this.challengeGymLeader(npc.id) 
                });
                break;
                
            case 'merchant':
                options.push({ 
                    text: 'Посмотреть товары', 
                    action: () => this.openShop(npc.id) 
                });
                break;
        }
        
        options.push({ 
            text: 'Уйти', 
            action: () => this.closeInteraction() 
        });
        
        return options;
    }

    acceptQuest(npcId) {
        const npc = this.findNPCById(npcId);
        if (!npc || !npc.quest) return;

        this.quests[npcId] = {
            accepted: true,
            completed: false,
            progress: 0,
            type: npc.quest.type,
            required: npc.quest.required
        };
        
        this.saveQuests();
        game.showNotification(`Задание принято: ${this.getQuestDescription(npc.quest)}`, 'success');
    }

    checkQuestProgress(npcId) {
        const npc = this.findNPCById(npcId);
        const quest = this.quests[npcId];
        
        if (!npc || !quest) return;

        let progress = 0;
        let required = npc.quest.required;

        switch(npc.quest.type) {
            case 'collect_pokemon':
                const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
                progress = new Set(gameData.player?.pokemons?.map(p => p.id)).size;
                break;
        }

        if (progress >= required && !quest.completed) {
            this.completeQuest(npcId);
            return `Отлично! Задание выполнено. Вот твоя награда!`;
        } else {
            return `Прогресс: ${progress}/${required}. ${this.getQuestDescription(npc.quest)}`;
        }
    }

    completeQuest(npcId) {
        const npc = this.findNPCById(npcId);
        if (!npc || !npc.quest) return;

        this.quests[npcId].completed = true;
        this.giveReward(npc.quest.reward);
        this.saveQuests();
        
        game.showNotification(`Задание выполнено! Получена награда.`, 'success');
    }

    giveReward(reward) {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        
        // Опыт
        gameData.player.experience += reward.exp;
        
        // Предметы
        reward.items?.forEach(item => {
            gameInventory.addItem(item.category, item.item, item.quantity);
        });
        
        // Значки
        if (reward.badge) {
            if (!gameData.player.badges) gameData.player.badges = [];
            gameData.player.badges.push(reward.badge);
        }
        
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        
        // Обновляем профиль если открыт
        if (typeof profileManager !== 'undefined') {
            profileManager.loadProfile();
        }
    }

    startTrade(npcId) {
        const npc = this.findNPCById(npcId);
        if (!npc || !npc.trade) return;

        // Показываем интерфейс торговли
        this.showTradeInterface(npc);
    }

    challengeGymLeader(npcId) {
        const npc = this.findNPCById(npcId);
        if (!npc) return;

        // Сохраняем данные лидера для битвы
        localStorage.setItem('gymLeader', JSON.stringify(npc));
        window.location.href = 'gym-battle.html';
    }

    openShop(npcId) {
        const npc = this.findNPCById(npcId);
        if (!npc || !npc.items) return;

        // Показываем магазин
        this.showShopInterface(npc);
    }

    findNPCById(npcId) {
        for (const location in this.npcs) {
            const npc = this.npcs[location].find(n => n.id === npcId);
            if (npc) return npc;
        }
        return null;
    }

    getQuestDescription(quest) {
        const descriptions = {
            'collect_pokemon': `Собери ${quest.required} разных покемонов`
        };
        return descriptions[quest.type] || 'Выполнить задание';
    }

    saveQuests() {
        localStorage.setItem('pokemonQuests', JSON.stringify(this.quests));
    }

    closeInteraction() {
        // Закрываем диалог
        const interactionElement = document.getElementById('npc-interaction');
        if (interactionElement) {
            interactionElement.remove();
        }
    }

    // Методы для отображения интерфейсов
    showTradeInterface(npc) {
        const tradeHTML = `
            <div class="npc-interaction">
                <div class="npc-dialogue">
                    <strong>${npc.name}:</strong> Предлагаю обменять моего ${getPokemonData(npc.trade.gives)?.name} на одного из твоих покемонов.
                </div>
                <div class="trade-interface">
                    <h4>Твои покемоны для обмена:</h4>
                    <div class="trade-pokemon-list" id="trade-pokemon-list">
                        <!-- Список покемонов игрока -->
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', tradeHTML);
        this.loadTradePokemonList(npc);
    }

    showShopInterface(npc) {
        let shopHTML = `
            <div class="npc-interaction">
                <div class="npc-dialogue">
                    <strong>${npc.name}:</strong> Добро пожаловать в мой магазин!
                </div>
                <div class="shop-interface">
                    <h4>Товары:</h4>
                    <div class="shop-items">
        `;
        
        npc.items.forEach(item => {
            shopHTML += `
                <div class="shop-item">
                    <span>${gameInventory.getItemDisplayName(item.item)}</span>
                    <span>${item.price} ₽</span>
                    <button class="btn btn-primary" onclick="npcSystem.buyItem('${npc.id}', '${item.category}', '${item.item}', ${item.price})">
                        Купить
                    </button>
                </div>
            `;
        });
        
        shopHTML += `
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', shopHTML);
    }

    loadTradePokemonList(npc) {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const playerPokemons = gameData.player?.pokemons || [];
        const tradeList = document.getElementById('trade-pokemon-list');
        
        if (!tradeList) return;
        
        tradeList.innerHTML = '';
        
        playerPokemons.forEach((pokemon, index) => {
            if (npc.trade.wants.includes(pokemon.id)) {
                const pokemonData = getPokemonData(pokemon.id);
                tradeList.innerHTML += `
                    <div class="trade-pokemon" onclick="npcSystem.executeTrade('${npc.id}', ${index})">
                        <img src="images/pokemons/${pokemon.id}.png" alt="${pokemonData.name}" class="pokemon-img-small" onerror="this.style.display='none'">
                        <span>${pokemonData.name} Ур.${pokemon.level}</span>
                    </div>
                `;
            }
        });
    }

    executeTrade(npcId, pokemonIndex) {
        const npc = this.findNPCById(npcId);
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        
        if (!npc || !gameData.player?.pokemons?.[pokemonIndex]) return;
        
        // Удаляем покемона игрока
        const tradedPokemon = gameData.player.pokemons.splice(pokemonIndex, 1)[0];
        
        // Добавляем нового покемона
        const newPokemon = {
            id: npc.trade.gives,
            level: npc.trade.level,
            experience: 0,
            stats: calculateStats(npc.trade.gives, npc.trade.level),
            currentHp: calculateStats(npc.trade.gives, npc.trade.level).hp,
            movePP: {}
        };
        
        // Инициализация PP для атак
        const pokemonData = getPokemonData(npc.trade.gives);
        pokemonData.moves.forEach(move => {
            newPokemon.movePP[move.name] = move.pp;
        });
        
        gameData.player.pokemons.push(newPokemon);
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        
        game.showNotification(`Обмен завершен! Вы получили ${pokemonData.name}`, 'success');
        this.closeInteraction();
        
        // Обновляем команду если открыт профиль
        if (typeof profileManager !== 'undefined') {
            profileManager.loadTeam();
        }
    }

    buyItem(npcId, category, item, price) {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        
        // Проверяем деньги (добавляем систему денег если нет)
        if (!gameData.player.money) gameData.player.money = 5000;
        
        if (gameData.player.money >= price) {
            gameData.player.money -= price;
            gameInventory.addItem(category, item, 1);
            localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
            
            game.showNotification(`Куплено: ${gameInventory.getItemDisplayName(item)}`, 'success');
        } else {
            game.showNotification('Недостаточно денег!', 'error');
        }
    }
}

// Глобальная NPC система
const npcSystem = new NPCSystem();