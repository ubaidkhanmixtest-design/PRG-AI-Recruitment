
import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";
import data from "@/lib/seoData.json";
type S = (typeof data.services)[number];
export function generateStaticParams() { return data.services.map((s) => ({ slug: s.slug })); }
function find(slug: string): S { return data.services.find((s) => s.slug === slug) as S; }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const s = find(params.slug);
  return pageMeta(`${s.title} from Pakistan | Prime Recruitment Group`, `${s.short} PRG manages sourcing, screening, interviews, documentation and deployment through one transparent process.`, `/services/${s.slug}/`);
}
export default function Page({ params }: { params: { slug: string } }) {
  const s = find(params.slug);
  return (
    <SeoPage eyebrow="PRG Services" title={`${s.title} from Pakistan`} intro={s.short}
      bulletsTitle="What This Service Includes"
      bullets={["Demand review and requirement confirmation", "Candidate sourcing across Pakistan", "Screening, trade testing and shortlisting", "Employer interviews and selection support", "Medical and documentation coordination", "Deployment preparation and follow-up"]}
      body={[s.best, "PRG keeps one clear pipeline for every order: the employer always knows the stage of their demand, and candidates are prepared honestly for the role, the destination and the terms of employment."]}
      faq={[
        ["How do we start?", "Submit a manpower demand through this website or the Employer Portal. PRG reviews it and responds with the next steps."],
        ["Can PRG handle both small and bulk orders?", "Yes — requirements are reviewed case by case, from a few specialists to full project workforce."],
        ["What does PRG charge candidates?", "Candidates should only ever follow the official process. PRG warns candidates never to pay unauthorised persons."],
      ]}
      related={[...data.services.filter((x) => x.slug !== s.slug).map((x) => ({ label: x.title, href: `/services/${x.slug}/` })), { label: "All Countries", href: "/countries/" }]}
    />
  );
}
