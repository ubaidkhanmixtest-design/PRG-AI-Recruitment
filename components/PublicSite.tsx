"use client";
import { BASE_PATH } from "@/lib/basePath";
import { useEffect, useState } from "react";
import { COUNTRIES, TRADES } from "@/lib/data";
import Logo from "@/components/Logo";
import { InstallAppButton } from "@/components/InstallPrompt";
import LanguageSelector from "@/components/LanguageSelector";
import AutoTranslate from "@/components/AutoTranslate";
import { COUNTRY_LANGUAGE, LANGUAGES, languageByCode, translate, type DictKey } from "@/lib/i18n";

import { WHATSAPP_NUMBERS } from "@/lib/whatsapp";
import jobsData from "@/lib/jobs.json";
import { WhatsAppChooser } from "@/components/WhatsAppChooser";
import { TIKTOK_URL, INSTAGRAM_URL, WHATSAPP_CHANNEL_URL, TikTokIcon, InstagramIcon } from "@/components/SocialIcons";
import CookieConsent, { CookieSettingsLink } from "@/components/CookieConsent";
import HeroPhotos from "@/components/HeroPhotos";
import { HERO_CITY_FULL, HERO_VARIANT } from "@/lib/heroImages";

const EMAIL_DISPLAY = "info@prg.com.pk";
const EMAIL_URL = "mailto:info@prg.com.pk";
const GMAIL_COMPOSE_URL = "https://mail.google.com/mail/?view=cm&fs=1&to=info@prg.com.pk";

function WhatsAppIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" fill="currentColor" opacity="0.18" />
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8.8 8.2c.2-.5.5-.5.8-.5h.6c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6a6.4 6.4 0 0 0 2.7 2.7l.6-.5c.2-.1.4-.2.6-.1l1.7.7c.4.1.4.3.4.5v.6c0 .3-.1.6-.5.8-2.9 1.2-7.3-3.2-6.1-6.1.2-.4.4-.7.6-1Z" fill="currentColor" />
    </svg>
  );
}

function MailIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 7.5 12 13l8-5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ApplyIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m9 14 2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Country flag from the free flagcdn.com CDN. Hides itself if the image fails.
function Flag({ code, name, className = "h-5 w-7" }: { code: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`https://flagcdn.com/w40/${code}.png`} alt={`${name} flag`} loading="lazy" className={`${className} shrink-0 rounded-[3px] object-cover ring-1 ring-slate-200`} onError={() => setFailed(true)} />;
}

const SERVICES = [
  {
    id: "bulk-manpower",
    icon: "01",
    title: "Bulk Manpower Recruitment",
    summary: "Structured hiring for project, factory, hospitality and general workforce requirements.",
    detail: "Share the trade, quantity, salary, benefits and joining timeline. PRG organises the demand into a clear recruitment pipeline so screening, interviews and deployment preparation stay connected.",
    checklist: ["Demand and job-order review", "Trade and quantity planning", "Shortlist coordination", "Stage-by-stage progress visibility"],
  },
  {
    id: "screening",
    icon: "02",
    title: "Skilled Workforce Recruitment",
    summary: "Trade-tested, experienced candidates checked against the actual vacancy before employer review.",
    detail: "PRG reviews trade background, experience and job fit, then prepares a focused shortlist. Where a role needs practical verification, trade-testing requirements can be coordinated as part of the selection process.",
    checklist: ["Experience and skills review", "AI-assisted vacancy matching", "Document-readiness check", "Focused employer shortlist"],
  },
  {
    id: "interviews",
    icon: "03",
    title: "Semi-Skilled Workforce",
    summary: "Reliable semi-skilled workers screened for role fit, with employer-led selection and organised interviews.",
    detail: "Your company keeps final selection control. PRG coordinates candidate availability, interview order and result follow-up so decision-making is faster and clearer.",
    checklist: ["Candidate scheduling", "Online or in-person coordination", "Selection result tracking", "Next-step guidance for selected workers"],
  },
  {
    id: "documentation",
    icon: "04",
    title: "Unskilled Workforce",
    summary: "General workers and helpers coordinated through documentation, medical and visa stages with visible tracking.",
    detail: "Document collection, medical progress, visa steps and protector processing are monitored in one workflow, helping employers and candidates understand what is complete and what remains.",
    checklist: ["Candidate document checklist", "Medical status tracking", "Visa-stage coordination", "Protector-process monitoring"],
  },
  {
    id: "deployment",
    icon: "05",
    title: "Project-Based Recruitment",
    summary: "Workforce planning, ticketing and joining preparation coordinated for project timelines and approvals.",
    detail: "Once the required stages are complete, travel preparation and deployment updates are coordinated so employers can plan receiving workers with fewer surprises.",
    checklist: ["Ticketing-stage tracking", "Joining-date coordination", "Candidate travel guidance", "Deployment status visibility"],
  },
  {
    id: "international-supply",
    icon: "06",
    title: "International Manpower Supply",
    summary: "End-to-end overseas manpower supply from Pakistan to international employer markets.",
    detail: "From demand review and candidate sourcing to screening, employer interviews, medical, documentation, visa coordination and deployment follow-up — one connected pipeline for international employers.",
    checklist: ["Demand and job-order review", "Candidate sourcing and screening", "Medical, visa and documentation coordination", "Deployment and follow-up"],
  },
] as const;

const SECTORS = [
  {
    icon: "◆",
    title: "Construction",
    slug: "construction",
    text: "Site-ready trades and general workforce for building, infrastructure and project-based hiring.",
    roles: ["Mason", "Steel Fixer", "Carpenter", "Welder", "Electrician", "Helper"],
    focus: "Trade experience, site readiness, safety awareness and physical job fit.",
  },
  {
    icon: "⬢",
    title: "Manufacturing",
    slug: "manufacturing",
    text: "Production, machine-operation and factory support workers screened for role fit and reliability.",
    roles: ["Machine Operator", "Production Worker", "Packer", "Quality Helper", "Technician", "Cleaner"],
    focus: "Machine familiarity, shift readiness, consistency and workplace discipline.",
  },
  {
    icon: "✦",
    title: "Hospitality",
    slug: "hospitality",
    text: "Service-focused staff for hotels, restaurants and guest-facing operations.",
    roles: ["Waiter", "Cook", "Kitchen Helper", "Housekeeping", "Cleaner", "Service Staff"],
    focus: "Customer service, presentation, communication and service experience.",
  },
  {
    icon: "⬣",
    title: "Engineering",
    slug: "engineering",
    text: "Engineering and technical-support manpower for infrastructure, industrial and project environments.",
    roles: ["Site Engineer", "Mechanical Technician", "Electrical Technician", "QA/QC Inspector", "Surveyor", "Draftsman"],
    focus: "Qualifications, technical experience, project exposure and employer specifications.",
  },
  {
    icon: "◆",
    title: "Technical Workforce",
    slug: "technical-workforce",
    text: "Specialist trades and technicians screened for practical skills and workplace readiness.",
    roles: ["HVAC Technician", "Industrial Electrician", "Welder", "Fitter", "Plumber", "Maintenance Technician"],
    focus: "Trade testing readiness, tools knowledge, safety awareness and verified experience.",
  },
  {
    icon: "⬢",
    title: "Industrial Projects",
    slug: "industrial-projects",
    text: "Workforce coordination for factories, plants, warehouses and large industrial or infrastructure projects.",
    roles: ["Plant Operator", "Forklift Operator", "Warehouse Worker", "Production Worker", "Rigger", "General Worker"],
    focus: "Shift readiness, safety discipline, physical job fit and project timelines.",
  },
  {
    icon: "✦",
    title: "Skilled & General Workforce",
    slug: "general-workforce",
    text: "A broad candidate pool across trades, experience levels and employer requirements.",
    roles: ["Driver", "Plumber", "Painter", "HVAC Technician", "General Worker", "Helper"],
    focus: "Verified experience, adaptability, document readiness and employer requirements.",
  },
  {
    icon: "⬡",
    title: "Transportation & Logistics",
    slug: "transportation-logistics",
    text: "Drivers, heavy-vehicle operators and warehouse staff for transport, logistics and cargo operations.",
    roles: ["Truck and Bus Drivers", "Heavy Vehicle Operators", "Forklift Operators", "Crane Operators", "Excavator and Loader Operators", "Warehouse and Logistics Workers", "Cargo and Container Handling Staff"],
    focus: "Valid driving licences, heavy-vehicle experience, safety compliance and warehouse readiness.",
  },
  {
    icon: "⬢",
    title: "Oil & Gas",
    slug: "oil-gas",
    text: "Rig crews, plant operators and safety staff for refineries, pipelines and offshore operations.",
    roles: ["Roustabouts and Roughnecks", "Drilling Crew and Derrickmen", "Rig Mechanics and Rig Electricians", "Pipe Fitters and Pipeline Welders", "Plant Operators and Process Technicians", "HSE and Safety Officers"],
    focus: "Safety certification, site discipline, shift readiness and remote-site experience.",
  },
  {
    icon: "✚",
    title: "Healthcare",
    slug: "healthcare",
    text: "Nurses, technicians and hospital support staff for clinics and hospitals.",
    roles: ["Registered Nurses and Staff Nurses", "Nursing Assistants and Caregivers", "Laboratory Technicians", "Radiology and X-Ray Technicians", "Pharmacists and Pharmacy Technicians", "Ambulance Drivers and Paramedics"],
    focus: "Verified qualifications, destination licensing requirements and patient-care experience.",
  },
] as const;

/** Slugs for the seven sectors featured in the homepage Industries preview. */
const PREVIEW_SLUGS: Record<string, string> = {
  Construction: "construction",
  Manufacturing: "manufacturing",
  Hospitality: "hospitality",
  Engineering: "engineering",
  "Transportation & Logistics": "transportation-logistics",
  "Oil & Gas": "oil-gas",
  Healthcare: "healthcare",
};

/** The seven featured sectors, in homepage order. The /industries page keeps all 10 cards. */
const PREVIEW_SECTORS = SECTORS.filter((s) => s.title in PREVIEW_SLUGS);

const MARKETS = [
  { name: "Saudi Arabia", region: "Gulf employer market", text: "Manpower demand coordination for construction, operations, hospitality and general workforce roles." },
  { name: "Bulgaria", region: "European employer market", text: "Structured candidate screening and deployment preparation for Bulgarian employer requirements." },
  { name: "Serbia", region: "European employer market", text: "Trade-focused recruitment coordination for Serbian projects and operating businesses." },
  { name: "Turkey", region: "Regional employer market", text: "Workforce coordination for hospitality, manufacturing, construction and service requirements." },
  { name: "Other International Markets", region: "Employer-led requirements", text: "Tell PRG your country, trade and terms. Each requirement is reviewed against the actual job order." },
] as const;

const COUNTRY_GROUPS: { region: string; note: string; countries: { name: string; code: string; slug: string }[] }[] = [
  {
    region: "Gulf",
    note: "Complete Gulf employer markets",
    countries: [
      { name: "Bahrain", code: "bh", slug: "bahrain" },
      { name: "Kuwait", code: "kw", slug: "kuwait" },
      { name: "Oman", code: "om", slug: "oman" },
      { name: "Qatar", code: "qa", slug: "qatar" },
      { name: "Saudi Arabia", code: "sa", slug: "saudi-arabia" },
      { name: "United Arab Emirates", code: "ae", slug: "united-arab-emirates" },
    ],
  },
  {
    region: "Europe",
    note: "European employer markets",
    countries: [
      { name: "Albania", code: "al", slug: "albania" },
      { name: "Andorra", code: "ad", slug: "andorra" },
      { name: "Austria", code: "at", slug: "austria" },
      { name: "Belarus", code: "by", slug: "belarus" },
      { name: "Belgium", code: "be", slug: "belgium" },
      { name: "Bosnia and Herzegovina", code: "ba", slug: "bosnia-and-herzegovina" },
      { name: "Bulgaria", code: "bg", slug: "bulgaria" },
      { name: "Croatia", code: "hr", slug: "croatia" },
      { name: "Cyprus", code: "cy", slug: "cyprus" },
      { name: "Czechia", code: "cz", slug: "czechia" },
      { name: "Denmark", code: "dk", slug: "denmark" },
      { name: "Estonia", code: "ee", slug: "estonia" },
      { name: "Finland", code: "fi", slug: "finland" },
      { name: "France", code: "fr", slug: "france" },
      { name: "Germany", code: "de", slug: "germany" },
      { name: "Greece", code: "gr", slug: "greece" },
      { name: "Hungary", code: "hu", slug: "hungary" },
      { name: "Iceland", code: "is", slug: "iceland" },
      { name: "Ireland", code: "ie", slug: "ireland" },
      { name: "Italy", code: "it", slug: "italy" },
      { name: "Kosovo", code: "xk", slug: "kosovo" },
      { name: "Latvia", code: "lv", slug: "latvia" },
      { name: "Liechtenstein", code: "li", slug: "liechtenstein" },
      { name: "Lithuania", code: "lt", slug: "lithuania" },
      { name: "Luxembourg", code: "lu", slug: "luxembourg" },
      { name: "Malta", code: "mt", slug: "malta" },
      { name: "Moldova", code: "md", slug: "moldova" },
      { name: "Monaco", code: "mc", slug: "monaco" },
      { name: "Montenegro", code: "me", slug: "montenegro" },
      { name: "Netherlands", code: "nl", slug: "netherlands" },
      { name: "North Macedonia", code: "mk", slug: "north-macedonia" },
      { name: "Norway", code: "no", slug: "norway" },
      { name: "Poland", code: "pl", slug: "poland" },
      { name: "Portugal", code: "pt", slug: "portugal" },
      { name: "Romania", code: "ro", slug: "romania" },
      { name: "Russia", code: "ru", slug: "russia" },
      { name: "San Marino", code: "sm", slug: "san-marino" },
      { name: "Serbia", code: "rs", slug: "serbia" },
      { name: "Slovakia", code: "sk", slug: "slovakia" },
      { name: "Slovenia", code: "si", slug: "slovenia" },
      { name: "Spain", code: "es", slug: "spain" },
      { name: "Sweden", code: "se", slug: "sweden" },
      { name: "Switzerland", code: "ch", slug: "switzerland" },
      { name: "Ukraine", code: "ua", slug: "ukraine" },
      { name: "United Kingdom", code: "gb", slug: "united-kingdom" },
      { name: "Vatican City", code: "va", slug: "vatican-city" },
    ],
  },
  {
    region: "Asia & Pacific",
    note: "Asia & Pacific employer markets",
    countries: [
      { name: "Armenia", code: "am", slug: "armenia" },
      { name: "Azerbaijan", code: "az", slug: "azerbaijan" },
      { name: "Brunei", code: "bn", slug: "brunei" },
      { name: "China", code: "cn", slug: "china" },
      { name: "Georgia", code: "ge", slug: "georgia" },
      { name: "Indonesia", code: "id", slug: "indonesia" },
      { name: "Iraq", code: "iq", slug: "iraq" },
      { name: "Japan", code: "jp", slug: "japan" },
      { name: "Jordan", code: "jo", slug: "jordan" },
      { name: "Kazakhstan", code: "kz", slug: "kazakhstan" },
      { name: "Lebanon", code: "lb", slug: "lebanon" },
      { name: "Malaysia", code: "my", slug: "malaysia" },
      { name: "Nepal", code: "np", slug: "nepal" },
      { name: "Philippines", code: "ph", slug: "philippines" },
      { name: "Singapore", code: "sg", slug: "singapore" },
      { name: "South Korea", code: "kr", slug: "south-korea" },
      { name: "Thailand", code: "th", slug: "thailand" },
      { name: "Turkey", code: "tr", slug: "turkey" },
      { name: "Vietnam", code: "vn", slug: "vietnam" },
    ],
  },
  {
    region: "Africa",
    note: "African employer markets",
    countries: [
      { name: "Algeria", code: "dz", slug: "algeria" },
      { name: "Egypt", code: "eg", slug: "egypt" },
      { name: "Ethiopia", code: "et", slug: "ethiopia" },
      { name: "Ghana", code: "gh", slug: "ghana" },
      { name: "Kenya", code: "ke", slug: "kenya" },
      { name: "Libya", code: "ly", slug: "libya" },
      { name: "Mauritius", code: "mu", slug: "mauritius" },
      { name: "Morocco", code: "ma", slug: "morocco" },
      { name: "Nigeria", code: "ng", slug: "nigeria" },
      { name: "South Africa", code: "za", slug: "south-africa" },
      { name: "Sudan", code: "sd", slug: "sudan" },
      { name: "Tunisia", code: "tn", slug: "tunisia" },
    ],
  },
  {
    region: "Americas",
    note: "Employer markets in the Americas",
    countries: [
      { name: "Brazil", code: "br", slug: "brazil" },
      { name: "Canada", code: "ca", slug: "canada" },
      { name: "Chile", code: "cl", slug: "chile" },
      { name: "Colombia", code: "co", slug: "colombia" },
      { name: "Mexico", code: "mx", slug: "mexico" },
      { name: "United States", code: "us", slug: "united-states" },
    ],
  },
];

