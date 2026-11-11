import { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_URL, api, getToken } from "../api";

const ROOMS = [
  { id: "general", name: "General", description: "Everyday conversations", icon: "✳" },
  { id: "tech", name: "Tech", description: "Code, tools and ideas", icon: "⌘" },
  { id: "random", name: "Random", description: "Anything goes", icon: "☻" }
];

function initials(name = "?") {
  return name.trim().slice(0, 1).toUpperCase();
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function Chat({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [socket, setSocket] = useState(null);
  const [active, setActive] = useState({ type: "room", id: "general", name: "General" });
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    api("/users")
      .then(({ users: list }) => setUsers(list))
      .catch((err) => setError(err.message));

    const connection = io(API_URL, { auth: { token: getToken() } });
    setSocket(connection);

    connection.on("presence:list", (ids) => setOnlineUsers(new Set(ids)));
    connection.on("presence:update", ({ userId, online }) => {
      setOnlineUsers((old) => {
        const next = new Set(old);
        if (online) next.add(userId);
        else next.delete(userId);
        return next;
      });
    });
    connection.on("connect_error", (err) => setError(err.message || "Chat connection failed"));
    connection.on("message:new", (message) => {
      setMessages((old) => {
        if (old.some((item) => item._id === message._id)) return old;
        const current = activeRef.current;
        const isCurrentRoom = current.type === "room" && message.room === current.id;
        const senderId = String(message.sender?._id || message.sender);
        const isCurrentPrivate = current.type === "private" &&
          (senderId === current.id || senderId === user.id) && !message.room;
        return isCurrentRoom || isCurrentPrivate ? [...old, message] : old;
      });
    });

    return () => connection.disconnect();
  }, [user.id]);

  useEffect(() => {
    if (!socket) return;
    let cancelled = false;
    setMessages([]);
    setLoadingMessages(true);
    setError("");

    const path = active.type === "room"
      ? `/messages/room/${active.id}`
      : `/messages/private/${active.id}`;

    api(path)
      .then(({ messages: history }) => { if (!cancelled) setMessages(history); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoadingMessages(false); });

    if (active.type === "room") socket.emit("room:join", active.id);
    else socket.emit("private:join", active.id);

    return () => { cancelled = true; };
  }, [active, socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeSubtitle = useMemo(() => {
    if (active.type === "room") return active.description || "Room conversation";
    return onlineUsers.has(active.id) ? "Online now" : "Offline";
  }, [active, onlineUsers]);

  function selectRoom(room) {
    setActive({ type: "room", id: room.id, name: room.name, description: room.description });
  }

  function selectUser(person) {
    setActive({ type: "private", id: person.id, name: person.username });
  }

  function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !socket?.connected) {
      if (!socket?.connected) setError("Reconnecting… please try again in a moment.");
      return;
    }
    setError("");
    const eventName = active.type === "room" ? "room:send" : "private:send";
    const payload = active.type === "room"
      ? { room: active.id, content }
      : { recipientId: active.id, content };

    socket.emit(eventName, payload, (result) => {
      if (!result?.ok) setError(result?.message || "Message could not be sent");
    });
    setDraft("");
  }

  const isMine = (message) => String(message.sender?._id || message.sender) === user.id;

  return (
    <main className="chat-app">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand-lockup"><div className="brand-mark small">C</div><span>Connect<span className="brand-accent">X</span></span></div>
          <div className="profile-chip"><div className="avatar">{initials(user.username)}</div><div className="profile-copy"><strong>{user.username}</strong><span>{user.email}</span></div><button className="icon-button" title="Log out" onClick={onLogout}>↗</button></div>
        </div>

        <div className="sidebar-section">
          <div className="section-heading"><span>CHAT ROOMS</span><span className="section-count">03</span></div>
          {ROOMS.map((room) => (
            <button key={room.id} className={`nav-item ${active.type === "room" && active.id === room.id ? "selected" : ""}`} onClick={() => selectRoom(room)}>
              <span className="nav-icon">{room.icon}</span><span className="nav-copy"><strong>{room.name}</strong><small>{room.description}</small></span>
              {active.type === "room" && active.id === room.id && <span className="selected-dot" />}
            </button>
          ))}
        </div>

        <div className="sidebar-section people-section">
          <div className="section-heading"><span>PEOPLE</span><span className="section-count">{users.length.toString().padStart(2, "0")}</span></div>
          {users.length === 0 ? <p className="empty-people">No other users yet. Open another browser and create an account to test chat.</p> : users.map((person) => (
            <button key={person.id} className={`nav-item person-item ${active.type === "private" && active.id === person.id ? "selected" : ""}`} onClick={() => selectUser(person)}>
              <span className="avatar person-avatar">{initials(person.username)}<i className={onlineUsers.has(person.id) ? "online" : ""} /></span>
              <span className="nav-copy"><strong>{person.username}</strong><small>{onlineUsers.has(person.id) ? "Online" : "Offline"}</small></span>
              {active.type === "private" && active.id === person.id && <span className="selected-dot" />}
            </button>
          ))}
        </div>
        <div className="sidebar-bottom"><span className={`connection-dot ${socket?.connected ? "connected" : ""}`} />{socket?.connected ? "Connected" : "Connecting to chat…"}<span className="version">v1.0</span></div>
      </aside>

      <section className="conversation">
        <header className="chat-header">
          <div className="header-avatar">{active.type === "room" ? " #" : initials(active.name)}</div>
          <div className="header-copy"><h2>{active.name}</h2><p>{active.type === "private" && onlineUsers.has(active.id) ? <span className="live-dot" /> : null}{activeSubtitle}</p></div>
          <div className="header-label"><span className="live-dot" /> LIVE CHAT</div>
        </header>

        <div className="message-area">
          <div className="date-divider"><span>MESSAGES</span></div>
          {loadingMessages ? <div className="message-state">Loading conversation…</div> : messages.length === 0 ? (
            <div className="empty-chat"><div className="empty-chat-icon">✳</div><h3>It’s quiet in here</h3><p>Send the first message and get the conversation started.</p></div>
          ) : messages.map((message) => (
            <div key={message._id} className={`message-row ${isMine(message) ? "mine" : ""}`}>
              {!isMine(message) && <div className="avatar message-avatar">{initials(message.sender?.username || "U")}</div>}
              <div className="message-content">
                {!isMine(message) && <span className="sender-name">{message.sender?.username || "User"}</span>}
                <div className="bubble">{message.content}</div>
                <span className="message-time">{formatTime(message.createdAt)}{isMine(message) ? " · You" : ""}</span>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {error && <div className="inline-error">{error}<button onClick={() => setError("")}>×</button></div>}
        <form className="composer" onSubmit={sendMessage}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${active.type === "room" ? "#" : ""}${active.name}…`} maxLength="2000" aria-label="Write a message" />
          <span className="composer-hint">Enter to send</span>
          <button className="send-button" type="submit" disabled={!draft.trim()}>↑</button>
        </form>
        <p className="privacy-note">Be kind. Keep conversations respectful.</p>
      </section>
    </main>
  );
}
