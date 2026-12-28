import { createContext, useContext } from "react";

export type PWAPlatform =
  | "chromium"
  | "ios-safari"
  | "ios-other"
  | "macos-safari"
  | "android-firefox"
  | "unsupported";

export interface PWAContextValue {
  isStandalone: boolean;
  isOnline: boolean;
  platform: PWAPlatform;
  canInstall: boolean;
  hasNativePrompt: boolean;
  installModalOpen: boolean;
  updateAvailable: boolean;
  isUpdating: boolean;
  promptInstall: () => Promise<void>;
  closeInstallModal: () => void;
  applyUpdate: () => void;
  dismissUpdate: () => void;
}

export const PWAContext = createContext<PWAContextValue | null>(null);

export const usePWA = (): PWAContextValue => {
  const ctx = useContext(PWAContext);
  if (!ctx) {
    throw new Error("usePWA must be used within a PWAProvider");
  }
  return ctx;
};
