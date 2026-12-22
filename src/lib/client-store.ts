import JSZip from "jszip";
import type {
  Activity,
  Backup,
  Company,
  Course,
  Enrollment,
  Learner,
  LearningTrack,
  Lesson,
  MediaAsset,
  ScormAttempt,
  ScormPackage,
  WorkspaceData,
} from "./types";
import { createEmptyWorkspace, createSeedWorkspace } from "./client-seed";
import {
  deleteBackupSnapshot,
  deleteMediaBlob,
  deleteScormFilesByPackage,
  exportIdbBundle,
  getBackupSnapshot,
  importIdbBundle,
  putBackupSnapshot,
  putMediaBlob,
  putScormFiles,
  type SerializedBinaryBundle,
  type StoredScormFile,
} from "./idb";

const STORAGE_KEY = "lms_workspace_state_v2_aurelia";

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso() {
  return new Date().toISOString();
}

export function loadWorkspaceState(): WorkspaceData {
  if (typeof window === "undefined") return createSeedWorkspace();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedWorkspace();
      saveWorkspaceState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as WorkspaceData;
    if (!parsed || !parsed.workspace || !Array.isArray(parsed.courses)) {
      const seeded = createSeedWorkspace();
      saveWorkspaceState(seeded);
      return seeded;
    }
    return {
      ...parsed,
      companies: Array.isArray(parsed.companies) ? parsed.companies : [],
      learners: Array.isArray(parsed.learners) ? parsed.learners : [],
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      tracks: Array.isArray(parsed.tracks) ? parsed.tracks : [],
      enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      backups: Array.isArray(parsed.backups) ? parsed.backups : [],
      mediaAssets: Array.isArray(parsed.mediaAssets) ? parsed.mediaAssets : [],
      scormPackages: Array.isArray(parsed.scormPackages) ? parsed.scormPackages : [],
      scormAttempts: Array.isArray(parsed.scormAttempts) ? parsed.scormAttempts : [],
    };
  } catch {
    const seeded = createSeedWorkspace();
    saveWorkspaceState(seeded);
    return seeded;
  }
}

export function saveWorkspaceState(data: WorkspaceData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // If localStorage is tight, trim activity log to the latest 30 entries and retry
    const trimmed: WorkspaceData = { ...data, activities: data.activities.slice(0, 30) };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }
}

function addActivity(data: WorkspaceData, type: string, title: string, description: string): Activity[] {
  const entry: Activity = {
    id: uid(),
    workspaceId: data.workspace.id,
    type,
    title,
    description,
    createdAt: nowIso(),
  };
  return [entry, ...data.activities].slice(0, 120);
}

function syncTrackEnrollmentsForLearner(data: WorkspaceData, learnerId: string, trackId: string | null): Enrollment[] {
  if (!trackId) return data.enrollments;
  const track = data.tracks.find((t) => t.id === trackId);
  if (!track) return data.enrollments;
  const next = [...data.enrollments];
  for (const courseId of track.courseIds) {
    const course = data.courses.find((c) => c.id === courseId && c.status === "published");
    if (!course) continue;
    const exists = next.some((e) => e.learnerId === learnerId && e.courseId === courseId);
    if (!exists) {
      next.push({
        id: uid(),
        workspaceId: data.workspace.id,
        learnerId,
        courseId,
        progress: 0,
        completedLessonIds: [],
        enrolledAt: nowIso(),
        completedAt: null,
      });
    }
  }
  return next;
}

function syncTrackEnrollmentsForTrack(data: WorkspaceData, track: LearningTrack): Enrollment[] {
  const assignedLearners = data.learners.filter((l) => l.trackId === track.id);
  let next = [...data.enrollments];
  for (const learner of assignedLearners) {
    for (const courseId of track.courseIds) {
      const course = data.courses.find((c) => c.id === courseId && c.status === "published");
      if (!course) continue;
      if (!next.some((e) => e.learnerId === learner.id && e.courseId === courseId)) {
        next.push({
          id: uid(),
          workspaceId: data.workspace.id,
          learnerId: learner.id,
          courseId,
          progress: 0,
          completedLessonIds: [],
          enrolledAt: nowIso(),
          completedAt: null,
        });
      }
    }
  }
  return next;
}

// --- Workspace & Auth (Local) ---
export function updateWorkspaceSettings(data: WorkspaceData, values: { name?: string; workspaceName?: string }): WorkspaceData {
  const next: WorkspaceData = {
    ...data,
    workspace: { ...data.workspace, name: String(values.workspaceName || data.workspace.name).trim() },
    user: data.user ? { ...data.user, name: String(values.name || data.user.name).trim() } : data.user,
  };
  saveWorkspaceState(next);
  return next;
}

export function resetWorkspace(sampleData: boolean, workspaceName: string, userName: string, userEmail: string): WorkspaceData {
  const next = sampleData
    ? { ...createSeedWorkspace(workspaceName), user: { id: uid(), name: userName, email: userEmail } }
    : createEmptyWorkspace(workspaceName, userName, userEmail);
  saveWorkspaceState(next);
  return next;
}

