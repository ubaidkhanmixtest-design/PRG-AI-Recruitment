// Staff Portal Inbox: employer/candidate portal submissions.
//
// Reads portal_demands, candidate_profiles, candidate_applications and
// portal_messages (see supabase/portal-schema.sql). RLS allows staff
// (admin/staff profiles) to read and update every row, while portal users
// only ever see their own. This module is only called from the signed-in
// staff dashboard, after the staff role gate in components/App.tsx.
import type { SupabaseClient } from "@supabase/supabase-js";

export const PORTAL_DEMAND_STATUSES = [
  "Submitted",
  "Under Review",
  "Approved",
  "Recruitment in Progress",
  "Interview Stage",
  "Selected",
  "Documentation",
  "Visa Processing",
  "Completed",
  "On Hold",
  "Rejected",
] as const;
export type PortalDemandStatus = (typeof PORTAL_DEMAND_STATUSES)[number];

export const PORTAL_APPLICATION_STATUSES = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview Stage",
  "Selected",
  "Documentation",
  "Visa Processing",
  "Completed",
  "On Hold",
  "Rejected",
] as const;
export type PortalApplicationStatus =
  (typeof PORTAL_APPLICATION_STATUSES)[number];

export interface PortalDemandRow {
  id: string;
  owner_id: string;
  reference: string;
  company_name: string;
  country: string | null;
  city: string | null;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  positions: Array<Record<string, unknown>>;
  details: Record<string, unknown>;
  document_paths: string[];
  status: PortalDemandStatus | string;
  staff_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CandidateProfileRow {
  owner_id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  trade: string | null;
  experience_years: number | null;
  education: string | null;
  skills: string | null;
  languages: string | null;
  preferred_country: string | null;
  passport_status: string | null;
  cv_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface CandidateApplicationRow {
  id: string;
  owner_id: string;
  job_title: string;
  industry: string | null;
  preferred_country: string | null;
  message: string | null;
  status: PortalApplicationStatus | string;
  created_at: string;
  updated_at: string;
}

export interface PortalMessageRow {
  id: string;
  owner_id: string;
  sender_role: "employer" | "candidate" | "staff" | string;
  body: string;
  created_at: string;
}

export interface PortalProfileRow {
  user_id: string;
  role: string;
  full_name: string | null;
  company_name: string | null;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  city: string | null;
}

export interface PortalInboxData {
  demands: PortalDemandRow[];
  candidateProfiles: CandidateProfileRow[];
  applications: CandidateApplicationRow[];
  messages: PortalMessageRow[];
  profiles: PortalProfileRow[];
  errors: string[];
}

export const emptyPortalInbox: PortalInboxData = {
  demands: [],
  candidateProfiles: [],
  applications: [],
  messages: [],
  profiles: [],
  errors: [],
};

export async function loadPortalInbox(
  sb: SupabaseClient,
): Promise<PortalInboxData> {
  const [demands, candidateProfiles, applications, messages, profiles] =
    await Promise.all([
      sb
        .from("portal_demands")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      sb
        .from("candidate_profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      sb
        .from("candidate_applications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      sb
        .from("portal_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      sb
        .from("profiles")
        .select(
          "user_id,role,full_name,company_name,contact_person,email,phone,country,city",
        )
        .limit(1000),
    ]);

  const errors: string[] = [];
  if (demands.error) errors.push(`Portal demands: ${demands.error.message}`);
  if (candidateProfiles.error)
    errors.push(`Candidate profiles: ${candidateProfiles.error.message}`);
  if (applications.error)
    errors.push(`Candidate applications: ${applications.error.message}`);
  if (messages.error) errors.push(`Portal messages: ${messages.error.message}`);
  if (profiles.error) errors.push(`Portal accounts: ${profiles.error.message}`);

  return {
    demands: (demands.data || []) as PortalDemandRow[],
    candidateProfiles: (candidateProfiles.data || []) as CandidateProfileRow[],
    applications: (applications.data || []) as CandidateApplicationRow[],
    messages: (messages.data || []) as PortalMessageRow[],
    profiles: (profiles.data || []) as PortalProfileRow[],
    errors,
  };
}

export async function updatePortalDemand(
  sb: SupabaseClient,
  id: string,
  patch: { status?: PortalDemandStatus; staff_notes?: string },
): Promise<string | null> {
  const { error } = await sb
    .from("portal_demands")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  return error ? error.message : null;
}

export async function updatePortalApplicationStatus(
  sb: SupabaseClient,
  id: string,
  status: PortalApplicationStatus,
): Promise<string | null> {
  const { error } = await sb
    .from("candidate_applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  return error ? error.message : null;
}

// Staff reply lands in the portal user's own message thread
// (owner_id = the employer/candidate account, sender_role = staff).
export async function sendPortalStaffReply(
  sb: SupabaseClient,
  ownerId: string,
  body: string,
): Promise<string | null> {
  const text = body.trim();
  if (!text) return "Message is empty.";
  const { error } = await sb.from("portal_messages").insert({
    owner_id: ownerId,
    sender_role: "staff",
    body: text.slice(0, 4000),
  });
  return error ? error.message : null;
}

// Private buckets: staff get a short-lived signed URL to open a file.
export async function portalFileUrl(
  sb: SupabaseClient,
  bucket: "employer-documents" | "candidate-cvs",
  path: string,
): Promise<string> {
  const { data, error } = await sb.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 10);
  if (error || !data?.signedUrl)
    throw new Error(error?.message || "File link could not be created.");
  return data.signedUrl;
}
