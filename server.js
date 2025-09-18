const express = require('express');
const app = express();
const server = require('http').Server(app);
const io = require('socket.io')(server);
const path = require('path');

app.use(express.static('public'));

const rooms = {};

io.on('connection', socket => {
    socket.on('join-room', (roomId, userId) => {
        if (!rooms[roomId]) rooms[roomId] = [];
        rooms[roomId].push(userId);

        socket.to(roomId).emit('user-connected', userId);
        socket.emit('all-users', rooms[roomId].filter(id => id !== userId));

        socket.on('disconnect', () => {
            socket.to(roomId).emit('user-disconnected', userId);
            rooms[roomId] = rooms[roomId].filter(id => id !== userId);
        });
    });
});

// catch-all route for dynamic rooms
app.get('/:room', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.listen(4002, () => console.log('Server running on port 3000'));

