class BattleSystem {
    constructor(playerPokemon, wildPokemon) {
        this.playerPokemon = playerPokemon;
        this.wildPokemon = wildPokemon;
        this.turn = 'player';
        this.phase = 'battle';
        this.battleLog = [];
    }

    playerTurn(moveIndex) {
        if (this.turn !== 'player' || this.phase !== 'battle') return;

        const playerData = getPokemonData(this.playerPokemon.id);
        const move = playerData?.moves?.[moveIndex];
        
        if (!move) {
            this.addLog('Неверная атака!');
            return;
        }

        if (this.playerPokemon.movePP[move.name] <= 0) {
            this.addLog('Нет PP для этой атаки!');
            return;
        }

        this.playerPokemon.movePP[move.name]--;
        const effectiveness = getTypeEffectiveness(move.type, getPokemonData(this.wildPokemon.id)?.type || []);
        const damage = this.calculateDamage(move, this.playerPokemon, this.wildPokemon, effectiveness);
        
        this.wildPokemon.currentHp = Math.max(0, this.wildPokemon.currentHp - damage);
        
        this.addLog(`${playerData.name} использует ${move.name}!`);
        const effectivenessInfo = getEffectivenessText(effectiveness);
        if (effectivenessInfo.text) {
            this.addLog(effectivenessInfo.text, effectivenessInfo.class);
        }

        if (this.wildPokemon.currentHp <= 0) {
            this.wildPokemon.currentHp = 0;
            this.addLog(`Дикий ${getPokemonData(this.wildPokemon.id)?.name} повержен!`, 'victory');
            this.endBattle('win');
            return;
        }

        this.turn = 'enemy';
        setTimeout(() => this.enemyTurn(), 1500);
    }

    enemyTurn() {
        if (this.phase !== 'battle') return;

        const wildData = getPokemonData(this.wildPokemon.id);
        const availableMoves = wildData?.moves?.filter(move => 
            !this.wildPokemon.movePP || this.wildPokemon.movePP[move.name] > 0
        ) || [];

        if (availableMoves.length === 0) {
            this.addLog(`${wildData?.name} не может атаковать!`);
            this.turn = 'player';
            return;
        }

        const move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        const effectiveness = getTypeEffectiveness(move.type, getPokemonData(this.playerPokemon.id)?.type || []);
        const damage = this.calculateDamage(move, this.wildPokemon, this.playerPokemon, effectiveness);
        
        this.playerPokemon.currentHp = Math.max(0, this.playerPokemon.currentHp - damage);
        
        this.addLog(`Дикий ${wildData?.name} использует ${move.name}!`);
        const effectivenessInfo = getEffectivenessText(effectiveness);
        if (effectivenessInfo.text) {
            this.addLog(effectivenessInfo.text, effectivenessInfo.class);
        }

        if (this.playerPokemon.currentHp <= 0) {
            this.playerPokemon.currentHp = 0;
            this.addLog(`${getPokemonData(this.playerPokemon.id)?.name} повержен!`, 'defeat');
            this.endBattle('lose');
            return;
        }

        this.turn = 'player';
    }

    calculateDamage(move, attacker, defender, effectiveness) {
        if (move.power === 0) return 0;
        
        const level = attacker.level;
        const isSpecial = move.category === 'special';
        const attack = isSpecial ? attacker.stats.specialAttack : attacker.stats.attack;
        const defense = isSpecial ? defender.stats.specialDefense : defender.stats.defense;
        
        let damage = Math.floor((2 * level + 10) / 250 * (attack / defense) * move.power + 2);
        damage = Math.floor(damage * effectiveness);
        damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
        
        if (Math.random() < 0.0625) {
            damage = Math.floor(damage * 1.5);
            this.addLog('Критический удар!', 'critical');
        }
        
        return Math.max(1, damage);
    }

    attemptEscape() {
        const playerSpeed = this.playerPokemon.stats.speed;
        const wildSpeed = this.wildPokemon.stats.speed;
        
        if (playerSpeed > wildSpeed) {
            this.addLog('Успешный побег!');
            this.endBattle('escape');
        } else {
            const escapeChance = (playerSpeed * 128) / wildSpeed + 30;
            if (Math.random() * 100 < escapeChance) {
                this.addLog('Успешный побег!');
                this.endBattle('escape');
            } else {
                this.addLog('Не удалось сбежать!');
                this.turn = 'enemy';
                setTimeout(() => this.enemyTurn(), 1000);
            }
        }
    }

    attemptCatch(ballType = 'normal') {
        this.phase = 'catching';
        
        const hpPercent = this.wildPokemon.currentHp / this.wildPokemon.stats.hp;
        const catchRate = calculateCatchRate(this.wildPokemon.id, hpPercent, ballType);
        const catchChance = getCatchChance(catchRate);
        
        this.addLog(`Использован ${this.getBallName(ballType)}!`);
        this.animatePokeball();

        setTimeout(() => {
            if (Math.random() < catchChance) {
                this.addLog('Ура! Покемон пойман!', 'success');
                this.catchPokemon();
            } else {
                this.addLog('Покемон вырвался!');
                this.phase = 'battle';
                this.turn = 'enemy';
                setTimeout(() => this.enemyTurn(), 1500);
            }
        }, 2000);
    }

