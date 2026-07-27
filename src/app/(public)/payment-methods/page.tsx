// src/app/(public)/payment-methods/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Building2, Globe, Bitcoin, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Payment Methods',
  description: 'Accepted payment methods at SOPY a CHINA — bank transfer, online banking, and cryptocurrency by arrangement.',
};

const methods = [
  {
    icon: Building2,
    title: 'International Bank Transfer (SWIFT / Wire)',
    badge: 'Primary',
    badgeColor: 'bg-navy text-white',
    content: [
      'Bank transfer via SWIFT or wire is our primary accepted payment method.',
      'Payment details including bank name, account number, and SWIFT code are provided in your invoice.',
      'Transfers can be made in USD, EUR, GBP, AED, or other agreed currencies.',
      'Payment is confirmed by our team upon receipt and your order status is updated accordingly.',
    ],
  },
  {
    icon: Globe,
    title: 'Online Banking Transfer',
    badge: 'Accepted',
    badgeColor: 'bg-green-light text-green-export border border-green-200',
    content: [
      'We accept online banking transfers from international banks.',
      'Please ensure your transfer includes your Tracking ID as the payment reference.',
      'Allow 1–3 business days for international transfers to clear and be confirmed.',
      'Once confirmed by our team, your order status will be updated on the tracking portal.',
    ],
  },
  {
    icon: Bitcoin,
    title: 'Cryptocurrency Payment',
    badge: 'By Arrangement',
    badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200',
    content: [
      'Cryptocurrency payments are accepted by arrangement.',
      'If you prefer to pay in crypto, please indicate this during communication with our team after receiving your quotation.',
      'Accepted cryptocurrency and wallet details will be confirmed at the invoice stage on a per-order basis.',
      'Payment is considered complete once the transaction has been verified on-chain and confirmed by our team.',
      'We do not operate an automated crypto checkout — all crypto payments are manually reviewed and confirmed.',
    ],
  },
  {
    icon: FileText,
    title: 'Invoice-Based Payment Flow',
    badge: 'All Orders',
    badgeColor: 'bg-navy/8 text-navy',
    content: [
      'All payments follow an invoice-based workflow.',
      'Your invoice will include: product description, quantity, unit price, shipping cost (as a separate line item), total amount due, payment deadline, and payment instructions.',
      'Payment is only required after you have received and reviewed your verified quotation and agreed to proceed.',
      'Your order status on the tracking portal updates once payment is confirmed by our team.',
    ],
  },
];

export default function PaymentMethodsPage() {
  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Payments</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-5" style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>
              Payment Methods
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              We support multiple payment methods to make international transactions convenient
              and accessible for buyers worldwide.
            </p>
          </div>
        </div>
      </section>

      {/* Important note */}
      <div className="bg-gold/10 border-b border-gold/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <p className="text-[15px] text-text-body">
            <span className="font-semibold text-text-heading">How payment works: </span>
            Payment is only required after you have received a verified quotation and agreed to proceed.
            All payments are manually confirmed by our team before your order status is updated.
          </p>
        </div>
      </div>

      <section className="section-padding bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 space-y-6">
          {methods.map(({ icon: Icon, title, badge, badgeColor, content }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
              <div className="flex items-start justify-between gap-4 p-6 border-b border-gray-100">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-navy" />
                  </div>
                  <h2 className="font-manrope font-bold text-[19px] text-text-heading pt-1">{title}</h2>
                </div>
                <span className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full ${badgeColor}`}>
                  {badge}
                </span>
              </div>
              <div className="p-6">
                <ul className="flex flex-col gap-3">
                  {content.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="h-4 w-4 text-green-export mt-0.5 shrink-0" />
                      <p className="text-[15px] text-text-secondary leading-relaxed">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

          {/* Payment confirmation process */}
          <div className="bg-mist rounded-2xl p-7 border border-gray-100">
            <h3 className="font-manrope font-bold text-[19px] text-text-heading mb-4">Payment Confirmation Process</h3>
            <div className="grid sm:grid-cols-4 gap-4">
              {[
                { step: '01', label: 'Receive Invoice', desc: 'You receive a detailed invoice with payment instructions.' },
                { step: '02', label: 'Make Payment', desc: 'Transfer via your preferred payment method with Tracking ID as reference.' },
                { step: '03', label: 'Notify Our Team', desc: 'Email us your payment confirmation or transaction reference.' },
                { step: '04', label: 'Status Updated', desc: 'Our team confirms and updates your order status on the portal.' },
              ].map(({ step, label, desc }) => (
                <div key={step} className="bg-white rounded-xl p-4 border border-gray-100">
                  <span className="font-manrope font-bold text-xs text-gold tracking-wider">{step}</span>
                  <p className="font-manrope font-bold text-[15px] text-text-heading mt-1 mb-1">{label}</p>
                  <p className="text-[13px] text-text-secondary leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Important notes */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <h3 className="font-manrope font-bold text-[18px] text-text-heading">Important Notes</h3>
            </div>
            <div className="flex flex-col gap-3">
              {[
                'Always include your Tracking ID as the payment reference when making a transfer.',
                'Currency exchange rates apply at time of transfer. We confirm the payable amount in your chosen currency at invoice stage.',
                'We do not accept cash payments.',
                'Payment receipts and confirmation details are available through your tracking portal after our team confirms receipt.',
                'Contact us immediately if you experience any issues with your payment transfer.',
              ].map((note, i) => (
                <p key={i} className="text-[15px] text-text-secondary leading-relaxed flex items-start gap-2">
                  <span className="text-navy/40 font-bold text-lg leading-none mt-0.5">·</span>
                  {note}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-mist">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-[34px] text-text-heading mb-4">Ready to Get Started?</h2>
          <p className="text-[17px] text-text-secondary mb-8">
            Submit your sourcing inquiry and our team will send you a verified quotation with full payment details.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-navy text-white font-semibold text-[16px] hover:bg-navy-600 transition-all shadow-navy">
              Request a Quote <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/faq" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border-2 border-navy/20 text-navy font-semibold text-[16px] hover:bg-white transition-all">
              View FAQ
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
