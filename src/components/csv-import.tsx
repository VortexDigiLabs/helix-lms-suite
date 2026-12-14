"use client";
import { useRef, useState } from "react";
import { AlertTriangle, Check, Download, FileSpreadsheet, UploadCloud } from "lucide-react";
import type { WorkspaceData } from "@/lib/types";
import type { CsvLearnerInput } from "@/lib/client-store";
import { Modal, Spinner } from "./ui";
import { downloadFile } from "./resource-views";

const REQUIRED_HEADERS = [
  "First Name",
  "Surname",
  "Employee Number",
  "Department",
  "Position",
  "Manager/Supervisor",
  "Company",
  "Learning Track",
];

function parseCsvText(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

interface ParsedRowPreview {
  rowNum: number;
  input: CsvLearnerInput;
  status: "valid" | "skip" | "error";
  note: string;
  autoCourseCount: number;
}

export function CsvImportModal({
  data,
  onClose,
  onImport,
}: {
  data: WorkspaceData;
  onClose: () => void;
  onImport: (rows: CsvLearnerInput[]) => Promise<{ importedCount: number; autoEnrolledCount: number; skippedCount: number }>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<ParsedRowPreview[]>([]);
  const [filename, setFilename] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function downloadTemplate() {
    const sampleCompany = data.companies[0]?.name || "Acme Studio";
    const sampleTrack = data.tracks[0]?.name || "New Hire Onboarding";
    const sampleManager = data.learners[0]?.name || "Sophie Chen";
    const csv = [
      REQUIRED_HEADERS.join(","),
      `Thabo,Mokoena,EMP-2001,Operations,Plant Supervisor,"${sampleManager}","${sampleCompany}","${sampleTrack}"`,
      `Lerato,Dlamini,EMP-2002,Quality Assurance,QA Analyst,"${sampleManager}","${sampleCompany}","${sampleTrack}"`,
    ].join("\n");
    downloadFile(csv, "lms-learners-template.csv", "text/csv;charset=utf-8");
  }

  async function handleFile(file?: File) {
    if (!file) return;
    setError("");
    setFilename(file.name);
    try {
      const text = await file.text();
      const matrix = parseCsvText(text);
      if (matrix.length < 2) {
        throw new Error("CSV must include a header row and at least one learner row.");
      }

      const headers = matrix[0].map((h) => h.toLowerCase().trim());
      const col = (aliases: string[]) => headers.findIndex((h) => aliases.includes(h));

      const iFirst = col(["first name", "firstname", "first_name"]);
      const iSur = col(["surname", "last name", "lastname", "last_name"]);
      const iEmp = col(["employee number", "employee no", "emp number", "employee_number", "employee id"]);
      const iDept = col(["department", "dept"]);
      const iPos = col(["position", "job title", "role", "title"]);
      const iMgr = col(["manager/supervisor", "manager", "supervisor", "manager_name"]);
      const iComp = col(["company", "organization", "client"]);
      const iTrack = col(["learning track", "track", "learning_track"]);
      const iEmail = col(["email", "email address"]);

      if (iFirst === -1 || iSur === -1) {
        throw new Error("Missing required columns: First Name and Surname. Download the sample template to verify headers.");
      }

      const seenEmpNums = new Set(data.learners.map((l) => l.employeeNumber.toLowerCase()).filter(Boolean));
      const seenEmails = new Set(data.learners.map((l) => l.email.toLowerCase()));

      const parsed: ParsedRowPreview[] = matrix.slice(1).map((cells, idx) => {
        const input: CsvLearnerInput = {
          firstName: cells[iFirst] || "",
          surname: cells[iSur] || "",
          employeeNumber: iEmp >= 0 ? cells[iEmp] || "" : "",
          department: iDept >= 0 ? cells[iDept] || "" : "",
          position: iPos >= 0 ? cells[iPos] || "" : "",
          managerName: iMgr >= 0 ? cells[iMgr] || "" : "",
          companyName: iComp >= 0 ? cells[iComp] || "" : "",
          trackName: iTrack >= 0 ? cells[iTrack] || "" : "",
          email: iEmail >= 0 ? cells[iEmail] || "" : "",
        };

        if (!input.firstName || !input.surname) {
          return { rowNum: idx + 2, input, status: "error", note: "Missing first name or surname", autoCourseCount: 0 };
        }
        if (input.employeeNumber && seenEmpNums.has(input.employeeNumber.toLowerCase())) {
          return { rowNum: idx + 2, input, status: "skip", note: "Duplicate employee number", autoCourseCount: 0 };
        }
        if (input.email && seenEmails.has(input.email.toLowerCase())) {
          return { rowNum: idx + 2, input, status: "skip", note: "Duplicate email", autoCourseCount: 0 };
        }

        if (input.employeeNumber) seenEmpNums.add(input.employeeNumber.toLowerCase());
        if (input.email) seenEmails.add(input.email.toLowerCase());

        const comp = data.companies.find((c) => c.name.toLowerCase() === input.companyName.toLowerCase());
        const track = data.tracks.find((t) => t.name.toLowerCase() === input.trackName.toLowerCase());
        const autoCourseCount = track
          ? track.courseIds.filter((cid) => data.courses.some((c) => c.id === cid && c.status === "published")).length
          : 0;

        const warnings: string[] = [];
        if (input.companyName && !comp) warnings.push(`Company "${input.companyName}" not found (will be Independent)`);
        if (input.trackName && !track) warnings.push(`Track "${input.trackName}" not found`);
        const note = warnings.length
          ? warnings.join(" · ")
          : autoCourseCount > 0
            ? `Auto-enrols in ${autoCourseCount} track course${autoCourseCount === 1 ? "" : "s"}`
            : "Ready to import";

        return { rowNum: idx + 2, input, status: "valid", note, autoCourseCount };
      });

      setPreviews(parsed);
    } catch (e) {
      setPreviews([]);
      setError((e as Error).message || "Could not parse CSV file.");
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  const validRows = previews.filter((p) => p.status === "valid").map((p) => p.input);
  const totalAutoEnroll = previews.filter((p) => p.status === "valid").reduce((sum, p) => sum + p.autoCourseCount, 0);

  async function confirmImport() {
    if (!validRows.length) return;
    setBusy(true);
    setError("");
    try {
      await onImport(validRows);
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title="Bulk import learners (CSV)"
      description="Upload an employee CSV to onboard multiple learners and automatically enrol them in their assigned Learning Track."
      onClose={onClose}
      wide
    >
      <div className="csv-import-head">
        <div>
          <strong>Expected CSV columns</strong>
          <p className="csv-schema-line">{REQUIRED_HEADERS.join(", ")}</p>
        </div>
        <button type="button" className="button secondary small-button" onClick={downloadTemplate}>
          <Download size={14} />Download sample CSV
        </button>
      </div>

      <div className="upload-zone" style={{ marginTop: 14 }}>
        <UploadCloud size={24} />
        <button type="button" onClick={() => inputRef.current?.click()}>
          {filename ? `Selected: ${filename}` : "Click to upload a CSV file"} <span>or drop here</span>
        </button>
        <span>UTF-8 CSV file · Duplicates are automatically skipped</span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="visually-hidden"
          aria-label="Upload learners CSV"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          <AlertTriangle size={14} style={{ display: "inline", marginRight: 6 }} />
          {error}
        </p>
      )}

      {previews.length > 0 && (
        <div className="csv-preview-wrap">
          <div className="csv-summary-bar">
            <span><FileSpreadsheet size={14} />{previews.length} rows parsed</span>
            <span><strong>{validRows.length}</strong> ready to import</span>
            <span><strong>{totalAutoEnroll}</strong> automatic track course enrollments</span>
          </div>
          <div className="table-scroll" style={{ maxHeight: 260 }}>
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Learner</th>
                  <th>Emp #</th>
                  <th>Department</th>
                  <th>Company</th>
                  <th>Track</th>
                  <th>Validation</th>
                </tr>
              </thead>
              <tbody>
                {previews.map((row) => (
                  <tr key={row.rowNum}>
                    <td>{row.rowNum}</td>
                    <td><strong>{row.input.firstName} {row.input.surname}</strong></td>
                    <td>{row.input.employeeNumber || "—"}</td>
                    <td>{row.input.department || "—"}</td>
                    <td>{row.input.companyName || "Independent"}</td>
                    <td>{row.input.trackName || "None"}</td>
                    <td>
                      <span className={`badge ${row.status === "valid" ? "badge-active" : row.status === "skip" ? "badge-draft" : "badge-inactive"}`}>
                        <span />{row.note}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="modal-footer">
        <button type="button" className="button secondary" disabled={busy} onClick={onClose}>Cancel</button>
        <button
          type="button"
          className="button primary"
          disabled={busy || !validRows.length}
          onClick={() => void confirmImport()}
        >
          {busy ? <Spinner /> : <Check size={16} />}
          {busy ? "Importing..." : `Import ${validRows.length || ""} learner${validRows.length === 1 ? "" : "s"}`}
        </button>
      </div>
    </Modal>
  );
}
