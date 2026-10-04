import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Smart N Logistics Service | About Our Pune Logistics Company",
  },
  description:
    "Learn about Pune-based Smart N Logistics Service, our India-wide transportation network, specialized heavy cargo fleet, and technology-enabled shipment visibility.",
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
