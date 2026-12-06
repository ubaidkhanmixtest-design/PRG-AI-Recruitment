"use client";
import { BASE_PATH } from "@/lib/basePath";
import { useCallback, useEffect, useRef, useState } from "react";
import { DB, Rec, seed, uid, today, money, STAGES, COUNTRIES, TRADES, DOC_TYPES } from "@/lib/data";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { emptyDb, loadFromSupabase, syncToSupabase } from "@/lib/supabaseData";
import {
  CandidateInquiry,
  EmployerInquiry,
  InquiryKind,
  InquiryStatus,
  candidateRecordFromInquiry,
  employerRecordsFromInquiry,
  loadInquiries,
  updateInquiryStatus,
} from "@/lib/inquiries";
import {
  PortalApplicationStatus,
  PortalDemandStatus,
  PortalInboxData,
  emptyPortalInbox,
  loadPortalInbox,
  portalFileUrl,
  sendPortalStaffReply,
  updatePortalApplicationStatus,
  updatePortalDemand,
} from "@/lib/portalInbox";
import PublicSite from "@/components/PublicSite";
import InquiryInbox from "@/components/Inboxes";
import PortalInbox from "@/components/PortalInbox";
import {
  StaffNotification,
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications";
import Logo from "@/components/Logo";

const NAV = [
  ["dashboard","🏠 Dashboard"],["demandInbox","📥 Demand Inbox"],["candidateInbox","🧑‍🏭 Candidate Inbox"],["portalInbox","🗂️ Portal Inbox"],["notifications","🔔 Notifications"],
  ["employers","🏢 Employers"],["demands","📋 Demands / Job Orders"],
  ["vacancies","💼 Vacancies"],["candidates","👷 Candidates"],["pipeline","🔀 Pipeline & Applications"],
  ["interviews","🎤 Interviews"],["documents","🗂️ Documents"],["medical","🩺 Medical & Visa"],
  ["agents","🤝 Agents"],["payments","💰 Payments & Accounts"],["messages","💬 Communication"],
  ["reports","📊 Reports"],["ai","🤖 AI Recruitment"],["settings","⚙️ Settings & Roles"],
] as const;
type View = typeof NAV[number][0];

const badge = (s: string) => {
  const c: Record<string,string> = { Active:"bg-[#EFE7D8] text-golddark", Open:"bg-[#EFE7D8] text-golddark", Selected:"bg-[#EFE7D8] text-golddark", Deployed:"bg-golddark text-white", Fit:"bg-[#EFE7D8] text-golddark", Issued:"bg-[#EFE7D8] text-golddark", Received:"bg-[#EFE7D8] text-golddark", Passed:"bg-[#EFE7D8] text-golddark", Signed:"bg-[#EFE7D8] text-golddark",
    Pending:"bg-[#EFE7D8] text-brand-900", Interview:"bg-blue-100 text-blue-700", Medical:"bg-purple-100 text-purple-700", Visa:"bg-indigo-100 text-indigo-700", Rejected:"bg-red-100 text-red-700", Closed:"bg-slate-200 text-slate-600", Failed:"bg-red-100 text-red-700" };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${c[s] || "bg-slate-100 text-slate-700"}`}>{s || "—"}</span>;
};
const Card = ({ title, value, sub, icon }: any) => (
  <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-premium">
    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-golddark via-brand-500 to-gold" />
    <div className="flex items-start justify-between gap-3">
      <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{title}</div>
      {icon && <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FBF8F1] text-lg ring-1 ring-gold/25">{icon}</span>}
    </div>
    <div className="mt-1 text-3xl font-black tracking-tight text-brand-950">{value}</div>
    {sub && <div className="mt-1 text-sm font-medium text-slate-500">{sub}</div>}
  </div>
);
const Bar = ({ label, value, max }: any) => (
  <div className="flex items-center gap-3 text-sm"><div className="w-28 shrink-0 text-slate-600">{label}</div>
    <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-3 rounded-full bg-gradient-to-r from-golddark to-brand-500 transition-all" style={{ width: `${max ? Math.max(4, (value/max)*100) : 0}%` }} /></div>
    <div className="w-8 text-right font-semibold">{value}</div></div>
);

interface Field { key:string; label:string; type?:string; options?:string[]; from?:keyof DB; labelKey?:string; required?:boolean }

export default function App() {
  const sb = getSupabase();
  const [db, setDb] = useState<DB>(supabaseConfigured ? emptyDb : seed);
  const [view, setView] = useState<View>("dashboard");
  const [menu, setMenu] = useState(false);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [authReady, setAuthReady] = useState(!supabaseConfigured);
  const [isStaff, setIsStaff] = useState<boolean | null>(null);
  const [staffRole, setStaffRole] = useState<"admin" | "staff" | null>(null);
  const [notifications, setNotifications] = useState<StaffNotification[]>([]);
  const [notificationError, setNotificationError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [employerInquiries, setEmployerInquiries] = useState<EmployerInquiry[]>([]);
  const [candidateInquiries, setCandidateInquiries] = useState<CandidateInquiry[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState("");
  const [portalData, setPortalData] = useState<PortalInboxData>(emptyPortalInbox);
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState("");
  const [showPublic, setShowPublic] = useState(false);
  const [quickAdd, setQuickAdd] = useState<{ view: View; nonce: number } | null>(null);
  const lastSynced = useRef<DB | null>(null);
  const docIds = useRef<Map<string,string>>(new Map());
  const syncTimer = useRef<any>(null);

  const refreshInquiries = useCallback(async () => {
    if (!sb || !session) return;
    setInboxLoading(true);
    try {
      const result = await loadInquiries(sb);
      setEmployerInquiries(result.employerInquiries);
      setCandidateInquiries(result.candidateInquiries);
      setInboxError(result.errors.join("; "));
      if (result.errors.length) throw new Error(result.errors.join("; "));
    } finally {
      setInboxLoading(false);
    }
  }, [session?.user?.id]);

  const refreshPortal = useCallback(async () => {
    if (!sb || !session) return;
    setPortalLoading(true);
    try {
      const result = await loadPortalInbox(sb);
      setPortalData(result);
      setPortalError(result.errors.join("; "));
      if (result.errors.length) throw new Error(result.errors.join("; "));
    } finally {
      setPortalLoading(false);
    }
  }, [session?.user?.id]);

  // Demo mode (no Supabase env vars): localStorage + sample data, as before.
  useEffect(() => {
    if (supabaseConfigured) return;
    try { const raw = localStorage.getItem("prg-ai-recruitment-v1"); if (raw) setDb({ ...seed, ...JSON.parse(raw) }); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && !supabaseConfigured) localStorage.setItem("prg-ai-recruitment-v1", JSON.stringify(db));
  }, [db, ready]);

  // Supabase mode: track auth session.
  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { setSession(s); setAuthReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Security gate: only admin/staff profiles may open the staff dashboard.
  // Employer/candidate portal accounts are denied here (RLS also blocks data).
  useEffect(() => {
    if (!sb || !session) { setIsStaff(null); return; }
    let cancelled = false;
    sb.from("profiles").select("role").eq("user_id", session.user.id).maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setIsStaff(data?.role === "admin" || data?.role === "staff");
        setStaffRole(data?.role === "admin" || data?.role === "staff" ? data.role : null);
      });
    return () => { cancelled = true; };
  }, [session?.user?.id]);

  // Supabase mode + logged in: load real data and website inboxes once per session.
  useEffect(() => {
    if (!sb || !session || !isStaff) {
      setLoaded(false);
      setEmployerInquiries([]);
      setCandidateInquiries([]);
      setInboxError("");
      setPortalData(emptyPortalInbox);
      setPortalError("");
      return;
    }
    let cancelled = false;
    setInboxLoading(true);
    setPortalLoading(true);
    Promise.all([loadFromSupabase(sb), loadInquiries(sb), loadPortalInbox(sb), loadNotifications(sb)]).then(
      ([{ db: loadedDb, docIds: ids, errors }, inquiries, portal, notif]) => {
        if (cancelled) return;
        docIds.current = ids;
        lastSynced.current = loadedDb;
        setDb(loadedDb);
        setEmployerInquiries(inquiries.employerInquiries);
        setCandidateInquiries(inquiries.candidateInquiries);
        setInboxError(inquiries.errors.join("; "));
        setInboxLoading(false);
        setPortalData(portal);
        setPortalError(portal.errors.join("; "));
        setNotifications(notif.notifications);
        setNotificationError(notif.error);
        setPortalLoading(false);
        setSyncError(errors.length ? "Some tables could not load: " + errors.join("; ") : "");
        setLoaded(true);
      },
    );
    return () => { cancelled = true; };
  }, [session?.user?.id, isStaff]);

  // Supabase mode: diff-sync UI changes back to the tables (debounced).
  useEffect(() => {
    if (!sb || !session || !loaded || !lastSynced.current) return;
    if (JSON.stringify(lastSynced.current) === JSON.stringify(db)) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(async () => {
      const prev = lastSynced.current!;
      const errors = await syncToSupabase(sb, prev, db, docIds.current, session.user?.email || "");
      lastSynced.current = db;
      setSyncError(errors.length ? "Save problem: " + errors.join("; ") : "");
    }, 600);
  }, [db, loaded, session]);

  if (supabaseConfigured && !authReady)
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Loading…</div>;
  if (supabaseConfigured && !session)
    return <PublicSite sb={sb} />;
  if (!supabaseConfigured && showPublic)
    return <PublicSite sb={null} demoMode onOpenDemo={() => setShowPublic(false)} />;
  if (supabaseConfigured && session && isStaff === null)
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Checking access…</div>;
  if (supabaseConfigured && session && isStaff === false)
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-950 px-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-premium">
          <h1 className="text-2xl font-black text-brand-950">Staff Access Only</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">This dashboard is only for authorized PRG staff. Employer and candidate accounts cannot view PRG candidates, employers or internal data.</p>
          <div className="mt-6 grid gap-3">
            <a href={`${BASE_PATH}/employer-portal`} className="rounded-xl bg-brand-950 px-4 py-3 text-sm font-bold text-white">Employer Portal</a>
            <a href={`${BASE_PATH}/candidate-portal`} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-brand-950">Candidate Portal</a>
            <button onClick={() => sb?.auth.signOut()} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-500">Sign out</button>
          </div>
        </div>
      </div>
    );
  if (supabaseConfigured && session && !loaded)
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Loading your data from Supabase…</div>;

  const log = (d: DB, text: string): DB => ({ ...d, activity: [{ id: uid(), text, date: today() }, ...d.activity].slice(0, 50) });
  const nameOf = (coll: keyof DB, id: string, key = "name") => (db[coll] as Rec[]).find(r => r.id === id)?.[key] || (db[coll] as Rec[]).find(r => r.id === id)?.company || (db[coll] as Rec[]).find(r => r.id === id)?.title || "—";

  const save = (coll: keyof DB, rec: Rec, label: string) =>
    setDb(prev => log({ ...prev, [coll]: rec.id && (prev[coll] as Rec[]).some(r => r.id === rec.id)
      ? (prev[coll] as Rec[]).map(r => r.id === rec.id ? rec : r)
      : [{ ...rec, id: uid() }, ...(prev[coll] as Rec[])] }, `${label} saved`));
  const remove = (coll: keyof DB, id: string, label: string) => {
    if (!confirm(`Delete this ${label}?`)) return;
    setDb(prev => log({ ...prev, [coll]: (prev[coll] as Rec[]).filter(r => r.id !== id) }, `${label} deleted`));
  };

  const goAdd = (target: View) => { setView(target); setMenu(false); setQuickAdd({ view: target, nonce: Date.now() }); };

  const newDemandCount = employerInquiries.filter(item => item.status === "New").length;
  const newCandidateCount = candidateInquiries.filter(item => item.status === "New").length;
  const newPortalCount =
    portalData.demands.filter(item => item.status === "Submitted").length +
    portalData.applications.filter(item => item.status === "Submitted").length;
  const unreadNotifications = notifications.filter(n => !n.is_read).length;
  const inboxBadge = (viewKey: View) =>
    viewKey === "demandInbox" ? newDemandCount :
    viewKey === "candidateInbox" ? newCandidateCount :
    viewKey === "portalInbox" ? newPortalCount :
    viewKey === "notifications" ? unreadNotifications : 0;
  const isAdmin = !supabaseConfigured || staffRole === "admin";
  const visibleNav = NAV.filter(([k]) => k !== "settings" || isAdmin);

  const handleInquiryStatus = async (kind: InquiryKind, id: string, status: InquiryStatus) => {
    if (!sb || !session) throw new Error("Staff login is required to update inquiries.");
    const error = await updateInquiryStatus(sb, kind, id, status);
    if (error) throw new Error(`Status could not be saved: ${error}`);
    if (kind === "employer")
      setEmployerInquiries(prev => prev.map(item => item.id === id ? { ...item, status } : item));
    else
      setCandidateInquiries(prev => prev.map(item => item.id === id ? { ...item, status } : item));
  };

  const handlePortalDemandUpdate = async (
    id: string,
    patch: { status?: PortalDemandStatus; staff_notes?: string },
  ) => {
    if (!sb || !session) throw new Error("Staff login is required to update portal demands.");
    const error = await updatePortalDemand(sb, id, patch);
    if (error) throw new Error(`Portal demand could not be saved: ${error}`);
    setPortalData(prev => ({
      ...prev,
      demands: prev.demands.map(item => item.id === id ? { ...item, ...patch } : item),
    }));
  };

  const handlePortalApplicationStatus = async (
    id: string,
    status: PortalApplicationStatus,
  ) => {
    if (!sb || !session) throw new Error("Staff login is required to update applications.");
    const error = await updatePortalApplicationStatus(sb, id, status);
    if (error) throw new Error(`Application status could not be saved: ${error}`);
    setPortalData(prev => ({
      ...prev,
      applications: prev.applications.map(item => item.id === id ? { ...item, status } : item),
    }));
  };

  const handlePortalReply = async (ownerId: string, body: string) => {
    if (!sb || !session) throw new Error("Staff login is required to reply.");
    const error = await sendPortalStaffReply(sb, ownerId, body);
    if (error) throw new Error(`Reply could not be sent: ${error}`);
    await refreshPortal();
  };

  const handlePortalOpenFile = async (
    bucket: "employer-documents" | "candidate-cvs",
    path: string,
  ) => {
    if (!sb || !session) throw new Error("Staff login is required to open portal files.");
    // Open the tab synchronously, inside the click's user gesture: opening
    // after the await below gets popup-blocked. (No "noopener" feature here
    // because it makes window.open return null; opener is cleared instead.)
    const tab = window.open("about:blank", "_blank");
    if (!tab)
      throw new Error(
        "Browser blocked the new tab. Allow pop-ups for this site, then try again.",
      );
    tab.opener = null;
    try {
      const url = await portalFileUrl(sb, bucket, path);
      tab.location.href = url;
    } catch (err) {
      tab.close();
      throw err instanceof Error
        ? err
        : new Error("File could not be opened. Please try again.");
    }
  };

  const handleInquiryConvert = async (
    kind: InquiryKind,
    inquiry: EmployerInquiry | CandidateInquiry,
  ) => {
    if (!sb || !session) throw new Error("Staff login is required to convert inquiries.");
    if (inquiry.status === "Converted") return;

    const alreadyConverted =
      kind === "employer"
        ? [...db.employers, ...db.demands].some(record =>
            JSON.stringify(record).includes(inquiry.id))
        : db.candidates.some(record => JSON.stringify(record).includes(inquiry.id));

    if (!alreadyConverted) {
      if (kind === "employer") {
        const { employer, demand } = employerRecordsFromInquiry(inquiry as EmployerInquiry);
        setDb(prev => log({
          ...prev,
          employers: [employer, ...prev.employers],
          demands: [demand, ...prev.demands],
        }, `Website demand from ${(inquiry as EmployerInquiry).company_name} converted to Employer + Demand`));
      } else {
        const candidate = candidateRecordFromInquiry(inquiry as CandidateInquiry);
        setDb(prev => log({
          ...prev,
          candidates: [candidate, ...prev.candidates],
        }, `Website registration from ${(inquiry as CandidateInquiry).full_name} converted to Candidate`));
      }
    }

    const error = await updateInquiryStatus(sb, kind, inquiry.id, "Converted");
    if (error) {
      throw new Error(
        alreadyConverted
          ? `Converted record already exists, but inquiry status could not be saved: ${error}`
          : `Record created, but inquiry status could not be saved: ${error}. Use Convert again to retry marking it Converted without creating a duplicate.`,
      );
    }
    if (kind === "employer")
      setEmployerInquiries(prev => prev.map(item => item.id === inquiry.id ? { ...item, status: "Converted" } : item));
    else
      setCandidateInquiries(prev => prev.map(item => item.id === inquiry.id ? { ...item, status: "Converted" } : item));
  };

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      {/* Sidebar */}
      <aside className={`${menu ? "block" : "hidden"} w-72 shrink-0 bg-gradient-to-b from-brand-950 via-brand-900 to-brand-950 text-white shadow-premium lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto`}>
        <div className="border-b border-white/10 p-5">
          <div>
            <Logo tone="light" size="compact" />
            <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-goldlight">Staff System</div>
          </div>
          <div className="mt-4 rounded-2xl bg-white/[0.07] p-3 text-xs leading-5 text-slate-300 ring-1 ring-white/10">Demand → screening → interview → medical → visa → deployment</div>
        </div>
        <nav className="p-3 space-y-1">
          {visibleNav.map(([k, label]) => (
            <button key={k} onClick={() => { setView(k); setMenu(false); }}
              className={`flex min-h-[44px] w-full items-center rounded-xl px-3 py-2.5 text-left text-sm font-bold ${view === k ? "bg-white text-brand-950 shadow-md ring-1 ring-gold/60" : "text-slate-200 hover:bg-white/10 hover:text-white"}`}>
              <span className="min-w-0 flex-1">{label}</span>
              {supabaseConfigured && inboxBadge(k) > 0 && (
                <span className="ml-2 inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-goldlight to-golddark px-1.5 py-0.5 text-[11px] font-black text-brand-950" aria-label={`${inboxBadge(k)} new`}>
                  {inboxBadge(k)}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="m-3 rounded-2xl bg-white/[0.07] p-4 text-xs leading-5 text-slate-300 ring-1 ring-white/10">
          {supabaseConfigured
            ? <>Connected to Supabase{session?.user?.email ? <> as <b>{session.user.email}</b></> : null}{staffRole ? <> ({staffRole})</> : null}. Data saves to the live database.</>
            : "Local demo data (browser storage). Connect Supabase for live multi-user data — see README."}
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/92 px-4 py-3 shadow-sm backdrop-blur lg:px-8">
          <button className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold text-brand-950 shadow-sm lg:hidden" onClick={() => setMenu(!menu)} aria-label="Toggle staff menu">☰</button>
          <div>
            <h1 className="text-lg font-black tracking-tight text-brand-950 sm:text-xl">{NAV.find(n => n[0] === view)?.[1].replace(/^\S+\s/, "")}</h1>
            <p className="text-xs text-slate-500">Employer demand → candidate → medical / visa / protector → deployment</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {!supabaseConfigured && (
              <button className="btn-outline hidden sm:inline-flex" onClick={() => setShowPublic(true)}>Company Profile</button>
            )}
            {supabaseConfigured ? (
              <button className="btn-navy"
                onClick={async () => { await sb?.auth.signOut(); setDb(emptyDb); setEmployerInquiries([]); setCandidateInquiries([]); setPortalData(emptyPortalInbox); lastSynced.current = null; }}>Sign out</button>
            ) : (
              <button className="btn-outline" title="Restore sample data"
                onClick={() => { if (confirm("Reset all data to sample data?")) setDb(seed); }}>Reset demo</button>
            )}
          </div>
        </header>
        <div className="p-4 lg:p-8 space-y-6">
          {syncError && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800 shadow-sm">{syncError}</div>}
          {view === "dashboard" && (
            <Dashboard
              db={db}
              go={setView}
              goAdd={goAdd}
              newDemandCount={newDemandCount}
              newCandidateCount={newCandidateCount}
              newPortalCount={newPortalCount}
              portalDemandCount={portalData.demands.length}
              portalApplicationCount={portalData.applications.length}
              inboxLoading={inboxLoading || portalLoading}
              demoMode={!supabaseConfigured}
            />
          )}
          {view === "demandInbox" && (
            <InquiryInbox
              kind="employer"
              inquiries={employerInquiries}
              loading={inboxLoading}
              error={inboxError}
              demoMode={!supabaseConfigured}
              onRefresh={refreshInquiries}
              onStatus={handleInquiryStatus}
              onConvert={handleInquiryConvert}
            />
          )}
          {view === "candidateInbox" && (
            <InquiryInbox
              kind="candidate"
              inquiries={candidateInquiries}
              loading={inboxLoading}
              error={inboxError}
              demoMode={!supabaseConfigured}
              onRefresh={refreshInquiries}
              onStatus={handleInquiryStatus}
              onConvert={handleInquiryConvert}
            />
          )}
          {view === "portalInbox" && (
            <PortalInbox
              data={portalData}
              loading={portalLoading}
              error={portalError}
              demoMode={!supabaseConfigured}
              onRefresh={refreshPortal}
              onDemandUpdate={handlePortalDemandUpdate}
              onApplicationStatus={handlePortalApplicationStatus}
              onReply={handlePortalReply}
              onOpenFile={handlePortalOpenFile}
            />
          )}
          {view === "employers" && <Crud db={db} coll="employers" title="Employer" autoAdd={quickAdd?.view === "employers" ? quickAdd.nonce : 0} save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"company",label:"Company",required:true},{key:"country",label:"Country",type:"select",options:COUNTRIES},{key:"contact",label:"Contact Person"},{key:"email",label:"Email"},{key:"phone",label:"Phone"},{key:"industry",label:"Industry",type:"select",options:["Construction","Manufacturing","Hospitality","Healthcare","Transport","Other"]},{key:"agreement",label:"Agreement",type:"select",options:["Signed","Pending","Expired"]},{key:"status",label:"Status",type:"select",options:["Active","Inactive"]}]}
            cols={["company","country","contact","industry","agreement","status"]} />}
          {view === "demands" && <Crud db={db} coll="demands" title="Demand" autoAdd={quickAdd?.view === "demands" ? quickAdd.nonce : 0} save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"employerId",label:"Employer",type:"select",from:"employers",labelKey:"company",required:true},{key:"title",label:"Demand Title",required:true},{key:"workers",label:"Workers Needed",type:"number"},{key:"trade",label:"Trade / Category",type:"select",options:TRADES},{key:"salary",label:"Salary"},{key:"benefits",label:"Benefits"},{key:"duration",label:"Contract Duration"},{key:"skills",label:"Required Skills"},{key:"status",label:"Status",type:"select",options:["Open","In Progress","Completed","Closed"]}]}
            cols={["title","employerId","workers","trade","salary","status"]} refCols={{employerId:["employers","company"]}} />}
          {view === "vacancies" && <Crud db={db} coll="vacancies" title="Vacancy" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"title",label:"Job Title",required:true},{key:"employerId",label:"Employer",type:"select",from:"employers",labelKey:"company"},{key:"demandId",label:"Demand",type:"select",from:"demands",labelKey:"title"},{key:"country",label:"Country",type:"select",options:COUNTRIES},{key:"trade",label:"Trade",type:"select",options:TRADES},{key:"required",label:"Required Workers",type:"number"},{key:"salary",label:"Salary"},{key:"skills",label:"Required Skills"},{key:"status",label:"Status",type:"select",options:["Open","Closed","Filled"]}]}
            cols={["title","employerId","country","required","salary","status"]} refCols={{employerId:["employers","company"]}} extra={(r:Rec)=>(<span className="text-xs text-slate-500">Selected: {db.applications.filter(a=>a.vacancyId===r.id && ["Selected","Medical","Visa","Protector","Ticketing","Deployed"].includes(a.stage)).length}</span>)} />}
          {view === "candidates" && <Crud db={db} coll="candidates" title="Candidate" autoAdd={quickAdd?.view === "candidates" ? quickAdd.nonce : 0} save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"name",label:"Full Name",required:true},{key:"trade",label:"Trade",type:"select",options:TRADES},{key:"experience",label:"Experience (years)",type:"number"},{key:"education",label:"Education"},{key:"country",label:"Target Country",type:"select",options:COUNTRIES},{key:"city",label:"City"},{key:"phone",label:"Phone"},{key:"passport",label:"Passport No."},{key:"cnic",label:"CNIC"},{key:"skills",label:"Skills (comma separated)"},{key:"agentId",label:"Referred by Agent",type:"select",from:"agents",labelKey:"name"},{key:"status",label:"Status",type:"select",options:["New","Screening","Shortlisted","Interview","Selected","Deployed","Rejected"]}]}
            cols={["name","trade","experience","country","city","status"]} filters={["trade","status","country"]}
            onNew={(r:Rec)=>({medicalStatus:"Pending",visaStatus:"Not Applied",visaExpiry:"",docs:Object.fromEntries(DOC_TYPES.map(d=>[d,"Pending"])),...r})} />}
          {view === "pipeline" && <Pipeline db={db} setDb={setDb} log={log} nameOf={nameOf} remove={remove} />}
          {view === "interviews" && <Crud db={db} coll="interviews" title="Interview" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"candidateId",label:"Candidate",type:"select",from:"candidates",labelKey:"name",required:true},{key:"employerId",label:"Employer",type:"select",from:"employers",labelKey:"company"},{key:"date",label:"Date",type:"date"},{key:"mode",label:"Mode",type:"select",options:["Video Call","In Person","Phone"]},{key:"result",label:"Result",type:"select",options:["Pending","Passed","Failed"]},{key:"feedback",label:"Employer Feedback",type:"textarea"}]}
            cols={["candidateId","employerId","date","mode","result"]} refCols={{candidateId:["candidates","name"],employerId:["employers","company"]}} />}
          {view === "documents" && <Documents db={db} setDb={setDb} />}
          {view === "medical" && <Medical db={db} setDb={setDb} />}
          {view === "agents" && <Crud db={db} coll="agents" title="Agent" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"name",label:"Agent Name",required:true},{key:"area",label:"Area / City"},{key:"phone",label:"Phone"},{key:"commission",label:"Commission %",type:"number"},{key:"status",label:"Status",type:"select",options:["Active","Inactive"]}]}
            cols={["name","area","phone","commission","status"]} extra={(r:Rec)=>(<span className="text-xs text-slate-500">Referred: {db.candidates.filter(c=>c.agentId===r.id).length}</span>)} />}
          {view === "payments" && <Payments db={db} save={save} remove={remove} nameOf={nameOf} />}
          {view === "messages" && <Crud db={db} coll="messages" title="Communication Log" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"partyType",label:"Party Type",type:"select",options:["Candidate","Employer","Agent"]},{key:"party",label:"Name",required:true},{key:"channel",label:"Channel",type:"select",options:["Call","WhatsApp","Email","Meeting"]},{key:"date",label:"Date",type:"date"},{key:"summary",label:"Summary",type:"textarea"}]}
            cols={["date","partyType","party","channel","summary"]} />}
          {view === "reports" && <Reports db={db} nameOf={nameOf} />}
          {view === "ai" && <AI db={db} nameOf={nameOf} />}
          {view === "notifications" && (
            <Notifications
              items={notifications}
              error={notificationError}
              demoMode={!supabaseConfigured}
              onRefresh={async () => {
                if (!sb) return;
                const r = await loadNotifications(sb);
                setNotifications(r.notifications); setNotificationError(r.error);
              }}
              onMarkRead={async (id: string) => {
                if (!sb) return;
                const err = await markNotificationRead(sb, id);
                if (err) { setNotificationError(err); return; }
                setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
              }}
              onMarkAll={async () => {
                if (!sb) return;
                const err = await markAllNotificationsRead(sb);
                if (err) { setNotificationError(err); return; }
                setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
              }}
              go={setView}
            />
          )}
          {view === "settings" && (isAdmin
            ? <Settings supabaseMode={supabaseConfigured} sb={sb} currentUserId={session?.user?.id} />
            : <section className="panel"><h2 className="mb-2 font-bold text-brand-900">Admin Only</h2><p className="text-sm text-slate-500">Settings and role management are restricted to the PRG admin account. Staff accounts cannot change roles or settings.</p></section>)}
        </div>
      </main>
    </div>
  );
}

function Dashboard({ db, go, goAdd, newDemandCount = 0, newCandidateCount = 0, newPortalCount = 0, portalDemandCount = 0, portalApplicationCount = 0, inboxLoading = false, demoMode = false }: any) {
  const outstanding = db.payments.reduce((s:number,p:Rec)=>s+Math.max(0,(+p.amount||0)-(+p.paid||0)),0);
  const stageCounts = STAGES.map(s=>[s, db.applications.filter((a:Rec)=>a.stage===s).length] as const);
  const max = Math.max(1, ...stageCounts.map(x=>x[1]));
  const openDemands = db.demands.filter((d:Rec)=>d.status==="Open").length;
  const deployed = db.applications.filter((a:Rec)=>a.stage==="Deployed").length;
  const pendingInterviews = db.interviews.filter((i:Rec)=>i.result==="Pending");
  return (<>
    <section className="relative overflow-hidden rounded-[2rem] bg-brand-950 p-6 text-white shadow-premium sm:p-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_0%,rgba(176,141,87,.42),transparent_36%),radial-gradient(circle_at_92%_100%,rgba(176,141,87,.32),transparent_34%),linear-gradient(135deg,#07182E,#0B2440_58%,#0B2440)]" />
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldlight">Executive Summary</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">PRG recruitment at a glance</h2>
          <p className="mt-2 leading-7 text-slate-300">{openDemands} open demand{openDemands === 1 ? "" : "s"}, {db.candidates.length} candidate{db.candidates.length === 1 ? "" : "s"} in the system, and {deployed} worker{deployed === 1 ? "" : "s"} deployed. Keep every stage moving from demand to deployment.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={()=>goAdd("employers")} className="btn-gold">+ Add Employer</button>
          <button onClick={()=>goAdd("demands")} className="inline-flex min-h-[44px] items-center rounded-xl border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20">+ Add Demand</button>
          <button onClick={()=>goAdd("candidates")} className="inline-flex min-h-[44px] items-center rounded-xl border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20">+ Add Candidate</button>
          <button onClick={()=>go("pipeline")} className="btn-primary bg-gold hover:bg-gold">View Pipeline →</button>
        </div>
      </div>
    </section>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <button
        type="button"
        onClick={() => go("demandInbox")}
        className="group relative overflow-hidden rounded-3xl border border-gold/40 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-premium"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-golddark">📥 Demand Inbox</p>
            <div className="mt-2 text-3xl font-black tracking-tight text-brand-950">
              {demoMode ? "—" : inboxLoading ? "…" : newDemandCount}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {demoMode
                ? "Website demands appear here after Supabase staff login."
                : newDemandCount
                  ? `New employer demand${newDemandCount === 1 ? "" : "s"} waiting for review.`
                  : "No new employer demands waiting."}
            </p>
          </div>
          <span className="rounded-full bg-[#FBF8F1] px-3 py-1.5 text-xs font-extrabold text-golddark ring-1 ring-gold/30 group-hover:bg-brand-950 group-hover:text-white">
            Open Inbox →
          </span>
        </div>
      </button>
      <button
        type="button"
        onClick={() => go("candidateInbox")}
        className="group relative overflow-hidden rounded-3xl border border-gold/40 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-premium"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-golddark">🧑‍🏭 Candidate Inbox</p>
            <div className="mt-2 text-3xl font-black tracking-tight text-brand-950">
              {demoMode ? "—" : inboxLoading ? "…" : newCandidateCount}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {demoMode
                ? "Website registrations appear here after Supabase staff login."
                : newCandidateCount
                  ? `New candidate registration${newCandidateCount === 1 ? "" : "s"} waiting for review.`
                  : "No new candidate registrations waiting."}
            </p>
          </div>
          <span className="rounded-full bg-[#FBF8F1] px-3 py-1.5 text-xs font-extrabold text-golddark ring-1 ring-gold/30 group-hover:bg-brand-950 group-hover:text-white">
            Open Inbox →
          </span>
        </div>
      </button>
      <button
        type="button"
        onClick={() => go("portalInbox")}
        className="group relative overflow-hidden rounded-3xl border border-gold/40 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-premium md:col-span-2 xl:col-span-1"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-golddark">🗂️ Portal Inbox</p>
            <div className="mt-2 text-3xl font-black tracking-tight text-brand-950">
              {demoMode ? "—" : inboxLoading ? "…" : newPortalCount}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {demoMode
                ? "Portal submissions appear here after Supabase staff login."
                : newPortalCount
                  ? `New portal submission${newPortalCount === 1 ? "" : "s"} waiting (${portalDemandCount} demands, ${portalApplicationCount} applications total).`
                  : `No new portal submissions waiting (${portalDemandCount} demands, ${portalApplicationCount} applications total).`}
            </p>
          </div>
          <span className="rounded-full bg-[#FBF8F1] px-3 py-1.5 text-xs font-extrabold text-golddark ring-1 ring-gold/30 group-hover:bg-brand-950 group-hover:text-white">
            Open Portal →
          </span>
        </div>
      </button>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card icon="🏢" title="Employers" value={db.employers.length} sub={`${openDemands} open demands`} />
      <Card icon="👷" title="Candidates" value={db.candidates.length} sub={`${db.candidates.filter((c:Rec)=>c.status==="Selected").length} selected`} />
      <Card icon="💼" title="Open Vacancies" value={db.vacancies.filter((v:Rec)=>v.status==="Open").length} sub={`${db.vacancies.reduce((s:number,v:Rec)=>s+(+v.required||0),0)} workers required`} />
      <Card icon="💰" title="Outstanding Payments" value={money(outstanding)} sub={`${deployed} workers deployed`} />
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="panel">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div><h2 className="text-lg font-black text-brand-950">Recruitment Pipeline</h2><p className="text-sm text-slate-500">Candidates by current stage</p></div>
          <span className="rounded-full bg-[#FBF8F1] px-3 py-1 text-xs font-extrabold text-golddark ring-1 ring-gold/25">{db.applications.length} applications</span>
        </div>
        <div className="space-y-2.5">{stageCounts.map(([s,n])=><Bar key={s} label={s} value={n} max={max} />)}</div>
        <button onClick={()=>go("pipeline")} className="btn-primary mt-5">Open Pipeline →</button>
      </section>
      <section className="panel">
        <h2 className="text-lg font-black text-brand-950">Recent Activity</h2>
        {db.activity.length ? (
          <ul className="mt-4 space-y-3 text-sm">{db.activity.slice(0,8).map((a:Rec)=>(<li key={a.id} className="flex justify-between gap-3 border-b border-slate-100 pb-2.5"><span className="font-medium text-slate-700">{a.text}</span><span className="shrink-0 text-slate-400">{a.date}</span></li>))}</ul>
        ) : <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No activity yet. Add an employer, demand or candidate to get started.</p>}
        <h3 className="mb-2 mt-6 font-black text-brand-950">Upcoming Interviews</h3>
        {pendingInterviews.length ? (
          <ul className="space-y-2 text-sm">{pendingInterviews.map((i:Rec)=>(<li key={i.id} className="rounded-xl bg-slate-50 p-3 font-medium text-slate-700">🎤 {db.candidates.find((c:Rec)=>c.id===i.candidateId)?.name || "Candidate"} — {i.date || "Date to confirm"} ({i.mode || "Mode to confirm"})</li>))}</ul>
        ) : <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No pending interviews.</p>}
      </section>
    </div>
  </>);
}

function Crud({ db, coll, title, fields, cols, save, remove, nameOf, refCols = {}, filters = [], extra, onNew, autoAdd = 0 }: any) {
  const [q, setQ] = useState(""); const [f, setF] = useState<Record<string,string>>({});
  const [editing, setEditing] = useState<Rec | null>(null);
  const [sortKey, setSortKey] = useState(""); const [sortDir, setSortDir] = useState<1|-1>(1);
  useEffect(() => { if (autoAdd) setEditing(onNew ? onNew({}) : {}); }, [autoAdd]);
  const allRows = db[coll] as Rec[];
  const filtered = allRows.filter(r =>
    (!q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())) &&
    filters.every((k:string)=>!f[k] || r[k]===f[k]));
  const rows = sortKey ? [...filtered].sort((a,b)=>{
    const av=a[sortKey], bv=b[sortKey];
    const cmp = (typeof av==="number" && typeof bv==="number") ? av-bv : String(av??"").localeCompare(String(bv??""), undefined, {numeric:true});
    return cmp*sortDir;
  }) : filtered;
  const hasFilters = Boolean(q || Object.values(f).some(Boolean));
  const toggleSort = (k:string)=>{ if(sortKey===k) setSortDir(d=>(d===1?-1:1) as 1|-1); else { setSortKey(k); setSortDir(1); } };
  const label = (k:string)=> fields.find((x:Field)=>x.key===k)?.label || k;
  const cell = (r:Rec,k:string)=> refCols[k] ? nameOf(refCols[k][0], r[k], refCols[k][1])
    : ["status","result","agreement","stage"].includes(k) ? badge(r[k]) : (r[k] ?? "—");
  return (
    <section className="panel">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input className="max-w-xs" type="search" aria-label={`Search ${title}s`} placeholder={`Search ${title.toLowerCase()}s…`} value={q} onChange={e=>setQ(e.target.value)} />
        {filters.map((k:string)=>(
          <select key={k} aria-label={`Filter by ${label(k)}`} className="max-w-[180px]" value={f[k]||""} onChange={e=>setF({...f,[k]:e.target.value})}>
            <option value="">All {label(k)}</option>
            {[...new Set((db[coll] as Rec[]).map(r=>r[k]).filter(Boolean))].map((v:any)=><option key={v}>{v}</option>)}
          </select>))}
        {hasFilters && <button type="button" className="btn-outline" onClick={()=>{setQ("");setF({});}}>Clear filters</button>}
        <span className="text-sm font-medium text-slate-500" aria-live="polite">{rows.length} of {allRows.length} shown</span>
        <button className="btn-primary ml-auto"
          onClick={()=>setEditing(onNew ? onNew({}) : {})}>+ Add {title}</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b text-left text-xs uppercase tracking-wide text-slate-500">
          {cols.map((k:string)=><th key={k} className="py-2 pr-3" aria-sort={sortKey===k ? (sortDir===1?"ascending":"descending") : undefined}><button type="button" className="font-bold uppercase tracking-wide hover:text-brand-900" onClick={()=>toggleSort(k)} aria-label={`Sort by ${label(k)}`}>{label(k)}{sortKey===k ? (sortDir===1?" ↑":" ↓") : ""}</button></th>)}<th className="py-2">Actions</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
            {cols.map((k:string)=><td key={k} className="py-2.5 pr-3">{cell(r,k)}{k===cols[0] && extra ? <div>{extra(r)}</div> : null}</td>)}
            <td className="py-2.5 whitespace-nowrap">
              <button className="mr-2 font-semibold text-brand-600" onClick={()=>setEditing({...r})}>Edit</button>
              <button className="font-semibold text-red-600" onClick={()=>remove(coll,r.id,title)}>Delete</button>
            </td></tr>))}
          {rows.length===0 && <tr><td colSpan={cols.length+1} className="py-10 text-center font-medium text-slate-500">{allRows.length===0 ? <>No {title.toLowerCase()} records yet. Click “Add {title}” to create the first one.</> : <>No records match your search or filters. <button type="button" className="font-bold text-brand-700 underline" onClick={()=>{setQ("");setF({});}}>Clear filters</button></>}</td></tr>}
        </tbody></table></div>
      {editing && <FormModal db={db} title={title} fields={fields} value={editing} close={()=>setEditing(null)}
        submit={(r:Rec)=>{ save(coll, r, title); setEditing(null); }} coll={coll} />}
    </section>
  );
}

function FormModal({ db, title, fields, value, close, submit, coll }: any) {
  const [v, setV] = useState<Rec>(value);
  const [warned, setWarned] = useState(false);
  useEffect(()=>{ const h=(e:KeyboardEvent)=>{ if(e.key==="Escape") close(); }; window.addEventListener("keydown",h); return ()=>window.removeEventListener("keydown",h); },[close]);
  const norm=(x:any)=>String(x??"").trim().toLowerCase().replace(/[\s-]/g,"");
  const dupKeys=["email","phone","passport","passportNo","cnic","company","name"];
  const duplicate = coll ? (db[coll] as Rec[]).find((r:Rec)=> r.id!==v.id && dupKeys.some(k=> v[k] && r[k] && norm(v[k])===norm(r[k]) && (k!=="name" || norm(v.phone||v.email)===norm(r.phone||r.email) || (!v.phone && !v.email)))) : null;
  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/50 p-4" onClick={close}>
      <form role="dialog" aria-modal="true" aria-label={`${v.id ? "Edit" : "Add"} ${title}`} className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl" onClick={e=>e.stopPropagation()}
        onSubmit={e=>{e.preventDefault(); if(duplicate && !warned){ setWarned(true); return; } submit(v);}}>
        <h2 className="mb-4 text-lg font-bold text-brand-900">{v.id ? "Edit" : "Add"} {title}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f:Field)=>(
            <div key={f.key} className={f.type==="textarea" ? "sm:col-span-2" : ""}>
              <label htmlFor={`field-${f.key}`}>{f.label}{f.required ? " *" : ""}</label>
              {f.type==="select" ? (
                <select id={`field-${f.key}`} required={f.required} value={v[f.key]||""} onChange={e=>setV({...v,[f.key]:e.target.value})}>
                  <option value="">— Select —</option>
                  {(f.from ? (db[f.from] as Rec[]).map(r=>[r.id, r[f.labelKey||"name"]]) : (f.options||[]).map(o=>[o,o]))
                    .map(([val,lab]:any)=><option key={val} value={val}>{lab}</option>)}
                </select>
              ) : f.type==="textarea" ? (
                <textarea id={`field-${f.key}`} rows={3} value={v[f.key]||""} onChange={e=>setV({...v,[f.key]:e.target.value})} />
              ) : (
                <input id={`field-${f.key}`} type={f.type||"text"} required={f.required} value={v[f.key]??""} inputMode={f.type==="number"?"numeric":f.type==="tel"?"tel":f.type==="email"?"email":undefined}
                  onChange={e=>setV({...v,[f.key]: f.type==="number" ? Number(e.target.value) : e.target.value})} />
              )}
            </div>))}
        </div>
        {duplicate && <div role="alert" className="mt-5 rounded-2xl border border-gold/50 bg-[#FBF8F1] p-4 text-sm font-semibold text-brand-950">Possible duplicate: an existing {title.toLowerCase()} record already uses the same email, phone, passport/CNIC or name. Check before saving{warned ? " — press Save again only if this is a separate record." : "."}</div>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn-outline" onClick={close}>Cancel</button>
          <button className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white">{duplicate && warned ? "Save anyway" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}

function Pipeline({ db, setDb, log, nameOf, remove }: any) {
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState<Rec | null>(null);
  const move = (app: Rec, stage: string) => setDb((prev: DB) => log({ ...prev,
    applications: prev.applications.map(a => a.id===app.id ? { ...a, stage, history:[...(a.history||[]),{stage,date:today(),note:`Moved to ${stage}`}]} : a),
    candidates: prev.candidates.map(c => c.id===app.candidateId && ["Selected","Deployed","Rejected"].includes(stage) ? {...c,status:stage} : c),
  }, `${nameOf("candidates",app.candidateId)} moved to ${stage}`));
  return (<>
    <div className="flex items-center gap-3">
      <p className="text-sm text-slate-500">Every candidate journey: Applied → Screening → Interview → Selected → Medical → Visa → Protector → Ticketing → Deployed.</p>
      <button className="ml-auto shrink-0 btn-primary" onClick={()=>setAdding(true)}>+ New Application</button>
    </div>
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STAGES.map(stage => (
        <div key={stage} className="w-64 shrink-0 rounded-2xl bg-slate-200/60 p-3">
          <h3 className="mb-3 flex justify-between font-bold text-brand-900">{stage}<span className="rounded-full bg-white px-2 text-sm">{db.applications.filter((a:Rec)=>a.stage===stage).length}</span></h3>
          <div className="space-y-3">
            {db.applications.filter((a:Rec)=>a.stage===stage).map((a:Rec)=>(
              <div key={a.id} className="rounded-xl bg-white p-3 shadow-sm">
                <button className="text-left font-semibold text-brand-900" onClick={()=>setSel(a)}>{nameOf("candidates",a.candidateId)}</button>
                <div className="text-xs text-slate-500">{nameOf("vacancies",a.vacancyId,"title")} • {db.vacancies.find((v:Rec)=>v.id===a.vacancyId)?.country}</div>
                {a.notes && <div className="mt-1 text-xs text-slate-500">{a.notes}</div>}
                <select className="mt-2 !py-1 text-xs" value={a.stage} onChange={e=>move(a,e.target.value)}>
                  {STAGES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>))}
          </div>
        </div>))}
    </div>
    {adding && <FormModal db={db} title="Application" value={{stage:"Applied",history:[]}} close={()=>setAdding(false)}
      fields={[{key:"candidateId",label:"Candidate",type:"select",from:"candidates",labelKey:"name",required:true},
               {key:"vacancyId",label:"Vacancy",type:"select",from:"vacancies",labelKey:"title",required:true},
               {key:"stage",label:"Stage",type:"select",options:STAGES},{key:"notes",label:"Notes",type:"textarea"}]}
      submit={(r:Rec)=>{ setDb((prev:DB)=>log({...prev,applications:[{...r,id:uid(),history:[{stage:r.stage||"Applied",date:today(),note:"Application created"}]},...prev.applications]},"New application created")); setAdding(false); }} />}
    {sel && (
      <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/50 p-4" onClick={()=>setSel(null)}>
        <div className="w-full max-w-lg rounded-2xl bg-white p-6" onClick={e=>e.stopPropagation()}>
          <h2 className="text-lg font-bold text-brand-900">{nameOf("candidates",sel.candidateId)}</h2>
          <p className="text-sm text-slate-500">{nameOf("vacancies",sel.vacancyId,"title")} — current stage: {badge(sel.stage)}</p>
          <h3 className="mt-4 mb-2 font-bold">Activity History</h3>
          <ul className="space-y-2 text-sm">{(sel.history||[]).map((h:Rec,i:number)=>(<li key={i} className="border-b border-slate-100 pb-1"><b>{h.stage}</b> — {h.note} <span className="text-slate-400">({h.date})</span></li>))}</ul>
          <div className="mt-5 flex justify-between">
            <button className="font-semibold text-red-600" onClick={()=>{remove("applications",sel.id,"Application");setSel(null);}}>Delete application</button>
            <button className="btn-outline" onClick={()=>setSel(null)}>Close</button>
          </div>
        </div>
      </div>)}
  </>);
}

function Documents({ db, setDb }: any) {
  const toggle = (cid:string, doc:string) => setDb((prev:DB)=>({...prev,candidates:prev.candidates.map(c=>{
    if(c.id!==cid) return c; const docs={...(c.docs||{})}; docs[doc]=docs[doc]==="Received"?"Pending":"Received"; return {...c,docs};
  })}));
  return (
    <section className="panel overflow-x-auto">
      <p className="mb-4 text-sm text-slate-500">Document checklist per candidate. Click a status to toggle Received / Pending. (Checklist status saves to Supabase when connected; actual file uploads need a private Storage bucket — later step.)</p>
      <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500">
        <th className="py-2 pr-3">Candidate</th>{DOC_TYPES.map(d=><th key={d} className="py-2 pr-3">{d}</th>)}<th>Complete</th></tr></thead>
      <tbody>{db.candidates.map((c:Rec)=>{ const done=DOC_TYPES.filter(d=>c.docs?.[d]==="Received").length; return (
        <tr key={c.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-medium">{c.name}</td>
          {DOC_TYPES.map(d=><td key={d} className="py-2.5 pr-3"><button onClick={()=>toggle(c.id,d)}>{badge(c.docs?.[d]||"Pending")}</button></td>)}
          <td className="font-semibold">{done}/{DOC_TYPES.length}</td></tr>);})}
      </tbody></table>
    </section>
  );
}

function Medical({ db, setDb }: any) {
  const upd = (cid:string, patch:Rec) => setDb((prev:DB)=>({...prev,candidates:prev.candidates.map(c=>c.id===cid?{...c,...patch}:c)}));
  const rows = db.candidates.filter((c:Rec)=>["Selected","Deployed"].includes(c.status) || c.medicalStatus==="Fit" || c.visaStatus!=="Not Applied");
  return (
    <section className="panel overflow-x-auto">
      <p className="mb-4 text-sm text-slate-500">Selected candidates: medical, visa, protector and ticketing are tracked in the Pipeline stages; medical/visa status and expiry are managed here.</p>
      <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500">
        <th className="py-2 pr-3">Candidate</th><th className="pr-3">Target Country</th><th className="pr-3">Medical</th><th className="pr-3">Visa</th><th>Visa Expiry</th></tr></thead>
      <tbody>{rows.map((c:Rec)=>(
        <tr key={c.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-medium">{c.name}</td><td className="pr-3">{c.country}</td>
          <td className="pr-3"><select className="max-w-[150px] !py-1" value={c.medicalStatus||"Pending"} onChange={e=>upd(c.id,{medicalStatus:e.target.value})}>{["Pending","Fit","Unfit","Re-medical"].map(s=><option key={s}>{s}</option>)}</select></td>
          <td className="pr-3"><select className="max-w-[150px] !py-1" value={c.visaStatus||"Not Applied"} onChange={e=>upd(c.id,{visaStatus:e.target.value})}>{["Not Applied","Applied","Issued","Rejected","Expired"].map(s=><option key={s}>{s}</option>)}</select></td>
          <td><input type="date" className="max-w-[170px] !py-1" value={c.visaExpiry||""} onChange={e=>upd(c.id,{visaExpiry:e.target.value})} /></td></tr>))}
        {rows.length===0 && <tr><td colSpan={5} className="py-10 text-center font-medium text-slate-500">No selected candidates yet.</td></tr>}
      </tbody></table>
    </section>
  );
}

function Payments({ db, save, remove, nameOf }: any) {
  const total = db.payments.reduce((s:number,p:Rec)=>s+(+p.amount||0),0);
  const paid = db.payments.reduce((s:number,p:Rec)=>s+(+p.paid||0),0);
  return (<>
    <div className="grid gap-4 sm:grid-cols-3">
      <Card title="Total Billed" value={money(total)} /><Card title="Received / Paid" value={money(paid)} />
      <Card title="Outstanding" value={money(total-paid)} />
    </div>
    <Crud db={db} coll="payments" title="Payment" save={save} remove={remove} nameOf={nameOf}
      fields={[{key:"partyType",label:"Party Type",type:"select",options:["Candidate","Employer","Expense"]},{key:"party",label:"Name",required:true},
        {key:"type",label:"Type",type:"select",options:["Processing Fee","Service Charges","Medical Expense","Visa Expense","Ticket Expense","Commission","Other"]},
        {key:"amount",label:"Total Amount (PKR)",type:"number"},{key:"paid",label:"Paid (PKR)",type:"number"},
        {key:"receipt",label:"Receipt No."},{key:"date",label:"Date",type:"date"}]}
      cols={["date","partyType","party","type","amount","paid","receipt"]}
      extra={(r:Rec)=>(<span className="text-xs font-semibold text-slate-600">Balance: {money((+r.amount||0)-(+r.paid||0))}</span>)} />
  </>);
}

function groupCount(rows: Rec[], key: string) {
  const m = new Map<string,number>(); rows.forEach(r=>m.set(r[key]||"—",(m.get(r[key]||"—")||0)+1));
  return [...m.entries()].sort((a,b)=>b[1]-a[1]);
}
function downloadCsv(name: string, rows: Rec[]) {
  if (!rows.length) return;
  const keys = [...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>rows.some(r=>typeof r[k]!=="object"));
  const cell = (x:any)=>{ let t=String(x??""); if(/^[=+\-@\t\r]/.test(t)) t="'"+t; return `"${t.replace(/"/g,'""')}"`; };
  const csv = "\uFEFF" + [keys.map(cell).join(","), ...rows.map(r=>keys.map(k=>cell(typeof r[k]==="object" ? "" : r[k])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
function ReportBox({ title, rows }: any) {
  const max = Math.max(1,...rows.map((r:any)=>r[1]));
  return (<section className="panel">
    <h2 className="mb-4 font-bold text-brand-900">{title}</h2>
    <div className="space-y-2">{rows.map(([k,v]:any)=><Bar key={k} label={k} value={v} max={max} />)}
    {rows.length===0 && <p className="text-sm text-slate-400">No data yet.</p>}</div></section>);
}
function Reports({ db, nameOf }: any) {
  const byEmployer = groupCount(db.applications.map((a:Rec)=>({e:nameOf("employers",db.vacancies.find((v:Rec)=>v.id===a.vacancyId)?.employerId,"company")})),"e");
  return (<>
    <div className="flex flex-wrap gap-3">
      <button className="btn-primary" disabled={!db.candidates.length} title={db.candidates.length?"":"No candidates to export yet"} onClick={()=>downloadCsv("candidates.csv",db.candidates)}>⬇ Export Candidates CSV</button>
      <button className="btn-primary" onClick={()=>downloadCsv("applications.csv",db.applications.map((a:Rec)=>({candidate:nameOf("candidates",a.candidateId),vacancy:nameOf("vacancies",a.vacancyId,"title"),stage:a.stage,notes:a.notes})))}>⬇ Export Applications CSV</button>
      <button className="btn-primary" disabled={!db.payments.length} title={db.payments.length?"":"No payments to export yet"} onClick={()=>downloadCsv("payments.csv",db.payments)}>⬇ Export Payments CSV</button>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <ReportBox title="Candidates by Target Country" rows={groupCount(db.candidates,"country")} />
      <ReportBox title="Applications by Stage" rows={groupCount(db.applications,"stage")} />
      <ReportBox title="Candidates by Trade" rows={groupCount(db.candidates,"trade")} />
      <ReportBox title="Applications by Employer" rows={byEmployer} />
      <ReportBox title="Vacancies by Country" rows={groupCount(db.vacancies,"country")} />
      <section className="panel">
        <h2 className="mb-4 font-bold text-brand-900">Payments Summary</h2>
        <ul className="space-y-2 text-sm">
          <li>Total billed: <b>{money(db.payments.reduce((s:number,p:Rec)=>s+(+p.amount||0),0))}</b></li>
          <li>Received / paid: <b>{money(db.payments.reduce((s:number,p:Rec)=>s+(+p.paid||0),0))}</b></li>
          <li>Outstanding: <b>{money(db.payments.reduce((s:number,p:Rec)=>s+Math.max(0,(+p.amount||0)-(+p.paid||0)),0))}</b></li>
          <li>Workers deployed: <b>{db.applications.filter((a:Rec)=>a.stage==="Deployed").length}</b></li>
        </ul>
      </section>
    </div>
  </>);
}

function matchScore(c: Rec, v: Rec) {
  let score = 0; const why: string[] = [];
  if (c.trade === v.trade) { score += 40; why.push("Trade match"); }
  const vs = String(v.skills||"").toLowerCase().split(",").map(s=>s.trim()).filter(Boolean);
  const cs = String(c.skills||"").toLowerCase();
  const hits = vs.filter(s=>cs.includes(s));
  if (vs.length) { score += Math.round((hits.length/vs.length)*35); if (hits.length) why.push(`Skills: ${hits.join(", ")}`); }
  score += Math.min(15, (+c.experience||0) * 2); if (+c.experience>=3) why.push(`${c.experience} yrs experience`);
  if (c.country === v.country) { score += 10; why.push("Target country match"); }
  return { score: Math.min(100, score), why };
}
function AI({ db, nameOf }: any) {
  const [vacId, setVacId] = useState(db.vacancies[0]?.id || "");
  const [q, setQ] = useState("");
  const vac = db.vacancies.find((v:Rec)=>v.id===vacId);
  const ranked = vac ? db.candidates.map((c:Rec)=>({c,...matchScore(c,vac)})).sort((a:any,b:any)=>b.score-a.score) : [];
  const dupes: string[] = [];
  db.candidates.forEach((c:Rec,i:number)=>db.candidates.slice(i+1).forEach((d:Rec)=>{
    if ((c.passport && c.passport===d.passport) || (c.cnic && c.cnic===d.cnic) ||
        (c.name.toLowerCase()===d.name.toLowerCase() && c.phone===d.phone))
      dupes.push(`${c.name} ↔ ${d.name} (same passport/CNIC or name+phone)`);
  }));
  const smart = q ? db.candidates.filter((c:Rec)=>JSON.stringify(c).toLowerCase().includes(q.toLowerCase())) : [];
  return (<>
    <section className="rounded-2xl border border-brand-100 bg-brand-50 p-5 text-sm text-brand-900">
      <b>Smart matching (works now, no AI API key needed).</b> Scores are rule-based: trade, skills overlap, experience and target country.
      True AI features — CV parsing and natural-language search with an AI model — are Phase 5, after the core system and Supabase are connected.
    </section>
    <section className="panel">
      <h2 className="mb-3 font-bold text-brand-900">🎯 Best Candidates for a Vacancy</h2>
      <select className="max-w-md" value={vacId} onChange={e=>setVacId(e.target.value)}>
        {db.vacancies.map((v:Rec)=><option key={v.id} value={v.id}>{v.title} — {v.country} ({nameOf("employers",v.employerId,"company")})</option>)}
      </select>
      <div className="mt-4 space-y-3">{ranked.map(({c,score,why}:any)=>(
        <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full font-bold text-white ${score>=70?"bg-gold":score>=45?"bg-brand-700":"bg-slate-400"}`}>{score}%</div>
          <div className="min-w-[200px]"><div className="font-semibold">{c.name}</div>
            <div className="text-xs text-slate-500">{c.trade} • {c.experience} yrs • {c.city} → {c.country}</div></div>
          <div className="text-xs text-slate-500">{why.join(" • ") || "Low match"}</div>
        </div>))}</div>
    </section>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="panel">
        <h2 className="mb-3 font-bold text-brand-900">🔍 Smart Search</h2>
        <input placeholder="Try: welder, Saudi, Lahore, CNC…" value={q} onChange={e=>setQ(e.target.value)} />
        <ul className="mt-3 space-y-2 text-sm">{smart.map((c:Rec)=>(<li key={c.id}><b>{c.name}</b> — {c.trade}, {c.experience} yrs, {c.city} → {c.country} {badge(c.status)}</li>))}
        {q && smart.length===0 && <li className="text-slate-400">No candidates match “{q}”.</li>}</ul>
      </section>
      <section className="panel">
        <h2 className="mb-3 font-bold text-brand-900">Duplicate Detection</h2>
        {dupes.length ? <ul className="space-y-2 text-sm text-red-700">{dupes.map((d,i)=><li key={i}>{d}</li>)}</ul>
          : <p className="text-sm text-golddark">No duplicate candidates found (checked passport, CNIC, name + phone).</p>}
      </section>
    </div>
  </>);
}

function Notifications({ items, error, demoMode, onRefresh, onMarkRead, onMarkAll, go }: any) {
  return (
    <section className="panel">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-brand-900">🔔 Staff Notifications</h2>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={onRefresh} disabled={demoMode}>Refresh</button>
          <button className="btn-navy" onClick={onMarkAll} disabled={demoMode || !items.some((n: any) => !n.is_read)}>Mark all read</button>
        </div>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        New employer demands and candidate applications appear here automatically.
        Email alerts are not live yet (email provider setup pending — see
        docs/email-notifications.md), so check this list for new submissions.
      </p>
      {demoMode && <p className="text-sm text-slate-500">Demo mode: notifications need the live Supabase database.</p>}
      {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      {!demoMode && items.length === 0 && !error && (
        <p className="text-sm text-slate-500">No notifications yet.</p>
      )}
      <ul className="space-y-3">
        {items.map((n: any) => (
          <li key={n.id} className={`rounded-2xl border p-4 ${n.is_read ? "border-slate-200" : "border-gold/60 bg-[#FBF8F1]"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-brand-950">{n.is_read ? "" : "● "}{n.title}</p>
              <span className="text-xs text-slate-500">{new Date(n.created_at).toLocaleString()}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{n.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn-outline" onClick={() => go("portalInbox")}>Open Portal Inbox</button>
              {!n.is_read && <button className="btn-navy" onClick={() => onMarkRead(n.id)}>Mark read</button>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Settings({ supabaseMode, sb, currentUserId }: any) {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [profileError, setProfileError] = useState("");
  const [savingId, setSavingId] = useState("");
  const loadProfiles = useCallback(async () => {
    if (!sb) return;
    const { data, error } = await sb.from("profiles")
      .select("user_id,role,full_name,company_name,email")
      .order("created_at", { ascending: true }).limit(200);
    if (error) setProfileError(error.message);
    else { setProfiles(data || []); setProfileError(""); }
  }, [sb]);
  useEffect(() => { loadProfiles(); }, [loadProfiles]);

  async function changeRole(userId: string, role: string) {
    if (!sb) return;
    if (!confirm(`Change this account role to ${role}?`)) { loadProfiles(); return; }
    setSavingId(userId); setProfileError("");
    const { data, error } = await sb.from("profiles")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("user_id", userId).select("user_id").maybeSingle();
    setSavingId("");
    if (error || !data) {
      setProfileError(error?.message || "Role was not changed (admin permission may have been denied).");
      loadProfiles();
      return;
    }
    setProfiles(prev => prev.map(pr => pr.user_id === userId ? { ...pr, role } : pr));
  }

  const roles: [string, Record<string,string>][] = [
    ["Admin", {Employers:"Full",Candidates:"Full",Pipeline:"Full",Payments:"Full",Reports:"Full",Users:"Full"}],
    ["Staff", {Employers:"View/Edit",Candidates:"Full",Pipeline:"Full",Payments:"View",Reports:"View",Users:"—"}],
  ];
  const mods = ["Employers","Candidates","Pipeline","Payments","Reports","Users"];
  return (<>
    <section className="panel overflow-x-auto">
      <h2 className="mb-2 font-bold text-brand-900">Users &amp; Permissions</h2>
      <p className="mb-4 text-sm text-slate-500">{supabaseMode
        ? "Only the admin can open Settings and change roles (enforced in the UI and by Row Level Security). Staff cannot promote themselves or change settings."
        : "Demo mode: role design only. Real enforcement needs Supabase Auth + Row Level Security."}</p>
      <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500"><th className="py-2 pr-3">Role</th>{mods.map(m=><th key={m} className="pr-3">{m}</th>)}</tr></thead>
      <tbody>{roles.map(([r,p])=>(<tr key={r} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold">{r}</td>{mods.map(m=><td key={m} className="pr-3">{p[m]}</td>)}</tr>))}</tbody></table>
    </section>
    {supabaseMode && (
      <section className="panel overflow-x-auto">
        <h2 className="mb-2 font-bold text-brand-900">Account Roles (Admin Only)</h2>
        {profileError && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{profileError}</p>}
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left text-xs uppercase text-slate-500">
            <th className="py-2 pr-3">Account</th><th className="pr-3">Email</th><th className="pr-3">Role</th>
          </tr></thead>
          <tbody>
            {profiles.map(pr => (
              <tr key={pr.user_id} className="border-b border-slate-100">
                <td className="py-2.5 pr-3 font-semibold">{pr.company_name || pr.full_name || "—"}{pr.user_id === currentUserId ? " (you)" : ""}</td>
                <td className="pr-3">{pr.email || "—"}</td>
                <td className="pr-3">
                  <select
                    aria-label={`Role for ${pr.email || pr.user_id}`}
                    value={pr.role}
                    disabled={savingId === pr.user_id || pr.user_id === currentUserId}
                    title={pr.user_id === currentUserId ? "You cannot change your own role" : undefined}
                    onChange={e => changeRole(pr.user_id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-semibold"
                  >
                    <option value="admin">admin</option>
                    <option value="staff">staff</option>
                    <option value="employer">employer</option>
                    <option value="candidate">candidate</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {profiles.length === 0 && !profileError && <p className="mt-3 text-sm text-slate-500">Loading accounts…</p>}
      </section>
    )}
    <section className="panel">
      <h2 className="mb-3 font-bold text-brand-900">🔐 Security Checklist</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-sm">
        <li>Staff data is Row Level Security protected (admin/staff profiles only).</li>
        <li>Only the admin can change roles; staff cannot open Settings.</li>
        <li>Never share passwords or secret keys in chat.</li>
        <li>Candidate documents live in private storage buckets with signed URLs.</li>
        <li>Keep the complete backup updated and test restore once.</li>
      </ul>
    </section>
  </>);
}
