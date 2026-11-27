import { useEffect, useRef, useState } from "react";
import { BotMessageSquare, RotateCcw, Send, X } from "lucide-react";
import { api } from "./api";
import { useApp } from "./AppContext";

const STORAGE_KEY = "eventsphere:summer-2027:ai-chat";
const DEFAULT_CHIPS = [
  "Which events are upcoming?",
  "Show me the session schedule",
  "How do I register?",
  "Are any booths available?",
];

const timeNow = () =>
  new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function welcomeText(name) {
  return `Hi${name ? ` ${name.split(" ")[0]}` : ""} 👋 I'm the EventSphere assistant. Ask me about events, sessions, booths, exhibitors or registration — in English or Roman Urdu. I'll reply in the same language you use, using live data.`;
}

function loadMessages(name) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // ignore broken/old saved chats
  }
  return [{ id: "welcome", role: "assistant", text: welcomeText(name), time: timeNow() }];
}

export default function AIChatWidget() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => loadMessages(user?.name));
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // storage is optional
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, busy, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function send(text) {
    const value = String(text || "").trim();
    if (!value || busy) return;

    const history = messages
      .filter((item) => item.id !== "welcome")
      .slice(-8)
      .map((item) => ({ role: item.role, text: item.text }));

    setMessages((previous) => [
      ...previous,
      { id: `u-${Date.now()}`, role: "user", text: value, time: timeNow() },
    ]);
    setInput("");
    setBusy(true);

    try {
      const data = await api.assistant.ask(value, history);
      setMessages((previous) => [
        ...previous,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data?.answer || "I couldn't find an answer for that. Try asking about events or sessions.",
          time: timeNow(),
          suggestions: data?.suggestions,
        },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "I couldn't reach the EventSphere server just now. Please check your connection and try again.",
          time: timeNow(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function resetChat() {
    setMessages([{ id: "welcome", role: "assistant", text: welcomeText(user?.name), time: timeNow() }]);
    setInput("");
  }

  const lastMessage = messages[messages.length - 1];
  const chips = lastMessage?.suggestions || (messages.length === 1 ? DEFAULT_CHIPS : []);

  return (
    <>
      <button
        type="button"
        className={`ai-chat-launcher ${open ? "is-open" : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close assistant" : "Open EventSphere assistant"}
        aria-expanded={open}
        title="Need help? Chat with us"
      >
        {open ? <X size={17} /> : <BotMessageSquare size={18} strokeWidth={2.2} />}
        {!open && <span className="ai-chat-launcher-label">Need help?</span>}
      </button>

      {open && (
        <section className="ai-chat-panel" role="dialog" aria-label="EventSphere AI assistant">
          <header className="ai-chat-header">
            <span className="ai-chat-avatar"><BotMessageSquare size={18} /></span>
            <div className="ai-chat-title">
              <strong>EventSphere Assistant</strong>
              <small><i className="ai-chat-status" /> Online · knows events &amp; sessions</small>
            </div>
            <button type="button" className="ai-chat-icon" onClick={resetChat} title="New chat" aria-label="Start a new chat">
              <RotateCcw size={16} />
            </button>
            <button type="button" className="ai-chat-icon" onClick={() => setOpen(false)} title="Close" aria-label="Close chat">
              <X size={18} />
            </button>
          </header>

          <div className="ai-chat-thread" ref={scrollRef} aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`ai-chat-bubble ${message.role === "user" ? "is-user" : "is-bot"}`}
              >
                <p>{message.text}</p>
                <time>{message.role === "user" ? "You" : "Assistant"} · {message.time}</time>
              </div>
            ))}
            {busy && (
              <div className="ai-chat-bubble is-bot ai-chat-typing" aria-label="Assistant is typing">
                <span /><span /><span />
              </div>
            )}
          </div>

          {chips.length > 0 && !busy && (
            <div className="ai-chat-chips">
              {chips.slice(0, 4).map((chip) => (
                <button type="button" key={chip} onClick={() => send(chip)}>
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form
            className="ai-chat-compose"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about events, sessions, booths…"
              aria-label="Type your question"
              maxLength={1000}
              disabled={busy}
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" title="Send">
              <Send size={17} />
            </button>
          </form>
          <footer className="ai-chat-footer">Replies in your language · powered by live EventSphere data</footer>
        </section>
      )}
    </>
  );
}
