"use client";
import PublicSite, { type PublicPage, type HubLinks } from "@/components/PublicSite";
import { getSupabase } from "@/lib/supabase";

// Renders one public page (about, services, industries, countries, resources,
// employers, job-seekers, contact) using the shared PublicSite component.
// Kept as a small client wrapper so page files can stay server components
// and still export metadata.
export default function PublicPageClient({ page, hub }: { page: PublicPage; hub?: HubLinks }) {
  return <PublicSite sb={getSupabase()} page={page} hub={hub} />;
}
