import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("For Employers | Submit a Manpower Demand | Prime Recruitment Group", "Employers: submit a manpower demand with trade, quantity, salary and terms for PRG review, or sign in to the PRG employer portal.", "/employers/");
export default function Page() {
  return <PublicPageClient page="employers" />;
}
