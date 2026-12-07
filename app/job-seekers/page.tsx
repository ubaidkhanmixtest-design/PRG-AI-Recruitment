import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("For Job Seekers | Candidate Registration | Prime Recruitment Group", "Candidates: register your trade, experience and preferred country for overseas employment opportunities with PRG.", "/job-seekers/");
export default function Page() {
  return <PublicPageClient page="job-seekers" />;
}
