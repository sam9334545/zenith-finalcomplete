import type { Metadata } from "next";
import { SolarSystemRouteClient } from "@/components/solar-system/SolarSystemRouteClient";

export const metadata: Metadata = {
  title: "Zenith — Solar System Explorer",
  description:
    "Travel beyond Earth with the original Solar-System-3D experience embedded inside Zenith.",
};

export default function SolarSystemPage() {
  return <SolarSystemRouteClient />;
}