// --- Companies ---
export function saveCompany(data: WorkspaceData, values: Record<string, unknown>, id?: string): WorkspaceData {
  const hexRe = /^#[0-9a-fA-F]{6}$/;
  if (id) {
    const existing = data.companies.find((c) => c.id === id);
    if (!existing) throw new Error("Company not found.");
    const updated: Company = {
      ...existing,
      name: values.name !== undefined ? String(values.name).trim() : existing.name,
      industry: values.industry !== undefined ? String(values.industry) : existing.industry,
      website: values.website !== undefined ? String(values.website).trim() : existing.website,
      contactName: values.contactName !== undefined ? String(values.contactName).trim() : existing.contactName,
      email: values.email !== undefined ? String(values.email).trim() : existing.email,
      color: values.color !== undefined ? String(values.color) : existing.color,
      status: values.status !== undefined ? String(values.status) : existing.status,
      brandPrimary: typeof values.brandPrimary === "string" && hexRe.test(values.brandPrimary) ? values.brandPrimary : existing.brandPrimary,
      brandAccent: typeof values.brandAccent === "string" && hexRe.test(values.brandAccent) ? values.brandAccent : existing.brandAccent,
    };
    const next: WorkspaceData = {
      ...data,
      companies: data.companies.map((c) => (c.id === id ? updated : c)),
    };
    saveWorkspaceState(next);
    return next;
  }

  const name = String(values.name || "").trim();
  if (name.length < 2) throw new Error("Company name must be at least 2 characters.");
  const company: Company = {
    id: uid(),
    workspaceId: data.workspace.id,
    name,
    industry: String(values.industry || "Technology"),
    website: String(values.website || "").trim(),
    contactName: String(values.contactName || "").trim(),
    email: String(values.email || "").trim(),
    color: String(values.color || "mint"),
    status: String(values.status || "active"),
    brandPrimary: typeof values.brandPrimary === "string" && hexRe.test(values.brandPrimary) ? values.brandPrimary : "#35684f",
    brandAccent: typeof values.brandAccent === "string" && hexRe.test(values.brandAccent) ? values.brandAccent : "#e8f0df",
    logoAssetId: null,
    createdAt: nowIso(),
  };
  const next: WorkspaceData = {
    ...data,
    companies: [company, ...data.companies],
    activities: addActivity(data, "company", "A new company is on board", `${company.name} · ${company.industry}`),
  };
  saveWorkspaceState(next);
  return next;
}

export async function deleteCompany(data: WorkspaceData, id: string): Promise<WorkspaceData> {
  const company = data.companies.find((c) => c.id === id);
  if (company?.logoAssetId) {
    try {
      await deleteMediaBlob(company.logoAssetId);
    } catch {
      /* Ignore IDB cleanup error */
    }
  }
  const next: WorkspaceData = {
    ...data,
    companies: data.companies.filter((c) => c.id !== id),
    learners: data.learners.map((l) => (l.companyId === id ? { ...l, companyId: null } : l)),
    mediaAssets: company?.logoAssetId ? data.mediaAssets.filter((m) => m.id !== company.logoAssetId) : data.mediaAssets,
    activities: addActivity(data, "company", "Company removed", company?.name || "Company"),
  };
  saveWorkspaceState(next);
  return next;
}

const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);

export async function uploadCompanyLogo(data: WorkspaceData, companyId: string, file: File): Promise<WorkspaceData> {
  const company = data.companies.find((c) => c.id === companyId);
  if (!company) throw new Error("Company not found.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const mimeType = file.type || (ext === "svg" ? "image/svg+xml" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg");
  if (!ALLOWED_LOGO_TYPES.has(mimeType)) {
    throw new Error("Please upload a PNG, SVG, JPEG, or WebP logo.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Logo file must be 5 MB or smaller.");
  }

  let blobToStore: Blob = file;
  // Basic SVG script sanitization before storing
  if (mimeType === "image/svg+xml") {
    const rawSvg = await file.text();
    const safeSvg = rawSvg
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/\son\w+="[^"]*"/gi, "")
      .replace(/\son\w+='[^']*'/gi, "");
    blobToStore = new Blob([safeSvg], { type: "image/svg+xml" });
  }

  const assetId = uid();
  const createdAt = nowIso();
  await putMediaBlob({
    id: assetId,
    blob: blobToStore,
    filename: file.name,
    mimeType,
    kind: "logo",
    sizeBytes: blobToStore.size,
    createdAt,
  });

  if (company.logoAssetId) {
    try {
      await deleteMediaBlob(company.logoAssetId);
    } catch {
      /* ignore */
    }
  }

  const assetMeta: MediaAsset = {
    id: assetId,
    workspaceId: data.workspace.id,
    kind: "logo",
    filename: file.name,
    mimeType,
    sizeBytes: blobToStore.size,
    createdAt,
  };

  const next: WorkspaceData = {
    ...data,
    companies: data.companies.map((c) => (c.id === companyId ? { ...c, logoAssetId: assetId } : c)),
    mediaAssets: [assetMeta, ...data.mediaAssets.filter((m) => m.id !== company.logoAssetId)],
    activities: addActivity(data, "media", "Company logo updated", company.name),
  };
  saveWorkspaceState(next);
  return next;
}

