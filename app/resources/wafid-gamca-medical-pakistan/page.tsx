import type { Metadata } from "next";
import SeoPage, { pageMeta } from "@/components/SeoPage";

export function generateMetadata(): Metadata {
  return pageMeta(
    "Wafid (GAMCA) Medical Pakistan: Booking, Fees, Tests & Fit/Unfit Result | Prime Recruitment Group",
    "The Wafid (GAMCA) medical is mandatory for Gulf work visas from Pakistan. How to book on wafid.com, centre fees, what tests are done, and how to check your fit or unfit result.",
    "/resources/wafid-gamca-medical-pakistan/"
  );
}

export default function Page() {
  return (
    <SeoPage
      eyebrow="Resources & Guides"
      title="Wafid (GAMCA) Medical for Gulf Jobs: Complete Guide for Pakistan"
      intro="Almost every work visa for a Gulf country — Saudi Arabia, the UAE, Qatar, Kuwait, Oman and Bahrain — requires one medical examination before the visa is issued. That examination is run by Wafid, the Gulf Health Council programme most people still call by its old name, GAMCA. There is no shortcut: your result is recorded in the Wafid system, and the embassy sees it when your visa is processed."
      bulletsTitle="Take these to the medical centre"
      bullets={[
        "Original passport",
        "Original CNIC and one copy",
        "Printed Wafid appointment slip",
        "Recent passport-size photographs (carry 2–4)",
      ]}
      body={[
        "Step 1 — Book your appointment online, only on wafid.com. Wafid appointments are booked online only, on the official website wafid.com. No medical centre takes walk-in bookings, and nobody can book you a special centre. Open Book an Appointment, select Pakistan as the country where you will take the exam, choose your city, and select the Gulf country you are travelling to. Enter your details exactly as they appear on your passport — full name, passport number, date of birth, nationality and CNIC number. Wrong details cause serious delays. Pay the booking fee online by debit or credit card; the booking fee is not refundable. Then download and print your appointment slip, also called the GCC slip or GAMCA token. The system assigns your medical centre automatically — the slip shows its name and address. Follow the validity date printed on your own slip, and visit the centre before it expires. If you lose the slip, you can print it again from wafid.com with your passport number and nationality.",
        "Step 2 — Visit the assigned medical centre. Approved centres operate in major cities including Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Multan, Faisalabad, Gujranwala and Sialkot. The examination fee is paid at the centre on the day. The Gulf Health Council does not fix this fee; centres in Pakistan currently charge Rs 24,000 to Rs 28,000, with vaccination extra where your destination requires it. Always ask the centre for its fee in advance and take a receipt.",
        "Step 3 — What the medical actually checks. The examination follows the Gulf Health Council's standard list. Details vary slightly by destination country and centre, but expect: a general examination — height, weight, blood pressure, eyesight and colour vision, heart, lungs, abdomen, skin and general fitness for work; blood tests — HIV, Hepatitis B, Hepatitis C, syphilis, malaria and filaria, complete blood count, blood sugar and blood group; a urine test for sugar, protein, blood and infection; and a chest X-ray for tuberculosis and other lung disease, including signs of old TB such as fibrosis or calcification. For women, a pregnancy test is part of the standard examination.",
        "Step 4 — Check your result online. After the examination, the centre uploads your report to Wafid. Check it free on wafid.com under Medical Examination Result, using your passport number and nationality, or your slip number. Fit means you met the medical requirements and your visa process can continue. Unfit means a condition on Wafid's unfit list was found, and your visa process stops for now. A fit report is valid for 60 days (two months) from its issue date, so do not book your medical too early — plan it with your visa timeline. If a valid report already exists, a new appointment can be booked two months after that report's date.",
        "Conditions Wafid lists as unfit: Wafid's official FAQ lists conditions evaluated as unfit, including HIV positive; Hepatitis B or C positive; malaria or microfilaria; leprosy; abnormal chest X-ray findings including active or past TB, pulmonary fibrosis and calcification; kidney, liver or heart failure; and uncontrolled high blood pressure or diabetes. If you have a known health condition, discuss it honestly before you spend money on booking.",
        "Stay safe: book only on wafid.com. Any agent charging extra to arrange your centre or result is not telling the truth — the system assigns the centre, and results cannot be changed. Never pay cash without a receipt. A fit medical does not guarantee a visa or a job; it is one step in the official process.",
        "How PRG helps: PRG coordinates your medical step by step with your selection, visa and Protector process, so your report does not expire before your visa is ready. Fees and rules checked December 2026 and can change — the official word is always wafid.com and the date printed on your own slip. Talk to PRG: WhatsApp +92 310 5415474 or +92 336 5466515, email info@prg.com.pk.",
      ]}
      faq={[
        ["How much does the Wafid (GAMCA) medical cost in Pakistan?", "You pay the booking fee online on wafid.com, then the examination fee at the assigned centre — centres in Pakistan currently charge Rs 24,000 to Rs 28,000, with vaccination extra where your destination requires it. Always take a receipt."],
        ["How long is a fit Wafid report valid?", "60 days (two months) from its issue date. Plan your medical with your visa timeline so the report does not expire."],
        ["Can an agent change my medical centre or result?", "No. The Wafid system assigns your centre automatically, and your result is recorded in the Wafid system where the embassy sees it. Anyone charging extra to arrange a centre or a fit result is not telling the truth."],
      ]}
      related={[
        { label: "Protector Stamp Guide", href: "/resources/protector-stamp-pakistan/" },
        { label: "Resources & Guides", href: "/resources/" },
        { label: "Candidate Registration", href: "/job-seekers/" },
        { label: "All Countries", href: "/countries/" },
      ]}
    />
  );
}
