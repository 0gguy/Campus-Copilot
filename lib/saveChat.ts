import { createClient } from "@/lib/supabase/server";

export type ChatMessage = { role: "user" | "assistant"; content: string };

type SaveHistoryOptions = {
  userInput?: string;
  aiResponse?: string;
  metadata?: Record<string, unknown>;
};

export async function saveChatHistory(
  userId: string,
  feature: string,
  messages: ChatMessage[],
  options?: SaveHistoryOptions
) {
  const supabase = await createClient();
  const firstUser = messages.find((m) => m.role === "user");
  const firstAssistant = messages.find((m) => m.role === "assistant");
  const title = (firstUser?.content ?? feature).slice(0, 160);

  const { error } = await supabase.from("chat_history").insert({
    user_id: userId,
    feature,
    title,
    messages,
    user_input: options?.userInput ?? firstUser?.content ?? "",
    ai_response: options?.aiResponse ?? firstAssistant?.content ?? "",
    metadata: options?.metadata ?? {},
  });

  if (error) {
    console.error("saveChatHistory", error.message);
  }
}
