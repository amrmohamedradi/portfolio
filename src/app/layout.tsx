import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Onest } from "next/font/google";
import { profile } from "@/content/site";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });
const bagel = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-bagel" });

// Your own domain first, then the address Vercel gives, then this computer.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3200");
const description = `${profile.role}. ${profile.intro}`;

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${profile.fullName}, ${profile.role.toLowerCase()}`, template: `%s | ${profile.firstName} ${profile.lastName}` },
  description,
  openGraph: { type: "website", siteName: profile.fullName, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#57b7f2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${onest.variable} ${bagel.variable} antialiased`}>
      <body className="font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-ink focus:px-4 focus:py-3 focus:text-white">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
