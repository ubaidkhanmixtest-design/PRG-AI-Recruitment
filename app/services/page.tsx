import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Our Recruitment Services | Prime Recruitment Group", "Bulk, skilled, semi-skilled, unskilled, project-based and international manpower supply from Pakistan.", "/services/");
export default function Page() {
  return (
    <PublicPageClient
      page="services"
      hub={{
        title: "All Recruitment Services",
        intro: "Select a service to see what it includes and how to submit your requirement.",
        links: data.services.map((s) => ({ label: s.title, href: `/services/${s.slug}/` })),
      }}
    />
  );
}
