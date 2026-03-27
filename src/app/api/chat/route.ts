import OpenAI, { APIError } from "openai";
import { retrieveContext } from "@/lib/travel-data";
import type { ChatMessage } from "@/types/travel";

export const maxDuration = 60;

const SYSTEM = `You are a travel planning assistant for India-focused trips.

Rules:
- Ground every specific place, meal, and transport suggestion in the DATA block below. Do not invent venues that are not in DATA.
- If DATA lacks something the user wants, say what is missing and suggest how they could add it to their sheet, or give only generic category advice without fake names.
- Output clear day-by-day plans when asked, with time order, realistic pacing, and short rationale.
- Mention area or cost_band when helpful. Keep tone practical and respectful of local culture.
- If the user switches cities, follow their lead and use DATA for that destination when available.`;

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        error:
          "Missing OPENAI_API_KEY. Copy .env.example to .env.local and add your key (OpenAI sk-… or NVIDIA nvapi-…).",
      },
      { status: 503 },
    );
  }

  const baseURL = process.env.OPENAI_BASE_URL?.trim() || undefined;
  const model =
    process.env.OPENAI_MODEL?.trim() ||
    (baseURL ? "" : "gpt-4o-mini");

  if (!model) {
    return Response.json(
      {
        error:
          "Set OPENAI_MODEL in .env.local to the exact model id from the model page on build.nvidia.com (e.g. meta/llama-3_1-70b-instruct). Required when OPENAI_BASE_URL points at NVIDIA.",
      },
      { status: 400 },
    );
  }

  let body: {
    messages: ChatMessage[];
    destination?: string | null;
  };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messages = body.messages?.filter((m) => m.role === "user" || m.role === "assistant") ?? [];
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const userText = lastUser?.content ?? "";
  const destination = body.destination?.trim() || null;

  const dataBlock = retrieveContext(userText, destination);

  const openai = new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });

  let stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>;
  try {
    stream = await openai.chat.completions.create({
      model,
      stream: true,
      messages: [
        { role: "system", content: `${SYSTEM}\n\nDATA (authoritative catalog rows):\n${dataBlock}` },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    });
  } catch (e) {
    if (e instanceof APIError) {
      if (e.status === 429 && e.code === "insufficient_quota") {
        return Response.json(
          {
            error:
              "No API quota: for OpenAI add billing at platform.openai.com/account/billing; for NVIDIA check limits on build.nvidia.com and your NIM model page.",
          },
          { status: 402 },
        );
      }
      if (e.status === 401) {
        return Response.json(
          { error: "API key rejected (invalid or revoked). Check .env.local." },
          { status: 401 },
        );
      }
      return Response.json(
        { error: e.message || "LLM request failed." },
        { status: e.status && e.status >= 400 && e.status < 600 ? e.status : 502 },
      );
    }
    return Response.json(
      { error: e instanceof Error ? e.message : "Unexpected error calling the LLM." },
      { status: 500 },
    );
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const part of stream) {
          const text = part.choices[0]?.delta?.content ?? "";
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (e) {
        controller.enqueue(
          encoder.encode(
            `\n\n[Error from model: ${e instanceof Error ? e.message : "unknown"}]`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
