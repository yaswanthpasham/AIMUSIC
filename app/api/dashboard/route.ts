import { NextResponse } from "next/server";
import { getDashboardStats, getRecentHistory, getGeneratedSongs } from "@/lib/mongodb";
import type { Document } from "mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [stats, history, songs] = await Promise.all([
      getDashboardStats(),
      getRecentHistory(10),
      getGeneratedSongs(10),
    ]);

    return NextResponse.json({
      provider: "mongodb-atlas",
      stats: {
        songs: stats.songs,
        lyrics: stats.lyrics,
        images: stats.images,
        sessions: stats.sessions,
      },
      recentHistory: history.map((item: Document) => ({
        id: item._id?.toString(),
        type: item.type,
        title: item.title,
        createdAt: item.createdAt,
      })),
      recentSongs: songs.map((item: Document) => ({
        id: item._id?.toString(),
        prompt: item.prompt,
        genre: item.genre,
        mood: item.mood,
        provider: item.provider,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error("[Dashboard API] Failed:", error);
    return NextResponse.json({
      provider: "fallback",
      stats: { songs: 0, lyrics: 0, images: 0, sessions: 0 },
      recentHistory: [],
      recentSongs: [],
    });
  }
}