export async function removeCompanyLogo(data: WorkspaceData, companyId: string): Promise<WorkspaceData> {
  const company = data.companies.find((c) => c.id === companyId);
  if (!company) throw new Error("Company not found.");
  if (company.logoAssetId) {
    try {
      await deleteMediaBlob(company.logoAssetId);
    } catch {
      /* ignore */
    }
  }
  const next: WorkspaceData = {
    ...data,
    companies: data.companies.map((c) => (c.id === companyId ? { ...c, logoAssetId: null } : c)),
    mediaAssets: data.mediaAssets.filter((m) => m.id !== company.logoAssetId),
  };
  saveWorkspaceState(next);
  return next;
}

// --- Learners ---
export function saveLearner(data: WorkspaceData, values: Record<string, unknown>, id?: string): WorkspaceData {
  const firstName = String(values.firstName || "").trim();
  const lastName = String(values.lastName || "").trim();
  const name = `${firstName} ${lastName}`.trim() || String(values.name || "").trim();
  const email = String(values.email || "").trim().toLowerCase();
  if (!name) throw new Error("Please enter the learner's first name and surname.");
  if (!email || !email.includes("@")) throw new Error("Please enter a valid email address.");

  const duplicate = data.learners.find((l) => l.email.toLowerCase() === email && l.id !== id);
  if (duplicate) throw new Error(`A learner with email ${email} already exists.`);

  const trackId = values.trackId ? String(values.trackId) : null;
  const companyId = values.companyId ? String(values.companyId) : null;
  const managerId = values.managerId && values.managerId !== id ? String(values.managerId) : null;

  if (id) {
    const existing = data.learners.find((l) => l.id === id);
    if (!existing) throw new Error("Learner not found.");
    const updated: Learner = {
      ...existing,
      name,
      firstName,
      lastName,
      email,
      companyId,
      employeeNumber: String(values.employeeNumber || "").trim(),
      department: String(values.department || "").trim(),
      jobTitle: String(values.jobTitle || "Team member").trim(),
      managerId,
      trackId,
      status: String(values.status || existing.status),
      color: String(values.color || existing.color),
    };
    const withLearner: WorkspaceData = {
      ...data,
      learners: data.learners.map((l) => (l.id === id ? updated : l)),
    };
    const enrollments = syncTrackEnrollmentsForLearner(withLearner, updated.id, updated.trackId);
    const next = { ...withLearner, enrollments };
    saveWorkspaceState(next);
    return next;
  }

  const learner: Learner = {
    id: uid(),
    workspaceId: data.workspace.id,
    companyId,
    name,
    firstName,
    lastName,
    email,
    employeeNumber: String(values.employeeNumber || "").trim(),
    department: String(values.department || "").trim(),
    jobTitle: String(values.jobTitle || "Team member").trim(),
    managerId,
    trackId,
    status: String(values.status || "active"),
    color: String(values.color || "mint"),
    createdAt: nowIso(),
  };
  const companyName = data.companies.find((c) => c.id === companyId)?.name || "Independent";
  const withLearner: WorkspaceData = {
    ...data,
    learners: [learner, ...data.learners],
    activities: addActivity(data, "learner", `${learner.firstName || learner.name} joined the workspace`, companyName),
  };
  const enrollments = syncTrackEnrollmentsForLearner(withLearner, learner.id, learner.trackId);
  const next = { ...withLearner, enrollments };
  saveWorkspaceState(next);
  return next;
}

export function deleteLearner(data: WorkspaceData, id: string): WorkspaceData {
  const learner = data.learners.find((l) => l.id === id);
  const next: WorkspaceData = {
    ...data,
    learners: data.learners
      .filter((l) => l.id !== id)
      .map((l) => (l.managerId === id ? { ...l, managerId: null } : l)),
    enrollments: data.enrollments.filter((e) => e.learnerId !== id),
    scormAttempts: data.scormAttempts.filter((a) => a.learnerId !== id),
    activities: addActivity(data, "learner", "Learner removed", learner?.name || "Learner"),
  };
  saveWorkspaceState(next);
  return next;
}

export interface CsvLearnerInput {
  firstName: string;
  surname: string;
  employeeNumber: string;
  department: string;
  position: string;
  managerName: string;
  companyName: string;
  trackName: string;
  email?: string;
}

