import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("About Prime Recruitment Group | PRG", "PRG connects international employers with skilled, semi-skilled and unskilled Pakistani manpower through a transparent process from demand to deployment.", "/about/");
export default function Page() {
  return <PublicPageClient page="about" />;
}
