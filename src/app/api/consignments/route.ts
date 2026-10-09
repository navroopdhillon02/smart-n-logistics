import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Consignment from '@/models/Consignment';
import User from '@/models/User';
import { getUserFromRequest } from '@/lib/auth';
import { notifyConsignmentUpdate } from '@/lib/notifications/notify-consignment';

// GET all consignments — populated with who booked each one.
//
// NOTE: This deliberately does NOT use Mongoose's .populate('createdBy').
// populate() requires the referenced model ('User') to already be
// registered in this exact bundle's module graph before the query runs.
// Under some Next.js/Turbopack build configs (e.g. "sideEffects": false in
// package.json), a side-effect-only `import User from '@/models/User'`
// can get silently stripped even though the binding is technically
// imported, which throws MissingSchemaError at runtime. Doing the lookup
// manually below sidesteps that class of bug entirely — it never calls
// into Mongoose's ref-resolution machinery, so there's nothing to strip.
//
// IMPORTANT: Some legacy consignments (created before the role/auth system
// existed) have createdBy/updatedBy saved as a plain string like
// "Admin User" instead of a real ObjectId. We must not pass those into
// User.find({ _id: { $in: ... } }) — Mongoose throws a CastError the
// moment it hits a non-ObjectId value, which crashes the WHOLE request
// (not just the one bad record). mongoose.isValidObjectId(...) filters
// those out before the query, and the enrich step below falls back to
// displaying the raw legacy string instead of a looked-up user object.
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const requestedPage = Number.parseInt(req.nextUrl.searchParams.get('page') || '1', 10);
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const pageSize = 25;
    const search = req.nextUrl.searchParams.get('search')?.trim();
    const status = req.nextUrl.searchParams.get('status') || '';
    const date = req.nextUrl.searchParams.get('date') || '';
    const pod = req.nextUrl.searchParams.get('pod') || '';
    const statuses = ['Booked', 'In Transit', 'Out for Delivery', 'Delivered', 'Delayed'];
    if (status && !statuses.includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid consignment status' }, { status: 400 });
    }
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)))) {
      return NextResponse.json({ success: false, error: 'Invalid consignment date' }, { status: 400 });
    }
    if (pod && pod !== 'uploaded' && pod !== 'missing') {
      return NextResponse.json({ success: false, error: 'Invalid POD filter' }, { status: 400 });
    }

    const conditions: Record<string, unknown>[] = [];
    if (status) conditions.push({ currentStatus: status });
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const expression = new RegExp(escapedSearch, 'i');
      conditions.push({ $or: [
        { cnsNumber: expression },
        { consignorName: expression },
        { consigneeName: expression },
      ] });
    }
    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      conditions.push({ date: { $gte: start, $lt: end } });
    }
    if (pod === 'uploaded') {
      conditions.push({
        $or: [
          { podImages: { $exists: true, $ne: [] } },
          { podImage: { $exists: true, $nin: ['', null] } },
          { podRemarks: { $exists: true, $nin: ['', null] } },
        ],
      });
    } else if (pod === 'missing') {
      conditions.push({
        $and: [
          { $or: [{ podImages: { $exists: false } }, { podImages: { $size: 0 } }] },
          { $or: [{ podImage: { $exists: false } }, { podImage: '' }, { podImage: null }] },
          { $or: [{ podRemarks: { $exists: false } }, { podRemarks: '' }, { podRemarks: null }] },
        ],
      });
    }
    const filter = conditions.length ? { $and: conditions } : {};
    const consignments = await Consignment.find(filter)
      .select('-podImages -podImage -notificationLog -activityLog')
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize + 1)
      .lean();
    const hasNextPage = consignments.length > pageSize;
    const pageConsignments = consignments.slice(0, pageSize);

    // Collect the distinct valid user ids referenced on this page
    // (both createdBy and each tracking update's updatedBy).
    // Anything that isn't a real ObjectId (legacy string values) is
    // skipped here and handled in the fallback below instead.
    const userIds = new Set<string>();
    for (const c of pageConsignments as any[]) {
      if (c.createdBy && mongoose.isValidObjectId(c.createdBy)) {
        userIds.add(String(c.createdBy));
      }
      for (const u of c.trackingUpdates || []) {
        if (u.updatedBy && mongoose.isValidObjectId(u.updatedBy)) {
          userIds.add(String(u.updatedBy));
        }
      }
    }

    // One batch query for all the names we need, instead of populate()
    const users = await User.find({ _id: { $in: Array.from(userIds) } })
      .select('name email')
      .lean();

    const userMap = new Map(users.map((u: any) => [String(u._id), { name: u.name, email: u.email }]));

    // Resolve a createdBy/updatedBy value to a display-safe user object:
    // - valid ObjectId with a match in userMap -> the real { name, email }
    // - valid ObjectId with no match (deleted user, etc.) -> null
    // - legacy plain string (e.g. "Admin User") -> { name: <that string> }
    // - missing/falsy -> null
    const resolveUser = (who: any) => {
      if (!who) return null;
      if (mongoose.isValidObjectId(who)) {
        return userMap.get(String(who)) || null;
      }
      return { name: String(who) };
    };

    // Attach resolved user objects manually, same shape populate() would give
    const enriched = (pageConsignments as any[]).map((c) => ({
      ...c,
      createdBy: resolveUser(c.createdBy),
      trackingUpdates: (c.trackingUpdates || []).map((u: any) => ({
        ...u,
        updatedBy: resolveUser(u.updatedBy),
      })),
    }));

    return NextResponse.json({
      success: true,
      consignments: enriched,
      pagination: { page, pageSize, hasNextPage },
    });
  } catch (error) {
    console.error('GET consignments error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// POST create a new consignment — both head and employee can book
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Request body is not valid JSON' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Request body must be a JSON object' },
        { status: 400 }
      );
    }

    if (!body.cnsNumber?.trim()) {
      return NextResponse.json(
        { success: false, error: 'CNS number is required' },
        { status: 400 }
      );
    }

    const fromLocation = typeof body.fromLocation === 'string' ? body.fromLocation.trim() : '';
    const toLocation = typeof body.toLocation === 'string' ? body.toLocation.trim() : '';
    if (!fromLocation || !toLocation) {
      return NextResponse.json(
        { success: false, error: 'Source (From) and destination (To) locations are required' },
        { status: 400 }
      );
    }

    const existing = await Consignment.findOne({
      cnsNumber: body.cnsNumber.trim(),
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'CNS number already exists' },
        { status: 409 }
      );
    }

    const bookingDate = body.date ? new Date(body.date) : new Date();

    const consignment = await Consignment.create({
      ...body,
      date: bookingDate,
      cnsNumber: body.cnsNumber.trim(),
      fromLocation: fromLocation.toUpperCase(),
      toLocation: toLocation.toUpperCase(),
      createdBy: authUser.userId,
      activityLog: [],
      trackingUpdates: [
        {
          location: body.fromAddress || 'Origin',
          status: 'Booked',
          remarks: 'Consignment booked successfully',
          fromLocation: fromLocation.toUpperCase(),
          toLocation: toLocation.toUpperCase(),
          updatedBy: authUser.userId,
          timestamp: bookingDate,
        },
      ],
    });

    // Send booking confirmation email immediately after saving.
    // Email failure will not undo the successful booking.
    let notification = null;

    const bookingEmail = (body.consignorEmail || '').trim();

    if (bookingEmail) {
      notification = await notifyConsignmentUpdate({
        cnsNumber: consignment.cnsNumber,
        status: 'Booked',
        location: body.fromAddress || 'Origin',
        remarks: 'Your consignment has been booked successfully.',
        email: bookingEmail,
        customerName: body.customerName || body.consigneeName,
        fromLocation: body.fromLocation,
        toLocation: body.toLocation,
        consignorName: body.consignorName,
        consignorPhone: body.consignorPhone,
        consignorEmail: bookingEmail,
        consignorGSTNo: body.consignorGSTNo,
        fromAddress: body.fromAddress,
        fromState: body.fromState,
        consigneeName: body.consigneeName,
        consigneePhone: body.consigneePhone,
        consigneeGSTNo: body.consigneeGSTNo,
        toAddress: body.toAddress,
        toState: body.toState,
        packages: body.packages,
        packing: body.packing,
        actualWeight: body.actualWeight,
        chargedWeight: body.chargedWeight,
        declaredValue: body.declaredValue,
        description: body.description,
        lorryNo: body.lorryNo,
        eWayBillNo: body.eWayBillNo,
        invoiceNo: body.invoiceNo,
        freight: body.freight,
        grandTotal: body.grandTotal,
        basisOfBooking: body.basisOfBooking,
        bookedDate: consignment.createdAt,
      });
    }

    return NextResponse.json(
      {
        success: true,
        consignment,
        notification,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST consignment error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    );
  }
}