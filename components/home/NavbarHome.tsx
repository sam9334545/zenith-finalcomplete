"use client";

import { motion } from "framer-motion";
import { Rocket } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";

const isClerkEnabled = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export function NavbarHome() {
  const menuItems = [
    { name: "HOME", href: "/", active: true },
    { name: "EXPLORER", href: "/explore" },
    { name: "SOLAR SYSTEM", href: "#solar-system" },
    { name: "MISSIONS", href: "#missions" },
    { name: "EVENTS", href: "#events" },
    { name: "ZENITH SCORE", href: "#score" },
    { name: "ABOUT", href: "#about" },
  ];

  return (
    <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 md:px-12 bg-transparent">
      {/* Left Column: Logo */}
      <div className="flex items-center gap-2">
        <div className="relative flex items-center justify-center h-8 w-8">
          <svg
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-blue-400"
          >
            <circle
              cx="14"
              cy="14"
              r="12"
              stroke="rgba(59, 130, 246, 0.4)"
              strokeWidth="1.5"
              strokeDasharray="4 2"
            />
            <circle
              cx="14"
              cy="14"
              r="8"
              stroke="rgba(139, 92, 246, 0.6)"
              strokeWidth="1.5"
            />
            <circle cx="14" cy="14" r="4" fill="#3B82F6" className="animate-pulse" />
            <circle cx="14" cy="2" r="1.5" fill="#8B5CF6" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-[0.15em] text-white leading-none font-display">
            ZENITH
          </span>
          <span className="text-[7px] tracking-[0.3em] text-white/50 uppercase leading-none mt-0.5">
            THE CELESTIAL EYE
          </span>
        </div>
      </div>

      {/* Center Column: Navigation Menu */}
      <nav className="hidden lg:flex items-center gap-8">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="relative text-[11px] font-semibold tracking-widest text-white/60 hover:text-white transition-colors duration-200"
          >
            {item.name}
            {item.active && (
              <motion.span
                layoutId="navActiveLine"
                className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-blue-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
          </Link>
        ))}
      </nav>

      {/* Right Column: CTA Button & Clerk Auth */}
      <div className="flex items-center gap-4">
        {isClerkEnabled && (
          <>
            <SignedIn>
              <UserButton 
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: "h-8 w-8 rounded-full border border-blue-500/40 shadow-[0_0_10px_rgba(59,130,246,0.2)] hover:border-blue-400 transition-colors",
                  }
                }}
              />
            </SignedIn>
            <SignedOut>
              <Link
                href="/sign-in"
                className="text-[11px] font-semibold tracking-widest text-white/70 hover:text-white transition-colors uppercase mr-2"
              >
                Sign In
              </Link>
            </SignedOut>
          </>
        )}

        <Link
          href="/explore"
          className="relative inline-flex items-center gap-2 px-5 py-2 rounded-full border border-blue-500/40 bg-blue-950/20 backdrop-blur-md text-[11px] font-semibold tracking-wider text-blue-400 hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-all duration-300 shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]"
        >
          LAUNCH EXPLORER
          <Rocket className="h-3 w-3 animate-pulse" />
        </Link>
      </div>
    </header>
  );
}
