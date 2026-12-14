"use client";
import { useRef, useState } from "react";
import {
  Palette,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Download,
  FileJson,
  FileSpreadsheet,
  Grid2X2,
  HardDrive,
  LayoutList,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UploadCloud,
  UsersRound,
  Briefcase,
  UserCheck,
  CheckCircle2,
} from "lucide-react";
import type { Backup, Company, Course, Learner, WorkspaceData } from "@/lib/types";
import {
  buildHrComplianceCsv,
  computeLearnerProgress,
  filterLearnersByHr,
  getManagersList,
  getUniqueDepartments,
  type CompletionFilter,
} from "@/lib/hr-report";
import { Avatar, Badge, EmptyState, Progress, formatDate, Spinner } from "./ui";
import { CourseCard } from "./course-card";
import { CompanyMark } from "./branding";
import { Icon3D } from "./icons-3d";

export function downloadFile(content: string, filename: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function SearchField({ value, setValue, placeholder }: { value: string; setValue: (value: string) => void; placeholder: string }) {
  return (
    <div className="search-field">
      <Search size={16} />
      <input aria-label={placeholder} value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} />
      {value && <button onClick={() => setValue("")} aria-label="Clear search">×</button>}
    </div>
  );
}

export function RowActions({ onEdit, onDelete, onView, onBrand }: { onEdit?: () => void; onDelete?: () => void; onView?: () => void; onBrand?: () => void }) {
  return (
    <details className="row-actions">
      <summary className="icon-button" aria-label="More actions"><MoreHorizontal size={19} /></summary>
      <div className="row-menu">
        {onBrand && <button onClick={(e) => { e.currentTarget.closest("details")?.removeAttribute("open"); onBrand(); }}><Palette size={14} />Branding and logo</button>}
        {onView && <button onClick={(e) => { e.currentTarget.closest("details")?.removeAttribute("open"); onView(); }}><ArrowUpRight size={15} />View details</button>}
        {onEdit && <button onClick={(e) => { e.currentTarget.closest("details")?.removeAttribute("open"); onEdit(); }}><Pencil size={14} />Edit details</button>}
        {onDelete && <button className="danger-text" onClick={(e) => { e.currentTarget.closest("details")?.removeAttribute("open"); onDelete(); }}><Trash2 size={14} />Delete</button>}
      </div>
    </details>
  );
}

function DirectoryHeading({ title, description, label, onCreate, children }: { title: string; description: string; label: string; onCreate: () => void; children?: React.ReactNode }) {
  return (
    <div className="page-heading">
      <div><h1>{title}</h1><p>{description}</p></div>
      <div className="heading-actions">
        {children}
        <button className="button primary" onClick={onCreate}><Plus size={17} />{label}</button>
      </div>
    </div>
  );
}

