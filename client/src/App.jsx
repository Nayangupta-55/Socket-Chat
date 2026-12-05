import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_SERVER_URL || "http://localhost:4000");
const ROOMS = [
  { id: "General", hint: "Everyone, everything" },
  { id: "Tech Support", hint: "Bugs, setup, help" },
  { id: "Random", hint: "Off-topic chatter" },
];
const fmt = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function typingText(list) {
  if (list.length === 1) return `${list[0]} is typing…`;
  if (list.length === 2) return `${list[0]} and ${list[1]} are typing…`;
  return "Several people are typing…";
}

export default function App() {
  const [me, setMe] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [room, setRoom] = useState(null);
  const [msgs, setMsgs] = useState({});
  const [roster, setRoster] = useState([]);
  const [counts, setCounts] = useState({});
  const [typing, setTyping] = useState([]);
  const [text, setText] = useState("");
  const [online, setOnline] = useState(socket.connected);
  const [menu, setMenu] = useState(false);
  const endRef = useRef(null);
  const timer = useRef(null);
  const session = useRef({ me: null, room: null });
  session.current = { me, room };

  useEffect(() => {
    const onConnect = () => {
      setOnline(true);
      const { me: n, room: r } = session.current; // restore session after reconnect
      if (n) socket.emit("login", n, () => r && socket.emit("join", r));
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", () => setOnline(false));
    socket.on("message", (m) => setMsgs((p) => ({ ...p, [m.room]: [...(p[m.room] || []), m] })));
    socket.on("roster", setRoster);
    socket.on("counts", setCounts);
    socket.on("typing", ({ user, isTyping }) =>
      setTyping((t) => (isTyping ? [...new Set([...t, user])] : t.filter((u) => u !== user)))
    );
    return () => socket.removeAllListeners();
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, room, typing]);

  const login = (e) => {
    e.preventDefault();
    socket.emit("login", name, (res) => {
      if (!res.ok) return setError(res.error);
      setMe(res.name);
      joinRoom("General");
    });
  };

  const joinRoom = (r) => {
    if (r === room) return setMenu(false);
    socket.emit("join", r, (res) => {
      if (res?.ok) { setRoom(r); setTyping([]); setRoster([]); setMenu(false); }
    });
  };

  const onType = (e) => {
    setText(e.target.value);
    socket.emit("typing", true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => socket.emit("typing", false), 1500);
  };

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("message", text);
    socket.emit("typing", false);
    clearTimeout(timer.current);
    setText("");
  };

  if (!me) {
    return (
      <main className="login">
        <form onSubmit={login} className="login-card">
          <h1>Relay</h1>
          <p>Live rooms for your team. Pick a name to step in.</p>
          <label htmlFor="n">Your name</label>
          <input id="n" autoFocus maxLength={20} value={name} placeholder="e.g. Nakul"
            onChange={(e) => { setName(e.target.value); setError(""); }} />
          {error && <span className="err" role="alert">{error}</span>}
          <button disabled={!name.trim() || !online}>{online ? "Join chat" : "Connecting to server…"}</button>
        </form>
      </main>
    );
  }

  const list = msgs[room] || [];
  return (
    <div className="app">
      <aside className={menu ? "side open" : "side"}>
        <div className="brand">Relay<span className={online ? "dot on" : "dot"} title={online ? "Connected" : "Offline"} /></div>
        <nav aria-label="Rooms">
          {ROOMS.map((r) => (
            <button key={r.id} className={r.id === room ? "room active" : "room"} onClick={() => joinRoom(r.id)}>
              <span><b>{r.id}</b><small>{r.hint}</small></span>
              <em>{counts[r.id] || 0}</em>
            </button>
          ))}
        </nav>
        <div className="who">
          <h3>In {room}</h3>
          <ul>{roster.map((u) => <li key={u}>{u}{u === me && " (you)"}</li>)}</ul>
        </div>
      </aside>

      <section className="chat">
        <header>
          <button className="burger" onClick={() => setMenu(!menu)} aria-label="Toggle rooms">☰</button>
          <div><h2>{room}</h2><small>{roster.length} online</small></div>
          <span className="me">{me}</span>
        </header>

        <div className="feed" aria-live="polite">
          {list.length === 0 && <p className="empty">No messages yet. Say something to {room}.</p>}
          {list.map((m) =>
            m.system ? (
              <div key={m.id} className="sys">{m.text}</div>
            ) : (
              <div key={m.id} className={m.user === me ? "msg mine" : "msg"}>
                <div className="meta">[{m.user}] · {fmt(m.time)}</div>
                <div className="bubble">{m.text}</div>
              </div>
            )
          )}
          <div ref={endRef} />
        </div>

        <div className="typing">{typing.length > 0 && typingText(typing)}</div>
        <form className="composer" onSubmit={send}>
          <input value={text} onChange={onType} placeholder={`Message ${room}`} maxLength={1000} aria-label="Message" />
          <button disabled={!text.trim() || !online}>Send</button>
        </form>
      </section>
    </div>
  );
}
