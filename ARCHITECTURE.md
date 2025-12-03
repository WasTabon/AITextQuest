# Архітектура AI Dungeon Master

## Загальна архітектура системи

```
┌─────────────────────────────────────────────────────────┐
│                    Браузер (Client)                      │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   UI Layer   │  │  Game Layer  │  │   AI Layer   │  │
│  │   (ui.js)    │  │  (game.js)   │  │   (ai.js)    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                  │                  │          │
│         │    ┌────────────┴────────────┐     │          │
│         │    │    Player Controller     │     │          │
│         │    │     (player.js)          │     │          │
│         │    └─────────────────────────┘     │          │
│         │                                     │          │
│         └─────────────┬─────────────────────┘          │
│                       │                                  │
└───────────────────────┼──────────────────────────────────┘
                        │
                        ▼
              ┌─────────────────┐
              │  OpenRouter API │
              │  (Claude 3.5)   │
              └─────────────────┘
```

## Модулі системи

### 1. UI Layer (ui.js)

**Відповідальність:**
- Відображення чату з AI
- Управління модальними вікнами
- Показ статусу гри
- Обробка введення користувача

**Ключові методи:**
```javascript
- addMessage(type, content)      // Додає повідомлення в чат
- sendMessage()                   // Відправляє запит до AI
- updateGameStatus(gameState)     // Оновлює UI зі статусом
- showSystemMessage(message)      // Системні сповіщення
```

### 2. Game Layer (game.js)

**Відповідальність:**
- Ініціалізація Three.js сцени
- Створення 3D об'єктів
- Ігровий цикл (game loop)
- Обробка результатів function calling

**Ключові методи:**
```javascript
- createWorld()                   // Генерує початковий світ
- createTree(x, z)                // Створює дерево
- createRock(x, z)                // Створює камінь
- createChest(x, z)               // Створює скриню
- createPortal(x, z)              // Створює портал
- createNPC(name, x, z)           // Створює NPC
- handleToolCall(type, data)      // Обробляє виклики функцій від AI
```

**3D Об'єкти:**
- Терен (100x100 площина)
- Дерева (циліндр + сфера)
- Камені (dodecahedron)
- Скрині (box geometry)
- Портали (torus + circle)
- NPC (capsule + sphere)

### 3. AI Layer (ai.js)

**Відповідальність:**
- Інтеграція з OpenRouter API
- Управління історією розмов
- Реалізація function calling
- Зберігання стану гри

**Структура стану гри:**
```javascript
gameState = {
    quests: [],          // Активні квести
    npcs: [],            // Створені NPC
    objects: [],         // Об'єкти в світі
    playerHealth: 100,   // Здоров'я гравця
    location: String     // Поточна локація
}
```

**Function Calling Tools:**

1. **create_quest**
   - Створює новий квест
   - Параметри: title, description, reward
   - Повертає: quest object з ID

2. **spawn_object**
   - Додає об'єкт в світ
   - Параметри: type (tree/rock/chest/portal), x, z, description
   - Повертає: object з координатами

3. **create_npc**
   - Створює NPC персонажа
   - Параметри: name, role, x, z
   - Повертає: npc object

4. **modify_player**
   - Змінює стан гравця
   - Параметри: health, reason
   - Повертає: новий стан гравця

5. **change_location**
   - Телепортує в нову локацію
   - Параметри: location, description
   - Повертає: інформацію про локацію

### 4. Player Controller (player.js)

**Відповідальність:**
- First-person камера
- Рух гравця (WASD)
- Огляд мишею
- Raycasting для взаємодії

**Фізика:**
- Швидкість руху: 5 м/с
- Висота камери: 1.6 м
- Зона взаємодії: 3 м
- Межі світу: ±50 м

## Потік даних

### 1. Гравець відправляє повідомлення

