import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("Countries We Recruit For | Prime Recruitment Group", "PRG recruits workforce from Pakistan for employers across the Gulf, Europe, Asia & Pacific, Africa and the Americas.", "/countries/");
export default function Page() {
  return (
    <PublicPageClient
      page="countries"
      hub={{
        title: "Explore Further",
        intro: "Continue to the pages employers and candidates use most.",
        links: [
          { label: "Submit Manpower Demand", href: "/employers/" },
          { label: "Our Services", href: "/services/" },
          { label: "Industries We Serve", href: "/industries/" },
          { label: "Workforce by Country & Industry", href: "/workforce/" },
          { label: "Candidate Registration", href: "/job-seekers/" },
          { label: "Contact PRG", href: "/contact/" },
        ],
      }}
    />
  );
}
