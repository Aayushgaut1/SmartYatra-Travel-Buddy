"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { listDestinations, retrieveEntries } from "@/lib/travel-data";
import type { ChatMessage } from "@/types/travel";
import { SourcePanel } from "@/components/SourcePanel";
import { SupabasePanel } from "@/components/SupabasePanel";

const destinations = listDestinations();

const STARTERS = [
  "Plan 2 days in Varanasi focused on ghats and local food.",
  "3-day Jaipur heritage pace with one restful afternoon.",
  "One day in Fort Kochi: sights and seafood.",
];

export function PlannerChat() {
  const [destination, setDestination] = useState<string>("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveHint, setSaveHint] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exportHint, setExportHint] = useState<string | null>(null);
  const [supabaseTick, setSupabaseTick] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  const lastUserText = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") return messages[i].content;
    }
    return "";
  }, [messages]);

  const sourceEntries = useMemo(
    () => retrieveEntries(lastUserText, destination || null, 22),
    [lastUserText, destination],
  );

  const lastAssistantText = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const c = messages[i].content.trim();
      if (messages[i].role === "assistant" && c) return messages[i].content;
    }
    return "";
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const runChat = useCallback(
    async (nextMessages: ChatMessage[]) => {
      setLoading(true);
      setError(null);
      setExportHint(null);
      setMessages([...nextMessages, { role: "assistant", content: "" }]);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          destination: destination || null,
        }),
      });

      if (!res.ok) {
        let msg = `Request failed (${res.status})`;
        try {
          const j = (await res.json()) as { error?: string };
          if (j.error) msg = j.error;
        } catch {
          /* ignore */
        }
        setError(msg);
        setMessages(nextMessages);
        setLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setError("No response body");
        setMessages(nextMessages);
        setLoading(false);
        return;
      }

      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages([...nextMessages, { role: "assistant", content: full }]);
        scrollToBottom();
      }

      setLoading(false);
    },
    [destination, scrollToBottom],
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    await runChat(next);
  };

  const copyItinerary = async () => {
    if (!lastAssistantText) {
      setExportHint("Ask the guide for a plan first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(lastAssistantText);
      setExportHint("Copied latest guide reply to clipboard.");
    } catch {
      setExportHint("Clipboard blocked—use Download instead.");
    }
  };

  const downloadTxt = () => {
    if (!lastAssistantText) {
      setExportHint("Nothing to download yet.");
      return;
    }
    const blob = new Blob([lastAssistantText], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `itinerary-${destination || "trip"}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    setExportHint("Download started.");
  };

  const saveToSupabase = async () => {
    if (!messages.length) {
      setSaveHint("Chat is empty.");
      return;
    }
    setSaving(true);
    setSaveHint(null);
    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages,
          destination: destination || null,
          title: destination ? `Trip: ${destination}` : "Trip chat",
        }),
      });
      const j = (await res.json()) as { ok?: boolean; error?: string; id?: string };
      if (!res.ok) {
        setSaveHint(j.error ?? "Save failed.");
        return;
      }
      setSaveHint(j.id ? `Saved (id ${j.id.slice(0, 8)}…).` : "Saved to Supabase.");
      setSupabaseTick((t) => t + 1);
    } catch {
      setSaveHint("Network error.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-8">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <div
          className={`rounded-2xl border p-4 ${destination ? "border-[var(--accent)]/40 bg-[var(--accent-soft)]" : "border-amber-500/40 bg-amber-500/10 dark:bg-amber-500/5"}`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <label className="flex min-w-[220px] flex-1 flex-col gap-1.5 text-sm">
              <span className="font-semibold text-[var(--foreground)]">Focus destination</span>
              <span className="text-xs font-normal text-[var(--muted)]">
                Recommended for demos—limits catalog rows to one city so the guide stays on-topic.
              </span>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="mt-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-[var(--foreground)]"
              >
                <option value="">Auto from chat (wider mix)</option>
                {destinations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <p className="max-w-xs text-xs leading-relaxed text-[var(--muted)]">
              Data: <code className="rounded bg-[var(--card-elevated)] px-1">travel-catalog.json</code> from your Excel import.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copyItinerary()}
            disabled={!lastAssistantText}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--card-elevated)] disabled:opacity-40"
          >
            Copy latest plan
          </button>
          <button
            type="button"
            onClick={downloadTxt}
            disabled={!lastAssistantText}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--card-elevated)] disabled:opacity-40"
          >
            Download .txt
          </button>
          <button
            type="button"
            onClick={() => void saveToSupabase()}
            disabled={saving || !messages.length}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--card-elevated)] disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save chat (Supabase)"}
          </button>
        </div>
        {exportHint && (
          <p className="text-xs text-[var(--muted)]">{exportHint}</p>
        )}
        {saveHint && (
          <p className="text-xs text-[var(--accent-strong)]">{saveHint}</p>
        )}

        {messages.length === 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-[var(--foreground)]">Try a demo prompt</p>
            <div className="flex flex-wrap gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setInput("");
                    const next: ChatMessage[] = [...messages, { role: "user", content: s }];
                    setMessages(next);
                    void runChat(next);
                  }}
                  className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-left text-sm text-[var(--foreground)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--card-elevated)] disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
          {messages.map((m, i) => (
            <div
              key={`${i}-${m.role}`}
              className={
                m.role === "user"
                  ? "ml-4 rounded-2xl border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-3 sm:ml-10"
                  : "mr-4 rounded-2xl border border-[var(--border)] bg-[var(--card-elevated)] px-4 py-3 sm:mr-10"
              }
            >
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {m.role === "user" ? "You" : "Guide"}
              </p>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--foreground)]">
                {m.content}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {error && (
          <p className="rounded-xl border border-red-400/50 bg-red-500/10 px-3 py-2 text-sm text-red-800 dark:text-red-200">
            {error}
          </p>
        )}

        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for an itinerary, food, transport, pacing…"
            disabled={loading}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="shrink-0 rounded-xl bg-[var(--accent-strong)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "…" : "Send"}
          </button>
        </form>
      </div>

      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[22rem]">
        <SourcePanel entries={sourceEntries} highlightDestination={destination || null} />
        <SupabasePanel refreshTrigger={supabaseTick} />
      </aside>
    </div>
  );
}
