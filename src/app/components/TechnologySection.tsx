'use client';

import Link from 'next/link';

type IconProps = { className?: string };

const IconMapPin = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconActivity = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

const IconFileText = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M9 13h6M9 17h6" />
  </svg>
);

const IconDevices = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="4" width="14" height="10" rx="1" />
    <path d="M8 20h4" />
    <path d="M9 14v6" />
    <rect x="17" y="9" width="5" height="9" rx="1" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const technology = [
  { icon: IconMapPin, title: 'Live Shipment Tracking', desc: 'Track consignment status using your CNS number.' },
  { icon: IconActivity, title: 'Real-Time Status Updates', desc: 'Stay updated throughout the transportation journey.' },
  { icon: IconFileText, title: 'Digital Shipment Records', desc: 'Access important shipment details quickly and securely.' },
  { icon: IconDevices, title: 'Track From Any Device', desc: 'Monitor your consignment from mobile, tablet, or desktop.' },
];

const features = [
  'Real-Time Shipment Status',
  'Location Updates',
  'Complete Tracking History',
  'Secure CNS Number Tracking',
  'Delivery Progress Updates',
  'Accessible Anytime, Anywhere',
];

export default function TechnologySection() {
  return (
    <section className="py-20 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-400 mb-3">
            Smart Logistics Technology
          </span>
          <h2 className="text-4xl font-bold mb-4">Technology That Keeps You Connected</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Our digital tracking and logistics management systems provide greater
            visibility, improved communication, and real-time access to your shipment
            information.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {technology.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white/5 border border-white/10 rounded-2xl p-7 hover:bg-white/10 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-white mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Checklist + CTA */}
        <div className="border-t border-white/10 pt-14 text-center">
          <h3 className="text-2xl md:text-3xl font-bold mb-3">
            Track Your Shipment in Real Time
          </h3>
          <p className="text-slate-400 max-w-xl mx-auto mb-10">
            Enter your CNS number to access real-time tracking updates, shipment
            status, location details, and delivery progress.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4 max-w-3xl mx-auto mb-10">
            {features.map((f) => (
              <div key={f} className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <IconCheck className="w-3.5 h-3.5" />
                </span>
                <span className="text-slate-300 font-medium text-sm text-left">{f}</span>
              </div>
            ))}
          </div>

          <Link
            href="/track"
            className="inline-block bg-amber-500 text-slate-950 px-10 py-4 rounded-xl font-bold hover:bg-amber-400 hover:scale-105 transition-all duration-200"
          >
            Track Shipment →
          </Link>
        </div>
      </div>
    </section>
  );
}