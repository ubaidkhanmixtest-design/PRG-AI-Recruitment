import type { Metadata } from "next";
import PublicPageClient from "@/components/PublicPageClient";
import { pageMeta } from "@/components/SeoPage";
export const metadata: Metadata = pageMeta("Open Jobs — Work Abroad | Prime Recruitment Group", "See current open overseas positions from PRG — real employer demands across the Gulf, Europe and beyond. Apply in 30 seconds, no account needed.", "/jobs/");
export default function Page() {
  return (
    <PublicPageClient
      page="jobs"
      hub={{
        title: "Explore Further",
        intro: "Continue to the pages candidates use most.",
        links: [
          { label: "Quick Apply — 1 Minute", href: "/#quick-apply" },
          { label: "Candidate Registration", href: "/job-seekers/" },
          { label: "Candidate Portal", href: "/candidate-portal/" },
          { label: "Countries We Recruit For", href: "/countries/" },
          { label: "Industries We Serve", href: "/industries/" },
          { label: "Contact PRG", href: "/contact/" },
        ],
      }}
    />
  );
}
