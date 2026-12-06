// Staff notifications for new portal submissions.
//
// Rows are created by database triggers on portal_demands and
// candidate_applications (see supabase/portal-schema.sql, section
// "Staff notifications"), so a notification exists even if the submitter
// closes the browser immediately. email_status stays 'pending_setup'
// until a real email provider is connected (see
// docs/email-notifications.md) — no email is faked or claimed sent.
import type { SupabaseClient } from "@supabase/supabase-js";

export interface StaffNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  related_id: string | null;
  owner_id: string | null;
  is_read: boolean;
  email_status: string;
  created_at: string;
}

export async function loadNotifications(
  sb: SupabaseClient,
): Promise<{ notifications: StaffNotification[]; error: string }> {
  const { data, error } = await sb
    .from("staff_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error)
    return {
      notifications: [],
      error:
        `Notifications unavailable (staff_notifications): ${error.message}. ` +
        "Run the updated supabase/portal-schema.sql to create the table and triggers.",
    };
  return { notifications: (data || []) as StaffNotification[], error: "" };
}

export async function markNotificationRead(
  sb: SupabaseClient,
  id: string,
): Promise<string | null> {
  const { data, error } = await sb
    .from("staff_notifications")
    .update({ is_read: true })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return error.message;
  if (!data) return "Notification was not updated (staff permission may have been denied).";
  return null;
}

export async function markAllNotificationsRead(
  sb: SupabaseClient,
): Promise<string | null> {
  const { error } = await sb
    .from("staff_notifications")
    .update({ is_read: true })
    .eq("is_read", false);
  return error ? error.message : null;
}
