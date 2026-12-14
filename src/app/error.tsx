"use client";
import { ArrowRight, BookOpen } from "lucide-react";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="error-page"><span className="feature-icon mint"><BookOpen size={28} /></span><h1>Let’s turn the page.</h1><p>We couldn’t load your learning workspace. Your saved data is safe—please try again in a moment.</p><button className="button primary" onClick={reset}>Try again<ArrowRight size={16} /></button></main>;
}
