import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track a Shipment",
  description:
    "Track a Smart N Logistics Service shipment online using your consignment number and view the latest available shipment updates.",
  alternates: {
    canonical: "/track",
  },
};

export default function TrackLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
