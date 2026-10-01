import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'head' | 'employee';
  active: boolean;
  createdBy?: mongoose.Types.ObjectId | null; // which head created this employee
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  matchPassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: true },
    role: {
      type: String,
      enum: ['head', 'employee'],
      default: 'employee',
    },
    active: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Hash password whenever it's set/changed.
// NOTE: no `next` parameter here — this Mongoose version doesn't pass a real
// callback into async pre-save hooks, so declaring `next` and calling it
// throws "next is not a function". Just let the async function resolve.
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = async function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);