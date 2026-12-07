import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Industries We Serve | Prime Recruitment Group", "Construction, manufacturing, hospitality, engineering, technical, industrial and general workforce recruitment from Pakistan.", "/industries/");
export default function Page() {
  return (
    <PublicPageClient
      page="industries"
      hub={{
        title: "All Industries",
        intro: "Select an industry to see the roles PRG recruits and how screening works.",
        links: data.industries.map((i) => ({ label: i.name, href: `/industries/${i.slug}/` })),
      }}
    />
  );
}
