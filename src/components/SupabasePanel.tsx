"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type TripRow = {
  id: string;
  created_at: string;
  title: string;
  destination: string | null;
};

type TripsResponse = {
  configured: boolean;
  connected: boolean;
  message: string;
  hint?: string;
  trips: TripRow[];
};

export function SupabasePanel({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
  const [data, setData] = useState<TripsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const firstFetch = useRef(true);

  const load = useCallback(async () => {
    if (firstFetch.current) setLoading(true);
    try {
      const res = await fetch("/api/trips", { cache: "no-store" });
      const j = (await res.json()) as TripsResponse;
      setData(j);
    } catch {
      setData({
        configured: false,
        connected: false,
        message: "Network error loading /api/trips",
        trips: [],
      });
    } finally {
      setLoading(false);
      firstFetch.current = false;
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshTrigger]);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted)]">
        Checking Supabase…
      </div>
    );
  }

  const d = data!;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
      <div className="flex items-center gap-2">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            d.connected ? "bg-emerald-500" : d.configured ? "bg-amber-500" : "bg-zinc-400"
          }`}
          aria-hidden
        />
        <h2 className="font-semibold text-[var(--foreground)]">Supabase</h2>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{d.message}</p>
      {d.hint && (
        <p className="mt-2 rounded-lg bg-amber-500/10 px-2 py-1.5 text-xs text-amber-900 dark:text-amber-200">
          {d.hint}
        </p>
      )}

      {!d.configured && (
        <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-[var(--muted)]">
          <li>Create a project at supabase.com</li>
          <li>
            <strong className="text-[var(--foreground)]">Settings → API</strong>: copy Project URL and{" "}
            <code className="rounded bg-[var(--card-elevated)] px-1">service_role</code> secret
          </li>
          <li>
            Paste into <code className="rounded bg-[var(--card-elevated)] px-1">.env.local</code>:
            <pre className="mt-1 overflow-x-auto rounded bg-[var(--card-elevated)] p-2 text-[10px] leading-snug">
              NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co{"\n"}
              SUPABASE_SERVICE_ROLE_KEY=eyJ...
            </pre>
          </li>
          <li>
            SQL Editor → run <code className="rounded bg-[var(--card-elevated)] px-1">supabase/schema.sql</code>
          </li>
          <li>Restart <code className="rounded bg-[var(--card-elevated)] px-1">npm run dev</code></li>
        </ol>
      )}

      {d.connected && d.trips.length > 0 && (
        <div className="mt-3 border-t border-[var(--border)] pt-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Recent saves
          </p>
          <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto text-xs">
            {d.trips.map((t) => (
              <li key={t.id} className="text-[var(--foreground)]">
                <span className="font-medium">{t.title}</span>
                {t.destination && (
                  <span className="text-[var(--muted)]"> · {t.destination}</span>
                )}
                <br />
                <time className="text-[10px] text-[var(--muted)]" dateTime={t.created_at}>
                  {new Date(t.created_at).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => void load()}
        className="mt-3 text-xs font-medium text-[var(--accent-strong)] hover:underline"
      >
        Refresh status
      </button>
    </div>
  );
}
