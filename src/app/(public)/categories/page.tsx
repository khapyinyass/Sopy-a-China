// src/app/(public)/categories/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Product Categories',
  description: 'Explore the Chinese export products SOPY a CHINA can source for international buyers.',
};

const categories = [
  {
    id: 'electronics',
    title: 'Consumer Electronics',
    description:
      "China leads the world in electronics manufacturing. We source quality-verified smartphones, accessories, smart home systems, audio gear, and component assemblies directly from Shenzhen and Guangzhou.",
    items: ['Smartphones & Tablets', 'USB Chargers & Cables', 'Power Banks', 'TWS Earbuds & Headphones', 'Bluetooth Speakers', 'Smart Watches', 'LED Ring Lights', 'Smart Plugs & Bulbs', 'PCB Assemblies'],
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&q=85',
    tag: 'High Demand',
  },
  {
    id: 'machinery',
    title: 'Machinery & Industrial',
    description:
      'We coordinate sourcing for industrial machinery, custom mechanical components, manufacturing molds, tooling, and CNC parts matching precise technical blueprints.',
    items: ['Fiber Laser Cutters', 'CNC Routers', 'Plastic Injection Molds', 'Packaging Machinery', 'Pneumatic Valves', 'Hydraulic Components', 'Ball Bearings', 'Hardware Fasteners'],
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=700&q=85',
    tag: null,
  },
  {
    id: 'apparel',
    title: 'Apparel & Textiles',
    description:
      'From custom activewear and fashion garments to raw fabrics and accessories, we work directly with verified textile mills and apparel factories in Yiwu and Zhejiang.',
    items: ['Cotton & Polyester Fabrics', 'Activewear & Leggings', 'Custom T-Shirts & Hoodies', 'Zippers & Buttons', 'Socks & Hosiery', 'Footwear', 'Eco-friendly Bags', 'Traditional Silks'],
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=700&q=85',
    tag: null,
  },
  {
    id: 'home-garden',
    title: 'Home & Garden',
    description:
      'Source high-margin home furnishings, kitchen tools, modern light fixtures, and outdoor garden equipment with full supplier audits.',
    items: ['Office Furniture', 'Kitchen Utensils & Gadgets', 'Pendant Lighting', 'Outdoor Patio Sets', 'Storage & Organizers', 'Silicone Baking Mats', 'Smart Water Sprinklers', 'Synthetic Lawns'],
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&q=85',
    tag: 'Trending',
  },
  {
    id: 'custom',
    title: 'Custom Sourcing Requests',
    description:
      "Don't see what you need? We accept custom sourcing and OEM/ODM manufacturing requests for any product from China. Submit your specifications and our team will verify factories.",
    items: ['Custom OEM/ODM blueprints', 'Specific material grades', 'Custom logo & packaging', 'Container-load logistics', 'Factory supplier audits', 'Recurring supply contracts'],
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=700&q=85',
    tag: 'Custom',
  },
];

export default function CategoriesPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-navy pt-28 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Products</p>
            <h1
              className="font-manrope font-bold text-white leading-tight mb-5"
              style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}
            >
              What We Source
            </h1>
            <p className="text-white/65 text-[18px] leading-relaxed">
              We source export-grade Chinese products across multiple categories.
              All pricing is verified before quotation — no assumptions, no estimates.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing notice */}
      <div className="bg-gold/10 border-b border-gold/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <p className="text-[15px] text-text-body">
            <span className="font-semibold text-text-heading">Pricing note: </span>
            We do not display fixed prices publicly. All pricing is verified at the time of inquiry
            to ensure accuracy. Submit an inquiry to receive a current, verified quotation.
          </p>
        </div>
      </div>

      {/* Categories */}
      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-16">
          {categories.map((cat, i) => (
            <div
              key={cat.id}
              className={`grid lg:grid-cols-2 gap-12 items-center`}
            >
              <div className={`relative rounded-3xl overflow-hidden shadow-large aspect-[4/3] ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
                {cat.tag && (
                  <div className="absolute top-4 left-4 bg-navy text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    {cat.tag}
                  </div>
                )}
              </div>
              <div className={i % 2 === 1 ? 'lg:order-1' : ''}>
                <h2 className="font-manrope font-bold text-[32px] text-text-heading mb-4">{cat.title}</h2>
                <p className="text-[17px] text-text-secondary leading-relaxed mb-6">{cat.description}</p>
                <div className="flex flex-wrap gap-2 mb-7">
                  {cat.items.map((item) => (
                    <span
                      key={item}
                      className="text-xs font-medium text-text-body px-3 py-1.5 rounded-lg bg-mist border border-gray-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/contact?product=${encodeURIComponent(cat.title)}`}
                  className="inline-flex items-center gap-2 text-[15px] font-semibold text-white bg-navy px-5 py-3 rounded-xl hover:bg-navy-600 transition-all shadow-soft"
                >
                  Request Quote for {cat.title.split(' ')[0]}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-mist">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-manrope font-bold text-[34px] text-text-heading mb-4">
            Don&apos;t See What You Need?
          </h2>
          <p className="text-[17px] text-text-secondary leading-relaxed mb-8">
            We accept custom sourcing and manufacturing requests. Tell us what you need and we will verify
            availability from our network of Chinese factories.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-navy text-white font-semibold hover:bg-navy-600 transition-all shadow-navy text-[16px]"
          >
            Submit Custom Request
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
