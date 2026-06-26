"use client";

import { useISSTracker } from "./useISSTracker";

export function useIssPosition(simulatedMs?: number) {
  return useISSTracker(simulatedMs);
}
export { useISSTracker };
