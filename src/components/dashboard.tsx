"use client";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  UsersRound,
  BookOpen,
  CircleCheck,
  UserPlus,
  BookCheck,
  Sparkles,
  HardDriveDownload,
  TrendingUp,
  CalendarDays,
  ChevronDown,
  Plus,
  FileUp,
  Download,
  Briefcase,
  UserCheck,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import type { Activity, Course, View, WorkspaceData } from "@/lib/types";
import {
  buildHrComplianceCsv,
  filterLearnersByHr,
  getManagersList,
  getUniqueDepartments,
  type CompletionFilter,
} from "@/lib/hr-report";
import { WelcomeArt } from "./illustrations";
import { CourseCard } from "./course-card";
import { EmptyState, relativeTime } from "./ui";
import { downloadFile } from "./resource-views";
import { Icon3D, type Icon3DName } from "./icons-3d";

const activityIcons: Record<string, LucideIcon> = {
  enrollment: UserPlus,
  completion: CircleCheck,
  company: Building2,
  course: BookCheck,
  learner: UsersRound,
  backup: HardDriveDownload,
  media: FileUp,
};

export function ActivityFeed({ activities, compact = false }: { activities: Activity[]; compact?: boolean }) {
  if (!activities.length) return <EmptyState title="Your story starts here" description="New courses, enrollments, and milestones will appear here." />;
  return (
    <div className={`activity-feed ${compact ? "compact" : ""}`}>
      {activities.map((activity) => {
        const Icon = activityIcons[activity.type] || Sparkles;
        return (
          <div className="activity-item" key={activity.id}>
            <span className={`activity-icon activity-${activity.type}`}><Icon size={16} strokeWidth={1.7} /></span>
            <div className="activity-copy"><p>{activity.title}</p><span>{activity.description}</span></div>
            <time title={new Date(activity.createdAt).toLocaleString()}>{relativeTime(activity.createdAt)}</time>
          </div>
        );
      })}
    </div>
  );
}

function curve(points: [number, number][]) {
  return points
    .map((p, i) => {
      if (!i) return `M ${p[0]} ${p[1]}`;
      const previous = points[i - 1];
      const before = points[Math.max(0, i - 2)];
      const next = points[Math.min(points.length - 1, i + 1)];
      return `C ${previous[0] + (p[0] - before[0]) / 6} ${previous[1] + (p[1] - before[1]) / 6}, ${p[0] - (next[0] - previous[0]) / 6} ${p[1] - (next[1] - previous[1]) / 6}, ${p[0]} ${p[1]}`;
    })
    .join(" ");
}

