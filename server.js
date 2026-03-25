const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// MongoDB Connection (Use your Atlas URI or local)
mongoose.connect('mongodb://127.0.0.1:27017/chatAppDB')
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.error("DB Connection Error:", err));

// Chat Schema
const chatSchema = new mongoose.Schema({
    user: String,
    message: String,
    time: { type: Date, default: Date.now }
});
const Chat = mongoose.model('Chat', chatSchema);

app.use(express.static(path.join(__dirname, 'public')));

// Socket Logic
io.on('connection', (socket) => {
    // Purani history load karna
    Chat.find().sort({time: 1}).limit(50).then(messages => {
        socket.emit('load history', messages);
    });

    socket.on('chat message', (data) => {
        const newMessage = new Chat({ user: 'User', message: data });
        newMessage.save().then(() => {
            io.emit('chat message', data);
        });
    });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));

module.exports = server; // Testing ke liye export zaruri hai