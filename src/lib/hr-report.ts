import type { Learner, WorkspaceData } from "./types";

export type CompletionFilter = "all" | "completed" | "in_progress" | "not_started";

export interface HrFilterState {
  companyId: string;
  department: string;
  managerId: string;
  completionStatus: CompletionFilter;
}

export function computeLearnerProgress(learnerId: string, data: WorkspaceData) {
  const enrolled = data.enrollments.filter((e) => e.learnerId === learnerId);
  const completedCount = enrolled.filter((e) => e.progress === 100).length;
  const progress = enrolled.length
    ? Math.round(enrolled.reduce((sum, e) => sum + e.progress, 0) / enrolled.length)
    : 0;
  const status: Exclude<CompletionFilter, "all"> =
    enrolled.length > 0 && completedCount === enrolled.length
      ? "completed"
      : progress > 0
        ? "in_progress"
        : "not_started";
  const lastCompletedAt = enrolled
    .map((e) => e.completedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .pop() || null;

  return { enrolledCount: enrolled.length, completedCount, progress, status, lastCompletedAt };
}

export function filterLearnersByHr(learners: Learner[], data: WorkspaceData, filters: HrFilterState): Learner[] {
  return learners.filter((learner) => {
    if (filters.companyId !== "all" && learner.companyId !== filters.companyId) return false;
    if (filters.department !== "all" && (learner.department || "Unassigned") !== filters.department) return false;
    if (filters.managerId !== "all" && learner.managerId !== filters.managerId) return false;
    if (filters.completionStatus !== "all") {
      const { status } = computeLearnerProgress(learner.id, data);
      if (status !== filters.completionStatus) return false;
    }
    return true;
  });
}

export function buildHrComplianceCsv(learners: Learner[], data: WorkspaceData): string {
  const escape = (value: string | number) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const headers = [
    "Employee Number",
    "First Name",
    "Surname",
    "Email",
    "Company",
    "Department",
    "Position",
    "Manager/Supervisor",
    "Learning Track",
    "Courses Enrolled",
    "Courses Completed",
    "Overall Progress (%)",
    "Completion Status",
    "Last Completed Date",
  ];

  const rows = learners.map((learner) => {
    const company = data.companies.find((c) => c.id === learner.companyId)?.name || "Independent";
    const manager = data.learners.find((m) => m.id === learner.managerId)?.name || "";
    const track = data.tracks.find((t) => t.id === learner.trackId)?.name || "";
    const stats = computeLearnerProgress(learner.id, data);
    const statusLabel =
      stats.status === "completed" ? "Completed" : stats.status === "in_progress" ? "In Progress" : "Not Started";
    const firstName = learner.firstName || learner.name.split(" ")[0] || "";
    const surname = learner.lastName || learner.name.split(" ").slice(1).join(" ") || "";

    return [
      learner.employeeNumber || "",
      firstName,
      surname,
      learner.email,
      company,
      learner.department || "",
      learner.jobTitle || "",
      manager,
      track,
      stats.enrolledCount,
      stats.completedCount,
      stats.progress,
      statusLabel,
      stats.lastCompletedAt ? stats.lastCompletedAt.slice(0, 10) : "",
    ];
  });

  return [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
}

export function getUniqueDepartments(data: WorkspaceData): string[] {
  return Array.from(new Set(data.learners.map((l) => l.department || "Unassigned"))).sort();
}

export function getManagersList(data: WorkspaceData): Learner[] {
  const managerIds = new Set(data.learners.map((l) => l.managerId).filter((id): id is string => Boolean(id)));
  return data.learners.filter((l) => managerIds.has(l.id));
}
