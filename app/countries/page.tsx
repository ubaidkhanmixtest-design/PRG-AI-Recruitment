import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Countries We Recruit For | Prime Recruitment Group", "PRG recruits workforce from Pakistan for employers across the Gulf, Europe, Malaysia, Turkey and South Africa.", "/countries/");
export default function Page() {
  return (
    <PublicPageClient
      page="countries"
      hub={{
        title: "All Destination Countries",
        intro: "Target markets PRG can support, subject to employer demand, destination rules and the official recruitment process. Deployment is never guaranteed for any country.",
        links: data.countries.map((c) => ({ label: c.name, href: `/countries/${c.slug}/` })),
      }}
    />
  );
}
