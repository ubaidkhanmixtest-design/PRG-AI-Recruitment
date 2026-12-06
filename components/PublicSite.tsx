"use client";
import { useState } from "react";
import { COUNTRIES, TRADES } from "@/lib/data";
import Logo from "@/components/Logo";
import { InstallAppButton } from "@/components/InstallPrompt";

const SERVICES = [
  {
    id: "bulk-manpower",
    icon: "01",
    title: "Bulk Manpower Supply",
    summary: "Structured hiring for project, factory, hospitality and general workforce requirements.",
    detail: "Share the trade, quantity, salary, benefits and joining timeline. PRG organises the demand into a clear recruitment pipeline so screening, interviews and deployment preparation stay connected.",
    checklist: ["Demand and job-order review", "Trade and quantity planning", "Shortlist coordination", "Stage-by-stage progress visibility"],
  },
  {
    id: "screening",
    icon: "02",
    title: "Screening & Trade Testing",
    summary: "Candidates are checked against the actual vacancy before employer review.",
    detail: "PRG reviews trade background, experience and job fit, then prepares a focused shortlist. Where a role needs practical verification, trade-testing requirements can be coordinated as part of the selection process.",
    checklist: ["Experience and skills review", "AI-assisted vacancy matching", "Document-readiness check", "Focused employer shortlist"],
  },
  {
    id: "interviews",
    icon: "03",
    title: "Interview Coordination",
    summary: "Employer-led selection with organised candidate scheduling and feedback.",
    detail: "Your company keeps final selection control. PRG coordinates candidate availability, interview order and result follow-up so decision-making is faster and clearer.",
    checklist: ["Candidate scheduling", "Online or in-person coordination", "Selection result tracking", "Next-step guidance for selected workers"],
  },
  {
    id: "documentation",
    icon: "04",
    title: "Documentation, Medical & Visa Support",
    summary: "Selected candidates move through required checks with visible status tracking.",
    detail: "Document collection, medical progress, visa steps and protector processing are monitored in one workflow, helping employers and candidates understand what is complete and what remains.",
    checklist: ["Candidate document checklist", "Medical status tracking", "Visa-stage coordination", "Protector-process monitoring"],
  },
  {
    id: "deployment",
    icon: "05",
    title: "Deployment Support",
    summary: "Ticketing and joining preparation coordinated after selection and approvals.",
    detail: "Once the required stages are complete, travel preparation and deployment updates are coordinated so employers can plan receiving workers with fewer surprises.",
    checklist: ["Ticketing-stage tracking", "Joining-date coordination", "Candidate travel guidance", "Deployment status visibility"],
  },
] as const;

const SECTORS = [
  {
    icon: "◆",
    title: "Construction",
    text: "Site-ready trades and general workforce for building, infrastructure and project-based hiring.",
    roles: ["Mason", "Steel Fixer", "Carpenter", "Welder", "Electrician", "Helper"],
    focus: "Trade experience, site readiness, safety awareness and physical job fit.",
  },
  {
    icon: "⬢",
    title: "Manufacturing",
    text: "Production, machine-operation and factory support workers screened for role fit and reliability.",
    roles: ["Machine Operator", "Production Worker", "Packer", "Quality Helper", "Technician", "Cleaner"],
    focus: "Machine familiarity, shift readiness, consistency and workplace discipline.",
  },
  {
    icon: "✦",
    title: "Hospitality",
    text: "Service-focused staff for hotels, restaurants and guest-facing operations.",
    roles: ["Waiter", "Cook", "Kitchen Helper", "Housekeeping", "Cleaner", "Service Staff"],
    focus: "Customer service, presentation, communication and service experience.",
  },
  {
    icon: "⬣",
    title: "Skilled & General Workforce",
    text: "A broad candidate pool across trades, experience levels and employer requirements.",
    roles: ["Driver", "Plumber", "Painter", "HVAC Technician", "General Worker", "Helper"],
    focus: "Verified experience, adaptability, document readiness and employer requirements.",
  },
] as const;

const MARKETS = [
  { name: "Saudi Arabia", region: "Gulf employer market", text: "Manpower demand coordination for construction, operations, hospitality and general workforce roles." },
  { name: "Bulgaria", region: "European employer market", text: "Structured candidate screening and deployment preparation for Bulgarian employer requirements." },
  { name: "Serbia", region: "European employer market", text: "Trade-focused recruitment coordination for Serbian projects and operating businesses." },
  { name: "Turkey", region: "Regional employer market", text: "Workforce coordination for hospitality, manufacturing, construction and service requirements." },
  { name: "Other International Markets", region: "Employer-led requirements", text: "Tell PRG your country, trade and terms. Each requirement is reviewed against the actual job order." },
] as const;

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

const RESOURCES = [
  {
    audience: "For Employers",
    icon: "◆",
    title: "Hiring manpower from Pakistan: demand checklist",
    summary: "Prepare a clear job order before screening begins.",
    points: ["Trade or job title and number of workers", "Salary, overtime and working hours", "Accommodation, food, transport and medical benefits", "Contract duration and expected joining timeline", "Experience, skills, language or trade-test requirements"],
  },
  {
    audience: "For Candidates",
    icon: "⬢",
    title: "Candidate document checklist",
    summary: "Keep your basic documents ready before an interview or selection stage.",
    points: ["Valid passport, or clear passport-application status", "CNIC and updated CV", "Experience or trade certificates where available", "Recent photograph and correct contact number", "Copies kept safely; share originals only through verified official channels"],
  },
  {
    audience: "For Candidates",
    icon: "✦",
    title: "Interview preparation guide",
    summary: "Present your real experience clearly and confidently.",
    points: ["Explain your trade, tools and previous work honestly", "Be ready to discuss experience years and job duties", "Keep documents and contact details consistent", "Ask about salary, hours, accommodation and contract terms", "Do not promise skills you cannot demonstrate"],
  },
  {
    audience: "Safety Guide",
    icon: "⬣",
    title: "Avoiding recruitment scams",
    summary: "Verify every job, document request and payment request before acting.",
    points: ["Apply only through official PRG channels", "Verify the employer, job title, country and terms", "Be careful with personal documents and OTP codes", "Ask for clear written details before paying anyone", "Report suspicious messages using the name of PRG"],
  },
] as const;

// ===== Our Team (populate when real staff photos arrive) =====
// 1) Put the group photo at public/team/group.jpg and set TEAM_GROUP_PHOTO
//    to "/team/group.jpg".
// 2) Put individual photos in public/team/ (e.g. public/team/staff-1.jpg)
//    and add one entry per person below with their real name/designation.
// Do not add invented names or stock/fake people. The owner has said not to
// add photos yet, so this remains an honest team teaser.
const TEAM_GROUP_PHOTO: string | null = null;
const TEAM_MEMBERS: { name: string; designation: string; photo: string; role?: string }[] = [
  // { name: "Real Name", designation: "Designation", photo: "/team/staff-1.jpg", role: "Short role line" },
];

type MenuKey = "services" | "sectors" | "countries" | "resources" | null;

