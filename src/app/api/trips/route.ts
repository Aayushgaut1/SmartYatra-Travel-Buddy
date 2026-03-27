import { createServiceClient, supabaseEnvStatus } from "@/lib/supabase/server";
import type { ChatMessage } from "@/types/travel";

type TripRow = {
  id: string;
  created_at: string;
  title: string;
  destination: string | null;
};

/** List recent saves + verify DB (service role). */
export async function GET() {
  const { hasUrl, hasServiceKey } = supabaseEnvStatus();
  if (!hasUrl || !hasServiceKey) {
    return Response.json({
      configured: false,
      connected: false,
      message:
        "Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local (see .env.example).",
      trips: [] as TripRow[],
    });
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return Response.json({
      configured: false,
      connected: false,
      message: "Could not create Supabase client.",
      trips: [] as TripRow[],
    });
  }

  const { data, error } = await supabase
    .from("saved_trips")
    .select("id, created_at, title, destination")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return Response.json({
      configured: true,
      connected: false,
      message: error.message,
      hint:
        error.message.includes("relation") || error.message.includes("does not exist")
          ? "Run supabase/schema.sql in the Supabase SQL Editor to create saved_trips."
          : undefined,
      trips: [] as TripRow[],
    });
  }

  return Response.json({
    configured: true,
    connected: true,
    message: "Connected",
    trips: (data ?? []) as TripRow[],
  });
}

export async function POST(req: Request) {
  const supabase = createServiceClient();
  if (!supabase) {
    return Response.json(
      {
        error:
          "Supabase not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local and run supabase/schema.sql in the SQL editor.",
      },
      { status: 503 },
    );
  }

  let body: {
    messages?: ChatMessage[];
    destination?: string | null;
    title?: string;
  };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = body.messages?.filter(
    (m) => m.role === "user" || m.role === "assistant",
  );
  if (!messages?.length) {
    return Response.json({ error: "messages[] required" }, { status: 400 });
  }

  const title = (body.title?.trim() || "Saved trip").slice(0, 200);
  const destination = body.destination?.trim() || null;

  const { data: inserted, error } = await supabase
    .from("saved_trips")
    .insert({
      title,
      destination,
      messages,
    })
    .select("id")
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, id: inserted?.id });
}
