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
