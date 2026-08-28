import { useState } from "react";
import { Send, Bot, User, Sparkles, CheckCircle2, AlertTriangle, ShieldCheck, Terminal } from "lucide-react";
import type { CaseMessage } from "../types";
import { replyCaseApi } from "../services/apiClient";

interface CaseConversationProps {
  caseId: string;
  initialMessages?: CaseMessage[];
}

export function CaseConversation({ caseId, initialMessages = [] }: CaseConversationProps) {
  const [messages, setMessages] = useState<CaseMessage[]>(initialMessages);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const userMessage: CaseMessage = {
      id: `msg-${Date.now()}`,
      caseId,
      sender: "CUSTOMER",
      text: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsSending(true);

    try {
      if (caseId.startsWith("CASE-")) {
        const response = await replyCaseApi(caseId, userMessage.text, "CUSTOMER");
        if (response.reply) {
          const agentMessage: CaseMessage = {
            id: `msg-agent-${Date.now()}`,
            caseId,
            sender: "AGENT",
            text: response.reply,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, agentMessage]);
        }
      } else {
        setTimeout(() => {
          const agentMessage: CaseMessage = {
            id: `msg-agent-${Date.now()}`,
            caseId,
            sender: "AGENT",
            text: "Thank you for providing the additional telemetry. The Resolution Agent has logged the hardware diagnostic state and matched the failure pattern.",
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, agentMessage]);
          setIsSending(false);
        }, 600);
      }
    } catch {
      // Fallback
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="card overflow-hidden flex flex-col h-[520px]">
      {/* Header */}
      <div className="border-b border-ink-100 bg-ink-50/70 p-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-600 text-white">
            <Bot size={15} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-ink-900">Customer Resolution Dialogue Loop</h4>
            <p className="text-[10px] text-ink-500">Autonomous telemetry gathering & verified troubleshooting</p>
          </div>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Agent Active
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/30">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-ink-400 space-y-1">
            <Bot size={28} className="text-ink-300" />
            <p className="text-xs">No conversation history yet.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isAgent = msg.sender === "AGENT" || msg.sender === "SYSTEM";
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[85%] ${isAgent ? "mr-auto" : "ml-auto flex-row-reverse"}`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isAgent ? "bg-accent-100 text-accent-700 border border-accent-200" : "bg-ink-900 text-white"
                  }`}
                >
                  {isAgent ? <Bot size={14} /> : <User size={14} />}
                </div>

                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                    isAgent
                      ? "bg-white text-ink-800 border border-ink-200 shadow-2xs"
                      : "bg-accent-600 text-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-[10px] opacity-80">
                      {isAgent ? "Resolution Agent" : "Customer"}
                    </span>
                    <span className="text-[9px] opacity-60">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex gap-2 mr-auto items-center text-xs text-ink-400">
            <Bot size={15} className="animate-spin text-accent-600" />
            <span>Resolution Agent is typing...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="border-t border-ink-100 p-3 bg-white flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Reply with device behavior, temperature, or test feedback..."
          className="focus-ring flex-1 rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isSending}
          className="focus-ring flex h-8 w-8 items-center justify-center rounded-xl bg-accent-600 text-white hover:bg-accent-700 disabled:opacity-40 transition-colors cursor-pointer"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
