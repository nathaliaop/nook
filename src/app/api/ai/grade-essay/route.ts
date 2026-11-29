import { NextResponse } from "next/server";
import { z } from "zod";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  prompt: z.string().min(1),
  essayText: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const grading = await gradeWeeklyComposition(body);
    return NextResponse.json(grading);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
