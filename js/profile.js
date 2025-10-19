class ProfileManager {
    constructor() {
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            if (window.location.pathname.includes('profile.html')) {
                this.loadProfile();
                this.loadInventory();
                this.loadTeam();
            }
        });
    }

    loadProfile() {
        const userData = JSON.parse(localStorage.getItem('pokemonUser') || '{}');
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        
        this.updateElement('trainer-name', userData.username || 'Тренер');
        this.updateElement('trainer-level', gameData.player?.level || 1);
        this.updateElement('pokemon-caught', gameData.player?.pokemons?.length || 1);
        this.updateElement('battles-won', gameData.player?.battlesWon || 0);
        
        const exp = gameData.player?.experience || 0;
        const expNeeded = (gameData.player?.level || 1) * 100;
        const expPercent = Math.min((exp / expNeeded) * 100, 100);
        
        this.updateElement('exp-progress', `${exp}/${expNeeded}`);
        this.updateElementStyle('exp-fill', 'width', `${expPercent}%`);
        
        this.updateElement('total-items', this.calculateTotalItems() + ' предметов');
        this.updateElement('team-count', `${gameData.player?.pokemons?.length || 1}/6 покемонов`);
    }

    updateElement(id, content) {
        const element = document.getElementById(id);
        if (element) element.textContent = content;
    }

    updateElementStyle(id, property, value) {
        const element = document.getElementById(id);
        if (element) element.style[property] = value;
    }

    calculateTotalItems() {
        let total = 0;
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const inventory = gameData.inventory;
        
        if (inventory) {
            Object.values(inventory).forEach(category => {
                if (typeof category === 'object') {
                    Object.values(category).forEach(count => {
                        if (typeof count === 'number') {
                            total += count;
                        }
                    });
                }
            });
        }
        
        return total;
    }

    loadInventory() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const inventory = gameData.inventory || {
            pokeballs: { normal: 10, great: 3, ultra: 1 },
            healing: { potion: 5, superPotion: 2, hyperPotion: 0 },
            status: { antidote: 3, paralyzeHeal: 3, awaken: 3 }
        };
        
        this.updateInventoryCounts(inventory);
        
        if (!gameData.inventory) {
            gameData.inventory = inventory;
            localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        }
    }

    updateInventoryCounts(inventory) {
        const items = {
            'pokeball-count': inventory.pokeballs?.normal,
            'greatball-count': inventory.pokeballs?.great,
            'ultraball-count': inventory.pokeballs?.ultra,
            'potion-count': inventory.healing?.potion,
            'super-potion-count': inventory.healing?.superPotion,
            'hyper-potion-count': inventory.healing?.hyperPotion,
            'antidote-count': inventory.status?.antidote,
            'paralyze-heal-count': inventory.status?.paralyzeHeal,
            'awaken-count': inventory.status?.awaken
        };
        
        Object.entries(items).forEach(([id, count]) => {
            this.updateElement(id, count || 0);
        });
    }

    loadTeam() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        const pokemons = gameData.player?.pokemons || [];
        const teamDisplay = document.getElementById('team-display');
        
        if (!teamDisplay) return;
        
        let teamHtml = '';
        
        pokemons.forEach((pokemon, index) => {
            const pokemonData = getPokemonData(pokemon.id);
            const hpPercent = (pokemon.currentHp / pokemon.stats.hp) * 100;
            const hpColor = hpPercent > 50 ? '#27ae60' : hpPercent > 25 ? '#f39c12' : '#e74c3c';
            
            teamHtml += `
                <div class="pokemon-team-card">
                    <img src="images/pokemons/${pokemon.id}.png" alt="${pokemonData?.name}" class="pokemon-img-small" onerror="this.style.display='none'">
                    <div class="pokemon-info">
                        <h3>${pokemonData?.name || 'Покемон'}</h3>
                        <p>Уровень: ${pokemon.level}</p>
                        <div class="team-health-bar">
                            <div class="team-health-fill" style="width: ${hpPercent}%; background: ${hpColor};"></div>
                        </div>
                        <p>HP: ${pokemon.currentHp}/${pokemon.stats.hp}</p>
                    </div>
                    <div class="team-actions">
                        <button class="btn btn-secondary" onclick="viewPokemonDetails(${index})">Подробнее</button>
                        <button class="btn btn-primary" onclick="healPokemon(${index})">💊</button>
                    </div>
                </div>
            `;
        });
        
        for (let i = pokemons.length; i < 6; i++) {
            teamHtml += `
                <div class="pokemon-team-card empty-slot">
                    <div class="empty-slot-icon">+</div>
                    <p>Пустой слот</p>
                </div>
            `;
        }
        
        teamDisplay.innerHTML = teamHtml;
    }
}

// Global profile functions
function editProfile() {
    const userData = JSON.parse(localStorage.getItem('pokemonUser') || '{}');
    const currentName = userData.username || 'Тренер';
    
    const newName = prompt('Введите новое имя тренера:', currentName);
    if (newName && newName.trim().length >= 3) {
        userData.username = newName.trim();
        localStorage.setItem('pokemonUser', JSON.stringify(userData));
        profileManager.loadProfile();
        game.showNotification('Имя тренера обновлено!', 'success');
    } else if (newName) {
        game.showNotification('Имя должно содержать минимум 3 символа!', 'error');
    }
}

