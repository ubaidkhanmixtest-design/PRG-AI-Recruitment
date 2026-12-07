"use client";
import { useEffect, useState } from "react";
import { WHATSAPP_NUMBERS } from "@/lib/whatsapp";

export { WHATSAPP_NUMBERS };

function WhatsAppGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" fill="currentColor" opacity="0.18" />
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8.8 8.2c.2-.5.5-.5.8-.5h.6c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6a6.4 6.4 0 0 0 2.7 2.7l.6-.5c.2-.1.4-.2.6-.1l1.7.7c.4.1.4.3.4.5v.6c0 .3-.1.6-.5.8-2.9 1.2-7.3-3.2-6.1-6.1.2-.4.4-.7.6-1Z" fill="currentColor" />
    </svg>
  );
}

/**
 * A button that opens a small chooser card listing both PRG WhatsApp
 * numbers, so the visitor can message either one.
 */
export function WhatsAppChooser({
  triggerClassName,
  ariaLabel = "Chat with PRG on WhatsApp",
  title = "Chat on WhatsApp",
  children,
}: {
  triggerClassName: string;
  ariaLabel?: string;
  title?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        title={title}
        className={triggerClassName}
      >
        {children}
      </button>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Chat with PRG on WhatsApp">
          <button type="button" aria-label="Close WhatsApp options" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-brand-950/70 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm rounded-t-[2rem] bg-white p-6 text-left shadow-premium sm:rounded-[2rem]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-card">
                  <WhatsAppGlyph className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-lg font-black text-brand-950">Chat on WhatsApp</p>
                  <p className="text-sm font-semibold text-slate-600">Choose a number — message either one.</p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-black text-brand-950 hover:bg-slate-200">✕</button>
            </div>
            <div className="mt-5 space-y-3">
              {WHATSAPP_NUMBERS.map((n) => (
                <a
                  key={n.display}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#25D366] hover:shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                    <WhatsAppGlyph className="h-6 w-6" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-base font-black text-brand-950">{n.display}</span>
                    <span className="block text-xs font-semibold text-slate-500">Chat on WhatsApp</span>
                  </span>
                  <span aria-hidden="true" className="text-base font-black text-[#128C4B]">→</span>
                </a>
              ))}
            </div>
            <p className="mt-4 text-center text-xs leading-5 text-slate-500">Both numbers reach the PRG team directly.</p>
          </div>
        </div>
      )}
    </>
  );
}
