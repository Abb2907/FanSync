# FanSync: Interactive Match Experience Platform

FanSync is a real-time platform designed to enable fans to form meaningful connections through shared team loyalties and match experiences. Centered around live or recent match events, the system provides contextual interactions where fans can react, discuss, and collaborate dynamically during events.

## Key Features

- **Real-Time Synced Experience**: Uses `Socket.io` to ensure all actions (chat messages, reactions) are instantly synced across all connected devices.
- **Dynamic Theming System**: Automatically adjusts ambient color styling (glassmorphism accents, hover states, UI elements) depending on your team allegiance.
- **Contextual Match Center**: A centralized live match timeline where key events (goals, wickets, substitutions) are streamed directly to fans.
- **Fan Zone Chat**: An active discussion board for live banter and real-time conversation.
- **Floating Reactions**: Gamified user engagement where users can launch emoji reactions that float across the screen, calculating team momentum in real-time.

## Technology Stack

- **Frontend Builder:** Vanilla HTML5, Modern CSS3 (CSS Variables, Flexbox/Grid, Backdrop Filters), Vanilla JavaScript.
- **Backend Architecture:** Native `Node.js` with `Express.js`.
- **Real-Time Communication:** `Socket.io`.

## How to Run Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Navigate to the project directory:
   ```bash
   cd a:\Google_event
   ```

2. Install the necessary dependencies:
   ```bash
   npm install
   ```

### Running the App

1. Start the server:
   ```bash
   node server.js
   ```

2. Open your web browser and navigate to:
   ```
   http://localhost:3000
   ```

3. **Pro-Tip**: Open the application in two separate web browser tabs or windows side-by-side to witness the real-time syncing of the chat platform and reaction system!

## UI/UX Highlights

- **Premium Glassmorphism**: Utilizes blurred backgrounds natively rendering through layers using `backdrop-filter: blur(12px)`.
- **Micro-Animations**: Clean CSS transitions for button hovers, dynamic pulse alerts for live updates, and smooth slide-in animations for chat modules.

---
*Built to enhance fan experiences on match days! ⚽🏏⚡*
