export const DEV_MODE_STORAGE_KEY = "skill_track_dev_mode";
export const DEV_MODE_CHANNEL = "skill_track_dev_mode_channel";

export const MAINTENANCE_TITLE = "Application Is Currently In Development Mode.";
export const MAINTENANCE_MESSAGE =
  "The platform is currently under maintenance. Professor access will be available again once maintenance is complete. Please check back shortly.";

export function getSavedDevMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEV_MODE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSavedDevMode(value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEV_MODE_STORAGE_KEY, value ? "true" : "false");
  } catch {
    // ignore storage errors
  }
}

export function broadcastDevMode(value: boolean): void {
  setSavedDevMode(value);
  if (typeof window === "undefined") return;
  try {
    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel(DEV_MODE_CHANNEL);
      ch.postMessage({ developmentMode: value });
      ch.close();
    }
  } catch {
    // ignore BroadcastChannel errors
  }
}

export async function fetchLiveDevMode(): Promise<boolean> {
  if (typeof window !== "undefined" && !navigator.onLine) {
    return getSavedDevMode();
  }
  try {
    const res = await fetch("/api/dev-mode", {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (!res.ok) {
      return getSavedDevMode();
    }
    const data = await res.json();
    const val = Boolean(data?.developmentMode);
    setSavedDevMode(val);
    return val;
  } catch {
    return getSavedDevMode();
  }
}
