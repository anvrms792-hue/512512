// Улучшенная боевая система
let currentBattle = null;
let battleLog = [];

class BattleSystem {
    constructor(playerPokemon, wildPokemon) {
        this.playerPokemon = playerPokemon;
        this.wildPokemon = wildPokemon;
        this.turn = 'player';
        this.phase = 'battle'; // battle, catching, ended
        this.battleLog = [];
    }
    
    // Ход игрока
    playerTurn(moveIndex) {
        if (this.turn !== 'player' || this.phase !== 'battle') return;
        
        const playerData = getPokemonData(this.playerPokemon.id);
        const move = playerData.moves[moveIndex];
        
        if (!move) {
            this.addLog('Неверная атака!');
            return;
        }
        
        // Проверка PP
        if (this.playerPokemon.movePP[move.name] <= 0) {
            this.addLog('Нет PP для этой атаки!');
            return;
        }
        
        // Использование PP
        this.playerPokemon.movePP[move.name]--;
        
        // Расчет урона
        const effectiveness = getTypeEffectiveness(move.type, getPokemonData(this.wildPokemon.id).type);
        const damage = this.calculateDamage(move, this.playerPokemon, this.wildPokemon, effectiveness);
        
        // Применение урона
        this.wildPokemon.currentHp = Math.max(0, this.wildPokemon.currentHp - damage);
        
        // Логирование
        this.addLog(`${playerData.name} использует ${move.name}!`);
        const effectivenessInfo = getEffectivenessText(effectiveness);
        if (effectivenessInfo.text) {
            this.addLog(effectivenessInfo.text, effectivenessInfo.class);
        }
        
        // Проверка победы
        if (this.wildPokemon.currentHp <= 0) {
            this.wildPokemon.currentHp = 0;
            this.addLog(`Дикий ${getPokemonData(this.wildPokemon.id).name} повержен!`, 'victory');
            this.endBattle('win');
            return;
        }
        
        // Ход противника
        this.turn = 'enemy';
        setTimeout(() => this.enemyTurn(), 1500);
    }
    
    // Ход противника
    enemyTurn() {
        if (this.phase !== 'battle') return;
        
        const wildData = getPokemonData(this.wildPokemon.id);
        const availableMoves = wildData.moves.filter(move => 
            !this.wildPokemon.movePP || this.wildPokemon.movePP[move.name] > 0
        );
        
        if (availableMoves.length === 0) {
            this.addLog(`${wildData.name} не может атаковать!`);
            this.turn = 'player';
            return;
        }
        
        const move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        const effectiveness = getTypeEffectiveness(move.type, getPokemonData(this.playerPokemon.id).type);
        const damage = this.calculateDamage(move, this.wildPokemon, this.playerPokemon, effectiveness);
        
        // Применение урона
        this.playerPokemon.currentHp = Math.max(0, this.playerPokemon.currentHp - damage);
        
        // Логирование
        this.addLog(`Дикий ${wildData.name} использует ${move.name}!`);
        const effectivenessInfo = getEffectivenessText(effectiveness);
        if (effectivenessInfo.text) {
            this.addLog(effectivenessInfo.text, effectivenessInfo.class);
        }
        
        // Проверка поражения
        if (this.playerPokemon.currentHp <= 0) {
            this.playerPokemon.currentHp = 0;
            this.addLog(`${getPokemonData(this.playerPokemon.id).name} повержен!`, 'defeat');
            this.endBattle('lose');
            return;
        }
        
        this.turn = 'player';
    }
    
    // Расчет урона
    calculateDamage(move, attacker, defender, effectiveness) {
        if (move.power === 0) return 0;
        
        const level = attacker.level;
        const isSpecial = move.category === 'special';
        const attack = isSpecial ? attacker.stats.specialAttack : attacker.stats.attack;
        const defense = isSpecial ? defender.stats.specialDefense : defender.stats.defense;
        
        let damage = Math.floor((2 * level + 10) / 250 * (attack / defense) * move.power + 2);
        damage = Math.floor(damage * effectiveness);
        
        // Случайный разброс 0.85 - 1.0
        damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
        
        // Критический удар (6.25% шанс)
        if (Math.random() < 0.0625) {
            damage = Math.floor(damage * 1.5);
            this.addLog('Критический удар!', 'critical');
        }
        
        return Math.max(1, damage);
    }
    
    // Попытка побега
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
    