export function bulkImportLearners(
  data: WorkspaceData,
  rows: CsvLearnerInput[]
): { next: WorkspaceData; importedCount: number; autoEnrolledCount: number; skippedCount: number } {
  const palettes = ["mint", "peach", "lavender", "blue", "yellow"];
  let working: WorkspaceData = {
    ...data,
    learners: [...data.learners],
    enrollments: [...data.enrollments],
  };

  let importedCount = 0;
  let skippedCount = 0;
  const beforeEnrollments = working.enrollments.length;

  // First pass: create learners (resolve company & track)
  const createdPairs: { learner: Learner; managerName: string }[] = [];

  rows.forEach((row, idx) => {
    const firstName = row.firstName.trim();
    const lastName = row.surname.trim();
    if (!firstName || !lastName) {
      skippedCount++;
      return;
    }

    const company = working.companies.find((c) => c.name.toLowerCase() === row.companyName.trim().toLowerCase()) || null;
    const track = working.tracks.find((t) => t.name.toLowerCase() === row.trackName.trim().toLowerCase()) || null;

    const slug = (company?.name || "workspace").toLowerCase().replace(/[^a-z0-9]+/g, "");
    const baseEmail =
      row.email && row.email.includes("@")
        ? row.email.trim().toLowerCase()
        : `${firstName.toLowerCase().replace(/[^a-z0-9]/g, "")}.${lastName.toLowerCase().replace(/[^a-z0-9]/g, "")}${row.employeeNumber ? "." + row.employeeNumber.toLowerCase().replace(/[^a-z0-9]/g, "") : ""}@${slug || "company"}.local`;

    // Skip exact duplicate email or employee number
    const duplicate = working.learners.find(
      (l) =>
        l.email.toLowerCase() === baseEmail ||
        (row.employeeNumber.trim() && l.employeeNumber.toLowerCase() === row.employeeNumber.trim().toLowerCase())
    );
    if (duplicate) {
      skippedCount++;
      return;
    }

    const learner: Learner = {
      id: uid(),
      workspaceId: working.workspace.id,
      companyId: company?.id || null,
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      email: baseEmail,
      employeeNumber: row.employeeNumber.trim(),
      department: row.department.trim(),
      jobTitle: row.position.trim() || "Team member",
      managerId: null,
      trackId: track?.id || null,
      status: "active",
      color: palettes[idx % palettes.length],
      createdAt: nowIso(),
    };
    working.learners.unshift(learner);
    createdPairs.push({ learner, managerName: row.managerName.trim() });
    importedCount++;

    if (learner.trackId) {
      working.enrollments = syncTrackEnrollmentsForLearner(working, learner.id, learner.trackId);
    }
  });

  // Second pass: link managers by full name or employee number
  for (const { learner, managerName } of createdPairs) {
    if (!managerName) continue;
    const mgr = working.learners.find(
      (l) =>
        l.id !== learner.id &&
        (l.name.toLowerCase() === managerName.toLowerCase() ||
          (l.employeeNumber && l.employeeNumber.toLowerCase() === managerName.toLowerCase()))
    );
    if (mgr) {
      learner.managerId = mgr.id;
    }
  }

  const autoEnrolledCount = working.enrollments.length - beforeEnrollments;
  if (importedCount > 0) {
    working.activities = addActivity(
      working,
      "learner",
      `Imported ${importedCount} learner${importedCount === 1 ? "" : "s"} via CSV`,
      autoEnrolledCount ? `${autoEnrolledCount} track course enrollment${autoEnrolledCount === 1 ? "" : "s"} created automatically` : "Ready for enrollment"
    );
  }

  saveWorkspaceState(working);
  return { next: working, importedCount, autoEnrolledCount, skippedCount };
}

