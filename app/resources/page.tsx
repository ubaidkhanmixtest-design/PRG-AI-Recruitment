import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("Resources & Guides | Prime Recruitment Group", "Practical checklists and safety guides for employers and candidates hiring or applying through PRG.", "/resources/");
export default function Page() {
  return <PublicPageClient page="resources" />;
}
