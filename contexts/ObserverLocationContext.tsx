"use client";

/**
 * contexts/ObserverLocationContext.tsx
 *
 * Global context representing the observer's location on Earth.
 * Serves as the single source of truth for all location-dependent calculations.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

export interface FavoriteLocation {
  name: string;
  lat: number;
  lng: number;
  timezone?: string;
}

export interface ObserverLocationState {
  lat: number;
  lng: number;
  locationName: string;
  timezone: string;
  savedFavorites: FavoriteLocation[];
  selectLocation: (lat: number, lng: number, name: string, timezone?: string) => void;
  saveFavorite: (name: string, lat: number, lng: number, timezone?: string) => void;
  removeFavorite: (name: string) => void;
}

const DEFAULT_LAT = 22.8067;
const DEFAULT_LNG = 86.2029;
const DEFAULT_NAME = "Jamshedpur, IN";
const DEFAULT_TIMEZONE = "Asia/Kolkata";

const DEFAULT_FAVORITES: FavoriteLocation[] = [
  { name: "Jamshedpur, IN", lat: 22.8067, lng: 86.2029, timezone: "Asia/Kolkata" },
  { name: "New York City, US", lat: 40.7128, lng: -74.006, timezone: "America/New_York" },
  { name: "Tokyo, JP", lat: 35.6762, lng: 139.6503, timezone: "Asia/Tokyo" },
];

const STORAGE_KEY = "zenith:selected-location";
const FAVORITES_STORAGE_KEY = "zenith:saved-favorites";

const ObserverLocationContext = createContext<ObserverLocationState>({
  lat: DEFAULT_LAT,
  lng: DEFAULT_LNG,
  locationName: DEFAULT_NAME,
  timezone: DEFAULT_TIMEZONE,
  savedFavorites: DEFAULT_FAVORITES,
  selectLocation: () => {},
  saveFavorite: () => {},
  removeFavorite: () => {},
});

export function ObserverLocationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lat, setLat] = useState<number>(DEFAULT_LAT);
  const [lng, setLng] = useState<number>(DEFAULT_LNG);
  const [locationName, setLocationName] = useState<string>(DEFAULT_NAME);
  const [timezone, setTimezone] = useState<string>(DEFAULT_TIMEZONE);
  const [savedFavorites, setSavedFavorites] = useState<FavoriteLocation[]>(DEFAULT_FAVORITES);

  // Initialize from LocalStorage and/or Geolocation
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Load active location
    const savedLocation = window.localStorage.getItem(STORAGE_KEY);
    let loadedActive = false;

    if (savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        if (typeof parsed.lat === "number" && typeof parsed.lng === "number" && typeof parsed.name === "string") {
          setLat(parsed.lat);
          setLng(parsed.lng);
          setLocationName(parsed.name);
          setTimezone(parsed.timezone || DEFAULT_TIMEZONE);
          loadedActive = true;
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    // Load favorites from DB first, fall back to localStorage
    fetch("/api/db/favorites")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const dbFavs = res.data.map((item: any) => ({
            name: item.name,
            lat: item.lat,
            lng: item.lng,
            timezone: item.timezone,
          }));
          setSavedFavorites(dbFavs);
          window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(dbFavs));
        } else {
          const savedFavs = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
          if (savedFavs) {
            try {
              const parsed = JSON.parse(savedFavs);
              if (Array.isArray(parsed)) {
                setSavedFavorites(parsed);
              }
            } catch {
              window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
            }
          }
        }
      })
      .catch(() => {
        const savedFavs = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
        if (savedFavs) {
          try {
            const parsed = JSON.parse(savedFavs);
            if (Array.isArray(parsed)) {
              setSavedFavorites(parsed);
            }
          } catch {
            window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
          }
        }
      });

    // If no active location was loaded, ask for GPS coordinates
    if (!loadedActive && navigator?.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLat = position.coords.latitude;
          const newLng = position.coords.longitude;
          const newName = `GPS Location (${newLat.toFixed(2)}, ${newLng.toFixed(2)})`;
          
          setLat(newLat);
          setLng(newLng);
          setLocationName(newName);
          setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE);
          
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ lat: newLat, lng: newLng, name: newName, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
          );
        },
        () => {
          // Keep Jamshedpur defaults
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }, []);

  const selectLocation = useCallback((newLat: number, newLng: number, name: string, newTimezone?: string) => {
    const finalTimezone = newTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE;
    setLat(newLat);
    setLng(newLng);
    setLocationName(name);
    setTimezone(finalTimezone);

    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lat: newLat, lng: newLng, name, timezone: finalTimezone })
      );
    }
  }, []);

  const saveFavorite = useCallback((name: string, favoriteLat: number, favoriteLng: number, favoriteTimezone?: string) => {
    const tz = favoriteTimezone || DEFAULT_TIMEZONE;
    
    // Save to DB in background
    fetch("/api/db/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, lat: favoriteLat, lng: favoriteLng, timezone: tz }),
    }).catch((err) => console.warn("Failed to save favorite to database:", err));

    setSavedFavorites((prev) => {
      // Avoid exact duplicates by coordinate or name
      const filtered = prev.filter((f) => f.name.toLowerCase() !== name.toLowerCase());
      const updated = [
        ...filtered,
        {
          name,
          lat: favoriteLat,
          lng: favoriteLng,
          timezone: tz,
        },
      ];
      
      if (typeof window !== "undefined") {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  const removeFavorite = useCallback((name: string) => {
    // Delete from DB in background
    fetch(`/api/db/favorites?name=${encodeURIComponent(name)}`, {
      method: "DELETE",
    }).catch((err) => console.warn("Failed to delete favorite from database:", err));

    setSavedFavorites((prev) => {
      const updated = prev.filter((f) => f.name !== name);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  return (
    <ObserverLocationContext.Provider
      value={{
        lat,
        lng,
        locationName,
        timezone,
        savedFavorites,
        selectLocation,
        saveFavorite,
        removeFavorite,
      }}
    >
      {children}
    </ObserverLocationContext.Provider>
  );
}

export function useObserverLocation() {
  return useContext(ObserverLocationContext);
}