const ALL_COUNTRIES_COUNT = COUNTRY_GROUPS.reduce((total, group) => total + group.countries.length, 0);

/** Candidate journey — the real steps from application to deployment, in order.
 *  Based on PRG's actual process. No guarantees, no licence claims. */
const CANDIDATE_STEPS = [
  {
    title: "Register in 30 seconds",
    text: "Name, phone, trade, country and experience — that is all PRG needs to start. No long form and no account needed.",
  },
  {
    title: "Screening & interview",
    text: "PRG checks your trade and experience against real employer demands. Shortlisted candidates are interviewed by the employer.",
  },
  {
    title: "Trade test, where required",
    text: "Some destinations and trades require a practical trade test before selection. PRG tells you in advance if yours does.",
  },
  {
    title: "Medical examination",
    text: "Selected candidates complete the medical examination required by the destination country, coordinated step by step.",
  },
  {
    title: "Visa & Protector stamp",
    text: "Visa processing and the Protector stamp are completed through the official process, with fees paid only through bank challan.",
  },
  {
    title: "Ticket & deployment",
    text: "Once every approval is complete, ticketing and departure are coordinated — and PRG follows up after you join.",
  },
];

/** Homepage milestones — real, dated PRG progress only. No invented numbers,
 *  no borrowed success stories, no licence claims. Newest first. */
const MILESTONES = [
  {
    date: "11 December 2026",
    title: "New Website Design Launched",
    text: "A premium new design with the official PRG logo, professional workforce photography and clearer navigation for employers and candidates.",
    href: "/about",
    link: "About PRG →",
  },
  {
    date: "11 December 2026",
    title: "Transportation & Logistics Added",
    text: "Our eighth industry: truck and bus drivers, heavy-vehicle operators, forklift and crane operators, warehouse and cargo staff.",
    href: "/industries/transportation-logistics/",
    link: "View the industry →",
  },
  {
    date: "9 December 2026",
    title: "Protector Stamp Guide Published",
    text: "A free step-by-step guide to the Protector stamp process for Gulf jobs — the documents, fees and full procedure, explained plainly.",
    href: "/resources/protector-stamp-pakistan/",
    link: "Read the guide →",
  },
  {
    date: "December 2026",
    title: "89 Destination Countries",
    text: "Employer markets across the Gulf, Europe, Asia & Pacific, Africa and the Americas — every requirement subject to employer demand and the official process.",
    href: "/countries",
    link: "See all countries →",
  },
  {
    date: "December 2026",
    title: "Employer & Candidate Portals Live",
    text: "Secure portals for employers to submit manpower demands and for candidates to register, upload documents and track their application.",
    href: "/employers",
    link: "For employers →",
  },
] as const;

// Public job listings — ONLY real, confirmed open demands (see lib/jobs.json).
// The file starts empty on purpose: until PRG staff add a real demand, the
// /jobs page shows an honest empty state. Never invent listings here.
export type PublicJob = {
  id: string;
  title: string;
  trade: string;
  country: string;
  countryCode: string;
  industry: string;
  positions?: number;
  deadline?: string;
};
const PUBLIC_JOBS: PublicJob[] = (jobsData as { jobs?: PublicJob[] }).jobs ?? [];
const JOB_INDUSTRIES = SECTORS.map((s) => s.title);

// Remember the job a visitor applied for, so the Quick Apply form on the
// homepage can pre-fill its trade and country. Cleared after one read.
function applyForJob(job: PublicJob) {
  try {
    window.sessionStorage.setItem("prg-apply-job", JSON.stringify({ trade: job.trade, country: job.country, title: job.title }));
  } catch {}
}

function JobCard({ job }: { job: PublicJob }) {
  return (
    <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-premium">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-black leading-snug text-brand-950">{job.title}</h3>
        <span className="shrink-0 rounded-full bg-mist px-3 py-1 text-xs font-extrabold text-brand-950 ring-1 ring-slate-200">{job.industry}</span>
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm font-bold text-slate-600">
        <Flag code={job.countryCode} name={job.country} className="h-5 w-7" />
        {job.country}
      </p>
      <p className="mt-1 text-sm text-slate-600">Trade: <strong className="text-brand-950">{job.trade}</strong></p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-slate-500">
        {typeof job.positions === "number" && job.positions > 0 && (
          <span className="rounded-full bg-mist px-3 py-1 ring-1 ring-slate-200">{job.positions} position{job.positions === 1 ? "" : "s"}</span>
        )}
        {job.deadline && (
          <span className="rounded-full bg-mist px-3 py-1 ring-1 ring-slate-200">Apply by {job.deadline}</span>
        )}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href={`${BASE_PATH}/#quick-apply`} onClick={() => applyForJob(job)} className="btn-gold px-6">Apply Now →</a>
        <a href={`${BASE_PATH}/candidate-portal`} className="btn-gold px-6">Candidate Portal</a>
      </div>
    </article>
  );
}

function JobsEmptyState() {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-mist p-8 shadow-card sm:p-10">
      <p className="eyebrow">No Open Positions Right Now</p>
      <h3 className="mt-3 text-2xl font-black tracking-tight text-brand-950 sm:text-3xl">No open positions listed right now.</h3>
      <p className="mt-3 max-w-2xl leading-7 text-slate-600">PRG lists only real open positions from confirmed employer demands — nothing is invented here. Do not wait for a listing: send your profile now and PRG will contact you the moment a matching demand arrives.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={`${BASE_PATH}/#quick-apply`} className="btn-gold px-7">Apply in 1 Minute →</a>
        <a href={`${BASE_PATH}/employers`} className="btn-gold px-7">Submit a Demand →</a>
        <a href={`${BASE_PATH}/candidate-portal`} className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-extrabold text-brand-950 hover:border-gold/60">Candidate Portal →</a>
      </div>
    </div>
  );
}

const PROCESS = [
  ["Employer Submits Demand", "The employer submits the manpower demand with positions, quantity, salary and terms."],
  ["PRG Reviews Requirements", "PRG reviews the job requirements, destination country and selection criteria."],
  ["Recruitment & Sourcing", "Suitable candidates are sourced against the confirmed job order."],
  ["Screening & Interviews", "Candidates are screened, shortlisted and interviewed by the employer."],
  ["Selection & Medical", "Selected candidates complete medical coordination with status tracking."],
  ["Documentation & Visa", "Documentation, visa and protector steps are coordinated and monitored."],
  ["Deployment & Follow-Up", "Ticketing, deployment and joining follow-up are coordinated with clear visibility."],
] as const;

