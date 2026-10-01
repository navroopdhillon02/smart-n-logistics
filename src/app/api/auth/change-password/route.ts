import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import { getUserFromRequest } from '../../../../lib/auth';
import User from '../../../../models/User';

export async function POST(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Please sign in again.' }, { status: 401 });
    }
    if (authUser.role !== 'employee') {
      return NextResponse.json({ success: false, error: 'Employee access only.' }, { status: 403 });
    }

    const { currentPassword, newPassword } = await req.json();
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Enter your current password and choose a new password with at least 8 characters.' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ _id: authUser.userId, role: 'employee', active: true });
    if (!user || !(await user.matchPassword(currentPassword))) {
      return NextResponse.json(
        { success: false, error: 'Your current password is incorrect.' },
        { status: 400 }
      );
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return NextResponse.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    console.error('Change employee password error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to change the password right now.' },
      { status: 500 }
    );
  }
}