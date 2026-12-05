const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const ROOMS = ["General", "Tech Support", "Random"];
const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.get("/", (_, res) => res.send("Socket.io chat server is running"));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const users = new Map(); // socket.id -> { name, room }

const roster = (room) => [...users.values()].filter((u) => u.room === room).map((u) => u.name);
const counts = () => Object.fromEntries(ROOMS.map((r) => [r, roster(r).length]));
const say = (room, text) =>
  io.to(room).emit("message", { id: Date.now() + Math.random(), room, system: true, text, time: Date.now() });

function leaveRoom(socket, user) {
  if (!user.room) return;
  const old = user.room;
  socket.leave(old);
  user.room = null;
  socket.to(old).emit("typing", { user: user.name, isTyping: false });
  say(old, `${user.name} left`);
  io.to(old).emit("roster", roster(old));
}

io.on("connection", (socket) => {
  console.log(`✔ Client connected: ${socket.id}`); // Phase 1: handshake log

  socket.on("login", (rawName, cb) => {
    const name = String(rawName || "").trim().slice(0, 20);
    if (!name) return cb({ ok: false, error: "Enter a name to continue." });
    const taken = [...users.values()].some((u) => u.name.toLowerCase() === name.toLowerCase());
    if (taken) return cb({ ok: false, error: `"${name}" is already in use. Pick another.` });
    users.set(socket.id, { name, room: null });
    cb({ ok: true, name });
    socket.emit("counts", counts());
  });

  socket.on("join", (room, cb) => {
    const user = users.get(socket.id);
    if (!user || !ROOMS.includes(room) || user.room === room) return cb && cb({ ok: false });
    leaveRoom(socket, user);
    socket.join(room);
    user.room = room;
    say(room, `${user.name} joined`);
    io.to(room).emit("roster", roster(room));
    io.emit("counts", counts());
    cb && cb({ ok: true });
  });

  socket.on("message", (text) => {
    const user = users.get(socket.id);
    const body = String(text || "").trim().slice(0, 1000);
    if (!user || !user.room || !body) return;
    // Room-scoped broadcast: only sockets in this room receive it
    io.to(user.room).emit("message", {
      id: Date.now() + Math.random(), room: user.room, user: user.name, text: body, time: Date.now(),
    });
  });

  socket.on("typing", (isTyping) => {
    const user = users.get(socket.id);
    if (user && user.room) socket.to(user.room).emit("typing", { user: user.name, isTyping: !!isTyping });
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (user) {
      leaveRoom(socket, user);
      users.delete(socket.id);
      io.emit("counts", counts());
    }
    console.log(`✖ Client disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
