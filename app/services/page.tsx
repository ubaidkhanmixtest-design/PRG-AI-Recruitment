
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Our Recruitment Services | Prime Recruitment Group", "Bulk, skilled, semi-skilled, unskilled, project-based and international manpower supply from Pakistan.", "/services/");
export default function Page() {
  return (<SeoPage eyebrow="PRG Services" title="Our Recruitment Services" intro="Six focused services covering every kind of overseas manpower requirement, all run through one transparent process."
    bulletsTitle="Services" bullets={data.services.map((s) => s.title)} body={["Select a service to see what it includes and how to submit your requirement."]} faq={[]}
    related={data.services.map((s) => ({ label: s.title, href: `/services/${s.slug}/` }))} />);
}
