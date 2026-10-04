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
  "@type": ["Organization", "LocalBusiness"],
  name: "Smart N Logistics Service",
  url: "https://www.smartnlogisticsservice.com",
  logo: "https://www.smartnlogisticsservice.com/logo1.svg",
  email: "info@smartnlogisticsservice.com",
  description:
    "Pune-based logistics and transport company providing ODC transportation, project cargo, full truckload, part load, container transportation, and pan-India logistics solutions.",
  telephone: ["+91 7620541167", "+91 9813284560"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Nirman Arcade, 17/1/1, Shop No. B-22, Pradhikaran, Nigdi",
    addressLocality: "Pune",
    postalCode: "411044",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  areaServed: {
    "@type": "Country",
    name: "India",
  },
  serviceType: [
    "ODC transportation",
    "Project cargo",
    "Full truckload transportation",
    "Part load transportation",
    "Container transportation",
    "Pan-India logistics",
  ],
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
