import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Tempora — Time Capsule Digital",
    template: "%s — Tempora",
  },
  description:
    "Scellez photos, lettres, voix et musiques jusqu'à une date choisie. Des capsules numériques privées, dans un écrin de verre liquide.",
  applicationName: "Tempora",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Tempora",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Tempora — Time Capsule Digital",
    description:
      "Une lettre, une photo, une voix. Scellées jusqu'au jour choisi, dans un observatoire privé qui ne quitte pas votre navigateur.",
    type: "website",
    locale: "fr_FR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2f9" },
    { media: "(prefers-color-scheme: dark)", color: "#05070f" },
  ],
};

const themeBoot = `try{var m=localStorage.getItem('tempora.theme')||'auto';var d=m==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;document.documentElement.dataset.theme=d;if(localStorage.getItem('tempora.nostalgia')==='1')document.documentElement.classList.add('nostalgia')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
