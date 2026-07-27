// src/types/index.ts
import type {
  Inquiry, InquiryStatusHistory, Invoice, PaymentRecord,
  ShipmentUpdate, EmailLog, InquiryStatus, PaymentStatus,
  Customer, EvidenceImage, SiteImage,
} from '@prisma/client';

export type {
  Inquiry, InquiryStatusHistory, Invoice, PaymentRecord,
  ShipmentUpdate, EmailLog, InquiryStatus, PaymentStatus,
  Customer, EvidenceImage, SiteImage,
};

export type InquiryWithRelations = Inquiry & {
  statusHistory: InquiryStatusHistory[];
  invoice: (Invoice & { paymentRecords: PaymentRecord[] }) | null;
  shipmentUpdates: ShipmentUpdate[];
  emailLogs: EmailLog[];
  customer?: Customer | null;
  evidenceImages?: EvidenceImage[];
  customerHistory?: Array<{ id: string; trackingId: string; status: string; productRequired: string; createdAt: Date | string }>;
  totalOrdersByCustomer?: number;
  isReturningCustomer?: boolean;
};

export type InquiryListItem = Inquiry & {
  invoice: Pick<Invoice, 'paymentStatus' | 'totalAmount' | 'currency'> | null;
  customer?: Pick<Customer, 'id'> | null;
  _count: { statusHistory: number; emailLogs: number };
};

export interface DashboardStats {
  totalInquiries: number;
  underReview: number;
  quotationsPending: number;
  invoicesSent: number;
  paymentsReceived: number;
  ordersInProgress: number;
  delivered: number;
  recentInquiries: InquiryListItem[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export const INQUIRY_STATUSES = [
  { value: 'RECEIVED', label: 'Inquiry Received' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'PRICE_VERIFICATION', label: 'Price Verification' },
  { value: 'QUOTATION_READY', label: 'Quotation Ready' },
  { value: 'AWAITING_CONFIRMATION', label: 'Awaiting Confirmation' },
  { value: 'INVOICE_SENT', label: 'Invoice Sent' },
  { value: 'PAYMENT_RECEIVED', label: 'Payment Received' },
  { value: 'SOURCING_IN_PROGRESS', label: 'Sourcing In Progress' },
  { value: 'GOODS_PURCHASED', label: 'Goods Purchased' },
  { value: 'SHIPMENT_IN_PROGRESS', label: 'Shipment In Progress' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'CANCELLED', label: 'Cancelled' },

  // Factory Inspection specific
  { value: 'INSPECTION_REQUESTED', label: 'Inspection Requested' },
  { value: 'INSPECTION_SCHEDULED', label: 'Inspection Scheduled' },
  { value: 'INSPECTION_IN_PROGRESS', label: 'Inspection In Progress' },
  { value: 'INSPECTION_REPORT_READY', label: 'Inspection Report Ready' },
  { value: 'INSPECTION_COMPLETED', label: 'Inspection Completed' },

  // Travel Assistance specific
  { value: 'TRAVEL_REQUESTED', label: 'Travel Requested' },
  { value: 'TRAVEL_REVIEWING', label: 'Travel Reviewing' },
  { value: 'TRAVEL_ITINERARY_PROPOSED', label: 'Itinerary Proposed' },
  { value: 'TRAVEL_INVITATION_SENT', label: 'Invitation PU Letter Sent' },
  { value: 'TRAVEL_ARRANGEMENTS_CONFIRMED', label: 'Arrangements Confirmed' },
  { value: 'TRAVEL_COMPLETED', label: 'Travel Completed' },
] as const;

export const COUNTRIES = [
  'United Arab Emirates','Saudi Arabia','Qatar','Kuwait','Bahrain','Oman',
  'United Kingdom','Germany','France','Netherlands','Belgium','Italy','Spain',
  'United States','Canada','China','India','Japan','South Korea','Singapore',
  'Malaysia','Indonesia','Ghana','Kenya','South Africa','Egypt','Morocco','Other',
];

export const CURRENCIES = ['USD','EUR','GBP','AED','SAR','NGN'];

export const SHIPPING_METHODS = [
  { value: 'Sea Freight', label: 'Sea Freight (FCL/LCL)' },
  { value: 'Air Freight', label: 'Air Freight' },
  { value: 'Road Transport', label: 'Road / Land Transport' },
  { value: 'Not Sure', label: 'Not Sure — Please Advise' },
];

export const DELIVERY_TYPES = [
  { value: 'Port Delivery', label: 'Port Delivery (I arrange pickup)' },
  { value: 'Door Delivery', label: 'Door / Warehouse Delivery' },
  { value: 'Not Sure', label: 'Not Sure — Please Advise' },
];

export const ORDER_URGENCY = [
  { value: 'Standard', label: 'Standard (no rush)' },
  { value: 'Urgent', label: 'Urgent — as soon as possible' },
  { value: 'Flexible', label: 'Flexible — no fixed deadline' },
];

export const ORDER_PURPOSE = [
  { value: 'Commercial Import', label: 'Commercial Import / Resale' },
  { value: 'Wholesale', label: 'Wholesale Distribution' },
  { value: 'Retail', label: 'Retail Use' },
  { value: 'Manufacturing', label: 'Manufacturing / Processing' },
  { value: 'Business Use', label: 'Business / Internal Use' },
  { value: 'Personal Use', label: 'Personal Use' },
  { value: 'Other', label: 'Other' },
];

export const SITE_IMAGE_KEYS: { key: string; label: string; description: string; fallback: string }[] = [
  { key: 'homepage_hero', label: 'Homepage Hero Image', description: 'Background/main image for the homepage hero section', fallback: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1800&q=80' },
  { key: 'homepage_mission', label: 'Homepage Verification Banner', description: 'Verification section image on the homepage', fallback: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=900&q=85' },
  { key: 'homepage_trust', label: 'Homepage Trust Section Image', description: 'Image for the trust section on the homepage', fallback: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&q=85' },
  { key: 'homepage_features', label: 'Homepage Feature Image', description: 'Feature highlight section image on the homepage', fallback: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=85' },
  { key: 'homepage_banner', label: 'Homepage Promotional Banner', description: 'Mid-page promotional banner image on the homepage', fallback: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=1800&q=85' },
  { key: 'about_mission', label: 'About Page – Mission Image', description: 'Image beside mission text on About page', fallback: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=85' },
  { key: 'quality_inspection', label: 'Quality Page – Inspection Image', description: 'Factory quality inspection image on Quality page', fallback: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=85' },
  { key: 'category_agricultural', label: 'Category – Consumer Electronics', description: 'Image for consumer electronics category', fallback: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=700&q=85' },
  { key: 'category_natural', label: 'Category – Industrial Machinery', description: 'Image for industrial machinery category', fallback: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=700&q=85' },
  { key: 'category_processed', label: 'Category – Apparel & Fashion', description: 'Image for apparel and fashion category', fallback: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=700&q=85' },
  { key: 'category_textiles', label: 'Category – Home & Garden', description: 'Image for home and garden category', fallback: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=700&q=85' },
];
