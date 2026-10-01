import { randomBytes, createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import { sendEmail } from '../../../../lib/notifications/mailer';
import User from '../../../../models/User';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({
      email: normalizedEmail,
      role: 'employee',
      active: true,
    });

    if (user) {
      const resetToken = randomBytes(32).toString('hex');
      user.passwordResetToken = createHash('sha256').update(resetToken).digest('hex');
      user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const resetUrl = new URL('/admin/reset-password', process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin);
      resetUrl.searchParams.set('token', resetToken);

      try {
        await sendEmail({
          to: user.email,
          subject: 'Reset your Smart N Logistics password',
          html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#1f2937"><h2>Password reset</h2><p>We received a request to reset the password for your employee account.</p><p><a href="${resetUrl.toString()}" style="display:inline-block;background:#d97706;color:#111827;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:6px">Set a new password</a></p><p>This link expires in one hour and can only be used once. If you did not request a reset, you can ignore this email.</p></div>`,
          text: `Reset your Smart N Logistics password using this link: ${resetUrl.toString()}\nThis link expires in one hour and can only be used once.`,
        });
      } catch (error) {
        console.error('Employee password reset email failed:', error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'If an active employee account exists for that email, a password reset link has been sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to process the request right now' },
      { status: 500 }
    );
  }
}