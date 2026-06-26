/**
 * components/common/GlobeLoadingFallback.tsx
 *
 * Server-renderable Suspense fallback shown before the client bundle hydrates.
 * Must NOT use any client-only APIs (no useState, useEffect, no Cesium).
 */

export function GlobeLoadingFallback() {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center bg-void-950"
      aria-label="Loading Zenith"
    >
      {/* Static star dots via inline SVG — no JS required */}
      <svg
        className="absolute inset-0 w-full h-full opacity-30"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        {[
          [10, 15], [25, 40], [50, 20], [70, 60],
          [85, 30], [40, 80], [90, 75], [15, 65],
          [60, 45], [35, 55], [78, 12], [5, 90],
          [55, 70], [30, 25], [95, 50],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={`${cx}%`}
            cy={`${cy}%`}
            r={i % 3 === 0 ? "1.5" : "1"}
            fill="white"
            opacity={0.3 + (i % 4) * 0.1}
          />
        ))}
      </svg>

      {/* Wordmark */}
      <div className="relative flex flex-col items-center gap-3">
        <svg viewBox="0 0 40 40" className="h-10 w-10" fill="none">
          <circle cx="20" cy="20" r="18" stroke="rgba(109,40,217,0.4)" strokeWidth="1.5" strokeDasharray="8 4" />
          <circle cx="20" cy="20" r="11" stroke="rgba(56,189,248,0.5)" strokeWidth="1" />
          <circle cx="20" cy="20" r="5"  fill="#6d28d9" />
          <circle cx="20" cy="2"  r="2"  fill="#38bdf8" />
        </svg>

        <h1
          className="text-xl font-display font-bold tracking-[0.2em] uppercase
                     text-stardust-200"
        >
          ZENITH
        </h1>
        <div className="h-0.5 w-16 bg-gradient-to-r from-transparent via-nebula-600 to-transparent rounded-full" />
        <p className="text-[11px] font-mono text-stardust-600 tracking-widest">
          INITIALISING…
        </p>
      </div>
    </div>
  );
}
