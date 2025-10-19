const pokemonDatabase = {
    'pikachu': {
        id: 25,
        name: 'Пикачу',
        type: ['electric'],
        baseStats: {
            hp: 35, attack: 55, defense: 40, speed: 90, specialAttack: 50, specialDefense: 50
        },
        moves: [
            { name: 'Толчок', type: 'normal', power: 40, accuracy: 100, pp: 35, category: 'physical' },
            { name: 'Удар током', type: 'electric', power: 40, accuracy: 100, pp: 30, category: 'special' },
            { name: 'Громовой удар', type: 'electric', power: 80, accuracy: 75, pp: 15, category: 'special' },
            { name: 'Быстрая атака', type: 'normal', power: 40, accuracy: 100, pp: 30, category: 'physical', priority: 1 }
        ],
        evolution: { level: 0, item: 'thunderStone', to: 'raichu' },
        rarity: 'uncommon',
        description: 'Хранит электричество в щеках. Когда злится, выпускает разряды.',
        catchRate: 190
    },
    
    'charmander': {
        id: 4,
        name: 'Чармандер',
        type: ['fire'],
        baseStats: {
            hp: 39, attack: 52, defense: 43, speed: 65, specialAttack: 60, specialDefense: 50
        },
        moves: [
            { name: 'Царапина', type: 'normal', power: 40, accuracy: 100, pp: 35, category: 'physical' },
            { name: 'Огненная атака', type: 'fire', power: 40, accuracy: 100, pp: 25, category: 'special' },
            { name: 'Пламенный хвост', type: 'fire', power: 60, accuracy: 100, pp: 25, category: 'physical' },
            { name: 'Дымовая завеса', type: 'normal', power: 0, accuracy: 100, pp: 20, category: 'status', effect: 'accuracyDown' }
        ],
        evolution: { level: 16, to: 'charmeleon' },
        rarity: 'common',
        description: 'Пламя на хвосте показывает его жизненную силу.',
        catchRate: 45
    },
    
    'squirtle': {
        id: 7,
        name: 'Сквиртл',
        type: ['water'],
        baseStats: {
            hp: 44, attack: 48, defense: 65, speed: 43, specialAttack: 50, specialDefense: 64
        },
        moves: [
            { name: 'Толчок', type: 'normal', power: 40, accuracy: 100, pp: 35, category: 'physical' },
            { name: 'Водная пушка', type: 'water', power: 40, accuracy: 100, pp: 25, category: 'special' },
            { name: 'Пенная пушка', type: 'water', power: 65, accuracy: 100, pp: 20, category: 'special' },
            { name: 'Защита', type: 'normal', power: 0, accuracy: 100, pp: 10, category: 'status', effect: 'defenseUp' }
        ],
        evolution: { level: 16, to: 'wartortle' },
        rarity: 'common',
        description: 'Прячется в панцирь и выстреливает водой изо рта.',
        catchRate: 45
    },
    
    'bulbasaur': {
        id: 1,
        name: 'Бульбазавр',
        type: ['grass', 'poison'],
        baseStats: {
            hp: 45, attack: 49, defense: 49, speed: 45, specialAttack: 65, specialDefense: 65
        },
        moves: [
            { name: 'Толчок', type: 'normal', power: 40, accuracy: 100, pp: 35, category: 'physical' },
            { name: 'Виноградная плеть', type: 'grass', power: 45, accuracy: 100, pp: 25, category: 'physical' },
            { name: 'Семенной выстрел', type: 'grass', power: 25, accuracy: 100, pp: 30, category: 'physical', hits: 2 },
            { name: 'Ядовитый порошок', type: 'poison', power: 0, accuracy: 75, pp: 35, category: 'status', effect: 'poison' }
        ],
        evolution: { level: 16, to: 'ivysaur' },
        rarity: 'common',
        description: 'На спине растет семя, которое медленно растет с рождения.',
        catchRate: 45
    },
    
    'eevee': {
        id: 133,
        name: 'Иви',
        type: ['normal'],
        baseStats: {
            hp: 55, attack: 55, defense: 50, speed: 55, specialAttack: 45, specialDefense: 65
        },
        moves: [
            { name: 'Толчок', type: 'normal', power: 40, accuracy: 100, pp: 35, category: 'physical' },
            { name: 'Быстрая атака', type: 'normal', power: 40, accuracy: 100, pp: 30, category: 'physical', priority: 1 },
            { name: 'Укус', type: 'dark', power: 60, accuracy: 100, pp: 25, category: 'physical' }
        ],
        evolution: { 
            level: 0, 
            multiple: [
                { item: 'waterStone', to: 'vaporeon' },
                { item: 'thunderStone', to: 'jolteon' },
                { item: 'fireStone', to: 'flareon' }
            ]
        },
        rarity: 'rare',
        description: 'Нестабильный генетический код позволяет эволюционировать разными путями.',
        catchRate: 45
    },
    
    'magikarp': {
        id: 129,
        name: 'Мэджикарп',
        type: ['water'],
        baseStats: {
            hp: 20, attack: 10, defense: 55, speed: 80, specialAttack: 15, specialDefense: 20
        },
        moves: [
            { name: 'Плеск', type: 'water', power: 0, accuracy: 100, pp: 40, category: 'status' }
        ],
        evolution: { level: 20, to: 'gyarados' },
        rarity: 'common',
        description: 'Известен как самый слабый покемон. Может только плескаться.',
        catchRate: 255
    },
    
    'abra': {
        id: 63,
        name: 'Абра',
        type: ['psychic'],
        baseStats: {
            hp: 25, attack: 20, defense: 15, speed: 90, specialAttack: 105, specialDefense: 55
        },
        moves: [
            { name: 'Телепортация', type: 'psychic', power: 0, accuracy: 100, pp: 20, category: 'status', effect: 'flee' }
        ],
        evolution: { level: 16, to: 'kadabra' },
        rarity: 'rare',
        description: 'Спит 18 часов в день. Может телепортироваться.',
        catchRate: 200
    },
    
    'geodude': {
        id: 74,
        name: 'Геодад',
        type: ['rock', 'ground'],
        baseStats: {
            hp: 40, attack: 80, defense: 100, speed: 20, specialAttack: 30, specialDefense: 30
        },
        moves: [
            { name: 'Толчок', type: 'normal', power: 40, accuracy: 100, pp: 35, category: 'physical' },
            { name: 'Каменный бросок', type: 'rock', power: 50, accuracy: 90, pp: 15, category: 'physical' },
            { name: 'Защита', type: 'normal', power: 0, accuracy: 100, pp: 10, category: 'status', effect: 'defenseUp' }
        ],
        evolution: { level: 25, to: 'graveler' },
        rarity: 'common',
        description: 'Найден в полях и горах. Похож на маленький камень.',
        catchRate: 255
    },
    
    'gyarados': {
        id: 130,
        name: 'Гарадос',
        type: ['water', 'flying'],
        baseStats: {
            hp: 95, attack: 125, defense: 79, speed: 81, specialAttack: 60, specialDefense: 100
        },
        moves: [
            { name: 'Укус', type: 'dark', power: 60, accuracy: 100, pp: 25, category: 'physical' },
            { name: 'Водоворот', type: 'water', power: 35, accuracy: 85, pp: 15, category: 'special' },
            { name: 'Гидронасос', type: 'water', power: 110, accuracy: 80, pp: 5, category: 'special' },
            { name: 'Ярость дракона', type: 'dragon', power: 120, accuracy: 100, pp: 10, category: 'special' }
        ],
        evolution: { level: 0, from: 'magikarp' },
        rarity: 'legendary',
        description: 'Известен своей жестокостью. Может разрушать целые города.',
        catchRate: 45
    },
    
    'onix': {
        id: 95,
        name: 'Оникс',
        type: ['rock', 'ground'],
        baseStats: {
            hp: 35, attack: 45, defense: 160, speed: 70, specialAttack: 30, specialDefense: 45
        },
        moves: [
            { name: 'Каменный бросок', type: 'rock', power: 50, accuracy: 90, pp: 15, category: 'physical' },
            { name: 'Землетрясение', type: 'ground', power: 100, accuracy: 100, pp: 10, category: 'physical' },
            { name: 'Железный хвост', type: 'steel', power: 100, accuracy: 75, pp: 15, category: 'physical' }
        ],
        evolution: { level: 0, item: 'metalCoat', to: 'steelix' },
        rarity: 'uncommon',
        description: 'Прокладывает туннели под землей со скоростью 80 км/ч.',
        catchRate: 45
    }
};

