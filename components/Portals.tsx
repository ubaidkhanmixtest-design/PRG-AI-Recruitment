"use client";
// Employer + Candidate portals.
//
// These talk to Supabase Auth + the portal tables defined in
// supabase/portal-schema.sql. Until that SQL is applied and public sign-ups
// are enabled in Supabase Auth, registration will return an honest error
// from Supabase (shown to the user) instead of pretending to work.
// RLS guarantees employers/candidates only ever see their own rows.
import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import LanguageSelector from "@/components/LanguageSelector";
import AutoTranslate from "@/components/AutoTranslate";
import { LANGUAGES, languageByCode } from "@/lib/i18n";
import { BASE_PATH } from "@/lib/basePath";
import { extractCv, type ExtractedCv } from "@/lib/cvExtract";

export type PortalKind = "employer" | "candidate";

export const DEMAND_STATUSES = [
  "Submitted", "Under Review", "Approved", "Recruitment in Progress",
  "Interview Stage", "Selected", "Documentation", "Visa Processing",
  "Completed", "On Hold", "Rejected",
] as const;

interface Profile {
  user_id: string;
  role: string;
  full_name: string | null;
  company_name: string | null;
  contact_person: string | null;
  designation: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  city: string | null;
  website: string | null;
}

interface PortalDemand {
  id: string;
  reference: string;
  company_name: string;
  status: string;
  positions: Array<Record<string, string>>;
  document_paths: string[];
  created_at: string;
}

interface CandidateApplication {
  id: string;
  job_title: string;
  industry: string | null;
  preferred_country: string | null;
  status: string;
  created_at: string;
}

interface PortalMessage {
  id: string;
  owner_id: string;
  sender_role: string;
  body: string;
  created_at: string;
}

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_FILE_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp", "doc", "docx", "txt"];

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30";
const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const btnGold =
  "rounded-xl bg-gold px-5 py-2.5 text-sm font-extrabold text-brand-950 transition hover:bg-goldlight disabled:opacity-60";
const btnGhost =
  "rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-gold disabled:opacity-60";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

const referenceNumber = () =>
  `PRG-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random()
    .toString(36).slice(2, 8).toUpperCase()}`;

