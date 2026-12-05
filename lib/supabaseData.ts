// Mapping between the UI data model (lib/data.ts) and the real Supabase
// tables in the existing PRG-AI-Recruitment project.
//
// Existing tables keep their original column names (company_name, full_name,
// quantity, status-as-stage, ...). A few UI-only fields have no column yet
// (candidate education/city/passport/CNIC/agent/medical/visa, employer
// agreement, vacancy trade/demand link, application history, message
// summary/date). Those are packed as JSON into an existing text column with a
// "__PRG_EXTRA__" prefix so nothing is lost; see README "Mapping limits".
import type { SupabaseClient } from "@supabase/supabase-js";
import { DB, Rec, DOC_TYPES } from "@/lib/data";

const MARK = "__PRG_EXTRA__";
const pack = (extra: Rec, plain = "") =>
  Object.values(extra).some(v => v !== "" && v != null && !(Array.isArray(v) && !v.length))
    ? MARK + JSON.stringify({ ...extra, _plain: plain })
    : plain || null;
function unpack(value: any): Rec {
  if (typeof value === "string" && value.startsWith(MARK)) {
    try { return JSON.parse(value.slice(MARK.length)); } catch { return {}; }
  }
  return value ? { _plain: value } : {};
}
const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: any) => typeof v === "string" && uuidRe.test(v);
const fk = (v: any) => (isUuid(v) ? v : null);
const num = (v: any) => (v === "" || v == null || isNaN(+v) ? null : +v);
const dateOrNull = (v: any) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : null);
const docsDefault = () => Object.fromEntries(DOC_TYPES.map(d => [d, "Pending"]));

export const emptyDb: DB = {
  employers: [], demands: [], vacancies: [], candidates: [], applications: [],
  interviews: [], agents: [], payments: [], messages: [], activity: [],
};

// ---- row -> UI record ----
const fromRow: Record<string, (r: Rec) => Rec> = {
  employers: r => { const x = unpack(r.notes); return {
    id: r.id, company: r.company_name || "", country: r.country || "",
    contact: r.contact_person || "", email: r.email || "", phone: r.phone || "",
    industry: r.industry || "", status: r.status || "Active",
    agreement: x.agreement || "Pending", website: r.website || "",
    manpowerDemand: r.manpower_demand || "", notes: x._plain || "" }; },
  demands: r => ({ id: r.id, employerId: r.employer_id || "", title: r.title || "",
    workers: r.workers ?? 0, trade: r.trade || "", salary: r.salary || "",
    benefits: r.benefits || "", duration: r.duration || "", skills: r.skills || "",
    status: r.status || "Open" }),
  vacancies: r => { const x = unpack(r.benefits); return {
    id: r.id, employerId: r.employer_id || "", demandId: x.demandId || "",
    title: r.title || "", country: r.country || "", trade: x.trade || "",
    required: r.quantity ?? 0, salary: r.salary || "",
    skills: r.requirements || "", status: r.status || "Open",
    deadline: r.deadline || "", benefits: x._plain || "" }; },
  candidates: r => { const x = unpack(r.notes); return {
    id: r.id, name: r.full_name || "", email: r.email || "", phone: r.phone || "",
    country: r.country || "", trade: r.trade || "", experience: r.experience_years ?? 0,
    skills: r.skills || "", status: r.status || "New",
    education: x.education || "", city: x.city || "",
    passport: x.passport || r.passport_status || "", cnic: x.cnic || "",
    agentId: x.agentId || "", medicalStatus: x.medicalStatus || "Pending",
    visaStatus: x.visaStatus || "Not Applied", visaExpiry: x.visaExpiry || "",
    cvUrl: r.cv_url || "", notes: x._plain || "", docs: docsDefault() }; },
  applications: r => { const x = unpack(r.notes); return {
    id: r.id, candidateId: r.candidate_id || "", vacancyId: r.vacancy_id || "",
    stage: r.status || "Applied", aiMatchScore: r.ai_match_score ?? null,
    notes: x.notes ?? x._plain ?? "", history: Array.isArray(x.history) ? x.history : [] }; },
  interviews: r => ({ id: r.id, candidateId: r.candidate_id || "",
    employerId: r.employer_id || "", date: r.date || "", mode: r.mode || "Video Call",
    result: r.result || "Pending", feedback: r.feedback || "" }),
  agents: r => ({ id: r.id, name: r.name || "", area: r.area || "",
    phone: r.phone || "", commission: r.commission ?? 0, status: r.status || "Active" }),
  payments: r => ({ id: r.id, partyType: r.party_type || "Candidate",
    party: r.party || "", type: r.type || "", amount: +(r.amount ?? 0),
    paid: +(r.paid ?? 0), receipt: r.receipt || "", date: r.date || "" }),
  messages: r => { const x = unpack(r.body); return {
    id: r.id, partyType: x.partyType || r.sender || "Candidate",
    party: x.party || r.recipient || "", channel: r.channel || "Call",
    summary: x.summary ?? r.subject ?? x._plain ?? "",
    date: x.date || String(r.created_at || "").slice(0, 10) }; },
  activity: r => ({ id: r.id, text: r.action || "",
    date: String(r.created_at || "").slice(0, 10) }),
};

