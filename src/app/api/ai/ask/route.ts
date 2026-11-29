import { NextResponse } from "next/server";
import { z } from "zod";
import { askNookTutor } from "@/lib/ai/openrouter";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  cardContext: z.string(),
  question: z.string().default(""),
  weakSpots: z.array(z.string()).default([]),
  defaultHint: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const answer = await askNookTutor(body);
    return NextResponse.json({ answer });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
