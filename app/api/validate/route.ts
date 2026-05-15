import { NextResponse } from "next/server";
import { validateGeminiKey } from "@/lib/gemini";
import { validateHuggingFaceKey } from "@/lib/huggingface";
import { connectToDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const results: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    services: {},
  };

  // 1. Validate Gemini API
  try {
    const gemini = await validateGeminiKey();
    (results.services as Record<string, unknown>).gemini = {
      status: gemini.valid ? "connected" : "failed",
      model: gemini.model,
      error: gemini.error,
    };
  } catch (error) {
    (results.services as Record<string, unknown>).gemini = {
      status: "error",
      error: String(error),
    };
  }

  // 2. Validate HuggingFace API
  try {
    const hf = await validateHuggingFaceKey();
    (results.services as Record<string, unknown>).huggingface = {
      status: hf.valid ? "connected" : "failed",
      username: hf.username,
      error: hf.error,
    };
  } catch (error) {
    (results.services as Record<string, unknown>).huggingface = {
      status: "error",
      error: String(error),
    };
  }

  // 3. Validate MongoDB
  try {
    const { db } = await connectToDatabase();
    await db.command({ ping: 1 });
    const collections = await db.listCollections().toArray();
    (results.services as Record<string, unknown>).mongodb = {
      status: "connected",
      database: db.databaseName,
      collections: collections.map((c) => c.name),
    };
  } catch (error) {
    (results.services as Record<string, unknown>).mongodb = {
      status: "error",
      error: String(error),
    };
  }

  // Compute overall status
  const services = results.services as Record<string, { status: string }>;
  const allConnected = Object.values(services).every((s) => s.status === "connected");
  results.overall = allConnected ? "all_systems_operational" : "partial_degradation";

  return NextResponse.json(results);
}
