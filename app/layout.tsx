import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "PRG AI Recruitment System", description: "AI Powered Overseas Recruitment Management System — PRIME RECRUITMENT GROUP" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
