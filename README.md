# Relay - Real-Time Chat with Socket.io

A real-time, multi-room chat application built for **Sprint 12 – WebSockets and bidirectional data pipelines.

**Stack:** Node.js · Express · Socket.io · React (Vite) · plain CSS

---

## Features

| Phase | Requirement | Status |
|-------|-------------|--------|
| P0 | Socket.io on Node/Express, handshake logged on the server | Done |
| P0 | `socket.io-client` in React with a persistent connection | Done |
| P0 | Text input; server broadcasts the message back to the UI | Done |
| P1 | Prompt for a unique name before connecting (duplicates rejected) | Done |
| P1 | Messages shown with identity, e.g. `[Nakul] · 10:42 PM` | Done |
| P1 | Live "Nakul is typing…" indicator on all other clients | Done |
| P2 | Multiple rooms: General, Tech Support, Random | Done |
| P2 | Room-isolated broadcasting (no global broadcast) | Done |

**Extras:** online user list per room, live user counts in the sidebar, join/leave notices, auto-reconnect that restores your session, responsive layout with a mobile sidebar.

---

## Project structure

```
socket-chat/
├── server/
│   ├── package.json
│   └── server.js          # Express + Socket.io server
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx        # Login, rooms, chat UI, socket logic
│       └── styles.css

```
## Nayan Gupta
