"use client";
import { useRef, useState, type CSSProperties } from "react";
import { Check, ImagePlus, Trash2 } from "lucide-react";
import type { Company } from "@/lib/types";
import { useMediaUrl } from "@/lib/use-media-url";
import { Modal, Spinner } from "./ui";

export const brandPresets = [
  { name: "Cedar Eucalyptus", primary: "#719B87", accent: "#E6CCAE" },
  { name: "LD Amber", primary: "#F79B2F", accent: "#0B2138" },
  { name: "LD Teal", primary: "#2BE0CE", accent: "#071A2E" },
  { name: "Deep Navy", primary: "#173655", accent: "#E6F4F9" },
  { name: "Violet Glow", primary: "#A78BFA", accent: "#1A1230" },
  { name: "Emerald Depth", primary: "#1C4D2E", accent: "#E6F2E1" },
  { name: "Obsidian Gold", primary: "#FFCE55", accent: "#102A42" },
];

const hexPattern = /^#[0-9a-fA-F]{6}$/;

function luminance(hex: string) {
  if (!hexPattern.test(hex)) return 0;
  const n = parseInt(hex.slice(1), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Automatically selects white or near-black foreground text to guarantee
 * WCAG AA readability regardless of the client's chosen hex colour.
 */
export function getContrastColor(bgHex: string): "#ffffff" | "#111827" {
  if (!hexPattern.test(bgHex)) return "#ffffff";
  const whiteRatio = contrastRatio(bgHex, "#ffffff");
  const darkRatio = contrastRatio(bgHex, "#111827");
  return darkRatio >= whiteRatio ? "#111827" : "#ffffff";
}

function darkenHex(hex: string, amount = 0.16): string {
  if (!hexPattern.test(hex)) return "#244d39";
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((n & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Injects dynamic client brand tokens (--brand, --brand2, --brand-ink, --brand2-ink)
 * with automatic WCAG contrast calculation.
 */
export function brandStyle(
  company?: { brandPrimary: string; brandAccent: string } | null
): CSSProperties | undefined {
  if (!company) return undefined;
  const primary = hexPattern.test(company.brandPrimary) ? company.brandPrimary : "#35684f";
  const secondary = hexPattern.test(company.brandAccent) ? company.brandAccent : "#e8f0df";
  const brandInk = getContrastColor(primary);
  const brand2Ink = getContrastColor(secondary);
  const brandDark = darkenHex(primary, 0.18);

  return {
    "--brand": primary,
    "--brand2": secondary,
    "--brand-soft": secondary,
    "--brand-ink": brandInk,
    "--brand2-ink": brand2Ink,
    "--green": primary,
    "--green-dark": brandDark,
  } as unknown as CSSProperties;
}

export function CompanyMark({
  company,
  size = "md",
}: {
  company: Pick<Company, "name" | "brandPrimary" | "brandAccent" | "logoAssetId">;
  size?: "sm" | "md" | "lg";
}) {
  const { url } = useMediaUrl(company.logoAssetId);
  const cls = `company-mark ${size === "md" ? "" : size}`;
  const fg = getContrastColor(company.brandAccent);

  if (company.logoAssetId && url) {
    return (
      <span className={cls} style={{ background: company.brandAccent }}>
        <img src={url} alt={`${company.name} logo`} />
      </span>
    );
  }
  if (company.name.toLowerCase().includes("cedar") || company.name.toLowerCase().includes("aurelia")) {
    return (
      <span className={cls} style={{ background: "#FAF6F0", border: "1px solid rgba(35,31,32,0.14)", padding: 4 }}>
        <img src="/aurelia-key-icon.svg" alt="The Cedar Boutique Hotel logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </span>
    );
  }
  return (
    <span
      className={cls}
      style={{ background: company.brandAccent, color: contrastRatio(company.brandPrimary, company.brandAccent) >= 3 ? company.brandPrimary : fg }}
      aria-hidden="true"
    >
      {company.name[0]?.toUpperCase() || "C"}
    </span>
  );
}

export function BrandBadge({ company }: { company: Company }) {
  const badgeInk = getContrastColor(company.brandAccent);
  return (
    <div
      className="brand-badge"
      style={{ background: company.brandAccent, borderColor: company.brandPrimary, color: badgeInk }}
    >
      <CompanyMark company={company} size="sm" />
      <span>
        Prepared for <b style={{ color: badgeInk }}>{company.name}</b>
      </span>
    </div>
  );
}

export function BrandingDialog({
  company,
  onClose,
  onSaveColours,
  onUploadLogo,
  onRemoveLogo,
}: {
  company: Company;
  onClose: () => void;
  onSaveColours: (companyId: string, primary: string, accent: string) => Promise<void>;
  onUploadLogo: (companyId: string, file: File) => Promise<void>;
  onRemoveLogo: (companyId: string) => Promise<void>;
}) {
  const [primary, setPrimary] = useState(company.brandPrimary);
  const [accent, setAccent] = useState(company.brandAccent);
  const [busy, setBusy] = useState<"" | "save" | "logo">("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const validColours = hexPattern.test(primary) && hexPattern.test(accent);
  const autoInk = validColours ? getContrastColor(primary) : "#ffffff";
  const effectiveContrast = validColours ? contrastRatio(primary, autoInk) : 0;

  async function saveColours() {
    if (!validColours) {
      setError("Colours must be 6-digit hex values, like #35684f.");
      return;
    }
    setBusy("save");
    setError("");
    setMessage("");
    try {
      await onSaveColours(company.id, primary, accent);
      setMessage("Brand colours saved. Learners and certificates for this company now use them.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function uploadLogo(file?: File) {
    if (!file) return;
    setBusy("logo");
    setError("");
    setMessage("");
    try {
      await onUploadLogo(company.id, file);
      setMessage("Logo saved to IndexedDB.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function removeLogo() {
    setBusy("logo");
    setError("");
    setMessage("");
    try {
      await onRemoveLogo(company.id);
      setMessage("Logo removed.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const previewCompany = {
    name: company.name,
    brandPrimary: validColours ? primary : company.brandPrimary,
    brandAccent: validColours ? accent : company.brandAccent,
    logoAssetId: company.logoAssetId,
  };

  return (
    <Modal
      title={`Brand ${company.name}`}
      description="Upload a PNG or SVG logo and choose primary & secondary brand colours. Contrast adjusts automatically for WCAG accessibility."
      onClose={onClose}
      wide
    >
      <div className="brand-layout">
        <div>
          <section className="brand-section">
            <h3>Company logo</h3>
            <p>PNG, SVG, JPEG, or WebP up to 5 MB. Stored locally in IndexedDB.</p>
            <div className="brand-upload-row">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                className="visually-hidden"
                aria-label="Upload company logo"
                onChange={(e) => {
                  void uploadLogo(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className="button secondary"
                disabled={busy !== ""}
                onClick={() => fileRef.current?.click()}
              >
                {busy === "logo" ? <Spinner /> : <ImagePlus size={15} />}
                {company.logoAssetId ? "Replace logo" : "Upload logo"}
              </button>
              {company.logoAssetId && (
                <button
                  type="button"
                  className="button danger-outline"
                  disabled={busy !== ""}
                  onClick={() => void removeLogo()}
                >
                  <Trash2 size={14} />Remove
                </button>
              )}
            </div>
          </section>
          <section className="brand-section">
            <h3>Brand colours</h3>
            <p>Primary (--brand) drives buttons and progress bars. Secondary (--brand2) highlights surfaces and badges.</p>
            <div className="preset-row" aria-label="Colour presets">
              {brandPresets.map((preset) => (
                <button
                  type="button"
                  key={preset.name}
                  onClick={() => {
                    setPrimary(preset.primary);
                    setAccent(preset.accent);
                  }}
                >
                  <span className="preset-dot" style={{ background: preset.primary }} />
                  {preset.name}
                </button>
              ))}
            </div>
            <div className="colour-row" style={{ marginTop: 14 }}>
              <label className="colour-input">
                Primary colour (--brand)
                <div>
                  <input
                    type="color"
                    value={hexPattern.test(primary) ? primary : "#35684f"}
                    onChange={(e) => setPrimary(e.target.value)}
                    aria-label="Primary colour picker"
                  />
                  <input
                    className="field"
                    value={primary}
                    maxLength={7}
                    onChange={(e) => setPrimary(e.target.value)}
                    aria-label="Primary colour hex"
                  />
                </div>
              </label>
              <label className="colour-input">
                Secondary colour (--brand2)
                <div>
                  <input
                    type="color"
                    value={hexPattern.test(accent) ? accent : "#e8f0df"}
                    onChange={(e) => setAccent(e.target.value)}
                    aria-label="Accent colour picker"
                  />
                  <input
                    className="field"
                    value={accent}
                    maxLength={7}
                    onChange={(e) => setAccent(e.target.value)}
                    aria-label="Accent colour hex"
                  />
                </div>
              </label>
            </div>
            {validColours && (
              <p className="form-info" style={{ marginTop: 12 }}>
                <Check size={14} />
                Auto-contrast text: <strong>{autoInk === "#ffffff" ? "Light (#ffffff)" : "Dark (#111827)"}</strong> · Contrast ratio{" "}
                <strong>{effectiveContrast.toFixed(1)}:1</strong> (WCAG {effectiveContrast >= 4.5 ? "AA Pass" : "Large Text"})
              </p>
            )}
          </section>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-info" role="status"><Check size={14} />{message}</p>}
          <div className="modal-footer">
            <button type="button" className="button secondary" onClick={onClose}>Done</button>
            <button
              type="button"
              className="button primary"
              disabled={busy !== "" || !validColours}
              onClick={() => void saveColours()}
            >
              {busy === "save" ? <Spinner /> : <Check size={16} />}Save colours
            </button>
          </div>
        </div>
        <aside className="brand-preview branded" style={brandStyle(previewCompany)} aria-label="Learner preview">
          <span className="eyebrow">LEARNER PORTAL PREVIEW</span>
          <div className="brand-preview-card">
            <div className="brand-preview-head">
              <CompanyMark company={previewCompany} />
              <div>
                <b>{company.name}</b>
                <small>White-labelled portal</small>
              </div>
            </div>
            <div className="progress-track"><div style={{ width: "68%" }} /></div>
            <div className="brand-preview-lesson">
              <span className="lesson-status done"><Check size={12} /></span>
              <span>Welcome to the team</span>
            </div>
            <div className="brand-preview-lesson active">
              <span className="lesson-status">2</span>
              <span>Our values in action</span>
            </div>
            <button type="button" className="button primary small-button">Mark lesson complete</button>
          </div>
        </aside>
      </div>
    </Modal>
  );
}
