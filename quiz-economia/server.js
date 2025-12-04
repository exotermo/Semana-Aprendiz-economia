// server.js
const express = require('express');
const http = require('http'); // Necessário para o Socket.io
const { Server } = require("socket.io");
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const server = http.createServer(app); // Cria o servidor HTTP
const io = new Server(server, {
    cors: {
        origin: "*", // Permite acesso de qualquer lugar (dev)
        methods: ["GET", "POST"]
    }
});

const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// --- Banco de Dados ---
const db = new sqlite3.Database('./quiz_results.db');
db.run(`CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)`);


app.post('/api/save-score', (req, res) => {
    const { name, score, total } = req.body;
    const stmt = db.prepare("INSERT INTO scores (name, score, total) VALUES (?, ?, ?)");
    stmt.run(name, score, total, function(err) {
        if (err) return res.status(500).send({ message: 'Erro' });
        res.status(201).send({ message: 'Salvo' });
    });
    stmt.finalize();
});

app.get('/api/ranking', (req, res) => {
    db.all("SELECT name, score, total FROM scores ORDER BY score DESC LIMIT 10", [], (err, rows) => {
        res.json(rows);
    });
});



// --- LÓGICA DO JOGO ---
let players = {}; // Armazena jogadores online na memória: { socketId: { name, score, progress } }



io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Jogador entra
    socket.on('player_join', (playerName) => {
        players[socket.id] = { name: playerName, score: 0, total: 0 };
        io.emit('admin_update_list', players);
    });

    // Admin manda avançar a pergunta (Serve para INICIAR e para PRÓXIMA)
    socket.on('admin_next_question', (questionIndex) => {
        console.log(`Admin pediu pergunta ${questionIndex}`);
        // Avisa TODOS os alunos qual pergunta mostrar
        io.emit('show_question', questionIndex);
    });

    // Admin manda encerrar e mostrar resultados
    socket.on('admin_finish_game', () => {
        io.emit('show_result');
    });

    // Jogador pontua
    socket.on('player_update_score', (data) => {
        if (players[socket.id]) {
            players[socket.id].score = data.score;
            players[socket.id].total = data.total;
            io.emit('admin_update_list', players);
        }
    });

    socket.on('disconnect', () => {
        if (players[socket.id]) {
            delete players[socket.id];
            io.emit('admin_update_list', players);
        }
    });
});

server.listen(port, () => {
    console.log(`Servidor rodando com Socket.io em http://localhost:${port}`);
});