import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Smart N Logistics Service",
  description:
    "Contact Smart N Logistics Service for freight, ODC, project cargo, and transportation inquiries across India.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
