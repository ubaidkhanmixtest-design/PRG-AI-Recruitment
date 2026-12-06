
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Industries We Serve | Prime Recruitment Group", "Construction, manufacturing, hospitality, engineering, technical, industrial and general workforce recruitment from Pakistan.", "/industries/");
export default function Page() {
  return (<SeoPage eyebrow="Industries" title="Industries We Serve" intro="PRG recruits across seven industry areas, each with its own roles and screening focus."
    bulletsTitle="Industries" bullets={data.industries.map((i) => i.name)} body={["Select an industry to see the roles PRG recruits and how screening works."]} faq={[]}
    related={data.industries.map((i) => ({ label: i.name, href: `/industries/${i.slug}/` }))} />);
}
