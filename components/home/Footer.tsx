"use client";

import { Send } from "lucide-react";

export function Footer() {
  const platformLinks = [
    { name: "Explorer", href: "/explore" },
    { name: "Solar System", href: "#solar-system" },
    { name: "ISS Tracker", href: "/explore?tab=iss" },
    { name: "Zenith Score", href: "/explore?tab=score" },
  ];

  const resourcesLinks = [
    { name: "Documentation", href: "#" },
    { name: "API", href: "#" },
    { name: "Blog", href: "#" },
    { name: "Guides", href: "#" },
  ];

  const communityLinks = [
    { name: "GitHub", href: "#" },
    { name: "Discord", href: "#" },
    { name: "Twitter", href: "#" },
    { name: "Contact Us", href: "#" },
  ];

  return (
    <footer id="about" className="relative bg-[#020617] border-t border-white/[0.05] text-white/50 py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Brand Column (4/12 width) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex items-center justify-center h-8 w-8">
                <svg viewBox="0 0 28 28" fill="none" className="h-8 w-8 text-blue-400">
                  <circle cx="14" cy="14" r="12" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" strokeDasharray="4 2" />
                  <circle cx="14" cy="14" r="8" stroke="rgba(139, 92, 246, 0.4)" strokeWidth="1" />
                  <circle cx="14" cy="14" r="4" fill="#3B82F6" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-md font-bold tracking-[0.15em] text-white leading-none font-display">
                  ZENITH
                </span>
                <span className="text-[7px] tracking-[0.3em] text-white/40 uppercase leading-none mt-0.5">
                  THE CELESTIAL EYE
                </span>
              </div>
            </div>
            
            <p className="text-xs leading-relaxed text-white/35 max-w-sm">
              Real-time astronomical intelligence platform for explorers and dreamers. Built with data. Driven by curiosity.
            </p>
          </div>

          {/* Links Columns (Platform, Resources, Community - 5/12 width total) */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-6">
            
            {/* Platform Column */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-white mb-4">
                Platform
              </h4>
              <ul className="space-y-2 text-xs">
                {platformLinks.map((link) => (
                  <li key={link.name}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-white mb-4">
                Resources
              </h4>
              <ul className="space-y-2 text-xs">
                {resourcesLinks.map((link) => (
                  <li key={link.name}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community Column */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-white mb-4">
                Community
              </h4>
              <ul className="space-y-2 text-xs">
                {communityLinks.map((link) => (
                  <li key={link.name}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Stay Updated / Newsletter (3/12 width) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-white">
              STAY UPDATED
            </h4>
            <p className="text-xs text-white/35">
              Get the latest astronomical events and platform updates.
            </p>
            <div className="relative flex items-center">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-lg border border-white/[0.08] bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 transition-colors pr-10"
              />
              <button
                className="absolute right-1.5 p-1.5 rounded-md bg-blue-600/10 hover:bg-blue-600 border border-blue-500/30 hover:border-blue-500 text-blue-400 hover:text-white transition-all"
                aria-label="Submit email"
              >
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>

        </div>

        {/* Footer Bottom copyright info */}
        <div className="mt-16 pt-8 border-t border-white/[0.05] text-center text-[10px] text-white/20">
          <p>© 2025 Zenith — The Celestial Eye. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
