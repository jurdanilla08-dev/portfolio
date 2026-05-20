const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// MySQL Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'janeth_portfolio'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        process.exit(1);
    }
    console.log('✅ Connected to MySQL database');
});

// ==================== HOBBY ROUTES (CRUD) ====================

// GET all hobbies
app.get('/api/hobbies', (req, res) => {
    db.query('SELECT * FROM hobbies ORDER BY created_at DESC', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// GET single hobby
app.get('/api/hobbies/:id', (req, res) => {
    db.query('SELECT * FROM hobbies WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.length === 0) return res.status(404).json({ error: 'Hobby not found' });
        res.json(result[0]);
    });
});

// CREATE hobby
app.post('/api/hobbies', (req, res) => {
    const { title, description, image_url } = req.body;
    if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required' });
    }
    db.query(
        'INSERT INTO hobbies (title, description, image_url) VALUES (?, ?, ?)',
        [title, description, image_url || null],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Failed to create hobby' });
            }
            res.status(201).json({ id: result.insertId, message: 'Hobby created successfully' });
        }
    );
});

// UPDATE hobby
app.put('/api/hobbies/:id', (req, res) => {
    const { title, description, image_url } = req.body;
    db.query(
        'UPDATE hobbies SET title = ?, description = ?, image_url = ? WHERE id = ?',
        [title, description, image_url || null, req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (result.affectedRows === 0) return res.status(404).json({ error: 'Hobby not found' });
            res.json({ message: 'Hobby updated successfully' });
        }
    );
});

// DELETE hobby
app.delete('/api/hobbies/:id', (req, res) => {
    db.query('DELETE FROM hobbies WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Hobby not found' });
        res.json({ message: 'Hobby deleted successfully' });
    });
});

// ==================== MESSAGE ROUTES (CRUD) ====================

// GET all messages
app.get('/api/messages', (req, res) => {
    db.query('SELECT * FROM messages ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(results);
    });
});

// CREATE message
app.post('/api/messages', (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required' });
    }
    db.query(
        'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
        [name, email, message],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Failed to save message' });
            res.status(201).json({ id: result.insertId, message: 'Message sent successfully' });
        }
    );
});

// DELETE single message
app.delete('/api/messages/:id', (req, res) => {
    db.query('DELETE FROM messages WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
        res.json({ message: 'Message deleted successfully' });
    });
});

// DELETE all messages (clear all)
app.delete('/api/messages', (req, res) => {
    db.query('DELETE FROM messages', (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json({ message: 'All messages cleared successfully' });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});