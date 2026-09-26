import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Quote from '../../../models/Quote';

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
