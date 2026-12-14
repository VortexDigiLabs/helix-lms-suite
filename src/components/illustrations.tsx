/**
 * LD Content Solutions Filament Lightbulb BrandMark
 * Multi-stop diagonal gradient (#FFCE55 -> #F2701D -> #E879F9 -> #A78BFA -> #2BE0CE),
 * teal base (#2BE0CE), and warm cream star filament (#FFF3C4).
 */
export function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand-mark ${small ? "small" : ""}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{ filter: "drop-shadow(0 0 10px rgba(247, 126, 33, 0.45))" }}
      >
        <defs>
          <linearGradient id="ldb-bulb" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFCE55" />
            <stop offset="0.32" stopColor="#F2701D" />
            <stop offset="0.62" stopColor="#E879F9" />
            <stop offset="0.86" stopColor="#A78BFA" />
            <stop offset="1" stopColor="#2BE0CE" />
          </linearGradient>
        </defs>
        <path
          fill="url(#ldb-bulb)"
          d="M32 4c-10.6 0-19.2 8.3-19.2 18.6 0 6.9 3.6 11.8 6.9 15.8 2.8 3.4 4.6 5.9 4.6 9.6v1.5h15.4v-1.5c0-3.7 1.8-6.2 4.6-9.6 3.3-4 6.9-8.9 6.9-15.8C51.2 12.3 42.6 4 32 4z"
        />
        <rect x="24.6" y="54.4" width="14.8" height="3" rx="1.5" fill="#2BE0CE" opacity="0.9" />
        <path
          fill="#FFF3C4"
          d="M32 17.4l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7L32 17.4z"
        />
      </svg>
    </span>
  );
}

export function WelcomeArt() {
  return (
    <div className="welcome-art welcome-art-3d" aria-hidden="true">
      <img src="/icons/welcome-hero-3d.jpg" alt="" />
    </div>
  );
}

export function CourseArt({ color = "mint", category = "Onboarding", id = "course" }: { color?: string; category?: string; id?: string }) {
  return (
    <svg viewBox="0 0 360 144" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`ca-a-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFCE55" />
          <stop offset="50%" stopColor="#F79B2F" />
          <stop offset="100%" stopColor="#EE6C1B" />
        </linearGradient>
        <linearGradient id={`ca-t-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8CFBEB" />
          <stop offset="50%" stopColor="#2BE0CE" />
          <stop offset="100%" stopColor="#0FA8D6" />
        </linearGradient>
      </defs>
      <circle cx="250" cy="76" r="72" fill="#102A42" opacity=".85" />
      <circle cx="250" cy="76" r="54" stroke="#2BE0CE" strokeDasharray="4 6" opacity=".32" />
      <circle cx="298" cy="40" r="22" fill="#E879F9" opacity=".14" />
      {color === "lavender" ? (
        <>
          <path d="m246 28 38 15v31c0 24-38 43-38 43s-38-19-38-43V43l38-15Z" fill={`url(#ca-t-${id})`} />
          <path d="m246 37 29 12v25c0 16-29 32-29 32s-29-16-29-32V49l29-12Z" fill="#0B2138" />
          <path d="m233 73 9 9 19-22" stroke="#FFCE55" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : color === "peach" ? (
        <>
          <rect x="192" y="42" width="112" height="68" rx="10" fill="#173655" stroke="#2BE0CE" strokeOpacity=".45" />
          <rect x="204" y="54" width="44" height="44" rx="8" fill={`url(#ca-a-${id})`} />
          <path d="M260 62h32M260 74h26M260 86h20" stroke="#8CFBEB" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : color === "mint" ? (
        <>
          <rect x="202" y="84" width="24" height="34" rx="5" fill="#173655" stroke="#2BE0CE" strokeOpacity=".4" />
          <rect x="234" y="62" width="24" height="56" rx="5" fill={`url(#ca-t-${id})`} />
          <rect x="266" y="38" width="24" height="80" rx="5" fill={`url(#ca-a-${id})`} />
        </>
      ) : (
        <>
          <rect x="192" y="36" width="112" height="72" rx="10" fill="#0B2138" stroke={`url(#ca-t-${id})`} strokeWidth="2" />
          <circle cx="222" cy="72" r="14" fill={`url(#ca-a-${id})`} />
          <path d="M248 60h42M248 72h34M248 84h26" stroke="#8CFBEB" strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      <title>{category} illustration {id}</title>
    </svg>
  );
}
