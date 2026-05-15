import { NextResponse } from "next/server";
import { generateAlbumCover } from "@/lib/huggingface";
import { saveGeneratedImage, saveToHistory } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

type CoverRequest = {
  prompt?: string;
  style?: string;
  mood?: string;
  title?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CoverRequest;

    const prompt = body.prompt ?? "futuristic AI music visual";
    const style = body.style ?? "Cyberpunk";
    const mood = body.mood ?? "Dark";
    const title = body.title ?? "MUSICGPT";

    const fullPrompt = `${prompt}, ${style} style, ${mood} mood, album cover for "${title}"`;

    const result = await generateAlbumCover(fullPrompt);

    // Save to MongoDB
    const imageId = await saveGeneratedImage({
      prompt: fullPrompt,
      style,
      mood,
      imageBase64: result.imageBase64.substring(0, 200) + "...",
      provider: result.provider,
    });

    await saveToHistory({
      type: "generated-image",
      title: `Album cover: ${title}`,
      payload: { style, mood, prompt, imageId },
    });

    return NextResponse.json({
      status: "completed",
      imageDataUrl: `data:${result.mimeType};base64,${result.imageBase64}`,
      mimeType: result.mimeType,
      provider: result.provider,
      imageId,
      metadata: {
        style,
        mood,
        title,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("[Album Cover API] Generation failed:", error);

    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    if (errorMessage.includes("503") || errorMessage.includes("loading")) {
      return NextResponse.json(
        {
          status: "model_loading",
          error: "The image AI model is warming up. Please try again in 30-60 seconds.",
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
      },
      { status: 500 }
    );
  }
}
