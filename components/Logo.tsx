"use client";

import { BASE_PATH } from "@/lib/basePath";

type LogoProps = {
  tone?: "dark" | "light";
  size?: "compact" | "default" | "large";
  showTagline?: boolean;
  className?: string;
};

/**
 * PRG logo — replace this one file (public/prg-logo.svg) to change the logo
 * everywhere on the site. The SVG embeds the selected logo artwork, so the
 * file stays plain text. The logo artwork has a white background, so on
 * dark surfaces (tone="light": header, footer, login, staff sidebar) it is
 * shown inside a white rounded badge; on light surfaces (tone="dark") it is
 * shown directly. The previous temporary wordmark logo is kept in
 * components/LogoLegacy.tsx so it can be restored with a one-line change.
 */
export default function Logo({
  tone = "dark",
  size = "default",
  className = "",
}: LogoProps) {
  const light = tone === "light";

  const heights = {
    compact: "h-9",
    default: "h-16",
    large: "h-24",
  }[size];

  return (
    <span
      className={`inline-flex max-w-full items-center ${light ? "rounded-xl bg-white px-2.5 py-1.5 shadow-sm" : ""} ${className}`}
      role="img"
      aria-label="Prime Recruitment Group (PRG)"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${BASE_PATH}/prg-logo.svg`}
        alt="Prime Recruitment Group"
        className={`${heights} w-auto max-w-full`}
      />
    </span>
  );
}
