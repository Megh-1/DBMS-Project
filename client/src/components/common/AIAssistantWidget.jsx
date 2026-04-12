import { useMemo, useState } from "react";
import { Bot, MessageCircle, SendHorizontal, X } from "lucide-react";
import toast from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { assistantAPI } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const defaultPrompts = {
  STUDENT: [
    "Based on my skillset, suggest matching stations.",
    "Show stations in my city relevant to my skills.",
    "Which open opportunities best match my profile?",
  ],
  FACULTY: [
    "Summarize students I should prioritize this week.",
    "Which assigned stations need immediate follow-up?",
    "Give me an evaluation planning checklist for my current students.",
  ],
  STATION_MENTOR: [
    "Suggest how to improve my opportunity descriptions.",
    "Summarize current openings and likely candidate fit.",
    "Recommend next actions for application pipeline management.",
  ],
  ADMIN: [
    "Summarize top operational risks right now.",
    "What should I prioritize before the next allocation run?",
    "Analyze pending compliance/report pressure points.",
  ],
};

function AIAssistantWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi. I can help with portal-aware suggestions based on your role and current data.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const prompts = useMemo(
    () => defaultPrompts[user?.role] || ["How can you help me today?"],
    [user?.role],
  );

  const askAssistant = async (text) => {
    const message = text.trim();
    if (!message || sending) return;

    const nextMessages = [...messages, { role: "user", content: message }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const response = await assistantAPI.chat({ message });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.data.reply || "No response." },
      ]);
    } catch (error) {
      toast.error(error.response?.data?.error || "Assistant request failed");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I could not complete that request. Please try again in a moment.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  if (!user) return null;

  return (
    <div className="ai-assistant-root">
      {open && (
        <section className="ai-assistant-panel">
          <header className="ai-assistant-header">
            <div className="ai-assistant-title">
              <Bot size={16} />
              <strong>AI Assistant</strong>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              <X size={16} />
            </button>
          </header>

          <div className="ai-assistant-prompts">
            {prompts.slice(0, 2).map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => askAssistant(prompt)}
                disabled={sending}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="ai-assistant-messages">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`ai-msg ${message.role === "user" ? "user" : "assistant"}`}
              >
                {message.role === "assistant" ? (
                  <div className="ai-msg-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  message.content
                )}
              </div>
            ))}
            {sending && (
              <div
                className="ai-msg assistant ai-msg-loading"
                aria-live="polite"
              >
                <span className="ai-loading-dot" />
                <span className="ai-loading-dot" />
                <span className="ai-loading-dot" />
                <span className="ai-loading-text">
                  Assistant is thinking...
                </span>
              </div>
            )}
          </div>

          <form
            className="ai-assistant-input"
            onSubmit={(event) => {
              event.preventDefault();
              askAssistant(input);
            }}
          >
            <input
              className="form-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask for role-aware suggestions"
              disabled={sending}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={sending}
            >
              <SendHorizontal size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ai-assistant-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open AI assistant"
      >
        <MessageCircle size={20} />
      </button>
    </div>
  );
}

export default AIAssistantWidget;
