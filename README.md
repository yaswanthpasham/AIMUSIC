# MUSICGPT AI

Next.js AI music studio with Gemini, Hugging Face, MongoDB Atlas, Three.js, and Tailwind CSS.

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
