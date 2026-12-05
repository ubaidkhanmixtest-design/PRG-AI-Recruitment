// Website inquiry inboxes (employer demands + candidate registrations).
//
// Public visitors can only INSERT into these tables. Reading and updating
// them requires an authenticated staff session under Supabase RLS, so this
// module is only called from the signed-in staff dashboard.
import type { SupabaseClient } from "@supabase/supabase-js";
import { DOC_TYPES, Rec, uid } from "@/lib/data";

export const INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Converted",
  "Rejected",
] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export type InquiryKind = "employer" | "candidate";

export interface EmployerInquiry {
  id: string;
  company_name: string;
  country: string;
  contact_person: string;
  email: string;
  phone: string;
  trade: string;
  workers: number;
  salary_offered: string | null;
  requirements: string | null;
  status: InquiryStatus | string;
  source: string | null;
  created_at: string;
}

export interface CandidateInquiry {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  trade: string;
  experience_years: number | null;
  preferred_country: string;
  passport_status: string;
  message: string | null;
  status: InquiryStatus | string;
  source: string | null;
  created_at: string;
}

export interface InquiryLoadResult {
  employerInquiries: EmployerInquiry[];
  candidateInquiries: CandidateInquiry[];
  errors: string[];
}

const tableFor = (kind: InquiryKind) =>
  kind === "employer" ? "employer_inquiries" : "candidate_inquiries";

export async function loadInquiries(
  sb: SupabaseClient,
): Promise<InquiryLoadResult> {
  const [employers, candidates] = await Promise.all([
    sb
      .from("employer_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    sb
      .from("candidate_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const errors: string[] = [];
  if (employers.error)
    errors.push(`Demand Inbox: ${employers.error.message}`);
  if (candidates.error)
    errors.push(`Candidate Inbox: ${candidates.error.message}`);

  return {
    employerInquiries: (employers.data || []) as EmployerInquiry[],
    candidateInquiries: (candidates.data || []) as CandidateInquiry[],
    errors,
  };
}

export async function updateInquiryStatus(
  sb: SupabaseClient,
  kind: InquiryKind,
  id: string,
  status: InquiryStatus,
): Promise<string | null> {
  const { error } = await sb
    .from(tableFor(kind))
    .update({ status })
    .eq("id", id);
  return error ? error.message : null;
}

const submittedNote = (label: string, inquiry: { id: string; created_at: string; source: string | null }) =>
  `${label} inquiry ID: ${inquiry.id}. Source: ${inquiry.source || "website"}. Submitted: ${inquiry.created_at || "date unavailable"}.`;

function industryForTrade(trade: string): string {
  if (["Cook", "Waiter", "Cleaner"].includes(trade)) return "Hospitality";
  if (["Machine Operator"].includes(trade)) return "Manufacturing";
  if (
    [
      "Welder",
      "Electrician",
      "Plumber",
      "Mason",
      "Carpenter",
      "Steel Fixer",
      "HVAC Technician",
      "Painter",
      "Helper",
    ].includes(trade)
  )
    return "Construction";
  if (trade === "Driver") return "Transport";
  return "Other";
}

export function employerRecordsFromInquiry(inquiry: EmployerInquiry): {
  employer: Rec;
  demand: Rec;
} {
  const employerId = uid();
  const demandId = uid();
  const requirementText = inquiry.requirements?.trim() || "";
  const salaryText = inquiry.salary_offered?.trim() || "";

  const employer: Rec = {
    id: employerId,
    company: inquiry.company_name,
    country: inquiry.country,
    contact: inquiry.contact_person,
    email: inquiry.email,
    phone: inquiry.phone,
    industry: industryForTrade(inquiry.trade),
    status: "Active",
    agreement: "Pending",
    website: "",
    manpowerDemand: `${inquiry.workers} × ${inquiry.trade}`,
    notes: [
      submittedNote("Website employer", inquiry),
      salaryText ? `Salary offered: ${salaryText}.` : "",
      requirementText ? `Requirements: ${requirementText}` : "",
    ]
      .filter(Boolean)
      .join(" "),
    sourceInquiryId: inquiry.id,
  };

  const demand: Rec = {
    id: demandId,
    employerId,
    title: `${inquiry.trade} — ${inquiry.company_name}`,
    workers: inquiry.workers,
    trade: inquiry.trade,
    salary: salaryText,
    benefits: "",
    duration: "",
    skills: [
      requirementText,
      submittedNote("Website employer", inquiry),
    ]
      .filter(Boolean)
      .join(" "),
    status: "Open",
    sourceInquiryId: inquiry.id,
  };

  return { employer, demand };
}

export function candidateRecordFromInquiry(inquiry: CandidateInquiry): Rec {
  const docs = Object.fromEntries(
    DOC_TYPES.map((doc) => [
      doc,
      doc === "Passport" && inquiry.passport_status === "Valid passport"
        ? "Received"
        : "Pending",
    ]),
  );
  const knownCountry = [
    "Saudi Arabia",
    "Bulgaria",
    "Serbia",
    "Turkey",
    "UAE",
    "Qatar",
    "Romania",
    "Croatia",
  ].includes(inquiry.preferred_country)
    ? inquiry.preferred_country
    : "";

  return {
    id: uid(),
    name: inquiry.full_name,
    trade: inquiry.trade,
    experience: inquiry.experience_years ?? 0,
    education: "",
    country: knownCountry,
    city: "",
    phone: inquiry.phone,
    email: inquiry.email || "",
    passport: inquiry.passport_status,
    cnic: "",
    skills: "",
    agentId: "",
    status: "New",
    medicalStatus: "Pending",
    visaStatus: "Not Applied",
    visaExpiry: "",
    cvUrl: "",
    docs,
    notes: [
      submittedNote("Website candidate", inquiry),
      `Preferred country: ${inquiry.preferred_country}.`,
      `Passport status: ${inquiry.passport_status}.`,
      inquiry.message?.trim() ? `Candidate message: ${inquiry.message.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" "),
    sourceInquiryId: inquiry.id,
  };
}
