
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";

type C = (typeof data.countries)[number];
export function generateStaticParams() { return data.countries.map((c) => ({ slug: c.slug })); }
function find(slug: string): C { return data.countries.find((c) => c.slug === slug) as C; }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = find(params.slug);
  return pageMeta(`Recruitment Agency in Pakistan for ${c.name} | Prime Recruitment Group`,
    `PRG recruits skilled and general workforce from Pakistan for employers in ${c.name}. Submit your manpower demand and follow a transparent process from screening to deployment.`,
    `/countries/${c.slug}/`);
}
export default function Page({ params }: { params: { slug: string } }) {
  const c = find(params.slug);
  const others = data.countries.filter((x) => x.group === c.group && x.slug !== c.slug).slice(0, 8);
  const combos = data.combos.filter((x) => x.slug.endsWith("-for-" + c.slug)).slice(0, 7);
  return (
    <SeoPage
      eyebrow={`${c.group} Employer Market`}
      flag={`https://flagcdn.com/w80/${c.code}.png`}
      title={`Recruitment Agency in Pakistan for ${c.name}`}
      intro={`Prime Recruitment Group (PRG) helps employers in ${c.name} hire skilled, semi-skilled and general workforce from Pakistan through a clear, documented recruitment process.`}
      bulletsTitle={`Workforce PRG Can Supply for ${c.name}`}
      bullets={["Construction and industrial project workers", "Manufacturing and warehouse workforce", "Hospitality and service staff", "Engineering and technical trades", "Skilled, semi-skilled and general labour", "Bulk and project-based hiring"]}
      body={[
        `Employers in ${c.name} regularly need reliable overseas workforce for construction, manufacturing, hospitality, engineering and general operations. PRG sources candidates from across Pakistan, screens them against the employer's actual job order, and coordinates interviews, medical, documentation and deployment preparation step by step.`,
        `Every requirement for ${c.name} is reviewed against the confirmed demand — positions, quantity, experience, salary and terms — before sourcing begins. This keeps expectations clear on both sides and protects employers and candidates through the official process.`,
      ]}
      faq={[
        [`How can an employer in ${c.name} submit a demand?`, "Use the Submit Manpower Demand form or the Employer Portal on this website, or contact PRG on WhatsApp. You will receive a Demand Reference Number for tracking."],
        ["Does PRG guarantee deployment timelines?", "No honest agency can guarantee timelines — they depend on the employer's job order, documentation and destination-country approvals. PRG keeps the employer informed at every stage."],
        ["Which trades can PRG supply?", "Construction trades, manufacturing and warehouse staff, hospitality teams, engineering and technical trades, and general workforce — matched to the confirmed demand."],
      ]}
      related={[
        ...others.map((o) => ({ label: `Workers for ${o.name}`, href: `/countries/${o.slug}/` })),
        ...combos.map((x) => ({ label: x.slug.replace(/-/g, " "), href: `/workforce/${x.slug}/` })),
        { label: "All Countries", href: "/countries/" },
      ]}
    />
  );
}
