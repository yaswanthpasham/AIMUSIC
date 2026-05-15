import { NextResponse } from "next/server";
import { generateLyrics } from "@/lib/gemini";
import { saveGeneratedLyrics, saveToHistory } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LyricsRequest = {
  prompt?: string;
  genre?: string;
  language?: string;
  mood?: string;
  action?: "generate" | "improve" | "translate";
  existingLyrics?: string;
};

function fallbackLyrics({ prompt, genre, language, mood }: LyricsRequest) {
  return `[Verse 1]
${prompt || "A signal wakes inside the night"}
In ${language || "English"} light, the circuits breathe
${mood || "Future"} colors underneath

[Pre-Chorus]
The bassline bends, the skyline glows
Every lost echo finds where it goes

[Chorus]
We compose the future loud
Silver hearts above the crowd
${genre || "Cinematic"} fire in the rain
Turn the static into flame

[Verse 2]
Neon rivers trace the sound
Binary whispers underground
Every frequency a door
Opening dimensions more

[Bridge]
We are signals in the dark
Every note becomes a spark

[Chorus]
We compose the future loud
Silver hearts above the crowd
${genre || "Cinematic"} fire in the rain
Turn the static into flame`;
}

export async function POST(request: Request) {
  let parsedBody: LyricsRequest = {};

  try {
    parsedBody = (await request.json()) as LyricsRequest;
    const body = parsedBody;

    const prompt = body.prompt ?? "futuristic AI music";
    const genre = body.genre ?? "Cinematic";
    const language = body.language ?? "English";
    const mood = body.mood ?? "Emotional";

    let fullPrompt = prompt;

    if (body.action === "improve" && body.existingLyrics) {
      fullPrompt = `Improve and enhance these existing lyrics while keeping the core idea. Make them more poetic, emotionally powerful, and musically flowing:\n\n${body.existingLyrics}\n\nGenre: ${genre}, Mood: ${mood}, Language: ${language}`;
    } else if (body.action === "translate" && body.existingLyrics) {
      fullPrompt = `Translate these lyrics to ${language} while maintaining the poetic quality, rhythm, and emotional impact:\n\n${body.existingLyrics}`;
    }

    const lyrics = await generateLyrics({
      prompt: fullPrompt,
      genre,
      language,
      mood,
    });

    // Save to MongoDB
    const lyricsId = await saveGeneratedLyrics({
      prompt: fullPrompt,
      genre,
      language,
      mood,
      lyrics,
      provider: "gemini",
    });

    await saveToHistory({
      type: "lyrics",
      title: `Lyrics generated: ${prompt.substring(0, 50)}`,
      payload: { genre, language, mood, lyricsId },
    });

    return NextResponse.json({
      lyrics,
      provider: "gemini",
      lyricsId,
      metadata: {
        genre,
        language,
        mood,
        action: body.action ?? "generate",
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("[Lyrics API] Generation failed:", error);

    return NextResponse.json({
      lyrics: fallbackLyrics(parsedBody),
      provider: "local-fallback",
      error: error instanceof Error ? error.message : "Generation failed",
    });
  }
}
