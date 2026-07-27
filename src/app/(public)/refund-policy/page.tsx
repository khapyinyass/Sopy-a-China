// src/app/(public)/refund-policy/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, AlertCircle, CheckCircle2, Clock, FileSearch, Scale } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Refund & Claims Policy',
  description: 'SOPY a CHINA refund and claims policy for international buyers.',
};

const sections = [
  {
    icon: CheckCircle2,
    title: 'Before Procurement Begins',
    color: 'text-green-export',
    bg: 'bg-green-light',
    content: [
      'If you cancel your order before we have commenced procurement with a supplier, you may be eligible for a full or partial refund.',
      'Any bank transfer fees, cryptocurrency transaction costs, or processing charges already incurred may be deducted from the refunded amount.',
      'Cancellations at this stage must be submitted in writing to hello.sopyachina@gmail.com with your tracking ID as reference.',
    ],
  },
  {
    icon: Clock,
    title: 'After Procurement Begins — Before Shipment',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    content: [
      'Once procurement has commenced — meaning we have placed orders with or made payments to suppliers on your behalf — only a partial refund may be available.',
      'The refund amount will depend on costs already committed, including supplier deposits, procurement fees, and any preparation costs.',
      'Our team will communicate the exact refundable amount after reviewing committed costs at the time of cancellation.',
      'Requests must be submitted promptly in writing.',
    ],
  },
  {
    icon: AlertCircle,
    title: 'After Shipment Has Departed',
    color: 'text-red-600',
    bg: 'bg-red-50',
    content: [
      'Once goods have been dispatched from China, we are unable to offer a refund based on a change of mind or change of requirements.',
      'If there is a dispute regarding the goods, it will be reviewed under our Claims Process below.',
      'Buyers are encouraged to review and confirm all specifications, quantity, and packaging details at the quotation and agreement stage before proceeding.',
    ],
  },
  {
    icon: FileSearch,
    title: 'Claims — Goods Do Not Match Agreed Specification',
    color: 'text-navy',
    bg: 'bg-navy/8',
    content: [
      'If goods materially differ from the agreed and approved specification, the buyer may submit a formal claim.',
      'Claims must be submitted within 7 calendar days of confirmed delivery.',
      'The claim must include: photographs of the goods as received, delivery documentation, and a written description of the discrepancy versus the agreed specification.',
      'Our team will review the claim against the approved specification, quotation, photos, and written agreement on file.',
      'Remedies may include: partial refund, replacement arrangement, next-order credit, or negotiated settlement — depending on the nature of the discrepancy.',
      'Claims that are not evidence-based or fall outside the 7-day reporting window will not be eligible for review.',
    ],
  },
  {
    icon: Scale,
    title: 'How to Submit a Claim',
    color: 'text-gold-dark',
    bg: 'bg-gold/10',
    content: [
      'Email hello.sopyachina@gmail.com with subject line: CLAIM — [Your Tracking ID]',
      'Include your full name, company name, tracking ID, and a clear description of the issue.',
      'Attach photographic evidence and any relevant documentation.',
      'Our team will acknowledge your claim within 3 business days and provide a review timeline.',
      'All claims are reviewed on a case-by-case basis and handled professionally.',
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Policy</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-5" style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>
              Refund &amp; Claims Policy
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              We are committed to transparent and fair handling of all refund requests and claims.
              This policy outlines what buyers can expect at each stage of the order process.
            </p>
          </div>
        </div>
      </section>

      <div className="bg-gold/10 border-b border-gold/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <p className="text-[15px] text-text-body">
            <span className="font-semibold text-text-heading">Important: </span>
            Buyers are strongly encouraged to review all product specifications, quantity, packaging, and pricing
            details at the quotation stage before confirming any order. Procurement begins only after buyer approval and payment as applicable.
          </p>
        </div>
      </div>

      <section className="section-padding bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col gap-8">
            {sections.map(({ icon: Icon, title, color, bg, content }) => (
              <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div className="flex items-start gap-4 p-6 border-b border-gray-100">
                  <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <h2 className="font-manrope font-bold text-[20px] text-text-heading pt-1">{title}</h2>
                </div>
                <div className="p-6">
                  <ul className="flex flex-col gap-3">
                    {content.map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-navy/30 mt-2.5 shrink-0" />
                        <p className="text-[16px] text-text-secondary leading-relaxed">{item}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 bg-mist rounded-2xl p-7 border border-gray-100">
            <h3 className="font-manrope font-bold text-[18px] text-text-heading mb-3">General Notes</h3>
            <div className="flex flex-col gap-3">
              {[
                'This policy applies to all orders processed through SOPY a CHINA.',
                'All refund and claim communication must reference your Tracking ID.',
                'SOPY a CHINA may request additional documentation as part of any claim review.',
                'This policy may be updated from time to time. The version in effect at the time of your inquiry governs your order.',
              ].map((note, i) => (
                <p key={i} className="text-[15px] text-text-secondary leading-relaxed flex items-start gap-2">
                  <span className="text-gold font-bold text-lg leading-none mt-0.5">·</span>
                  {note}
                </p>
              ))}
            </div>
          </div>

          <div className="mt-10 text-center">
            <h3 className="font-manrope font-bold text-[22px] text-text-heading mb-3">Have a Question or Claim?</h3>
            <p className="text-[16px] text-text-secondary mb-6">
              Contact our team directly and reference your Tracking ID in your message.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="mailto:hello.sopyachina@gmail.com"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy text-white font-semibold text-[15px] hover:bg-navy-600 transition-all"
              >
                Contact Our Team <ArrowRight className="h-4 w-4" />
              </a>
              <Link href="/faq" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-gray-200 text-text-body font-medium text-[15px] hover:bg-mist transition-all">
                View FAQ
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
