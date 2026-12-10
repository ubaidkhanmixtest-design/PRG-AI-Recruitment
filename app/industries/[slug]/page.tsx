
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
import { INDUSTRY_IMAGES } from "@/lib/industryImages";
type I = (typeof data.industries)[number];
export function generateStaticParams() { return data.industries.map((s) => ({ slug: s.slug })); }
function find(slug: string): I { return data.industries.find((s) => s.slug === slug) as I; }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const i = find(params.slug);
  return pageMeta(`${i.name} Manpower Recruitment from Pakistan | Prime Recruitment Group`, `PRG supplies ${i.name.toLowerCase()} workforce from Pakistan: ${i.roles.slice(0, 4).join(", ")} and more — screened against your job order.`, `/industries/${i.slug}/`);
}
export default function Page({ params }: { params: { slug: string } }) {
  const i = find(params.slug);
  const combos = data.combos.filter((x) => x.industrySlug === i.slug).slice(0, 12);
  return (
    <SeoPage eyebrow="Industries We Serve" title={`${i.name} Manpower from Pakistan`} intro={`PRG recruits and prepares ${i.name.toLowerCase()} workforce from Pakistan for international employers, matched role by role to the confirmed job order.`}
      banner={INDUSTRY_IMAGES[i.slug]}
      bulletsTitle={`Roles PRG Recruits — ${i.name}`} bullets={i.roles}
      body={[`Screening focus for ${i.name.toLowerCase()}: ${i.focus}`, "Candidates are sourced from across Pakistan, screened and shortlisted against the employer's criteria, and prepared through medical, documentation and deployment steps."]}
      faq={[
        [`Can PRG supply a full ${i.name.toLowerCase()} team?`, "Yes — requirements are reviewed case by case, from individual specialists to complete project teams."],
        ["How are candidates screened?", "Screening covers experience, trade ability where relevant, document readiness and the employer's selection criteria, followed by employer interviews."],
        ["How do we submit a requirement?", "Use the demand form or Employer Portal on this website, or contact PRG on WhatsApp."],
      ]}
      related={[...combos.map((x) => ({ label: x.slug.replace(/-/g, " "), href: `/workforce/${x.slug}/` })), ...data.industries.filter((x) => x.slug !== i.slug).map((x) => ({ label: x.name, href: `/industries/${x.slug}/` }))]}
    />
  );
}
