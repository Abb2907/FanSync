const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data.json');

// Default state if file doesn't exist
let state = {
    matchEvents: [
        { id: 1, time: '3 Mins Ago', text: 'What a clear goal from the edge of the box!', type: 'highlight' },
        { id: 2, time: '7 Mins Ago', text: 'Substitution: Player 9 in, Player 10 out.', type: 'info' }
    ],
    chatMessages: [],
    teamStats: {
        home: { name: 'RCB', reactions: 0 },
        away: { name: 'DC', reactions: 0 }
    }
};

// Load saved data on startup
if (fs.existsSync(DATA_FILE)) {
    try {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        state = JSON.parse(raw);
    } catch (e) {
        console.error("Error reading persistence file, using defaults:", e);
    }
}

function persistState() {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
}

module.exports = {
    getState: () => state,
    
    addChatMessage: (message) => {
        state.chatMessages.push(message);
        if (state.chatMessages.length > 50) {
            state.chatMessages.shift(); // keep last 50
        }
        persistState();
    },

    addMatchEvent: (event) => {
        state.matchEvents.unshift(event);
        persistState();
    },

    incrementReaction: (team) => {
        if (state.teamStats[team]) {
            state.teamStats[team].reactions++;
            persistState();
            return state.teamStats[team].reactions;
        }
        return null;
    }
};
