"use client";
import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, BookOpen, Check, Plus, Route, UsersRound, X } from "lucide-react";
import { colors, type Course, type LearningTrack, type WorkspaceData } from "@/lib/types";
import { Avatar, EmptyState, Progress, Spinner } from "./ui";
import { Field } from "./forms";
import { RowActions } from "./resource-views";
import { Icon3D, type Icon3DName } from "./icons-3d";

const TRACK_ICON_CYCLE: Icon3DName[] = ["tracks", "leadership", "excellence", "courses", "companies"];

export function trackStats(track: LearningTrack, data: WorkspaceData) {
  const courses = track.courseIds.map((id) => data.courses.find((c) => c.id === id)).filter((c): c is Course => !!c);
  const members = data.learners.filter((l) => l.trackId === track.id);
  const memberIds = new Set(members.map((m) => m.id));
  const courseIds = new Set(courses.map((c) => c.id));
  const relevant = data.enrollments.filter((e) => memberIds.has(e.learnerId) && courseIds.has(e.courseId));
  const progress = relevant.length ? Math.round(relevant.reduce((sum, e) => sum + e.progress, 0) / relevant.length) : 0;
  const minutes = courses.reduce((sum, c) => sum + c.duration, 0);
  return { courses, members, progress, minutes };
}
export function TracksView({ data, onCreate, onEdit, onDelete }: { data: WorkspaceData; onCreate: () => void; onEdit: (track: LearningTrack) => void; onDelete: (track: LearningTrack) => void }) {
  return <div className="page-enter">
    <div className="page-heading"><div><h1>Learning tracks</h1><p>A clear path, in the right order, for every new team member.</p></div><div className="heading-actions"><button className="button primary" onClick={onCreate}><Plus size={17} />New track</button></div></div>
    {!data.tracks.length ? <div className="panel"><EmptyState title="Every journey needs a path" description="Group courses into an ordered track, then assign learners so they start with the right first step." action="Create a track" onAction={onCreate} /></div> : <div className="track-grid">{data.tracks.map((track, idx) => { const stats = trackStats(track, data); const iconName: Icon3DName = /leader|manage|exec/i.test(track.name) ? "leadership" : /excel|productiv|workplace/i.test(track.name) ? "excellence" : TRACK_ICON_CYCLE[idx % TRACK_ICON_CYCLE.length]; return <article className="track-card panel" key={track.id}>
      <div className="track-card-top"><Icon3D name={iconName} size={46} /><RowActions onEdit={() => onEdit(track)} onDelete={() => onDelete(track)} /></div>
      <h2>{track.name}</h2><p>{track.description || "No description yet."}</p>
      <div className="track-meta"><span><BookOpen size={13} />{stats.courses.length} courses</span><span><UsersRound size={13} />{stats.members.length} learners</span><span>{stats.minutes} min</span></div>
      <ol className="track-steps">{stats.courses.map((course, index) => <li key={course.id}><span className="lesson-number">{index + 1}</span><span>{course.title}</span>{course.status !== "published" && <small>Draft</small>}</li>)}{!stats.courses.length && <li className="muted">No courses yet. Edit this track to add some.</li>}</ol>
      <div className="track-footer"><div className="avatar-stack">{stats.members.slice(0, 4).map((m) => <Avatar key={m.id} name={m.name} color={m.color} size="small" />)}{!stats.members.length && <span className="muted">No learners yet</span>}</div><div className="track-progress"><span>Average progress</span><Progress value={stats.progress} /><b>{stats.progress}%</b></div></div>
    </article>; })}</div>}
  </div>;
}
export function TrackForm({ track, data, onSubmit, onClose }: { track?: LearningTrack; data: WorkspaceData; onSubmit: (values: Record<string, unknown>) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(track?.name || "");
  const [description, setDescription] = useState(track?.description || "");
  const [color, setColor] = useState(track?.color || "mint");
  const [courseIds, setCourseIds] = useState<string[]>((track?.courseIds || []).filter((id) => data.courses.some((c) => c.id === id)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const available = data.courses.filter((c) => c.status === "published" && !courseIds.includes(c.id));
  const titleOf = (id: string) => data.courses.find((c) => c.id === id)?.title || "Course";
  function move(index: number, delta: number) {
    setCourseIds((old) => {
      const target = index + delta;
      if (target < 0 || target >= old.length) return old;
      const next = [...old];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) { setError("Give your track a name with at least 2 characters."); return; }
    setBusy(true); setError("");
    try { await onSubmit({ name, description, color, courseIds }); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="resource-form">
    <div className="form-grid">
      <Field label="Track name" full><input className="field" placeholder="e.g. Engineering onboarding" minLength={2} maxLength={120} required value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="What this track is for" full><textarea className="field" rows={2} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
      <div className="form-field full-field"><span>Color</span><div className="color-picker">{colors.map((c) => <button key={c} type="button" className={`color-swatch ${c} ${color === c ? "selected" : ""}`} onClick={() => setColor(c)} aria-label={`Select ${c} color`} aria-pressed={color === c}>{color === c && <Check size={15} />}</button>)}</div></div>
    </div>
    <div className="track-builder">
      <div><h3>Track sequence</h3><p>Learners work through these courses in this order.</p>{courseIds.length ? <ol className="track-sequence">{courseIds.map((id, index) => <li key={id}><span className="lesson-number">{index + 1}</span><span>{titleOf(id)}</span><button type="button" className="icon-button" aria-label={`Move ${titleOf(id)} up`} onClick={() => move(index, -1)} disabled={index === 0}><ArrowUp size={14} /></button><button type="button" className="icon-button" aria-label={`Move ${titleOf(id)} down`} onClick={() => move(index, 1)} disabled={index === courseIds.length - 1}><ArrowDown size={14} /></button><button type="button" className="icon-button danger-text" aria-label={`Remove ${titleOf(id)}`} onClick={() => setCourseIds((old) => old.filter((c) => c !== id))}><X size={14} /></button></li>)}</ol> : <p className="field-hint">Add published courses from the list to build the path.</p>}</div>
      <div><h3>Available courses</h3><p>Only published courses can be added.</p>{available.length ? <ul className="track-available">{available.map((c) => <li key={c.id}><span>{c.title}<small>{c.lessons.length} lessons · {c.duration} min</small></span><button type="button" className="button secondary small-button" onClick={() => setCourseIds((old) => [...old, c.id])}><Plus size={13} />Add</button></li>)}</ul> : <p className="field-hint">{data.courses.some((c) => c.status === "published") ? "Every published course is already in this track." : "Publish a course to add it to a track."}</p>}</div>
    </div>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="modal-footer"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={busy}>{busy ? <Spinner /> : <Check size={16} />}{busy ? "Saving..." : track ? "Save track" : "Create track"}</button></div>
  </form>;
}
