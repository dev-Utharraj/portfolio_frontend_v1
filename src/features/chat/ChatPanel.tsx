"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { Notice } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/format";
import { Markdown } from "./Markdown";
import { MAX_QUESTION_LENGTH, type Quota } from "./reply";
import { useChat, type ChatMessage } from "./useChat";

const SUGGESTIONS = [
  "Tell me about yourself.",
  "What are your technical skills?",
  "What projects have you worked on?",
  "What is your professional experience?",
  "Which technologies do you work with?",
  "What are your strongest technical skills?",
  "How can I contact you?",
];

const TIME = { hour: "numeric", minute: "2-digit" } as const;

export function ChatPanel({ onClose }: { onClose: () => void }) {
  const { messages, pending, error, quota, send, retry, reset } = useChat();
  const exhausted = quota?.remaining === 0;
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, pending, error, exhausted]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (pending || exhausted || !draft.trim()) return;
    send(draft);
    setDraft("");
  }

  return (
    <section
      role="dialog"
      aria-label="Portfolio assistant"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="fixed inset-0 z-50 flex animate-rise flex-col overflow-hidden bg-surface sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(40rem,calc(100dvh-3rem))] sm:w-100 sm:rounded-3xl sm:shadow-[0_24px_64px_-12px_rgb(20_22_58/0.5)] sm:ring-1 sm:ring-line"
    >
      <header className="flex items-center gap-3 bg-primary py-3 pr-2 pl-4 text-on-primary [--focus:var(--on-primary)]">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20">
          <Icon name="chat" />
        </span>
        <div className="mr-auto min-w-0">
          <h2 className="leading-tight font-bold">Portfolio assistant</h2>
          <p className="text-sm leading-tight opacity-90">AI answers from this portfolio</p>
        </div>
        {messages.length > 0 && (
          <IconButton
            icon="refresh"
            label="Start a new chat"
            className="hover:bg-white/15"
            onClick={() => {
              reset();
              inputRef.current?.focus();
            }}
          />
        )}
        <IconButton icon="close" label="Close chat" className="hover:bg-white/15" onClick={onClose} />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        <div role="log" aria-label="Conversation" className="space-y-4">
          <Bubble role="assistant">
            Hello! Ask me about the skills, projects and experience on this site.
          </Bubble>
          {messages.map((message) => (
            <Message key={message.id} message={message} onNavigate={onClose} />
          ))}
        </div>

        {messages.length === 0 && !exhausted && (
          <ul className="mt-5 flex flex-col items-start gap-2" aria-label="Suggested questions">
            {SUGGESTIONS.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => send(suggestion)}
                  className="min-h-10 rounded-xl border border-control px-3.5 py-2 text-left text-[0.9375rem] font-medium transition-colors hover:bg-sunken"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}

        {pending && (
          <div role="status" aria-label="Looking that up" className="mt-4 flex w-fit gap-1.5 rounded-2xl rounded-bl-sm bg-sunken px-4 py-4">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-2 animate-dot rounded-full bg-ink"
                style={{ animationDelay: `${dot * 140}ms` }}
              />
            ))}
          </div>
        )}
        {error && (
          <div role="alert" className="mt-4 rounded-2xl bg-danger-soft p-4 text-danger">
            <p>{error}</p>
            <Button variant="secondary" size="sm" icon="refresh" className="mt-3" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
        {exhausted && !pending && <LimitNotice quota={quota} />}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="flex items-end gap-2 border-t border-line p-3 pb-2">
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <textarea
          ref={inputRef}
          id="chat-input"
          rows={1}
          value={draft}
          maxLength={MAX_QUESTION_LENGTH}
          readOnly={exhausted}
          aria-describedby="chat-quota"
          placeholder={exhausted ? "No questions left today" : "Ask a question"}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          className="field field-sizing-content max-h-32 min-h-12 resize-none read-only:cursor-not-allowed read-only:opacity-60"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={pending || exhausted || !draft.trim()}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Icon name="send" />
        </button>
      </form>
      <p
        id="chat-quota"
        className="flex flex-wrap justify-between gap-x-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-xs text-muted"
      >
        <span aria-live="polite" className="font-semibold text-ink">
          {quota && `${quota.remaining} of ${quota.limit} questions left today`}
        </span>
        <span>AI can make mistakes</span>
      </p>
    </section>
  );
}

function LimitNotice({ quota }: { quota: Quota }) {
  const reset = new Date(quota.resets_at).toLocaleString([], { weekday: "long", ...TIME });
  return (
    <Notice tone="info" className="mt-4">
      <p className="font-semibold">That’s all the questions for today</p>
      <p className="mt-1">
        Thanks for your interest! Your daily allowance is used up. You can ask {quota.limit} more from{" "}
        <time dateTime={quota.resets_at}>{reset}</time>.
      </p>
    </Notice>
  );
}

function Message({ message, onNavigate }: { message: ChatMessage; onNavigate: () => void }) {
  const time = new Date(message.at);
  return (
    <div className={cx("flex flex-col", message.role === "visitor" ? "items-end" : "items-start")}>
      <Bubble role={message.role}>
        <span className="sr-only">{message.role === "visitor" ? "You: " : "Assistant: "}</span>
        {message.role === "visitor" ? (
          <p className="break-words whitespace-pre-wrap">{message.text}</p>
        ) : (
          <Markdown text={message.text} onNavigate={onNavigate} />
        )}
      </Bubble>
      <time dateTime={message.at} className="mt-1 px-1 text-xs text-muted">
        {time.toLocaleTimeString([], TIME)}
      </time>
    </div>
  );
}

function Bubble({ role, children }: { role: ChatMessage["role"]; children: React.ReactNode }) {
  return (
    <div
      className={cx(
        "max-w-[88%] rounded-2xl px-4 py-3 text-[0.9375rem] leading-relaxed",
        role === "visitor" ? "rounded-br-sm bg-primary text-on-primary" : "w-fit rounded-bl-sm bg-sunken",
      )}
    >
      {children}
    </div>
  );
}
