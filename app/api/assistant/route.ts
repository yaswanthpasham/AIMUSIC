import { NextResponse } from "next/server";
import { assistantChat } from "@/lib/gemini";
import { saveToHistory } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AssistantRequest = {
  prompt?: string;
};

function fallbackReply(prompt = "music idea") {
  return `For "${prompt}", try this approach:

**Chord Progression:** Start with a minor i-VI-III-VII loop for emotional depth.

**Melody:** Create a two-note hook that rises on the last word of each phrase.

**Production:** Automate a low-pass filter across the pre-chorus so the drop feels cinematic. Keep the vocal melody sparse until bar 7.

**Arrangement:** Layer a pad underneath with slow attack, add subtle arpeggiated synths in the chorus for movement.

I'm currently running in fallback mode — the full AI will give you much deeper analysis when connected.`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssistantRequest;
    const prompt = body.prompt ?? "Give me a music production tip";

    const reply = await assistantChat(prompt);

    // Save to MongoDB
    await saveToHistory({
      type: "session-history",
      title: `Assistant query: ${prompt.substring(0, 50)}`,
      payload: { prompt, provider: "gemini" },
    });

    return NextResponse.json({
      reply,
      provider: "gemini",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Assistant API] Failed:", error);
    const body = (await request.clone().json().catch(() => ({}))) as AssistantRequest;

    return NextResponse.json({
      reply: fallbackReply(body.prompt),
      provider: "local-fallback",
      error: error instanceof Error ? error.message : "Assistant failed",
    });
  }
}
