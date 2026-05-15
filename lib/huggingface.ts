/**
 * HuggingFace Inference API Client
 * Handles long-form BGM generation, vocal generation, and image generation.
 */

const HF_API_KEY = () => process.env.HUGGINGFACE_API_KEY;
const HF_BASE = "https://api-inference.huggingface.co/models";

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;
const SAMPLE_RATE = 44100;
const DEFAULT_MUSIC_SECONDS = 45;

export type AudioAsset = {
  audioBase64: string;
  mimeType: string;
  provider: string;
};

export type MusicGenerationOptions = {
  duration?: number;
  genre?: string;
  mood?: string;
  intensity?: number;
  model?: "auto" | "musicgen-medium" | "stable-audio-open";
};

export type VocalGenerationOptions = {
  voice?: string;
  language?: string;
  mood?: string;
  genre?: string;
};

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clampDuration(duration?: number) {
  return Math.max(20, Math.min(60, Math.round(duration ?? DEFAULT_MUSIC_SECONDS)));
}

function writeWavHeader(buffer: Buffer, sampleCount: number) {
  const dataSize = sampleCount * 2;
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
}

function createFallbackAudio(prompt: string, duration = DEFAULT_MUSIC_SECONDS): AudioAsset {
  const seconds = clampDuration(duration);
  const sampleCount = SAMPLE_RATE * seconds;
  const buffer = Buffer.alloc(44 + sampleCount * 2);
  const hash = [...prompt].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const root = 180 + (hash % 160);
  const fifth = root * 1.5;
  const octave = root * 2;

  writeWavHeader(buffer, sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const time = i / SAMPLE_RATE;
    const section = Math.floor((time / seconds) * 6);
    const chordShift = [1, 1.125, 1.333, 1.5, 1.25, 1][section] ?? 1;
    const attack = Math.min(time / 1.6, 1);
    const release = Math.min((seconds - time) / 3.5, 1);
    const envelope = Math.max(0, Math.min(attack, release));
    const pulse = Math.sin(2 * Math.PI * root * chordShift * time) * 0.3;
    const bass = Math.sin(2 * Math.PI * (root * 0.5 * chordShift) * time) * 0.28;
    const shimmer = Math.sin(2 * Math.PI * fifth * chordShift * time) * 0.16;
    const air = Math.sin(2 * Math.PI * octave * time + Math.sin(time * 0.8) * 2) * 0.08;
    const movement = Math.sin(2 * Math.PI * 0.22 * time) * 0.16 + 0.84;
    const kick = Math.sin(2 * Math.PI * 52 * time) * Math.max(0, 1 - ((time * 2) % 1) * 8) * 0.18;
    const sample = Math.max(-1, Math.min(1, (pulse + bass + shimmer + air + kick) * envelope * movement));

    buffer.writeInt16LE(Math.round(sample * 28000), 44 + i * 2);
  }

  return {
    audioBase64: buffer.toString("base64"),
    mimeType: "audio/wav",
    provider: "local-longform-bgm-fallback",
  };
}

