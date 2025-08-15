const express = require('express');
const socketio = require('socket.io');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Gerar nicknames anônimos
function generateAnonymousNick() {
    const adjectives = ['Anônimo', 'Misterioso', 'Secreto', 'Invisível'];
    const nouns = ['Visitante', 'Usuário', 'Fantasma', 'Estrangeiro'];
    const randomAdj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
    return `${randomAdj}_${randomNoun}_${Math.floor(Math.random() * 1000)}`;
}

// Conexões de chat
io.on('connection', (socket) => {
    const userNick = generateAnonymousNick();
    
    // Notificar sobre novo usuário
    socket.broadcast.emit('message', {
        nick: 'Sistema',
        text: `${userNick} entrou no chat`
    });
    
    // Enviar welcome message
    socket.emit('message', {
        nick: 'Sistema',
        text: `Bem-vindo(a) ao chat, ${userNick}! Você é anônimo.`
    });
    
    // Receber mensagens do cliente
    socket.on('sendMessage', (message) => {
        io.emit('message', {
            nick: userNick,
            text: message
        });
    });
    
    // Quando usuário desconecta
    socket.on('disconnect', () => {
        io.emit('message', {
            nick: 'Sistema',
            text: `${userNick} saiu do chat`
        });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));