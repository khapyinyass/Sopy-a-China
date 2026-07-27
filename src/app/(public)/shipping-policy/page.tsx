// src/app/(public)/shipping-policy/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, TruckIcon, Package, FileText, Globe, DollarSign, Clock, Info } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description: 'SOPY a CHINA shipping policy — costs, timelines, terms, and logistics.',
};

export default function ShippingPolicyPage() {
  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Policy</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-5" style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>
              Shipping Policy
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              Everything you need to know about how shipping works at SOPY a CHINA — costs,
              timelines, terms, and how your order gets to you.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 space-y-8">

          {/* Shipping cost responsibility */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div className="flex items-start gap-4 p-6 border-b border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center shrink-0">
                <DollarSign className="h-5 w-5 text-navy" />
              </div>
              <h2 className="font-manrope font-bold text-[20px] text-text-heading pt-1">Shipping Cost Responsibility</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-[16px] text-text-secondary leading-relaxed">
                Shipping costs are <strong className="text-text-heading">not included</strong> in the product price by default.
                Unless otherwise agreed in writing, the buyer is responsible for paying shipping costs.
              </p>
              <p className="text-[16px] text-text-secondary leading-relaxed">
                Shipping will be shown as a <strong className="text-text-heading">separate line item</strong> in your quotation and invoice,
                distinct from the product price. This ensures full transparency on what you are paying for.
              </p>
              <div className="bg-gold/8 border border-gold/20 rounded-xl p-4">
                <p className="text-[14px] text-text-body leading-relaxed">
                  <span className="font-semibold text-text-heading">Note on estimated shipping: </span>
                  At the quotation stage, shipping cost may be shown as an estimate if final weight, volume, or
                  packaging details are not yet confirmed. The final shipping cost will be confirmed before
                  goods are dispatched.
                </p>
              </div>
            </div>
          </div>

          {/* How shipping is calculated */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div className="flex items-start gap-4 p-6 border-b border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center shrink-0">
                <Package className="h-5 w-5 text-navy" />
              </div>
              <h2 className="font-manrope font-bold text-[20px] text-text-heading pt-1">How Shipping Cost is Determined</h2>
            </div>
            <div className="p-6">
              <p className="text-[16px] text-text-secondary leading-relaxed mb-5">
                Shipping costs depend on a number of factors that are specific to each order. These include:
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Product Type & Weight', desc: 'Different products have different weight, volume, and handling requirements.' },
                  { label: 'Quantity & Packaging', desc: 'Larger volumes and specific packaging instructions affect shipping method and cost.' },
                  { label: 'Destination Port / Country', desc: 'International freight costs vary significantly by destination.' },
                  { label: 'Incoterms / Shipping Terms', desc: 'FOB, CIF, EXW, and other terms determine cost allocation between buyer and seller.' },
                  { label: 'Logistics Method', desc: 'Air freight, sea freight, and courier options carry different cost and timeline profiles.' },
                  { label: 'Export Documentation', desc: 'Documentation requirements for specific products and destinations may affect costs.' },
                ].map(({ label, desc }) => (
                  <div key={label} className="bg-mist rounded-xl p-4">
                    <p className="text-[14px] font-semibold text-text-heading mb-1">{label}</p>
                    <p className="text-[13px] text-text-secondary leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Shipping terms */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div className="flex items-start gap-4 p-6 border-b border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-navy" />
              </div>
              <h2 className="font-manrope font-bold text-[20px] text-text-heading pt-1">Shipping Terms (Incoterms)</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-[16px] text-text-secondary leading-relaxed">
                Buyers may specify preferred Incoterms (e.g. FOB, CIF, EXW, DAP) in their inquiry. If not specified,
                our team will confirm the applicable terms as part of the quotation process.
              </p>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { term: 'FOB', desc: 'Free On Board — seller covers costs to the port of loading. Buyer bears risk and freight from that point.' },
                  { term: 'CIF', desc: 'Cost, Insurance & Freight — seller covers cost, insurance and freight to destination port.' },
                  { term: 'EXW', desc: 'Ex Works — buyer collects from seller\'s location and bears all shipping and export costs.' },
                ].map(({ term, desc }) => (
                  <div key={term} className="bg-mist rounded-xl p-4">
                    <p className="font-manrope font-bold text-[16px] text-navy mb-1">{term}</p>
                    <p className="text-[13px] text-text-secondary leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div className="flex items-start gap-4 p-6 border-b border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5 text-navy" />
              </div>
              <h2 className="font-manrope font-bold text-[20px] text-text-heading pt-1">Shipping Timeline</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-[16px] text-text-secondary leading-relaxed">
                Shipping timelines vary based on product readiness, packaging, route, and logistics method.
                Estimated transit times are confirmed as part of the verified quotation.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Sea Freight', desc: 'Typically 7–35 days depending on destination.' },
                  { label: 'Air Freight', desc: 'Typically 3–10 days depending on destination.' },
                  { label: 'Product Preparation', desc: 'Sourcing, packaging, and documentation preparation timeline is confirmed per order.' },
                  { label: 'Export Clearance', desc: 'Chinese customs clearance and documentation may add 3–7 business days.' },
                ].map(({ label, desc }) => (
                  <div key={label} className="bg-mist rounded-xl p-4">
                    <p className="text-[14px] font-semibold text-text-heading mb-1">{label}</p>
                    <p className="text-[13px] text-text-secondary leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Export origin */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div className="flex items-start gap-4 p-6 border-b border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center shrink-0">
                <Globe className="h-5 w-5 text-navy" />
              </div>
              <h2 className="font-manrope font-bold text-[20px] text-text-heading pt-1">Export Origin &amp; Destinations</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-[15px] font-semibold text-text-heading mb-2">Export Origin</p>
                <p className="text-[16px] text-text-secondary leading-relaxed">
                  All products are sourced and exported from China. Primary export points include Guangzhou (Nansha Port),
                  Shenzhen (Shekou Port), Shanghai, Ningbo, and other relevant Chinese ports depending on product type and location.
                </p>
              </div>
              <div>
                <p className="text-[15px] font-semibold text-text-heading mb-2">Destinations</p>
                <p className="text-[16px] text-text-secondary leading-relaxed">
                  We coordinate shipments to destinations worldwide including the Middle East, Europe, Asia, and the Americas.
                  Please specify your destination port or country in your inquiry for accurate shipping coordination.
                </p>
              </div>
            </div>
          </div>

          {/* Tracking */}
          <div className="bg-navy rounded-2xl p-7">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <TruckIcon className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="font-manrope font-bold text-[20px] text-white mb-2">Shipment Tracking</h2>
                <p className="text-white/70 text-[16px] leading-relaxed mb-4">
                  All shipment updates are visible through the SOPY a CHINA tracking portal using your unique Tracking ID.
                  Our team updates the portal as your order progresses through sourcing, packaging, export, and transit stages.
                </p>
                <Link href="/tracking" className="inline-flex items-center gap-2 text-[15px] font-semibold text-gold hover:text-gold-light transition-colors">
                  Track Your Order <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      <section className="section-padding bg-mist">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-[34px] text-text-heading mb-4">Ready to Get a Shipping Quote?</h2>
          <p className="text-[17px] text-text-secondary mb-8">
            Submit your sourcing inquiry with your destination details and we will include shipping
            coordination and cost in your verified quotation.
          </p>
          <Link href="/contact" className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-navy text-white font-semibold hover:bg-navy-600 transition-all shadow-navy text-[16px]">
            Submit Inquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
