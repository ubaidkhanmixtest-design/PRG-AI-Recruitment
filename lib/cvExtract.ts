// Client-side CV text extraction + field detection. No paid API, no server:
// PDF via pdfjs-dist (dynamically imported only when a CV is uploaded),
// DOCX via a minimal ZIP reader + DecompressionStream, TXT directly.
// Extracted values are only a suggestion: the candidate reviews/edits the
// profile form and presses Save Profile before anything is stored.

export interface ExtractedCv {
  full_name: string;
  email: string;
  phone: string;
  city: string;
  trade: string;
  experience: string;
  education: string;
  skills: string;
  languages: string;
  textPreview: string;
}

const TRADES = [
  "Welder", "Electrician", "Plumber", "Carpenter", "Mason", "Painter",
  "Steel Fixer", "Shuttering Carpenter", "Scaffolder", "Pipe Fitter",
  "HVAC Technician", "AC Technician", "Mechanic", "Driver", "Cook", "Chef",
  "Waiter", "Housekeeping", "Cleaner", "Security Guard", "Labourer",
  "Helper", "Forklift Operator", "Crane Operator", "Machine Operator",
  "CNC Operator", "Tailor", "Barber", "Nurse", "Technician", "Engineer",
  "Supervisor", "Foreman", "Store Keeper", "Accountant", "Salesman",
];
const SKILLS = [
  "welding", "mig", "tig", "arc welding", "electrical wiring", "plumbing",
  "carpentry", "masonry", "painting", "steel fixing", "scaffolding",
  "pipe fitting", "hvac", "air conditioning", "driving", "cooking",
  "housekeeping", "forklift", "crane operation", "cnc", "lathe",
  "ms office", "excel", "autocad", "english speaking", "team work",
  "safety", "first aid", "quality control", "maintenance", "installation",
];
const CITIES = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan",
  "Peshawar", "Quetta", "Gujranwala", "Sialkot", "Hyderabad", "Bahawalpur",
  "Sargodha", "Abbottabad", "Mardan", "Gujrat", "Jhelum", "Sahiwal",
];
const LANGUAGES = ["English", "Urdu", "Arabic", "Hindi", "Punjabi", "Pashto", "Sindhi", "Balochi"];
const EDUCATION = [
  "Matric", "Intermediate", "FSc", "FA", "BSc", "BA", "BCom", "BS",
  "Bachelor", "Master", "MSc", "MA", "MBA", "DAE", "Diploma", "PhD",
];

async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  // Worker copied to public/ from pdfjs-dist (same version) so the static
  // export serves it without a CDN. Keep in sync when upgrading pdfjs-dist.
  const { BASE_PATH } = await import("@/lib/basePath");
  pdfjs.GlobalWorkerOptions.workerSrc = `${BASE_PATH}/pdf.worker.min.mjs`;
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let line = "";
    for (const item of content.items) {
      if ("str" in item) {
        line += item.str + " ";
        if ((item as { hasEOL?: boolean }).hasEOL) { pages.push(line); line = ""; }
      }
    }
    if (line.trim()) pages.push(line);
  }
  return pages.join("\n");
}

// Minimal ZIP reader: find word/document.xml and inflate it.
async function extractDocxText(file: File): Promise<string> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let offset = 0;
  while (offset + 30 <= buf.length) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break; // local file header
    const method = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const name = new TextDecoder().decode(buf.slice(offset + 30, offset + 30 + nameLen));
    const dataStart = offset + 30 + nameLen + extraLen;
    const comp = buf.slice(dataStart, dataStart + compSize);
    if (name === "word/document.xml") {
      let xml: string;
      if (method === 0) {
        xml = new TextDecoder().decode(comp);
      } else if (method === 8 && typeof DecompressionStream !== "undefined") {
        const stream = new Blob([comp]).stream()
          .pipeThrough(new DecompressionStream("deflate-raw"));
        xml = await new Response(stream).text();
      } else {
        throw new Error("This DOCX compression is not supported in your browser.");
      }
      return xml
        .replace(/<\/w:p>/g, "\n")
        .replace(/<w:tab[^>]*\/>/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"').replace(/&apos;/g, "'");
    }
    if (compSize === 0) break; // sizes in data descriptor: cannot walk further
    offset = dataStart + compSize;
  }
  throw new Error("Could not read text from this DOCX file.");
}

export async function extractCvText(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (ext === "txt") return file.text();
  if (ext === "pdf") return extractPdfText(file);
  if (ext === "docx") return extractDocxText(file);
  throw new Error(
    "Automatic CV reading works with PDF, DOCX or TXT files. Your CV was still uploaded; please fill the profile manually.",
  );
}

export function parseCvFields(rawText: string): ExtractedCv {
  const text = rawText.replace(/\r/g, "").replace(/[ \t]+/g, " ");
  const lower = text.toLowerCase();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]{2,}/)?.[0] || "";
  const phoneMatch = text.match(/(?:\+92|0092|0)?[\s-]?3\d{2}[\s-]?\d{7}\b/)
    || text.match(/\+\d{1,3}[\s-]?\d{6,14}\b/);
  const phone = phoneMatch ? phoneMatch[0].replace(/[\s-]/g, "") : "";

  // Name: first short line of 2-4 capitalised words that is not a heading.
  let full_name = "";
  for (const line of lines.slice(0, 8)) {
    if (/curriculum|resume|cv|profile|objective|summary|contact/i.test(line)) continue;
    const words = line.replace(/[^A-Za-z ]/g, "").trim().split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && line.length <= 40
      && words.every((w) => /^[A-Z][a-z]+$/.test(w) || /^[A-Z]+$/.test(w))) {
      full_name = words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");
      break;
    }
  }

  const trade = TRADES.find((t) => lower.includes(t.toLowerCase())) || "";
  const skills = SKILLS.filter((s) => lower.includes(s))
    .map((s) => s.replace(/\b\w/g, (c) => c.toUpperCase())).join(", ");
  const city = CITIES.find((c) => new RegExp(`\\b${c}\\b`, "i").test(text)) || "";
  const languages = LANGUAGES.filter((l) => new RegExp(`\\b${l}\\b`, "i").test(text)).join(", ");
  const education = EDUCATION.find((e) => new RegExp(`\\b${e}\\b`).test(text)) || "";
  const expMatch = lower.match(/(\d{1,2})\s*(?:\+)?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/)
    || lower.match(/experience[^\d]{0,20}(\d{1,2})\s*(?:years?|yrs?)/);
  const experience = expMatch && +expMatch[1] <= 60 ? expMatch[1] : "";

  return {
    full_name, email, phone, city, trade, experience, education, skills,
    languages, textPreview: text.trim().slice(0, 600),
  };
}

export async function extractCv(file: File): Promise<ExtractedCv> {
  return parseCvFields(await extractCvText(file));
}
