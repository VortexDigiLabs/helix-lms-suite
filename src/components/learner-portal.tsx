"use client";
import { Award, BookOpen, CheckCircle2, Clock3, LogOut, Play, Route } from "lucide-react";
import type { Company, Course, Learner, WorkspaceData } from "@/lib/types";
import { AURELIA_BRAND } from "@/lib/aurelia-demo-data";
import { CompanyMark, brandStyle, getContrastColor } from "./branding";
import { Avatar, Badge, EmptyState, Progress } from "./ui";

export function LearnerPortal({
  learner,
  company,
  data,
  onExitLearnerView,
  onOpenCourse,
  onOpenCertificate,
}: {
  learner: Learner;
  company: Company | null;
  data: WorkspaceData;
  onExitLearnerView: () => void;
  onOpenCourse: (course: Course) => void;
  onOpenCertificate: (title: string, kind: "Course" | "Learning Track", completedAt: string) => void;
}) {
  const enrolled = data.enrollments.filter((e) => e.learnerId === learner.id);
  const track = data.tracks.find((t) => t.id === learner.trackId) || null;
  const trackCourses = track
    ? track.courseIds.map((id) => data.courses.find((c) => c.id === id)).filter((c): c is Course => Boolean(c))
    : [];
  const trackEnrollments = trackCourses.map((c) => enrolled.find((e) => e.courseId === c.id));
  const trackComplete =
    track !== null &&
    trackCourses.length > 0 &&
    trackEnrollments.every((e) => e && e.progress === 100);
  const trackProgress = trackCourses.length
    ? Math.round(trackEnrollments.reduce((sum, e) => sum + (e?.progress || 0), 0) / trackCourses.length)
    : 0;
  const trackCompletedDate =
    trackEnrollments
      .map((e) => e?.completedAt)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop() || new Date().toISOString();

  const completedCourses = enrolled.filter((e) => e.progress === 100).length;
  const overallProgress = enrolled.length
    ? Math.round(enrolled.reduce((sum, e) => sum + e.progress, 0) / enrolled.length)
    : 0;

  const isAurelia = company?.id === AURELIA_BRAND.companyId;
  const primary = isAurelia ? AURELIA_BRAND.colors.terracotta : company?.brandPrimary || "#35684f";
  const secondary = isAurelia ? AURELIA_BRAND.colors.sand : company?.brandAccent || "#e8f0df";
  const primaryInk = isAurelia ? AURELIA_BRAND.colors.canvas : getContrastColor(primary);
  const secondaryInk = isAurelia ? AURELIA_BRAND.colors.charcoal : getContrastColor(secondary);

  return (
    <div
      className="learner-portal branded"
      style={{
        ...brandStyle(company),
        ...(isAurelia
          ? {
              background: AURELIA_BRAND.colors.canvas,
              color: AURELIA_BRAND.colors.charcoal,
              minHeight: "100vh",
            }
          : {}),
      }}
    >
      <header
        className="learner-topbar"
        style={{
          borderBottomColor: isAurelia ? AURELIA_BRAND.colors.eucalyptus : secondary,
          ...(isAurelia
            ? {
                background: AURELIA_BRAND.colors.eucalyptus,
                color: AURELIA_BRAND.colors.canvas,
              }
            : {}),
        }}
      >
        <div className="learner-brand-lockup">
          {company ? (
            <CompanyMark company={company} size="md" />
          ) : (
            <Avatar name={learner.name} color={learner.color} />
          )}
          <div>
            <strong style={isAurelia ? { color: AURELIA_BRAND.colors.canvas } : undefined}>
              {company?.name || data.workspace.name}
            </strong>
            <small style={isAurelia ? { color: "rgba(250,246,240,0.88)" } : undefined}>
              {isAurelia ? "Fourways Staff Training Portal · 60-Day Pilot" : "Employee Learning Portal"}
            </small>
          </div>
        </div>
        <div className="learner-topbar-right">
          <div className="learner-identity">
            <Avatar name={learner.name} color={learner.color} size="small" />
            <span>
              <strong>{learner.name}</strong>
              <small>{learner.jobTitle}{learner.employeeNumber ? ` · #${learner.employeeNumber}` : ""}</small>
            </span>
          </div>
          <button
            type="button"
            className="button secondary small-button"
            onClick={onExitLearnerView}
          >
            <LogOut size={14} />Exit Learner View
          </button>
        </div>
      </header>

      <main className="learner-portal-main">
        <section
          className="learner-hero"
          style={{ background: secondary, color: secondaryInk, borderColor: primary }}
        >
          <div>
            <h1>Welcome back, {learner.firstName || learner.name.split(" ")[0]}</h1>
            <p style={{ color: secondaryInk, opacity: 0.85 }}>
              {learner.department ? `${learner.department} · ` : ""}
              {learner.jobTitle}
              {company ? ` at ${company.name}` : ""}
            </p>
          </div>
          <div className="learner-hero-stats">
            <div>
              <span>Enrolled</span>
              <strong>{enrolled.length}</strong>
            </div>
            <div>
              <span>Completed</span>
              <strong>{completedCourses}</strong>
            </div>
            <div>
              <span>Overall</span>
              <strong>{overallProgress}%</strong>
            </div>
          </div>
        </section>

        {track && (
          <section className="panel learner-track-banner">
            <div className="learner-track-head">
              <div>
                <span className="learner-track-label" style={{ color: primary }}>
                  <Route size={14} /> Assigned Learning Track
                </span>
                <h2>{track.name}</h2>
                <p>{track.description}</p>
              </div>
              <div className="learner-track-actions">
                <div className="learner-track-progress">
                  <span>{trackProgress}% complete</span>
                  <Progress value={trackProgress} />
                </div>
                {trackComplete && (
                  <button
                    type="button"
                    className="button primary small-button"
                    style={{ background: primary, borderColor: primary, color: primaryInk }}
                    onClick={() => onOpenCertificate(track.name, "Learning Track", trackCompletedDate)}
                  >
                    <Award size={14} />Download Track Certificate
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="learner-courses-section">
          <div className="section-heading">
            <div>
              <h2>My assigned courses <span className="count-bubble">{enrolled.length}</span></h2>
              <p>Complete lessons at your own pace and download certificates as you finish.</p>
            </div>
          </div>

          {!enrolled.length ? (
            <div className="panel">
              <EmptyState
                title="No courses assigned yet"
                description="Your training administrator will enrol you in courses or a learning track shortly."
              />
            </div>
          ) : (
            <div className="learner-course-grid">
              {enrolled.map((enr) => {
                const course = data.courses.find((c) => c.id === enr.courseId);
                if (!course) return null;
                const isComplete = enr.progress === 100;
                return (
                  <article key={enr.id} className="panel learner-course-card">
                    <div className="learner-course-card-top">
                      <span className="learner-course-cat" style={{ background: secondary, color: secondaryInk }}>
                        {course.category}
                      </span>
                      <Badge status={isComplete ? "complete" : "active"} />
                    </div>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <div className="course-meta">
                      <span><BookOpen size={12} />{enr.completedLessonIds.length} / {course.lessons.length} lessons</span>
                      <span><Clock3 size={12} />{course.duration} min</span>
                    </div>
                    <div className="learner-course-progress">
                      <Progress value={enr.progress} />
                      <span>{enr.progress}%</span>
                    </div>
                    <div className="learner-course-card-actions">
                      <button
                        type="button"
                        className="button primary small-button"
                        style={{ background: primary, borderColor: primary, color: primaryInk }}
                        onClick={() => onOpenCourse(course)}
                      >
                        {isComplete ? <CheckCircle2 size={14} /> : <Play size={14} />}
                        {isComplete ? "Review course" : enr.progress > 0 ? "Continue learning" : "Start course"}
                      </button>
                      {isComplete && (
                        <button
                          type="button"
                          className="button secondary small-button"
                          onClick={() => onOpenCertificate(course.title, "Course", enr.completedAt || new Date().toISOString())}
                        >
                          <Award size={14} />Download Certificate
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer
          style={{
            marginTop: 32,
            paddingTop: 18,
            borderTop: `1px solid ${isAurelia ? AURELIA_BRAND.colors.sand : "rgba(255,255,255,0.12)"}`,
            textAlign: "center",
            fontSize: 12,
            opacity: 0.85,
          }}
        >
          {AURELIA_BRAND.publicCredit}
        </footer>
      </main>
    </div>
  );
}
