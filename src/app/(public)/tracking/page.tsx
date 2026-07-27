// src/app/(public)/tracking/page.tsx
'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { trackingSchema, type TrackingFormData } from '@/lib/validators';
import {
  getStatusLabel, getStatusColor, getStatusStep,
  getPaymentStatusColor, getPaymentStatusLabel,
  formatDate, formatDateTime, formatCurrency,
} from '@/lib/utils';
import type { InquiryWithRelations } from '@/types';
import Image from 'next/image';
import {
  Search, CheckCircle2, Clock, Package, TruckIcon, FileText,
  CreditCard, MapPin, ChevronRight, RefreshCw, AlertCircle, ArrowRight, ImageIcon,
  ExternalLink, Trash2, Eye, EyeOff, Calendar, Plane, HardHat
} from 'lucide-react';

const TOTAL_STEPS = 10;

const statusIcons: Record<string, React.ElementType> = {
  RECEIVED: Clock, UNDER_REVIEW: Search, PRICE_VERIFICATION: RefreshCw,
  QUOTATION_READY: FileText, AWAITING_CONFIRMATION: Clock, INVOICE_SENT: FileText,
  PAYMENT_RECEIVED: CreditCard, SOURCING_IN_PROGRESS: Package, GOODS_PURCHASED: Package,
  SHIPMENT_IN_PROGRESS: TruckIcon, DELIVERED: CheckCircle2, CLOSED: CheckCircle2, CANCELLED: AlertCircle,
};

