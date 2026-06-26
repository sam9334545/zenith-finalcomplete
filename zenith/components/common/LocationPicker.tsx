"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, MapPin, Globe2, Crosshair } from "lucide-react";

interface LocationPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: { lat: number; lng: number };
  locationName: string;
  onSave: (lat: number, lng: number, name: string) => void;
}

export function LocationPicker({
  open,
  onOpenChange,
  location,
  locationName,
  onSave,
}: LocationPickerProps) {
  const [lat, setLat] = React.useState(location.lat.toString());
  const [lng, setLng] = React.useState(location.lng.toString());
  const [name, setName] = React.useState(locationName);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setLat(location.lat.toString());
    setLng(location.lng.toString());
    setName(locationName);
    setError(null);
  }, [open, location.lat, location.lng, locationName]);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      setError("Please enter valid latitude and longitude values.");
      return;
    }

    const finalName = name.trim()
      || `Custom location (${parsedLat.toFixed(2)}, ${parsedLng.toFixed(2)})`;

    onSave(parsedLat, parsedLng, finalName);
    onOpenChange(false);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator?.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toString());
        setLng(position.coords.longitude.toString());
        setName(
          `Current location (${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)})`,
        );
        setError(null);
      },
      () => {
        setError("Unable to access your current location.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/10 bg-void-950 p-6 shadow-2xl shadow-black/60"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-stardust-100">
                Pick a location
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-stardust-400">
                Use coordinates or grab your current device location.
              </Dialog.Description>
            </div>
            <Dialog.Close className="rounded-full p-2 text-stardust-400 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSave}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm text-stardust-400">
                Latitude
                <input
                  value={lat}
                  onChange={(event) => setLat(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-stardust-100 outline-none focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/20"
                  placeholder="22.80"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-stardust-400">
                Longitude
                <input
                  value={lng}
                  onChange={(event) => setLng(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-stardust-100 outline-none focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/20"
                  placeholder="86.20"
                />
              </label>
            </div>

            <label className="flex flex-col gap-2 text-sm text-stardust-400">
              Location name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-stardust-100 outline-none focus:border-nebula-400 focus:ring-2 focus:ring-nebula-400/20"
                placeholder="My observation site"
              />
            </label>

            {error && (
              <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-stardust-100 transition hover:bg-white/10"
              >
                <Crosshair className="h-4 w-4" />
                Use current location
              </button>

              <div className="flex gap-3">
                <Dialog.Close className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-stardust-100 transition hover:bg-white/10">
                  Cancel
                </Dialog.Close>
                <button
                  type="submit"
                  className="rounded-2xl bg-aurora-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-aurora-400"
                >
                  Save location
                </button>
              </div>
            </div>
          </form>

          <div className="mt-6 flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-stardust-400">
            <MapPin className="h-4 w-4 text-aurora-400" />
            <div>
              Current coordinates: <span className="font-mono text-stardust-100">{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</span>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
