import { saveChatHistory } from "@/lib/saveChat";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const feature = String(body.feature ?? "mcq-generator");
    const topic = String(body.topic ?? "");
    const difficulty = String(body.difficulty ?? "medium");
    const questionCount = Number(body.questionCount ?? 0);
    const score = Number(body.score ?? 0);
    const percentage = Number(body.percentage ?? 0);
    const weakAreas = Array.isArray(body.weakAreas) ? body.weakAreas : [];
    const strengths = Array.isArray(body.strengths) ? body.strengths : [];

    const summary = [
      `Score: ${score}/${questionCount} (${percentage.toFixed(1)}%)`,
      strengths.length ? `Strengths: ${strengths.join(", ")}` : "",
      weakAreas.length ? `Weak areas: ${weakAreas.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    await saveChatHistory(
      user.id,
      feature,
      [
        {
          role: "user",
          content: `MCQ quiz topic:\n${topic}`,
        },
        {
          role: "assistant",
          content: summary,
        },
      ],
      {
        userInput: topic,
        aiResponse: summary,
        metadata: {
          mode: "quiz-result",
          difficulty,
          questionCount,
          score,
          percentage,
          weakAreas,
          strengths,
        },
      }
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

