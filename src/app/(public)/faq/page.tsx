// src/app/(public)/faq/page.tsx
'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowRight } from 'lucide-react';

const faqGroups = [
  {
    group: 'Getting Started',
    faqs: [
      { q: 'How does SOPY a CHINA work?', a: 'You submit a sourcing, factory inspection, or travel visa assistance request. Our team verifies pricing and details directly with Chinese suppliers and coordinates the requested services. You receive a unique Tracking ID to monitor your cargo status, inspection updates, or visa request history online without needing an account.' },
      { q: 'How long does it take to receive a sourcing quotation?', a: 'We typically respond with a verified quotation within 2–3 business days. Complex manufacturing requests or customized orders may require extra time to verify with factories.' },
      { q: "Why don't you show fixed prices on the website?", a: 'Chinese commodity and manufacturing prices fluctuate with material costs, exchange rates, and factory capacity. We verify current pricing at the time of each inquiry so you receive an accurate, factory-confirmed quote.' },
      { q: 'What is a Tracking ID and how do I use it?', a: 'When you submit any request, our system generates a unique Tracking ID (e.g. SOPY-2026-8F4K21). Enter this on our Tracking page to check your sourcing progress, download quality reports, view invoices, or track cargo and visa updates.' },
      { q: 'Do returning customers need a new Tracking ID for each order?', a: 'Yes. Each sourcing inquiry, inspection audit, or visa assistance request receives its own unique Tracking ID. This keeps documentation and workflows organized.' },
    ],
  },
  {
    group: 'Services & Inspection',
    faqs: [
      { q: 'What factory inspection services do you offer?', a: 'We offer Factory Visits (visiting supplier facilities to verify existence and capacity), Supplier Verification (checking licenses, registrations, and export certificates), and Product Inspections (testing specifications and checking product quality before shipment).' },
      { q: 'What files do you upload for inspections?', a: 'Our inspectors upload detailed inspection reports (PDF files), photographs of assembly lines and products, and high-definition video walkthroughs. You can view and download all files directly from your tracking page.' },
      { q: 'What travel assistance services do you provide?', a: 'We assist with Tourist Visas, Business Visas, Student Visas, Flight Assistance, Hotel Assistance, and general travel consultations. Customers can submit travel requests, upload documents, and track their application status.' },
    ],
  },
  {
    group: 'Payment',
    faqs: [
      { q: 'What payment methods do you accept?', a: 'We accept international bank transfer (SWIFT/wire), online banking transfer, and cryptocurrency by arrangement. Payment details are provided in your invoice. All payments are manually confirmed by our team.' },
      { q: 'Do you accept cryptocurrency payments?', a: 'Yes, cryptocurrency payments are accepted by arrangement. Indicate your preference after receiving your quotation. All crypto payments are manually reviewed and confirmed once verified on-chain.' },
      { q: 'How is payment confirmed?', a: 'After completing your transfer, please submit your payment slip or reference via email or through the contact portal. Our team will review, confirm, and update your order status on the tracking portal.' },
    ],
  },
  {
    group: 'Shipping & Logistics',
    faqs: [
      { q: 'Is shipping included in the quotation price?', a: 'No. Shipping is shown as a separate line item in your quotation and invoice for full transparency. Unless otherwise agreed, the buyer is responsible for shipping costs.' },
      { q: 'What ports do you ship from in China?', a: 'We coordinate shipping from major Chinese export hubs, including Guangzhou (Nansha Port), Shenzhen (Shekou Port), Shanghai, Ningbo, and Yiwu land ports.' },
      { q: 'How long does shipping take?', a: 'Sea freight typically takes 15–40 days depending on destination; air freight takes 3–10 days. Export preparation and Chinese customs clearance usually adds 3–5 business days.' },
    ],
  },
  {
    group: 'Orders, Cancellations & Claims',
    faqs: [
      { q: 'Can I cancel after placing an order?', a: 'Cancellations before procurement or service booking begins may allow a full or partial refund minus any processing costs incurred. Once procurement or visa booking has commenced, only a partial refund may be possible.' },
      { q: 'What happens if there is a problem with the cargo?', a: 'If goods materials differ from the agreed specifications, you can submit a claim within 7 calendar days of delivery with photos/videos. Our team will review and provide a resolution (partial refund, replacement, or credit).' },
      { q: 'How do refunds or claims work?', a: 'Email hello.sopyachina@gmail.com with subject line CLAIM — [Your Tracking ID]. Include your name, tracking ID, description of the issue, and photos/videos. We will respond within 3 business days.' },
    ],
  },
  {
    group: 'Support',
    faqs: [
      { q: 'How do I get support for an existing order?', a: 'Email hello.sopyachina@gmail.com or WhatsApp us at +86 139 5795 8888. Always include your Tracking ID so our team can locate your order details quickly.' },
    ],
  },
];

export default function FAQPage() {
  const [openKey, setOpenKey] = useState<string | null>('Getting Started-0');

  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">FAQ</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-5" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
              Frequently Asked Questions
            </h1>
            <p className="text-white/65 text-[18px] leading-relaxed">
              Answers to common questions about our China sourcing, visa assistance, quality inspections, and shipping.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="max-w-3xl mx-auto px-6 lg:px-8">
          {faqGroups.map((group) => (
            <div key={group.group} className="mb-10">
              <h2 className="font-manrope font-bold text-[13px] uppercase tracking-widest text-gold mb-4">{group.group}</h2>
              <div className="flex flex-col gap-3">
                {group.faqs.map((faq, i) => {
                  const key = `${group.group}-${i}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={i} className="rounded-2xl border border-gray-100 overflow-hidden bg-white shadow-card">
                      <button onClick={() => setOpenKey(isOpen ? null : key)}
                        className="w-full flex items-start justify-between gap-4 p-6 text-left hover:bg-mist/50 transition-colors">
                        <span className="font-manrope font-semibold text-[16px] text-text-heading leading-snug pr-4">{faq.q}</span>
                        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0 mt-0.5">
                          <ChevronDown className="h-5 w-5 text-text-muted" />
                        </motion.div>
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                            <div className="px-6 pb-6 border-t border-gray-100 pt-4">
                              <p className="text-[16px] text-text-secondary leading-relaxed">{faq.a}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-6 bg-mist rounded-2xl p-7 text-center border border-gray-100">
            <p className="font-manrope font-bold text-[19px] text-text-heading mb-2">Still have questions?</p>
            <p className="text-[15px] text-text-secondary mb-5">Contact our team directly and we will be happy to help.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="mailto:hello.sopyachina@gmail.com"
                className="inline-flex items-center gap-2 text-[15px] font-semibold text-white bg-navy px-5 py-2.5 rounded-xl hover:bg-navy-600 transition-all">
                Email Us <ArrowRight className="h-4 w-4" />
              </a>
              <Link href="/contact" className="inline-flex items-center gap-2 text-[15px] font-semibold text-navy border border-navy/20 px-5 py-2.5 rounded-xl hover:bg-white transition-all">
                Submit Inquiry
              </Link>
              <Link href="/refund-policy" className="inline-flex items-center gap-2 text-[15px] font-medium text-text-secondary border border-gray-200 px-5 py-2.5 rounded-xl hover:bg-white transition-all">
                Refund &amp; Claims Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
