import { FeatureGrid } from "@/components/dashboard/FeatureGrid";
import { AppNav } from "@/components/layout/AppNav";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-full flex-col">
      <AppNav email={user.email} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/45">
            Dashboard
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Choose a copilot module
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            Each card opens a dedicated workspace. Your requests go to secure Next.js
            API routes, then to Gemini. Results can be logged to Supabase when tables
            are configured.
          </p>
        </div>
        <div className="mt-10">
          <FeatureGrid />
        </div>
      </main>
    </div>
  );
}
