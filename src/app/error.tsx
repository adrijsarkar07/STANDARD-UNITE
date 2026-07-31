"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // PII-safe error reporting
    console.error("Unite Mart error:", error.digest ?? (error.message || "unknown error"));
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-background px-6 py-16 text-center">
      <section className="toke-card max-w-md p-10">
        <span className="text-5xl" aria-hidden="true">😕</span>
        <h1 className="mt-4 text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-text-secondary">
          We could not load this page. Please try again.
        </p>
        <button
          onClick={reset}
          className="mt-6 rounded-pill bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
