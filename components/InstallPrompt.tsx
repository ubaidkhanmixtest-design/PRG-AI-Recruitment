"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Platform = "ios" | "android" | "desktop";

const DISMISS_KEY = "prg-install-dismissed-at";
const DISMISS_DAYS = 7;

function isDismissedRecently() {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt)) return false;
    return Date.now() - dismissedAt < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [showInstructions, setShowInstructions] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Register the service worker only in production.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone || isDismissedRecently()) return;

    const ua = window.navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua)) setPlatform("ios");
    else if (/android/i.test(ua)) setPlatform("android");
    else setPlatform("desktop");

    // Show the banner reliably. Chrome may delay or never fire
    // beforeinstallprompt, so do not wait for it.
    const timer = window.setTimeout(() => setVisible(true), 600);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    const onInstalled = () => setVisible(false);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  const install = async () => {
    if (!deferred) {
      setShowInstructions((current) => !current);
      return;
    }
    await deferred.prompt();
    const choice = await deferred.userChoice.catch(() => null);
    setDeferred(null);
    if (choice?.outcome === "accepted") setVisible(false);
    else setShowInstructions(true);
  };

  const instructions =
    platform === "ios"
      ? [
          "Tap the Share button in Safari.",
          "Scroll down and tap “Add to Home Screen”.",
          "Tap “Add” — PRG will appear on your home screen.",
        ]
      : platform === "android"
        ? [
            "Tap Chrome’s menu ⋮ at the top right.",
            "Tap “Install app” or “Add to Home screen”.",
            "Tap “Install” — PRG will appear on your home screen.",
          ]
        : [
            "Open your browser menu.",
            "Choose “Install app” or “Add to Home screen” if available.",
            "Confirm Install to add PRG to your device.",
          ];

  return (
    <div
      role="region"
      aria-label="Install PRG app"
      className="fixed inset-x-3 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-2xl border border-[#B08D57]/50 bg-[#07182E] p-4 text-white shadow-2xl sm:inset-x-auto sm:right-5 sm:mx-0 lg:bottom-5"
    >
      <div className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold">Install PRG App</p>
          <p className="mt-0.5 text-xs leading-5 text-slate-300">
            Add Prime Recruitment Group to your home screen for quick access.
          </p>
          {showInstructions && (
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-5 text-slate-200">
              {instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={install}
              aria-expanded={!deferred ? showInstructions : undefined}
              className="rounded-full bg-[#B08D57] px-4 py-2 text-xs font-extrabold text-[#07182E] transition hover:bg-[#D6B25E]"
            >
              {deferred ? "Install App" : showInstructions ? "Hide Steps" : "Install App"}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10"
            >
              Not now
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="shrink-0 rounded-full px-2 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
