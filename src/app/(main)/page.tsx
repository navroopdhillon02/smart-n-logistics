'use client';

import Link from 'next/link';
import Image from 'next/image';
import AnimatedSection from '../components/AnimatedSection';
import RotatingWord from '../components/RotatingWord';
import ServicesShowcase from '../components/ServicesShowcase';
import DigitReelStat from '../components/Digitreelstat';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

import TechnologySection from '../components/TechnologySection';

/* ── Icons (inline SVG, no emoji) ────────────────────────── */
type IconProps = { className?: string };

const IconClock = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 3" />
  </svg>
);

const IconMap = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 20-6-3V5l6 3 6-3 6 3v12l-6-3-6 3-6-3" />
    <path d="M9 8v12M15 5v12" />
  </svg>
);

const IconBriefcase = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const IconSignal = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 20h.01" />
    <path d="M7 20v-4" />
    <path d="M12 20v-8" />
    <path d="M17 20V8" />
    <path d="M22 20V4" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const IconMail = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const IconPhone = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.64a2 2 0 0 1-.45 2.11L8 9.75a16 16 0 0 0 6 6l1.28-1.28a2 2 0 0 1 2.11-.45c.86.29 1.74.5 2.64.62A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconTruck = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M10 17h4V5H2v12h3" />
    <path d="M14 9h4l4 4v4h-3" />
    <circle cx="7.5" cy="17.5" r="2.5" />
    <circle cx="17.5" cy="17.5" r="2.5" />
  </svg>
);

/* Numeric stats roll into place on scroll; "Pan India" and "24/7" stay static
   since they aren't numbers to animate toward. */
const stats = [
  { icon: IconClock, target: 20, suffix: '+', label: 'Years of Experience', numeric: true },
  { icon: IconMap, value: 'Pan India', label: 'Transportation Network', numeric: false },
  { icon: IconBriefcase, target: 175, suffix: '+', label: 'Industrial Clients', numeric: true },
  { icon: IconSignal, value: '24/7', label: 'Online Shipment Tracking', numeric: false },
];

const whyChooseUs = [
  { title: '20+ Years of Industry Experience', desc: 'Decades of expertise in transportation and logistics.', isNew: false },
  { title: 'Pan India Transportation Network', desc: 'Reliable connectivity across industrial hubs and destinations.', isNew: false },
  { title: 'ODC & Heavy Equipment Specialists', desc: 'Expert handling of oversized and specialized cargo.', isNew: false },
  { title: 'Real-Time Online Tracking', desc: 'Monitor your shipment anytime using your CNS number.', isNew: true },
  { title: 'GPS Tracking & Daily MIS Reports', desc: 'Complete visibility and operational transparency.', isNew: false },
  { title: 'Competitive & Transparent Pricing', desc: 'Efficient logistics solutions without compromising reliability.', isNew: false },
];

const heroWords = ['ODC Cargo', 'Full Truckloads', 'Container Freight', 'Project Cargo'];

