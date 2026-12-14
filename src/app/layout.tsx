import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./ld-theme.css";

export const metadata: Metadata = {
  title: "Helix LMS Suite — LD Content Solutions",
  description:
    "Enterprise multi-tenant corporate learning management system by LD Content Solutions. White-label branding, learning tracks, SCORM, and HR compliance reporting.",
  applicationName: "Helix LMS Suite",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#050F24" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