const locationPokemons = {
    'pallet-town': [
        { id: 'pikachu', chance: 0.1, time: 'all' },
        { id: 'rattata', chance: 0.3, time: 'all' },
        { id: 'pidgey', chance: 0.4, time: 'all' },
        { id: 'magikarp', chance: 0.2, time: 'all', fishing: true }
    ],
    'viridian-forest': [
        { id: 'caterpie', chance: 0.4, time: 'all' },
        { id: 'weedle', chance: 0.3, time: 'all' },
        { id: 'pikachu', chance: 0.1, time: 'day' },
        { id: 'metapod', chance: 0.1, time: 'all' },
        { id: 'kakuna', chance: 0.1, time: 'all' }
    ],
    'pewter-city': [
        { id: 'geodude', chance: 0.4, time: 'all' },
        { id: 'rattata', chance: 0.3, time: 'all' },
        { id: 'pidgey', chance: 0.3, time: 'all' }
    ],
    'cerulean-city': [
        { id: 'jigglypuff', chance: 0.2, time: 'all' },
        { id: 'abra', chance: 0.1, time: 'all' },
        { id: 'rattata', chance: 0.4, time: 'all' },
        { id: 'pidgey', chance: 0.3, time: 'all' }
    ],
    'mt-moon': [
        { id: 'zubat', chance: 0.4, time: 'all' },
        { id: 'geodude', chance: 0.3, time: 'all' },
        { id: 'paras', chance: 0.2, time: 'all' },
        { id: 'clefairy', chance: 0.1, time: 'night' }
    ],
    'cerulean-cave': [
        { id: 'machop', chance: 0.2, time: 'all' },
        { id: 'abra', chance: 0.15, time: 'all' },
        { id: 'geodude', chance: 0.25, time: 'all' },
        { id: 'clefairy', chance: 0.1, time: 'night' },
        { id: 'onix', chance: 0.05, time: 'all' }
    ],
    'viridian-city': [
        { id: 'rattata', chance: 0.4, time: 'all' },
        { id: 'pidgey', chance: 0.4, time: 'all' },
        { id: 'eevee', chance: 0.05, time: 'all' },
        { id: 'magikarp', chance: 0.15, time: 'all', fishing: true }
    ]
};