function createFallbackVocal(lyrics: string, options: VocalGenerationOptions = {}): AudioAsset {
  const lines = lyrics
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("["));
  const seconds = clampDuration(Math.max(24, Math.min(60, lines.length * 3.2 || 32)));
  const sampleCount = SAMPLE_RATE * seconds;
  const buffer = Buffer.alloc(44 + sampleCount * 2);
  const voice = options.voice ?? "female";
  const base =
    voice === "male" ? 138 :
    voice === "robotic" ? 172 :
    voice === "futuristic" ? 196 :
    220;

  writeWavHeader(buffer, sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const time = i / SAMPLE_RATE;
    const phrase = Math.floor((time / seconds) * Math.max(1, lines.length));
    const syllable = Math.floor(time * 2.6) % 8;
    const note = [1, 1.122, 1.26, 1.498, 1.334, 1.26, 1.122, 1][(phrase + syllable) % 8];
    const vibrato = Math.sin(2 * Math.PI * 5.2 * time) * (voice === "robotic" ? 0.006 : 0.022);
    const freq = base * note * (1 + vibrato);
    const gate = Math.sin(Math.PI * ((time * 2.6) % 1));
    const envelope = Math.max(0, gate) * Math.min(time / 0.2, 1) * Math.min((seconds - time) / 1.5, 1);
    const vowel = Math.sin(2 * Math.PI * freq * time) * 0.42;
    const formant = Math.sin(2 * Math.PI * freq * 2.01 * time) * 0.18;
    const breath = Math.sin(2 * Math.PI * freq * 3.02 * time) * 0.06;
    const robot = voice === "robotic" || voice === "futuristic" ? Math.sign(Math.sin(2 * Math.PI * freq * time)) * 0.07 : 0;
    const sample = Math.max(-1, Math.min(1, (vowel + formant + breath + robot) * envelope * 0.72));

    buffer.writeInt16LE(Math.round(sample * 23000), 44 + i * 2);
  }

  return {
    audioBase64: buffer.toString("base64"),
    mimeType: "audio/wav",
    provider: `local-${voice}-vocal-fallback`,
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
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="512" cy="430" r="330" fill="url(#core)" filter="url(#glow)"/>
  <g fill="none" stroke-linecap="round" filter="url(#glow)">
    <circle cx="512" cy="430" r="186" stroke="#f8fafc" stroke-width="5" opacity="0.86"/>
    <circle cx="512" cy="430" r="118" stroke="#22d3ee" stroke-width="9" opacity="0.78"/>
    <path d="M252 560c122-72 246-72 368 0s210 72 264 0" stroke="#f59e0b" stroke-width="14" opacity="0.82"/>
    <path d="M242 642c92-46 184-46 276 0s184 46 276 0" stroke="#34d399" stroke-width="10" opacity="0.72"/>
  </g>
  <text x="512" y="812" text-anchor="middle" fill="#f8fafc" font-family="Arial, sans-serif" font-size="58" font-weight="800">MUSICGPT AI</text>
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
  retries = MAX_RETRIES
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

      if (response.status === 503) {
        const body = (await response.json()) as { estimated_time?: number };
        const waitTime = Math.min((body.estimated_time ?? 20) * 1000, 60000);
        if (attempt < retries) {
          await sleep(waitTime);
          continue;
        }
      }

      if (response.status === 429 && attempt < retries) {
        await sleep(RETRY_DELAY * (attempt + 1));
        continue;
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

      await sleep(RETRY_DELAY * (attempt + 1));
    }
  }

  throw new Error("Max retries exceeded");
}

export async function generateMusic(prompt: string, options: MusicGenerationOptions = {}): Promise<AudioAsset> {
  const duration = clampDuration(options.duration);
  const modelQueue =
    options.model === "stable-audio-open"
      ? ["stabilityai/stable-audio-open-1.0", "facebook/musicgen-medium"]
      : options.model === "musicgen-medium"
        ? ["facebook/musicgen-medium", "stabilityai/stable-audio-open-1.0"]
        : ["facebook/musicgen-medium", "stabilityai/stable-audio-open-1.0", "facebook/musicgen-small"];
  const richPrompt = `${prompt}. ${options.genre ?? "Cinematic"} production, ${options.mood ?? "emotional"} mood, energy ${options.intensity ?? 70}/100. Duration ${duration} seconds. Full arrangement with cinematic intro, evolving harmony, layered drums, ambient transitions, and smooth ending.`;

  for (const model of modelQueue) {
    try {
      const response = await hfRequest(model, {
        inputs: richPrompt,
        parameters: {
          duration,
          max_new_tokens: Math.max(1024, duration * 72),
          guidance_scale: 3.5,
          temperature: 1.0,
          top_k: 250,
          top_p: 0.95,
          do_sample: true,
        },
        options: {
          wait_for_model: true,
          use_cache: false,
        },
      }, 2);

      return {
        audioBase64: Buffer.from(await response.arrayBuffer()).toString("base64"),
        mimeType: response.headers.get("content-type") || "audio/flac",
        provider: model,
      };
    } catch (error) {
      console.warn(`[HuggingFace] ${model} unavailable, trying fallback:`, error);
    }
  }

  return createFallbackAudio(prompt, duration);
}

