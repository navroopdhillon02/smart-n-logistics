import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Service from '../../../models/Service';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { title, description, icon, features, image } = await req.json();

    const service = new Service({
      title,
      description,
      icon,
      features,
      image,
    });

    await service.save();

    return NextResponse.json(
      { success: true, service },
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

    const services = await Service.find({ isActive: true });

    return NextResponse.json({ success: true, services }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500 }
    );
  }
}
