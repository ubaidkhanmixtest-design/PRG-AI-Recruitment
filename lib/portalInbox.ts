// Staff Portal Inbox: employer/candidate portal submissions.
//
// Reads portal_demands, candidate_profiles, candidate_applications and
// portal_messages (see supabase/portal-schema.sql). RLS allows staff
// (admin/staff profiles) to read and update every row, while portal users
// only ever see their own. Internal staff notes live in the staff-only
// portal_demand_staff_notes table (never on portal_demands, whose own-row
// RLS would let the employer read them via the API). This module is only
// called from the signed-in staff dashboard, after the staff role gate in
// components/App.tsx.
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
  const [demands, candidateProfiles, applications, messages, profiles, staffNotes] =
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
      sb
        .from("portal_demand_staff_notes")
        .select("demand_id,notes")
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
  // Degrade gracefully if the updated portal-schema.sql has not been run
  // yet: demands still load (falling back to any legacy staff_notes column
  // value, staff view only), but the missing table is surfaced.
  if (staffNotes.error)
    errors.push(
      `Staff notes unavailable (portal_demand_staff_notes): ${staffNotes.error.message}. ` +
        "Demands loaded without the staff-only notes table; run the updated " +
        "supabase/portal-schema.sql to create it.",
    );

  const notesByDemand = new Map<string, string | null>(
    (staffNotes.data || []).map((row: { demand_id: string; notes: string | null }) => [
      row.demand_id,
      row.notes,
    ]),
  );
  const demandRows = ((demands.data || []) as PortalDemandRow[]).map((demand) => ({
    ...demand,
    // Once the staff-only table exists it is the only source of notes; the
    // deprecated portal_demands.staff_notes column is ignored entirely.
    staff_notes: staffNotes.error
      ? demand.staff_notes
      : notesByDemand.get(demand.id) ?? null,
  }));

  return {
    demands: demandRows,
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
  if (patch.status === undefined && patch.staff_notes === undefined)
    return "Nothing to update.";

  // Status lives on portal_demands; internal notes live in the staff-only
  // portal_demand_staff_notes table so the employer can never read them.
  // Each write verifies a row actually came back: an RLS denial otherwise
  // affects zero rows and would silently look like success.
  if (patch.status !== undefined) {
    const { data, error } = await sb
      .from("portal_demands")
      .update({ status: patch.status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return error.message;
    if (!data)
      return "No portal demand row was updated (it may no longer exist, or staff permission was denied).";
  }

  if (patch.staff_notes !== undefined) {
    const {
      data: { user },
    } = await sb.auth.getUser();
    const { data, error } = await sb
      .from("portal_demand_staff_notes")
      .upsert(
        {
          demand_id: id,
          notes: patch.staff_notes,
          updated_at: new Date().toISOString(),
          updated_by: user?.id ?? null,
        },
        { onConflict: "demand_id" },
      )
      .select("demand_id")
      .maybeSingle();
    if (error)
      return (
        `Staff notes could not be saved (portal_demand_staff_notes): ${error.message}. ` +
        "If the updated supabase/portal-schema.sql has not been run yet, run it to create the staff-only notes table."
      );
    if (!data)
      return "Staff notes were not saved (no row returned; staff permission may have been denied).";
  }

  return null;
}

export async function updatePortalApplicationStatus(
  sb: SupabaseClient,
  id: string,
  status: PortalApplicationStatus,
): Promise<string | null> {
  const { data, error } = await sb
    .from("candidate_applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return error.message;
  if (!data)
    return "No application row was updated (it may no longer exist, or staff permission was denied).";
  return null;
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
  const { data, error } = await sb
    .from("portal_messages")
    .insert({
      owner_id: ownerId,
      sender_role: "staff",
      body: text.slice(0, 4000),
    })
    .select("id")
    .maybeSingle();
  if (error) return error.message;
  if (!data)
    return "Reply was not saved (no row returned; staff permission may have been denied).";
  return null;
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
