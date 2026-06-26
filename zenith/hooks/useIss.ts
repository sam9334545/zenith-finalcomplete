"use client";

import { useISSTracker } from "./useISSTracker";

export function useIssPosition() {
  return useISSTracker();
}
export { useISSTracker };
