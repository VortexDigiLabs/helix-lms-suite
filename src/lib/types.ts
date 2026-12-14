export type View = "dashboard" | "companies" | "learners" | "courses" | "tracks" | "backup";
export type Color = "mint" | "peach" | "lavender" | "blue" | "yellow";
export type LessonType = "text" | "video" | "presentation" | "pdf" | "scorm";
export type MediaKind = "video" | "presentation" | "pdf" | "scorm";
export interface Company { id: string; workspaceId: string; name: string; industry: string; website: string; contactName: string; email: string; color: string; status: string; brandPrimary: string; brandAccent: string; logoAssetId: string | null; createdAt: string }
export interface Learner { id: string; workspaceId: string; companyId: string | null; name: string; firstName: string; lastName: string; email: string; employeeNumber: string; department: string; jobTitle: string; managerId: string | null; trackId: string | null; status: string; color: string; createdAt: string }
export interface LearningTrack { id: string; workspaceId: string; name: string; description: string; color: string; courseIds: string[]; createdAt: string }
export interface Lesson { id: string; title: string; content: string; duration: number; type?: LessonType; mediaAssetId?: string | null; scormPackageId?: string | null; externalUrl?: string }
export interface Course { id: string; workspaceId: string; title: string; description: string; category: string; status: string; duration: number; color: string; coverImageUrl?: string | null; coverAssetId?: string | null; lessons: Lesson[]; createdAt: string; updatedAt: string }
export interface Enrollment { id: string; workspaceId: string; learnerId: string; courseId: string; progress: number; completedLessonIds: string[]; enrolledAt: string; completedAt: string | null }
export interface Activity { id: string; workspaceId: string; type: string; title: string; description: string; createdAt: string }
export interface Backup { id: string; name: string; createdAt: string }
export interface MediaAsset { id: string; workspaceId: string; kind: string; filename: string; mimeType: string; sizeBytes: number; createdAt: string }
export interface ScormPackage { id: string; workspaceId: string; assetId: string; title: string; version: string; launchPath: string; manifestTitle: string; metadata: Record<string, unknown>; createdAt: string }
export interface ScormAttempt { id: string; workspaceId: string; enrollmentId: string; learnerId: string; courseId: string; lessonId: string; packageId: string; status: string; scoreRaw: number | null; scoreScaled: number | null; sessionTimeSeconds: number; data: Record<string, unknown>; startedAt: string; lastAccessedAt: string; completedAt: string | null }
export interface WorkspaceData {
  workspace: { id: string; name: string };
  user: { id: string; name: string; email: string } | null;
  companies: Company[];
  learners: Learner[];
  courses: Course[];
  tracks: LearningTrack[];
  enrollments: Enrollment[];
  activities: Activity[];
  backups: Backup[];
  mediaAssets: MediaAsset[];
  scormPackages: ScormPackage[];
  scormAttempts: ScormAttempt[];
}
export type Resource = "companies" | "learners" | "courses" | "enrollments" | "tracks";
export const categories = ["Onboarding", "Security", "Leadership", "Communication", "Productivity", "Culture", "Customer success", "Wellbeing"];
export const industries = ["Technology", "Design & creative", "Healthcare", "Finance", "Education", "Retail", "Consulting", "Sustainability"];
export const colors = ["mint", "peach", "lavender", "blue", "yellow"];
export const lessonTypes: { value: LessonType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "video", label: "Video" },
  { value: "presentation", label: "Presentation" },
  { value: "pdf", label: "PDF" },
  { value: "scorm", label: "SCORM" },
];
