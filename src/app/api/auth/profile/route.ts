import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import { getUserFromRequest } from '../../../../lib/auth';
import User from '../../../../models/User';

export async function GET(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Please sign in again.' }, { status: 401 });
    }
    if (authUser.role !== 'employee') {
      return NextResponse.json({ success: false, error: 'Employee access only.' }, { status: 403 });
    }

    await connectDB();
    const user = await User.findOne({ _id: authUser.userId, role: 'employee', active: true })
      .select('name email');

    if (!user) {
      return NextResponse.json({ success: false, error: 'Employee account not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, profile: { name: user.name, email: user.email } });
  } catch (error) {
    console.error('Get employee profile error:', error);
    return NextResponse.json({ success: false, error: 'Unable to load your profile.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Please sign in again.' }, { status: 401 });
    }
    if (authUser.role !== 'employee') {
      return NextResponse.json({ success: false, error: 'Employee access only.' }, { status: 403 });
    }

    const { name, email } = await req.json();
    const normalizedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedName || normalizedName.length > 100) {
      return NextResponse.json({ success: false, error: 'Name is required and must be 100 characters or fewer.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json({ success: false, error: 'Enter a valid email address.' }, { status: 400 });
    }

    await connectDB();
    const emailInUse = await User.exists({ email: normalizedEmail, _id: { $ne: authUser.userId } });
    if (emailInUse) {
      return NextResponse.json({ success: false, error: 'That email address is already in use.' }, { status: 409 });
    }

    const user = await User.findOneAndUpdate(
      { _id: authUser.userId, role: 'employee', active: true },
      { $set: { name: normalizedName, email: normalizedEmail } },
      { new: true, runValidators: true, projection: { name: 1, email: 1 } }
    );

    if (!user) {
      return NextResponse.json({ success: false, error: 'Employee account not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, profile: { name: user.name, email: user.email } });
  } catch (error) {
    console.error('Update employee profile error:', error);
    return NextResponse.json({ success: false, error: 'Unable to save your profile.' }, { status: 500 });
  }
}