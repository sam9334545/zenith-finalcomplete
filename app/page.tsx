import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "Zenith — Real-time Sky Intelligence",
  description:
    "Live ISS tracker, satellite explorer, planet positions, and AI-powered celestial intelligence. Your personal window to the cosmos.",
};

export default function Page() {
  return <HomePage />;
}
