import AnimatedSection from '../../components/AnimatedSection';
import DigitReelStat from '../../components/Digitreelstat';

type IconProps = { className?: string };

const IconNetwork = ({ className = 'w-8 h-8' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="5" r="2" />
    <circle cx="5" cy="19" r="2" />
    <circle cx="19" cy="19" r="2" />
    <path d="M12 7v6M12 13 6.5 17.5M12 13l5.5 4.5" />
  </svg>
);

const IconTruckFleet = ({ className = 'w-8 h-8' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="1" y="7" width="13" height="10" rx="1" />
    <path d="M14 10h4l4 3.5V17h-8z" />
    <circle cx="6" cy="19" r="1.8" />
    <circle cx="17" cy="19" r="1.8" />
  </svg>
);

const IconSignalTech = ({ className = 'w-8 h-8' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 11a12 12 0 0 1 16 0" />
    <path d="M7.5 14.5a7 7 0 0 1 9 0" />
    <path d="M11 18a2.5 2.5 0 0 1 2 0" />
    <circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const infrastructure = [
  { icon: IconNetwork, title: 'Pan India Network', desc: 'Connecting all major industrial hubs, ports, and project sites across every Indian state.' },
  { icon: IconTruckFleet, title: 'Diverse Fleet', desc: 'From hydraulic trailers and low beds to multi-axle and heavy-duty trailers — matched to every load.' },
  { icon: IconSignalTech, title: 'Tech-Enabled', desc: 'GPS vehicle tracking, daily MIS reporting, and real-time consignment updates for full visibility.' },
];

const stats = [
  { target: 2020, suffix: '', label: 'Founded', numeric: true },
  { target: 20, suffix: '+', label: 'Yrs Leadership Experience', numeric: true },
  { value: 'Pan India', label: 'Coverage', numeric: false },
  { target: 175, suffix: '+', label: 'Industrial Clients', numeric: true },
];

export default function AboutPage() {
  return (
    <main>
      {/* Header — navy hero with route-line motif, matching the homepage */}
      <section className="relative bg-slate-950 overflow-hidden" style={{ height: '48vh' }}>
        <svg
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none hidden lg:block"
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
        >
          <path
            d="M-40 380 C 260 300, 480 460, 760 340 S 1240 160, 1500 220"
            stroke="#fbbf24"
            strokeWidth="2"
            fill="none"
            strokeDasharray="1 16"
            strokeLinecap="round"
          />
        </svg>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 30%, rgba(245,158,11,0.25), transparent 55%), radial-gradient(circle at 85% 70%, rgba(245,158,11,0.15), transparent 55%)',
          }}
        />
        <div className="relative h-full flex items-center justify-center">
          <div className="max-w-3xl px-6 text-white text-center mx-auto">
            <AnimatedSection direction="none">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-4">
                Who We Are
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold mb-5">
                About Smart N Logistics Service
              </h1>
              <p className="text-lg md:text-xl text-slate-300 leading-relaxed">
                A Pune-based logistics and transport company serving businesses across
                India with reliable freight and specialized cargo solutions since 2020.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Story & Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <AnimatedSection direction="left">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
                Who We Are
              </span>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">Our Story</h2>
              <p className="text-xl text-slate-600 mb-4 leading-relaxed">
                Established in 2020, Pune-based Smart N Logistics Service has grown into a
                logistics partner for industries across India. Built on a strong
                foundation of professionalism, safety, and customer satisfaction, we
                provide customized logistics solutions for businesses of all sizes.
              </p>
              <p className="text-xl text-slate-600 mb-4 leading-relaxed">
                Our leadership brings over 20 years of practical experience in the
                logistics and cargo transportation industry, enabling us to handle
                every shipment with precision and confidence.
              </p>
              <p className="text-xl text-slate-600 leading-relaxed">
                Today we serve leading manufacturing companies, engineering firms,
                infrastructure projects, and industrial organizations with reliable
                transportation services that ensure on-time delivery and complete
                customer satisfaction.
              </p>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={100}>
              <div className="bg-stone-50 rounded-2xl p-8 border border-stone-100">
                <h3 className="text-2xl font-bold text-slate-900 mb-3">Our Mission</h3>
                <p className="text-lg text-slate-600 mb-7 leading-relaxed">
                  To empower Indian businesses by providing a logistics infrastructure
                  that is as reliable as it is efficient, fostering growth through
                  seamless Pan-India connectivity.
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">Our Vision</h3>
                <p className="text-lg text-slate-600 mb-7 leading-relaxed">
                  To become a trusted leader in India's logistics industry by
  building a smarter, safer, and more connected transportation
  network. We aspire to drive business growth through sustainable
  practices, innovative solutions, and long-lasting partnerships.
                </p>
                <h4 className="text-2xl font-bold text-slate-900 mb-4">Core Values</h4>
                <ul className="text-lg space-y-3">
                  {[
                    'Integrity in every transaction',
                    'Safety first, always',
                    'Commitment to timelines',
                    'Transparent pricing',
                    'Customer-centric problem solving',
                    '20+ years of industry expertise',
                  ].map((value, i) => (
                    <AnimatedSection key={value} delay={i * 50}>
                      <li className="flex items-center gap-3 text-slate-700">
                        <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                          <IconCheck className="w-3 h-3" />
                        </span>
                        {value}
                      </li>
                    </AnimatedSection>
                  ))}
                </ul>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Stats Bar — digit-reel counters, matching the homepage */}
      <section className="bg-slate-950 py-14">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, i) => (
              <AnimatedSection key={stat.label} delay={i * 80}>
                <h3 className="text-3xl md:text-4xl font-extrabold text-amber-400 mb-1">
                  {stat.numeric ? (
                    <DigitReelStat target={stat.target as number} suffix={stat.suffix} />
                  ) : (
                    stat.value
                  )}
                </h3>
                <p className="text-slate-400 text-sm uppercase tracking-wide">{stat.label}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection>
            <span className="block text-center text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
              What We Run On
            </span>
            <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
              Our Infrastructure
            </h2>
          </AnimatedSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {infrastructure.map((item, i) => {
              const Icon = item.icon;
              return (
                <AnimatedSection key={item.title} delay={i * 100}>
                  <div className="bg-stone-50 rounded-2xl p-8 text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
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