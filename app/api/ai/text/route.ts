import { createClient } from "@/lib/supabase/server";
import {
  assignmentHelperPrompt,
  codeExplainerPrompt,
  mcqGeneratorPrompt,
  mcqQuizJsonPrompt,
  vivaPrompt,
  type McqDifficulty,
  type VivaDifficulty,
} from "@/lib/prompts";
import { saveChatHistory } from "@/lib/saveChat";
import { generateFromText } from "@/services/gemini";
import { NextResponse } from "next/server";

type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  topicTag: string;
};

function parseQuizResponse(raw: string): QuizQuestion[] {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  const parsed = JSON.parse(cleaned) as { questions?: QuizQuestion[] };
  const questions = parsed.questions ?? [];
  return questions.filter(
    (q) =>
      typeof q.question === "string" &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      Number.isInteger(q.answerIndex) &&
      q.answerIndex >= 0 &&
      q.answerIndex <= 3 &&
      typeof q.explanation === "string" &&
      typeof q.topicTag === "string"
  );
}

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
    const tool = body.tool as string;

    let prompt = "";
    let userInput = JSON.stringify(body);

    if (tool === "code-explainer") {
      const code = String(body.code ?? "");
      const language = body.language ? String(body.language) : undefined;
      if (!code.trim()) {
        return NextResponse.json({ error: "Code is required." }, { status: 400 });
      }
      prompt = codeExplainerPrompt(code, language);
      userInput = `Language: ${language ?? "unspecified"}\n\n${code}`;
    } else if (tool === "viva-generator") {
      const topic = String(body.topic ?? "");
      const difficulty = String(body.difficulty ?? "medium") as VivaDifficulty;
      if (!topic.trim()) {
        return NextResponse.json({ error: "Topic is required." }, { status: 400 });
      }
      if (!["easy", "medium", "hard"].includes(difficulty)) {
        return NextResponse.json({ error: "Invalid difficulty." }, { status: 400 });
      }
      prompt = vivaPrompt(topic, difficulty);
      userInput = `Difficulty: ${difficulty}\n\n${topic}`;
    } else if (tool === "mcq-generator") {
      const topic = String(body.topic ?? "");
      const count = Number(body.count ?? 5);
      const difficulty = String(body.difficulty ?? "mixed") as McqDifficulty;
      const interactive = Boolean(body.interactive);
      if (!topic.trim()) {
        return NextResponse.json(
          { error: "Topic or notes are required." },
          { status: 400 }
        );
      }
      userInput = `Count: ${count}\nDifficulty: ${difficulty}\n\n${topic}`;
      if (interactive) {
        const normalizedDifficulty =
          difficulty === "mixed" ? "medium" : difficulty;
        prompt = mcqQuizJsonPrompt(topic, count, normalizedDifficulty);
        const reply = await generateFromText(prompt);
        let questions: QuizQuestion[] = [];
        try {
          questions = parseQuizResponse(reply);
        } catch {
          return NextResponse.json(
            {
              error:
                "The AI returned an invalid quiz format. Please retry once with the same settings.",
            },
            { status: 502 }
          );
        }
        if (!questions.length) {
          return NextResponse.json(
            {
              error:
                "No valid quiz questions were generated. Please try again with a clearer topic.",
            },
            { status: 502 }
          );
        }

        await saveChatHistory(
          user.id,
          tool,
          [
            { role: "user", content: userInput },
            {
              role: "assistant",
              content: `Generated interactive MCQ quiz with ${questions.length} questions.`,
            },
          ],
          {
            userInput,
            aiResponse: `Interactive quiz generated (${questions.length} questions).`,
            metadata: {
              mode: "interactive",
              difficulty: normalizedDifficulty,
              requestedCount: count,
              generatedCount: questions.length,
            },
          }
        );

        return NextResponse.json({
          quiz: {
            questions,
            difficulty: normalizedDifficulty,
            count: questions.length,
          },
        });
      }
      prompt = mcqGeneratorPrompt(topic, count, difficulty);
    } else if (tool === "assignment-helper") {
      const task = String(body.task ?? "");
      const style = String(body.style ?? "outline + paragraph plan");
      if (!task.trim()) {
        return NextResponse.json(
          { error: "Assignment prompt is required." },
          { status: 400 }
        );
      }
      prompt = assignmentHelperPrompt(task, style);
      userInput = `Style: ${style}\n\n${task}`;
    } else {
      return NextResponse.json({ error: "Unknown tool." }, { status: 400 });
    }

    const reply = await generateFromText(prompt);

    const messages = [
      { role: "user" as const, content: userInput },
      { role: "assistant" as const, content: reply },
    ];
    await saveChatHistory(user.id, tool, messages, {
      userInput,
      aiResponse: reply,
      metadata: { mode: "standard" },
    });

    return NextResponse.json({ reply });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
