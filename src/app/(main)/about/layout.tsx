import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Our India-Wide Logistics Network",
  description:
    "Learn about Smart N Logistics Service and our India-wide transportation network, specialized heavy cargo fleet, and technology-enabled shipment visibility.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
