"use client";
import { useEffect, useState } from "react";
import { BASE_PATH } from "@/lib/basePath";

const STORAGE_KEY = "prg-cookie-consent";
export const COOKIE_SETTINGS_EVENT = "prg:open-cookie-settings";

/** Re-open the cookie banner (used by the "Cookie settings" footer links). */
export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
  }
}

/** Footer link that re-opens the cookie banner so visitors can change their choice. */
export function CookieSettingsLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  );
}

/**
 * Cookie consent banner. Consent UI only — PRG sets no tracking scripts
 * with this change. The visitor's choice is remembered in localStorage
 * ("accepted" or "declined") so the banner does not show again.
 * Positioned bottom-left, clear of the floating Apply/Email/WhatsApp
 * stack (bottom-right) and above the mobile quick-action bar.
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === null) setVisible(true);
    } catch {
      setVisible(true);
    }
    const reopen = () => setVisible(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  const choose = (value: "accepted" | "declined") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* storage unavailable — banner simply closes for this visit */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed bottom-20 left-3 right-20 z-50 sm:left-4 sm:right-24 lg:bottom-6 lg:left-6 lg:right-auto lg:w-[26rem]"
    >
      <div className="rounded-2xl bg-white p-5 shadow-[0_18px_45px_rgba(7,24,46,0.35)] ring-1 ring-slate-200">
        <p className="text-base font-black text-brand-950">We value your privacy</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          We use cookies to improve your experience on our website. You can accept or decline.{" "}
          <a href={`${BASE_PATH}/contact#privacy`} className="font-bold text-brand-950 underline hover:text-gold">
            Read our Privacy notice
          </a>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-gold px-5 py-2.5 text-sm font-extrabold text-brand-950 transition hover:bg-goldlight focus:outline-none focus:ring-4 focus:ring-gold/50"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => choose("declined")}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-extrabold text-brand-950 transition hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-300/60"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
