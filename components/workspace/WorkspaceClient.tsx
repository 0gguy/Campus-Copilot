"use client";

import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingDots } from "@/components/chat/TypingDots";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlowButton } from "@/components/ui/GlowButton";
import {
  clearModuleHandoff,
  getModuleHandoff,
  setModuleHandoff,
} from "@/lib/moduleHandoff";
import {
  clearQuizState,
  loadQuizState,
  saveQuizState,
  type QuizState,
} from "@/lib/quizState";
import { TOOL_META, type ToolId } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type ChatLine = { role: "user" | "assistant"; content: string };

type Props = {
  toolId: ToolId;
};

export function WorkspaceClient({ toolId }: Props) {
  const meta = TOOL_META[toolId];
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = useState<ChatLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [handoffLoading, setHandoffLoading] = useState<"viva" | "mcq" | null>(
    null
  );

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("");
  const [latestCodeExplanation, setLatestCodeExplanation] = useState("");

  const [vivaTopic, setVivaTopic] = useState("");
  const [vivaDifficulty, setVivaDifficulty] = useState<"easy" | "medium" | "hard">(
    "medium"
  );

  const [mcqTopic, setMcqTopic] = useState("");
  const [mcqCount, setMcqCount] = useState(6);
  const [mcqDifficulty, setMcqDifficulty] = useState<"easy" | "medium" | "hard">(
    "medium"
  );
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<{
    selectedIndex: number;
    isCorrect: boolean;
    explanation: string;
  } | null>(null);

  const [assignTask, setAssignTask] = useState("");
  const [assignStyle, setAssignStyle] = useState(
    "Outline + paragraph plan + integrity reminder"
  );

  const [pdfGoals, setPdfGoals] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageQuestion, setImageQuestion] = useState("");

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const userPreview = useMemo(() => meta.title, [meta.title]);

  useEffect(() => {
    if (toolId !== "mcq-generator") return;
    const existing = loadQuizState();
    if (existing && !existing.completed) {
      setQuiz(existing);
    }
  }, [toolId]);

  useEffect(() => {
    if (toolId !== "mcq-generator" || !quiz) return;
    saveQuizState(quiz);
  }, [toolId, quiz]);

  useEffect(() => {
    if (toolId !== "viva-generator" && toolId !== "mcq-generator") return;
    const handoff = getModuleHandoff(toolId);
    if (!handoff) return;
    clearModuleHandoff();
    if (toolId === "viva-generator") {
      setVivaTopic(handoff.contextText);
      void submitViva(handoff.contextText, "medium");
      return;
    }
    setMcqTopic(handoff.contextText);
    void startInteractiveQuiz(handoff.contextText, 6, "medium", "code-explainer");
  }, [toolId]);

  async function postJson<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error ?? "Request failed");
    }
    return data as T;
  }

  async function onSubmitCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!code.trim()) {
      setError("Paste some code first.");
      return;
    }
    const userLine = `Explain this code${language ? ` (${language})` : ""}:\n\n${code}`;
    setMessages((m) => [...m, { role: "user", content: userLine }]);
    setLoading(true);
    try {
      const { reply } = await postJson<{ reply: string }>("/api/ai/text", {
        tool: "code-explainer",
        code,
        language: language || undefined,
      });
      setLatestCodeExplanation(reply);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitViva(e: React.FormEvent) {
    e.preventDefault();
    await submitViva(vivaTopic, vivaDifficulty);
  }

  async function submitViva(topicInput: string, difficultyInput: "easy" | "medium" | "hard") {
    setError(null);
    if (!topicInput.trim()) {
      setError("Add a topic or course area.");
      return;
    }
    const userLine = `Viva questions on: ${topicInput}\nDifficulty: ${difficultyInput}`;
    setMessages((m) => [...m, { role: "user", content: userLine }]);
    setLoading(true);
    try {
      const { reply } = await postJson<{ reply: string }>("/api/ai/text", {
        tool: "viva-generator",
        topic: topicInput,
        difficulty: difficultyInput,
      });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitMcq(e: React.FormEvent) {
    e.preventDefault();
    await startInteractiveQuiz(mcqTopic, mcqCount, mcqDifficulty, "manual");
  }

  async function startInteractiveQuiz(
    topicInput: string,
    count: number,
    difficulty: "easy" | "medium" | "hard",
    sourceTool: ToolId | "manual"
  ) {
    setError(null);
    if (!topicInput.trim()) {
      setError("Add a topic or paste notes.");
      return;
    }
    const userLine = `MCQ test setup\nCount: ${count}\nDifficulty: ${difficulty}\n\n${topicInput}`;
    setMessages((m) => [...m, { role: "user", content: userLine }]);
    setQuizLoading(true);
    setQuizFeedback(null);
    try {
      const data = await postJson<{
        quiz?: {
          questions: QuizState["questions"];
          difficulty: "easy" | "medium" | "hard";
          count: number;
        };
      }>("/api/ai/text", {
        tool: "mcq-generator",
        topic: topicInput,
        count,
        difficulty,
        interactive: true,
      });
      if (!data.quiz?.questions?.length) {
        throw new Error("Could not initialize quiz.");
      }
      const quizData = data.quiz;
      const quizState: QuizState = {
        sourceTool,
        difficulty: quizData.difficulty,
        topic: topicInput,
        questions: quizData.questions,
        currentIndex: 0,
        score: 0,
        answers: {},
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setQuiz(quizState);
      saveQuizState(quizState);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `Interactive quiz ready with ${quizData.count} questions. Select an option to begin.`,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setQuizLoading(false);
    }
  }

  async function onSubmitAssignment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!assignTask.trim()) {
      setError("Paste your assignment prompt.");
      return;
    }
    const userLine = `Assignment help\nStyle: ${assignStyle}\n\n${assignTask}`;
    setMessages((m) => [...m, { role: "user", content: userLine }]);
    setLoading(true);
    try {
      const { reply } = await postJson<{ reply: string }>("/api/ai/text", {
        tool: "assignment-helper",
        task: assignTask,
        style: assignStyle,
      });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitPdf(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!pdfFile) {
      setError("Choose a PDF file.");
      return;
    }
    const userLine = `PDF: ${pdfFile.name}${pdfGoals ? `\nFocus: ${pdfGoals}` : ""}`;
    setMessages((m) => [...m, { role: "user", content: userLine }]);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", pdfFile);
      if (pdfGoals.trim()) fd.append("goals", pdfGoals.trim());
      const res = await fetch("/api/ai/pdf", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      setMessages((m) => [
        ...m,
        { role: "assistant", content: (data as { reply: string }).reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitImage(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!imageFile) {
      setError("Choose an image file.");
      return;
    }
    const userLine = `Image: ${imageFile.name}${imageQuestion ? `\nQuestion: ${imageQuestion}` : ""}`;
    setMessages((m) => [...m, { role: "user", content: userLine }]);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", imageFile);
      if (imageQuestion.trim()) fd.append("question", imageQuestion.trim());
      const res = await fetch("/api/ai/image", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      setMessages((m) => [
        ...m,
        { role: "assistant", content: (data as { reply: string }).reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function persistQuizResult(state: QuizState) {
    if (!state.completed) return;
    const percentage = (state.score / state.questions.length) * 100;
    const stats = new Map<string, { total: number; correct: number }>();
    state.questions.forEach((q, idx) => {
      const current = stats.get(q.topicTag) ?? { total: 0, correct: 0 };
      current.total += 1;
      if (state.answers[idx]?.isCorrect) current.correct += 1;
      stats.set(q.topicTag, current);
    });
    const strengths = [...stats.entries()]
      .filter(([, s]) => s.correct / s.total >= 0.7)
      .map(([tag]) => tag)
      .slice(0, 3);
    const weakAreas = [...stats.entries()]
      .filter(([, s]) => s.correct / s.total < 0.5)
      .map(([tag]) => tag)
      .slice(0, 4);

    await fetch("/api/history/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        feature: "mcq-generator",
        topic: state.topic,
        difficulty: state.difficulty,
        questionCount: state.questions.length,
        score: state.score,
        percentage,
        strengths,
        weakAreas,
      }),
    });
  }

  function handleSelectOption(index: number) {
    if (!quiz || quiz.completed) return;
    if (quiz.answers[quiz.currentIndex]) return;
    const current = quiz.questions[quiz.currentIndex];
    const isCorrect = current.answerIndex === index;
    setQuizFeedback({
      selectedIndex: index,
      isCorrect,
      explanation: current.explanation,
    });
    const updated: QuizState = {
      ...quiz,
      score: quiz.score + (isCorrect ? 1 : 0),
      answers: {
        ...quiz.answers,
        [quiz.currentIndex]: { selectedIndex: index, isCorrect },
      },
    };
    setQuiz(updated);
  }

  async function goNextQuestion() {
    if (!quiz) return;
    if (quiz.currentIndex >= quiz.questions.length - 1) {
      const completed = { ...quiz, completed: true };
      setQuiz(completed);
      setQuizFeedback(null);
      await persistQuizResult(completed);
      return;
    }
    const updated = { ...quiz, currentIndex: quiz.currentIndex + 1 };
    setQuiz(updated);
    setQuizFeedback(null);
  }

  function startVivaFromCode() {
    if (!latestCodeExplanation.trim()) return;
    setHandoffLoading("viva");
    setModuleHandoff({
      sourceTool: "code-explainer",
      targetTool: "viva-generator",
      contextText: latestCodeExplanation,
      createdAt: new Date().toISOString(),
    });
    router.push("/workspace/viva-generator?autostart=1");
  }

  function startMcqFromCode() {
    if (!latestCodeExplanation.trim()) return;
    setHandoffLoading("mcq");
    setModuleHandoff({
      sourceTool: "code-explainer",
      targetTool: "mcq-generator",
      contextText: latestCodeExplanation,
      createdAt: new Date().toISOString(),
    });
    router.push("/workspace/mcq-generator?autostart=1");
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/45">
            Workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {meta.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/65">{meta.description}</p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm text-white/55 underline-offset-4 hover:text-white hover:underline"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <GlassPanel className="p-5 lg:col-span-2">
          {toolId === "code-explainer" && (
            <form className="space-y-4" onSubmit={onSubmitCode}>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Language (optional)
                </label>
                <input
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="e.g. TypeScript, Python"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none ring-0 placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-white/60">Your code</label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={14}
                  placeholder="Paste code here..."
                  className="mt-1 w-full resize-y rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-[13px] text-white outline-none placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <GlowButton type="submit" disabled={loading} className="w-full">
                Generate explanation
              </GlowButton>
            </form>
          )}

          {toolId === "viva-generator" && (
            <form className="space-y-4" onSubmit={onSubmitViva}>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Topic or course area
                </label>
                <textarea
                  value={vivaTopic}
                  onChange={(e) => setVivaTopic(e.target.value)}
                  rows={5}
                  placeholder="e.g. Operating systems — paging and segmentation"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-white/60">Difficulty</label>
                <select
                  value={vivaDifficulty}
                  onChange={(e) =>
                    setVivaDifficulty(e.target.value as typeof vivaDifficulty)
                  }
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <GlowButton type="submit" disabled={loading} className="w-full">
                Generate viva set
              </GlowButton>
            </form>
          )}

          {toolId === "mcq-generator" && (
            <form className="space-y-4" onSubmit={onSubmitMcq}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-white/60">Count</label>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={mcqCount}
                    onChange={(e) => setMcqCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-white/60">Difficulty</label>
                  <select
                    value={mcqDifficulty}
                    onChange={(e) =>
                      setMcqDifficulty(e.target.value as typeof mcqDifficulty)
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Topic or pasted notes
                </label>
                <textarea
                  value={mcqTopic}
                  onChange={(e) => setMcqTopic(e.target.value)}
                  rows={10}
                  placeholder="Describe the topic or paste condensed notes..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <GlowButton type="submit" disabled={quizLoading} className="w-full">
                {quizLoading ? "Preparing quiz..." : "Start MCQ test"}
              </GlowButton>
              {quiz && !quiz.completed && (
                <GlowButton
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setQuiz(null);
                    setQuizFeedback(null);
                    clearQuizState();
                  }}
                >
                  Reset current quiz
                </GlowButton>
              )}
            </form>
          )}

          {toolId === "assignment-helper" && (
            <form className="space-y-4" onSubmit={onSubmitAssignment}>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Assignment prompt
                </label>
                <textarea
                  value={assignTask}
                  onChange={(e) => setAssignTask(e.target.value)}
                  rows={10}
                  placeholder="Paste the essay/assignment instructions..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Output style
                </label>
                <input
                  value={assignStyle}
                  onChange={(e) => setAssignStyle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
                />
              </div>
              <GlowButton type="submit" disabled={loading} className="w-full">
                Build ethical study scaffold
              </GlowButton>
            </form>
          )}

          {toolId === "pdf-summarizer" && (
            <form className="space-y-4" onSubmit={onSubmitPdf}>
              <div>
                <label className="text-xs font-medium text-white/60">PDF file</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                  className="mt-2 block w-full text-sm text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#B22222]/80 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#B22222]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Focus (optional)
                </label>
                <input
                  value={pdfGoals}
                  onChange={(e) => setPdfGoals(e.target.value)}
                  placeholder="e.g. prioritize definitions and formulas"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <GlowButton type="submit" disabled={loading} className="w-full">
                Summarize PDF
              </GlowButton>
            </form>
          )}

          {toolId === "image-explainer" && (
            <form className="space-y-4" onSubmit={onSubmitImage}>
              <div>
                <label className="text-xs font-medium text-white/60">Image file</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="mt-2 block w-full text-sm text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#B22222]/80 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#B22222]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-white/60">
                  Question (optional)
                </label>
                <textarea
                  value={imageQuestion}
                  onChange={(e) => setImageQuestion(e.target.value)}
                  rows={3}
                  placeholder="What should the assistant focus on?"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#B22222]/50"
                />
              </div>
              <GlowButton type="submit" disabled={loading} className="w-full">
                Explain image
              </GlowButton>
            </form>
          )}
        </GlassPanel>

        <GlassPanel className="flex min-h-[520px] flex-col p-0 lg:col-span-3">
          <div className="border-b border-white/10 px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">
              Session
            </p>
            <p className="mt-1 text-sm text-white/70">
              {userPreview} — responses stream here as Markdown.
            </p>
          </div>
          <div
            ref={scrollRef}
            className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5"
          >
            {messages.length === 0 && !loading && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-white/50"
              >
                Your conversation with Campus Copilot will appear here. Submit the
                form on the left to begin.
              </motion.p>
            )}
            {messages.map((m, i) => (
              <MessageBubble key={i} role={m.role} content={m.content} />
            ))}
            {toolId === "code-explainer" && latestCodeExplanation && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[#B22222]/35 bg-[#B22222]/10 p-3"
              >
                <p className="text-xs uppercase tracking-[0.18em] text-white/55">
                  Continue with this output
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <GlowButton
                    type="button"
                    className="flex-1 min-w-[180px]"
                    disabled={handoffLoading !== null}
                    onClick={startVivaFromCode}
                  >
                    {handoffLoading === "viva" ? "Opening Viva..." : "Generate Viva"}
                  </GlowButton>
                  <GlowButton
                    type="button"
                    variant="outline"
                    className="flex-1 min-w-[180px]"
                    disabled={handoffLoading !== null}
                    onClick={startMcqFromCode}
                  >
                    {handoffLoading === "mcq" ? "Opening MCQ..." : "Try MCQ Test"}
                  </GlowButton>
                </div>
              </motion.div>
            )}
            {toolId === "mcq-generator" && quiz && !quiz.completed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="mb-3 flex items-center justify-between text-xs text-white/60">
                  <span>
                    Question {quiz.currentIndex + 1} / {quiz.questions.length}
                  </span>
                  <span>
                    Score {quiz.score}/{quiz.questions.length}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-black/40">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#B22222] to-[#ff7777]"
                    animate={{
                      width: `${((quiz.currentIndex + 1) / quiz.questions.length) * 100}%`,
                    }}
                  />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">
                  {quiz.questions[quiz.currentIndex].question}
                </h3>
                <div className="mt-4 space-y-2">
                  {quiz.questions[quiz.currentIndex].options.map((option, idx) => {
                    const answer = quiz.answers[quiz.currentIndex];
                    const selected = answer?.selectedIndex === idx;
                    const correct = quiz.questions[quiz.currentIndex].answerIndex === idx;
                    const showResult = Boolean(answer);
                    return (
                      <button
                        key={`${quiz.currentIndex}-${idx}`}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        disabled={showResult}
                        className={cn(
                          "w-full rounded-xl border px-3 py-2 text-left text-sm transition",
                          "hover:border-[#B22222]/50 hover:bg-[#B22222]/10",
                          selected && "border-[#B22222]/70 bg-[#B22222]/20 text-white",
                          showResult && correct && "border-emerald-400/60 bg-emerald-500/15",
                          showResult && selected && !correct && "border-red-400/70 bg-red-500/15"
                        )}
                      >
                        <span className="mr-2 text-white/60">{String.fromCharCode(65 + idx)}.</span>
                        {option}
                      </button>
                    );
                  })}
                </div>
                {quizFeedback && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={cn(
                      "mt-4 rounded-xl border px-3 py-3 text-sm",
                      quizFeedback.isCorrect
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                        : "border-red-400/40 bg-red-500/10 text-red-100"
                    )}
                  >
                    <p className="font-medium">
                      {quizFeedback.isCorrect ? "Correct answer." : "Not quite right."}
                    </p>
                    <p className="mt-1">{quizFeedback.explanation}</p>
                    <GlowButton
                      type="button"
                      className="mt-3"
                      onClick={goNextQuestion}
                    >
                      {quiz.currentIndex === quiz.questions.length - 1
                        ? "Finish quiz"
                        : "Next question"}
                    </GlowButton>
                  </motion.div>
                )}
              </motion.div>
            )}
            {toolId === "mcq-generator" && quiz?.completed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[#B22222]/40 bg-[#B22222]/12 p-4"
              >
                <p className="text-xs uppercase tracking-[0.18em] text-white/60">
                  Quiz completed
                </p>
                <p className="mt-2 text-lg font-semibold text-white">
                  Score: {quiz.score}/{quiz.questions.length} (
                  {((quiz.score / quiz.questions.length) * 100).toFixed(1)}%)
                </p>
                <p className="mt-2 text-sm text-white/80">
                  {quiz.score / quiz.questions.length >= 0.8
                    ? "Excellent performance. You are consistently strong on this topic."
                    : quiz.score / quiz.questions.length >= 0.5
                      ? "Good progress. Review weaker concepts and retake for mastery."
                      : "Foundational gaps detected. Revisit notes and practice again."}
                </p>
                <GlowButton
                  type="button"
                  className="mt-4"
                  onClick={() => {
                    clearQuizState();
                    setQuiz(null);
                    setQuizFeedback(null);
                  }}
                >
                  Start a new quiz
                </GlowButton>
              </motion.div>
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-2">
                  <TypingDots />
                </div>
              </div>
            )}
          </div>
          {error && (
            <div className="border-t border-red-500/20 bg-red-500/10 px-5 py-3 text-sm text-red-200">
              {error}
            </div>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}
