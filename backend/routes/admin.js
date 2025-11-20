const express = require('express');
const router = express.Router();
const db = require('../config/db');
const path = require('path'); 

// Страница админ-панели
router.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/templates/admin.html'));
});

// API для работы с категориями
router.get('/api/admin/categories', (req, res) => {
    db.all("SELECT * FROM categories ORDER BY created_at", (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

router.post('/api/admin/categories', (req, res) => {
    const { name_ru, name_en, image_url } = req.body;
    
    db.run("INSERT INTO categories (name_ru, name_en, image_url) VALUES (?, ?, ?)",
        [name_ru, name_en, image_url],
        function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Database error' });
            }
            res.json({ 
                message: 'Category created',
                id: this.lastID 
            });
        });
});

router.delete('/api/admin/categories/:id', (req, res) => {
    const id = req.params.id;
    
    // Сначала удаляем все позиции этой категории
    db.run("DELETE FROM menu_items WHERE category_id = ?", [id], function(err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        // Затем удаляем саму категорию
        db.run("DELETE FROM categories WHERE id = ?", [id], function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Database error' });
            }
            res.json({ message: 'Category deleted' });
        });
    });
});

// API для работы с позициями меню
router.get('/api/admin/items', (req, res) => {
    db.all(`SELECT mi.*, c.name_ru as category_name 
            FROM menu_items mi 
            LEFT JOIN categories c ON mi.category_id = c.id 
            ORDER BY mi.created_at`, (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

router.post('/api/admin/items', (req, res) => {
    const { category_id, name_ru, name_en, description_ru, description_en, price, image_url } = req.body;
    
    db.run(`INSERT INTO menu_items 
            (category_id, name_ru, name_en, description_ru, description_en, price, image_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [category_id, name_ru, name_en, description_ru, description_en, price, image_url],
        function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Database error' });
            }
            res.json({ 
                message: 'Item created',
                id: this.lastID 
            });
        });
});

router.delete('/api/admin/items/:id', (req, res) => {
    const id = req.params.id;
    
    db.run("DELETE FROM menu_items WHERE id = ?", [id], function(err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Item deleted' });
    });
});

module.exports = router;