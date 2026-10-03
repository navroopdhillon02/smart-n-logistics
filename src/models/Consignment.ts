// 📁 FILE LOCATION: src/models/Consignment.ts
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITrackingUpdate {
  location: string;
  status: string;
  remarks?: string;
  fromLocation?: string;
  toLocation?: string;
  updatedBy: mongoose.Types.ObjectId | string;
  timestamp: Date;
}

export interface INotificationLog {
  channel: 'email' | 'sms';
  status: string;
  to: string;
  success: boolean;
  error?: string;
  sentAt: Date;
}

export interface IConsignmentActivity {
  actorId: mongoose.Types.ObjectId | string;
  action: string;
  timestamp: Date;
  referenceId?: string;
}

export interface IConsignment extends Document {
  cnsNumber: string;
  date: Date;
  fromLocation?: string;
  toLocation?: string;

  // Consignor (sender)
  consignorName: string;
  consignorPhone?: string;
  consignorEmail?: string;
  fromAddress?: string;
  fromState?: string;
  consignorGSTNo?: string;

  // Consignee (receiver)
  consigneeName: string;
  consigneePhone?: string;
  consigneeEmail?: string; // Legacy field; sender email is stored in consignorEmail.
  toAddress?: string;
  toState?: string;
  consigneeGSTNo?: string;

  // Cargo
  packages?: number;
  packing?: string;
  actualWeight?: string;
  chargedWeight?: string;
  declaredValue?: number;
  description?: string;
  lorryNo?: string;
  eWayBillNo?: string;
  invoiceNo?: string;
  freight?: number;
  grandTotal?: number;
  basisOfBooking?: string;

  currentStatus: string;
  trackingUpdates: ITrackingUpdate[];
  notificationLog: INotificationLog[];
  activityLog: IConsignmentActivity[];

  // Proof of delivery
  podImages?: string[];
  podImage?: string; // legacy single-image field, kept in sync with podImages[0]
  podRemarks?: string;
  podUploadedAt?: Date | null;
  podUploadedBy?: mongoose.Types.ObjectId | string | null;

  createdBy: mongoose.Types.ObjectId | string;

  createdAt: Date;
  updatedAt: Date;
}

const TrackingUpdateSchema = new Schema<ITrackingUpdate>(
  {
    location: { type: String, required: true },
    status: { type: String, required: true },
    remarks: String,
    fromLocation: { type: String, trim: true },
    toLocation: { type: String, trim: true },
    updatedBy: { type: Schema.Types.Mixed }, // ObjectId on new records, plain string on legacy ones
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const NotificationLogSchema = new Schema<INotificationLog>(
  {
    channel: { type: String, enum: ['email', 'sms'], required: true },
    status: { type: String, required: true },
    to: { type: String, required: true },
    success: { type: Boolean, required: true },
    error: String,
    sentAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ConsignmentActivitySchema = new Schema<IConsignmentActivity>(
  {
    actorId: { type: Schema.Types.Mixed, required: true },
    action: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    referenceId: String,
  },
  { _id: false }
);

const ConsignmentSchema = new Schema<IConsignment>(
  {
    cnsNumber: { type: String, required: true, unique: true, index: true, trim: true },
    date: { type: Date, default: Date.now },
    fromLocation: { type: String, trim: true },
    toLocation: { type: String, trim: true },

    consignorName: { type: String, required: true },
    consignorPhone: String,
    consignorEmail: { type: String, trim: true, lowercase: true },
    fromAddress: String,
    fromState: String,
    consignorGSTNo: String,

    consigneeName: { type: String, required: true },
    consigneePhone: String,
    consigneeEmail: { type: String, trim: true, lowercase: true },
    toAddress: String,
    toState: String,
    consigneeGSTNo: String,

    packages: Number,
    packing: String,
    actualWeight: String,
    chargedWeight: String,
    declaredValue: Number,
    description: String,
    lorryNo: String,
    eWayBillNo: String,
    invoiceNo: String,
    freight: Number,
    grandTotal: Number,
    basisOfBooking: { type: String, default: 'To Pay' },

    currentStatus: { type: String, default: 'Booked' },
    trackingUpdates: { type: [TrackingUpdateSchema], default: [] },
    notificationLog: { type: [NotificationLogSchema], default: [] },
    activityLog: { type: [ConsignmentActivitySchema], default: [] },

    podImages: { type: [String], default: [] },
    podImage: { type: String, default: '' },
    podRemarks: { type: String, default: '' },
    podUploadedAt: { type: Date, default: null },
    podUploadedBy: { type: Schema.Types.Mixed, default: null },

    createdBy: { type: Schema.Types.Mixed },
  },
  { timestamps: true, strict: true }
);

async function generateUniqueCnsNumber(maxAttempts = 5): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = String(Math.floor(10000 + Math.random() * 90000));
    const exists = await Consignment.exists({ cnsNumber: candidate });
    if (!exists) return candidate;
  }
  return String(Date.now()).slice(-8);
}
export { generateUniqueCnsNumber };

const Consignment: Model<IConsignment> =
  mongoose.models.Consignment ||
  mongoose.model<IConsignment>('Consignment', ConsignmentSchema);

export default Consignment;