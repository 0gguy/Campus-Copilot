export type ToolId =
  | "code-explainer"
  | "viva-generator"
  | "pdf-summarizer"
  | "mcq-generator"
  | "assignment-helper"
  | "image-explainer";

export const TOOL_META: Record<
  ToolId,
  { title: string; description: string; icon: string }
> = {
  "code-explainer": {
    title: "Code Explainer",
    description: "Line-by-line explanations, beginner view, and complexity notes.",
    icon: "◇",
  },
  "viva-generator": {
    title: "Viva Generator",
    description: "Oral exam questions across easy, medium, and hard levels.",
    icon: "◎",
  },
  "pdf-summarizer": {
    title: "PDF Summarizer",
    description: "Summaries, structured notes, glossaries, and practice MCQs from PDFs.",
    icon: "▢",
  },
  "mcq-generator": {
    title: "MCQ Generator",
    description: "Topic-based multiple choice with answers and explanations.",
    icon: "◆",
  },
  "assignment-helper": {
    title: "Assignment Helper",
    description: "Ethical outlines, research angles, and paragraph plans.",
    icon: "✦",
  },
  "image-explainer": {
    title: "Image / Screenshot",
    description: "Vision-powered breakdowns of slides, UI, and handwritten notes.",
    icon: "◉",
  },
};

export function isToolId(value: string): value is ToolId {
  return value in TOOL_META;
}
