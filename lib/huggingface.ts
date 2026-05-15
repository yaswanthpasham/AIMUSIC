/**
 * HuggingFace Inference API Client
 * Handles music generation (MusicGen) and image generation (Stable Diffusion)
 */

const HF_API_KEY = () => process.env.HUGGINGFACE_API_KEY;
const HF_BASE = "https://api-inference.huggingface.co/models";

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;
const SAMPLE_RATE = 44100;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createFallbackAudio(prompt: string): { audioBase64: string; mimeType: string; provider: string } {
  const seconds = 6;
  const sampleCount = SAMPLE_RATE * seconds;
  const dataSize = sampleCount * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  const hash = [...prompt].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const root = 180 + (hash % 160);
  const fifth = root * 1.5;

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < sampleCount; i++) {
    const time = i / SAMPLE_RATE;
    const attack = Math.min(time / 0.08, 1);
    const release = Math.min((seconds - time) / 0.7, 1);
    const envelope = Math.max(0, Math.min(attack, release));
    const pulse = Math.sin(2 * Math.PI * root * time) * 0.44;
    const shimmer = Math.sin(2 * Math.PI * fifth * time) * 0.22;
    const movement = Math.sin(2 * Math.PI * 0.45 * time) * 0.14 + 0.86;
    const sample = Math.max(-1, Math.min(1, (pulse + shimmer) * envelope * movement));

    buffer.writeInt16LE(Math.round(sample * 28000), 44 + i * 2);
  }

  return {
    audioBase64: buffer.toString("base64"),
    mimeType: "audio/wav",
    provider: "local-synth-fallback",
  };
}