export default function Portal({ kind }: { kind: PortalKind }) {
  const sb = getSupabase();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [messages, setMessages] = useState<PortalMessage[]>([]);
  const [messageBody, setMessageBody] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const userIdRef = useRef<string | null>(null);
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  // Switching between Sign In / Register / Forgot clears stale banners so an
  // old error (e.g. "Invalid login credentials") never lingers on the next form.
  function switchMode(next: "in" | "up" | "forgot") {
    setError("");
    setNotice("");
    setMode(next);
  }
  const [auth, setAuth] = useState({ name: "", company: "", phone: "", email: "", password: "" });
  const [demands, setDemands] = useState<PortalDemand[]>([]);
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [demand, setDemand] = useState({
    industry: "Construction", position: "", workers: "10", salary: "",
    joining: "", interview: "Online", notes: "",
  });
  const [cand, setCand] = useState({
    full_name: "", phone: "", city: "", trade: "", experience: "",
    education: "", skills: "", languages: "", country: "", passport: "Valid passport",
  });
  const [apply, setApply] = useState({ job_title: "", industry: "Construction", country: "", message: "" });
  const [cvExtract, setCvExtract] = useState<ExtractedCv | null>(null);
  const [cvExtractError, setCvExtractError] = useState("");

  const title = kind === "employer" ? "Employer Portal" : "Candidate Portal";
  const [lang, setLang] = useState("en");
  const changeLang = (code: string) => {
    setLang(code);
    try { window.localStorage.setItem("prg-language", code); } catch {}
  };
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("prg-language");
      if (stored && LANGUAGES.some((l) => l.code === stored)) setLang(stored);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = languageByCode(lang).rtl ? "rtl" : "ltr";
  }, [lang]);

  const loadData = useCallback(async (client: SupabaseClient, u: User) => {
    const errors: unknown[] = [];
    try {
      const { data: prof, error: profErr } = await client
        .from("profiles").select("*").eq("user_id", u.id).maybeSingle();
      if (profErr) errors.push(profErr);
      const loadedProfile = (prof as Profile) || null;
      setProfile(loadedProfile);
      // Role-mismatched accounts (including staff/admin) get the gate below;
      // do not load portal data for them in this portal.
      if (loadedProfile && loadedProfile.role !== kind) {
        setDemands([]); setApplications([]); setMessages([]);
        return;
      }
      if (kind === "employer") {
        const { data, error: err } = await client
          .from("portal_demands")
          .select("id,reference,company_name,status,positions,document_paths,created_at")
          .eq("owner_id", u.id)
          .order("created_at", { ascending: false });
        if (err) errors.push(err);
        else setDemands((data || []) as PortalDemand[]);
      } else {
        const { data: cp, error: cpErr } = await client
          .from("candidate_profiles").select("*").eq("owner_id", u.id).maybeSingle();
        if (cpErr) errors.push(cpErr);
        if (cp) {
          setCand({
            full_name: cp.full_name || "", phone: cp.phone || "", city: cp.city || "",
            trade: cp.trade || "", experience: cp.experience_years?.toString() || "",
            education: cp.education || "", skills: cp.skills || "",
            languages: cp.languages || "", country: cp.preferred_country || "",
            passport: cp.passport_status || "Valid passport",
          });
        }
        const { data, error: err } = await client
          .from("candidate_applications").select("*")
          .eq("owner_id", u.id)
          .order("created_at", { ascending: false });
        if (err) errors.push(err);
        else setApplications((data || []) as CandidateApplication[]);
      }
      const { data: msgs, error: msgErr } = await client
        .from("portal_messages")
        .select("id,owner_id,sender_role,body,created_at")
        .eq("owner_id", u.id)
        .order("created_at", { ascending: false });
      if (msgErr) errors.push(msgErr);
      else setMessages((msgs || []) as PortalMessage[]);
    } catch (err) {
      errors.push(err);
    } finally {
      setProfileLoaded(true);
      if (errors.length) {
        console.error("Portal data load failed", errors);
        setError("Could not load your portal data. Please refresh the page or try again.");
      }
    }
  }, [kind]);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      const u = data.session?.user || null;
      setUser(u);
      if (u) { userIdRef.current = u.id; loadData(sb, u); }
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      const u = session?.user || null;
      setUser(u);
      if (u) {
        // Only gate on profile load for a newly signed-in user, not on
        // token refreshes for the same user.
        if (userIdRef.current !== u.id) setProfileLoaded(false);
        userIdRef.current = u.id;
        loadData(sb, u);
      } else {
        userIdRef.current = null;
        setProfile(null); setProfileLoaded(false);
        setDemands([]); setApplications([]); setMessages([]); setMessageBody("");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, loadData]);

  async function ensureProfile(client: SupabaseClient, u: User) {
    const { data: existing, error: selectErr } = await client
      .from("profiles").select("user_id").eq("user_id", u.id).maybeSingle();
    if (selectErr) throw selectErr;
    if (existing) return;
    const { error: insertErr } = await client.from("profiles").insert({
      user_id: u.id,
      role: kind,
      full_name: auth.name || u.user_metadata?.full_name || null,
      company_name: kind === "employer" ? auth.company || u.user_metadata?.company_name || null : null,
      contact_person: kind === "employer" ? auth.name || null : null,
      email: u.email,
      phone: auth.phone || null,
    });
    if (insertErr) throw insertErr;
  }

  async function submitAuth(e: React.FormEvent) {
    e.preventDefault();
    if (!sb) { setError("Portal is not configured yet. Please contact PRG."); return; }
    setBusy(true); setError(""); setNotice("");
    // Return to this portal (incl. the GitHub Pages subpath), not the site root.
    const portalUrl = `${window.location.origin}${window.location.pathname}`;
    try {
      if (mode === "forgot") {
        const { error: err } = await sb.auth.resetPasswordForEmail(auth.email, {
          redirectTo: portalUrl,
        });
        if (err) throw err;
        setNotice("Password reset email sent. Please check your inbox.");
      } else if (mode === "up") {
        const { data, error: err } = await sb.auth.signUp({
          email: auth.email,
          password: auth.password,
          options: {
            emailRedirectTo: portalUrl,
            data: { full_name: auth.name, company_name: auth.company, role: kind },
          },
        });
        if (err) throw err;
        if (data.user && data.session) {
          await ensureProfile(sb, data.user);
          await loadData(sb, data.user);
          setNotice("Account created. Welcome to the PRG portal.");
        } else {
          setNotice("Account created. Please verify your email, then sign in.");
          setMode("in");
        }
      } else {
        const { data, error: err } = await sb.auth.signInWithPassword({
          email: auth.email, password: auth.password,
        });
        if (err) throw err;
        if (data.user) {
          await ensureProfile(sb, data.user);
          await loadData(sb, data.user);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadFile(bucket: string, file: File): Promise<string> {
    if (!sb || !user) throw new Error("Please sign in first.");
    if (file.size > MAX_FILE_BYTES) {
      throw new Error("File is too large. Maximum size is 10 MB.");
    }
    const extension = file.name.includes(".")
      ? file.name.split(".").pop()?.toLowerCase() || ""
      : "";
    if (!ALLOWED_FILE_EXTENSIONS.includes(extension)) {
      throw new Error(
        "File type not allowed. Please upload a PDF, JPG, PNG, WebP, DOC, DOCX or TXT file."
      );
    }
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, "_")}`;
    const { error: err } = await sb.storage.from(bucket).upload(path, file);
    if (err) throw err;
    return path;
  }

  async function submitDemand(e: React.FormEvent) {
    e.preventDefault();
    if (!sb || !user) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const ref = referenceNumber();
      const { error: err } = await sb.from("portal_demands").insert({
        owner_id: user.id,
        reference: ref,
        company_name: profile?.company_name || auth.company || "My Company",
        contact_person: profile?.contact_person || profile?.full_name,
        email: user.email,
        phone: profile?.phone,
        positions: [{
          industry: demand.industry, position: demand.position,
          workers: demand.workers, salary: demand.salary,
        }],
        details: { joining: demand.joining, interview: demand.interview, notes: demand.notes },
        status: "Submitted",
      });
      if (err) throw err;
      setNotice(`Demand submitted. Your reference number is ${ref}.`);
      setDemand({ ...demand, position: "", notes: "" });
      loadData(sb, user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit demand.");
    } finally { setBusy(false); }
  }

  async function attachDocument(demandId: string, file: File) {
    if (!sb || !user) return;
    setBusy(true); setError("");
    try {
      const path = await uploadFile("employer-documents", file);
      // Re-fetch current paths so a stale local copy cannot overwrite
      // documents attached since this page loaded.
      const { data: row, error: fetchErr } = await sb.from("portal_demands")
        .select("document_paths").eq("id", demandId).eq("owner_id", user.id)
        .maybeSingle();
      if (fetchErr || !row) {
        throw new Error(
          "The file was uploaded but could not be attached to your demand. Please contact PRG or try again."
        );
      }
      const currentPaths = Array.isArray(row.document_paths) ? row.document_paths : [];
      const { error: err } = await sb.from("portal_demands")
        .update({ document_paths: [...currentPaths, path] })
        .eq("id", demandId).eq("owner_id", user.id);
      if (err) {
        throw new Error(
          "The file was uploaded but could not be attached to your demand. Please contact PRG or try again."
        );
      }
      setNotice("Document uploaded securely.");
      loadData(sb, user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally { setBusy(false); }
  }

  async function saveCandidate(e: React.FormEvent) {
    e.preventDefault();
    if (!sb || !user) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: err } = await sb.from("candidate_profiles").upsert({
        owner_id: user.id,
        full_name: cand.full_name, phone: cand.phone, email: user.email,
        city: cand.city, trade: cand.trade,
        experience_years: cand.experience ? Number(cand.experience) : null,
        education: cand.education, skills: cand.skills, languages: cand.languages,
        preferred_country: cand.country, passport_status: cand.passport,
        updated_at: new Date().toISOString(),
      });
      if (err) throw err;
      setNotice("Profile saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally { setBusy(false); }
  }

  async function uploadCv(file: File) {
    if (!sb || !user) return;
    setBusy(true); setError(""); setCvExtract(null); setCvExtractError("");
    try {
      const path = await uploadFile("candidate-cvs", file);
      const { error: err } = await sb.from("candidate_profiles")
        .upsert({ owner_id: user.id, email: user.email, cv_path: path });
      if (err) throw err;
      setNotice("CV uploaded securely.");
      // Best-effort free client-side extraction (PDF/DOCX/TXT). Failure
      // never blocks the upload; candidate fills the form manually.
      try {
        setCvExtract(await extractCv(file));
      } catch (extractErr) {
        setCvExtractError(
          extractErr instanceof Error
            ? extractErr.message
            : "Could not read this CV automatically. Please fill your profile manually.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "CV upload failed.");
    } finally { setBusy(false); }
  }

  function applyCvExtract() {
    if (!cvExtract) return;
    setCand((prev) => ({
      ...prev,
      full_name: cvExtract.full_name || prev.full_name,
      phone: cvExtract.phone || prev.phone,
      city: cvExtract.city || prev.city,
      trade: cvExtract.trade || prev.trade,
      experience: cvExtract.experience || prev.experience,
      education: cvExtract.education || prev.education,
      skills: cvExtract.skills || prev.skills,
      languages: cvExtract.languages || prev.languages,
    }));
    setNotice("CV details filled in the form. Please check, edit if needed, then press Save Profile.");
  }

  async function submitApplication(e: React.FormEvent) {
    e.preventDefault();
    if (!sb || !user) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: err } = await sb.from("candidate_applications").insert({
        owner_id: user.id, job_title: apply.job_title, industry: apply.industry,
        preferred_country: apply.country, message: apply.message, status: "Submitted",
      });
      if (err) throw err;
      setNotice("Application submitted. PRG will review it against live demands.");
      setApply({ ...apply, job_title: "", message: "" });
      loadData(sb, user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit application.");
    } finally { setBusy(false); }
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!sb || !user) return;
    const body = messageBody.trim();
    if (!body) {
      setError("Please write a message before sending.");
      return;
    }
    if (body.length > 4000) {
      setError("Message is too long. Maximum length is 4000 characters.");
      return;
    }
    setSendingMessage(true); setError(""); setNotice("");
    try {
      const { error: err } = await sb.from("portal_messages").insert({
        owner_id: user.id, sender_role: kind, body,
      });
      if (err) throw err;
      setMessageBody("");
      setNotice("Message sent to PRG.");
      await loadData(sb, user);
    } catch (err) {
      console.error("Portal message send failed", err);
      setError("Could not send your message. Please try again.");
    } finally { setSendingMessage(false); }
  }

  const roleMismatch = profileLoaded && !!profile && profile.role !== kind;
  const correctPortal =
    profile?.role === "employer" || profile?.role === "candidate"
      ? profile.role
      : null;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10">
      <AutoTranslate lang={lang} />
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-brand-900 px-4 py-2 text-white">
        <span className="text-xs font-extrabold uppercase tracking-[0.18em]">Prime Recruitment Group</span>
        <LanguageSelector lang={lang} detected={null} onChange={changeLang} />
      </div>
      <div className="rounded-3xl bg-brand-950 p-6 text-white shadow-xl sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-goldlight">
          Prime Recruitment Group
        </p>
        <h2 className="mt-2 text-3xl font-black">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          {kind === "employer"
            ? "Submit manpower demands, upload company documents and track recruitment progress securely."
            : "Create your profile, upload your CV and track your application status securely."}
        </p>
      </div>

      {notice && <p role="status" className="mt-4 rounded-xl bg-gold/10 p-3 text-sm font-semibold text-golddark">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}

      {!user ? (
        <form onSubmit={submitAuth} className="mt-6 grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
          {mode === "up" && (
            <>
              <Field label={kind === "employer" ? "Contact Person" : "Full Name"}>
                <input required className={inputCls} value={auth.name}
                  onChange={(e) => setAuth({ ...auth, name: e.target.value })} />
              </Field>
              {kind === "employer" && (
                <Field label="Company Name">
                  <input required className={inputCls} value={auth.company}
                    onChange={(e) => setAuth({ ...auth, company: e.target.value })} />
                </Field>
              )}
              <Field label="Phone / WhatsApp">
                <input required type="tel" className={inputCls} value={auth.phone}
                  onChange={(e) => setAuth({ ...auth, phone: e.target.value })} />
              </Field>
            </>
          )}
          <Field label="Email">
            <input required type="email" className={inputCls} value={auth.email}
              onChange={(e) => setAuth({ ...auth, email: e.target.value })} />
          </Field>
          {mode !== "forgot" && (
            <Field label="Password">
              <input required type="password" minLength={8} className={inputCls} value={auth.password}
                onChange={(e) => setAuth({ ...auth, password: e.target.value })} />
            </Field>
          )}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button className={btnGold} disabled={busy} aria-busy={busy}>
              {busy ? "Please wait…" : mode === "in" ? "Sign In" : mode === "up" ? "Create Account" : "Send Reset Email"}
            </button>
            {mode !== "up" && (
              <button type="button" className={btnGhost} onClick={() => switchMode("up")}>Register</button>
            )}
            {mode !== "in" && (
              <button type="button" className={btnGhost} onClick={() => switchMode("in")}>Sign In</button>
            )}
            {mode !== "forgot" && (
              <button type="button" className="text-sm font-bold text-golddark underline"
                onClick={() => switchMode("forgot")}>Forgot password?</button>
            )}
          </div>
        </form>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-700">
              Signed in as {profile?.company_name || profile?.full_name || user.email}
              {profile?.role ? ` · ${profile.role}` : ""}
            </p>
            <button className={btnGhost} onClick={() => sb?.auth.signOut()}>Sign Out</button>
          </div>

          {!profileLoaded ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-600">Loading your account…</p>
            </div>
          ) : roleMismatch ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-black text-brand-950">Wrong portal for this account</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {correctPortal === "candidate"
                  ? "This account is registered as a candidate, so it cannot be used in the Employer Portal. Please use the Candidate Portal."
                  : correctPortal === "employer"
                    ? "This account is registered as an employer, so it cannot be used in the Candidate Portal. Please use the Employer Portal."
                    : "This is a PRG staff account. Staff accounts cannot use the employer or candidate portals. Please sign out and use the staff login instead."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {correctPortal && (
                  <a href={`${BASE_PATH}/${correctPortal}-portal`} className={btnGold}>
                    {correctPortal === "employer" ? "Employer Portal" : "Candidate Portal"}
                  </a>
                )}
                <button className={btnGhost} onClick={() => sb?.auth.signOut()}>Sign Out</button>
              </div>
            </div>
          ) : (
          <>
          {kind === "employer" ? (
            <>
              <form onSubmit={submitDemand} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
                <h3 className="text-lg font-black text-brand-950 sm:col-span-2">Submit New Demand</h3>
                <Field label="Industry">
                  <select className={inputCls} value={demand.industry}
                    onChange={(e) => setDemand({ ...demand, industry: e.target.value })}>
                    {["Construction", "Manufacturing", "Hospitality", "Engineering",
                      "Technical Workforce", "General Labour", "Industrial Projects"].map((i) => (
                      <option key={i}>{i}</option>))}
                  </select>
                </Field>
                <Field label="Job Position">
                  <input required className={inputCls} value={demand.position}
                    onChange={(e) => setDemand({ ...demand, position: e.target.value })} />
                </Field>
                <Field label="Workers Required">
                  <input required type="number" min={1} className={inputCls} value={demand.workers}
                    onChange={(e) => setDemand({ ...demand, workers: e.target.value })} />
                </Field>
                <Field label="Monthly Salary Offered">
                  <input className={inputCls} value={demand.salary}
                    onChange={(e) => setDemand({ ...demand, salary: e.target.value })} />
                </Field>
                <Field label="Expected Joining Date">
                  <input type="date" className={inputCls} value={demand.joining}
                    onChange={(e) => setDemand({ ...demand, joining: e.target.value })} />
                </Field>
                <Field label="Interview Method">
                  <select className={inputCls} value={demand.interview}
                    onChange={(e) => setDemand({ ...demand, interview: e.target.value })}>
                    <option>Online</option><option>In Person</option><option>Trade Test</option>
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Additional Instructions">
                    <textarea rows={3} className={inputCls} value={demand.notes}
                      onChange={(e) => setDemand({ ...demand, notes: e.target.value })} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <button className={btnGold} disabled={busy}>Submit Demand</button>
                </div>
              </form>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black text-brand-950">My Demands</h3>
                {demands.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No demands yet. Submit your first manpower demand above.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {demands.map((d) => (
                      <li key={d.id} className="rounded-2xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-extrabold text-brand-950">{d.reference}</p>
                          <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-extrabold text-golddark">{d.status}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">
                          {d.positions.map((p) => `${p.workers || ""} × ${p.position || p.industry}`).join(", ")}
                          {" · "}{new Date(d.created_at).toLocaleDateString()}
                          {d.document_paths.length ? ` · ${d.document_paths.length} document(s)` : ""}
                        </p>
                        <label className="mt-3 inline-block cursor-pointer text-sm font-bold text-golddark underline">
                          Upload demand letter / company document
                          <input type="file" className="hidden"
                            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                            onChange={(e) => e.target.files?.[0] && attachDocument(d.id, e.target.files[0])} />
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <>
              <form onSubmit={saveCandidate} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
                <h3 className="text-lg font-black text-brand-950 sm:col-span-2">My Profile</h3>
                <Field label="Full Name"><input required className={inputCls} value={cand.full_name} onChange={(e) => setCand({ ...cand, full_name: e.target.value })} /></Field>
                <Field label="Phone / WhatsApp"><input required type="tel" className={inputCls} value={cand.phone} onChange={(e) => setCand({ ...cand, phone: e.target.value })} /></Field>
                <Field label="City"><input className={inputCls} value={cand.city} onChange={(e) => setCand({ ...cand, city: e.target.value })} /></Field>
                <Field label="Trade / Profession"><input required className={inputCls} value={cand.trade} onChange={(e) => setCand({ ...cand, trade: e.target.value })} /></Field>
                <Field label="Experience (Years)"><input type="number" min={0} max={60} className={inputCls} value={cand.experience} onChange={(e) => setCand({ ...cand, experience: e.target.value })} /></Field>
                <Field label="Education"><input className={inputCls} value={cand.education} onChange={(e) => setCand({ ...cand, education: e.target.value })} /></Field>
                <Field label="Skills"><input className={inputCls} value={cand.skills} onChange={(e) => setCand({ ...cand, skills: e.target.value })} /></Field>
                <Field label="Languages"><input className={inputCls} value={cand.languages} onChange={(e) => setCand({ ...cand, languages: e.target.value })} /></Field>
                <Field label="Preferred Country"><input className={inputCls} value={cand.country} onChange={(e) => setCand({ ...cand, country: e.target.value })} /></Field>
                <Field label="Passport Status">
                  <select className={inputCls} value={cand.passport} onChange={(e) => setCand({ ...cand, passport: e.target.value })}>
                    <option>Valid passport</option><option>Passport in process</option><option>No passport yet</option>
                  </select>
                </Field>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <button className={btnGold} disabled={busy}>Save Profile</button>
                  <label className={`${btnGhost} cursor-pointer`}>
                    Upload CV
                    <input type="file" className="hidden" accept=".pdf,.docx,.txt,.jpg,.jpeg,.png,.webp,.doc"
                      onChange={(e) => e.target.files?.[0] && uploadCv(e.target.files[0])} />
                  </label>
                </div>
              </form>

              {(cvExtract || cvExtractError) && (
                <div className="rounded-3xl border border-gold/50 bg-[#FBF8F1] p-6 shadow-sm">
                  <h3 className="text-lg font-black text-brand-950">Details found in your CV</h3>
                  {cvExtractError && <p className="mt-2 text-sm text-slate-600">{cvExtractError}</p>}
                  {cvExtract && (
                    <>
                      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                        {([
                          ["Full Name", cvExtract.full_name], ["Email", cvExtract.email],
                          ["Phone", cvExtract.phone], ["City", cvExtract.city],
                          ["Trade", cvExtract.trade], ["Experience (Years)", cvExtract.experience],
                          ["Education", cvExtract.education], ["Skills", cvExtract.skills],
                          ["Languages", cvExtract.languages],
                        ] as const).filter(([, v]) => v).map(([label, v]) => (
                          <div key={label}><dt className="font-bold text-slate-500">{label}</dt><dd className="text-slate-800">{v}</dd></div>
                        ))}
                      </dl>
                      {cvExtract.textPreview && (
                        <p className="mt-3 max-h-28 overflow-y-auto whitespace-pre-wrap rounded-xl bg-white p-3 text-xs leading-5 text-slate-500">{cvExtract.textPreview}</p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button type="button" className={btnGold} onClick={applyCvExtract}>Fill My Profile From CV</button>
                        <button type="button" className={btnGhost} onClick={() => setCvExtract(null)}>Dismiss</button>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">Nothing is saved until you check the form and press Save Profile.</p>
                    </>
                  )}
                </div>
              )}

              <form onSubmit={submitApplication} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
                <h3 className="text-lg font-black text-brand-950 sm:col-span-2">Apply / Express Interest</h3>
                <p className="text-sm text-slate-500 sm:col-span-2">
                  Tell PRG which job you are looking for. Your application is matched
                  against live employer demands; registration does not guarantee selection.
                </p>
                <Field label="Job Title"><input required className={inputCls} value={apply.job_title} onChange={(e) => setApply({ ...apply, job_title: e.target.value })} /></Field>
                <Field label="Industry">
                  <select className={inputCls} value={apply.industry} onChange={(e) => setApply({ ...apply, industry: e.target.value })}>
                    {["Construction", "Manufacturing", "Hospitality", "Engineering",
                      "Technical Workforce", "General Labour", "Industrial Projects"].map((i) => (
                      <option key={i}>{i}</option>))}
                  </select>
                </Field>
                <Field label="Preferred Country"><input className={inputCls} value={apply.country} onChange={(e) => setApply({ ...apply, country: e.target.value })} /></Field>
                <Field label="Message"><input className={inputCls} value={apply.message} onChange={(e) => setApply({ ...apply, message: e.target.value })} /></Field>
                <div className="sm:col-span-2"><button className={btnGold} disabled={busy}>Submit Application</button></div>
              </form>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black text-brand-950">My Applications</h3>
                {applications.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No applications yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {applications.map((a) => (
                      <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-4">
                        <p className="font-bold text-brand-950">
                          {a.job_title}
                          <span className="block text-sm font-normal text-slate-500">
                            {a.industry || ""}{a.preferred_country ? ` · ${a.preferred_country}` : ""}
                            {" · "}{new Date(a.created_at).toLocaleDateString()}
                          </span>
                        </p>
                        <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-extrabold text-golddark">{a.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-black text-brand-950">Messages</h3>
            <p className="mt-2 text-sm text-slate-500">
              Message PRG and see replies from the PRG team here.
            </p>
            {messages.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No messages yet. Send a message to PRG below.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {messages.map((m) => (
                  <li key={m.id} className="rounded-2xl border border-slate-200 p-4">
                    <p className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-extrabold text-brand-950">
                        {m.sender_role === "staff" ? "PRG Team" : "You"}
                      </span>
                      <span className="text-slate-500">
                        {new Date(m.created_at).toLocaleString()}
                      </span>
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                      {m.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={sendMessage} className="mt-4 grid gap-3">
              <Field label="Your Message">
                <textarea
                  required
                  rows={4}
                  maxLength={4000}
                  className={inputCls}
                  placeholder="Write your message to PRG…"
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                />
              </Field>
              <div>
                <button className={btnGold} disabled={sendingMessage} aria-busy={sendingMessage}>
                  {sendingMessage ? "Please wait…" : "Send Message"}
                </button>
              </div>
            </form>
          </div>
          </>
          )}
        </div>
      )}
    </section>
  );
}

export function EmployerPortal() { return <Portal kind="employer" />; }
export function CandidatePortal() { return <Portal kind="candidate" />; }
