"use client";
import { useEffect, useState } from "react";
import { Award, Download, Printer } from "lucide-react";
import type { Company, Learner } from "@/lib/types";
import { blobToDataUrl, getMediaRecord } from "@/lib/idb";
import { brandStyle, getContrastColor } from "./branding";
import { Modal, formatDate } from "./ui";
import { downloadFile } from "./resource-views";

export interface CertificateProps {
  learner: Learner;
  company: Company | null;
  achievementTitle: string;
  achievementKind: "Course" | "Learning Track";
  completedAt: string;
  onClose: () => void;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function CertificateModal({
  learner,
  company,
  achievementTitle,
  achievementKind,
  completedAt,
  onClose,
}: CertificateProps) {
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);

  const primary = company?.brandPrimary || "#35684f";
  const secondary = company?.brandAccent || "#e8f0df";
  const primaryInk = getContrastColor(primary);
  const secondaryInk = getContrastColor(secondary);
  const companyName = company?.name || "Helix LMS Suite";
  const certId = `CERT-${(learner.employeeNumber || learner.id.slice(0, 6)).toUpperCase()}-${new Date(completedAt).getFullYear()}`;
  const formattedDate = formatDate(completedAt);

  useEffect(() => {
    let active = true;
    if (!company?.logoAssetId) {
      setLogoDataUrl(null);
      return;
    }
    getMediaRecord(company.logoAssetId)
      .then((rec) => (rec ? blobToDataUrl(rec.blob, rec.mimeType) : null))
      .then((url) => {
        if (active) setLogoDataUrl(url);
      })
      .catch(() => {
        if (active) setLogoDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [company?.logoAssetId]);

  function buildStandaloneHtml() {
    const logoMarkup = logoDataUrl
      ? `<img src="${logoDataUrl}" alt="${escapeHtml(companyName)} logo" style="max-height:64px;max-width:220px;object-fit:contain;" />`
      : `<div style="width:52px;height:52px;border-radius:12px;background:${primary};color:${primaryInk};display:inline-flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:28px;font-weight:700;">${escapeHtml(companyName[0] || "L")}</div>`;

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Certificate of Completion - ${escapeHtml(learner.name)}</title>
  <style>
    @page { size: landscape; margin: 14mm; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; background: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif; color: #1f2937; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    .cert-sheet { width: 100%; max-width: 960px; background: #ffffff; border: 12px solid ${secondary}; outline: 2px solid ${primary}; outline-offset: -18px; padding: 52px 60px; position: relative; box-shadow: 0 20px 60px rgba(0,0,0,0.08); }
    .cert-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 36px; border-bottom: 1px solid ${secondary}; padding-bottom: 24px; }
    .cert-brand { display: flex; align-items: center; gap: 16px; }
    .cert-brand-name { font-size: 20px; font-weight: 700; color: #111827; }
    .cert-badge { background: ${primary}; color: ${primaryInk}; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
    .cert-kicker { font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: ${primary}; font-weight: 700; margin-bottom: 12px; }
    .cert-title { font-family: Georgia, serif; font-size: 42px; margin: 0 0 18px; color: #111827; font-weight: 600; }
    .cert-sub { font-size: 15px; color: #4b5563; margin: 0 0 16px; }
    .cert-recipient { font-size: 36px; font-weight: 700; color: ${primary}; margin: 8px 0 10px; }
    .cert-meta { font-size: 14px; color: #4b5563; margin-bottom: 26px; }
    .cert-achievement { background: ${secondary}; color: ${secondaryInk}; padding: 18px 24px; border-left: 5px solid ${primary}; border-radius: 6px; margin: 0 0 36px; }
    .cert-achievement small { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; opacity: 0.8; margin-bottom: 4px; }
    .cert-achievement strong { font-size: 22px; font-weight: 700; }
    .cert-footer { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; border-top: 1px solid #e5e7eb; padding-top: 22px; font-size: 13px; }
    .cert-footer span { display: block; font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px; }
    .cert-footer b { color: #111827; font-weight: 600; }
    @media print { body { background: #fff; padding: 0; } .cert-sheet { box-shadow: none; max-width: none; } }
  </style>
</head>
<body>
  <div class="cert-sheet">
    <div class="cert-top">
      <div class="cert-brand">
        ${logoMarkup}
        <div class="cert-brand-name">${escapeHtml(companyName)}</div>
      </div>
      <div class="cert-badge">${escapeHtml(achievementKind)} Completion</div>
    </div>
    <div class="cert-kicker">Certificate of Achievement</div>
    <h1 class="cert-title">Certificate of Completion</h1>
    <p class="cert-sub">This certifies that</p>
    <div class="cert-recipient">${escapeHtml(learner.name)}</div>
    <div class="cert-meta">
      ${learner.employeeNumber ? `Employee #${escapeHtml(learner.employeeNumber)} &middot; ` : ""}${escapeHtml(learner.jobTitle || "Team Member")}${learner.department ? ` &middot; ${escapeHtml(learner.department)}` : ""}
    </div>
    <div class="cert-achievement">
      <small>Successfully completed the ${escapeHtml(achievementKind.toLowerCase())}</small>
      <strong>${escapeHtml(achievementTitle)}</strong>
    </div>
    <div class="cert-footer">
      <div><span>Completion Date</span><b>${escapeHtml(formattedDate)}</b></div>
      <div><span>Issuing Organization</span><b>${escapeHtml(companyName)}</b></div>
      <div><span>Certificate ID</span><b>${escapeHtml(certId)}</b></div>
    </div>
  </div>
</body>
</html>`;
  }

  function handleDownloadHtml() {
    const html = buildStandaloneHtml();
    const safeName = `${learner.name}-${achievementTitle}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    downloadFile(html, `certificate-${safeName}.html`, "text/html;charset=utf-8");
  }

  function handlePrint() {
    window.print();
  }

  return (
    <Modal
      title="Certificate of completion"
      description="White-labelled and print-ready. Save as PDF via Print or download as a standalone HTML certificate."
      onClose={onClose}
      wide
      className="certificate-modal"
    >
      <div
        className="certificate-sheet branded"
        style={{
          ...brandStyle(company),
          borderColor: secondary,
          outlineColor: primary,
        }}
      >
        <div className="certificate-top" style={{ borderBottomColor: secondary }}>
          <div className="certificate-brand">
            {logoDataUrl ? (
              <img src={logoDataUrl} alt={`${companyName} logo`} className="certificate-logo" />
            ) : (
              <span className="certificate-monogram" style={{ background: primary, color: primaryInk }}>
                {companyName[0]?.toUpperCase() || "L"}
              </span>
            )}
            <div>
              <strong>{companyName}</strong>
              <small>Verified Corporate Training</small>
            </div>
          </div>
          <span className="certificate-pill" style={{ background: primary, color: primaryInk }}>
            <Award size={13} /> {achievementKind}
          </span>
        </div>

        <div className="certificate-body">
          <span className="certificate-kicker" style={{ color: primary }}>
            Certificate of Achievement
          </span>
          <h3>{learner.name}</h3>
          <p className="certificate-learner-meta">
            {learner.employeeNumber && <span>Employee #{learner.employeeNumber}</span>}
            <span>{learner.jobTitle || "Team Member"}</span>
            {learner.department && <span>{learner.department}</span>}
          </p>

          <div
            className="certificate-achievement-box"
            style={{ background: secondary, borderLeftColor: primary, color: secondaryInk }}
          >
            <small>Has successfully completed 100% of</small>
            <strong>{achievementTitle}</strong>
          </div>
        </div>

        <div className="certificate-footer">
          <div>
            <span>Completion Date</span>
            <b>{formattedDate}</b>
          </div>
          <div>
            <span>Company</span>
            <b>{companyName}</b>
          </div>
          <div>
            <span>Certificate ID</span>
            <b>{certId}</b>
          </div>
        </div>
      </div>

      <div className="modal-footer no-print">
        <button type="button" className="button secondary" onClick={onClose}>Close</button>
        <button type="button" className="button secondary" onClick={handlePrint}>
          <Printer size={15} />Print / Save PDF
        </button>
        <button
          type="button"
          className="button primary"
          style={{ background: primary, borderColor: primary, color: primaryInk }}
          onClick={handleDownloadHtml}
        >
          <Download size={15} />Download Certificate (HTML)
        </button>
      </div>
    </Modal>
  );
}
