"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Download, RefreshCw, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextType {
  canInstall: boolean;
  isInstalled: boolean;
  promptInstall: () => Promise<void>;
}

const SESSION_DISMISSED_KEY = "skill_track_install_prompt_dismissed";

const PwaContext = createContext<PwaContextType>({
  canInstall: false,
  isInstalled: false,
  promptInstall: async () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

function detectIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [dismissedForSession, setDismissedForSession] = useState(true);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);
    setIsIosSafari(detectIosSafari());

    try {
      setDismissedForSession(window.sessionStorage.getItem(SESSION_DISMISSED_KEY) === "1");
    } catch {
      setDismissedForSession(false);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    mediaQuery.addEventListener("change", handleDisplayModeChange);

    // Register Service Worker safely in production
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          if (registration.waiting && navigator.serviceWorker.controller) {
            setWaitingWorker(registration.waiting);
            setShowUpdateBanner(true);
          }

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;

            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
                setShowUpdateBanner(true);
              }
            });
          });
        })
        .catch((err) => {
          console.error("Service worker registration failed:", err);
        });

      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      mediaQuery.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  const dismissInstallPopup = useCallback(() => {
    setDismissedForSession(true);
    try {
      window.sessionStorage.setItem(SESSION_DISMISSED_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
    } else {
      dismissInstallPopup();
    }
  }, [deferredPrompt, dismissInstallPopup]);

  const handleApplyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  };

  const isLoginPage = pathname === "/login";
  const showLoginInstallPopup =
    isLoginPage &&
    !isInstalled &&
    !dismissedForSession &&
    (Boolean(deferredPrompt) || isIosSafari);

  return (
    <PwaContext.Provider
      value={{
        canInstall: Boolean(deferredPrompt || isIosSafari) && !isInstalled,
        isInstalled,
        promptInstall,
      }}
    >
      {children}

      {showLoginInstallPopup && (
        <div
          role="dialog"
          aria-label="Install Skill Track"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-40 sm:max-w-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-lg"
        >
          {deferredPrompt ? (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[14px] font-bold text-[var(--text-primary)]">
                    Install Skill Track
                  </p>
                  <p className="text-[13px] leading-[1.5] text-[var(--text-secondary)]">
                    Install the app on your device for quick access and offline support.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissInstallPopup}
                  aria-label="Close install prompt"
                  className="h-9 w-9 -mr-1.5 -mt-1.5 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] shrink-0"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={dismissInstallPopup}>
                  Not now
                </Button>
                <Button type="button" size="sm" onClick={promptInstall}>
                  <Download className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
                  Install
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[14px] font-bold text-[var(--text-primary)]">
                    Install Skill Track
                  </p>
                  <p className="text-[13px] leading-[1.5] text-[var(--text-secondary)]">
                    Tap <Share className="inline h-3.5 w-3.5 mx-0.5 align-text-bottom" />{" "}
                    <strong className="font-semibold text-[var(--text-primary)]">Share</strong> in Safari, then choose{" "}
                    <strong className="font-semibold text-[var(--text-primary)]">Add to Home Screen</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissInstallPopup}
                  aria-label="Close install instructions"
                  className="h-9 w-9 -mr-1.5 -mt-1.5 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] shrink-0"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex items-center justify-end">
                <Button type="button" variant="outline" size="sm" onClick={dismissInstallPopup}>
                  Not now
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {showUpdateBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-lg flex items-center justify-between gap-3"
        >
          <span className="text-[13px] font-medium text-[var(--text-primary)]">
            New version available
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button size="sm" onClick={handleApplyUpdate}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
              Refresh
            </Button>
            <button
              type="button"
              onClick={() => setShowUpdateBanner(false)}
              aria-label="Dismiss update notification"
              className="h-11 w-11 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}
