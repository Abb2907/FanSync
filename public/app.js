const socket = io();

// User State
let currentTeam = null; // 'home', 'away', or null
let username = 'Fan_' + Math.floor(Math.random() * 10000);

// UI Elements
const timelineContainer = document.getElementById('timelineContainer');
const chatContainer = document.getElementById('chatContainer');
const chatInput = document.getElementById('chatInput');
const reactionsContainer = document.getElementById('reactionsContainer');

document.getElementById('currentUser').textContent = username;

// --- Socket Listeners ---

// Initialize State
socket.on('initial_state', (state) => {
    // Clear containers
    timelineContainer.innerHTML = '';
    chatContainer.innerHTML = '';
    
    // Render timeline
    state.matchEvents.forEach(renderTimelineEvent);
    
    // Render chat
    state.chatMessages.forEach(renderChatMessage);
    
    // Set initial stats
    document.getElementById('homeReactions').textContent = state.teamStats.home.reactions + ' Reactions';
    document.getElementById('awayReactions').textContent = state.teamStats.away.reactions + ' Reactions';
});

// New Timeline Event
socket.on('new_match_event', (event) => {
    // Add to top of timeline
    const el = createTimelineElement(event);
    timelineContainer.prepend(el);
});

// New Chat Message
socket.on('chat_message', (msg) => {
    renderChatMessage(msg);
});

// Reaction Update
socket.on('reaction_update', (data) => {
    document.getElementById(`${data.team}Reactions`).textContent = data.total + ' Reactions';
    spawnFloatingEmoji(data.emoji, data.team);
});


// --- User Actions ---

// Set Preference
function setTeamPreference(team) {
    currentTeam = team;
    document.body.className = `theme-${team}`;
    console.log(`Preferred team set to ${team}`);
}

// Send Reaction
function sendReaction(team, emoji) {
    // Optimistic UI update
    spawnFloatingEmoji(emoji, team, true);
    
    // Send to server
    socket.emit('send_reaction', { team, emoji });
    
    // Provide haptic feedback if available (mobile)
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// Send Chat Message
function sendMessage() {
    const text = chatInput.value.trim();
    if (text === '') return;
    
    socket.emit('chat_message', {
        user: username,
        text: text,
        team: currentTeam
    });
    
    chatInput.value = '';
}

// Handle Enter Key in Chat
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});


// --- Render Functions ---

function createTimelineElement(event) {
    const div = document.createElement('div');
    div.className = `timeline-event ${event.type === 'highlight' ? 'highlight' : ''}`;
    div.innerHTML = `
        <div class="event-time">${event.time}</div>
        <div class="event-text">${event.text}</div>
    `;
    return div;
}

function renderTimelineEvent(event) {
    const el = createTimelineElement(event);
    timelineContainer.appendChild(el);
}

function renderChatMessage(msg) {
    const isSelf = msg.user === username;
    const teamBadge = msg.team ? `<span class="team-badge">${msg.team.toUpperCase()} Fan</span>` : '';
    
    const div = document.createElement('div');
    div.className = `chat-msg ${isSelf ? 'self' : ''}`;
    div.innerHTML = `
        <div class="msg-header">
            <span class="msg-user">${msg.user}</span>
            ${teamBadge}
            <span class="msg-time">${msg.time}</span>
        </div>
        <div class="msg-bubble">${msg.text}</div>
    `;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Visual feedback mechanics
function spawnFloatingEmoji(emoji, team, fromSelf = false) {
    const el = document.createElement('div');
    el.className = 'float-emoji';
    el.innerText = emoji;
    
    // Determine random horizontal position
    // If it's home team reaction, spawn more on the left. If away, more on the right.
    const containerWidth = window.innerWidth;
    let baseLeft = 50; // percentage
    
    if (team === 'home') {
        baseLeft = Math.random() * 40; // 0% to 40%
    } else if (team === 'away') {
        baseLeft = 60 + Math.random() * 40; // 60% to 100%
    } else {
        baseLeft = 20 + Math.random() * 60;
    }
    
    el.style.left = `${baseLeft}%`;
    
    // Jitter horizontal motion via translate
    const jitter = (Math.random() - 0.5) * 50;
    el.style.marginLeft = `${jitter}px`;
    
    reactionsContainer.appendChild(el);
    
    // Remove after animation completes (3s)
    setTimeout(() => {
        el.remove();
    }, 3000);
}

// Randomly simulate online users changing
setInterval(() => {
    const usersEl = document.getElementById('onlineUsers');
    let currentUsers = parseInt(usersEl.textContent);
    const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
    currentUsers = Math.max(10, currentUsers + change);
    usersEl.textContent = currentUsers;
}, 5000);
