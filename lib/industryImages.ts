// Per-industry banner images for the dedicated industry pages
// (/industries/{slug}/). Only industries listed here show a banner; all
// other industry pages are unchanged.
// To replace an image, send the new photo: it is saved into its slot file
// (public/industries/...) and the site is rebuilt. No component code
// changes are needed for an image swap. Photos are embedded as base64
// inside their .svg wrappers because the GitHub push route cannot carry
// binary files — the site still loads them as normal images.
// No AI-generated photographs are used here: slots hold PRG's own
// uploaded photographs (currently a placeholder until the selected
// photo arrives). Oil & Gas and Healthcare banners were supplied by
// Ubaid on 2026-12-16, generated via ChatGPT at his request.
import { BASE_PATH } from "@/lib/basePath";

export const INDUSTRY_IMAGES: Record<string, { src: string; alt: string; position: string }> = {
  "transportation-logistics": {
    src: `${BASE_PATH}/industries/transportation-logistics.svg`,
    alt: "Transportation and logistics workforce — trucks, heavy vehicles and warehouse operations",
    position: "center 10%",
  },
  "oil-gas": {
    src: `${BASE_PATH}/industries/oil-gas.svg`,
    alt: "Oil and gas workforce — refinery, pipelines and offshore operations",
    position: "center 40%",
  },
  healthcare: {
    src: `${BASE_PATH}/industries/healthcare.svg`,
    alt: "Healthcare workforce — doctors, nurses and hospital support staff",
    position: "center 30%",
  },
};
