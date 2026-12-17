import "./globals.css";
import { BASE_PATH } from "@/lib/basePath";
import type { Metadata, Viewport } from "next";
import InstallPrompt from "@/components/InstallPrompt";

export const viewport: Viewport = {
  themeColor: "#07182E",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment"),
  alternates: { canonical: "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment" },
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${BASE_PATH}/prg-favicon.svg`, type: "image/svg+xml", sizes: "any" },
      { url: `${BASE_PATH}/icons/icon-192.png`, type: "image/png", sizes: "192x192" },
      { url: `${BASE_PATH}/icons/icon-512.png`, type: "image/png", sizes: "512x512" },
    ],
    shortcut: [`${BASE_PATH}/prg-favicon.svg`],
    apple: [{ url: `${BASE_PATH}/icons/apple-touch-icon.png`, type: "image/png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "PRG",
    statusBarStyle: "black-translucent",
  },
  other: {
    "mobile-web-app-capable": "yes",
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
    url: "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment",
    siteName: "Prime Recruitment Group",
    locale: "en_US",
    images: [{ url: "/images/business-meeting.webp", width: 1920, height: 1280, alt: "Prime Recruitment Group — overseas manpower recruitment from Pakistan" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/business-meeting.webp"],
    title: "Prime Recruitment Group (PRG) | Overseas Manpower Recruitment",
    description:
      "Submit a manpower demand and follow a clear recruitment process from screening to deployment.",
  },
  robots: { index: true, follow: true },
  verification: { google: "pDIY9GCpPPY-TT0WC72A0sQo0mYAeWW3wacqr-3t6bE" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment/#organization",
      name: "Prime Recruitment Group",
      alternateName: "PRG",
      url: "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment",
      logo: "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment/prg-logo.svg",
      description:
        "Overseas manpower recruitment from Pakistan for construction, manufacturing, hospitality and skilled and general workforce roles.",
      areaServed: ["Saudi Arabia", "Bulgaria", "Serbia", "Turkey"],
      knowsAbout: ["Overseas manpower recruitment", "Construction workforce", "Manufacturing workforce", "Hospitality workforce"],
    },
    {
      "@type": "WebSite",
      "@id": "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment/#website",
      url: "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment",
      name: "Prime Recruitment Group",
      publisher: { "@id": "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" as="image" href={`${BASE_PATH}/images/business-meeting.webp`} fetchPriority="high" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </head>
      <body>
        {children}
        <InstallPrompt />
      </body>
    </html>
  );
}
