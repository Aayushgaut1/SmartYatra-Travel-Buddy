import Link from "next/link";

const demoSteps = [
  {
    title: "Lock a city",
    body: "On the planner, choose a destination in the dropdown so answers stay in one region—best for judges and screen recordings.",
  },
  {
    title: "Ask for days",
    body: "Try a starter chip or ask for “2 days with food + sights.” The guide only uses rows from your imported Excel / catalog.",
  },
  {
    title: "Show maps",
    body: "Open the sidebar links to verify places on Google Maps during your pitch—proof you are not inventing venues.",
  },
  {
    title: "Export & save",
    body: "Copy the itinerary to clipboard or save the chat to Supabase once you add keys (optional cloud backup).",
  },
];

export default function Home() {
  return (
    <div
      className="flex flex-1 flex-col"
      style={{ background: "var(--hero-wash)" }}
    >
      <header className="border-b border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
            Travel AI Guide
          </span>
          <Link
            href="/plan"
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Open planner
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-6 py-14">
        <section className="space-y-6">
          <p className="text-sm font-medium uppercase tracking-wider text-[var(--accent-strong)]">
            Demo-ready
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-[var(--foreground)] md:text-5xl">
            Trip plans grounded in <span className="text-[var(--accent-strong)]">your</span> sheet—not random blog lists.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            Chat with an AI guide that only sees places, food, and transport you put in Excel. Side panel shows the same rows
            plus one-click maps for credibility in presentations.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/plan"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--accent-strong)] px-6 py-3.5 text-base font-medium text-white shadow-md transition hover:opacity-95"
            >
              Start the demo
            </Link>
            <a
              href="#flow"
              className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] px-6 py-3.5 text-base font-medium text-[var(--foreground)] transition hover:bg-[var(--card-elevated)]"
            >
              See the flow
            </a>
          </div>
        </section>

        <section id="flow" className="scroll-mt-8">
          <h2 className="mb-6 text-xl font-semibold text-[var(--foreground)]">How to present it</h2>
          <ol className="grid gap-4 sm:grid-cols-2">
            {demoSteps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent-strong)]">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-semibold text-[var(--foreground)]">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
          <h3 className="font-semibold text-[var(--foreground)]">Data &amp; keys</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Update <code className="rounded bg-[var(--card-elevated)] px-1">travel-catalog.json</code> with{" "}
              <code className="rounded bg-[var(--card-elevated)] px-1">npm run import-xlsx -- &quot;…file.xlsx&quot;</code>
            </li>
            <li>
              LLM: OpenAI or NVIDIA NIM (<code className="rounded bg-[var(--card-elevated)] px-1">OPENAI_BASE_URL</code> +{" "}
              <code className="rounded bg-[var(--card-elevated)] px-1">OPENAI_MODEL</code>)
            </li>
            <li>
              Optional cloud saves: run <code className="rounded bg-[var(--card-elevated)] px-1">supabase/schema.sql</code> and
              add Supabase env vars (see <code className="rounded bg-[var(--card-elevated)] px-1">.env.example</code>)
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
