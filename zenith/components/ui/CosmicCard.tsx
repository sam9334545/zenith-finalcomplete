"use client";

import React from "react";
import { motion } from "framer-motion";

interface CosmicCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string; // e.g. "rgba(59,130,246,0.3)"
  onClick?: () => void;
  hoverGlow?: boolean;
}

export function CosmicCard({
  children,
  className = "",
  glowColor = "rgba(59, 130, 246, 0.15)",
  onClick,
  hoverGlow = true,
}: CosmicCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={
        hoverGlow
          ? {
              boxShadow: `0 0 24px ${glowColor}`,
              borderColor: "rgba(255, 255, 255, 0.15)",
              y: -2,
            }
          : undefined
      }
      onClick={onClick}
      className={`rounded-2xl p-4 transition-all duration-300 border border-white/5 bg-void-900/60 backdrop-blur-md ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
      style={{
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.03), 0 4px 20px rgba(0, 0, 0, 0.5)",
      }}
    >
      {children}
    </motion.div>
  );
}
