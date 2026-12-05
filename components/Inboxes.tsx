"use client";
import { useMemo, useState } from "react";
import {
  CandidateInquiry,
  EmployerInquiry,
  INQUIRY_STATUSES,
  InquiryKind,
  InquiryStatus,
} from "@/lib/inquiries";

type Inquiry = EmployerInquiry | CandidateInquiry;

interface InboxProps {
  kind: InquiryKind;
  inquiries: Inquiry[];
  loading: boolean;
  error: string;
  demoMode: boolean;
  onRefresh: () => Promise<void> | void;
  onStatus: (kind: InquiryKind, id: string, status: InquiryStatus) => Promise<void>;
  onConvert: (kind: InquiryKind, inquiry: Inquiry) => Promise<void>;
}

const statusClass = (status: string) => {
  const classes: Record<string, string> = {
    New: "bg-brand-950 text-white ring-brand-950",
    Contacted: "bg-blue-50 text-blue-800 ring-blue-200",
    Qualified: "bg-[#FBF8F1] text-golddark ring-gold/40",
    Converted: "bg-gradient-to-r from-golddark to-gold text-white ring-gold/50",
    Rejected: "bg-red-50 text-red-700 ring-red-200",
  };
  return classes[status] || "bg-slate-100 text-slate-700 ring-slate-200";
};

