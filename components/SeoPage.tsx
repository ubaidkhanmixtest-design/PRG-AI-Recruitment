import Link from "next/link";
import { BASE_PATH } from "@/lib/basePath";
import { WHATSAPP_NUMBERS } from "@/lib/whatsapp";
import { WhatsAppChooser } from "@/components/WhatsAppChooser";
import CookieConsent, { CookieSettingsLink } from "@/components/CookieConsent";
import Logo from "@/components/Logo";

export const SITE = "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment";

export function pageMeta(title: string, description: string, path: string) {
  return {
    title,
    description,
    alternates: { canonical: `${SITE}${path}` },
    openGraph: { title, description, url: `${SITE}${path}`, siteName: "Prime Recruitment Group", type: "website" as const },
    robots: { index: true, follow: true },
  };
}

export const PROCESS = [
  ["Employer Submits Demand", "The employer submits the manpower demand with positions, quantity, salary and terms."],
  ["PRG Reviews Requirements", "PRG reviews the job requirements, destination and selection criteria."],
  ["Recruitment & Sourcing", "Suitable candidates are sourced against the confirmed job order."],
  ["Screening & Interviews", "Candidates are screened and interviewed against the employer's criteria."],
  ["Selection & Medical", "Selected candidates complete medical and documentation steps."],
  ["Documentation & Visa", "Visa and official documentation are processed through the proper channels."],
  ["Deployment & Follow-Up", "Workers travel as scheduled and PRG follows up after deployment."],
] as const;

type Related = { label: string; href: string };

export default function SeoPage({
  eyebrow, title, intro, bulletsTitle, bullets, body, related, faq, flag,
}: {
  eyebrow: string; title: string; intro: string; bulletsTitle: string; bullets: string[];
  body: string[]; related: Related[]; faq: [string, string][]; flag?: string;
}) {
  return (
    <main className="min-h-screen bg-white text-[#17202A]">
      <header className="bg-[#07182E] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href={`${BASE_PATH}/`} aria-label="Prime Recruitment Group home"><Logo tone="light" size="compact" /></Link>
          <nav className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link href={`${BASE_PATH}/`} className="hover:text-[#D6B25E]">Home</Link>
            <Link href={`${BASE_PATH}/countries/`} className="hover:text-[#D6B25E]">Countries</Link>
            <Link href={`${BASE_PATH}/services/`} className="hover:text-[#D6B25E]">Services</Link>
            <Link href={`${BASE_PATH}/industries/`} className="hover:text-[#D6B25E]">Industries</Link>
            <Link href={`${BASE_PATH}/about/`} className="hover:text-[#D6B25E]">About</Link>
            <Link href={`${BASE_PATH}/contact/`} className="hover:text-[#D6B25E]">Contact</Link>
            <Link href={`${BASE_PATH}/employer-portal/`} className="hover:text-[#D6B25E]">Employer Portal</Link>
            <Link href={`${BASE_PATH}/candidate-portal/`} className="hover:text-[#D6B25E]">Candidate Portal</Link>
          </nav>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-8">
          {flag && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={flag} alt="" loading="lazy" className="h-10 w-16 rounded-md object-cover ring-1 ring-white/30" />
          )}
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B25E]">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base text-white/80">{intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={`${BASE_PATH}/employers`} className="rounded-full bg-[#B08D57] px-6 py-3 text-sm font-bold text-white hover:bg-[#8C6A2F]">Submit Manpower Demand</Link>
            <WhatsAppChooser triggerClassName="rounded-full border border-white/40 px-6 py-3 text-sm font-bold hover:border-[#D6B25E] hover:text-[#D6B25E]">WhatsApp PRG</WhatsAppChooser>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-black text-[#07182E]">{bulletsTitle}</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {bullets.map((b) => (
            <li key={b} className="rounded-2xl border border-[#E5E9EE] bg-[#F4F6F8] px-5 py-4 font-semibold">{b}</li>
          ))}
        </ul>
        {body.map((p) => (<p key={p.slice(0, 40)} className="mt-6 leading-7 text-[#3D4852]">{p}</p>))}
      </section>

      <section className="bg-[#F4F6F8]">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-black text-[#07182E]">How PRG Recruitment Works</h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS.map(([t, x], i) => (
              <li key={t} className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm font-black text-[#B08D57]">Step {i + 1}</p>
                <p className="mt-1 font-bold text-[#07182E]">{t}</p>
                <p className="mt-1 text-sm text-[#3D4852]">{x}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-black text-[#07182E]">Common Questions</h2>
        <div className="mt-5 space-y-4">
          {faq.map(([q, a]) => (
            <div key={q} className="rounded-2xl border border-[#E5E9EE] p-5">
              <p className="font-bold text-[#07182E]">{q}</p>
              <p className="mt-1 text-sm leading-6 text-[#3D4852]">{a}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 rounded-2xl bg-[#07182E] p-6 text-white">
          <span className="font-bold">Important:</span> All recruitment is subject to a genuine employer demand, destination-country rules and the official recruitment process. PRG never guarantees a job or a visa, and candidates should never pay any unauthorised person.
        </p>
      </section>

      {related.length > 0 && (
        <section className="bg-[#F4F6F8]">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <h2 className="text-2xl font-black text-[#07182E]">Related Pages</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {related.map((r) => (
                <Link key={r.href + r.label} href={`${BASE_PATH}${r.href}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:text-[#8C6A2F]">{r.label}</Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="bg-[#07182E] py-8 text-center text-sm text-white/70">
        Prime Recruitment Group (PRG) — Overseas Manpower Recruitment from Pakistan · WhatsApp {WHATSAPP_NUMBERS.map((n, i) => (<span key={n.display}>{i > 0 && " · "}<a href={n.url} target="_blank" rel="noreferrer" dir="ltr" className="font-bold text-white/90 underline hover:text-[#D6B25E]">{n.display}</a></span>))} · info@prg.com.pk · <CookieSettingsLink className="font-bold text-white/90 underline hover:text-[#D6B25E]" /> · TikTok: <a href="https://www.tiktok.com/@primerecruitmentgroup" target="_blank" rel="noreferrer" className="font-bold text-white/90 underline hover:text-[#D6B25E]">@primerecruitmentgroup</a> · Instagram: <a href="https://www.instagram.com/prime_recruitmentgroup" target="_blank" rel="noreferrer" className="font-bold text-white/90 underline hover:text-[#D6B25E]">prime_recruitmentgroup</a>
      </footer>

      <CookieConsent />
    </main>
  );
}
