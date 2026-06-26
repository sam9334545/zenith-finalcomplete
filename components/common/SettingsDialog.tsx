"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Settings, ShieldCheck, Compass, Info, Sliders } from "lucide-react";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [units, setUnits] = React.useState<"metric" | "imperial">("metric");
  const [minScore, setMinScore] = React.useState(60);
  const [autoRotate, setAutoRotate] = React.useState(false);

  React.useEffect(() => {
    // Load from DB first, fall back to localStorage
    fetch("/api/db/preferences")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          const { units: dbUnits, minScore: dbMinScore, autoRotate: dbAutoRotate } = res.data;
          setUnits(dbUnits);
          setMinScore(dbMinScore);
          setAutoRotate(dbAutoRotate);
          
          localStorage.setItem("zenith:settings:units", dbUnits);
          localStorage.setItem("zenith:settings:min-score", dbMinScore.toString());
          localStorage.setItem("zenith:settings:auto-rotate", dbAutoRotate ? "true" : "false");
        } else {
          const savedUnits = localStorage.getItem("zenith:settings:units");
          const savedMinScore = localStorage.getItem("zenith:settings:min-score");
          const savedAutoRotate = localStorage.getItem("zenith:settings:auto-rotate");

          if (savedUnits === "imperial") setUnits("imperial");
          if (savedMinScore) setMinScore(parseInt(savedMinScore, 10));
          if (savedAutoRotate === "true") setAutoRotate(true);
        }
      })
      .catch(() => {
        const savedUnits = localStorage.getItem("zenith:settings:units");
        const savedMinScore = localStorage.getItem("zenith:settings:min-score");
        const savedAutoRotate = localStorage.getItem("zenith:settings:auto-rotate");

        if (savedUnits === "imperial") setUnits("imperial");
        if (savedMinScore) setMinScore(parseInt(savedMinScore, 10));
        if (savedAutoRotate === "true") setAutoRotate(true);
      });
  }, [open]);

  const handleSave = () => {
    // Save to DB in background
    fetch("/api/db/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ units, minScore, autoRotate }),
    }).catch((err) => console.warn("Failed to save settings to database:", err));

    localStorage.setItem("zenith:settings:units", units);
    localStorage.setItem("zenith:settings:min-score", minScore.toString());
    localStorage.setItem("zenith:settings:auto-rotate", autoRotate ? "true" : "false");
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/10 bg-void-950 p-6 shadow-2xl shadow-black/60"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-nebula-500/10 text-nebula-400">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-lg font-semibold text-stardust-100">
                  Settings
                </Dialog.Title>
                <Dialog.Description className="text-xs text-stardust-400 mt-0.5">
                  Configure your Zenith workspace preferences
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="rounded-full p-2 text-stardust-400 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="mt-6 space-y-6">
            {/* Preferences */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-stardust-500 flex items-center gap-1.5">
                <Sliders className="h-3 w-3" /> System Preferences
              </h3>

              <div className="space-y-3.5">
                {/* Units */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-stardust-200">Measurement Units</p>
                    <p className="text-xs text-stardust-500">Choose metric or imperial display units</p>
                  </div>
                  <div className="flex p-0.5 rounded-xl bg-white/5 border border-white/10">
                    <button
                      onClick={() => setUnits("metric")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                        units === "metric"
                          ? "bg-nebula-500/20 text-nebula-300 border border-nebula-500/30"
                          : "text-stardust-500 hover:text-stardust-300"
                      }`}
                    >
                      Metric
                    </button>
                    <button
                      onClick={() => setUnits("imperial")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                        units === "imperial"
                          ? "bg-nebula-500/20 text-nebula-300 border border-nebula-500/30"
                          : "text-stardust-500 hover:text-stardust-300"
                      }`}
                    >
                      Imperial
                    </button>
                  </div>
                </div>

                {/* Score Alert Threshold */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-stardust-200">Stargazing Score Threshold</p>
                    <p className="text-xs text-stardust-500">Minimum score for ideal stargazing alerts</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="20"
                      max="90"
                      value={minScore}
                      onChange={(e) => setMinScore(parseInt(e.target.value, 10))}
                      className="w-24 accent-nebula-500"
                    />
                    <span className="text-xs font-mono font-bold text-nebula-300 bg-nebula-500/10 border border-nebula-500/20 px-2 py-0.5 rounded-lg w-8 text-center">
                      {minScore}
                    </span>
                  </div>
                </div>

                {/* Camera Rotation */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-stardust-200">Globe Auto-Rotation</p>
                    <p className="text-xs text-stardust-500">Enable slow rotation of earth when idle</p>
                  </div>
                  <button
                    onClick={() => setAutoRotate(!autoRotate)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      autoRotate ? "bg-aurora-500" : "bg-white/10 border border-white/10"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        autoRotate ? "translate-x-4.5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Score Weight Details */}
            <div className="rounded-2xl border border-white/8 bg-white/4 p-4 space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-stardust-500 flex items-center gap-1.5">
                <Compass className="h-3 w-3" /> Score Algorithms
              </h3>
              <p className="text-xs text-stardust-400 leading-relaxed">
                Zenith Score incorporates live meteorological parameters: Cloud Cover (45%), Moon Phase (25%), Humidity (15%), and Wind Speed (15%).
              </p>
            </div>

            {/* Version & About */}
            <div className="flex items-center justify-between text-[11px] text-stardust-600 border-t border-white/5 pt-4">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-aurora-500" /> Secure Sandbox Edition
              </span>
              <span className="flex items-center gap-1">
                <Info className="h-3.5 w-3.5" /> v1.0.0 (Hackathon MVP)
              </span>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 border-t border-white/5 pt-4">
              <Dialog.Close className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-stardust-300 hover:text-stardust-100 transition">
                Close
              </Dialog.Close>
              <button
                onClick={handleSave}
                className="rounded-2xl bg-nebula-500 hover:bg-nebula-400 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-nebula-500/20 transition"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
