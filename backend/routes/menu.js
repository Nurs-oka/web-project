const express = require('express');
const router = express.Router();
const db = require('../config/db');
const path = require('path');

router.get('/', (req, res) => {
    res.redirect('/menu/ru');
});

router.get('/menu/:lang', (req, res) => {
    const lang = req.params.lang;
    
    db.all("SELECT * FROM categories", (err, categories) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Database error');
        }
        
        res.sendFile(path.join(__dirname, '../../frontend/templates/categories.html'));
    });
});

router.get('/api/categories', (req, res) => {
    db.all("SELECT * FROM categories ORDER BY created_at", (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

router.get('/menu/:lang/category/:categoryId', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/templates/items.html'));
});

router.get('/api/categories/:categoryId/items', (req, res) => {
    const categoryId = req.params.categoryId;
    
    db.all("SELECT * FROM menu_items WHERE category_id = ? ORDER BY created_at", [categoryId], (err, items) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        db.get("SELECT * FROM categories WHERE id = ?", [categoryId], (err, category) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            res.json({
                category: category,
                items: items
            });
        });
    });
});

// Смена языка
router.get('/switch_language/:lang', (req, res) => {
    const lang = req.params.lang;
    const referrer = req.get('Referrer') || '/';
    
    let newUrl;
    if (referrer.includes('/menu/ru')) {
        newUrl = referrer.replace('/menu/ru', `/menu/${lang}`);
    } else if (referrer.includes('/menu/en')) {
        newUrl = referrer.replace('/menu/en', `/menu/${lang}`);
    } else {
        newUrl = `/menu/${lang}`;
    }
    
    res.redirect(newUrl);
});

module.exports = router;