export async function generateVocals(lyrics: string, options: VocalGenerationOptions = {}): Promise<AudioAsset> {
  const voice = options.voice ?? "female";
  const voiceInstruction =
    voice === "male" ? "warm cinematic male singer" :
    voice === "robotic" ? "precise robotic vocoder voice with musical pitch" :
    voice === "futuristic" ? "futuristic AI vocalist with glossy synthetic harmonics" :
    "emotional cinematic female singer";
  const vocalPrompt = `${voiceInstruction}, ${options.mood ?? "emotional"} ${options.genre ?? "cinematic"} performance. Sing these lyrics expressively with sustained notes, phrasing, and a polished studio tone:\n\n${lyrics}`;
  const modelQueue = ["coqui/XTTS-v2", "suno/bark", "facebook/mms-tts-eng"];

  for (const model of modelQueue) {
    try {
      const response = await hfRequest(model, {
        inputs: vocalPrompt,
        parameters: {
          language: options.language ?? "English",
          speaker: voice,
          temperature: 0.78,
          repetition_penalty: 1.12,
        },
        options: {
          wait_for_model: true,
          use_cache: false,
        },
      }, 1);

      return {
        audioBase64: Buffer.from(await response.arrayBuffer()).toString("base64"),
        mimeType: response.headers.get("content-type") || "audio/wav",
        provider: model,
      };
    } catch (error) {
      console.warn(`[HuggingFace] ${model} vocal generation unavailable, trying fallback:`, error);
    }
  }

  return createFallbackVocal(lyrics, options);
}

export function generateLocalSongFallback(
  prompt: string,
  lyrics: string,
  options: MusicGenerationOptions & VocalGenerationOptions = {}
): AudioAsset {
  const duration = clampDuration(options.duration);
  const bgm = Buffer.from(createFallbackAudio(prompt, duration).audioBase64, "base64");
  const vocal = Buffer.from(createFallbackVocal(lyrics, options).audioBase64, "base64");
  const sampleCount = SAMPLE_RATE * duration;
  const output = Buffer.alloc(44 + sampleCount * 2);

  writeWavHeader(output, sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const offset = 44 + i * 2;
    const bgmSample = offset + 1 < bgm.length ? bgm.readInt16LE(offset) / 32768 : 0;
    const vocalSample = offset + 1 < vocal.length ? vocal.readInt16LE(offset) / 32768 : 0;
    const time = i / SAMPLE_RATE;
    const fadeIn = Math.min(time / 2.2, 1);
    const fadeOut = Math.min((duration - time) / 3.2, 1);
    const mastered = Math.tanh((bgmSample * 0.72 + vocalSample * 0.86) * 1.28) * fadeIn * fadeOut;
    output.writeInt16LE(Math.round(mastered * 30000), offset);
  }

  return {
    audioBase64: output.toString("base64"),
    mimeType: "audio/wav",
    provider: "local-cinematic-vocal-bgm-mix",
  };
}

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
      options: {
        wait_for_model: true,
      },
    });

    return {
      imageBase64: Buffer.from(await response.arrayBuffer()).toString("base64"),
      mimeType: response.headers.get("content-type") || "image/jpeg",
      provider: "stabilityai/stable-diffusion-xl-base-1.0",
    };
  } catch (error) {
    console.warn("[HuggingFace] Album cover generation unavailable, using local fallback:", error);
    return createFallbackCover(enhancedPrompt);
  }
}

export async function textToSpeech(text: string): Promise<AudioAsset> {
  return generateVocals(text, { voice: "female", language: "English" });
}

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