export default function Home() {
  const router = useRouter();
  const [cns, setCns] = useState('');

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cns.trim()) return;
    router.push(`/track?cns=${encodeURIComponent(cns.trim())}`);
  };

  return (
    <main>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section
        className="relative bg-cover bg-center min-h-[calc(100svh-5rem)] flex items-center overflow-hidden py-16 sm:py-20 lg:py-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(2,6,23,0.55), rgba(2,6,23,0.6)), url("/hero-bg.jpg")',
        }}
      >
        {/* faint dashed route line, echoes a highway/shipping-route motif */}
        <svg
          className="absolute inset-0 w-full h-full opacity-30 pointer-events-none hidden lg:block"
          viewBox="0 0 1440 800"
          preserveAspectRatio="none"
        >
          <path
            d="M-40 620 C 260 540, 480 700, 760 580 S 1240 400, 1500 460"
            stroke="#fbbf24"
            strokeWidth="2"
            fill="none"
            strokeDasharray="1 16"
            strokeLinecap="round"
          />
        </svg>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 xl:px-20 text-white text-left relative z-10">
          <div className="w-full max-w-2xl">
            {/* Brand name */}
            <AnimatedSection delay={50} direction="none">
             <p className="mb-4 text-2xl min-[380px]:text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white break-words">
                Smart <span className="text-amber-400">N</span> Logistics Service
              </p>
            </AnimatedSection>
            
            {/* Headline */}
            <AnimatedSection delay={200} direction="none">
              <h1 className="text-[clamp(2.8rem,10vw,4.5rem)] font-extrabold mb-5 sm:mb-6 leading-[1.1] tracking-tight break-words">
                Moving{' '}
                <RotatingWord words={heroWords} className="text-amber-400" />
                <br />
                forward.
              </h1>
            </AnimatedSection>

            {/* Paragraph */}
            <AnimatedSection delay={400} direction="none">
              <p className="text-sm min-[380px]:text-base sm:text-lg md:text-xl text-gray-200 mb-6 sm:mb-10 leading-relaxed max-w-xl">
                From specialized ODC transportation and project cargo to full truckload
                and part-load services, Smart N Logistics delivers reliable
                transportation solutions with real-time online shipment tracking
                across India.
              </p>
            </AnimatedSection>

            {/* Buttons */}
            <AnimatedSection delay={500} direction="none">
              <div className="flex w-full flex-col sm:w-auto sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-start">
                <Link
                  href="/contact"
                  className="w-full sm:w-auto text-center bg-amber-500 text-slate-950 px-6 sm:px-8 py-3.5 rounded-lg font-bold hover:bg-white sm:hover:scale-105 transition-all duration-200"
                >
                  Get a Quote
                </Link>
                <Link
                  href="/track"
                  className="w-full sm:w-auto text-center bg-amber-500 text-black px-6 sm:px-8 py-3.5 rounded-lg font-semibold hover:bg-white hover:text-slate-950 sm:hover:scale-105 transition-all duration-200"
                >
                  Track Shipment
                </Link>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────── */}
      <section className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <AnimatedSection key={stat.label} delay={i * 80}>
                  <div className="text-center group cursor-default">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:bg-amber-500/20 group-hover:scale-110 transition-all duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-3xl md:text-4xl font-extrabold text-amber-400 mb-1">
                      {stat.numeric ? (
                        <DigitReelStat target={stat.target as number} suffix={stat.suffix} />
                      ) : (
                        stat.value
                      )}
                    </h3>
                    <p className="text-slate-400 text-sm uppercase tracking-wide">{stat.label}</p>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>


      {/* ── Why Choose Us ─────────────────────────────────────── */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-16 items-center">
            <AnimatedSection direction="left">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
                Why Smart N Logistics Service
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6 sm:mb-8">
                Why Industry Leaders Choose Us
              </h2>
              <div className="space-y-5">
                {whyChooseUs.map((item, i) => (
                  <AnimatedSection key={item.title} delay={i * 60}>
                    <div className="flex gap-4 group transition-transform duration-300 hover:translate-x-1.5">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors duration-300">
                        <IconCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-slate-900">{item.title}</h3>
                          {item.isNew && (
                            <span className="text-[10px] font-bold uppercase tracking-wide bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded">
                              New
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 text-sm">{item.desc}</p>
                      </div>
                    </div>
                  </AnimatedSection>
                ))}
              </div>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={150}>
              <div className="bg-slate-200 rounded-2xl h-64 sm:h-80 lg:h-96 flex items-center justify-center overflow-hidden relative shadow-xl hover:shadow-2xl transition-shadow duration-500">
                <Image
                  src="/1.jpg"
                  alt="Smart N Logistics Fleet"
                  fill
                  className="object-cover"
                />
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
      {/* ── Services Overview — autoplay slideshow ────────────── */}
      <ServicesShowcase />
      {/* ── Services ─────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">

          <AnimatedSection>
            <div className="text-center max-w-3xl mx-auto mb-14">

              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
                Our Services
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-5 leading-tight">
                Reliable Logistics Solutions for Every Requirement
              </h2>

              <p className="text-slate-600 text-lg">
                From specialized transportation to nationwide freight movement,
                Smart N Logistics delivers dependable and efficient logistics solutions.
              </p>

            </div>
          </AnimatedSection>


          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {[
              {
                title: 'ODC Transportation',
                desc: 'Specialized transportation solutions for oversized and heavy cargo.',
                href: '/services',
              },
              {
                title: 'Full Truck Load',
                desc: 'Dedicated vehicles for secure and efficient transportation across India.',
                href: '/services',
              },
              {
                title: 'Part Load Services',
                desc: 'Cost-effective transportation for shipments that do not require a full truck.',
                href: '/services',
              },
              {
                title: 'Project Cargo',
                desc: 'Professional planning and transportation for complex industrial projects.',
                href: '/services',
              },
              {
                title: 'Container Transportation',
                desc: 'Reliable container movement between ports, industries and destinations.',
                href: '/services',
              },
              {
                title: 'Heavy Equipment Transport',
                desc: 'Expert handling of machinery and specialized industrial equipment.',
              },
            ].map((service, i) => (
              <AnimatedSection key={service.title} delay={i * 80}>
                <div className="group bg-white rounded-2xl p-7 border border-slate-200 hover:border-amber-400 hover:shadow-xl transition-all duration-300 h-full">

                  <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-5 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all duration-300">

                    <IconTruck className="w-6 h-6" />

                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    {service.title}
                  </h3>

                  <p className="text-slate-600 leading-relaxed">
                    {service.desc}
                  </p>

                </div>
              </AnimatedSection>
            ))}

          </div>

        </div>
      </section>


      {/* ── Online Shipment Tracking ─────────────────────────── */}
      <section className="py-14 sm:py-20 lg:py-24 bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-6">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-14 items-center">


            {/* Left Content */}

            <AnimatedSection direction="left">

              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-400 mb-4">
                Online Tracking System
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Track Your Shipment in Real Time
              </h2>

              <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-xl">
                Stay updated with your shipment status anytime. Simply enter
                your CNS number or LR number to access your transportation details.
              </p>


              <div className="space-y-5">

                <div className="flex gap-4">

                  <div className="w-11 h-11 flex-shrink-0 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <IconSignal className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="font-bold text-white mb-1">
                      Real-Time Shipment Updates
                    </h3>

                    <p className="text-sm text-slate-400">
                      Get instant visibility into the status of your shipment.
                    </p>
                  </div>

                </div>


                <div className="flex gap-4">

                  <div className="w-11 h-11 flex-shrink-0 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <IconMap className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="font-bold text-white mb-1">
                      Pan India Coverage
                    </h3>

                    <p className="text-sm text-slate-400">
                      Track shipments moving across our nationwide transportation network.
                    </p>
                  </div>

                </div>

              </div>

            </AnimatedSection>


            {/* Tracking Form */}
            <AnimatedSection direction="right" delay={150}>
              <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl">
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">
                    Shipment Tracking
                  </h3>
                  <p className="text-slate-500">
                    Enter your shipment details below.
                  </p>
                </div>

                <form onSubmit={handleTrackSubmit} className="space-y-6">
                  {/* Tracking Input */}
                  <div>
                    <label
                      htmlFor="tracking-number"
                      className="block text-sm font-bold text-slate-700 mb-2"
                    >
                      Enter Tracking Details
                    </label>
                    <input
                      id="tracking-number"
                      type="text"
                      value={cns}
                      onChange={(e) => setCns(e.target.value)}
                      placeholder="Enter your CNS Number"
                      className="w-full rounded-xl border border-slate-300 px-5 py-4 text-slate-900 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100 transition-all"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={!cns.trim()}
                    className="block w-full text-center bg-amber-500 text-slate-950 py-4 rounded-xl font-bold hover:bg-amber-400 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 transition-all duration-200"
                  >
                    Track Shipment
                  </button>

                  <p className="text-center text-sm text-slate-500">
                    Can&apos;t find your shipment details? Contact our support team.
                  </p>
                </form>
              </div>
            </AnimatedSection>

          </div>

        </div>
      </section>


      {/* ── Have Questions / Contact ─────────────────────────── */}
      <section className="py-14 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">

          <div className="relative overflow-hidden rounded-3xl bg-slate-900">


            {/* Background decoration */}

            <div className="absolute inset-0 opacity-20">

              <div className="absolute -top-32 -right-32 w-96 h-96 bg-amber-500 rounded-full blur-3xl" />

              <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-amber-500 rounded-full blur-3xl" />

            </div>


            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 p-5 sm:p-8 md:p-14 lg:p-16 items-center">


              {/* Contact Content */}

              <AnimatedSection direction="left">

                <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-400 mb-4">
                  Contact Smart N Logistics
                </span>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                  Have Questions?
                  <br />
                  Talk to Us!
                </h2>

                <p className="text-slate-300 text-lg leading-relaxed mb-10 max-w-lg">
                  Our logistics experts are ready to help you with transportation,
                  shipment tracking, quotations and any other business requirements.
                </p>


                <div className="space-y-4">


                  {/* Email */}

                  <a
                    href="mailto:info@smartnlogistics.com"
                    className="flex items-center gap-4 text-white group"
                  >

                    <div className="w-12 h-12 rounded-xl bg-white/10 text-amber-400 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-slate-950 transition-all">

                      <IconMail className="w-6 h-6" />

                    </div>

                    <div>

                      <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                        Email Us
                      </p>

                      <p className="font-semibold">
                        info@smartnlogisticsservice.com
                      </p>
                      <p className="font-semibold">
                        smartnlogisticsservice@gmail.com
                      </p>

                    </div>

                  </a>


                  {/* Phone */}

                  <a
                    href="tel:+917620541167"
                    className="flex items-center gap-4 text-white group"
                  >

                    <div className="w-12 h-12 rounded-xl bg-white/10 text-amber-400 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-slate-950 transition-all">

                      <IconPhone className="w-6 h-6" />

                    </div>

                    <div>

                      <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                        Call Us
                      </p>

                      <p className="font-semibold">
                        +91 7620541167<br />
                      </p>
                      <p className="font-semibold">
                        +91 9813284560
                      </p>

                    </div>

                  </a>

                </div>

              </AnimatedSection>


              {/* Contact CTA */}

              <AnimatedSection direction="right" delay={150}>

                <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl">

                  <h3 className="text-2xl font-bold text-slate-900 mb-3">
                    Let&apos;s Move Your Business Forward
                  </h3>

                  <p className="text-slate-600 mb-8 leading-relaxed">
                    Get in touch with our team and receive a customized
                    transportation solution for your business.
                  </p>

                  <Link
                    href="/contact"
                    className="block text-center bg-amber-500 text-slate-950 px-8 py-4 rounded-xl font-bold hover:bg-amber-400 hover:scale-[1.02] transition-all"
                  >
                    Contact Us Today
                  </Link>

                </div>

              </AnimatedSection>

            </div>

          </div>

        </div>
      </section>

    </main>
  );
}