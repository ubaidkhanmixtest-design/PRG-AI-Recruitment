import { BASE_PATH } from "@/lib/basePath";
import { WHATSAPP_NUMBERS } from "@/lib/whatsapp";
import { WhatsAppChooser } from "@/components/WhatsAppChooser";
import { TIKTOK_URL, INSTAGRAM_URL, TikTokIcon, InstagramIcon } from "@/components/SocialIcons";
import CookieConsent, { CookieSettingsLink } from "@/components/CookieConsent";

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
  eyebrow, title, intro, bulletsTitle, bullets, body, related, faq, flag, banner,
}: {
  eyebrow: string; title: string; intro: string; bulletsTitle: string; bullets: string[];
  body: string[]; related: Related[]; faq: [string, string][]; flag?: string;
  banner?: { src: string; alt: string; position?: string };
}) {
  return (
    <main className="min-h-screen bg-white text-[#17202A]">
      <header className="border-b border-[#E5E9EE] bg-white text-[#07182E]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <a href={`${BASE_PATH}/`} aria-label="Prime Recruitment Group home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE_PATH}/prg-logo.svg`} alt="Prime Recruitment Group" className="h-11 w-auto" />
          </a>
          <nav className="flex flex-wrap gap-4 text-sm font-semibold">
            <a href={`${BASE_PATH}/`} className="hover:text-[#D6B25E]">Home</a>
            <a href={`${BASE_PATH}/countries/`} className="hover:text-[#D6B25E]">Countries</a>
            <a href={`${BASE_PATH}/services/`} className="hover:text-[#D6B25E]">Services</a>
            <a href={`${BASE_PATH}/industries/`} className="hover:text-[#D6B25E]">Industries</a>
            <a href={`${BASE_PATH}/about/`} className="hover:text-[#D6B25E]">About</a>
            <a href={`${BASE_PATH}/contact/`} className="hover:text-[#D6B25E]">Contact</a>
            <a href={`${BASE_PATH}/employer-portal/`} className="hover:text-[#D6B25E]">Employer Portal</a>
            <a href={`${BASE_PATH}/candidate-portal/`} className="hover:text-[#D6B25E]">Candidate Portal</a>
          </nav>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-8">
          {flag && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={flag} alt="" loading="lazy" className="h-10 w-16 rounded-md object-cover ring-1 ring-[#E5E9EE]" />
          )}
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B25E]">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base text-[#3D4852]">{intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`${BASE_PATH}/employers`} className="rounded-full bg-[#B08D57] px-6 py-3 text-sm font-bold text-white hover:bg-[#8C6A2F]">Submit Manpower Demand</a>
            <WhatsAppChooser triggerClassName="rounded-full border border-[#07182E]/30 px-6 py-3 text-sm font-bold text-[#07182E] hover:border-[#B08D57] hover:text-[#8C6A2F]">WhatsApp PRG</WhatsAppChooser>
          </div>
          {banner && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={banner.src} alt={banner.alt} loading="lazy" decoding="async" style={{ objectPosition: banner.position ?? "center" }} className="mt-8 h-56 w-full rounded-3xl object-cover ring-1 ring-[#E5E9EE] sm:h-72" />
          )}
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
        <p className="mt-8 rounded-2xl bg-[#FBF8F1] p-6 text-[#07182E] ring-1 ring-[#B08D57]/40">
          <span className="font-bold">Important:</span> All recruitment is subject to a genuine employer demand, destination-country rules and the official recruitment process. PRG never guarantees a job or a visa, and candidates should never pay any unauthorised person.
        </p>
      </section>

      {related.length > 0 && (
        <section className="bg-[#F4F6F8]">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <h2 className="text-2xl font-black text-[#07182E]">Related Pages</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {related.map((r) => (
                <a key={r.href + r.label} href={`${BASE_PATH}${r.href}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:text-[#8C6A2F]">{r.label}</a>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="border-t border-[#E5E9EE] bg-white py-8 text-center text-sm text-[#3D4852]">
        Prime Recruitment Group (PRG) — Overseas Manpower Recruitment from Pakistan · WhatsApp {WHATSAPP_NUMBERS.map((n, i) => (<span key={n.display}>{i > 0 && " · "}<a href={n.url} target="_blank" rel="noreferrer" dir="ltr" className="font-bold text-[#07182E] underline hover:text-[#8C6A2F]">{n.display}</a></span>))} · info@prg.com.pk · <CookieSettingsLink className="font-bold text-[#07182E] underline hover:text-[#8C6A2F]" />
        <span className="mt-4 flex items-center justify-center gap-2 text-[#07182E]"><span>Follow us:</span><a href={TIKTOK_URL} target="_blank" rel="noreferrer" aria-label="PRG on TikTok" title="PRG on TikTok" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B08D57]/10 text-[#07182E] transition hover:bg-[#D6B25E] hover:text-[#07182E]"><TikTokIcon className="h-5 w-5" /></a><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="PRG on Instagram" title="PRG on Instagram" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B08D57]/10 text-[#07182E] transition hover:bg-[#D6B25E] hover:text-[#07182E]"><InstagramIcon className="h-5 w-5" /></a></span>
      </footer>

      <CookieConsent />
    </main>
  );
}
