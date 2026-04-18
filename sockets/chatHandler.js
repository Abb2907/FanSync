const he = require('he');

module.exports = (io, socket, store) => {
    // Handle new chat message
    socket.on('chat_message', (msgData) => {
        // Sanitize input to prevent XSS
        const safeUser = he.encode(msgData.user || 'Unknown Fan');
        const safeText = he.encode(msgData.text || '');
        const safeTeam = msgData.team === 'home' || msgData.team === 'away' ? msgData.team : null;

        if (!safeText.trim()) return;

        const message = {
            id: Date.now(),
            user: safeUser,
            text: safeText,
            team: safeTeam,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        // Save to persistence store
        store.addChatMessage(message);
        
        // Broadcast
        io.emit('chat_message', message);
    });

    // Handle reaction
    socket.on('send_reaction', (data) => {
        // data: { team: 'home' | 'away', emoji: '🔥' }
        if (data.team === 'home' || data.team === 'away') {
            const newTotal = store.incrementReaction(data.team);
            
            // Limit emoji to prevent large payload abuse (just basic sanitization to 2 chars max)
            const safeEmoji = String(data.emoji).substring(0, 4);

            // Broadcast the reaction
            io.emit('reaction_update', {
                team: data.team,
                emoji: safeEmoji,
                total: newTotal
            });
        }
    });

    socket.on('disconnect', () => {
        console.log('Fan disconnected:', socket.id);
    });
};
