import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '../../../lib/mongodb';
import Quote from '../../../models/Quote';
import { getUserFromRequest, isHead } from '../../../lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { fullName, email, phone, company, serviceType, message } =
      await req.json();

    const quote = new Quote({
      fullName,
      email,
      phone,
      company,
      serviceType,
      message,
    });

    await quote.save();

    // TODO: Send email notification to admin

    return NextResponse.json(
      { success: true, message: 'Quote request submitted successfully' },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Head access only' }, { status: 403 });
    }

    await connectDB();

    const quotes = await Quote.find().sort({ createdAt: -1 });

    return NextResponse.json({ success: true, quotes }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (!isHead(authUser)) {
      return NextResponse.json({ success: false, error: 'Head access only' }, { status: 403 });
    }

    const { quoteId } = await req.json();
    if (typeof quoteId !== 'string' || !mongoose.isValidObjectId(quoteId)) {
      return NextResponse.json({ success: false, error: 'A valid quoteId is required' }, { status: 400 });
    }

    await connectDB();
    const deletedQuote = await Quote.findByIdAndDelete(quoteId);
    if (!deletedQuote) {
      return NextResponse.json({ success: false, error: 'Quote request not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE quote error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
