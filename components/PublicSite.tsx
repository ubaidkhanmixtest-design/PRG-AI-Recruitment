"use client";
import { useState } from "react";
import { COUNTRIES, TRADES } from "@/lib/data";

const SECTORS = [
  { icon: "🏗️", title: "Construction", text: "Site-ready trades and general workforce for building, infrastructure and project-based hiring." },
  { icon: "🏭", title: "Manufacturing", text: "Production, machine-operation and factory support workers screened for role fit and reliability." },
  { icon: "🏨", title: "Hospitality", text: "Service-focused staff for hotels, restaurants and guest-facing operations." },
  { icon: "👷", title: "Skilled & General Workforce", text: "A broad candidate pool across trades, experience levels and employer requirements." },
];

const MARKETS = ["Saudi Arabia", "Bulgaria", "Serbia", "Turkey", "Other international markets"];

const PROCESS = [
  ["Demand & Job Order", "Share your manpower requirement, trade, quantity, salary and terms."],
  ["Screening & Shortlisting", "Candidates are screened against the job order and shortlisted for employer review."],
  ["Employer Interview", "You interview and select the candidates who best fit your team."],
  ["Medical", "Selected candidates complete the required medical process with status tracking."],
  ["Visa & Protector", "Documentation, visa and protector steps are coordinated and monitored."],
  ["Ticketing & Deployment", "Travel is arranged and workers are deployed with clear stage visibility."],
] as const;

const WHY = [
  ["One clear process", "Every demand moves through defined stages, so your team always knows what happens next."],
  ["AI-assisted matching", "Candidate skills, trade and experience are matched against your vacancy requirements to support faster shortlisting."],
  ["Transparent tracking", "Documents, medical, visa, protector and ticketing stages are tracked in one system."],
  ["Secure coordination", "Employer and candidate information is handled inside a staff-only system with protected access."],
  ["Employer-led selection", "PRG screens and prepares candidates; final selection stays with your company."],
  ["Built for international hiring", "The workflow is designed around overseas employment steps from demand to deployment."],
] as const;

// ===== Our Team (populate when real staff photos arrive) =====
// 1) Put the group photo at public/team/group.jpg and set TEAM_GROUP_PHOTO
//    to "/team/group.jpg".
// 2) Put individual photos in public/team/ (e.g. public/team/staff-1.jpg)
//    and add one entry per person below with their real name/designation.
// Do not add invented names or stock/fake people.
const TEAM_GROUP_PHOTO: string | null = null;
const TEAM_MEMBERS: { name: string; designation: string; photo: string; role?: string }[] = [
  // { name: "Real Name", designation: "Designation", photo: "/team/staff-1.jpg", role: "Short role line" },
];

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-3" aria-label="Prime Recruitment Group home">
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 via-brand-700 to-brand-950 text-sm font-black tracking-tight text-white shadow-lg ring-1 ring-white/30">
        PRG
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-gold ring-2 ring-brand-950" />
      </span>
      <span className="leading-tight">
        <span className={`block text-sm font-black tracking-wide sm:text-base ${light ? "text-white" : "text-brand-950"}`}>PRIME RECRUITMENT GROUP</span>
        <span className={`block text-[11px] font-bold uppercase tracking-[0.22em] ${light ? "text-teal-200" : "text-teal-700"}`}>Overseas Manpower Recruitment</span>
      </span>
    </a>
  );
}

