"use client";

import type { ToolId } from "@/lib/tools";

const QUIZ_KEY = "cc-mcq-quiz-state-v1";

export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  topicTag: string;
};

export type QuizAnswerState = {
  selectedIndex: number;
  isCorrect: boolean;
};

export type QuizState = {
  sourceTool: ToolId | "manual";
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  answers: Record<number, QuizAnswerState>;
  completed: boolean;
  createdAt: string;
};

export function saveQuizState(state: QuizState) {
  localStorage.setItem(QUIZ_KEY, JSON.stringify(state));
}

export function loadQuizState(): QuizState | null {
  const raw = localStorage.getItem(QUIZ_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as QuizState;
  } catch {
    return null;
  }
}

export function clearQuizState() {
  localStorage.removeItem(QUIZ_KEY);
}

