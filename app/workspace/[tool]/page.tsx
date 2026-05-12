import { AppNav } from "@/components/layout/AppNav";
import { WorkspaceClient } from "@/components/workspace/WorkspaceClient";
import { createClient } from "@/lib/supabase/server";
import { isToolId } from "@/lib/tools";
import { notFound, redirect } from "next/navigation";

type Props = {
  params: Promise<{ tool: string }>;
};

export default async function WorkspacePage({ params }: Props) {
  const { tool } = await params;
  if (!isToolId(tool)) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=/workspace/${tool}`);
  }

  return (
    <div className="flex min-h-full flex-col">
      <AppNav email={user.email} />
      <WorkspaceClient toolId={tool} />
    </div>
  );
}
