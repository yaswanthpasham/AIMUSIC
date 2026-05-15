import { NextResponse } from "next/server";
import { mixAndMasterSong } from "@/lib/audio-mixer";
import { generateMusic, generateVocals } from "@/lib/huggingface";
import { generateSongBlueprint } from "@/lib/gemini";
import { saveGeneratedLyrics, saveGeneratedSong, saveToHistory } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

type MusicRequest = {
  prompt?: string;
  genre?: string;
  mood?: string;
  duration?: number;
  intensity?: number;
  language?: string;
  voice?: "female" | "male" | "robotic" | "futuristic";
  includeVocals?: boolean;
  enhanceWithAI?: boolean;
  bgmModel?: "auto" | "musicgen-medium" | "stable-audio-open";
};

function clampDuration(duration?: number) {
  return Math.max(20, Math.min(60, Math.round(duration ?? 45)));
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MusicRequest;

    const prompt = body.prompt ?? "futuristic AI music";
    const genre = body.genre ?? "Cinematic";
    const mood = body.mood ?? "Emotional";
    const duration = clampDuration(body.duration);
    const intensity = body.intensity ?? 72;
    const language = body.language ?? "English";
    const voice = body.voice ?? "female";
    const includeVocals = body.includeVocals ?? true;

    const blueprint = body.enhanceWithAI === false
      ? {
          lyrics: `[Verse 1]\n${prompt}\nA signal rises through the night\nEvery echo turns to light\n\n[Chorus]\nWe sing the future into flame\nEvery heartbeat learns your name`,
          enhancedPrompt: `${prompt}, ${genre} style, ${mood} mood, cinematic full-song arrangement, layered instruments, emotional transitions, polished mix`,
          vocalDirection: `${voice} cinematic vocal`,
          arrangement: ["0:00 intro", "0:08 verse", "0:24 chorus", "0:42 final lift"],
          mixNotes: ["Balance vocal above BGM", "Smooth fade-in and fade-out", "Limiter on master"],
        }
      : await generateSongBlueprint({
          prompt,
          genre,
          language,
          mood,
          duration,
          voice,
          intensity,
        });

    const bgmPromise = generateMusic(blueprint.enhancedPrompt, {
      duration,
      genre,
      mood,
      intensity,
      model: body.bgmModel ?? "auto",
    });
    const vocalPromise = includeVocals
      ? generateVocals(`${blueprint.vocalDirection}\n\n${blueprint.lyrics}`, {
          voice,
          language,
          genre,
          mood,
        })
      : Promise.resolve({
          audioBase64: "",
          mimeType: "audio/wav",
          provider: "vocals-disabled",
        });

    const [bgm, vocal] = await Promise.all([bgmPromise, vocalPromise]);
    const final = includeVocals
      ? await mixAndMasterSong({
          bgm,
          vocal,
          prompt: blueprint.enhancedPrompt,
          lyrics: blueprint.lyrics,
          duration,
          voice,
          genre,
          mood,
        })
      : {
          ...bgm,
          mixEngine: "local-fallback" as const,
          downloadName: `musicgpt_${genre.toLowerCase().replace(/\s+/g, "_")}_${Date.now()}.${bgm.mimeType.includes("wav") ? "wav" : "flac"}`,
        };

    const songId = await saveGeneratedSong({
      prompt: blueprint.enhancedPrompt,
      genre,
      mood,
      duration,
      audioBase64: final.audioBase64.substring(0, 200) + "...",
      provider: final.provider,
    });

    const lyricsId = await saveGeneratedLyrics({
      prompt,
      genre,
      language,
      mood,
      lyrics: blueprint.lyrics,
      provider: "gemini-song-blueprint",
    });

    await saveToHistory({
      type: "cinematic-song",
      title: `Cinematic song generated: ${prompt.substring(0, 50)}`,
      payload: {
        genre,
        mood,
        language,
        voice,
        duration,
        songId,
        lyricsId,
        bgmProvider: bgm.provider,
        vocalProvider: vocal.provider,
        mixEngine: final.mixEngine,
      },
    });

    return NextResponse.json({
      status: "completed",
      provider: final.provider,
      audioDataUrl: `data:${final.mimeType};base64,${final.audioBase64}`,
      bgmDataUrl: bgm.audioBase64 ? `data:${bgm.mimeType};base64,${bgm.audioBase64}` : null,
      vocalDataUrl: vocal.audioBase64 ? `data:${vocal.mimeType};base64,${vocal.audioBase64}` : null,
      mimeType: final.mimeType,
      prompt: blueprint.enhancedPrompt,
      lyrics: blueprint.lyrics,
      arrangement: blueprint.arrangement,
      mixNotes: blueprint.mixNotes,
      songId,
      lyricsId,
      downloadName: final.downloadName,
      metadata: {
        genre,
        mood,
        language,
        voice,
        duration,
        intensity,
        bgmProvider: bgm.provider,
        vocalProvider: vocal.provider,
        mixEngine: final.mixEngine,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("[Music API] Generation failed:", error);

    const errorMessage = error instanceof Error ? error.message : "Unknown error";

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

    if (errorMessage.includes("401") || errorMessage.includes("403") || errorMessage.includes("Invalid")) {
      return NextResponse.json(
        {
          status: "auth_error",
          error: "An AI provider key is invalid or expired. Check HUGGINGFACE_API_KEY and GEMINI_API_KEY in .env.local.",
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
