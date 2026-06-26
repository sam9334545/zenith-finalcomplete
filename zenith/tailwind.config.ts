import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      /* ─── Zenith Design Tokens ─────────────────────── */
      colors: {
        /* Void — deep space blacks/navy */
        void: {
          DEFAULT: "#04050d",
          950:     "#04050d",
          900:     "#080c1a",
          800:     "#0c1228",
          700:     "#111a3a",
          600:     "#182350",
        },
        /* Nebula — purple/indigo mid tones */
        nebula: {
          DEFAULT: "#6d28d9",
          900:     "#2e1065",
          800:     "#3b0764",
          700:     "#4c1d95",
          600:     "#5b21b6",
          500:     "#6d28d9",
          400:     "#7c3aed",
          300:     "#8b5cf6",
          200:     "#a78bfa",
          100:     "#c4b5fd",
          50:      "#ede9fe",
        },
        /* Pulsar — electric blue accent */
        pulsar: {
          DEFAULT: "#38bdf8",
          900:     "#0c4a6e",
          600:     "#0284c7",
          500:     "#0ea5e9",
          400:     "#38bdf8",
          300:     "#7dd3fc",
          100:     "#e0f2fe",
        },
        /* Corona — warm gold for scores/alerts */
        corona: {
          DEFAULT: "#f59e0b",
          600:     "#d97706",
          500:     "#f59e0b",
          400:     "#fbbf24",
          300:     "#fcd34d",
          100:     "#fef3c7",
        },
        /* Aurora — green for good conditions */
        aurora: {
          DEFAULT: "#10b981",
          600:     "#059669",
          500:     "#10b981",
          400:     "#34d399",
          300:     "#6ee7b7",
          100:     "#d1fae5",
        },
        /* Flare — red for alerts/bad conditions */
        flare: {
          DEFAULT: "#ef4444",
          600:     "#dc2626",
          500:     "#ef4444",
          400:     "#f87171",
          300:     "#fca5a5",
          100:     "#fee2e2",
        },
        /* Stardust — muted grays for text hierarchy */
        stardust: {
          900:     "#1e1f2e",
          800:     "#2a2b3d",
          700:     "#363751",
          600:     "#4a4b66",
          500:     "#6b6c8a",
          400:     "#9091af",
          300:     "#b4b5cc",
          200:     "#d1d2e0",
          100:     "#e8e9f0",
          50:      "#f4f4f8",
        },
        /* Mapped to Shadcn CSS variable names */
        background:     "hsl(var(--background))",
        foreground:     "hsl(var(--foreground))",
        card: {
          DEFAULT:      "hsl(var(--card))",
          foreground:   "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT:      "hsl(var(--popover))",
          foreground:   "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT:      "hsl(var(--primary))",
          foreground:   "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT:      "hsl(var(--secondary))",
          foreground:   "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT:      "hsl(var(--muted))",
          foreground:   "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT:      "hsl(var(--accent))",
          foreground:   "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT:      "hsl(var(--destructive))",
          foreground:   "hsl(var(--destructive-foreground))",
        },
        border:         "hsl(var(--border))",
        input:          "hsl(var(--input))",
        ring:           "hsl(var(--ring))",
        chart: {
          "1":          "hsl(var(--chart-1))",
          "2":          "hsl(var(--chart-2))",
          "3":          "hsl(var(--chart-3))",
          "4":          "hsl(var(--chart-4))",
          "5":          "hsl(var(--chart-5))",
        },
      },

      /* ─── Typography ────────────────────────────────── */
      fontFamily: {
        /* Display: space-age geometric sans — used for scores, big numbers */
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        /* Body: clean humanist sans — readable at small sizes */
        sans:    ["var(--font-sans)", "system-ui", "sans-serif"],
        /* Mono: data/coordinates display */
        mono:    ["var(--font-mono)", "monospace"],
      },

      /* ─── Border Radius ─────────────────────────────── */
      borderRadius: {
        lg:  "var(--radius)",
        md:  "calc(var(--radius) - 2px)",
        sm:  "calc(var(--radius) - 4px)",
        xl:  "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },

      /* ─── Spacing extras ────────────────────────────── */
      spacing: {
        "panel":      "380px",
        "panel-sm":   "320px",
        "globe-ctrl": "48px",
      },

      /* ─── Backdrop blur ─────────────────────────────── */
      backdropBlur: {
        xs: "2px",
      },

      /* ─── Box shadows: glow system ──────────────────── */
      boxShadow: {
        "glow-nebula":  "0 0 20px 4px rgba(109, 40, 217, 0.35)",
        "glow-pulsar":  "0 0 20px 4px rgba(56, 189, 248, 0.35)",
        "glow-corona":  "0 0 20px 4px rgba(245, 158, 11, 0.35)",
        "glow-aurora":  "0 0 20px 4px rgba(16, 185, 129, 0.35)",
        "glow-flare":   "0 0 20px 4px rgba(239, 68, 68, 0.35)",
        "panel":        "0 8px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.06)",
        "card":         "0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.04)",
      },

      /* ─── Background image / gradient shortcuts ─────── */
      backgroundImage: {
        "nebula-radial":
          "radial-gradient(ellipse at 50% 0%, rgba(109,40,217,0.15) 0%, transparent 70%)",
        "void-gradient":
          "linear-gradient(180deg, #080c1a 0%, #04050d 100%)",
        "score-gradient":
          "linear-gradient(135deg, rgba(109,40,217,0.2) 0%, rgba(56,189,248,0.1) 100%)",
        "panel-border":
          "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 100%)",
      },

      /* ─── Keyframe animations ───────────────────────── */
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to:   { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to:   { height: "0" },
        },
        "orbit": {
          from: { transform: "rotate(0deg) translateX(var(--orbit-r, 40px)) rotate(0deg)" },
          to:   { transform: "rotate(360deg) translateX(var(--orbit-r, 40px)) rotate(-360deg)" },
        },
        "pulse-ring": {
          "0%":   { transform: "scale(1)", opacity: "0.8" },
          "100%": { transform: "scale(2.5)", opacity: "0" },
        },
        "scan-line": {
          "0%":   { transform: "translateY(-100%)", opacity: "0" },
          "20%":  { opacity: "1" },
          "80%":  { opacity: "1" },
          "100%": { transform: "translateY(100%)", opacity: "0" },
        },
        "star-field": {
          "0%":   { opacity: "0", transform: "scale(0.8)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "data-stream": {
          "0%":   { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "0% 100%" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-down": {
          from: { opacity: "0", transform: "translateY(-12px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "score-reveal": {
          "0%":   { strokeDashoffset: "var(--dash-total, 251)" },
          "100%": { strokeDashoffset: "var(--dash-offset, 0)" },
        },
        "twinkle": {
          "0%, 100%": { opacity: "0.2", transform: "scale(0.8)" },
          "50%":      { opacity: "1",   transform: "scale(1.2)" },
        },
        "shooting-star": {
          "0%":   { transform: "translateX(0) translateY(0) rotate(-45deg)", opacity: "1" },
          "100%": { transform: "translateX(600px) translateY(600px) rotate(-45deg)", opacity: "0" },
        },
        "aurora-drift": {
          "0%":   { transform: "translateX(-5%) scaleY(1)",   opacity: "0.4" },
          "50%":  { transform: "translateX(5%) scaleY(1.1)",  opacity: "0.7" },
          "100%": { transform: "translateX(-5%) scaleY(1)",   opacity: "0.4" },
        },
        "nebula-breathe": {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%":      { opacity: "0.8", transform: "scale(1.05)" },
        },
        "cosmic-pulse": {
          "0%, 100%": { opacity: "0.6" },
          "50%":      { opacity: "1" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(-8px)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to:   { transform: "rotate(360deg)" },
        },
        "counter-spin": {
          from: { transform: "rotate(360deg)" },
          to:   { transform: "rotate(0deg)" },
        },
        "letter-reveal": {
          from: { opacity: "0", transform: "translateY(20px) rotateX(-90deg)" },
          to:   { opacity: "1", transform: "translateY(0) rotateX(0deg)" },
        },
        "shimmer-gold": {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "hero-glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 60px rgba(59,130,246,0.2), 0 0 120px rgba(139,92,246,0.1)" },
          "50%":      { boxShadow: "0 0 80px rgba(59,130,246,0.4), 0 0 160px rgba(139,92,246,0.2)" },
        },
        "radar-spin": {
          from: { transform: "rotate(0deg)" },
          to:   { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "accordion-down":  "accordion-down 0.2s ease-out",
        "accordion-up":    "accordion-up 0.2s ease-out",
        "orbit":           "orbit 8s linear infinite",
        "orbit-slow":      "orbit 20s linear infinite",
        "pulse-ring":      "pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite",
        "scan-line":       "scan-line 2s ease-in-out forwards",
        "star-field":      "star-field 1.2s ease-out forwards",
        "fade-in-up":      "fade-in-up 0.5s ease-out forwards",
        "fade-in-down":    "fade-in-down 0.5s ease-out forwards",
        "score-reveal":    "score-reveal 1.4s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "data-stream":     "data-stream 3s linear infinite",
        "twinkle":         "twinkle 3s ease-in-out infinite",
        "shooting-star":   "shooting-star 1.5s ease-out forwards",
        "aurora-drift":    "aurora-drift 8s ease-in-out infinite",
        "nebula-breathe":  "nebula-breathe 6s ease-in-out infinite",
        "cosmic-pulse":    "cosmic-pulse 4s ease-in-out infinite",
        "float":           "float 4s ease-in-out infinite",
        "spin-slow":       "spin-slow 20s linear infinite",
        "counter-spin":    "counter-spin 15s linear infinite",
        "letter-reveal":   "letter-reveal 0.6s ease-out forwards",
        "shimmer-gold":    "shimmer-gold 3s linear infinite",
        "hero-glow-pulse": "hero-glow-pulse 4s ease-in-out infinite",
        "radar-spin":      "radar-spin 4s linear infinite",
      },

      /* ─── Z-index scale ─────────────────────────────── */
      zIndex: {
        globe:   "0",
        overlay: "10",
        panel:   "20",
        drawer:  "30",
        navbar:  "40",
        tooltip: "50",
        modal:   "60",
        toast:   "70",
      },

      /* ─── Transition timing ─────────────────────────── */
      transitionTimingFunction: {
        "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [animate],
};

export default config;
