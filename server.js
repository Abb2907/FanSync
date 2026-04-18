require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const customParser = require('socket.io-msgpack-parser');

const store = require('./state/store');
const chatHandler = require('./sockets/chatHandler');
const eventRoutes = require('./routes/eventRoutes');

const app = express();
const server = http.createServer(app);

// Use MessagePack for efficient binary transfer
const io = new Server(server, {
    parser: customParser,
    cors: { origin: process.env.CORS_ORIGIN || '*' }
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Make io accessible to routers
app.set('io', io);

// Mount API Routes
app.use('/api/event', eventRoutes);

// Socket connections
io.on('connection', (socket) => {
    console.log('A fan connected:', socket.id);

    // Send initial state to the newly connected fan from the central store
    const currentState = store.getState();
    socket.emit('initial_state', currentState);

    // Bind chat handler to this socket
    chatHandler(io, socket, store);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`FanSync Server listening on port ${PORT}`);
});
