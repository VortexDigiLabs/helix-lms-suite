"use client";
import { useEffect, useState } from "react";
import { BookOpen, Clock3, ArrowUpRight } from "lucide-react";
import type { Course, WorkspaceData } from "@/lib/types";
import { getSeededCourseCover } from "@/lib/cloudinary";
import { useMediaUrl } from "@/lib/use-media-url";
import { CourseArt } from "./illustrations";
import { Avatar, Badge } from "./ui";

export function CourseCard({
  course,
  data,
  onOpen,
}: {
  course: Course;
  data: WorkspaceData;
  onOpen: (course: Course) => void;
}) {
  const enrolled = data.enrollments.filter((e) => e.courseId === course.id);
  const people = enrolled
    .slice(0, 3)
    .map((e) => data.learners.find((l) => l.id === e.learnerId))
    .filter((l) => !!l);

  const { url: idbCoverUrl } = useMediaUrl(course.coverAssetId);
  const resolvedCover = idbCoverUrl || course.coverImageUrl || getSeededCourseCover(course.title);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedCover]);

  return (
    <button
      className="course-card"
      onClick={() => onOpen(course)}
      aria-label={`Open ${course.title}`}
    >
      <div className={`course-art ${course.color}`}>
        <span className="course-category">{course.category}</span>
        {resolvedCover && !imgFailed ? (
          <img
            src={resolvedCover}
            alt={course.title}
            className="course-cover-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <CourseArt color={course.color} category={course.category} id={course.id} />
        )}
        <span className="course-open">
          <ArrowUpRight size={17} />
        </span>
      </div>
      <div className="course-card-body">
        <div className="course-card-copy">
          <h3>{course.title}</h3>
          <p className="course-description">{course.description}</p>
          <div className="course-meta">
            <span>
              <BookOpen size={13} />
              {course.lessons.length} lessons
            </span>
            <span className="meta-dot">·</span>
            <span>
              <Clock3 size={13} />
              {course.duration} min
            </span>
          </div>
        </div>
        <div className="course-card-bottom">
          <div className="course-people">
            <div className="avatar-stack">
              {people.map((person) => (
                <Avatar key={person.id} name={person.name} color={person.color} size="small" />
              ))}
            </div>
            <span>{enrolled.length ? `${enrolled.length} learners` : "Ready for learners"}</span>
          </div>
          <Badge status={course.status} />
        </div>
      </div>
    </button>
  );
}
