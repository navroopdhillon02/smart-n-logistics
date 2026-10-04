import Link from "next/link";
import AnimatedSection from '../../components/AnimatedSection';

/* ── Icons ────────────────────────────────────────────────── */
type IconProps = { className?: string };

const IconGlobe = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  </svg>
);

const IconRoute = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="6" cy="19" r="2" />
    <circle cx="18" cy="5" r="2" />
    <path d="M8.5 17.5 15.5 6.5" strokeDasharray="2 3" />
  </svg>
);

const IconCrane = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 21V9l10-6 6 3.5" />
    <path d="M4 9h13" />
    <path d="M17 9v12" />
    <path d="M17 15h4" />
  </svg>
);

const IconTruck = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="1" y="6" width="14" height="11" rx="1" />
    <path d="M15 9h4l4 4v4h-8z" />
    <circle cx="6" cy="18.5" r="1.8" />
    <circle cx="17.5" cy="18.5" r="1.8" />
  </svg>
);

const IconBox = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 8 12 3 3 8l9 5 9-5Z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>
);

const IconLayers = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m12 2 9 5-9 5-9-5 9-5Z" />
    <path d="m3 12 9 5 9-5" />
    <path d="m3 17 9 5 9-5" />
  </svg>
);

const IconTrailer = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="7" width="17" height="9" rx="1" />
    <path d="M19 10h2.5l.5 2v4h-3" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="14" cy="18" r="1.8" />
  </svg>
);

const IconClipboard = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="5" y="4" width="14" height="18" rx="2" />
    <path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
    <path d="M9 11h6" />
    <path d="M9 15h6" />
  </svg>
);

const IconWrench = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.7 6.3a4 4 0 0 0-5.6 5.2L3 18.6 5.4 21l7-7.1a4 4 0 0 0 5.2-5.6l-2.6 2.6-2.1-2.1 2.6-2.6Z" />
  </svg>
);

const IconSparkles = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <path d="M12 8a4 4 0 0 0 4 4 4 4 0 0 0-4 4 4 4 0 0 0-4-4 4 4 0 0 0 4-4Z" />
  </svg>
);

