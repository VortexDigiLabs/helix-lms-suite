"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X, SearchX, ArrowUpRight, LoaderCircle } from "lucide-react";

export function initials(name: string) { return name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase(); }
export function Avatar({ name, color = "mint", size = "normal" }: { name: string; color?: string; size?: "small" | "normal" | "large" }) { return <span className={`avatar ${color} ${size}`} title={name}>{initials(name)}</span>; }
export function Badge({ status }: { status: string }) { return <span className={`badge badge-${status}`}><span />{status === "published" ? "Published" : status === "active" ? "Active" : status === "invited" ? "Invited" : status === "archived" ? "Archived" : status === "paused" ? "Paused" : status === "complete" ? "Completed" : status === "inactive" ? "Inactive" : "Draft"}</span>; }
export function Progress({ value }: { value: number }) { return <div className="progress-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${value}%` }} /></div>; }
export function Spinner() { return <LoaderCircle size={17} className="spinner" aria-label="Loading" />; }
export function EmptyState({ title, description, action, onAction }: { title: string; description: string; action?: string; onAction?: () => void }) { return <div className="empty-state"><span className="empty-icon"><SearchX size={27} strokeWidth={1.5} /></span><h3>{title}</h3><p>{description}</p>{action && <button className="button primary" onClick={onAction}>{action}<ArrowUpRight size={15} /></button>}</div>; }
export function Modal({ title, description, children, onClose, wide = false, className = "" }: { title: string; description?: string; children: ReactNode; onClose: () => void; wide?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => { const input = ref.current?.querySelector<HTMLElement>("input,textarea,select"); (input || ref.current)?.focus(); }, 60);
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") closeRef.current();
      if (event.key === "Tab") {
        const nodes = ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex="0"]');
        const visible = nodes ? Array.from(nodes).filter((el) => el.getClientRects().length) : [];
        const first = visible[0], last = visible[visible.length - 1];
        if (!first) { event.preventDefault(); return; }
        if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", keydown);
    return () => { window.clearTimeout(timer); document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", keydown); previous?.focus(); };
  }, []);
  return <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className={`modal-panel ${wide ? "modal-wide" : ""} ${className}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex={-1} ref={ref}><div className="modal-heading"><div><h2 id="dialog-title">{title}</h2>{description && <p>{description}</p>}</div><button className="icon-button close-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>{children}</div></div>;
}
export function relativeTime(value: string) {
  const diff = Math.max(0, Date.now() - new Date(value).getTime());
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} hr ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
export function formatDate(value: string) { return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