const typeEffectiveness = {
    normal: { rock: 0.5, ghost: 0, steel: 0.5 },
    fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon: { dragon: 2, steel: 0.5, fairy: 0 },
    dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
};

function getPokemonData(pokemonId) {
    return pokemonDatabase[pokemonId] || null;
}

function getAllPokemonIds() {
    return Object.keys(pokemonDatabase);
}

function calculateStats(pokemonId, level) {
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

function getRandomWildPokemon(location) {
    const availablePokemons = locationPokemons[location] || locationPokemons['pallet-town'];
    const currentTime = new Date().getHours() >= 6 && new Date().getHours() < 18 ? 'day' : 'night';
    
    const filteredPokemons = availablePokemons.filter(p => 
        p.time === 'all' || p.time === currentTime
    );
    
    const rand = Math.random();
    let cumulative = 0;
    
    for (const pokemon of filteredPokemons) {
        cumulative += pokemon.chance;
        if (rand <= cumulative) {
            return pokemon.id;
        }
    }
    
    return filteredPokemons[0]?.id || 'pikachu';
}

function getTypeEffectiveness(attackType, defenderTypes) {
    let effectiveness = 1;
    
    defenderTypes.forEach(defenderType => {
        const modifiers = typeEffectiveness[attackType];
        if (modifiers && modifiers[defenderType] !== undefined) {
            effectiveness *= modifiers[defenderType];
        }
    });
    
    return effectiveness;
}

function getEffectivenessText(effectiveness) {
    if (effectiveness === 0) return { text: 'Не эффективно', class: 'no-effect' };
    if (effectiveness < 1) return { text: 'Не очень эффективно', class: 'not-very-effective' };
    if (effectiveness === 1) return { text: '', class: '' };
    if (effectiveness > 1) return { text: 'Супер эффективно!', class: 'super-effective' };
    return { text: '', class: '' };
}

function calculateCatchRate(pokemonId, hpPercent, ballType = 'normal') {
    const baseRate = getPokemonData(pokemonId)?.catchRate || 45;
    const ballModifier = { normal: 1, great: 1.5, ultra: 2, master: 255 }[ballType] || 1;
    
    let catchRate = (3 * baseRate - 2 * hpPercent * baseRate) / 3;
    catchRate *= ballModifier;
    
    return Math.min(255, Math.max(1, Math.floor(catchRate)));
}

function getCatchChance(catchRate) {
    const shakeProbability = 1048560 / Math.sqrt(Math.sqrt(16711680 / catchRate));
    return Math.pow(shakeProbability / 65536, 4);
}