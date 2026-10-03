import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Consignment from '../../../../models/Consignment';
import User from '../../../../models/User';
import { getUserFromRequest, isHead } from '../../../../lib/auth';

type Employee = {
  _id: unknown;
  name: string;
  email: string;
  active: boolean;
};

type ActivityEvent = {
  employeeId: string;
  employeeName: string;
  cnsNumber: string;
  action: string;
  timestamp: Date;
};

type ConsignmentActivityData = {
  cnsNumber: string;
  createdBy?: unknown;
  createdAt?: Date | string;
  currentStatus?: string;
  trackingUpdates?: Array<{
    _id?: unknown;
    updatedBy?: unknown;
    status?: string;
    timestamp?: Date | string;
  }>;
  activityLog?: Array<{
    actorId?: unknown;
    action?: string;
    timestamp?: Date | string;
    referenceId?: string;
  }>;
  podImages?: string[];
  podImage?: string;
  podUploadedBy?: unknown;
  podUploadedAt?: Date | string | null;
};

const actionLabels: Record<string, string> = {
  booking_created: 'Consignment booked',
  tracking_updated: 'Tracking update',
  consignment_edited: 'Consignment edited',
  lorry_updated: 'Lorry number updated',
  sender_email_updated: 'Sender email updated',
  pod_updated: 'POD updated',
};

export async function GET(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Admin access only' }, { status: 403 });
    }

    const start = new Date(req.nextUrl.searchParams.get('start') || '');
    const end = new Date(req.nextUrl.searchParams.get('end') || '');
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
      return NextResponse.json({ success: false, error: 'Provide a valid activity date range' }, { status: 400 });
    }

    await connectDB();
    const [users, consignments] = await Promise.all([
      User.find({ role: 'employee' }).select('name email active').lean(),
      Consignment.find()
        .select('cnsNumber createdBy createdAt currentStatus trackingUpdates activityLog podImages podImage podUploadedBy podUploadedAt')
        .lean(),
    ]);

    const employeeById = new Map<string, Employee>(
      users.map((employee) => [String(employee._id), employee as Employee])
    );
    const events: ActivityEvent[] = [];
    const pendingPods = new Map<string, Array<{ cnsNumber: string; deliveredAt?: string }>>();
    const addEvent = (actor: unknown, timestamp: Date | string | null | undefined, action: string, cnsNumber: string) => {
      if (!actor || !timestamp) return;
      const date = new Date(timestamp);
      if (Number.isNaN(date.getTime())) return;
      const employeeId = String(actor);
      const employee = employeeById.get(employeeId);
      if (!employee || date < start || date >= end) return;
      events.push({
        employeeId,
        employeeName: employee.name,
        cnsNumber,
        action,
        timestamp: date,
      });
    };

    for (const item of consignments as ConsignmentActivityData[]) {
      addEvent(item.createdBy, item.createdAt, 'booking_created', item.cnsNumber);

      const activityLog = item.activityLog || [];
      for (const activity of activityLog) {
        if (activity.action) addEvent(activity.actorId, activity.timestamp, activity.action, item.cnsNumber);
      }

      const loggedTrackingIds = new Set(
        activityLog
          .filter((activity) => activity.action === 'tracking_updated' && activity.referenceId)
          .map((activity) => activity.referenceId)
      );
      for (const update of item.trackingUpdates || []) {
        if (update.status !== 'Booked' && !loggedTrackingIds.has(String(update._id))) {
          addEvent(update.updatedBy, update.timestamp, 'tracking_updated', item.cnsNumber);
        }
      }

      const hasPod = (item.podImages?.length || 0) > 0 || !!item.podImage;
      if (hasPod && item.podUploadedAt) {
        const latestPodLog = activityLog.some(
          (activity) => activity.action === 'pod_updated' &&
            String(activity.actorId) === String(item.podUploadedBy) &&
            new Date(activity.timestamp || 0).getTime() === new Date(item.podUploadedAt || 0).getTime()
        );
        if (!latestPodLog) {
          addEvent(item.podUploadedBy, item.podUploadedAt, 'pod_updated', item.cnsNumber);
        }
      }

      if (item.currentStatus === 'Delivered' && !hasPod && item.createdBy) {
        const employeeId = String(item.createdBy);
        if (employeeById.has(employeeId)) {
          const outstanding = pendingPods.get(employeeId) || [];
          outstanding.push({ cnsNumber: item.cnsNumber });
          pendingPods.set(employeeId, outstanding);
        }
      }
    }

    const employeeSummaries = users.map((employee) => {
      const employeeId = String(employee._id);
      const employeeEvents = events
        .filter((event) => event.employeeId === employeeId)
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      let activeMinutes = 0;
      for (let index = 1; index < employeeEvents.length; index++) {
        const gap = employeeEvents[index].timestamp.getTime() - employeeEvents[index - 1].timestamp.getTime();
        if (gap > 0) activeMinutes += Math.min(gap, 15 * 60_000) / 60_000;
      }

      return {
        id: employeeId,
        name: employee.name,
        email: employee.email,
        active: employee.active,
        bookings: employeeEvents.filter((event) => event.action === 'booking_created').length,
        trackingUpdates: employeeEvents.filter((event) => event.action === 'tracking_updated').length,
        edits: employeeEvents.filter((event) =>
          event.action === 'consignment_edited' ||
          event.action === 'lorry_updated' ||
          event.action === 'sender_email_updated'
        ).length,
        podUploads: employeeEvents.filter((event) => event.action === 'pod_updated').length,
        estimatedActiveMinutes: Math.round(activeMinutes),
        pendingPods: pendingPods.get(employeeId) || [],
      };
    });

    const activity = events
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 100)
      .map((event) => ({
        ...event,
        action: actionLabels[event.action] || event.action,
        timestamp: event.timestamp.toISOString(),
      }));

    return NextResponse.json({ success: true, employees: employeeSummaries, activity });
  } catch (error) {
    console.error('GET employee activity error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load employee activity' }, { status: 500 });
  }
}
