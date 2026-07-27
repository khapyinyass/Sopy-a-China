// src/app/(public)/page.tsx
'use client';
import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Shield,
  Globe,
  BarChart3,
  Package,
  TruckIcon,
  ClipboardCheck,
  Search,
  Laptop,
  Wrench,
  Shirt,
  Home,
  Star,
  UserCheck,
  Plane,
  FileSearch,
} from 'lucide-react';

/* ── Animation helpers ─────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

function FadeUp({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? 'visible' : 'hidden'} custom={delay} variants={fadeUp} className={className}>
      {children}
    </motion.div>
  );
}

const trustPoints = [
  { icon: Shield, label: 'Verified Suppliers' },
  { icon: BarChart3, label: 'Factory Inspections' },
  { icon: Globe, label: 'Secure Cargo Shipping' },
  { icon: ClipboardCheck, label: 'Travel Visa Support' },
];

const features = [
  {
    icon: CheckCircle2,
    title: 'Verified Sourcing',
    description: 'We verify pricing, product specifications, and supplier credentials directly at the source before you commit to payment.',
  },
  {
    icon: ClipboardCheck,
    title: 'Factory Inspections',
    description: 'Our team visits factories in Guangzhou, Yiwu, and Shenzhen to inspect production quality and provide detailed reports.',
  },
  {
    icon: Package,
    title: 'Secure Shipments',
    description: 'We handle inland logistics, custom clearances, and coordinate air or sea cargo shipping directly to your destination.',
  },
  {
    icon: TruckIcon,
    title: 'Travel Assistance',
    description: 'Get tourist/business visa documentation, flight & hotel bookings, and localized travel coordination in China.',
  },
];

const processSteps = [
  { step: '01', title: 'Submit Inquiry', desc: 'Specify product, quantity, or inspection/travel requirements.' },
  { step: '02', title: 'Verify & Quote', desc: 'We verify details with Chinese factories and issue a clear quote.' },
  { step: '03', title: 'Payment & Confirm', desc: 'Secure payment is made to confirm procurement or booking.' },
  { step: '04', title: 'Execution & Quality', desc: 'We inspect the factory, purchase goods, or process documentation.' },
  { step: '05', title: 'Ship & Track', desc: 'Track your cargo shipment or visa status using your unique Tracking ID.' },
];

const categories = [
  { icon: Laptop, title: 'Consumer Electronics', items: 'Smartphones, Audio, Smart Home Devices, Accessories' },
  { icon: Wrench, title: 'Machinery & Equipment', items: 'Laser Cutters, CNC Parts, Industrial Tooling' },
  { icon: Shirt, title: 'Apparel & Textiles', items: 'Fashion Clothing, Activewear, Fabrics, Raw Materials' },
  { icon: Home, title: 'Home & Garden', items: 'Furniture, Decor, Kitchen Appliances, Gardening' },
];

export default function HomePage() {
  const [heroImage, setHeroImage] = useState('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80');
  const [verifyImage, setVerifyImage] = useState('https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=900&q=85');
  const [promoImage, setPromoImage] = useState('https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=1800&q=85');
  const [trustImage, setTrustImage] = useState('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&q=85');
  const [featuresImage, setFeaturesImage] = useState('https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=85');

  useEffect(() => {
    fetch('/api/admin/site-images')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          const hero = json.data.find((img: any) => img.key === 'homepage_hero');
          const verify = json.data.find((img: any) => img.key === 'homepage_mission');
          const promo = json.data.find((img: any) => img.key === 'homepage_banner');
          const trust = json.data.find((img: any) => img.key === 'homepage_trust');
          const feat = json.data.find((img: any) => img.key === 'homepage_features');
          if (hero) setHeroImage(hero.currentUrl);
          if (verify) setVerifyImage(verify.currentUrl);
          if (promo) setPromoImage(promo.currentUrl);
          if (trust) setTrustImage(trust.currentUrl);
          if (feat) setFeaturesImage(feat.currentUrl);
        }
      })
      .catch(err => console.error('Failed to load site dynamic banners', err));
  }, []);

  return (
    <>
      {/* ── Hero Section ── */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-gradient-to-b from-blue-50/20 via-white to-white py-16 border-b border-slate-100">
        <div
          className="absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage: 'radial-gradient(#2563EB 0.75px, transparent 0.75px), radial-gradient(#2563EB 0.75px, #ffffff 0.75px)',
            backgroundSize: '40px 40px',
            backgroundPosition: '0 0, 20px 20px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-10 pb-12 w-full">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 rounded-full border border-blue-100 bg-blue-50/50"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-[12px] font-bold tracking-wider uppercase text-blue-700">Verified China-to-Nigeria Sourcing</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="font-manrope font-extrabold text-slate-900 leading-[1.12] tracking-tight mb-5"
                style={{ fontSize: 'clamp(36px, 5.5vw, 56px)' }}
              >
                Buy safely from factories in China. <br />
                <span className="text-blue-600">We verify, inspect, and ship to Lagos.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="text-[16px] md:text-[17px] text-slate-600 leading-relaxed mb-8 max-w-xl"
              >
                Don't lose your money to fake suppliers in China. We check factory prices, inspect product quality on-site, handle all customs clearing, and ship your goods safely to Nigeria.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="flex flex-wrap items-center gap-3.5"
              >
                <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-[15px] hover:bg-blue-700 transition-all shadow-sm">
                  Get a Free Sourcing Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/tracking" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-[15px] hover:bg-slate-50 transition-all">
                  <Search className="h-4 w-4 text-slate-400" />
                  Track Your Order
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="flex items-center gap-8 mt-12 pt-8 border-t border-slate-100"
              >
                {[
                  { value: '100%', label: 'Factories Checked' },
                  { value: '3 Hubs', label: 'Guangzhou, Yiwu, Shenzhen' },
                  { value: '24 Hours', label: 'Fast Quote Response' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-manrope font-bold text-[22px] text-slate-900 leading-none">{stat.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            <div className="lg:col-span-5 hidden lg:block">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative rounded-2xl overflow-hidden border border-slate-150 shadow-md bg-white aspect-[5/4] p-2"
              >
                <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-50">
                  <Image
                    src={heroImage}
                    alt="SOPY a CHINA cargo container shipping"
                    fill
                    className="object-cover"
                    priority
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-slate-100">
                    <p className="text-xs font-bold text-blue-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Container Loading Completed
                    </p>
                    <p className="text-[12px] font-semibold text-slate-800 mt-0.5">Shenzhen Warehouse ready for Shekou Port dispatch</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust Strip ── */}
      <section className="bg-slate-50 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200/50">
            {trustPoints.map(({ icon: Icon, label }, i) => (
              <FadeUp key={label} delay={i * 0.05}>
                <div className="flex items-center gap-3 py-5 px-6 group justify-center md:justify-start">
                  <div className="w-8.5 h-8.5 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <Icon className="h-4.5 w-4.5 text-blue-600" />
                  </div>
                  <span className="text-[14px] font-semibold text-slate-850">{label}</span>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sourcing & Verification Details ── */}
      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <FadeUp>
              <div className="relative rounded-2xl overflow-hidden border border-slate-100 shadow-md aspect-[4/3] p-1.5 bg-slate-50">
                <div className="relative w-full h-full rounded-xl overflow-hidden">
                  <Image
                    src={verifyImage}
                    alt="SOPY a CHINA inspection team checking goods"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-4.5 w-4.5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-[14px] font-bold text-slate-900 leading-tight">100% On-Site Verification</p>
                        <p className="text-xs text-slate-500">We physically count your packages and check product quality</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeUp>

            <div>
              <FadeUp>
                <p className="text-xs font-bold tracking-widest uppercase text-amber-700 mb-3">Our Core Promise</p>
                <h2 className="font-manrope font-extrabold text-[32px] text-slate-900 leading-tight mb-5">
                  How we protect you when buying from China
                </h2>
                <p className="text-[15px] text-slate-600 leading-relaxed mb-5">
                  Buying from manufacturers abroad is risky. Fake suppliers, wrong product sizes, and bad quality are major challenges. At SOPY a CHINA, we act as your physical eyes and hands on the ground in China.
                </p>
                <p className="text-[15px] text-slate-600 leading-relaxed mb-6">
                  We don't just email factories. Our local staff visit factory warehouses in **Shenzhen, Guangzhou, Ningbo, and Yiwu** to verify licenses, count inventories, and inspect specifications before your cargo container departs.
                </p>
                <div className="space-y-3.5 mb-8">
                  {[
                    'We check that the factory is a real, legally registered company.',
                    'We verify product prices directly at the source to prevent hidden markups.',
                    'We handle clearing at the port and coordinate shipping directly to Nigeria.',
                  ].map(point => (
                    <div key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
                      <span className="text-[14.5px] text-slate-700 font-semibold">{point}</span>
                    </div>
                  ))}
                </div>
              </FadeUp>
              <FadeUp delay={0.5}>
                <div className="flex flex-wrap items-center gap-3">
                  <Link href="/contact" className="inline-flex items-center gap-1 text-[14.5px] font-bold text-blue-600 hover:text-blue-700 transition-colors">
                    Start Your Sourcing Inquiry <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="text-slate-300">|</span>
                  <Link href="/how-it-works" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-lg border border-slate-200">
                    See How It Works
                  </Link>
                </div>
              </FadeUp>
            </div>
          </div>
        </div>
      </section>

      {/* ── Services Section ── */}
      <section className="section-padding bg-slate-50 border-t border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center mb-14">
            <div className="lg:col-span-7">
              <FadeUp>
                <p className="text-xs font-bold tracking-widest uppercase text-amber-700 mb-3">Our Services</p>
                <h2 className="font-manrope font-extrabold text-[32px] text-slate-900 leading-tight">
                  Simple sourcing solutions for Nigerian importers
                </h2>
                <p className="text-slate-650 mt-4 text-[15px] leading-relaxed">
                  We handle the entire journey of buying from China so you don't have to worry about supplier reliability, quality issues, or logistics complexities.
                </p>
              </FadeUp>
            </div>
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-150 shadow-sm bg-white aspect-[16/10] p-1.5 hidden lg:block">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-50">
                <Image src={featuresImage} alt="SOPY a CHINA Features" fill className="object-cover" unoptimized />
              </div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description }, i) => (
              <FadeUp key={title} delay={i * 0.05}>
                <div className="group bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-200 h-full">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-5 group-hover:bg-blue-600 transition-all duration-150">
                    <Icon className="h-5 w-5 text-blue-600 group-hover:text-white transition-colors duration-150" />
                  </div>
                  <h3 className="font-manrope font-bold text-[17px] text-slate-900 mb-2.5 leading-tight">{title}</h3>
                  <p className="text-[14px] text-slate-650 leading-relaxed">{description}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sourcing Hubs ── */}
      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <FadeUp>
              <div>
                <p className="text-xs font-bold tracking-widest uppercase text-amber-700 mb-3">Sourcing Categories</p>
                <h2 className="font-manrope font-extrabold text-[32px] text-slate-900 leading-tight">What we buy from China</h2>
              </div>
            </FadeUp>
            <FadeUp delay={0.3}>
              <Link href="/categories" className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-blue-600 hover:text-blue-700 transition-colors">
                View All Categories <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeUp>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map(({ icon: Icon, title, items }, i) => (
              <FadeUp key={title} delay={i * 0.04}>
                <Link href="/categories" className="group block">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/50 p-6 hover:border-blue-200 hover:bg-white hover:shadow-md transition-all duration-200 h-full">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center mb-5 group-hover:bg-blue-600 transition-all duration-150">
                      <Icon className="h-4.5 w-4.5 text-blue-600 group-hover:text-white transition-colors duration-150" />
                    </div>
                    <h3 className="font-manrope font-bold text-[15.5px] text-slate-900 mb-1.5">{title}</h3>
                    <p className="text-[13px] text-slate-500 leading-relaxed">{items}</p>
                    <div className="mt-4 flex items-center gap-1 text-[12.5px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all">
                      Get Sourcing Quote <ArrowRight className="h-3 w-3" />
                    </div>
                  </div>
                </Link>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sourcing Process Steps ── */}
      <section className="section-padding bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#ffffff 0.75px, transparent 0.75px)', backgroundSize: '30px 30px' }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-14">
            <FadeUp>
              <p className="text-xs font-bold tracking-widest uppercase text-amber-500 mb-3">Our Sourcing Process</p>
              <h2 className="font-manrope font-extrabold text-[32px] text-white leading-tight">5 simple steps to get your goods</h2>
              <p className="text-slate-400 mt-3 text-[15px] leading-relaxed">
                We handle the entire journey from your initial product inquiry to safe delivery at the warehouse.
              </p>
            </FadeUp>
          </div>
          <div className="grid md:grid-cols-5 gap-6">
            {processSteps.map(({ step, title, desc }, i) => (
              <FadeUp key={step} delay={i * 0.05}>
                <div className="relative flex flex-col items-center text-center group">
                  {i < processSteps.length - 1 && (
                    <div className="hidden md:block absolute top-6 left-[65%] w-full h-px bg-slate-800" />
                  )}
                  <div className="relative z-10 w-12 h-12 rounded-xl border border-slate-700 bg-slate-800 flex items-center justify-center mb-5 group-hover:border-blue-500 transition-all duration-200">
                    <span className="font-manrope font-bold text-[13px] text-amber-500">{step}</span>
                  </div>
                  <h3 className="font-manrope font-bold text-[14px] text-white leading-snug mb-2">{title}</h3>
                  <p className="text-[12.5px] text-slate-400 leading-relaxed">{desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Shipping & Quality Verification Banner ── */}
      <section className="relative h-[380px] overflow-hidden border-b border-slate-100">
        <Image
          src={promoImage}
          alt="SOPY a CHINA shipping container loading and inspection"
          fill
          className="object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent" />
        <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-8 flex items-center">
          <div className="max-w-md">
            <FadeUp>
              <p className="text-xs font-bold tracking-widest uppercase text-amber-500 mb-4">Nigeria Logistics Hub</p>
              <h2 className="font-manrope font-extrabold text-[32px] text-white leading-tight mb-4">
                The safest shipping route from China to Lagos
              </h2>
              <p className="text-slate-300 text-[15px] leading-relaxed">
                We handle ocean containers and air freight dispatch from Guangzhou to Lagos ports. Rest easy knowing our quality control team checks every single box before dispatch.
              </p>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ── Testimonials Strip ── */}
      <section className="section-padding bg-slate-50 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center mb-12">
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-150 shadow-sm bg-white aspect-[16/10] p-1.5 hidden lg:block">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-50">
                <Image src={trustImage} alt="SOPY a CHINA Verified Trust" fill className="object-cover" unoptimized />
              </div>
            </div>
            <div className="lg:col-span-7">
              <FadeUp>
                <p className="text-xs font-bold tracking-widest uppercase text-blue-600 mb-3">Verified Trust</p>
                <h2 className="font-manrope font-extrabold text-[32px] text-slate-900 leading-tight">
                  What Nigerian importers say about us
                </h2>
                <p className="text-slate-650 mt-4 text-[15px] leading-relaxed">
                  Hundreds of business owners trust SOPY a CHINA to secure their supplier contracts and ship their goods safely to Lagos, Abuja, Port Harcourt, and Kano.
                </p>
              </FadeUp>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { quote: 'We imported 5,000 smart switches. SOPY a CHINA visited the factory floor, checked the CE papers, and handled clearing in Lagos perfectly.', name: 'Alhaji Musa Bala', region: 'Importer, Alaba Int Market (Lagos)' },
              { quote: 'Using their tracking panel to check the status of our container and inspect the loading photos gave us extreme confidence.', name: 'Chinedu Okoye', region: 'Director, Apex Textiles (Abuja)' },
              { quote: 'Their local staff verified our machinery manufacturer in Guangzhou. Excellent customer service in simple, clear language.', name: 'Mrs. Funmi Alao', region: 'Owner, Alao Food Packers (Kano)' },
            ].map(({ quote, name, region }, i) => (
              <FadeUp key={i} delay={i * 0.05}>
                <div className="bg-white rounded-2xl p-6 border border-slate-200/50 shadow-sm">
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-slate-700 text-[14.5px] leading-relaxed mb-5 italic">&ldquo;{quote}&rdquo;</p>
                  <div>
                    <p className="text-[14px] font-bold text-slate-900">{name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{region}</p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Call to Action ── */}
      <section className="section-padding bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <FadeUp>
            <p className="text-xs font-bold tracking-widest uppercase text-blue-600 mb-4">Start Importing Safely</p>
            <h2 className="font-manrope font-extrabold text-[38px] md:text-[44px] text-slate-900 leading-tight mb-5">
              Ready to buy your goods from China?
            </h2>
            <p className="text-[16px] md:text-[17px] text-slate-650 leading-relaxed mb-8 max-w-xl mx-auto">
              Submit your sourcing details now. Our team in Guangzhou will contact the manufacturer, check current prices, and send you a fully verified quote.
            </p>
          </FadeUp>
          <FadeUp delay={0.4}>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-[15px] hover:bg-blue-700 transition-all shadow-sm">
                Get Sourcing Quote <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/tracking" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-[15px] hover:bg-slate-50 transition-all">
                <Search className="h-4 w-4 text-slate-400" />
                Track Sourcing &amp; Cargo
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>
    </>
  );
}
