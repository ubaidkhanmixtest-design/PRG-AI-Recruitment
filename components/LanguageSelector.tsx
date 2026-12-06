"use client";
import { useEffect, useRef, useState } from "react";
import { LANGUAGES, languageByCode, translate } from "@/lib/i18n";

export default function LanguageSelector({
  lang,
  detected,
  onChange,
}: {
  lang: string;
  detected: string | null;
  onChange: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = languageByCode(lang);
  const detectedLang = detected && detected !== "en" ? languageByCode(detected) : null;
  const filtered = LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      l.native.toLowerCase().includes(query.trim().toLowerCase()) ||
      l.code === query.trim().toLowerCase()
  );

  const pick = (code: string) => { onChange(code); setOpen(false); setQuery(""); };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={translate(lang, "language")}
        title={translate(lang, "language")}
        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/30 px-2.5 py-1 font-extrabold text-white transition hover:bg-white/10"
      >
        <span aria-hidden="true">🌐</span>
        <span className="uppercase">{current.code}</span>
        <span aria-hidden="true" className="text-[10px]">⌄</span>
      </button>
      {open && (
        <div
          role="listbox"
          aria-label={translate(lang, "language")}
          data-no-translate="true"
          className="absolute end-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-start text-slate-800 shadow-premium"
        >
          <div className="border-b border-slate-100 p-3">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">
              {translate(lang, "language")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => pick("en")}
                className={`w-full rounded-full px-3 py-2 text-sm font-extrabold ring-1 ring-gold/60 ${lang === "en" ? "bg-brand-950 text-white" : "bg-[#FBF3E2] text-brand-950 hover:bg-[#F6E8C8]"}`}
              >
                🌐 English (Main)
              </button>
              {detectedLang && (
                <button
                  type="button"
                  onClick={() => pick(detectedLang.code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${lang === detectedLang.code ? "bg-gold text-brand-950" : "bg-[#FBF3E2] text-brand-950 ring-1 ring-gold/60 hover:bg-[#F6E8C8]"}`}
                >
                  {detectedLang.native} · {detectedLang.name}
                </button>
              )}
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language…"
              aria-label="Search language"
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-gold"
            />
          </div>
          <ul className="max-h-72 overflow-y-auto p-1.5">
            {filtered.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={lang === l.code}
                  onClick={() => pick(l.code)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-[#FBF8F1] ${lang === l.code ? "bg-brand-950 text-white hover:bg-brand-950" : "text-slate-700"}`}
                >
                  <span>{l.native}</span>
                  <span className={`text-xs ${lang === l.code ? "text-goldlight" : "text-slate-400"}`}>{l.name}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-4 text-sm text-slate-500">No language found.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
