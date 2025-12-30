import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vastu AI - Intelligent Floor Plan Analysis",
  description: "Analyze your floor plan with AI-powered Vastu Shastra analysis. Get detailed reports with scores, room-wise analysis, and practical remedies.",
  keywords: ["vastu", "floor plan", "analysis", "vastu shastra", "home", "AI"],
  authors: [{ name: "Vastu AI" }],
  openGraph: {
    title: "Vastu AI - Floor Plan Analysis",
    description: "Get comprehensive Vastu analysis for your floor plan with AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
