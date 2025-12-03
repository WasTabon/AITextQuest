export class AIManager {
    constructor() {
        this.apiKey = null;
        this.conversationHistory = [];
        
        this.model = 'x-ai/grok-4.1-fast:free';
        
        this.gameState = {
            quests: [],
            npcs: [],
            objects: [],
            playerHealth: 100,
            location: "Стартова поляна"
        };
        
        this.tools = [
            {
                type: "function",
                function: {
                    name: "create_quest",
                    description: "Створити новий квест для гравця",
                    parameters: {
                        type: "object",
                        properties: {
                            title: {
                                type: "string",
                                description: "Назва квесту"
                            },
                            description: {
                                type: "string",
                                description: "Опис квесту"
                            },
                            reward: {
                                type: "string",
                                description: "Нагорода за виконання"
                            }
                        },
                        required: ["title", "description", "reward"]
                    }
                }
            },
            {
                type: "function",
                function: {
                    name: "spawn_object",
                    description: "Створити новий об'єкт в ігровому світі",
                    parameters: {
                        type: "object",
                        properties: {
                            type: {
                                type: "string",
                                enum: ["tree", "rock", "chest", "portal"],
                                description: "Тип об'єкту"
                            },
                            x: {
                                type: "number",
                                description: "Координата X"
                            },
                            z: {
                                type: "number",
                                description: "Координата Z"
                            },
                            description: {
                                type: "string",
                                description: "Опис об'єкту"
                            }
                        },
                        required: ["type", "x", "z"]
                    }
                }
            },
            {
                type: "function",
                function: {
                    name: "create_npc",
                    description: "Створити NPC персонажа",
                    parameters: {
                        type: "object",
                        properties: {
                            name: {
                                type: "string",
                                description: "Ім'я NPC"
                            },
                            role: {
                                type: "string",
                                description: "Роль (торговець, лікар, воїн тощо)"
                            },
                            x: {
                                type: "number",
                                description: "Координата X"
                            },
                            z: {
                                type: "number",
                                description: "Координата Z"
                            }
                        },
                        required: ["name", "role", "x", "z"]
                    }
                }
            },
            {
                type: "function",
                function: {
                    name: "modify_player",
                    description: "Змінити стан гравця",
                    parameters: {
                        type: "object",
                        properties: {
                            health: {
                                type: "number",
                                description: "Нове значення здоров'я"
                            },
                            reason: {
                                type: "string",
                                description: "Причина зміни"
                            }
                        },
                        required: ["health", "reason"]
                    }
                }
            },
            {
                type: "function",
                function: {
                    name: "change_location",
                    description: "Змінити локацію гравця",
                    parameters: {
                        type: "object",
                        properties: {
                            location: {
                                type: "string",
                                description: "Назва нової локації"
                            },
                            description: {
                                type: "string",
                                description: "Опис локації"
                            }
                        },
                        required: ["location", "description"]
                    }
                }
            }
        ];
    }

    setApiKey(key) {
        this.apiKey = key;
        localStorage.setItem('openrouter_api_key', key);
    }

    loadApiKey() {
        const saved = localStorage.getItem('openrouter_api_key');
        if (saved) {
            this.apiKey = saved;
            return true;
        }
        return false;
    }

    async sendMessage(userMessage, onToolCall) {
        if (!this.apiKey) {
            throw new Error('API ключ не встановлено');
        }

        this.conversationHistory.push({
            role: "user",
            content: userMessage
        });

        const systemPrompt = `Ти - AI Dungeon Master для 3D RPG гри.

Стан: Квестів ${this.gameState.quests.length}, NPC ${this.gameState.npcs.length}, Здоров'я ${this.gameState.playerHealth}, Локація: ${this.gameState.location}

Використовуй функції: create_quest, spawn_object, create_npc, modify_player, change_location

Відповідай українською, коротко (до 150 слів), креативно!`;

        try {
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': window.location.href,
                    'X-Title': 'AI Dungeon Master'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        ...this.conversationHistory
                    ],
                    tools: this.tools,
                    tool_choice: 'auto',
                    temperature: 0.8,
                    max_tokens: 300
                })
            });

            if (!response.ok) {
                const error = await response.json();
                const errorMessage = error.error?.message || 'API помилка';
                
                if (response.status === 429) {
                    throw new Error('⏳ Rate limit! Безкоштовна модель має ліміти. Почекай 10-30 секунд і спробуй ще раз.');
                } else if (response.status === 402) {
                    throw new Error('💰 Недостатньо кредитів. Поповни баланс на openrouter.ai або використай безкоштовну модель.');
                }
                
                throw new Error(errorMessage);
            }

            const data = await response.json();
            console.log('API Response:', data);
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                console.error('Invalid API response:', data);
                throw new Error('Невірна відповідь від API');
            }
            
            const message = data.choices[0].message;

            if (message.tool_calls && message.tool_calls.length > 0) {
                const toolResults = [];
                
                for (const toolCall of message.tool_calls) {
                    const functionName = toolCall.function.name;
                    const args = JSON.parse(toolCall.function.arguments);
                    
                    const result = await this.executeFunction(functionName, args, onToolCall);
                    
                    toolResults.push({
                        tool_call_id: toolCall.id,
                        role: "tool",
                        name: functionName,
                        content: JSON.stringify(result)
                    });
                }

                this.conversationHistory.push(message);
                this.conversationHistory.push(...toolResults);

                const followUp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': window.location.href,
                        'X-Title': 'AI Dungeon Master'
                    },
                    body: JSON.stringify({
                        model: this.model,
                        messages: [
                            { role: 'system', content: systemPrompt },
                            ...this.conversationHistory
                        ],
                        temperature: 0.8,
                        max_tokens: 300
                    })
                });

                if (!followUp.ok) {
                    throw new Error('Помилка при другому запиті до API');
                }

                const followUpData = await followUp.json();
                
                if (!followUpData.choices || !followUpData.choices[0]) {
                    console.error('Invalid follow-up response:', followUpData);
                    return 'Дію виконано, але не вдалося отримати опис від AI.';
                }
                
                const finalMessage = followUpData.choices[0].message;
                
                this.conversationHistory.push(finalMessage);
                return finalMessage.content;
            }

            this.conversationHistory.push(message);
            return message.content;

        } catch (error) {
            console.error('AI Error:', error);
            throw error;
        }
    }

    async executeFunction(functionName, args, callback) {
        let result = { success: true };

        switch (functionName) {
            case 'create_quest':
                const quest = {
                    id: Date.now(),
                    title: args.title,
                    description: args.description,
                    reward: args.reward,
                    completed: false
                };
                this.gameState.quests.push(quest);
                result.message = `Квест "${args.title}" створено`;
                if (callback) callback('quest', quest);
                break;

            case 'spawn_object':
                const object = {
                    id: Date.now(),
                    type: args.type,
                    x: args.x,
                    z: args.z,
                    description: args.description || ''
                };
                this.gameState.objects.push(object);
                result.message = `Об'єкт ${args.type} створено на (${args.x}, ${args.z})`;
                if (callback) callback('object', object);
                break;

            case 'create_npc':
                const npc = {
                    id: Date.now(),
                    name: args.name,
                    role: args.role,
                    x: args.x,
                    z: args.z
                };
                this.gameState.npcs.push(npc);
                result.message = `NPC ${args.name} (${args.role}) створено`;
                if (callback) callback('npc', npc);
                break;

            case 'modify_player':
                this.gameState.playerHealth = Math.max(0, Math.min(100, args.health));
                result.message = `Здоров'я змінено до ${this.gameState.playerHealth}: ${args.reason}`;
                if (callback) callback('player', { health: this.gameState.playerHealth, reason: args.reason });
                break;

            case 'change_location':
                this.gameState.location = args.location;
                result.message = `Локацію змінено на "${args.location}"`;
                if (callback) callback('location', { location: args.location, description: args.description });
                break;

            default:
                result.success = false;
                result.error = 'Невідома функція';
        }

        return result;
    }

    async startNewGame() {
        this.conversationHistory = [];
        this.gameState = {
            quests: [],
            npcs: [],
            objects: [],
            playerHealth: 100,
            location: "Стартова поляна"
        };

        const intro = await this.sendMessage(
            "Почни нову гру! Привітай гравця, опиши стартову локацію та створи перший квест.",
            null
        );

        return intro;
    }

    getGameState() {
        return this.gameState;
    }
}
