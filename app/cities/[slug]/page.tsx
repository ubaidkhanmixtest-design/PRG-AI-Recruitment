
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
type C = (typeof data.cities)[number];
export function generateStaticParams() { return data.cities.map((c) => ({ slug: c.slug })); }
function find(slug: string): C { return data.cities.find((c) => c.slug === slug) as C; }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = find(params.slug);
  return pageMeta(`Recruitment Agency in ${c.name} for Overseas Jobs | Prime Recruitment Group`, `PRG sources and prepares candidates from ${c.name} for overseas employment through the official process — and helps employers hire workforce from ${c.name}.`, `/cities/${c.slug}/`);
}
export default function Page({ params }: { params: { slug: string } }) {
  const c = find(params.slug);
  return (
    <SeoPage eyebrow="Candidate Sourcing — Pakistan" title={`Recruitment Agency in ${c.name}`} intro={`PRG works with candidates and employers connected to ${c.name} — ${c.note}.`}
      bulletsTitle={`Workforce Sourced from ${c.name}`}
      bullets={["Construction and project trades", "Manufacturing and factory workers", "Hospitality and service staff", "Engineering and technical trades", "Drivers, operators and workshop staff", "General workforce for overseas demand"]}
      body={[
        `Candidates from ${c.name} register with PRG through the Candidate Portal, where they can build a profile, upload a CV and follow their application status. PRG screens every candidate against genuine employer demands only.`,
        `Employers benefit from ${c.name} as a sourcing region because PRG coordinates screening, interviews, medical and documentation centrally, keeping the whole process organised and transparent.`,
      ]}
      faq={[
        [`I am a candidate from ${c.name}. How do I apply?`, "Register free on the Candidate Portal, complete your profile and upload your CV. PRG contacts you when a genuine demand matches your profile."],
        ["Does registration guarantee a job?", "No — registration never guarantees a job or a visa. Selection always depends on a genuine employer demand and the employer's criteria."],
        ["Should I pay anyone for a visa?", "Never pay unauthorised persons. Always follow the official process and verify everything with PRG directly."],
      ]}
      related={[...data.cities.filter((x) => x.slug !== c.slug).slice(0, 8).map((x) => ({ label: `Recruitment Agency in ${x.name}`, href: `/cities/${x.slug}/` })), { label: "Candidate Portal", href: "/candidate-portal/" }, { label: "All Countries", href: "/countries/" }]}
    />
  );
}
