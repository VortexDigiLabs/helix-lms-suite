import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./ld-theme.css";
import "./aurelia.css";

export const metadata: Metadata = {
  title: "The Aurelia Boutique Hotel | Fourways, Johannesburg & Helix LMS Staff Portal",
  description:
    "The Aurelia Boutique Hotel in Fourways, Johannesburg, integrated with its white-labelled staff training portal. Powered by Helix LMS Suite | Interactive Training by LD Content Solutions.",
  applicationName: "The Aurelia Staff Training",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/aurelia-key-icon.svg", apple: "/aurelia-key-icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-ZA">
      <head>
        <meta name="theme-color" content="#719B87" />
        <link rel="manifest" href="/manifest.webmanifest" />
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
