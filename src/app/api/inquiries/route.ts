// src/app/api/inquiries/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { inquirySchema, travelInquirySchema, inspectionInquirySchema } from '@/lib/validators';
import { generateTrackingId } from '@/lib/utils';
import { sendEmail } from '@/lib/email/mailer';
import {
  sourcingInquiryReceivedTemplate,
  inspectionInquiryReceivedTemplate,
  travelInquiryReceivedTemplate,
} from '@/lib/email/templates';
import { InquiryStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const type = body.type || 'SOURCING';

    let data: any;
    if (type === 'TRAVEL') {
      const parsed = travelInquirySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: 'Validation error', details: parsed.error.flatten() }, { status: 400 });
      }
      data = parsed.data;
    } else if (type === 'INSPECTION') {
      const parsed = inspectionInquirySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: 'Validation error', details: parsed.error.flatten() }, { status: 400 });
      }
      data = parsed.data;
    } else {
      const parsed = inquirySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: 'Validation error', details: parsed.error.flatten() }, { status: 400 });
      }
      data = parsed.data;
    }

    // Unique tracking ID
    let trackingId = generateTrackingId();
    for (let i = 0; i < 5; i++) {
      if (!(await prisma.inquiry.findUnique({ where: { trackingId } }))) break;
      trackingId = generateTrackingId();
    }

    // Upsert customer record
    const customer = await prisma.customer.upsert({
      where: { email: data.email },
      update: { fullName: data.fullName, companyName: data.companyName || undefined, whatsapp: data.whatsapp || undefined, country: data.country },
      create: { email: data.email, fullName: data.fullName, companyName: data.companyName || null, whatsapp: data.whatsapp || null, country: data.country },
    });

    // Create inquiry database entry
    const inquiry = await prisma.inquiry.create({
      data: {
        trackingId,
        customerId: customer.id,
        type,
        fullName: data.fullName,
        companyName: data.companyName || null,
        email: data.email,
        whatsapp: data.whatsapp || null,
        country: data.country,

        // Sourcing Sourcing fields
        productRequired: type === 'SOURCING' ? data.productRequired : null,
        quantity: type === 'SOURCING' ? data.quantity : null,
        qualityGrade: type === 'SOURCING' ? (data.qualityGrade || null) : null,
        packagingPreference: type === 'SOURCING' ? (data.packagingPreference || null) : null,

        // Travel fields
        travelStartDate: type === 'TRAVEL' ? data.travelStartDate : null,
        travelEndDate: type === 'TRAVEL' ? data.travelEndDate : null,
        travelPassportNumber: type === 'TRAVEL' ? data.travelPassportNumber : null,
        travelDestinationCities: type === 'TRAVEL' ? data.travelDestinationCities : null,
        travelVisaRequired: type === 'TRAVEL' ? data.travelVisaRequired : null,
        travelAdmissionAssistance: type === 'TRAVEL' ? !!data.travelAdmissionAssistance : null,

        // Inspection fields
        factoryName: type === 'INSPECTION' ? data.factoryName : null,
        factoryAddress: type === 'INSPECTION' ? data.factoryAddress : null,
        factoryContactPerson: type === 'INSPECTION' ? (data.factoryContactPerson || null) : null,
        factoryContactPhone: type === 'INSPECTION' ? (data.factoryContactPhone || null) : null,
        inspectionScope: type === 'INSPECTION' ? data.inspectionScope : null,

        additionalNotes: data.additionalNotes || null,

        // Destination & delivery
        destinationCountry: type === 'SOURCING' ? (data.destinationCountry || null) : null,
        destinationCity: type === 'SOURCING' ? (data.destinationCity || null) : null,
        destinationState: type === 'SOURCING' ? (data.destinationState || null) : null,
        destinationAddress: type === 'SOURCING' ? (data.destinationAddress || null) : null,
        destinationPort: type === 'SOURCING' ? (data.destinationPort || null) : null,
        preferredShipping: type === 'SOURCING' ? (data.preferredShipping || null) : null,
        deliveryType: type === 'SOURCING' ? (data.deliveryType || null) : null,
        orderUrgency: type === 'SOURCING' ? (data.orderUrgency || null) : null,
        orderPurpose: type === 'SOURCING' ? (data.orderPurpose || null) : null,
        logisticsNotes: type === 'SOURCING' ? (data.logisticsNotes || null) : null,
        targetTimeline: type === 'SOURCING' ? (data.targetTimeline || null) : null,

        termsAccepted: data.termsAccepted || false,
        termsAcceptedAt: data.termsAccepted ? new Date() : null,
        status: InquiryStatus.RECEIVED,
        statusHistory: {
          create: { status: InquiryStatus.RECEIVED, note: `Your ${type.toLowerCase()} request has been received and logged successfully.`, visibleToBuyer: true },
        },
      },
    });

    // Link customer-uploaded documents
    const customerDocs = type === 'TRAVEL' ? data.travelUploadedDocs : type === 'INSPECTION' ? data.inspectionUploadedDocs : null;
    if (customerDocs && Array.isArray(customerDocs) && customerDocs.length > 0) {
      await prisma.evidenceImage.createMany({
        data: customerDocs.map((url: string) => {
          const filename = url.split('/').pop() || 'document';
          let caption = 'Customer Document';
          if (type === 'TRAVEL') {
            caption = url.toLowerCase().includes('passport') ? 'Passport Page' : 'Admission Letter / Document';
          } else if (type === 'INSPECTION') {
            caption = 'Inspection Location / Reference File';
          }
          return {
            inquiryId: inquiry.id,
            url,
            filename,
            caption,
            stage: 'SUBMISSION',
            visibleToBuyer: true,
            uploadedBy: 'customer',
          };
        }),
      });
    }

    // Count previous orders
    const previousOrderCount = await prisma.inquiry.count({
      where: { customerId: customer.id, id: { not: inquiry.id } },
    });

    // Send confirmation email via Dynamic Email Engine
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    let emailData: { subject: string; html: string };

    if (type === 'TRAVEL') {
      const purpose = data.travelAdmissionAssistance 
        ? 'University Admission & Consultation' 
        : data.travelVisaRequired 
        ? 'Business Sourcing Visit (PU Invitation)' 
        : 'Business Sourcing & Tourism';

      emailData = travelInquiryReceivedTemplate({
        buyerName: data.fullName,
        trackingId,
        applicantName: data.fullName,
        travelPurpose: purpose,
        travelDate: `${data.travelStartDate} to ${data.travelEndDate}`,
        destinationCity: data.travelDestinationCities || 'China Hubs',
        appUrl,
      });
    } else if (type === 'INSPECTION') {
      const scopeLabel = data.inspectionScope === 'BASIC'
        ? 'Basic Supplier Verification (Legitimacy check)'
        : data.inspectionScope === 'FULL'
        ? 'Full Factory Audit (Quality & Capacity assessment)'
        : 'Custom Audit & Container Loading Inspection';

      emailData = inspectionInquiryReceivedTemplate({
        buyerName: data.fullName,
        trackingId,
        factoryName: data.factoryName,
        factoryAddress: data.factoryAddress,
        inspectionScope: scopeLabel,
        preferredDate: 'To be coordinated with manufacturer',
        appUrl,
      });
    } else {
      emailData = sourcingInquiryReceivedTemplate({
        buyerName: data.fullName,
        trackingId,
        product: data.productRequired,
        quantity: data.quantity,
        destination: data.destinationCity 
          ? `${data.destinationCity}, ${data.destinationCountry || 'Nigeria'}` 
          : 'Lagos, Nigeria',
        timeline: data.targetTimeline || '2–3 business days',
        appUrl,
      });
    }

    sendEmail({ to: data.email, subject: emailData.subject, html: emailData.html, inquiryId: inquiry.id, template: 'inquiry_received' }).catch(console.error);

    return NextResponse.json({
      success: true,
      data: { id: inquiry.id, trackingId, isReturningCustomer: previousOrderCount > 0, message: `${type} request submitted successfully` },
    });
  } catch (error) {
    console.error('Inquiry creation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to submit request. Please try again.' }, { status: 500 });
  }
}
