// 📁 FILE LOCATION: src/app/api/consignments/[cnsNumber]/route.ts
// COMPLETE FILE — replace your entire file with this, don't merge piece by piece.
//
// NOTE: This route already sends an email on EVERY status update (Booked,
// In Transit, Out for Delivery, Delivered) — there is no status check that
// skips any status. The timeline dates now come from
// buildNotifyArgsFromConsignment (notify-consignment.ts), which reads
// bookedDate + trackingUpdates so earlier steps keep their dates.

import { NextRequest, NextResponse, after } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Consignment from '@/models/Consignment';
import User from '@/models/User';
import { getUserFromRequest } from '@/lib/auth';
import {
  notifyConsignmentUpdate,
  buildNotifyArgsFromConsignment,
} from '@/lib/notifications/notify-consignment';

// GET single consignment (PUBLIC — for customer tracking, no auth required)
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ cnsNumber: string }> }
) {
  try {
    await connectDB();
    const { cnsNumber } = await params;

    const consignment: any = await Consignment.findOne({
      cnsNumber: cnsNumber.trim(),
    }).lean();

    if (!consignment) {
      return NextResponse.json(
        { success: false, error: 'CNS number not found' },
        { status: 404 }
      );
    }

    const userIds = new Set<string>();
    for (const u of consignment.trackingUpdates || []) {
      if (u.updatedBy && mongoose.isValidObjectId(u.updatedBy)) {
        userIds.add(String(u.updatedBy));
      }
    }

    const users = await User.find({ _id: { $in: Array.from(userIds) } })
      .select('name')
      .lean();
    const userMap = new Map(users.map((u: any) => [String(u._id), { name: u.name }]));

    const resolveUser = (who: any) => {
      if (!who) return null;
      if (mongoose.isValidObjectId(who)) {
        return userMap.get(String(who)) || null;
      }
      return { name: String(who) };
    };

    consignment.trackingUpdates = (consignment.trackingUpdates || []).map((u: any) => ({
      ...u,
      updatedBy: resolveUser(u.updatedBy),
    }));

    return NextResponse.json({ success: true, consignment });
  } catch (error) {
    console.error('GET single consignment error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// PUT — add tracking update, edit lorry number, edit consignee email, add/edit POD, or full edit (auth required)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ cnsNumber: string }> }
) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { cnsNumber } = await params;

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Request body is not valid JSON' },
        { status: 400 }
      );
    }

    // ── Lorry-number-only edit — no tracking push, no notification ──────
    if (body.onlyLorryUpdate) {
      if (!body.lorryNo?.trim()) {
        return NextResponse.json(
          { success: false, error: 'Lorry number is required' },
          { status: 400 }
        );
      }

      const consignment = await Consignment.findOneAndUpdate(
        { cnsNumber: cnsNumber.trim() },
        {
          $set: { lorryNo: body.lorryNo.trim() },
          $push: { activityLog: { actorId: authUser.userId, action: 'lorry_updated', timestamp: new Date() } },
        },
        { new: true }
      );

      if (!consignment) {
        return NextResponse.json(
          { success: false, error: 'CNS number not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, consignment });
    }

    // ── Consignor email-only edit — no tracking push, no notification ──
    if (body.onlyEmailUpdate) {
      const email = (body.consignorEmail || '').trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { success: false, error: 'Enter a valid email address' },
          { status: 400 }
        );
      }

      const consignment = await Consignment.findOneAndUpdate(
        { cnsNumber: cnsNumber.trim() },
        {
          $set: { consignorEmail: email },
          $unset: { consigneeEmail: '' },
          $push: { activityLog: { actorId: authUser.userId, action: 'sender_email_updated', timestamp: new Date() } },
        },
        { new: true }
      );

      if (!consignment) {
        return NextResponse.json(
          { success: false, error: 'CNS number not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, consignment });
    }

    // ── POD (Proof of Delivery) update — no tracking push, no notification ──
    if (body.onlyPodUpdate) {
      const existing = (await Consignment.findOne({ cnsNumber: cnsNumber.trim() })) as any;
      if (!existing) {
        return NextResponse.json(
          { success: false, error: 'CNS number not found' },
          { status: 404 }
        );
      }

      if (existing.currentStatus !== 'Delivered') {
        return NextResponse.json(
          { success: false, error: 'POD can only be added once the consignment is marked Delivered' },
          { status: 400 }
        );
      }

      const podImages: string[] = Array.isArray(body.podImages) ? body.podImages : [];
      const podTimestamp = new Date();

      const consignment = await Consignment.findOneAndUpdate(
        { cnsNumber: cnsNumber.trim() },
        {
          $set: {
            podImages,
            podImage: podImages[0] || '',
            podRemarks: body.podRemarks || '',
            podUploadedAt: podTimestamp,
            podUploadedBy: authUser.userId,
          },
          $push: { activityLog: { actorId: authUser.userId, action: 'pod_updated', timestamp: podTimestamp } },
        },
        { new: true }
      );

      return NextResponse.json({ success: true, consignment });
    }

    // ── Full consignment edit — no tracking push, no notification ──────
    if (body.onlyFullEdit) {
      const EDITABLE_FIELDS = [
        'cnsNumber', 'fromLocation', 'toLocation', 'consignorName', 'fromAddress', 'fromState', 'consignorPhone',
        'consignorGSTNo', 'consigneeName', 'toAddress', 'toState', 'consigneePhone',
        'consignorEmail', 'consigneeGSTNo', 'packages', 'packing', 'actualWeight',
        'chargedWeight', 'declaredValue', 'description', 'lorryNo', 'eWayBillNo',
        'invoiceNo', 'freight', 'grandTotal', 'basisOfBooking',
      ];

      const updates: Record<string, any> = {};
      for (const key of EDITABLE_FIELDS) {
        if (body[key] !== undefined) {
          const value = typeof body[key] === 'string' ? body[key].trim() : body[key];
          updates[key] = key === 'fromLocation' || key === 'toLocation'
            ? String(value).toUpperCase()
            : value;
        }
      }
      if (body.date) updates.date = new Date(body.date);

      if (!updates.fromLocation || !updates.toLocation) {
        return NextResponse.json(
          { success: false, error: 'Source (From) and destination (To) locations are required' },
          { status: 400 }
        );
      }

      if (!updates.consignorName || !updates.consigneeName || !updates.cnsNumber) {
        return NextResponse.json(
          { success: false, error: 'CNS number, consignor name and consignee name are required' },
          { status: 400 }
        );
      }

      if (body.consignorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.consignorEmail)) {
        return NextResponse.json(
          { success: false, error: 'Enter a valid email address' },
          { status: 400 }
        );
      }

      // If the CNS number itself was changed, make sure it isn't taken
      if (updates.cnsNumber !== cnsNumber.trim()) {
        const clash = await Consignment.findOne({ cnsNumber: updates.cnsNumber });
        if (clash) {
          return NextResponse.json(
            { success: false, error: 'CNS number already exists' },
            { status: 409 }
          );
        }
      }

      const consignment = await Consignment.findOneAndUpdate(
        { cnsNumber: cnsNumber.trim() },
        {
          $set: updates,
          $unset: { consigneeEmail: '' },
          $push: { activityLog: { actorId: authUser.userId, action: 'consignment_edited', timestamp: new Date() } },
        },
        { new: true, runValidators: true }
      );

      if (!consignment) {
        return NextResponse.json(
          { success: false, error: 'CNS number not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, consignment });
    }

    // ── Normal tracking update — the ONLY branch that pushes to
    //    trackingUpdates and sends the customer a notification ──────────
    const { location, status, remarks, timestamp, fromLocation, toLocation } = body;

    if (!location || !status) {
      return NextResponse.json(
        { success: false, error: 'location and status are required for a tracking update' },
        { status: 400 }
      );
    }

    const updateTimestamp = timestamp === undefined ? new Date() : new Date(timestamp);
    if (Number.isNaN(updateTimestamp.getTime())) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid update date and time' },
        { status: 400 }
      );
    }

    const existingConsignment = await Consignment.findOne({ cnsNumber: cnsNumber.trim() })
      .select('fromLocation toLocation trackingUpdates.fromLocation trackingUpdates.toLocation');
    if (!existingConsignment) {
      return NextResponse.json(
        { success: false, error: 'CNS number not found' },
        { status: 404 }
      );
    }

    const routeSnapshot = [...(existingConsignment.trackingUpdates || [])]
      .reverse()
      .find((update) => update.fromLocation || update.toLocation);
    const resolvedFromLocation = (
      (typeof fromLocation === 'string' && fromLocation.trim() ? fromLocation : '') ||
      existingConsignment.fromLocation ||
      routeSnapshot?.fromLocation ||
      ''
    ).trim().toUpperCase();
    const resolvedToLocation = (
      (typeof toLocation === 'string' && toLocation.trim() ? toLocation : '') ||
      existingConsignment.toLocation ||
      routeSnapshot?.toLocation ||
      ''
    ).trim().toUpperCase();

    if (!resolvedFromLocation || !resolvedToLocation) {
      return NextResponse.json(
        { success: false, error: 'Save the Source and Destination in Edit Consignment before sending a tracking update.' },
        { status: 400 }
      );
    }
    const statusFields: Record<string, string> = { currentStatus: status };
    if (resolvedFromLocation) statusFields.fromLocation = resolvedFromLocation;
    if (resolvedToLocation) statusFields.toLocation = resolvedToLocation;

    const trackingUpdateId = new mongoose.Types.ObjectId();
    const activityTimestamp = new Date();
    const consignment = await Consignment.findOneAndUpdate(
      { cnsNumber: cnsNumber.trim() },
      {
        $set: statusFields,
        $push: {
          trackingUpdates: {
            _id: trackingUpdateId,
            location,
            status,
            remarks,
            fromLocation: resolvedFromLocation,
            toLocation: resolvedToLocation,
            updatedBy: authUser.userId,
            timestamp: updateTimestamp,
          },
          activityLog: {
            actorId: authUser.userId,
            action: 'tracking_updated',
            timestamp: activityTimestamp,
            referenceId: String(trackingUpdateId),
          },
        },
      },
      { new: true }
    );

    if (!consignment) {
      return NextResponse.json(
        { success: false, error: 'CNS number not found' },
        { status: 404 }
      );
    }

    // ── Customer notification, sent AFTER the response ─────────────────
    // after() keeps the serverless function alive until the email finishes,
    // while still not delaying the admin's response. A plain un-awaited
    // promise can be frozen/killed by Vercel the moment the response is
    // sent, which silently drops the email.
    //
    // buildNotifyArgsFromConsignment includes the full tracking history and
    // booking date, so every email (Booked → In Transit → Out for Delivery
    // → Delivered) shows the complete timeline with real dates.
    const c = consignment as any;
    const notifyArgs = {
      ...buildNotifyArgsFromConsignment(c, { status, location, remarks }),
      fromLocation: resolvedFromLocation || c.fromLocation || '',
      toLocation: resolvedToLocation || c.toLocation || '',
    };

    after(async () => {
      try {
        const notification = await notifyConsignmentUpdate(notifyArgs);

        if (notification.email.attempted) {
          await Consignment.findOneAndUpdate(
            { cnsNumber: cnsNumber.trim() },
            {
              $push: {
                notificationLog: {
                  $each: [
                    {
                      channel: 'email',
                      status,
                      to: c.consignorEmail || c.consigneeEmail,
                      success: notification.email.success,
                      error: notification.email.error,
                      sentAt: new Date(),
                    },
                  ],
                },
              },
            }
          );
        }
      } catch (err) {
        console.error(`[notify] Background notification crashed for ${c.cnsNumber}:`, err);
      }
    });

    return NextResponse.json({ success: true, consignment });
  } catch (error) {
    console.error('PUT consignment error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// DELETE — remove a consignment (auth required)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ cnsNumber: string }> }
) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    if (authUser.role !== 'head') {
      return NextResponse.json({ success: false, error: 'Only admin can delete consignments' }, { status: 403 });
    }

    const { cnsNumber } = await params;
    const deleted = await Consignment.findOneAndDelete({ cnsNumber: cnsNumber.trim() });

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'CNS number not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE consignment error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
//error check