// --- Courses ---
export function saveCourse(data: WorkspaceData, values: Record<string, unknown>, id?: string): WorkspaceData {
  const title = String(values.title || "").trim();
  if (title.length < 3) throw new Error("Course title must be at least 3 characters.");
  const lessons = Array.isArray(values.lessons) ? (values.lessons as Lesson[]) : [];

  if (id) {
    const existing = data.courses.find((c) => c.id === id);
    if (!existing) throw new Error("Course not found.");
    const updated: Course = {
      ...existing,
      title,
      description: String(values.description || ""),
      category: String(values.category || "Onboarding"),
      status: String(values.status || existing.status),
      duration: Math.max(1, Number(values.duration) || existing.duration),
      color: String(values.color || existing.color),
      coverImageUrl: values.coverImageUrl !== undefined ? (String(values.coverImageUrl).trim() || null) : existing.coverImageUrl,
      coverAssetId: values.coverAssetId !== undefined ? (values.coverAssetId ? String(values.coverAssetId) : null) : existing.coverAssetId,
      lessons,
      updatedAt: nowIso(),
    };
    // Recompute enrollment progress if lessons changed
    const lessonIds = new Set(lessons.map((l) => l.id));
    const enrollments = data.enrollments.map((e) => {
      if (e.courseId !== id) return e;
      const validCompleted = e.completedLessonIds.filter((lid) => lessonIds.has(lid));
      const progress = lessons.length ? Math.round((validCompleted.length / lessons.length) * 100) : 0;
      return {
        ...e,
        completedLessonIds: validCompleted,
        progress,
        completedAt: progress === 100 ? e.completedAt || nowIso() : null,
      };
    });
    const next: WorkspaceData = {
      ...data,
      courses: data.courses.map((c) => (c.id === id ? updated : c)),
      enrollments,
    };
    saveWorkspaceState(next);
    return next;
  }

  const course: Course = {
    id: uid(),
    workspaceId: data.workspace.id,
    title,
    description: String(values.description || ""),
    category: String(values.category || "Onboarding"),
    status: String(values.status || "draft"),
    duration: Math.max(1, Number(values.duration) || 30),
    color: String(values.color || "peach"),
    coverImageUrl: values.coverImageUrl ? String(values.coverImageUrl).trim() : null,
    coverAssetId: values.coverAssetId ? String(values.coverAssetId) : null,
    lessons,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const next: WorkspaceData = {
    ...data,
    courses: [course, ...data.courses],
    activities: addActivity(data, "course", course.status === "published" ? "You published a new course" : "New draft course created", course.title),
  };
  saveWorkspaceState(next);
  return next;
}

export function deleteCourse(data: WorkspaceData, id: string): WorkspaceData {
  const course = data.courses.find((c) => c.id === id);
  const next: WorkspaceData = {
    ...data,
    courses: data.courses.filter((c) => c.id !== id),
    enrollments: data.enrollments.filter((e) => e.courseId !== id),
    scormAttempts: data.scormAttempts.filter((a) => a.courseId !== id),
    tracks: data.tracks.map((t) => ({ ...t, courseIds: t.courseIds.filter((cid) => cid !== id) })),
    activities: addActivity(data, "course", "Course removed", course?.title || "Course"),
  };
  saveWorkspaceState(next);
  return next;
}

// --- Learning Tracks ---
export function saveTrack(data: WorkspaceData, values: Record<string, unknown>, id?: string): WorkspaceData {
  const name = String(values.name || "").trim();
  if (name.length < 2) throw new Error("Track name must be at least 2 characters.");
  const courseIds = Array.isArray(values.courseIds)
    ? (values.courseIds as string[]).filter((cid) => data.courses.some((c) => c.id === cid))
    : [];

  if (id) {
    const existing = data.tracks.find((t) => t.id === id);
    if (!existing) throw new Error("Track not found.");
    const updated: LearningTrack = {
      ...existing,
      name,
      description: String(values.description || ""),
      color: String(values.color || existing.color),
      courseIds,
    };
    const withTrack: WorkspaceData = {
      ...data,
      tracks: data.tracks.map((t) => (t.id === id ? updated : t)),
    };
    const enrollments = syncTrackEnrollmentsForTrack(withTrack, updated);
    const next = { ...withTrack, enrollments };
    saveWorkspaceState(next);
    return next;
  }

  const track: LearningTrack = {
    id: uid(),
    workspaceId: data.workspace.id,
    name,
    description: String(values.description || ""),
    color: String(values.color || "mint"),
    courseIds,
    createdAt: nowIso(),
  };
  const next: WorkspaceData = {
    ...data,
    tracks: [track, ...data.tracks],
    activities: addActivity(data, "course", "Learning track created", `${track.name} · ${track.courseIds.length} courses`),
  };
  saveWorkspaceState(next);
  return next;
}

export function deleteTrack(data: WorkspaceData, id: string): WorkspaceData {
  const track = data.tracks.find((t) => t.id === id);
  const next: WorkspaceData = {
    ...data,
    tracks: data.tracks.filter((t) => t.id !== id),
    learners: data.learners.map((l) => (l.trackId === id ? { ...l, trackId: null } : l)),
    activities: addActivity(data, "course", "Learning track removed", track?.name || "Track"),
  };
  saveWorkspaceState(next);
  return next;
}

// --- Enrollments & Progress ---
export function enrollLearnersInCourse(data: WorkspaceData, courseId: string, learnerIds: string[]): { next: WorkspaceData; added: number } {
  const course = data.courses.find((c) => c.id === courseId);
  if (!course) throw new Error("Course not found.");
  const nextEnrollments = [...data.enrollments];
  let added = 0;
  for (const learnerId of learnerIds) {
    if (nextEnrollments.some((e) => e.courseId === courseId && e.learnerId === learnerId)) continue;
    nextEnrollments.push({
      id: uid(),
      workspaceId: data.workspace.id,
      learnerId,
      courseId,
      progress: 0,
      completedLessonIds: [],
      enrolledAt: nowIso(),
      completedAt: null,
    });
    added++;
  }
  const next: WorkspaceData = {
    ...data,
    enrollments: nextEnrollments,
    activities: added
      ? addActivity(data, "enrollment", `${added} learner${added === 1 ? "" : "s"} enrolled`, course.title)
      : data.activities,
  };
  saveWorkspaceState(next);
  return { next, added };
}

export function deleteEnrollment(data: WorkspaceData, id: string): WorkspaceData {
  const next: WorkspaceData = {
    ...data,
    enrollments: data.enrollments.filter((e) => e.id !== id),
    scormAttempts: data.scormAttempts.filter((a) => a.enrollmentId !== id),
  };
  saveWorkspaceState(next);
  return next;
}

export function toggleLessonCompletion(
  data: WorkspaceData,
  enrollmentId: string,
  lessonId: string,
  completed: boolean
): { next: WorkspaceData; updated: Enrollment } {
  const enrollment = data.enrollments.find((e) => e.id === enrollmentId);
  if (!enrollment) throw new Error("Enrollment not found.");
  const course = data.courses.find((c) => c.id === enrollment.courseId);
  if (!course) throw new Error("Course not found.");

  const completedLessonIds = completed
    ? Array.from(new Set([...enrollment.completedLessonIds, lessonId]))
    : enrollment.completedLessonIds.filter((id) => id !== lessonId);
  const progress = course.lessons.length ? Math.round((completedLessonIds.length / course.lessons.length) * 100) : 0;
  const completedAt = progress === 100 ? enrollment.completedAt || nowIso() : null;

  const updated: Enrollment = {
    ...enrollment,
    completedLessonIds,
    progress,
    completedAt,
  };

  const learner = data.learners.find((l) => l.id === enrollment.learnerId);
  const justCompleted = progress === 100 && enrollment.progress < 100;

  const next: WorkspaceData = {
    ...data,
    enrollments: data.enrollments.map((e) => (e.id === enrollmentId ? updated : e)),
    activities: justCompleted
      ? addActivity(data, "completion", `${learner?.firstName || learner?.name || "A learner"} completed a course`, course.title)
      : data.activities,
  };
  saveWorkspaceState(next);
  return { next, updated };
}

// --- Media & SCORM Upload (100% Client-Side IndexedDB + JSZip) ---
function guessMimeFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    html: "text/html; charset=utf-8",
    htm: "text/html; charset=utf-8",
    js: "application/javascript; charset=utf-8",
    mjs: "application/javascript; charset=utf-8",
    css: "text/css; charset=utf-8",
    json: "application/json",
    xml: "application/xml",
    svg: "image/svg+xml",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    mp4: "video/mp4",
    webm: "video/webm",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    pdf: "application/pdf",
    woff: "font/woff",
    woff2: "font/woff2",
  };
  return map[ext] || "application/octet-stream";
}

