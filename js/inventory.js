class Inventory {
    constructor() {
        this.items = {
            pokeballs: { normal: 10, great: 3, ultra: 1 },
            healing: { potion: 5, superPotion: 2, hyperPotion: 0 },
            status: { antidote: 3, paralyzeHeal: 3, awaken: 3 },
            battle: { xAttack: 1, xDefense: 1, xSpeed: 1 }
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

    save() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        gameData.inventory = this.items;
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
    }

    load() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (gameData.inventory) {
            this.items = gameData.inventory;
        }
    }

    updateDisplay() {
        if (window.location.pathname.includes('profile.html')) {
            profileManager.loadInventory();
        }
    }

    displayInventory() {
        return `
            <div class="inventory-section">
                <h3>📦 Покеболы</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="usePokeball('normal')">
                        <span>Покебол: ${this.items.pokeballs.normal}</span>
                        <small>Шанс: ×1</small>
                    </div>
                    <div class="inventory-item" onclick="usePokeball('great')">
                        <span>Супербол: ${this.items.pokeballs.great}</span>
                        <small>Шанс: ×1.5</small>
                    </div>
                    <div class="inventory-item" onclick="usePokeball('ultra')">
                        <span>Ультрабол: ${this.items.pokeballs.ultra}</span>
                        <small>Шанс: ×2</small>
                    </div>
                </div>
            </div>
            
            <div class="inventory-section">
                <h3>💊 Лечение</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="useHealingItem('potion')">
                        <span>Зелье: ${this.items.healing.potion}</span>
                        <small>+20 HP</small>
                    </div>
                    <div class="inventory-item" onclick="useHealingItem('superPotion')">
                        <span>Суперзелье: ${this.items.healing.superPotion}</span>
                        <small>+50 HP</small>
                    </div>
                    <div class="inventory-item" onclick="useHealingItem('hyperPotion')">
                        <span>Гиперзелье: ${this.items.healing.hyperPotion}</span>
                        <small>+200 HP</small>
                    </div>
                </div>
            </div>
            
            <div class="inventory-section">
                <h3>🎯 Статусы</h3>
                <div class="inventory-grid">
                    <div class="inventory-item" onclick="useStatusItem('antidote')">
                        <span>Антидот: ${this.items.status.antidote}</span>
                        <small>Лечит отравление</small>
                    </div>
                    <div class="inventory-item" onclick="useStatusItem('paralyzeHeal')">
                        <span>Парализа-Хил: ${this.items.status.paralyzeHeal}</span>
                        <small>Лечит паралич</small>
                    </div>
                    <div class="inventory-item" onclick="useStatusItem('awaken')">
                        <span>Пробуждение: ${this.items.status.awaken}</span>
                        <small>Будит покемона</small>
                    </div>
                </div>
            </div>
        `;
    }
}

// Global inventory functions
function usePokeball(ballType) {
    if (currentBattle && currentBattle.phase === 'catching') {
        if (gameInventory.useItem('pokeballs', ballType)) {
            attemptCatch(ballType);
        } else {
            game.showNotification('Недостаточно покеболов!', 'error');
        }
    }
}

function useHealingItem(item) {
    if (currentBattle && currentBattle.playerPokemon) {
        const healAmount = {
            potion: 20,
            superPotion: 50,
            hyperPotion: 200
        }[item] || 20;
        
        if (gameInventory.useItem('healing', item)) {
            const newHp = Math.min(
                currentBattle.playerPokemon.stats.hp,
                currentBattle.playerPokemon.currentHp + healAmount
            );
            currentBattle.playerPokemon.currentHp = newHp;
            
            game.showNotification(`Использовано ${item}. Восстановлено HP!`, 'success');
            updateBattleUI();
        }
    }
}

function useStatusItem(item) {
    if (gameInventory.useItem('status', item)) {
        game.showNotification(`Использовано ${item}. Статус излечен!`, 'success');
    }
}

// Initialize global inventory
const gameInventory = new Inventory();