import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Voyage | AI Trip Planner",
  description:
    "Plan trips in seconds with AI. Create flight, hotel, budget and day-by-day travel plans.",
  openGraph: {
    title: "Voyage | AI Trip Planner",
    description:
      "Tell Voyage your route, days and budget. Get an AI-powered trip plan.",
    url: "/",
    siteName: "Voyage",
    images: [
      {
        url: "/voyage-og.png",
        width: 1200,
        height: 630,
        alt: "Voyage AI trip planner",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Voyage | AI Trip Planner",
    description:
      "Tell Voyage your route, days and budget. Get an AI-powered trip plan.",
    images: ["/voyage-og.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
