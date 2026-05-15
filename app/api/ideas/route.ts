import { NextResponse } from "next/server";
import { generateMusicIdeas } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type IdeasRequest = {
  genre?: string;
  mood?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as IdeasRequest;
    const genre = body.genre ?? "Cinematic";
    const mood = body.mood ?? "Focus";

    const ideas = await generateMusicIdeas(genre, mood);

    return NextResponse.json({
      ideas,
      provider: "gemini",
    });
  } catch (error) {
    console.error("[Ideas API] Failed:", error);
    return NextResponse.json({
      ideas: `1. A pulsing synthwave anthem with retro drums and cosmic pads
2. Ethereal ambient textures with gentle piano and rain sounds
3. Dark cinematic orchestral piece with electronic bass
4. Uplifting chillwave with warm analog synths and soft vocals`,
      provider: "fallback",
    });
  }
}
