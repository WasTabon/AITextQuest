export class UIManager {
    constructor(aiManager, onSendMessage) {
        this.aiManager = aiManager;
        this.onSendMessage = onSendMessage;
        
        this.chatMessages = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.chatSend = document.getElementById('chat-send');
        
        this.questCount = document.getElementById('quest-count');
        this.location = document.getElementById('location');
        this.health = document.getElementById('health');
        
        this.initEventListeners();
    }
    
    initEventListeners() {
        this.chatSend.addEventListener('click', () => this.sendMessage());
        
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && document.activeElement !== this.chatInput) {
                e.preventDefault();
                this.chatInput.focus();
            }
        });
    }
    
    async sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        this.addMessage('user', message);
        this.chatInput.value = '';
        
        this.setLoading(true);
        
        try {
            const response = await this.onSendMessage(message);
            this.addMessage('assistant', response);
        } catch (error) {
            this.addMessage('error', `Помилка: ${error.message}`);
        } finally {
            this.setLoading(false);
        }
    }
    
    addMessage(type, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        if (type === 'user') {
            messageDiv.innerHTML = `<div class="message-label">Ви:</div>${content}`;
        } else if (type === 'assistant') {
            messageDiv.innerHTML = `<div class="message-label">Dungeon Master:</div>${content}`;
        } else if (type === 'system') {
            messageDiv.innerHTML = content;
        } else if (type === 'error') {
            messageDiv.className = 'message error-message';
            messageDiv.innerHTML = content;
        }
        
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    setLoading(loading) {
        this.chatSend.disabled = loading;
        this.chatInput.disabled = loading;
        
        if (loading) {
            this.chatSend.textContent = '⏳';
        } else {
            this.chatSend.textContent = '📤';
        }
    }
    
    updateGameStatus(gameState) {
        this.questCount.textContent = gameState.quests.length;
        this.location.textContent = gameState.location;
        this.health.textContent = gameState.playerHealth;
        
        if (gameState.playerHealth <= 30) {
            this.health.style.color = '#e94560';
        } else if (gameState.playerHealth <= 60) {
            this.health.style.color = '#f39c12';
        } else {
            this.health.style.color = '#2ecc71';
        }
    }
    
    showSystemMessage(message) {
        this.addMessage('system', `⚡ ${message}`);
    }
    
    showApiKeyModal(onSubmit) {
        const modal = document.getElementById('api-key-modal');
        const input = document.getElementById('api-key-input');
        const button = document.getElementById('start-game');
        
        button.onclick = () => {
            const key = input.value.trim();
            if (key) {
                modal.classList.add('hidden');
                onSubmit(key);
            } else {
                alert('Будь ласка, введіть API ключ');
            }
        };
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                button.click();
            }
        });
    }
    
    hideApiKeyModal() {
        const modal = document.getElementById('api-key-modal');
        modal.classList.add('hidden');
    }
}
