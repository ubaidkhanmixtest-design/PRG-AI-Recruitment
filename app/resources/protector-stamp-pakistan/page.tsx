import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";

export function generateMetadata(): Metadata {
  return pageMeta(
    "Protector Stamp Pakistan 2026: Fees, Documents & Process for Gulf Jobs | Prime Recruitment Group",
    "Protector stamp is the BE&OE clearance every Pakistani on a work visa needs before flying for a Gulf job. Fees, documents, the full process, and how PRG handles it for you.",
    "/resources/protector-stamp-pakistan/"
  );
}

export default function Page() {
  return (
    <SeoPage
      eyebrow="Resources & Guides"
      title="Protector Stamp Pakistan: Fees, Documents & Process for Gulf Jobs"
      intro="If you got a job in Saudi Arabia, UAE, Qatar, Oman, Bahrain or Kuwait, there is one last step in Pakistan before you fly: the Protector stamp. It is an official clearance from the Bureau of Emigration & Overseas Employment (BE&OE). Without it, you can be stopped at the airport — even if your visa is valid."
      bulletsTitle="Documents you will need"
      bullets={[
        "Valid Pakistani passport (original) with the work visa",
        "CNIC — original and copy, plus a photocopy of one valid family member's CNIC (father, mother, brother or wife)",
        "Work visa / work permit — original or copy",
        "Employment offer letter or signed Foreign Service Agreement (FSA)",
        "Medical fitness report, where required (for Gulf jobs this usually means the Wafid / GAMCA medical)",
        "State Life insurance certificate",
        "Bank challan receipts as proof of fee payment",
        "Passport-size photographs",
        "Undertaking form (signed) and information form with employer addresses",
        "BE&OE permission number — if a promoter recruited you",
        "Police character verification certificate — for specified countries only",
      ]}
      body={[
        "What the Protector stamp actually does: it is not just a sticker. The Protectorate countersigns your Foreign Service Agreement (FSA) — your contract with the foreign employer — so its terms are registered in Pakistan. If the employer breaks the contract, you have a registered record to stand on. The process also links you to State Life emigrant insurance (included in the fee) and the Overseas Pakistanis Foundation (OPF) welfare fund.",
        "Two routes: through a licensed Overseas Employment Promoter (OEP) — like PRG — the promoter files your case under the BE&OE permission number for that demand, and submits the agreement and fee slips. You provide your passport, CNIC and personal documents, and check everything before it is submitted. Or direct employment, if you found the job yourself: since January 2024 you can apply online through the e-Protector route on beoe.gov.pk, uploading scans and paying by bank challan — or visit a PE office in person. Always check the promoter's licence number on the BE&OE website before you hand over money.",
        "What it officially costs: the fee is not one single payment — it is separate slips. The figures below are the reported official totals. BE&OE publishes no single current fee table, and offices must display the fee structure at the entrance — the challan at your visit is the final word. Never pay cash to a middleman at the office gate. Direct employment — reported total about Rs 9,200: OPF welfare fund Rs 4,000, State Life insurance premium Rs 2,500, registration fee Rs 2,500, OEC fee Rs 200. Through a licensed promoter — reported total about Rs 22,200: the promoter's service charges are capped at Rs 15,000 under the Emigration Rules, plus the welfare fund (Rs 4,000), insurance (Rs 2,500), a lower registration fee (Rs 500) and OEC fee (Rs 200).",
        "Before the Protector: how your case gets here. The Protector is the last step in Pakistan. First, the foreign company gives PRG its demand. PRG takes permission from the Protector of Emigrants, and receives the demand letter and Power of Attorney. Then candidates are hired through marketing, from ready candidates who already submitted their documents, or through delegation interviews, interviews, CV selection, or sometimes self-selection — skilled, semi-skilled and unskilled workers, all categories. After selection, the candidate takes the NAVTTC trade test — this test is only for Saudi Arabia, not for other countries. Then the medical is done; if it passes, PRG applies for the visa. For Saudi Arabia, PRG gives the E-number and the candidate gives fingerprints at the Etimad centre. Then full documentation is completed — Police Clearance Certificate and FRC (Family Registration Certificate) attached — and sent to the embassy. The embassy stamps the visa. For Dubai, Qatar and Bahrain, the visa comes online as an e-visa. Once the visa is in hand, the Protector process starts.",
        "How PRG handles your Protector — the real process: (1) Documents collected once the visa arrives — visa print, passport, your CNIC, and a photocopy of one valid family member's CNIC (father, mother, brother or wife). (2) Fees deposited — the Protector fees are deposited at National Bank and Allied Bank. (3) Insurance and nomination — your nomination is given and your insurance is done. (4) Registration form — a form is prepared with your salary and all visa details, with the visa print attached. (5) Fingerprint (biometric) — you go and give your fingerprints. (6) Documents submitted — after the fingerprint, all documents are submitted. (7) Diary, undertaking and nominations — your case is properly diarised (registered), with the undertaking, nominations and biometric record attached. (8) Protector done — with the insurance complete, the Protector is issued, signed by the Director. The whole Protector process takes one to two days — sometimes just one day.",
        "Where to go: BE&OE runs Protector of Emigrants offices in Karachi, Lahore, Peshawar, Rawalpindi, Quetta, Multan, Malakand, Dera Ghazi Khan and Sialkot. Find the nearest one on the BE&OE website.",
        "Fees and rules can change. Confirm the current total on the BE&OE website or at the PE office before you pay. Talk to PRG: WhatsApp +92 310 5415474 or +92 336 5466515, email info@prg.com.pk.",
      ]}
      faq={[
        ["How long does the Protector process take?", "With PRG, usually one to two days — sometimes just one day — once the visa is in hand and all documents are ready."],
        ["What does the Protector stamp cost?", "Reported official totals are about Rs 9,200 for direct employment and about Rs 22,200 through a licensed promoter. The challan at your visit is the final word, and fees can change."],
        ["Do I need the Protector stamp for every Gulf job?", "Yes — under the Emigration Ordinance, 1979, every Pakistani travelling abroad on a work visa must get BE&OE clearance before flying."],
      ]}
      related={[
        { label: "Resources & Guides", href: "/resources/" },
        { label: "Candidate Registration", href: "/job-seekers/" },
        { label: "Submit a Manpower Demand", href: "/employers/" },
        { label: "All Countries", href: "/countries/" },
      ]}
    />
  );
}
