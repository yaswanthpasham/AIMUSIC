/**
 * Gemini API Client
 * Handles AI assistant, lyrics generation, prompt enhancement
 */

const GEMINI_KEY = () => process.env.GEMINI_API_KEY;
const GEMINI_MODEL = () => process.env.GEMINI_MODEL ?? "gemini-2.0-flash";

const MAX_RETRIES = 2;
const RETRY_DELAY = 1500;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function geminiRequest(prompt: string, retries = MAX_RETRIES): Promise<string> {
  const key = GEMINI_KEY();
  if (!key) throw new Error("GEMINI_API_KEY not configured");

  const model = GEMINI_MODEL();

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.85,
              maxOutputTokens: 2048,
            },
          }),
        }
      );

      if (response.status === 429) {
        if (attempt < retries) {
          await sleep(RETRY_DELAY * (attempt + 1));
          continue;
        }
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error ${response.status}: ${errorText}`);
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Empty response from Gemini");
      return text;
    } catch (error) {
      if (attempt === retries) throw error;
      console.log(`[Gemini] Retry ${attempt + 1}/${retries}:`, error);
      await sleep(RETRY_DELAY * (attempt + 1));
    }
  }

  throw new Error("Max retries exceeded");
}

/**
 * Generate lyrics using Gemini
 */
export async function generateLyrics(params: {
  prompt: string;
  genre: string;
  language: string;
  mood: string;
}): Promise<string> {
  const systemPrompt = `You are an elite songwriter and lyricist. Write polished, emotionally resonant song lyrics.

Language: ${params.language}
Genre: ${params.genre}
Mood: ${params.mood}
Song idea: ${params.prompt}

Rules:
- Use proper song structure: [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Chorus]
- Make lyrics poetic, vivid, and emotionally powerful
- If the language is Telugu, Hindi, or Tamil, write primarily in that language with natural flow
- Include metaphors and imagery
- Return ONLY the lyrics, no explanations`;

  return geminiRequest(systemPrompt);
}

export type SongBlueprint = {
  lyrics: string;
  enhancedPrompt: string;
  vocalDirection: string;
  arrangement: string[];
  mixNotes: string[];
};

function parseBlueprint(raw: string, fallback: SongBlueprint): SongBlueprint {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<SongBlueprint>;
    return {
      lyrics: parsed.lyrics || fallback.lyrics,
      enhancedPrompt: parsed.enhancedPrompt || fallback.enhancedPrompt,
      vocalDirection: parsed.vocalDirection || fallback.vocalDirection,
      arrangement: Array.isArray(parsed.arrangement) && parsed.arrangement.length ? parsed.arrangement : fallback.arrangement,
      mixNotes: Array.isArray(parsed.mixNotes) && parsed.mixNotes.length ? parsed.mixNotes : fallback.mixNotes,
    };
  } catch {
    return {
      ...fallback,
      lyrics: raw.includes("[Chorus]") ? raw : fallback.lyrics,
    };
  }
}

export async function generateSongBlueprint(params: {
  prompt: string;
  genre: string;
  language: string;
  mood: string;
  duration: number;
  voice: string;
  intensity: number;
}): Promise<SongBlueprint> {
  const fallbackLyrics = await generateLyrics({
    prompt: params.prompt,
    genre: params.genre,
    language: params.language,
    mood: params.mood,
  }).catch(() => `[Verse 1]
${params.prompt}
Signals rise under neon skies
Every heartbeat learns to fly

[Chorus]
We sing through the future tonight
Turning static into light`);

  const fallback: SongBlueprint = {
    lyrics: fallbackLyrics,
    enhancedPrompt: `${params.mood} ${params.genre} cinematic song with ${params.voice} vocals, emotional hook, layered drums, atmospheric pads, evolving bass, ambient effects, smooth transitions, and a polished final chorus.`,
    vocalDirection: `${params.voice} vocal, expressive phrasing, cinematic emotion, sustained chorus notes`,
    arrangement: ["0:00 cinematic intro", "0:08 verse", "0:22 chorus", "0:38 bridge", "0:48 final chorus and fade"],
    mixNotes: ["Lead vocal forward and warm", "BGM ducked under vocal", "Wide reverb tail", "Gentle limiter for loudness"],
  };

  const systemPrompt = `You are an elite AI song architect for a Suno/Udio-like cinematic generator.

Create a complete song blueprint as strict JSON.

User idea: ${params.prompt}
Genre: ${params.genre}
Mood: ${params.mood}
Language: ${params.language}
Target duration: ${params.duration} seconds
Voice: ${params.voice}
Energy: ${params.intensity}/100

Return exactly this JSON shape:
{
  "lyrics": "complete lyrics with [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Final Chorus]",
  "enhancedPrompt": "under 120 words, production-grade BGM prompt with genre, tempo, instruments, transitions, emotional arc, and vocal-space mixing",
  "vocalDirection": "specific expressive singing direction",
  "arrangement": ["timestamped section plan"],
  "mixNotes": ["short mastering and vocal balance notes"]
}

Rules:
- Lyrics must be complete and singable.
- Support the requested language naturally; multilingual hooks are allowed if musically useful.
- The enhanced prompt must ask for a full song bed, not a loop.
- No markdown, no commentary. JSON only.`;

  const raw = await geminiRequest(systemPrompt).catch(() => "");
  return parseBlueprint(raw, fallback);
}

/**
 * AI Assistant - music production helper
 */
export async function assistantChat(prompt: string): Promise<string> {
  const systemPrompt = `You are MUSICGPT AI, an expert AI music production assistant. You are:
- A world-class music theory expert
- A production technique guru  
- A songwriting coach
- A mixing/mastering advisor

Help with: chord progressions, melody creation, arrangement, mixing tips, lyric suggestions, genre exploration, production workflows.

Be concise, practical, and inspiring. Use music terminology accurately.
Format your responses with clear sections when appropriate.

User request: ${prompt}`;

  return geminiRequest(systemPrompt);
}

/**
 * Enhance a music generation prompt
 */
export async function enhancePrompt(prompt: string, genre: string, mood: string): Promise<string> {
  const systemPrompt = `You are a music prompt engineer. Enhance this music generation prompt to be more descriptive and effective for AI music generation.

Original prompt: "${prompt}"
Genre: ${genre}
Mood: ${mood}

Rules:
- Add specific musical details (tempo, instruments, textures, dynamics)
- Keep it under 100 words
- Make it vivid and specific
- Return ONLY the enhanced prompt, nothing else`;

  return geminiRequest(systemPrompt);
}

/**
 * Generate music ideas/suggestions
 */
export async function generateMusicIdeas(genre: string, mood: string): Promise<string> {
  const systemPrompt = `Generate 4 creative AI music generation prompts for:
Genre: ${genre}
Mood: ${mood}

Each prompt should be a vivid, detailed description of a musical piece.
Format as a numbered list. Each prompt should be 1-2 sentences.
Return ONLY the list.`;

  return geminiRequest(systemPrompt);
}

/**
 * Validate the Gemini API key
 */
export async function validateGeminiKey(): Promise<{
  valid: boolean;
  model?: string;
  error?: string;
}> {
  const key = GEMINI_KEY();
  if (!key) return { valid: false, error: "No API key configured" };

  try {
    const model = GEMINI_MODEL();
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Say 'API active' in 3 words or less." }] }],
        }),
      }
    );

    if (response.ok) {
      return { valid: true, model };
    }

    const errorText = await response.text();
    return { valid: false, error: `HTTP ${response.status}: ${errorText}` };
  } catch (error) {
    return { valid: false, error: String(error) };
  }
}