export default function PublicSite({ sb, demoMode = false, onOpenDemo }: { sb: any; demoMode?: boolean; onOpenDemo?: () => void }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [activeService, setActiveService] = useState(0);
  const [activeSector, setActiveSector] = useState(0);
  const [activeMarket, setActiveMarket] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [resourceFilter, setResourceFilter] = useState("All");
  const [readiness, setReadiness] = useState<string[]>([]);
  const toggleReadiness = (item: string) =>
    setReadiness((prev) => prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]);
  const openLogin = () => { setMobileOpen(false); setOpenMenu(null); setLoginOpen(true); };
  const closeMenus = () => { setMobileOpen(false); setOpenMenu(null); };

  const menus: { key: Exclude<MenuKey, null>; label: string; heading: string; intro: string; links: { label: string; href: string; text: string; serviceIndex?: number }[] }[] = [
    {
      key: "services", label: "Services", heading: "Employer recruitment services",
      intro: "One coordinated route from manpower demand to deployment.",
      links: SERVICES.map((service, i) => ({ label: service.title, href: "#services", text: service.summary, serviceIndex: i })),
    },
    {
      key: "sectors", label: "Sectors", heading: "Workforce sectors",
      intro: "Focused screening for the industries PRG serves.",
      links: SECTORS.map((sector) => ({ label: sector.title, href: "#sectors", text: sector.text })),
    },
    {
      key: "countries", label: "Countries", heading: "Employer markets",
      intro: "International demand coordination from Pakistan.",
      links: MARKETS.map((market) => ({ label: market.name, href: "#countries", text: market.region })),
    },
    {
      key: "resources", label: "Resources", heading: "Guides for employers and candidates",
      intro: "Practical checklists and safety guidance before you apply or hire.",
      links: [
        { label: "Employer demand checklist", href: "#resources", text: "Prepare a complete manpower job order." },
        { label: "Candidate document checklist", href: "#resources", text: "Keep essential documents ready." },
        { label: "Interview preparation", href: "#resources", text: "Present your experience clearly." },
        { label: "Avoid recruitment scams", href: "#resources", text: "Verify jobs, documents and payment requests." },
        { label: "Our Vision & Process", href: "#vision", text: "How PRG works from demand to deployment." },
      ],
    },
  ];

  return (
    <div id="top" className="min-h-screen bg-mist pb-[76px] text-slate-800 lg:pb-0">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-extrabold focus:text-brand-950 focus:shadow-premium">Skip to main content</a>
      <header className="sticky top-0 z-40 shadow-[0_18px_45px_rgba(7,24,46,0.22)]" onMouseLeave={() => setOpenMenu(null)} onKeyDown={(e) => { if (e.key === "Escape") closeMenus(); }}>
        <div className="bg-brand-900 text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] font-bold sm:px-6 sm:text-xs lg:px-8">
            <span className="truncate">Overseas Manpower Recruitment from Pakistan</span>
            <span className="flex shrink-0 items-center gap-3">
              <InstallAppButton className="rounded-full bg-gold px-3 py-1 font-extrabold text-brand-950 transition hover:bg-goldlight" />
              <a href="#candidates" className="hidden hover:text-goldlight sm:inline">For Candidates</a>
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="hover:text-goldlight">Staff Demo</button>
                : <button onClick={openLogin} className="hover:text-goldlight">Staff Login</button>}
            </span>
          </div>
        </div>

        <div className="relative border-b border-white/10 bg-brand-950/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <a href="#top" className="shrink-0" aria-label="Prime Recruitment Group home"><Logo tone="light" size="compact" /></a>
            <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
              {menus.map((menu) => (
                <button key={menu.key} type="button" aria-expanded={openMenu === menu.key} aria-haspopup="true"
                  onMouseEnter={() => setOpenMenu(menu.key)}
                  onClick={() => setOpenMenu(openMenu === menu.key ? null : menu.key)}
                  className={`rounded-full px-3 py-2 text-sm font-bold transition ${openMenu === menu.key ? "bg-white text-brand-950" : "text-slate-100 hover:bg-white/10 hover:text-white"}`}>
                  {menu.label} <span aria-hidden="true">⌄</span>
                </button>
              ))}
              <a className="nav-link font-bold" href="#vision" onMouseEnter={() => setOpenMenu(null)}>Vision</a>
              <a className="nav-link font-bold" href="#team" onMouseEnter={() => setOpenMenu(null)}>Our Team</a>
            </nav>
            <div className="flex items-center gap-2">
              <a href="#candidates" className="hidden min-h-[44px] items-center rounded-xl border border-white/30 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-white/10 md:inline-flex">Candidate Registration</a>
              <a href="#demand" className="btn-gold hidden sm:inline-flex">Hire Workforce</a>
              <InstallAppButton className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-gold px-2.5 text-xs font-extrabold text-brand-950 transition hover:bg-goldlight sm:px-3 sm:text-sm xl:hidden" />
              <button className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-xl border border-white/25 px-2.5 text-sm font-bold text-white sm:px-3 xl:hidden"
                onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Toggle menu">☰ Menu</button>
            </div>
          </div>

          {openMenu && (
            <div className="absolute inset-x-0 top-full hidden border-b border-slate-200 bg-white shadow-premium xl:block">
              {menus.filter((menu) => menu.key === openMenu).map((menu) => (
                <div key={menu.key} className="mx-auto grid max-w-7xl grid-cols-[0.75fr_2.25fr] gap-8 px-8 py-7">
                  <div className="rounded-3xl bg-brand-950 p-6 text-white">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-goldlight">Prime Recruitment Group</p>
                    <h2 className="mt-3 text-2xl font-black leading-tight">{menu.heading}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{menu.intro}</p>
                    <a href="#demand" onClick={closeMenus} className="btn-gold mt-5">Hire Workforce →</a>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {menu.links.map((link) => (
                      <a key={`${menu.key}-${link.label}`} href={link.href}
                        onClick={() => { if (typeof link.serviceIndex === "number") setActiveService(link.serviceIndex); closeMenus(); }}
                        className="group rounded-2xl border border-slate-200 p-4 transition hover:border-gold/60 hover:bg-[#FBF8F1]">
                        <span className="font-black text-brand-950 group-hover:text-golddark">{link.label} →</span>
                        <span className="mt-1 block text-sm leading-6 text-slate-600">{link.text}</span>
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {mobileOpen && (
            <nav className="max-h-[calc(100vh-120px)] overflow-y-auto border-t border-white/10 px-4 pb-5 pt-3 xl:hidden" aria-label="Mobile navigation">
              <div className="grid gap-2">
                {menus.map((menu) => (
                  <details key={menu.key} className="group rounded-2xl border border-white/10 bg-white/[0.04]">
                    <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-4 py-3 font-extrabold text-white">
                      {menu.label}<span aria-hidden="true" className="transition group-open:rotate-180">⌄</span>
                    </summary>
                    <div className="grid gap-1 px-2 pb-3">
                      {menu.links.map((link) => (
                        <a key={`${menu.key}-${link.label}`} href={link.href}
                          onClick={() => { if (typeof link.serviceIndex === "number") setActiveService(link.serviceIndex); closeMenus(); }}
                          className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white">{link.label}</a>
                      ))}
                    </div>
                  </details>
                ))}
                {[["Vision & Mission", "#vision"], ["Our Process", "#process"], ["Why PRG", "#why-prg"], ["Our Team", "#team"], ["Contact Options", "#contact"]].map(([label, href]) => (
                  <a key={href} href={href} onClick={closeMenus} className="rounded-2xl border border-white/10 px-4 py-3 font-extrabold text-white hover:bg-white/10">{label}</a>
                ))}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <a href="#demand" onClick={closeMenus} className="btn-gold w-full">Hire Workforce</a>
                  <a href="#candidates" onClick={closeMenus} className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/30 px-3 py-2.5 text-center text-sm font-extrabold text-white">Register Candidate</a>
                </div>
                <InstallAppButton className="mt-1 w-full rounded-xl bg-gold px-4 py-3 font-extrabold text-brand-950 transition hover:bg-goldlight" />
                {demoMode && onOpenDemo
                  ? <button onClick={onOpenDemo} className="mt-1 w-full rounded-xl bg-white/10 px-4 py-3 font-extrabold text-white">Open Staff Demo</button>
                  : <button onClick={openLogin} className="mt-1 w-full rounded-xl bg-white/10 px-4 py-3 font-extrabold text-white">Staff Login</button>}
              </div>
            </nav>
          )}
        </div>
      </header>

      <main id="main-content">
        {/* Hero: clear employer and candidate paths */}
        <section className="relative overflow-hidden bg-brand-950 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/business-meeting.webp" alt="Business professionals discussing international manpower requirements in a meeting" loading="eager" fetchPriority="high" width={1920} height={1280} decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-35" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(176,141,87,0.38),transparent_34%),radial-gradient(circle_at_88%_10%,rgba(176,141,87,0.28),transparent_30%),linear-gradient(100deg,rgba(7,24,46,0.96)_0%,rgba(7,24,46,0.88)_48%,rgba(11,36,64,0.62)_100%)]" />
          <GlobalWallpaper />
          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
              <div>
                <p className="inline-flex rounded-full border border-gold/50 bg-gold/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#EFE7D8]">
                  Pakistan → International Employers
                </p>
                <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                  Hire dependable manpower from Pakistan, <span className="text-goldlight">without the confusion.</span>
                </h1>
                <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                  Prime Recruitment Group (PRG) gives companies a professional, transparent route from manpower demand to worker deployment — and gives candidates a clear, safer way to register their trade and experience.
                </p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <a href="#demand" className="group rounded-3xl border border-gold/60 bg-gradient-to-br from-goldlight via-gold to-golddark p-5 text-brand-950 shadow-premium transition hover:-translate-y-0.5 hover:brightness-110">
                    <span className="text-xs font-black uppercase tracking-[0.18em]">For Employers</span>
                    <span className="mt-2 block text-xl font-black">Hire Workforce →</span>
                    <span className="mt-1 block text-sm font-semibold leading-6 text-brand-900/80">Submit trade, quantity, salary and terms for review.</span>
                  </a>
                  <a href="#candidates" className="group rounded-3xl border border-white/25 bg-white/[0.08] p-5 text-white shadow-premium backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/[0.14]">
                    <span className="text-xs font-black uppercase tracking-[0.18em] text-goldlight">For Candidates</span>
                    <span className="mt-2 block text-xl font-black">Register Your Trade →</span>
                    <span className="mt-1 block text-sm font-semibold leading-6 text-slate-200">Share your experience, preferred country and passport status.</span>
                  </a>
                </div>
              </div>

              <aside className="relative self-center rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-premium backdrop-blur-xl sm:p-7" aria-label="Recruitment journey summary">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Employer Journey</p>
                    <h2 className="mt-2 text-2xl font-black">Demand to deployment</h2>
                  </div>
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-[#EFE7D8] ring-1 ring-gold/40">6 clear stages</span>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-2" role="tablist" aria-label="Employer journey stages">
                  {PROCESS.map(([title], i) => (
                    <button key={title} type="button" role="tab" aria-selected={activeStage === i} onClick={() => setActiveStage(i)}
                      className={`min-h-[52px] rounded-2xl px-2 py-2 text-left ring-1 transition ${activeStage === i ? "bg-white text-brand-950 ring-gold" : "bg-brand-950/45 text-slate-100 ring-white/10 hover:bg-white/10"}`}>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-black ${activeStage === i ? "bg-gold text-brand-950" : "bg-white/10 text-goldlight"}`}>{i + 1}</span>
                      <span className="mt-1 block text-[11px] font-extrabold leading-4">{title}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-white p-5 text-brand-950 shadow-card" role="tabpanel" aria-live="polite">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-black">{PROCESS[activeStage][0]}</h3>
                    <span className="rounded-full bg-[#FBF8F1] px-3 py-1 text-xs font-extrabold text-golddark ring-1 ring-gold/30">Stage {activeStage + 1} of 6</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{PROCESS[activeStage][1]}</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                    <div className="h-full rounded-full bg-gradient-to-r from-golddark to-goldlight transition-all duration-500" style={{ width: `${((activeStage + 1) / PROCESS.length) * 100}%` }} />
                  </div>
                </div>
                <a href="#demand" className="btn-primary mt-6 w-full bg-gold text-base hover:bg-gold">Start With Your Demand</a>
                <p className="mt-3 text-center text-xs leading-5 text-slate-300">Tell us the trade, quantity and terms. PRG will review the requirement and coordinate the next step.</p>
              </aside>
            </div>

            <div className="mt-12 grid gap-3 border-t border-white/15 pt-6 sm:grid-cols-2 xl:grid-cols-4" aria-label="PRG process trust points">
              {["End-to-end demand-to-deployment process", "AI-assisted candidate matching", "Document, medical & visa tracking", "Secure staff-only coordination portal"].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.07] p-4 backdrop-blur">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-black text-brand-950">✓</span>
                  <span className="font-semibold leading-6 text-slate-100">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Employer services tabs */}
        <section id="services" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="eyebrow">Employer Services</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Recruitment support built around your job order.</h2>
            </div>
            <p className="leading-7 text-slate-600">Choose a service to see how PRG coordinates each stage. The goal is simple: suitable candidates, employer-led selection, and visible progress until deployment.</p>
          </div>

          <div className="mt-9 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
            <div className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3" role="tablist" aria-label="Employer services">
              {SERVICES.map((service, i) => (
                <button key={service.id} type="button" role="tab" aria-selected={activeService === i}
                  onClick={() => setActiveService(i)}
                  className={`min-h-[48px] shrink-0 rounded-2xl px-4 py-3 text-left text-sm font-extrabold transition ${activeService === i ? "bg-brand-950 text-white shadow-md" : "bg-white text-brand-900 ring-1 ring-slate-200 hover:border-gold/60 hover:text-golddark"}`}>
                  <span aria-hidden="true">{service.icon}</span> {service.title}
                </button>
              ))}
            </div>
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]" role="tabpanel">
              <div className="p-7 sm:p-10">
                <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-900 to-golddark text-3xl shadow-md" aria-hidden="true">{SERVICES[activeService].icon}</span>
                <h3 className="mt-6 text-3xl font-black tracking-tight text-brand-950">{SERVICES[activeService].title}</h3>
                <p className="mt-3 text-lg font-bold leading-8 text-golddark">{SERVICES[activeService].summary}</p>
                <p className="mt-4 leading-8 text-slate-600">{SERVICES[activeService].detail}</p>
                <a href="#demand" className="btn-gold mt-7 px-7">Submit Manpower Demand →</a>
              </div>
              <div className="relative overflow-hidden bg-brand-950 p-7 text-white sm:p-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(176,141,87,.32),transparent_34%),radial-gradient(circle_at_10%_95%,rgba(176,141,87,.38),transparent_36%)]" />
                <div className="relative">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">What PRG coordinates</p>
                  <ul className="mt-6 space-y-4">
                    {SERVICES[activeService].checklist.map((item) => (
                      <li key={item} className="flex gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold font-black text-brand-950">✓</span>
                        <span className="font-semibold leading-6">{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm leading-6 text-slate-300">Final candidate selection always remains with the employer.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sectors */}
        <section id="sectors" className="scroll-mt-32 bg-mist py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow">Workforce Sectors</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Manpower for the industries that build, produce and serve.</h2>
              <p className="mt-4 leading-7 text-slate-600">Share your job order and required skills. Candidates are screened and shortlisted against your actual vacancy — not sent at random.</p>
            </div>
            <figure className="relative mt-9 overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/construction-workers.webp" alt="Construction workers in safety helmets and vests at a building site" loading="lazy" width={1920} height={1280} decoding="async"
                className="aspect-[16/10] w-full object-cover object-top sm:aspect-[21/9]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/45 to-transparent p-6 pt-16 text-white sm:p-8 sm:pt-20">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Skilled & General Workforce</p>
                <p className="mt-1 max-w-xl text-lg font-black sm:text-xl">Workers prepared for construction, manufacturing, hospitality and more.</p>
              </figcaption>
            </figure>
            <div className="mt-9 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
              <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                <div className="bg-brand-950 p-5 text-white sm:p-7" role="tablist" aria-label="Workforce sector explorer">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Sector Explorer</p>
                  <h3 className="mt-3 text-2xl font-black">Choose your workforce sector</h3>
                  <div className="mt-6 grid gap-2">
                    {SECTORS.map((sector, i) => (
                      <button key={sector.title} type="button" role="tab" aria-selected={activeSector === i} onClick={() => setActiveSector(i)}
                        className={`flex min-h-[56px] items-center gap-3 rounded-2xl px-4 py-3 text-left font-extrabold ring-1 transition ${activeSector === i ? "bg-white text-brand-950 ring-gold" : "bg-white/[0.06] text-slate-100 ring-white/10 hover:bg-white/10"}`}>
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${activeSector === i ? "bg-gold text-brand-950" : "bg-white/10 text-goldlight"}`} aria-hidden="true">{sector.icon}</span>
                        <span className="flex-1">{sector.title}</span><span aria-hidden="true">→</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative overflow-hidden p-7 sm:p-10" role="tabpanel" aria-live="polite">
                  <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/10" aria-hidden="true" />
                  <div className="relative">
                    <p className="eyebrow">Selected Sector</p>
                    <h3 className="mt-3 text-3xl font-black tracking-tight text-brand-950">{SECTORS[activeSector].title}</h3>
                    <p className="mt-4 max-w-2xl leading-8 text-slate-600">{SECTORS[activeSector].text}</p>
                    <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">Typical roles</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {SECTORS[activeSector].roles.map((role) => <li key={role} className="rounded-full bg-mist px-4 py-2 text-sm font-bold text-brand-900 ring-1 ring-slate-200">{role}</li>)}
                    </ul>
                    <div className="mt-7 grid gap-4 rounded-3xl bg-[#FBF8F1] p-5 ring-1 ring-gold/25 sm:grid-cols-[auto_1fr] sm:items-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-950 font-black text-goldlight">✓</span>
                      <p className="text-sm leading-6 text-brand-950"><strong>Screening focus:</strong> {SECTORS[activeSector].focus}</p>
                    </div>
                    <a href="#demand" className="btn-gold mt-7 px-7">Request {SECTORS[activeSector].title} Workforce →</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Countries / markets */}
        <section id="countries" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="eyebrow">Countries & Markets</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Focused on employers across key overseas markets.</h2>
            </div>
            <p className="leading-7 text-slate-600">PRG reviews each manpower requirement against the destination country, trade, salary and terms in the job order. No requirement is treated as a generic request.</p>
          </div>
          <div className="mt-9 grid overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-slate-200 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative min-h-[360px] overflow-hidden bg-brand-950 p-7 text-white sm:p-10">
              <GlobalWallpaper />
              <div className="relative flex h-full flex-col justify-between gap-10">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Country Explorer</p>
                  <h3 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">{MARKETS[activeMarket].name}</h3>
                  <p className="mt-3 font-bold text-goldlight">{MARKETS[activeMarket].region}</p>
                  <p className="mt-5 max-w-xl leading-8 text-slate-200">{MARKETS[activeMarket].text}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a href="#demand" className="btn-gold px-7">Submit Demand for {MARKETS[activeMarket].name} →</a>
                  <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-extrabold ring-1 ring-white/15">Pakistan → {MARKETS[activeMarket].name}</span>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 sm:p-7" role="tablist" aria-label="Destination country explorer">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-500">Select destination</p>
              <div className="mt-4 grid gap-2">
                {MARKETS.map((market, i) => (
                  <button key={market.name} type="button" role="tab" aria-selected={activeMarket === i} onClick={() => setActiveMarket(i)}
                    className={`flex min-h-[58px] items-center gap-3 rounded-2xl px-4 py-3 text-left ring-1 transition ${activeMarket === i ? "bg-brand-950 text-white ring-gold" : "bg-mist text-brand-950 ring-slate-200 hover:border-gold/60 hover:bg-[#FBF8F1]"}`}>
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-black ${activeMarket === i ? "bg-gold text-brand-950" : "bg-white text-golddark ring-1 ring-slate-200"}`} aria-hidden="true">◎</span>
                    <span className="flex-1"><span className="block font-extrabold">{market.name}</span><span className={`block text-xs font-semibold ${activeMarket === i ? "text-slate-300" : "text-slate-500"}`}>{market.region}</span></span>
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
              <p className="mt-5 rounded-2xl bg-[#FBF8F1] p-4 text-sm leading-6 text-brand-950 ring-1 ring-gold/25">Every requirement is reviewed against the actual country, trade, salary and terms in the job order.</p>
            </div>
          </div>
          <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-brand-950 p-7 text-white shadow-premium sm:p-9">
            <GlobalWallpaper subtle />
            <div className="relative grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">One requirement. One coordinated pipeline.</p>
                <h3 className="mt-3 text-2xl font-black sm:text-3xl">Demand, shortlisting, interviews, medical, visa, protector, ticketing and deployment stay connected.</h3>
              </div>
              <a href="#demand" className="btn-gold justify-self-start px-7 lg:justify-self-end">Discuss Your Requirement →</a>
            </div>
          </div>
        </section>

        {/* Vision, mission and values */}
        <section id="vision" className="relative scroll-mt-32 overflow-hidden bg-brand-950 py-16 text-white lg:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(176,141,87,.38),transparent_34%),radial-gradient(circle_at_92%_92%,rgba(176,141,87,.28),transparent_32%),linear-gradient(135deg,#07182E,#0B2440_55%,#0B2440)]" />
          <GlobalWallpaper subtle />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-goldlight">Our Vision</p>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                A trusted bridge between international employers and Pakistan’s skilled workforce.
              </h2>
              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-slate-200 sm:text-lg">
                To become a trusted bridge between international employers and Pakistan’s skilled workforce — known for transparency, professionalism and dependable manpower solutions.
              </p>
            </div>
            <figure className="relative mx-auto mt-12 max-w-5xl overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-gold/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/vision-mission.webp" alt="Professionals reviewing a world map while planning international recruitment" loading="lazy" width={1920} height={1280} decoding="async"
                className="aspect-[16/10] w-full object-cover object-center sm:aspect-[21/9]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent p-6 pt-16 text-left sm:p-8 sm:pt-20">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Vision · Mission · Values</p>
                <p className="mt-1 max-w-2xl text-lg font-black sm:text-xl">Connecting Pakistan’s workforce with employers around the world.</p>
              </figcaption>
            </figure>
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              <article className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-7 shadow-premium backdrop-blur">
                <span className="text-3xl" aria-hidden="true">🎯</span>
                <h3 className="mt-4 text-xl font-black">Our Mission</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">Connect employers with suitable skilled and general workers through a clear, technology-supported process from demand to deployment.</p>
              </article>
              <article className="rounded-[2rem] border border-gold/50 bg-gradient-to-br from-gold/20 to-white/[0.07] p-7 shadow-premium backdrop-blur">
                <span className="text-3xl" aria-hidden="true">🌍</span>
                <h3 className="mt-4 text-xl font-black">Our Vision</h3>
                <p className="mt-3 text-sm leading-7 text-slate-200">Employers choose PRG with confidence, and workers begin overseas employment through a professional, transparent and well-coordinated journey.</p>
              </article>
              <article className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-7 shadow-premium backdrop-blur">
                <span className="text-3xl" aria-hidden="true">🤝</span>
                <h3 className="mt-4 text-xl font-black">Our Values</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {["Trust", "Transparency", "Professionalism", "Worker Welfare", "Long-Term Partnerships"].map((value) => (
                    <li key={value} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-extrabold text-[#FBF8F1] ring-1 ring-white/15">{value}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Simple, Professional Process</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">You approve the workers. PRG coordinates the journey.</h2>
            <p className="mt-4 leading-7 text-slate-600">A clear six-step process keeps employers informed and candidates moving toward deployment.</p>
          </div>
          <div className="mt-10 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 sm:grid-cols-3 xl:grid-cols-6" role="tablist" aria-label="Recruitment process stages">
              {PROCESS.map(([title], i) => (
                <button key={title} type="button" role="tab" aria-selected={activeStage === i} onClick={() => setActiveStage(i)}
                  className={`min-h-[76px] border-b border-r border-slate-200 px-3 py-3 text-left transition xl:border-b-0 ${activeStage === i ? "bg-brand-950 text-white" : "text-brand-950 hover:bg-[#FBF8F1]"}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${activeStage === i ? "bg-gold text-brand-950" : "bg-white text-golddark ring-1 ring-slate-200"}`}>{i + 1}</span>
                  <span className="mt-2 block text-xs font-extrabold leading-4">{title}</span>
                </button>
              ))}
            </div>
            <div className="grid items-center gap-6 p-7 sm:p-10 lg:grid-cols-[auto_1fr_auto]" role="tabpanel" aria-live="polite">
              <span className="flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-gradient-to-br from-brand-900 to-golddark text-3xl font-black text-white shadow-premium">{activeStage + 1}</span>
              <div>
                <p className="eyebrow">Stage {activeStage + 1} of 6</p>
                <h3 className="mt-2 text-2xl font-black text-brand-950">{PROCESS[activeStage][0]}</h3>
                <p className="mt-2 max-w-2xl leading-7 text-slate-600">{PROCESS[activeStage][1]}</p>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-gradient-to-r from-golddark to-goldlight transition-all duration-500" style={{ width: `${((activeStage + 1) / PROCESS.length) * 100}%` }} /></div>
              </div>
              <div className="flex gap-2 lg:flex-col">
                <button type="button" disabled={activeStage === 0} onClick={() => setActiveStage(activeStage - 1)} className="btn-outline disabled:cursor-not-allowed disabled:opacity-40">← Previous</button>
                {activeStage < PROCESS.length - 1
                  ? <button type="button" onClick={() => setActiveStage(activeStage + 1)} className="btn-gold">Next Stage →</button>
                  : <a href="#demand" className="btn-gold">Start Demand →</a>}
              </div>
            </div>
          </div>
        </section>

        {/* Why PRG */}
        <section id="why-prg" className="scroll-mt-32 bg-mist py-16 text-charcoal lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.9fr]">
              <div className="max-w-3xl">
                <p className="eyebrow">Why Companies Choose PRG</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Professional coordination, visible progress, confident decisions.</h2>
                <p className="mt-4 leading-7 text-slate-600">PRG combines structured recruitment operations with AI-assisted matching and secure tracking, so employers can focus on selecting the right people.</p>
              </div>
              <figure className="relative overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/workforce.webp" alt="Workers from manufacturing and hospitality sectors in professional uniforms" loading="lazy" width={1920} height={1280} decoding="async"
                  className="aspect-[16/10] w-full object-cover object-left-top sm:aspect-[16/9]" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/35 to-transparent p-5 pt-14 text-white">
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-goldlight">People Ready To Work</p>
                  <p className="mt-1 font-black">Screened candidates, coordinated with care.</p>
                </figcaption>
              </figure>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {WHY.map(([title, text]) => (
                <article key={title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-gold/50 hover:shadow-premium">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-goldlight to-golddark font-black text-brand-950">✓</span>
                  <h3 className="mt-4 text-lg font-black text-brand-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Our Team — no photos yet, per owner instruction */}
        <section id="team" className="scroll-mt-32 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow">Our Team</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Meet the PRG Team</h2>
              <p className="mt-4 leading-7 text-slate-600">A dedicated recruitment team coordinating employers, candidates, documentation and deployment with professionalism and care.</p>
            </div>

            <div className="relative mt-10 overflow-hidden rounded-[2rem] bg-brand-950 shadow-premium ring-1 ring-slate-200">
              {TEAM_GROUP_PHOTO ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={TEAM_GROUP_PHOTO} alt="Prime Recruitment Group team group photo" loading="lazy" decoding="async"
                  className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]" />
              ) : (
                <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden sm:aspect-[21/9]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(176,141,87,.45),transparent_36%),radial-gradient(circle_at_90%_90%,rgba(176,141,87,.35),transparent_34%),linear-gradient(135deg,#07182E,#0B2440_58%,#0B2440)]" />
                  <GlobalWallpaper subtle />
                  <div className="relative px-6 text-center text-white">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-3xl ring-1 ring-white/25 backdrop-blur" aria-hidden="true">👥</span>
                    <h3 className="mt-5 text-2xl font-black sm:text-3xl">Prime Recruitment Group Team</h3>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Our team photo will be featured here. Behind every demand is a coordinated team working from screening to deployment.</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 to-transparent p-6 pt-16 text-white">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Prime Recruitment Group</p>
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
                      <p className="mt-1 text-sm font-extrabold uppercase tracking-wide text-golddark">{member.designation}</p>
                      {member.role && <p className="mt-2 text-sm leading-6 text-slate-600">{member.role}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Candidate registration */}
        <section id="candidates" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-950 to-brand-900 p-7 text-white sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_8%,rgba(214,178,94,.38),transparent_36%),radial-gradient(circle_at_92%_92%,rgba(176,141,87,.28),transparent_34%)]" />
              <GlobalWallpaper subtle />
              <div className="relative">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">For Candidates</p>
                <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Register your trade for overseas opportunities.</h2>
                <p className="mt-4 leading-7 text-slate-300">Tell PRG your trade, experience, preferred country and passport status. Suitable candidates can be considered when a matching employer demand is reviewed.</p>

                <ol className="mt-8 space-y-4">
                  {[
                    ["Register your profile", "Share correct contact details, trade and experience."],
                    ["Screening", "PRG reviews job fit and document readiness."],
                    ["Employer interview", "Shortlisted candidates meet the employer for selection."],
                    ["Medical to deployment", "Selected candidates receive stage-by-stage coordination."],
                  ].map(([title, text], i) => (
                    <li key={title} className="flex gap-4 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold font-black text-brand-950">{i + 1}</span>
                      <span><strong className="block">{title}</strong><span className="mt-1 block text-sm leading-6 text-slate-300">{text}</span></span>
                    </li>
                  ))}
                </ol>

                <div className="mt-8 rounded-3xl border border-gold/50 bg-white/[0.08] p-5" role="note" aria-label="Candidate safety notice">
                  <h3 className="flex items-center gap-2 font-black text-goldlight"><span aria-hidden="true">🛡️</span> Candidate safety notice</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-100">
                    Apply only through official PRG channels. Before paying anyone or sharing original documents, verify the job details, employer, country, salary and contract terms through an official channel. Never share OTP codes.
                  </p>
                </div>
              </div>
            </div>
            <CandidateForm sb={sb} demoMode={demoMode} />
          </div>

          <div className="mt-8 grid overflow-hidden rounded-[2rem] bg-mist shadow-card ring-1 ring-slate-200 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="p-7 sm:p-9">
              <p className="eyebrow">Candidate Readiness Check</p>
              <h3 className="mt-3 text-2xl font-black tracking-tight text-brand-950">Are you ready to register?</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Tick what you already have. This is only a helpful checklist — registration does not guarantee a job or selection.</p>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-5xl font-black text-brand-950">{Math.round((readiness.length / 5) * 100)}%</span>
                <span className="pb-1 text-sm font-bold text-slate-500">ready</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-white ring-1 ring-slate-200" aria-hidden="true">
                <div className="h-full rounded-full bg-gradient-to-r from-golddark to-goldlight transition-all duration-500" style={{ width: `${(readiness.length / 5) * 100}%` }} />
              </div>
              <p className="mt-4 text-sm font-semibold leading-6 text-brand-950" aria-live="polite">
                {readiness.length === 5 ? "Excellent — your basic profile is ready to register." : readiness.length >= 3 ? "Good progress — register now and keep preparing the remaining items." : "Start with your passport status, CV and correct contact number."}
              </p>
            </div>
            <fieldset className="bg-white p-7 sm:p-9">
              <legend className="sr-only">Candidate readiness checklist</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {["Valid passport or clear passport status", "Updated CV with trade experience", "CNIC and correct phone / WhatsApp", "Experience or trade certificates", "Recent photograph"].map((item) => {
                  const checked = readiness.includes(item);
                  return (
                    <label key={item} className={`flex min-h-[64px] cursor-pointer items-center gap-3 rounded-2xl p-4 text-sm font-bold normal-case tracking-normal ring-1 transition ${checked ? "bg-brand-950 text-white ring-gold" : "bg-mist text-brand-950 ring-slate-200 hover:border-gold/60"}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggleReadiness(item)} className="h-5 w-5 shrink-0 accent-[#B08D57]" />
                      <span>{item}</span>
                    </label>
                  );
                })}
                <a href="#candidateFullName" className="btn-gold min-h-[64px] w-full px-4 text-center">Continue Registration ↑</a>
              </div>
            </fieldset>
          </div>
        </section>

        {/* Resources / insights */}
        <section id="resources" className="scroll-mt-32 bg-mist py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="eyebrow">Resources & Insights</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Practical guidance before you hire or apply.</h2>
              </div>
              <p className="leading-7 text-slate-600">Original PRG checklists for employers and candidates. Open any guide to see the key points; final job terms always depend on the confirmed employer demand and official process.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter resources by audience">
              {["All", "For Employers", "For Candidates", "Safety Guide"].map((filter) => (
                <button key={filter} type="button" aria-pressed={resourceFilter === filter} onClick={() => setResourceFilter(filter)}
                  className={`min-h-[44px] rounded-full px-5 py-2.5 text-sm font-extrabold ring-1 transition ${resourceFilter === filter ? "bg-brand-950 text-white ring-gold" : "bg-white text-brand-950 ring-slate-200 hover:border-gold/60"}`}>{filter}</button>
              ))}
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {RESOURCES.filter((resource) => resourceFilter === "All" || resource.audience === resourceFilter).map((resource) => (
                <details key={resource.title} className="group rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-card transition open:border-gold/60 open:bg-white open:shadow-premium">
                  <summary className="cursor-pointer list-none">
                    <span className="flex items-start justify-between gap-4">
                      <span>
                        <span className="inline-flex rounded-full bg-[#FBF8F1] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-golddark ring-1 ring-gold/25">{resource.audience}</span>
                        <span className="mt-4 block text-xl font-black leading-snug text-brand-950">{resource.title}</span>
                        <span className="mt-2 block text-sm leading-6 text-slate-600">{resource.summary}</span>
                      </span>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-950 text-xl font-black text-goldlight shadow-md" aria-hidden="true">{resource.icon}</span>
                    </span>
                    <span className="mt-5 inline-flex font-extrabold text-golddark group-open:hidden">Read guide ↓</span>
                    <span className="mt-5 hidden font-extrabold text-golddark group-open:inline-flex">Close guide ↑</span>
                  </summary>
                  <ul className="mt-5 space-y-3 border-t border-slate-200 pt-5">
                    {resource.points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm leading-6 text-slate-700">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-black text-white">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact segmentation */}
        <section id="contact" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Choose Your Path</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Employers, candidates and staff — start in the right place.</h2>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <article className="rounded-[2rem] bg-brand-950 p-7 text-white shadow-premium">
              <span className="text-4xl" aria-hidden="true">🏢</span>
              <h3 className="mt-5 text-2xl font-black">I am an Employer</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">Submit your company manpower demand with trade, quantity, salary and terms for PRG review.</p>
              <a href="#demand" className="btn-gold mt-6 w-full">Hire Workforce →</a>
            </article>
            <article className="rounded-[2rem] bg-brand-900 p-7 text-white shadow-premium ring-1 ring-gold/50">
              <span className="text-4xl" aria-hidden="true">👷</span>
              <h3 className="mt-5 text-2xl font-black">I am a Candidate</h3>
              <p className="mt-3 text-sm leading-7 text-[#FBF8F1]">Register your trade, experience, preferred country and passport status for suitable opportunities.</p>
              <a href="#candidates" className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-brand-950 shadow-sm hover:bg-[#FBF8F1]">Candidate Registration →</a>
            </article>
            <article className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-card">
              <span className="text-4xl" aria-hidden="true">🔐</span>
              <h3 className="mt-5 text-2xl font-black text-brand-950">PRG Staff</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Authorized team members can securely access employers, candidates, pipeline, documents and reports.</p>
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="btn-navy mt-6 w-full">Open Staff Demo →</button>
                : <button onClick={openLogin} className="btn-navy mt-6 w-full">Staff Login →</button>}
            </article>
          </div>
        </section>

        {/* Employer demand form */}
        <section id="demand" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
          <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="relative overflow-hidden bg-brand-950 p-7 text-white sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(176,141,87,.4),transparent_36%),radial-gradient(circle_at_90%_90%,rgba(176,141,87,.3),transparent_34%)]" />
              <GlobalWallpaper subtle />
              <div className="relative">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">For Employers</p>
                <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Submit your manpower demand with confidence.</h2>
                <p className="mt-4 leading-7 text-slate-300">Complete the short form with your company, trade, worker quantity and offered terms. PRG will review the requirement and coordinate the next step.</p>
                <ul className="mt-8 space-y-4 text-sm">
                  {["No complicated first step — just your requirement", "Screening and shortlisting against your job order", "Employer interview before final selection", "Clear tracking through medical, visa and deployment"].map((item) => (
                    <li key={item} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold font-black text-brand-950">✓</span><span className="leading-6 text-slate-100">{item}</span></li>
                  ))}
                </ul>
                <div className="mt-10 border-t border-white/15 pt-6">
                  <p className="text-sm text-slate-300">Already working with PRG?</p>
                  {demoMode && onOpenDemo
                    ? <button onClick={onOpenDemo} className="mt-2 font-extrabold text-goldlight hover:text-white">Open Staff Demo →</button>
                    : <button onClick={openLogin} className="mt-2 font-extrabold text-goldlight hover:text-white">Staff Login →</button>}
                </div>
              </div>
            </div>
            <DemandForm sb={sb} demoMode={demoMode} />
          </div>
        </section>
      </main>

      <footer className="bg-brand-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <a href="#top" className="inline-block" aria-label="Prime Recruitment Group home"><Logo tone="light" /></a>
            <p className="mt-5 max-w-sm text-sm leading-7">Overseas manpower recruitment from Pakistan with a transparent process from demand to deployment.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#demand" className="btn-gold">Hire Workforce</a>
              <a href="#candidates" className="inline-flex min-h-[44px] items-center rounded-xl border border-white/30 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-white/10">Candidate Registration</a>
              <InstallAppButton className="inline-flex min-h-[44px] items-center rounded-xl bg-gold px-4 py-2.5 text-sm font-extrabold text-brand-950 transition hover:bg-goldlight" />
            </div>
          </div>
          <nav aria-label="Footer services">
            <h3 className="font-black text-white">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICES.map((service, i) => (
                <li key={service.id}><a href="#services" onClick={() => setActiveService(i)} className="hover:text-goldlight">{service.title}</a></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer sectors and countries">
            <h3 className="font-black text-white">Sectors</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SECTORS.map((sector) => <li key={sector.title}><a href="#sectors" className="hover:text-goldlight">{sector.title}</a></li>)}
            </ul>
            <h3 className="mt-7 font-black text-white">Countries</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {MARKETS.map((market) => <li key={market.name}><a href="#countries" className="hover:text-goldlight">{market.name}</a></li>)}
            </ul>
          </nav>
          <nav aria-label="Footer resources">
            <h3 className="font-black text-white">Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="#resources" className="hover:text-goldlight">Employer demand checklist</a></li>
              <li><a href="#resources" className="hover:text-goldlight">Candidate document checklist</a></li>
              <li><a href="#resources" className="hover:text-goldlight">Interview preparation</a></li>
              <li><a href="#resources" className="hover:text-goldlight">Avoid recruitment scams</a></li>
              <li><a href="#process" className="hover:text-goldlight">Recruitment process</a></li>
            </ul>
          </nav>
          <nav aria-label="Footer company and staff">
            <h3 className="font-black text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="#vision" className="hover:text-goldlight">Vision, Mission & Values</a></li>
              <li><a href="#why-prg" className="hover:text-goldlight">Why PRG</a></li>
              <li><a href="#team" className="hover:text-goldlight">Our Team</a></li>
              <li><a href="#contact" className="hover:text-goldlight">Choose Your Path</a></li>
            </ul>
            <h3 className="mt-7 font-black text-white">Staff</h3>
            <div className="mt-4">
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="font-extrabold text-goldlight hover:text-white">Open Staff Demo →</button>
                : <button onClick={openLogin} className="font-extrabold text-goldlight hover:text-white">Staff Login →</button>}
            </div>
          </nav>
        </div>
        <div className="border-t border-white/10 px-4 py-5 text-center text-xs leading-5 text-slate-400">
          © Prime Recruitment Group (PRG). Employer and candidate information is handled securely. Verify job details through official PRG channels.
        </div>
      </footer>

      {!loginOpen && (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-brand-950/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_35px_rgba(6,26,48,0.28)] backdrop-blur lg:hidden" aria-label="Quick actions">
          <div className="mx-auto grid max-w-xl grid-cols-2 gap-2">
            <a href="#demand" className="btn-gold w-full px-3">Hire Workforce</a>
            <a href="#candidates" className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-900 px-3 py-2.5 text-center text-sm font-extrabold text-white shadow-sm hover:bg-gold">Register as Candidate</a>
          </div>
        </nav>
      )}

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
          <stop offset="0" stopColor="#D6B25E" stopOpacity="0" />
          <stop offset="0.5" stopColor="#D6B25E" stopOpacity="0.75" />
          <stop offset="1" stopColor="#B08D57" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="prgSkyline" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B2440" stopOpacity="0.35" />
          <stop offset="1" stopColor="#020b18" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#prgArc)" strokeWidth="2">
        <path d="M70 250 C360 60 620 330 900 130 S1280 90 1400 210" strokeDasharray="3 10" />
        <path d="M-40 360 C300 170 560 430 860 240 S1240 190 1480 330" strokeDasharray="2 12" opacity="0.7" />
        <path d="M180 120 C470 300 760 40 1080 210 S1340 300 1460 240" opacity="0.45" />
      </g>
      <g fill="#E8DCC3">
        {dots.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={i % 4 === 0 ? 4 : 2.4} opacity={i % 3 === 0 ? 0.85 : 0.45} />)}
      </g>
      <g fill="#B08D57">
        <circle cx="720" cy="190" r="7" opacity="0.95" />
        <circle cx="720" cy="190" r="18" fill="none" stroke="#B08D57" strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="1080" cy="210" r="5" opacity="0.9" />
        <circle cx="310" cy="105" r="5" opacity="0.9" />
      </g>
      <g fill="url(#prgSkyline)">
        <path d="M0 760 V650 H90 V590 H155 V670 H235 V545 H320 V635 H405 V575 H470 V680 H560 V520 H650 V645 H735 V585 H820 V675 H905 V555 H990 V640 H1075 V600 H1150 V690 H1240 V565 H1325 V650 H1440 V760 Z" />
      </g>
      <g stroke="#020b18" strokeOpacity="0.75" strokeWidth="7" strokeLinecap="round">
        <path d="M585 520 V390 M470 405 H760 M585 390 L700 405 M700 405 V455" fill="none" />
        <path d="M1175 600 V475 M1080 488 H1305 M1175 475 L1265 488 M1265 488 V530" fill="none" />
      </g>
      <g fill="#C7D2DE" opacity="0.55">
        {Array.from({ length: 42 }).map((_, i) => (
          <rect key={i} x={45 + (i * 67) % 1360} y={585 + (i * 29) % 105} width="7" height="10" rx="1" />
        ))}
      </g>
    </svg>
  );
}

function CandidateForm({ sb, demoMode }: { sb: any; demoMode: boolean }) {
  const [form, setForm] = useState({
    fullName: "", phone: "", email: "", trade: "", experienceYears: "",
    preferredCountry: "", passportStatus: "", message: "", companyWebsite: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: any) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.fullName.trim() || !form.phone.trim() || !form.trade || !form.preferredCountry || !form.passportStatus) {
      setError("Please complete all required fields marked with *.");
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address, or leave the email field empty.");
      return;
    }
    const experienceYears = form.experienceYears === "" ? null : Number(form.experienceYears);
    if (experienceYears !== null && (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
      setError("Experience must be a whole number between 0 and 60 years.");
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid phone / WhatsApp number.");
      return;
    }
    // Honeypot: real candidates never see or fill this field.
    if (form.companyWebsite.trim()) {
      setSuccess("Thank you. Your candidate registration has been received for review.");
      return;
    }
    if (demoMode || !sb) {
      setSuccess("Demo mode: your candidate registration is valid, but it was not sent because this preview is not connected to the live database.");
      return;
    }
    setBusy(true);
    const { error: insertError } = await sb.from("candidate_inquiries").insert({
      full_name: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      trade: form.trade,
      experience_years: experienceYears,
      preferred_country: form.preferredCountry,
      passport_status: form.passportStatus,
      message: form.message.trim() || null,
      status: "New",
      source: "website",
    });
    setBusy(false);
    if (insertError) {
      setError("We could not submit your registration just now. The form may still be activating — please try again shortly.");
      return;
    }
    setSuccess("Thank you. Your candidate registration has been received. PRG will review your trade and contact you if a suitable opportunity matches.");
    setForm({ fullName: "", phone: "", email: "", trade: "", experienceYears: "", preferredCountry: "", passportStatus: "", message: "", companyWebsite: "" });
  };

  return (
    <form onSubmit={submit} className="p-6 sm:p-10" noValidate aria-describedby="candidateFormStatus">
      <p className="eyebrow">Candidate Registration</p>
      <h3 className="mt-2 text-2xl font-black text-brand-950">Tell PRG about your trade</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">Fields marked * are required. Use your correct phone / WhatsApp number so PRG can contact you about suitable opportunities.</p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="candidateFullName">Full Name *</label>
          <input id="candidateFullName" required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Your full name" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="candidatePhone">Phone / WhatsApp *</label>
          <input id="candidatePhone" type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="e.g. 03xx xxxxxxx" autoComplete="tel" inputMode="tel" maxLength={30} />
        </div>
        <div>
          <label htmlFor="candidateEmail">Email (optional)</label>
          <input id="candidateEmail" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@example.com" autoComplete="email" inputMode="email" maxLength={120} spellCheck={false} />
        </div>
        <div>
          <label htmlFor="candidateTrade">Trade / Category *</label>
          <select id="candidateTrade" required value={form.trade} onChange={(e) => set("trade", e.target.value)}>
            <option value="">— Select trade —</option>
            {TRADES.map((t) => <option key={t}>{t}</option>)}
            <option>Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="candidateExperience">Experience (years)</label>
          <input id="candidateExperience" type="number" min="0" max="60" step="1" value={form.experienceYears} onChange={(e) => set("experienceYears", e.target.value)} placeholder="e.g. 5" inputMode="numeric" />
        </div>
        <div>
          <label htmlFor="candidateCountry">Preferred Country *</label>
          <select id="candidateCountry" required value={form.preferredCountry} onChange={(e) => set("preferredCountry", e.target.value)}>
            <option value="">— Select country —</option>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            <option>Open to suitable country</option>
            <option>Other</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="candidatePassport">Passport Status *</label>
          <select id="candidatePassport" required value={form.passportStatus} onChange={(e) => set("passportStatus", e.target.value)}>
            <option value="">— Select passport status —</option>
            <option>Valid passport</option>
            <option>Passport in process</option>
            <option>No passport yet</option>
            <option>Passport renewal required</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="candidateMessage">Message</label>
          <textarea id="candidateMessage" rows={4} maxLength={2000} value={form.message} onChange={(e) => set("message", e.target.value)}
            placeholder="Skills, previous work, certificates, languages, or anything PRG should know…" />
        </div>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="candidateCompanyWebsite">Company website</label>
          <input id="candidateCompanyWebsite" tabIndex={-1} autoComplete="off" value={form.companyWebsite} onChange={(e) => set("companyWebsite", e.target.value)} />
        </div>
      </div>

      {error && <div id="candidateFormStatus" role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</div>}
      {success && <div id="candidateFormStatus" role="status" className="mt-6 rounded-2xl border border-gold/40 bg-[#FBF8F1] p-4 text-sm font-semibold text-brand-950">{success}</div>}

      <button disabled={busy} aria-busy={busy} className="btn-primary mt-7 w-full px-7 text-base sm:w-auto">
        {busy ? "Submitting registration…" : "Register as Candidate →"}
      </button>
      <p className="mt-4 text-xs leading-5 text-slate-500">Registration does not guarantee a job or selection. Suitable candidates are considered against confirmed employer demands and employer interviews.</p>
    </form>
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
    <form onSubmit={submit} className="p-6 sm:p-10" noValidate aria-describedby="candidateFormStatus">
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
          <input id="email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" autoComplete="email" inputMode="email" maxLength={120} spellCheck={false} />
        </div>
        <div>
          <label htmlFor="phone">Phone / WhatsApp *</label>
          <input id="phone" type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="Include country code" autoComplete="tel" inputMode="tel" maxLength={30} />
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
          <textarea id="requirements" rows={5} maxLength={3000} value={form.requirements} onChange={(e) => set("requirements", e.target.value)}
            placeholder="Experience, skills, contract duration, accommodation, food, transport, joining timeline, or any other requirement…" />
        </div>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="websiteUrl">Website</label>
          <input id="websiteUrl" tabIndex={-1} autoComplete="off" value={form.websiteUrl} onChange={(e) => set("websiteUrl", e.target.value)} />
        </div>
      </div>

      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</div>}
      {success && <div role="status" className="mt-6 rounded-2xl border border-gold/40 bg-[#FBF8F1] p-4 text-sm font-semibold text-brand-950">{success}</div>}

      <button disabled={busy} aria-busy={busy} className="btn-primary mt-7 w-full px-7 text-base sm:w-auto">
        {busy ? "Submitting demand…" : "Submit Manpower Demand →"}
      </button>
      <p className="mt-4 text-xs leading-5 text-slate-500">By submitting, you ask PRG to review this manpower requirement and contact your company about the next step.</p>
    </form>
  );
}

function StaffLogin({ sb, close }: { sb: any; close: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const submit = async (e: any) => {
    e.preventDefault(); setBusy(true); setMsg("");
    if (!sb) { setMsg("Staff login is available on the live connected site."); setBusy(false); return; }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) setMsg(error.message);
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-950/80 p-4 backdrop-blur-sm sm:items-center" onClick={close} role="dialog" aria-modal="true" aria-label="Staff login">
      <form onSubmit={submit} className="w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-premium" onClick={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden bg-brand-950 p-7 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(176,141,87,.45),transparent_38%),radial-gradient(circle_at_95%_100%,rgba(176,141,87,.35),transparent_36%)]" />
          <GlobalWallpaper subtle />
          <button type="button" onClick={close} aria-label="Close staff login" className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl font-bold text-white hover:bg-white/20">×</button>
          <div className="relative">
            <Logo tone="light" size="compact" />
            <h2 className="mt-6 text-2xl font-black">Welcome back</h2>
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
                autoComplete="current-password" placeholder="Your password" />
            </div>
          </div>
          {msg && <div role="alert" className="mt-5 rounded-2xl border border-slate-200 bg-mist p-4 text-sm font-semibold text-brand-950">{msg}</div>}
          <button disabled={busy} className="btn-primary mt-6 w-full text-base">
            {busy ? "Please wait…" : "Sign in securely →"}
          </button>
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-center text-xs leading-5 text-slate-500">Authorized PRG staff only. New staff accounts are created by the administrator; public sign-up is disabled. Candidate and employer data is confidential.</p>
        </div>
      </form>
    </div>
  );
}
