import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Quote from '../../../../models/Quote';
import nodemailer from 'nodemailer';

// Configure email service (GoDaddy / Titan Mail SMTP)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.titan.email',
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE !== 'false', // true unless explicitly set to 'false'
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Optional: verify connection/credentials at startup, useful for debugging in logs
transporter.verify((error) => {
  if (error) {
    console.error('SMTP connection/auth failed on startup:', error.message);
  } else {
    console.log('SMTP server is ready to send emails');
  }
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { quoteId, message } = await req.json();

    // Get the quote
    const quote = await Quote.findById(quoteId);
    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      );
    }

    // Send email
    const mailOptions = {
      from: `"Smart N Logistics" <${process.env.EMAIL_USER}>`,
      to: quote.email,
      subject: `Re: Your Quote Request - Smart N Logistics`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #1f2937; padding: 20px; color: white; border-radius: 8px 8px 0 0;">
            <h2>Smart N Logistics - Quote Response</h2>
          </div>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 0 0 8px 8px;">
            <p style="color: #374151;">Hi <strong>${quote.fullName}</strong>,</p>
            <p style="color: #374151; line-height: 1.6;">Thank you for your interest in Smart N Logistics. We have reviewed your quote request for <strong>${quote.serviceType}</strong>.</p>
            
            <div style="background-color: white; padding: 15px; margin: 20px 0; border-left: 4px solid #2563eb; border-radius: 4px;">
              <p style="color: #1f2937; margin: 0; white-space: pre-wrap;">${message}</p>
            </div>
            
            <p style="color: #374151; line-height: 1.6;">If you have any questions or need further assistance, please don't hesitate to reach out.</p>
            
            <div style="background-color: #f9fafb; padding: 15px; margin-top: 20px; border-radius: 4px;">
              <p style="color: #6b7280; margin: 0; font-size: 14px;">
  <strong>Smart N Logistics</strong><br/>
  Shop No-9, RTO Building, B-Wing, Purnanagar, Chinchwad, Pune – 411019<br/>
  Phone: +91 7620541167, +91 9813284560<br/>
  Email: info@smartnlogisticsservice.com
</p>
            </div>
          </div>
        </div>
      `,
      text: message
    };

    await transporter.sendMail(mailOptions);

    // Update quote status to responded
    quote.status = 'responded';
    quote.response = message;
    await quote.save();

    return NextResponse.json(
      { success: true, message: 'Email sent successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Email sending error:', error);
    return NextResponse.json(
      { error: error.message || 'Error sending email' },
      { status: 500 }
    );
  }
}