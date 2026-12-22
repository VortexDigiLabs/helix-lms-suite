"use client";
import { useEffect, useRef, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  AURELIA_BRAND,
  AURELIA_LESSON_1_VIDEO,
  AURELIA_LESSON_2_MIA,
  AURELIA_LESSON_3_SOP,
  AURELIA_LESSON_4_QUIZ,
  AURELIA_LESSON_IDS,
} from "@/lib/aurelia-demo-data";

const C = AURELIA_BRAND.colors;

function formatSec(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/*  Lesson 1: Custom 30-Second Intro Video                            */
/* ------------------------------------------------------------------ */
function Lesson1IntroVideo({
  completed,
  onComplete,
}: {
  completed: boolean;
  onComplete: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasRealVideo, setHasRealVideo] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(AURELIA_LESSON_1_VIDEO.durationSeconds);
  const duration = hasRealVideo ? AURELIA_LESSON_1_VIDEO.durationSeconds : audioDuration;

  const togglePlay = () => {
    if (hasRealVideo && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
    } else if (audioRef.current) {
      if (audioRef.current.paused) {
        if (currentTime >= duration - 0.5) audioRef.current.currentTime = 0;
        void audioRef.current.play();
        setPlaying(true);
      } else {
        audioRef.current.pause();
        setPlaying(false);
      }
    } else {
      if (currentTime >= duration) setCurrentTime(0);
      setPlaying((p) => !p);
    }
  };

  const handleScrub = (val: number) => {
    setCurrentTime(val);
    if (hasRealVideo && videoRef.current) {
      videoRef.current.currentTime = val;
    } else if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const activeCaption =
    AURELIA_LESSON_1_VIDEO.captions.find((c) => currentTime >= c.start && currentTime < c.end) ||
    AURELIA_LESSON_1_VIDEO.captions[AURELIA_LESSON_1_VIDEO.captions.length - 1];

  return (
    <div
      style={{
        background: C.canvas,
        color: C.charcoal,
        border: `1px solid ${C.sand}`,
        borderRadius: 20,
        padding: 20,
        marginTop: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div>
          <span
            style={{
              display: "inline-block",
              background: C.sand,
              color: C.charcoal,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            Lesson 1 · 30s Shift Intro Video
          </span>
          <h4 style={{ margin: "8px 0 4px", fontSize: 20, fontWeight: 700, color: C.charcoal }}>
            {AURELIA_LESSON_1_VIDEO.title}
          </h4>
          <p style={{ margin: 0, fontSize: 14, color: "#4b4440", lineHeight: 1.5 }}>
            {AURELIA_LESSON_1_VIDEO.summary}
          </p>
        </div>
        {completed && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: C.sage,
              color: C.charcoal,
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <CheckCircle2 size={14} /> Completed
          </span>
        )}
      </div>

      {/* Caption-ready video stage */}
      <div
        style={{
          position: "relative",
          borderRadius: 16,
          overflow: "hidden",
          background: C.charcoal,
          aspectRatio: "16 / 9",
          border: `2px solid ${C.eucalyptus}`,
        }}
      >
        {hasRealVideo ? (
          <video
            ref={videoRef}
            src={AURELIA_LESSON_1_VIDEO.mediaUrl}
            poster={AURELIA_LESSON_1_VIDEO.posterUrl}
            muted={muted}
            playsInline
            onError={() => setHasRealVideo(false)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => {
              setPlaying(false);
              if (!completed) onComplete();
            }}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div style={{ position: "relative", width: "100%", height: "100%" }}>
            <audio
              ref={audioRef}
              src="/aurelia/media/morning-shift/default.mp3"
              preload="metadata"
              muted={muted}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setAudioDuration(d);
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onEnded={() => {
                setPlaying(false);
                if (!completed) onComplete();
              }}
            />
            <img
              src={AURELIA_LESSON_1_VIDEO.posterUrl}
              alt="The Aurelia Boutique Hotel courtyard morning shift"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: playing ? "scale(1.06)" : "scale(1)",
                transition: "transform 4s ease-out",
                filter: "brightness(0.76)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 14,
                left: 14,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(35,31,32,0.78)",
                color: C.canvas,
                padding: "6px 12px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.08em",
              }}
            >
              <img src={AURELIA_BRAND.logoIconPath} alt="" style={{ width: 16, height: 16 }} />
              FIRST 90 SECONDS · FOURWAYS ARRIVAL BRIEF
            </div>
          </div>
        )}

        {/* Centre play overlay when paused */}
        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Play 30-second intro video"
            style={{
              position: "absolute",
              inset: 0,
              margin: "auto",
              width: 68,
              height: 68,
              borderRadius: "50%",
              border: `2px solid ${C.canvas}`,
              background: C.terracotta,
              color: C.canvas,
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              zIndex: 3,
              boxShadow: "0 14px 36px rgba(35,31,32,0.45)",
            }}
          >
            <Play size={28} fill={C.canvas} />
          </button>
        )}

        {/* Burned-in style caption bar */}
        <div
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 14,
            background: "rgba(35,31,32,0.86)",
            color: C.canvas,
            padding: "10px 14px",
            borderRadius: 12,
            fontSize: 14,
            lineHeight: 1.4,
            textAlign: "center",
            borderLeft: `4px solid ${C.amber}`,
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          {activeCaption.text}
        </div>
      </div>

      {/* Scrubbing bar and controls */}
      <div
        style={{
          marginTop: 12,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
          background: "#fff",
          border: `1px solid ${C.sand}`,
          borderRadius: 12,
          padding: "10px 12px",
        }}
      >
        <button
          type="button"
          onClick={togglePlay}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: "none",
            background: C.eucalyptus,
            color: C.canvas,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
          aria-label={playing ? "Pause video" : "Play video"}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <span style={{ fontSize: 12, fontWeight: 700, minWidth: 74, color: C.charcoal }}>
          {formatSec(currentTime)} / {formatSec(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={duration}
          step={0.25}
          value={currentTime}
          aria-label="Video progress"
          onChange={(e) => handleScrub(Number(e.target.value))}
          style={{ flex: 1, accentColor: C.terracotta, cursor: "pointer" }}
        />

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Unmute" : "Mute"}
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            border: `1px solid ${C.sand}`,
            background: C.canvas,
            color: C.charcoal,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
          }}
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {!completed && (
          <button
            type="button"
            onClick={onComplete}
            style={{
              border: "none",
              background: C.terracotta,
              color: C.canvas,
              padding: "8px 14px",
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Mark Watched
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Lesson 2: Brand Avatar Intro (Mia in Dusty Plum #966D7E)          */
/* ------------------------------------------------------------------ */
function Lesson2MiaAvatar({
  completed,
  onComplete,
}: {
  completed: boolean;
  onComplete: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasAudioFile, setHasAudioFile] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showTranscript, setShowTranscript] = useState(true);
  const duration = AURELIA_LESSON_2_MIA.durationSeconds;

  useEffect(() => {
    if (hasAudioFile || !playing) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.5 >= duration) {
          setPlaying(false);
          if (!completed) onComplete();
          return duration;
        }
        return prev + 0.5;
      });
    }, 500);
    return () => window.clearInterval(id);
  }, [hasAudioFile, playing, duration, completed, onComplete]);

  const togglePlay = () => {
    if (hasAudioFile && audioRef.current) {
      if (audioRef.current.paused) {
        void audioRef.current.play().catch(() => {
          setHasAudioFile(false);
          setPlaying(true);
        });
        setPlaying(true);
      } else {
        audioRef.current.pause();
        setPlaying(false);
      }
    } else {
      if (elapsed >= duration) setElapsed(0);
      setPlaying((p) => !p);
    }
  };

  const bars = [18, 34, 24, 44, 30, 50, 26, 42, 36, 48, 22, 38, 28, 46, 32, 20];

  return (
    <div
      style={{
        background: C.plum,
        backgroundImage: "linear-gradient(145deg, rgba(35,31,32,0.12) 0%, rgba(35,31,32,0.28) 100%)",
        color: C.canvas,
        borderRadius: 20,
        padding: 22,
        marginTop: 12,
        border: `2px solid ${C.sand}`,
      }}
    >
      <audio
        ref={audioRef}
        src={AURELIA_LESSON_2_MIA.audioUrl}
        onError={() => setHasAudioFile(false)}
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          if (!completed) onComplete();
        }}
      />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              background: C.canvas,
              border: `3px solid ${C.amber}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              flexShrink: 0,
            }}
          >
            <img src={AURELIA_BRAND.logoIconPath} alt="Mia Aurelia Host" style={{ width: 32, height: 32 }} />
            <span
              style={{
                position: "absolute",
                bottom: -2,
                right: -2,
                background: C.eucalyptus,
                color: C.canvas,
                fontSize: 10,
                fontWeight: 800,
                padding: "2px 6px",
                borderRadius: 999,
                border: `2px solid ${C.canvas}`,
              }}
            >
              MIA
            </span>
          </div>
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: C.sand,
              }}
            >
              Lesson 2 · Brand Avatar Intro
            </span>
            <h4 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 700, color: C.canvas }}>
              {AURELIA_LESSON_2_MIA.title}
            </h4>
            <p style={{ margin: 0, fontSize: 13, color: "rgba(250,246,240,0.88)" }}>
              {AURELIA_LESSON_2_MIA.hostRole}
            </p>
          </div>
        </div>

        {completed && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: C.sage,
              color: C.charcoal,
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <CheckCircle2 size={14} /> Host Intro Complete
          </span>
        )}
      </div>

      {/* Animated Audio Waveform Bar */}
      <div
        style={{
          marginTop: 18,
          background: "rgba(35,31,32,0.28)",
          borderRadius: 16,
          padding: "16px 18px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          border: "1px solid rgba(230,204,174,0.35)",
        }}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause Mia voice intro" : "Play Mia voice intro"}
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            border: "none",
            background: C.amber,
            color: C.charcoal,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            flexShrink: 0,
            boxShadow: "0 8px 20px rgba(35,31,32,0.3)",
          }}
        >
          {playing ? <Pause size={20} /> : <Play size={20} fill={C.charcoal} />}
        </button>

        <div
          aria-hidden="true"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            height: 52,
            flex: 1,
            minWidth: 160,
          }}
        >
          {bars.map((h, idx) => (
            <span
              key={idx}
              className={playing ? "mia-wave-bar" : ""}
              style={{
                width: 6,
                height: h,
                borderRadius: 999,
                background: idx % 3 === 0 ? C.amber : C.sand,
                opacity: playing ? 1 : 0.65,
                animationDelay: `${idx * 0.06}s`,
                display: "inline-block",
              }}
            />
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.sand }}>
            {formatSec(elapsed)} / {formatSec(duration)}
          </span>
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            style={{
              background: "rgba(250,246,240,0.16)",
              border: "1px solid rgba(250,246,240,0.35)",
              color: C.canvas,
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {showTranscript ? "Hide Transcript" : "Read Transcript"}
          </button>
        </div>
      </div>

      {showTranscript && (
        <div
          style={{
            marginTop: 14,
            background: C.canvas,
            color: C.charcoal,
            borderRadius: 14,
            padding: 16,
            display: "grid",
            gap: 10,
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: C.plum }}>
            Mia&apos;s Welcome Transcript
          </span>
          {AURELIA_LESSON_2_MIA.transcript.map((para, i) => (
            <p key={i} style={{ margin: 0 }}>
              {para}
            </p>
          ))}
          {!completed && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
              <button
                type="button"
                onClick={onComplete}
                style={{
                  border: "none",
                  background: C.terracotta,
                  color: C.canvas,
                  padding: "9px 16px",
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Complete Host Intro &amp; Continue
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Lesson 3: Interactive 3D Showcase Canvas + 4-Step VIP Check-In SOP*/
/* ------------------------------------------------------------------ */
function Aurelia3DShowcaseCard() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const angleRef = useRef(0.4);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const draw = () => {
      if (autoSpin && !draggingRef.current) {
        angleRef.current += 0.014;
      }
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Soft botanical radial backdrop
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.55);
      grad.addColorStop(0, "#FAF6F0");
      grad.addColorStop(0.65, "#E6CCAE");
      grad.addColorStop(1, "#719B87");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const a = angleRef.current;
      const cx = w / 2;
      const cy = h * 0.56;

      // Pedestal shadow & rotating tray ellipse
      ctx.save();
      ctx.translate(cx, cy + 42);
      ctx.fillStyle = "rgba(35,31,32,0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 12, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eucalyptus hospitality tray
      ctx.fillStyle = "#719B87";
      ctx.strokeStyle = "#231F20";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 88, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner cream tray inlay
      ctx.fillStyle = "#FAF6F0";
      ctx.beginPath();
      ctx.ellipse(0, -2, 74, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3D Projected Key-A Medallion floating above tray
      const scaleX = Math.cos(a);
      const depth = Math.sin(a);
      const bob = Math.sin(a * 2) * 5;
      const thickness = Math.round(depth * 10);

      const drawKeyShape = (offsetX: number, strokeCol: string, fillCol: string) => {
        ctx.save();
        ctx.translate(cx + offsetX, cy - 26 + bob);
        ctx.scale(Math.max(0.18, Math.abs(scaleX)), 1);
        ctx.strokeStyle = strokeCol;
        ctx.fillStyle = fillCol;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Bow circle
        ctx.beginPath();
        ctx.arc(0, -24, 24, 0, Math.PI * 2);
        ctx.stroke();

        // Stylised A inside bow
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.lineTo(-11, -12);
        ctx.moveTo(0, -40);
        ctx.lineTo(11, -12);
        ctx.moveTo(-7, -21);
        ctx.lineTo(7, -21);
        ctx.stroke();

        // Collar & shaft
        ctx.fillRect(-7, 1, 14, 6);
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.lineTo(0, 48);
        ctx.moveTo(0, 30);
        ctx.lineTo(12, 30);
        ctx.lineTo(12, 36);
        ctx.lineTo(0, 36);
        ctx.moveTo(0, 41);
        ctx.lineTo(9, 41);
        ctx.lineTo(9, 47);
        ctx.lineTo(0, 47);
        ctx.stroke();
        ctx.restore();
      };

      // Extrusion shadow layer for 3D depth
      drawKeyShape(thickness * 0.6, "#7A2219", "#7A2219");
      drawKeyShape(0, "#A53327", "#FA9749");

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoSpin]);

  return (
    <div
      style={{
        marginTop: 18,
        borderRadius: 16,
        overflow: "hidden",
        border: `1px solid ${C.eucalyptus}`,
        background: "#fff",
      }}
    >
      <div
        style={{
          background: C.eucalyptus,
          color: C.canvas,
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={14} /> 3D Showcase · Aurelia Brass Key-A &amp; Welcome Tray
        </span>
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          style={{
            border: "1px solid rgba(250,246,240,0.45)",
            background: "rgba(35,31,32,0.22)",
            color: C.canvas,
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {autoSpin ? "Pause Turntable" : "Resume Turntable"}
        </button>
      </div>
      <div style={{ position: "relative" }}>
        <canvas
          ref={canvasRef}
          width={640}
          height={230}
          onPointerDown={(e) => {
            draggingRef.current = true;
            lastXRef.current = e.clientX;
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            const dx = e.clientX - lastXRef.current;
            lastXRef.current = e.clientX;
            angleRef.current += dx * 0.015;
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
          style={{ width: "100%", height: 220, display: "block", cursor: "grab" }}
        />
        <span
          style={{
            position: "absolute",
            bottom: 10,
            right: 12,
            background: "rgba(35,31,32,0.75)",
            color: C.canvas,
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          Drag to orbit 3D welcome key
        </span>
      </div>
    </div>
  );
}

function Lesson3InteractiveSop({
  completed,
  onComplete,
  onJumpToQuiz,
}: {
  completed: boolean;
  onComplete: () => void;
  onJumpToQuiz: () => void;
}) {
  const [checkedSteps, setCheckedSteps] = useState<string[]>(
    completed ? AURELIA_LESSON_3_SOP.steps.map((s) => s.id) : []
  );

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allChecked = checkedSteps.length === AURELIA_LESSON_3_SOP.steps.length;

  return (
    <div
      style={{
        background: C.canvas,
        color: C.charcoal,
        border: `1px solid ${C.sand}`,
        borderRadius: 20,
        padding: 20,
        marginTop: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div>
          <span
            style={{
              display: "inline-block",
              background: C.eucalyptus,
              color: C.canvas,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            Lesson 3 · Interactive Core SOP
          </span>
          <h4 style={{ margin: "8px 0 4px", fontSize: 20, fontWeight: 700, color: C.charcoal }}>
            {AURELIA_LESSON_3_SOP.title}
          </h4>
          <p style={{ margin: 0, fontSize: 14, color: "#4b4440" }}>{AURELIA_LESSON_3_SOP.subtitle}</p>
        </div>
        <span
          style={{
            background: allChecked || completed ? C.sage : C.sand,
            color: C.charcoal,
            padding: "6px 12px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          {checkedSteps.length} / {AURELIA_LESSON_3_SOP.steps.length} Steps Checked
        </span>
      </div>

      {/* 4 interactive checkable step cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 12 }}>
        {AURELIA_LESSON_3_SOP.steps.map((step) => {
          const isChecked = checkedSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => toggleStep(step.id)}
              aria-pressed={isChecked}
              style={{
                textAlign: "left",
                padding: 15,
                borderRadius: 16,
                border: `2px solid ${isChecked ? C.eucalyptus : C.sand}`,
                background: isChecked ? "rgba(178,195,161,0.26)" : "#fff",
                color: C.charcoal,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                transition: "border-color 0.2s, background 0.2s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, width: "100%" }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: C.terracotta,
                  }}
                >
                  Step {step.number} · {step.window}
                </span>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 8,
                    display: "grid",
                    placeItems: "center",
                    background: isChecked ? C.eucalyptus : C.canvas,
                    border: `1.5px solid ${isChecked ? C.eucalyptus : C.sand}`,
                    color: C.canvas,
                    flexShrink: 0,
                  }}
                >
                  {isChecked && <Check size={14} strokeWidth={3} />}
                </span>
              </div>
              <strong style={{ fontSize: 16, color: C.charcoal }}>{step.title}</strong>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#3d3533" }}>{step.cue}</p>
              <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "#524a47" }}>{step.detail}</p>
              <span
                style={{
                  marginTop: "auto",
                  fontSize: 11.5,
                  background: C.canvas,
                  borderLeft: `3px solid ${C.amber}`,
                  padding: "6px 8px",
                  borderRadius: 6,
                  color: C.charcoal,
                }}
              >
                Tip: {step.tip}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dedicated 3D Showcase card */}
      <Aurelia3DShowcaseCard />

      {/* Confirm SOP Understood gate */}
      <div
        style={{
          marginTop: 18,
          padding: 16,
          borderRadius: 14,
          background: "#fff",
          border: `1px solid ${C.sand}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <strong style={{ fontSize: 14, color: C.charcoal, display: "block" }}>
            {completed
              ? "SOP Confirmed! Lesson 4 Knowledge-Check Quiz is now unlocked."
              : allChecked
                ? "All 4 steps reviewed. Confirm below to unlock Lesson 4."
                : "Tick all 4 check-in steps above to unlock the Confirm SOP gate."}
          </strong>
          <small style={{ color: "#5c534f" }}>
            Completion updates your staff readiness record on the Admin Dashboard.
          </small>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {!completed ? (
            <button
              type="button"
              disabled={!allChecked}
              onClick={onComplete}
              style={{
                border: "none",
                background: allChecked ? C.terracotta : "#c9bfb5",
                color: C.canvas,
                padding: "10px 18px",
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 700,
                cursor: allChecked ? "pointer" : "not-allowed",
              }}
            >
              Confirm SOP Understood
            </button>
          ) : (
            <button
              type="button"
              onClick={onJumpToQuiz}
              style={{
                border: "none",
                background: C.eucalyptus,
                color: C.canvas,
                padding: "10px 18px",
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Proceed to Lesson 4 Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Lesson 4: Gamified Knowledge-Check Quiz                           */
/* ------------------------------------------------------------------ */
function Lesson4GamifiedQuiz({
  unlocked,
  completed,
  onComplete,
  onJumpToSop,
}: {
  unlocked: boolean;
  completed: boolean;
  onComplete: () => void;
  onJumpToSop: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const questions = AURELIA_LESSON_4_QUIZ.questions;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
  const xp = correctCount * AURELIA_LESSON_4_QUIZ.xpPerCorrect;
  const allAnswered = answeredCount === questions.length;

  useEffect(() => {
    if (allAnswered && !completed) {
      onComplete();
    }
  }, [allAnswered, completed, onComplete]);

  if (!unlocked && !completed) {
    return (
      <div
        style={{
          marginTop: 12,
          borderRadius: 20,
          background: C.canvas,
          color: C.charcoal,
          border: `2px dashed ${C.sand}`,
          padding: 28,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            margin: "0 auto 12px",
            borderRadius: "50%",
            background: C.sand,
            display: "grid",
            placeItems: "center",
            color: C.terracotta,
          }}
        >
          <Lock size={22} />
        </div>
        <h4 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700 }}>
          Complete Lesson 3 to Unlock the Shift Quiz
        </h4>
        <p style={{ margin: "0 0 16px", fontSize: 14, color: "#524a47" }}>
          Review all 4 steps in &quot;The 5-Minute VIP Check-In &amp; Complaint Recovery&quot; and click &quot;Confirm SOP Understood&quot;.
        </p>
        <button
          type="button"
          onClick={onJumpToSop}
          style={{
            border: "none",
            background: C.eucalyptus,
            color: C.canvas,
            padding: "10px 18px",
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Go to Lesson 3 SOP
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        background: C.canvas,
        color: C.charcoal,
        border: `1px solid ${C.sand}`,
        borderRadius: 20,
        padding: 20,
        marginTop: 12,
      }}
    >
      {/* Header + live XP counter */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <div>
          <span
            style={{
              display: "inline-block",
              background: C.plum,
              color: C.canvas,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            Lesson 4 · Gamified Knowledge Check
          </span>
          <h4 style={{ margin: "8px 0 2px", fontSize: 20, fontWeight: 700, color: C.charcoal }}>
            5-Minute VIP Check-In Scenario Quiz
          </h4>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: C.amber,
            color: C.charcoal,
            padding: "8px 16px",
            borderRadius: 999,
            fontWeight: 800,
            fontSize: 14,
            boxShadow: "0 6px 18px rgba(250,151,73,0.35)",
          }}
        >
          <Sparkles size={16} />
          {xp} XP
        </div>
      </div>

      {/* Questions */}
      <div style={{ display: "grid", gap: 14 }}>
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctOptionId;
          return (
            <div
              key={q.id}
              style={{
                background: "#fff",
                borderRadius: 16,
                padding: 16,
                border: `1.5px solid ${picked ? (isCorrect ? C.sage : C.terracotta) : C.sand}`,
              }}
            >
              <p style={{ margin: "0 0 12px", fontSize: 14.5, fontWeight: 700, lineHeight: 1.5, color: C.charcoal }}>
                Scenario {idx + 1}: {q.scenario}
              </p>
              <div style={{ display: "grid", gap: 8 }}>
                {q.options.map((opt) => {
                  const selected = picked === opt.id;
                  const rightOpt = opt.id === q.correctOptionId;
                  let bg: string = C.canvas;
                  let borderCol: string = C.sand;
                  let textCol: string = C.charcoal;
                  if (picked) {
                    if (selected && rightOpt) {
                      bg = C.sage;
                      borderCol = C.eucalyptus;
                    } else if (selected && !rightOpt) {
                      bg = C.terracotta;
                      borderCol = C.terracotta;
                      textCol = C.canvas;
                    } else if (rightOpt) {
                      borderCol = C.eucalyptus;
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                      style={{
                        textAlign: "left",
                        padding: "11px 14px",
                        borderRadius: 12,
                        border: `1.5px solid ${borderCol}`,
                        background: bg,
                        color: textCol,
                        fontSize: 13.5,
                        lineHeight: 1.45,
                        cursor: "pointer",
                        fontWeight: selected ? 700 : 500,
                      }}
                    >
                      <strong style={{ marginRight: 8, textTransform: "uppercase" }}>{opt.id}.</strong>
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div
                  style={{
                    marginTop: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: isCorrect ? C.sage : C.terracotta,
                    color: isCorrect ? C.charcoal : C.canvas,
                    fontSize: 13,
                    fontWeight: 600,
                    lineHeight: 1.5,
                  }}
                >
                  {isCorrect ? `+${AURELIA_LESSON_4_QUIZ.xpPerCorrect} XP! ${q.correctFeedback}` : q.incorrectFeedback}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion Award Seal */}
      {(allAnswered || completed) && (
        <div
          style={{
            marginTop: 18,
            borderRadius: 18,
            padding: 20,
            background: C.eucalyptus,
            color: C.canvas,
            border: `2px solid ${C.amber}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 16,
                background: C.canvas,
                display: "grid",
                placeItems: "center",
                border: `2px solid ${C.amber}`,
                flexShrink: 0,
              }}
            >
              <img src={AURELIA_BRAND.logoIconPath} alt="Aurelia Key-A Seal" style={{ width: 34, height: 34 }} />
            </div>
            <div>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: C.sand,
                }}
              >
                <Award size={14} /> Aurelia Shift Seal Unlocked
              </span>
              <h4 style={{ margin: "4px 0 2px", fontSize: 19, fontWeight: 800, color: C.canvas }}>
                READY FOR SHIFT | Score: {allAnswered ? correctCount : 3}/3 | {allAnswered ? xp : 300} XP
              </h4>
              <p style={{ margin: 0, fontSize: 12.5, color: "rgba(250,246,240,0.9)" }}>
                Completion synced to the Helix LMS Suite Admin Dashboard.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAnswers({})}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: C.canvas,
              color: C.charcoal,
              border: "none",
              padding: "9px 14px",
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={14} /> Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dispatcher for all 4 Aurelia Giveaway Lessons                     */
/* ------------------------------------------------------------------ */
export function AureliaInteractiveLesson({
  lessonId,
  completedLessonIds,
  onCompleteLesson,
  onNavigateLessonIndex,
}: {
  lessonId: string;
  completedLessonIds: string[];
  onCompleteLesson: () => void;
  onNavigateLessonIndex: (index: number) => void;
}) {
  const isDone = completedLessonIds.includes(lessonId);
  const sopDone = completedLessonIds.includes(AURELIA_LESSON_IDS.interactiveSop);

  if (lessonId === AURELIA_LESSON_IDS.introVideo) {
    return <Lesson1IntroVideo completed={isDone} onComplete={onCompleteLesson} />;
  }
  if (lessonId === AURELIA_LESSON_IDS.brandAvatar) {
    return <Lesson2MiaAvatar completed={isDone} onComplete={onCompleteLesson} />;
  }
  if (lessonId === AURELIA_LESSON_IDS.interactiveSop) {
    return (
      <Lesson3InteractiveSop
        completed={isDone}
        onComplete={onCompleteLesson}
        onJumpToQuiz={() => onNavigateLessonIndex(3)}
      />
    );
  }
  if (lessonId === AURELIA_LESSON_IDS.gamifiedQuiz) {
    return (
      <Lesson4GamifiedQuiz
        unlocked={sopDone}
        completed={isDone}
        onComplete={onCompleteLesson}
        onJumpToSop={() => onNavigateLessonIndex(2)}
      />
    );
  }
  return null;
}