// ---- UI record -> row ----
const toRow: Record<string, (r: Rec) => Rec> = {
  employers: r => ({ id: r.id, company_name: r.company || "Unnamed",
    country: r.country || null, contact_person: r.contact || null,
    email: r.email || null, phone: r.phone || null, website: r.website || null,
    industry: r.industry || null, manpower_demand: r.manpowerDemand || null,
    status: r.status || "Active",
    notes: pack({ agreement: r.agreement || "" }, r.notes || "") }),
  demands: r => ({ id: r.id, employer_id: fk(r.employerId), title: r.title || "Untitled",
    workers: num(r.workers), trade: r.trade || null, salary: r.salary || null,
    benefits: r.benefits || null, duration: r.duration || null,
    skills: r.skills || null, status: r.status || "Open" }),
  vacancies: r => ({ id: r.id, employer_id: fk(r.employerId), title: r.title || "Untitled",
    country: r.country || null, quantity: num(r.required), salary: r.salary || null,
    requirements: r.skills || null, deadline: dateOrNull(r.deadline),
    status: r.status || "Open",
    benefits: pack({ demandId: r.demandId || "", trade: r.trade || "" }, r.benefits || "") }),
  candidates: r => ({ id: r.id, full_name: r.name || "Unnamed",
    email: r.email || null, phone: r.phone || null, country: r.country || null,
    trade: r.trade || null, experience_years: num(r.experience),
    passport_status: r.passport || null, skills: r.skills || null,
    cv_url: r.cvUrl || null, status: r.status || "New",
    notes: pack({ education: r.education || "", city: r.city || "",
      passport: r.passport || "", cnic: r.cnic || "", agentId: r.agentId || "",
      medicalStatus: r.medicalStatus || "", visaStatus: r.visaStatus || "",
      visaExpiry: r.visaExpiry || "" }, r.notes || "") }),
  applications: r => ({ id: r.id, candidate_id: fk(r.candidateId),
    vacancy_id: fk(r.vacancyId), status: r.stage || "Applied",
    ai_match_score: num(r.aiMatchScore),
    notes: pack({ notes: r.notes || "", history: r.history || [] }) }),
  interviews: r => ({ id: r.id, candidate_id: fk(r.candidateId),
    employer_id: fk(r.employerId), date: dateOrNull(r.date),
    mode: r.mode || null, result: r.result || "Pending", feedback: r.feedback || null }),
  agents: r => ({ id: r.id, name: r.name || "Unnamed", area: r.area || null,
    phone: r.phone || null, commission: num(r.commission), status: r.status || "Active" }),
  payments: r => ({ id: r.id, party_type: r.partyType || null, party: r.party || null,
    type: r.type || null, amount: num(r.amount), paid: num(r.paid),
    receipt: r.receipt || null, date: dateOrNull(r.date) }),
  messages: r => ({ id: r.id, direction: r.partyType || null,
    channel: r.channel || null, sender: r.partyType || null,
    recipient: r.party || null, subject: (r.summary || "").slice(0, 120) || null,
    status: "Logged",
    body: pack({ partyType: r.partyType || "", party: r.party || "",
      summary: r.summary || "", date: r.date || "" }) }),
  activity: r => ({ id: r.id, action: r.text || "", entity: "app", entity_id: null }),
};

const TABLES = ["employers","demands","vacancies","candidates","applications",
  "interviews","agents","payments","messages"] as const;
