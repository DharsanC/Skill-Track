"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { RefreshCw, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextType {
  canInstall: boolean;
  isInstalled: boolean;
  promptInstall: () => Promise<void>;
}

const IOS_HINT_DISMISSED_KEY = "skill_track_ios_a2hs_dismissed";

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
  const { toast } = useToast();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const iosSafari = detectIosSafari();
    setIsIosSafari(iosSafari);

    if (iosSafari && !standalone) {
      try {
        if (!window.localStorage.getItem(IOS_HINT_DISMISSED_KEY)) {
          setShowIosHint(true);
        }
      } catch {
        // ignore storage errors
      }
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowIosHint(false);
    };

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        setShowIosHint(false);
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

  const dismissIosHint = useCallback(() => {
    setShowIosHint(false);
    try {
      window.localStorage.setItem(IOS_HINT_DISMISSED_KEY, "true");
    } catch {
      // ignore
    }
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }

    if (isIosSafari && !isInstalled) {
      setShowIosHint(true);
      return;
    }

    toast("Install is supported in Chrome or Edge on desktop and Android.", { type: "info" });
  }, [deferredPrompt, isIosSafari, isInstalled, toast]);

  const handleApplyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  };

  return (
    <PwaContext.Provider
      value={{
        canInstall: Boolean(deferredPrompt || isIosSafari) && !isInstalled,
        isInstalled,
        promptInstall,
      }}
    >
      {children}

      {showIosHint && !isInstalled && (
        <div
          role="dialog"
          aria-label="Add Skill Track to Home Screen"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                Install Skill Track on iOS
              </p>
              <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
                Tap the <Share className="inline h-3.5 w-3.5 mx-0.5 align-text-bottom" />{" "}
                <strong className="font-semibold text-[var(--text-primary)]">Share</strong> button in Safari, then choose{" "}
                <strong className="font-semibold text-[var(--text-primary)]">Add to Home Screen</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissIosHint}
              aria-label="Dismiss iOS install instructions"
              className="h-11 w-11 -mr-2 -mt-2 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] shrink-0"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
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
