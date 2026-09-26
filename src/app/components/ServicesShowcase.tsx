'use client';

import { useEffect, useState } from 'react';

const services = [
  'Pan India Service',
  'A2A Service',
  'ODC Transportation',
  'Full Truck Load',
  'Part Truck Load',
  'Container Transportation',
  'Trailer Transportation',
  'Project Cargo Handling',
  'Heavy Equipment Transportation',
  'Value Added Services',
];

const SLIDE_DURATION = 2000;

export default function ServicesShowcase() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((i) => (i + 1) % services.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden bg-slate-950 py-20 text-center">
      {/* warm amber glow, centered — no hard color block, just a soft wash */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 80% at 50% 50%, rgba(251,191,36,0.18), transparent 70%)',
        }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />

      <div className="relative z-10">
        <span className="inline-block text-xs font-bold uppercase tracking-[0.25em] text-amber-400/80 mb-4">
          What We Offer
        </span>
        <p className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">
          We provide{' '}
          <span
            key={active}
            className="inline-block bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent animate-service-swap"
          >
            {services[active]}
          </span>
        </p>
      </div>

      <style>{`
        @keyframes service-swap {
          0% { opacity: 0; transform: translateY(10px); filter: blur(6px); }
          60% { opacity: 1; transform: translateY(0); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .animate-service-swap {
          animation: service-swap 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>
    </div>
  );
}