// Hero image slots — the site's own photographs live here.
// To replace a photo, send the new photo: it is saved into its slot file
// (public/hero/...) and the site is rebuilt. No component code changes are
// needed for a photo swap. Framing (object-position) is tuned per slot.
// Photos are embedded as base64 inside their .svg wrappers because the
// GitHub push route cannot carry binary files — the site still loads them
// as normal images. No AI-generated worker photographs are used here:
// these slots hold PRG's own uploaded photographs (final images installed
// 2026-12-11: the four professionals + the city skyline). The city image
// supplied is a composite that also contains the same four faces, so only
// its skyline-only region (no people, no globe) is used for the thin
// background band — the hero keeps exactly four professionals, four
// different faces, with no repeated faces. The original file is untouched
// in the media library.
import { BASE_PATH } from "@/lib/basePath";

export type HeroImageSlot = {
  /** File shown in this slot. */
  src: string;
  /** Alt text for the image. */
  alt: string;
  /** object-position framing, e.g. "center", "center 20%". */
  position: string;
  /** Short label for the slot (used on placeholders / admin notes). */
  label: string;
};

/** The four professional workers in the hero, left to right. */
export const HERO_WORKERS: HeroImageSlot[] = [
  { src: `${BASE_PATH}/hero/worker-1.svg`, alt: "Construction professional", position: "center 20%", label: "Worker 1 — Construction" },
  { src: `${BASE_PATH}/hero/worker-2.svg`, alt: "Manufacturing professional", position: "center 20%", label: "Worker 2 — Manufacturing" },
  { src: `${BASE_PATH}/hero/worker-3.svg`, alt: "Hospitality professional — chef", position: "center 20%", label: "Worker 3 — Hospitality" },
  { src: `${BASE_PATH}/hero/worker-4.svg`, alt: "Engineering professional", position: "center 20%", label: "Worker 4 — Engineering" },
];

/** Modern international city / industrial skyline layer at the hero bottom. */
export const HERO_CITY: HeroImageSlot = {
  src: `${BASE_PATH}/hero/hero-city.svg`,
  alt: "Modern international city skyline",
  position: "center 30%",
  label: "City background",
};

/**
 * Hero variant, chosen at build time with NEXT_PUBLIC_HERO_VARIANT.
 * - "cards" (default, approved): the four individual worker photographs
 *   stand along the gold ribbon towards the globe, with the skyline-only
 *   city layer behind them.
 * - "full" (alternative preview, 2026-12-11): the complete city background
 *   image is the hero background — its own globe, skyline, ribbon and the
 *   same four professionals. The four separate cards are NOT shown, so the
 *   hero still has exactly four unique faces and no face is repeated.
 * The original composite file is untouched in the media library.
 */
export const HERO_VARIANT: "cards" | "full" =
  process.env.NEXT_PUBLIC_HERO_VARIANT === "full" ? "full" : "cards";

/** The complete city background image (composite), used by the "full" variant. */
export const HERO_CITY_FULL: HeroImageSlot = {
  src: `${BASE_PATH}/hero/hero-city-full.svg`,
  alt: "Global city background — globe, international skyline and four PRG professionals",
  position: "center 35%",
  label: "City background — complete image",
};