const tableOf = (coll: string) => (coll === "activity" ? "activity_logs" : coll);

export interface LoadResult { db: DB; docIds: Map<string,string>; errors: string[] }

export async function loadFromSupabase(sb: SupabaseClient): Promise<LoadResult> {
  const errors: string[] = [];
  const db: DB = JSON.parse(JSON.stringify(emptyDb));
  const results = await Promise.all([
    ...TABLES.map(t => sb.from(t).select("*").order("created_at", { ascending: false })),
    sb.from("documents").select("*"),
    sb.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  TABLES.forEach((t, i) => {
    const { data, error } = results[i];
    if (error) { errors.push(`${t}: ${error.message}`); return; }
    (db as any)[t] = (data || []).map((r: Rec) => fromRow[t](r));
  });
  const docIds = new Map<string,string>();
  const docsRes = results[TABLES.length];
  if (docsRes.error) errors.push(`documents: ${docsRes.error.message}`);
  else (docsRes.data || []).forEach((d: Rec) => {
    docIds.set(`${d.candidate_id}|${d.doc_type}`, d.id);
    const c = db.candidates.find(x => x.id === d.candidate_id);
    if (c) c.docs = { ...docsDefault(), ...(c.docs || {}), [d.doc_type]: d.status || "Pending" };
  });
  const actRes = results[TABLES.length + 1];
  if (actRes.error) errors.push(`activity_logs: ${actRes.error.message}`);
  else db.activity = (actRes.data || []).map((r: Rec) => fromRow.activity(r));
  return { db, docIds, errors };
}

const same = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);

// Diff previous vs current UI db and apply upserts/deletes to Supabase.
// Returns error messages (empty = fully synced).
export async function syncToSupabase(
  sb: SupabaseClient, prev: DB, next: DB,
  docIds: Map<string,string>, userEmail: string,
): Promise<string[]> {
  const errors: string[] = [];
  const colls = [...TABLES, "activity"] as const;

  // Deletes first (children before parents), only real uuid rows.
  for (const coll of [...colls].reverse()) {
    if (coll === "activity") continue; // audit log is append-only in UI sync
    const nextIds = new Set((next as any)[coll].map((r: Rec) => r.id));
    for (const old of (prev as any)[coll] as Rec[]) {
      if (!nextIds.has(old.id) && isUuid(old.id)) {
        if (coll === "candidates")
          await sb.from("documents").delete().eq("candidate_id", old.id);
        const { error } = await sb.from(tableOf(coll)).delete().eq("id", old.id);
        if (error) errors.push(`delete ${coll}: ${error.message}`);
      }
    }
  }
  // Upserts (parents before children).
  for (const coll of colls) {
    const prevById = new Map(((prev as any)[coll] as Rec[]).map(r => [r.id, r]));
    for (const rec of (next as any)[coll] as Rec[]) {
      if (!isUuid(rec.id)) continue; // demo/seed ids never reach Supabase
      const before = prevById.get(rec.id);
      if (before && same(before, rec)) continue;
      const row = toRow[coll](rec);
      if (coll === "activity") row.user_email = userEmail || null;
      const { error } = await sb.from(tableOf(coll)).upsert(row);
      if (error) errors.push(`save ${coll}: ${error.message}`);
    }
  }
  // Documents checklist lives on candidate records in the UI.
  const prevCand = new Map(prev.candidates.map(c => [c.id, c]));
  for (const c of next.candidates) {
    if (!isUuid(c.id)) continue;
    const before = prevCand.get(c.id);
    for (const doc of DOC_TYPES) {
      const status = c.docs?.[doc] || "Pending";
      if (before && (before.docs?.[doc] || "Pending") === status) continue;
      if (!before && status === "Pending" && !docIds.has(`${c.id}|${doc}`)) continue;
      const existingId = docIds.get(`${c.id}|${doc}`);
      if (existingId) {
        const { error } = await sb.from("documents").update({ status }).eq("id", existingId);
        if (error) errors.push(`documents: ${error.message}`);
      } else {
        const { data, error } = await sb.from("documents")
          .insert({ candidate_id: c.id, doc_type: doc, status }).select("id").single();
        if (error) errors.push(`documents: ${error.message}`);
        else if (data?.id) docIds.set(`${c.id}|${doc}`, data.id);
      }
    }
  }
  return [...new Set(errors)];
}
