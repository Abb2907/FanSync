// Initialize Socket with MsgPack Parser
const socket = io({
    parser: socketMsgpackParser
});

// UI Elements
const timelineContainer = document.getElementById('timelineContainer');
const chatContainer = document.getElementById('chatContainer');
const chatInput = document.getElementById('chatInput');
const reactionsContainer = document.getElementById('reactionsContainer');
const currentUserLabel = document.getElementById('currentUser');
const connStatus = document.getElementById('connStatus');

// --- User Identification State ---
let currentTeam = localStorage.getItem('fansync_team') || null;
let username = localStorage.getItem('fansync_user') || ('Fan_' + Math.floor(Math.random() * 10000));

// Save init state
localStorage.setItem('fansync_user', username);
if (currentTeam) {
    document.body.className = `theme-${currentTeam}`;
}

currentUserLabel.textContent = username;

// --- Socket Listeners ---

socket.on('connect', () => {
    connStatus.textContent = 'LIVE';
    connStatus.className = 'status-badge live-pulsate';
    connStatus.style.color = '#ef4444';
    connStatus.style.background = 'rgba(239, 68, 68, 0.2)';
});

socket.on('disconnect', () => {
    connStatus.textContent = 'RECONNECTING...';
    connStatus.className = 'status-badge';
    connStatus.style.color = '#eab308';
    connStatus.style.background = 'rgba(234, 179, 8, 0.2)';
});

// Initialize State
socket.on('initial_state', (state) => {
    timelineContainer.innerHTML = '';
    chatContainer.innerHTML = '';
    
    // Add existing elements
    state.matchEvents.forEach(renderTimelineEvent);
    state.chatMessages.forEach(renderChatMessage);
    
    // Set UI stats
    document.getElementById('homeReactions').textContent = state.teamStats.home.reactions + ' Reactions';
    document.getElementById('awayReactions').textContent = state.teamStats.away.reactions + ' Reactions';
});

// New Timeline Event
socket.on('new_match_event', (event) => {
    const el = createTimelineElement(event);
    timelineContainer.prepend(el);
});

// New Chat Message
socket.on('chat_message', (msg) => {
    // If we received our own optimistic message back, we could find and update the ID.
    // For simplicity, we just render it. If it was optimistic, we could either prevent dupes based on ID,
    // or just let it render. Since we want an optimistic UI, let's use a temporary ID technique.
    const existingMsg = document.getElementById(`msg-${msg.id}`);
    if (existingMsg) {
        existingMsg.style.opacity = 1; // Confirmed by server
    } else {
        renderChatMessage(msg);
    }
});

// Reaction Update
socket.on('reaction_update', (data) => {
    if (data.team === 'home' || data.team === 'away') {
        document.getElementById(`${data.team}Reactions`).textContent = data.total + ' Reactions';
        // Spawn for other users only
        // Optimistic UI means we already spawned our own when clicking
    }
});

// --- User Actions ---

// Set Preference
function setTeamPreference(team) {
    currentTeam = team;
    localStorage.setItem('fansync_team', team);
    document.body.className = `theme-${team}`;
}

// Send Reaction
function sendReaction(team, emoji) {
    spawnFloatingEmoji(emoji, team, true); // Optimistic UI
    socket.emit('send_reaction', { team, emoji });
    
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// Send Chat Message
function sendMessage() {
    const text = chatInput.value.trim();
    if (text === '') return;
    
    const tempId = Date.now(); // Temp ID for Optimistic UI
    const tempMsg = {
        id: tempId,
        user: username,
        text: text,
        team: currentTeam,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    // Optimistic Render
    renderChatMessage(tempMsg, true);
    
    // Send to server
    socket.emit('chat_message', tempMsg);
    
    chatInput.value = '';
}

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// --- Render Functions ---

function createTimelineElement(event) {
    const div = document.createElement('div');
    div.className = `timeline-event ${event.type === 'highlight' || event.type === 'goal' || event.type === 'wicket' ? 'highlight' : ''}`;
    
    // Feature: Specific Event Ikonography
    let icon = '';
    if (event.type === 'goal') icon = '⚽ ';
    if (event.type === 'wicket') icon = '🏏💥 ';
    
    div.innerHTML = `
        <div class="event-time">${event.time}</div>
        <div class="event-text" style="${event.type==='goal'?'font-size:1.2rem; font-weight:bold;':''}">${icon}${event.text}</div>
    `;
    return div;
}

function renderTimelineEvent(event) {
    const el = createTimelineElement(event);
    timelineContainer.appendChild(el);
}

function renderChatMessage(msg, optimistic = false) {
    const isSelf = msg.user === username;
    const teamBadge = msg.team ? `<span class="team-badge">${msg.team.toUpperCase()} Fan</span>` : '';
    
    const div = document.createElement('div');
    div.id = `msg-${msg.id}`;
    div.className = `chat-msg ${isSelf ? 'self' : ''}`;
    if (optimistic) div.style.opacity = '0.5'; // Visual cue for sending status
    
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

function spawnFloatingEmoji(emoji, team, fromSelf = false) {
    const el = document.createElement('div');
    el.className = 'float-emoji';
    el.innerText = emoji;
    
    const containerWidth = window.innerWidth;
    let baseLeft = 50; 
    if (team === 'home') baseLeft = Math.random() * 40; 
    else if (team === 'away') baseLeft = 60 + Math.random() * 40; 
    else baseLeft = 20 + Math.random() * 60;
    
    el.style.left = `${baseLeft}%`;
    const jitter = (Math.random() - 0.5) * 50;
    el.style.marginLeft = `${jitter}px`;
    
    reactionsContainer.appendChild(el);
    setTimeout(() => el.remove(), 3000);
}

// Global Online Users Mock
setInterval(() => {
    const usersEl = document.getElementById('onlineUsers');
    if(usersEl) {
        let currentUsers = parseInt(usersEl.textContent) || 0;
        const change = Math.floor(Math.random() * 5) - 2;
        currentUsers = Math.max(10, currentUsers + change);
        usersEl.textContent = currentUsers;
    }
}, 5000);
