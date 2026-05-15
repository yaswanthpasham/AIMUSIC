# MUSICGPT AI

Next.js AI music studio with Gemini, Hugging Face, MongoDB Atlas, Three.js, and Tailwind CSS.

## Cinematic Song Pipeline

The music generator now runs a multi-stage pipeline:

- Gemini song blueprint: lyrics, hooks, arrangement, vocal direction, and enhanced prompt.
- Long-form BGM: `facebook/musicgen-medium`, then `stabilityai/stable-audio-open-1.0`, with smaller/local fallback.
- Vocals: `coqui/XTTS-v2`, then Bark/MMS fallback, with selectable female, male, robotic, and futuristic voices.
- Mix/master: FFmpeg combines vocal and BGM stems into an MP3 with level balancing, delay, fades, compression, and limiting. If FFmpeg is unavailable, the app returns a local mastered WAV fallback.

For best local results, install FFmpeg and make sure `ffmpeg` is available on your PATH.

## Local Development

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Check

```powershell
npm run build
npm run serve
```

## Vercel Deployment

This project is Vercel-ready. The API routes that depend on live services are marked dynamic, so MongoDB/API checks are evaluated at request time.

Add these environment variables in Vercel:

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
HUGGINGFACE_API_KEY=
MONGODB_URI=
MONGODB_DB=musicgpt_ai
MONGODB_COLLECTION=studio_history
```

Use the real values from your local `.env.local`; do not commit them.
