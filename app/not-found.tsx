"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-void-950 text-slate-100 text-center px-6">
      <h2 className="text-2xl font-bold tracking-wider mb-2">404 - Orbit Lost</h2>
      <p className="text-sm text-slate-500 mb-6 max-w-sm">
        The coordinates you requested do not match any charted stellar objects or mission logs.
      </p>
      <Link
        href="/explore"
        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors"
      >
        Return to Explorer
      </Link>
    </div>
  );
}
