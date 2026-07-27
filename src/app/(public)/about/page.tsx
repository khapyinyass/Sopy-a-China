// src/app/(public)/about/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Shield, Globe, Users, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About SOPY a CHINA',
  description: 'Learn about SOPY a CHINA — our mission, verification approach, and commitment to Chinese sourcing and logistics.',
};

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">About Us</p>
            <h1
              className="font-manrope font-bold text-white leading-tight mb-5"
              style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}
            >
              A More Reliable Way to Source from China
            </h1>
            <p className="text-white/65 text-[18px] leading-relaxed">
              SOPY a CHINA was built to bridge the gap between global buyers
              and Chinese suppliers through a process that prioritises verification,
              communication, and trust.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Our Mission</p>
              <h2 className="font-manrope font-bold text-[38px] text-text-heading leading-tight mb-6">
                Trust Starts with Process
              </h2>
              <p className="text-[17px] text-text-secondary leading-relaxed mb-5">
                We believe that successful international trade depends on transparency and quality control.
                That&apos;s why SOPY a CHINA does not rely on assumptions — we verify pricing, inspect factories,
                and review quality criteria before you commit to payment.
              </p>
              <p className="text-[17px] text-text-secondary leading-relaxed mb-8">
                Our platform and localized presence in Guangzhou, Yiwu, and Shenzhen give international buyers
                the clarity and confidence they need to source from China with professionalism and peace of mind.
              </p>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 text-[15px] font-semibold text-navy hover:text-navy-600 transition-colors"
              >
                See How It Works
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative rounded-3xl overflow-hidden shadow-large aspect-[4/3]">
              <Image
                src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=85"
                alt="SOPY a CHINA business coordination team"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding bg-mist">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-14">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-3">Our Values</p>
            <h2 className="font-manrope font-bold text-[38px] text-text-heading">What We Stand For</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: 'Verification First',
                desc: 'We confirm pricing and inspect suppliers before issuing quotations, ensuring buyers receive accurate information every time.',
              },
              {
                icon: Globe,
                title: 'Global Standards',
                desc: 'Our communication, documentation, and quality reports meet international trade standards that buyers worldwide can rely on.',
              },
              {
                icon: Users,
                title: 'Buyer-Focused',
                desc: 'Everything we do is built around giving the buyer clarity, updates, and confidence throughout the sourcing process.',
              },
              {
                icon: CheckCircle2,
                title: 'Structured Process',
                desc: 'From inquiry to delivery, every step follows a clear, organised process that eliminates confusion and builds trust.',
              },
              {
                icon: Globe,
                title: 'Transparency',
                desc: 'We communicate openly about timelines, pricing, and progress so buyers are never left wondering about their order.',
              },
              {
                icon: Shield,
                title: 'Reliability',
                desc: 'We work to deliver what we promise — verified pricing, organized coordination, and professional logistics support.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-card">
                <div className="w-11 h-11 rounded-xl bg-navy/8 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-navy" />
                </div>
                <h3 className="font-manrope font-bold text-[17px] text-text-heading mb-2">{title}</h3>
                <p className="text-[15px] text-text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-white">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-[38px] text-text-heading mb-5">
            Ready to Work With Us?
          </h2>
          <p className="text-[17px] text-text-secondary leading-relaxed mb-8">
            Submit a sourcing inquiry and receive a verified quotation from our team.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-navy text-white font-semibold hover:bg-navy-600 transition-all shadow-navy text-[16px]"
          >
            Request Current Quote
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
