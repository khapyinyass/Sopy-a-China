// src/app/(public)/shipping/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, TruckIcon, Globe, FileText, Package, DollarSign } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shipping & Delivery',
  description: 'Understand how SOPY a CHINA coordinates shipping and delivery for Chinese exports.',
};

export default function ShippingPage() {
  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Logistics</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-5" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
              Shipping &amp; Delivery
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              We coordinate export logistics, customs documentation, and shipment tracking for international buyers sourcing from China.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {[
              { icon: DollarSign, title: 'Shipping Cost is Separate', desc: 'Shipping is not included in the product price. It is shown as a separate line item in your quotation and invoice for full transparency. The buyer generally bears shipping costs unless otherwise agreed.' },
              { icon: Package, title: 'Packaging Coordination', desc: 'We confirm packaging specifications meet buyer requirements and international shipping standards before goods are prepared for dispatch.' },
              { icon: FileText, title: 'Export Documentation', desc: 'We help coordinate required export documents including customs declarations, certificates of origin, and bill of lading documents.' },
              { icon: TruckIcon, title: 'Shipment Preparation', desc: 'We coordinate with factories and logistics partners to prepare goods for shipment after payment is confirmed.' },
              { icon: Globe, title: 'Worldwide Destinations', desc: 'We coordinate shipments to the Middle East, Europe, Asia, Americas, and Africa. Specify your destination in your inquiry.' },
              { icon: TruckIcon, title: 'Delivery Tracking', desc: 'Buyers receive real-time updates on cargo progress through the tracking portal using their unique Tracking ID.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-mist rounded-2xl p-6 border border-gray-100">
                <div className="w-11 h-11 rounded-xl bg-white border border-gray-200 shadow-soft flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-navy" />
                </div>
                <h3 className="font-manrope font-bold text-[17px] text-text-heading mb-2">{title}</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-mist rounded-3xl p-8 md:p-10 border border-gray-100">
            <h2 className="font-manrope font-bold text-[26px] text-text-heading mb-6">Shipping Information</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-manrope font-semibold text-[16px] text-text-heading mb-3">Export Origin</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed mb-5">
                  Products are sourced and exported from China. Primary export ports include Guangzhou (Nansha Port), Shenzhen (Shekou Port), Shanghai, Ningbo, and land ports in Yiwu depending on product type and logistics route.
                </p>
                <h3 className="font-manrope font-semibold text-[16px] text-text-heading mb-3">Shipping Cost</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed">
                  Shipping cost is calculated based on product weight, volume, destination, and shipping method. It is shown as a separate line item. At quotation stage it may be estimated; the final amount is confirmed before loading.
                </p>
              </div>
              <div>
                <h3 className="font-manrope font-semibold text-[16px] text-text-heading mb-3">Shipping Terms (Incoterms)</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed mb-5">
                  Shipping terms (FOB, CIF, EXW, DDP, etc.) are confirmed as part of the quotation process. Buyers can specify preferred Incoterms in their inquiry.
                </p>
                <h3 className="font-manrope font-semibold text-[16px] text-text-heading mb-3">Timeline</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed">
                  Shipping timelines vary based on production ready date, destination, and logistics method. Estimated transit times are confirmed as part of your verified quotation.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/shipping-policy" className="inline-flex items-center gap-2 text-[15px] font-semibold text-navy border border-navy/20 px-5 py-3 rounded-xl hover:bg-mist transition-all">
              View Full Shipping Policy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-padding bg-mist">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-[34px] text-text-heading mb-4">Ready to Ship from China?</h2>
          <p className="text-[17px] text-text-secondary mb-8">
            Submit your inquiry with destination details and we&apos;ll include shipping coordination and cost in your verified quotation.
          </p>
          <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-navy text-white font-semibold hover:bg-navy-600 transition-all shadow-navy text-[16px]">
            Submit Inquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