```
User Input → UI Manager → AI Manager → OpenRouter API
                                              ↓
                                       Claude 3.5 Sonnet
                                              ↓
                                    Decision: Use tools?
                                              ↓
                            ┌─────────────────┴──────────────────┐
                            ↓                                     ↓
                    Function Calls                         Direct Response
                            ↓                                     ↓
                    Execute Functions                     Return to User
                    (create objects,                           ↓
                     modify game)                         UI Manager
                            ↓                                     ↓
                    Update Game State                      Display
                            ↓
                    Second API Call
                    (get explanation)
                            ↓
                    Return to User
                            ↓
                      UI Manager
                            ↓
                        Display
```

### 2. Function Calling процес

```javascript
1. AI отримує запит гравця
2. AI аналізує контекст та стан гри
3. AI вирішує які функції викликати
4. AI формує параметри функцій
5. Сервер виконує функції послідовно
6. Результати зберігаються в gameState
7. Game створює 3D об'єкти
8. AI генерує текстову відповідь на основі результатів
9. Гравець бачить зміни в світі + отримує пояснення
```

## Prompt Engineering

### Системний промпт

Структура:
1. **Роль AI** - визначення як Dungeon Master
2. **Завдання** - список відповідальностей
3. **Контекст** - поточний стан гри
4. **Інструменти** - список доступних функцій
5. **Правила** - як використовувати функції

### Техніки що використовуються

1. **System / User Messages**
   - System: визначення ролі та правил
   - User: запити гравця

2. **Context Management**
   - Історія всіх повідомлень
   - Стан гри в кожному запиті

3. **Function Calling**
   - Structured outputs (JSON schemas)
   - Multiple tool calls
   - Tool results processing

4. **Temperature = 0.8**
   - Балансує креативність та послідовність
   - Дозволяє різноманітні відповіді
   - Зберігає логічність дій

## Обробка помилок

```javascript
try {
    // API запит
} catch (error) {
    if (error.status === 401) {
        // Невірний API ключ
    } else if (error.status === 429) {
        // Rate limit
    } else if (error.status === 500) {
        // Помилка сервера
    } else {
        // Мережева помилка
    }
}
```

## Оптимізації

1. **Мінімізація API викликів**
   - Кешування gameState
   - Один запит для multiple tools

2. **3D Performance**
   - Обмежена кількість об'єктів
   - Shadow mapping оптимізація
   - LOD для віддалених об'єктів (можна додати)

3. **Memory Management**
   - Видалення старих повідомлень (можна додати)
   - Cleanup 3D objects (можна додати)

## Безпека

1. **API Key**
   - Зберігається в localStorage
   - Не передається на сервер (окрім OpenRouter)
   - Користувач контролює ключ

2. **Input Validation**
   - Обмеження розміру повідомлень
   - Sanitization user input

3. **Rate Limiting**
   - Обробка через OpenRouter
   - Disable кнопки під час запиту

## Можливості розширення

### Технічні

1. **RAG (Retrieval Augmented Generation)**
   - Векторна БД для історії світу
   - Семантичний пошук по квестах

2. **Multi-agent**
   - Окремі агенти для NPC
   - Агент-планувальник квестів

3. **Vision AI**
   - Screenshot аналіз сцени
   - Генерація текстур

### Ігрові

1. **Inventory System**
   - AI керує предметами
   - Економіка та торгівля

2. **Combat System**
   - AI як противник
   - Процедурні битви

3. **Multiplayer**
   - AI як DM для групи
   - Кооперативні квести

## Metrics для аналізу

1. **AI Performance**
   - Response time
   - Token usage
   - Function call accuracy

2. **Game Metrics**
   - Quests created
   - Objects spawned
   - Player actions

3. **User Experience**
   - Session duration
   - Messages per session
   - Completion rate

## Висновки

Архітектура забезпечує:
- ✅ Модульність та розширюваність
- ✅ Чітке розділення відповідальностей
- ✅ Ефективну інтеграцію AI
- ✅ Хороший UX
- ✅ Можливість масштабування
