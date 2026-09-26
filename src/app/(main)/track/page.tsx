'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

/* ────────────────────────────────────────────────
   Icons (inline SVG — no emoji, no external deps)
──────────────────────────────────────────────── */

type IconProps = { className?: string };

const IconCart = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const IconTruck = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="1" y="6" width="14" height="11" rx="1" />
    <path d="M15 9h4l4 4v4h-8z" />
    <circle cx="6" cy="18.5" r="1.8" />
    <circle cx="17.5" cy="18.5" r="1.8" />
  </svg>
);

const IconPackageCheck = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 10V7a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 7v10a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l1.5-.86" />
    <path d="M3.29 7 12 12l8.71-5" />
    <path d="M12 22V12" />
    <path d="m16 19 2 2 4-4" />
  </svg>
);

const IconHome = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 9.5 12 3l9 6.5" />
    <path d="M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10" />
  </svg>
);

const IconAlertTriangle = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

const IconSearch = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const IconMapPin = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const IconPhone = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
  </svg>
);

/* ────────────────────────────────────────────────
   Status config
──────────────────────────────────────────────── */

const STATUS_COLORS: Record<string, string> = {
  'Booked': 'bg-blue-100 text-blue-800',
  'In Transit': 'bg-yellow-100 text-yellow-800',
  'Out for Delivery': 'bg-orange-100 text-orange-800',
  'Delivered': 'bg-green-100 text-green-800',
  'Delayed': 'bg-red-100 text-red-800',
};

const STATUS_ICON_COMPONENTS: Record<string, React.FC<IconProps>> = {
  'Booked': IconCart,
  'In Transit': IconTruck,
  'Out for Delivery': IconPackageCheck,
  'Delivered': IconHome,
  'Delayed': IconAlertTriangle,
};

// Fixed sequence used for the horizontal step tracker
const TRACKER_STEPS: { key: string; label: string; icon: React.FC<IconProps> }[] = [
  { key: 'Booked', label: 'Booked', icon: IconCart },
  { key: 'In Transit', label: 'In Transit', icon: IconTruck },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: IconPackageCheck },
  { key: 'Delivered', label: 'Delivered', icon: IconHome },
];

