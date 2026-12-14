import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";

// One family, two voices: the width axis gives us wide, heavy display type
// and a normal-width reading face from the same file.
const sans = Archivo({
  subsets: ["latin"],
  variable: "--font-sans",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Practice Interviewer",
  description: "Interview practice, not a hiring assessment.",
};
export const viewport: Viewport = { themeColor: "#5b2182" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
