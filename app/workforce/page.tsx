
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Workforce by Country & Industry | Prime Recruitment Group", "Browse PRG workforce pages by destination country and industry — construction, manufacturing, hospitality, engineering and more.", "/workforce/");
export default function Page() {
  return (<SeoPage eyebrow="Workforce Pages" title="Workforce by Country & Industry" intro="Find the exact workforce category you need by combining destination country with industry."
    bulletsTitle="Popular Combinations" bullets={data.combos.slice(0, 12).map((c) => c.slug.replace(/-/g, " "))} body={["Every combination page lists the roles available, the screening focus and how to submit a demand."]} faq={[]}
    related={data.combos.slice(0, 24).map((c) => ({ label: c.slug.replace(/-/g, " "), href: `/workforce/${c.slug}/` }))} />);
}
