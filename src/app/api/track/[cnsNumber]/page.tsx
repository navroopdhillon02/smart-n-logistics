// 📁 FILE LOCATION: src/app/track/[cnsNumber]/page.tsx
// ⚠️ NOT under src/app/api/ — this is a page, sits directly under src/app/.
// This is the URL your SMS/email link opens: https://yoursite.com/track/{cnsNumber}
//
// Rewritten to match your ACTUAL schema (from your route.ts):
//   cnsNumber, currentStatus, trackingUpdates[], lorryNo, podImages, podRemarks
// instead of the trackingNumber/statusHistory shape I guessed earlier.

import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Consignment from '@/models/Consignment';
import User from '@/models/User';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

// currentStatus is a freeform string your admin panel sets (e.g. "Delivered",
// "In Transit", "Pending") rather than a fixed enum, so badge color is chosen
// by keyword match instead of an exact map. Add more keywords here if you use
// other status words in the admin panel.
function statusBadgeClasses(status: string) {
  const s = (status || '').toLowerCase();
  if (s.includes('deliver')) return 'bg-green-100 text-green-700';
  if (s.includes('cancel') || s.includes('hold')) return 'bg-red-100 text-red-700';
  if (s.includes('transit') || s.includes('dispatch') || s.includes('out for'))
    return 'bg-blue-100 text-blue-700';
  if (s.includes('pending') || s.includes('pickup') || s.includes('booked'))
    return 'bg-amber-100 text-amber-700';
  return 'bg-gray-100 text-gray-700';
}

function formatDateTime(d?: Date | string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ cnsNumber: string }>;
}) {
  const { cnsNumber } = await params;

  await connectDB();

  const consignment: any = await Consignment.findOne({
    cnsNumber: decodeURIComponent(cnsNumber).trim(),
  }).lean();

  if (!consignment) notFound();

  // Resolve updatedBy (a User _id) to a display name, same approach as your
  // GET route, so the timeline can show "Updated by Rajesh" instead of an id.
  const userIds = new Set<string>();
  for (const u of consignment.trackingUpdates || []) {
    if (u.updatedBy && mongoose.isValidObjectId(u.updatedBy)) {
      userIds.add(String(u.updatedBy));
    }
  }
  const users = userIds.size
    ? await User.find({ _id: { $in: Array.from(userIds) } }).select('name').lean()
    : [];
  const userMap = new Map(users.map((u: any) => [String(u._id), u.name as string]));

  function resolveUserName(who: any): string | null {
    if (!who) return null;
    if (mongoose.isValidObjectId(who)) return userMap.get(String(who)) || null;
    return String(who);
  }

  const timeline = [...(consignment.trackingUpdates || [])].reverse();
  const isDelivered = (consignment.currentStatus || '').toLowerCase().includes('deliver');
  const podImages: string[] = Array.isArray(consignment.podImages)
    ? consignment.podImages
    : consignment.podImage
    ? [consignment.podImage]
    : [];

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 text-white rounded-t-lg px-6 py-5">
          <h1 className="text-xl font-semibold">Smart N Logistics</h1>
          <p className="text-sm text-gray-400 mt-1">Consignment Tracking</p>
        </div>

        <div className="bg-white rounded-b-lg shadow-sm px-6 py-6">
          {/* CNS number + status */}
          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">CNS Number</p>
              <p className="text-lg font-mono font-semibold text-gray-900">
                {consignment.cnsNumber}
              </p>
            </div>
            <span
              className={`px-4 py-1.5 rounded-full text-sm font-semibold ${statusBadgeClasses(
                consignment.currentStatus
              )}`}
            >
              {consignment.currentStatus || 'Pending'}
            </span>
          </div>

          {/* Basic details — only shown if present, since your schema may vary */}
          <div className="grid sm:grid-cols-2 gap-4 mb-8 text-sm">
            {consignment.lorryNo && <Detail label="Lorry Number" value={consignment.lorryNo} />}
            {consignment.customerName && (
              <Detail label="Recipient" value={consignment.customerName} />
            )}
            {consignment.serviceType && (
              <Detail label="Service" value={consignment.serviceType} />
            )}
            {consignment.deliveryAddress && (
              <div className="sm:col-span-2">
                <Detail label="Delivery Address" value={consignment.deliveryAddress} />
              </div>
            )}
          </div>

          {/* Proof of Delivery — only shown once delivered and images exist */}
          {isDelivered && podImages.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Proof of Delivery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {podImages.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={src}
                    alt={`Proof of delivery ${i + 1}`}
                    className="rounded-md border border-gray-200 w-full h-28 object-cover"
                  />
                ))}
              </div>
              {consignment.podRemarks && (
                <p className="text-xs text-gray-600 mt-2">{consignment.podRemarks}</p>
              )}
            </div>
          )}

          {/* Timeline built from trackingUpdates */}
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Shipment History</h2>
          <ol className="relative border-l-2 border-gray-200 ml-2">
            {timeline.map((u: any, i: number) => {
              const name = resolveUserName(u.updatedBy);
              return (
                <li key={i} className="ml-6 pb-6 last:pb-0">
                  <span
                    className={`absolute -left-[7px] w-3 h-3 rounded-full ${
                      i === 0 ? 'bg-blue-600 ring-4 ring-blue-100' : 'bg-gray-300'
                    }`}
                  />
                  <p className="text-sm font-medium text-gray-900">{u.status}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatDateTime(u.timestamp)}
                    {u.location ? ` · ${u.location}` : ''}
                  </p>
                  {u.remarks && <p className="text-xs text-gray-600 mt-1">{u.remarks}</p>}
                  {name && <p className="text-[11px] text-gray-400 mt-1">Updated by {name}</p>}
                </li>
              );
            })}
            {timeline.length === 0 && (
              <li className="ml-6 text-sm text-gray-500">No updates recorded yet.</li>
            )}
          </ol>

          {/* Footer */}
          <div className="mt-8 pt-5 border-t border-gray-100 text-xs text-gray-500 leading-relaxed">
            Questions about this shipment? Call +91 7620541167 / +91 9813284560 or email
            info@smartnlogisticsservice.com
          </div>
        </div>
      </div>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500 mb-0.5">{label}</p>
      <p className="text-gray-900">{value}</p>
    </div>
  );
}