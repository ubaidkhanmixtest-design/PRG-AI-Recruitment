
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
type W = (typeof data.combos)[number];
export function generateStaticParams() { return data.combos.map((c) => ({ slug: c.slug })); }
function find(slug: string): W { return data.combos.find((c) => c.slug === slug) as W; }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const w = find(params.slug);
  const t = `${w.industry} Workers for ${w.country} from Pakistan | Prime Recruitment Group`;
  return pageMeta(t, `Hire ${w.industry.toLowerCase()} workers from Pakistan for ${w.country}: ${w.roles.slice(0, 4).join(", ")} and more. PRG manages screening, interviews, medical, documentation and deployment.`, `/workforce/${w.slug}/`);
}
export default function Page({ params }: { params: { slug: string } }) {
  const w = find(params.slug);
  const country = data.countries.find((c) => c.name === w.country);
  const siblings = data.combos.filter((x) => x.slug.endsWith("-for-" + (country ? country.slug : "")) && x.slug !== w.slug).slice(0, 6);
  return (
    <SeoPage eyebrow={`${w.country} — ${w.industry}`} title={`${w.industry} Workers for ${w.country} from Pakistan`}
      intro={`Employers in ${w.country} can hire ${w.industry.toLowerCase()} workforce from Pakistan through PRG — sourced against your job order and prepared through the full official process.`}
      bulletsTitle={`${w.industry} Roles Available for ${w.country}`} bullets={w.roles}
      body={[`Screening focus: ${w.focus}`, `PRG reviews every ${w.country} requirement before sourcing: positions, quantity, experience, salary and terms. Candidates are then screened, interviewed, medically prepared and documented for deployment.`]}
      faq={[
        [`How do we hire ${w.industry.toLowerCase()} workers for ${w.country}?`, "Submit a manpower demand on this website or through the Employer Portal. PRG reviews the requirement and responds with next steps and a Demand Reference Number."],
        ["Can we interview candidates ourselves?", "Yes — employer interviews are part of the PRG process, in person or online as agreed."],
        ["Are timelines guaranteed?", "Timelines depend on documentation and destination approvals, so they are never guaranteed — PRG keeps you updated at every stage."],
      ]}
      related={[
        ...(country ? [{ label: `Recruitment Agency in Pakistan for ${w.country}`, href: `/countries/${country.slug}/` }] : []),
        { label: `${w.industry} Industry`, href: `/industries/${w.industrySlug}/` },
        ...siblings.map((x) => ({ label: x.slug.replace(/-/g, " "), href: `/workforce/${x.slug}/` })),
      ]}
    />
  );
}
