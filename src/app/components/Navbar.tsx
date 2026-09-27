'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services' },
  { href: '/track', label: 'Track Shipment' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-50 bg-white border-b transition-all duration-300 ${
        scrolled ? 'border-gray-300 shadow-sm' : 'border-transparent shadow-none'
      }`}
    >
      <div className="w-full px-6 sm:px-8 lg:px-12">
        <div
          className={`flex justify-between items-center transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div
              className={`relative transition-all duration-300 ${
                scrolled ? 'w-8 h-8' : 'w-10 h-10'
              }`}
            >
              <Image
                src="/logo.svg"
                alt="Smart N Logistics Logo"
                fill
                className="object-contain"
              />
            </div>
            <span className="font-bold text-gray-900 sm:text-lg lg:text-xl hidden sm:inline">
              Smart N Logistics Service
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-12 flex-1 justify-center">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group relative text-gray-700 font-bold text-lg hover:text-gray-900 transition-colors py-1"
              >
                {link.label}
                <span className="absolute left-0 -bottom-0.5 h-0.5 w-0 bg-amber-500 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>

          {/* CTA Button */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <Link
              href="/admin/login"
              className="hidden md:inline-flex items-center bg-gray-900 text-white px-6 py-2 rounded font-medium text-sm hover:bg-amber-500 hover:text-slate-950 hover:scale-105 transition-all duration-200"
              title="Admin Panel"
            >
              Admin
            </Link>
            <Link
              href="/contact"
              className="hidden md:inline-flex items-center bg-gray-900 text-white px-6 py-2 rounded font-medium text-sm hover:bg-amber-500 hover:text-slate-950 hover:scale-105 transition-all duration-200"
            >
              Get a Quote
            </Link>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-600 p-2"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label="Toggle menu"
            >
              <svg
                className={`w-6 h-6 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu — CSS grid-rows collapse, no JS height calc needed */}
        <div
          className={`md:hidden grid transition-all duration-300 ease-in-out ${
            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="pb-4 border-t border-gray-200 space-y-1 pt-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block px-2 py-2.5 text-gray-700 font-semibold text-base rounded hover:bg-gray-50 hover:text-gray-900 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin/login"
                className="block px-2 py-2.5 text-gray-700 font-semibold text-base rounded hover:bg-gray-50 hover:text-gray-900 transition-colors"
                title="Admin Panel"
                onClick={() => setIsOpen(false)}
              >
                Admin
              </Link>
              <Link
                href="/contact"
                className="block bg-gray-900 text-white px-6 py-2 rounded text-center mt-2 hover:bg-amber-500 hover:text-slate-950 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Get a Quote
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}