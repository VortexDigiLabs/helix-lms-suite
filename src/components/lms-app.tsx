"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  CloudCheck,
  Command,
  Eye,
  Globe,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  UsersRound,
  X,
  HardDriveDownload,
  Route,
  type LucideIcon,
} from "lucide-react";
import type { Backup, Company, Course, Enrollment, Learner, LearningTrack, Resource, View, WorkspaceData } from "@/lib/types";
import {
  bulkImportLearners,
  createBackupSnapshot,
  deleteBackup,
  deleteCompany,
  deleteCourse,
  deleteEnrollment,
  deleteLearner,
  deleteTrack,
  enrollLearnersInCourse,
  getBackupJson,
  loadWorkspaceState,
  removeCompanyLogo,
  resetWorkspace,
  restoreWorkspaceFromBackup,
  saveCompany,
  saveCourse,
  saveLearner,
  saveTrack,
  toggleLessonCompletion,
  updateWorkspaceSettings,
  uploadCompanyLogo,
  uploadMediaFile,
  upsertScormAttempt,
  type CsvLearnerInput,
} from "@/lib/client-store";
import { BrandMark } from "./illustrations";
import { Avatar, EmptyState, Modal, Spinner } from "./ui";
import { Dashboard, ActivityFeed } from "./dashboard";
import { BackupsView, CompaniesView, CoursesView, LearnersView, downloadFile } from "./resource-views";
import { ConfirmDialog, EnrollmentDialog, ResourceForm, SettingsDialog } from "./forms";
import { CompanyDetail, CourseDetail, LearnerDetail } from "./details";
import { TracksView, TrackForm } from "./tracks-view";
import { BrandingDialog } from "./branding";
import { CsvImportModal } from "./csv-import";
import { CertificateModal } from "./certificate";
import { LearnerPortal } from "./learner-portal";
import { AureliaMobilePortal } from "./aurelia-mobile-portal";
import { Icon3D, type Icon3DName } from "./icons-3d";
import { AURELIA_BRAND, AURELIA_STAFF_SEATS } from "@/lib/aurelia-demo-data";

type EditableResource = "companies" | "learners" | "courses" | "tracks";
type Dialog =
  | { type: "form"; resource: EditableResource; id?: string; companyId?: string }
  | { type: "course"; id: string; learnerId?: string; learnerMode?: boolean }
  | { type: "learner"; id: string }
  | { type: "company"; id: string }
  | { type: "enroll"; courseId?: string; learnerIds?: string[]; returnCourseId?: string }
  | { type: "branding"; id: string }
  | { type: "csvImport" }
  | { type: "certificate"; learner: Learner; company: Company | null; title: string; kind: "Course" | "Learning Track"; completedAt: string }
  | { type: "search" }
  | { type: "activity" }
  | { type: "help" }
  | { type: "settings" }
  | { type: "confirm"; title: string; description: string; label: string; danger?: boolean; onConfirm: () => Promise<void> }
  | null;

const navigation: { id: View; label: string; icon: LucideIcon; icon3d: Icon3DName }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, icon3d: "dashboard" },
  { id: "companies", label: "Companies", icon: Building2, icon3d: "companies" },
  { id: "learners", label: "Learners", icon: UsersRound, icon3d: "learners" },
  { id: "courses", label: "Courses", icon: BookOpen, icon3d: "courses" },
  { id: "tracks", label: "Learning tracks", icon: Route, icon3d: "tracks" },
  { id: "backup", label: "Backup", icon: HardDriveDownload, icon3d: "backup" },
];

