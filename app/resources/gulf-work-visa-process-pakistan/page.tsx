import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";

export function generateMetadata(): Metadata {
  return pageMeta(
    "Gulf Work Visa Process from Pakistan: Saudi, UAE, Qatar Steps | Prime Recruitment Group",
    "How a Gulf work visa really works from Pakistan: employer permit, Wafid medical, Takamol skill test, Tasheer fingerprints, e-visa and Protector stamp — country by country.",
    "/resources/gulf-work-visa-process-pakistan/"
  );
}

export default function Page() {
  return (
    <SeoPage
      eyebrow="Resources & Guides"
      title="Gulf Work Visa Process from Pakistan: Step-by-Step Guide"
      intro="Every Gulf work visa — Saudi Arabia, the UAE, Qatar, Kuwait, Oman and Bahrain — starts the same way: the employer applies, not you. No worker in Pakistan can buy a work visa or apply for one alone. Your part is the medical, the skill test where your trade needs one, fingerprints, and the Protector stamp before you fly."
      bulletsTitle="Documents to keep ready"
      bullets={[
        "Valid passport (at least 6 months validity)",
        "CNIC — original and copies",
        "Recent photographs",
        "Offer letter / contract copy",
        "Educational and trade certificates, attested where required",
        "Police Clearance Certificate and FRC, where required",
        "One valid family member's CNIC photocopy for the Protector process",
      ]}
      body={[
        "The steps every Gulf job follows: (1) Job offer and contract — a real employer in the Gulf country offers the job, directly or through a licensed Overseas Employment Promoter (OEP) in Pakistan. Read the job title, salary, hours, accommodation and contract length before you agree to anything; the occupation on your contract should match the occupation on your visa. (2) The employer gets your work permit and visa approved in the Gulf country, under the company's name — this stage is in the employer's hands. (3) Medical examination in Pakistan — for most Gulf countries the Wafid (GAMCA) medical; Qatar uses its own Qatar Visa Centre instead. (4) Skill test where your trade needs one — for Saudi Arabia, many trades must pass the Takamol skill verification test in Pakistan. (5) Fingerprints and visa submission, where the country requires it. (6) Visa issued — check it yourself with your passport number on the official portal before you pay anyone anything. (7) Protector stamp in Pakistan — every Pakistani travelling on a work visa needs BE&OE clearance before flying. (8) Fly, then residence ID — Iqama in Saudi Arabia, Emirates ID in the UAE, Qatar ID, Civil ID in Kuwait, CPR card in Bahrain, Resident Card in Oman.",
        "Saudi Arabia: the employer issues your work visa on Qiwa, the Saudi labour platform, and authorises the recruitment office on the Foreign Ministry (MOFA) platform. Your passport is linked to the visa through the application number people in Pakistan call the E-number. After your Wafid medical and Takamol skill test (if your trade needs one — electricians, plumbers, welders, mechanics, drivers and others), you give fingerprints and submit your passport, E-number copy, CNIC and medical report at a Tasheer visa centre — the centres many people still call Etimad, in Islamabad, Karachi, Lahore, Multan, Peshawar and Quetta, by appointment. Since July 2023 Saudi Arabia no longer pastes a visa sticker in Pakistani passports for work visas: you receive a printed e-visa with a QR code. Police Clearance Certificate and Family Registration Certificate (FRC) are attached where required. After arrival, your employer completes your work permit and Iqama.",
        "UAE (Dubai and other Emirates): the employer gets a MOHRE work permit, then an entry permit from GDRFA (Dubai) or ICP (other Emirates) — this entry permit is what you travel on, and it is valid for two months. Medical fitness test, Emirates ID and labour card are completed after arrival. Check your offer and visa status yourself on the official MOHRE and ICP portals.",
        "Qatar: the employer gets Ministry of Labour recruitment approval, then a Ministry of Interior visa. Workers from Pakistan complete medical, fingerprints and contract signing at a Qatar Visa Centre (Islamabad or Karachi) before travelling — Qatar does not use the Wafid medical. After arrival, your residence permit and Qatar ID are completed within 30 days.",
        "Kuwait, Oman and Bahrain: in Kuwait, the employer gets a Public Authority for Manpower (PAM) work permit, then an Interior Ministry entry permit; Wafid medical in Pakistan, Civil ID after arrival. In Oman, the employer gets a Ministry of Labour work permit for a profession open to expatriates, then the Royal Oman Police issues the employment e-visa; Wafid medical in Pakistan, Resident Card after arrival. In Bahrain, the employer applies to the Labour Market Regulatory Authority (LMRA) for your work permit; Wafid medical in Pakistan with a report under two months old, CPR card after arrival.",
        "Stay safe: nobody can sell you a Gulf work visa — the employer applies, and if someone offers a visa without a real job and contract, walk away. In all six Gulf countries, the employer pays the work-permit and residence-visa government fees; that is the law, not a favour. Verify your visa yourself, free, on the official portal with your passport number before paying anyone. Never pay cash without a receipt, and keep your original passport with you until the official process requires it.",
        "How PRG handles your visa: PRG coordinates the full chain — demand, selection, medical, skill test, visa submission and Protector — and tells you honestly which stage your file is at. Process checked December 2026; rules can change, and the official word is always the destination country's portal and your own visa record. Talk to PRG: WhatsApp +92 310 5415474 or +92 336 5466515, email info@prg.com.pk.",
      ]}
      faq={[
        ["Can I apply for a Gulf work visa myself from Pakistan?", "No. In all six Gulf countries the employer applies for your work permit and visa. Your part is the medical, skill test where required, fingerprints and the Protector stamp."],
        ["Who pays the work visa fees?", "In all six Gulf countries, the employer pays the work-permit and residence-visa government fees — that is the law. Your own costs in Pakistan are steps like the medical and Protector process."],
        ["Does Saudi Arabia still paste a visa sticker in the passport?", "No. Since July 2023, Saudi work visas for Pakistani passports are issued as a printed e-visa with a QR code after the Tasheer fingerprint submission."],
      ]}
      related={[
        { label: "Wafid Medical Guide", href: "/resources/wafid-gamca-medical-pakistan/" },
        { label: "Protector Stamp Guide", href: "/resources/protector-stamp-pakistan/" },
        { label: "Candidate Registration", href: "/job-seekers/" },
        { label: "All Countries", href: "/countries/" },
      ]}
    />
  );
}