    getBallName(ballType) {
        const names = {
            'normal': 'Покебол',
            'great': 'Супербол', 
            'ultra': 'Ультрабол'
        };
        return names[ballType] || 'Покебол';
    }

    animatePokeball() {
        const battleField = document.querySelector('.battle-field');
        const pokeball = document.createElement('div');
        pokeball.className = 'pokeball-throw';
        pokeball.innerHTML = '🎯';
        pokeball.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            font-size: 3rem;
            animation: throwBall 1.5s ease-in-out;
            z-index: 100;
        `;
        
        battleField.appendChild(pokeball);
        setTimeout(() => pokeball.remove(), 1800);
    }

    catchPokemon() {
        const newPokemon = {
            id: this.wildPokemon.id,
            level: this.wildPokemon.level,
            experience: 0,
            stats: this.wildPokemon.stats,
            currentHp: this.wildPokemon.stats.hp,
            movePP: {}
        };
        
        const pokemonData = getPokemonData(this.wildPokemon.id);
        pokemonData?.moves?.forEach(move => {
            newPokemon.movePP[move.name] = move.pp;
        });
        
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (!gameData.player) gameData.player = {};
        if (!gameData.player.pokemons) gameData.player.pokemons = [];
        gameData.player.pokemons.push(newPokemon);
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        
        setTimeout(() => {
            window.location.href = 'map.html';
        }, 3000);
    }

    endBattle(result) {
        this.phase = 'ended';
        
        if (result === 'win') {
            const expGain = this.calculateExperience();
            this.addLog(`Получено ${expGain} опыта!`, 'experience');
            this.gainExperience(expGain);
        }
        
        setTimeout(() => {
            if (result === 'win' && gameInventory.getItemCount('pokeballs', 'normal') > 0) {
                this.phase = 'catching';
                this.addLog('Хотите попробовать поймать покемона?', 'info');
            } else {
                window.location.href = 'map.html';
            }
        }, 3000);
    }

    calculateExperience() {
        return Math.floor(this.wildPokemon.level * 10 * 1.5);
    }

    gainExperience(exp) {
        this.playerPokemon.experience += exp;
        const expForNextLevel = this.playerPokemon.level * 100;
        
        if (this.playerPokemon.experience >= expForNextLevel) {
            this.levelUp();
        }
        
        this.savePlayerProgress();
    }

    levelUp() {
        this.playerPokemon.level++;
        this.playerPokemon.experience = 0;
        this.playerPokemon.stats = gameEngine.calculateStats(this.playerPokemon.id, this.playerPokemon.level);
        this.playerPokemon.currentHp = this.playerPokemon.stats.hp;
        
        this.addLog(`${getPokemonData(this.playerPokemon.id)?.name} повысил уровень до ${this.playerPokemon.level}!`, 'level-up');
    }

    savePlayerProgress() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (gameData.player?.pokemons) {
            const pokemonIndex = gameData.player.pokemons.findIndex(p => p.id === this.playerPokemon.id);
            if (pokemonIndex !== -1) {
                gameData.player.pokemons[pokemonIndex] = this.playerPokemon;
                localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
            }
        }
    }

    addLog(message, className = '') {
        this.battleLog.push({ message, className });
        updateBattleLog();
    }

    getLog() {
        return this.battleLog;
    }
}

// Global battle variables
let currentBattle = null;

// Battle UI functions
function initBattle() {
    const wildPokemonData = JSON.parse(localStorage.getItem('wildPokemon'));
    const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
    const playerPokemon = gameData.player?.pokemons?.[0];
    
    if (!wildPokemonData || !playerPokemon) {
        window.location.href = 'map.html';
        return;
    }
    
    if (!playerPokemon.movePP) {
        playerPokemon.movePP = {};
        const playerData = getPokemonData(playerPokemon.id);
        playerData?.moves?.forEach(move => {
            playerPokemon.movePP[move.name] = move.pp;
        });
    }
    
    currentBattle = new BattleSystem(playerPokemon, wildPokemonData);
    updateBattleUI();
}

function useMove(moveIndex) {
    if (currentBattle) {
        currentBattle.playerTurn(moveIndex);
        updateBattleUI();
    }
}

function runAway() {
    if (currentBattle) {
        currentBattle.attemptEscape();
    }
}

function attemptCatch(ballType = 'normal') {
    if (currentBattle && currentBattle.phase === 'catching') {
        if (gameInventory.useItem('pokeballs', ballType)) {
            currentBattle.attemptCatch(ballType);
        } else {
            game.showNotification('Недостаточно покеболов!', 'error');
        }
    }
}

function updateBattleUI() {
    if (!currentBattle) return;
    
    const wildData = getPokemonData(currentBattle.wildPokemon.id);
    const playerData = getPokemonData(currentBattle.playerPokemon.id);
    
    // Enemy Pokemon
    const enemyHpPercent = (currentBattle.wildPokemon.currentHp / currentBattle.wildPokemon.stats.hp) * 100;
    const enemyNameElement = document.querySelector('.enemy-pokemon h3');
    const enemyHealthFill = document.querySelector('.enemy-pokemon .health-fill');
    const enemyHpText = document.querySelector('.enemy-pokemon span');
    
    if (enemyNameElement) enemyNameElement.textContent = wildData?.name || 'Покемон';
    if (enemyHealthFill) enemyHealthFill.style.width = `${enemyHpPercent}%`;
    if (enemyHpText) {
        enemyHpText.textContent = `HP: ${currentBattle.wildPokemon.currentHp}/${currentBattle.wildPokemon.stats.hp} Lv.${currentBattle.wildPokemon.level}`;
    }
    
    // Player Pokemon
    const playerHpPercent = (currentBattle.playerPokemon.currentHp / currentBattle.playerPokemon.stats.hp) * 100;
    const playerNameElement = document.querySelector('.player-pokemon h3');
    const playerHealthFill = document.querySelector('.player-pokemon .health-fill');
    const playerHpText = document.querySelector('.player-pokemon span');
    
    if (playerNameElement) playerNameElement.textContent = playerData?.name || 'Покемон';
    if (playerHealthFill) playerHealthFill.style.width = `${playerHpPercent}%`;
    if (playerHpText) {
        playerHpText.textContent = `HP: ${currentBattle.playerPokemon.currentHp}/${currentBattle.playerPokemon.stats.hp} Lv.${currentBattle.playerPokemon.level}`;
    }
    
    updateBattleMoves();
    updateBattleLog();
    updateBattlePhase();
}

function updateBattleMoves() {
    const movesContainer = document.querySelector('.action-buttons');
    if (!movesContainer || !currentBattle) return;
    
    const pokemonData = getPokemonData(currentBattle.playerPokemon.id);
    let movesHtml = '';
    
    pokemonData?.moves?.forEach((move, index) => {
        const ppLeft = currentBattle.playerPokemon.movePP[move.name] || move.pp;
        const ppPercent = (ppLeft / move.pp) * 100;
        const ppColor = ppPercent > 50 ? 'green' : ppPercent > 25 ? 'orange' : 'red';
        
        movesHtml += `
            <button class="btn battle-btn" onclick="useMove(${index})" ${ppLeft <= 0 ? 'disabled' : ''}>
                ${move.name}<br>
                <small>${move.type} • ${move.power || '--'}</small><br>
                <small style="color: ${ppColor}">PP: ${ppLeft}/${move.pp}</small>
            </button>
        `;
    });
    
    movesHtml += `
        <button class="btn battle-btn" onclick="showInventory()">Предмет</button>
        <button class="btn battle-btn" onclick="runAway()">Бежать</button>
    `;
    
    movesContainer.innerHTML = movesHtml;
}

function updateBattleLog() {
    const battleLogElement = document.getElementById('battle-log');
    if (!battleLogElement || !currentBattle) return;
    
    const logs = currentBattle.getLog();
    battleLogElement.innerHTML = '';
    
    logs.slice(-10).forEach(log => {
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${log.className}`;
        logEntry.textContent = log.message;
        battleLogElement.appendChild(logEntry);
    });
    
    battleLogElement.scrollTop = battleLogElement.scrollHeight;
}

