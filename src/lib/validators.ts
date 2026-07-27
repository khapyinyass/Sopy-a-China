// src/lib/validators.ts
import { z } from 'zod';

export const inquirySchema = z.object({
  // Contact
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  companyName: z.string().max(150).optional(),
  email: z.string().email('Please enter a valid email address'),
  whatsapp: z.string().max(20).optional(),
  country: z.string().optional().default('Nigeria'),

  // Product
  productRequired: z.string().min(3, 'Please describe the product you need').max(500),
  quantity: z.string().min(1, 'Please specify the quantity').max(100),
  qualityGrade: z.string().max(200).optional(),
  packagingPreference: z.string().max(200).optional(),
  additionalNotes: z.string().max(1000).optional(),

  // Destination & delivery
  destinationCountry: z.string().max(100).optional().default('Nigeria'),
  destinationCity: z.string().max(100).optional(),
  destinationState: z.string().max(100).optional(),
  destinationAddress: z.string().max(300).optional(),
  destinationPort: z.string().max(200).optional(),
  preferredShipping: z.string().max(50).optional(),
  deliveryType: z.string().max(50).optional(),
  orderUrgency: z.string().max(50).optional(),
  orderPurpose: z.string().max(100).optional(),
  logisticsNotes: z.string().max(500).optional(),

  // Timeline
  targetTimeline: z.string().max(100).optional(),

  // Terms
  termsAccepted: z.boolean().optional().default(false),
});

export type InquiryFormData = z.infer<typeof inquirySchema>;

export const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
export type AdminLoginData = z.infer<typeof adminLoginSchema>;

export const updateInquirySchema = z.object({
  status: z.enum([
    'RECEIVED','UNDER_REVIEW','PRICE_VERIFICATION','QUOTATION_READY',
    'AWAITING_CONFIRMATION','INVOICE_SENT','PAYMENT_RECEIVED',
    'SOURCING_IN_PROGRESS','GOODS_PURCHASED','SHIPMENT_IN_PROGRESS',
    'DELIVERED','CLOSED','CANCELLED',
    'INSPECTION_REQUESTED','INSPECTION_SCHEDULED','INSPECTION_IN_PROGRESS',
    'INSPECTION_REPORT_READY','INSPECTION_COMPLETED',
    'TRAVEL_REQUESTED','TRAVEL_REVIEWING','TRAVEL_ITINERARY_PROPOSED',
    'TRAVEL_INVITATION_SENT','TRAVEL_ARRANGEMENTS_CONFIRMED','TRAVEL_COMPLETED'
  ]),
  adminNotes: z.string().max(2000).optional(),
  buyerNotes: z.string().max(2000).optional(),
  statusNote: z.string().max(500).optional(),
  visibleToBuyer: z.boolean().optional().default(true),
});
export type UpdateInquiryData = z.infer<typeof updateInquirySchema>;

export const invoiceSchema = z.object({
  inquiryId: z.string(),
  buyerName: z.string().min(2),
  product: z.string().min(2),
  quantity: z.string().min(1),
  unitPrice: z.number().min(0),
  packagingCost: z.number().min(0).optional(),
  sourcingFee: z.number().min(0).optional(),
  inlandTransportCost: z.number().min(0).optional(),
  shippingCost: z.number().min(0).optional(),
  otherCharges: z.number().min(0).optional(),
  totalAmount: z.number().positive('Total amount must be positive'),
  currency: z.string().default('USD'),
  paymentStatus: z.enum(['PENDING','PARTIALLY_PAID','PAID','OVERDUE','CANCELLED']).default('PENDING'),
  dueDate: z.string().optional(),
  notes: z.string().max(1000).optional(),
  bankDetails: z.string().max(1000).optional(),
  shippingNotes: z.string().max(500).optional(),
  shippingEstimateStatus: z.string().optional().default('estimated'),
});
export type InvoiceFormData = z.infer<typeof invoiceSchema>;

export const shipmentUpdateSchema = z.object({
  inquiryId: z.string(),
  title: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  location: z.string().max(200).optional(),
  stage: z.string().max(100).optional(),
  visibleToBuyer: z.boolean().default(true),
});
export type ShipmentUpdateData = z.infer<typeof shipmentUpdateSchema>;

export const trackingSchema = z.object({
  trackingId: z.string().min(3).max(50),
});
export type TrackingFormData = z.infer<typeof trackingSchema>;

export const travelInquirySchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  companyName: z.string().max(150).optional(),
  email: z.string().email('Please enter a valid email address'),
  whatsapp: z.string().max(20).optional(),
  country: z.string().optional().default('Nigeria'),

  travelStartDate: z.string().min(1, 'Please specify travel start date'),
  travelEndDate: z.string().min(1, 'Please specify travel end date'),
  travelPassportNumber: z.string().min(5, 'Passport number must be specified').max(50),
  travelDestinationCities: z.string().min(2, 'Please specify destination cities').max(300),
  travelVisaRequired: z.boolean().default(false),
  travelAdmissionAssistance: z.boolean().optional().default(false),
  travelUploadedDocs: z.array(z.string()).optional(),
  additionalNotes: z.string().max(1000).optional(),
  termsAccepted: z.boolean().optional().default(false),
});
export type TravelInquiryData = z.infer<typeof travelInquirySchema>;

export const inspectionInquirySchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  companyName: z.string().max(150).optional(),
  email: z.string().email('Please enter a valid email address'),
  whatsapp: z.string().max(20).optional(),
  country: z.string().optional().default('Nigeria'),

  factoryName: z.string().min(2, 'Please specify the factory name').max(200),
  factoryAddress: z.string().min(5, 'Please specify the factory address').max(400),
  factoryContactPerson: z.string().max(100).optional(),
  factoryContactPhone: z.string().max(50).optional(),
  inspectionScope: z.enum(['BASIC', 'FULL', 'CUSTOM']).default('BASIC'),
  inspectionUploadedDocs: z.array(z.string()).optional(),
  additionalNotes: z.string().max(1000).optional(),
  termsAccepted: z.boolean().optional().default(false),
});
export type InspectionInquiryData = z.infer<typeof inspectionInquirySchema>;
