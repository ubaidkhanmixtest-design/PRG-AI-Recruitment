"use client";

import { useId } from "react";
import { BASE_PATH } from "@/lib/basePath";

type LogoProps = {
  tone?: "dark" | "light";
  size?: "compact" | "default" | "large";
  showTagline?: boolean;
  className?: string;
};

/**
 * PRG final logo (refined second logo, supplied by the owner 2026-12-11)
 * on light surfaces. On dark surfaces the navy "PRG" letters would blend
 * into the background, so the light text wordmark is kept there instead.
 */
export default function Logo({
  tone = "dark",
  size = "default",
  showTagline = true,
  className = "",
}: LogoProps) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const light = tone === "light";

  if (!light) {
    const imgHeight =
      size === "compact" ? "h-12 sm:h-14" : size === "large" ? "h-20" : "h-14 sm:h-16";
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`${BASE_PATH}/prg-logo.svg`}
        alt="Prime Recruitment Group (PRG)"
        className={`${imgHeight} w-auto max-w-full ${className}`}
      />
    );
  }

  const sizes = {
    compact: {
      word: "text-[28px] leading-[0.95]",
      wing: "h-9 w-[58px] -ml-1 -mt-2",
      tagline: "text-[7px] tracking-[0.24em]",
      width: "w-[148px]",
    },
    default: {
      word: "text-[38px] leading-[0.95]",
      wing: "h-12 w-[78px] -ml-1 -mt-3",
      tagline: "text-[8px] tracking-[0.28em]",
      width: "w-[196px]",
    },
    large: {
      word: "text-[48px] leading-[0.95]",
      wing: "h-14 w-[94px] -ml-1 -mt-3",
      tagline: "text-[9px] tracking-[0.3em]",
      width: "w-[238px]",
    },
  }[size];

  return (
    <span
      className={`inline-flex max-w-full flex-col ${sizes.width} ${className}`}
      role="img"
      aria-label="Prime Recruitment Group (PRG)"
    >
      <span className="flex items-start" aria-hidden="true">
        <span
          className={`${sizes.word} font-light lowercase tracking-[-0.045em] ${
            light ? "text-white" : "text-brand-950"
          }`}
        >
          prime
        </span>
        <svg
          className={`${sizes.wing} shrink-0 overflow-visible`}
          viewBox="0 0 140 100"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0.35">
              <stop offset="0" stopColor={light ? "#D6B25E" : "#07182E"} />
              <stop offset="0.55" stopColor="#B08D57" />
              <stop offset="1" stopColor="#D6B25E" />
            </linearGradient>
          </defs>
          <path
            d="M24 24c42-18 84-8 116 28-36-14-68-12-98 6 30 0 54 12 70 36-28-26-62-36-102-30 20-14 25-27 14-40Z"
            fill={`url(#${gradientId})`}
            transform="translate(-14 -8) scale(0.96)"
          />
        </svg>
      </span>
      {showTagline && (
        <span
          aria-hidden="true"
          className={`${sizes.tagline} mt-1 whitespace-nowrap font-bold uppercase ${
            light ? "text-slate-300" : "text-slate-500"
          }`}
        >
          Recruitment Group · PRG
        </span>
      )}
    </span>
  );
}
