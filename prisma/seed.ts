// prisma/seed.ts
import { PrismaClient, InquiryStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'SopyChina2026!', 12);
  const admin = await prisma.adminUser.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@sopyachina.com' },
    update: {},
    create: { email: process.env.ADMIN_EMAIL || 'admin@sopyachina.com', password: hashedPassword, name: 'SOPY a CHINA Admin', role: 'admin' },
  });
  console.log('✅ Admin user:', admin.email);

  // Demo customer
  const customer = await prisma.customer.upsert({
    where: { email: 'ahmed@alrashidtrading.ae' },
    update: {},
    create: { email: 'ahmed@alrashidtrading.ae', fullName: 'Ahmed Al-Rashid', companyName: 'Al-Rashid Trading Co.', whatsapp: '+971501234567', country: 'United Arab Emirates' },
  });
  console.log('✅ Demo customer created');

  // Sample inquiry with all new fields
  const sampleInquiry = await prisma.inquiry.upsert({
    where: { trackingId: 'SOPY-2026-DEMO01' },
    update: {},
    create: {
      trackingId: 'SOPY-2026-DEMO01',
      customerId: customer.id,
      fullName: 'Ahmed Al-Rashid',
      companyName: 'Al-Rashid Trading Co.',
      email: 'ahmed@alrashidtrading.ae',
      whatsapp: '+971501234567',
      country: 'United Arab Emirates',
      productRequired: 'Smart Home Automation Electronics',
      quantity: '5000 Units',
      qualityGrade: 'AQL 1.5, Premium CE Certified',
      packagingPreference: 'Custom Retail Box with SOPY Logo',
      destinationCountry: 'United Arab Emirates',
      destinationCity: 'Dubai',
      destinationState: 'Dubai Emirate',
      destinationPort: 'Jebel Ali Port',
      preferredShipping: 'Sea Freight',
      deliveryType: 'Port Delivery',
      orderUrgency: 'Standard',
      orderPurpose: 'Commercial Import',
      targetTimeline: 'Within 60 days',
      additionalNotes: 'Require CE declaration, factory audit report, and battery safety MSDS certificates.',
      termsAccepted: true,
      termsAcceptedAt: new Date('2026-01-10T09:00:00Z'),
      status: InquiryStatus.INVOICE_SENT,
      adminNotes: 'Verified Shenzhen supplier confirmed pricing. Invoice issued with estimated shipping.',
      buyerNotes: 'Your quotation has been prepared and invoice sent to your email.',
      statusHistory: {
        create: [
          { status: InquiryStatus.RECEIVED, note: 'Inquiry received and logged.', visibleToBuyer: true, createdAt: new Date('2026-01-10T09:00:00Z') },
          { status: InquiryStatus.UNDER_REVIEW, note: 'Our team in Shenzhen is reviewing your inquiry.', visibleToBuyer: true, createdAt: new Date('2026-01-10T11:00:00Z') },
          { status: InquiryStatus.PRICE_VERIFICATION, note: 'Verifying current market pricing with direct Shenzhen manufacturers.', visibleToBuyer: true, createdAt: new Date('2026-01-11T09:00:00Z') },
          { status: InquiryStatus.QUOTATION_READY, note: 'Quotation prepared with shipping estimate from Yantian to Jebel Ali Port.', visibleToBuyer: true, createdAt: new Date('2026-01-12T14:00:00Z') },
          { status: InquiryStatus.INVOICE_SENT, note: 'Invoice sent including estimated sea freight and customs clearance.', visibleToBuyer: true, createdAt: new Date('2026-01-13T10:00:00Z') },
        ],
      },
      invoice: {
        create: {
          invoiceNumber: 'SOPY-INV-2026-001',
          buyerName: 'Ahmed Al-Rashid',
          product: 'Smart Home Automation Electronics – Premium CE Certified',
          quantity: '5000 Units',
          unitPrice: 12.50,
          packagingCost: 400,
          sourcingFee: 300,
          shippingCost: 1200,
          totalAmount: 8150,
          currency: 'USD',
          paymentStatus: PaymentStatus.PENDING,
          dueDate: new Date('2026-02-15T00:00:00Z'),
          notes: 'Payment to be made via bank transfer. Details below.',
          shippingNotes: 'Shipping cost is estimated based on sea freight to Jebel Ali Port. Final cost will be confirmed before dispatch if carrier rates change.',
          shippingEstimateStatus: 'estimated',
          bankDetails: 'Bank: Industrial and Commercial Bank of China (ICBC)\nAccount: 6222021202003847291\nSWIFT: ICBCCNBJ',
          sentAt: new Date('2026-01-13T10:05:00Z'),
        },
      },
    },
  });
  console.log('✅ Sample inquiry created:', sampleInquiry.trackingId);

  // Email templates
  for (const t of [
    { name: 'inquiry_received', subject: 'Your Inquiry Has Been Received – SOPY a CHINA', body: 'inquiry_received_template' },
    { name: 'quotation_ready', subject: 'Your Quotation Is Ready – SOPY a CHINA', body: 'quotation_ready_template' },
    { name: 'invoice_sent', subject: 'Invoice for Your Order – SOPY a CHINA', body: 'invoice_sent_template' },
    { name: 'payment_confirmed', subject: 'Payment Confirmed – SOPY a CHINA', body: 'payment_confirmed_template' },
    { name: 'shipment_update', subject: 'Shipment Update – SOPY a CHINA', body: 'shipment_update_template' },
    { name: 'delivery_completed', subject: 'Delivery Completed – SOPY a CHINA', body: 'delivery_completed_template' },
  ]) {
    await prisma.emailTemplate.upsert({ where: { name: t.name }, update: {}, create: t });
  }
  console.log('✅ Email templates seeded');

  // Settings
  for (const s of [
    { key: 'company_name', value: 'SOPY a CHINA' },
    { key: 'company_email', value: 'hello.sopyachina@gmail.com' },
    { key: 'company_whatsapp', value: '+86 139 5795 8888' },
    { key: 'company_address', value: 'Shenzhen, China' },
    { key: 'bank_name', value: 'Industrial and Commercial Bank of China' },
    { key: 'bank_account', value: '6222021202003847291' },
    { key: 'bank_swift', value: 'ICBCCNBJ' },
    { key: 'website_service_fee', value: '1500' },
    { key: 'partner_profit_percentage', value: '15' },
    { key: 'company_profit_percentage', value: '85' },
  ]) {
    await prisma.settings.upsert({ where: { key: s.key }, update: {}, create: s });
  }
  console.log('✅ Settings seeded');

  // Default site images
  for (const img of [
    { key: 'homepage_hero', label: 'Homepage Hero Background', url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1800&q=80', description: 'Background image behind homepage hero section' },
    { key: 'homepage_mission', label: 'Homepage Mission Image', url: 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=900&q=85', description: 'Image beside Professional Sourcing Support section' },
    { key: 'homepage_banner', label: 'Homepage Mid-page Banner', url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1800&q=85', description: 'Full-width banner image in the middle of homepage' },
    { key: 'about_mission', label: 'About Page Mission Image', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=85', description: 'Image beside mission text on About page' },
    { key: 'quality_inspection', label: 'Quality Page Inspection Image', url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=85', description: 'Factory quality inspection image on Quality page' },
    { key: 'category_agricultural', label: 'Category - Consumer Electronics', url: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=700&q=85', description: 'Consumer electronics category image' },
    { key: 'category_natural', label: 'Category - Industrial Machinery', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=700&q=85', description: 'Industrial machinery category image' },
    { key: 'category_processed', label: 'Category - Apparel & Fashion', url: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=700&q=85', description: 'Apparel and fashion category image' },
    { key: 'category_textiles', label: 'Category - Home & Garden', url: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=700&q=85', description: 'Home and garden category image' },
  ]) {
    await prisma.siteImage.upsert({ where: { key: img.key }, update: {}, create: img });
  }
  console.log('✅ Site images seeded');

  console.log('\n🎉 Seeding complete!');
  console.log(`\n📋 Demo credentials:\n   Email: ${admin.email}\n   Password: ${process.env.ADMIN_PASSWORD || 'SopyChina2026!'}`);
  console.log('\n🔍 Demo tracking ID: SOPY-2026-DEMO01');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
