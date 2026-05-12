import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <Link href="/" className="text-sm text-white/60 hover:text-white">
          Back to home
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center px-4 pb-20 pt-4">
        <Suspense
          fallback={
            <p className="text-sm text-white/55" aria-live="polite">
              Loading sign-in…
            </p>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
