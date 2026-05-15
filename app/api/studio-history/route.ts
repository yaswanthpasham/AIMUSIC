import { NextResponse } from "next/server";
import { getRecentHistory, saveToHistory } from "@/lib/mongodb";
import type { Document } from "mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StudioEvent = {
  type?: "generated-music" | "prompt" | "lyrics" | "generated-image" | "session-history";
  title?: string;
  payload?: Record<string, unknown>;
};

const mockStudioHistory = [
  "Prompt captured / cinematic lo-fi rain music",
  "Lyrics refined / multilingual chorus draft",
  "Cover rendered / neon noir audio core",
  "Music blueprint queued / cyberpunk EDM",
  "Mood reactor set / Focus at 96 BPM",
];

function mockHistory() {
  return mockStudioHistory.map((event, index) => ({
    id: `mock-${index + 1}`,
    type: index % 2 === 0 ? "session-history" : "prompt",
    title: event,
    source: "mock-json",
    createdAt: new Date(Date.now() - index * 1000 * 60 * 18).toISOString(),
  }));
}

export async function GET() {
  try {
    const items = await getRecentHistory(40);

    if (items.length === 0) {
      return NextResponse.json({
        provider: "mongodb-atlas",
        storage: "empty",
        items: mockHistory(),
        note: "No history found, showing demo data",
      });
    }

    return NextResponse.json({
      provider: "mongodb-atlas",
      items: items.map((item: Document) => ({
        id: item._id?.toString(),
        type: item.type,
        title: item.title,
        payload: item.payload,
        createdAt: item.createdAt,
      })),
    });
  } catch {
    return NextResponse.json({
      provider: "mock-json",
      storage: "mongodb-unavailable",
      items: mockHistory(),
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as StudioEvent;

    await saveToHistory({
      type: body.type ?? "session-history",
      title: body.title ?? "Untitled studio event",
      payload: body.payload,
    });

    return NextResponse.json({
      provider: "mongodb-atlas",
      stored: true,
    });
  } catch {
    return NextResponse.json({
      provider: "local-state",
      stored: false,
    });
  }
}
