import { API_URL, SOCKET_URL } from "../config";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import "./ChatWidget.css";

// ── singleton socket ──────────────────────────────────────────────────────────
let _socket = null;
function getSocket() {
  if (!_socket) _socket = io(SOCKET_URL);
  return _socket;
}

// ── sessionStorage helpers ────────────────────────────────────────────────────
const storageKey = (id, role) => `chat_messages_${id}_${role}`;
const unreadKey  = (id, role) => `chat_unread_${id}_${role}`;

function loadMessages(commandId, role) {
  try { const raw = sessionStorage.getItem(storageKey(commandId, role)); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
function saveMessages(commandId, role, msgs) {
  try { sessionStorage.setItem(storageKey(commandId, role), JSON.stringify(msgs)); } catch {}
}
function loadUnread(commandId, role) {
  try { return parseInt(sessionStorage.getItem(unreadKey(commandId, role)) || "0", 10); } catch { return 0; }
}
function saveUnread(commandId, role, n) {
  try { sessionStorage.setItem(unreadKey(commandId, role), String(n)); } catch {}
}
function clearChat(commandId, role) {
  try { sessionStorage.removeItem(storageKey(commandId, role)); sessionStorage.removeItem(unreadKey(commandId, role)); } catch {}
}

/* ── SVG Icons ── */
const Ic = {
  Chat: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  Close: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Send: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  ),
  Phone: () => (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  Driver: () => (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/>
      <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  ),
  User: () => (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  EmptyChat: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
};

// ── ChatWidget ────────────────────────────────────────────────────────────────
export default function ChatWidget({ commandId, myRole, myName, isActive, contactInfo, onDelivered }) {
  const orderIds = Array.isArray(commandId) ? commandId : commandId ? [commandId] : [];
  const contacts = Array.isArray(contactInfo) ? contactInfo : contactInfo ? [{ ...contactInfo, commandId: orderIds[0] }] : [];

  const [activeIdx, setActiveIdx] = useState(0);
  const [open, setOpen]           = useState(false);
  const [messages, setMessages]   = useState({});
  const [draft, setDraft]         = useState("");
  const [unread, setUnread]       = useState({});
  const [hasNewMsg, setHasNewMsg] = useState(false);

  const bottomRef   = useRef(null);
  const inputRef    = useRef(null);
  const socketRef   = useRef(null);
  const openRef     = useRef(open);
  const windowRef   = useRef(null);
  const fabRef      = useRef(null);
  const newMsgTimer = useRef(null);

  useEffect(() => { openRef.current = open; }, [open]);

  const activeOrderId = orderIds[activeIdx] || orderIds[0];
  const activeContact = contacts[activeIdx] || contacts[0];
  const totalUnread   = Object.values(unread).reduce((s, n) => s + n, 0);
  const isDriver      = myRole === "driver";

  useEffect(() => { setActiveIdx(0); }, [orderIds.join(",")]);

  useEffect(() => {
    if (!orderIds.length) return;
    const msgs = {}; const unr = {};
    for (const id of orderIds) { msgs[id] = loadMessages(id, myRole); unr[id] = loadUnread(id, myRole); }
    setMessages(msgs); setUnread(unr);
    if (Object.values(unr).some((n) => n > 0)) setHasNewMsg(true);
  }, [orderIds.join(","), myRole]);

  useEffect(() => {
    if (!open) return;
    const handleMouseDown = (e) => {
      if (!windowRef.current?.contains(e.target) && !fabRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [open]);

  useEffect(() => {
    if (!orderIds.length || !isActive) return;
    const socket = getSocket(); socketRef.current = socket;
    for (const id of orderIds) socket.emit("join:order", { commandId: id });

    const handleIncoming = ({ text, from, fromRole, commandId: msgOrderId, timestamp }) => {
      const orderId = msgOrderId; if (!orderId) return;
      const isMine = fromRole === myRole;
      const msg = { text, from, fromRole, timestamp, isMine };
      setMessages((prev) => {
        const prevList = prev[orderId] || [];
        const updated = { ...prev, [orderId]: [...prevList, msg] };
        saveMessages(orderId, myRole, updated[orderId]);
        return updated;
      });
      const isCurrentlyViewing = openRef.current && orderId === activeOrderId;
      if (!isCurrentlyViewing) {
        setUnread((prev) => {
          const next = { ...prev, [orderId]: (prev[orderId] || 0) + 1 };
          saveUnread(orderId, myRole, next[orderId]); return next;
        });
        setHasNewMsg(true);
        if (newMsgTimer.current) clearTimeout(newMsgTimer.current);
        newMsgTimer.current = setTimeout(() => setHasNewMsg(false), 1200);
      }
    };

    const handleDelivered = ({ commandId: doneId }) => {
      const orderId = doneId; if (!orderId) return;
      clearChat(orderId, myRole);
      setMessages((prev) => { const n = { ...prev }; delete n[orderId]; return n; });
      setUnread((prev) => { const n = { ...prev }; delete n[orderId]; return n; });
      if (orderIds.length <= 1) setOpen(false);
      onDelivered?.(orderId);
    };

    socket.on("chat:message", handleIncoming);
    socket.on("order:delivered", handleDelivered);
    return () => { socket.off("chat:message", handleIncoming); socket.off("order:delivered", handleDelivered); };
  }, [orderIds.join(","), isActive, myRole, activeOrderId, onDelivered]);

  useEffect(() => { if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open, activeIdx]);

  useEffect(() => {
    if (open && activeOrderId) {
      setUnread((prev) => { const next = { ...prev, [activeOrderId]: 0 }; saveUnread(activeOrderId, myRole, 0); return next; });
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open, activeOrderId, myRole]);

  const sendMessage = useCallback(() => {
    const text = draft.trim();
    if (!text || !socketRef.current || !activeOrderId) return;
    const msg = { text, from: myName, fromRole: myRole, commandId: activeOrderId, timestamp: new Date().toISOString(), isMine: true };
    socketRef.current.emit("chat:message", msg);
    setMessages((prev) => {
      const prevList = prev[activeOrderId] || [];
      const updated = { ...prev, [activeOrderId]: [...prevList, msg] };
      saveMessages(activeOrderId, myRole, updated[activeOrderId]); return updated;
    });
    setDraft("");
  }, [draft, myName, myRole, activeOrderId]);

  const handleKeyDown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  if (!isActive || !orderIds.length) return null;

  const otherLabel  = isDriver ? "Client" : "Driver";
  const contactName = activeContact?.name  || otherLabel;
  const contactPhone = activeContact?.phone || null;
  const currentMsgs = messages[activeOrderId] || [];
  const roleSuffix  = isDriver ? "--driver" : "--client";

  return (
    <>
      {/* ── FAB ── */}
      <button
        ref={fabRef}
        className={`chat-fab${isDriver ? " chat-fab--driver" : ""}${hasNewMsg ? " new-msg" : ""}`}
        onClick={() => setOpen((o) => !o)}
        title={open ? "Close chat" : `Chat with ${otherLabel}`}
      >
        {open ? <Ic.Close /> : <Ic.Chat />}
        {!open && totalUnread > 0 && (
          <span className="chat-fab-badge">{totalUnread > 9 ? "9+" : totalUnread}</span>
        )}
      </button>

      {/* ── CHAT WINDOW ── */}
      {open && (
        <div className={`chat-window chat-window${roleSuffix}`} ref={windowRef}>

          {/* Header */}
          <div className={`chat-header chat-header${roleSuffix}`}>
            <div className="chat-header-avatar">
              {isDriver ? <Ic.User /> : <Ic.Driver />}
            </div>
            <div className="chat-header-info">
              <div className="chat-header-title">Chat with {contactName}</div>
              {contactPhone && (
                <div className="chat-header-phone">
                  <Ic.Phone /> {contactPhone}
                </div>
              )}
              <div className="chat-header-live">
                <span className="chat-live-dot" />
                Live — order in progress
              </div>
            </div>
            <button className="chat-close-btn" onClick={() => setOpen(false)}><Ic.Close /></button>
          </div>

          {/* Order switcher */}
          {orderIds.length > 1 && (
            <div className={`chat-order-tabs chat-order-tabs${roleSuffix}`}>
              {orderIds.map((id, idx) => {
                const c = contacts[idx]; const u = unread[id] || 0;
                const lbl = c?.name ? `#${idx + 1} ${c.name}` : `Order ${idx + 1}`;
                return (
                  <button
                    key={id}
                    className={`chat-order-tab chat-order-tab${roleSuffix}${activeIdx === idx ? " active" : ""}`}
                    onClick={() => setActiveIdx(idx)}
                  >
                    {lbl}
                    {u > 0 && <span className="chat-tab-badge">{u}</span>}
                  </button>
                );
              })}
            </div>
          )}

          {/* Messages */}
          <div className={`chat-messages chat-messages${roleSuffix}`}>
            {currentMsgs.length === 0 ? (
              <div className={`chat-empty chat-empty${roleSuffix}`}>
                <div className="chat-empty-icon"><Ic.EmptyChat /></div>
                <div>No messages yet</div>
                <div style={{ fontSize: "12px", opacity: 0.7 }}>Say hi to your {otherLabel.toLowerCase()}!</div>
              </div>
            ) : (
              currentMsgs.map((msg, i) => {
                const isMine = msg.fromRole === myRole;
                const time = msg.timestamp
                  ? new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : "";
                const currDate = new Date(msg.timestamp).toDateString();
                const prevDate = i > 0 ? new Date(currentMsgs[i - 1]?.timestamp).toDateString() : null;
                const showDivider = i === 0 || currDate !== prevDate;
                const senderInitial = (msg.from || otherLabel)[0]?.toUpperCase();

                return (
                  <React.Fragment key={i}>
                    {showDivider && (
                      <div className={`chat-date-divider chat-date-divider${roleSuffix}`}>
                        {new Date(msg.timestamp).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
                      </div>
                    )}
                    <div className={`chat-row ${isMine ? "mine" : "theirs"}`}>
                      {!isMine && (
                        <div className={`chat-mini-avatar chat-mini-avatar${roleSuffix}`}>{senderInitial}</div>
                      )}
                      <div className={`chat-bubble ${isMine ? `mine${roleSuffix}` : `theirs${roleSuffix}`}`}>
                        {!isMine && <div className="chat-bubble-sender">{msg.from}</div>}
                        {msg.text}
                        <div className="chat-bubble-time">{time}</div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className={`chat-input-row chat-input-row${roleSuffix}`}>
            <textarea
              ref={inputRef}
              className={`chat-textarea chat-textarea${roleSuffix}`}
              rows={1}
              placeholder={`Message ${otherLabel.toLowerCase()}…`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className={`chat-send chat-send${roleSuffix}`}
              onClick={sendMessage}
              disabled={!draft.trim()}
              title="Send"
            >
              <Ic.Send />
            </button>
          </div>
        </div>
      )}
    </>
  );
}