function updateBattlePhase() {
    if (!currentBattle) return;
    
    const battleMessage = document.getElementById('battle-message');
    if (battleMessage) {
        if (currentBattle.phase === 'catching') {
            battleMessage.textContent = 'Используйте покебол!';
            document.querySelector('.action-buttons').innerHTML = `
                <button class="btn battle-btn" onclick="attemptCatch('normal')">Покебол</button>
                <button class="btn battle-btn" onclick="attemptCatch('great')">Супербол</button>
                <button class="btn battle-btn" onclick="attemptCatch('ultra')">Ультрабол</button>
            `;
        } else if (currentBattle.phase === 'ended') {
            battleMessage.textContent = 'Битва завершена!';
        } else {
            battleMessage.textContent = currentBattle.turn === 'player' ? 'Ваш ход!' : 'Ход противника!';
        }
    }
}

function showInventory() {
    const inventoryModal = document.createElement('div');
    inventoryModal.className = 'inventory-modal';
    inventoryModal.style.cssText = `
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
    `;
    
    inventoryModal.innerHTML = `
        <div class="modal-content" style="background: white; padding: 2rem; border-radius: 8px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
            <h3>Инвентарь</h3>
            <div class="inventory-modal-grid">
                ${gameInventory.displayInventory()}
            </div>
            <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()" style="margin-top: 1rem;">Закрыть</button>
        </div>
    `;
    
    document.body.appendChild(inventoryModal);
}