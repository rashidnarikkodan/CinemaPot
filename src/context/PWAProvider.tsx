import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PWAContext, type PWAPlatform } from "./pwaContext";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
}

const INSTALL_DISMISSED_KEY = "cinemapot_pwa_install_dismissed_at";

const detectStandalone = (): boolean => {
  if (typeof window === "undefined") return false;
  const isStandaloneMedia = window.matchMedia("(display-mode: standalone)").matches;
  const isWcoMedia = window.matchMedia("(display-mode: window-controls-overlay)").matches;
  const isIosStandalone =
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  const isTwa = document.referrer.startsWith("android-app://");
  return isStandaloneMedia || isWcoMedia || isIosStandalone || isTwa;
};

const detectPlatform = (): PWAPlatform => {
  if (typeof navigator === "undefined") return "unsupported";
  const ua = navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIos) {
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return isSafari ? "ios-safari" : "ios-other";
  }

  const isMac = /Macintosh/.test(ua);
  const isMacSafari =
    isMac && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Brave|Firefox/.test(ua);
  if (isMacSafari) return "macos-safari";

  if (/Android/.test(ua) && /Firefox/.test(ua)) return "android-firefox";

  if (/Chrome|Chromium|Edg|OPR|SamsungBrowser/.test(ua)) return "chromium";

  return "unsupported";
};

export const PWAProvider = ({ children }: { children: ReactNode }) => {
  const [isStandalone, setIsStandalone] = useState<boolean>(detectStandalone);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [platform] = useState<PWAPlatform>(detectPlatform);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const userRequestedReloadRef = useRef(false);
  const lastUpdateCheckRef = useRef(0);

  // Listen for online/offline & display-mode changes
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayChange = () => setIsStandalone(detectStandalone());
    standaloneQuery.addEventListener("change", handleDisplayChange);

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstallModalOpen(false);
      setIsStandalone(true);
      try {
        localStorage.removeItem(INSTALL_DISMISSED_KEY);
      } catch {
        // Ignore storage errors
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      standaloneQuery.removeEventListener("change", handleDisplayChange);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  // Register Service Worker in production & manage safe update lifecycle
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;

    const handleControllerChange = () => {
      if (userRequestedReloadRef.current) {
        userRequestedReloadRef.current = false;
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (cancelled) return;
        swRegistrationRef.current = registration;

        if (registration.waiting) {
          waitingWorkerRef.current = registration.waiting;
          setUpdateAvailable(true);
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;

          installing.addEventListener("statechange", () => {
            if (
              installing.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              waitingWorkerRef.current = installing;
              setUpdateAvailable(true);
            }
          });
        });
      })
      .catch((err) => {
        console.warn("Service worker registration failed:", err);
      });

    // Check for SW updates when app returns to foreground (throttled to 30 min)
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastUpdateCheckRef.current < 30 * 60 * 1000) return;
      lastUpdateCheckRef.current = now;
      swRegistrationRef.current?.update().catch(() => {});
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (isStandalone) return;

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "dismissed") {
          try {
            localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
          } catch {
            // Ignore storage errors
          }
        }
        setDeferredPrompt(null);
      } catch {
        setInstallModalOpen(true);
      }
      return;
    }

    setInstallModalOpen(true);
  }, [deferredPrompt, isStandalone]);

  const closeInstallModal = useCallback(() => {
    setInstallModalOpen(false);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const applyUpdate = useCallback(() => {
    const waiting = waitingWorkerRef.current || swRegistrationRef.current?.waiting;
    if (!waiting) {
      window.location.reload();
      return;
    }
    setIsUpdating(true);
    userRequestedReloadRef.current = true;
    waiting.postMessage({ type: "SKIP_WAITING" });
  }, []);

  const dismissUpdate = useCallback(() => {
    setUpdateAvailable(false);
  }, []);

  const supportsManualInstallGuide =
    platform === "ios-safari" ||
    platform === "ios-other" ||
    platform === "macos-safari" ||
    platform === "android-firefox";

  const canInstall =
    !isStandalone && (Boolean(deferredPrompt) || supportsManualInstallGuide);

  return (
    <PWAContext.Provider
      value={{
        isStandalone,
        isOnline,
        platform,
        canInstall,
        hasNativePrompt: Boolean(deferredPrompt),
        installModalOpen,
        updateAvailable,
        isUpdating,
        promptInstall,
        closeInstallModal,
        applyUpdate,
        dismissUpdate,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
};
