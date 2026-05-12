import { createClient } from "@/lib/supabase/server";
import { imageExplainerPrompt } from "@/lib/prompts";
import { saveChatHistory } from "@/lib/saveChat";
import { generateFromImageBase64 } from "@/services/gemini";
import { NextResponse } from "next/server";

const MAX_BYTES = 6 * 1024 * 1024;

const ALLOWED = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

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
    const question = form.get("question");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image too large. Try under 6 MB." },
        { status: 400 }
      );
    }

    if (!ALLOWED.has(file.type)) {
      return NextResponse.json(
        { error: "Use PNG, JPG, WEBP, or GIF." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const q =
      typeof question === "string" && question.trim()
        ? question.trim()
        : undefined;

    const prompt = imageExplainerPrompt(q);
    const reply = await generateFromImageBase64(file.type, base64, prompt);

    const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;
    const { error: upErr } = await supabase.storage
      .from("uploads")
      .upload(path, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (!upErr) {
      await supabase.from("uploaded_files").insert({
        user_id: user.id,
        file_name: file.name,
        mime_type: file.type,
        storage_path: path,
        feature: "image-explainer",
        bytes: file.size,
      });
    }

    const messages = [
      {
        role: "user" as const,
        content: `Image: ${file.name}${q ? ` | Q: ${q}` : ""}`,
      },
      { role: "assistant" as const, content: reply },
    ];
    await saveChatHistory(user.id, "image-explainer", messages, {
      userInput: `Image: ${file.name}${q ? ` | Q: ${q}` : ""}`,
      aiResponse: reply,
      metadata: {
        fileName: file.name,
        mimeType: file.type,
        bytes: file.size,
      },
    });

    return NextResponse.json({ reply });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
