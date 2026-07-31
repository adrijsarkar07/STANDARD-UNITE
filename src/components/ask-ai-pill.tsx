"use client";

import Link from "next/link";
import Logo from "@/components/brand/logo";

interface Props {
  hasSuggestion?: boolean;
  suggestionText?: string;
}

export default function AskAiPill({ hasSuggestion = true, suggestionText = "Standard Unite has 2 look ideas for you!" }: Props) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 pointer-events-auto">
      {hasSuggestion && (
        <div className="hidden sm:flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full border border-primary/30 shadow-[0_4px_16px_rgba(40,116,240,0.18)] text-xs text-text animate-bounce">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="font-medium text-primary-dark">{suggestionText}</span>
        </div>
      )}

      <Link
        href="/assistant"
        className="group relative inline-flex items-center gap-2.5 bg-primary hover:bg-primary-dark text-white px-5 py-3 rounded-pill shadow-[0_6px_20px_rgba(40,116,240,0.35)] transition transform hover:-translate-y-0.5 active:translate-y-0"
        aria-label="Ask Standard Unite AI Assistant"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
        <Logo variant="icon" width={22} height={22} className="rounded-full bg-white/20 p-0.5" />
        <span className="font-semibold text-sm tracking-wide">Ask Standard Unite</span>
      </Link>
    </div>
  );
}
