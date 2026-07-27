// src/app/(public)/quality/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, FileCheck, Award, Shield } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Quality Assurance',
  description: "Learn about SOPY a CHINA's quality verification and assurance approach for Chinese exports.",
};

export default function QualityPage() {
  return (
    <>
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Quality</p>
            <h1
              className="font-manrope font-bold text-white leading-tight mb-5"
              style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}
            >
              Quality Assurance
            </h1>
            <p className="text-white/65 text-[18px] leading-relaxed">
              We work to ensure that buyers receive products that meet their stated
              quality requirements and international manufacturing standards.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Our Approach</p>
              <h2 className="font-manrope font-bold text-[38px] text-text-heading mb-6">
                Verification Before Sourcing
              </h2>
              <p className="text-[17px] text-text-secondary leading-relaxed mb-5">
                Before issuing any quotation or procuring cargo, our team conducts supplier checks
                and verifies credentials. We do not work with unverified suppliers or issue quotes
                on assumptions.
              </p>
              <p className="text-[17px] text-text-secondary leading-relaxed">
                This verification process ensures that buyers receive accurate information and can make
                informed decisions before committing to an order.
              </p>
            </div>
            <div className="relative rounded-3xl overflow-hidden shadow-large aspect-[4/3]">
              <Image
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=85"
                alt="Product quality inspection at Chinese factory"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: CheckCircle2,
                title: 'Supplier Verification',
                desc: 'We verify company registrations, licenses, and export capabilities of Chinese factories.',
              },
              {
                icon: FileCheck,
                title: 'Inspection Reports',
                desc: 'Detailed PDF reports, factory photographs, and high-definition video walkthroughs uploaded by our team.',
              },
              {
                icon: Award,
                title: 'Production Testing',
                desc: 'Confirming technical specs, mechanical properties, and packaging quality before container sealing.',
              },
              {
                icon: Shield,
                title: 'On-Site Visits',
                desc: 'Inspectors visually assess facilities and assembly lines to ensure compliance with quality regulations.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-mist rounded-2xl p-6 border border-gray-100">
                <div className="w-11 h-11 rounded-xl bg-white border border-gray-200 shadow-soft flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-green-export" />
                </div>
                <h3 className="font-manrope font-bold text-[17px] text-text-heading mb-2">{title}</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-mist">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-[36px] text-text-heading mb-4">
            Have Quality Questions?
          </h2>
          <p className="text-[17px] text-text-secondary mb-8">
            Include your quality specifications or factory audit request in your sourcing inquiry.
            Our team will coordinate visits before cargo packing.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-navy text-white font-semibold hover:bg-navy-600 transition-all shadow-navy text-[16px]"
          >
            Submit Sourcing Inquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
