
import { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Sparkles,
  User,
  Trash2,
  LoaderCircle,
  TrendingUp,
  AlertTriangle,
  Copy,
  FileSearch,
} from "lucide-react";
import api from "../services/api";

const suggestions = [
  {
    icon: TrendingUp,
    text: "Give me a reconciliation summary",
  },
  {
    icon: AlertTriangle,
    text: "Explain all amount mismatches",
  },
  {
    icon: Copy,
    text: "Find duplicate transactions",
  },
  {
    icon: FileSearch,
    text: "Which records are missing?",
  },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm your FinMatch AI assistant. I can analyze your reconciliation data, investigate mismatches, identify duplicates, and explain financial exceptions. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(message = input) {
    const question = message.trim();

    if (!question || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: question },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const history = updatedMessages
        .slice(-11, -1)
        .map(({ role, content }) => ({ role, content }));

      const response = await api.post("/ai/chat", {
        question,
        history,
      });

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.data.answer,
          data: response.data.data,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            error.response?.data?.detail ||
            "Unable to connect to FinMatch AI. Please try again.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([
      {
        role: "assistant",
        content:
          "Chat cleared! I'm ready to analyze your financial reconciliation data.",
      },
    ]);
  }

  return (
    <main className="ai-page">
      <header className="ai-header">
        <div>
          <div className="ai-title">
            <div className="ai-title-icon">
              <Bot size={25} />
            </div>
            <div>
              <h1>AI Assistant</h1>
              <p>Intelligent financial reconciliation copilot</p>
            </div>
          </div>
        </div>

        <button className="ai-clear-btn" onClick={clearChat}>
          <Trash2 size={16} />
          Clear chat
        </button>
      </header>

      <section className="ai-chat-container">
        <div className="ai-status">
          <span className="online-dot" />
          Gemini AI connected
          <span className="ai-powered">
            <Sparkles size={13} /> Powered by Gemini
          </span>
        </div>

        <div className="ai-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`ai-message ${
                message.role === "user" ? "user-message" : ""
              }`}
            >
              <div className="ai-avatar">
                {message.role === "user" ? (
                  <User size={18} />
                ) : (
                  <Bot size={19} />
                )}
              </div>

              <div className="ai-message-content">
                <strong>
                  {message.role === "user"
                    ? "You"
                    : "FinMatch AI"}
                </strong>
                <p className={message.error ? "ai-error" : ""}>
                  {message.content}
                </p>

                {message.data && (
                  <div className="ai-data-card">
                    <div>
                      <span>Total transactions</span>
                      <strong>
                        {message.data.total_transactions}
                      </strong>
                    </div>
                    <div>
                      <span>Matched</span>
                      <strong>{message.data.matched}</strong>
                    </div>
                    <div>
                      <span>Mismatches</span>
                      <strong>
                        {message.data.amount_mismatches}
                      </strong>
                    </div>
                    <div>
                      <span>Duplicates</span>
                      <strong>{message.data.duplicates}</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="ai-message">
              <div className="ai-avatar">
                <Bot size={19} />
              </div>
              <div className="ai-message-content">
                <strong>FinMatch AI</strong>
                <p className="ai-thinking">
                  <LoaderCircle size={15} className="spin" />
                  Analyzing your financial records...
                </p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {messages.length <= 1 && (
          <div className="ai-suggestions">
            <p>Suggested questions</p>
            <div>
              {suggestions.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  onClick={() => sendMessage(text)}
                  disabled={loading}
                >
                  <Icon size={16} />
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          className="ai-input-area"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask anything about your financial reconciliation..."
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
          >
            <Send size={19} />
          </button>
        </form>

        <p className="ai-disclaimer">
          AI-generated explanations are based on available reconciliation
          data. Verify important financial decisions independently.
        </p>
      </section>
    </main>
  );
}
