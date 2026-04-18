const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Store latest match events for new connected clients
let matchEvents = [
    { id: 1, time: '3 Mins Ago', text: 'What a clear goal from the edge of the box!', type: 'highlight' },
    { id: 2, time: '7 Mins Ago', text: 'Substitution: Player 9 in, Player 10 out.', type: 'info' }
];

// Active chat messages
let chatMessages = [];

// Team stats (for UI interaction mock)
let teamStats = {
    home: { name: 'Royals', reactions: 0 },
    away: { name: 'Titans', reactions: 0 }
};

io.on('connection', (socket) => {
    console.log('A fan connected:', socket.id);

    // Send initial state to the newly connected fan
    socket.emit('initial_state', {
        matchEvents,
        chatMessages,
        teamStats
    });

    // Handle new chat message
    socket.on('chat_message', (msgData) => {
        const message = {
            id: Date.now(),
            user: msgData.user,
            text: msgData.text,
            team: msgData.team,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        chatMessages.push(message);
        
        // Keep only last 50 messages
        if (chatMessages.length > 50) chatMessages.shift();
        
        io.emit('chat_message', message);
    });

    // Handle reaction
    socket.on('send_reaction', (data) => {
        // data: { team: 'home' | 'away', emoji: '🔥' }
        if (teamStats[data.team]) {
            teamStats[data.team].reactions++;
            
            // Broadcast the reaction so others can see it immediately
            io.emit('reaction_update', {
                team: data.team,
                emoji: data.emoji,
                total: teamStats[data.team].reactions
            });
        }
    });

    // Simulated new match event every 60 seconds (for demo purposes)
    // Removed interval to avoid multiple intervals across connections.
    
    socket.on('disconnect', () => {
        console.log('Fan disconnected:', socket.id);
    });
});

// Admin endpoint to trigger a new event manually via postman/curl if needed
app.post('/api/event', express.json(), (req, res) => {
    const newEvent = {
        id: Date.now(),
        time: 'Just Now',
        text: req.body.text || 'Exciting play on the field!',
        type: req.body.type || 'info'
    };
    matchEvents.unshift(newEvent);
    io.emit('new_match_event', newEvent);
    res.json({ success: true, event: newEvent });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
