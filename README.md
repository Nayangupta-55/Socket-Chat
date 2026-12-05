# Relay – Socket.io real-time chat (Track B)

## Run
```bash
# terminal 1
cd server && npm install && npm start      # http://localhost:4000

# terminal 2
cd client && npm install && npm run dev    # http://localhost:5173
```
Open the client in two browser tabs with different names to test.

## Covers
- P0: Socket.io on Express (handshake logged in terminal), socket.io-client in React, message broadcast
- P1: Unique username prompt, `[Name]: text` display, live "X is typing…" indicator
- P2: Rooms (General, Tech Support, Random) with room-scoped broadcasting only

Set `VITE_SERVER_URL` in `client/.env` when deploying the server.
