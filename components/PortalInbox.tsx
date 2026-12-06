"use client";
import { useEffect, useMemo, useState } from "react";
import {
  CandidateApplicationRow,
  CandidateProfileRow,
  PORTAL_APPLICATION_STATUSES,
  PORTAL_DEMAND_STATUSES,
  PortalApplicationStatus,
  PortalDemandRow,
  PortalDemandStatus,
  PortalInboxData,
  PortalMessageRow,
} from "@/lib/portalInbox";

type Tab = "demands" | "applications" | "candidates" | "messages";

interface PortalInboxProps {
  data: PortalInboxData;
  loading: boolean;
  error: string;
  demoMode: boolean;
  onRefresh: () => Promise<void> | void;
  onDemandUpdate: (
    id: string,
    patch: { status?: PortalDemandStatus; staff_notes?: string },
  ) => Promise<void>;
  onApplicationStatus: (
    id: string,
    status: PortalApplicationStatus,
  ) => Promise<void>;
  onReply: (ownerId: string, body: string) => Promise<void>;
  onOpenFile: (
    bucket: "employer-documents" | "candidate-cvs",
    path: string,
  ) => Promise<void>;
}

const statusClass = (status: string) => {
  const classes: Record<string, string> = {
    Submitted: "bg-brand-950 text-white ring-brand-950",
    "Under Review": "bg-blue-50 text-blue-800 ring-blue-200",
    Approved: "bg-[#FBF8F1] text-golddark ring-gold/40",
    Shortlisted: "bg-[#FBF8F1] text-golddark ring-gold/40",
    "Recruitment in Progress": "bg-indigo-50 text-indigo-800 ring-indigo-200",
    "Interview Stage": "bg-purple-50 text-purple-800 ring-purple-200",
    Selected: "bg-gradient-to-r from-golddark to-gold text-white ring-gold/50",
    Documentation: "bg-amber-50 text-amber-800 ring-amber-200",
    "Visa Processing": "bg-cyan-50 text-cyan-800 ring-cyan-200",
    Completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    "On Hold": "bg-slate-100 text-slate-700 ring-slate-200",
    Rejected: "bg-red-50 text-red-700 ring-red-200",
  };
  return classes[status] || "bg-slate-100 text-slate-700 ring-slate-200";
};

