// src/app/(public)/contact/page.tsx
'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inquirySchema, type InquiryFormData } from '@/lib/validators';
import { COUNTRIES, SHIPPING_METHODS, DELIVERY_TYPES, ORDER_URGENCY, ORDER_PURPOSE } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import {
  CheckCircle2, Copy, ArrowRight, MessageCircle, Mail, Globe,
  Search, ClipboardCheck, AlertCircle, Package, Truck, MapPin,
} from 'lucide-react';

function SectionHeading({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <div className="w-7 h-7 rounded-lg bg-navy/8 flex items-center justify-center shrink-0">
        <Icon className="h-3.5 w-3.5 text-navy" />
      </div>
      <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted">{title}</h3>
    </div>
  );
}

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [trackingId, setTrackingId] = useState('');
  const [copied, setCopied] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting }, reset } = useForm<InquiryFormData>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { termsAccepted: false, country: 'Nigeria', destinationCountry: 'Nigeria' },
  });
  const termsAccepted = watch('termsAccepted');

  useEffect(() => {
    if (submitted) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [submitted]);

  const onSubmit = async (data: InquiryFormData) => {
    setServerError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setTrackingId(json.data.trackingId);
      setSubmitted(true);
      reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'An error occurred. Please try again.');
    }
  };

  const copyTrackingId = () => {
    navigator.clipboard.writeText(trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const countryOptions = COUNTRIES.map(c => ({ value: c, label: c }));
  const timelineOptions = [
    { value: 'Within 30 days', label: 'Within 30 days' },
    { value: 'Within 60 days', label: 'Within 60 days' },
    { value: 'Within 90 days', label: 'Within 90 days' },
    { value: 'Flexible / No fixed deadline', label: 'Flexible / No fixed deadline' },
    { value: 'Ongoing / Repeat orders', label: 'Ongoing / Repeat orders' },
  ];

  if (submitted) {
    return (
      <div className="min-h-screen bg-mist flex items-center justify-center pt-24 pb-16 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg w-full"
        >
          <div className="bg-white rounded-3xl shadow-large border border-gray-100 overflow-hidden">
            <div className="bg-green-export px-8 py-6 text-center">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="h-9 w-9 text-white" />
              </div>
              <h1 className="font-manrope font-bold text-[26px] text-white leading-tight">Inquiry Received</h1>
              <p className="text-white/80 text-[15px] mt-1">We will review and respond within 2–3 business days.</p>
            </div>
            <div className="p-8 text-center">
              <div className="bg-mist rounded-2xl border border-gray-200 p-7 mb-6">
                <p className="text-xs font-semibold tracking-widest uppercase text-text-muted mb-3">Your Tracking ID</p>
                <p className="font-manrope font-bold text-[32px] text-navy tracking-[0.12em] mb-4">{trackingId}</p>
                <button onClick={copyTrackingId} className="inline-flex items-center gap-2 text-[14px] font-medium text-navy border border-navy/20 px-4 py-2 rounded-lg hover:bg-navy/5 transition-colors">
                  <Copy className="h-4 w-4" />
                  {copied ? '✓ Copied!' : 'Copy Tracking ID'}
                </button>
              </div>
              <div className="bg-gold/8 border border-gold/20 rounded-xl p-4 mb-7 text-left">
                <p className="text-[14px] font-semibold text-text-heading mb-1 flex items-center gap-1.5">
                  <span className="text-gold">⚠</span> Save your Tracking ID
                </p>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  Use it any time on our Tracking page to check your inquiry status.
                  A confirmation email has also been sent to your inbox.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href={`/tracking?id=${trackingId}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-navy text-white font-semibold text-[15px] hover:bg-navy-600 transition-all">
                  <Search className="h-4 w-4" /> Track Your Inquiry
                </Link>
                <Link href="/"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-gray-200 text-text-body font-medium text-[15px] hover:bg-mist transition-all">
                  Return to Home
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <section className="bg-navy pt-28 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Source from China</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-4" style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>
              Request a Verified Quote
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              Fill in the form below with your product and delivery details. Our team will verify
              current pricing and prepare a shipping estimate in your quotation.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 space-y-5">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-card">
                  <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-4">What Happens Next</h3>
                  <div className="flex flex-col gap-4">
                    {[
                      { icon: ClipboardCheck, text: 'Your inquiry is logged and a Tracking ID is generated immediately.' },
                      { icon: Mail, text: 'You receive a confirmation email with your Tracking ID.' },
                      { icon: Globe, text: 'Our team verifies pricing and prepares a shipping estimate.' },
                      { icon: CheckCircle2, text: 'You receive a verified quotation within 2–3 business days.' },
                    ].map(({ icon: Icon, text }, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-lg bg-navy/8 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="h-3.5 w-3.5 text-navy" />
                        </div>
                        <p className="text-[14px] text-text-secondary leading-relaxed">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-navy/5 rounded-xl p-4 border border-navy/10">
                  <p className="text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">Shipping Note</p>
                  <p className="text-[13px] text-text-secondary leading-relaxed">
                    Destination details help us estimate freight costs accurately.
                    Shipping appears as a separate line item — estimated first, confirmed before dispatch.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-card">
                  <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-4">Contact Us Directly</h3>
                  <div className="flex flex-col gap-3">
                    <a href="mailto:hello.sopyachina@gmail.com" className="flex items-center gap-2.5 text-[14px] text-text-secondary hover:text-navy transition-colors">
                      <Mail className="h-4 w-4 text-gold" />hello.sopyachina@gmail.com
                    </a>
                    <a href="https://wa.me/2349133302930" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-[14px] text-text-secondary hover:text-navy transition-colors">
                      <MessageCircle className="h-4 w-4 text-gold" />WhatsApp: 09133302930
                    </a>
                  </div>
                </div>

                <div className="bg-navy rounded-2xl p-6">
                  <h3 className="font-manrope font-bold text-[16px] text-white mb-2">Already Have a Tracking ID?</h3>
                  <p className="text-xs text-white/60 mb-4 leading-relaxed">Check the status of an existing inquiry.</p>
                  <Link href="/tracking" className="flex items-center gap-2 text-[14px] font-semibold text-gold hover:text-gold-light transition-colors">
                    Track Inquiry <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Main form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100">
                  <h2 className="font-manrope font-bold text-[22px] text-text-heading">Sourcing Inquiry Form</h2>
                  <p className="text-[14px] text-text-secondary mt-1">
                    Fields marked <span className="text-gold font-medium">*</span> are required.
                    Delivery details help us quote shipping accurately.
                  </p>
                </div>

                <div className="p-8 space-y-10">

                  {/* 1. Buyer Details */}
                  <div>
                    <SectionHeading icon={Mail} title="Buyer Details" />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Input label="Full Name" placeholder="Your full name" required error={errors.fullName?.message} {...register('fullName')} />
                      <Input label="Company Name" placeholder="Your company (optional)" {...register('companyName')} />
                      <Input label="Email Address" type="email" placeholder="your@email.com" required error={errors.email?.message} {...register('email')} />
                      <Input label="WhatsApp Number" type="tel" placeholder="+234 80 0000 0000" hint="Include country code (e.g., +234)" {...register('whatsapp')} />
                    </div>
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* 2. Product Request */}
                  <div>
                    <SectionHeading icon={Package} title="Product Request" />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2">
                        <Textarea label="Product Required" placeholder="e.g., Smart Watch, Android Phone, USB-C Charger" rows={2} required error={errors.productRequired?.message} {...register('productRequired')} />
                      </div>
                      <Input label="Quantity" placeholder="e.g., 500 Units, 50 Cartons" required error={errors.quantity?.message} {...register('quantity')} />
                      <Input label="Quality / Grade Preference" placeholder="e.g., Original, OEM, Premium Quality" {...register('qualityGrade')} />
                      <Input label="Packaging Preference" placeholder="e.g., Retail Box, Polybag, Custom Packaging" {...register('packagingPreference')} />
                      <Select label="Target Timeline" placeholder="Select timeline" options={timelineOptions} {...register('targetTimeline')} />
                    </div>
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* 3. Destination & Delivery */}
                  <div>
                    <SectionHeading icon={MapPin} title="Destination & Delivery" />
                    <div className="bg-navy/4 border border-navy/10 rounded-xl px-4 py-3 mb-5">
                      <p className="text-[13px] text-text-secondary leading-relaxed">
                        Destination details help us calculate shipping costs and timelines accurately for your quotation.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Input label="Destination City" placeholder="e.g., Lagos, Abuja, Port Harcourt" {...register('destinationCity')} />
                      <Input label="State / Region / Province" placeholder="e.g., Lagos State, FCT, Rivers State" {...register('destinationState')} />
                      <Input label="Destination Port (if known)" placeholder="e.g., Apapa Port, Tin Can Island Port, Onne Port" {...register('destinationPort')} />
                      <div className="sm:col-span-2">
                        <Input
                          label="Delivery Address / Location"
                          placeholder="e.g., Warehouse address, Free Zone, Port reception area"
                          hint="Optional — helps estimate door delivery cost"
                          {...register('destinationAddress')}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* 4. Shipping Preference */}
                  <div>
                    <SectionHeading icon={Truck} title="Shipping Preference" />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Select
                        label="Preferred Shipping Method"
                        placeholder="Select shipping method"
                        options={SHIPPING_METHODS}
                        hint="Not sure? We can advise based on your order size and destination."
                        {...register('preferredShipping')}
                      />
                      <Select
                        label="Delivery Type"
                        placeholder="Select delivery type"
                        options={DELIVERY_TYPES}
                        {...register('deliveryType')}
                      />
                      <Select
                        label="Order Urgency"
                        placeholder="Select urgency"
                        options={ORDER_URGENCY}
                        {...register('orderUrgency')}
                      />
                      <Select
                        label="Order Purpose"
                        placeholder="Select order purpose"
                        options={ORDER_PURPOSE}
                        {...register('orderPurpose')}
                      />
                      <div className="sm:col-span-2">
                        <Textarea
                          label="Logistics Notes"
                          placeholder="Any specific delivery requirements, customs preferences, or handling instructions..."
                          rows={2}
                          hint="Optional — include access restrictions, import preferences, or special handling notes."
                          {...register('logisticsNotes')}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* 5. Additional Notes */}
                  <Textarea
                    label="Additional Notes"
                    placeholder="Any other requirements, certifications needed, or relevant information..."
                    rows={3}
                    hint="Optional — include certification requirements (phytosanitary, certificate of origin) or other relevant details."
                    {...register('additionalNotes')}
                  />

                  {/* Terms */}
                  <div className="bg-mist rounded-xl p-5 border border-gray-200">
                    <div className="flex items-start gap-3">
                      <input type="checkbox" id="terms" {...register('termsAccepted')} className="w-4 h-4 mt-1 rounded border-gray-300 accent-navy" />
                      <label htmlFor="terms" className="text-[14px] text-text-secondary leading-relaxed cursor-pointer">
                        I understand that:
                        <ul className="mt-2 space-y-1 list-disc pl-4">
                          <li>Pricing is based on current verified market conditions at time of quotation.</li>
                          <li>Shipping is charged separately as a line item in my quotation and invoice.</li>
                          <li>Shipping may be estimated first, and confirmed before dispatch.</li>
                          <li>Procurement begins only after I approve the quotation and complete payment.</li>
                          <li>
                            Refunds and claims are subject to the{' '}
                            <Link href="/refund-policy" target="_blank" className="text-navy underline hover:text-navy-600">Refund &amp; Claims Policy</Link>.
                          </li>
                        </ul>
                      </label>
                    </div>
                    {!termsAccepted && (
                      <p className="text-[12px] text-text-muted mt-3 flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        Please review and acknowledge the above before submitting.
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                      <p className="text-[14px] text-red-700">{serverError}</p>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-text-muted leading-relaxed max-w-xs">
                      By submitting, you agree to be contacted by our team regarding your sourcing inquiry.
                    </p>
                    <Button type="submit" variant="primary" size="lg" loading={isSubmitting}
                      disabled={!termsAccepted || isSubmitting} className="shrink-0">
                      Submit Inquiry
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
