class PokemonGame {
    constructor() {
        this.currentLocation = 'pallet-town';
        this.playerPokemons = [];
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.checkAuthStatus();
            this.loadGameData();
            this.initAnimations();
        });
    }

    checkAuthStatus() {
        const user = localStorage.getItem('pokemonUser');
        const loginBtn = document.querySelector('.btn-login');
        
        if (user && loginBtn) {
            const userData = JSON.parse(user);
            loginBtn.textContent = userData.username;
            loginBtn.href = 'map.html';
        }
    }

    loadGameData() {
        if (!localStorage.getItem('pokemonGameData')) {
            const initialData = {
                player: {
                    level: 1,
                    experience: 0,
                    pokemons: [],
                    battlesWon: 0
                },
                inventory: {
                    pokeballs: { normal: 10, great: 3, ultra: 1 },
                    healing: { potion: 5, superPotion: 2, hyperPotion: 0 },
                    status: { antidote: 3, paralyzeHeal: 3, awaken: 3 }
                },
                settings: {
                    music: true,
                    sound: true
                }
            };
            localStorage.setItem('pokemonGameData', JSON.stringify(initialData));
        }
    }

    initAnimations() {
        const elements = document.querySelectorAll('.feature-card, .pokemon-card');
        elements.forEach((el, index) => {
            el.style.animation = `fadeInUp 0.6s ease ${index * 0.1}s both`;
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `game-notification ${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 2rem;
            background: ${this.getNotificationColor(type)};
            color: white;
            border-radius: var(--border-radius-sm);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
            box-shadow: var(--shadow-md);
            font-weight: 600;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    getNotificationColor(type) {
        const colors = {
            error: '#c0392b',
            success: '#27ae60',
            info: '#3498db',
            warning: '#f39c12'
        };
        return colors[type] || colors.info;
    }

    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
}

// Initialize the game
const game = new PokemonGame();

// Global utility functions
function navigateTo(page) {
    window.location.href = page;
}

function toggleSound() {
    const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
    gameData.settings = gameData.settings || {};
    gameData.settings.sound = !gameData.settings.sound;
    localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
    return gameData.settings.sound;
}

function toggleMusic() {
    const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
    gameData.settings = gameData.settings || {};
    gameData.settings.music = !gameData.settings.music;
    localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
    return gameData.settings.music;
}