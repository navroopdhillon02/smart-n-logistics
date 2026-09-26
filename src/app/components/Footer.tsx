'use client';

import Link from 'next/link';
import Image from 'next/image';
import AnimatedSection from './AnimatedSection';

type IconProps = { className?: string };

const IconMapPin = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconPhone = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconMail = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const IconGlobe = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  </svg>
);

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Our Services' },
  { href: '/track', label: 'Track Shipment' },
  { href: '/contact', label: 'Contact' },
  { href: '/contact', label: 'Request Quote' },
];

const serviceLinks = [
  'Pan India Service',
  'A2A Transportation',
  'ODC Transportation',
  'Full & Part Truck Load',
  'Container Transportation',
  'Project Cargo Handling',
];

const socials = [
  {
    label: 'Facebook',
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
    fill: true,
  },
  {
    label: 'Twitter / X',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
    fill: true,
  },
  {
    label: 'LinkedIn',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.114 20.452H3.559V9h3.555v11.452z',
    fill: true,
  },
  {
  label: 'Instagram',
  path: 'M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.256 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.05 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.05-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.01 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.065.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.637-.248 1.363-.415 2.428-.465C8.944 2.01 9.283 2 12 2zm0 1.802c-2.67 0-2.987.01-4.04.059-.976.045-1.505.207-1.858.344-.466.181-.8.398-1.15.748-.35.35-.566.683-.747 1.15-.137.352-.3.881-.344 1.857-.05 1.053-.059 1.37-.059 4.04 0 2.67.01 2.987.059 4.04.045.976.207 1.505.344 1.858.181.466.398.8.748 1.15.35.35.683.566 1.15.747.352.137.881.3 1.857.344 1.052.05 1.37.059 4.04.059 2.67 0 2.987-.01 4.04-.059.976-.045 1.505-.207 1.858-.344.466-.181.8-.398 1.15-.748.35-.35.566-.683.747-1.15.137-.352.3-.881.344-1.857.05-1.053.059-1.37.059-4.04 0-2.67-.01-2.987-.059-4.04-.045-.976-.207-1.505-.344-1.858a3.093 3.093 0 0 0-.748-1.15 3.098 3.098 0 0 0-1.15-.747c-.352-.137-.881-.3-1.857-.344-1.053-.05-1.37-.059-4.04-.059zm0 3.063a5.135 5.135 0 1 1 0 10.27 5.135 5.135 0 0 1 0-10.27zm0 1.802a3.333 3.333 0 1 0 0 6.666 3.333 3.333 0 0 0 0-6.666zm5.338-1.8a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z',
  fill: true,
},
];

export default function Footer() {
  return (
    <footer className="relative bg-gray-900 text-white py-12 overflow-hidden">
      {/* hairline glow, matches ServicesShowcase's top/bottom accent lines */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <AnimatedSection delay={0}>
            <div className="flex items-center space-x-2 mb-4">
              <div className="relative w-10 h-10">
                <Image src="/logo1.svg" alt="Smart N Logistics Logo" fill className="object-contain" />
              </div>
              <span className="font-semibold">Smart N Logistics Service</span>
            </div>
            <p className="text-gray-400 text-sm">
              Established in 2020, Smart N Logistics Service is a trusted logistics
              partner delivering safe, efficient, and timely transportation solutions
              for industries across India.
            </p>
          </AnimatedSection>

          <AnimatedSection delay={80}>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              {quickLinks.map((l, i) => (
                <li key={`${l.label}-${i}`}>
                  <Link href={l.href} className="hover:text-amber-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </AnimatedSection>

          <AnimatedSection delay={160}>
            <h4 className="font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              {serviceLinks.map((s) => (
                <li key={s}>
                  <a href="/services" className="hover:text-amber-400 transition-colors">{s}</a>
                </li>
              ))}
            </ul>
          </AnimatedSection>

          <AnimatedSection delay={240}>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li className="flex items-start space-x-2">
                <IconMapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
                <span>
                  Regd Office: Nirman Arcade, 17/1/1, Shop No. B-22,
                  Pradhikaran, Nigdi, Pune – 411044
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <IconMapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
                <span>
                  Working Office: Shop No. 9, RTO Building, B-Wing,
                  Purnanagar, Chinchwad, Pune – 411019
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <IconPhone className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <span>+91 76205 41167 / +91 98132 84560</span>
              </li>
              <li className="flex items-start space-x-2">
                <IconMail className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
                <span className="flex flex-col">
                  <a href="mailto:info@smartnlogisticsservice.com" className="hover:text-amber-400 transition-colors">
                    info@smartnlogisticsservice.com
                  </a>
                  <a href="mailto:smartnlogisticsservice@gmail.com" className="hover:text-amber-400 transition-colors">
                    smartnlogisticsservice@gmail.com
                  </a>
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <IconGlobe className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <a href="https://www.smartnlogisticsservice.com" className="hover:text-amber-400 transition-colors">
                  www.smartnlogisticsservice.com
                </a>
              </li>
            </ul>
          </AnimatedSection>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-2">
            <p className="text-gray-400 text-sm">
              © 2026 Smart N Logistics Service. All rights reserved.
            </p>

            <div className="flex space-x-6 mt-4 md:mt-0">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="text-gray-400 hover:text-amber-400 hover:-translate-y-1 transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill={s.fill ? 'currentColor' : 'none'} viewBox="0 0 24 24">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}