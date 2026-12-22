import LmsApp from "@/components/lms-app";
import type { View } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const views: View[] = ["dashboard", "companies", "learners", "courses", "tracks", "backup"];
  const view: View = views.includes((params.view || "") as View) ? (params.view as View) : "dashboard";
  const initialLearnerMode = params.mode === "learner";
  return <LmsApp initialView={view} initialLearnerMode={initialLearnerMode} />;
}