export function CompaniesView({
  data,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
  onBrand,
}: {
  data: WorkspaceData;
  onCreate: () => void;
  onOpen: (company: Company) => void;
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
  onBrand: (company: Company) => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [layout, setLayout] = useState("grid");
  const filtered = data.companies.filter(
    (company) =>
      `${company.name} ${company.industry} ${company.contactName}`.toLowerCase().includes(search.toLowerCase()) &&
      (status === "all" || company.status === status)
  );
  return (
    <div className="page-enter">
      <DirectoryHeading title="Companies" description="Different teams. A shared commitment to growth." label="Add company" onCreate={onCreate} />
      <div className="directory-summary">
        <Icon3D name="companies" size={48} />
        <div>
          <strong>{data.companies.length} companies, one learning community.</strong>
          <p>Apply custom logos and brand colours for every corporate client.</p>
        </div>
        <span className="outline-pill"><span className="tiny-dot" />{data.companies.filter((c) => c.status === "active").length} active companies</span>
      </div>
      <div className="resource-toolbar">
        <div className="filter-tabs">
          <button className={status === "all" ? "active" : ""} onClick={() => setStatus("all")}>All companies<span>{data.companies.length}</span></button>
          <button className={status === "active" ? "active" : ""} onClick={() => setStatus("active")}>Active</button>
          <button className={status === "paused" ? "active" : ""} onClick={() => setStatus("paused")}>Paused</button>
        </div>
        <div className="toolbar-right">
          <SearchField value={search} setValue={setSearch} placeholder="Search companies..." />
          <div className="layout-toggle">
            <button aria-label="Grid view" className={layout === "grid" ? "active" : ""} onClick={() => setLayout("grid")}><Grid2X2 size={16} /></button>
            <button aria-label="List view" className={layout === "list" ? "active" : ""} onClick={() => setLayout("list")}><LayoutList size={17} /></button>
          </div>
        </div>
      </div>
      {!filtered.length ? (
        <div className="panel">
          <EmptyState
            title={search || status !== "all" ? "No companies found" : "Make room for your first team"}
            description={search || status !== "all" ? "Try another name or adjust your filters." : "Add a company to organize its learners and track their growth."}
            action={!search && status === "all" ? "Add a company" : "Clear filters"}
            onAction={!search && status === "all" ? onCreate : () => { setSearch(""); setStatus("all"); }}
          />
        </div>
      ) : (
        <div className={`company-grid ${layout === "list" ? "company-list" : ""}`}>
          {filtered.map((company) => {
            const learners = data.learners.filter((l) => l.companyId === company.id);
            const enrollments = data.enrollments.filter((e) => learners.some((l) => l.id === e.learnerId));
            const progress = enrollments.length ? Math.round((enrollments.filter((e) => e.progress === 100).length / enrollments.length) * 100) : 0;
            return (
              <article className="company-card panel" key={company.id}>
                <div className="company-card-top">
                  <CompanyMark company={company} />
                  <RowActions onView={() => onOpen(company)} onEdit={() => onEdit(company)} onDelete={() => onDelete(company)} onBrand={() => onBrand(company)} />
                </div>
                <button className="company-title" onClick={() => onOpen(company)}>
                  <h2>{company.name}</h2>
                  <span>{company.industry}<ArrowUpRight size={14} /></span>
                </button>
                <div className="company-stat-row">
                  <span><UsersRound size={14} /><b>{learners.length}</b> learners</span>
                  <Badge status={company.status} />
                </div>
                <div className="company-progress">
                  <div><span>Course completion</span><b>{progress}%</b></div>
                  <Progress value={progress} />
                </div>
                <button className="company-card-footer" onClick={() => onOpen(company)}>
                  <div className="avatar-stack">
                    {learners.slice(0, 4).map((l) => <Avatar key={l.id} name={l.name} color={l.color} size="small" />)}
                    {!learners.length && <span className="muted">No learners yet</span>}
                  </div>
                  <span>View company<ArrowRight size={13} /></span>
                </button>
              </article>
            );
          })}
        </div>
      )}
      <div className="results-caption">Showing {filtered.length} of {data.companies.length} companies</div>
    </div>
  );
}

export function LearnersView({
  data,
  onCreate,
  onImportCsv,
  onOpen,
  onEdit,
  onDelete,
  onEnroll,
}: {
  data: WorkspaceData;
  onCreate: () => void;
  onImportCsv: () => void;
  onOpen: (learner: Learner) => void;
  onEdit: (learner: Learner) => void;
  onDelete: (learner: Learner) => void;
  onEnroll: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [companyId, setCompanyId] = useState("all");
  const [department, setDepartment] = useState("all");
  const [managerId, setManagerId] = useState("all");
  const [completionStatus, setCompletionStatus] = useState<CompletionFilter>("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const departments = getUniqueDepartments(data);
  const managers = getManagersList(data);

  const hrFiltered = filterLearnersByHr(data.learners, data, {
    companyId,
    department,
    managerId,
    completionStatus,
  });

  const filtered = hrFiltered.filter(
    (learner) =>
      `${learner.name} ${learner.email} ${learner.jobTitle} ${learner.department} ${learner.employeeNumber}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (status === "all" || learner.status === status)
  );

  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const currentPage = Math.min(page, pages);
  const displayed = filtered.slice((currentPage - 1) * 8, currentPage * 8);

  function exportHrCsv() {
    const csv = buildHrComplianceCsv(filtered, data);
    downloadFile(csv, `hr-compliance-report-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8");
  }

  function clearFilters() {
    setSearch("");
    setStatus("all");
    setCompanyId("all");
    setDepartment("all");
    setManagerId("all");
    setCompletionStatus("all");
    setPage(1);
  }

  return (
    <div className="page-enter">
      <DirectoryHeading title="Learners" description="Manage employees, bulk CSV onboarding, and HR compliance reporting." label="Add learner" onCreate={onCreate}>
        <button className="button secondary" onClick={onImportCsv}><FileSpreadsheet size={16} />Import CSV</button>
        <button className="button secondary" onClick={exportHrCsv}><Download size={16} />Export HR Report (CSV)</button>
      </DirectoryHeading>

      <div className="mini-stats">
        <div>
          <Icon3D name="learners" size={42} />
          <div><span>Matching learners</span><strong>{filtered.length}</strong></div>
        </div>
        <div>
          <Icon3D name="courses" size={42} />
          <div><span>In progress</span><strong>{filtered.filter((l) => computeLearnerProgress(l.id, data).status === "in_progress").length}</strong></div>
        </div>
        <div>
          <Icon3D name="completion" size={42} />
          <div><span>100% completed</span><strong>{filtered.filter((l) => computeLearnerProgress(l.id, data).status === "completed").length}</strong></div>
        </div>
      </div>

      <section className="panel directory-panel">
        <div className="resource-toolbar">
          <div className="filter-tabs">
            {["all", "active", "invited", "inactive"].map((item) => (
              <button key={item} className={status === item ? "active" : ""} onClick={() => { setStatus(item); setPage(1); }}>
                {item === "all" ? "All learners" : item[0].toUpperCase() + item.slice(1)}
                {item === "all" && <span>{data.learners.length}</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="table-toolbar hr-filter-bar">
          <SearchField value={search} setValue={(value) => { setSearch(value); setPage(1); }} placeholder="Search by name, email, or emp #..." />
          <div className="hr-select-group">
            <div className="select-button">
              <Building2 size={14} />
              <select aria-label="Filter by company" value={companyId} onChange={(e) => { setCompanyId(e.target.value); setPage(1); }}>
                <option value="all">All companies</option>
                {data.companies.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown size={13} />
            </div>
            <div className="select-button">
              <Briefcase size={14} />
              <select aria-label="Filter by department" value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>
                <option value="all">All departments</option>
                {departments.map((d) => <option value={d} key={d}>{d}</option>)}
              </select>
              <ChevronDown size={13} />
            </div>
            <div className="select-button">
              <UserCheck size={14} />
              <select aria-label="Filter by manager" value={managerId} onChange={(e) => { setManagerId(e.target.value); setPage(1); }}>
                <option value="all">All managers</option>
                {managers.map((m) => <option value={m.id} key={m.id}>{m.name}</option>)}
              </select>
              <ChevronDown size={13} />
            </div>
            <div className="select-button">
              <CheckCircle2 size={14} />
              <select aria-label="Filter by completion status" value={completionStatus} onChange={(e) => { setCompletionStatus(e.target.value as CompletionFilter); setPage(1); }}>
                <option value="all">All completion</option>
                <option value="completed">Completed (100%)</option>
                <option value="in_progress">In Progress</option>
                <option value="not_started">Not Started</option>
              </select>
              <ChevronDown size={13} />
            </div>
          </div>
        </div>

        {selected.length > 0 && (
          <div className="bulk-bar">
            <span><Check size={14} />{selected.length} learners selected</span>
            <button className="text-button green" onClick={() => onEnroll(selected)}>Enroll in a course<ArrowRight size={14} /></button>
            <button className="text-button" onClick={() => setSelected([])}>Clear</button>
          </div>
        )}

        {!displayed.length ? (
          <EmptyState
            title="No learners here just yet"
            description="Add a learner, import a CSV, or adjust your compliance filters."
            action={data.learners.length ? "Clear filters" : "Add your first learner"}
            onAction={data.learners.length ? clearFilters : onCreate}
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <input
                      type="checkbox"
                      aria-label="Select all learners on this page"
                      checked={displayed.length > 0 && displayed.every((l) => selected.includes(l.id))}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? Array.from(new Set([...selected, ...displayed.map((l) => l.id)]))
                            : selected.filter((id) => !displayed.some((l) => l.id === id))
                        )
                      }
                    />
                  </th>
                  <th>Learner</th>
                  <th>Company</th>
                  <th>Department & Manager</th>
                  <th>Courses & Track</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {displayed.map((learner) => {
                  const track = data.tracks.find((t) => t.id === learner.trackId);
                  const company = data.companies.find((c) => c.id === learner.companyId);
                  const manager = data.learners.find((m) => m.id === learner.managerId);
                  const stats = computeLearnerProgress(learner.id, data);
                  return (
                    <tr key={learner.id} className={selected.includes(learner.id) ? "selected-row" : ""}>
                      <td className="checkbox-cell">
                        <input
                          type="checkbox"
                          aria-label={`Select ${learner.name}`}
                          checked={selected.includes(learner.id)}
                          onChange={(e) => setSelected(e.target.checked ? [...selected, learner.id] : selected.filter((id) => id !== learner.id))}
                        />
                      </td>
                      <td>
                        <button className="person-cell" onClick={() => onOpen(learner)}>
                          <Avatar name={learner.name} color={learner.color} />
                          <span>
                            <strong>{learner.name}</strong>
                            <span>{learner.email}{learner.employeeNumber ? ` · #${learner.employeeNumber}` : ""}</span>
                          </span>
                        </button>
                      </td>
                      <td>
                        <span className="table-company">
                          {company && <CompanyMark company={company} size="sm" />}
                          {company?.name || "Independent"}
                        </span>
                      </td>
                      <td>
                        <span className="course-count">{learner.department || "Unassigned"}</span>
                        {manager && <span className="table-subline">Mgr: {manager.name}</span>}
                      </td>
                      <td>
                        <span className="course-count">{stats.enrolledCount} <span>courses</span></span>
                        {track && <span className="table-subline">{track.name}</span>}
                      </td>
                      <td>
                        <div className="table-progress">
                          <Progress value={stats.progress} />
                          <span>{stats.progress}%</span>
                        </div>
                      </td>
                      <td><Badge status={learner.status} /></td>
                      <td><RowActions onView={() => onOpen(learner)} onEdit={() => onEdit(learner)} onDelete={() => onDelete(learner)} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="table-pagination">
          <span>{filtered.length ? `${(currentPage - 1) * 8 + 1}–${Math.min(currentPage * 8, filtered.length)}` : "0"} of {filtered.length} learners</span>
          <div>
            <button className="button secondary small-button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={14} />Previous</button>
            <span className="page-number">{currentPage}</span>
            <button className="button secondary small-button" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Next<ChevronRight size={14} /></button>
          </div>
        </div>
      </section>
      <p className="bottom-note"><ShieldCheck size={14} />Learner data and binary assets are stored locally in your browser (LocalStorage + IndexedDB).</p>
    </div>
  );
}

export function CoursesView({
  data,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
}: {
  data: WorkspaceData;
  onCreate: () => void;
  onOpen: (course: Course) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [layout, setLayout] = useState("grid");
  const filtered = data.courses.filter(
    (course) =>
      `${course.title} ${course.description}`.toLowerCase().includes(search.toLowerCase()) &&
      (status === "all" || course.status === status) &&
      (category === "all" || course.category === category)
  );
  return (
    <div className="page-enter">
      <DirectoryHeading title="Courses" description="Knowledge worth sharing. Deliver text, video, PDF, presentations, and SCORM." label="New course" onCreate={onCreate} />
      <div className="resource-toolbar course-toolbar">
        <div className="filter-tabs">
          {["all", "published", "draft", "archived"].map((item) => (
            <button key={item} className={status === item ? "active" : ""} onClick={() => setStatus(item)}>
              {item === "all" ? "All courses" : item === "draft" ? "Drafts" : item[0].toUpperCase() + item.slice(1)}
              <span>{item === "all" ? data.courses.length : data.courses.filter((c) => c.status === item).length}</span>
            </button>
          ))}
        </div>
        <div className="layout-toggle">
          <button aria-label="Grid view" className={layout === "grid" ? "active" : ""} onClick={() => setLayout("grid")}><Grid2X2 size={16} /></button>
          <button aria-label="List view" className={layout === "list" ? "active" : ""} onClick={() => setLayout("list")}><LayoutList size={17} /></button>
        </div>
      </div>
      <div className="catalog-tools">
        <SearchField value={search} setValue={setSearch} placeholder="Find your next course..." />
        <div className="select-button">
          <select value={category} aria-label="Filter by category" onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {Array.from(new Set(data.courses.map((c) => c.category))).map((c) => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown size={14} />
        </div>
        <span className="catalog-count">{filtered.length} {filtered.length === 1 ? "course" : "courses"}</span>
      </div>
      {!filtered.length ? (
        <div className="panel">
          <EmptyState
            title={data.courses.length ? "No courses match just yet" : "Your next chapter starts here"}
            description={data.courses.length ? "Try another search or explore a different category." : "Turn your team's knowledge into their next learning opportunity."}
            action={data.courses.length ? "Clear filters" : "Create a course"}
            onAction={data.courses.length ? () => { setSearch(""); setStatus("all"); setCategory("all"); } : onCreate}
          />
        </div>
      ) : layout === "grid" ? (
        <div className="course-grid catalog-grid">{filtered.map((course) => <CourseCard key={course.id} course={course} data={data} onOpen={onOpen} />)}</div>
      ) : (
        <div className="panel table-scroll">
          <table>
            <thead><tr><th>Course</th><th>Category</th><th>Content</th><th>Learners</th><th>Status</th><th /></tr></thead>
            <tbody>
              {filtered.map((course) => (
                <tr key={course.id}>
                  <td><button className="person-cell" onClick={() => onOpen(course)}><span className={`stat-icon ${course.color}`}><BookOpen size={18} /></span><strong>{course.title}</strong></button></td>
                  <td>{course.category}</td>
                  <td>{course.lessons.length} lessons · {course.duration} min</td>
                  <td>{data.enrollments.filter((e) => e.courseId === course.id).length}</td>
                  <td><Badge status={course.status} /></td>
                  <td><RowActions onView={() => onOpen(course)} onEdit={() => onEdit(course)} onDelete={() => onDelete(course)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function BackupsView({
  data,
  busy,
  onCreate,
  onImport,
  onRestore,
  onDelete,
  onDownload,
}: {
  data: WorkspaceData;
  busy: boolean;
  onCreate: () => void;
  onImport: (data: unknown, name: string) => void;
  onRestore: (backup: Backup) => void;
  onDelete: (backup: Backup) => void;
  onDownload: (id?: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  async function readFile(file?: File) {
    if (!file) return;
    setError("");
    try {
      if (file.size > 100_000_000) throw new Error("Please choose a backup file smaller than 100 MB.");
      const content = JSON.parse(await file.text());
      if ((content.schemaVersion !== 1 && content.schemaVersion !== 2) || !Array.isArray(content.courses)) {
        throw new Error("Choose a valid Helix LMS Suite JSON backup.");
      }
      onImport(content, file.name);
    } catch (e) {
      setError(e instanceof SyntaxError ? "This file isn't valid JSON. Please choose a Helix LMS Suite backup." : (e as Error).message);
    }
    if (input.current) input.current.value = "";
  }

  return (
    <div className="page-enter">
      <div className="page-heading">
        <div><h1>Backup & restore</h1><p>Full zero-cost export & restore including IndexedDB logos, PDFs, presentations, and SCORM packages.</p></div>
        <span className="outline-pill"><span className="tiny-dot" />IndexedDB + LocalStorage</span>
      </div>
      <div className="backup-banner">
        <Icon3D name="backup" size={58} />
        <div>
          <h2>Your workspace, 100% portable.</h2>
          <p>Lightweight metadata stays fast in localStorage while all binary assets (logos, PDFs, SCORM ZIPs) live in IndexedDB and bundle cleanly into JSON backups.</p>
        </div>
        <HardDrive className="backup-decoration" size={85} strokeWidth={0.8} />
      </div>
      <div className="backup-grid">
        <section className="panel backup-option">
          <span className="feature-icon mint"><Download size={23} /></span>
          <h2>Export full workspace backup</h2>
          <p>Download a complete JSON copy of your companies, learners, courses, tracks, progress, and all IndexedDB binary assets.</p>
          <div className="backup-counts">
            <span><Building2 size={14} />{data.companies.length} companies</span>
            <span><UsersRound size={14} />{data.learners.length} learners</span>
            <span><BookOpen size={14} />{data.courses.length} courses</span>
            <span><HardDrive size={14} />{data.mediaAssets.length} binary assets</span>
          </div>
          <button className="button primary" disabled={busy} onClick={onCreate}>
            {busy ? <Spinner /> : <ArrowDownToLine size={16} />}
            {busy ? "Bundling backup..." : "Download backup"}
          </button>
          <span className="field-hint">JSON v2 format · Includes embedded IndexedDB assets & saves a local snapshot</span>
        </section>
        <section className="panel backup-option">
          <span className="feature-icon lavender"><UploadCloud size={23} /></span>
          <h2>Restore from backup file</h2>
          <p>Upload any Helix LMS Suite JSON backup to restore all tenants, branding, learners, courses, and media assets.</p>
          <div
            className={`upload-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); void readFile(e.dataTransfer.files[0]); }}
          >
            <UploadCloud size={24} />
            <button onClick={() => input.current?.click()}>Click to upload <span>or drag and drop</span></button>
            <span>Helix LMS Suite backup (.json), up to 100 MB</span>
            <input ref={input} type="file" accept="application/json,.json" className="visually-hidden" aria-label="Import workspace backup" onChange={(e) => void readFile(e.target.files?.[0])} />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </section>
      </div>
      <section className="panel backup-history">
        <div className="panel-heading">
          <div><h2>Backup history<span className="count-bubble">{data.backups.length}</span></h2><p>Saved snapshots stored in IndexedDB.</p></div>
          <ShieldCheck size={20} className="muted" />
        </div>
        {data.backups.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Backup</th><th>Created</th><th>Format</th><th /></tr></thead>
              <tbody>
                {data.backups.map((backup) => (
                  <tr key={backup.id}>
                    <td><span className="person-cell"><span className="file-icon"><FileJson size={21} /></span><strong>{backup.name}</strong></span></td>
                    <td>{formatDate(backup.createdAt)}<span className="table-subline">{new Date(backup.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span></td>
                    <td><span className="format-tag">JSON v2</span></td>
                    <td>
                      <div className="table-action-buttons">
                        <button className="icon-button" title="Download backup" aria-label={`Download ${backup.name}`} onClick={() => onDownload(backup.id)}><Download size={16} /></button>
                        <button className="button secondary small-button" onClick={() => onRestore(backup)}><RotateCcw size={14} />Restore</button>
                        <button className="icon-button danger-text" aria-label={`Delete ${backup.name}`} onClick={() => onDelete(backup)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Your safety net starts here" description="Download your first backup and a saved snapshot will appear here." />
        )}
      </section>
    </div>
  );
}
