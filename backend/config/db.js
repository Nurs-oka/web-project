const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DATABASE_URL || path.join(__dirname, '../../menu.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        initDatabase();
    }
});

function initDatabase() {
    // Создаем таблицы если их нет
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name_ru TEXT NOT NULL,
        name_en TEXT NOT NULL,
        image_url TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER,
        name_ru TEXT NOT NULL,
        name_en TEXT NOT NULL,
        description_ru TEXT,
        description_en TEXT,
        price REAL NOT NULL,
        image_url TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories (id)
    )`);

    // Добавляем тестовые данные если таблицы пустые
    db.get("SELECT COUNT(*) as count FROM categories", (err, row) => {
        if (row.count === 0) {
            const defaultCategories = [
                ['Кофе', 'Coffee', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400'],
                ['Чай', 'Tea', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'],
                ['Десерты', 'Desserts', 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400']
            ];
            
            const insertCategory = db.prepare("INSERT INTO categories (name_ru, name_en, image_url) VALUES (?, ?, ?)");
            defaultCategories.forEach(cat => {
                insertCategory.run(cat);
            });
            insertCategory.finalize();
        }
    });
}

module.exports = db;