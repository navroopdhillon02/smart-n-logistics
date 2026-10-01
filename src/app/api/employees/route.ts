import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import { getUserFromRequest, isHead } from '../../../lib/auth';

// GET — list all employees (head only)
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Head access only' }, { status: 403 });
    }

    const employees = await User.find({ role: 'employee' })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, employees });
  } catch (error) {
    console.error('GET employees error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// POST — create a new employee account (head only)
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Head access only' }, { status: 403 });
    }

    const { name, email, password } = await req.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, email and password are required' },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const employee = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password, // hashed automatically by the pre-save hook in the model
      role: 'employee',
      createdBy: authUser.userId,
    });

    return NextResponse.json(
      {
        success: true,
        employee: {
          id: employee._id,
          name: employee.name,
          email: employee.email,
          role: employee.role,
          active: employee.active,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST employee error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// PATCH — activate/deactivate an employee (head only)
export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Head access only' }, { status: 403 });
    }

    const { employeeId, active, newPassword } = await req.json();
    if (!employeeId) {
      return NextResponse.json({ success: false, error: 'employeeId is required' }, { status: 400 });
    }

    if (typeof newPassword === 'string') {
      if (newPassword.length < 8) {
        return NextResponse.json(
          { success: false, error: 'Temporary password must be at least 8 characters' },
          { status: 400 }
        );
      }

      const employee = await User.findOne({ _id: employeeId, role: 'employee' });
      if (!employee) {
        return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
      }

      employee.password = newPassword;
      employee.passwordResetToken = undefined;
      employee.passwordResetExpires = undefined;
      await employee.save();

      return NextResponse.json({ success: true, message: 'Employee password reset successfully' });
    }

    const employee = await User.findOneAndUpdate(
      { _id: employeeId, role: 'employee' },
      { active: !!active },
      { new: true }
    ).select('-password');

    if (!employee) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, employee });
  } catch (error) {
    console.error('PATCH employee error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// DELETE — permanently remove an employee account (head only)
export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const authUser = getUserFromRequest(req);

    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Head access only' }, { status: 403 });
    }

    const { employeeId } = await req.json();
    if (typeof employeeId !== 'string' || !employeeId.trim()) {
      return NextResponse.json({ success: false, error: 'employeeId is required' }, { status: 400 });
    }

    const employee = await User.findOneAndDelete({ _id: employeeId, role: 'employee' });
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE employee error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}