const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-extrabold ring-1 ${statusClass(status)}`}
  >
    {status || "Submitted"}
  </span>
);

// A status stored in the DB may not be in the known list (legacy/manual
// value). Render it as an extra disabled option so the <select> shows the
// true current status instead of silently displaying the first option.
const statusOptions = (statuses: readonly string[], current: string) => (
  <>
    {current && !statuses.includes(current) && (
      <option value={current} disabled>
        {current} (current)
      </option>
    )}
    {statuses.map((status) => (
      <option key={status} value={status}>{status}</option>
    ))}
  </>
);

function formatDate(value?: string | null) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

const clean = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
};

const prettifyKey = (key: string) =>
  key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());

function readableValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.map(readableValue).join(", ") || "—";
  if (typeof value === "object")
    return Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== null && v !== undefined && v !== "")
      .map(([k, v]) => `${prettifyKey(k)}: ${readableValue(v)}`)
      .join(" · ");
  return String(value);
}

function positionSummary(demand: PortalDemandRow) {
  if (!demand.positions?.length) return "No positions listed";
  return demand.positions
    .map((p) => {
      const workers = p.workers ? `${p.workers} × ` : "";
      return `${workers}${clean(p.position || p.trade || p.industry)}`;
    })
    .join(", ");
}

const fileName = (path: string) => path.split("/").pop() || path;

export default function PortalInbox({
  data,
  loading,
  error,
  demoMode,
  onRefresh,
  onDemandUpdate,
  onApplicationStatus,
  onReply,
  onOpenFile,
}: PortalInboxProps) {
  const [tab, setTab] = useState<Tab>("demands");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDemand, setSelectedDemand] = useState<PortalDemandRow | null>(null);
  const [selectedApplication, setSelectedApplication] =
    useState<CandidateApplicationRow | null>(null);
  const [selectedCandidate, setSelectedCandidate] =
    useState<CandidateProfileRow | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    setNotesDraft(selectedDemand?.staff_notes || "");
  }, [selectedDemand?.id]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedDemand(null);
        setSelectedApplication(null);
        setSelectedCandidate(null);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  const profileById = useMemo(() => {
    const map = new Map<string, PortalInboxData["profiles"][number]>();
    data.profiles.forEach((profile) => map.set(profile.user_id, profile));
    return map;
  }, [data.profiles]);

  const candidateByOwner = useMemo(() => {
    const map = new Map<string, CandidateProfileRow>();
    data.candidateProfiles.forEach((profile) => map.set(profile.owner_id, profile));
    return map;
  }, [data.candidateProfiles]);

  const ownerLabel = (ownerId: string) => {
    const profile = profileById.get(ownerId);
    const candidate = candidateByOwner.get(ownerId);
    return (
      profile?.company_name ||
      profile?.full_name ||
      candidate?.full_name ||
      profile?.email ||
      candidate?.email ||
      "Portal user"
    );
  };

  const newDemands = data.demands.filter((d) => d.status === "Submitted").length;
  const newApplications = data.applications.filter(
    (a) => a.status === "Submitted",
  ).length;

  const tabs: { key: Tab; label: string; count: number; badge?: number }[] = [
    { key: "demands", label: "🏢 Portal Demands", count: data.demands.length, badge: newDemands },
    { key: "applications", label: "📨 Applications", count: data.applications.length, badge: newApplications },
    { key: "candidates", label: "👷 Candidate Profiles", count: data.candidateProfiles.length },
    { key: "messages", label: "💬 Messages", count: data.messages.length },
  ];

  const statusesForTab: readonly string[] =
    tab === "demands"
      ? PORTAL_DEMAND_STATUSES
      : tab === "applications"
        ? PORTAL_APPLICATION_STATUSES
        : [];

  const matches = (row: unknown, status?: string) => {
    const needle = query.trim().toLowerCase();
    const matchesStatus =
      !status || statusFilter === "All" || status === statusFilter;
    const matchesQuery =
      !needle ||
      JSON.stringify(row).toLowerCase().includes(needle) ||
      ownerLabel((row as { owner_id?: string }).owner_id || "")
        .toLowerCase()
        .includes(needle);
    return matchesStatus && matchesQuery;
  };

  const demands = data.demands.filter((d) => matches(d, d.status));
  const applications = data.applications.filter((a) => matches(a, a.status));
  const candidates = data.candidateProfiles.filter((c) => matches(c));
  const messages = data.messages.filter((m) => matches(m));

  const runAction = async (
    key: string,
    action: () => Promise<void>,
    success: string,
  ) => {
    setBusy(key);
    setActionError("");
    setActionSuccess("");
    try {
      await action();
      setActionSuccess(success);
    } catch (err: any) {
      setActionError(err?.message || "Action could not be completed. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const changeDemandStatus = (demand: PortalDemandRow, status: PortalDemandStatus) =>
    runAction(
      `${demand.id}:status`,
      async () => {
        await onDemandUpdate(demand.id, { status });
        setSelectedDemand((current) =>
          current?.id === demand.id ? { ...current, status } : current,
        );
      },
      `Demand ${demand.reference} status updated to ${status}.`,
    );

  const saveNotes = (demand: PortalDemandRow) =>
    runAction(
      `${demand.id}:notes`,
      async () => {
        await onDemandUpdate(demand.id, { staff_notes: notesDraft });
        setSelectedDemand((current) =>
          current?.id === demand.id
            ? { ...current, staff_notes: notesDraft }
            : current,
        );
      },
      "Staff notes saved to the staff-only notes table. The employer cannot see them.",
    );

  const changeApplicationStatus = (
    application: CandidateApplicationRow,
    status: PortalApplicationStatus,
  ) =>
    runAction(
      `${application.id}:status`,
      async () => {
        await onApplicationStatus(application.id, status);
        setSelectedApplication((current) =>
          current?.id === application.id ? { ...current, status } : current,
        );
      },
      `Application status updated to ${status}.`,
    );

  const sendReply = (message: PortalMessageRow) => {
    const body = (replyDrafts[message.owner_id] || "").trim();
    if (!body) return;
    return runAction(
      `${message.owner_id}:reply`,
      async () => {
        await onReply(message.owner_id, body);
        setReplyDrafts((prev) => ({ ...prev, [message.owner_id]: "" }));
      },
      `Reply sent to ${ownerLabel(message.owner_id)}.`,
    );
  };

  const openFile = (
    bucket: "employer-documents" | "candidate-cvs",
    path: string,
  ) =>
    runAction(
      `file:${path}`,
      () => onOpenFile(bucket, path),
      "File opened in a new tab.",
    );

  if (demoMode) {
    return (
      <section className="panel">
        <p className="eyebrow">Employer &amp; Candidate Portals</p>
        <h2 className="mt-2 text-2xl font-black text-brand-950">Portal Inbox</h2>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">
          Demands, applications, candidate profiles and messages submitted
          through the Employer and Candidate Portals.
        </p>
        <div className="mt-6 rounded-3xl border border-dashed border-gold/50 bg-[#FBF8F1] p-6 text-center sm:p-10">
          <div className="text-4xl" aria-hidden="true">🗂️</div>
          <h3 className="mt-3 text-lg font-black text-brand-950">
            Demo mode — no portal submissions shown
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Portal submissions will appear here after staff login with
            Supabase connected. Portal users only ever see their own data.
          </p>
        </div>
      </section>
    );
  }

  const emptyState = (icon: string, title: string, text: string) => (
    <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
      <div className="text-4xl" aria-hidden="true">{icon}</div>
      <h3 className="mt-3 font-black text-brand-950">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  );

  const detailGrid = (items: [string, string][]) => (
    <dl className="mt-6 grid gap-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-slate-50 p-4">
          <dt className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
            {label}
          </dt>
          <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-brand-950">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );

  const summaryGrid = (items: [string, string][]) => (
    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-slate-50 px-3.5 py-3">
          <dt className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
            {label}
          </dt>
          <dd className="mt-1 break-words font-bold text-brand-950">{value}</dd>
        </div>
      ))}
    </dl>
  );

  const modalShell = (
    label: string,
    close: () => void,
    children: React.ReactNode,
  ) => (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-950/60 p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="w-full max-w-3xl rounded-[2rem] bg-white p-6 shadow-premium sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  return (
    <section className="panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Employer &amp; Candidate Portals</p>
          <h2 className="mt-2 text-2xl font-black text-brand-950">Portal Inbox</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Portal demands, candidate applications and profiles, and portal
            messages. Staff only — portal users see only their own data.
          </p>
        </div>
        <button
          type="button"
          className="btn-outline"
          disabled={loading || busy === "refresh"}
          onClick={() =>
            runAction("refresh", async () => { await onRefresh(); }, "Portal inbox refreshed.")
          }
        >
          {loading || busy === "refresh" ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Portal inbox sections">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => { setTab(item.key); setStatusFilter("All"); }}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition ${
              tab === item.key
                ? "bg-brand-950 text-white ring-brand-950"
                : "bg-white text-slate-700 ring-slate-200 hover:border-gold hover:text-golddark"
            }`}
          >
            {item.label} <span className="ml-1 opacity-75">{item.count}</span>
            {!!item.badge && (
              <span className="ml-2 inline-flex min-w-6 items-center justify-center rounded-full bg-gradient-to-br from-goldlight to-golddark px-1.5 py-0.5 text-[11px] font-black text-brand-950">
                {item.badge} new
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          aria-label="Search portal inbox"
          placeholder={
            tab === "demands"
              ? "Search company, reference, country, contact…"
              : tab === "applications"
                ? "Search candidate, job title, industry, country…"
                : tab === "candidates"
                  ? "Search name, trade, city, phone…"
                  : "Search sender or message text…"
          }
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {statusesForTab.length > 0 ? (
          <select
            aria-label="Status filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            {statusesForTab.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        ) : (
          <div className="hidden sm:block" />
        )}
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
          {error}
          <button type="button" className="ml-3 font-extrabold underline" onClick={() => onRefresh()}>
            Try again
          </button>
        </div>
      )}
      {actionError && (
        <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div role="status" className="mt-5 rounded-2xl border border-gold/40 bg-[#FBF8F1] p-4 text-sm font-semibold text-brand-950">
          {actionSuccess}
        </div>
      )}

      {loading ? (
        <div className="mt-6 space-y-3" aria-label="Loading portal inbox">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-3xl bg-slate-100" />
          ))}
          <p className="text-center text-sm font-semibold text-slate-500">
            Loading portal submissions…
          </p>
        </div>
      ) : tab === "demands" ? (
        demands.length === 0 ? (
          emptyState(
            "📭",
            data.demands.length ? "No portal demands match your search" : "No portal demands yet",
            data.demands.length
              ? "Try another search or status filter."
              : "Demands submitted by registered employers will appear here, newest first.",
          )
        ) : (
          <div className="mt-6 space-y-4">
            {demands.map((demand) => (
              <article key={demand.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-card">
                <div className="h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-black text-brand-950">
                        {demand.company_name}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {demand.reference} · Submitted {formatDate(demand.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={demand.status} />
                  </div>
                  {summaryGrid([
                    ["Positions", positionSummary(demand)],
                    ["Country", clean(demand.country)],
                    ["City", clean(demand.city)],
                    ["Contact", clean(demand.contact_person)],
                    ["Phone / WhatsApp", clean(demand.phone)],
                    ["Documents", demand.document_paths?.length ? `${demand.document_paths.length} uploaded` : "None"],
                  ])}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button type="button" className="btn-outline" onClick={() => setSelectedDemand(demand)}>
                      View Details
                    </button>
                    <label className="sr-only" htmlFor={`demand-status-${demand.id}`}>Update demand status</label>
                    <select
                      id={`demand-status-${demand.id}`}
                      className="!w-auto min-w-[180px]"
                      value={demand.status}
                      disabled={busy === `${demand.id}:status`}
                      onChange={(event) =>
                        changeDemandStatus(demand, event.target.value as PortalDemandStatus)
                      }
                    >
                      {statusOptions(PORTAL_DEMAND_STATUSES, demand.status)}
                    </select>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : tab === "applications" ? (
        applications.length === 0 ? (
          emptyState(
            "📨",
            data.applications.length ? "No applications match your search" : "No candidate applications yet",
            data.applications.length
              ? "Try another search or status filter."
              : "Applications submitted by registered candidates will appear here, newest first.",
          )
        ) : (
          <div className="mt-6 space-y-4">
            {applications.map((application) => (
              <article key={application.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-card">
                <div className="h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-black text-brand-950">
                        {ownerLabel(application.owner_id)}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {application.job_title} · Submitted {formatDate(application.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={application.status} />
                  </div>
                  {summaryGrid([
                    ["Job title", clean(application.job_title)],
                    ["Industry", clean(application.industry)],
                    ["Preferred country", clean(application.preferred_country)],
                    ["Trade", clean(candidateByOwner.get(application.owner_id)?.trade)],
                    ["Experience", candidateByOwner.get(application.owner_id)?.experience_years == null ? "—" : `${candidateByOwner.get(application.owner_id)?.experience_years} years`],
                    ["Phone / WhatsApp", clean(candidateByOwner.get(application.owner_id)?.phone)],
                  ])}
                  {application.message && (
                    <p className="mt-4 line-clamp-2 rounded-2xl border border-slate-100 bg-[#FBF8F1] p-3.5 text-sm leading-6 text-slate-700">
                      {application.message}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button type="button" className="btn-outline" onClick={() => setSelectedApplication(application)}>
                      View Details
                    </button>
                    <label className="sr-only" htmlFor={`application-status-${application.id}`}>Update application status</label>
                    <select
                      id={`application-status-${application.id}`}
                      className="!w-auto min-w-[180px]"
                      value={application.status}
                      disabled={busy === `${application.id}:status`}
                      onChange={(event) =>
                        changeApplicationStatus(application, event.target.value as PortalApplicationStatus)
                      }
                    >
                      {statusOptions(PORTAL_APPLICATION_STATUSES, application.status)}
                    </select>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : tab === "candidates" ? (
        candidates.length === 0 ? (
          emptyState(
            "👷",
            data.candidateProfiles.length ? "No candidate profiles match your search" : "No candidate profiles yet",
            data.candidateProfiles.length
              ? "Try another search."
              : "Profiles saved by registered candidates will appear here, newest first.",
          )
        ) : (
          <div className="mt-6 space-y-4">
            {candidates.map((candidate) => (
              <article key={candidate.owner_id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-card">
                <div className="h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-black text-brand-950">
                        {candidate.full_name || ownerLabel(candidate.owner_id)}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        Registered {formatDate(candidate.created_at)}
                        {candidate.cv_path ? " · CV uploaded" : " · No CV yet"}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-[#FBF8F1] px-2.5 py-1 text-xs font-extrabold text-golddark ring-1 ring-gold/40">
                      {clean(candidate.trade)}
                    </span>
                  </div>
                  {summaryGrid([
                    ["Trade", clean(candidate.trade)],
                    ["Experience", candidate.experience_years == null ? "—" : `${candidate.experience_years} years`],
                    ["Preferred country", clean(candidate.preferred_country)],
                    ["City", clean(candidate.city)],
                    ["Passport", clean(candidate.passport_status)],
                    ["Phone / WhatsApp", clean(candidate.phone)],
                  ])}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button type="button" className="btn-outline" onClick={() => setSelectedCandidate(candidate)}>
                      View Profile
                    </button>
                    {candidate.cv_path && (
                      <button
                        type="button"
                        className="btn-gold disabled:opacity-60"
                        disabled={busy === `file:${candidate.cv_path}`}
                        onClick={() => openFile("candidate-cvs", candidate.cv_path!)}
                      >
                        {busy === `file:${candidate.cv_path}` ? "Opening…" : "⬇ Open CV"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : messages.length === 0 ? (
        emptyState(
          "💬",
          data.messages.length ? "No messages match your search" : "No portal messages yet",
          data.messages.length
            ? "Try another search."
            : "Messages from registered employers and candidates will appear here, newest first.",
        )
      ) : (
        <div className="mt-6 space-y-4">
          {messages.map((message) => (
            <article key={message.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className={`h-1 ${message.sender_role === "staff" ? "bg-gradient-to-r from-golddark via-gold to-goldlight" : "bg-brand-950"}`} />
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-base font-black text-brand-950">
                      {message.sender_role === "staff"
                        ? `PRG Staff → ${ownerLabel(message.owner_id)}`
                        : ownerLabel(message.owner_id)}
                    </h3>
                    <p className="mt-1 text-xs font-semibold capitalize text-slate-500">
                      {message.sender_role} · {formatDate(message.created_at)}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-extrabold capitalize text-slate-700 ring-1 ring-slate-200">
                    {message.sender_role}
                  </span>
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words rounded-2xl border border-slate-100 bg-[#FBF8F1] p-3.5 text-sm leading-6 text-slate-700">
                  {message.body}
                </p>
                {message.sender_role !== "staff" && (
                  <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                    <input
                      aria-label={`Reply to ${ownerLabel(message.owner_id)}`}
                      placeholder={`Reply to ${ownerLabel(message.owner_id)}…`}
                      value={replyDrafts[message.owner_id] || ""}
                      onChange={(event) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [message.owner_id]: event.target.value,
                        }))
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") sendReply(message);
                      }}
                    />
                    <button
                      type="button"
                      className="btn-gold shrink-0 disabled:opacity-60"
                      disabled={
                        busy === `${message.owner_id}:reply` ||
                        !(replyDrafts[message.owner_id] || "").trim()
                      }
                      onClick={() => sendReply(message)}
                    >
                      {busy === `${message.owner_id}:reply` ? "Sending…" : "Send Reply"}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedDemand &&
        modalShell("Portal demand details", () => setSelectedDemand(null), (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Portal Demand · {selectedDemand.reference}</p>
                <h3 className="mt-2 break-words text-2xl font-black text-brand-950">
                  {selectedDemand.company_name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Submitted {formatDate(selectedDemand.created_at)} · Updated {formatDate(selectedDemand.updated_at)}
                </p>
              </div>
              <StatusBadge status={selectedDemand.status} />
            </div>

            {detailGrid([
              ["Company", clean(selectedDemand.company_name)],
              ["Reference", clean(selectedDemand.reference)],
              ["Country", clean(selectedDemand.country)],
              ["City", clean(selectedDemand.city)],
              ["Contact person", clean(selectedDemand.contact_person)],
              ["Business email", clean(selectedDemand.email)],
              ["Phone / WhatsApp", clean(selectedDemand.phone)],
              ["Portal account", ownerLabel(selectedDemand.owner_id)],
            ])}

            <h4 className="mt-6 font-black text-brand-950">Positions required</h4>
            {selectedDemand.positions?.length ? (
              <div className="mt-3 space-y-3">
                {selectedDemand.positions.map((position, index) => (
                  <div key={index} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-brand-950">
                    <span className="font-extrabold">Position {index + 1}: </span>
                    {readableValue(position)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                No positions listed on this demand.
              </p>
            )}

            <h4 className="mt-6 font-black text-brand-950">Recruitment details</h4>
            {selectedDemand.details && Object.keys(selectedDemand.details).length ? (
              detailGrid(
                Object.entries(selectedDemand.details)
                  .filter(([, value]) => value !== null && value !== undefined && value !== "")
                  .map(([key, value]) => [prettifyKey(key), readableValue(value)] as [string, string]),
              )
            ) : (
              <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                No extra recruitment details provided.
              </p>
            )}

            <h4 className="mt-6 font-black text-brand-950">Uploaded documents</h4>
            {selectedDemand.document_paths?.length ? (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {selectedDemand.document_paths.map((path) => (
                  <button
                    key={path}
                    type="button"
                    className="btn-outline disabled:opacity-60"
                    disabled={busy === `file:${path}`}
                    onClick={() => openFile("employer-documents", path)}
                  >
                    {busy === `file:${path}` ? "Opening…" : `⬇ ${fileName(path)}`}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                No documents uploaded yet.
              </p>
            )}

            <div className="mt-6">
              <label
                htmlFor="demand-staff-notes"
                className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500"
              >
                Staff notes (internal, staff-only — employer cannot see these)
              </label>
              <textarea
                id="demand-staff-notes"
                rows={4}
                className="mt-2"
                placeholder="Internal notes about this demand…"
                value={notesDraft}
                onChange={(event) => setNotesDraft(event.target.value)}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <label className="sr-only" htmlFor="demand-detail-status">Update demand status</label>
              <select
                id="demand-detail-status"
                className="!w-auto min-w-[180px]"
                value={selectedDemand.status}
                disabled={busy === `${selectedDemand.id}:status`}
                onChange={(event) =>
                  changeDemandStatus(selectedDemand, event.target.value as PortalDemandStatus)
                }
              >
                {statusOptions(PORTAL_DEMAND_STATUSES, selectedDemand.status)}
              </select>
              <button
                type="button"
                className="btn-gold disabled:opacity-60"
                disabled={
                  busy === `${selectedDemand.id}:notes` ||
                  notesDraft === (selectedDemand.staff_notes || "")
                }
                onClick={() => saveNotes(selectedDemand)}
              >
                {busy === `${selectedDemand.id}:notes` ? "Saving…" : "Save Staff Notes"}
              </button>
              <button type="button" className="btn-outline ml-auto" onClick={() => setSelectedDemand(null)}>
                Close
              </button>
            </div>
          </>
        ))}

      {selectedApplication &&
        modalShell("Candidate application details", () => setSelectedApplication(null), (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Candidate Application</p>
                <h3 className="mt-2 break-words text-2xl font-black text-brand-950">
                  {ownerLabel(selectedApplication.owner_id)}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Submitted {formatDate(selectedApplication.created_at)} · Updated {formatDate(selectedApplication.updated_at)}
                </p>
              </div>
              <StatusBadge status={selectedApplication.status} />
            </div>

            {detailGrid([
              ["Candidate", ownerLabel(selectedApplication.owner_id)],
              ["Job title", clean(selectedApplication.job_title)],
              ["Industry", clean(selectedApplication.industry)],
              ["Preferred country", clean(selectedApplication.preferred_country)],
              ["Trade", clean(candidateByOwner.get(selectedApplication.owner_id)?.trade)],
              ["Experience", candidateByOwner.get(selectedApplication.owner_id)?.experience_years == null ? "—" : `${candidateByOwner.get(selectedApplication.owner_id)?.experience_years} years`],
              ["Education", clean(candidateByOwner.get(selectedApplication.owner_id)?.education)],
              ["Skills", clean(candidateByOwner.get(selectedApplication.owner_id)?.skills)],
              ["Languages", clean(candidateByOwner.get(selectedApplication.owner_id)?.languages)],
              ["Passport status", clean(candidateByOwner.get(selectedApplication.owner_id)?.passport_status)],
              ["Phone / WhatsApp", clean(candidateByOwner.get(selectedApplication.owner_id)?.phone)],
              ["Email", clean(candidateByOwner.get(selectedApplication.owner_id)?.email)],
            ])}

            {selectedApplication.message && (
              <div className="mt-4 rounded-2xl bg-[#FBF8F1] p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Candidate message
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-brand-950">
                  {selectedApplication.message}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <label className="sr-only" htmlFor="application-detail-status">Update application status</label>
              <select
                id="application-detail-status"
                className="!w-auto min-w-[180px]"
                value={selectedApplication.status}
                disabled={busy === `${selectedApplication.id}:status`}
                onChange={(event) =>
                  changeApplicationStatus(selectedApplication, event.target.value as PortalApplicationStatus)
                }
              >
                {statusOptions(PORTAL_APPLICATION_STATUSES, selectedApplication.status)}
              </select>
              {candidateByOwner.get(selectedApplication.owner_id)?.cv_path && (
                <button
                  type="button"
                  className="btn-gold disabled:opacity-60"
                  disabled={busy === `file:${candidateByOwner.get(selectedApplication.owner_id)?.cv_path}`}
                  onClick={() =>
                    openFile("candidate-cvs", candidateByOwner.get(selectedApplication.owner_id)!.cv_path!)
                  }
                >
                  ⬇ Open CV
                </button>
              )}
              <button type="button" className="btn-outline ml-auto" onClick={() => setSelectedApplication(null)}>
                Close
              </button>
            </div>
          </>
        ))}

      {selectedCandidate &&
        modalShell("Candidate profile details", () => setSelectedCandidate(null), (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Candidate Profile</p>
                <h3 className="mt-2 break-words text-2xl font-black text-brand-950">
                  {selectedCandidate.full_name || ownerLabel(selectedCandidate.owner_id)}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Registered {formatDate(selectedCandidate.created_at)} · Updated {formatDate(selectedCandidate.updated_at)}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full bg-[#FBF8F1] px-2.5 py-1 text-xs font-extrabold text-golddark ring-1 ring-gold/40">
                {clean(selectedCandidate.trade)}
              </span>
            </div>

            {detailGrid([
              ["Full name", clean(selectedCandidate.full_name)],
              ["Trade", clean(selectedCandidate.trade)],
              ["Experience", selectedCandidate.experience_years == null ? "—" : `${selectedCandidate.experience_years} years`],
              ["Education", clean(selectedCandidate.education)],
              ["Skills", clean(selectedCandidate.skills)],
              ["Languages", clean(selectedCandidate.languages)],
              ["Preferred country", clean(selectedCandidate.preferred_country)],
              ["City", clean(selectedCandidate.city)],
              ["Passport status", clean(selectedCandidate.passport_status)],
              ["Phone / WhatsApp", clean(selectedCandidate.phone)],
              ["Email", clean(selectedCandidate.email)],
              ["CV", selectedCandidate.cv_path ? fileName(selectedCandidate.cv_path) : "Not uploaded"],
              ["Applications", String(data.applications.filter((a) => a.owner_id === selectedCandidate.owner_id).length)],
            ])}

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {selectedCandidate.cv_path && (
                <button
                  type="button"
                  className="btn-gold disabled:opacity-60"
                  disabled={busy === `file:${selectedCandidate.cv_path}`}
                  onClick={() => openFile("candidate-cvs", selectedCandidate.cv_path!)}
                >
                  {busy === `file:${selectedCandidate.cv_path}` ? "Opening…" : "⬇ Open CV"}
                </button>
              )}
              <button type="button" className="btn-outline ml-auto" onClick={() => setSelectedCandidate(null)}>
                Close
              </button>
            </div>
          </>
        ))}
    </section>
  );
}