function escapeSvgText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createFallbackCover(prompt: string): { imageBase64: string; mimeType: string; provider: string } {
  const title = escapeSvgText(prompt.split(",")[0]?.slice(0, 42) || "MUSICGPT AI");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#05131f"/>
      <stop offset="0.42" stop-color="#123b5c"/>
      <stop offset="1" stop-color="#14081f"/>
    </linearGradient>
    <radialGradient id="core" cx="50%" cy="44%" r="44%">
      <stop offset="0" stop-color="#f8fafc"/>
      <stop offset="0.22" stop-color="#22d3ee"/>
      <stop offset="0.58" stop-color="#ec4899" stop-opacity="0.74"/>
      <stop offset="1" stop-color="#020617" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="12" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g opacity="0.34">
    <path d="M0 184h1024M0 328h1024M0 472h1024M0 616h1024M0 760h1024" stroke="#38bdf8" stroke-width="2"/>
    <path d="M184 0v1024M328 0v1024M472 0v1024M616 0v1024M760 0v1024" stroke="#ec4899" stroke-width="2"/>
  </g>
  <circle cx="512" cy="430" r="330" fill="url(#core)" filter="url(#glow)"/>
  <g fill="none" stroke-linecap="round" filter="url(#glow)">
    <circle cx="512" cy="430" r="186" stroke="#f8fafc" stroke-width="5" opacity="0.86"/>
    <circle cx="512" cy="430" r="118" stroke="#22d3ee" stroke-width="9" opacity="0.78"/>
    <path d="M252 560c122-72 246-72 368 0s210 72 264 0" stroke="#f59e0b" stroke-width="14" opacity="0.82"/>
    <path d="M242 642c92-46 184-46 276 0s184 46 276 0" stroke="#34d399" stroke-width="10" opacity="0.72"/>
  </g>
  <text x="512" y="812" text-anchor="middle" fill="#f8fafc" font-family="Arial, sans-serif" font-size="58" font-weight="800" letter-spacing="6">MUSICGPT AI</text>
  <text x="512" y="878" text-anchor="middle" fill="#bae6fd" font-family="Arial, sans-serif" font-size="28" font-weight="700">${title}</text>
</svg>`;

  return {
    imageBase64: Buffer.from(svg).toString("base64"),
    mimeType: "image/svg+xml",
    provider: "local-cover-fallback",
  };
}

async function hfRequest(
  model: string,
  payload: Record<string, unknown>,
  retries = MAX_RETRIES,
  isBlob = false
): Promise<Response> {
  const key = HF_API_KEY();
  if (!key) throw new Error("HUGGINGFACE_API_KEY not configured");

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(`${HF_BASE}/${model}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      // Model is loading — wait and retry
      if (response.status === 503) {
        const body = (await response.json()) as { estimated_time?: number };
        const waitTime = Math.min((body.estimated_time ?? 20) * 1000, 60000);
        console.log(`[HuggingFace] Model ${model} loading, waiting ${waitTime}ms...`);
        if (attempt < retries) {
          await sleep(waitTime);
          continue;
        }
      }

      // Rate limited
      if (response.status === 429) {
        console.log(`[HuggingFace] Rate limited, waiting ${RETRY_DELAY * (attempt + 1)}ms...`);
        if (attempt < retries) {
          await sleep(RETRY_DELAY * (attempt + 1));
          continue;
        }
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HuggingFace API error ${response.status}: ${errorText}`);
      }

      return response;
    } catch (error) {
      if (attempt === retries) throw error;

      const message = error instanceof Error ? error.message : String(error);
      if (/HuggingFace API error (401|403|404)/.test(message)) {
        throw error;
      }

      console.log(`[HuggingFace] Retry ${attempt + 1}/${retries}:`, error);
      await sleep(RETRY_DELAY * (attempt + 1));
    }
  }

  throw new Error("Max retries exceeded");
}

/**
 * Generate music using facebook/musicgen-small
 * Returns base64-encoded audio
 */
export async function generateMusic(prompt: string): Promise<{
  audioBase64: string;
  mimeType: string;
  provider: string;
}> {
  try {
    const response = await hfRequest("facebook/musicgen-small", {
      inputs: prompt,
    });

    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const contentType = response.headers.get("content-type") || "audio/flac";

    return {
      audioBase64: base64,
      mimeType: contentType,
      provider: "facebook/musicgen-small",
    };
  } catch (error) {
    console.warn("[HuggingFace] Music generation unavailable, using local fallback:", error);
    return createFallbackAudio(prompt);
  }
}

/**
 * Generate album cover using Stable Diffusion XL base
 * Returns base64-encoded image
 */
export async function generateAlbumCover(prompt: string): Promise<{
  imageBase64: string;
  mimeType: string;
  provider: string;
}> {
  const enhancedPrompt = `${prompt}, album cover art, high quality, detailed, professional, 4k, vibrant colors`;

  try {
    const response = await hfRequest("stabilityai/stable-diffusion-xl-base-1.0", {
      inputs: enhancedPrompt,
      parameters: {
        negative_prompt: "blurry, low quality, text, watermark, ugly, deformed",
      },
    });

    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const contentType = response.headers.get("content-type") || "image/jpeg";

    return {
      imageBase64: base64,
      mimeType: contentType,
      provider: "stabilityai/stable-diffusion-xl-base-1.0",
    };
  } catch (error) {
    console.warn("[HuggingFace] Album cover generation unavailable, using local fallback:", error);
    return createFallbackCover(enhancedPrompt);
  }
}

/**
 * Text-to-speech using a HuggingFace TTS model
 */
export async function textToSpeech(text: string): Promise<{
  audioBase64: string;
  mimeType: string;
  provider: string;
}> {
  const response = await hfRequest("espnet/kan-bayashi_ljspeech_vits", {
    inputs: text,
  });

  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const contentType = response.headers.get("content-type") || "audio/flac";

  return {
    audioBase64: base64,
    mimeType: contentType,
    provider: "espnet/kan-bayashi_ljspeech_vits",
  };
}

/**
 * Validate the HuggingFace API key
 */
export async function validateHuggingFaceKey(): Promise<{
  valid: boolean;
  username?: string;
  error?: string;
}> {
  const key = HF_API_KEY();
  if (!key) return { valid: false, error: "No API key configured" };

  try {
    const response = await fetch("https://huggingface.co/api/whoami-v2", {
      headers: { Authorization: `Bearer ${key}` },
    });

    if (response.ok) {
      const data = (await response.json()) as { name?: string };
      return { valid: true, username: data.name };
    }
    return { valid: false, error: `HTTP ${response.status}` };
  } catch (error) {
    return { valid: false, error: String(error) };
  }
}
