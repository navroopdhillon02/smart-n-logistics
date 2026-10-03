import PDFDocument from 'pdfkit';
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Consignment from '@/models/Consignment';

export const runtime = 'nodejs';

function formatDateTime(value?: Date | string | null): string {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not recorded';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function addSectionTitle(doc: PDFKit.PDFDocument, title: string) {
  if (doc.y > doc.page.height - 90) doc.addPage();
  doc.moveDown(0.7);
  doc.fillColor('#1d4ed8').font('Helvetica-Bold').fontSize(13).text(title);
  doc.moveDown(0.3);
  doc.strokeColor('#d1d5db').lineWidth(0.7).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.45);
}

function addField(doc: PDFKit.PDFDocument, label: string, value?: unknown) {
  const text = value === undefined || value === null || value === '' ? '—' : String(value);
  if (doc.y > doc.page.height - 70) doc.addPage();
  doc.fillColor('#374151').font('Helvetica-Bold').fontSize(9).text(`${label}: `, 54, doc.y, { continued: true });
  doc.fillColor('#111827').font('Helvetica').fontSize(9).text(text, { width: 480 });
  doc.moveDown(0.18);
}

function podImageBuffer(value: string): Buffer | null {
  const match = /^data:image\/(png|jpe?g);base64,([\s\S]+)$/i.exec(value);
  if (!match) return null;
  return Buffer.from(match[2], 'base64');
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ cnsNumber: string }> }
) {
  try {
    if (!getUserFromRequest(req)) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await connectDB();
    const { cnsNumber } = await params;
    const consignment = await Consignment.findOne({ cnsNumber: cnsNumber.trim() }).lean();

    if (!consignment) {
      return NextResponse.json({ success: false, error: 'CNS number not found' }, { status: 404 });
    }
    if (consignment.currentStatus !== 'Delivered') {
      return NextResponse.json({ success: false, error: 'The report is available after delivery' }, { status: 400 });
    }

    const pdf = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true, info: { Title: `Consignment ${consignment.cnsNumber} Delivery Report` } });
    const chunks: Buffer[] = [];
    const pdfBufferPromise = new Promise<Buffer>((resolve, reject) => {
      pdf.on('data', (chunk: Buffer) => chunks.push(chunk));
      pdf.on('end', () => resolve(Buffer.concat(chunks)));
      pdf.on('error', reject);
    });

    pdf.fillColor('#111827').font('Helvetica-Bold').fontSize(20).text('DELIVERY REPORT');
    pdf.moveDown(0.2);
    pdf.fillColor('#4b5563').font('Helvetica').fontSize(10).text(`Smart N Logistics  |  CNS ${consignment.cnsNumber}`);
    pdf.moveDown(0.25);
    pdf.fillColor('#15803d').font('Helvetica-Bold').fontSize(10).text(`DELIVERED  |  ${formatDateTime([...consignment.trackingUpdates].reverse().find((update) => update.status === 'Delivered')?.timestamp)}`);

    addSectionTitle(pdf, 'Shipment Route');
    addField(pdf, 'From', consignment.fromLocation || consignment.fromAddress);
    addField(pdf, 'To', consignment.toLocation || consignment.toAddress);
    addField(pdf, 'Consignor / Sender', consignment.consignorName);
    addField(pdf, 'Consignor Phone', consignment.consignorPhone);
    addField(pdf, 'Consignor Email', consignment.consignorEmail || consignment.consigneeEmail);
    addField(pdf, 'From Address', consignment.fromAddress);
    addField(pdf, 'From State', consignment.fromState);
    addField(pdf, 'Consignor GST No.', consignment.consignorGSTNo);
    addField(pdf, 'Consignee / Receiver', consignment.consigneeName);
    addField(pdf, 'Consignee Phone', consignment.consigneePhone);
    addField(pdf, 'To Address', consignment.toAddress);
    addField(pdf, 'To State', consignment.toState);
    addField(pdf, 'Consignee GST No.', consignment.consigneeGSTNo);

    addSectionTitle(pdf, 'Consignment Details');
    addField(pdf, 'Booking Date', formatDateTime(consignment.date));
    addField(pdf, 'Packages', consignment.packages);
    addField(pdf, 'Packing', consignment.packing);
    addField(pdf, 'Description of Goods', consignment.description);
    addField(pdf, 'Actual Weight', consignment.actualWeight ? `${consignment.actualWeight} kg` : undefined);
    addField(pdf, 'Charged Weight', consignment.chargedWeight ? `${consignment.chargedWeight} kg` : undefined);
    addField(pdf, 'Declared Value', consignment.declaredValue);
    addField(pdf, 'Lorry No.', consignment.lorryNo);
    addField(pdf, 'E-Way Bill No.', consignment.eWayBillNo);
    addField(pdf, 'Invoice No.', consignment.invoiceNo);
    addField(pdf, 'Freight', consignment.freight);
    addField(pdf, 'Grand Total', consignment.grandTotal);
    addField(pdf, 'Basis of Booking', consignment.basisOfBooking);

    addSectionTitle(pdf, 'Tracking Summary');
    const updates = [...(consignment.trackingUpdates || [])].sort(
      (left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime()
    );
    if (updates.length === 0) {
      addField(pdf, 'History', 'No tracking updates recorded');
    }
    for (const update of updates) {
      if (pdf.y > pdf.page.height - 85) pdf.addPage();
      pdf.fillColor('#111827').font('Helvetica-Bold').fontSize(9).text(`${update.status}  |  ${formatDateTime(update.timestamp)}`);
      pdf.fillColor('#374151').font('Helvetica').fontSize(9).text(`Location: ${update.location || '—'}`);
      if (update.remarks) pdf.text(`Note: ${update.remarks}`);
      pdf.moveDown(0.45);
    }

    const podImages = Array.isArray(consignment.podImages) && consignment.podImages.length
      ? consignment.podImages
      : consignment.podImage
        ? [consignment.podImage]
        : [];
    addSectionTitle(pdf, 'Proof of Delivery');
    addField(pdf, 'POD Notes', consignment.podRemarks);
    addField(pdf, 'POD Added', formatDateTime(consignment.podUploadedAt));
    const supportedImages = podImages
      .map((image) => podImageBuffer(image))
      .filter((image): image is Buffer => image !== null);

    if (supportedImages.length === 0) {
      addField(pdf, 'POD Photos', podImages.length ? 'Photo format could not be embedded' : 'No POD photos attached');
    } else {
      for (const [index, image] of supportedImages.entries()) {
        if (pdf.y > pdf.page.height - 300) pdf.addPage();
        pdf.fillColor('#374151').font('Helvetica-Bold').fontSize(9).text(`Delivery photo ${index + 1}`, { continued: false });
        pdf.moveDown(0.25);
        pdf.image(image, { fit: [495, 320], align: 'center', valign: 'center' });
        pdf.moveDown(0.5);
      }
    }

    pdf.end();
    const buffer = await pdfBufferPromise;

    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="consignment-${encodeURIComponent(consignment.cnsNumber)}-delivery-report.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Delivery report PDF error:', error);
    return NextResponse.json({ success: false, error: 'Unable to generate delivery report' }, { status: 500 });
  }
}