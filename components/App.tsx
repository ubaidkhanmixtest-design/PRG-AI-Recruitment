"use client";
import { useEffect, useRef, useState } from "react";
import { DB, Rec, seed, uid, today, money, STAGES, COUNTRIES, TRADES, DOC_TYPES } from "@/lib/data";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { emptyDb, loadFromSupabase, syncToSupabase } from "@/lib/supabaseData";

const NAV = [
  ["dashboard","🏠 Dashboard"],["employers","🏢 Employers"],["demands","📋 Demands / Job Orders"],
  ["vacancies","💼 Vacancies"],["candidates","👷 Candidates"],["pipeline","🔀 Pipeline & Applications"],
  ["interviews","🎤 Interviews"],["documents","🗂️ Documents"],["medical","🩺 Medical & Visa"],
  ["agents","🤝 Agents"],["payments","💰 Payments & Accounts"],["messages","💬 Communication"],
  ["reports","📊 Reports"],["ai","🤖 AI Recruitment"],["settings","⚙️ Settings & Roles"],
] as const;
type View = typeof NAV[number][0];

const badge = (s: string) => {
  const c: Record<string,string> = { Active:"bg-emerald-100 text-emerald-700", Open:"bg-emerald-100 text-emerald-700", Selected:"bg-emerald-100 text-emerald-700", Deployed:"bg-emerald-600 text-white", Fit:"bg-emerald-100 text-emerald-700", Issued:"bg-emerald-100 text-emerald-700", Received:"bg-emerald-100 text-emerald-700", Passed:"bg-emerald-100 text-emerald-700", Signed:"bg-emerald-100 text-emerald-700",
    Pending:"bg-amber-100 text-amber-700", Interview:"bg-blue-100 text-blue-700", Medical:"bg-purple-100 text-purple-700", Visa:"bg-indigo-100 text-indigo-700", Rejected:"bg-red-100 text-red-700", Closed:"bg-slate-200 text-slate-600", Failed:"bg-red-100 text-red-700" };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${c[s] || "bg-slate-100 text-slate-700"}`}>{s || "—"}</span>;
};
const Card = ({ title, value, sub }: any) => (
  <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</div>
    <div className="mt-1 text-3xl font-bold text-brand-900">{value}</div>
    {sub && <div className="mt-1 text-sm text-slate-500">{sub}</div>}
  </div>
);
const Bar = ({ label, value, max }: any) => (
  <div className="flex items-center gap-3 text-sm"><div className="w-28 shrink-0 text-slate-600">{label}</div>
    <div className="h-3 flex-1 rounded bg-slate-100"><div className="h-3 rounded bg-brand-500" style={{ width: `${max ? Math.max(4, (value/max)*100) : 0}%` }} /></div>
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
  const [loaded, setLoaded] = useState(false);
  const [syncError, setSyncError] = useState("");
  const lastSynced = useRef<DB | null>(null);
  const docIds = useRef<Map<string,string>>(new Map());
  const syncTimer = useRef<any>(null);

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

  // Supabase mode + logged in: load real data once per session.
  useEffect(() => {
    if (!sb || !session) { setLoaded(false); return; }
    let cancelled = false;
    loadFromSupabase(sb).then(({ db: loadedDb, docIds: ids, errors }) => {
      if (cancelled) return;
      docIds.current = ids;
      lastSynced.current = loadedDb;
      setDb(loadedDb);
      setSyncError(errors.length ? "Some tables could not load: " + errors.join("; ") : "");
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, [session?.user?.id]);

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
    return <Login sb={sb} />;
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

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar */}
      <aside className={`${menu ? "block" : "hidden"} lg:block w-72 shrink-0 bg-brand-900 text-white lg:min-h-screen`}>
        <div className="p-5 border-b border-white/10">
          <div className="text-2xl font-extrabold">PRG <span className="text-gold">AI</span></div>
          <div className="text-sm text-blue-200">PRIME RECRUITMENT GROUP</div>
          <div className="text-xs text-blue-300">Overseas Recruitment Management System</div>
        </div>
        <nav className="p-3 space-y-1">
          {NAV.map(([k, label]) => (
            <button key={k} onClick={() => { setView(k); setMenu(false); }}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium ${view === k ? "bg-brand-500 text-white" : "text-blue-100 hover:bg-white/10"}`}>{label}</button>
          ))}
        </nav>
        <div className="p-4 text-xs text-blue-300">
          {supabaseConfigured
            ? <>Connected to Supabase{session?.user?.email ? <> as <b>{session.user.email}</b></> : null}. Data saves to the live database.</>
            : "Local demo data (browser storage). Connect Supabase for live multi-user data — see README."}
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 bg-white/90 backdrop-blur border-b border-slate-200 px-4 py-3 lg:px-8">
          <button className="lg:hidden rounded-lg border px-3 py-1.5" onClick={() => setMenu(!menu)}>☰</button>
          <div>
            <h1 className="text-lg font-bold text-brand-900">{NAV.find(n => n[0] === view)?.[1].replace(/^\S+\s/, "")}</h1>
            <p className="text-xs text-slate-500">Employer demand → candidate → medical / visa / protector → deployment</p>
          </div>
          {supabaseConfigured ? (
            <button className="ml-auto rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              onClick={async () => { await sb?.auth.signOut(); setDb(emptyDb); lastSynced.current = null; }}>Sign out</button>
          ) : (
            <button className="ml-auto rounded-lg border border-slate-300 px-3 py-1.5 text-sm" title="Restore sample data"
              onClick={() => { if (confirm("Reset all data to sample data?")) setDb(seed); }}>Reset demo data</button>
          )}
        </header>
        <div className="p-4 lg:p-8 space-y-6">
          {syncError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">⚠️ {syncError}</div>}
          {view === "dashboard" && <Dashboard db={db} go={setView} />}
          {view === "employers" && <Crud db={db} coll="employers" title="Employer" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"company",label:"Company",required:true},{key:"country",label:"Country",type:"select",options:COUNTRIES},{key:"contact",label:"Contact Person"},{key:"email",label:"Email"},{key:"phone",label:"Phone"},{key:"industry",label:"Industry",type:"select",options:["Construction","Manufacturing","Hospitality","Healthcare","Transport","Other"]},{key:"agreement",label:"Agreement",type:"select",options:["Signed","Pending","Expired"]},{key:"status",label:"Status",type:"select",options:["Active","Inactive"]}]}
            cols={["company","country","contact","industry","agreement","status"]} />}
          {view === "demands" && <Crud db={db} coll="demands" title="Demand" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"employerId",label:"Employer",type:"select",from:"employers",labelKey:"company",required:true},{key:"title",label:"Demand Title",required:true},{key:"workers",label:"Workers Needed",type:"number"},{key:"trade",label:"Trade / Category",type:"select",options:TRADES},{key:"salary",label:"Salary"},{key:"benefits",label:"Benefits"},{key:"duration",label:"Contract Duration"},{key:"skills",label:"Required Skills"},{key:"status",label:"Status",type:"select",options:["Open","In Progress","Completed","Closed"]}]}
            cols={["title","employerId","workers","trade","salary","status"]} refCols={{employerId:["employers","company"]}} />}
          {view === "vacancies" && <Crud db={db} coll="vacancies" title="Vacancy" save={save} remove={remove} nameOf={nameOf}
            fields={[{key:"title",label:"Job Title",required:true},{key:"employerId",label:"Employer",type:"select",from:"employers",labelKey:"company"},{key:"demandId",label:"Demand",type:"select",from:"demands",labelKey:"title"},{key:"country",label:"Country",type:"select",options:COUNTRIES},{key:"trade",label:"Trade",type:"select",options:TRADES},{key:"required",label:"Required Workers",type:"number"},{key:"salary",label:"Salary"},{key:"skills",label:"Required Skills"},{key:"status",label:"Status",type:"select",options:["Open","Closed","Filled"]}]}
            cols={["title","employerId","country","required","salary","status"]} refCols={{employerId:["employers","company"]}} extra={(r:Rec)=>(<span className="text-xs text-slate-500">Selected: {db.applications.filter(a=>a.vacancyId===r.id && ["Selected","Medical","Visa","Protector","Ticketing","Deployed"].includes(a.stage)).length}</span>)} />}
          {view === "candidates" && <Crud db={db} coll="candidates" title="Candidate" save={save} remove={remove} nameOf={nameOf}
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
          {view === "settings" && <Settings supabaseMode={supabaseConfigured} />}
        </div>
      </main>
    </div>
  );
}

