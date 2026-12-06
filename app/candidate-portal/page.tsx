import { CandidatePortal } from "@/components/Portals";
import { BASE_PATH } from "@/lib/basePath";

export const metadata = {
  title: "Candidate Portal | Prime Recruitment Group (PRG)",
  description:
    "PRG Candidate Portal: create your profile, upload your CV and track your application status.",
};

export default function CandidatePortalPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <CandidatePortal />
      <p className="pb-10 text-center text-sm">
        <a href={`${BASE_PATH}/`} className="font-bold text-golddark underline">
          ← Back to Prime Recruitment Group
        </a>
      </p>
    </main>
  );
}