function LearningChart({ enrollments, range }: { enrollments: WorkspaceData["enrollments"]; range: string }) {
  const [period, setPeriod] = useState("monthly");
  const [hover, setHover] = useState<number | null>(null);
  const days = period === "weekly" ? 7 : range === "year" ? 365 : range === "week" ? 7 : 30;
  const chart = useMemo(() => {
    const count = days === 7 ? 7 : 8;
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    const start = new Date(now.getTime() - days * 86400000);
    const values = Array.from({ length: count }, (_, i) => {
      const from = start.getTime() + (i * days) / count * 86400000;
      const to = start.getTime() + ((i + 1) * days) / count * 86400000;
      const inBucket = (time: string | null) => !!time && new Date(time).getTime() >= from && new Date(time).getTime() < to;
      return {
        enrolled: enrollments.filter((e) => inBucket(e.enrolledAt)).length,
        completed: enrollments.filter((e) => inBucket(e.completedAt)).length,
        label: new Date(to).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      };
    });
    const max = Math.max(8, Math.ceil(Math.max(...values.map((v) => Math.max(v.enrolled, v.completed))) / 4) * 4);
    const completed: [number, number][] = values.map((v, i) => [40 + (i * 550) / (count - 1), 136 - (v.completed / max) * 113]);
    const enrolled: [number, number][] = values.map((v, i) => [40 + (i * 550) / (count - 1), 136 - (v.enrolled / max) * 113]);
    return { values, max, completed, enrolled, total: values.reduce((sum, v) => sum + v.completed, 0) };
  }, [enrollments, days]);

  return (
    <section className="panel learning-panel">
      <div className="panel-heading">
        <div><h2>Learning activity</h2><p>Small steps. Meaningful progress.</p></div>
        <div className="segmented-control" aria-label="Chart time period">
          <button className={period === "weekly" ? "selected" : ""} onClick={() => setPeriod("weekly")}>Weekly</button>
          <button className={period === "monthly" ? "selected" : ""} onClick={() => setPeriod("monthly")}>Monthly</button>
        </div>
      </div>
      <div className="chart-summary">
        <p><strong>{chart.total}</strong><span>course completions</span><span className="chart-trend"><TrendingUp size={13} /> Keep growing</span></p>
        <div className="chart-legend"><span><i />Completions</span><span><i className="enrolled-dot" />Enrollments</span></div>
      </div>
      <div className="chart-wrap" onPointerLeave={() => setHover(null)}>
        <svg
          viewBox="0 0 620 164"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${chart.total} course completions in the last ${days} days`}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - box.left) / box.width) * 620;
            setHover(Math.max(0, Math.min(chart.values.length - 1, Math.round(((x - 40) / 550) * (chart.values.length - 1)))));
          }}
        >
          <defs>
            <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2BE0CE" stopOpacity=".28" />
              <stop offset="100%" stopColor="#050F24" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((tick) => {
            const y = 136 - tick * 28.25;
            return (
              <g key={tick}>
                <line x1="40" x2="600" y1={y} y2={y} stroke="#17304C" strokeDasharray={tick ? "3 4" : undefined} />
                <text x="24" y={y + 3} textAnchor="end" className="chart-axis">{(chart.max / 4) * tick}</text>
              </g>
            );
          })}
          <path d={`${curve(chart.completed)} L 590 136 L 40 136 Z`} fill="url(#chart-fill)" />
          <path d={curve(chart.enrolled)} stroke="#F79B2F" strokeWidth="2" strokeDasharray="5 5" fill="none" />
          <path d={curve(chart.completed)} stroke="#2BE0CE" strokeWidth="2.8" fill="none" />
          {chart.values.map((point, i) => (
            <text key={i} x={40 + (i * 550) / (chart.values.length - 1)} y="159" textAnchor="middle" className="chart-axis">{point.label}</text>
          ))}
          {hover !== null && (
            <g>
              <line x1={chart.completed[hover][0]} x2={chart.completed[hover][0]} y1="15" y2="136" stroke="#8CFBEB" strokeDasharray="3 3" />
              <circle cx={chart.completed[hover][0]} cy={chart.completed[hover][1]} r="5" fill="#2BE0CE" stroke="#050F24" strokeWidth="2" />
            </g>
          )}
        </svg>
        {hover !== null && (
          <div className="chart-tooltip" style={{ left: `${Math.min(77, Math.max(2, (chart.completed[hover][0] / 620) * 100 - 10))}%` }}>
            <strong>{chart.values[hover].label}</strong>
            <span>{chart.values[hover].completed} completions · {chart.values[hover].enrolled} enrollments</span>
          </div>
        )}
      </div>
    </section>
  );
}

export function Dashboard({
  data,
  navigate,
  openCourse,
  createCourse,
  showActivity,
}: {
  data: WorkspaceData;
  navigate: (view: View) => void;
  openCourse: (course: Course) => void;
  createCourse: () => void;
  showActivity: () => void;
}) {
  const [range, setRange] = useState("month");
  const [companyId, setCompanyId] = useState("all");
  const [department, setDepartment] = useState("all");
  const [managerId, setManagerId] = useState("all");
  const [completionStatus, setCompletionStatus] = useState<CompletionFilter>("all");

  const departments = getUniqueDepartments(data);
  const managers = getManagersList(data);

  const filteredLearners = filterLearnersByHr(data.learners, data, {
    companyId,
    department,
    managerId,
    completionStatus,
  });
  const filteredLearnerIds = new Set(filteredLearners.map((l) => l.id));
  const filteredEnrollments = data.enrollments.filter((e) => filteredLearnerIds.has(e.learnerId));

  const completion = filteredEnrollments.length
    ? Math.round((filteredEnrollments.filter((e) => e.progress === 100).length / filteredEnrollments.length) * 100)
    : 0;
  const cutoff = Date.now() - (range === "year" ? 365 : range === "week" ? 7 : 30) * 86400000;
  const recent = (rows: { createdAt: string }[]) => rows.filter((row) => new Date(row.createdAt).getTime() > cutoff).length;
  const timeLabel = range === "week" ? "this week" : range === "year" ? "this year" : "this month";

  const stats: { title: string; value: number | string; icon3d: Icon3DName; growth: number | null; target: View }[] = [
    { title: "Total companies", value: companyId === "all" ? data.companies.length : 1, icon3d: "companies", growth: recent(data.companies), target: "companies" },
    { title: "Matching learners", value: filteredLearners.length, icon3d: "learners", growth: recent(filteredLearners), target: "learners" },
    { title: "Total courses", value: data.courses.length, icon3d: "courses", growth: recent(data.courses), target: "courses" },
    { title: "Completion rate", value: `${completion}%`, icon3d: "completion", growth: null, target: "learners" },
  ];

  const visibleCourses = [...data.courses].sort((a, b) => (a.status === "published" ? -1 : 1) - (b.status === "published" ? -1 : 1)).slice(0, 3);

  function exportDashboardHrReport() {
    const csv = buildHrComplianceCsv(filteredLearners, data);
    downloadFile(csv, `hr-compliance-report-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8");
  }

  return (
    <div className="page-enter">
      <div className="page-heading">
        <div><h1>Dashboard</h1><p>Your multi-tenant corporate LMS workspace, at a glance.</p></div>
        <div className="heading-actions">
          <div className="select-button">
            <CalendarDays size={15} />
            <select aria-label="Dashboard date range" value={range} onChange={(e) => setRange(e.target.value)}>
              <option value="month">Last 30 days</option>
              <option value="week">Last 7 days</option>
              <option value="year">This year</option>
            </select>
            <ChevronDown size={13} />
          </div>
          <button className="button secondary" onClick={exportDashboardHrReport}>
            <Download size={15} />Export HR Report (CSV)
          </button>
          <button className="button primary" onClick={createCourse}><Plus size={17} />New course</button>
        </div>
      </div>

      <section className="panel dashboard-hr-filters" aria-label="HR Compliance filters">
        <div className="hr-select-group">
          <div className="select-button">
            <Building2 size={14} />
            <select aria-label="Dashboard filter by company" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
              <option value="all">All companies</option>
              {data.companies.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown size={13} />
          </div>
          <div className="select-button">
            <Briefcase size={14} />
            <select aria-label="Dashboard filter by department" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="all">All departments</option>
              {departments.map((d) => <option value={d} key={d}>{d}</option>)}
            </select>
            <ChevronDown size={13} />
          </div>
          <div className="select-button">
            <UserCheck size={14} />
            <select aria-label="Dashboard filter by manager" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
              <option value="all">All managers</option>
              {managers.map((m) => <option value={m.id} key={m.id}>{m.name}</option>)}
            </select>
            <ChevronDown size={13} />
          </div>
          <div className="select-button">
            <CheckCircle2 size={14} />
            <select aria-label="Dashboard filter by completion status" value={completionStatus} onChange={(e) => setCompletionStatus(e.target.value as CompletionFilter)}>
              <option value="all">All completion</option>
              <option value="completed">Completed (100%)</option>
              <option value="in_progress">In Progress</option>
              <option value="not_started">Not Started</option>
            </select>
            <ChevronDown size={13} />
          </div>
        </div>
        {(companyId !== "all" || department !== "all" || managerId !== "all" || completionStatus !== "all") && (
          <button
            className="text-button green"
            onClick={() => { setCompanyId("all"); setDepartment("all"); setManagerId("all"); setCompletionStatus("all"); }}
          >
            Reset filters
          </button>
        )}
      </section>

      <section className="welcome-banner">
        <div className="welcome-copy">
          <h2>Welcome back, {data.user?.name.split(" ")[0] || "Alex"}</h2>
          <p>Onboard corporate clients, apply custom branding, and track learning tracks with zero-cost browser storage.</p>
          <div className="welcome-actions">
            <button onClick={() => navigate("courses")} className="button hero-button">Explore courses<ArrowRight size={15} /></button>
            <button className="text-button" onClick={() => navigate("learners")}>Manage learners<ArrowUpRight size={14} /></button>
          </div>
        </div>
        <WelcomeArt />
      </section>

      <div className="stats-grid">
        {stats.map((stat) => (
          <button key={stat.title} className="stat-card" onClick={() => navigate(stat.target)}>
            <div className="stat-top"><Icon3D name={stat.icon3d} size={40} /><span>{stat.title}</span><ArrowUpRight className="stat-link" size={14} /></div>
            <div className="stat-bottom"><strong>{stat.value}</strong>{stat.growth !== null ? <span className="stat-change"><span><TrendingUp size={12} />+{stat.growth}</span> {timeLabel}</span> : <span className="stat-change completion-caption"><span className="tiny-dot" />Across filtered cohort</span>}</div>
          </button>
        ))}
      </div>

      <div className="dashboard-middle">
        <LearningChart enrollments={filteredEnrollments} range={range} />
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div><h2>Recent activity</h2><p>The latest in your workspace.</p></div>
            <button className="icon-button subtle" onClick={showActivity} aria-label="View all activity"><ArrowUpRight size={18} /></button>
          </div>
          <ActivityFeed activities={data.activities.slice(0, 4)} compact />
          <button className="activity-all" onClick={showActivity}>View all activity<ArrowRight size={14} /></button>
        </section>
      </div>

      <section className="dashboard-courses">
        <div className="section-heading">
          <div><h2>Your courses<span className="count-bubble">{data.courses.length}</span></h2><p>Good learning, ready to share.</p></div>
          <button className="text-button green" onClick={() => navigate("courses")}>View all courses<ArrowRight size={15} /></button>
        </div>
        {visibleCourses.length ? (
          <div className="course-grid">{visibleCourses.map((course) => <CourseCard key={course.id} course={course} data={data} onOpen={openCourse} />)}</div>
        ) : (
          <div className="panel"><EmptyState title="Big things start with a first course" description="Share what you know and give your people room to grow." action="Create your first course" onAction={createCourse} /></div>
        )}
      </section>
    </div>
  );
}
