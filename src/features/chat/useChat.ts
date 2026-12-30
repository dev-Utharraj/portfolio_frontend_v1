"use client";

import { useEffect, useRef, useState } from "react";
import { describeError } from "@/lib/api/http";
import { getQuota, getReply, isDailyLimit, MAX_HISTORY, type Exchange, type Quota } from "./reply";

export interface ChatMessage {
  id: string;
  role: "visitor" | "assistant";
  text: string;
  /** ISO time. */
  at: string;
  /** Sent back with follow-up questions; only on assistant messages. */
  token?: string;
}

const STORAGE_KEY = "portfolio-chat";
const MAX_STORED = 60;

function isMessage(value: unknown): value is ChatMessage {
  const message = value as ChatMessage | null;
  return (
    typeof message?.id === "string" &&
    typeof message.text === "string" &&
    typeof message.at === "string" &&
    (message.role === "visitor" || message.role === "assistant")
  );
}

function readHistory(): ChatMessage[] {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter(isMessage) : [];
  } catch {
    return [];
  }
}

/** The latest answered questions, which let the assistant understand follow-ups. */
function toExchanges(messages: ChatMessage[]): Exchange[] {
  const exchanges: Exchange[] = [];
  messages.forEach((message, index) => {
    const question = messages[index - 1];
    if (message.role === "assistant" && message.token && question?.role === "visitor") {
      exchanges.push({ question: question.text, answer: message.text, token: message.token });
    }
  });
  return exchanges.slice(-MAX_HISTORY);
}

const createMessage = (role: ChatMessage["role"], text: string, token?: string): ChatMessage => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  role,
  text,
  token,
  at: new Date().toISOString(),
});

/** Render only in the browser: the history is read from the tab's session storage. */
export function useChat() {
  const [messages, setMessages] = useState(readHistory);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Null until known. The service enforces the limit either way.
  const [quota, setQuota] = useState<Quota | null>(null);
  // Starting a new chat makes any reply still on its way irrelevant.
  const conversation = useRef(0);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    } catch {
      // Without storage the conversation simply ends with the page.
    }
  }, [messages]);

  useEffect(() => {
    let active = true;
    getQuota().then(
      (latest) => active && setQuota(latest),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, []);

  // A panel left open overnight unlocks itself.
  useEffect(() => {
    if (quota?.remaining !== 0) return;
    const wait = Math.max(0, Date.parse(quota.resets_at) - Date.now()) + 1000;
    const timer = setTimeout(() => getQuota().then(setQuota, () => undefined), wait);
    return () => clearTimeout(timer);
  }, [quota]);

  async function requestReply(question: string, history: ChatMessage[]) {
    const current = conversation.current;
    setPending(true);
    setError(null);
    try {
      const reply = await getReply(question, toExchanges(history));
      // Counted even if the visitor has started a new chat meanwhile.
      setQuota(reply.quota);
      if (current === conversation.current) {
        setMessages((shown) => [...shown, createMessage("assistant", reply.answer, reply.token)]);
      }
    } catch (cause) {
      const latest = isDailyLimit(cause) ? await getQuota().catch(() => null) : null;
      if (latest) setQuota(latest);
      if (current === conversation.current && latest?.remaining !== 0) {
        setError(isDailyLimit(cause) ? cause.message : describeError(cause));
      }
    } finally {
      if (current === conversation.current) setPending(false);
    }
  }

  function send(text: string) {
    const question = text.trim();
    if (!question || pending || quota?.remaining === 0) return;
    setMessages((history) => [...history, createMessage("visitor", question)]);
    void requestReply(question, messages);
  }

  function retry() {
    const last = messages.findLast((message) => message.role === "visitor");
    if (last && !pending) void requestReply(last.text, messages);
  }

  function reset() {
    conversation.current += 1;
    setMessages([]);
    setPending(false);
    setError(null);
  }

  return { messages, pending, error, quota, send, retry, reset };
}
