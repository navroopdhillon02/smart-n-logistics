import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Smart N Logistics Service | Logistics & Transport Services",
  },
  description:
    "Explore Pune-based Smart N Logistics Service for freight transportation across India, including ODC cargo, project cargo, full truckload, part load, trailers, and shipment tracking.",
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
