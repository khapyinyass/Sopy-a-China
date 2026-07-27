// src/app/(public)/how-it-works/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ClipboardList, Search, FileText, Package, TruckIcon } from 'lucide-react';

export const metadata: Metadata = {
  title: 'How It Works',
  description: 'Learn how SOPY a CHINA\'s sourcing process works — from inquiry to delivery.',
};

const steps = [
  {
    number: '01',
    icon: ClipboardList,
    title: 'Submit Your Inquiry',
    description: 'Fill in our sourcing inquiry form with your product requirements, quantity, quality preference, destination, and timeline. You receive a unique tracking ID immediately after submission.',
    details: ['Product and quantity details', 'Quality and grade preferences', 'Packaging requirements', 'Destination port or country', 'Target timeline'],
  },
  {
    number: '02',
    icon: Search,
    title: 'Price & Availability Verification',
    description: 'Our team contacts verified suppliers and confirms current market pricing, product availability, and export-readiness. We do not issue quotations based on assumptions.',
    details: ['Current market pricing confirmed', 'Supplier availability verified', 'Export documentation reviewed', 'Grading and packaging options confirmed'],
  },
  {
    number: '03',
    icon: FileText,
    title: 'Quotation & Next Steps',
    description: 'You receive a structured quotation with verified pricing, terms, and next steps. We outline exactly what is required to proceed, including payment and documentation.',
    details: ['Clear pricing breakdown', 'Payment terms and methods', 'Required documentation list', 'Estimated timeline confirmed'],
  },
  {
    number: '04',
    icon: Package,
    title: 'Coordination',
    description: 'Once confirmed, our team coordinates with the supplier on sourcing, packaging, quality checks, and export documentation preparation.',
    details: ['Supplier coordination managed', 'Quality checks arranged', 'Export documentation prepared', 'Progress updates provided'],
  },
  {
    number: '05',
    icon: TruckIcon,
    title: 'Delivery Progress Tracking',
    description: 'Track every stage of your order from your tracking portal using your unique tracking ID — no login required. View shipment updates, invoice status, and delivery confirmation.',
    details: ['Real-time status tracking', 'Shipment location updates', 'Invoice and payment visibility', 'Delivery confirmation'],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Process</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-5"
                style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
              How It Works
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              A clear, structured process from inquiry to delivery — designed to keep
              international buyers informed and confident at every stage.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[39px] top-10 bottom-10 w-0.5 bg-gray-100 hidden md:block" />

            <div className="flex flex-col gap-12">
              {steps.map(({ number, icon: Icon, title, description, details }) => (
                <div key={number} className="relative flex gap-8">
                  {/* Step icon */}
                  <div className="relative z-10 shrink-0">
                    <div className="w-20 h-20 rounded-2xl bg-navy flex flex-col items-center justify-center shadow-navy">
                      <span className="text-gold text-xs font-bold tracking-wide">{number}</span>
                      <Icon className="h-5 w-5 text-white mt-0.5" />
                    </div>
                  </div>
                  {/* Content */}
                  <div className="flex-1 pt-2">
                    <h2 className="font-manrope font-bold text-2xl text-text-heading mb-3">{title}</h2>
                    <p className="text-[17px] text-text-secondary leading-relaxed mb-5">{description}</p>
                    <div className="flex flex-wrap gap-2">
                      {details.map((d) => (
                        <span key={d} className="inline-flex items-center gap-1.5 text-xs font-medium text-navy bg-navy/8 px-3 py-1.5 rounded-lg">
                          <span className="w-1 h-1 rounded-full bg-navy" />
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-mist">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-3xl text-text-heading mb-4">
            Ready to Start?
          </h2>
          <p className="text-[17px] text-text-secondary mb-8">
            Submit your sourcing inquiry and receive a verified quotation from our team.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/contact" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-navy text-white font-semibold hover:bg-navy-600 transition-all shadow-navy">
              Submit Inquiry <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/tracking" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border-2 border-navy/20 text-navy font-semibold hover:bg-white transition-all">
              Track Existing Inquiry
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
