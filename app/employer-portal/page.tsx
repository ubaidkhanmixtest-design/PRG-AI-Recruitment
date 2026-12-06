import { EmployerPortal } from "@/components/Portals";
import { BASE_PATH } from "@/lib/basePath";

export const metadata = {
  title: "Employer Portal | Prime Recruitment Group (PRG)",
  description:
    "PRG Employer Portal: submit manpower demands, upload company documents and track recruitment progress.",
};

export default function EmployerPortalPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <EmployerPortal />
      <p className="pb-10 text-center text-sm">
        <a href={`${BASE_PATH}/`} className="font-bold text-golddark underline">
          ← Back to Prime Recruitment Group
        </a>
      </p>
    </main>
  );
}
