class ChatSystem {
    constructor() {
        this.currentChannel = 'general';
        this.messages = [];
        this.onlinePlayers = [];
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            if (window.location.pathname.includes('chat.html')) {
                this.loadMessages();
                this.initChannels();
                this.loadOnlinePlayers();
                this.initChatInput();
            }
        });
    }

    loadMessages() {
        const savedMessages = localStorage.getItem('pokemonChatMessages');
        if (savedMessages) {
            this.messages = JSON.parse(savedMessages);
        } else {
            this.messages = [
                {
                    channel: 'general',
                    username: 'Система',
                    message: 'Добро пожаловать в общий чат!',
                    timestamp: new Date().toISOString(),
                    type: 'system'
                }
            ];
            this.saveMessages();
        }
        
        this.displayMessages(this.currentChannel);
    }

    initChannels() {
        const channels = document.querySelectorAll('.channel');
        
        channels.forEach(channel => {
            channel.addEventListener('click', () => {
                channels.forEach(c => c.classList.remove('active'));
                channel.classList.add('active');
                
                this.currentChannel = channel.dataset.channel;
                this.updateChannelDisplay();
                this.loadChannelMessages(this.currentChannel);
            });
        });
    }

    updateChannelDisplay() {
        const channelNames = {
            'general': 'Общий чат',
            'help': 'Помощь',
            'trade': 'Торговля',
            'local': 'Локальный чат'
        };
        
        const currentChannelElement = document.getElementById('current-channel');
        if (currentChannelElement) {
            currentChannelElement.textContent = channelNames[this.currentChannel] || this.currentChannel;
        }
    }

    loadChannelMessages(channel) {
        this.displayMessages(channel);
    }

    displayMessages(channel) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;
        
        const channelMessages = this.messages.filter(msg => msg.channel === channel);
        
        chatMessages.innerHTML = '';
        
        channelMessages.forEach(msg => {
            const messageElement = document.createElement('div');
            messageElement.className = `message ${msg.type}`;
            
            if (msg.type === 'system') {
                messageElement.innerHTML = `
                    <span class="message-time">${this.formatTime(msg.timestamp)}</span>
                    <span class="message-text">${msg.message}</span>
                `;
            } else {
                const isOwnMessage = msg.username === JSON.parse(localStorage.getItem('pokemonUser') || '{}').username;
                messageElement.className += isOwnMessage ? ' own-message' : '';
                
                messageElement.innerHTML = `
                    <span class="message-time">${this.formatTime(msg.timestamp)}</span>
                    <span class="username">${msg.username}:</span>
                    <span class="message-text">${msg.message}</span>
                `;
            }
            
            chatMessages.appendChild(messageElement);
        });
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }

    initChatInput() {
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }
    }

    sendMessage() {
        const chatInput = document.getElementById('chat-input');
        const messageText = chatInput.value.trim();
        
        if (!messageText) return;
        
        const userData = JSON.parse(localStorage.getItem('pokemonUser') || '{}');
        const username = userData.username || 'Тренер';
        
        const newMessage = {
            channel: this.currentChannel,
            username: username,
            message: this.filterMessage(messageText),
            timestamp: new Date().toISOString(),
            type: 'user'
        };
        
        this.messages.push(newMessage);
        this.saveMessages();
        chatInput.value = '';
        this.displayMessages(this.currentChannel);
        
        if (this.currentChannel === 'general' && Math.random() > 0.7) {
            this.simulateBotResponse();
        }
    }

    filterMessage(message) {
        const badWords = ['плохоеслово1', 'плохоеслово2'];
        let filteredMessage = message;
        
        badWords.forEach(word => {
            const regex = new RegExp(word, 'gi');
            filteredMessage = filteredMessage.replace(regex, '*'.repeat(word.length));
        });
        
        return filteredMessage;
    }

    saveMessages() {
        if (this.messages.length > 100) {
            this.messages = this.messages.slice(-100);
        }
        localStorage.setItem('pokemonChatMessages', JSON.stringify(this.messages));
    }

    simulateBotResponse() {
        const botResponses = [
            "Кто-нибудь хочет обменяться покемонами?",
            "Я только что поймал редкого покемона!",
            "Есть советы по прохождению Леса Вердиант?"
        ];
        
        const botNames = ['Тренер Макс', 'Тренер Лиза', 'Тренер Джон'];
        
        setTimeout(() => {
            const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
            const randomName = botNames[Math.floor(Math.random() * botNames.length)];
            
            const botMessage = {
                channel: this.currentChannel,
                username: randomName,
                message: randomResponse,
                timestamp: new Date().toISOString(),
                type: 'user'
            };
            
            this.messages.push(botMessage);
            this.saveMessages();
            this.displayMessages(this.currentChannel);
        }, 2000);
    }

    loadOnlinePlayers() {
        this.onlinePlayers = [
            { name: 'Тренер Алекс', status: 'online' },
            { name: 'Тренер Мария', status: 'online' },
            { name: 'Тренер Макс', status: 'away' }
        ];
        
        this.updateOnlinePlayersList();
    }

    updateOnlinePlayersList() {
        const onlinePlayersElement = document.querySelector('.online-players');
        if (!onlinePlayersElement) return;
        
        onlinePlayersElement.innerHTML = '';
        
        this.onlinePlayers.forEach(player => {
            const playerElement = document.createElement('div');
            playerElement.className = 'online-player';
            playerElement.innerHTML = `
                <div class="player-status ${player.status}"></div>
                <span>${player.name}</span>
            `;
            
            onlinePlayersElement.appendChild(playerElement);
        });
        
        const onlineCount = this.onlinePlayers.filter(p => p.status === 'online').length;
        const onlineCountElement = document.querySelector('.online-count');
        if (onlineCountElement) {
            onlineCountElement.textContent = `Онлайн: ${onlineCount}`;
        }
    }
}

// Initialize chat system
const chatSystem = new ChatSystem();