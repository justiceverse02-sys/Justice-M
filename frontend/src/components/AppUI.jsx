// Shared building blocks for the app-style pages, so every screen looks the same.
import { useEffect } from "react";
import { X } from "lucide-react";

export const Page = ({ children, className = "", ...rest }) => (
  <div className={`max-w-3xl mx-auto px-4 sm:px-6 pt-3 pb-12 ${className}`} {...rest}>
    {children}
  </div>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-5">
    <h1 className="font-serif text-[30px] sm:text-[34px] leading-tight text-[var(--jv-text)]">{title}</h1>
    {subtitle && <p className="text-[14.5px] text-[var(--jv-muted)] mt-1.5 leading-relaxed">{subtitle}</p>}
    {children}
  </div>
);

export const SectionTitle = ({ children, icon: Icon, action }) => (
  <div className="flex items-center justify-between mt-8 mb-3">
    <h2 className="text-[15px] font-semibold text-[var(--jv-text)] flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-[var(--jv-muted)]" />}
      {children}
    </h2>
    {action}
  </div>
);

// Horizontally scrolling filter pills (wraps on wide screens).
export const Chips = ({ items, value, onChange, testPrefix = "filter" }) => (
  <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
    {items.map((it) => {
      const key = typeof it === "string" ? it : it.key;
      const label = typeof it === "string" ? it : it.label;
      const active = value === key;
      return (
        <button
          key={key}
          onClick={() => onChange(key)}
          data-testid={`${testPrefix}-${String(key).replace(/\s/g, "-")}`}
          className={`shrink-0 rounded-full px-3.5 h-8 text-[13.5px] border transition-colors ${
            active
              ? "bg-[var(--jv-text)] text-[#1E1D1B] border-transparent font-medium"
              : "border-[var(--jv-line)] text-[#CFCBC2] hover:bg-white/5"
          }`}
        >
          {label}
        </button>
      );
    })}
  </div>
);

export const Card = ({ children, className = "", as: Tag = "div", ...rest }) => (
  <Tag
    className={`rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface)] ${className}`}
    {...rest}
  >
    {children}
  </Tag>
);

export const Tag = ({ children, gold = false }) => (
  <span
    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[12px] ${
      gold ? "bg-[#D4AF37]/15 text-[#E2C66A]" : "bg-white/[0.06] text-[#CFCBC2]"
    }`}
  >
    {children}
  </span>
);

export const Empty = ({ children }) => (
  <div className="text-center py-14 text-[14px] text-[var(--jv-muted)]">{children}</div>
);

export const inputCls =
  "w-full bg-[var(--jv-surface)] border border-[var(--jv-line)] rounded-2xl px-4 py-3 text-[16px] outline-none focus:border-white/20 text-[var(--jv-text)] placeholder:text-[#7D7970]";

export const primaryBtn =
  "rounded-full bg-[var(--jv-text)] text-[#1E1D1B] hover:bg-white disabled:opacity-40 px-5 h-10 text-[14px] font-semibold transition-colors inline-flex items-center justify-center gap-2";

export const secondaryBtn =
  "rounded-full border border-[var(--jv-line)] text-[var(--jv-text)] hover:bg-white/5 disabled:opacity-40 px-5 h-10 text-[14px] font-medium transition-colors inline-flex items-center justify-center gap-2";

// Bottom sheet on phones, centred dialog on larger screens.
export function Sheet({ open, onClose, title, children, testId }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center" data-testid={testId}>
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full sm:max-w-xl max-h-[88vh] flex flex-col bg-[#262522] border border-[var(--jv-line)] rounded-t-[24px] sm:rounded-[24px] shadow-2xl jv-in">
        <div className="sm:hidden mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20" />
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-2">
          <div className="text-[17px] font-semibold leading-snug">{title}</div>
          <button
            onClick={onClose}
            data-testid="sheet-close"
            aria-label="Close"
            className="w-8 h-8 -mr-1.5 rounded-full flex items-center justify-center text-[var(--jv-muted)] hover:bg-white/5 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto thin-scroll px-5 pb-5 safe-bottom">{children}</div>
      </div>
    </div>
  );
}
