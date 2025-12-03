# 🚀 Швидкий старт

## Запуск за 5 хвилин

### 1. Завантажте проект
```bash
# Якщо у вас є git
git clone <your-repo-url>
cd ai-dungeon-master

# Або просто розпакуйте ZIP архів
```

### 2. Отримайте API ключ

1. Перейдіть на [OpenRouter.ai](https://openrouter.ai/)
2. Зареєструйтесь (можна через GitHub)
3. Перейдіть в Settings → Keys
4. Створіть новий ключ
5. Скопіюйте ключ (починається з `sk-or-v1-...`)

**💰 Ціна:** ~$0.003 за 1000 токенів (Claude 3.5 Sonnet)
Для тестування достатньо $1-2 на рахунку.

### 3. Запустіть локальний сервер

**Варіант 1 - Python:**
```bash
python -m http.server 8000
```

**Варіант 2 - Node.js:**
```bash
npx serve
```

**Варіант 3 - VS Code:**
- Встановіть розширення "Live Server"
- Правий клік на index.html → "Open with Live Server"

### 4. Відкрийте гру

1. Відкрийте браузер
2. Перейдіть на `http://localhost:8000`
3. Введіть ваш OpenRouter API ключ
4. Натисніть "Почати гру"

### 5. Грайте!

**Керування:**
- `WASD` - рух
- `Миша` - огляд (клікніть для захоплення)
- `Enter` - відкрити чат
- Пишіть команди AI Dungeon Master

**Приклади команд:**
```
"Привіт, що мене чекає?"
"Дай мені квест"
"Створи портал попереду"
"Додай NPC торговця"
"Що я можу тут зробити?"
```

## Deployment на GitHub Pages

### 1. Створіть репозиторій на GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/ai-dungeon-master.git
git push -u origin main
```

### 2. Увімкніть GitHub Pages

1. Перейдіть в Settings репозиторію
2. Знайдіть розділ "Pages"
3. Source: `main` branch, root folder
4. Збережіть

### 3. Готово!

Ваша гра доступна на:
```
https://your-username.github.io/ai-dungeon-master/
```

## Deployment на Vercel

### 1. Встановіть Vercel CLI
```bash
npm install -g vercel
```

### 2. Deploy
```bash
vercel
```

Просто відповідайте на питання, і ваш проект буде задеплоєний!

## Deployment на Netlify

### 1. Drag & Drop

1. Перейдіть на [netlify.com](https://www.netlify.com/)
2. Перетягніть папку проекту
3. Готово!

### 2. Або через CLI
```bash
npm install -g netlify-cli
netlify deploy
```

## Troubleshooting

### Проблема: "API Key Invalid"
**Рішення:** 
- Перевірте що ключ починається з `sk-or-v1-`
- Переконайтесь що є кредити на рахунку OpenRouter
- Спробуйте створити новий ключ

### Проблема: "CORS Error"
**Рішення:**
- Використовуйте локальний сервер (не просто file://)
- Python: `python -m http.server`
- Node: `npx serve`

### Проблема: Чорний екран
**Рішення:**
- Відкрийте консоль браузера (F12)
- Перевірте наявність помилок
- Переконайтесь що всі файли завантажились

### Проблема: AI не відповідає
**Рішення:**
- Перевірте підключення до інтернету
- Переконайтесь що API ключ валідний
- Подивіться в консоль на помилки API

## Модифікація гри

### Зміна AI моделі

У файлі `src/ai.js`:
```javascript
model: 'anthropic/claude-3.5-sonnet'  // Поточна модель

// Можна змінити на:
model: 'openai/gpt-4-turbo'
model: 'anthropic/claude-3-haiku'  // Дешевша
model: 'meta-llama/llama-3-70b'
```

### Зміна креативності

У файлі `src/ai.js`:
```javascript
temperature: 0.8  // Поточне значення

// 0.0 - детерміністичний
// 0.5 - збалансований
// 1.0 - максимально креативний
```

### Додавання нових об'єктів

У файлі `src/game.js` додайте метод:
```javascript
createYourObject(x, z) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, 0.5, z);
    this.scene.add(object);
    this.gameObjects.push(object);
}
```

### Додавання нової функції для AI

У файлі `src/ai.js` в масив `tools` додайте:
```javascript
{
    type: "function",
    function: {
        name: "your_function",
        description: "Опис що робить функція",
        parameters: {
            type: "object",
            properties: {
                param1: {
                    type: "string",
                    description: "Опис параметру"
                }
            },
            required: ["param1"]
        }
    }
}
```

І в `executeFunction()` додайте case:
```javascript
case 'your_function':
    // Ваша логіка
    break;
```

## Корисні посилання

- [Three.js Документація](https://threejs.org/docs/)
- [OpenRouter API](https://openrouter.ai/docs)
- [Anthropic Function Calling](https://docs.anthropic.com/claude/docs/tool-use)
- [Three.js Examples](https://threejs.org/examples/)
- [WebGL Fundamentals](https://webglfundamentals.org/)

## Підтримка

Якщо виникли питання:
1. Перевірте консоль браузера (F12)
2. Подивіться на ARCHITECTURE.md
3. Перегляньте приклади в коді

Успіхів з курсовою! 🎮
