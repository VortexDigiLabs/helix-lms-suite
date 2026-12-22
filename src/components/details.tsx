"use client";
import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  ExternalLink,
  Eye,
  FileText,
  Film,
  GraduationCap,
  Link2,
  Mail,
  Maximize2,
  Minimize2,
  PackageOpen,
  Palette,
  Pencil,
  Play,
  Plus,
  Presentation,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { BrandBadge, CompanyMark, brandStyle } from "./branding";
import type { Company, Course, Enrollment, Learner, WorkspaceData } from "@/lib/types";
import { CourseArt } from "./illustrations";
import { Avatar, Badge, EmptyState, Modal, Progress, Spinner } from "./ui";
import { PdfViewer, PresentationViewer, ScormPlayer, VideoViewer } from "./media-viewers";
import { Icon3D } from "./icons-3d";
import { getSeededCourseCover } from "@/lib/cloudinary";
import { useMediaUrl } from "@/lib/use-media-url";
import { AURELIA_BRAND } from "@/lib/aurelia-demo-data";
import { AureliaInteractiveLesson } from "./aurelia-interactive-lessons";

function lessonTypeIcon(type: string) {
  return type === "video" ? <Film size={13} /> : type === "presentation" ? <Presentation size={13} /> : type === "pdf" ? <FileText size={13} /> : type === "scorm" ? <PackageOpen size={13} /> : <BookOpen size={13} />;
}
function lessonTypeLabel(type: string) {
  return type === "video" ? "Video" : type === "presentation" ? "Presentation" : type === "pdf" ? "PDF" : type === "scorm" ? "SCORM" : "Text";
}