function Dashboard({ db, go }: any) {
  const outstanding = db.payments.reduce((s:number,p:Rec)=>s+Math.max(0,(+p.amount||0)-(+p.paid||0)),0);
  const stageCounts = STAGES.map(s=>[s, db.applications.filter((a:Rec)=>a.stage===s).length] as const);
  const max = Math.max(1, ...stageCounts.map(x=>x[1]));
  return (<>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card title="Employers" value={db.employers.length} sub={`${db.demands.filter((d:Rec)=>d.status==="Open").length} open demands`} />
      <Card title="Candidates" value={db.candidates.length} sub={`${db.candidates.filter((c:Rec)=>c.status==="Selected").length} selected`} />
      <Card title="Open Vacancies" value={db.vacancies.filter((v:Rec)=>v.status==="Open").length} sub={`${db.vacancies.reduce((s:number,v:Rec)=>s+(+v.required||0),0)} workers required`} />
      <Card title="Outstanding Payments" value={money(outstanding)} sub={`${db.applications.filter((a:Rec)=>a.stage==="Deployed").length} workers deployed`} />
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
        <h2 className="mb-4 font-bold text-brand-900">Recruitment Pipeline</h2>
        <div className="space-y-2">{stageCounts.map(([s,n])=><Bar key={s} label={s} value={n} max={max} />)}</div>
        <button onClick={()=>go("pipeline")} className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">Open Pipeline →</button>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
        <h2 className="mb-4 font-bold text-brand-900">Recent Activity</h2>
        <ul className="space-y-3 text-sm">{db.activity.slice(0,8).map((a:Rec)=>(<li key={a.id} className="flex justify-between gap-3 border-b border-slate-100 pb-2"><span>{a.text}</span><span className="shrink-0 text-slate-400">{a.date}</span></li>))}</ul>
        <h3 className="mt-5 mb-2 font-bold text-brand-900">Upcoming Interviews</h3>
        <ul className="space-y-2 text-sm">{db.interviews.filter((i:Rec)=>i.result==="Pending").map((i:Rec)=>(<li key={i.id}>{db.candidates.find((c:Rec)=>c.id===i.candidateId)?.name} — {i.date} ({i.mode})</li>)) || "None"}</ul>
      </section>
    </div>
  </>);
}

