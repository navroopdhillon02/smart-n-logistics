import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Smart N Logistics Service",
  url: "https://www.smartnlogisticsservice.com",
  email: "info@smartnlogisticsservice.com",
  description:
    "Freight transportation and logistics services across India, including ODC, project cargo, full truckload, and part load.",
  areaServed: {
    "@type": "Country",
    name: "India",
  },
  knowsAbout: [
    "Freight transportation",
    "ODC transportation",
    "Project cargo",
    "Full truckload transportation",
    "Part load transportation",
    "Shipment tracking",
  ],
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
