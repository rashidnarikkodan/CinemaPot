import { useEffect, useState } from "react";
import { Download, RefreshCw, Share, WifiOff, X, MoreVertical, Smartphone } from "lucide-react";
import { usePWA } from "../../context/pwaContext";
import CinemaPotIcon from "../common/CinemaPotIcon";

const InstallGuideModal = () => {
  const { installModalOpen, closeInstallModal, platform } = usePWA();

  useEffect(() => {
    if (!installModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInstallModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [installModalOpen, closeInstallModal]);

  if (!installModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      onClick={closeInstallModal}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950/95 p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl overflow-hidden">
              <CinemaPotIcon className="h-full w-full" aria-hidden={true} />
            </div>
            <div>
              <h2 id="pwa-install-title" className="text-lg font-bold tracking-tight">
                Install CinemaPot
              </h2>
              <p className="text-xs text-zinc-400">
                Launch in standalone full-screen app mode
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeInstallModal}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label="Close install instructions"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {platform === "ios-safari" && (
          <ol className="space-y-3 text-sm text-zinc-300">
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                1
              </span>
              <span className="flex items-center gap-1.5 flex-wrap">
                Tap the <Share className="inline h-4 w-4 text-blue-400" />{" "}
                <strong className="text-white">Share</strong> button in Safari&apos;s toolbar.
              </span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                2
              </span>
              <span>
                Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
              </span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                3
              </span>
              <span>
                Tap <strong className="text-white">Add</strong> in the top-right corner.
              </span>
            </li>
          </ol>
        )}

        {platform === "ios-other" && (
          <div className="space-y-3 text-sm text-zinc-300">
            <p className="rounded-2xl bg-white/[0.04] border border-white/5 p-3.5 leading-relaxed">
              On iOS, tap the <Share className="inline h-4 w-4 text-blue-400" />{" "}
              <strong className="text-white">Share</strong> button and choose{" "}
              <strong className="text-white">Add to Home Screen</strong> (or open this page in{" "}
              <strong className="text-white">Safari</strong> for full iOS Home Screen Web App support).
            </p>
          </div>
        )}

        {platform === "macos-safari" && (
          <ol className="space-y-3 text-sm text-zinc-300">
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                1
              </span>
              <span>
                In Safari&apos;s menu bar, click <strong className="text-white">File</strong> →{" "}
                <strong className="text-white">Add to Dock…</strong> (or click the{" "}
                <Share className="inline h-4 w-4 text-blue-400" /> Share icon).
              </span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                2
              </span>
              <span>
                Confirm <strong className="text-white">Add</strong> to pin CinemaPot to your macOS Dock.
              </span>
            </li>
          </ol>
        )}

        {platform === "android-firefox" && (
          <ol className="space-y-3 text-sm text-zinc-300">
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                1
              </span>
              <span>
                Tap the <MoreVertical className="inline h-4 w-4 text-zinc-300" />{" "}
                <strong className="text-white">Menu</strong> button in Firefox.
              </span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-400">
                2
              </span>
              <span>
                Tap <strong className="text-white">Install</strong> (or{" "}
                <strong className="text-white">Add to Home screen</strong>).
              </span>
            </li>
          </ol>
        )}

        {(platform === "chromium" || platform === "unsupported") && (
          <div className="rounded-2xl bg-white/[0.04] border border-white/5 p-3.5 text-sm text-zinc-300 leading-relaxed flex items-start gap-3">
            <Smartphone className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <span>
              Use your browser&apos;s address bar install icon or browser menu{" "}
              <strong className="text-white">(Install app / Add to Home screen)</strong>.
              For full native install prompts, open CinemaPot in Chrome, Edge, Brave, Samsung Internet, or Safari.
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={closeInstallModal}
          className="mt-5 w-full min-h-11 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export const PWAStatusBanners = () => {
  const { isOnline, updateAvailable, isUpdating, applyUpdate, dismissUpdate } = usePWA();
  const [offlineDismissed, setOfflineDismissed] = useState(false);
  const [prevOnline, setPrevOnline] = useState(isOnline);

  // Reset offline banner dismissal whenever connection drops again
  if (prevOnline !== isOnline) {
    setPrevOnline(isOnline);
    if (!isOnline) {
      setOfflineDismissed(false);
    }
  }

  return (
    <>
      {/* Offline Banner */}
      {!isOnline && !offlineDismissed && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[calc(env(safe-area-inset-top)+4.25rem)] left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 rounded-full border border-amber-500/30 bg-zinc-950/95 px-4 py-2 text-xs font-medium text-amber-200 shadow-2xl backdrop-blur-xl max-w-[calc(100vw-2rem)]"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            You&apos;re offline &mdash; showing cached data &amp; watch history
          </span>
          <button
            type="button"
            onClick={() => setOfflineDismissed(true)}
            className="ml-1 rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
            aria-label="Dismiss offline notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* App Update Available Toast */}
      {updateAvailable && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+5rem)] md:bottom-6 right-4 left-4 sm:left-auto sm:w-88 z-[60] flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-950/95 p-3.5 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600/20 text-red-400">
              <Download className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">Update Available</p>
              <p className="text-[11px] text-zinc-400 truncate">
                A new version of CinemaPot is ready
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={applyUpdate}
              disabled={isUpdating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${isUpdating ? "animate-spin" : ""}`} />
              {isUpdating ? "Updating" : "Update"}
            </button>
            <button
              type="button"
              onClick={dismissUpdate}
              className="rounded-lg p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Dismiss update notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <InstallGuideModal />
    </>
  );
};
