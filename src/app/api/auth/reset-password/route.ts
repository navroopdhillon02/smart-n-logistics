import { createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();

    if (typeof token !== 'string' || !token || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Use a valid reset link and a password with at least 8 characters' },
        { status: 400 }
      );
    }

    await connectDB();
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      role: 'employee',
      active: true,
      passwordResetToken: tokenHash,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'This reset link is invalid or has expired. Request a new one.' },
        { status: 400 }
      );
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return NextResponse.json({ success: true, message: 'Password updated. You can now sign in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to reset the password right now' },
      { status: 500 }
    );
  }
}