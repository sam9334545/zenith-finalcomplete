"use client";

import React, { useState, useEffect } from "react";
import { METEOR_SHOWERS } from "@/lib/data/meteor-showers";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { Sparkles, Calendar, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function MeteorPanel() {
  const [showShootingStar, setShowShootingStar] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowShootingStar(true);
      setTimeout(() => setShowShootingStar(false), 1200);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4 pb-4 relative overflow-hidden">
      {/* Shooting Star Animation Overlay */}
      <div className="absolute top-0 right-0 left-0 h-28 pointer-events-none overflow-hidden">
        <AnimatePresence>
          {showShootingStar && (
            <motion.div
              initial={{ x: "0%", y: "0%", opacity: 1 }}
              animate={{ x: "100%", y: "100%", opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.0, ease: "easeOut" }}
              className="absolute w-1.5 h-1.5 bg-white rounded-full"
              style={{
                top: "10%",
                left: "20%",
                boxShadow: "0 0 10px 2px white, -40px -40px 20px rgba(255, 255, 255, 0.4)",
              }}
            />
          )}
        </AnimatePresence>
      </div>

      <CosmicCard glowColor="rgba(251, 146, 60, 0.15)">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-orange-400" />
          <h3 className="text-sm font-bold text-stardust-100 uppercase tracking-widest">
            Meteor Activity Center
          </h3>
        </div>
        <p className="text-xs text-stardust-400">
          Tracking the solar system&apos;s dust lanes crossing Earth&apos;s orbital path.
        </p>
      </CosmicCard>

      <div className="space-y-3">
        {METEOR_SHOWERS.map((shower) => {
          const isHighZhr = shower.zhr >= 100;
          return (
            <CosmicCard
              key={shower.name}
              glowColor={isHighZhr ? "rgba(251, 146, 60, 0.12)" : "rgba(255, 255, 255, 0.05)"}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-sm font-bold text-stardust-200 flex items-center gap-1.5">
                    {shower.name}
                    {isHighZhr && (
                      <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase rounded bg-orange-500/10 border border-orange-500/30 text-orange-400">
                        Major Peak
                      </span>
                    )}
                  </h4>
                  <p className="text-[10px] text-stardust-500 font-mono mt-0.5">
                    Active: {shower.activityPeriod}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold font-mono text-orange-400">
                    {shower.zhr} / hr
                  </span>
                  <p className="text-[8px] text-stardust-600 font-mono">Max Rate (ZHR)</p>
                </div>
              </div>

              <p className="text-xs text-stardust-400 leading-relaxed mb-3">
                {shower.description}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-white/5 text-[9px] font-mono text-stardust-500">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-orange-300" />
                  <span>Peak: {shower.peakDate}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="h-3 w-3 text-orange-300" />
                  <span>Velocity: {shower.speedKmS} km/s</span>
                </div>
              </div>
              <div className="text-[9px] font-mono text-stardust-600 mt-2">
                Parent Body: {shower.parentBody}
              </div>
            </CosmicCard>
          );
        })}
      </div>
    </div>
  );
}
