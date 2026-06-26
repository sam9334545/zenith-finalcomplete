"use client";

import { motion } from "framer-motion";
import { Satellite, Stars, Globe2, Radio } from "lucide-react";

const stats = [
  { value: "5000+", label: "Active Satellites", icon: Satellite, color: "text-blue-400" },
  { value: "88+", label: "Constellations", icon: Stars, color: "text-purple-400" },
  { value: "8", label: "Major Planets", icon: Globe2, color: "text-blue-500" },
  { value: "24/7", label: "Real-Time Tracking", icon: Radio, color: "text-emerald-400" },
];

export function StatisticsBand() {
  return (
    <section className="relative bg-[#020617] py-16 overflow-hidden border-t border-white/[0.04]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl border border-white/[0.08] bg-slate-950/40 backdrop-blur-xl px-8 py-10 shadow-[0_0_30px_rgba(59,130,246,0.05)]"
        >
          {/* Subtle inside glow */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5 pointer-events-none" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 lg:divide-x lg:divide-y-0 divide-white/[0.06]">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex flex-col items-center text-center lg:pl-6 lg:first:pl-0"
              >
                <stat.icon className={`h-5 w-5 ${stat.color} mb-3`} strokeWidth={2} />
                <p className="font-display text-2xl lg:text-3xl font-extrabold text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/40">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
