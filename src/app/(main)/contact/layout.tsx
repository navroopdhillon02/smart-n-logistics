import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Contact Smart N Logistics Service | Pune Transport Company",
  },
  description:
    "Contact Smart N Logistics Service in Pune for freight, ODC, project cargo, and transportation inquiries across India.",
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
