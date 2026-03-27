import Link from "next/link";
import { PlannerChat } from "@/components/PlannerChat";

export const metadata = {
  title: "Plan a trip | Travel AI Guide",
  description: "Chat with an AI guide grounded in your travel data sheet.",
};

export default function PlanPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">AI trip guide</h1>
            <p className="text-sm text-[var(--muted)]">
              Catalog-backed answers · Maps sidebar · Export for your deck
            </p>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-[var(--accent-strong)] hover:underline"
          >
            ← Home
          </Link>
        </div>
      </header>
      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 py-6">
        <PlannerChat />
      </main>
    </div>
  );
}