function Crud({ db, coll, title, fields, cols, save, remove, nameOf, refCols = {}, filters = [], extra, onNew }: any) {
  const [q, setQ] = useState(""); const [f, setF] = useState<Record<string,string>>({});
  const [editing, setEditing] = useState<Rec | null>(null);
  const rows = (db[coll] as Rec[]).filter(r =>
    (!q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())) &&
    filters.every((k:string)=>!f[k] || r[k]===f[k]));
  const label = (k:string)=> fields.find((x:Field)=>x.key===k)?.label || k;
  const cell = (r:Rec,k:string)=> refCols[k] ? nameOf(refCols[k][0], r[k], refCols[k][1])
    : ["status","result","agreement","stage"].includes(k) ? badge(r[k]) : (r[k] ?? "—");
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input className="max-w-xs" placeholder={`Search ${title.toLowerCase()}s…`} value={q} onChange={e=>setQ(e.target.value)} />
        {filters.map((k:string)=>(
          <select key={k} className="max-w-[180px]" value={f[k]||""} onChange={e=>setF({...f,[k]:e.target.value})}>
            <option value="">All {label(k)}</option>
            {[...new Set((db[coll] as Rec[]).map(r=>r[k]).filter(Boolean))].map((v:any)=><option key={v}>{v}</option>)}
          </select>))}
        <button className="ml-auto rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white"
          onClick={()=>setEditing(onNew ? onNew({}) : {})}>+ Add {title}</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b text-left text-xs uppercase tracking-wide text-slate-500">
          {cols.map((k:string)=><th key={k} className="py-2 pr-3">{label(k)}</th>)}<th className="py-2">Actions</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
            {cols.map((k:string)=><td key={k} className="py-2.5 pr-3">{cell(r,k)}{k===cols[0] && extra ? <div>{extra(r)}</div> : null}</td>)}
            <td className="py-2.5 whitespace-nowrap">
              <button className="mr-2 font-semibold text-brand-600" onClick={()=>setEditing({...r})}>Edit</button>
              <button className="font-semibold text-red-600" onClick={()=>remove(coll,r.id,title)}>Delete</button>
            </td></tr>))}
          {rows.length===0 && <tr><td colSpan={cols.length+1} className="py-6 text-center text-slate-400">No records found. Click “Add {title}”.</td></tr>}
        </tbody></table></div>
      {editing && <FormModal db={db} title={title} fields={fields} value={editing} close={()=>setEditing(null)}
        submit={(r:Rec)=>{ save(coll, r, title); setEditing(null); }} />}
    </section>
  );
}

