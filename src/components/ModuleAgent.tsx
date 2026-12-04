import { useCallback, useState } from "react";
import { ArrowRight, Check, Loader2, Send } from "lucide-react";
import { api } from "../lib/api";
import type { AgentMessage, CareerGraphState, ModuleId } from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";
import { StructuredMarkdown } from "./StructuredMarkdown";

interface ModuleAgentProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onNavigate: (id: ModuleId | string) => void;
  onError: (msg: string) => void;
}

const STARTER_PROMPTS = [
  "Explain React state vs props step-by-step like I am a beginner.",
  "Analyze my current skill gaps and tell me what to learn this week.",
  "Help me debug why an async fetch call returns a Promise instead of JSON.",
  "Give me a 1-week plan to prepare for technical & HR interviews.",
];

export function ModuleAgent({
  state,
  onStateChange,
  onNavigate,
  onError,
}: ModuleAgentProps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || sending) return;
      setSending(true);
      try {
        const res = await api.post<{ reply: AgentMessage; state: CareerGraphState }>(
          "/api/ai/agent",
          { message: text.trim() }
        );
        onStateChange(res.state);
        setInput("");
      } catch (err) {
        onError(err instanceof Error ? err.message : "AI Career Coach could not respond");
      } finally {
        setSending(false);
      }
    },
    [sending, onStateChange, onError]
  );

  const handleConfirmTool = useCallback(
    async (messageId: string, actionIndex: number) => {
      try {
        const next = await api.post<CareerGraphState>("/api/ai/agent/execute-tool", {
          messageId,
          actionIndex,
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not apply suggested milestone");
      }
    },
    [onStateChange, onError]
  );

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 space-y-4">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="agent" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Context-Aware Mentor · Goal: {state.profile.targetRole} · Level:{" "}
              {state.profile.learningLevel} · {state.learningProgress.completedTopicIds.length}{" "}
              topics completed
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">AI Career Coach</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              Ask programming doubts, debugging questions, project ideas, resume advice, or weekly study plans.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              disabled={sending}
              onClick={() => sendMessage(p)}
              className="cos-btn-secondary text-left text-xs px-3 py-2 cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>
      </section>

      <section className="cos-card flex flex-col">
        <div
          className="p-6 space-y-4 max-h-[520px] overflow-y-auto"
          aria-live="polite"
          aria-label="Coach conversation history"
        >
          {state.agentMessages.map((msg) => (
            <div
              key={msg.id}
              className={`space-y-3 rounded-lg p-4 border ${
                msg.role === "user"
                  ? "ml-auto max-w-2xl bg-[var(--accent-navy)] text-[#F5F3ED] border-transparent"
                  : "bg-[var(--bg-stone)] border-[var(--border-hairline)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    msg.role === "user" ? "text-[#D6D3C7]" : "text-[var(--text-secondary)]"
                  }`}
                >
                  {msg.role === "user" ? state.profile.name : "CareerOS Coach"}
                  {msg.intent ? ` · ${msg.intent}` : ""}
                </span>
                <span
                  className={`font-mono tabular-nums ${
                    msg.role === "user" ? "text-[#D6D3C7]" : "text-[var(--text-secondary)]"
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              <StructuredMarkdown
                content={msg.text}
                tone={msg.role === "user" ? "inverse" : "default"}
              />

              {msg.reasoningSummary && (
                <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-hairline)] pt-2">
                  <strong className="text-[var(--text-primary)]">Context Used: </strong>
                  {msg.reasoningSummary}
                </p>
              )}

              {msg.toolActions && msg.toolActions.length > 0 && (
                <div className="space-y-2 pt-1">
                  {msg.toolActions.map((tool, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-semibold text-[var(--text-primary)]">
                          {tool.module} · {tool.action_name}
                        </p>
                        <p className="text-[var(--text-secondary)] truncate">{tool.parameters_json}</p>
                      </div>
                      {tool.executed ? (
                        <span className="inline-flex items-center gap-1 text-[var(--text-sage)] font-semibold shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          {tool.executionNote || "Applied"}
                        </span>
                      ) : tool.requires_user_confirmation ? (
                        <button
                          type="button"
                          onClick={() => handleConfirmTool(msg.id, idx)}
                          className="cos-btn-primary px-3 py-1.5 text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          Add to Study Plan
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}

              {msg.nextUiCards && msg.nextUiCards.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {msg.nextUiCards.map((card, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onNavigate(card.deep_link_route)}
                      className="text-left bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent-terracotta)] rounded-md p-3 transition-colors flex flex-col justify-between gap-1.5 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[var(--text-primary)]">{card.title}</p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-terracotta)]">
                        {card.cta_label}
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-[var(--border-hairline)] flex items-center gap-3"
        >
          <input
            id="coach-message-input"
            aria-label="Ask AI Career Coach"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask any programming question, concept explanation, debugging tip, or career doubt..."
            className="cos-input flex-1 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="cos-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold disabled:opacity-55 whitespace-nowrap cursor-pointer"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            {sending ? "Thinking..." : "Send"}
          </button>
        </form>
      </section>
    </div>
  );
}
