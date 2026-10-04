import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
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
  metadataBase: new URL("https://www.smartnlogisticsservice.com"),
  title: {
    default: "Smart N Logistics Service | Logistics & Transport Company in Pune",
    template: "%s | Smart N Logistics Service",
  },
  description:
    "Smart N Logistics Service is a Pune-based logistics and transport company providing ODC transportation, project cargo, full truckload, part load, container transportation and pan-India logistics solutions.",
  openGraph: {
    type: "website",
    siteName: "Smart N Logistics Service",
    locale: "en_IN",
    title: "Smart N Logistics Service | Logistics & Transport Company in Pune",
    description:
      "Smart N Logistics Service is a Pune-based logistics and transport company providing ODC transportation, project cargo, full truckload, part load, container transportation and pan-India logistics solutions.",
    url: "https://www.smartnlogisticsservice.com",
  },
  twitter: {
    card: "summary",
    title: "Smart N Logistics Service | Logistics & Transport Company in Pune",
    description:
      "Smart N Logistics Service is a Pune-based logistics and transport company providing ODC transportation, project cargo, full truckload, part load, container transportation and pan-India logistics solutions.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
