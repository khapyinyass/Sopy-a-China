// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { InquiryStatus } from '@prisma/client';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateTrackingId(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let random = '';
  for (let i = 0; i < 6; i++) {
    random += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SOPY-${year}-${random}`;
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `SOPY-INV-${year}${month}-${random}`;
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusLabel(status: InquiryStatus): string {
  const labels: Record<InquiryStatus, string> = {
    RECEIVED: 'Inquiry Received',
    UNDER_REVIEW: 'Under Review',
    PRICE_VERIFICATION: 'Price Verification',
    QUOTATION_READY: 'Quote Sent',
    AWAITING_CONFIRMATION: 'Quote Sent',
    INVOICE_SENT: 'Quote Sent',
    PAYMENT_RECEIVED: 'Payment Received',
    SOURCING_IN_PROGRESS: 'Purchasing',
    GOODS_PURCHASED: 'Warehouse',
    SHIPMENT_IN_PROGRESS: 'In Transit',
    DELIVERED: 'Ready for Pickup',
    CLOSED: 'Delivered',
    CANCELLED: 'Cancelled',

    // Factory Inspection
    INSPECTION_REQUESTED: 'Inspection Requested',
    INSPECTION_SCHEDULED: 'Inspection Scheduled',
    INSPECTION_IN_PROGRESS: 'Audit in Progress',
    INSPECTION_REPORT_READY: 'Report Ready',
    INSPECTION_COMPLETED: 'Inspection Completed',

    // Travel Assistance
    TRAVEL_REQUESTED: 'Travel Requested',
    TRAVEL_REVIEWING: 'Travel Reviewing',
    TRAVEL_ITINERARY_PROPOSED: 'Itinerary Proposed',
    TRAVEL_INVITATION_SENT: 'PU Invitation Sent',
    TRAVEL_ARRANGEMENTS_CONFIRMED: 'Arrangements Confirmed',
    TRAVEL_COMPLETED: 'Travel Completed',
  };
  return labels[status] || status;
}

export function getStatusStep(status: InquiryStatus): number {
  const steps: Record<InquiryStatus, number> = {
    RECEIVED: 1,
    UNDER_REVIEW: 2,
    PRICE_VERIFICATION: 3,
    QUOTATION_READY: 4,
    AWAITING_CONFIRMATION: 4,
    INVOICE_SENT: 4,
    PAYMENT_RECEIVED: 5,
    SOURCING_IN_PROGRESS: 6,
    GOODS_PURCHASED: 7,
    SHIPMENT_IN_PROGRESS: 8,
    DELIVERED: 9,
    CLOSED: 10,
    CANCELLED: 0,

    // Factory Inspection
    INSPECTION_REQUESTED: 1,
    INSPECTION_SCHEDULED: 3,
    INSPECTION_IN_PROGRESS: 5,
    INSPECTION_REPORT_READY: 8,
    INSPECTION_COMPLETED: 10,

    // Travel Assistance
    TRAVEL_REQUESTED: 1,
    TRAVEL_REVIEWING: 3,
    TRAVEL_ITINERARY_PROPOSED: 5,
    TRAVEL_INVITATION_SENT: 7,
    TRAVEL_ARRANGEMENTS_CONFIRMED: 9,
    TRAVEL_COMPLETED: 10,
  };
  return steps[status] || 0;
}

export function getStatusColor(status: InquiryStatus): string {
  const colors: Record<InquiryStatus, string> = {
    RECEIVED: 'bg-blue-50 text-blue-700 border-blue-200',
    UNDER_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    PRICE_VERIFICATION: 'bg-amber-50 text-amber-700 border-amber-200',
    QUOTATION_READY: 'bg-violet-50 text-violet-700 border-violet-200',
    AWAITING_CONFIRMATION: 'bg-orange-50 text-orange-700 border-orange-200',
    INVOICE_SENT: 'bg-purple-50 text-purple-700 border-purple-200',
    PAYMENT_RECEIVED: 'bg-teal-50 text-teal-700 border-teal-200',
    SOURCING_IN_PROGRESS: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    GOODS_PURCHASED: 'bg-sky-50 text-sky-700 border-sky-200',
    SHIPMENT_IN_PROGRESS: 'bg-blue-50 text-blue-800 border-blue-300',
    DELIVERED: 'bg-green-50 text-green-700 border-green-200',
    CLOSED: 'bg-gray-50 text-gray-600 border-gray-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200',

    // Factory Inspection
    INSPECTION_REQUESTED: 'bg-blue-50 text-blue-700 border-blue-200',
    INSPECTION_SCHEDULED: 'bg-amber-50 text-amber-700 border-amber-200',
    INSPECTION_IN_PROGRESS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    INSPECTION_REPORT_READY: 'bg-violet-50 text-violet-700 border-violet-200',
    INSPECTION_COMPLETED: 'bg-green-50 text-green-700 border-green-200',

    // Travel Assistance
    TRAVEL_REQUESTED: 'bg-blue-50 text-blue-700 border-blue-200',
    TRAVEL_REVIEWING: 'bg-amber-50 text-amber-700 border-amber-200',
    TRAVEL_ITINERARY_PROPOSED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    TRAVEL_INVITATION_SENT: 'bg-violet-50 text-violet-700 border-violet-200',
    TRAVEL_ARRANGEMENTS_CONFIRMED: 'bg-teal-50 text-teal-700 border-teal-200',
    TRAVEL_COMPLETED: 'bg-green-50 text-green-700 border-green-200',
  };
  return colors[status] || 'bg-gray-50 text-gray-600 border-gray-200';
}

export function getPaymentStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Payment Pending',
    PARTIALLY_PAID: 'Partially Paid',
    PAID: 'Paid',
    OVERDUE: 'Overdue',
    CANCELLED: 'Cancelled',
  };
  return labels[status] || status;
}

export function getPaymentStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    PARTIALLY_PAID: 'bg-blue-50 text-blue-700 border-blue-200',
    PAID: 'bg-green-50 text-green-700 border-green-200',
    OVERDUE: 'bg-red-50 text-red-700 border-red-200',
    CANCELLED: 'bg-gray-50 text-gray-600 border-gray-200',
  };
  return colors[status] || 'bg-gray-50 text-gray-600 border-gray-200';
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .trim();
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}
