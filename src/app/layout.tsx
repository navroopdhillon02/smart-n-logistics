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
  metadataBase: new URL("https://www.smartnlogisticsservice.com"),
  title: {
    default: "Smart N Logistics Service | Freight & Transportation Across India",
    template: "%s | Smart N Logistics Service",
  },
  description:
    "Smart N Logistics Service provides freight transportation across India, including ODC, project cargo, full truckload, part load, and shipment tracking.",
  openGraph: {
    type: "website",
    siteName: "Smart N Logistics Service",
    locale: "en_IN",
    title: "Smart N Logistics Service | Freight & Transportation Across India",
    description:
      "Freight transportation across India, specializing in ODC, project cargo, full truckload, part load, and online shipment tracking.",
    url: "https://www.smartnlogisticsservice.com",
  },
  twitter: {
    card: "summary",
    title: "Smart N Logistics Service | Freight & Transportation Across India",
    description:
      "Freight transportation across India, specializing in ODC, project cargo, full truckload, part load, and online shipment tracking.",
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
      </body>
    </html>
  );
}