function formatDate(ts: string | Date) {
  return new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function TrackPageInner() {
  const searchParams = useSearchParams();

  const [cnsInput, setCnsInput] = useState('');
  const [consignment, setConsignment] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const runTrack = async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setError('');
    setConsignment(null);
    setSearched(true);

    try {
      const res = await fetch(`/api/consignments/${value.trim()}`);
      const data = await res.json();
      if (data.success) {
        setConsignment(data.consignment);
      } else {
        setError('CNS number not found. Please check and try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-run the search if a CNS number arrived via ?cns=... from the homepage form
  useEffect(() => {
    const cnsFromQuery = searchParams.get('cns');
    if (cnsFromQuery) {
      setCnsInput(cnsFromQuery);
      runTrack(cnsFromQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    runTrack(cnsInput);
  };

  // Figure out where we are in the fixed step sequence
  const isDelayed = consignment?.currentStatus === 'Delayed';
  const currentStepIndex = consignment
    ? TRACKER_STEPS.findIndex((s) => s.key === consignment.currentStatus)
    : -1;

  // Find the most recent update timestamp matching each tracker step (for the date under each step)
  const stepTimestamp = (statusKey: string) => {
    if (!consignment?.trackingUpdates) return null;
    const match = [...consignment.trackingUpdates]
      .reverse()
      .find((u: any) => u.status === statusKey);
    return match ? match.timestamp : null;
  };

  return (
    <main className="min-h-screen bg-gray-50">

      {/* ── Hero / Search ─────────────────────────── */}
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
        <div className="max-w-3xl mx-auto px-6 text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-yellow-400 mb-4">
            Real-Time Updates
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 text-white">
            Track Your Consignment
          </h1>
          <p className="text-gray-400 mb-10">
            Enter your CNS Note number to get live status and location updates.
          </p>

          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
            <input
              type="text"
              value={cnsInput}
              onChange={(e) => setCnsInput(e.target.value)}
              placeholder="Enter CNS Number  (e.g. 11389)"
              className="flex-1 px-5 py-4 rounded-xl bg-white text-gray-900 placeholder-gray-400 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <button
              type="submit"
              disabled={loading || !cnsInput.trim()}
              className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-gray-900 font-bold px-8 py-4 rounded-xl transition-colors duration-200 whitespace-nowrap"
            >
              {loading ? 'Searching...' : 'Track Now'}
            </button>
          </form>
        </div>
      </section>

      {/* ── Results / States ──────────────────────── */}
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block w-10 h-10 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Searching for your consignment...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 text-red-500 flex items-center justify-center">
              <IconSearch className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-red-700 mb-2">
              Consignment Not Found
            </h3>
            <p className="text-red-600 mb-4">{error}</p>
            <p className="text-gray-500 text-sm">
              Make sure you entered the correct CNS number from your physical bilty copy.
            </p>
          </div>
        )}

        {/* Result */}
        {!loading && consignment && (
          <div className="space-y-6">

            {/* Status Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
                    CNS Number
                  </p>
                  <h2 className="text-3xl font-black text-gray-900">
                    {consignment.cnsNumber}
                  </h2>
                </div>
                {(() => {
                  const StatusIcon = STATUS_ICON_COMPONENTS[consignment.currentStatus];
                  return (
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold self-start ${STATUS_COLORS[consignment.currentStatus] || 'bg-gray-100 text-gray-700'}`}>
                      {StatusIcon && <StatusIcon className="w-4 h-4" />}
                      {consignment.currentStatus}
                    </span>
                  );
                })()}
              </div>

              {/* Horizontal Step Tracker */}
              {isDelayed ? (
                <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                  <IconAlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
                  <p className="text-red-700 text-sm font-semibold">
                    This shipment is currently delayed. Check the tracking history below for the latest update.
                  </p>
                </div>
              ) : (
                <div className="mb-8 overflow-x-auto">
                  <div className="flex items-start min-w-[560px] sm:min-w-0">
                    {TRACKER_STEPS.map((step, index) => {
                      const StepIcon = step.icon;
                      const isComplete = currentStepIndex >= 0 && index <= currentStepIndex;
                      const isCurrent = index === currentStepIndex;
                      const ts = stepTimestamp(step.key);

                      return (
                        <div key={step.key} className="flex-1 flex flex-col items-center relative">
                          {/* Connector line */}
                          {index > 0 && (
                            <div
                              className={`absolute top-6 right-1/2 w-full h-0.5 ${
                                isComplete ? 'bg-blue-500' : 'bg-gray-200'
                              }`}
                              style={{ zIndex: 0 }}
                            />
                          )}

                          {/* Icon circle */}
                          <div
                            className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                              isComplete
                                ? 'bg-blue-500 border-blue-500 text-white'
                                : 'bg-white border-gray-200 text-gray-300'
                            } ${isCurrent ? 'ring-4 ring-blue-100' : ''}`}
                          >
                            <StepIcon className="w-5 h-5" />
                          </div>

                          {/* Label + date */}
                          <p className={`mt-3 text-xs sm:text-sm font-bold text-center ${isComplete ? 'text-gray-900' : 'text-gray-400'}`}>
                            {step.label}
                          </p>
                          <p className="text-[11px] text-gray-400 text-center mt-0.5">
                            {ts ? formatDate(ts) : '—'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">From</p>
                  <p className="font-bold text-gray-900">{consignment.consignorName}</p>
                  <p className="text-sm text-gray-500">{consignment.fromAddress}</p>
                  <p className="text-sm text-gray-500">{consignment.fromState}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">To</p>
                  <p className="font-bold text-gray-900">{consignment.consigneeName}</p>
                  <p className="text-sm text-gray-500">{consignment.toAddress}</p>
                  <p className="text-sm text-gray-500">{consignment.toState}</p>
                </div>
              </div>

              {/* Extra details */}
              <div className="mt-4 flex flex-wrap gap-3">
                {consignment.packages > 0 && (
                  <div className="bg-blue-50 rounded-lg px-4 py-2 text-center">
                    <p className="text-xs text-gray-400">Packages</p>
                    <p className="font-bold text-gray-900">{consignment.packages}</p>
                  </div>
                )}
                {consignment.actualWeight && (
                  <div className="bg-blue-50 rounded-lg px-4 py-2 text-center">
                    <p className="text-xs text-gray-400">Weight</p>
                    <p className="font-bold text-gray-900">{consignment.actualWeight} kg</p>
                  </div>
                )}
                {consignment.lorryNo && (
                  <div className="bg-blue-50 rounded-lg px-4 py-2 text-center">
                    <p className="text-xs text-gray-400">Lorry No.</p>
                    <p className="font-bold text-gray-900">{consignment.lorryNo}</p>
                  </div>
                )}
                {consignment.basisOfBooking && (
                  <div className="bg-blue-50 rounded-lg px-4 py-2 text-center">
                    <p className="text-xs text-gray-400">Booking</p>
                    <p className="font-bold text-gray-900">{consignment.basisOfBooking}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Tracking Timeline (detailed vertical history) */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="flex items-center gap-2 font-bold text-gray-900 text-xl mb-6">
                <IconMapPin className="w-5 h-5 text-blue-500" />
                Tracking History
              </h3>
              <div>
                {[...consignment.trackingUpdates].reverse().map((update: any, index: number) => {
                  const UpdateIcon = STATUS_ICON_COMPONENTS[update.status] || IconMapPin;
                  return (
                    <div key={index} className="flex gap-4 mb-5 last:mb-0">
                      {/* Dot + line */}
                      <div className="flex flex-col items-center">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ring-4 ${
                          index === 0
                            ? 'bg-green-500 text-white ring-green-100'
                            : 'bg-gray-100 text-gray-400 ring-gray-50'
                        }`}>
                          {index === 0 ? <IconCheck className="w-4 h-4" /> : <UpdateIcon className="w-4 h-4" />}
                        </div>
                        {index < consignment.trackingUpdates.length - 1 && (
                          <div className="w-0.5 bg-gray-200 flex-1 mt-1 min-h-[32px]" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-2">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                          <div>
                            <p className="font-bold text-gray-900">
                              {update.location}
                            </p>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold mt-1 ${STATUS_COLORS[update.status] || 'bg-gray-100 text-gray-700'}`}>
                              {update.status}
                            </span>
                            {update.remarks && (
                              <p className="text-sm text-gray-500 mt-1">{update.remarks}</p>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 whitespace-nowrap mt-1">
                            {new Date(update.timestamp).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Help footer */}
            <p className="flex items-center justify-center gap-4 text-center text-sm text-gray-400">
              <span>For queries, call us at</span>
              <a href="tel:+917620541167" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                <IconPhone className="w-3.5 h-3.5" /> +91 7620541167
              </a>
              <span>or</span>
              <a href="tel:+919813284560" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                <IconPhone className="w-3.5 h-3.5" /> +91 9813284560
              </a>
            </p>
          </div>
        )}

        {/* ── Empty state (before any search) ─────── */}
        {!loading && !error && !consignment && !searched && (
          <div className="space-y-8">

            {/* Status legend */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-5">Status Guide</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(STATUS_COLORS).map(([status, colors]) => {
                  const StatusIcon = STATUS_ICON_COMPONENTS[status];
                  return (
                    <div key={status} className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${colors} flex items-center gap-2`}>
                      {StatusIcon && <StatusIcon className="w-4 h-4" />}
                      <span>{status}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Need help */}
            <div className="bg-gray-900 rounded-2xl p-8 text-white text-center">
              <h3 className="font-bold text-lg mb-2">Need Help?</h3>
              <p className="text-gray-400 text-sm mb-4">
                Can&apos;t find your CNS number or need assistance? Call us directly.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href="tel:+917620541167"
                  className="inline-flex items-center justify-center gap-2 bg-yellow-500 text-gray-900 font-bold px-6 py-2.5 rounded-lg hover:bg-yellow-400 transition">
                  <IconPhone className="w-4 h-4" /> +91 7620541167
                </a>
                <a
                  href="tel:+919813284560"
                  className="inline-flex items-center justify-center gap-2 bg-yellow-500 text-gray-900 font-bold px-6 py-2.5 rounded-lg hover:bg-yellow-400 transition"
                >
                  <IconPhone className="w-4 h-4" /> +91 9813284560
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackPageInner />
    </Suspense>
  );
}