const WHY = [
  ["Dedicated Recruitment Support", "A coordinated team supports your demand from first review to deployment."],
  ["Candidate Screening", "Candidates are checked against trade, experience and job fit before employer review."],
  ["Transparent Communication", "Clear stages and honest updates keep employers informed at every step."],
  ["Workforce Coordination", "Interviews, medical, documents, visa and ticketing stay connected in one pipeline."],
  ["International Recruitment Knowledge", "The workflow is built around overseas employment requirements and destination markets."],
  ["Employer-Focused Solutions", "Final selection stays with your company; PRG prepares, coordinates and follows up."],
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
    audience: "For Candidates",
    icon: "⬡",
    title: "Protector stamp guide for Gulf jobs",
    summary: "Fees, documents and the full PRG process, from visa to Protector.",
    points: ["What the Protector stamp is and why you need it before flying", "Fees: about Rs 9,200 direct, about Rs 22,200 through a licensed promoter", "Documents, including one valid family member's CNIC photocopy", "PRG's real process — usually done in 1–2 days"],
    href: "/resources/protector-stamp-pakistan/",
  },
  {
    audience: "For Candidates",
    icon: "⬡",
    title: "Wafid (GAMCA) medical guide for Gulf jobs",
    summary: "Booking, centre fees, tests and how to check your fit/unfit result.",
    points: ["Book online only on wafid.com — the system assigns your centre", "Centre fee in Pakistan: Rs 24,000 to Rs 28,000, always take a receipt", "Blood tests, urine test, chest X-ray and general examination", "Fit report valid 60 days — check your result free on wafid.com"],
    href: "/resources/wafid-gamca-medical-pakistan/",
  },
  {
    audience: "For Candidates",
    icon: "⬡",
    title: "Gulf work visa process guide",
    summary: "Saudi, UAE, Qatar, Kuwait, Oman and Bahrain — the real steps, in order.",
    points: ["The employer applies for your visa — nobody can sell you one", "Saudi: Qiwa, E-number, Takamol test, Tasheer fingerprints, e-visa", "Qatar uses its own Visa Centre; UAE entry permit valid two months", "Verify your visa yourself, free, before paying anyone"],
    href: "/resources/gulf-work-visa-process-pakistan/",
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

type MenuKey = "services" | "sectors" | "countries" | "resources" | "jobseekers" | null;

export type PublicPage = "home" | "about" | "services" | "industries" | "countries" | "resources" | "employers" | "job-seekers" | "contact" | "jobs";
export type HubLinks = { title: string; intro: string; links: { label: string; href: string }[] };
const PAGE_META: Record<Exclude<PublicPage, "home">, { crumb: string; title: string; intro: string }> = {
  about: { crumb: "About Us", title: "About Prime Recruitment Group", intro: "International overseas recruitment, coordinated from Pakistan — with a transparent process from demand to deployment." },
  services: { crumb: "Our Services", title: "Our Recruitment Services", intro: "Recruitment support built around your job order — from bulk manpower to project-based hiring." },
  industries: { crumb: "Industries", title: "Industries We Serve", intro: "Manpower for the industries that build, produce and serve." },
  countries: { crumb: "Countries", title: "Countries We Recruit For", intro: "Employers across the Gulf, Europe and beyond — subject to employer demand and the official process." },
  resources: { crumb: "Resources", title: "Resources & Guides", intro: "Practical guidance before you hire or apply." },
  employers: { crumb: "For Employers", title: "For Employers", intro: "Submit your manpower demand with confidence, or sign in to the employer portal." },
  "job-seekers": { crumb: "For Job Seekers", title: "For Job Seekers", intro: "Register your trade for overseas opportunities." },
  contact: { crumb: "Contact Us", title: "Contact PRG", intro: "Employers, candidates and staff — start in the right place." },
  jobs: { crumb: "Open Jobs", title: "Open Jobs — Work Abroad with PRG", intro: "Current open positions from real employer demands. Apply in 30 seconds — no account needed." },
};

export default function PublicSite({ sb, demoMode = false, onOpenDemo, page = "home", hub }: { sb: any; demoMode?: boolean; onOpenDemo?: () => void; page?: PublicPage; hub?: HubLinks }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [activeService, setActiveService] = useState(0);
  const [activeSector, setActiveSector] = useState(0);
  const [activeMarket, setActiveMarket] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [resourceFilter, setResourceFilter] = useState("All");
  const [readiness, setReadiness] = useState<string[]>([]);
  const [countriesOpen, setCountriesOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const t = (key: DictKey) => translate(lang, key);
  const changeLang = (code: string) => {
    setLang(code);
    try { window.localStorage.setItem("prg-language", code); } catch {}
  };
  useEffect(() => {
    const supported = (code?: string | null) => {
      const base = (code || "").toLowerCase().split("-")[0];
      return LANGUAGES.some((l) => l.code === base) ? base : null;
    };
    try {
      const stored = supported(window.localStorage.getItem("prg-language"));
      if (stored) setLang(stored);
    } catch {}
    const browserLang = supported(navigator.language) || supported(navigator.languages?.[0]);
    if (browserLang) setDetectedLang(browserLang);
    // IP-based suggestion (free, CORS-friendly); never blocks rendering.
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    fetch("https://ipapi.co/json/", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const byCountry = data?.country_code ? COUNTRY_LANGUAGE[String(data.country_code).toUpperCase()] : null;
        if (byCountry) setDetectedLang(byCountry);
      })
      .catch(() => {})
      .finally(() => window.clearTimeout(timer));
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = languageByCode(lang).rtl ? "rtl" : "ltr";
  }, [lang]);
  const [countrySearch, setCountrySearch] = useState("");
  const [activeRegion, setActiveRegion] = useState("All");
  const [homeRegion, setHomeRegion] = useState("Gulf");
  const [pageRegion, setPageRegion] = useState("Gulf");
  const [jobSearch, setJobSearch] = useState("");
  const [jobCountry, setJobCountry] = useState("All");
  const [jobIndustry, setJobIndustry] = useState("All");
  const toggleReadiness = (item: string) =>
    setReadiness((prev) => prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]);
  const openLogin = () => { setMobileOpen(false); setOpenMenu(null); setLoginOpen(true); };
  const closeMenus = () => { setMobileOpen(false); setOpenMenu(null); };
  const openCountries = () => { closeMenus(); setCountrySearch(""); setCountriesOpen(true); };
  useEffect(() => {
    if (!countriesOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setCountriesOpen(false); };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = previousOverflow; };
  }, [countriesOpen]);
  const filteredCountryGroups = COUNTRY_GROUPS.map((group) => ({
    ...group,
    countries: group.countries.filter((country) => country.name.toLowerCase().includes(countrySearch.trim().toLowerCase())),
  })).filter((group) => group.countries.length > 0 && (countrySearch.trim() !== "" || activeRegion === "All" || group.region === activeRegion));

  const menus: { key: Exclude<MenuKey, null>; label: string; heading: string; intro: string; links: { label: string; href: string; text: string; serviceIndex?: number; action?: "countries" }[] }[] = [
    {
      key: "services", label: "Our Services", heading: "Employer recruitment services",
      intro: "One coordinated route from manpower demand to deployment.",
      links: SERVICES.map((service, i) => ({ label: service.title, href: `${BASE_PATH}/services`, text: service.summary })),
    },
    {
      key: "sectors", label: "Industries", heading: "Industries we serve",
      intro: "Focused screening for the industries PRG serves.",
      links: SECTORS.map((sector) => ({ label: sector.title, href: `${BASE_PATH}/industries/${sector.slug}`, text: sector.text })),
    },
    {
      key: "countries", label: "Global Network", heading: "Employer markets",
      intro: "Gulf, Europe, Asia & Pacific, Africa, the Americas and other international markets — subject to employer demand and the official process.",
      links: [
        { label: "View All Countries", href: `${BASE_PATH}/countries`, text: `See all ${ALL_COUNTRIES_COUNT} countries grouped by region.`, action: "countries" as const },
        ...MARKETS.map((market) => ({ label: market.name, href: `${BASE_PATH}/countries`, text: market.region })),
      ],
    },
    {
      key: "resources", label: "Resources", heading: "Guides for employers and candidates",
      intro: "Practical checklists and safety guidance before you apply or hire.",
      links: [
        { label: "Protector stamp guide", href: `${BASE_PATH}/resources/protector-stamp-pakistan`, text: "Fees, documents and the full PRG process for Gulf jobs." },
        { label: "Employer demand checklist", href: `${BASE_PATH}/resources`, text: "Prepare a complete manpower job order." },
        { label: "Candidate document checklist", href: `${BASE_PATH}/resources`, text: "Keep essential documents ready." },
        { label: "Interview preparation", href: `${BASE_PATH}/resources`, text: "Present your experience clearly." },
        { label: "Avoid recruitment scams", href: `${BASE_PATH}/resources`, text: "Verify jobs, documents and payment requests." },
        { label: "Our Vision & Process", href: `${BASE_PATH}/about`, text: "How PRG works from demand to deployment." },
      ],
    },
    {
      key: "jobseekers", label: "Job Seekers", heading: "For job seekers",
      intro: "Register your trade, track your application and stay safe from recruitment scams.",
      links: [
        { label: "Open Jobs", href: `${BASE_PATH}/jobs`, text: "See current open positions and apply in 30 seconds." },
        { label: "Candidate Portal", href: `${BASE_PATH}/candidate-portal`, text: "Sign in or create your candidate account, complete your profile and track your application." },
        { label: "Candidate Registration", href: `${BASE_PATH}/job-seekers`, text: "Register your trade, experience and preferred country." },
        { label: "Candidate document checklist", href: `${BASE_PATH}/resources`, text: "Keep essential documents ready." },
        { label: "Avoid recruitment scams", href: `${BASE_PATH}/resources`, text: "Verify jobs, documents and payment requests." },
      ],
    },
  ];

  // Demo-style header: gold underline under the current page in the nav row.
  const menuPage: Record<string, PublicPage> = { services: "services", sectors: "industries", countries: "countries", resources: "resources", jobseekers: "job-seekers" };
  const isMenuActive = (key: string) => page === menuPage[key];
  // Redesign hero headline: "Connecting Global Talent with" white /
  // "Leading Employers" gold, on two lines.
  const heroTitle = t("heroTitle");
  const heroGoldWord = "Leading Employers";
  const heroGoldIdx = heroTitle.indexOf(heroGoldWord);

  return (
    <div id="top" className="min-h-screen bg-mist pb-[76px] text-slate-800 lg:pb-0">
      <AutoTranslate lang={lang} />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-extrabold focus:text-brand-950 focus:shadow-premium">Skip to main content</a>
      <header className="sticky top-0 z-40 shadow-[0_18px_45px_rgba(7,24,46,0.22)]" onMouseLeave={() => setOpenMenu(null)} onKeyDown={(e) => { if (e.key === "Escape") closeMenus(); }}>
        <div className="bg-brand-900 text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] font-bold sm:px-6 sm:text-xs lg:px-8">
            <span className="min-w-0 truncate">Overseas Manpower Recruitment from Pakistan</span>
            <span className="flex shrink-0 items-center gap-2 sm:gap-3">
              <LanguageSelector lang={lang} detected={detectedLang} onChange={changeLang} />
              <InstallAppButton className="rounded-full bg-gold px-3 py-1 font-extrabold text-brand-950 transition hover:bg-goldlight max-sm:hidden" />
              <a href={`${BASE_PATH}/job-seekers`} className="hidden hover:text-goldlight sm:inline">{t("forCandidates")}</a>
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="hover:text-goldlight">Staff Demo</button>
                : <button onClick={openLogin} className="hover:text-goldlight">{t("staffLogin")}</button>}
            </span>
          </div>
        </div>

        <div className="relative border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <a href={`${BASE_PATH}/`} className="shrink-0" aria-label="Prime Recruitment Group home"><Logo size="compact" /></a>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <a href={`${BASE_PATH}/candidate-portal`} className="hidden min-h-[44px] items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-extrabold text-brand-950 hover:bg-slate-100 xl:inline-flex">{t("candidateLogin")}</a>
              <a href={`${BASE_PATH}/employer-portal`} className="hidden min-h-[44px] items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-extrabold text-brand-950 hover:bg-slate-100 xl:inline-flex">{t("employerLogin")}</a>
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="hidden font-extrabold text-brand-950 hover:text-golddark sm:inline-flex">Staff Demo</button>
                : <button onClick={openLogin} className="hidden font-extrabold text-brand-950 hover:text-golddark sm:inline-flex">{t("staffLogin")}</button>}
              <a href={`${BASE_PATH}/#quick-apply`} className="btn-gold hidden !rounded-full sm:inline-flex">Apply Now</a>
              <InstallAppButton className="hidden min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-gold px-2.5 text-xs font-extrabold text-brand-950 transition hover:bg-goldlight sm:inline-flex sm:px-3 sm:text-sm xl:hidden" />
              <button className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-xl border border-slate-300 px-2.5 text-sm font-bold text-brand-950 sm:px-3 xl:hidden"
                onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Toggle menu">☰ {t("menu")}</button>
            </div>
          </div>

          {/* Redesign nav: Home, About PRG, Industries, Services, Global Network, Careers, Contact.
              Resources and Job Seekers pages stay live (footer + portals) but are no longer main-nav items. */}
          <nav className="mx-auto hidden max-w-7xl items-center justify-center gap-1 border-t border-slate-200 px-4 py-1.5 sm:px-6 lg:px-8 xl:flex" aria-label="Main navigation">
            <a className={`nav-link ${page === "home" ? "nav-link-active" : ""}`} href={`${BASE_PATH}/`} onMouseEnter={() => setOpenMenu(null)} aria-current={page === "home" ? "page" : undefined}>{t("home")}</a>
            <a className={`nav-link ${page === "about" ? "nav-link-active" : ""}`} href={`${BASE_PATH}/about`} onMouseEnter={() => setOpenMenu(null)} aria-current={page === "about" ? "page" : undefined}>{t("aboutPrg")}</a>
            {(["sectors", "services", "countries"] as const).map((key) => (
              <button key={key} type="button" aria-expanded={openMenu === key} aria-haspopup="true"
                onMouseEnter={() => setOpenMenu(key)}
                onClick={() => setOpenMenu(openMenu === key ? null : key)}
                className={`nav-link inline-flex items-center gap-1.5 ${isMenuActive(key) ? "nav-link-active" : ""} ${openMenu === key ? "bg-gold/15 !text-golddark hover:bg-gold/20" : ""}`}>
                {t(key === "sectors" ? "industries" : key === "services" ? "servicesNav" : "globalNetwork")}
                <svg aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 transition ${openMenu === key ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
              </button>
            ))}
            <a className={`nav-link ${page === "jobs" ? "nav-link-active" : ""}`} href={`${BASE_PATH}/jobs`} onMouseEnter={() => setOpenMenu(null)} aria-current={page === "jobs" ? "page" : undefined}>{t("careers")}</a>
            <a className={`nav-link ${page === "contact" ? "nav-link-active" : ""}`} href={`${BASE_PATH}/contact`} onMouseEnter={() => setOpenMenu(null)} aria-current={page === "contact" ? "page" : undefined}>{t("contactNav")}</a>
          </nav>

          {openMenu && (
            <div className="absolute inset-x-0 top-full hidden border-b border-slate-200 bg-white shadow-premium xl:block">
              {menus.filter((menu) => menu.key === openMenu).map((menu) => (
                <div key={menu.key} className="mx-auto grid max-w-7xl grid-cols-[0.75fr_2.25fr] gap-8 px-8 py-7">
                  <div className="rounded-3xl bg-brand-950 p-6 text-white">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-goldlight">Prime Recruitment Group</p>
                    <h2 className="mt-3 text-2xl font-black leading-tight">{menu.heading}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{menu.intro}</p>
                    <a href={`${BASE_PATH}/employers`} onClick={closeMenus} className="btn-gold mt-5">{t("hireWorkforce")} →</a>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {menu.links.map((link) => (
                      <a key={`${menu.key}-${link.label}`} href={link.href}
                        onClick={(e) => { if (link.action === "countries") { e.preventDefault(); openCountries(); return; } closeMenus(); }}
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
            <nav className="max-h-[calc(100vh-120px)] overflow-y-auto border-t border-slate-200 px-4 pb-5 pt-3 xl:hidden" aria-label="Mobile navigation">
              <div className="grid gap-2">
                {menus.filter((menu) => ["services", "sectors", "countries"].includes(menu.key)).map((menu) => (
                  <details key={menu.key} className="group rounded-2xl border border-slate-200 bg-slate-50">
                    <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-4 py-3 font-extrabold text-brand-950">
                      {menu.label}<svg aria-hidden="true" className="h-4 w-4 shrink-0 transition group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                    </summary>
                    <div className="grid gap-1 px-2 pb-3">
                      {menu.links.map((link) => (
                        <a key={`${menu.key}-${link.label}`} href={link.href}
                          onClick={(e) => { if (link.action === "countries") { e.preventDefault(); openCountries(); return; } closeMenus(); }}
                          className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-gold/10 hover:text-golddark">{link.label}</a>
                      ))}
                    </div>
                  </details>
                ))}
                {[["Home", `${BASE_PATH}/`], ["About PRG", `${BASE_PATH}/about`], ["Careers", `${BASE_PATH}/jobs`], ["Contact", `${BASE_PATH}/contact`]].map(([label, href]) => (
                  <a key={href} href={href} onClick={closeMenus} className="rounded-2xl border border-slate-200 px-4 py-3 font-extrabold text-brand-950 hover:bg-gold/10">{label}</a>
                ))}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <a href={`${BASE_PATH}/employers`} onClick={closeMenus} className="btn-gold w-full">{t("hireWorkforce")}</a>
                  <a href={`${BASE_PATH}/job-seekers`} onClick={closeMenus} className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-3 py-2.5 text-center text-sm font-extrabold text-brand-950">{t("registerCandidate")}</a>
                </div>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <a href={`${BASE_PATH}/employer-portal`} onClick={closeMenus} className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-3 py-2.5 text-center text-sm font-extrabold text-brand-950">{t("employerLogin")}</a>
                  <a href={`${BASE_PATH}/candidate-portal`} onClick={closeMenus} className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-3 py-2.5 text-center text-sm font-extrabold text-brand-950">{t("candidatePortal")}</a>
                </div>
                <InstallAppButton className="mt-1 w-full rounded-xl bg-gold px-4 py-3 font-extrabold text-brand-950 transition hover:bg-goldlight" />
                {demoMode && onOpenDemo
                  ? <button onClick={onOpenDemo} className="mt-1 w-full rounded-xl bg-slate-100 px-4 py-3 font-extrabold text-brand-950">Open Staff Demo</button>
                  : <button onClick={openLogin} className="mt-1 w-full rounded-xl bg-slate-100 px-4 py-3 font-extrabold text-brand-950">{t("staffLogin")}</button>}
              </div>
            </nav>
          )}
        </div>
      </header>

      <main id="main-content">
        {page !== "home" && (
        <section className="relative overflow-hidden bg-white text-brand-950">
          <GlobalWallpaper subtle />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="text-xs font-bold uppercase tracking-[0.18em] text-golddark">
              <a href={`${BASE_PATH}/`} className="hover:text-golddark">Home</a> <span aria-hidden="true"> / </span> <span className="text-brand-950">{PAGE_META[page].crumb}</span>
            </nav>
            <h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">{PAGE_META[page].title}</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-600">{PAGE_META[page].intro}</p>
          </div>
        </section>
        )}
        {/* Hero: redesign — navy, globe, city skyline, four worker photos.
            Variant "full" (alternative preview): the complete city background
            image is the hero background and the four separate cards are not
            shown, so the hero still has exactly four unique faces. */}
        {page === "home" && (
        <section className={`relative overflow-hidden bg-[#001B35] text-white ${HERO_VARIANT === "full" ? "lg:min-h-[640px]" : ""}`}>
          {HERO_VARIANT === "full" ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_CITY_FULL.src} alt={HERO_CITY_FULL.alt} loading="eager" fetchPriority="high" width={1672} height={941} decoding="async"
                style={{ objectPosition: HERO_CITY_FULL.position }}
                className="absolute inset-0 hidden h-full w-full object-cover lg:block" />
              {/* Dark gradient on the left only, so the headline stays readable over the image */}
              <div className="absolute inset-0 hidden bg-gradient-to-r from-[#001B35]/90 via-[#001B35]/45 to-[#001B35]/5 lg:block" />
            </>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE_PATH}/hero-globe.svg`} alt="Planet Earth at night with city lights" loading="eager" fetchPriority="high" width={1400} height={1400} decoding="async"
                className="absolute -top-[8%] right-0 h-[116%] w-full object-cover object-center opacity-90 lg:w-[66%] lg:-right-[26%]" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#001B35] via-[#001B35]/45 to-[#001B35]/10" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_50%,rgba(245,181,27,0.18),transparent_45%)]" />
              <HeroPhotos />
            </>
          )}
          <div className={`relative mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20 ${HERO_VARIANT === "full" ? "pb-10 lg:pb-16" : "pb-48 sm:pb-48 lg:pb-52"}`}>
            <div className="max-w-3xl">
              <p className="mb-4 text-xs font-black uppercase tracking-[0.3em] text-[#F5B51B] sm:text-sm">{t("heroTagline")}</p>
              <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-[46px]">
                {heroGoldIdx >= 0 ? (
                  <>
                    <span className="block">{heroTitle.slice(0, heroGoldIdx).trimEnd()}</span>
                    <span className="block text-[#F5B51B]">{heroGoldWord}</span>
                  </>
                ) : (
                  heroTitle
                )}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">{t("heroDescription")}</p>
              <p className="mt-5 text-base font-bold tracking-wide text-slate-200 sm:text-lg">Construction • Manufacturing • Hospitality • Engineering</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={`${BASE_PATH}/employers`} className="inline-flex rounded-full bg-gradient-to-b from-[#FFC926] via-[#F5B51B] to-[#E8A90C] px-8 py-3.5 text-base font-extrabold text-[#001B35] shadow-[0_10px_25px_rgba(245,181,27,0.35)] transition hover:brightness-110">{t("requestManpower")}</a>
                <a href={`${BASE_PATH}/job-seekers`} className="inline-flex rounded-full border-2 border-white/80 bg-white/10 px-8 py-3.5 text-base font-extrabold text-white backdrop-blur transition hover:bg-white hover:text-[#001B35]">{t("registerCandidate")}</a>
              </div>
            </div>
          </div>
          {HERO_VARIANT === "full" && (
            /* Mobile/tablet: the complete city background as a full-width band below the text, so all four faces stay visible. */
            <div className="relative lg:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_CITY_FULL.src} alt={HERO_CITY_FULL.alt} loading="lazy" decoding="async" className="w-full" />
            </div>
          )}
        </section>
        )}

        {/* Industries preview — homepage (7 featured sectors; /industries page keeps all 10 cards) */}
        {page === "home" && (
        <section id="industries-preview" className="bg-mist py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{t("industries")}</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">{t("industriesPreviewTitle")}</h2>
                <p className="mt-3 max-w-2xl leading-7 text-slate-600">{t("industriesPreviewIntro")}</p>
              </div>
              <a href={`${BASE_PATH}/industries`} className="text-sm font-extrabold text-golddark hover:underline">View all industries →</a>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {PREVIEW_SECTORS.map((sector) => (
                <a key={sector.title} href={`${BASE_PATH}/industries/${PREVIEW_SLUGS[sector.title]}`} className="group rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-premium">
                  <span className="text-2xl text-golddark" aria-hidden="true">{sector.icon}</span>
                  <span className="mt-3 block text-lg font-black text-brand-950">{sector.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600">{sector.text}</span>
                  <span className="mt-4 block text-sm font-extrabold text-golddark group-hover:underline">View industry details →</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Employer and candidate paths — moved below the demo hero */}
        {page === "home" && (
        <section className="bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-12 lg:grid-cols-[1.08fr_0.92fr]">
              <div>
                <p className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                  {t("heroSub")}
                </p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <a href={`${BASE_PATH}/employers`} className="group rounded-3xl border border-gold/60 bg-gradient-to-br from-goldlight via-gold to-golddark p-5 text-brand-950 shadow-premium transition hover:-translate-y-0.5 hover:brightness-110">
                    <span className="text-xs font-black uppercase tracking-[0.18em]">{t("employers")}</span>
                    <span className="mt-2 block text-xl font-black">{t("submitDemand").toUpperCase()} →</span>
                    <span className="mt-1 block text-sm font-semibold leading-6 text-brand-900/80">Submit trade, quantity, salary and terms for review.</span>
                  </a>
                  <a href={`${BASE_PATH}/services`} className="group rounded-3xl border border-slate-200 bg-white p-5 text-brand-950 shadow-premium transition hover:-translate-y-0.5 hover:border-gold/60">
                    <span className="text-xs font-black uppercase tracking-[0.18em] text-golddark">{t("services")}</span>
                    <span className="mt-2 block text-xl font-black">{t("exploreServices").toUpperCase()} →</span>
                    <span className="mt-1 block text-sm font-semibold leading-6 text-slate-600">Bulk, skilled, semi-skilled, unskilled and project-based recruitment.</span>
                  </a>
                </div>
                <a href="#quick-apply" className="mt-3 flex items-center justify-between gap-4 rounded-3xl border border-gold/60 bg-gradient-to-br from-goldlight via-gold to-golddark p-5 text-brand-950 shadow-premium transition hover:-translate-y-0.5 hover:brightness-110">
                  <span>
                    <span className="block text-xs font-black uppercase tracking-[0.18em]">For Job Seekers</span>
                    <span className="mt-1 block text-xl font-black">APPLY NOW — IT TAKES 30 SECONDS →</span>
                    <span className="mt-1 block text-sm font-semibold leading-6 text-brand-900/80">Name, phone, trade, country and experience — then send it to PRG on WhatsApp.</span>
                  </span>
                  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-950 text-2xl text-gold">✎</span>
                </a>
              </div>

              <aside className="relative self-center rounded-[2rem] border border-slate-200 bg-white p-5 shadow-premium sm:p-7" aria-label="Recruitment journey summary">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">Employer Journey</p>
                    <h2 className="mt-2 text-2xl font-black">Demand to deployment</h2>
                  </div>
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-golddark ring-1 ring-gold/40">7 clear stages</span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Employer journey stages">
                  {PROCESS.map(([title], i) => (
                    <button key={title} type="button" role="tab" aria-selected={activeStage === i} onClick={() => setActiveStage(i)}
                      className={`min-h-[52px] rounded-2xl px-2 py-2 text-left ring-1 transition ${activeStage === i ? "bg-gold text-brand-950 ring-gold" : "bg-slate-100 text-slate-600 ring-slate-200 hover:bg-gold/10"}`}>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-black ${activeStage === i ? "bg-brand-950 text-gold" : "bg-gold/15 text-golddark"}`}>{i + 1}</span>
                      <span className="mt-1 block text-[11px] font-extrabold leading-4">{title}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-white p-5 text-brand-950 shadow-card" role="tabpanel" aria-live="polite">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-black">{PROCESS[activeStage][0]}</h3>
                    <span className="rounded-full bg-[#FBF8F1] px-3 py-1 text-xs font-extrabold text-golddark ring-1 ring-gold/30">Stage {activeStage + 1} of 7</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{PROCESS[activeStage][1]}</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                    <div className="h-full rounded-full bg-gradient-to-r from-golddark to-goldlight transition-all duration-500" style={{ width: `${((activeStage + 1) / PROCESS.length) * 100}%` }} />
                  </div>
                </div>
                <a href={`${BASE_PATH}/employers`} className="btn-primary mt-6 w-full bg-gold text-base hover:bg-gold">Start With Your Demand</a>
                <p className="mt-3 text-center text-xs leading-5 text-slate-500">Tell us the trade, quantity and terms. PRG will review the requirement and coordinate the next step.</p>
              </aside>
            </div>

            <div className="mt-12 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 xl:grid-cols-4" aria-label="PRG process trust points">
              {["End-to-end demand-to-deployment process", "AI-assisted candidate matching", "Document, medical & visa tracking", "Secure staff-only coordination portal"].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-black text-brand-950">✓</span>
                  <span className="font-semibold leading-6 text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}


        {/* Explore PRG — short highlights linking to each page */}
        {page === "home" && (
        <section className="bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow">Explore Prime Recruitment Group</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Everything you need, on its own page.</h2>
              <p className="mt-4 leading-7 text-slate-600">Choose where to start — employers, candidates and partners each have a clear route.</p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: "About Us", text: "Who PRG is and how we work, from demand to deployment.", href: "/about" },
                { title: "Our Services", text: "Bulk, skilled, semi-skilled, unskilled and project-based recruitment.", href: "/services" },
                { title: "Industries", text: "Construction, manufacturing, hospitality, engineering and more.", href: "/industries" },
                { title: "Countries", text: "Employer markets across the Gulf, Europe and beyond.", href: "/countries" },
                { title: "Resources", text: "Checklists and safety guides for employers and candidates.", href: "/resources" },
                { title: "For Employers", text: "Submit a manpower demand or sign in to the employer portal.", href: "/employers" },
                { title: "For Job Seekers", text: "Register your trade and prepare for overseas opportunities.", href: "/job-seekers" },
                { title: "Contact Us", text: "Email, WhatsApp and the right starting point for everyone.", href: "/contact" },
                { title: "Open Jobs", text: "See current open positions and apply in 30 seconds.", href: "/jobs" },
              ].map((card) => (
                <a key={card.href} href={`${BASE_PATH}${card.href}`} className="group rounded-3xl border border-slate-200 bg-mist p-6 shadow-card transition hover:-translate-y-1 hover:border-gold/60 hover:shadow-premium">
                  <span className="block text-lg font-black text-brand-950 group-hover:text-golddark">{card.title} →</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600">{card.text}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Open jobs preview on the homepage */}
        {page === "home" && (
        <section className="bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow">Open Jobs</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Work abroad — current openings.</h2>
              <p className="mt-4 leading-7 text-slate-600">Real open positions from employer demands. Applying does not guarantee selection or deployment.</p>
            </div>
            <div className="mt-9">
              {PUBLIC_JOBS.length === 0 ? (
                <JobsEmptyState />
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {PUBLIC_JOBS.slice(0, 3).map((job) => <JobCard key={job.id} job={job} />)}
                  </div>
                  <div className="mt-7">
                    <a href={`${BASE_PATH}/jobs`} className="btn-gold px-7">View All Open Jobs ({PUBLIC_JOBS.length}) →</a>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Countries on the homepage — regions with flags */}
        {page === "home" && (
        <section className="bg-mist py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow">Countries We Recruit For</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">{ALL_COUNTRIES_COUNT} countries, grouped by region.</h2>
              <p className="mt-4 leading-7 text-slate-600">Pick a region to see its countries. Every market is subject to employer demand, destination rules and the official recruitment process — deployment is never guaranteed for any country.</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Country regions">
              {COUNTRY_GROUPS.map((group) => (
                <button key={group.region} type="button" role="tab" aria-selected={homeRegion === group.region} onClick={() => setHomeRegion(group.region)}
                  className={`rounded-full px-5 py-2.5 text-sm font-extrabold ring-1 transition ${homeRegion === group.region ? "bg-gold text-brand-950 ring-gold" : "bg-white text-brand-950 ring-slate-200 hover:border-gold/60 hover:text-golddark"}`}>
                  {group.region} ({group.countries.length})
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COUNTRY_GROUPS.find((g) => g.region === homeRegion)!.countries.map((country) => (
                <a key={country.slug} href={`${BASE_PATH}/countries/${country.slug}/`} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-premium">
                  <Flag code={country.code} name={country.name} className="h-6 w-9" />
                  <span className="flex-1 font-extrabold text-brand-950 group-hover:text-golddark">{country.name}</span>
                  <span aria-hidden="true" className="font-black text-golddark">→</span>
                </a>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={openCountries} className="btn-gold px-7">View All Countries ({ALL_COUNTRIES_COUNT}) →</button>
              <a href={`${BASE_PATH}/countries`} className="btn-gold px-7">Open Countries Page →</a>
            </div>
          </div>
        </section>
        )}

        {/* Milestones — real PRG progress, published as it happens */}
        {page === "home" && (
        <section id="milestones" className="bg-[#001B35] py-14 text-white lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold">PRG Milestones</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{t("milestonesTitle")}</h2>
              <p className="mt-4 leading-7 text-slate-300">{t("milestonesIntro")}</p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {MILESTONES.map((m) => (
                <a key={m.title} href={`${BASE_PATH}${m.href}`} className="group rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 transition hover:-translate-y-1 hover:bg-white/10 hover:ring-gold/50">
                  <span className="inline-block rounded-full bg-gold/15 px-3 py-1 text-xs font-extrabold text-gold ring-1 ring-gold/40">{m.date}</span>
                  <span className="mt-3 block text-lg font-black">{m.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-300">{m.text}</span>
                  <span className="mt-4 block text-sm font-extrabold text-gold group-hover:underline">{m.link}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Candidate help — how it works for job seekers, documents and safety */}
        {page === "home" && (
        <section id="candidate-help" className="bg-mist py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow">For Job Seekers</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">{t("candidateHelpTitle")}</h2>
              <p className="mt-4 leading-7 text-slate-600">{t("candidateHelpIntro")}</p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CANDIDATE_STEPS.map((step, i) => (
                <div key={step.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold text-base font-black text-brand-950">{i + 1}</span>
                  <span className="mt-4 block text-lg font-black text-brand-950">{step.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600">{step.text}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-7">
                <h3 className="text-lg font-black text-brand-950">Documents to keep ready</h3>
                <ul className="mt-4 grid gap-3 text-sm font-semibold text-slate-700 sm:grid-cols-2">
                  {["Valid passport", "CNIC (front and back)", "Recent photographs", "CV or experience proof", "Trade certificates, if any", "Family CNIC copy for Protector"].map((doc) => (
                    <li key={doc} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-black text-brand-950">✓</span>{doc}</li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-5 text-slate-500">Exact documents depend on the destination country and employer. PRG confirms your list before any step begins.</p>
              </div>
              <div className="rounded-3xl border border-gold/50 bg-gradient-to-br from-goldlight/40 via-white to-white p-6 shadow-card sm:p-7">
                <h3 className="text-lg font-black text-brand-950">Stay safe — read this first</h3>
                <ul className="mt-4 space-y-3 text-sm font-semibold leading-6 text-slate-700">
                  <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-950 text-xs font-black text-gold">!</span>Never pay cash to any middleman. Official fees are paid only through bank challan.</li>
                  <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-950 text-xs font-black text-gold">!</span>No one can guarantee a visa or a job. Anyone who promises one is not telling the truth.</li>
                  <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-950 text-xs font-black text-gold">!</span>Keep your original passport with you until the official process requires it.</li>
                </ul>
                <a href={`${BASE_PATH}/resources/protector-stamp-pakistan/`} className="mt-5 inline-flex min-h-[48px] items-center rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-extrabold text-brand-950 hover:bg-gold/10">Read the free Protector stamp guide →</a>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#quick-apply" className="btn-gold px-7">Apply in 30 Seconds →</a>
              <a href={`${BASE_PATH}/candidate-portal`} className="inline-flex min-h-[48px] items-center rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-extrabold text-brand-950 hover:bg-gold/10">Candidate Portal — upload your CV</a>
            </div>
          </div>
        </section>
        )}

        {/* Quick Apply — short candidate form on the homepage */}
        {page === "home" && (
        <section id="quick-apply" className="scroll-mt-32 bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-[2rem] bg-white text-brand-950 shadow-premium ring-1 ring-slate-200">
              <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
                <div className="relative p-7 sm:p-10">
                  <GlobalWallpaper subtle />
                  <div className="relative">
                    <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">For Job Seekers</p>
                    <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Apply in 30 seconds.</h2>
                    <p className="mt-4 leading-7 text-slate-600">Five short fields — no long form, no account needed. Send it to PRG here, then share it on WhatsApp in one tap.</p>
                    <ul className="mt-6 space-y-3 text-sm font-semibold text-slate-700">
                      {["Name, phone, trade, country and experience only", "Your details go straight to PRG for review", "Upload your CV later in the Candidate Portal"].map((x) => (
                        <li key={x} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-black text-brand-950">✓</span>{x}</li>
                      ))}
                    </ul>
                    <a href={`${BASE_PATH}/candidate-portal`} className="mt-7 inline-flex min-h-[48px] items-center rounded-2xl border border-slate-300 px-6 py-3 text-sm font-extrabold text-brand-950 hover:bg-gold/10">Upload CV in Candidate Portal →</a>
                    <p className="mt-5 text-xs leading-5 text-slate-500">Applying does not guarantee selection or deployment. PRG contacts you only if a suitable opportunity matches your trade.</p>
                  </div>
                </div>
                <div className="bg-white text-brand-950">
                  <QuickApplyForm sb={sb} demoMode={demoMode} />
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Trust + About (no unverified statistics) */}
        {page === "about" && (
        <section id="about" className="scroll-mt-32 bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="eyebrow">About Prime Recruitment Group</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">International overseas recruitment, coordinated from Pakistan.</h2>
                <p className="mt-4 leading-7 text-slate-600">PRG connects international employers with skilled, semi-skilled and unskilled Pakistani manpower for construction, manufacturing, hospitality, engineering, technical and industrial projects.</p>
                <p className="mt-3 text-sm leading-6 text-slate-500">Company registration, licence and contact details will be published here once verified information is supplied. No unverified figures are displayed.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[["Recruitment Expertise","Demand review, sourcing, screening and employer-led selection."],["Industries Served","Construction, manufacturing, hospitality, engineering, technical and industrial workforce."],["International Markets","Complete Gulf, Europe, Asia & Pacific, Africa, the Americas and other international employer markets."],["Workforce Solutions","Bulk, project-based and international manpower supply in one pipeline."]].map(([t,x])=>(
                  <article key={t} className="rounded-3xl border border-slate-200 bg-mist p-6 shadow-card">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-goldlight to-golddark font-black text-brand-950">✓</span>
                    <h3 className="mt-4 font-black text-brand-950">{t}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{x}</p>
                  </article>))}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* WhatsApp Channel follow band — homepage */}
        {page === "home" && (
        <section className="bg-mist py-12 lg:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start gap-6 rounded-[2rem] bg-brand-950 p-7 text-white shadow-premium sm:p-10 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">PRG WhatsApp Channel</p>
                <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Follow PRG on WhatsApp</h2>
                <p className="mt-3 leading-7 text-white/80">Visa updates, new manpower demands and overseas job alerts — straight to your WhatsApp. One tap to follow, no spam.</p>
              </div>
              <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#25D366] px-7 py-4 text-base font-extrabold text-brand-950 shadow-premium transition hover:-translate-y-0.5 hover:brightness-110">
                <WhatsAppIcon className="h-6 w-6" /> Follow on WhatsApp
              </a>
            </div>
          </div>
        </section>
        )}

        {/* Employer services tabs */}
        {page === "services" && (
        <section id="services" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="eyebrow">{t("services")}</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Recruitment support built around your job order.</h2>
            </div>
            <p className="leading-7 text-slate-600">Choose a service to see how PRG coordinates each stage. The goal is simple: suitable candidates, employer-led selection, and visible progress until deployment.</p>
          </div>

          <div className="mt-9 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
            <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-3" role="tablist" aria-label="Employer services">
              {SERVICES.map((service, i) => (
                <button key={service.id} type="button" role="tab" aria-selected={activeService === i}
                  onClick={() => setActiveService(i)}
                  className={`min-h-[48px] shrink-0 rounded-2xl px-4 py-3 text-left text-sm font-extrabold transition ${activeService === i ? "bg-gold text-brand-950 shadow-md" : "bg-white text-brand-900 ring-1 ring-slate-200 hover:border-gold/60 hover:text-golddark"}`}>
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
                <a href={`${BASE_PATH}/employers`} className="btn-gold mt-7 px-7">Submit Manpower Demand →</a>
              </div>
              <div className="relative overflow-hidden bg-[#FBF8F1] p-7 text-brand-950 ring-1 ring-gold/30 sm:p-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(176,141,87,.32),transparent_34%),radial-gradient(circle_at_10%_95%,rgba(176,141,87,.38),transparent_36%)]" />
                <div className="relative">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">What PRG coordinates</p>
                  <ul className="mt-6 space-y-4">
                    {SERVICES[activeService].checklist.map((item) => (
                      <li key={item} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold font-black text-brand-950">✓</span>
                        <span className="font-semibold leading-6">{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm leading-6 text-slate-500">Final candidate selection always remains with the employer.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Sectors */}
        {page === "industries" && (
        <section id="sectors" className="scroll-mt-32 bg-mist py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow">{t("industries")}</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Manpower for the industries that build, produce and serve.</h2>
              <p className="mt-4 leading-7 text-slate-600">Share your job order and required skills. Candidates are screened and shortlisted against your actual vacancy — not sent at random.</p>
            </div>
            <figure className="relative mt-9 overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE_PATH}/images/construction-workers.webp`} alt="Construction workers in safety helmets and vests at a building site" loading="lazy" width={1920} height={1280} decoding="async"
                className="aspect-[16/10] w-full object-cover object-top sm:aspect-[21/9]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/45 to-transparent p-6 pt-16 text-white sm:p-8 sm:pt-20">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Skilled & General Workforce</p>
                <p className="mt-1 max-w-xl text-lg font-black sm:text-xl">Workers prepared for construction, manufacturing, hospitality and more.</p>
              </figcaption>
            </figure>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SECTORS.map((sector)=>(
                <a key={sector.title} href={`${BASE_PATH}/industries/${sector.slug}`}
                  className="group block rounded-3xl bg-white p-6 text-left text-brand-950 shadow-card ring-1 ring-slate-200 transition hover:-translate-y-1 hover:ring-gold/60">
                  <span className="text-2xl text-golddark" aria-hidden="true">{sector.icon}</span>
                  <span className="mt-3 block text-lg font-black">{sector.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600">{sector.text}</span>
                  <span className="mt-4 block text-sm font-extrabold text-golddark group-hover:underline">View industry details →</span>
                </a>))}
            </div>
            <div className="mt-9 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
              <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                <div className="bg-[#FBF8F1] p-5 text-brand-950 sm:p-7" role="tablist" aria-label="Workforce sector explorer">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">Sector Explorer</p>
                  <h3 className="mt-3 text-2xl font-black">Choose your workforce sector</h3>
                  <div className="mt-6 grid gap-2">
                    {SECTORS.map((sector, i) => (
                      <button key={sector.title} type="button" role="tab" aria-selected={activeSector === i} onClick={() => setActiveSector(i)}
                        className={`flex min-h-[56px] items-center gap-3 rounded-2xl px-4 py-3 text-left font-extrabold ring-1 transition ${activeSector === i ? "bg-white text-brand-950 ring-gold" : "bg-white text-slate-600 ring-slate-200 hover:bg-gold/10"}`}>
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${activeSector === i ? "bg-gold text-brand-950" : "bg-gold/15 text-golddark"}`} aria-hidden="true">{sector.icon}</span>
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
                    <a href={`${BASE_PATH}/employers`} className="btn-gold mt-7 px-7">Request {SECTORS[activeSector].title} Workforce →</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Countries / markets */}
        {page === "countries" && (
        <section id="countries" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="eyebrow">{t("countries")}</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Employers across the Gulf, Europe and beyond.</h2>
            </div>
            <div>
              <p className="leading-7 text-slate-600">PRG can support employer requirements across the Gulf, Europe, Asia & Pacific, Africa and the Americas, subject to employer demand and the official process for each destination. Every requirement is reviewed against the country, trade, salary and terms in the job order.</p>
              <button type="button" onClick={openCountries} className="btn-gold mt-5 px-7">{t("viewAllCountries")} ({ALL_COUNTRIES_COUNT}) →</button>
            </div>
          </div>
          <div className="mt-9 grid overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-slate-200 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative min-h-[360px] overflow-hidden bg-[#FBF8F1] p-7 text-brand-950 sm:p-10">
              <GlobalWallpaper />
              <div className="relative flex h-full flex-col justify-between gap-10">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">Country Explorer</p>
                  <h3 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">{MARKETS[activeMarket].name}</h3>
                  <p className="mt-3 font-bold text-golddark">{MARKETS[activeMarket].region}</p>
                  <p className="mt-5 max-w-xl leading-8 text-slate-600">{MARKETS[activeMarket].text}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a href={`${BASE_PATH}/employers`} className="btn-gold px-7">Submit Demand for {MARKETS[activeMarket].name} →</a>
                  <span className="rounded-full bg-gold/10 px-4 py-2 text-xs font-extrabold text-golddark ring-1 ring-gold/30">Pakistan → {MARKETS[activeMarket].name}</span>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 sm:p-7" role="tablist" aria-label="Destination country explorer">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-500">Select destination</p>
              <div className="mt-4 grid gap-2">
                {MARKETS.map((market, i) => (
                  <button key={market.name} type="button" role="tab" aria-selected={activeMarket === i} onClick={() => setActiveMarket(i)}
                    className={`flex min-h-[58px] items-center gap-3 rounded-2xl px-4 py-3 text-left ring-1 transition ${activeMarket === i ? "bg-gold text-brand-950 ring-gold" : "bg-mist text-brand-950 ring-slate-200 hover:border-gold/60 hover:bg-[#FBF8F1]"}`}>
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-black ${activeMarket === i ? "bg-brand-950 text-gold" : "bg-white text-golddark ring-1 ring-slate-200"}`} aria-hidden="true">◎</span>
                    <span className="flex-1"><span className="block font-extrabold">{market.name}</span><span className={`block text-xs font-semibold ${activeMarket === i ? "text-brand-900/70" : "text-slate-500"}`}>{market.region}</span></span>
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
              <p className="mt-5 rounded-2xl bg-[#FBF8F1] p-4 text-sm leading-6 text-brand-950 ring-1 ring-gold/25">Featured markets are shown above. PRG also supports requirements across the Gulf, Europe, Asia & Pacific, Africa and the Americas, subject to demand and the official process.</p>
              <button type="button" onClick={openCountries} className="btn-gold mt-4 w-full px-7">{t("viewAllCountries")} →</button>
            </div>
          </div>
          <div className="mt-9 rounded-[2rem] bg-mist p-6 shadow-card ring-1 ring-slate-200 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow">All {ALL_COUNTRIES_COUNT} Countries</p>
                <h3 className="mt-2 text-2xl font-black tracking-tight text-brand-950">Browse by region</h3>
              </div>
              <button type="button" onClick={openCountries} className="text-sm font-extrabold text-golddark hover:text-brand-950">{t("viewAllCountries")} →</button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Country regions">
              {COUNTRY_GROUPS.map((group) => (
                <button key={group.region} type="button" role="tab" aria-selected={pageRegion === group.region} onClick={() => setPageRegion(group.region)}
                  className={`rounded-full px-5 py-2.5 text-sm font-extrabold ring-1 transition ${pageRegion === group.region ? "bg-gold text-brand-950 ring-gold" : "bg-white text-brand-950 ring-slate-200 hover:border-gold/60 hover:text-golddark"}`}>
                  {group.region} ({group.countries.length})
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COUNTRY_GROUPS.find((g) => g.region === pageRegion)!.countries.map((country) => (
                <a key={country.slug} href={`${BASE_PATH}/countries/${country.slug}/`} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-premium">
                  <Flag code={country.code} name={country.name} className="h-6 w-9" />
                  <span className="flex-1 font-extrabold text-brand-950 group-hover:text-golddark">{country.name}</span>
                  <span aria-hidden="true" className="font-black text-golddark">→</span>
                </a>
              ))}
            </div>
            <p className="mt-6 text-sm leading-6 text-slate-600">Target markets PRG can support, subject to employer demand, destination rules and the official recruitment process. Deployment is never guaranteed for any country.</p>
          </div>
          <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-white p-7 text-brand-950 shadow-premium ring-1 ring-gold/30 sm:p-9">
            <GlobalWallpaper subtle />
            <div className="relative grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">One requirement. One coordinated pipeline.</p>
                <h3 className="mt-3 text-2xl font-black sm:text-3xl">Demand, shortlisting, interviews, medical, visa, protector, ticketing and deployment stay connected.</h3>
              </div>
              <a href={`${BASE_PATH}/employers`} className="btn-gold justify-self-start px-7 lg:justify-self-end">Discuss Your Requirement →</a>
            </div>
          </div>
        </section>
        )}


        {/* Testimonials (honest placeholder) + International reach */}
        {page === "countries" && (
        <section id="testimonials" className="scroll-mt-32 bg-mist py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-2">
              <article className="rounded-[2rem] bg-white p-8 shadow-premium ring-1 ring-slate-200">
                <p className="eyebrow">Client Testimonials</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950">Verified employer feedback will appear here.</h2>
                <p className="mt-4 leading-7 text-slate-600">PRG publishes only real, verified testimonials supplied by employers. No reviews are invented or displayed without permission.</p>
                <a href={`${BASE_PATH}/employers`} className="btn-gold mt-6">Become an Employer Partner →</a>
              </article>
              <article className="relative overflow-hidden rounded-[2rem] bg-white p-8 text-brand-950 shadow-premium ring-1 ring-slate-200">
                <GlobalWallpaper subtle />
                <div className="relative">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">International Reach</p>
                  <h2 className="mt-3 text-3xl font-black tracking-tight">Pakistan to Gulf, Europe and beyond.</h2>
                  <svg viewBox="0 0 520 180" className="mt-6 w-full" role="img" aria-label="Stylised route map from Pakistan to Gulf, European and other international employer markets">
                    <path d="M70 130 C160 60 250 150 330 80 S450 45 490 70" fill="none" stroke="#D6B25E" strokeWidth="3" strokeDasharray="6 8"/>
                    {[[70,130,"Pakistan"],[205,105,"Saudi Arabia"],[330,80,"Turkey"],[420,62,"Serbia"],[490,70,"Bulgaria"]].map(([x,y,label]:any)=>(
                      <g key={label}><circle cx={x} cy={y} r="8" fill="#D6B25E"/><text x={x} y={Number(y)+28} textAnchor="middle" fill="#07182E" fontSize="13" fontWeight="700">{label}</text></g>))}
                  </svg>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {MARKETS.map((m,i)=>(<button key={m.name} type="button" onClick={()=>setActiveMarket(i)} className={`rounded-full px-4 py-2 text-sm font-extrabold ring-1 ${activeMarket===i?"bg-gold text-brand-950 ring-gold":"bg-gold/10 text-brand-950 ring-gold/30 hover:bg-gold/20"}`}>{m.name}</button>))}
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600">Selected market: <strong className="text-golddark">{MARKETS[activeMarket].name}</strong> — {MARKETS[activeMarket].text}</p>
                  <button type="button" onClick={openCountries} className="btn-gold mt-5 px-7">{t("viewAllCountries")} ({ALL_COUNTRIES_COUNT}) →</button>
                </div>
              </article>
            </div>
          </div>
        </section>
        )}

        {/* Open Jobs page — search + filters + honest empty state */}
        {page === "jobs" && (
        <section className="bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {PUBLIC_JOBS.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <label htmlFor="jobSearch">Search jobs</label>
                <input id="jobSearch" value={jobSearch} onChange={(e) => setJobSearch(e.target.value)} placeholder="Search by job title or trade…" autoComplete="off" />
              </div>
              <div>
                <label htmlFor="jobCountry">Country</label>
                <select id="jobCountry" value={jobCountry} onChange={(e) => setJobCountry(e.target.value)}>
                  <option value="All">All countries</option>
                  {COUNTRY_GROUPS.flatMap((g) => g.countries).map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="jobIndustry">Industry</label>
                <select id="jobIndustry" value={jobIndustry} onChange={(e) => setJobIndustry(e.target.value)}>
                  <option value="All">All industries</option>
                  {JOB_INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
                </select>
              </div>
            </div>
            )}
            {(() => {
              const q = jobSearch.trim().toLowerCase();
              const filtered = PUBLIC_JOBS.filter((job) =>
                (jobCountry === "All" || job.country === jobCountry) &&
                (jobIndustry === "All" || job.industry === jobIndustry) &&
                (q === "" || `${job.title} ${job.trade} ${job.country} ${job.industry}`.toLowerCase().includes(q))
              );
              if (PUBLIC_JOBS.length === 0) {
                return <div className="mt-8"><JobsEmptyState /></div>;
              }
              if (filtered.length === 0) {
                return (
                  <div className="mt-8 rounded-[2rem] border border-slate-200 bg-mist p-8 shadow-card">
                    <h3 className="text-2xl font-black text-brand-950">No open positions match your search.</h3>
                    <p className="mt-3 leading-7 text-slate-600">Try a different keyword, country or industry — or submit your profile and PRG will contact you when a matching demand arrives.</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button type="button" onClick={() => { setJobSearch(""); setJobCountry("All"); setJobIndustry("All"); }} className="btn-gold px-7">Clear Filters</button>
                      <a href={`${BASE_PATH}/#quick-apply`} className="btn-gold px-7">Apply in 1 Minute →</a>
                    </div>
                  </div>
                );
              }
              return (
                <>
                  <p className="mt-8 text-sm font-bold text-slate-600">{filtered.length} open position{filtered.length === 1 ? "" : "s"}</p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((job) => <JobCard key={job.id} job={job} />)}
                  </div>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 text-brand-950 shadow-premium ring-1 ring-gold/30 sm:px-8">
                    <p className="text-lg font-black">Are you hiring?</p>
                    <p className="max-w-xl text-sm leading-6 text-slate-600">Submit your manpower demand and PRG will source, screen and shortlist for you.</p>
                    <a href={`${BASE_PATH}/employers`} className="btn-gold px-7">Submit a Demand →</a>
                  </div>
                </>
              );
            })()}
            <p className="mt-8 text-sm leading-6 text-slate-500">Only real open positions from confirmed employer demands are listed here. Applying does not guarantee selection or deployment, and PRG never charges candidates for job placement. Beware of anyone asking for payment for a job — see our anti-fraud guidance on the Resources page.</p>
          </div>
        </section>
        )}

        {/* Vision, mission and values */}
        {page === "about" && (
        <section id="vision" className="relative scroll-mt-32 overflow-hidden bg-white py-16 text-brand-950 lg:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(176,141,87,.25),transparent_34%),radial-gradient(circle_at_92%_92%,rgba(176,141,87,.18),transparent_32%),linear-gradient(135deg,#FFFFFF,#FBF8F1_55%,#FBF8F1)]" />
          <GlobalWallpaper subtle />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-golddark">Our Vision</p>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                A trusted bridge between international employers and Pakistan’s skilled workforce.
              </h2>
              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                To become a trusted bridge between international employers and Pakistan’s skilled workforce — known for transparency, professionalism and dependable manpower solutions.
              </p>
            </div>
            <figure className="relative mx-auto mt-12 max-w-5xl overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-gold/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE_PATH}/images/vision-mission.webp`} alt="Professionals reviewing a world map while planning international recruitment" loading="lazy" width={1920} height={1280} decoding="async"
                className="aspect-[16/10] w-full object-cover object-center sm:aspect-[21/9]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent p-6 pt-16 text-left sm:p-8 sm:pt-20">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Vision · Mission · Values</p>
                <p className="mt-1 max-w-2xl text-lg font-black sm:text-xl">Connecting Pakistan’s workforce with employers around the world.</p>
              </figcaption>
            </figure>
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              <article className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-premium">
                <span className="text-3xl" aria-hidden="true">🎯</span>
                <h3 className="mt-4 text-xl font-black">Our Mission</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Connect employers with suitable skilled and general workers through a clear, technology-supported process from demand to deployment.</p>
              </article>
              <article className="rounded-[2rem] border border-gold/50 bg-gradient-to-br from-gold/20 to-white p-7 shadow-premium">
                <span className="text-3xl" aria-hidden="true">🌍</span>
                <h3 className="mt-4 text-xl font-black">Our Vision</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Employers choose PRG with confidence, and workers begin overseas employment through a professional, transparent and well-coordinated journey.</p>
              </article>
              <article className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-premium">
                <span className="text-3xl" aria-hidden="true">🤝</span>
                <h3 className="mt-4 text-xl font-black">Our Values</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {["Trust", "Transparency", "Professionalism", "Worker Welfare", "Long-Term Partnerships"].map((value) => (
                    <li key={value} className="rounded-full bg-gold/10 px-3 py-1.5 text-xs font-extrabold text-brand-950 ring-1 ring-gold/30">{value}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>
        )}

        {/* Process */}
        {page === "services" && (
        <section id="process" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">{t("process")}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">You approve the workers. PRG coordinates the journey.</h2>
            <p className="mt-4 leading-7 text-slate-600">A clear seven-step process keeps employers informed and candidates moving toward deployment.</p>
          </div>
          <div className="mt-10 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 sm:grid-cols-3 xl:grid-cols-6" role="tablist" aria-label="Recruitment process stages">
              {PROCESS.map(([title], i) => (
                <button key={title} type="button" role="tab" aria-selected={activeStage === i} onClick={() => setActiveStage(i)}
                  className={`min-h-[76px] border-b border-r border-slate-200 px-3 py-3 text-left transition xl:border-b-0 ${activeStage === i ? "bg-gold text-brand-950" : "text-brand-950 hover:bg-[#FBF8F1]"}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${activeStage === i ? "bg-brand-950 text-gold" : "bg-white text-golddark ring-1 ring-slate-200"}`}>{i + 1}</span>
                  <span className="mt-2 block text-xs font-extrabold leading-4">{title}</span>
                </button>
              ))}
            </div>
            <div className="grid items-center gap-6 p-5 sm:p-10 lg:grid-cols-[auto_1fr_auto]" role="tabpanel" aria-live="polite">
              <span className="flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-gradient-to-br from-brand-900 to-golddark text-3xl font-black text-white shadow-premium">{activeStage + 1}</span>
              <div>
                <p className="eyebrow">Stage {activeStage + 1} of 7</p>
                <h3 className="mt-2 text-2xl font-black text-brand-950">{PROCESS[activeStage][0]}</h3>
                <p className="mt-2 max-w-2xl leading-7 text-slate-600">{PROCESS[activeStage][1]}</p>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-gradient-to-r from-golddark to-goldlight transition-all duration-500" style={{ width: `${((activeStage + 1) / PROCESS.length) * 100}%` }} /></div>
              </div>
              <div className="flex gap-2 lg:flex-col">
                <button type="button" disabled={activeStage === 0} onClick={() => setActiveStage(activeStage - 1)} className="btn-outline disabled:cursor-not-allowed disabled:opacity-40">← Previous</button>
                {activeStage < PROCESS.length - 1
                  ? <button type="button" onClick={() => setActiveStage(activeStage + 1)} className="btn-gold">Next Stage →</button>
                  : <a href={`${BASE_PATH}/employers`} className="btn-gold">Start Demand →</a>}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Why PRG */}
        {page === "about" && (
        <section id="why-prg" className="scroll-mt-32 bg-mist py-16 text-charcoal lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.9fr]">
              <div className="max-w-3xl">
                <p className="eyebrow">{t("whyChoose")}</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Professional coordination, visible progress, confident decisions.</h2>
                <p className="mt-4 leading-7 text-slate-600">PRG combines structured recruitment operations with AI-assisted matching and secure tracking, so employers can focus on selecting the right people.</p>
              </div>
              <figure className="relative overflow-hidden rounded-[2rem] shadow-premium ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${BASE_PATH}/images/workforce.webp`} alt="Workers from manufacturing and hospitality sectors in professional uniforms" loading="lazy" width={1920} height={1280} decoding="async"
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
        )}

        {/* Our Team — no photos yet, per owner instruction */}
        {page === "about" && (
        <section id="team" className="scroll-mt-32 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow">Our Team</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">{t("ourTeam")}</h2>
              <p className="mt-4 leading-7 text-slate-600">A dedicated recruitment team coordinating employers, candidates, documentation and deployment with professionalism and care.</p>
            </div>

            <div className="relative mt-10 overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200">
              {TEAM_GROUP_PHOTO ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={TEAM_GROUP_PHOTO} alt="Prime Recruitment Group team group photo" loading="lazy" decoding="async"
                  className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]" />
              ) : (
                <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden sm:aspect-[21/9]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(176,141,87,.45),transparent_36%),radial-gradient(circle_at_90%_90%,rgba(176,141,87,.35),transparent_34%),linear-gradient(135deg,#FFFFFF,#FBF8F1_58%,#FBF8F1)]" />
                  <GlobalWallpaper subtle />
                  <div className="relative px-6 text-center text-brand-950">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gold/15 text-3xl ring-1 ring-gold/30" aria-hidden="true">👥</span>
                    <h3 className="mt-5 text-2xl font-black sm:text-3xl">Prime Recruitment Group Team</h3>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">Our team photo will be featured here. Behind every demand is a coordinated team working from screening to deployment.</p>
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
        )}

        {/* Candidate registration */}
        {page === "job-seekers" && (
        <section id="candidates" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#FBF8F1] via-white to-white p-7 text-brand-950 sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_8%,rgba(214,178,94,.38),transparent_36%),radial-gradient(circle_at_92%_92%,rgba(176,141,87,.28),transparent_34%)]" />
              <GlobalWallpaper subtle />
              <div className="relative">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">For Candidates</p>
                <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Register your trade for overseas opportunities.</h2>
                <p className="mt-4 leading-7 text-slate-600">Tell PRG your trade, experience, preferred country and passport status. Suitable candidates can be considered when a matching employer demand is reviewed.</p>

                <ol className="mt-8 space-y-4">
                  {[
                    ["Register your profile", "Share correct contact details, trade and experience."],
                    ["Screening", "PRG reviews job fit and document readiness."],
                    ["Employer interview", "Shortlisted candidates meet the employer for selection."],
                    ["Medical to deployment", "Selected candidates receive stage-by-stage coordination."],
                  ].map(([title, text], i) => (
                    <li key={title} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold font-black text-brand-950">{i + 1}</span>
                      <span><strong className="block">{title}</strong><span className="mt-1 block text-sm leading-6 text-slate-600">{text}</span></span>
                    </li>
                  ))}
                </ol>

                <div className="mt-8 rounded-3xl border border-gold/50 bg-white p-5" role="note" aria-label="Candidate safety notice">
                  <h3 className="flex items-center gap-2 font-black text-golddark"><span aria-hidden="true">🛡️</span> Candidate safety notice</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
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
                    <label key={item} className={`flex min-h-[64px] cursor-pointer items-center gap-3 rounded-2xl p-4 text-sm font-bold normal-case tracking-normal ring-1 transition ${checked ? "bg-gold text-brand-950 ring-gold" : "bg-mist text-brand-950 ring-slate-200 hover:border-gold/60"}`}>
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
        )}

        {/* Resources / insights */}
        {page === "resources" && (
        <section id="resources" className="scroll-mt-32 bg-mist py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="eyebrow">{t("resources")}</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Practical guidance before you hire or apply.</h2>
              </div>
              <p className="leading-7 text-slate-600">Original PRG checklists for employers and candidates. Open any guide to see the key points; final job terms always depend on the confirmed employer demand and official process.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter resources by audience">
              {["All", "For Employers", "For Candidates", "Safety Guide"].map((filter) => (
                <button key={filter} type="button" aria-pressed={resourceFilter === filter} onClick={() => setResourceFilter(filter)}
                  className={`min-h-[44px] rounded-full px-5 py-2.5 text-sm font-extrabold ring-1 transition ${resourceFilter === filter ? "bg-gold text-brand-950 ring-gold" : "bg-white text-brand-950 ring-slate-200 hover:border-gold/60"}`}>{filter}</button>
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
                  {"href" in resource && (
                    <a href={`${BASE_PATH}${resource.href}`} className="mt-5 inline-flex min-h-[44px] items-center font-extrabold text-golddark">Read the full guide →</a>
                  )}
                </details>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Contact segmentation */}
        {page === "contact" && (
        <section id="contact" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Choose Your Path</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">Employers, candidates and staff — start in the right place.</h2>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <article className="rounded-[2rem] bg-white p-7 text-brand-950 shadow-premium ring-1 ring-slate-200">
              <span className="text-4xl" aria-hidden="true">🏢</span>
              <h3 className="mt-5 text-2xl font-black">I am an Employer</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Submit your company manpower demand with trade, quantity, salary and terms for PRG review.</p>
              <a href={`${BASE_PATH}/employers`} className="btn-gold mt-6 w-full">{t("hireWorkforce")} →</a>
              <a href={`${BASE_PATH}/employer-portal`} className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-extrabold text-brand-950 hover:bg-gold/10">{t("employerLogin")} →</a>
            </article>
            <article className="rounded-[2rem] bg-white p-7 text-brand-950 shadow-premium ring-1 ring-gold/50">
              <span className="text-4xl" aria-hidden="true">👷</span>
              <h3 className="mt-5 text-2xl font-black">I am a Candidate</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Register your trade, experience, preferred country and passport status for suitable opportunities.</p>
              <a href={`${BASE_PATH}/job-seekers`} className="btn-gold mt-6 w-full">Candidate Registration →</a>
              <a href={`${BASE_PATH}/candidate-portal`} className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-extrabold text-brand-950 hover:bg-gold/10">{t("candidatePortal")} →</a>
            </article>
            <article className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-card">
              <span className="text-4xl" aria-hidden="true">🔐</span>
              <h3 className="mt-5 text-2xl font-black text-brand-950">PRG Staff</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Authorized team members can securely access employers, candidates, pipeline, documents and reports.</p>
              {demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="btn-gold mt-6 w-full">Open Staff Demo →</button>
                : <button onClick={openLogin} className="btn-gold mt-6 w-full">{t("staffLogin")} →</button>}
            </article>
          </div>
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-[2rem] border border-emerald-200 bg-emerald-50 px-6 py-5 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-card"><WhatsAppIcon className="h-7 w-7" /></span>
              <div>
                <p className="text-lg font-black text-brand-950">Chat on WhatsApp</p>
                <p className="text-sm font-semibold text-slate-600">Message PRG on WhatsApp for a quick response.</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap justify-center gap-2">
              {WHATSAPP_NUMBERS.map((n) => (
                <a key={n.display} href={n.url} target="_blank" rel="noreferrer" dir="ltr" className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#128C4B] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#0E7A40]">{n.display}</a>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-[2rem] border border-gold/40 bg-[#FBF8F1] px-6 py-5 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-950 text-goldlight shadow-card" aria-hidden="true">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" /><path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
              </span>
              <div>
                <p className="text-lg font-black text-brand-950">Email PRG</p>
                <p className="text-sm font-semibold text-slate-600">Send PRG an email and our team will respond.</p>
              </div>
            </div>
            <a href={EMAIL_URL} dir="ltr" className="btn-gold max-w-full shrink-0 break-all text-center">{EMAIL_DISPLAY}</a>
          </div>
        </section>
        )}


        {/* Employer demand CTA */}
        {(page === "home" || page === "employers") && (
        <section className="mx-auto max-w-7xl bg-white px-4 pb-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-white p-8 text-center text-brand-950 shadow-premium ring-1 ring-gold/30 sm:p-12">
            <GlobalWallpaper subtle />
            <div className="relative mx-auto max-w-3xl">
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{t("looking")}</h2>
              <p className="mt-4 leading-7 text-slate-600">Tell us your workforce requirements. Our recruitment team will review your demand and contact you.</p>
              <a href={`${BASE_PATH}/employers`} className="btn-gold mt-7 px-8 py-3.5 text-base">SUBMIT YOUR MANPOWER REQUIREMENT →</a>
            </div>
          </div>
        </section>
        )}

        {/* Employer demand form */}
        {page === "employers" && (
        <section id="demand" className="mx-auto max-w-7xl bg-white scroll-mt-32 px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
          <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-premium ring-1 ring-slate-200 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#FBF8F1] via-white to-white p-7 text-brand-950 sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(176,141,87,.4),transparent_36%),radial-gradient(circle_at_90%_90%,rgba(176,141,87,.3),transparent_34%)]" />
              <GlobalWallpaper subtle />
              <div className="relative">
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-golddark">For Employers</p>
                <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Submit your manpower demand with confidence.</h2>
                <p className="mt-4 leading-7 text-slate-600">Complete the short form with your company, trade, worker quantity and offered terms. PRG will review the requirement and coordinate the next step.</p>
                <ul className="mt-8 space-y-4 text-sm">
                  {["No complicated first step — just your requirement", "Screening and shortlisting against your job order", "Employer interview before final selection", "Clear tracking through medical, visa and deployment"].map((item) => (
                    <li key={item} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold font-black text-brand-950">✓</span><span className="leading-6 text-slate-700">{item}</span></li>
                  ))}
                </ul>
                <div className="mt-10 border-t border-slate-200 pt-6">
                  <p className="text-sm text-slate-600">Already working with PRG?</p>
                  <a href={`${BASE_PATH}/employer-portal`} className="mt-2 inline-block font-extrabold text-golddark hover:text-brand-950">{t("employerLogin")} →</a>
                </div>
              </div>
            </div>
            <DemandForm sb={sb} demoMode={demoMode} />
          </div>
        </section>
        )}

        {/* Privacy + Terms */}
        {page === "contact" && (
        <section id="privacy" className="mx-auto max-w-7xl scroll-mt-32 bg-white px-4 pb-10 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-2">
            <article className="rounded-3xl border border-slate-200 bg-mist p-7">
              <h2 className="text-2xl font-black text-brand-950">{t("privacy")}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">Information submitted through employer and candidate forms is used to review manpower demands, assess candidate suitability and coordinate recruitment stages. Access is limited to authorised PRG staff. Do not submit passwords or OTP codes through any form. Verified company contact details for privacy requests will be published here once supplied.</p>
            </article>
            <article id="terms" className="scroll-mt-32 rounded-3xl border border-slate-200 bg-mist p-7">
              <h2 className="text-2xl font-black text-brand-950">{t("terms")}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">Submitting a demand or registration does not guarantee worker supply, job placement or selection. Final terms depend on the confirmed job order, employer selection, official documentation, medical and visa processes. Verify all job and payment requests through official PRG channels.</p>
            </article>
          </div>
        </section>
        )}
      {hub && (
      <section className="mx-auto max-w-7xl bg-white px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-mist p-7 shadow-card ring-1 ring-slate-200 sm:p-10">
          <p className="eyebrow">Explore Further</p>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-950 sm:text-3xl">{hub.title}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-slate-600">{hub.intro}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {hub.links.map((link) => (
              <a key={link.href} href={`${BASE_PATH}${link.href}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-950 shadow-sm ring-1 ring-slate-200 transition hover:border-gold/60 hover:text-golddark">{link.label} →</a>
            ))}
          </div>
        </div>
      </section>
      )}
      </main>

      <footer className="border-t border-slate-200 bg-white text-slate-600">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <a href={`${BASE_PATH}/`} className="inline-block" aria-label="Prime Recruitment Group home"><Logo /></a>
            <p className="mt-5 max-w-sm text-sm leading-7">Overseas manpower recruitment from Pakistan with a transparent process from demand to deployment.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`${BASE_PATH}/employers`} className="btn-gold">{t("hireWorkforce")}</a>
              <a href={`${BASE_PATH}/job-seekers`} className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-extrabold text-brand-950 hover:bg-gold/10">Candidate Registration</a>
              <InstallAppButton className="inline-flex min-h-[44px] items-center rounded-xl bg-gold px-4 py-2.5 text-sm font-extrabold text-brand-950 transition hover:bg-goldlight" />
            </div>
          </div>
          <nav aria-label="Footer services">
            <h3 className="font-black text-brand-950">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICES.map((service, i) => (
                <li key={service.id}><a href={`${BASE_PATH}/services`} className="hover:text-golddark">{service.title}</a></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer sectors and countries">
            <h3 className="font-black text-brand-950">Sectors</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SECTORS.map((sector) => <li key={sector.title}><a href={`${BASE_PATH}/industries/${sector.slug}`} className="hover:text-golddark">{sector.title}</a></li>)}
            </ul>
            <h3 className="mt-7 font-black text-brand-950">Countries</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {MARKETS.map((market) => <li key={market.name}><a href={`${BASE_PATH}/countries`} className="hover:text-golddark">{market.name}</a></li>)}
              <li><button type="button" onClick={openCountries} className="font-extrabold text-golddark hover:text-brand-950">{t("viewAllCountries")} →</button></li>
            </ul>
          </nav>
          <nav aria-label="Footer resources">
            <h3 className="font-black text-brand-950">Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href={`${BASE_PATH}/resources`} className="hover:text-golddark">Employer demand checklist</a></li>
              <li><a href={`${BASE_PATH}/resources`} className="hover:text-golddark">Candidate document checklist</a></li>
              <li><a href={`${BASE_PATH}/resources`} className="hover:text-golddark">Interview preparation</a></li>
              <li><a href={`${BASE_PATH}/resources`} className="hover:text-golddark">Avoid recruitment scams</a></li>
              <li><a href={`${BASE_PATH}/services`} className="hover:text-golddark">Recruitment process</a></li>
            </ul>
          </nav>
          <nav aria-label="Footer company and staff">
            <h3 className="font-black text-brand-950">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href={`${BASE_PATH}/about`} className="hover:text-golddark">Vision, Mission & Values</a></li>
              <li><a href={`${BASE_PATH}/about`} className="hover:text-golddark">Why PRG</a></li>
              <li><a href={`${BASE_PATH}/about`} className="hover:text-golddark">Our Team</a></li>
              <li><a href={`${BASE_PATH}/contact`} className="hover:text-golddark">{t("contact")}</a></li><li><a href={`${BASE_PATH}/contact`} className="hover:text-golddark">{t("privacy")}</a></li><li><a href={`${BASE_PATH}/contact`} className="hover:text-golddark">{t("terms")}</a></li><li><CookieSettingsLink className="hover:text-golddark" /></li><li>Official email: <a href={EMAIL_URL} dir="ltr" className="font-bold text-golddark hover:text-brand-950">{EMAIL_DISPLAY}</a></li><li>WhatsApp: {WHATSAPP_NUMBERS.map((n, i) => (<span key={n.display}>{i > 0 && " · "}<a href={n.url} target="_blank" rel="noreferrer" dir="ltr" className="font-bold text-golddark hover:text-brand-950">{n.display}</a></span>))}</li><li><span className="flex items-center gap-2"><span>Follow us:</span><a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noreferrer" aria-label="PRG WhatsApp Channel" title="PRG WhatsApp Channel" className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/10 text-brand-950 transition hover:bg-gold hover:text-brand-950"><WhatsAppIcon className="h-5 w-5" /></a><a href={TIKTOK_URL} target="_blank" rel="noreferrer" aria-label="PRG on TikTok" title="PRG on TikTok" className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/10 text-brand-950 transition hover:bg-gold hover:text-brand-950"><TikTokIcon className="h-5 w-5" /></a><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="PRG on Instagram" title="PRG on Instagram" className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/10 text-brand-950 transition hover:bg-gold hover:text-brand-950"><InstagramIcon className="h-5 w-5" /></a></span></li>
            </ul>
            <h3 className="mt-7 font-black text-brand-950">Portals & Staff</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href={`${BASE_PATH}/employer-portal`} className="hover:text-golddark">{t("employerLogin")}</a></li>
              <li><a href={`${BASE_PATH}/candidate-portal`} className="hover:text-golddark">{t("candidatePortal")}</a></li>
              <li>{demoMode && onOpenDemo
                ? <button onClick={onOpenDemo} className="font-extrabold text-golddark hover:text-brand-950">Open Staff Demo →</button>
                : <button onClick={openLogin} className="font-extrabold text-golddark hover:text-brand-950">{t("staffLogin")} →</button>}</li>
            </ul>
          </nav>
        </div>
        <div className="bg-brand-950 px-4 py-5 text-center text-xs leading-5 text-slate-400">
          © Prime Recruitment Group (PRG). Employer and candidate information is handled securely. Verify job details through official PRG channels.
        </div>
      </footer>

      {!loginOpen && (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_35px_rgba(6,26,48,0.28)] backdrop-blur lg:hidden" aria-label="Quick actions">
          <div className="mx-auto grid max-w-xl grid-cols-2 gap-2">
            <a href={`${BASE_PATH}/employers`} className="btn-gold w-full px-2 text-[13px] leading-5">{t("hireWorkforce")}</a>
            <a href={`${BASE_PATH}/job-seekers`} className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-900 px-2 py-2.5 text-center text-[13px] font-extrabold leading-5 text-white shadow-sm hover:bg-gold">Register as Candidate</a>
          </div>
        </nav>
      )}


      <div className="fixed bottom-24 end-4 z-50 flex flex-col items-end gap-3 lg:bottom-6 lg:end-6">
        <a href={`${BASE_PATH}/#quick-apply`} aria-label="Apply here — quick candidate form" title="Apply Here"
          className="flex items-center gap-2 rounded-full bg-gold py-3 pe-5 ps-4 text-base font-extrabold text-brand-950 shadow-[0_14px_35px_rgba(176,141,87,0.45)] ring-2 ring-white transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gold/50">
          <ApplyIcon className="h-6 w-6" />
          Apply Here
        </a>
        <a href={GMAIL_COMPOSE_URL} target="_blank" rel="noreferrer" aria-label="Email PRG" title="Email PRG"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-950 text-goldlight shadow-[0_14px_35px_rgba(7,24,46,0.45)] ring-2 ring-white transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gold/50">
          <MailIcon className="h-6 w-6" />
        </a>
        <WhatsAppChooser aria-label="Chat with PRG on WhatsApp" title="Chat on WhatsApp"
          triggerClassName="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_14px_35px_rgba(18,140,75,0.45)] ring-2 ring-white transition hover:scale-105 hover:bg-[#1EBE5B] focus:outline-none focus:ring-4 focus:ring-emerald-300">
          <WhatsAppIcon className="h-8 w-8" />
        </WhatsAppChooser>
      </div>

      <CookieConsent />

      {countriesOpen && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-brand-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="all-countries-title" onClick={() => setCountriesOpen(false)}>
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-white shadow-premium sm:rounded-[2rem]" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 z-10 border-b border-slate-200 bg-brand-950 px-5 py-5 text-white sm:px-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">International Markets</p>
                  <h2 id="all-countries-title" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">All Countries ({ALL_COUNTRIES_COUNT})</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Target markets PRG can support, subject to employer demand, destination rules and the official recruitment process. Deployment is never guaranteed for any country.</p>
                </div>
                <button type="button" onClick={() => setCountriesOpen(false)} aria-label="Close countries list" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl font-black text-white ring-1 ring-white/20 hover:bg-white/20">✕</button>
              </div>
              <label className="mt-4 block">
                <span className="sr-only">Search countries</span>
                <input value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} type="search" placeholder="Search country…" autoFocus
                  className="w-full rounded-2xl border border-white/20 bg-white px-4 py-3 font-semibold text-brand-950 outline-none placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/40" />
              </label>
              <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Country regions">
                {["All", ...COUNTRY_GROUPS.map((g) => g.region)].map((region) => {
                  const count = region === "All" ? ALL_COUNTRIES_COUNT : COUNTRY_GROUPS.find((g) => g.region === region)!.countries.length;
                  return (
                    <button key={region} type="button" role="tab" aria-selected={activeRegion === region} onClick={() => setActiveRegion(region)}
                      className={`rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition ${activeRegion === region ? "bg-gold text-brand-950 ring-gold" : "bg-white/10 text-white ring-white/25 hover:bg-white/20"}`}>
                      {region} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-7 px-5 py-6 sm:px-8 sm:py-8">
              {filteredCountryGroups.length === 0 ? (
                <p className="rounded-2xl bg-mist p-5 text-center font-bold text-brand-950">No country matches “{countrySearch}”. Try another name, or submit your requirement and PRG will review it.</p>
              ) : filteredCountryGroups.map((group) => (
                <section key={group.region} aria-label={`${group.region} countries`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-black text-brand-950">{group.region}</h3>
                    <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-golddark">{group.countries.length} {group.countries.length === 1 ? "country" : "countries"}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{group.note}</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {group.countries.map((country) => (
                      <li key={country.slug}>
                        <a href={`${BASE_PATH}/countries/${country.slug}/`} onClick={() => setCountriesOpen(false)} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card">
                          <Flag code={country.code} name={country.name} className="h-5 w-8" />
                          <span className="flex-1 text-sm font-bold text-brand-950 group-hover:text-golddark">{country.name}</span>
                          <span aria-hidden="true" className="text-sm font-black text-golddark">→</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <div className="rounded-3xl bg-white p-5 text-brand-950 ring-1 ring-gold/30 sm:flex sm:items-center sm:justify-between sm:gap-5">
                <p className="font-bold leading-6">Your country is not listed, or you have a specific demand?</p>
                <a href={`${BASE_PATH}/employers`} onClick={() => setCountriesOpen(false)} className="btn-gold mt-4 shrink-0 px-6 sm:mt-0">Submit Manpower Demand →</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {loginOpen && <StaffLogin sb={sb} lang={lang} close={() => setLoginOpen(false)} />}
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
          <stop offset="0" stopColor="#B08D57" stopOpacity="0.10" />
          <stop offset="1" stopColor="#B08D57" stopOpacity="0.28" />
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
      <g stroke="#B08D57" strokeOpacity="0.35" strokeWidth="7" strokeLinecap="round">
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

function QuickApplyForm({ sb, demoMode }: { sb: any; demoMode: boolean }) {
  const [form, setForm] = useState({ fullName: "", phone: "", trade: "", country: "", experienceYears: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [waText, setWaText] = useState("");
  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));
  const allCountries = COUNTRY_GROUPS.flatMap((g) => g.countries);
  // Pre-fill trade + country when the visitor clicked "Apply" on a job card.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("prg-apply-job");
      if (!raw) return;
      window.sessionStorage.removeItem("prg-apply-job");
      const picked = JSON.parse(raw) as { trade?: string; country?: string };
      setForm((prev) => ({
        ...prev,
        trade: picked.trade && TRADES.includes(picked.trade) ? picked.trade : prev.trade,
        country: picked.country && allCountries.some((c) => c.name === picked.country) ? picked.country : prev.country,
      }));
    } catch {}
  }, []);

  const submit = async (e: any) => {
    e.preventDefault();
    setError(""); setSuccess(""); setWaText("");
    if (!form.fullName.trim() || !form.phone.trim() || !form.trade || !form.country) {
      setError("Please complete all fields marked with *.");
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid phone / WhatsApp number.");
      return;
    }
    const experienceYears = form.experienceYears === "" ? null : Number(form.experienceYears);
    if (experienceYears !== null && (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
      setError("Experience must be a whole number between 0 and 60 years.");
      return;
    }
    const waMessage = `Hello PRG, I applied on your website (Quick Apply).\nName: ${form.fullName.trim()}\nPhone / WhatsApp: ${form.phone.trim()}\nTrade: ${form.trade}\nCountry of interest: ${form.country}\nExperience: ${experienceYears === null ? "Not shared" : experienceYears + " years"}`;
    setWaText(encodeURIComponent(waMessage));
    if (demoMode || !sb) {
      setSuccess("Demo mode: your quick application is valid, but it was not sent because this preview is not connected to the live database. You can still send your details on WhatsApp below.");
      return;
    }
    setBusy(true);
    const { error: insertError } = await sb.from("candidate_inquiries").insert({
      full_name: form.fullName.trim(),
      phone: form.phone.trim(),
      email: null,
      trade: form.trade,
      experience_years: experienceYears,
      preferred_country: form.country,
      passport_status: "Not shared yet",
      message: "Submitted via homepage Quick Apply.",
      status: "New",
      source: "website-quick-apply",
    });
    setBusy(false);
    if (insertError) {
      setError("We could not submit your application just now. Please try again shortly, or send your details on WhatsApp.");
      return;
    }
    setSuccess("Thank you. Your quick application has been received. Tap a WhatsApp button below to send your details to PRG instantly.");
    setForm({ fullName: "", phone: "", trade: "", country: "", experienceYears: "" });
  };

  return (
    <form onSubmit={submit} className="p-6 sm:p-10" noValidate>
      <p className="eyebrow">Quick Apply</p>
      <h3 className="mt-2 text-2xl font-black text-brand-950">Your details, in 5 fields</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">Fields marked * are required. Use your correct phone / WhatsApp number.</p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="quickFullName">Full Name *</label>
          <input id="quickFullName" required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Your full name" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="quickPhone">Phone / WhatsApp *</label>
          <input id="quickPhone" type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="e.g. 03xx xxxxxxx" autoComplete="tel" inputMode="tel" maxLength={30} />
        </div>
        <div>
          <label htmlFor="quickTrade">Trade / Profession *</label>
          <select id="quickTrade" required value={form.trade} onChange={(e) => set("trade", e.target.value)}>
            <option value="">— Select trade —</option>
            {TRADES.map((t) => <option key={t}>{t}</option>)}
            <option>Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="quickCountry">Country of Interest *</label>
          <select id="quickCountry" required value={form.country} onChange={(e) => set("country", e.target.value)}>
            <option value="">— Select country —</option>
            {allCountries.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
            <option>Open to suitable country</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="quickExperience">Experience (years)</label>
          <input id="quickExperience" type="number" min="0" max="60" step="1" value={form.experienceYears} onChange={(e) => set("experienceYears", e.target.value)} placeholder="e.g. 5" inputMode="numeric" />
        </div>
      </div>
      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</div>}
      {success && <div role="status" className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">{success}</div>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn-gold px-8 disabled:opacity-60">{busy ? "Sending…" : "Send My Application →"}</button>
        {waText && WHATSAPP_NUMBERS.map((n) => (
          <a key={n.display} href={`${n.url}?text=${waText}`} target="_blank" rel="noreferrer" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#1EBE5B]">
            <WhatsAppIcon className="h-5 w-5" /> Send via WhatsApp · <span dir="ltr">{n.display}</span>
          </a>
        ))}
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">No account needed. For a full profile and CV upload, use the <a href={`${BASE_PATH}/candidate-portal`} className="font-bold text-golddark underline">Candidate Portal</a>.</p>
    </form>
  );
}

function CandidateForm({ sb, demoMode }: { sb: any; demoMode: boolean }) {
  const [form, setForm] = useState({
    fullName: "", phone: "", email: "", trade: "", experienceYears: "",
    preferredCountry: "", passportStatus: "", city: "", education: "", skills: "", languages: "", cvStatus: "", message: "", companyWebsite: "",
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
      message: [form.city&&`City: ${form.city}`,form.education&&`Education: ${form.education}`,form.skills&&`Skills: ${form.skills}`,form.languages&&`Languages: ${form.languages}`,form.cvStatus&&`CV status: ${form.cvStatus}`,form.message.trim()].filter(Boolean).join(" | ") || null,
      status: "New",
      source: "website",
    });
    setBusy(false);
    if (insertError) {
      setError("We could not submit your registration just now. The form may still be activating — please try again shortly.");
      return;
    }
    setSuccess("Thank you. Your candidate registration has been received. PRG will review your trade and contact you if a suitable opportunity matches.");
    setForm({ fullName: "", phone: "", email: "", trade: "", experienceYears: "", preferredCountry: "", passportStatus: "", city: "", education: "", skills: "", languages: "", cvStatus: "", message: "", companyWebsite: "" });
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
        <div><label htmlFor="candidateCity">Current City</label><input id="candidateCity" value={form.city} onChange={(e) => set("city", e.target.value)} /></div>
        <div><label htmlFor="candidateEducation">Education</label><input id="candidateEducation" value={form.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. Matric, DAE, Diploma" /></div>
        <div className="sm:col-span-2"><label htmlFor="candidateSkills">Skills & Experience Details</label><textarea id="candidateSkills" rows={3} maxLength={1500} value={form.skills} onChange={(e) => set("skills", e.target.value)} placeholder="Tools, machines, previous jobs, certificates…" /></div>
        <div><label htmlFor="candidateLanguages">Languages</label><input id="candidateLanguages" value={form.languages} onChange={(e) => set("languages", e.target.value)} placeholder="e.g. Urdu, English, Arabic" /></div>
        <div><label htmlFor="candidateCv">CV Status</label><select id="candidateCv" value={form.cvStatus} onChange={(e) => set("cvStatus", e.target.value)}><option value="">— Select CV status —</option><option>CV ready</option><option>CV in preparation</option><option>No CV yet</option></select></div>
        <p className="sm:col-span-2 rounded-2xl bg-[#FBF8F1] p-4 text-sm leading-6 text-brand-950 ring-1 ring-gold/25">Secure CV upload is not enabled yet. Select your CV status; PRG will request your CV through a secure channel if your profile matches a demand. Application status is communicated by PRG after screening — registration alone does not confirm selection.</p>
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

      <button disabled={busy} aria-busy={busy} className="btn-gold mt-7 w-full px-7 text-base sm:w-auto">
        {busy ? "Submitting registration…" : "Register as Candidate →"}
      </button>
      <p className="mt-4 text-xs leading-5 text-slate-500">Registration does not guarantee a job or selection. Suitable candidates are considered against confirmed employer demands and employer interviews.</p>
    </form>
  );
}

function DemandForm({ sb, demoMode }: { sb: any; demoMode: boolean }) {
  const blankPosition = () => ({ industry: "", title: "", workers: "", gender: "No preference", experience: "", skills: "", salary: "", hours: "", accommodation: "", food: "", transport: "", overtime: "", duration: "" });
  const [step, setStep] = useState(0);
  const [company, setCompany] = useState({ companyName: "", country: "", city: "", website: "", contactPerson: "", designation: "", email: "", phone: "", websiteUrl: "" });
  const [positions, setPositions] = useState<any[]>([blankPosition()]);
  const [details, setDetails] = useState({ joiningDate: "", interviewMethod: "", interviewLocation: "", requiredDocuments: "", instructions: "" });
  const [docs, setDocs] = useState<string[]>([]);
  const [documentNotes, setDocumentNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const steps = ["Company Information", "Manpower Requirements", "Recruitment Details", "Documents", "Review & Submit"];
  const setC = (k: string, v: string) => setCompany((p) => ({ ...p, [k]: v }));
  const setD = (k: string, v: string) => setDetails((p) => ({ ...p, [k]: v }));
  const setP = (i: number, k: string, v: string) => setPositions((p) => p.map((x, j) => j === i ? { ...x, [k]: v } : x));
  const totalWorkers = positions.reduce((n, x) => n + (Number(x.workers) || 0), 0);

  const validateStep = () => {
    if (step === 0) {
      if (!company.companyName.trim() || !company.country || !company.contactPerson.trim() || !company.email.trim() || !company.phone.trim()) return "Please complete Company Name, Country, Contact Person, Business Email and Phone / WhatsApp.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(company.email.trim())) return "Please enter a valid business email address.";
      if (company.phone.replace(/\D/g, "").length < 7) return "Please enter a valid phone / WhatsApp number with country code.";
    }
    if (step === 1) {
      for (let i = 0; i < positions.length; i++) {
        const x = positions[i];
        if (!x.industry || !x.title.trim() || !x.workers) return `Position ${i + 1}: please complete Industry, Job Position and Number of Workers.`;
        if (!Number.isInteger(Number(x.workers)) || Number(x.workers) < 1 || Number(x.workers) > 100000) return `Position ${i + 1}: workers must be a whole number of at least 1.`;
      }
    }
    return "";
  };
  const next = () => { const e = validateStep(); setError(e); if (!e) setStep(Math.min(4, step + 1)); };

  const submit = async (e: any) => {
    e.preventDefault(); setError("");
    for (let i = 0; i < 2; i++) { const saved = step; setStep(i); const err = i === 0 ? validateStep() : ""; setStep(saved); if (err) { setError(err); return; } }
    const ref = `PRG-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    if (company.websiteUrl.trim()) { setReference(ref); return; }
    const structured = [
      `Demand Reference Number: ${ref}`,
      `Company: ${company.companyName} | Country: ${company.country} | City: ${company.city || "-"} | Website: ${company.website || "-"}`,
      `Contact: ${company.contactPerson} | Designation: ${company.designation || "-"} | Email: ${company.email} | Phone: ${company.phone}`,
      ...positions.map((x, i) => `Position ${i + 1}: ${x.title} | Industry: ${x.industry} | Workers: ${x.workers} | Gender preference: ${x.gender} | Experience: ${x.experience || "-"} | Skills: ${x.skills || "-"} | Salary: ${x.salary || "-"} | Hours: ${x.hours || "-"} | Accommodation: ${x.accommodation || "-"} | Food: ${x.food || "-"} | Transport: ${x.transport || "-"} | Overtime: ${x.overtime || "-"} | Contract: ${x.duration || "-"}`),
      `Joining date: ${details.joiningDate || "-"} | Interview method: ${details.interviewMethod || "-"} | Interview location: ${details.interviewLocation || "-"}`,
      `Required documents: ${details.requiredDocuments || "-"}`,
      `Documents available: ${docs.join(", ") || "None selected"} | Document notes: ${documentNotes || "-"}`,
      `Additional instructions: ${details.instructions || "-"}`,
    ].join("\n");
    if (demoMode || !sb) { setReference(ref); setError("Demo mode: demand validated but not sent because this preview is not connected to the live database."); return; }
    setBusy(true);
    const { error: insertError } = await sb.from("employer_inquiries").insert({
      company_name: company.companyName.trim(), country: company.country,
      contact_person: company.contactPerson.trim(), email: company.email.trim(), phone: company.phone.trim(),
      trade: positions.map((x) => x.title.trim()).join(", ").slice(0, 500),
      workers: totalWorkers,
      salary_offered: positions.map((x) => x.salary).filter(Boolean).join("; ").slice(0, 500) || null,
      requirements: structured.slice(0, 8000), status: "New", source: "website-multistep",
    });
    setBusy(false);
    if (insertError) { setError("We could not submit your demand just now. Please try again shortly."); return; }
    setReference(ref);
  };

  if (reference) return (
    <div className="p-6 sm:p-10" role="status">
      <p className="eyebrow">Demand Submitted</p>
      <h3 className="mt-2 text-3xl font-black text-brand-950">Thank you. Your manpower demand has been received.</h3>
      <div className="mt-6 rounded-3xl bg-white p-6 text-brand-950 ring-1 ring-gold/30">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-golddark">Demand Reference Number</p>
        <p className="mt-2 text-2xl font-black tracking-wide">{reference}</p>
        <p className="mt-3 text-sm leading-6 text-slate-600">Please keep this reference for follow-up. PRG will review your requirement and contact your company about the next step.</p>
      </div>
      {error && <p className="mt-4 rounded-2xl bg-[#FBF8F1] p-4 text-sm font-semibold text-brand-950 ring-1 ring-gold/30">{error}</p>}
      <button type="button" className="btn-outline mt-6" onClick={() => { setReference(""); setStep(0); setPositions([blankPosition()]); }}>Submit Another Demand</button>
    </div>
  );

  const field = (label: string, node: any, wide = false) => <div className={wide ? "sm:col-span-2" : ""}><label>{label}</label>{node}</div>;
  return (
    <form onSubmit={submit} className="p-6 sm:p-10" noValidate>
      <p className="eyebrow">Employer Demand Submission</p>
      <h3 className="mt-2 text-2xl font-black text-brand-950">Submit your manpower requirement</h3>
      <ol className="mt-6 grid grid-cols-5 gap-1" aria-label="Demand form progress">
        {steps.map((label, i) => (
          <li key={label}><button type="button" disabled={i > step} onClick={() => i < step && setStep(i)} aria-current={step === i ? "step" : undefined} aria-label={`Step ${i + 1}: ${label}`}
            className={`min-h-[52px] w-full rounded-xl px-1 py-2 text-[10px] font-extrabold leading-3 ring-1 sm:text-xs ${step === i ? "bg-gold text-brand-950 ring-gold" : i < step ? "bg-[#FBF8F1] text-brand-950 ring-gold/40" : "bg-mist text-slate-500 ring-slate-200"}`}><span className="hidden sm:inline">{i + 1}. {label}</span><span className="sm:hidden" aria-hidden="true">{i + 1}</span></button></li>
        ))}
      </ol>

      {step === 0 && <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {field("Company Name *", <input required value={company.companyName} onChange={(e) => setC("companyName", e.target.value)} autoComplete="organization" placeholder="Your company name" />)}
        {field("Country *", <select required value={company.country} onChange={(e) => setC("country", e.target.value)}><option value="">— Select country —</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}<option>Other</option></select>)}
        {field("City", <input value={company.city} onChange={(e) => setC("city", e.target.value)} autoComplete="address-level2" />)}
        {field("Company Website", <input value={company.website} onChange={(e) => setC("website", e.target.value)} placeholder="https://…" inputMode="url" />)}
        {field("Contact Person *", <input required value={company.contactPerson} onChange={(e) => setC("contactPerson", e.target.value)} autoComplete="name" />)}
        {field("Designation", <input value={company.designation} onChange={(e) => setC("designation", e.target.value)} placeholder="e.g. HR Manager" />)}
        {field("Business Email *", <input type="email" required value={company.email} onChange={(e) => setC("email", e.target.value)} autoComplete="email" inputMode="email" spellCheck={false} />)}
        {field("Phone / WhatsApp *", <input type="tel" required value={company.phone} onChange={(e) => setC("phone", e.target.value)} autoComplete="tel" inputMode="tel" placeholder="Include country code" />)}
        <div className="hidden" aria-hidden="true"><label>Website URL</label><input tabIndex={-1} autoComplete="off" value={company.websiteUrl} onChange={(e) => setC("websiteUrl", e.target.value)} /></div>
      </div>}

      {step === 1 && <div className="mt-7 space-y-6">
        {positions.map((x, i) => (
          <fieldset key={i} className="rounded-3xl border border-slate-200 bg-mist p-5">
            <legend className="px-2 text-sm font-black text-brand-950">Job Position {i + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("Industry *", <select required value={x.industry} onChange={(e) => setP(i, "industry", e.target.value)}><option value="">— Select industry —</option>{["Construction","Manufacturing","Hospitality","Engineering","Technical Workforce","General Labour","Industrial and Infrastructure Projects","Other"].map((v) => <option key={v}>{v}</option>)}</select>)}
              {field("Job Position *", <input required value={x.title} onChange={(e) => setP(i, "title", e.target.value)} placeholder="e.g. Welder" list="prg-trades" />)}
              {field("Number of Workers Required *", <input type="number" min="1" max="100000" required value={x.workers} onChange={(e) => setP(i, "workers", e.target.value)} inputMode="numeric" />)}
              {field("Gender Preference (if applicable)", <select value={x.gender} onChange={(e) => setP(i, "gender", e.target.value)}><option>No preference</option><option>Male</option><option>Female</option></select>)}
              {field("Required Experience", <input value={x.experience} onChange={(e) => setP(i, "experience", e.target.value)} placeholder="e.g. 3+ years" />)}
              {field("Monthly Salary", <input value={x.salary} onChange={(e) => setP(i, "salary", e.target.value)} placeholder="e.g. SAR 1,800" />)}
              {field("Required Skills", <input value={x.skills} onChange={(e) => setP(i, "skills", e.target.value)} />, true)}
              {field("Working Hours", <input value={x.hours} onChange={(e) => setP(i, "hours", e.target.value)} placeholder="e.g. 8 hours / day" />)}
              {field("Overtime", <input value={x.overtime} onChange={(e) => setP(i, "overtime", e.target.value)} />)}
              {field("Accommodation", <input value={x.accommodation} onChange={(e) => setP(i, "accommodation", e.target.value)} placeholder="Provided / allowance / not provided" />)}
              {field("Food", <input value={x.food} onChange={(e) => setP(i, "food", e.target.value)} />)}
              {field("Transportation", <input value={x.transport} onChange={(e) => setP(i, "transport", e.target.value)} />)}
              {field("Contract Duration", <input value={x.duration} onChange={(e) => setP(i, "duration", e.target.value)} placeholder="e.g. 2 years" />)}
            </div>
            {positions.length > 1 && <button type="button" className="btn-outline mt-4" onClick={() => setPositions(positions.filter((_, j) => j !== i))}>Remove Position {i + 1}</button>}
          </fieldset>
        ))}
        <datalist id="prg-trades">{TRADES.map((t) => <option key={t} value={t} />)}</datalist>
        <button type="button" className="btn-outline" onClick={() => setPositions([...positions, blankPosition()])}>+ Add Another Job Position</button>
        <p className="text-sm font-bold text-brand-950">Total workers: {totalWorkers}</p>
      </div>}

      {step === 2 && <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {field("Expected Joining Date", <input type="date" value={details.joiningDate} onChange={(e) => setD("joiningDate", e.target.value)} />)}
        {field("Interview Method", <select value={details.interviewMethod} onChange={(e) => setD("interviewMethod", e.target.value)}><option value="">— Select method —</option><option>Online video interview</option><option>In-person interview</option><option>Trade test + interview</option><option>CV selection</option></select>)}
        {field("Interview Location", <input value={details.interviewLocation} onChange={(e) => setD("interviewLocation", e.target.value)} />)}
        {field("Required Documents", <input value={details.requiredDocuments} onChange={(e) => setD("requiredDocuments", e.target.value)} placeholder="e.g. Passport, CV, certificates" />)}
        {field("Additional Instructions", <textarea rows={5} maxLength={3000} value={details.instructions} onChange={(e) => setD("instructions", e.target.value)} />, true)}
      </div>}

      {step === 3 && <div className="mt-7">
        <div className="rounded-3xl border border-gold/40 bg-[#FBF8F1] p-5 text-sm leading-7 text-brand-950">
          <strong>Secure document upload is not enabled yet.</strong> Please do not upload sensitive documents here. Select the documents you have available; PRG will request them through a secure channel after reviewing your demand.
        </div>
        <fieldset className="mt-5"><legend className="text-sm font-black text-brand-950">Documents available</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {["Demand letter", "Company registration", "Job descriptions", "Salary / benefits sheet", "Other company document"].map((doc) => (
              <label key={doc} className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl bg-mist p-4 text-sm font-bold normal-case tracking-normal ring-1 ring-slate-200">
                <input type="checkbox" className="h-5 w-5 accent-[#B08D57]" checked={docs.includes(doc)} onChange={() => setDocs(docs.includes(doc) ? docs.filter((d) => d !== doc) : [...docs, doc])} />{doc}
              </label>))}
          </div>
        </fieldset>
        <div className="mt-5"><label>Document Notes</label><textarea rows={4} maxLength={2000} value={documentNotes} onChange={(e) => setDocumentNotes(e.target.value)} placeholder="List document names or details PRG should request securely…" /></div>
      </div>}

      {step === 4 && <div className="mt-7 space-y-4 text-sm leading-7 text-slate-700">
        <div className="rounded-3xl bg-mist p-5"><h4 className="font-black text-brand-950">Company</h4><p>{company.companyName} · {company.country}{company.city ? `, ${company.city}` : ""}<br />{company.contactPerson}{company.designation ? ` (${company.designation})` : ""} · {company.email} · {company.phone}</p></div>
        <div className="rounded-3xl bg-mist p-5"><h4 className="font-black text-brand-950">Positions ({totalWorkers} workers)</h4>
          {positions.map((x, i) => <p key={i}>{i + 1}. {x.title} — {x.workers} workers · {x.industry}{x.salary ? ` · ${x.salary}` : ""}{x.duration ? ` · ${x.duration}` : ""}</p>)}</div>
        <div className="rounded-3xl bg-mist p-5"><h4 className="font-black text-brand-950">Recruitment & Documents</h4><p>Joining: {details.joiningDate || "-"} · Interview: {details.interviewMethod || "-"} {details.interviewLocation ? `at ${details.interviewLocation}` : ""}<br />Documents available: {docs.join(", ") || "None selected"}</p></div>
        <p className="text-xs leading-5 text-slate-500">By submitting, you ask PRG to review this manpower requirement and contact your company. A Demand Reference Number will be shown after submission.</p>
      </div>}

      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</div>}
      <div className="mt-7 flex flex-wrap gap-3">
        {step > 0 && <button type="button" className="btn-outline" onClick={() => { setError(""); setStep(step - 1); }}>← Back</button>}
        {step < 4
          ? <button type="button" className="btn-gold px-7" onClick={next}>Continue →</button>
          : <button disabled={busy} aria-busy={busy} className="btn-gold px-7 text-base">{busy ? "Submitting demand…" : "Submit Manpower Demand →"}</button>}
      </div>
    </form>
  );
}

function StaffLogin({ sb, lang = "en", close }: { sb: any; lang?: string; close: () => void }) {
  const t = (key: DictKey) => translate(lang, key);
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
            <h2 className="mt-6 text-2xl font-black">{t("staffLogin")}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Authorized PRG staff sign in here. Employers and candidates use their separate portals: <a href={`${BASE_PATH}/employer-portal`} className="font-extrabold text-goldlight hover:text-white">{t("employerLogin")}</a> · <a href={`${BASE_PATH}/candidate-portal`} className="font-extrabold text-goldlight hover:text-white">{t("candidatePortal")}</a>.</p>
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
