"use client";

import { SatelliteExplorer } from "@/components/astronomy/SatelliteExplorer";
import { PlanetExplorer } from "@/components/astronomy/PlanetExplorer";
import { ConstellationPanel } from "@/components/astronomy/ConstellationPanel";
import { EventFeed } from "@/components/astronomy/EventFeed";

interface PanelProps {
  locationName: string;
  lat: number;
  lng: number;
}

export function SatellitesPanel({ locationName, lat, lng }: PanelProps) {
  return (
    <div className="space-y-4">
      <SatelliteExplorer lat={lat} lng={lng} locationName={locationName} />
    </div>
  );
}

export function PlanetsPanel({ locationName, lat, lng }: PanelProps) {
  return (
    <div className="space-y-4">
      <PlanetExplorer lat={lat} lng={lng} locationName={locationName} />
      <ConstellationPanel lat={lat} lng={lng} />
    </div>
  );
}

export function EventsPanel({ lat, lng }: { lat: number; lng: number }) {
  return (
    <div className="space-y-4">
      <EventFeed lat={lat} lng={lng} />
    </div>
  );
}
