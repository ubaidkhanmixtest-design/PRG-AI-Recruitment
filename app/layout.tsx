import "./globals.css";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#07182E",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://prg-ai-recruitment.netlify.app"),
  alternates: { canonical: "https://prg-ai-recruitment.netlify.app" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  title: "Prime Recruitment Group (PRG) | Overseas Manpower Recruitment from Pakistan",
  description:
    "Prime Recruitment Group (PRG) helps international employers hire skilled and general workforce from Pakistan through a transparent process: demand, screening, employer interviews, medical, visa, protector, ticketing and deployment.",
  keywords: [
    "Prime Recruitment Group",
    "PRG",
    "overseas manpower recruitment",
    "Pakistan manpower",
    "construction workers",
    "manufacturing workforce",
    "hospitality staff",
    "Saudi Arabia manpower",
    "Bulgaria manpower",
    "Serbia manpower",
    "Turkey manpower",
  ],
  openGraph: {
    title: "Prime Recruitment Group (PRG) | Overseas Manpower Recruitment",
    description:
      "A professional, transparent manpower recruitment partner for employers hiring skilled and general workforce from Pakistan.",
    type: "website",
    url: "https://prg-ai-recruitment.netlify.app",
    siteName: "Prime Recruitment Group",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Prime Recruitment Group (PRG) | Overseas Manpower Recruitment",
    description:
      "Submit a manpower demand and follow a clear recruitment process from screening to deployment.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
