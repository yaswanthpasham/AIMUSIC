import { randomUUID } from "crypto";
import { mkdir, readFile, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { spawn } from "child_process";
import type { AudioAsset } from "@/lib/huggingface";
import { generateLocalSongFallback } from "@/lib/huggingface";

type MixResult = AudioAsset & {
  mixEngine: "ffmpeg" | "local-fallback";
  downloadName: string;
};

function extensionFor(mimeType: string) {
  if (mimeType.includes("mpeg") || mimeType.includes("mp3")) return "mp3";
  if (mimeType.includes("wav")) return "wav";
  if (mimeType.includes("flac")) return "flac";
  if (mimeType.includes("ogg")) return "ogg";
  return "audio";
}

function runFfmpeg(args: string[], cwd: string) {
  return new Promise<void>((resolve, reject) => {
    const ffmpeg = spawn("ffmpeg", args, { cwd, windowsHide: true });
    let stderr = "";

    ffmpeg.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });

    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr || `ffmpeg exited with code ${code}`));
    });
  });
}

export async function mixAndMasterSong(params: {
  bgm: AudioAsset;
  vocal: AudioAsset;
  prompt: string;
  lyrics: string;
  duration: number;
  voice: string;
  genre: string;
  mood: string;
}): Promise<MixResult> {
  const jobId = randomUUID();
  const workDir = path.join(tmpdir(), `musicgpt-${jobId}`);
  const bgmExt = extensionFor(params.bgm.mimeType);
  const vocalExt = extensionFor(params.vocal.mimeType);
  const bgmPath = path.join(workDir, `bgm.${bgmExt}`);
  const vocalPath = path.join(workDir, `vocal.${vocalExt}`);
  const outputPath = path.join(workDir, "master.mp3");
  const fadeOutStart = Math.max(0, params.duration - 4);

  try {
    await mkdir(workDir, { recursive: true });
    await Promise.all([
      writeFile(bgmPath, Buffer.from(params.bgm.audioBase64, "base64")),
      writeFile(vocalPath, Buffer.from(params.vocal.audioBase64, "base64")),
    ]);

    await runFfmpeg([
      "-y",
      "-i", bgmPath,
      "-i", vocalPath,
      "-filter_complex",
      [
        `[0:a]aresample=44100,volume=0.78,afade=t=in:st=0:d=2.2,afade=t=out:st=${fadeOutStart}:d=4,alimiter=limit=0.88[bgm]`,
        "[1:a]aresample=44100,volume=1.06,aecho=0.55:0.38:180:0.22,alimiter=limit=0.92[vocal]",
        "[bgm][vocal]amix=inputs=2:duration=longest:dropout_transition=3,highpass=f=32,lowpass=f=18000,acompressor=threshold=-18dB:ratio=2.4:attack=18:release=180,alimiter=limit=0.96[out]",
      ].join(";"),
      "-map", "[out]",
      "-t", String(params.duration),
      "-b:a", "192k",
      "-ar", "44100",
      outputPath,
    ], workDir);

    const audioBase64 = (await readFile(outputPath)).toString("base64");

    return {
      audioBase64,
      mimeType: "audio/mpeg",
      provider: `${params.bgm.provider} + ${params.vocal.provider}`,
      mixEngine: "ffmpeg",
      downloadName: `musicgpt_cinematic_song_${jobId.slice(0, 8)}.mp3`,
    };
  } catch (error) {
    console.warn("[AudioMix] FFmpeg mix unavailable, using local mastered fallback:", error);
    const fallback = generateLocalSongFallback(params.prompt, params.lyrics, {
      duration: params.duration,
      voice: params.voice,
      genre: params.genre,
      mood: params.mood,
    });

    return {
      ...fallback,
      mixEngine: "local-fallback",
      downloadName: `musicgpt_cinematic_song_${jobId.slice(0, 8)}.wav`,
    };
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => undefined);
  }
}
