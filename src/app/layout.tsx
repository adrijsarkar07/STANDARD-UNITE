import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";
import { BRAND } from "@/lib/tokens";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-heading" });
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: "Unite Mart — India's Omni-Channel Marketplace", template: "%s — Unite Mart" },
  description:
    "Shop Grocery, Clothes, Sports Accessories, Shoes & Fashion across India. Reserve online, pick up in store, book fitting rooms, and get styled by Standard Unite.",
  keywords: ["Unite Mart", "online shopping", "India", "grocery", "fashion", "sports", "shoes", "Standard Unite"],
  robots: { index: true, follow: true },
  icons: { icon: BRAND.avatar, apple: BRAND.avatar },
  openGraph: {
    title: "Unite Mart — India's Omni-Channel Marketplace",
    description: "Reserve online, pick up in store. Styled by Standard Unite.",
    type: "website",
    siteName: BRAND.name,
    images: [{ url: BRAND.logo, width: 240, height: 64, alt: BRAND.name }],
  },
  applicationName: BRAND.name,
  appleWebApp: { capable: true, statusBarStyle: "default", title: BRAND.name },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-background text-text font-body antialiased">
        {children}
      </body>
    </html>
  );
}
