"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  Captions,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Lock,
  Users,
  RotateCcw,
  Home,
  BookOpen,
  Trophy,
  Sparkles,
  BedDouble,
  UtensilsCrossed,
  Star,
  ArrowRight,
  Volume2,
  CheckCircle2,
  Timer,
  KeyRound,
  Download,
  LogOut,
} from "lucide-react";
import type { Enrollment, Learner } from "@/lib/types";
import {
  AURELIA_BRAND,
  AURELIA_LESSON_IDS,
  AURELIA_STAFF_SEATS,
} from "@/lib/aurelia-demo-data";

const SEAT_COLORS = [
  "#A53327",
  "#719B87",
  "#966D7E",
  "#FA9749",
  "#5B7A6B",
  "#B7794C",
  "#A53327",
  "#719B87",
  "#966D7E",
  "#5B7A6B",
];

const SOP = [
  {
    n: 1,
    title: "Warm Arrival",
    time: "0-1 min",
    desc: "Eye contact, genuine smile, and use the guest surname within 10 seconds. Put warmth before paperwork: make them feel expected, not processed.",
    tip: "Good morning, Mrs Naidoo. We have been expecting you. Welcome to The Cedar.",
  },
  {
    n: 2,
    title: "Seamless Verification",
    time: "1-3 min",
    desc: "Confirm the digital pre-check-in, ID and payment quietly while offering a welcome drink. Narrate each step so there are no surprises.",
    tip: "Offer sparkling water, chilled iced tea or coffee while details are confirmed.",
  },
  {
    n: 3,
    title: "Room & Story Handover",
    time: "3-4 min",
    desc: "Walk guests toward the lift, highlight one suite detail they will love, and confirm breakfast hours and any personal preferences noted.",
    tip: "Point out courtyard light, the reading nook, or the soak tub: one story, not a list.",
  },
  {
    n: 4,
    title: "Instant Recovery Rule",
    time: "4-5 min",
    desc: "Acknowledge, own and resolve any hiccup before the guest reaches their room. Never defer, deflect or hand the problem to the next shift.",
    tip: "Acknowledge, then Own, then Resolve, then Follow up personally within the hour.",
  },
];

const QUESTIONS = [
  {
    q: "A VIP guest arrives 45 minutes early and their suite is not ready yet. What is your first priority?",
    sub: "Early arrival · Suite not ready",
    options: [
      "Ask them to wait quietly in reception until housekeeping calls",
      "Warmly welcome them by surname, offer a welcome drink and lounge comfort, and give an honest, specific update time",
      "Complete the full verification paperwork first so check-in is technically finished",
      "Offer an immediate discount before checking what alternatives exist",
    ],
    correct: 1,
    coach:
      "Warmth comes first. Acknowledge the wait honestly, make them comfortable, and give a specific time. Never leave a VIP feeling like an inconvenience.",
  },
  {
    q: "The booking note asked for a quiet courtyard room, but a street-facing room was assigned. How do you apply the Instant Recovery Rule?",
    sub: "Special request missed · Instant Recovery Rule",
    options: [
      "Explain that room changes are not possible during busy periods",
      "Ask the guest to raise it with management later if it still bothers them",
      "Acknowledge, own it, and resolve it before they reach the room: reassign or offer the best alternative with a personal handover",
      "Note it in the system for the next shift to review",
    ],
    correct: 2,
    coach:
      "Acknowledge, own, resolve, before they reach the room. Apologise without excuses, find the courtyard alternative, and hand over personally.",
  },
  {
    q: 'Why do we teach the "why" behind each step instead of handing out printed checklists?',
    sub: "The Cedar way · Beyond the checklist",
    options: [
      "When staff understand the purpose, they adapt with genuine warmth instead of sounding robotic",
      "Printed checklists are simply harder to keep updated",
      "It makes every training session shorter",
      "Guests prefer longer explanations at the check-in desk",
    ],
    correct: 0,
    coach:
      "Understanding the why builds confidence. Staff who know the purpose can adapt naturally. Checklists alone produce robotic, policy-first service.",
  },
];

