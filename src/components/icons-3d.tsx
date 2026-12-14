"use client";
import { useState } from "react";

export type Icon3DName =
  | "dashboard"
  | "companies"
  | "learners"
  | "courses"
  | "completion"
  | "tracks"
  | "leadership"
  | "excellence"
  | "backup"
  | "gradcap"
  | "certificate";

const ICON_IMAGE_MAP: Record<Icon3DName, string> = {
  dashboard: "/icons/dashboard.jpg",
  companies: "/icons/companies.jpg",
  learners: "/icons/learners.jpg",
  courses: "/icons/courses.jpg",
  completion: "/icons/completion.jpg",
  leadership: "/icons/track-leadership.jpg",
  certificate: "/icons/completion.jpg",
  gradcap: "/icons/completion.jpg",
  tracks: "/icons/tracks.jpg",
  excellence: "/icons/track-excellence.jpg",
  backup: "/icons/backup.jpg",
};

/**
 * Tactile 3D Isometric Education & Corporate Icon Tile
 * Uses studio-rendered Retsy-style 3D icons themed in the LD Content Solutions palette.
 */
export function Icon3D({ name, size = 40 }: { name: Icon3DName; size?: number }) {
  const [failed, setFailed] = useState(false);
  const src = ICON_IMAGE_MAP[name];

  if (failed) {
    return (
      <span className="icon-3d-tile" style={{ width: size, height: size }} aria-hidden="true">
        <svg viewBox="0 0 40 40" width={size * 0.65} height={size * 0.65} fill="none">
          <circle cx="20" cy="20" r="14" fill="#173655" stroke="#2BE0CE" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="6" fill="#F79B2F" />
        </svg>
      </span>
    );
  }

  return (
    <span className="icon-3d-tile" style={{ width: size, height: size }} aria-hidden="true">
      <img src={src} alt="" width={size} height={size} onError={() => setFailed(true)} />
    </span>
  );
}
