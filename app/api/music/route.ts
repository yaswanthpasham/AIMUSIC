import { NextResponse } from "next/server";
import { generateMusic } from "@/lib/huggingface";
import { enhancePrompt } from "@/lib/gemini";
import { saveGeneratedSong, saveToHistory } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

type MusicRequest = {
  prompt?: string;
  genre?: string;
  mood?: string;
  duration?: number;
  enhanceWithAI?: boolean;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MusicRequest;

    const prompt = body.prompt ?? "futuristic AI music";
    const genre = body.genre ?? "Cinematic";
    const mood = body.mood ?? "Focus";
    const duration = body.duration ?? 120;

    let finalPrompt = `${prompt}, ${genre} style, ${mood} mood`;

    // Optionally enhance the prompt with Gemini
    if (body.enhanceWithAI) {
      try {
        finalPrompt = await enhancePrompt(prompt, genre, mood);
      } catch (err) {
        console.warn("[Music] Prompt enhancement failed, using original:", err);
      }
    }

    // Generate music using HuggingFace MusicGen
    const result = await generateMusic(finalPrompt);

    // Save to MongoDB
    const songId = await saveGeneratedSong({
      prompt: finalPrompt,
      genre,
      mood,
      duration,
      audioBase64: result.audioBase64.substring(0, 200) + "...", // Store truncated for metadata
      provider: result.provider,
    });

    await saveToHistory({
      type: "generated-music",
      title: `Music generated: ${prompt.substring(0, 50)}`,
      payload: { genre, mood, duration, provider: result.provider, songId },
    });

    return NextResponse.json({
      status: "completed",
      provider: result.provider,
      audioDataUrl: `data:${result.mimeType};base64,${result.audioBase64}`,
      mimeType: result.mimeType,
      prompt: finalPrompt,
      songId,
      metadata: {
        genre,
        mood,
        duration,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("[Music API] Generation failed:", error);

    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    // Check if it's a model loading error
    if (errorMessage.includes("503") || errorMessage.includes("loading")) {
      return NextResponse.json(
        {
          status: "model_loading",
          error: "The AI music model is warming up. Please try again in 30-60 seconds.",
          retryAfter: 30,
        },
        { status: 503 }
      );
    }

    // Check if it's an authentication error
    if (errorMessage.includes("401") || errorMessage.includes("404") || errorMessage.includes("Invalid")) {
      return NextResponse.json(
        {
          status: "auth_error",
          error: "HuggingFace API key is invalid or expired. Please update HUGGINGFACE_API_KEY in .env.local",
          fallback: true,
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        status: "error",
        error: errorMessage,
        fallback: true,
      },
      { status: 500 }
    );
  }
}