function renderTextWithLinks(text: string) {
  const pattern = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|https?:\/\/[^\s<]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2] && match[3]) {
      parts.push(
        <a key={key++} href={match[3]} target="_blank" rel="noopener noreferrer" className="lesson-inline-link">
          {match[2]}<ExternalLink size={12} />
        </a>
      );
    } else {
      parts.push(
        <a key={key++} href={match[0]} target="_blank" rel="noopener noreferrer" className="lesson-inline-link">
          {match[0]}<ExternalLink size={12} />
        </a>
      );
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export function CourseDetail({
  course,
  data,
  onClose,
  onEdit,
  onDelete,
  onEnroll,
  onToggleLesson,
  onScormCommit,
  onUnenroll,
  onOpenCertificate,
  initialLearnerId,
  learnerMode = false,
}: {
  course: Course;
  data: WorkspaceData;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onEnroll: () => void;
  onToggleLesson: (enrollment: Enrollment, lessonId: string, completed: boolean) => Promise<void>;
  onScormCommit: (payload: {
    enrollmentId: string;
    learnerId: string;
    courseId: string;
    lessonId: string;
    packageId: string;
    status: string;
    scoreRaw: number | null;
    sessionTimeSeconds: number;
    cmiData: Record<string, unknown>;
  }) => void;
  onUnenroll: (enrollment: Enrollment) => void;
  onOpenCertificate: (learner: Learner, title: string, kind: "Course" | "Learning Track", completedAt: string) => void;
  initialLearnerId?: string;
  learnerMode?: boolean;
}) {
  const enrolled = data.enrollments.filter((e) => e.courseId === course.id);
  const [tab, setTab] = useState(initialLearnerId || learnerMode ? "lessons" : "overview");
  const [lessonIndex, setLessonIndex] = useState(0);
  const [learnerId, setLearnerId] = useState(
    initialLearnerId || enrolled.find((e) => e.progress < 100)?.learnerId || enrolled[0]?.learnerId || ""
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState("");

  const activeLearner = data.learners.find((l) => l.id === learnerId) || null;
  const enrollment = enrolled.find((e) => e.learnerId === learnerId);
  const learnerBrand = data.companies.find((c) => c.id === activeLearner?.companyId) || null;
  const lesson = course.lessons[lessonIndex];
  const done = !!lesson && !!enrollment?.completedLessonIds.includes(lesson.id);
  const completed = enrolled.filter((e) => e.progress === 100).length;
  const { url: idbCoverUrl } = useMediaUrl(course.coverAssetId);
  const heroCoverUrl = idbCoverUrl || course.coverImageUrl || getSeededCourseCover(course.title);

  const existingScormAttempt =
    enrollment && lesson && lesson.scormPackageId
      ? data.scormAttempts.find(
          (a) => a.enrollmentId === enrollment.id && a.lessonId === lesson.id && a.packageId === lesson.scormPackageId
        )
      : undefined;

  async function completeLesson() {
    if (!enrollment || !lesson || done || busy) return;
    setBusy(true);
    setError("");
    try {
      await onToggleLesson(enrollment, lesson.id, true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveAndContinue() {
    if (!enrollment || !lesson || busy) return;
    setBusy(true);
    setError("");
    setSaveFeedback("");
    try {
      if (!done) {
        await onToggleLesson(enrollment, lesson.id, true);
      }
      if (lessonIndex < course.lessons.length - 1) {
        setLessonIndex(lessonIndex + 1);
        setSaveFeedback("Progress saved.");
      } else {
        setSaveFeedback("Progress saved — course completed!");
      }
    } catch (e) {
      setError((e as Error).message || "Could not save your progress. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={course.title}
      description={`${course.category} · ${course.lessons.length} lessons · ${course.duration} min`}
      wide
      onClose={onClose}
      className={`course-detail-modal ${expanded ? "course-detail-expanded" : ""} ${learnerBrand ? "branded" : ""}`}
    >
      <div style={brandStyle(learnerBrand)}>
        {!expanded && (
        <div className={`course-detail-hero ${course.color} ${heroCoverUrl ? "has-photo" : ""}`}>
          {heroCoverUrl && <img src={heroCoverUrl} alt="" className="course-detail-hero-photo" aria-hidden="true" />}
          <div>
            <Badge status={course.status} />
            <h3>One small step.<br />A little more possibility.</h3>
            <div className="course-meta">
              <span><BookOpen size={14} />{course.lessons.length} lessons</span>
              <span><Clock3 size={14} />{course.duration} minutes</span>
              {!learnerMode && <span><UsersRound size={14} />{enrolled.length} learners</span>}
            </div>
          </div>
          {!heroCoverUrl && <CourseArt color={course.color} category={course.category} id={course.id} />}
        </div>
        )}

        <div className="form-tabs detail-tabs">
          <button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>Overview</button>
          <button className={tab === "lessons" ? "active" : ""} onClick={() => setTab("lessons")}>
            Lessons<span className="count-bubble">{course.lessons.length}</span>
          </button>
          {!learnerMode && (
            <button className={tab === "learners" ? "active" : ""} onClick={() => setTab("learners")}>
              Learners<span className="count-bubble">{enrolled.length}</span>
            </button>
          )}
          {tab === "lessons" && (
            <button
              type="button"
              className="button secondary small-button expand-stage-btn"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? "Exit full view" : "Expand lesson view"}
            >
              {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              {expanded ? "Compact view" : "Expand view"}
            </button>
          )}
        </div>

        {tab === "overview" && (
          <div className="course-overview">
            <div className="course-about">
              <h3>About this course</h3>
              <p>{course.description || "A new learning opportunity is taking shape. Add a description to help learners know what to expect."}</p>
              <h3>What you&apos;ll learn</h3>
              <div className="overview-lessons">
                {course.lessons.map((l, i) => (
                  <button key={l.id} onClick={() => { setLessonIndex(i); setTab("lessons"); }}>
                    <span className="lesson-number">{String(i + 1).padStart(2, "0")}</span>
                    <span>{l.title}</span>
                    <small>{lessonTypeLabel(l.type || "text")} · {l.duration} min</small>
                    <ChevronRight size={15} />
                  </button>
                ))}
                {!course.lessons.length && (
                  <EmptyState
                    title="The next chapter is yours"
                    description="Add your first lesson to bring this course to life."
                    action={learnerMode ? undefined : "Add lessons"}
                    onAction={learnerMode ? undefined : onEdit}
                  />
                )}
              </div>
            </div>
            <aside className="course-insights">
              <Icon3D name="completion" size={48} />
              <h3>Learning adds up.</h3>
              <p>Every completed lesson is a step forward.</p>
              <div className="insight-number">
                <strong>{learnerMode ? `${enrollment?.progress ?? 0}%` : completed}</strong>
                <span>{learnerMode ? "your progress" : "course completions"}</span>
              </div>
              <Progress value={learnerMode ? (enrollment?.progress ?? 0) : enrolled.length ? Math.round((completed / enrolled.length) * 100) : 0} />
              {!learnerMode ? (
                <>
                  <span className="insight-caption">{enrolled.length ? Math.round((completed / enrolled.length) * 100) : 0}% completion rate</span>
                  <button className="button primary" disabled={course.status !== "published"} onClick={onEnroll}>
                    <Plus size={15} />Enroll learners
                  </button>
                  {course.status !== "published" && <small>Publish this course to enroll learners.</small>}
                </>
              ) : (
                enrollment?.progress === 100 && activeLearner && (
                  <button
                    className="button primary"
                    onClick={() => onOpenCertificate(activeLearner, course.title, "Course", enrollment.completedAt || new Date().toISOString())}
                  >
                    <Award size={15} />Download Certificate
                  </button>
                )
              )}
            </aside>
          </div>
        )}

        {tab === "lessons" && (
          course.lessons.length ? (
            <div className={`lesson-reader ${learnerBrand ? "branded" : ""}`} style={brandStyle(learnerBrand)}>
              <aside className="lesson-sidebar">
                <span className="eyebrow">YOUR LEARNING PATH</span>
                {course.lessons.map((l, i) => (
                  <button
                    className={i === lessonIndex ? "active" : ""}
                    key={l.id}
                    onClick={() => { setLessonIndex(i); setError(""); }}
                  >
                    <span className={`lesson-status ${enrollment?.completedLessonIds.includes(l.id) ? "done" : ""}`}>
                      {enrollment?.completedLessonIds.includes(l.id) ? <Check size={12} /> : i + 1}
                    </span>
                    <span>
                      {l.title}
                      <small>{lessonTypeLabel(l.type || "text")} · {l.duration} min</small>
                    </span>
                  </button>
                ))}
                {enrollment && (
                  <div className="reader-progress">
                    <span>
                      {learnerMode ? "Your progress" : "Selected learner's progress"}
                      <b>{enrollment.progress}%</b>
                    </span>
                    <Progress value={enrollment.progress} />
                  </div>
                )}
              </aside>
              <article className="lesson-content">
                {!learnerMode && (
                  <div className="learner-selector">
                    <label htmlFor="progress-learner">Track completion for</label>
                    <select
                      id="progress-learner"
                      className="field"
                      value={learnerId}
                      onChange={(e) => setLearnerId(e.target.value)}
                    >
                      <option value="">Preview without tracking</option>
                      {enrolled.map((e) => {
                        const learner = data.learners.find((l) => l.id === e.learnerId);
                        return learner ? <option key={e.id} value={learner.id}>{learner.name}</option> : null;
                      })}
                    </select>
                  </div>
                )}
                {learnerBrand && <BrandBadge company={learnerBrand} />}
                <span className="eyebrow">LESSON {lessonIndex + 1} OF {course.lessons.length}</span>
                <h3>{lesson?.title}</h3>
                <span className="reader-duration">
                  {lessonTypeIcon(lesson?.type || "text")}
                  {lessonTypeLabel(lesson?.type || "text")} · {lesson?.duration} minute read
                </span>

                {course.id === AURELIA_BRAND.courseId && lesson ? (
                  <AureliaInteractiveLesson
                    lessonId={lesson.id}
                    completedLessonIds={enrollment?.completedLessonIds || []}
                    onCompleteLesson={() => void completeLesson()}
                    onNavigateLessonIndex={(idx) => {
                      setLessonIndex(idx);
                      setError("");
                    }}
                  />
                ) : (
                  <>
                    {lesson && (lesson.type || "text") === "video" && (
                      <VideoViewer
                        asset={data.mediaAssets.find((asset) => asset.id === lesson.mediaAssetId)}
                        externalUrl={lesson.externalUrl}
                        onComplete={() => void completeLesson()}
                      />
                    )}
                    {lesson && (lesson.type || "text") === "presentation" && (
                      data.mediaAssets.find((asset) => asset.id === lesson.mediaAssetId) ? (
                        <PresentationViewer
                          asset={data.mediaAssets.find((asset) => asset.id === lesson.mediaAssetId)!}
                          onComplete={() => void completeLesson()}
                        />
                      ) : (
                        <div className="media-empty"><Presentation size={28} /><p>Upload a presentation for this lesson.</p></div>
                      )
                    )}
                    {lesson && (lesson.type || "text") === "pdf" && (
                      data.mediaAssets.find((asset) => asset.id === lesson.mediaAssetId) ? (
                        <PdfViewer asset={data.mediaAssets.find((asset) => asset.id === lesson.mediaAssetId)!} />
                      ) : (
                        <div className="media-empty"><FileText size={28} /><p>Upload a PDF for this lesson.</p></div>
                      )
                    )}
                    {lesson && (lesson.type || "text") === "scorm" && (
                      data.scormPackages.find((pkg) => pkg.id === lesson.scormPackageId) ? (
                        <ScormPlayer
                          pkg={data.scormPackages.find((pkg) => pkg.id === lesson.scormPackageId)!}
                          enrollment={enrollment}
                          learner={activeLearner || undefined}
                          lesson={lesson}
                          existingAttempt={existingScormAttempt}
                          completed={done}
                          onComplete={() => void completeLesson()}
                          onCommitAttempt={(payload) => {
                            if (!enrollment || !activeLearner || !lesson.scormPackageId) return;
                            onScormCommit({
                              enrollmentId: enrollment.id,
                              learnerId: activeLearner.id,
                              courseId: course.id,
                              lessonId: lesson.id,
                              packageId: lesson.scormPackageId,
                              ...payload,
                            });
                          }}
                        />
                      ) : (
                        <div className="media-empty"><PackageOpen size={28} /><p>Upload a SCORM package for this lesson.</p></div>
                      )
                    )}
                    {(lesson?.type || "text") === "text" && (
                      <>
                        <div className="lesson-text">
                          {renderTextWithLinks(lesson?.content || "This lesson is taking shape. Edit the course to add learning content.")}
                        </div>
                        {lesson?.externalUrl && /^https?:\/\//i.test(lesson.externalUrl) && (
                          <a
                        href={lesson.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lesson-link-card"
                      >
                        <Link2 size={16} />
                        <span>
                          <strong>Reference link</strong>
                          <small>{lesson.externalUrl}</small>
                        </span>
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </>
                )}
                {(lesson?.type || "text") !== "text" && lesson?.content && (
                  <div className="lesson-text media-notes">{renderTextWithLinks(lesson.content)}</div>
                )}
                  </>
                )}

                {error && <p className="form-error" role="alert">{error}</p>}
                {saveFeedback && !error && <p className="form-info" role="status"><Check size={14} />{saveFeedback}</p>}

                <div className="lesson-reader-actions">
                  {enrollment && lesson ? (
                    <>
                      <button
                        type="button"
                        className="button primary"
                        disabled={busy}
                        onClick={() => void saveAndContinue()}
                      >
                        {busy ? <Spinner /> : <CircleCheck size={16} />}
                        {lessonIndex < course.lessons.length - 1 ? "Save to Continue" : "Save & Finish Course"}
                        {lessonIndex < course.lessons.length - 1 && !busy && <ArrowRight size={14} />}
                      </button>
                      {done && (
                        <button
                          type="button"
                          className="button secondary completed-button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            setError("");
                            setSaveFeedback("");
                            try {
                              await onToggleLesson(enrollment, lesson.id, false);
                            } catch (e) {
                              setError((e as Error).message);
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          Completed · Mark incomplete
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="field-hint">
                      {enrolled.length ? "Select a learner above to save their progress." : "Enroll a learner to start tracking progress."}
                    </span>
                  )}

                  {enrollment?.progress === 100 && activeLearner && (
                    <button
                      type="button"
                      className="button primary"
                      onClick={() => onOpenCertificate(activeLearner, course.title, "Course", enrollment.completedAt || new Date().toISOString())}
                    >
                      <Award size={15} />Download Certificate
                    </button>
                  )}

                  {!enrollment && lessonIndex < course.lessons.length - 1 && (
                    <button
                      className="text-button green"
                      onClick={() => { setLessonIndex(lessonIndex + 1); setError(""); setSaveFeedback(""); }}
                    >
                      Next lesson<ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </article>
            </div>
          ) : (
            <EmptyState
              title="A blank page, full of possibility"
              description="Add a lesson to give your learners their next step."
              action={learnerMode ? undefined : "Add lessons"}
              onAction={learnerMode ? undefined : onEdit}
            />
          )
        )}

        {tab === "learners" && !learnerMode && (
          <div className="course-learners">
            {!enrolled.length ? (
              <EmptyState
                title="Better with people"
                description="Enroll your first learners and watch their progress grow."
                action={course.status === "published" ? "Enroll learners" : "Edit course to publish"}
                onAction={course.status === "published" ? onEnroll : onEdit}
              />
            ) : (
              enrolled.map((e) => {
                const learner = data.learners.find((l) => l.id === e.learnerId);
                return learner ? (
                  <div className="detail-person-row" key={e.id}>
                    <Avatar name={learner.name} color={learner.color} />
                    <div className="detail-person-name">
                      <strong>{learner.name}</strong>
                      <span>{learner.email}</span>
                    </div>
                    <div className="detail-enrollment-progress">
                      <Progress value={e.progress} />
                      <span>{e.progress}%</span>
                    </div>
                    {e.progress === 100 && (
                      <button
                        className="icon-button"
                        title="Download Certificate"
                        aria-label={`Download certificate for ${learner.name}`}
                        onClick={() => onOpenCertificate(learner, course.title, "Course", e.completedAt || new Date().toISOString())}
                      >
                        <Award size={16} />
                      </button>
                    )}
                    <button
                      className="icon-button"
                      title="View learning progress"
                      aria-label={`View ${learner.name}'s progress`}
                      onClick={() => { setLearnerId(learner.id); setTab("lessons"); }}
                    >
                      <ArrowRight size={16} />
                    </button>
                    <button
                      className="icon-button danger-text"
                      aria-label={`Unenroll ${learner.name}`}
                      onClick={() => onUnenroll(e)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ) : null;
              })
            )}
          </div>
        )}

        {!learnerMode && (
          <div className="modal-footer detail-footer">
            <button className="button secondary" onClick={onEdit}><Pencil size={14} />Edit course</button>
            <button className="icon-button danger-text" onClick={onDelete} aria-label="Delete course"><Trash2 size={17} /></button>
            <span />
            <button className="button primary" disabled={course.status !== "published"} onClick={onEnroll}>
              <Plus size={16} />Enroll learners
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function LearnerDetail({
  learner,
  data,
  onClose,
  onEdit,
  onDelete,
  onEnroll,
  onCourse,
  onUnenroll,
  onPreviewAsLearner,
  onOpenCertificate,
}: {
  learner: Learner;
  data: WorkspaceData;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onEnroll: () => void;
  onCourse: (id: string) => void;
  onUnenroll: (enrollment: Enrollment) => void;
  onPreviewAsLearner: (learnerId: string) => void;
  onOpenCertificate: (learner: Learner, title: string, kind: "Course" | "Learning Track", completedAt: string) => void;
}) {
  const company = data.companies.find((c) => c.id === learner.companyId) || null;
  const manager = data.learners.find((l) => l.id === learner.managerId);
  const track = data.tracks.find((t) => t.id === learner.trackId);
  const enrolled = data.enrollments.filter((e) => e.learnerId === learner.id);
  const progress = enrolled.length ? Math.round(enrolled.reduce((sum, e) => sum + e.progress, 0) / enrolled.length) : 0;

  const trackComplete =
    Boolean(track && track.courseIds.length > 0) &&
    track!.courseIds.every((cid) => enrolled.some((e) => e.courseId === cid && e.progress === 100));

  return (
    <Modal title="Learner profile" onClose={onClose} wide>
      <div className={company ? "branded" : ""} style={brandStyle(company)}>
        <div className="profile-hero">
          <Avatar name={learner.name} color={learner.color} size="large" />
          <div>
            <h2>{learner.name}</h2>
            <p>{learner.jobTitle}{company ? ` at ${company.name}` : ""}</p>
            <div className="employee-facts">
              <span>Employee no.<b>{learner.employeeNumber || "Not set"}</b></span>
              <span>Department<b>{learner.department || "Not set"}</b></span>
              <span>Manager<b>{manager?.name || "None"}</b></span>
              <span>Track<b>{track?.name || "Not assigned"}</b></span>
            </div>
            <span><Mail size={13} />{learner.email}</span>
          </div>
          <Badge status={learner.status} />
        </div>

        <div className="profile-stats">
          <div><span>Enrolled courses</span><strong>{enrolled.length}</strong></div>
          <div><span>Completed courses</span><strong>{enrolled.filter((e) => e.progress === 100).length}</strong></div>
          <div><span>Overall progress</span><strong>{progress}%</strong></div>
        </div>

        <div className="detail-section-title">
          <h3>Learning journey</h3>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {trackComplete && track && (
              <button
                className="button primary small-button"
                onClick={() => onOpenCertificate(learner, track.name, "Learning Track", new Date().toISOString())}
              >
                <Award size={14} />Track Certificate
              </button>
            )}
            <button className="text-button green" onClick={onEnroll}><Plus size={14} />Enroll in a course</button>
          </div>
        </div>

        <div className="learner-course-list">
          {enrolled.map((e) => {
            const course = data.courses.find((c) => c.id === e.courseId);
            return course ? (
              <div className="learner-course-row" key={e.id}>
                <span className={`stat-icon ${course.color}`}><BookOpen size={18} /></span>
                <button className="learner-course-name" onClick={() => onCourse(course.id)}>
                  <strong>{course.title}</strong>
                  <span>{e.completedLessonIds.length} of {course.lessons.length} lessons completed</span>
                </button>
                <div className="detail-enrollment-progress">
                  <Progress value={e.progress} />
                  <span>{e.progress}%</span>
                </div>
                {e.progress === 100 && (
                  <button
                    className="button secondary small-button"
                    onClick={() => onOpenCertificate(learner, course.title, "Course", e.completedAt || new Date().toISOString())}
                  >
                    <Award size={13} />Certificate
                  </button>
                )}
                <button className="icon-button" aria-label={`Open ${course.title}`} onClick={() => onCourse(course.id)}>
                  <Play size={16} />
                </button>
                <button className="icon-button danger-text" aria-label={`Unenroll from ${course.title}`} onClick={() => onUnenroll(e)}>
                  <Trash2 size={15} />
                </button>
              </div>
            ) : null;
          })}
          {!enrolled.length && (
            <EmptyState
              title="A world of learning awaits"
              description="Choose a course to help this learner take their first step."
              action="Enroll in a course"
              onAction={onEnroll}
            />
          )}
        </div>

        <div className="modal-footer detail-footer">
          <button className="button secondary" onClick={onEdit}><Pencil size={14} />Edit learner</button>
          <button className="button primary" onClick={() => onPreviewAsLearner(learner.id)}>
            <Eye size={14} />Preview Learner View
          </button>
          <span />
          <button className="button danger-outline" onClick={onDelete}><Trash2 size={14} />Delete learner</button>
        </div>
      </div>
    </Modal>
  );
}

export function CompanyDetail({
  company,
  data,
  onClose,
  onEdit,
  onDelete,
  onLearner,
  onAddLearner,
  onBranding,
  onPreviewAsLearner,
}: {
  company: Company;
  data: WorkspaceData;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onLearner: (learner: Learner) => void;
  onAddLearner: () => void;
  onBranding: () => void;
  onPreviewAsLearner: (learnerId: string) => void;
}) {
  const people = data.learners.filter((l) => l.companyId === company.id);
  const departments = Array.from(
    people.reduce((map, l) => {
      const key = l.department || "Unassigned";
      return map.set(key, (map.get(key) || 0) + 1);
    }, new Map<string, number>())
  );
  const enrolled = data.enrollments.filter((e) => people.some((l) => l.id === e.learnerId));
  const completed = enrolled.filter((e) => e.progress === 100).length;

  return (
    <Modal title={company.name} onClose={onClose} wide>
      <div className="branded company-detail-branded" style={brandStyle(company)}>
        <div className="profile-hero" style={{ background: company.brandAccent, borderColor: company.brandPrimary }}>
          <CompanyMark company={company} size="lg" />
          <div>
            <h2>{company.name}</h2>
            <p>{company.industry}</p>
            {company.website && (
              <a href={company.website} target="_blank" rel="noreferrer">
                {company.website.replace(/^https?:\/\//, "")}<ExternalLink size={12} />
              </a>
            )}
          </div>
          <Badge status={company.status} />
        </div>

        <div className="company-contact">
          <span><UserRound size={14} />{company.contactName || "No contact added"}</span>
          <span><Mail size={14} />{company.email || "No contact email"}</span>
          <span className="brand-swatch-chip">
            <i style={{ background: company.brandPrimary }} /> {company.brandPrimary}
          </span>
        </div>

        <div className="profile-stats">
          <div><span>Team learners</span><strong>{people.length}</strong></div>
          <div><span>Course enrollments</span><strong>{enrolled.length}</strong></div>
          <div><span>Completion rate</span><strong>{enrolled.length ? Math.round((completed / enrolled.length) * 100) : 0}%</strong></div>
        </div>

        {departments.length > 0 && (
          <div className="department-chips" aria-label="Departments">
            {departments.map(([name, count]) => (
              <span key={name} className="dept-chip">{name}<b>{count}</b></span>
            ))}
          </div>
        )}

        <div className="detail-section-title">
          <h3>Team members</h3>
          <button className="text-button green" onClick={onAddLearner}><Plus size={14} />Add learner</button>
        </div>

        <div className="company-people">
          {people.map((learner) => (
            <button className="detail-person-row" key={learner.id} onClick={() => onLearner(learner)}>
              <Avatar name={learner.name} color={learner.color} />
              <span className="detail-person-name">
                <strong>{learner.name}</strong>
                <span>{learner.jobTitle}{learner.department ? ` · ${learner.department}` : ""}</span>
              </span>
              <Badge status={learner.status} />
              <ArrowRight size={15} />
            </button>
          ))}
          {!people.length && (
            <EmptyState
              title="Make room for your people"
              description="Add your first learner to start this company's learning journey."
              action="Add a learner"
              onAction={onAddLearner}
            />
          )}
        </div>

        <div className="modal-footer detail-footer">
          <button className="button primary" onClick={onBranding}><Palette size={14} />Branding and logo</button>
          <button className="button secondary" onClick={onEdit}><Pencil size={14} />Edit company</button>
          {people[0] && (
            <button className="button secondary" onClick={() => onPreviewAsLearner(people[0].id)}>
              <Eye size={14} />Preview Portal
            </button>
          )}
          <span />
          <button className="button danger-outline" onClick={onDelete}><Trash2 size={14} />Delete company</button>
        </div>
      </div>
    </Modal>
  );
}
