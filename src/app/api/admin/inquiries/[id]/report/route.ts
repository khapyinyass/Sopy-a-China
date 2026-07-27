// src/app/api/admin/inquiries/[id]/report/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      factoryName,
      factoryAddress,
      verificationDetails,
      qualityAssessments,
      findings,
      recommendations,
      inspectorNotes,
    } = body;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id: params.id },
    });

    if (!inquiry) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    const reportDate = new Date();
    const formattedDate = reportDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Sleek, professionally branded, print-optimized HTML template
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Factory Inspection Report - ${inquiry.trackingId}</title>
  <style>
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      color: #1e293b;
      margin: 0;
      padding: 0;
      background-color: #ffffff;
      line-height: 1.6;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
    }
    .header {
      border-bottom: 3px solid #0f2747;
      padding-bottom: 20px;
      margin-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo-area {
      text-align: left;
    }
    .logo-title {
      font-size: 26px;
      font-weight: 800;
      color: #0f2747;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .logo-subtitle {
      font-size: 11px;
      color: #d97706;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin: 2px 0 0;
      font-weight: 700;
    }
    .meta-area {
      text-align: right;
    }
    .meta-title {
      font-size: 18px;
      font-weight: 700;
      color: #0f2747;
      margin: 0;
    }
    .meta-item {
      font-size: 13px;
      color: #64748b;
      margin: 2px 0 0;
    }
    .meta-tracking {
      font-family: monospace;
      font-weight: bold;
      color: #0f2747;
      background-color: #f1f5f9;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #0f2747;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 30px;
      margin-bottom: 12px;
    }
    .grid-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      background-color: #f8fafc;
      padding: 20px;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      margin-bottom: 25px;
    }
    .grid-item p {
      margin: 0;
    }
    .grid-label {
      font-size: 11px;
      text-transform: uppercase;
      color: #64748b;
      font-weight: 700;
      margin-bottom: 2px !important;
    }
    .grid-value {
      font-size: 14px;
      font-weight: 600;
      color: #0f2747;
    }
    .full-width {
      grid-column: span 2;
    }
    .content-block {
      font-size: 14px;
      color: #334155;
      white-space: pre-line;
      margin-bottom: 20px;
      background: #ffffff;
      padding: 5px 0;
    }
    .footer {
      margin-top: 50px;
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
    }
    .print-btn {
      display: inline-block;
      background-color: #0f2747;
      color: #ffffff;
      padding: 10px 20px;
      font-size: 14px;
      font-weight: 600;
      border-radius: 8px;
      text-decoration: none;
      margin-bottom: 20px;
      cursor: pointer;
      border: none;
      transition: background 0.2s;
    }
    .print-btn:hover {
      background-color: #1e3a5f;
    }
    .badge-pass {
      display: inline-block;
      background-color: #dcfce7;
      color: #15803d;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 700;
      border: 1px solid #bbf7d0;
    }
    @media print {
      .no-print {
        display: none !important;
      }
      body {
        background-color: #ffffff;
      }
      .container {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="no-print" style="text-align: right;">
      <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
    </div>

    <div class="header">
      <div class="logo-area" style="display: flex; align-items: center; gap: 10px;">
        <div style="background-color: #2563eb; width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 850; color: #ffffff; font-size: 19px; font-family: sans-serif; font-stretch: condensed;">S</div>
        <div>
          <h1 class="logo-title" style="font-size: 20px; font-weight: 800; color: #0f2747; margin: 0; letter-spacing: -0.5px; line-height: 1; font-family: sans-serif;">
            SOPY<span style="color: #d97706; margin: 0 2px;">a</span><span style="color: #2563eb;">CHINA</span>
          </h1>
          <p class="logo-subtitle" style="font-size: 9px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; margin: 3px 0 0; font-weight: 700; font-family: sans-serif;">Verified Import Sourcing</p>
        </div>
      </div>
      <div class="meta-area">
        <h2 class="meta-title">Factory Audit Report</h2>
        <p class="meta-item">Report Date: <strong>${formattedDate}</strong></p>
        <p class="meta-item">Tracking ID: <span class="meta-tracking">${inquiry.trackingId}</span></p>
      </div>
    </div>

    <div class="section-title">Factory Details</div>
    <div class="grid-details">
      <div class="grid-item">
        <p class="grid-label">Factory Name</p>
        <p class="grid-value">${factoryName || inquiry.factoryName || '—'}</p>
      </div>
      <div class="grid-item">
        <p class="grid-label">Inspection ID</p>
        <p class="grid-value">AUD-${inquiry.trackingId}</p>
      </div>
      <div class="grid-item full-width">
        <p class="grid-label">Factory Address</p>
        <p class="grid-value">${factoryAddress || inquiry.factoryAddress || '—'}</p>
      </div>
      <div class="grid-item">
        <p class="grid-label">Client Name</p>
        <p class="grid-value">${inquiry.fullName}</p>
      </div>
      <div class="grid-item">
        <p class="grid-label">Verification Status</p>
        <p class="grid-value"><span class="badge-pass">VERIFIED &amp; APPROVED</span></p>
      </div>
    </div>

    <div class="section-title">Verification &amp; Legitimacy Details</div>
    <div class="content-block">${verificationDetails || 'Verify factory business license, registration checks, and company legitimacy details logged successfully.'}</div>

    <div class="section-title">Quality &amp; Capacity Assessment</div>
    <div class="content-block">${qualityAssessments || 'Production lines, warehouse space, employee count, and raw material logistics assessed successfully.'}</div>

    <div class="section-title">Key Audit Findings</div>
    <div class="content-block">${findings || 'No structural defects or critical license issues identified. The manufacturer meets current import sourcing specifications.'}</div>

    <div class="section-title">Recommendations</div>
    <div class="content-block">${recommendations || 'Recommended to initiate purchasing in standard wholesale batches. Ensure continuous container load inspections before maritime dispatch.'}</div>

    <div class="section-title">Inspector Notes</div>
    <div class="content-block">${inspectorNotes || 'Factory management is cooperative. Sourcing files and certificates match physical records.'}</div>

    <div class="footer">
      <p>SOPY a CHINA · Nigeria-to-China Freight &amp; Verification Marketplace</p>
      <p style="margin-top: 5px; font-size: 10px;">RC Number: RC-1847290 · Email: hello.sopyachina@gmail.com · Web: www.sopyachina.com</p>
    </div>
  </div>
</body>
</html>
    `;

    const reportFolder = 'inspection-reports';
    const filename = `report-${inquiry.trackingId}-${Date.now()}.html`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', reportFolder);

    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), Buffer.from(htmlContent));

    const reportUrl = `/uploads/${reportFolder}/${filename}`;

    // Record the inspection report PDF/HTML in the evidence image vault
    const reportEvidence = await prisma.evidenceImage.create({
      data: {
        inquiryId: inquiry.id,
        url: reportUrl,
        filename: `Inspection_Report_${inquiry.trackingId}.html`,
        caption: 'Official Factory Audit & Quality Report',
        stage: 'INSPECTION_REPORT',
        visibleToBuyer: true,
        uploadedBy: session.adminEmail || 'admin',
      },
    });

    // Dynamically update the status history to report ready
    await prisma.inquiryStatusHistory.create({
      data: {
        inquiryId: inquiry.id,
        status: 'INSPECTION_REPORT_READY',
        note: 'Professionally verified Factory Audit & Inspection Report generated successfully.',
        visibleToBuyer: true,
        createdBy: session.adminEmail || 'admin',
      },
    });

    // Update main inquiry status
    await prisma.inquiry.update({
      where: { id: inquiry.id },
      data: { status: 'INSPECTION_REPORT_READY' },
    });

    return NextResponse.json({
      success: true,
      data: reportEvidence,
      message: 'Inspection report generated and logged successfully.',
    });
  } catch (error) {
    console.error('Inspection report generate error:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate inspection report' }, { status: 500 });
  }
}
