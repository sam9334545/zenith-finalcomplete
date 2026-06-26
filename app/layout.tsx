/**
 * app/layout.tsx
 * Root layout — fonts, providers, metadata.
 */

import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono, Orbitron } from "next/font/google";
import { QueryProvider }  from "@/components/providers/QueryProvider";
import { ThemeProvider }  from "@/components/providers/ThemeProvider";
import { ClerkProvider }  from "@clerk/nextjs";
import "./globals.css";

/* ─── Fonts ──────────────────────────────────────────────────────────────── */

const spaceGrotesk = Space_Grotesk({
  subsets:  ["latin"],
  variable: "--font-display",
  weight:   ["400", "500", "600", "700"],
  display:  "swap",
});

const orbitron = Orbitron({
  subsets:  ["latin"],
  variable: "--font-orbitron",
  weight:   ["400", "500", "600", "700", "800", "900"],
  display:  "swap",
});

const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-sans",
  display:  "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets:  ["latin"],
  variable: "--font-mono",
  weight:   ["400", "500", "600"],
  display:  "swap",
});

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title: {
    default:  "Zenith — Real-time Sky Intelligence",
    template: "%s | Zenith",
  },
  description:
    "Live ISS tracker, satellite explorer, planet positions, and Zenith Score — " +
    "AI-powered sky intelligence for your exact location.",
  keywords: [
    "ISS tracker",
    "satellite tracker",
    "astronomy",
    "sky map",
    "Zenith Score",
    "space weather",
    "planet positions",
    "CesiumJS",
    "real-time",
  ],
  authors:   [{ name: "AstralWeb Innovate" }],
  creator:   "AstralWeb Innovate",
  openGraph: {
    type:        "website",
    locale:      "en_US",
    url:         process.env.NEXT_PUBLIC_APP_URL ?? "https://zenith.astralweb.dev",
    title:       "Zenith — Real-time Sky Intelligence",
    description: "Live ISS, satellites, planets & AI cosmic stories for your sky.",
    siteName:    "Zenith",
    images: [
      {
        url:    "/assets/og-image.png",
        width:  1200,
        height: 630,
        alt:    "Zenith — Real-time Sky Intelligence",
      },
    ],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "Zenith — Real-time Sky Intelligence",
    description: "Live ISS, satellites, planets & AI cosmic stories for your sky.",
    images:      ["/assets/og-image.png"],
  },
  robots: {
    index:  true,
    follow: true,
  },
  icons: {
    icon:  "/assets/zenith-logo.svg",
    apple: "/assets/zenith-logo.svg",
  },
};

export const viewport: Viewport = {
  width:               "device-width",
  initialScale:        1,
  maximumScale:        1,  /* prevent pinch-zoom conflicting with globe gestures */
  userScalable:        false,
  themeColor:          "#04050d",
  colorScheme:         "dark",
};

/* ─── Root Layout ────────────────────────────────────────────────────────── */

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = (
    <ThemeProvider>
      <QueryProvider>
        {children}
      </QueryProvider>
    </ThemeProvider>
  );

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${orbitron.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/*
          Cesium requires COOP/COEP for SharedArrayBuffer (Web Workers).
          These are also set in next.config.ts headers() but the meta tags
          act as a client-side fallback.
        */}
        <meta httpEquiv="Cross-Origin-Opener-Policy" content="same-origin" />
        <meta httpEquiv="Cross-Origin-Embedder-Policy" content="require-corp" />
      </head>

      <body className="h-full bg-void-950 text-stardust-100 antialiased">
        {clerkPublishableKey ? (
          <ClerkProvider publishableKey={clerkPublishableKey}>
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}
