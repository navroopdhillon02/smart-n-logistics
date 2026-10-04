import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Freight, ODC & Project Cargo Transportation",
  description:
    "Explore Smart N Logistics Service solutions for freight transportation across India, including ODC cargo, project cargo, full truckload, part load, trailers, and shipment tracking.",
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