const StatusBadge = ({ status }: { status: string }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-extrabold ring-1 ${statusClass(status)}`}>
    {status || "New"}
  </span>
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

function primaryText(kind: InquiryKind, inquiry: Inquiry) {
  return kind === "employer"
    ? (inquiry as EmployerInquiry).company_name
    : (inquiry as CandidateInquiry).full_name;
}

function summaryItems(kind: InquiryKind, inquiry: Inquiry): [string, string][] {
  if (kind === "employer") {
    const item = inquiry as EmployerInquiry;
    return [
      ["Country", clean(item.country)],
      ["Trade", clean(item.trade)],
      ["Workers", clean(item.workers)],
      ["Contact", clean(item.contact_person)],
      ["Phone / WhatsApp", clean(item.phone)],
      ["Salary offered", clean(item.salary_offered)],
    ];
  }
  const item = inquiry as CandidateInquiry;
  return [
    ["Trade", clean(item.trade)],
    ["Experience", item.experience_years == null ? "—" : `${item.experience_years} years`],
    ["Preferred country", clean(item.preferred_country)],
    ["Passport", clean(item.passport_status)],
    ["Phone / WhatsApp", clean(item.phone)],
    ["Email", clean(item.email)],
  ];
}

function detailItems(kind: InquiryKind, inquiry: Inquiry): [string, string][] {
  if (kind === "employer") {
    const item = inquiry as EmployerInquiry;
    return [
      ["Company", clean(item.company_name)],
      ["Country", clean(item.country)],
      ["Contact person", clean(item.contact_person)],
      ["Business email", clean(item.email)],
      ["Phone / WhatsApp", clean(item.phone)],
      ["Trade / category", clean(item.trade)],
      ["Number of workers", clean(item.workers)],
      ["Salary offered", clean(item.salary_offered)],
      ["Requirements / message", clean(item.requirements)],
      ["Status", clean(item.status)],
      ["Source", clean(item.source || "website")],
      ["Submitted", formatDate(item.created_at)],
      ["Inquiry ID", clean(item.id)],
    ];
  }
  const item = inquiry as CandidateInquiry;
  return [
    ["Full name", clean(item.full_name)],
    ["Phone / WhatsApp", clean(item.phone)],
    ["Email", clean(item.email)],
    ["Trade / category", clean(item.trade)],
    ["Experience", item.experience_years == null ? "—" : `${item.experience_years} years`],
    ["Preferred country", clean(item.preferred_country)],
    ["Passport status", clean(item.passport_status)],
    ["Message", clean(item.message)],
    ["Status", clean(item.status)],
    ["Source", clean(item.source || "website")],
    ["Submitted", formatDate(item.created_at)],
    ["Inquiry ID", clean(item.id)],
  ];
}

function previewText(kind: InquiryKind, inquiry: Inquiry) {
  return kind === "employer"
    ? (inquiry as EmployerInquiry).requirements
    : (inquiry as CandidateInquiry).message;
}

export default function InquiryInbox({
  kind,
  inquiries,
  loading,
  error,
  demoMode,
  onRefresh,
  onStatus,
  onConvert,
}: InboxProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const isEmployer = kind === "employer";
  const title = isEmployer ? "Demand Inbox" : "Candidate Inbox";
  const subtitle = isEmployer
    ? "Employer manpower demands submitted from the public website."
    : "Candidate registrations submitted from the public website.";
  const convertLabel = isEmployer
    ? "Convert to Employer + Demand"
    : "Convert to Candidate";

  const counts = useMemo(() => {
    const result: Record<string, number> = { All: inquiries.length };
    INQUIRY_STATUSES.forEach((status) => {
      result[status] = inquiries.filter((item) => item.status === status).length;
    });
    return result;
  }, [inquiries]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      const matchesQuery =
        !needle || JSON.stringify(item).toLowerCase().includes(needle);
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, query, statusFilter]);

  const runAction = async (key: string, action: () => Promise<void>, success: string) => {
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

  const changeStatus = (item: Inquiry, status: InquiryStatus) =>
    runAction(
      `${item.id}:status`,
      async () => {
        await onStatus(kind, item.id, status);
        setSelected((current) =>
          current?.id === item.id ? ({ ...current, status } as Inquiry) : current,
        );
      },
      `Status updated to ${status}.`,
    );

  const convert = (item: Inquiry) => {
    if (item.status === "Converted") return;
    const message = isEmployer
      ? `Convert ${primaryText(kind, item)} into an Employer and Demand record?`
      : `Convert ${primaryText(kind, item)} into a Candidate record?`;
    if (!confirm(message)) return;
    return runAction(
      `${item.id}:convert`,
      async () => {
        await onConvert(kind, item);
        setSelected((current) =>
          current?.id === item.id
            ? ({ ...current, status: "Converted" } as Inquiry)
            : current,
        );
      },
      isEmployer
        ? "Employer and Demand records created. Inquiry marked Converted."
        : "Candidate record created. Inquiry marked Converted.",
    );
  };

  if (demoMode) {
    return (
      <section className="panel">
        <p className="eyebrow">Website Inquiries</p>
        <h2 className="mt-2 text-2xl font-black text-brand-950">{title}</h2>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">{subtitle}</p>
        <div className="mt-6 rounded-3xl border border-dashed border-gold/50 bg-[#FBF8F1] p-6 text-center sm:p-10">
          <div className="text-4xl" aria-hidden="true">{isEmployer ? "📥" : "🧑‍🏭"}</div>
          <h3 className="mt-3 text-lg font-black text-brand-950">Demo mode — no website inquiries shown</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
            {isEmployer
              ? "Employer demands submitted on the live website will appear here after staff login with Supabase connected."
              : "Candidate registrations submitted on the live website will appear here after staff login with Supabase connected."}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Website Inquiries</p>
          <h2 className="mt-2 text-2xl font-black text-brand-950">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{subtitle}</p>
        </div>
        <button
          type="button"
          className="btn-outline"
          disabled={loading || busy === "refresh"}
          onClick={() =>
            runAction("refresh", async () => { await onRefresh(); }, "Inbox refreshed.")
          }
        >
          {loading || busy === "refresh" ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter by status">
        {["All", ...INQUIRY_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`min-h-[40px] rounded-full px-3.5 py-2 text-sm font-extrabold ring-1 transition ${
              statusFilter === status
                ? "bg-brand-950 text-white ring-brand-950"
                : "bg-white text-slate-700 ring-slate-200 hover:border-gold hover:text-golddark"
            }`}
          >
            {status} <span className="ml-1 opacity-75">{counts[status] || 0}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          aria-label={`Search ${title}`}
          placeholder={isEmployer ? "Search company, country, trade, contact…" : "Search name, trade, country, phone…"}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          aria-label="Status filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All statuses</option>
          {INQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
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
        <div className="mt-6 space-y-3" aria-label="Loading inquiries">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-3xl bg-slate-100" />
          ))}
          <p className="text-center text-sm font-semibold text-slate-500">Loading latest inquiries…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <div className="text-4xl" aria-hidden="true">{isEmployer ? "📭" : "🗂️"}</div>
          <h3 className="mt-3 font-black text-brand-950">
            {inquiries.length ? "No inquiries match your search" : isEmployer ? "No employer demands yet" : "No candidate registrations yet"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {inquiries.length
              ? "Try another search or status filter."
              : "New website submissions will appear here, newest first."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((item) => {
            const converted = item.status === "Converted";
            return (
              <article key={item.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-card">
                <div className="h-1 bg-gradient-to-r from-golddark via-gold to-goldlight" />
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-black text-brand-950">
                        {primaryText(kind, item)}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        Submitted {formatDate(item.created_at)} · {item.source || "website"}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
                    {summaryItems(kind, item).map(([label, value]) => (
                      <div key={label} className="rounded-2xl bg-slate-50 px-3.5 py-3">
                        <dt className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">{label}</dt>
                        <dd className="mt-1 break-words font-bold text-brand-950">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  {previewText(kind, item) && (
                    <p className="mt-4 line-clamp-2 rounded-2xl border border-slate-100 bg-[#FBF8F1] p-3.5 text-sm leading-6 text-slate-700">
                      {previewText(kind, item)}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button type="button" className="btn-outline" onClick={() => setSelected(item)}>
                      View Details
                    </button>
                    <label className="sr-only" htmlFor={`status-${item.id}`}>Update status</label>
                    <select
                      id={`status-${item.id}`}
                      className="!w-auto min-w-[150px]"
                      value={item.status}
                      disabled={busy === `${item.id}:status` || busy === `${item.id}:convert`}
                      onChange={(event) => changeStatus(item, event.target.value as InquiryStatus)}
                    >
                      {INQUIRY_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn-gold disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={converted || busy === `${item.id}:convert`}
                      onClick={() => convert(item)}
                    >
                      {converted ? "✓ Converted" : busy === `${item.id}:convert` ? "Converting…" : convertLabel}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-950/60 p-4" onClick={() => setSelected(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} details`}
            className="w-full max-w-3xl rounded-[2rem] bg-white p-6 shadow-premium sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">{title}</p>
                <h3 className="mt-2 break-words text-2xl font-black text-brand-950">
                  {primaryText(kind, selected)}
                </h3>
                <p className="mt-1 text-sm text-slate-500">Submitted {formatDate(selected.created_at)}</p>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              {detailItems(kind, selected).map(([label, value]) => (
                <div key={label} className={label.includes("message") || label.includes("Requirements") ? "rounded-2xl bg-slate-50 p-4 sm:col-span-2" : "rounded-2xl bg-slate-50 p-4"}>
                  <dt className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">{label}</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-brand-950">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <label className="sr-only" htmlFor="detail-status">Update status</label>
              <select
                id="detail-status"
                className="!w-auto min-w-[150px]"
                value={selected.status}
                disabled={busy === `${selected.id}:status` || busy === `${selected.id}:convert`}
                onChange={(event) => changeStatus(selected, event.target.value as InquiryStatus)}
              >
                {INQUIRY_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn-gold disabled:cursor-not-allowed disabled:opacity-60"
                disabled={selected.status === "Converted" || busy === `${selected.id}:convert`}
                onClick={() => convert(selected)}
              >
                {selected.status === "Converted" ? "✓ Converted" : busy === `${selected.id}:convert` ? "Converting…" : convertLabel}
              </button>
              <button type="button" className="btn-outline ml-auto" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
