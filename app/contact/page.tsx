import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("Contact Prime Recruitment Group (PRG)", "Contact PRG by email at info@prg.com.pk or WhatsApp +92 310 5415474 or +92 336 5466515. Employers, candidates and staff start here.", "/contact/");
export default function Page() {
  return <PublicPageClient page="contact" />;
}
