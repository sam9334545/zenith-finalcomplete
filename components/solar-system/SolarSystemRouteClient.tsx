"use client";

import Link from "next/link";
import { useRef } from "react";

export function SolarSystemRouteClient() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleReset = () => {
    const iframe = iframeRef.current;
    if (iframe?.contentWindow) {
      iframe.contentWindow.location.reload();
    }
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#020617]/95 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-400/40 bg-blue-500/10 text-sm font-semibold text-blue-300">
            Z
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/40">
              ZENITH
            </p>
            <p className="text-sm font-medium text-white">
              Solar System Explorer
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            Home
          </Link>
          <Link
            href="/explore"
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            Back to Zenith
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-blue-400/40 bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-200 transition hover:bg-blue-500/25"
          >
            Reset Camera
          </button>
        </div>
      </div>

      <div className="h-[calc(100dvh-73px)] w-full bg-[#020617]">
        <iframe
          ref={iframeRef}
          src="/solar-system-app/index.html"
          title="Solar System Explorer"
          className="h-full w-full border-0"
          loading="eager"
          allow="fullscreen"
        />
      </div>
    </main>
  );
}
