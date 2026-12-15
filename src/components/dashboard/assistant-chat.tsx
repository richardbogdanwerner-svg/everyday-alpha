"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Restore the saved chat after mount to avoid a server/client mismatch. */

import * as React from "react";
import { ArrowUp, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/primitives";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const STORAGE_KEY = "everyday.assistant.v1";
const MAX_MESSAGES = 20;

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadHistory(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ChatMessage =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as ChatMessage).id === "string" &&
          ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") &&
          typeof (item as ChatMessage).content === "string",
      )
      .slice(-MAX_MESSAGES);
  } catch {
    return [];
  }
}

export function AssistantChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [ready, setReady] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const endRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setMessages(loadHistory());
    setReady(true);
    return () => abortRef.current?.abort();
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
    } catch {
      // Storage full or blocked: the chat still works for this session.
    }
  }, [messages, ready]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;

    const userMessage: ChatMessage = { id: createId(), role: "user", content: text };
    const history = [...messages, userMessage].slice(-MAX_MESSAGES);
    setMessages(history);
    setInput("");
    setBusy(true);
    setError(null);

    const assistantId = createId();
    setMessages((current) => [...current, { id: assistantId, role: "assistant", content: "" }]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((message) => ({ role: message.role, content: message.content })),
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? `The assistant did not answer (HTTP ${response.status}).`);
        setMessages((current) => current.filter((message) => message.id !== assistantId));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages((current) => current.map((message) => (message.id === assistantId ? { ...message, content: full } : message)));
      }
      if (!full.trim()) {
        setError("The assistant returned an empty answer. Try again.");
        setMessages((current) => current.filter((message) => message.id !== assistantId));
      }
    } catch (caught) {
      if ((caught as Error).name !== "AbortError") {
        setError("Could not reach the assistant. Check your connection and try again.");
      }
      setMessages((current) => current.filter((message) => message.id !== assistantId || message.content.length > 0));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
    setBusy(false);
  }

  function clear() {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setBusy(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }

  return (
    <div className="flex min-h-[60vh] flex-col rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <p className="flex items-center gap-2 text-sm font-medium"><Sparkles aria-hidden="true" className="size-4 text-primary" /> EVERYDAY assistant</p>
        <Button variant="ghost" size="sm" onClick={clear} disabled={messages.length === 0 && !busy}>
          <Trash2 aria-hidden="true" /> Clear
        </Button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md text-center">
            <p className="text-sm font-medium">How can I help today?</p>
            <p className="mt-1 text-sm text-muted-foreground">Try one of these:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {["Summarize a paragraph I paste", "Plan my study week", "Rewrite this email politely", "Which tool turns images into a PDF?"].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={
                  message.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground"
                    : "max-w-[90%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2 text-sm leading-relaxed"
                }
              >
                {message.content || (busy ? "…" : "")}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border p-3">
        {error ? <Alert variant="error" className="mb-2">{error}</Alert> : null}
        <div className="flex items-end gap-2">
          <label className="sr-only" htmlFor="assistant-input">Message</label>
          <Textarea
            id="assistant-input"
            className="min-h-11 flex-1 resize-none"
            rows={1}
            maxLength={8_000}
            placeholder="Ask anything, or paste text to work on…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send();
              }
            }}
            disabled={busy}
          />
          {busy ? (
            <Button variant="outline" onClick={stop}>Stop</Button>
          ) : (
            <Button onClick={() => void send()} disabled={!input.trim()} aria-label="Send message">
              <ArrowUp aria-hidden="true" />
            </Button>
          )}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          AI can be wrong. Check important facts. Do not share passwords or private keys.
        </p>
      </div>
    </div>
  );
}
