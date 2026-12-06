
import type { Metadata } from "next";
import Link from "next/link";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import { BASE_PATH } from "@/lib/basePath";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Countries We Recruit For | Prime Recruitment Group", "PRG recruits workforce from Pakistan for employers across the Gulf, Europe, Malaysia, Turkey and South Africa.", "/countries/");
export default function Page() {
  return (
    <SeoPage eyebrow="International Markets" title="Countries We Recruit For"
      intro="PRG supplies workforce from Pakistan to employers across the complete Gulf, all of Europe, Malaysia, Turkey and South Africa — subject to employer demand, destination rules and the official recruitment process."
      bulletsTitle="All Destination Countries" bullets={data.countries.map((c) => c.name)}
      body={["Select a country to see the workforce categories PRG can supply, how the recruitment process works, and how to submit a manpower demand."]}
      faq={[]} related={data.countries.slice(0, 20).map((c) => ({ label: c.name, href: `/countries/${c.slug}/` }))} />
  );
}
