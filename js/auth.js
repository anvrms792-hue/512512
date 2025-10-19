class AuthSystem {
    constructor() {
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.initTabs();
            this.initForms();
        });
    }

    initTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const authForms = document.querySelectorAll('.auth-form');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.dataset.tab;
                
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                authForms.forEach(form => {
                    form.classList.remove('active');
                    if (form.id === `${targetTab}-form`) {
                        form.classList.add('active');
                    }
                });
            });
        });
    }

    initForms() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
        
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
    }

    handleLogin() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        if (!this.validateEmail(email)) {
            this.showError('Пожалуйста, введите корректный email');
            return;
        }
        
        if (password.length < 6) {
            this.showError('Пароль должен содержать минимум 6 символов');
            return;
        }
        
        // Simulate login
        const userData = {
            id: Date.now(),
            username: 'Тренер',
            email: email,
            level: 1,
            starter: 'pikachu'
        };
        
        localStorage.setItem('pokemonUser', JSON.stringify(userData));
        this.showSuccess('Вход выполнен успешно!');
        
        setTimeout(() => {
            window.location.href = 'map.html';
        }, 1000);
    }

    handleRegister() {
        const username = document.getElementById('reg-username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const starter = document.querySelector('input[name="starter"]:checked').value;
        
        if (username.length < 3) {
            this.showError('Имя тренера должно содержать минимум 3 символа');
            return;
        }
        
        if (!this.validateEmail(email)) {
            this.showError('Пожалуйста, введите корректный email');
            return;
        }
        
        if (password.length < 6) {
            this.showError('Пароль должен содержать минимум 6 символов');
            return;
        }
        
        const userData = {
            id: Date.now(),
            username: username,
            email: email,
            level: 1,
            starter: starter,
            registeredAt: new Date().toISOString()
        };
        
        localStorage.setItem('pokemonUser', JSON.stringify(userData));
        
        const gameData = {
            player: {
                username: username,
                level: 1,
                experience: 0,
                pokemons: [],
                battlesWon: 0,
                currentLocation: 'pallet-town'
            },
            inventory: {
                pokeballs: { normal: 10, great: 3, ultra: 1 },
                healing: { potion: 5, superPotion: 2, hyperPotion: 0 },
                status: { antidote: 3, paralyzeHeal: 3, awaken: 3 }
            }
        };
        
        localStorage.setItem('pokemonGameData', JSON.stringify(gameData));
        this.showSuccess('Аккаунт создан успешно!');
        
        setTimeout(() => {
            window.location.href = 'map.html';
        }, 1500);
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    showError(message) {
        const activeForm = document.querySelector('.auth-form.active');
        let errorDiv = activeForm.querySelector('.error-message');
        
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            activeForm.insertBefore(errorDiv, activeForm.querySelector('button'));
        }
        
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #d32f2f;
            background: #ffebee;
            border: 1px solid #f44336;
            padding: 12px;
            border-radius: 4px;
            margin-bottom: 1rem;
            text-align: center;
        `;
        
        setTimeout(() => errorDiv.remove(), 5000);
    }

    showSuccess(message) {
        game.showNotification(message, 'success');
    }
}

// Initialize auth system
const authSystem = new AuthSystem();

function logout() {
    localStorage.removeItem('pokemonUser');
    window.location.href = 'index.html';
}