"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, MapPin, Globe2, Crosshair, Search, Trash2, Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

interface LocationPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: { lat: number; lng: number };
  locationName: string;
  onSave: (lat: number, lng: number, name: string, timezone?: string) => void;
}

export function LocationPicker({
  open,
  onOpenChange,
  location,
  locationName,
  onSave,
}: LocationPickerProps) {
  const { savedFavorites, saveFavorite, removeFavorite, timezone } = useObserverLocation();

  const [lat, setLat] = React.useState(location.lat.toString());
  const [lng, setLng] = React.useState(location.lng.toString());
  const [name, setName] = React.useState(locationName);
  const [error, setError] = React.useState<string | null>(null);

  // Search autocomplete states
  const [searchQuery, setSearchQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<any[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [gpsLoading, setGpsLoading] = React.useState(false);

  // Sync state with parent changes (like globe clicks)
  React.useEffect(() => {
    if (!open) return;
    setLat(location.lat.toString());
    setLng(location.lng.toString());
    setName(locationName);
    setError(null);
  }, [open, location.lat, location.lng, locationName]);

  // Debounce autocomplete search (Open-Meteo Geocoding)
  React.useEffect(() => {
    if (searchQuery.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    setSearching(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`
        );
        if (response.ok) {
          const data = await response.json();
          setSuggestions(data.results || []);
        }
      } catch (err) {
        console.error("Geocoding fetch error:", err);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      setError("Please enter valid latitude and longitude values.");
      return;
    }

    if (parsedLat < -90 || parsedLat > 90) {
      setError("Latitude must be between -90° and 90°.");
      return;
    }

    if (parsedLng < -180 || parsedLng > 180) {
      setError("Longitude must be between -180° and 180°.");
      return;
    }

    const finalName = name.trim() || `Coordinates (${parsedLat.toFixed(4)}, ${parsedLng.toFixed(4)})`;

    onSave(parsedLat, parsedLng, finalName, timezone);
    onOpenChange(false);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator?.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }

    setGpsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentLat = position.coords.latitude;
        const currentLng = position.coords.longitude;
        setLat(currentLat.toString());
        setLng(currentLng.toString());
        setName(`GPS Location (${currentLat.toFixed(2)}, ${currentLng.toFixed(2)})`);
        setGpsLoading(false);
      },
      () => {
        setError("Unable to access your current location.");
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
      }
    );
  };

  const handleSelectSuggestion = (city: any) => {
    const cityName = [city.name, city.admin1, city.country].filter(Boolean).join(", ");
    setLat(city.latitude.toString());
    setLng(city.longitude.toString());
    setName(cityName);
    setSearchQuery("");
    setSuggestions([]);
    
    // Automatically save and fly to the selected city
    onSave(city.latitude, city.longitude, cityName, city.timezone);
    onOpenChange(false);
  };

  const isAlreadyFavorite = React.useMemo(() => {
    return savedFavorites.some(
      (fav) => fav.lat.toFixed(4) === Number(lat).toFixed(4) && fav.lng.toFixed(4) === Number(lng).toFixed(4)
    );
  }, [lat, lng, savedFavorites]);

  const handleToggleFavorite = () => {
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) return;

    if (isAlreadyFavorite) {
      const match = savedFavorites.find(
        (fav) => fav.lat.toFixed(4) === parsedLat.toFixed(4) && fav.lng.toFixed(4) === parsedLng.toFixed(4)
      );
      if (match) removeFavorite(match.name);
    } else {
      const favName = name.trim() || `Site (${parsedLat.toFixed(2)}, ${parsedLng.toFixed(2)})`;
      saveFavorite(favName, parsedLat, parsedLng, timezone);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[150]" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[160] w-[min(94vw,560px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/10 bg-void-950 p-6 shadow-2xl shadow-black/80 font-sans"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-aurora-500/10 border border-aurora-500/25">
                <MapPin className="h-5 w-5 text-aurora-400" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-stardust-100 uppercase tracking-wider">
                  Observing Location Manager
                </Dialog.Title>
                <Dialog.Description className="text-xs text-stardust-400 mt-0.5">
                  Establish your observatory coordinates by search, GPS, or manual override.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="rounded-full p-1.5 text-stardust-400 hover:bg-white/10 hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {/* Autocomplete City Search */}
          <div className="mt-5 relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city, region, or country (e.g. London)..."
                className="w-full pl-11 pr-10 py-3 rounded-2xl border border-white/10 bg-white/5 text-sm text-stardust-100 outline-none focus:border-aurora-500/50 focus:ring-1 focus:ring-aurora-500/20 transition-all font-mono"
              />
              {searching && (
                <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-aurora-400 animate-spin" />
              )}
            </div>

            {/* Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-950/95 border border-white/10 rounded-2xl shadow-xl overflow-hidden z-[170] backdrop-blur-md">
                {suggestions.map((city, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestion(city)}
                    className="w-full text-left px-4 py-2.5 hover:bg-white/5 text-xs text-stardust-300 transition-colors border-b border-white/5 last:border-b-0 flex items-center justify-between"
                  >
                    <span className="truncate">
                      {[city.name, city.admin1, city.country].filter(Boolean).join(", ")}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">
                      {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 space-y-4">
            {/* Coordinates Fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs text-stardust-400 font-mono">
                LATITUDE
                <input
                  value={lat}
                  onChange={(event) => setLat(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stardust-100 outline-none focus:border-aurora-500/50 focus:ring-1 focus:ring-aurora-500/20 font-mono transition-all"
                  placeholder="22.8067"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-stardust-400 font-mono">
                LONGITUDE
                <input
                  value={lng}
                  onChange={(event) => setLng(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stardust-100 outline-none focus:border-aurora-500/50 focus:ring-1 focus:ring-aurora-500/20 font-mono transition-all"
                  placeholder="86.2029"
                />
              </label>
            </div>

            {/* Label name + Favorite toggle */}
            <div className="flex flex-col gap-1.5 text-xs text-stardust-400 font-mono">
              OBSERVATORY LABEL
              <div className="relative flex items-center">
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 pl-4 pr-12 py-3 text-sm text-stardust-100 outline-none focus:border-aurora-500/50 focus:ring-1 focus:ring-aurora-500/20 transition-all font-mono"
                  placeholder="My Observatory Deck"
                />
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`absolute right-3 p-1.5 rounded-lg border transition-all ${
                    isAlreadyFavorite
                      ? "border-aurora-500/20 bg-aurora-500/10 text-aurora-400"
                      : "border-white/5 bg-white/5 text-slate-500 hover:text-aurora-400"
                  }`}
                  title={isAlreadyFavorite ? "Remove from Favorites" : "Add to Favorites"}
                >
                  {isAlreadyFavorite ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-2xl bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300 font-semibold">
                {error}
              </p>
            )}

            {/* 3D Globe click indicator */}
            <div className="flex items-center gap-2.5 rounded-2xl border border-cyan-500/15 bg-cyan-500/5 p-3 text-xs text-cyan-300">
              <Globe2 className="h-4 w-4 text-cyan-400 flex-shrink-0 animate-pulse" />
              <div className="leading-relaxed">
                <span className="font-bold">Globe Pick Mode Active:</span> Click anywhere on the 3D globe behind this window to immediately set your coordinates.
              </div>
            </div>

            {/* Favorites Directory */}
            {savedFavorites.length > 0 && (
              <div className="border-t border-white/10 pt-4">
                <p className="text-xs font-bold text-stardust-400 uppercase tracking-widest mb-2 font-mono">
                  Saved Observation Sites
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto scrollbar-thin pr-1">
                  {savedFavorites.map((fav) => (
                    <div
                      key={fav.name}
                      className="group flex items-center justify-between p-2.5 rounded-2xl bg-white/4 border border-white/5 hover:border-aurora-500/25 transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLat(fav.lat.toString());
                          setLng(fav.lng.toString());
                          setName(fav.name);
                          onSave(fav.lat, fav.lng, fav.name, fav.timezone);
                          onOpenChange(false);
                        }}
                        className="flex-1 text-left min-w-0"
                      >
                        <p className="text-xs font-bold text-stardust-200 truncate pr-2">{fav.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {fav.lat.toFixed(4)}°N, {fav.lng.toFixed(4)}°E
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFavorite(fav.name)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                        title="Delete Bookmark"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <form onSubmit={handleSave} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-2">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={gpsLoading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-bold text-stardust-100 transition hover:bg-white/10 disabled:opacity-40"
              >
                {gpsLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-aurora-400" />
                ) : (
                  <Crosshair className="h-3.5 w-3.5" />
                )}
                Get GPS Coordinates
              </button>

              <div className="flex gap-2 justify-end">
                <Dialog.Close className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-bold text-stardust-100 transition hover:bg-white/10">
                  Cancel
                </Dialog.Close>
                <button
                  type="submit"
                  className="rounded-2xl bg-aurora-500 px-5 py-3 text-xs font-bold text-black transition hover:bg-aurora-400"
                >
                  Confirm Coordinates
                </button>
              </div>
            </form>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
