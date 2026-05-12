import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/45">
        404
      </p>
      <h1 className="mt-3 text-2xl font-semibold text-white">Unknown workspace</h1>
      <p className="mt-2 text-sm text-white/60">
        That tool does not exist. Return to your dashboard and pick a module from the
        grid.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 text-sm text-[#ffb4b4] underline-offset-4 hover:underline"
      >
        Go to dashboard
      </Link>
    </div>
  );
}