function FormModal({ db, title, fields, value, close, submit }: any) {
  const [v, setV] = useState<Rec>(value);
  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/50 p-4" onClick={close}>
      <form className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl" onClick={e=>e.stopPropagation()}
        onSubmit={e=>{e.preventDefault(); submit(v);}}>
        <h2 className="mb-4 text-lg font-bold text-brand-900">{v.id ? "Edit" : "Add"} {title}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f:Field)=>(
            <div key={f.key} className={f.type==="textarea" ? "sm:col-span-2" : ""}>
              <label>{f.label}{f.required ? " *" : ""}</label>
              {f.type==="select" ? (
                <select required={f.required} value={v[f.key]||""} onChange={e=>setV({...v,[f.key]:e.target.value})}>
                  <option value="">— Select —</option>
                  {(f.from ? (db[f.from] as Rec[]).map(r=>[r.id, r[f.labelKey||"name"]]) : (f.options||[]).map(o=>[o,o]))
                    .map(([val,lab]:any)=><option key={val} value={val}>{lab}</option>)}
                </select>
              ) : f.type==="textarea" ? (
                <textarea rows={3} value={v[f.key]||""} onChange={e=>setV({...v,[f.key]:e.target.value})} />
              ) : (
                <input type={f.type||"text"} required={f.required} value={v[f.key]??""}
                  onChange={e=>setV({...v,[f.key]: f.type==="number" ? Number(e.target.value) : e.target.value})} />
              )}
            </div>))}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={close}>Cancel</button>
          <button className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white">Save</button>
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
      <button className="ml-auto shrink-0 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white" onClick={()=>setAdding(true)}>+ New Application</button>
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
            <button className="rounded-lg border px-4 py-2 text-sm" onClick={()=>setSel(null)}>Close</button>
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
    <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 overflow-x-auto">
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
    <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 overflow-x-auto">
      <p className="mb-4 text-sm text-slate-500">Selected candidates: medical, visa, protector and ticketing are tracked in the Pipeline stages; medical/visa status and expiry are managed here.</p>
      <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500">
        <th className="py-2 pr-3">Candidate</th><th className="pr-3">Target Country</th><th className="pr-3">Medical</th><th className="pr-3">Visa</th><th>Visa Expiry</th></tr></thead>
      <tbody>{rows.map((c:Rec)=>(
        <tr key={c.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-medium">{c.name}</td><td className="pr-3">{c.country}</td>
          <td className="pr-3"><select className="max-w-[150px] !py-1" value={c.medicalStatus||"Pending"} onChange={e=>upd(c.id,{medicalStatus:e.target.value})}>{["Pending","Fit","Unfit","Re-medical"].map(s=><option key={s}>{s}</option>)}</select></td>
          <td className="pr-3"><select className="max-w-[150px] !py-1" value={c.visaStatus||"Not Applied"} onChange={e=>upd(c.id,{visaStatus:e.target.value})}>{["Not Applied","Applied","Issued","Rejected","Expired"].map(s=><option key={s}>{s}</option>)}</select></td>
          <td><input type="date" className="max-w-[170px] !py-1" value={c.visaExpiry||""} onChange={e=>upd(c.id,{visaExpiry:e.target.value})} /></td></tr>))}
        {rows.length===0 && <tr><td colSpan={5} className="py-6 text-center text-slate-400">No selected candidates yet.</td></tr>}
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
      extra={(r:Rec)=>(<span className="text-xs font-semibold text-amber-700">Balance: {money((+r.amount||0)-(+r.paid||0))}</span>)} />
  </>);
}