function viewPokemonDetails(index) {
    const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
    const pokemon = gameData.player?.pokemons?.[index];
    
    if (!pokemon) {
        game.showNotification('Покемон не найден!', 'error');
        return;
    }
    
    const pokemonData = getPokemonData(pokemon.id);
    let movesHtml = '';
    
    pokemonData?.moves?.forEach(move => {
        const ppLeft = pokemon.movePP?.[move.name] || move.pp;
        movesHtml += `
            <div class="move-item">
                <strong>${move.name}</strong>
                <div class="move-details">
                    <span class="move-type ${move.type}">${move.type}</span>
                    <span class="move-power">${move.power || '--'} сила</span>
                    <span class="move-pp">PP: ${ppLeft}/${move.pp}</span>
                </div>
            </div>
        `;
    });
    
    const detailsHtml = `
        <div class="pokemon-details-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${pokemonData?.name || 'Покемон'}</h2>
                    <button class="btn-close" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
                </div>
                
                <div class="pokemon-detail-main">
                    <img src="images/pokemons/${pokemon.id}.png" alt="${pokemonData?.name}" class="pokemon-detail-img" onerror="this.style.display='none'">
                    
                    <div class="detail-stats">
                        <div class="detail-item">
                            <strong>Уровень:</strong> ${pokemon.level}
                        </div>
                        <div class="detail-item">
                            <strong>Тип:</strong> 
                            ${pokemonData?.type?.map(type => `<span class="type-badge ${type}">${type}</span>`).join('') || ''}
                        </div>
                        <div class="detail-item">
                            <strong>HP:</strong> ${pokemon.currentHp}/${pokemon.stats.hp}
                        </div>
                    </div>
                </div>
                
                <div class="stats-grid">
                    ${this.generateStatItems(pokemon.stats)}
                </div>
                
                <div class="moves-section">
                    <h3>Атаки:</h3>
                    <div class="moves-list">
                        ${movesHtml || '<p>Нет доступных атак</p>'}
                    </div>
                </div>
                
                <div class="modal-actions">
                    <button class="btn btn-primary" onclick="this.parentElement.parentElement.parentElement.remove()">Закрыть</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', detailsHtml);
    this.addModalStyles();
}

function generateStatItems(stats) {
    const statLabels = {
        attack: 'Атака',
        defense: 'Защита', 
        speed: 'Скорость',
        specialAttack: 'Спец. Атака',
        specialDefense: 'Спец. Защита'
    };
    
    return Object.entries(stats)
        .filter(([key]) => key !== 'hp')
        .map(([key, value]) => `
            <div class="stat-item">
                <div class="stat-value">${value}</div>
                <div class="stat-label">${statLabels[key] || key}</div>
            </div>
        `).join('');
}

function addModalStyles() {
    if (!document.getElementById('profile-modal-styles')) {
        const style = document.createElement('style');
        style.id = 'profile-modal-styles';
        style.textContent = `
            .pokemon-details-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                padding: 1rem;
            }
            
            .pokemon-details-modal .modal-content {
                background: white;
                border-radius: 8px;
                box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                max-width: 500px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1.5rem;
                border-bottom: 1px solid #ecf0f1;
            }
            
            .btn-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
            }
            
            .pokemon-detail-main {
                padding: 1.5rem;
                display: flex;
                align-items: center;
                gap: 1.5rem;
            }
            
            .pokemon-detail-img {
                width: 100px;
                height: 100px;
                border-radius: 50%;
                border: 4px solid #e74c3c;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 1rem;
                padding: 1.5rem;
            }
            
            .moves-section {
                padding: 1.5rem;
            }
            
            .move-item {
                padding: 1rem;
                background: #f8f9fa;
                border-radius: 4px;
                margin-bottom: 0.5rem;
            }
        `;
        document.head.appendChild(style);
    }
}

function healPokemon(index) {
    const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
    const pokemon = gameData.player?.pokemons?.[index];
    
    if (!pokemon) {
        game.showNotification('Покемон не найден!', 'error');
        return;
    }
    
    if (pokemon.currentHp < pokemon.stats.hp) {
        const inventory = gameData.inventory || {};
        const potions = inventory.healing || {};
        
        if (potions.potion > 0) {
            potions.potion--;
            pokemon.currentHp = Math.min(pokemon.stats.hp, pokemon.currentHp + 20);
            
            localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
            profileManager.loadTeam();
            profileManager.loadInventory();
            profileManager.loadProfile();
            
            game.showNotification(`${getPokemonData(pokemon.id)?.name} восстановил 20 HP!`, 'success');
        } else {
            game.showNotification('Нет зелий для лечения!', 'error');
        }
    } else {
        game.showNotification('Покемон уже имеет полное HP!', 'info');
    }
}

// Initialize profile manager
const profileManager = new ProfileManager();