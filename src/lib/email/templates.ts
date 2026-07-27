// src/lib/email/templates.ts

const baseStyle = `
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  background: #ffffff;
`;

const headerStyle = `
  background: #0F2747;
  padding: 32px 40px;
  text-align: center;
`;

const logoStyle = `
  color: #ffffff;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.3px;
  margin: 0;
`;

const taglineStyle = `
  color: #C79A3B;
  font-size: 11px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin: 6px 0 0;
`;

const bodyStyle = `
  padding: 40px 40px 32px;
  background: #ffffff;
`;

const headingStyle = `
  color: #10233E;
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 12px;
  line-height: 1.3;
`;

const textStyle = `
  color: #24364A;
  font-size: 15px;
  line-height: 1.7;
  margin: 0 0 16px;
`;

const trackingBoxStyle = `
  background: #F5F7FA;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 20px 24px;
  margin: 24px 0;
  text-align: center;
`;

const trackingLabelStyle = `
  color: #617182;
  font-size: 12px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  margin: 0 0 8px;
`;

const trackingIdStyle = `
  color: #0F2747;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 2px;
  margin: 0;
  font-family: 'Courier New', monospace;
`;

const ctaButtonStyle = `
  display: inline-block;
  background: #0F2747;
  color: #ffffff;
  text-decoration: none;
  padding: 14px 28px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  margin: 16px 0;
`;

const dividerStyle = `
  border: none;
  border-top: 1px solid #EBF0F5;
  margin: 24px 0;
`;

const footerStyle = `
  background: #F5F7FA;
  padding: 24px 40px;
  text-align: center;
  border-top: 1px solid #E2E8F0;
`;

const footerTextStyle = `
  color: #8A96A3;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
`;

