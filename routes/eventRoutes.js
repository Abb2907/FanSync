const express = require('express');
const router = express.Router();
const store = require('../state/store');

router.post('/', (req, res) => {
    // Simple authentication or secret could be here

    const newEvent = {
        id: Date.now(),
        time: 'Just Now',
        text: req.body.text || 'Exciting play on the field!',
        type: req.body.type || 'info' // e.g., 'goal', 'wicket', 'highlight', 'info'
    };

    // Save to store
    store.addMatchEvent(newEvent);

    // Retrieve the socket.io instance from Express app context
    const io = req.app.get('io');
    if (io) {
        io.emit('new_match_event', newEvent);
    }
    
    res.json({ success: true, event: newEvent });
});

module.exports = router;