const IconRadar = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2a10 10 0 1 0 10 10" />
    <path d="M12 6a6 6 0 1 0 6 6" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <path d="M12 12 18 6" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function ServicesPage() {
  const services = [
    {
      id: 1,
      title: 'Pan India Service',
      description: 'Comprehensive freight and logistics coverage across every state and industrial hub in India, connecting your business nationwide.',
      icon: IconGlobe,
      features: ['Nationwide Coverage', 'Every Industrial Hub Connected', 'Reliable Scheduling'],
    },
    {
      id: 2,
      title: 'A2A (Anywhere to Anywhere) Service',
      description: 'Flexible point-to-point transportation solutions that get your cargo from any origin to any destination across the country.',
      icon: IconRoute,
      features: ['Point-to-Point Delivery', 'Flexible Routing', 'Pan India Reach'],
    },
    {
      id: 3,
      title: 'ODC (Over Dimensional Cargo) Transportation',
      description: 'Specialized transportation solutions for oversized industrial equipment, heavy machinery, transformers, pressure vessels, structural components, boilers, reactors, and project cargo requiring expert handling and route planning.',
      icon: IconCrane,
      features: ['Expert Route Planning', 'Heavy Machinery & Transformers', 'Boilers, Reactors & Pressure Vessels'],
    },
    {
      id: 4,
      title: 'Full Truck Load (FTL)',
      description: 'Dedicated truck transportation for customers requiring full vehicle capacity with direct and timely delivery.',
      icon: IconTruck,
      features: ['Dedicated Vehicle Capacity', 'Direct Delivery', 'Timely Scheduling'],
    },
    {
      id: 5,
      title: 'Part Truck Load (PTL)',
      description: 'Cost-effective transportation solution for smaller consignments without compromising safety or delivery schedules.',
      icon: IconBox,
      features: ['Cost-Effective Shared Space', 'Safe Handling', 'On-Schedule Delivery'],
    },
    {
      id: 6,
      title: 'Container Transportation',
      description: 'Pan India container transportation services with secure cargo handling across all standard container sizes.',
      icon: IconLayers,
      features: ['20 / 22 / 24 Feet Containers', '32 / 40 Feet Containers', 'Secure Cargo Handling'],
    },
    {
      id: 7,
      title: 'Trailer Transportation',
      description: 'A wide range of specialized trailers to safely move heavy, oversized, and industrial cargo of every kind.',
      icon: IconTrailer,
      features: ['Hydraulic, Flat Bed & Low Bed Trailers', 'Semi Low Bed & Multi Axle Trailers', 'Heavy Duty Trailers'],
    },
    {
      id: 8,
      title: 'Project Cargo Handling',
      description: 'Complete logistics planning and execution for industrial projects, including loading, unloading, transportation, route surveys, permissions, and delivery coordination.',
      icon: IconClipboard,
      features: ['Loading & Unloading', 'Route Surveys & Permissions', 'End-to-End Delivery Coordination'],
    },
    {
      id: 9,
      title: 'Heavy Equipment Transportation',
      description: 'Safe transportation of boilers, tanks, fabricated structures, industrial machinery, steel equipment, construction equipment, and cranes.',
      icon: IconWrench,
      features: ['Boilers, Tanks & Cranes', 'Industrial & Steel Equipment', 'Fabricated Structures'],
    },
    {
      id: 10,
      title: 'Value Added Services',
      description: 'Beyond transportation — end-to-end consultancy and visibility support to optimize every stage of your logistics journey.',
      icon: IconSparkles,
      features: ['Route Survey & Load Planning', 'Cargo Optimization & Consultancy', 'Daily MIS Reporting & GPS Tracking'],
    },
    {
      id: 11,
      title: 'Track Shipment',
      description: 'Stay informed at every stage of your shipment with real-time online tracking using your CNS number, accessible anytime, anywhere.',
      icon: IconRadar,
      features: ['Real-Time Shipment Status', 'Secure CNS Number Tracking', 'Accessible Anytime, Anywhere'],
    },
  ];

  return (
    <main>
      {/* Header — navy hero with route-line motif, matching the rest of the site */}
      <section className="relative bg-slate-950 overflow-hidden py-20">
        <svg
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none hidden lg:block"
          viewBox="0 0 1440 400"
          preserveAspectRatio="none"
        >
          <path
            d="M-40 300 C 260 220, 480 380, 760 260 S 1240 80, 1500 140"
            stroke="#fbbf24"
            strokeWidth="2"
            fill="none"
            strokeDasharray="1 16"
            strokeLinecap="round"
          />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AnimatedSection direction="none">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-4">
              What We Offer
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Logistics &amp; Transportation Services
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              Smart N Logistics Service is based in Pune and provides freight,
              specialized cargo, and pan-India transportation solutions.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14">
            {services.map((service, i) => {
              const Icon = service.icon;
              const isTrack = service.title === 'Track Shipment';
              return (
                <AnimatedSection key={service.id} delay={(i % 4) * 90}>
                  <div className="relative bg-white rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 pt-10 pb-8 px-6 flex flex-col h-full">
                    {/* Floating icon badge */}
                    <div className="absolute -top-7 left-6 w-14 h-14 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-lg">
                      <Icon className="w-7 h-7" />
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mb-3 mt-4 leading-snug">
                      {service.title}
                    </h3>

                    <p className="text-slate-600 text-sm leading-relaxed mb-5">
                      {service.description}
                    </p>

                    <ul className="space-y-2 mb-6">
                      {service.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-slate-700 text-sm">
                          <span className="flex-shrink-0 w-4 h-4 mt-0.5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                            <IconCheck className="w-2.5 h-2.5" />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={isTrack ? '/track' : '/contact'}
                      className="mt-auto block w-full text-center bg-slate-900 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-amber-500 hover:text-slate-950 transition-colors duration-200"
                    >
                      {isTrack ? 'Track Now' : 'Get a Quote'}
                    </Link>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}