function groupCount(rows: Rec[], key: string) {
  const m = new Map<string,number>(); rows.forEach(r=>m.set(r[key]||"—",(m.get(r[key]||"—")||0)+1));
  return [...m.entries()].sort((a,b)=>b[1]-a[1]);
}
function downloadCsv(name: string, rows: Rec[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]).filter(k=>typeof rows[0][k]!=="object");
  const csv = [keys.join(","), ...rows.map(r=>keys.map(k=>`"${String(r[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download = name; a.click();
}
function ReportBox({ title, rows }: any) {
  const max = Math.max(1,...rows.map((r:any)=>r[1]));
  return (<section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
    <h2 className="mb-4 font-bold text-brand-900">{title}</h2>
    <div className="space-y-2">{rows.map(([k,v]:any)=><Bar key={k} label={k} value={v} max={max} />)}
    {rows.length===0 && <p className="text-sm text-slate-400">No data yet.</p>}</div></section>);
}
function Reports({ db, nameOf }: any) {
  const byEmployer = groupCount(db.applications.map((a:Rec)=>({e:nameOf("employers",db.vacancies.find((v:Rec)=>v.id===a.vacancyId)?.employerId,"company")})),"e");
  return (<>
    <div className="flex flex-wrap gap-3">
      <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white" onClick={()=>downloadCsv("candidates.csv",db.candidates)}>⬇ Export Candidates CSV</button>
      <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white" onClick={()=>downloadCsv("applications.csv",db.applications.map((a:Rec)=>({candidate:nameOf("candidates",a.candidateId),vacancy:nameOf("vacancies",a.vacancyId,"title"),stage:a.stage,notes:a.notes})))}>⬇ Export Applications CSV</button>
      <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white" onClick={()=>downloadCsv("payments.csv",db.payments)}>⬇ Export Payments CSV</button>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <ReportBox title="Candidates by Target Country" rows={groupCount(db.candidates,"country")} />
      <ReportBox title="Applications by Stage" rows={groupCount(db.applications,"stage")} />
      <ReportBox title="Candidates by Trade" rows={groupCount(db.candidates,"trade")} />
      <ReportBox title="Applications by Employer" rows={byEmployer} />
      <ReportBox title="Vacancies by Country" rows={groupCount(db.vacancies,"country")} />
      <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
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
    <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
      <h2 className="mb-3 font-bold text-brand-900">🎯 Best Candidates for a Vacancy</h2>
      <select className="max-w-md" value={vacId} onChange={e=>setVacId(e.target.value)}>
        {db.vacancies.map((v:Rec)=><option key={v.id} value={v.id}>{v.title} — {v.country} ({nameOf("employers",v.employerId,"company")})</option>)}
      </select>
      <div className="mt-4 space-y-3">{ranked.map(({c,score,why}:any)=>(
        <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full font-bold text-white ${score>=70?"bg-emerald-500":score>=45?"bg-amber-500":"bg-slate-400"}`}>{score}%</div>
          <div className="min-w-[200px]"><div className="font-semibold">{c.name}</div>
            <div className="text-xs text-slate-500">{c.trade} • {c.experience} yrs • {c.city} → {c.country}</div></div>
          <div className="text-xs text-slate-500">{why.join(" • ") || "Low match"}</div>
        </div>))}</div>
    </section>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
        <h2 className="mb-3 font-bold text-brand-900">🔍 Smart Search</h2>
        <input placeholder="Try: welder, Saudi, Lahore, CNC…" value={q} onChange={e=>setQ(e.target.value)} />
        <ul className="mt-3 space-y-2 text-sm">{smart.map((c:Rec)=>(<li key={c.id}><b>{c.name}</b> — {c.trade}, {c.experience} yrs, {c.city} → {c.country} {badge(c.status)}</li>))}
        {q && smart.length===0 && <li className="text-slate-400">No candidates match “{q}”.</li>}</ul>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
        <h2 className="mb-3 font-bold text-brand-900">⚠️ Duplicate Detection</h2>
        {dupes.length ? <ul className="space-y-2 text-sm text-red-700">{dupes.map((d,i)=><li key={i}>{d}</li>)}</ul>
          : <p className="text-sm text-emerald-700">✅ No duplicate candidates found (checked passport, CNIC, name + phone).</p>}
      </section>
    </div>
  </>);
}

