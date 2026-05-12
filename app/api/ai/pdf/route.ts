import { createClient } from "@/lib/supabase/server";
import { pdfSummarizerPrompt } from "@/lib/prompts";
import { saveChatHistory } from "@/lib/saveChat";
import { generateFromPdfBase64 } from "@/services/gemini";
import { NextResponse } from "next/server";

const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get("file");
    const goals = form.get("goals");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "PDF file is required." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "PDF too large. Try under 8 MB or split the document." },
        { status: 400 }
      );
    }

    if (!file.type.includes("pdf")) {
      return NextResponse.json(
        { error: "Please upload a PDF file." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const goalsText =
      typeof goals === "string" && goals.trim() ? goals.trim() : undefined;

    const prompt = pdfSummarizerPrompt(goalsText);
    const reply = await generateFromPdfBase64(base64, prompt);

    const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;
    const { error: upErr } = await supabase.storage
      .from("uploads")
      .upload(path, buffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (!upErr) {
      await supabase.from("uploaded_files").insert({
        user_id: user.id,
        file_name: file.name,
        mime_type: file.type,
        storage_path: path,
        feature: "pdf-summarizer",
        bytes: file.size,
      });
    }

    const messages = [
      {
        role: "user" as const,
        content: `PDF: ${file.name}${goalsText ? ` | Focus: ${goalsText}` : ""}`,
      },
      { role: "assistant" as const, content: reply },
    ];
    await saveChatHistory(user.id, "pdf-summarizer", messages, {
      userInput: `PDF: ${file.name}${goalsText ? ` | Focus: ${goalsText}` : ""}`,
      aiResponse: reply,
      metadata: {
        fileName: file.name,
        bytes: file.size,
        goals: goalsText ?? null,
      },
    });

    return NextResponse.json({ reply });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