export default function LmsApp({
  initialView = "dashboard",
  initialLearnerMode = false,
}: {
  initialView?: View;
  initialLearnerMode?: boolean;
}) {
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [view, setView] = useState<View>(initialView);
  const [previewLearnerId, setPreviewLearnerId] = useState<string | null>(
    initialLearnerMode ? AURELIA_STAFF_SEATS[0].id : null
  );
  const [dialog, setDialog] = useState<Dialog>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [popover, setPopover] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; error?: boolean; key: number } | null>(null);
  const [lastRead, setLastRead] = useState(0);

  useEffect(() => {
    const loaded = loadWorkspaceState();
    setData(loaded);
    try {
      setLastRead(Number(localStorage.getItem(`lms-read-${loaded.workspace.id}`) || "0"));
    } catch {
      setLastRead(0);
    }
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4800);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPopover(null);
        setDialog({ type: "search" });
      }
      if (e.key === "Escape") {
        setPopover(null);
        setMobileOpen(false);
      }
    };
    const onPop = () => {
      const value = new URL(window.location.href).searchParams.get("view") as View;
      setView(navigation.some((n) => n.id === value) ? value : "dashboard");
      setDialog(null);
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-popover]")) setPopover(null);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  if (!data) {
    return (
      <div className="loading-screen" aria-label="Loading workspace">
        <div className="loading-sidebar"><span /><span /><span /><span /><span /></div>
        <div className="loading-main">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-hero" />
          <div className="loading-stat-grid"><div className="skeleton skeleton-stat" /><div className="skeleton skeleton-stat" /><div className="skeleton skeleton-stat" /><div className="skeleton skeleton-stat" /></div>
        </div>
      </div>
    );
  }

  const name = data.user?.name || "Alex Morgan";
  const unread = data.activities.filter((a) => new Date(a.createdAt).getTime() > lastRead).length;

  function notify(message: string, error = false) {
    setToast({ message, error, key: Date.now() });
  }

  function navigate(next: View) {
    setView(next);
    window.history.pushState(null, "", next === "dashboard" ? "/" : `/?view=${next}`);
    setMobileOpen(false);
    setPopover(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function open(next: Dialog) {
    setPopover(null);
    setMobileOpen(false);
    setDialog(next);
  }

  const close = () => setDialog(null);

  function markRead() {
    const now = Date.now();
    setLastRead(now);
    try {
      localStorage.setItem(`lms-read-${data!.workspace.id}`, String(now));
    } catch {
      /* ignore */
    }
  }

  async function save(resource: EditableResource, values: Record<string, unknown>, id?: string) {
    setPending(true);
    try {
      let next: WorkspaceData;
      if (resource === "companies") next = saveCompany(data!, values, id);
      else if (resource === "learners") next = saveLearner(data!, values, id);
      else if (resource === "courses") next = saveCourse(data!, values, id);
      else next = saveTrack(data!, values, id);

      setData(next);
      close();
      notify(
        id
          ? "Changes saved locally."
          : resource === "tracks"
            ? "Learning track created."
            : resource === "courses"
              ? "Course created."
              : resource === "companies"
                ? "Company added to your workspace."
                : "Learner added and track courses synced."
      );
    } finally {
      setPending(false);
    }
  }

  function confirmDelete(resource: Resource, id: string, label: string) {
    const noun =
      resource === "companies" ? "company" : resource === "learners" ? "learner" : resource === "courses" ? "course" : resource === "tracks" ? "track" : "enrollment";

    let description = "";
    if (resource === "companies") {
      const affectedLearners = data!.learners.filter((l) => l.companyId === id).length;
      description = `“${label}” and its uploaded logo will be removed. ${affectedLearners} linked learner${affectedLearners === 1 ? "" : "s"} will stay in the workspace as independent learners.`;
    } else if (resource === "courses") {
      const affectedEnrollments = data!.enrollments.filter((e) => e.courseId === id).length;
      const affectedTracks = data!.tracks.filter((t) => t.courseIds.includes(id)).length;
      description = `“${label}” will be permanently removed along with ${affectedEnrollments} enrollment${affectedEnrollments === 1 ? "" : "s"}${affectedTracks ? ` and unlinked from ${affectedTracks} learning track${affectedTracks === 1 ? "" : "s"}` : ""}.`;
    } else if (resource === "tracks") {
      const affectedLearners = data!.learners.filter((l) => l.trackId === id).length;
      description = `“${label}” will be removed. ${affectedLearners} assigned learner${affectedLearners === 1 ? "" : "s"} will keep their existing course progress, but the track assignment will be cleared.`;
    } else if (resource === "learners") {
      const affectedEnrollments = data!.enrollments.filter((e) => e.learnerId === id).length;
      const reports = data!.learners.filter((l) => l.managerId === id).length;
      description = `“${label}” and ${affectedEnrollments} enrollment${affectedEnrollments === 1 ? "" : "s"} will be permanently removed.${reports ? ` ${reports} direct report${reports === 1 ? "" : "s"} will have their manager cleared.` : ""}`;
    } else {
      description = `This will remove ${label} and its saved progress. You can re-enrol the learner later.`;
    }

    open({
      type: "confirm",
      title: resource === "enrollments" ? "Remove this enrollment?" : `Delete this ${noun}?`,
      description,
      label: resource === "enrollments" ? "Remove enrollment" : `Delete ${noun}`,
      onConfirm: async () => {
        setPending(true);
        try {
          let next: WorkspaceData;
          if (resource === "companies") next = await deleteCompany(data!, id);
          else if (resource === "learners") next = deleteLearner(data!, id);
          else if (resource === "courses") next = deleteCourse(data!, id);
          else if (resource === "tracks") next = deleteTrack(data!, id);
          else next = deleteEnrollment(data!, id);

          if (previewLearnerId && !next.learners.some((l) => l.id === previewLearnerId)) {
            setPreviewLearnerId(null);
          }
          setData(next);
          close();
          notify(`${noun[0].toUpperCase() + noun.slice(1)} removed.`);
        } finally {
          setPending(false);
        }
      },
    });
  }

  async function toggleLesson(enrollment: Enrollment, lessonId: string, completed: boolean) {
    setPending(true);
    try {
      const { next, updated } = toggleLessonCompletion(data!, enrollment.id, lessonId, completed);
      setData(next);
      notify(
        completed
          ? updated.progress === 100
            ? "Course completed! White-label certificate is now ready."
            : "Lesson completed."
          : "Lesson marked incomplete."
      );
    } finally {
      setPending(false);
    }
  }

  function handleScormCommit(payload: {
    enrollmentId: string;
    learnerId: string;
    courseId: string;
    lessonId: string;
    packageId: string;
    status: string;
    scoreRaw: number | null;
    sessionTimeSeconds: number;
    cmiData: Record<string, unknown>;
  }) {
    setData((prev) => (prev ? upsertScormAttempt(prev, payload) : prev));
  }

  async function handleUploadMedia(file: File) {
    setPending(true);
    try {
      const result = await uploadMediaFile(data!, file);
      setData(result.next);
      notify(`${file.name} stored in IndexedDB.`);
      return result;
    } finally {
      setPending(false);
    }
  }

  async function handleBulkImport(rows: CsvLearnerInput[]) {
    setPending(true);
    try {
      const result = bulkImportLearners(data!, rows);
      setData(result.next);
      notify(
        `Imported ${result.importedCount} learner${result.importedCount === 1 ? "" : "s"} (${result.autoEnrolledCount} track enrollments created${result.skippedCount ? `, ${result.skippedCount} skipped` : ""}).`
      );
      return result;
    } finally {
      setPending(false);
    }
  }

  async function downloadBackup(id?: string) {
    const json = await getBackupJson(data!, id);
    downloadFile(json, `helix-lms-backup-${new Date().toISOString().slice(0, 10)}.json`);
  }

  async function createBackup() {
    setBackupBusy(true);
    try {
      const { next, jsonText } = await createBackupSnapshot(data!);
      setData(next);
      downloadFile(jsonText, `helix-lms-backup-${new Date().toISOString().slice(0, 10)}.json`);
      notify("Full JSON backup (including IndexedDB assets) downloaded and saved.");
    } catch (e) {
      notify((e as Error).message, true);
    } finally {
      setBackupBusy(false);
    }
  }

  function confirmRestore(backup?: Backup, importedData?: unknown, filename?: string) {
    open({
      type: "confirm",
      title: "Restore your learning workspace?",
      description: `“${backup?.name || filename}” will replace your current companies, learners, courses, progress, and IndexedDB media assets. A safety snapshot will be saved first.`,
      label: "Restore workspace",
      danger: false,
      onConfirm: async () => {
        setPending(true);
        try {
          const restored = await restoreWorkspaceFromBackup(data!, {
            backupId: backup?.id,
            importedPayload: importedData,
          });
          setData(restored);
          close();
          notify("Workspace and IndexedDB assets restored.");
        } finally {
          setPending(false);
        }
      },
    });
  }

  function enterLearnerView(learnerId: string) {
    setDialog(null);
    setPopover(null);
    setPreviewLearnerId(learnerId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openCertificateModal(
    learner: Learner,
    title: string,
    kind: "Course" | "Learning Track",
    completedAt: string
  ) {
    const company = data!.companies.find((c) => c.id === learner.companyId) || null;
    open({ type: "certificate", learner, company, title, kind, completedAt });
  }

  const createCourse = () => open({ type: "form", resource: "courses" });
  const openCourse = (course: Course, learnerId?: string, learnerMode = false) =>
    open({ type: "course", id: course.id, learnerId, learnerMode });
  const openLearner = (learner: Learner) => open({ type: "learner", id: learner.id });
  const openCompany = (company: Company) => open({ type: "company", id: company.id });
  const unenroll = (enrollment: Enrollment) =>
    confirmDelete(
      "enrollments",
      enrollment.id,
      `${data.learners.find((l) => l.id === enrollment.learnerId)?.name || "the learner"}'s enrollment in ${data.courses.find((c) => c.id === enrollment.courseId)?.title || "this course"}`
    );

  // Build active modal
  let modal: ReactNode = null;
  if (dialog?.type === "form") {
    const existing = data[dialog.resource].find((row) => row.id === dialog.id);
    const noun = dialog.resource === "companies" ? "company" : dialog.resource === "learners" ? "learner" : dialog.resource === "tracks" ? "track" : "course";
    modal = (
      <Modal
        key={`${dialog.resource}-${dialog.id || "new"}`}
        title={dialog.id ? `Edit ${noun}` : dialog.resource === "companies" ? "Add a corporate client" : dialog.resource === "learners" ? "Add a learner" : dialog.resource === "tracks" ? "Create learning track" : "Create a course"}
        description={dialog.resource === "courses" ? "Build text, video, PDF, presentation, or SCORM lessons." : dialog.resource === "companies" ? "Add a corporate tenant with custom branding." : "Enter employee details and assign a learning track."}
        onClose={close}
        wide={dialog.resource === "courses" || dialog.resource === "tracks"}
      >
        {dialog.resource === "tracks" ? (
          <TrackForm
            track={existing as LearningTrack | undefined}
            data={data}
            onClose={close}
            onSubmit={(values) => save("tracks", values, dialog.id)}
          />
        ) : (
          <ResourceForm
            resource={dialog.resource}
            existing={existing as Company | Learner | Course | undefined}
            data={data}
            initialCompanyId={dialog.companyId}
            onClose={close}
            onUploadMedia={handleUploadMedia}
            onSubmit={(values) => save(dialog.resource, values, dialog.id)}
          />
        )}
      </Modal>
    );
  }
  if (dialog?.type === "course") {
    const course = data.courses.find((c) => c.id === dialog.id);
    if (course) {
      modal = (
        <CourseDetail
          key={`${course.id}-${dialog.learnerId || "admin"}`}
          course={course}
          data={data}
          initialLearnerId={dialog.learnerId}
          learnerMode={dialog.learnerMode}
          onClose={close}
          onEdit={() => open({ type: "form", resource: "courses", id: course.id })}
          onDelete={() => confirmDelete("courses", course.id, course.title)}
          onEnroll={() => open({ type: "enroll", courseId: course.id, returnCourseId: course.id })}
          onToggleLesson={toggleLesson}
          onScormCommit={handleScormCommit}
          onUnenroll={unenroll}
          onOpenCertificate={openCertificateModal}
        />
      );
    }
  }
  if (dialog?.type === "learner") {
    const learner = data.learners.find((l) => l.id === dialog.id);
    if (learner) {
      modal = (
        <LearnerDetail
          learner={learner}
          data={data}
          onClose={close}
          onEdit={() => open({ type: "form", resource: "learners", id: learner.id })}
          onDelete={() => confirmDelete("learners", learner.id, learner.name)}
          onEnroll={() => open({ type: "enroll", learnerIds: [learner.id] })}
          onCourse={(id) => open({ type: "course", id, learnerId: learner.id })}
          onUnenroll={unenroll}
          onPreviewAsLearner={enterLearnerView}
          onOpenCertificate={openCertificateModal}
        />
      );
    }
  }
  if (dialog?.type === "company") {
    const company = data.companies.find((c) => c.id === dialog.id);
    if (company) {
      modal = (
        <CompanyDetail
          company={company}
          data={data}
          onClose={close}
          onEdit={() => open({ type: "form", resource: "companies", id: company.id })}
          onDelete={() => confirmDelete("companies", company.id, company.name)}
          onLearner={openLearner}
          onAddLearner={() => open({ type: "form", resource: "learners", companyId: company.id })}
          onBranding={() => open({ type: "branding", id: company.id })}
          onPreviewAsLearner={enterLearnerView}
        />
      );
    }
  }
  if (dialog?.type === "branding") {
    const company = data.companies.find((c) => c.id === dialog.id);
    if (company) {
      modal = (
        <BrandingDialog
          company={company}
          onClose={close}
          onSaveColours={async (companyId, primary, accent) => {
            const next = saveCompany(data, { brandPrimary: primary, brandAccent: accent }, companyId);
            setData(next);
            notify(`Updated brand colours for ${company.name}.`);
          }}
          onUploadLogo={async (companyId, file) => {
            const next = await uploadCompanyLogo(data, companyId, file);
            setData(next);
            notify(`Logo saved to IndexedDB for ${company.name}.`);
          }}
          onRemoveLogo={async (companyId) => {
            const next = await removeCompanyLogo(data, companyId);
            setData(next);
            notify(`Logo removed for ${company.name}.`);
          }}
        />
      );
    }
  }
  if (dialog?.type === "csvImport") {
    modal = <CsvImportModal data={data} onClose={close} onImport={handleBulkImport} />;
  }
  if (dialog?.type === "certificate") {
    modal = (
      <CertificateModal
        learner={dialog.learner}
        company={dialog.company}
        achievementTitle={dialog.title}
        achievementKind={dialog.kind}
        completedAt={dialog.completedAt}
        onClose={close}
      />
    );
  }
  if (dialog?.type === "confirm") {
    modal = <ConfirmDialog {...dialog} onClose={close} />;
  }
  if (dialog?.type === "enroll") {
    modal = (
      <EnrollmentDialog
        data={data}
        courseId={dialog.courseId}
        learnerIds={dialog.learnerIds}
        onClose={close}
        onSubmit={async (courseId, ids) => {
          setPending(true);
          try {
            const { next, added } = enrollLearnersInCourse(data, courseId, ids);
            setData(next);
            open(dialog.returnCourseId ? { type: "course", id: dialog.returnCourseId } : null);
            notify(`${added} learner${added === 1 ? " is" : "s are"} enrolled.`);
          } finally {
            setPending(false);
          }
        }}
      />
    );
  }
  if (dialog?.type === "settings") {
    modal = (
      <SettingsDialog
        data={data}
        onClose={close}
        onSubmit={async (values) => {
          const next = updateWorkspaceSettings(data, values as { name?: string; workspaceName?: string });
          setData(next);
          close();
          notify("Workspace settings updated.");
        }}
      />
    );
  }
  if (dialog?.type === "activity") {
    modal = (
      <Modal title="Workspace activity" description="Recent enrolments, completions, uploads, and backups." onClose={close} wide>
        <ActivityFeed activities={data.activities} />
      </Modal>
    );
  }
  if (dialog?.type === "search") {
    modal = (
      <GlobalSearch
        data={data}
        onClose={close}
        onCourse={(c) => openCourse(c)}
        onLearner={openLearner}
        onCompany={openCompany}
      />
    );
  }
  if (dialog?.type === "help") {
    modal = (
      <Modal title="Helix LMS Suite Guide" description="100% client-side storage using IndexedDB + LocalStorage." onClose={close}>
        <div className="help-intro">
          <span className="feature-icon mint"><GraduationCap size={27} /></span>
          <p>Onboard multiple corporate clients, apply custom logos & colours, bulk import employees via CSV, deliver mixed media & sandboxed SCORM, and issue white-labelled certificates.</p>
        </div>
        <div className="help-faq">
          {[
            { q: "Where are logos, PDFs, and SCORM packages stored?", a: "All binary files (PNG/SVG logos, PDFs, videos, presentations, and extracted SCORM ZIP files) are stored locally in IndexedDB to avoid the 5 MB localStorage limit. Metadata stays fast in localStorage." },
            { q: "How do I preview a client's white-labelled portal?", a: "Use the Switch to Learner View selector in the top bar, or open any Company or Learner profile and click Preview Learner View." },
            { q: "Are backups portable across computers?", a: "Yes! Visit Backup to download a JSON v2 file that embeds both your workspace metadata and all IndexedDB binary assets." },
          ].map((faq, i) => (
            <details key={faq.q} open={i === 0}>
              <summary>{faq.q}<ChevronDown size={15} /></summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
        <div className="modal-footer">
          <button className="button secondary" onClick={() => { navigate("backup"); close(); }}>Go to Backup<ArrowRight size={14} /></button>
        </div>
      </Modal>
    );
  }

  // --- White-Labelled Learner Portal View (Stripped of Admin Nav) ---
  const activePreviewLearner = previewLearnerId ? data.learners.find((l) => l.id === previewLearnerId) || null : null;
  if (activePreviewLearner) {
    const company = data.companies.find((c) => c.id === activePreviewLearner.companyId) || null;
    if (company?.id === AURELIA_BRAND.companyId) {
      return (
        <>
          <AureliaMobilePortal
            learner={activePreviewLearner}
            learners={data.learners.filter((l) => l.companyId === AURELIA_BRAND.companyId)}
            enrollments={data.enrollments.filter((e) => e.courseId === AURELIA_BRAND.courseId)}
            onSelectLearner={(id) => setPreviewLearnerId(id)}
            onSyncLesson={(learnerId, lessonId, completed) => {
              setData((curr) => {
                if (!curr) return curr;
                const enr = curr.enrollments.find(
                  (e) => e.learnerId === learnerId && e.courseId === AURELIA_BRAND.courseId
                );
                if (!enr) return curr;
                if (enr.completedLessonIds.includes(lessonId) === completed) return curr;
                return toggleLessonCompletion(curr, enr.id, lessonId, completed).next;
              });
            }}
            onExitLearnerView={() => setPreviewLearnerId(null)}
          />
          {toast && (
            <div key={toast.key} className={`toast ${toast.error ? "error-toast" : ""}`} role="status" aria-live="polite">
              {toast.error ? <CircleHelp size={19} /> : <span className="toast-check"><Check size={14} /></span>}
              <span>{toast.message}</span>
              <button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15} /></button>
            </div>
          )}
        </>
      );
    }
    return (
      <>
        <LearnerPortal
          learner={activePreviewLearner}
          company={company}
          data={data}
          onExitLearnerView={() => setPreviewLearnerId(null)}
          onOpenCourse={(course) => openCourse(course, activePreviewLearner.id, true)}
          onOpenCertificate={(title, kind, completedAt) => openCertificateModal(activePreviewLearner, title, kind, completedAt)}
        />
        {modal}
        {toast && (
          <div key={toast.key} className={`toast ${toast.error ? "error-toast" : ""}`} role="status" aria-live="polite">
            {toast.error ? <CircleHelp size={19} /> : <span className="toast-check"><Check size={14} /></span>}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15} /></button>
          </div>
        )}
      </>
    );
  }

  function accountMenu() {
    return (
      <div className="popover-menu account-menu">
        <div className="popover-user">
          <strong>{name}</strong>
          <span>{data!.user?.email || "Local Admin · Zero-Cost Mode"}</span>
        </div>
        <button onClick={() => open({ type: "settings" })}><Settings2 size={16} />Workspace settings</button>
        <button
          onClick={() =>
            open({
              type: "confirm",
              title: "Reset workspace to demo data?",
              description: "This reloads the sample corporate clients, tracks, and learners. Export a backup first if you want to keep your current data.",
              label: "Reset demo data",
              danger: false,
              onConfirm: async () => {
                const fresh = resetWorkspace(true, "Agency Master Workspace", name, data!.user?.email || "admin@agency-lms.local");
                setData(fresh);
                close();
                notify("Demo workspace restored.");
              },
            })
          }
        >
          <RotateCcw size={16} />Reset demo workspace
        </button>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <button className="brand" onClick={() => navigate("dashboard")} aria-label="Helix LMS Suite dashboard">
          <BrandMark />
          <span>
            <strong className="ld-wordmark-amber">HELIX LMS SUITE</strong>
            <small className="ld-wordmark-teal">LD CONTENT SOLUTIONS</small>
          </span>
        </button>
        <div className="workspace-switcher" data-popover>
          <button onClick={() => setPopover(popover === "workspace" ? null : "workspace")} aria-expanded={popover === "workspace"}>
            <span className="workspace-icon"><Building2 size={17} /></span>
            <span>{data.workspace.name}<small>Local IndexedDB storage</small></span>
            <ChevronsUpDown size={14} />
          </button>
          {popover === "workspace" && (
            <div className="popover-menu workspace-menu">
              <div className="popover-user">
                <strong>{data.workspace.name}</strong>
                <span>100% Zero-Cost · Browser LocalStorage + IndexedDB</span>
              </div>
              <button onClick={() => open({ type: "settings" })}><Settings2 size={15} />Workspace settings</button>
              <button onClick={() => { navigate("backup"); }}><HardDriveDownload size={15} />Backup & restore</button>
            </div>
          )}
        </div>
        <div className="navigation-label">ADMIN WORKSPACE</div>
        <nav className="main-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              className={`nav-item ${view === item.id ? "active" : ""}`}
              aria-current={view === item.id ? "page" : undefined}
              key={item.id}
              onClick={() => navigate(item.id)}
            >
              <Icon3D name={item.icon3d} size={24} />
              <span>{item.label}</span>
              {item.id === "learners" && <span className="nav-count">{data.learners.length}</span>}
              {item.id === "courses" && <span className="nav-count">{data.courses.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="forever-card">
            <span className="forever-spark"><Sparkles size={20} strokeWidth={1.4} /></span>
            <h3>The Cedar Pilot<br />10 / 10 Seats Active</h3>
            <p>{AURELIA_BRAND.publicCredit}</p>
            <Link
              href="/"
              className="forever-label"
              style={{ textDecoration: "none", cursor: "pointer" }}
            >
              <span />Back to Hotel Site
            </Link>
          </div>
          <button className="help-button" onClick={() => open({ type: "help" })}>
            <CircleHelp size={18} strokeWidth={1.6} /><span>Help & guide</span><ArrowUpRight size={14} />
          </button>
          <div className="sidebar-profile" data-popover>
            <button onClick={() => setPopover(popover === "sidebar-account" ? null : "sidebar-account")} aria-label="Open account menu" aria-expanded={popover === "sidebar-account"}>
              <Avatar name={name} color="peach" />
              <span><strong>{name}</strong><small>Agency Admin</small></span>
              <MoreHorizontal size={18} />
            </button>
            {popover === "sidebar-account" && accountMenu()}
          </div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
            <div className="breadcrumbs">
              <span>Admin</span>
              <ChevronRight size={13} />
              <strong>{navigation.find((n) => n.id === view)?.label}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <Link
              href="/"
              className="button secondary small-button"
              style={{ textDecoration: "none" }}
            >
              <Globe size={14} />
              <span className="topbar-label-full">Hotel Website</span>
              <span className="topbar-label-short">Hotel</span>
            </Link>
            {data.learners.length > 0 && (
              <button
                type="button"
                className="button primary small-button"
                onClick={() => enterLearnerView(AURELIA_STAFF_SEATS[0].id)}
              >
                <Eye size={14} />
                <span className="topbar-label-full">Switch to Learner View</span>
                <span className="topbar-label-short">Learner View</span>
              </button>
            )}
            {data.learners.length > 0 && (
              <div className="select-button learner-view-switcher">
                <Eye size={14} />
                <select
                  aria-label="Preview another learner"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) enterLearnerView(e.target.value);
                  }}
                >
                  <option value="">Pick another learner...</option>
                  {data.companies.map((comp) => {
                    const compLearners = data.learners.filter((l) => l.companyId === comp.id);
                    if (!compLearners.length) return null;
                    return (
                      <optgroup key={comp.id} label={comp.name}>
                        {compLearners.map((l) => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                      </optgroup>
                    );
                  })}
                  {data.learners.some((l) => !l.companyId) && (
                    <optgroup label="Independent">
                      {data.learners
                        .filter((l) => !l.companyId)
                        .map((l) => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                    </optgroup>
                  )}
                </select>
                <ChevronDown size={13} />
              </div>
            )}
            <button className="global-search-trigger" onClick={() => open({ type: "search" })}>
              <Search size={16} /><span>Search anything...</span><kbd><Command size={11} />K</kbd>
            </button>
            <button className="icon-button topbar-help" aria-label="Help and resources" onClick={() => open({ type: "help" })}>
              <CircleHelp size={19} strokeWidth={1.6} />
            </button>
            <div className="notification-wrap" data-popover>
              <button
                className="icon-button notification-button"
                onClick={() => setPopover(popover === "notifications" ? null : "notifications")}
                aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
                aria-expanded={popover === "notifications"}
              >
                <Bell size={19} strokeWidth={1.65} />
                {unread > 0 && <span className="notification-dot" />}
              </button>
              {popover === "notifications" && (
                <div className="popover-menu notification-menu">
                  <div className="notification-heading">
                    <h3>Your workspace, in motion.</h3>
                    <button className="icon-button" aria-label="Mark all notifications as read" title="Mark all as read" onClick={markRead}>
                      <CheckCheck size={18} />
                    </button>
                  </div>
                  <ActivityFeed activities={data.activities.slice(0, 5)} compact />
                  <button className="notification-view-all" onClick={() => { markRead(); open({ type: "activity" }); }}>
                    View all activity<ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
            <span className="topbar-divider" />
            <div className="topbar-account" data-popover>
              <button onClick={() => setPopover(popover === "account" ? null : "account")} aria-label="Your account" aria-expanded={popover === "account"}>
                <Avatar name={name} color="peach" />
                <ChevronDown size={12} />
              </button>
              {popover === "account" && accountMenu()}
            </div>
          </div>
        </header>

        <main className="main-content">
          {view === "dashboard" && (
            <Dashboard
              data={data}
              navigate={navigate}
              openCourse={(c) => openCourse(c)}
              createCourse={createCourse}
              showActivity={() => open({ type: "activity" })}
            />
          )}
          {view === "companies" && (
            <CompaniesView
              data={data}
              onCreate={() => open({ type: "form", resource: "companies" })}
              onOpen={openCompany}
              onEdit={(company) => open({ type: "form", resource: "companies", id: company.id })}
              onDelete={(company) => confirmDelete("companies", company.id, company.name)}
              onBrand={(company) => open({ type: "branding", id: company.id })}
            />
          )}
          {view === "learners" && (
            <LearnersView
              data={data}
              onCreate={() => open({ type: "form", resource: "learners" })}
              onImportCsv={() => open({ type: "csvImport" })}
              onOpen={openLearner}
              onEdit={(learner) => open({ type: "form", resource: "learners", id: learner.id })}
              onDelete={(learner) => confirmDelete("learners", learner.id, learner.name)}
              onEnroll={(ids) => open({ type: "enroll", learnerIds: ids })}
            />
          )}
          {view === "courses" && (
            <CoursesView
              data={data}
              onCreate={createCourse}
              onOpen={(c) => openCourse(c)}
              onEdit={(course) => open({ type: "form", resource: "courses", id: course.id })}
              onDelete={(course) => confirmDelete("courses", course.id, course.title)}
            />
          )}
          {view === "tracks" && (
            <TracksView
              data={data}
              onCreate={() => open({ type: "form", resource: "tracks" })}
              onEdit={(track) => open({ type: "form", resource: "tracks", id: track.id })}
              onDelete={(track) => confirmDelete("tracks", track.id, track.name)}
            />
          )}
          {view === "backup" && (
            <BackupsView
              data={data}
              busy={backupBusy}
              onCreate={() => void createBackup()}
              onImport={(content, filename) => confirmRestore(undefined, content, filename)}
              onRestore={(backup) => confirmRestore(backup)}
              onDelete={(backup) =>
                open({
                  type: "confirm",
                  title: "Delete this saved backup?",
                  description: `“${backup.name}” will be removed from IndexedDB backup history. Your active workspace won't be affected.`,
                  label: "Delete backup",
                  onConfirm: async () => {
                    const next = await deleteBackup(data, backup.id);
                    setData(next);
                    close();
                    notify("Backup snapshot removed.");
                  },
                })
              }
              onDownload={(id) => {
                void downloadBackup(id)
                  .then(() => notify("Your backup is downloaded."))
                  .catch((e) => notify((e as Error).message, true));
              }}
            />
          )}

          <footer className="main-footer">
            <span>
              Helix LMS Suite ·{" "}
              <a href="https://ldcontentsolutions.com/" target="_blank" rel="noreferrer" className="text-button">
                LD Content Solutions
              </a>{" "}
              · Northriding · 065 145 8847 · ldcontentsolutions@gmail.com
            </span>
            <span className={`save-status ${pending ? "saving" : ""}`}>
              {pending ? <Spinner /> : <CloudCheck size={14} />}
              {pending ? "Saving to browser storage..." : "All changes saved locally"}
            </span>
          </footer>
        </main>
      </div>

      {modal}
      {toast && (
        <div key={toast.key} className={`toast ${toast.error ? "error-toast" : ""}`} role="status" aria-live="polite">
          {toast.error ? <CircleHelp size={19} /> : <span className="toast-check"><Check size={14} /></span>}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15} /></button>
        </div>
      )}
    </div>
  );
}

function GlobalSearch({
  data,
  onClose,
  onCourse,
  onCompany,
  onLearner,
}: {
  data: WorkspaceData;
  onClose: () => void;
  onCourse: (course: Course) => void;
  onCompany: (company: Company) => void;
  onLearner: (learner: Learner) => void;
}) {
  const [query, setQuery] = useState("");
  const term = query.toLowerCase();
  const courses = data.courses.filter((c) => `${c.title} ${c.category}`.toLowerCase().includes(term)).slice(0, 4);
  const companies = data.companies.filter((c) => `${c.name} ${c.industry}`.toLowerCase().includes(term)).slice(0, 3);
  const learners = data.learners.filter((l) => `${l.name} ${l.email} ${l.employeeNumber}`.toLowerCase().includes(term)).slice(0, 4);

  return (
    <Modal title="Quick search" onClose={onClose} className="search-modal">
      <div className="command-input">
        <Search size={20} />
        <input
          placeholder="Search courses, companies, learners, or employee numbers..."
          value={query}
          aria-label="Search your workspace"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              if (courses[0]) onCourse(courses[0]);
              else if (companies[0]) onCompany(companies[0]);
              else if (learners[0]) onLearner(learners[0]);
            }
          }}
        />
        <kbd>esc</kbd>
      </div>
      <div className="search-results">
        {!!courses.length && (
          <section>
            <h3>COURSES</h3>
            {courses.map((course) => (
              <button key={course.id} onClick={() => onCourse(course)}>
                <span className={`stat-icon ${course.color}`}><BookOpen size={17} /></span>
                <span><strong>{course.title}</strong><small>{course.category} · {course.lessons.length} lessons</small></span>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </section>
        )}
        {!!companies.length && (
          <section>
            <h3>COMPANIES</h3>
            {companies.map((company) => (
              <button key={company.id} onClick={() => onCompany(company)}>
                <span className={`stat-icon ${company.color}`}><Building2 size={17} /></span>
                <span><strong>{company.name}</strong><small>{company.industry}</small></span>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </section>
        )}
        {!!learners.length && (
          <section>
            <h3>LEARNERS</h3>
            {learners.map((learner) => (
              <button key={learner.id} onClick={() => onLearner(learner)}>
                <Avatar name={learner.name} color={learner.color} />
                <span><strong>{learner.name}</strong><small>{learner.email}{learner.employeeNumber ? ` · #${learner.employeeNumber}` : ""}</small></span>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </section>
        )}
        {!courses.length && !companies.length && !learners.length && (
          <EmptyState title="Nothing here by that name" description="Try another word, name, or employee number." />
        )}
      </div>
      <div className="search-footer">
        <span><ShieldCheck size={13} />Searching your local workspace</span>
        <span>↵ to open the first result</span>
      </div>
    </Modal>
  );
}
