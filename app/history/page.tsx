import { HistoryClient } from "@/components/history/HistoryClient";
import { AppNav } from "@/components/layout/AppNav";
import { createClient } from "@/lib/supabase/server";
import type { ToolId } from "@/lib/tools";
import { redirect } from "next/navigation";

type HistoryRow = {
  id: string;
  feature: ToolId;
  title: string | null;
  user_input: string | null;
  ai_response: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/history");
  }

  const { data } = await supabase
    .from("chat_history")
    .select("id, feature, title, user_input, ai_response, metadata, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="flex min-h-full flex-col">
      <AppNav email={user.email} />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/45">
            History
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Module interaction history
          </h1>
          <p className="mt-3 text-sm text-white/65">
            Review previous AI interactions by module, expand entries, and revisit
            your study outputs.
          </p>
        </div>
        <HistoryClient rows={(data ?? []) as HistoryRow[]} />
      </main>
    </div>
  );
}