function emailWrapper(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SOPY a CHINA</title>
</head>
<body style="margin:0;padding:20px;background:#EBF0F5;">
  <div style="${baseStyle}">
    <div style="${headerStyle}">
      <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto; text-align: left;">
        <tr>
          <td style="padding-right: 12px; vertical-align: middle;">
            <div style="background-color: #2563eb; width: 34px; height: 34px; border-radius: 7px; text-align: center; line-height: 34px; font-weight: 800; color: #ffffff; font-size: 18px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">S</div>
          </td>
          <td style="vertical-align: middle;">
            <p style="color: #ffffff; font-size: 19px; font-weight: 700; letter-spacing: -0.3px; margin: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1;">
              SOPY<span style="color: #C79A3B; margin: 0 1px;">a</span><span style="color: #3b82f6;">CHINA</span>
            </p>
            <p style="${taglineStyle}">Source. Verify. Ship.</p>
          </td>
        </tr>
      </table>
    </div>
    <div style="${bodyStyle}">
      ${content}
    </div>
    <div style="${footerStyle}">
      <p style="${footerTextStyle}">
        © ${new Date().getFullYear()} SOPY a CHINA. All rights reserved.<br>
        This email was sent from an automated system. Please do not reply directly.
      </p>
    </div>
  </div>
</body>
</html>`;
}

export function sourcingInquiryReceivedTemplate(data: {
  buyerName: string;
  trackingId: string;
  product: string;
  quantity: string;
  destination: string;
  timeline: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = 'Inquiry Received – SOPY a CHINA';
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Sourcing Inquiry Received</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      Thank you for submitting your sourcing request.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Your Tracking ID</p>
      <p style="${trackingIdStyle}">${data.trackingId}</p>
    </div>
    <p style="${textStyle}"><strong>Inquiry Details:</strong></p>
    <p style="${textStyle}">
      <strong>Product Requested:</strong> ${data.product}<br>
      <strong>Quantity:</strong> ${data.quantity}<br>
      <strong>Delivery Destination:</strong> ${data.destination}<br>
      <strong>Expected Quotation Timeline:</strong> ${data.timeline}
    </p>
    <p style="${textStyle}">
      Our sourcing team will verify supplier pricing, availability, and shipping options before issuing your quotation.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      Track Your Inquiry
    </a>
    <hr style="${dividerStyle}">
    <p style="${textStyle}">
      If you have any questions, feel free to reply to this email or contact us directly.
    </p>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function inspectionInquiryReceivedTemplate(data: {
  buyerName: string;
  trackingId: string;
  factoryName: string;
  factoryAddress: string;
  inspectionScope: string;
  preferredDate: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = 'Factory Inspection Request Received – SOPY a CHINA';
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Inspection Request Received</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      Thank you for submitting your inspection request.
    </p>
    <p style="${textStyle}">
      We have received your request and our inspection team will review the details and prepare a service quotation.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Your Tracking ID</p>
      <p style="${trackingIdStyle}">${data.trackingId}</p>
    </div>
    <p style="${textStyle}"><strong>Inquiry Details:</strong></p>
    <p style="${textStyle}">
      <strong>Factory / Supplier Name:</strong> ${data.factoryName}<br>
      <strong>Factory Address:</strong> ${data.factoryAddress}<br>
      <strong>Inspection Scope:</strong> ${data.inspectionScope}<br>
      <strong>Preferred Inspection Date:</strong> ${data.preferredDate}
    </p>
    <p style="${textStyle}">
      Our team will review the factory location, inspection requirements, travel logistics, and reporting scope before issuing a quotation.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      Track Your Request
    </a>
    <hr style="${dividerStyle}">
    <p style="${textStyle}">
      If you have any questions, feel free to reply to this email or contact us directly.
    </p>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function travelInquiryReceivedTemplate(data: {
  buyerName: string;
  trackingId: string;
  applicantName: string;
  travelPurpose: string;
  travelDate: string;
  destinationCity: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = 'Travel Assistance Request Received – SOPY a CHINA';
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Travel Request Received</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      Thank you for contacting SOPY a CHINA regarding your travel requirements.
    </p>
    <p style="${textStyle}">
      We have received your request and our travel support team will review your information.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Your Tracking ID</p>
      <p style="${trackingIdStyle}">${data.trackingId}</p>
    </div>
    <p style="${textStyle}"><strong>Inquiry Details:</strong></p>
    <p style="${textStyle}">
      <strong>Applicant Name:</strong> ${data.applicantName}<br>
      <strong>Travel Purpose:</strong> ${data.travelPurpose}<br>
      <strong>Planned Travel Date:</strong> ${data.travelDate}<br>
      <strong>Destination City:</strong> ${data.destinationCity}
    </p>
    <p style="${textStyle}">
      Our travel team will review your requirements and prepare the next steps for your travel assistance process.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      Track Your Request
    </a>
    <hr style="${dividerStyle}">
    <p style="${textStyle}">
      If you have any questions, feel free to reply to this email or contact us directly.
    </p>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function inquiryReceivedTemplate(data: {
  buyerName: string;
  trackingId: string;
  product: string;
  quantity: string;
  appUrl: string;
}): { subject: string; html: string } {
  return sourcingInquiryReceivedTemplate({
    buyerName: data.buyerName,
    trackingId: data.trackingId,
    product: data.product,
    quantity: data.quantity,
    destination: 'Lagos, Nigeria',
    timeline: '2–3 business days',
    appUrl: data.appUrl
  });
}

export function quotationReadyTemplate(data: {
  buyerName: string;
  trackingId: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = 'Your Quotation Is Ready – SOPY a CHINA';
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Your Quotation Is Ready</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      We have completed our price verification and your quotation is now ready. Please log in to your inquiry tracker to view the details.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Tracking ID</p>
      <p style="${trackingIdStyle}">${data.trackingId}</p>
    </div>
    <p style="${textStyle}">
      Visit the tracking page to review your quotation. Once confirmed, we will proceed with the next steps of the sourcing process.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      View Quotation Details
    </a>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function invoiceSentTemplate(data: {
  buyerName: string;
  trackingId: string;
  invoiceNumber: string;
  totalAmount: string;
  dueDate?: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = `Invoice ${data.invoiceNumber} – SOPY a CHINA`;
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Invoice Issued</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      Please find below your invoice details for your recent order through SOPY a CHINA.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Invoice Number</p>
      <p style="color:#0F2747;font-size:20px;font-weight:700;margin:0;">${data.invoiceNumber}</p>
      <p style="color:#617182;font-size:13px;margin:8px 0 0;">Total Amount: <strong style="color:#10233E;">${data.totalAmount}</strong></p>
      ${data.dueDate ? `<p style="color:#617182;font-size:13px;margin:4px 0 0;">Due Date: <strong style="color:#10233E;">${data.dueDate}</strong></p>` : ''}
    </div>
    <p style="${textStyle}">
      You can view your invoice details and payment information through your tracking portal.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      View Invoice & Payment Details
    </a>
    <hr style="${dividerStyle}">
    <p style="${textStyle}">
      If you have any questions about this invoice, please contact our team.
    </p>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function paymentConfirmedTemplate(data: {
  buyerName: string;
  trackingId: string;
  invoiceNumber: string;
  amount: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = 'Payment Confirmed – SOPY a CHINA';
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Payment Confirmed ✓</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      We have confirmed receipt of your payment. Your order is now proceeding to the sourcing stage.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Payment Reference</p>
      <p style="color:#1F6B4F;font-size:20px;font-weight:700;margin:0;">${data.invoiceNumber}</p>
      <p style="color:#617182;font-size:13px;margin:8px 0 0;">Amount: <strong style="color:#10233E;">${data.amount}</strong></p>
    </div>
    <p style="${textStyle}">
      Our team will keep you updated as we progress through the sourcing and shipping stages.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      Track Order Progress
    </a>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function shipmentUpdateTemplate(data: {
  buyerName: string;
  trackingId: string;
  updateTitle: string;
  updateDescription?: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = `Shipment Update: ${data.updateTitle} – SOPY a CHINA`;
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Shipment Update</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      We have a new update regarding your shipment.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="color:#10233E;font-size:16px;font-weight:700;margin:0 0 8px;">${data.updateTitle}</p>
      ${data.updateDescription ? `<p style="color:#617182;font-size:14px;margin:0;">${data.updateDescription}</p>` : ''}
    </div>
    <p style="${textStyle}">
      Visit your tracking page to see the full timeline and all updates.
    </p>
    <a href="${data.appUrl}/tracking?id=${data.trackingId}" style="${ctaButtonStyle}">
      View Full Tracking
    </a>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}

export function deliveryCompletedTemplate(data: {
  buyerName: string;
  trackingId: string;
  appUrl: string;
}): { subject: string; html: string } {
  const subject = 'Delivery Completed – SOPY a CHINA';
  const html = emailWrapper(`
    <h2 style="${headingStyle}">Delivery Completed 🎉</h2>
    <p style="${textStyle}">Dear ${data.buyerName},</p>
    <p style="${textStyle}">
      We are pleased to confirm that your order has been delivered successfully. Thank you for choosing SOPY a CHINA for your sourcing needs.
    </p>
    <div style="${trackingBoxStyle}">
      <p style="${trackingLabelStyle}">Tracking ID</p>
      <p style="${trackingIdStyle}">${data.trackingId}</p>
      <p style="color:#1F6B4F;font-size:14px;font-weight:600;margin:8px 0 0;">✓ Delivered</p>
    </div>
    <p style="${textStyle}">
      We hope your experience with us was excellent. We look forward to supporting your future sourcing needs from China.
    </p>
    <a href="${data.appUrl}/contact" style="${ctaButtonStyle}">
      Submit a New Inquiry
    </a>
    <p style="${textStyle}">
      Best regards,<br>
      <strong>The SOPY a CHINA Team</strong>
    </p>
  `);
  return { subject, html };
}
