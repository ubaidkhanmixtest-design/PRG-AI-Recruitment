"use client";
import { BASE_PATH } from "@/lib/basePath";

import { useCallback, useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Platform = "ios" | "android" | "desktop";

// v2: earlier dismissal must not hide the banner from iPhone users again.
const DISMISS_KEY = "prg-install-dismissed-at-v2";
const DISMISS_DAYS = 7;
const OPEN_INSTALL_EVENT = "prg-open-install";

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

// The cookie banner (bottom-left, z-50) and the install banner (bottom-left
// on mobile, z-40) would sit on top of each other on a first visit, hiding
// the install banner's buttons. Only show the install banner once the
// visitor has already answered the cookie banner, so the two can never
// appear together. The header/footer "Install App" button still works
// any time — it opens the install help modal directly.
function hasCookieChoice() {
  try {
    return window.localStorage.getItem("prg-cookie-consent") !== null;
  } catch {
    return false;
  }
}

function detectPlatform(): Platform {
  const ua = window.navigator.userAgent;
  // iPadOS 13+ reports as Macintosh; touch points give it away.
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && window.navigator.maxTouchPoints > 1)) return "ios";
  if (/android/i.test(ua)) return "android";
  return "desktop";
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * Permanent "Install App" button for the header/footer. It opens the install
 * help modal managed by <InstallPrompt /> (mounted once in the root layout),
 * which also triggers the native install prompt when the browser offers one.
 */
export function InstallAppButton({
  className = "",
  label = "Install App",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_INSTALL_EVENT))}
      className={className}
      aria-haspopup="dialog"
    >
      <span aria-hidden="true">⬇</span> {label}
    </button>
  );
}

const ANDROID_STEPS = [
  "Open this link in the Chrome browser. Installation is not available from the in-app browser in WhatsApp or Facebook.",
  "Tap the ⋮ menu at the top right.",
  "Tap “Install app” or “Add to Home screen”.",
  "Tap “Install” or “Add” — the PRG app will appear on your home screen.",
];

const IOS_STEPS = [
  "Open this link in the Safari browser.",
  "Tap the Share button at the bottom (the box with an arrow pointing up).",
  "Tap “Add to Home Screen”.",
  "Tap “Add” — the PRG app will appear on your home screen.",
];

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [visible, setVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Register the service worker only in production.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(`${BASE_PATH}/sw.js`).catch(() => {});
    }

    setPlatform(detectPlatform());
    const standalone = isStandalone();
    setInstalled(standalone);

    // Always listen for the native prompt so the header/footer button can
    // use it too, even if the banner was dismissed earlier.
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      if (!isStandalone() && !isDismissedRecently() && hasCookieChoice()) setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    const onInstalled = () => {
      setInstalled(true);
      setVisible(false);
      setModalOpen(false);
      setDeferred(null);
    };
    window.addEventListener("appinstalled", onInstalled);

    const onOpenInstall = () => setModalOpen(true);
    window.addEventListener(OPEN_INSTALL_EVENT, onOpenInstall);

    // Show the banner reliably. Chrome may delay or never fire
    // beforeinstallprompt, so do not wait for it.
    let timer: number | undefined;
    if (!standalone && !isDismissedRecently() && hasCookieChoice()) {
      timer = window.setTimeout(() => setVisible(true), 600);
    }

    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener(OPEN_INSTALL_EVENT, onOpenInstall);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }, []);

  const nativeInstall = useCallback(async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const choice = await deferred.userChoice.catch(() => null);
    setDeferred(null);
    if (choice?.outcome === "accepted") {
      setVisible(false);
      setModalOpen(false);
      return true;
    }
    return false;
  }, [deferred]);

  const bannerInstall = async () => {
    // Native prompt when available; otherwise open the simple steps modal.
    if (deferred && (await nativeInstall())) return;
    setModalOpen(true);
  };

  const stepsSection = (title: string, steps: string[], highlight: boolean) => (
    <div
      className={`rounded-2xl border p-4 ${
        highlight ? "border-[#B08D57]/70 bg-[#B08D57]/10" : "border-white/10 bg-white/[0.04]"
      }`}
    >
      <h3 className="text-sm font-extrabold text-white">
        {title}
        {highlight && <span className="ml-2 rounded-full bg-[#B08D57] px-2 py-0.5 text-[10px] font-extrabold text-[#07182E]">For your phone</span>}
      </h3>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-slate-200">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );

  return (
    <>
      {visible && !installed && (
        <div
          role="region"
          aria-label="Install PRG app"
          className="fixed inset-x-3 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-2xl border border-[#B08D57]/50 bg-[#07182E] p-4 text-white shadow-2xl max-sm:right-20 sm:inset-x-auto sm:right-24 sm:mx-0 lg:bottom-5"
        >
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE_PATH}/icons/icon-192.png`} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold">Install PRG App</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-300">
                Add Prime Recruitment Group to your home screen for quick access.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={bannerInstall}
                  className="rounded-full bg-[#B08D57] px-4 py-2 text-xs font-extrabold text-[#07182E] transition hover:bg-[#D6B25E]"
                >
                  Install App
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
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-[#07182E]/80 p-3 backdrop-blur-sm sm:items-center"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="prg-install-title"
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#B08D57]/50 bg-[#07182E] p-5 text-white shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE_PATH}/icons/icon-192.png`} alt="" width={52} height={52} className="h-[52px] w-[52px] shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <h2 id="prg-install-title" className="text-lg font-black">Install PRG App</h2>
                <p className="mt-1 text-sm leading-6 text-slate-300">
                  It is completely free. After installation, PRG will open from your home screen like an app.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="shrink-0 rounded-full px-2 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            {installed ? (
              <p className="mt-4 rounded-2xl border border-[#B08D57]/60 bg-[#B08D57]/10 p-4 text-sm font-bold text-slate-100">
                The PRG app is already installed. Open it from the PRG icon on your home screen.
              </p>
            ) : (
              <>
                {deferred && (
                  <button
                    type="button"
                    onClick={nativeInstall}
                    className="mt-4 w-full rounded-full bg-[#B08D57] px-5 py-3 text-sm font-extrabold text-[#07182E] transition hover:bg-[#D6B25E]"
                  >
                    ⬇ Install Now
                  </button>
                )}
                <div className="mt-4 grid gap-3">
                  {platform === "ios" ? (
                    <>
                      {stepsSection("iPhone (Safari)", IOS_STEPS, true)}
                      {stepsSection("Android (Chrome)", ANDROID_STEPS, false)}
                    </>
                  ) : (
                    <>
                      {stepsSection("Android (Chrome)", ANDROID_STEPS, platform === "android")}
                      {stepsSection("iPhone (Safari)", IOS_STEPS, false)}
                    </>
                  )}
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-400">
                  {platform === "ios"
                    ? "If you do not see “Add to Home Screen”, open the link in Safari, then tap the Share button."
                    : "If you do not see “Install app”, first open the link in Chrome, then check the ⋮ menu."}
                </p>
              </>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="mt-5 w-full rounded-full border border-white/25 px-5 py-3 text-sm font-extrabold text-slate-100 transition hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
