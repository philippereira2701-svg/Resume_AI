"use client";

import { useCallback, useRef, useState } from "react";
import { AIAction } from "./prompts";

/** Session-scoped cache: identical requests (same action + payload) return instantly. */
const cache = new Map<string, string>();

export class AIError extends Error {}

interface StreamOptions {
  action: AIAction;
  payload: unknown;
  onChunk: (fullText: string) => void;
  signal?: AbortSignal;
  /** Bypass the cache (used by "regenerate"). */
  fresh?: boolean;
}

export async function streamAI({ action, payload, onChunk, signal, fresh }: StreamOptions): Promise<string> {
  const key = JSON.stringify({ action, payload });
  if (!fresh && cache.has(key)) {
    const cached = cache.get(key)!;
    onChunk(cached);
    return cached;
  }

  let res: Response;
  try {
    res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new AIError("You appear to be offline. Editing and export still work — AI needs a connection.");
  }

  if (!res.ok) {
    let message = "The AI service returned an error. Try again in a moment.";
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      /* non-JSON error body */
    }
    throw new AIError(message);
  }

  if (!res.body) throw new AIError("Empty response from AI service.");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    onChunk(full);
  }
  full = full.trim();
  cache.set(key, full);
  return full;
}

export async function extractKeywordsAI(
  jobDescription: string
): Promise<{ keyword: string; weight: number }[]> {
  const key = JSON.stringify({ action: "extract-keywords", jobDescription });
  if (cache.has(key)) return JSON.parse(cache.get(key)!);

  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "extract-keywords", payload: { jobDescription } }),
  });
  if (!res.ok) throw new AIError("Keyword extraction unavailable.");
  const data = await res.json();
  if (!Array.isArray(data.keywords)) throw new AIError("Malformed keyword response.");
  const keywords = data.keywords
    .filter((k: unknown): k is { keyword: string; weight: number } => {
      const kw = k as { keyword?: unknown; weight?: unknown };
      return typeof kw.keyword === "string" && typeof kw.weight === "number";
    })
    .map((k: { keyword: string; weight: number }) => ({
      keyword: k.keyword.toLowerCase().trim(),
      weight: Math.max(1, Math.min(5, k.weight)),
    }));
  cache.set(key, JSON.stringify(keywords));
  return keywords;
}

export type AIStatus = "idle" | "streaming" | "done" | "error";

/** Hook wrapping streamAI with status, live text, error state, and cancellation. */
export function useAIStream() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<AIStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (action: AIAction, payload: unknown, fresh = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setText("");
    setError(null);
    setStatus("streaming");
    try {
      const result = await streamAI({
        action,
        payload,
        fresh,
        signal: controller.signal,
        onChunk: setText,
      });
      setStatus("done");
      return result;
    } catch (err) {
      if ((err as Error).name === "AbortError") return null;
      setError(err instanceof AIError ? err.message : "Something went wrong. Try again.");
      setStatus("error");
      return null;
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setStatus("idle");
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setText("");
    setError(null);
    setStatus("idle");
  }, []);

  return { text, status, error, run, cancel, reset };
}
