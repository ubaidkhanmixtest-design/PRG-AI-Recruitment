
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
export const metadata: Metadata = pageMeta("Recruitment Across Pakistan | Prime Recruitment Group", "PRG sources candidates from Rawalpindi, Islamabad, Lahore, Karachi, Peshawar and cities across Pakistan for overseas employment.", "/cities/");
export default function Page() {
  return (<SeoPage eyebrow="Sourcing Regions" title="Recruitment Across Pakistan" intro="PRG sources and prepares candidates from major cities and regions across Pakistan."
    bulletsTitle="Cities" bullets={data.cities.map((c) => c.name)} body={["Select a city to see how candidates there can register and how employers can hire from that region."]} faq={[]}
    related={data.cities.map((c) => ({ label: c.name, href: `/cities/${c.slug}/` }))} />);
}