function TrackingContent() {
  const searchParams = useSearchParams();
  const [inquiry, setInquiry] = useState<InquiryWithRelations | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [websiteServiceFee, setWebsiteServiceFee] = useState<number>(1500);
  const [activeGateway, setActiveGateway] = useState<string>('paystack');

  // Simulated billing states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'details' | 'authenticating' | 'success'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank' | 'ussd'>('card');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<TrackingFormData>({
    resolver: zodResolver(trackingSchema),
  });

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) { setValue('trackingId', id); fetchTracking(id); }
  }, [searchParams]);

  const fetchTracking = async (id: string) => {
    setLoading(true); setError(''); setSearched(true);
    try {
      const res = await fetch(`/api/tracking/${encodeURIComponent(id.trim().toUpperCase())}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Not found');
      setInquiry(json.data);
      if (json.websiteServiceFee !== undefined) {
        setWebsiteServiceFee(json.websiteServiceFee);
      }
      if (json.activeGateway !== undefined) {
        setActiveGateway(json.activeGateway);
      }
    } catch (err) {
      setInquiry(null);
      setError(err instanceof Error ? err.message : 'Tracking ID not found');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: TrackingFormData) => fetchTracking(data.trackingId);
  const currentStep = inquiry ? getStatusStep(inquiry.status) : 0;

  // Filter evidence images for specific vaults
  const getTravelDocs = () => {
    if (!inquiry) return [];
    return (inquiry.evidenceImages || []).filter(img => img.stage === 'TRAVEL_DOCUMENT');
  };

  const getInspectionReports = () => {
    if (!inquiry) return [];
    return (inquiry.evidenceImages || []).filter(img => img.stage === 'INSPECTION_REPORT');
  };

  const getGeneralEvidence = () => {
    if (!inquiry) return [];
    return (inquiry.evidenceImages || []).filter(img => img.stage !== 'TRAVEL_DOCUMENT' && img.stage !== 'INSPECTION_REPORT');
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-navy pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Order Tracking</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-4" style={{ fontSize: 'clamp(30px, 4vw, 48px)' }}>
              Track Your Inquiry
            </h1>
            <p className="text-white/65 text-[17px]">
              Enter your tracking ID to view the current status of your sourcing request.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="bg-mist min-h-[60vh] py-12">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          {/* Search bar */}
          <motion.form
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 mb-8"
          >
            <label className="block text-[15px] font-semibold text-text-body mb-2">Tracking ID</label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
                <input
                  {...register('trackingId')}
                  placeholder="e.g. SOPY-2026-8F4K21"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-[15px] text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all font-mono tracking-wider uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-navy text-white font-semibold text-[15px] hover:bg-navy-600 transition-all disabled:opacity-60"
              >
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Search className="h-4 w-4" /> Track</>}
              </button>
            </div>
            {errors.trackingId && <p className="mt-2 text-xs text-red-600">{errors.trackingId.message}</p>}
            <p className="mt-2 text-xs text-text-muted">
              Your tracking ID was sent to your email after submitting your inquiry.
            </p>
          </motion.form>

          {/* Loading Skeleton loaders to eliminate layout flashes */}
          {loading && (
            <div className="space-y-6 py-4">
              <div className="bg-white rounded-2xl border border-gray-150 p-6 h-48 animate-pulse space-y-4">
                <div className="h-6 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-8 bg-gray-200 rounded w-full" />
              </div>
              <div className="bg-white rounded-2xl border border-gray-150 p-6 h-56 animate-pulse space-y-4">
                <div className="h-6 bg-gray-200 rounded w-1/4" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          )}

          {/* Error */}
          {!loading && error && searched && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-red-200 shadow-card p-8 text-center"
            >
              <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h3 className="font-manrope font-bold text-[19px] text-text-heading mb-2">Tracking ID Not Found</h3>
              <p className="text-[15px] text-text-secondary mb-6 max-w-xs mx-auto leading-relaxed">
                We couldn&apos;t find an inquiry matching that tracking ID. Please double-check and try again.
              </p>
              <p className="text-xs text-text-muted">
                Need help?{' '}
                <a href="mailto:hello.sopyachina@gmail.com" className="text-navy underline">
                  Contact our support team
                </a>
              </p>
            </motion.div>
          )}

          {/* Results */}
          <AnimatePresence>
            {!loading && inquiry && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-5">
                {/* Status card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                  <div className="bg-navy px-6 py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-white/50 tracking-widest uppercase mb-1.5">Tracking ID</p>
                        <p className="font-manrope font-bold text-white text-[26px] tracking-wider">{inquiry.trackingId}</p>
                      </div>
                      <div className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${getStatusColor(inquiry.status)}`}>
                        {getStatusLabel(inquiry.status)}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="px-6 pt-5 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-text-muted">Progress</p>
                      <p className="text-xs text-text-muted">Step {currentStep} of {TOTAL_STEPS}</p>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full bg-navy rounded-full"
                      />
                    </div>
                  </div>

                  {/* Inquiry summary */}
                  <div className="px-6 pb-6">
                    <div className="grid sm:grid-cols-2 gap-4 bg-mist rounded-xl p-4">
                      {inquiry.type === 'TRAVEL' ? (
                        [
                          { label: 'Buyer / Passenger', value: inquiry.fullName },
                          { label: 'Company', value: inquiry.companyName || '—' },
                          { label: 'Travel Destination Hubs', value: (inquiry as any).travelDestinationCities || '—' },
                          { label: 'Travel Dates', value: `${(inquiry as any).travelStartDate} to ${(inquiry as any).travelEndDate}` },
                          { label: 'Passport Number', value: (inquiry as any).travelPassportNumber || '—' },
                          { label: 'Visa Invite PU Letter', value: (inquiry as any).travelVisaRequired ? 'Required' : 'Not Required' },
                          { label: 'Request Type', value: 'Travel & Visa Assistance' },
                          { label: 'Submitted', value: formatDate(inquiry.createdAt) },
                        ].map(({ label, value }) => (
                          <div key={label}>
                            <p className="text-xs text-text-muted mb-0.5">{label}</p>
                            <p className="text-[14px] font-semibold text-text-body">{value}</p>
                          </div>
                        ))
                      ) : inquiry.type === 'INSPECTION' ? (
                        [
                          { label: 'Buyer / Client', value: inquiry.fullName },
                          { label: 'Company', value: inquiry.companyName || '—' },
                          { label: 'Factory / Supplier Name', value: (inquiry as any).factoryName || '—' },
                          { label: 'Factory Address', value: (inquiry as any).factoryAddress || '—' },
                          { label: 'Audit / Inspection Scope', value: (inquiry as any).inspectionScope === 'BASIC' ? 'Basic Verification' : (inquiry as any).inspectionScope === 'FULL' ? 'Full Factory Audit' : 'Custom Inspection' },
                          { label: 'Factory Contact', value: (inquiry as any).factoryContactPerson ? `${(inquiry as any).factoryContactPerson} (${(inquiry as any).factoryContactPhone || '—'})` : '—' },
                          { label: 'Request Type', value: 'Factory Inspection & Audit' },
                          { label: 'Submitted', value: formatDate(inquiry.createdAt) },
                        ].map(({ label, value }) => (
                          <div key={label}>
                            <p className="text-xs text-text-muted mb-0.5">{label}</p>
                            <p className="text-[14px] font-semibold text-text-body">{value}</p>
                          </div>
                        ))
                      ) : (
                        [
                          { label: 'Buyer', value: inquiry.fullName },
                          { label: 'Company', value: inquiry.companyName || '—' },
                          { label: 'Product Required', value: inquiry.productRequired || '—' },
                          { label: 'Quantity Required', value: inquiry.quantity || '—' },
                          { label: 'Destination City', value: (inquiry as any).destinationCity || '—' },
                          { label: 'Request Type', value: 'Sourcing & Procurement' },
                          { label: 'Submitted', value: formatDate(inquiry.createdAt) },
                        ].map(({ label, value }) => (
                          <div key={label}>
                            <p className="text-xs text-text-muted mb-0.5">{label}</p>
                            <p className="text-[14px] font-semibold text-text-body">{value}</p>
                          </div>
                        ))
                      )}
                    </div>
                    {inquiry.buyerNotes && (
                      <div className="mt-4 bg-gold/8 border border-gold/20 rounded-xl p-4">
                        <p className="text-xs font-semibold text-text-muted mb-1">Update from SOPY a CHINA</p>
                        <p className="text-[14px] text-text-body leading-relaxed">{inquiry.buyerNotes}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Timeline */}
                {inquiry.statusHistory && inquiry.statusHistory.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                    <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-6">Status Timeline</h3>
                    <div className="relative">
                      {[...inquiry.statusHistory]
                        .filter((h) => h.visibleToBuyer)
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .map((histItem, i, arr) => {
                          const Icon = statusIcons[histItem.status] || Clock;
                          const isFirst = i === 0;
                          return (
                            <div key={histItem.id} className="tracking-step">
                              {i < arr.length - 1 && <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-gray-100" />}
                              <div className={`absolute left-0 top-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${isFirst ? 'bg-navy border-navy' : 'bg-white border-gray-200'}`}>
                                <Icon className={`h-4 w-4 ${isFirst ? 'text-white' : 'text-text-muted'}`} />
                              </div>
                              <div className="pt-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <p className="text-[15px] font-semibold text-text-heading">{getStatusLabel(histItem.status)}</p>
                                  {isFirst && <span className="text-xs text-green-export font-medium bg-green-light px-2 py-0.5 rounded-full">Latest</span>}
                                </div>
                                {histItem.note && <p className="text-[14px] text-text-secondary leading-relaxed mb-1">{histItem.note}</p>}
                                <p className="text-xs text-text-muted">{formatDateTime(histItem.createdAt)}</p>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Travel Documents Vault (Component C) */}
                {inquiry.type === 'TRAVEL' && getTravelDocs().length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                    <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-4 flex items-center gap-2">
                      <Plane className="h-5 w-5 text-navy" /> Traveler Documents Vault
                    </h3>
                    <p className="text-xs text-text-secondary mb-4 leading-relaxed">
                      All visa invitation letters (PU letters), school admission confirmations, or travel schedules permanently saved for your records. Click to download.
                    </p>
                    <div className="space-y-2">
                      {getTravelDocs().map(doc => (
                        <div key={doc.id} className="flex items-center justify-between p-3.5 bg-mist border border-gray-200 rounded-xl hover:border-navy transition-all">
                          <div className="flex items-center gap-2.5">
                            <FileText className="h-5 w-5 text-navy shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-text-body">{doc.filename}</p>
                              <p className="text-[10px] text-text-muted mt-0.5">{formatDate(doc.createdAt)}</p>
                            </div>
                          </div>
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-navy text-white text-xs font-bold rounded-lg hover:bg-navy-600 transition-colors shadow-soft"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Download
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Inspection Report Center (Component E) */}
                {inquiry.type === 'INSPECTION' && getInspectionReports().length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                    <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-4 flex items-center gap-2">
                      <HardHat className="h-5 w-5 text-navy" /> Verified Audit Reports
                    </h3>
                    <p className="text-xs text-text-secondary mb-4 leading-relaxed">
                      Download professionally branded, on-site supplier verification and facility inspection reports generated by our audit team.
                    </p>
                    <div className="space-y-2">
                      {getInspectionReports().map(rep => (
                        <div key={rep.id} className="flex items-center justify-between p-3.5 bg-mist border border-gray-200 rounded-xl hover:border-navy transition-all">
                          <div className="flex items-center gap-2.5">
                            <FileText className="h-5 w-5 text-navy shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-text-body">{rep.filename}</p>
                              <p className="text-[10px] text-text-muted mt-0.5">{formatDate(rep.createdAt)}</p>
                            </div>
                          </div>
                          <a
                            href={rep.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#d97706] text-white text-xs font-bold rounded-lg hover:bg-[#b45309] transition-colors shadow-soft"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> View Report
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Invoice panel */}
                {inquiry.invoice && (() => {
                  const getInvoiceLabels = (type: string) => {
                    if (type === 'TRAVEL') {
                      return {
                        unitPrice: 'Visa & Invitation PU Letter Fee',
                        packagingCost: 'Admission / Consultation Assistance Fee',
                        sourcingFee: 'Hotel Booking & Accommodation Fee',
                        inlandTransportCost: 'Flight Booking & Transport Expense',
                        shippingCost: 'Local Tour Guide & Logistics Fee',
                        otherCharges: 'Other Relocation Expenses',
                      };
                    }
                    if (type === 'INSPECTION') {
                      return {
                        unitPrice: 'Base Factory Inspection Fee',
                        packagingCost: 'Sample Gathering & Testing Fee',
                        sourcingFee: 'Audit Report Customization Fee',
                        inlandTransportCost: 'On-site Auditor Travel Expense',
                        shippingCost: 'Administrative & Processing Fee',
                        otherCharges: 'Other Audit Outflows',
                      };
                    }
                    return {
                      unitPrice: 'Product Sourcing / Unit Cost',
                      packagingCost: 'Packaging / Customization Cost',
                      sourcingFee: 'SOPY a CHINA Sourcing Commission',
                      inlandTransportCost: 'Inland Chinese Transport Expense',
                      shippingCost: 'Est. Sea/Air Shipping & Freight',
                      otherCharges: 'Other Customs Clearance Charges',
                    };
                  };

                  const labels = getInvoiceLabels(inquiry.type);
                  const isNgn = inquiry.invoice.currency === 'NGN';
                  const fee = isNgn ? websiteServiceFee : (websiteServiceFee / 1500);
                  const totalPayable = inquiry.invoice.totalAmount;

                  const invoiceItems = [
                    { label: 'Invoice Number', value: inquiry.invoice.invoiceNumber },
                    { label: 'Issue Date', value: formatDate(inquiry.invoice.issueDate) },
                    { label: 'Product / Service Description', value: inquiry.invoice.product },
                    { label: 'Quantity / Units', value: inquiry.invoice.quantity },
                    { label: labels.unitPrice, value: formatCurrency(inquiry.invoice.unitPrice, inquiry.invoice.currency) },
                    ...(inquiry.invoice.packagingCost ? [{ label: labels.packagingCost, value: formatCurrency(inquiry.invoice.packagingCost, inquiry.invoice.currency) }] : []),
                    ...(inquiry.invoice.sourcingFee ? [{ label: labels.sourcingFee, value: formatCurrency(inquiry.invoice.sourcingFee, inquiry.invoice.currency) }] : []),
                    ...(inquiry.invoice.inlandTransportCost ? [{ label: labels.inlandTransportCost, value: formatCurrency(inquiry.invoice.inlandTransportCost, inquiry.invoice.currency) }] : []),
                    ...(inquiry.invoice.shippingCost ? [{ label: labels.shippingCost, value: formatCurrency(inquiry.invoice.shippingCost, inquiry.invoice.currency) }] : []),
                    ...(inquiry.invoice.otherCharges ? [{ label: labels.otherCharges, value: formatCurrency(inquiry.invoice.otherCharges, inquiry.invoice.currency) }] : []),
                    { label: 'Invoice Subtotal', value: formatCurrency(inquiry.invoice.totalAmount - fee, inquiry.invoice.currency) },
                    { label: 'Website Service Fee (System-generated)', value: formatCurrency(fee, inquiry.invoice.currency), isSystemFee: true },
                    { label: 'Total Payable Amount', value: formatCurrency(totalPayable, inquiry.invoice.currency), isHighlight: true },
                    ...(inquiry.invoice.dueDate ? [{ label: 'Payment Due Date', value: formatDate(inquiry.invoice.dueDate) }] : []),
                  ];

                  return (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                      <div className="flex items-center justify-between mb-5">
                        <h3 className="font-manrope font-bold text-[16px] text-text-heading">Invoice Summary</h3>
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${getPaymentStatusColor(inquiry.invoice.paymentStatus)}`}>
                          {getPaymentStatusLabel(inquiry.invoice.paymentStatus)}
                        </span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-5">
                        {invoiceItems.map((item, idx) => (
                          <div key={idx} className={`${item.isHighlight ? 'sm:col-span-2 bg-navy/5 border border-navy/15 p-4 rounded-xl' : ''}`}>
                            <p className={`text-xs text-text-muted mb-0.5 ${item.isSystemFee ? 'text-navy font-medium' : ''}`}>{item.label}</p>
                            <p className={`text-[14px] font-semibold ${item.isHighlight ? 'text-navy text-lg' : 'text-text-body'}`}>{item.value}</p>
                          </div>
                        ))}
                      </div>
                      
                      {/* Secure Simulated Card Billing Portal instead of Bank Details (Component B) */}
                      {inquiry.invoice.paymentStatus !== 'PAID' ? (
                        <div className="mt-6 pt-5 border-t border-gray-100">
                          <button
                            onClick={() => {
                              setShowPaymentModal(true);
                              setPaymentStep('details');
                              setPaymentMethod('card');
                            }}
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                          >
                            <CreditCard className="h-5 w-5" /> Pay Now via {activeGateway === 'flutterwave' ? 'Flutterwave' : 'Paystack'}
                          </button>
                        </div>
                      ) : (
                        <div className="mt-6 pt-4 border-t border-gray-100 bg-emerald-50 text-emerald-800 p-4 rounded-2xl border border-emerald-100 flex items-center gap-2.5">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          <p className="text-sm font-semibold">Payment fully received &amp; verified. Thank you!</p>
                        </div>
                      )}

                      {inquiry.invoice.notes && (
                        <div className="mt-5 pt-5 border-t border-gray-100">
                          <p className="text-xs text-text-muted mb-1">Notes</p>
                          <p className="text-[14px] text-text-secondary leading-relaxed">{inquiry.invoice.notes}</p>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Shipment updates */}
                {inquiry.type === 'SOURCING' && inquiry.shipmentUpdates && inquiry.shipmentUpdates.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                    <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-5">Shipment Updates</h3>
                    <div className="flex flex-col gap-4">
                      {[...inquiry.shipmentUpdates]
                        .filter((u) => u.visibleToBuyer)
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .map((update) => (
                          <div key={update.id} className="flex gap-4 p-4 bg-mist rounded-xl">
                            <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center shrink-0">
                              <MapPin className="h-4 w-4 text-navy" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[15px] font-semibold text-text-heading mb-0.5">{update.title}</p>
                              {update.description && <p className="text-[13px] text-text-secondary leading-relaxed mb-1">{update.description}</p>}
                              {update.location && <p className="text-xs text-text-muted flex items-center gap-1"><MapPin className="h-3 w-3" />{update.location}</p>}
                              <p className="text-xs text-text-muted mt-1">{formatDateTime(update.createdAt)}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Evidence Images / Video / Media support (Generic Sourcing Evidence) */}
                {getGeneralEvidence().length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-green-light flex items-center justify-center shrink-0">
                        <ImageIcon className="h-4 w-4 text-green-export" />
                      </div>
                      <h3 className="font-manrope font-bold text-[16px] text-text-heading">Order Evidence &amp; Photos</h3>
                    </div>
                    <p className="text-[13px] text-text-secondary mb-5 ml-[2.75rem]">
                      Verified product packing photos or local logistics video updates.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {getGeneralEvidence().map((img) => {
                        const isPdf = img.url.toLowerCase().endsWith('.pdf');
                        const isVideo = img.url.toLowerCase().endsWith('.mp4') || img.url.toLowerCase().endsWith('.webm') || img.url.toLowerCase().endsWith('.mov');
                        return (
                          <div key={img.id} className="rounded-xl overflow-hidden border border-gray-100 shadow-soft bg-white p-4 flex flex-col justify-between">
                            {isPdf ? (
                              <div className="flex flex-col items-center justify-center py-6 bg-blue-50/40 rounded-xl border border-slate-200/60 mb-3">
                                <FileText className="h-10 w-10 text-blue-600 mb-2" />
                                <span className="text-[13px] font-bold text-slate-800 mb-3 text-center truncate w-full px-4">{img.caption || 'PDF Report'}</span>
                                <a href={img.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                  <ExternalLink className="h-3.5 w-3.5" /> View PDF
                                </a>
                              </div>
                            ) : isVideo ? (
                              <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-blue-50/40 p-1">
                                <video controls className="w-full rounded-lg max-h-[220px]" src={img.url}></video>
                              </div>
                            ) : (
                              <div className="relative w-full mb-3" style={{ aspectRatio: '4/3' }}>
                                <Image
                                  src={img.url}
                                  alt={img.caption || 'Order evidence'}
                                  fill
                                  className="object-cover rounded-lg"
                                  unoptimized
                                />
                              </div>
                            )}
                            {(img.caption || img.stage) && (
                              <div className="pt-2">
                                {img.caption && !isPdf && (
                                  <p className="text-[14px] font-medium text-text-body leading-snug">{img.caption}</p>
                                )}
                                <p className="text-xs text-text-muted mt-1">{formatDateTime(img.createdAt)}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Help */}
                <div className="bg-navy rounded-2xl p-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-manrope font-bold text-[16px] text-white mb-1">Have a question about your order?</p>
                    <p className="text-[14px] text-white/60">Contact our team and reference your tracking ID.</p>
                  </div>
                  <a
                    href="mailto:hello.sopyachina@gmail.com"
                    className="shrink-0 inline-flex items-center gap-2 text-[14px] font-semibold text-gold hover:text-gold-light transition-colors"
                  >
                    Contact Us <ChevronRight className="h-4 w-4" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Default state */}
          {!loading && !searched && !inquiry && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-navy/8 flex items-center justify-center mx-auto mb-5">
                <Search className="h-7 w-7 text-navy/50" />
              </div>
              <p className="text-[15px] text-text-secondary">Enter your tracking ID above to view your order status.</p>
            </div>
          )}
        </div>
      </section>

      {/* Paystack / Flutterwave Simulated Billing Portal Modal Overlay (Component B) */}
      <AnimatePresence>
        {showPaymentModal && inquiry && inquiry.invoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 max-w-md w-full"
            >
              {/* Header */}
              <div className={`text-white px-6 py-5 flex items-center justify-between transition-colors duration-350 ${
                activeGateway === 'flutterwave' ? 'bg-amber-600' : 'bg-blue-600'
              }`}>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-white/80 font-manrope">
                    {activeGateway.toUpperCase()} GATEWAY INTEGRATION
                  </p>
                  <h4 className="font-manrope font-bold text-lg mt-0.5">Automated Online Payment</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="text-white/60 hover:text-white text-sm font-semibold p-1"
                >
                  ✕
                </button>
              </div>

              {paymentStep === 'details' && (
                <div className="p-6 space-y-5">
                  {/* Summary */}
                  <div className="flex justify-between items-center bg-slate-50 border border-slate-150 p-4.5 rounded-2xl">
                    <div>
                      <p className="text-xs text-text-muted">Payable Total</p>
                      <p className="text-lg font-bold text-[#0F2747] font-mono">
                        {formatCurrency(inquiry.invoice.totalAmount, inquiry.invoice.currency)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-text-muted">Account Email</p>
                      <p className="text-sm font-semibold text-text-heading truncate max-w-[150px]">{inquiry.email}</p>
                    </div>
                  </div>

                  {/* Payment Methods */}
                  <div className="flex gap-2 p-1 bg-slate-100 rounded-xl border border-slate-150">
                    {(['card', 'bank', 'ussd'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize transition-all ${
                          paymentMethod === m ? 'bg-white text-navy shadow-soft' : 'text-text-muted hover:text-[#0F2747]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  {/* Payment Options */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-text-body mb-1">Card Number</label>
                        <input type="text" placeholder="5399 4123 4567 8901" defaultValue="5399 1827 9482 1084" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-mono focus:border-navy/40 focus:outline-none transition-all" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-text-body mb-1">Expiry Date</label>
                          <input type="text" placeholder="12 / 28" defaultValue="08/29" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-mono text-center focus:border-navy/40 focus:outline-none transition-all" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-text-body mb-1">CVV</label>
                          <input type="password" maxLength={3} placeholder="***" defaultValue="982" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-mono text-center focus:border-navy/40 focus:outline-none transition-all" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-body mb-1">Secure PIN</label>
                        <input type="password" maxLength={4} placeholder="****" defaultValue="8888" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-mono text-center tracking-widest focus:border-navy/40 focus:outline-none transition-all" />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'bank' && (
                    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-5 text-center space-y-3">
                      <p className="text-sm font-bold text-[#0F2747]">Simulated Bank Outflow</p>
                      <p className="text-xs text-text-secondary leading-relaxed">
                        A simulated direct payment transfer request will be sent to your bank. Direct authorization is processed instantly.
                      </p>
                      <select className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm bg-white focus:border-navy/40 focus:outline-none">
                        <option>Guaranty Trust Bank (GTBank)</option>
                        <option>Zenith Bank Plc</option>
                        <option>Access Bank Plc</option>
                        <option>United Bank for Africa (UBA)</option>
                      </select>
                    </div>
                  )}

                  {paymentMethod === 'ussd' && (
                    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-5 text-center space-y-3">
                      <p className="text-sm font-bold text-[#0F2747]">USSD Code Generator</p>
                      <p className="text-xs text-text-secondary leading-relaxed">
                        Dial the simulated code to authorize transaction instantly:
                      </p>
                      <p className="font-mono font-bold text-navy text-lg bg-navy/5 py-2.5 rounded-lg tracking-wider">*737*1*9*1500#</p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={async () => {
                      setPaymentStep('authenticating');
                      setTimeout(async () => {
                        try {
                          const res = await fetch(`/api/tracking/${inquiry.trackingId}/pay`, {
                            method: 'POST',
                          });
                          if (res.ok) {
                            setPaymentStep('success');
                            fetchTracking(inquiry.trackingId);
                            setTimeout(() => {
                              setShowPaymentModal(false);
                            }, 2000);
                          } else {
                            setPaymentStep('details');
                            alert(`Simulated checkout via ${activeGateway.toUpperCase()} failed. Please verify status.`);
                          }
                        } catch {
                          setPaymentStep('details');
                        }
                      }, 2000);
                    }}
                    className={`w-full py-4 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 ${
                      activeGateway === 'flutterwave' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    Authorize Automated Payment via {activeGateway === 'flutterwave' ? 'Flutterwave' : 'Paystack'}
                  </button>
                </div>
              )}

              {paymentStep === 'authenticating' && (
                <div className="p-12 text-center space-y-4">
                  <div className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto ${
                    activeGateway === 'flutterwave' ? 'border-amber-600' : 'border-blue-600'
                  }`} />
                  <p className="text-sm font-bold text-[#0F2747]">Securing connection...</p>
                  <p className="text-xs text-text-secondary">Simulating secure automated transaction verification with {activeGateway === 'flutterwave' ? 'Flutterwave' : 'Paystack'} engines...</p>
                </div>
              )}

              {paymentStep === 'success' && (
                <div className="p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-green-light flex items-center justify-center mx-auto mb-2 border border-green-200">
                    <CheckCircle2 className="h-9 w-9 text-green-export" />
                  </div>
                  <p className="text-lg font-bold text-green-700">Payment Successful!</p>
                  <p className="text-xs text-text-secondary">Invoice status updated to PAID. Sourced inquiry transited to PAYMENT_RECEIVED via {activeGateway.toUpperCase()} verification.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-navy border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <TrackingContent />
    </Suspense>
  );
}