function KeyEmblem({ size = 38, stroke = "#A53327" }: { size?: number; stroke?: string }) {
  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 64 80"
      fill="none"
      aria-label="The Cedar key emblem"
    >
      <g
        stroke={stroke}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="20" cy="20" r="9" />
        <circle cx="44" cy="20" r="9" />
        <circle cx="32" cy="11" r="9" />
        <path d="M32 14 L40 23 L32 32 L24 23 Z" fill={stroke} fillOpacity=".14" />
        <circle cx="32" cy="23" r="2.4" fill={stroke} stroke="none" />
        <path d="M32 32 V66" />
        <path d="M32 53 H44 V59 H38 V65 H44" />
      </g>
    </svg>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

interface MobileState {
  screen: number;
  deck: number;
  videoTime: number;
  videoDone: boolean;
  captions: boolean;
  avatarDone: boolean;
  sopChecked: boolean[];
  sopOpen: number;
  sopConfirmed: boolean;
  rot: number;
}

const DEFAULT_MOBILE_STATE: MobileState = {
  screen: 0,
  deck: 0,
  videoTime: 0,
  videoDone: false,
  captions: true,
  avatarDone: false,
  sopChecked: [false, false, false, false],
  sopOpen: 0,
  sopConfirmed: false,
  rot: 18,
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] || "A"}${parts[1]?.[0] || ""}`.toUpperCase();
}

function getShortName(firstName: string, lastName: string, fallback: string) {
  if (firstName && lastName) return `${firstName} ${lastName[0].toUpperCase()}.`;
  return fallback;
}

export interface AureliaMobilePortalProps {
  learner: Learner;
  learners: Learner[];
  enrollments: Enrollment[];
  onSelectLearner: (learnerId: string) => void;
  onSyncLesson: (learnerId: string, lessonId: string, completed: boolean) => void;
  onExitLearnerView: () => void;
}

export function AureliaMobilePortal({
  learner,
  learners,
  enrollments,
  onSelectLearner,
  onSyncLesson,
  onExitLearnerView,
}: AureliaMobilePortalProps) {
  const staffSeats = useMemo(() => {
    const source = learners.length > 0 ? learners : AURELIA_STAFF_SEATS.map((s) => ({
      id: s.id,
      name: `${s.firstName} ${s.lastName}`,
      firstName: s.firstName,
      lastName: s.lastName,
      jobTitle: s.jobTitle,
      department: s.department,
    }));
    return source.slice(0, 10).map((l, idx) => ({
      id: l.id,
      seatNumber: idx + 1,
      firstName: l.firstName || l.name.split(/\s+/)[0] || "Team",
      name: getShortName(l.firstName, l.lastName, l.name),
      fullName: l.name,
      role: l.jobTitle || "Hospitality Team",
      dept: l.department || "Front Desk",
      initials: getInitials(l.name),
      color: SEAT_COLORS[idx % SEAT_COLORS.length],
    }));
  }, [learners]);

  const activeSeat = staffSeats.find((s) => s.id === learner.id) || staffSeats[0];
  const activeEnrollment = enrollments.find((e) => e.learnerId === learner.id);
  const completedIds = activeEnrollment?.completedLessonIds || [];

  const [s, setS] = useState<MobileState>(() => ({
    ...DEFAULT_MOBILE_STATE,
    videoDone: completedIds.includes(AURELIA_LESSON_IDS.introVideo),
    avatarDone: completedIds.includes(AURELIA_LESSON_IDS.brandAvatar),
    sopChecked: completedIds.includes(AURELIA_LESSON_IDS.interactiveSop)
      ? [true, true, true, true]
      : [false, false, false, false],
    sopConfirmed: completedIds.includes(AURELIA_LESSON_IDS.interactiveSop),
  }));
  const [playing, setPlaying] = useState(false);
  const [morningDuration, setMorningDuration] = useState(24);
  const [activePreview, setActivePreview] = useState<"housekeeping" | "dietary" | null>(null);
  const [avatarPlaying, setAvatarPlaying] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() =>
    completedIds.includes(AURELIA_LESSON_IDS.gamifiedQuiz) ? [1, 2, 0] : []
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [installEvt, setInstallEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [avatarElapsed, setAvatarElapsed] = useState(0);
  const morningAudioRef = useRef<HTMLAudioElement | null>(null);
  const morningFallbackRef = useRef<number | null>(null);
  const miaAudioRef = useRef<HTMLAudioElement | null>(null);
  const miaFallbackRef = useRef<number | null>(null);
  const lastLearnerIdRef = useRef<string>(learner.id);

  const morningAudioSrc = AURELIA_STAFF_SEATS.some((seat) => seat.id === activeSeat.id)
    ? `/aurelia/media/morning-shift/${activeSeat.id}.mp3`
    : "/aurelia/media/morning-shift/default.mp3";

  const stopMorningAudio = (reset = false) => {
    if (morningAudioRef.current) {
      morningAudioRef.current.pause();
      if (reset) morningAudioRef.current.currentTime = 0;
    }
    if (morningFallbackRef.current) {
      window.clearInterval(morningFallbackRef.current);
      morningFallbackRef.current = null;
    }
    setPlaying(false);
  };

  // Re-hydrate completion state cleanly when switching between the 10 staff seats
  useEffect(() => {
    if (lastLearnerIdRef.current === learner.id) return;
    lastLearnerIdRef.current = learner.id;
    const ids = enrollments.find((e) => e.learnerId === learner.id)?.completedLessonIds || [];
    stopMorningAudio(true);
    setAvatarPlaying(false);
    if (miaAudioRef.current) {
      miaAudioRef.current.pause();
      miaAudioRef.current.currentTime = 0;
    }
    setAvatarElapsed(0);
    setSelected(null);
    setQIdx(0);
    setAnswers(ids.includes(AURELIA_LESSON_IDS.gamifiedQuiz) ? [1, 2, 0] : []);
    setS((prev) => ({
      ...DEFAULT_MOBILE_STATE,
      screen: prev.screen,
      videoDone: ids.includes(AURELIA_LESSON_IDS.introVideo),
      videoTime: ids.includes(AURELIA_LESSON_IDS.introVideo) ? morningDuration : 0,
      avatarDone: ids.includes(AURELIA_LESSON_IDS.brandAvatar),
      sopChecked: ids.includes(AURELIA_LESSON_IDS.interactiveSop)
        ? [true, true, true, true]
        : [false, false, false, false],
      sopConfirmed: ids.includes(AURELIA_LESSON_IDS.interactiveSop),
    }));
  }, [learner.id, enrollments, morningDuration]);

  // Register PWA service worker and install prompt
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  // Stop morning shift audio when navigating away from Lesson 1
  useEffect(() => {
    if (s.screen !== 1 || s.deck !== 0) {
      stopMorningAudio(false);
    }
  }, [s.screen, s.deck]);

  // Cleanup audio fallback timers on unmount
  useEffect(() => {
    return () => {
      if (morningFallbackRef.current) window.clearInterval(morningFallbackRef.current);
      if (miaFallbackRef.current) window.clearInterval(miaFallbackRef.current);
    };
  }, []);

  // Sync completed lessons back to Helix LMS Suite localStorage state
  const quizDone = answers.length === 3;

  useEffect(() => {
    if (s.videoDone && !completedIds.includes(AURELIA_LESSON_IDS.introVideo)) {
      onSyncLesson(learner.id, AURELIA_LESSON_IDS.introVideo, true);
    }
  }, [s.videoDone, completedIds, learner.id, onSyncLesson]);

  useEffect(() => {
    if (s.avatarDone && !completedIds.includes(AURELIA_LESSON_IDS.brandAvatar)) {
      onSyncLesson(learner.id, AURELIA_LESSON_IDS.brandAvatar, true);
    }
  }, [s.avatarDone, completedIds, learner.id, onSyncLesson]);

  useEffect(() => {
    if (s.sopConfirmed && !completedIds.includes(AURELIA_LESSON_IDS.interactiveSop)) {
      onSyncLesson(learner.id, AURELIA_LESSON_IDS.interactiveSop, true);
    }
  }, [s.sopConfirmed, completedIds, learner.id, onSyncLesson]);

  useEffect(() => {
    if (quizDone && !completedIds.includes(AURELIA_LESSON_IDS.gamifiedQuiz)) {
      onSyncLesson(learner.id, AURELIA_LESSON_IDS.gamifiedQuiz, true);
    }
  }, [quizDone, completedIds, learner.id, onSyncLesson]);

  const toggleMorningAudio = () => {
    const audio = morningAudioRef.current;
    if (playing) {
      stopMorningAudio(false);
      return;
    }

    // Pause Mia if playing so audio tracks never overlap
    if (avatarPlaying) {
      if (miaAudioRef.current) miaAudioRef.current.pause();
      if (miaFallbackRef.current) {
        window.clearInterval(miaFallbackRef.current);
        miaFallbackRef.current = null;
      }
      setAvatarPlaying(false);
    }

    if (audio && s.videoTime >= Math.max(morningDuration - 0.5, 1)) {
      audio.currentTime = 0;
      setS((p) => ({ ...p, videoTime: 0 }));
    }

    setPlaying(true);
    if (audio) {
      audio.play().catch(() => {
        if (morningFallbackRef.current) window.clearInterval(morningFallbackRef.current);
        morningFallbackRef.current = window.setInterval(() => {
          setS((p) => {
            const dur = Math.max(morningDuration, 1);
            const nt = Math.min(dur, +(p.videoTime + 0.25).toFixed(2));
            if (nt >= dur) {
              if (morningFallbackRef.current) {
                window.clearInterval(morningFallbackRef.current);
                morningFallbackRef.current = null;
              }
              setPlaying(false);
              return { ...p, videoTime: dur, videoDone: true };
            }
            return { ...p, videoTime: nt, videoDone: nt >= dur - 1 || p.videoDone };
          });
        }, 250);
      });
    }
  };

  const toggleMiaAudio = () => {
    const audio = miaAudioRef.current;
    if (avatarPlaying) {
      if (audio) audio.pause();
      if (miaFallbackRef.current) {
        window.clearInterval(miaFallbackRef.current);
        miaFallbackRef.current = null;
      }
      setAvatarPlaying(false);
      return;
    }

    // Pause morning shift audio if playing
    stopMorningAudio(false);

    setAvatarPlaying(true);
    if (audio) {
      audio.play().catch(() => {
        if (miaFallbackRef.current) window.clearInterval(miaFallbackRef.current);
        miaFallbackRef.current = window.setInterval(() => {
          setAvatarElapsed((prev) => {
            if (prev + 0.5 >= 26) {
              if (miaFallbackRef.current) {
                window.clearInterval(miaFallbackRef.current);
                miaFallbackRef.current = null;
              }
              setAvatarPlaying(false);
              setS((p) => ({ ...p, avatarDone: true }));
              return 26;
            }
            return prev + 0.5;
          });
        }, 500);
      });
    }
  };

  const sopAll = s.sopChecked.every(Boolean);
  const score = answers.filter((a, i) => a === QUESTIONS[i]?.correct).length;
  const xp = score * 100;
  const progress = Math.round(
    (Math.min(s.videoTime / Math.max(morningDuration, 1), 1) * 18) +
      (s.videoDone ? 7 : 0) +
      (s.avatarDone ? 25 : 0) +
      ((s.sopChecked.filter(Boolean).length / 4) * 18) +
      (s.sopConfirmed ? 7 : 0) +
      (quizDone ? 25 : (answers.length / 3) * 15)
  );
  const cappedProgress = Math.min(100, progress);
  const fmt = (t: number) => `0:${String(Math.floor(t)).padStart(2, "0")}`;
  const videoRatio = s.videoTime / Math.max(morningDuration, 1);
  const caption =
    videoRatio < 0.25
      ? `Good morning, ${activeSeat.firstName}. Welcome to The Cedar.`
      : videoRatio < 0.55
        ? "The first 90 seconds set the tone for the entire stay."
        : videoRatio < 0.80
          ? "Warmth first, paperwork second, always."
          : "Let us make every arrival feel personally expected.";

  const completedSeatsCount = staffSeats.filter((st) => {
    const enr = enrollments.find((e) => e.learnerId === st.id);
    return (enr?.progress || 0) === 100;
  }).length;
  const seatsRemaining = Math.max(0, staffSeats.length - completedSeatsCount);

  const go = (n: number) => setS((p) => ({ ...p, screen: n }));
  const replay = () => {
    setAnswers([]);
    setQIdx(0);
    setSelected(null);
    setAvatarPlaying(false);
    stopMorningAudio(true);
    setAvatarElapsed(0);
    if (miaAudioRef.current) {
      miaAudioRef.current.pause();
      miaAudioRef.current.currentTime = 0;
    }
    setS((p) => ({
      ...p,
      screen: 1,
      deck: 0,
      videoTime: 0,
      videoDone: false,
      avatarDone: false,
      sopChecked: [false, false, false, false],
      sopConfirmed: false,
    }));
  };

  const screenNames = ["Staff Home", "SOP Deck", "Knowledge Quiz"];

  return (
    <div className="aurelia-mobile-portal min-h-[100dvh] bg-[#17211E] text-[#231F20] flex items-center justify-center sm:py-6 relative overflow-hidden">
      <audio
        ref={morningAudioRef}
        src={morningAudioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            setMorningDuration(d);
            setS((p) => (p.videoTime > d ? { ...p, videoTime: d } : p));
          }
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          const ct = el.currentTime;
          const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : morningDuration;
          setS((p) => ({
            ...p,
            videoTime: ct,
            videoDone: ct >= Math.max(dur - 1, 1) || p.videoDone,
          }));
        }}
        onEnded={() => {
          setPlaying(false);
          setS((p) => ({ ...p, videoTime: morningDuration, videoDone: true }));
        }}
      />
      <audio
        ref={miaAudioRef}
        src="/aurelia/media/mia-intro.mp3"
        preload="metadata"
        onTimeUpdate={(e) => setAvatarElapsed(e.currentTarget.currentTime)}
        onEnded={() => {
          setAvatarPlaying(false);
          setS((p) => ({ ...p, avatarDone: true }));
        }}
      />

      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(600px 400px at 15% 10%, #719B87 0, transparent 60%), radial-gradient(600px 400px at 85% 90%, #A53327 0, transparent 55%), radial-gradient(400px 300px at 80% 10%, #FA9749 0, transparent 60%)",
        }}
      />

      {/* Desktop Left Panel */}
      <div className="hidden lg:block absolute left-10 top-1/2 -translate-y-1/2 text-[#FAF6F0] max-w-[290px] z-10">
        <KeyEmblem size={56} stroke="#FA9749" />
        <p className="font-display text-5xl leading-[0.95] mt-4">
          The Cedar
          <br />
          <span className="text-xl tracking-[0.26em]">BOUTIQUE HOTEL</span>
        </p>
        <p className="text-sm text-white/75 mt-4 leading-relaxed">
          A 3-minute pilot in Fourways, Johannesburg that turns a printed SOP into warm, confident, guest-ready behaviour.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-[11px]">
          <span className="border border-white/25 rounded-full px-3 py-1">Helix LMS Suite</span>
          <span className="border border-white/25 rounded-full px-3 py-1">LD Content Solutions</span>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#A53327] text-white px-4 py-2.5 text-xs font-bold shadow-lg hover:bg-[#8E2A20] transition"
          >
            <Home size={14} /> Hotel Website
          </Link>
          <button
            type="button"
            onClick={onExitLearnerView}
            className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0] text-[#231F20] px-4 py-2.5 text-xs font-bold shadow-lg hover:bg-[#E6CCAE] transition"
          >
            <LogOut size={14} /> Exit Learner View
          </button>
        </div>
      </div>

      {/* Desktop Right Panel */}
      <div className="hidden lg:block absolute right-10 top-1/2 -translate-y-1/2 text-white/75 max-w-[230px] text-sm leading-relaxed z-10">
        <p className="text-white font-semibold">Installable staff companion</p>
        <p className="mt-2">
          Built for 390 to 430px mobile viewports. Progress syncs live to the Helix LMS Suite Admin Dashboard.
        </p>
        <p className="mt-4 text-xs">
          Theme #719B87 · Standalone display
          <br />
          {staffSeats.length} / 10 pilot seats active
        </p>
        <p className="mt-4 text-[11px] text-white/55">
          {AURELIA_BRAND.publicCredit}
        </p>
      </div>

      {/* PHONE FRAME */}
      <div className="relative z-20 w-full max-w-[432px] h-[100dvh] sm:h-[880px] sm:max-h-[94dvh] bg-[#FAF6F0] sm:rounded-[2.6rem] sm:border-[10px] sm:border-[#111] shadow-[0_30px_80px_rgba(0,0,0,.55)] overflow-hidden flex flex-col">
        <div className="hidden sm:block absolute top-2 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-50" />

        {/* TOP BAR */}
        <header className="shrink-0 bg-[#FAF6F0]/95 backdrop-blur border-b border-[#E6CCAE] px-3.5 pt-3 sm:pt-8 pb-3 z-40">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              title="Back to The Cedar Boutique Hotel website"
              className="flex items-center gap-2 min-w-0 hover:opacity-85 transition"
            >
              <div className="w-8 h-8 rounded-full bg-white border border-[#E6CCAE] grid place-items-center shadow-sm shrink-0">
                <KeyEmblem size={16} />
              </div>
              <div className="leading-none min-w-0">
                <p className="font-display font-bold text-[17px] tracking-wide truncate text-[#231F20]">
                  THE CEDAR
                </p>
                <p className="text-[7.5px] tracking-[0.2em] font-bold text-[#719B87] mt-0.5 truncate">
                  FOURWAYS · STAFF APP
                </p>
              </div>
            </Link>

            <div className="ml-auto flex items-center gap-1 shrink-0">
              <Link
                href="/"
                className="text-[9.5px] font-bold bg-white border border-[#E6CCAE] text-[#231F20] rounded-full px-2 py-1.5 inline-flex items-center gap-1 whitespace-nowrap hover:border-[#A53327] transition"
                aria-label="Go to The Cedar Boutique Hotel website"
              >
                <Home size={10} /> Hotel
              </Link>
              <button
                type="button"
                onClick={onExitLearnerView}
                className="text-[9.5px] font-bold bg-[#231F20] text-[#FAF6F0] rounded-full px-2 py-1.5 inline-flex items-center gap-1 whitespace-nowrap"
                aria-label="Exit Learner View"
              >
                <LogOut size={10} /> Admin
              </button>
              <span className="text-[8.5px] font-extrabold bg-[#719B87] text-white rounded-full px-1.5 py-1 leading-none text-center">
                HELIX
              </span>
            </div>
          </div>

          <div className="flex gap-1.5 mt-2.5">
            {screenNames.map((n, i) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  if (i === 2 && !s.sopConfirmed) return;
                  go(i);
                }}
                className={`flex-1 h-1.5 rounded-full ${i <= s.screen ? "bg-[#A53327]" : "bg-[#E6CCAE]"} ${i === 2 && !s.sopConfirmed ? "opacity-60" : ""}`}
                aria-label={n}
              />
            ))}
          </div>
        </header>

        {/* SCREENS */}
        <main className="flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait">
            <motion.div
              key={s.screen}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.28 }}
            >
              {/* SCREEN 0: STAFF HOME */}
              {s.screen === 0 && (
                <div className="px-4 pb-6">
                  <div className="mt-3 bg-[#231F20] text-white rounded-2xl p-3.5 flex gap-3 items-center">
                    <div className="w-9 h-9 rounded-xl bg-[#FA9749] text-[#231F20] grid place-items-center shrink-0">
                      <Sparkles size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-bold leading-tight">
                        10 Staff Seats Preloaded on Helix LMS Suite
                      </p>
                      <p className="text-[10.5px] text-white/75">
                        60-day Fourways pilot: synced live with Admin
                      </p>
                    </div>
                    <span className="text-[10px] font-bold bg-white text-[#231F20] px-2 py-1 rounded-full shrink-0">
                      10 SEATS
                    </span>
                  </div>

                  <div className="flex items-start justify-between mt-4 gap-2">
                    <div>
                      <p className="text-[12px] font-semibold text-[#719B87]">
                        Good morning, {activeSeat.name}
                      </p>
                      <h1 className="font-display text-[32px] leading-[0.95] font-bold mt-1">
                        Ready for
                        <br />
                        today&apos;s shift?
                      </h1>
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        <span className="text-[10px] font-bold bg-[#A53327] text-white px-2.5 py-1 rounded-full">
                          {activeSeat.role} · {activeSeat.dept}
                        </span>
                        <span className="text-[10px] font-bold bg-[#E6CCAE] px-2.5 py-1 rounded-full inline-flex gap-1 items-center">
                          <Timer size={11} /> Shift starts in 15 min
                        </span>
                      </div>
                    </div>
                    <div
                      className="w-13 h-13 rounded-full border-2 border-[#E6CCAE] overflow-hidden shrink-0 bg-gradient-to-br from-[#E6CCAE] to-[#B2C3A1] grid place-items-center font-display font-bold text-xl"
                      style={{ color: activeSeat.color }}
                    >
                      {activeSeat.initials}
                    </div>
                  </div>

                  {/* 10-Seat Switcher */}
                  <div className="mt-4">
                    <div className="flex justify-between items-center">
                      <p className="text-[10.5px] tracking-[0.15em] font-extrabold">
                        PRELOADED SEATS · {staffSeats.length} OF 10
                      </p>
                      <span className="text-[10px] font-bold text-[#719B87] inline-flex items-center gap-1">
                        <Users size={12} /> Switch seat
                      </span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto py-2 -mx-4 px-4">
                      {staffSeats.map((p) => {
                        const isSelected = activeSeat.id === p.id;
                        const pEnr = enrollments.find((e) => e.learnerId === p.id);
                        const pPct = pEnr?.progress || 0;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onSelectLearner(p.id)}
                            className={`shrink-0 w-[122px] text-left rounded-2xl border p-2.5 ${
                              isSelected
                                ? "border-[#A53327] bg-white shadow-md ring-1 ring-[#A53327]"
                                : "border-[#E6CCAE] bg-white/75"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div
                                className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-bold text-white"
                                style={{ background: p.color }}
                              >
                                {p.initials}
                              </div>
                              <span className="text-[9px] font-bold text-[#719B87]">
                                {pPct}%
                              </span>
                            </div>
                            <p className="text-[12px] font-bold mt-2 leading-none truncate">
                              {p.name}
                            </p>
                            <p className="text-[9px] text-black/60 mt-1 leading-tight truncate">
                              {p.role}
                              <br />
                              {p.dept}
                            </p>
                            {isSelected && (
                              <span className="inline-block mt-1.5 text-[8px] font-bold bg-[#B2C3A1] px-1.5 py-0.5 rounded-full">
                                ACTIVE SEAT
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-black/55">
                      Front Desk · Housekeeping · Food &amp; Beverage. Tap any seat to preview their progress.
                    </p>
                  </div>

                  {/* Pilot Card */}
                  <div className="mt-4 bg-[#E6CCAE] border-2 border-[#A53327] rounded-[1.4rem] p-4 shadow-[0_10px_25px_rgba(165,51,39,.15)] relative overflow-hidden">
                    <div className="absolute -right-4 -top-5 opacity-15 pointer-events-none">
                      <KeyEmblem size={82} />
                    </div>
                    <div className="flex justify-between relative z-10">
                      <span className="text-[9px] font-extrabold tracking-[0.18em] bg-[#A53327] text-white px-2 py-1 rounded-full">
                        TODAY&apos;S TRAINING PILOT
                      </span>
                      <span className="text-[11px] font-bold">{cappedProgress}%</span>
                    </div>
                    <h2 className="font-display text-[24px] leading-[1.02] font-bold mt-3 max-w-[290px] relative z-10">
                      Core SOP Pilot: 5-Minute VIP Check-In &amp; Complaint Recovery
                    </h2>
                    <div className="h-2.5 bg-white/70 rounded-full mt-3 overflow-hidden">
                      <motion.div
                        className="h-full bg-[#A53327] rounded-full"
                        animate={{ width: `${cappedProgress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-semibold mt-1.5">
                      <span>
                        {cappedProgress === 100
                          ? "Pilot complete: ready for shift"
                          : cappedProgress > 0
                            ? "Continue where you left off"
                            : "Not started: 3 minutes total"}
                      </span>
                      <span>Est. 3 min</span>
                    </div>
                    <p className="text-[10.5px] font-medium bg-white/65 rounded-lg px-2.5 py-2 mt-3">
                      30s Intro Video · Brand Avatar · Interactive SOP · 3-Q Quiz
                    </p>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      className="w-full mt-3 bg-[#A53327] text-white font-bold text-sm rounded-xl py-3.5 inline-flex justify-center gap-2 items-center active:scale-[0.99]"
                    >
                      {cappedProgress > 0 ? "Continue Today's Training" : "Start Today's 3-Min Training"}
                      <ArrowRight size={16} />
                    </button>
                    <div className="flex flex-wrap gap-3 mt-3 text-[10px] font-semibold">
                      <span className="inline-flex gap-1 items-center">
                        {s.videoDone ? (
                          <CheckCircle2 size={12} className="text-[#2F5D4A]" />
                        ) : (
                          <span className="w-3 h-3 rounded-full border border-black/40" />
                        )}
                        Video
                      </span>
                      <span className="inline-flex gap-1 items-center">
                        {s.avatarDone ? (
                          <CheckCircle2 size={12} className="text-[#2F5D4A]" />
                        ) : (
                          <span className="w-3 h-3 rounded-full border border-black/40" />
                        )}
                        Avatar
                      </span>
                      <span className="inline-flex gap-1 items-center">
                        {sopAll ? (
                          <CheckCircle2 size={12} className="text-[#2F5D4A]" />
                        ) : (
                          <span className="w-3 h-3 rounded-full border border-black/40" />
                        )}
                        SOP {s.sopChecked.filter(Boolean).length}/4
                      </span>
                      <span className="inline-flex gap-1 items-center">
                        {quizDone ? (
                          <CheckCircle2 size={12} className="text-[#2F5D4A]" />
                        ) : (
                          <span className="w-3 h-3 rounded-full border border-black/40" />
                        )}
                        Quiz {answers.length}/3
                      </span>
                    </div>
                  </div>

                  {/* Library */}
                  <p className="text-[11px] tracking-[0.16em] font-extrabold mt-5">
                    YOUR LD CONTENT SOLUTIONS LIBRARY
                  </p>
                  <p className="text-[11px] text-black/60">
                    Pilot live now. Full library expands Q1 2027.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {[
                      {
                        key: "housekeeping" as const,
                        t: "Housekeeping Turnaround Standards",
                        d: "Room-ready in 22 minutes, the Cedar way",
                        icon: <BedDouble size={18} />,
                        c: "#B2C3A1",
                      },
                      {
                        key: "dietary" as const,
                        t: "Guest Dietary & Safety Protocol",
                        d: "Allergies, preferences & safe service",
                        icon: <UtensilsCrossed size={18} />,
                        c: "#E6CCAE",
                      },
                    ].map((x) => (
                      <button
                        key={x.t}
                        type="button"
                        onClick={() => setActivePreview(x.key)}
                        className="bg-white border border-[#E6CCAE] rounded-2xl p-3 relative overflow-hidden text-left cursor-pointer hover:border-[#A53327] transition-colors active:scale-[0.99]"
                      >
                        <div className="absolute top-2 right-2 bg-[#231F20] text-white text-[8px] font-bold px-1.5 py-1 rounded-full inline-flex gap-1 items-center">
                          <Lock size={9} /> PREVIEW
                        </div>
                        <div
                          className="w-9 h-9 rounded-xl grid place-items-center"
                          style={{ background: x.c }}
                        >
                          {x.icon}
                        </div>
                        <p className="font-display font-bold text-[16px] leading-tight mt-2.5">
                          {x.t}
                        </p>
                        <p className="text-[10px] text-black/60 leading-snug mt-1">
                          {x.d}
                        </p>
                        <span className="inline-block mt-2.5 text-[8.5px] font-bold bg-[#FAF6F0] border border-[#E6CCAE] px-2 py-1 rounded-full">
                          Tap to preview
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                    {[
                      ["12", "SOPs planned"],
                      ["3", "Departments"],
                      ["Q1 2027", "Full launch"],
                    ].map((x) => (
                      <div key={x[1]} className="bg-white/70 border border-[#E6CCAE] rounded-xl py-2">
                        <p className="font-display font-bold text-lg leading-none">{x[0]}</p>
                        <p className="text-[9px] font-semibold text-black/55 mt-1">{x[1]}</p>
                      </div>
                    ))}
                  </div>

                  {installEvt && (
                    <button
                      type="button"
                      onClick={async () => {
                        await installEvt.prompt();
                        setInstallEvt(null);
                      }}
                      className="w-full mt-4 border-2 border-dashed border-[#719B87] text-[#2F5D4A] font-bold text-xs rounded-xl py-3 inline-flex justify-center gap-2"
                    >
                      <Download size={14} /> Install Cedar Training on this device
                    </button>
                  )}

                  <p className="text-center text-[10px] font-semibold text-black/55 mt-5 leading-relaxed">
                    Pilot Seat {activeSeat.seatNumber} of 10 · {activeSeat.name} ({activeSeat.dept})
                  </p>
                  <p className="text-center text-[9px] text-black/45 mt-1">
                    {AURELIA_BRAND.publicCredit}
                  </p>
                </div>
              )}

              {/* SCREEN 1: SOP & MEDIA DECK */}
              {s.screen === 1 && (
                <div className="px-4 pb-6">
                  <div className="flex justify-between items-center mt-4">
                    <div>
                      <p className="text-[10px] tracking-[0.18em] font-extrabold text-[#A53327]">
                        INTERACTIVE SOP &amp; MEDIA DECK
                      </p>
                      <h2 className="font-display text-[26px] font-bold leading-none mt-1">
                        5-Minute VIP Check-In
                      </h2>
                    </div>
                    <span className="text-[11px] font-bold bg-[#E6CCAE] px-2.5 py-1.5 rounded-full">
                      Card {s.deck + 1} / 4
                    </span>
                  </div>

                  <div className="flex gap-1.5 mt-3">
                    {[0, 1, 2, 3].map((i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setS((p) => ({ ...p, deck: i }))}
                        className={`h-2 flex-1 rounded-full ${s.deck === i ? "bg-[#A53327]" : "bg-[#E6CCAE]"}`}
                        aria-label={`Card ${i + 1}`}
                      />
                    ))}
                  </div>

                  <div className="mt-3 min-h-[500px]">
                    {/* DECK 0: LESSON 1 VIDEO */}
                    {s.deck === 0 && (
                      <div>
                        <div className="rounded-[1.4rem] overflow-hidden bg-[#231F20] text-white shadow-lg">
                          <div className="aspect-[16/10] relative bg-gradient-to-br from-[#719B87] via-[#3E5F52] to-[#231F20] grid place-items-center overflow-hidden">
                            <div
                              className="absolute inset-0 opacity-25"
                              style={{
                                background:
                                  "radial-gradient(300px 180px at 20% 20%, #FA9749, transparent 60%)",
                              }}
                            />
                            <div className="text-center relative pt-1">
                              <div className="mx-auto w-11 h-11 bg-white rounded-full grid place-items-center shadow-xl">
                                <KeyEmblem size={19} />
                              </div>
                              <p className="text-[8px] tracking-[0.22em] font-bold mt-2 text-[#FA9749] px-3">
                                PERSONALISED FOR {activeSeat.firstName.toUpperCase()} · {activeSeat.dept.toUpperCase()}
                              </p>
                              <p className="font-display text-[22px] font-bold px-6 leading-tight">
                                Welcome to the Morning Shift
                              </p>
                              <button
                                type="button"
                                onClick={toggleMorningAudio}
                                className="mt-3 mx-auto w-12 h-12 bg-[#A53327] rounded-full grid place-items-center border-[3px] border-white/80 shadow-2xl relative z-10"
                                aria-label={playing ? "Pause video" : "Play video"}
                              >
                                {playing ? (
                                  <Pause size={16} fill="white" />
                                ) : (
                                  <Play size={16} fill="white" className="ml-0.5" />
                                )}
                              </button>
                            </div>
                            {playing && (
                              <div className="absolute bottom-3 right-3 flex gap-1 items-end h-6">
                                {[14, 22, 10, 18, 12].map((h, i) => (
                                  <span
                                    key={i}
                                    className="w-1 bg-[#FA9749] rounded wavebar"
                                    style={{ height: h, animationDelay: `${i * 0.12}s` }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="p-3.5">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={toggleMorningAudio}
                                className="w-9 h-9 bg-[#A53327] rounded-full grid place-items-center shrink-0"
                                aria-label={playing ? "Pause shift video" : "Play shift video"}
                              >
                                {playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                              </button>
                              <span className="text-[10px] font-mono font-bold whitespace-nowrap">
                                {fmt(Math.min(s.videoTime, morningDuration))} / {fmt(morningDuration)}
                              </span>
                              <input
                                type="range"
                                min={0}
                                max={morningDuration}
                                step={0.25}
                                value={Math.min(s.videoTime, morningDuration)}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  if (morningAudioRef.current) morningAudioRef.current.currentTime = v;
                                  setS((p) => ({
                                    ...p,
                                    videoTime: v,
                                    videoDone: v >= Math.max(morningDuration - 1, 1) || p.videoDone,
                                  }));
                                }}
                                className="flex-1 min-w-[60px]"
                                aria-label="Scrub intro video"
                              />
                              <button
                                type="button"
                                onClick={() => setS((p) => ({ ...p, captions: !p.captions }))}
                                className={`text-[10px] font-bold px-2 py-1.5 rounded-lg inline-flex gap-1 items-center shrink-0 ${
                                  s.captions ? "bg-[#FA9749] text-[#231F20]" : "bg-white/15 text-white"
                                }`}
                              >
                                <Captions size={13} /> CC {s.captions ? "ON" : "OFF"}
                              </button>
                            </div>
                            {s.captions && (
                              <div className="mt-2.5 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-center text-[12px]">
                                {caption}
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2 mt-2.5">
                              {["Lobby ambience", "90-second rule", "Warmth first"].map((t) => (
                                <span key={t} className="text-[9px] bg-white/10 px-2 py-1 rounded-full">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="bg-white border border-[#E6CCAE] rounded-2xl p-4 mt-3">
                          <p className="text-[10px] tracking-[0.16em] font-extrabold text-[#719B87]">
                            WHY IT MATTERS
                          </p>
                          <p className="text-[14px] leading-relaxed mt-1.5 font-medium">
                            Why first impressions in the first <b>90 seconds</b> drive repeat bookings.
                          </p>
                          <p className="text-[12px] text-black/65 leading-relaxed mt-1">
                            Guests decide how they feel about The Cedar before they reach the lift. A warm, unhurried welcome turns a transaction into trust, and trust is what brings them back.
                          </p>
                          {s.videoDone && (
                            <p className="mt-3 text-[11px] font-bold text-[#2F5D4A] bg-[#B2C3A1]/50 rounded-lg px-3 py-2 inline-flex gap-1.5 items-center">
                              <CheckCircle2 size={14} /> Intro video complete. Nice work.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* DECK 1: LESSON 2 MIA BRAND AVATAR */}
                    {s.deck === 1 && (
                      <div>
                        <div className="bg-white border-2 border-[#966D7E] rounded-[1.4rem] p-5 text-center shadow-sm">
                          <div className="relative w-[132px] h-[132px] mx-auto">
                            <div
                              className={`absolute inset-0 rounded-full border-4 border-[#966D7E] ${
                                avatarPlaying ? "animate-pulse" : ""
                              }`}
                            />
                            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-[#E6CCAE] via-[#C99A8A] to-[#966D7E] overflow-hidden grid place-items-center">
                              <svg viewBox="0 0 100 100" className="w-full h-full">
                                <circle cx="50" cy="38" r="18" fill="#6B3A2E" />
                                <path d="M22 92 C26 68 38 60 50 60 C62 60 74 68 78 92 Z" fill="#A53327" />
                                <circle cx="43" cy="37" r="2" fill="#231F20" />
                                <circle cx="57" cy="37" r="2" fill="#231F20" />
                                <path
                                  d="M44 45 Q50 49 56 45"
                                  stroke="#231F20"
                                  fill="none"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                />
                                <path
                                  d="M28 38 C24 16 40 8 50 8 C62 8 76 18 72 38 C68 24 58 20 50 20 C42 20 32 24 28 38"
                                  fill="#2B211E"
                                />
                              </svg>
                            </div>
                            <span className="absolute bottom-1 right-1 w-7 h-7 bg-[#719B87] border-2 border-white rounded-full grid place-items-center text-white">
                              <Volume2 size={13} />
                            </span>
                          </div>
                          <h3 className="font-display text-[24px] font-bold leading-tight mt-3">
                            Meet Mia: Your Cedar
                            <br />
                            Training Host
                          </h3>
                          <p className="text-[11px] font-bold text-[#966D7E] tracking-[0.14em] mt-1">
                            BRAND AVATAR · SOUTH AFRICAN VOICE INTRO
                          </p>
                          <div className="flex justify-center items-end gap-1 h-9 mt-4">
                            {[10, 18, 26, 14, 30, 20, 12, 24, 16, 28, 11, 19].map((h, i) => (
                              <span
                                key={i}
                                className={`w-1.5 rounded-full ${
                                  avatarPlaying ? "wavebar bg-[#A53327]" : "bg-[#E6CCAE]"
                                }`}
                                style={{ height: avatarPlaying ? h : 8, animationDelay: `${i * 0.09}s` }}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={toggleMiaAudio}
                            className="mt-3 bg-[#966D7E] text-white font-bold text-sm px-5 py-3 rounded-full inline-flex gap-2 items-center"
                          >
                            {avatarPlaying ? (
                              <>
                                <Pause size={15} /> Pause Mia ({fmt(avatarElapsed)})
                              </>
                            ) : (
                              <>
                                <Play size={15} /> {s.avatarDone ? "Replay Mia's intro" : "Play Mia's intro"}
                              </>
                            )}
                          </button>
                          {s.avatarDone && (
                            <p className="text-[11px] font-bold text-[#2F5D4A] mt-2">
                              ✓ Avatar intro complete
                            </p>
                          )}
                        </div>

                        <div className="bg-[#FAF6F0] border border-[#E6CCAE] rounded-2xl p-4 mt-3 text-left">
                          <p className="text-[10px] tracking-[0.16em] font-extrabold">
                            READ MIA&apos;S TRANSCRIPT
                          </p>
                          <p className="text-[13px] leading-[1.7] mt-2 text-black/80">
                            &ldquo;Hello and welcome to The Cedar Staff Training portal. I am Mia, your dedicated training host. Instead of a 40-page binder sitting under reception, we turned our core service habits into quick, interactive shifts you can complete on your phone in under 10 minutes. Great hospitality is never robotic: when you understand the <b>why</b> behind each step, you stay confident, warm, and ready for every guest.&rdquo;
                          </p>
                        </div>
                      </div>
                    )}

                    {/* DECK 2: LESSON 3 4-STEP SOP */}
                    {s.deck === 2 && (
                      <div>
                        <div className="flex justify-between items-center">
                          <p className="text-[12px] font-semibold text-black/60">
                            Tap each step · Tick when practised
                          </p>
                          <span className="text-[11px] font-bold bg-[#B2C3A1] px-2 py-1 rounded-full">
                            {s.sopChecked.filter(Boolean).length}/4 done
                          </span>
                        </div>
                        <div className="space-y-2.5 mt-3">
                          {SOP.map((step, i) => {
                            const open = s.sopOpen === i;
                            const done = s.sopChecked[i];
                            return (
                              <div
                                key={step.n}
                                className={`bg-white border-2 rounded-2xl overflow-hidden ${
                                  done ? "border-[#719B87]" : "border-[#E6CCAE]"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setS((p) => ({ ...p, sopOpen: open ? -1 : i }))}
                                  className="w-full flex items-center gap-3 p-3.5 text-left"
                                >
                                  <span
                                    className={`w-9 h-9 rounded-full grid place-items-center font-display font-bold shrink-0 ${
                                      done ? "bg-[#719B87] text-white" : "bg-[#A53327] text-white"
                                    }`}
                                  >
                                    {done ? <Check size={17} /> : step.n}
                                  </span>
                                  <span className="flex-1">
                                    <span className="block font-bold text-[14px] leading-tight">
                                      {step.title}
                                    </span>
                                    <span className="text-[10px] font-bold text-[#A53327]">
                                      {step.time}
                                    </span>
                                  </span>
                                  {open ? (
                                    <ChevronLeft className="rotate-90" size={17} />
                                  ) : (
                                    <ChevronRight size={17} />
                                  )}
                                </button>
                                {open && (
                                  <div className="px-4 pb-4">
                                    <p className="text-[12.5px] leading-relaxed text-black/75">
                                      {step.desc}
                                    </p>
                                    <p className="text-[11.5px] bg-[#FAF6F0] border border-dashed border-[#E6CCAE] rounded-lg p-2.5 mt-2 leading-relaxed">
                                      <b>Say / Do:</b> {step.tip}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setS((p) => {
                                          const c = [...p.sopChecked];
                                          const nv = !c[i];
                                          c[i] = nv;
                                          return { ...p, sopChecked: c, sopOpen: nv && i < 3 ? i + 1 : i };
                                        })
                                      }
                                      className={`mt-3 w-full py-2.5 rounded-xl text-[12px] font-bold ${
                                        done
                                          ? "bg-[#719B87] text-white"
                                          : "bg-[#FAF6F0] border-2 border-[#719B87] text-[#2F5D4A]"
                                      }`}
                                    >
                                      {done ? "✓ Practised: tap to undo" : "Mark step as practised"}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {sopAll && (
                          <p className="mt-3 bg-[#B2C3A1]/60 text-[12px] font-bold rounded-xl p-3 text-center">
                            All four steps practised. Head to Card 4 to confirm.
                          </p>
                        )}
                      </div>
                    )}

                    {/* DECK 3: INTERACTIVE 3D SHOWCASE + CONFIRM GATE */}
                    {s.deck === 3 && (
                      <div>
                        <p className="text-[10.5px] tracking-[0.15em] font-extrabold text-center">
                          3D SHOWCASE · DRAG THE SLIDER TO ROTATE
                        </p>
                        <div className="perspective mt-3">
                          <div
                            className="preserve3d relative mx-auto w-[290px] h-[182px] transition-transform duration-150"
                            style={{ transform: `rotateY(${s.rot}deg) rotateX(-4deg)` }}
                          >
                            <div className="absolute inset-0 rounded-[1.2rem] bg-gradient-to-br from-[#231F20] via-[#3A2A28] to-[#A53327] text-white p-5 shadow-2xl backface overflow-hidden">
                              <div className="flex justify-between">
                                <KeyEmblem size={26} stroke="#FA9749" />
                                <span className="text-[9px] tracking-[0.24em] font-bold text-[#E6CCAE]">
                                  VIP ACCESS
                                </span>
                              </div>
                              <p className="font-display text-[26px] font-bold mt-4 leading-none">
                                THE CEDAR
                              </p>
                              <p className="text-[9px] tracking-[0.26em] mt-1 text-white/75">
                                FOURWAYS · SUITE KEYCARD
                              </p>
                              <div className="flex justify-between items-end mt-5">
                                <span className="text-[11px] font-mono">SUITE 204 · COURTYARD</span>
                                <span className="w-9 h-7 rounded bg-gradient-to-br from-[#FA9749] to-[#E6CCAE]" />
                              </div>
                            </div>
                            <div
                              className="absolute inset-0 rounded-[1.2rem] bg-[#E6CCAE] p-5 shadow-2xl backface"
                              style={{ transform: "rotateY(180deg)" }}
                            >
                              <p className="font-display font-bold text-xl">Welcome desk promise</p>
                              <p className="text-[12px] leading-relaxed mt-2">
                                Warm arrival · Seamless verification
                                <br />
                                Room &amp; story handover · Instant recovery
                              </p>
                              <p className="text-[11px] font-bold mt-3 bg-white/70 rounded-lg p-2">
                                First 90 seconds = lasting impression
                              </p>
                            </div>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={s.rot}
                          onChange={(e) => setS((p) => ({ ...p, rot: Number(e.target.value) }))}
                          className="w-full mt-5"
                          aria-label="Rotate keycard"
                        />
                        <div className="flex justify-between text-[10px] font-bold text-black/50 mt-1">
                          <span>◀ FRONT</span>
                          <span>3D KEYCARD PREVIEW</span>
                          <span>BACK ▶</span>
                        </div>

                        <div className="bg-white border-2 border-[#E6CCAE] rounded-2xl p-4 mt-4">
                          <p className="font-display font-bold text-[19px] leading-tight">
                            Confirm you understand this SOP
                          </p>
                          <p className="text-[11.5px] text-black/60 leading-relaxed">
                            Tap the switch when you can deliver all four steps warmly and confidently.
                          </p>
                          <button
                            type="button"
                            onClick={() => sopAll && setS((p) => ({ ...p, sopConfirmed: !p.sopConfirmed }))}
                            disabled={!sopAll}
                            className={`mt-3 w-full h-[56px] rounded-full p-1.5 flex items-center transition-all ${
                              s.sopConfirmed
                                ? "bg-[#A53327] justify-end"
                                : sopAll
                                  ? "bg-[#E6CCAE] justify-start"
                                  : "bg-black/10 justify-start opacity-60"
                            }`}
                            aria-pressed={s.sopConfirmed}
                          >
                            <span className="w-[44px] h-[44px] bg-white rounded-full shadow grid place-items-center shrink-0">
                              {s.sopConfirmed ? (
                                <Check className="text-[#A53327]" />
                              ) : (
                                <KeyRound size={18} className="text-[#A53327]" />
                              )}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2 ${
                                s.sopConfirmed
                                  ? "text-white order-first flex-1 text-left pl-2"
                                  : "text-black/60"
                              }`}
                            >
                              {s.sopConfirmed ? "SOP Understood ✓" : "Tap to Confirm SOP Understood"}
                            </span>
                          </button>
                          {!sopAll && (
                            <p className="text-[10px] font-semibold text-[#A53327] mt-2 text-center">
                              Complete all 4 SOP steps on Card 3 to unlock ({s.sopChecked.filter(Boolean).length}/4 done)
                            </p>
                          )}
                          {sopAll && !s.sopConfirmed && (
                            <p className="text-[10px] text-center mt-2 font-semibold text-[#719B87]">
                              Ready: tap the switch to unlock your quiz
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={!s.sopConfirmed}
                          onClick={() => go(2)}
                          className={`w-full mt-3 py-4 rounded-xl font-bold text-sm inline-flex justify-center gap-2 items-center ${
                            s.sopConfirmed
                              ? "bg-[#A53327] text-white shadow-lg"
                              : "bg-black/15 text-black/40"
                          }`}
                        >
                          {s.sopConfirmed ? "Take the Gamified Quiz" : "Take the Gamified Quiz"}
                          {s.sopConfirmed ? <ArrowRight size={15} /> : <Lock size={14} />}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Sticky Deck Prev/Next Controls */}
                  <div className="flex items-center gap-2 mt-4 sticky bottom-0 bg-[#FAF6F0]/95 backdrop-blur py-2">
                    <button
                      type="button"
                      disabled={s.deck === 0}
                      onClick={() => setS((p) => ({ ...p, deck: p.deck - 1 }))}
                      className="px-4 py-3 rounded-xl border border-[#E6CCAE] font-bold text-xs disabled:opacity-40 bg-white inline-flex gap-1 items-center"
                    >
                      <ChevronLeft size={14} /> Prev
                    </button>
                    <div className="flex-1 flex justify-center gap-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setS((p) => ({ ...p, deck: i }))}
                          aria-label={`Jump to card ${i + 1}`}
                          className={`w-2.5 h-2.5 rounded-full ${
                            s.deck === i ? "bg-[#A53327] scale-125" : "bg-[#E6CCAE]"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={s.deck === 3}
                      onClick={() => setS((p) => ({ ...p, deck: p.deck + 1 }))}
                      className="px-4 py-3 rounded-xl bg-[#231F20] text-white font-bold text-xs disabled:opacity-40 inline-flex gap-1 items-center"
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* SCREEN 2: GAMIFIED QUIZ + READY FOR SHIFT SEAL */}
              {s.screen === 2 && (
                <div className="px-4 pb-6">
                  {!quizDone || (selected !== null && qIdx < 3) ? (
                    <div>
                      <div className="flex justify-between items-center mt-4">
                        <span className="text-[11px] font-extrabold bg-[#231F20] text-white px-3 py-1.5 rounded-full">
                          Question {Math.min(qIdx + 1, 3)} of 3
                        </span>
                        <span className="text-[12px] font-extrabold bg-[#FA9749] text-[#231F20] px-3 py-1.5 rounded-full inline-flex gap-1 items-center">
                          <Star size={13} fill="currentColor" /> {xp} XP
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-black/55 mt-2">
                        +100 XP per correct answer · Instant coaching feedback
                      </p>
                      <div className="h-2 bg-[#E6CCAE] rounded-full mt-2 overflow-hidden">
                        <div
                          className="h-full bg-[#FA9749] transition-all"
                          style={{ width: `${(answers.length / 3) * 100}%` }}
                        />
                      </div>

                      {qIdx < 3 && (
                        <div className="mt-4">
                          <span className="text-[9px] tracking-[0.16em] font-extrabold text-[#A53327] bg-[#A53327]/10 px-2 py-1 rounded-full">
                            {QUESTIONS[qIdx].sub.toUpperCase()}
                          </span>
                          <h2 className="font-display text-[25px] leading-[1.08] font-bold mt-3">
                            {QUESTIONS[qIdx].q}
                          </h2>
                          <div className="space-y-2.5 mt-4">
                            {QUESTIONS[qIdx].options.map((opt, i) => {
                              const isSel = selected === i;
                              const isCorrect = i === QUESTIONS[qIdx].correct;
                              let cls = "border-[#E6CCAE] bg-white";
                              if (selected !== null && isCorrect)
                                cls = "border-[#719B87] bg-[#B2C3A1]/45";
                              if (isSel && !isCorrect)
                                cls = "border-[#A53327] bg-[#A53327]/12";
                              return (
                                <button
                                  key={i}
                                  type="button"
                                  disabled={selected !== null}
                                  onClick={() => {
                                    setSelected(i);
                                    const na = [...answers];
                                    na[qIdx] = i;
                                    setAnswers(na);
                                  }}
                                  className={`w-full text-left border-2 rounded-2xl p-3.5 flex gap-3 items-start ${cls}`}
                                >
                                  <span
                                    className={`w-7 h-7 rounded-full grid place-items-center text-[11px] font-bold shrink-0 ${
                                      selected !== null && isCorrect
                                        ? "bg-[#719B87] text-white"
                                        : isSel
                                          ? "bg-[#A53327] text-white"
                                          : "bg-[#FAF6F0] border border-[#E6CCAE]"
                                    }`}
                                  >
                                    {selected !== null && isCorrect ? (
                                      <Check size={14} />
                                    ) : isSel ? (
                                      <X size={14} />
                                    ) : (
                                      String.fromCharCode(65 + i)
                                    )}
                                  </span>
                                  <span className="text-[13px] leading-snug font-medium">
                                    {opt}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {selected !== null && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`mt-3 rounded-2xl p-4 ${
                                selected === QUESTIONS[qIdx].correct
                                  ? "bg-[#B2C3A1]/65 border border-[#719B87]"
                                  : "bg-[#A53327]/10 border border-[#A53327]/40"
                              }`}
                            >
                              {selected === QUESTIONS[qIdx].correct ? (
                                <p className="font-bold text-[13px] inline-flex gap-2">
                                  <CheckCircle2 className="text-[#2F5D4A] shrink-0" size={17} />
                                  Correct: +100 XP. Exactly the Cedar way.
                                </p>
                              ) : (
                                <>
                                  <p className="font-bold text-[13px] text-[#A53327]">
                                    Not quite. Here is the coaching:
                                  </p>
                                  <p className="text-[12px] leading-relaxed mt-1">
                                    {QUESTIONS[qIdx].coach}
                                  </p>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  if (qIdx < 2) setQIdx(qIdx + 1);
                                  setSelected(null);
                                }}
                                className="w-full mt-3 bg-[#231F20] text-white font-bold text-sm py-3 rounded-xl inline-flex items-center justify-center gap-2"
                              >
                                {qIdx === 2 ? "See my result" : "Next question"}
                                <ArrowRight size={15} />
                              </button>
                            </motion.div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-5 text-center">
                      <div
                        className="relative mx-auto w-[150px] h-[150px]"
                        style={{ animation: "sealIn .7s ease both" }}
                      >
                        <div className="absolute inset-0 rounded-full bg-[#A53327] shadow-[0_16px_35px_rgba(165,51,39,.35)]" />
                        <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#E6CCAE]" />
                        <div className="absolute inset-0 grid place-items-center text-white">
                          <div>
                            <div className="flex justify-center">
                              <KeyEmblem size={30} stroke="#FA9749" />
                            </div>
                            <p className="text-[8px] tracking-[0.24em] font-bold mt-1">
                              THE CEDAR
                            </p>
                            <p className="font-display font-bold text-[13px] leading-none mt-1">
                              READY FOR SHIFT
                            </p>
                          </div>
                        </div>
                        <span className="absolute -right-2 -top-2 bg-[#FA9749] text-[#231F20] text-[10px] font-extrabold px-2 py-1 rounded-full shadow">
                          +{xp} XP
                        </span>
                      </div>

                      <h2 className="font-display text-[30px] font-bold leading-none mt-4">
                        Pilot complete
                      </h2>
                      <p className="font-bold text-[13px] mt-2 bg-[#231F20] text-white inline-block px-4 py-2 rounded-full">
                        READY FOR SHIFT | Score: {score}/3 | {xp} XP
                      </p>

                      <div className="bg-white border border-[#E6CCAE] rounded-2xl p-4 mt-4 text-left space-y-2.5">
                        {[
                          ["Intro Video", true],
                          ["Brand Avatar: Mia", true],
                          ["Core SOP: 4 Steps", true],
                          ["Knowledge Quiz", true],
                        ].map((x) => (
                          <div key={x[0] as string} className="flex justify-between text-[13px] font-semibold">
                            <span>{x[0]}</span>
                            <span className="text-[#2F5D4A] inline-flex gap-1 items-center">
                              <CheckCircle2 size={15} /> Done
                            </span>
                          </div>
                        ))}
                        <div className="border-t border-[#E6CCAE] pt-2.5 flex justify-between text-[12px]">
                          <span className="text-black/60">Final score</span>
                          <b>
                            {score}/3 correct · {xp} XP earned
                          </b>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 mt-3">
                        <button
                          type="button"
                          onClick={() => go(0)}
                          className="bg-[#A53327] text-white font-bold text-xs py-3.5 rounded-xl inline-flex justify-center items-center gap-1.5"
                        >
                          <Home size={14} /> Staff Home
                        </button>
                        <button
                          type="button"
                          onClick={replay}
                          className="bg-white border-2 border-[#231F20] font-bold text-xs py-3.5 rounded-xl inline-flex justify-center items-center gap-1.5"
                        >
                          <RotateCcw size={14} /> Replay Pilot
                        </button>
                      </div>

                      <div className="mt-4 bg-[#E6CCAE]/75 rounded-xl p-3">
                        <p className="text-[11px] font-bold">
                          Synced live to Helix LMS Suite Admin
                        </p>
                        <p className="text-[10px] text-black/65 mt-0.5">
                          {seatsRemaining} of {staffSeats.length} pilot seats still in progress across Front Desk, Housekeeping &amp; F&amp;B
                        </p>
                      </div>

                      <p className="text-[9.5px] text-black/50 mt-4">
                        {AURELIA_BRAND.publicCredit}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* BOTTOM NAV */}
        <nav className="shrink-0 bg-white border-t border-[#E6CCAE] px-3 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] flex gap-2 z-40">
          {[
            { i: 0, label: "Staff Home", icon: <Home size={17} /> },
            { i: 1, label: "SOP Deck", icon: <BookOpen size={17} /> },
            { i: 2, label: "Quiz · XP", icon: <Trophy size={17} /> },
          ].map((b) => (
            <button
              key={b.i}
              type="button"
              onClick={() => {
                if (b.i === 2 && !s.sopConfirmed) {
                  go(1);
                  setS((p) => ({ ...p, deck: 3 }));
                  return;
                }
                go(b.i);
              }}
              className={`flex-1 py-2 rounded-xl text-[10px] font-bold flex flex-col items-center gap-0.5 ${
                s.screen === b.i ? "bg-[#A53327] text-white" : "text-black/60 bg-[#FAF6F0]"
              }`}
            >
              {b.icon}
              {b.label}
              {b.i === 2 && !s.sopConfirmed && <span className="text-[8px]">SOP first</span>}
            </button>
          ))}
        </nav>

        {/* Q1 2027 LIBRARY MODULE PREVIEW SHEET */}
        <AnimatePresence>
          {activePreview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-[#231F20]/55 backdrop-blur-[2px] flex items-end justify-center p-3"
              onClick={() => setActivePreview(null)}
            >
              <motion.div
                initial={{ y: 36, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 36, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full bg-[#FAF6F0] border-2 border-[#E6CCAE] rounded-3xl p-4 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={
                  activePreview === "housekeeping"
                    ? "Housekeeping Turnaround Standards preview"
                    : "Guest Dietary & Safety Protocol preview"
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[9px] tracking-[0.18em] font-extrabold text-[#719B87]">
                      {activePreview === "housekeeping"
                        ? "Q1 2027 MODULE PREVIEW · HOUSEKEEPING"
                        : "Q1 2027 MODULE PREVIEW · FOOD & BEVERAGE"}
                    </p>
                    <h3 className="font-display text-[22px] font-bold leading-tight mt-1 text-[#231F20]">
                      {activePreview === "housekeeping"
                        ? "Housekeeping Turnaround Standards"
                        : "Guest Dietary & Safety Protocol"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePreview(null)}
                    aria-label="Close preview"
                    className="w-8 h-8 rounded-full bg-white border border-[#E6CCAE] grid place-items-center shrink-0 text-[#231F20]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="space-y-2 mt-3">
                  {(activePreview === "housekeeping"
                    ? [
                        {
                          step: "01",
                          title: "0-5 min: Air & Strip",
                          body: "Open courtyard shutters, remove used linen, and check for forgotten guest items.",
                        },
                        {
                          step: "02",
                          title: "5-16 min: Refresh & Reset",
                          body: "Sanitise bath fittings, dress bed with crisp cotton, and restock herbal tea & coffee tray.",
                        },
                        {
                          step: "03",
                          title: "16-22 min: Final Sense Check",
                          body: "Confirm calm scent, soft lighting, 21C climate, and log suite ready on the portal.",
                        },
                      ]
                    : [
                        {
                          step: "01",
                          title: "Verify Before Service",
                          body: "Read every allergy and dietary note on the pre-arrival folio before breakfast prep begins.",
                        },
                        {
                          step: "02",
                          title: "Zero Cross-Contact",
                          body: "Use dedicated boards, clean tongs, and sealed gluten-free or dairy-free containers.",
                        },
                        {
                          step: "03",
                          title: "Calm Table Handover",
                          body: "Confirm the guest's dietary request softly at the table so they dine with full confidence.",
                        },
                      ]
                  ).map((item) => (
                    <div
                      key={item.step}
                      className="bg-white border border-[#E6CCAE] rounded-2xl p-3 flex gap-2.5 items-start"
                    >
                      <span
                        className="w-6 h-6 rounded-full text-[10px] font-bold grid place-items-center shrink-0 text-[#231F20]"
                        style={{
                          background: activePreview === "housekeeping" ? "#B2C3A1" : "#E6CCAE",
                        }}
                      >
                        {item.step}
                      </span>
                      <div>
                        <p className="text-[12px] font-bold text-[#231F20]">{item.title}</p>
                        <p className="text-[11px] text-black/65 leading-snug mt-0.5">{item.body}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="w-full mt-3.5 bg-[#A53327] text-white font-bold text-xs py-3 rounded-xl"
                >
                  Close Preview
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