function detectKind(file: File): "video" | "pdf" | "presentation" | "scorm" | "image" {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".zip") || file.type === "application/zip" || file.type === "application/x-zip-compressed") return "scorm";
  if (lower.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt") || lower.endsWith(".odp") || file.type.includes("presentation")) return "presentation";
  if (file.type.startsWith("video/") || /\.(mp4|webm|ogg|mov)$/.test(lower)) return "video";
  if (file.type.startsWith("image/") || /\.(png|jpe?g|webp|svg|gif)$/.test(lower)) return "image";
  throw new Error("Unsupported file type. Upload an Image, Video, PDF, Presentation (.pptx), or SCORM (.zip).");
}

function parseScormManifest(xmlText: string, fileList: string[]): { version: string; launchPath: string; title: string } {
  const is2004 = /2004|1\.3|imsss|adlseq/i.test(xmlText);
  const version = is2004 ? "2004" : "1.2";

  const titleMatch = xmlText.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : "SCORM Package";

  const hrefMatch =
    xmlText.match(/<resource[^>]+adlcp:scormtype=["']sco["'][^>]+href=["']([^"']+)["']/i) ||
    xmlText.match(/<resource[^>]+href=["']([^"']+)["'][^>]+adlcp:scormtype=["']sco["']/i) ||
    xmlText.match(/<resource[^>]+href=["']([^"']+)["']/i);

  let launchPath = hrefMatch ? hrefMatch[1].replace(/^\.?\//, "").split("?")[0] : "";
  if (!launchPath || !fileList.includes(launchPath)) {
    launchPath = fileList.find((p) => /(^|\/)index\.html?$/i.test(p)) || fileList.find((p) => /\.html?$/i.test(p)) || "";
  }
  if (!launchPath) throw new Error("Could not find a launchable HTML file inside the SCORM ZIP.");
  return { version, launchPath, title };
}

export async function uploadMediaFile(
  data: WorkspaceData,
  file: File
): Promise<{ next: WorkspaceData; asset: MediaAsset; pkg?: ScormPackage }> {
  const kind = detectKind(file);
  if (file.size > 150 * 1024 * 1024) {
    throw new Error("File is larger than the 150 MB client-side limit.");
  }

  const assetId = uid();
  const createdAt = nowIso();
  const mimeType = file.type || guessMimeFromPath(file.name);

  await putMediaBlob({
    id: assetId,
    blob: file,
    filename: file.name,
    mimeType,
    kind,
    sizeBytes: file.size,
    createdAt,
  });

  const asset: MediaAsset = {
    id: assetId,
    workspaceId: data.workspace.id,
    kind,
    filename: file.name,
    mimeType,
    sizeBytes: file.size,
    createdAt,
  };

  let pkg: ScormPackage | undefined;
  if (kind === "scorm") {
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const packageId = uid();
    const extracted: StoredScormFile[] = [];
    const fileList: string[] = [];
    let manifestXml = "";

    const entries = Object.entries(zip.files);
    for (const [rawPath, entry] of entries) {
      if (entry.dir) continue;
      // Guard against zip-slip path traversal
      const cleanPath = rawPath.replace(/\\/g, "/").replace(/^\/+/, "");
      if (cleanPath.includes("..")) continue;
      const buffer = await entry.async("arraybuffer");
      fileList.push(cleanPath);
      if (cleanPath.toLowerCase().endsWith("imsmanifest.xml")) {
        manifestXml = new TextDecoder("utf-8").decode(buffer);
      }
      extracted.push({
        key: `${packageId}:${cleanPath}`,
        packageId,
        path: cleanPath,
        mimeType: guessMimeFromPath(cleanPath),
        data: buffer,
      });
    }

    const parsed = parseScormManifest(manifestXml, fileList);
    await putScormFiles(extracted);

    pkg = {
      id: packageId,
      workspaceId: data.workspace.id,
      assetId,
      title: parsed.title || file.name.replace(/\.zip$/i, ""),
      version: parsed.version,
      launchPath: parsed.launchPath,
      manifestTitle: parsed.title,
      metadata: { fileCount: extracted.length },
      createdAt,
    };
  }

  const next: WorkspaceData = {
    ...data,
    mediaAssets: [asset, ...data.mediaAssets],
    scormPackages: pkg ? [pkg, ...data.scormPackages] : data.scormPackages,
    activities: addActivity(data, "media", `Uploaded ${kind.toUpperCase()} asset`, file.name),
  };
  saveWorkspaceState(next);
  return { next, asset, pkg };
}

// --- SCORM Attempt Persistence (Client-Side) ---
export function upsertScormAttempt(
  data: WorkspaceData,
  params: {
    enrollmentId: string;
    learnerId: string;
    courseId: string;
    lessonId: string;
    packageId: string;
    status: string;
    scoreRaw: number | null;
    sessionTimeSeconds: number;
    cmiData: Record<string, unknown>;
  }
): WorkspaceData {
  const existing = data.scormAttempts.find(
    (a) => a.enrollmentId === params.enrollmentId && a.lessonId === params.lessonId && a.packageId === params.packageId
  );
  const completed = params.status === "completed" || params.status === "passed";
  const now = nowIso();
  const attempt: ScormAttempt = existing
    ? {
        ...existing,
        status: params.status || existing.status,
        scoreRaw: params.scoreRaw ?? existing.scoreRaw,
        sessionTimeSeconds: Math.max(existing.sessionTimeSeconds, params.sessionTimeSeconds || 0),
        data: { ...existing.data, ...params.cmiData },
        lastAccessedAt: now,
        completedAt: completed ? existing.completedAt || now : existing.completedAt,
      }
    : {
        id: uid(),
        workspaceId: data.workspace.id,
        enrollmentId: params.enrollmentId,
        learnerId: params.learnerId,
        courseId: params.courseId,
        lessonId: params.lessonId,
        packageId: params.packageId,
        status: params.status || "incomplete",
        scoreRaw: params.scoreRaw,
        scoreScaled: null,
        sessionTimeSeconds: params.sessionTimeSeconds || 0,
        data: params.cmiData,
        startedAt: now,
        lastAccessedAt: now,
        completedAt: completed ? now : null,
      };

  let next: WorkspaceData = {
    ...data,
    scormAttempts: existing
      ? data.scormAttempts.map((a) => (a.id === existing.id ? attempt : a))
      : [attempt, ...data.scormAttempts],
  };

  if (completed) {
    const enrollment = next.enrollments.find((e) => e.id === params.enrollmentId);
    if (enrollment && !enrollment.completedLessonIds.includes(params.lessonId)) {
      next = toggleLessonCompletion(next, params.enrollmentId, params.lessonId, true).next;
    }
  } else {
    saveWorkspaceState(next);
  }
  return next;
}

// --- Full JSON Backup & Restore (Metadata + IndexedDB Binary Assets) ---
export interface BackupPayload {
  schemaVersion: number;
  exportedAt: string;
  workspace: { id: string; name: string };
  companies: Company[];
  learners: Learner[];
  courses: Course[];
  tracks: LearningTrack[];
  enrollments: Enrollment[];
  activities: Activity[];
  mediaAssets: MediaAsset[];
  scormPackages: ScormPackage[];
  scormAttempts: ScormAttempt[];
  binaryAssets?: SerializedBinaryBundle;
}

export async function buildBackupPayload(data: WorkspaceData): Promise<BackupPayload> {
  const binaryAssets = await exportIdbBundle();
  return {
    schemaVersion: 2,
    exportedAt: nowIso(),
    workspace: data.workspace,
    companies: data.companies,
    learners: data.learners,
    courses: data.courses,
    tracks: data.tracks,
    enrollments: data.enrollments,
    activities: data.activities,
    mediaAssets: data.mediaAssets,
    scormPackages: data.scormPackages,
    scormAttempts: data.scormAttempts,
    binaryAssets,
  };
}

export async function createBackupSnapshot(
  data: WorkspaceData,
  label?: string
): Promise<{ next: WorkspaceData; backup: Backup; jsonText: string }> {
  const payload = await buildBackupPayload(data);
  const createdAt = nowIso();
  const id = uid();
  const name = label || `Workspace backup · ${new Date(createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  await putBackupSnapshot({ id, name, createdAt, payload });

  const backup: Backup = { id, name, createdAt };
  const next: WorkspaceData = {
    ...data,
    backups: [backup, ...data.backups].slice(0, 20),
    activities: addActivity(data, "backup", "Workspace backup created", `${data.companies.length} companies · ${data.learners.length} learners · ${data.mediaAssets.length} binary assets`),
  };
  saveWorkspaceState(next);
  return { next, backup, jsonText: JSON.stringify(payload, null, 2) };
}

export async function getBackupJson(data: WorkspaceData, backupId?: string): Promise<string> {
  if (backupId) {
    const stored = await getBackupSnapshot(backupId);
    if (stored?.payload) return JSON.stringify(stored.payload, null, 2);
  }
  const payload = await buildBackupPayload(data);
  return JSON.stringify(payload, null, 2);
}

export async function deleteBackup(data: WorkspaceData, backupId: string): Promise<WorkspaceData> {
  await deleteBackupSnapshot(backupId);
  const next: WorkspaceData = {
    ...data,
    backups: data.backups.filter((b) => b.id !== backupId),
  };
  saveWorkspaceState(next);
  return next;
}

export async function restoreWorkspaceFromBackup(
  currentData: WorkspaceData,
  source: { backupId?: string; importedPayload?: unknown }
): Promise<WorkspaceData> {
  // Always save a safety snapshot first
  const { next: withSafety } = await createBackupSnapshot(currentData, "Safety snapshot before restore");

  let payload: BackupPayload | undefined;
  if (source.backupId) {
    const stored = await getBackupSnapshot(source.backupId);
    if (!stored?.payload) throw new Error("Saved backup snapshot could not be found in IndexedDB.");
    payload = stored.payload as BackupPayload;
  } else {
    payload = source.importedPayload as BackupPayload;
  }

  if (!payload || (payload.schemaVersion !== 1 && payload.schemaVersion !== 2) || !Array.isArray(payload.courses)) {
    throw new Error("Invalid LMS backup file.");
  }

  await importIdbBundle(payload.binaryAssets);

  const restored: WorkspaceData = {
    workspace: payload.workspace || withSafety.workspace,
    user: withSafety.user,
    companies: Array.isArray(payload.companies) ? payload.companies : [],
    learners: Array.isArray(payload.learners) ? payload.learners : [],
    courses: Array.isArray(payload.courses) ? payload.courses : [],
    tracks: Array.isArray(payload.tracks) ? payload.tracks : [],
    enrollments: Array.isArray(payload.enrollments) ? payload.enrollments : [],
    activities: addActivity(
      { ...withSafety, activities: Array.isArray(payload.activities) ? payload.activities : [] },
      "backup",
      "Workspace restored from backup",
      `${payload.companies?.length || 0} companies · ${payload.learners?.length || 0} learners`
    ),
    backups: withSafety.backups,
    mediaAssets: Array.isArray(payload.mediaAssets) ? payload.mediaAssets : [],
    scormPackages: Array.isArray(payload.scormPackages) ? payload.scormPackages : [],
    scormAttempts: Array.isArray(payload.scormAttempts) ? payload.scormAttempts : [],
  };

  saveWorkspaceState(restored);
  return restored;
}

export async function cleanupOrphanedMedia(data: WorkspaceData): Promise<void> {
  const usedAssetIds = new Set<string>();
  data.companies.forEach((c) => c.logoAssetId && usedAssetIds.add(c.logoAssetId));
  data.courses.forEach((c) => c.lessons.forEach((l) => l.mediaAssetId && usedAssetIds.add(l.mediaAssetId)));
  data.scormPackages.forEach((p) => usedAssetIds.add(p.assetId));

  for (const pkg of data.scormPackages) {
    const used = data.courses.some((c) => c.lessons.some((l) => l.scormPackageId === pkg.id));
    if (!used) {
      await deleteScormFilesByPackage(pkg.id).catch(() => {});
    }
  }
}