export default function PublicSite({ sb, demoMode = false, onOpenDemo }: { sb: any; demoMode?: boolean; onOpenDemo?: () => void }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const openLogin = () => { setMobileOpen(false); setLoginOpen(true); };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-950/95 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Logo light />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Company profile">
            <a className="nav-link" href="#sectors">Sectors</a>
            <a className="nav-link" href="#markets">Markets</a>
            <a className="nav-link" href="#vision">Vision</a>
            <a className="nav-link" href="#process">Process</a>
            <a className="nav-link" href="#why-prg">Why PRG</a>
            <a className="nav-link" href="#team">Our Team</a>
            <a className="nav-link" href="#demand">Submit Demand</a>
          </nav>
          <div className="flex items-center gap-2">
            {demoMode && onOpenDemo ? (
              <button onClick={onOpenDemo} className="btn-gold hidden sm:inline-flex">Open Staff Demo</button>
            ) : (
              <button onClick={openLogin} className="btn-gold hidden sm:inline-flex">Staff Login</button>
            )}
            <button className="inline-flex min-h-[44px] items-center rounded-xl border border-white/25 px-3 text-sm font-bold text-white lg:hidden"
              onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Toggle menu">☰ Menu</button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="border-t border-white/10 px-4 pb-4 pt-2 lg:hidden" aria-label="Mobile company profile">
            <div className="grid gap-1">
              {[["Sectors", "#sectors"], ["Markets", "#markets"], ["Vision", "#vision"], ["Process", "#process"], ["Why PRG", "#why-prg"], ["Our Team", "#team"], ["Submit Demand", "#demand"]].map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 font-semibold text-white hover:bg-white/10">{label}</a>
              ))}
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="btn-gold mt-2 w-full">Open Staff Demo</button>
                : <button onClick={openLogin} className="btn-gold mt-2 w-full">Staff Login</button>}
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-brand-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(20,184,166,0.38),transparent_34%),radial-gradient(circle_at_88%_10%,rgba(201,162,39,0.28),transparent_30%),linear-gradient(135deg,#061a30_0%,#0b2a4a_52%,#064e4a_100%)]" />
          <GlobalWallpaper />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.12fr_0.88fr] lg:px-8 lg:py-24">
            <div>
              <p className="inline-flex rounded-full border border-teal-300/40 bg-teal-400/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.2em] text-teal-100">
                Pakistan → International Employers
              </p>
              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Hire dependable manpower from Pakistan, <span className="text-teal-300">without the confusion.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                Prime Recruitment Group (PRG) gives companies a professional, transparent route from manpower demand to worker deployment — with structured screening, employer interviews, and clear medical, visa and travel tracking.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#demand" className="btn-gold px-7 text-base">Submit Manpower Demand →</a>
                <a href="#process" className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/35 bg-white/5 px-7 text-base font-bold text-white backdrop-blur hover:bg-white/15">See How It Works</a>
              </div>
              <div className="mt-10 grid gap-3 sm:grid-cols-2">
                {["End-to-end recruitment process", "AI-assisted candidate matching", "Transparent document & visa tracking", "Secure employer coordination"].map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.07] p-4 backdrop-blur">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-400 text-sm font-black text-brand-950">✓</span>
                    <span className="font-semibold text-slate-100">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <aside className="relative self-center rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-premium backdrop-blur-xl sm:p-7" aria-label="Recruitment journey summary">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold">Employer Journey</p>
                  <h2 className="mt-2 text-2xl font-black">Demand to deployment</h2>
                </div>
                <span className="rounded-full bg-teal-400/15 px-3 py-1 text-xs font-bold text-teal-100 ring-1 ring-teal-300/30">6 clear stages</span>
              </div>
              <ol className="mt-6 space-y-3">
                {PROCESS.map(([title], i) => (
                  <li key={title} className="flex items-center gap-3 rounded-2xl bg-brand-950/45 p-3 ring-1 ring-white/10">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-700 font-black text-white">{i + 1}</span>
                    <span className="font-bold text-slate-50">{title}</span>
                    {i < PROCESS.length - 1 && <span className="ml-auto text-teal-300">↓</span>}
                  </li>
                ))}
              </ol>
              <a href="#demand" className="btn-primary mt-6 w-full bg-teal-500 text-base hover:bg-teal-400">Start With Your Demand</a>
              <p className="mt-3 text-center text-xs leading-5 text-slate-300">Tell us the trade, quantity and terms. PRG will review the requirement and coordinate the next step.</p>
            </aside>
          </div>
        </section>

        {/* Sectors */}
        <section id="sectors" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <p className="eyebrow">Workforce Sectors</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Manpower for the industries that build, produce and serve.</h2>
            <p className="mt-4 leading-7 text-slate-600">Share your job order and required skills. Candidates are screened and shortlisted against your actual vacancy — not sent at random.</p>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {SECTORS.map((sector) => (
              <article key={sector.title} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-premium">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-900 to-teal-700 text-2xl shadow-md">{sector.icon}</div>
                <h3 className="mt-5 text-xl font-black text-brand-950">{sector.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{sector.text}</p>
                <a href="#demand" className="mt-5 inline-flex font-extrabold text-teal-700 group-hover:text-teal-900">Request this workforce →</a>
              </article>
            ))}
          </div>
        </section>

        {/* Markets */}
        <section id="markets" className="scroll-mt-24 bg-white py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="eyebrow">International Markets</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Focused on employers across key overseas markets.</h2>
              <p className="mt-4 leading-7 text-slate-600">PRG supports manpower demand for Saudi Arabia, Bulgaria, Serbia, Turkey and other international markets, with a process designed for cross-border coordination.</p>
              <a href="#demand" className="btn-navy mt-7">Discuss Your Requirement</a>
            </div>
            <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 p-6 text-white shadow-premium sm:p-8">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-teal-300/25" />
              <div className="absolute -right-6 -top-6 h-36 w-36 rounded-full border border-gold/30" />
              <p className="relative text-xs font-extrabold uppercase tracking-[0.22em] text-gold">Employer Markets</p>
              <div className="relative mt-6 flex flex-wrap gap-3">
                {MARKETS.map((market) => (
                  <span key={market} className="rounded-full border border-white/20 bg-white/10 px-4 py-2.5 font-bold text-white backdrop-blur">● {market}</span>
                ))}
              </div>
              <div className="relative mt-8 rounded-2xl bg-white/[0.08] p-5 ring-1 ring-white/12">
                <h3 className="font-black">One requirement. One coordinated pipeline.</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">Demand, shortlisting, interviews, medical, visa, protector, ticketing and deployment stay connected in a single workflow.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Vision, mission and values */}
        <section id="vision" className="relative scroll-mt-24 overflow-hidden bg-brand-950 py-16 text-white lg:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(20,184,166,.38),transparent_34%),radial-gradient(circle_at_92%_92%,rgba(201,162,39,.28),transparent_32%),linear-gradient(135deg,#061a30,#0b2a4a_55%,#064e4a)]" />
          <GlobalWallpaper subtle />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-gold">Our Vision</p>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                A trusted bridge between international employers and Pakistan’s skilled workforce.
              </h2>
              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-slate-200 sm:text-lg">
                To become a trusted bridge between international employers and Pakistan’s skilled workforce — known for transparency, professionalism and dependable manpower solutions.
              </p>
            </div>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              <article className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-7 shadow-premium backdrop-blur">
                <span className="text-3xl" aria-hidden="true">🎯</span>
                <h3 className="mt-4 text-xl font-black">Our Mission</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">Connect employers with suitable skilled and general workers through a clear, technology-supported process from demand to deployment.</p>
              </article>
              <article className="rounded-[2rem] border border-gold/30 bg-gradient-to-br from-gold/20 to-white/[0.07] p-7 shadow-premium backdrop-blur">
                <span className="text-3xl" aria-hidden="true">🌍</span>
                <h3 className="mt-4 text-xl font-black">Our Vision</h3>
                <p className="mt-3 text-sm leading-7 text-slate-200">Employers choose PRG with confidence, and workers begin overseas employment through a professional, transparent and well-coordinated journey.</p>
              </article>
              <article className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-7 shadow-premium backdrop-blur">
                <span className="text-3xl" aria-hidden="true">🤝</span>
                <h3 className="mt-4 text-xl font-black">Our Values</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {["Trust", "Transparency", "Professionalism", "Worker Welfare", "Long-Term Partnerships"].map((value) => (
                    <li key={value} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-extrabold text-teal-50 ring-1 ring-white/15">{value}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Simple, Professional Process</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">You approve the workers. PRG coordinates the journey.</h2>
            <p className="mt-4 leading-7 text-slate-600">A clear six-step process keeps employers informed and candidates moving toward deployment.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {PROCESS.map(([title, text], i) => (
              <article key={title} className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <span className="absolute -right-2 -top-5 text-7xl font-black text-slate-100">{i + 1}</span>
                <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 font-black text-white shadow-md">{i + 1}</span>
                <h3 className="relative mt-5 text-lg font-black text-brand-950">{title}</h3>
                <p className="relative mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Why PRG */}
        <section id="why-prg" className="scroll-mt-24 bg-gradient-to-br from-brand-950 via-brand-900 to-teal-950 py-16 text-white lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold">Why Companies Choose PRG</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Professional coordination, visible progress, confident decisions.</h2>
              <p className="mt-4 leading-7 text-slate-300">PRG combines structured recruitment operations with AI-assisted matching and secure tracking, so employers can focus on selecting the right people.</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {WHY.map(([title, text]) => (
                <article key={title} className="rounded-3xl border border-white/12 bg-white/[0.07] p-6 backdrop-blur transition hover:bg-white/[0.11]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-black text-brand-950">✓</span>
                  <h3 className="mt-4 text-lg font-black">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Our Team */}
        <section id="team" className="scroll-mt-24 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow">Our Team</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Meet the PRG Team</h2>
              <p className="mt-4 leading-7 text-slate-600">A dedicated recruitment team coordinating employers, candidates, documentation and deployment with professionalism and care.</p>
            </div>

            <div className="relative mt-10 overflow-hidden rounded-[2rem] bg-brand-950 shadow-premium ring-1 ring-slate-200">
              {TEAM_GROUP_PHOTO ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={TEAM_GROUP_PHOTO} alt="Prime Recruitment Group team group photo" loading="lazy"
                  className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]" />
              ) : (
                <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden sm:aspect-[21/9]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(20,184,166,.45),transparent_36%),radial-gradient(circle_at_90%_90%,rgba(201,162,39,.35),transparent_34%),linear-gradient(135deg,#061a30,#0b2a4a_58%,#064e4a)]" />
                  <GlobalWallpaper subtle />
                  <div className="relative px-6 text-center text-white">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-3xl ring-1 ring-white/25 backdrop-blur" aria-hidden="true">👥</span>
                    <h3 className="mt-5 text-2xl font-black sm:text-3xl">Prime Recruitment Group Team</h3>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Our team photo will be featured here. Behind every demand is a coordinated team working from screening to deployment.</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 to-transparent p-6 pt-16 text-white">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold">Prime Recruitment Group</p>
                <p className="mt-1 font-bold">Professional people. Clear process. Dependable coordination.</p>
              </div>
            </div>

            {TEAM_MEMBERS.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {TEAM_MEMBERS.map((member) => (
                  <article key={`${member.name}-${member.photo}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-premium">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={member.photo} alt={`${member.name}, ${member.designation} at Prime Recruitment Group`} loading="lazy"
                      className="aspect-[4/5] w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]" />
                    <div className="p-5">
                      <h3 className="text-lg font-black text-brand-950">{member.name}</h3>
                      <p className="mt-1 text-sm font-extrabold uppercase tracking-wide text-teal-700">{member.designation}</p>
                      {member.role && <p className="mt-2 text-sm leading-6 text-slate-600">{member.role}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Demand form */}
        <section id="demand" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="relative overflow-hidden bg-brand-950 p-7 text-white sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(20,184,166,.4),transparent_36%),radial-gradient(circle_at_90%_90%,rgba(201,162,39,.3),transparent_34%)]" />
              <GlobalWallpaper subtle />
              <div className="relative">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold">For Employers</p>
                <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Submit your manpower demand with confidence.</h2>
                <p className="mt-4 leading-7 text-slate-300">Complete the short form with your company, trade, worker quantity and offered terms. PRG will review the requirement and coordinate the next step.</p>
                <ul className="mt-8 space-y-4 text-sm">
                  {["No complicated first step — just your requirement", "Screening and shortlisting against your job order", "Employer interview before final selection", "Clear tracking through medical, visa and deployment"].map((item) => (
                    <li key={item} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-400 font-black text-brand-950">✓</span><span className="leading-6 text-slate-100">{item}</span></li>
                  ))}
                </ul>
                <div className="mt-10 border-t border-white/15 pt-6">
                  <p className="text-sm text-slate-300">Already working with PRG?</p>
                  {demoMode && onOpenDemo
                    ? <button onClick={onOpenDemo} className="mt-2 font-extrabold text-gold hover:text-white">Open Staff Demo →</button>
                    : <button onClick={openLogin} className="mt-2 font-extrabold text-gold hover:text-white">Staff Login →</button>}
                </div>
              </div>
            </div>
            <DemandForm sb={sb} demoMode={demoMode} />
          </div>
        </section>
      </main>

      <footer className="bg-brand-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-6">Overseas manpower recruitment from Pakistan with a transparent process from demand to deployment.</p>
          </div>
          <div>
            <h3 className="font-black text-white">Sectors</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {SECTORS.map((s) => <li key={s.title}>{s.title}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="font-black text-white">Markets & Access</h3>
            <p className="mt-4 text-sm leading-6">{MARKETS.join(" • ")}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#demand" className="btn-gold">Submit Demand</a>
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="inline-flex min-h-[44px] items-center rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10">Staff Demo</button>
                : <button onClick={openLogin} className="inline-flex min-h-[44px] items-center rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10">Staff Login</button>}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-slate-400">© Prime Recruitment Group (PRG). Employer and candidate information is handled securely.</div>
      </footer>

      {loginOpen && <StaffLogin sb={sb} close={() => setLoginOpen(false)} />}
    </div>
  );
}

function GlobalWallpaper({ subtle = false }: { subtle?: boolean }) {
  // Layered CSS/SVG wallpaper: global connection arcs, dotted routes and a
  // construction skyline silhouette. No image files, so it loads instantly.
  const dots = [
    [90,150],[150,118],[225,142],[310,105],[405,128],[505,92],[610,118],[715,86],[825,112],[935,82],[1045,108],[1150,88],[1260,120],
    [130,225],[255,205],[390,228],[530,196],[675,220],[820,190],[965,214],[1110,188],[1245,216],
  ] as const;
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${subtle ? "opacity-35" : "opacity-70"}`}
      viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="prgArc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2dd4bf" stopOpacity="0" />
          <stop offset="0.5" stopColor="#2dd4bf" stopOpacity="0.75" />
          <stop offset="1" stopColor="#c9a227" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="prgSkyline" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b2a4a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#020b18" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#prgArc)" strokeWidth="2">
        <path d="M70 250 C360 60 620 330 900 130 S1280 90 1400 210" strokeDasharray="3 10" />
        <path d="M-40 360 C300 170 560 430 860 240 S1240 190 1480 330" strokeDasharray="2 12" opacity="0.7" />
        <path d="M180 120 C470 300 760 40 1080 210 S1340 300 1460 240" opacity="0.45" />
      </g>
      <g fill="#99f6e4">
        {dots.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={i % 4 === 0 ? 4 : 2.4} opacity={i % 3 === 0 ? 0.85 : 0.45} />)}
      </g>
      <g fill="#c9a227">
        <circle cx="720" cy="190" r="7" opacity="0.95" />
        <circle cx="720" cy="190" r="18" fill="none" stroke="#c9a227" strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="1080" cy="210" r="5" opacity="0.9" />
        <circle cx="310" cy="105" r="5" opacity="0.9" />
      </g>
      {/* Construction skyline + crane silhouettes along the bottom edge */}
      <g fill="url(#prgSkyline)">
        <path d="M0 760 V650 H90 V590 H155 V670 H235 V545 H320 V635 H405 V575 H470 V680 H560 V520 H650 V645 H735 V585 H820 V675 H905 V555 H990 V640 H1075 V600 H1150 V690 H1240 V565 H1325 V650 H1440 V760 Z" />
      </g>
      <g stroke="#020b18" strokeOpacity="0.75" strokeWidth="7" strokeLinecap="round">
        <path d="M585 520 V390 M470 405 H760 M585 390 L700 405 M700 405 V455" fill="none" />
        <path d="M1175 600 V475 M1080 488 H1305 M1175 475 L1265 488 M1265 488 V530" fill="none" />
      </g>
      <g fill="#facc15" opacity="0.55">
        {Array.from({ length: 42 }).map((_, i) => (
          <rect key={i} x={45 + (i * 67) % 1360} y={585 + (i * 29) % 105} width="7" height="10" rx="1" />
        ))}
      </g>
    </svg>
  );
}

function DemandForm({ sb, demoMode }: { sb: any; demoMode: boolean }) {
  const [form, setForm] = useState({
    companyName: "", country: "", contactPerson: "", email: "", phone: "",
    trade: "", workers: "", salaryOffered: "", requirements: "", websiteUrl: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: any) => {
    e.preventDefault();
    setError(""); setSuccess("");
    const workers = Number(form.workers);
    if (!form.companyName.trim() || !form.country || !form.contactPerson.trim() || !form.email.trim() || !form.phone.trim() || !form.trade || !form.workers) {
      setError("Please complete all required fields marked with *.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid business email address.");
      return;
    }
    if (!Number.isInteger(workers) || workers < 1 || workers > 100000) {
      setError("Number of workers must be a whole number of at least 1.");
      return;
    }
    // Honeypot: real employers never see or fill this field.
    if (form.websiteUrl.trim()) {
      setSuccess("Thank you. Your manpower demand has been received for review.");
      return;
    }
    if (demoMode || !sb) {
      setSuccess("Demo mode: your demand form is valid, but it was not sent because this preview is not connected to the live database.");
      return;
    }
    setBusy(true);
    const { error: insertError } = await sb.from("employer_inquiries").insert({
      company_name: form.companyName.trim(),
      country: form.country,
      contact_person: form.contactPerson.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      trade: form.trade,
      workers,
      salary_offered: form.salaryOffered.trim() || null,
      requirements: form.requirements.trim() || null,
      status: "New",
      source: "website",
    });
    setBusy(false);
    if (insertError) {
      setError("We could not submit your demand just now. The form may still be activating — please try again shortly.");
      return;
    }
    setSuccess("Thank you. Your manpower demand has been received. PRG will review your requirement and coordinate the next step.");
    setForm({ companyName: "", country: "", contactPerson: "", email: "", phone: "", trade: "", workers: "", salaryOffered: "", requirements: "", websiteUrl: "" });
  };

  return (
    <form onSubmit={submit} className="p-6 sm:p-10" noValidate>
      <p className="eyebrow">Manpower Demand Form</p>
      <h3 className="mt-2 text-2xl font-black text-brand-950">Tell us who you need to hire</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">Fields marked * are required. Your information is used to review and respond to this manpower requirement.</p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="companyName">Company Name *</label>
          <input id="companyName" required value={form.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Your company name" autoComplete="organization" />
        </div>
        <div>
          <label htmlFor="country">Country *</label>
          <select id="country" required value={form.country} onChange={(e) => set("country", e.target.value)}>
            <option value="">— Select country —</option>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            <option>Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="contactPerson">Contact Person *</label>
          <input id="contactPerson" required value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} placeholder="Full name" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="email">Business Email *</label>
          <input id="email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" autoComplete="email" />
        </div>
        <div>
          <label htmlFor="phone">Phone / WhatsApp *</label>
          <input id="phone" type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="Include country code" autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="trade">Trade / Category *</label>
          <select id="trade" required value={form.trade} onChange={(e) => set("trade", e.target.value)}>
            <option value="">— Select trade —</option>
            {TRADES.map((t) => <option key={t}>{t}</option>)}
            <option>Multiple trades</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="workers">Number of Workers *</label>
          <input id="workers" type="number" min="1" max="100000" step="1" required value={form.workers} onChange={(e) => set("workers", e.target.value)} placeholder="e.g. 25" inputMode="numeric" />
        </div>
        <div>
          <label htmlFor="salaryOffered">Salary Offered</label>
          <input id="salaryOffered" value={form.salaryOffered} onChange={(e) => set("salaryOffered", e.target.value)} placeholder="e.g. SAR 1,800 + overtime" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="requirements">Requirements / Message</label>
          <textarea id="requirements" rows={5} value={form.requirements} onChange={(e) => set("requirements", e.target.value)}
            placeholder="Experience, skills, contract duration, accommodation, food, transport, joining timeline, or any other requirement…" />
        </div>
        {/* Honeypot anti-spam field: hidden from people, tempting to bots. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="websiteUrl">Website</label>
          <input id="websiteUrl" tabIndex={-1} autoComplete="off" value={form.websiteUrl} onChange={(e) => set("websiteUrl", e.target.value)} />
        </div>
      </div>

      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">⚠️ {error}</div>}
      {success && <div role="status" className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">✅ {success}</div>}

      <button disabled={busy} className="btn-primary mt-7 w-full px-7 text-base sm:w-auto">
        {busy ? "Submitting demand…" : "Submit Manpower Demand →"}
      </button>
      <p className="mt-4 text-xs leading-5 text-slate-500">By submitting, you ask PRG to review this manpower requirement and contact your company about the next step.</p>
    </form>
  );
}

function StaffLogin({ sb, close }: { sb: any; close: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const submit = async (e: any) => {
    e.preventDefault(); setBusy(true); setMsg("");
    if (!sb) { setMsg("Staff login is available on the live connected site."); setBusy(false); return; }
    if (mode === "in") {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Account created. Check your email to confirm, then sign in.");
    }
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-950/80 p-4 backdrop-blur-sm sm:items-center" onClick={close} role="dialog" aria-modal="true" aria-label="Staff login">
      <form onSubmit={submit} className="w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-premium" onClick={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden bg-brand-950 p-7 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(20,184,166,.45),transparent_38%),radial-gradient(circle_at_95%_100%,rgba(201,162,39,.35),transparent_36%)]" />
          <GlobalWallpaper subtle />
          <button type="button" onClick={close} aria-label="Close staff login" className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl font-bold text-white hover:bg-white/20">×</button>
          <div className="relative">
            <Logo light />
            <h2 className="mt-6 text-2xl font-black">{mode === "in" ? "Welcome back" : "Create staff account"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Secure access for authorized PRG staff managing employers, candidates and deployments.</p>
          </div>
        </div>
        <div className="p-7">
          <div className="space-y-5">
            <div>
              <label htmlFor="staffEmail">Email</label>
              <input id="staffEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="staff email" />
            </div>
            <div>
              <label htmlFor="staffPassword">Password</label>
              <input id="staffPassword" type="password" required minLength={6} value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Your password" />
            </div>
          </div>
          {msg && <div role="alert" className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">{msg}</div>}
          <button disabled={busy} className="btn-primary mt-6 w-full text-base">
            {busy ? "Please wait…" : mode === "in" ? "Sign in securely →" : "Create account →"}
          </button>
          <button type="button" className="mt-4 w-full text-sm font-extrabold text-teal-800 hover:text-brand-900"
            onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
            {mode === "in" ? "No account yet? Create one" : "Already have an account? Sign in"}
          </button>
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-center text-xs leading-5 text-slate-500">Authorized PRG staff only. Candidate and employer data is confidential.</p>
        </div>
      </form>
    </div>
  );
}
