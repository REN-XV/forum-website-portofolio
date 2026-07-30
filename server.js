const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize data.json if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
    const initialData = { threads: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        return { threads: [] };
    }
}

function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/threads', (req, res) => {
    const data = readData();
    res.json(data.threads);
});

app.post('/api/threads', (req, res) => {
    const { author, title, content } = req.body;
    if (!author || !title || !content) {
        return res.status(400).json({ error: 'Author, title, and content are required' });
    }

    const data = readData();
    const newThread = {
        id: Date.now().toString(),
        author,
        title,
        content,
        timestamp: new Date().toISOString(),
        comments: []
    };

    data.threads.unshift(newThread);
    writeData(data);
    res.status(201).json(newThread);
});

app.post('/api/threads/:id/comments', (req, res) => {
    const { id } = req.params;
    const { author, content } = req.body;

    if (!author || !content) {
        return res.status(400).json({ error: 'Author and content are required' });
    }

    const data = readData();
    const thread = data.threads.find(t => t.id === id);

    if (!thread) {
        return res.status(404).json({ error: 'Thread not found' });
    }

    const newComment = {
        author,
        content,
        timestamp: new Date().toISOString()
    };

    thread.comments.push(newComment);
    writeData(data);
    res.status(201).json(thread);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n========================================`);
    console.log(`🚀 Forum Berjalan di http://localhost:${PORT}`);
    console.log(`📡 Teman Anda dapat bergabung menggunakan IP Lokal Komputer Anda.`);
    console.log(`========================================\n`);
});
