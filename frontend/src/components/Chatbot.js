import React, { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../services/api";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! 👋 I'm your AI Career Guide. Ask me anything about freelancing, career development, or skill improvement!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // ✅ Auto scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    // Add user message
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage(trimmed);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: res.data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Sorry, I'm having trouble connecting. Please try again!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* ✅ Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          backgroundColor: "#0d6efd",
          color: "#fff",
          border: "none",
          cursor: "pointer",
          fontSize: "24px",
          boxShadow: "0 4px 16px rgba(13,110,253,0.4)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.2s",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.transform = "scale(1.1)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.transform = "scale(1)")
        }
        title="AI Career Guide"
      >
        {isOpen ? "✕" : "💬"}
      </button>

      {/* ✅ Chat Panel */}
      {isOpen && (
        <div style={{
          position: "fixed",
          bottom: "90px",
          right: "24px",
          width: "360px",
          height: "480px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
          border: "1px solid #dee2e6",
          zIndex: 999,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}>

          {/* Chat Header */}
          <div style={{
            backgroundColor: "#0d6efd",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}>
            <div style={{
              width: "36px", height: "36px",
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: "50%",
              display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "18px",
            }}>
              🤖
            </div>
            <div>
              <div style={{
                color: "#fff", fontWeight: "600", fontSize: "14px",
              }}>
                AI Career Guide
              </div>
              <div style={{
                color: "rgba(255,255,255,0.8)", fontSize: "11px",
              }}>
                Powered by Gemini AI
              </div>
            </div>
            <div style={{
              marginLeft: "auto",
              width: "8px", height: "8px",
              backgroundColor: "#4ade80",
              borderRadius: "50%",
            }} />
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            overflowY: "auto",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            backgroundColor: "#f8f9fa",
          }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent:
                    msg.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div style={{
                  maxWidth: "80%",
                  padding: "10px 14px",
                  borderRadius:
                    msg.role === "user"
                      ? "16px 16px 4px 16px"
                      : "16px 16px 16px 4px",
                  backgroundColor:
                    msg.role === "user" ? "#0d6efd" : "#ffffff",
                  color: msg.role === "user" ? "#fff" : "#212529",
                  fontSize: "13px",
                  lineHeight: "1.5",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                  border:
                    msg.role === "bot"
                      ? "1px solid #dee2e6"
                      : "none",
                  whiteSpace: "pre-wrap",
                }}>
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Loading dots */}
            {loading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #dee2e6",
                  borderRadius: "16px 16px 16px 4px",
                  padding: "10px 16px",
                  fontSize: "18px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                }}>
                  <span style={{ animation: "blink 1s infinite" }}>
                    ●
                  </span>{" "}
                  <span style={{
                    animation: "blink 1s infinite 0.2s",
                  }}>
                    ●
                  </span>{" "}
                  <span style={{
                    animation: "blink 1s infinite 0.4s",
                  }}>
                    ●
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{
            padding: "12px",
            borderTop: "1px solid #dee2e6",
            backgroundColor: "#ffffff",
            display: "flex",
            gap: "8px",
            alignItems: "flex-end",
          }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about freelancing or career..."
              rows={1}
              style={{
                flex: 1,
                padding: "10px 12px",
                borderRadius: "20px",
                border: "1px solid #dee2e6",
                fontSize: "13px",
                resize: "none",
                fontFamily: "inherit",
                outline: "none",
                lineHeight: "1.4",
              }}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              style={{
                width: "38px", height: "38px",
                borderRadius: "50%",
                backgroundColor:
                  loading || !input.trim() ? "#dee2e6" : "#0d6efd",
                color: "#fff", border: "none",
                cursor:
                  loading || !input.trim() ? "not-allowed" : "pointer",
                fontSize: "16px",
                display: "flex", alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              ➤
            </button>
          </div>

        </div>
      )}

      {/* ✅ CSS for loading animation */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
    </>
  );
}

export default Chatbot;