    // Попытка поимки
    attemptCatch(ballType = 'normal') {
        this.phase = 'catching';
        
        const hpPercent = this.wildPokemon.currentHp / this.wildPokemon.stats.hp;
        const catchRate = calculateCatchRate(this.wildPokemon.id, hpPercent, ballType);
        const catchChance = getCatchChance(catchRate);
        
        this.addLog(`Использован ${ballType === 'normal' ? 'Покебол' : ballType === 'great' ? 'Супербол' : 'Ультрабол'}!`);
        
        // Анимация покебола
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
    
    // Анимация покебола
    animatePokeball() {
        const battleField = document.querySelector('.battle-field');
        const pokeball = document.createElement('div');
        pokeball.className = 'pokeball-throw';
        pokeball.innerHTML = '🎯';
        
        battleField.appendChild(pokeball);
        
        setTimeout(() => {
            pokeball.remove();
        }, 1800);
    }
    
    // Поймать покемона
    catchPokemon() {
        const newPokemon = {
            id: this.wildPokemon.id,
            level: this.wildPokemon.level,
            experience: 0,
            stats: this.wildPokemon.stats,
            currentHp: this.wildPokemon.stats.hp,
            movePP: {}
        };
        
        // Инициализация PP для атак
        const pokemonData = getPokemonData(this.wildPokemon.id);
        pokemonData.moves.forEach(move => {
            newPokemon.movePP[move.name] = move.pp;
        });
        
        // Добавление в команду
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (!gameData.player) gameData.player = {};
        if (!gameData.player.pokemons) gameData.player.pokemons = [];
        gameData.player.pokemons.push(newPokemon);
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        
        setTimeout(() => {
            window.location.href = 'map.html';
        }, 3000);
    }
    
    // Завершение битвы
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
    
    // Расчет опыта
    calculateExperience() {
        const baseExp = this.wildPokemon.level * 10;
        const trainerBonus = 1.5;
        return Math.floor(baseExp * trainerBonus);
    }
    
    // Получение опыта
    gainExperience(exp) {
        this.playerPokemon.experience += exp;
        const expForNextLevel = this.playerPokemon.level * 100;
        
        if (this.playerPokemon.experience >= expForNextLevel) {
            this.levelUp();
        }
        
        // Сохранение прогресса
        this.savePlayerProgress();
    }
    
    // Повышение уровня
    levelUp() {
        this.playerPokemon.level++;
        this.playerPokemon.experience = 0;
        this.playerPokemon.stats = calculateStats(this.playerPokemon.id, this.playerPokemon.level);
        this.playerPokemon.currentHp = this.playerPokemon.stats.hp;
        
        this.addLog(`${getPokemonData(this.playerPokemon.id).name} повысил уровень до ${this.playerPokemon.level}!`, 'level-up');
        
        // Проверка эволюции
        this.checkEvolution();
    }
    
    // Проверка эволюции
    checkEvolution() {
        const pokemonData = getPokemonData(this.playerPokemon.id);
        if (pokemonData.evolution && pokemonData.evolution.level > 0) {
            if (this.playerPokemon.level >= pokemonData.evolution.level) {
                this.addLog(`Что? ${getPokemonData(this.playerPokemon.id).name} эволюционирует!`, 'evolution');
                // Здесь можно добавить логику эволюции
            }
        }
    }
    
    // Сохранение прогресса
    savePlayerProgress() {
        const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
        if (gameData.player && gameData.player.pokemons) {
            const pokemonIndex = gameData.player.pokemons.findIndex(p => p.id === this.playerPokemon.id);
            if (pokemonIndex !== -1) {
                gameData.player.pokemons[pokemonIndex] = this.playerPokemon;
                localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
            }
        }
    }
    
    // Добавление записи в лог
    addLog(message, className = '') {
        this.battleLog.push({ message, className });
        updateBattleLog();
    }
    
    // Получение лога
    getLog() {
        return this.battleLog;
    }
}

// Глобальные функции для битвы
function initBattle() {
    const wildPokemonData = JSON.parse(localStorage.getItem('wildPokemon'));
    const gameData = JSON.parse(localStorage.getItem('pokemonGameData') || '{}');
    const playerPokemon = gameData.player?.pokemons?.[0];
    
    if (!wildPokemonData || !playerPokemon) {
        window.location.href = 'map.html';
        return;
    }
    
    // Инициализация PP для атак если их нет
    if (!playerPokemon.movePP) {
        playerPokemon.movePP = {};
        const playerData = getPokemonData(playerPokemon.id);
        playerData.moves.forEach(move => {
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
            showGameNotification('Недостаточно покеболов!', 'error');
        }
    }
}

function updateBattleUI() {
    if (!currentBattle) return;
    
    const wildData = getPokemonData(currentBattle.wildPokemon.id);
    const playerData = getPokemonData(currentBattle.playerPokemon.id);
    
    // Обновление информации о диком покемоне
    const enemyHpPercent = (currentBattle.wildPokemon.currentHp / currentBattle.wildPokemon.stats.hp) * 100;
    document.querySelector('.enemy-pokemon h3').textContent = wildData.name;
    document.querySelector('.enemy-pokemon .health-fill').style.width = `${enemyHpPercent}%`;
    document.querySelector('.enemy-pokemon span').textContent = 
        `HP: ${currentBattle.wildPokemon.currentHp}/${currentBattle.wildPokemon.stats.hp} Lv.${currentBattle.wildPokemon.level}`;
    
    // Обновление информации о покемоне игрока
    const playerHpPercent = (currentBattle.playerPokemon.currentHp / currentBattle.playerPokemon.stats.hp) * 100;
    document.querySelector('.player-pokemon h3').textContent = playerData.name;
    document.querySelector('.player-pokemon .health-fill').style.width = `${playerHpPercent}%`;
    document.querySelector('.player-pokemon span').textContent = 
        `HP: ${currentBattle.playerPokemon.currentHp}/${currentBattle.playerPokemon.stats.hp} Lv.${currentBattle.playerPokemon.level}`;
    
    // Обновление атак
    updateBattleMoves();
    
    // Обновление лога
    updateBattleLog();
    
    // Обновление фазы битвы
    updateBattlePhase();
}

function updateBattleMoves() {
    const movesContainer = document.querySelector('.action-buttons');
    if (!movesContainer || !currentBattle) return;
    
    const pokemonData = getPokemonData(currentBattle.playerPokemon.id);
    let movesHtml = '';
    
    pokemonData.moves.forEach((move, index) => {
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
    inventoryModal.innerHTML = `
        <div class="modal-content">
            <h3>Инвентарь</h3>
            <div class="inventory-modal-grid">
                ${gameInventory.displayInventory()}
            </div>
            <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">Закрыть</button>
        </div>
    `;
    
    document.body.appendChild(inventoryModal);
}