function Login({ sb }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const submit = async (e: any) => {
    e.preventDefault(); setBusy(true); setMsg("");
    if (mode === "in") {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Account created. Check your email to confirm, then sign in.");
    }
    setBusy(false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-900 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="text-3xl font-extrabold text-brand-900">PRG <span className="text-gold">AI</span></div>
        <p className="mt-1 text-sm text-slate-500">PRIME RECRUITMENT GROUP — Overseas Recruitment Management System</p>
        <h1 className="mt-6 text-lg font-bold text-brand-900">{mode === "in" ? "Staff sign in" : "Create staff account"}</h1>
        <div className="mt-4 space-y-4">
          <div><label>Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></div>
          <div><label>Password</label>
            <input type="password" required minLength={6} value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={mode === "in" ? "current-password" : "new-password"} /></div>
        </div>
        {msg && <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">{msg}</div>}
        <button disabled={busy} className="mt-6 w-full rounded-lg bg-brand-500 px-5 py-2.5 font-semibold text-white disabled:opacity-60">
          {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Sign up"}
        </button>
        <button type="button" className="mt-3 w-full text-sm font-semibold text-brand-600"
          onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? "No account yet? Create one" : "Already have an account? Sign in"}
        </button>
        <p className="mt-4 text-xs text-slate-400">Authorized PRG staff only. Candidate and employer data is confidential.</p>
      </form>
    </div>
  );
}

function Settings({ supabaseMode }: any) {
  const roles: [string, Record<string,string>][] = [
    ["Admin", {Employers:"Full",Candidates:"Full",Pipeline:"Full",Payments:"Full",Reports:"Full",Users:"Full"}],
    ["Recruiter", {Employers:"View/Edit",Candidates:"Full",Pipeline:"Full",Payments:"View",Reports:"View",Users:"—"}],
    ["Accounts", {Employers:"View",Candidates:"View",Pipeline:"View",Payments:"Full",Reports:"Full",Users:"—"}],
  ];
  const mods = ["Employers","Candidates","Pipeline","Payments","Reports","Users"];
  return (<>
    <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 overflow-x-auto">
      <h2 className="mb-2 font-bold text-brand-900">Users & Permissions (planned roles)</h2>
      <p className="mb-4 text-sm text-slate-500">{supabaseMode
        ? "Login is enforced by Supabase Auth and every table has Row Level Security (authenticated staff only). Per-role enforcement (Admin/Recruiter/Accounts) is the next hardening step — currently any signed-in staff user has full access."
        : "This is the role design. Real login and enforcement come with Supabase Auth + Row Level Security (see README + supabase/schema.sql) — this local demo version has no login yet, so do not put real confidential data in it until Supabase is connected."}</p>
      <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500"><th className="py-2 pr-3">Role</th>{mods.map(m=><th key={m} className="pr-3">{m}</th>)}</tr></thead>
      <tbody>{roles.map(([r,p])=>(<tr key={r} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold">{r}</td>{mods.map(m=><td key={m} className="pr-3">{p[m]}</td>)}</tr>))}</tbody></table>
    </section>
    <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
      <h2 className="mb-3 font-bold text-brand-900">🔐 Security Checklist (before real data)</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-sm">
        <li>Connect Supabase and run <code>supabase/schema.sql</code> (RLS enabled, authenticated-only policies — no public anonymous access).</li>
        <li>Enable Supabase Auth; create Admin / Recruiter / Accounts users; never share passwords or secret keys in chat.</li>
        <li>Keep keys only in <code>.env.local</code> (see <code>.env.example</code>); never commit real keys to GitHub.</li>
        <li>Store candidate documents in a private Supabase Storage bucket with signed URLs.</li>
        <li>Turn on database backups in Supabase; test restore once.</li>
        <li>Review audit logs (activity table) regularly.</li>
      </ul>
    </section>
  </>);
}
