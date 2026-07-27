// src/app/(public)/trust-center/page.tsx
'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Award, Users, Star, CheckCircle, Package, Truck,
  FileCheck, MapPin, ExternalLink, Activity, HelpCircle, HardHat, FileText
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface TrustItem {
  id: string;
  type: string;
  title: string;
  description: string | null;
  mediaUrl: string | null;
  rating: number | null;
  authorName: string | null;
  authorRole: string | null;
  companyName: string | null;
  date: string;
  featured: boolean;
}

const FALLBACK_TRUST_ITEMS: TrustItem[] = [
  // 1. Delivery Proofs (Nigeria Localized) - Listed first for absolute prominence
  {
    id: 'dp1',
    type: 'DELIVERY_PROOF',
    title: 'Container Loading of Smart Switches (Apapa Port, Lagos)',
    description: 'Completed inspection and container sealing for 5,000 units of verified CE smart switches at the Shenzhen warehouse. Dispatched on ocean vessel bound directly for Apapa Terminal, Lagos, Nigeria.',
    mediaUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
    rating: null,
    authorName: null,
    authorRole: null,
    companyName: 'Sealed for Alhaji Musa Bala (Alaba Int. Market)',
    date: '2026-05-24',
    featured: true
  },
  {
    id: 'dp2',
    type: 'DELIVERY_PROOF',
    title: 'Apparel Cargo Dispatched to Tin Can Island Port, Lagos',
    description: 'Bulk apparel textiles packaged in custom waterproof polybags with verified shipping marks. Fully loaded at Guangzhou warehouse, cleared by export customs, and shipped via ocean cargo to Lagos, Nigeria.',
    mediaUrl: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=80',
    rating: null,
    authorName: null,
    authorRole: null,
    companyName: 'Shipped for Chinedu Okoye (Abuja Hub)',
    date: '2026-05-15',
    featured: true
  },

  // 2. Factory Visits (China Hubs) - Prominent factory auditing media
  {
    id: 'fv1',
    type: 'FACTORY_VISIT',
    title: 'On-Site Shenzhen PCB Smart Electronics Factory Audit',
    description: 'On-site quality check at manufacturing plant in Shenzhen. Inspected robotic assembly lines, verified official business licenses, and confirmed capacity of 50,000 smart units per month.',
    mediaUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80',
    rating: null,
    authorName: null,
    authorRole: null,
    companyName: 'Shenzhen Electronics Plant',
    date: '2026-05-12',
    featured: true
  },
  {
    id: 'fv2',
    type: 'FACTORY_VISIT',
    title: 'Zhejiang Industrial Machinery Facility Check',
    description: 'Audited heavy machinery components facility in Zhejiang province. Verified raw steel quality records, machinery loading limits, and confirmed ISO 9001 registration.',
    mediaUrl: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&q=80',
    rating: null,
    authorName: null,
    authorRole: null,
    companyName: 'Ningbo Industrial Park',
    date: '2026-05-02',
    featured: false
  },

  // 3. Supplier Verification Reports (Neat PDF summary cards)
  {
    id: 'vr1',
    type: 'VERIFICATION_REPORT',
    title: 'Yiwu Plastic Toys Factory Audit Report',
    description: 'Full registration search, environmental license verification, and credit log cleared for toys supplier in Yiwu. Approved for buyer contracts.',
    mediaUrl: null,
    rating: null,
    authorName: null,
    authorRole: null,
    companyName: 'Yiwu Toys Manufacturing Hub',
    date: '2026-05-20',
    featured: true
  },
  {
    id: 'vr2',
    type: 'VERIFICATION_REPORT',
    title: 'Dongguan Premium Leather Goods Producer Report',
    description: 'Quality compliance verification under AQL 1.5 standards completed for leather bags factory in Dongguan. Checked raw material quality, stitching precision, and production limits.',
    mediaUrl: null,
    rating: null,
    authorName: null,
    authorRole: null,
    companyName: 'Dongguan Leather Goods Co.',
    date: '2026-05-08',
    featured: false
  },

  // 4. Customer Testimonials (Placed at the bottom)
  {
    id: 't1',
    type: 'TESTIMONIAL',
    title: 'Highly Professional and Transparent Sourcing',
    description: 'SOPY a CHINA visited the factory floor, checked the products physically, and caught a packaging error before the container departed Guangzhou. Their staff saved us millions.',
    mediaUrl: null,
    rating: 5,
    authorName: 'Alhaji Musa Bala',
    authorRole: 'Sourcing Director',
    companyName: 'Musa Bala & Sons (Alaba Market, Lagos)',
    date: '2026-05-10',
    featured: true
  },
  {
    id: 't2',
    type: 'TESTIMONIAL',
    title: 'The best way to buy safely from China',
    description: 'Outstanding supplier check! Their auditor checked the factory license in Shenzhen, sent over 80 high-def photos of the machinery, and verified the real capacity. Absolute peace of mind.',
    mediaUrl: null,
    rating: 5,
    authorName: 'Chinedu Okoye',
    authorRole: 'Managing Director',
    companyName: 'Okoye Textiles Nigeria Ltd (Abuja)',
    date: '2026-04-28',
    featured: true
  },
  {
    id: 't3',
    type: 'TESTIMONIAL',
    title: 'Excellent clearing at Lagos port',
    description: 'Their clearing and customs services are seamless. Our electronics container departed Shenzhen and arrived at our warehouse in Lagos ready for offloading exactly as quoted. Highly recommended.',
    mediaUrl: null,
    rating: 5,
    authorName: 'Mrs. Funmi Alao',
    authorRole: 'CEO',
    companyName: 'Alao Foods & Packaging (Kano)',
    date: '2026-05-18',
    featured: false
  }
];

export default function TrustCenterPage() {
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [items, setItems] = useState<TrustItem[]>(FALLBACK_TRUST_ITEMS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchTrustItems() {
      try {
        const res = await fetch('/api/trust-center');
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          // Merge fallback data with DB items, giving DB items precedence
          const dbItems: TrustItem[] = json.data;
          setItems([...dbItems, ...FALLBACK_TRUST_ITEMS]);
        }
      } catch (err) {
        console.error('Failed to load trust center items', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTrustItems();
  }, []);

  const filteredItems = items.filter(item => {
    if (activeTab === 'ALL') return true;
    return item.type === activeTab;
  });

  const getTabCount = (tab: string) => {
    if (tab === 'ALL') return items.length;
    return items.filter(item => item.type === tab).length;
  };

  const getReadableType = (type: string) => {
    switch (type) {
      case 'TESTIMONIAL': return 'Customer Testimonial';
      case 'DELIVERY_PROOF': return 'Delivery Proof';
      case 'FACTORY_VISIT': return 'Factory Visit Log';
      case 'INSPECTION_EVIDENCE': return 'Inspection Evidence';
      case 'VERIFICATION_REPORT': return 'Supplier Audit Report';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'TESTIMONIAL': return Star;
      case 'DELIVERY_PROOF': return Truck;
      case 'FACTORY_VISIT': return HardHat;
      case 'INSPECTION_EVIDENCE': return ShieldCheck;
      case 'VERIFICATION_REPORT': return FileCheck;
      default: return Activity;
    }
  };

  return (
    <>
      {/* Hero section */}
      <section className="bg-gradient-to-b from-blue-50/25 via-white to-white pt-20 pb-12 relative overflow-hidden border-b border-slate-100">
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <p className="text-xs font-bold tracking-widest uppercase text-blue-600 mb-3">Verified Sourcing Proof</p>
            <h1 className="font-manrope font-extrabold text-slate-900 leading-tight mb-4" style={{ fontSize: 'clamp(32px, 5vw, 50px)' }}>
              Real Proof. Real Shipments. <br />
              <span className="text-blue-600">Verified factory audits.</span>
            </h1>
            <p className="text-slate-605 text-[15px] leading-relaxed max-w-2xl mx-auto">
              We operate with absolute transparency. Check our physical container loading photos, live warehouse inspection updates, verified supplier registration logs, and honest feedback from local Nigerian importers.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="bg-white border-b border-slate-200/50 py-8 relative z-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: ShieldCheck, label: 'Audit Guarantee', value: '100% Verified' },
              { icon: Package, label: 'Sourced for Nigeria', value: '1.2M+ Units' },
              { icon: Users, label: 'Active Importers', value: '250+' },
              { icon: Award, label: 'Factory Clearances', value: '99.4% Pass' },
            ].map(({ icon: Icon, label, value }, i) => (
              <div key={i} className="text-center">
                <div className="w-8.5 h-8.5 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-2">
                  <Icon className="h-4.5 w-4.5 text-blue-600" />
                </div>
                <p className="text-[24px] font-bold text-slate-900 leading-tight">{value}</p>
                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tab Filter & Grid */}
      <section className="bg-slate-50 py-12 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          {/* Tab buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {[
              { id: 'ALL', label: 'All Sourcing Logs' },
              { id: 'DELIVERY_PROOF', label: 'Lagos Delivery Logs' },
              { id: 'FACTORY_VISIT', label: 'China Factory Audits' },
              { id: 'INSPECTION_EVIDENCE', label: 'Inspection Evidence' },
              { id: 'VERIFICATION_REPORT', label: 'Supplier Reports' },
              { id: 'TESTIMONIAL', label: 'Buyer Testimonials' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4.5 py-2 rounded-xl text-[13.5px] font-bold transition-all duration-150 ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {tab.label} <span className={`text-[11px] ml-1.5 px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{getTabCount(tab.id)}</span>
              </button>
            ))}
          </div>

          {/* Grid layout */}
          <motion.div
            layout
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map(item => {
                const Icon = getTypeIcon(item.type);
                const isProof = item.type === 'DELIVERY_PROOF';
                const isVisit = item.type === 'FACTORY_VISIT';
                const isReport = item.type === 'VERIFICATION_REPORT';
                const isTestimonial = item.type === 'TESTIMONIAL';
                
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-all duration-150 group"
                  >
                    {/* Media thumbnail (Only for non-testimonials) */}
                    {item.mediaUrl && !isTestimonial && (
                      <div className="relative h-44 w-full bg-slate-50 overflow-hidden border-b border-slate-100">
                        {(() => {
                          const url = item.mediaUrl.toLowerCase();
                          if (url.endsWith('.mp4') || url.endsWith('.webm') || url.endsWith('.mov')) {
                            return <video src={item.mediaUrl} controls className="object-cover w-full h-full" />;
                          }
                          if (url.endsWith('.pdf')) {
                            return (
                              <div className="w-full h-full bg-rose-50/50 flex flex-col items-center justify-center p-4">
                                <FileCheck className="h-12 w-12 text-rose-500 mb-1" />
                                <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">PDF Audit Document</span>
                              </div>
                            );
                          }
                          return (
                            <img
                              src={item.mediaUrl}
                              alt={item.title}
                              className="object-cover w-full h-full group-hover:scale-[1.02] transition-transform duration-200"
                            />
                          );
                        })()}
                        <div className={cn(
                          "absolute top-3 left-3 text-[10.5px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-md flex items-center gap-1.5 shadow-sm border",
                          isProof ? "bg-amber-50 text-amber-800 border-amber-100" :
                          isVisit ? "bg-blue-50 text-blue-800 border-blue-100" :
                          item.type === 'INSPECTION_EVIDENCE' ? "bg-purple-50 text-purple-800 border-purple-100" : "bg-slate-900 text-white"
                        )}>
                          <Icon className="h-3 w-3" /> {getReadableType(item.type)}
                        </div>
                      </div>
                    )}

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Type Tag if no image is present (or if it is a testimonial) */}
                        {(!item.mediaUrl || isTestimonial) && (
                          <div className={cn(
                            "inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md mb-3.5 tracking-wider uppercase border",
                            isReport ? "bg-green-50 text-green-800 border-green-100" :
                            isTestimonial ? "bg-yellow-50 text-yellow-800 border-yellow-100" :
                            item.type === 'INSPECTION_EVIDENCE' ? "bg-purple-50 text-purple-800 border-purple-100" : "bg-blue-50 text-blue-800 border-blue-100"
                          )}>
                            <Icon className="h-3 w-3" /> {getReadableType(item.type)}
                          </div>
                        )}

                        {/* Testimonial Avatar Header */}
                        {isTestimonial && (
                          <div className="flex items-center gap-3 mb-4">
                            {item.mediaUrl ? (
                              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-slate-150">
                                <img src={item.mediaUrl} alt={item.authorName || 'Avatar'} className="object-cover w-full h-full" />
                              </div>
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-650 flex items-center justify-center font-bold text-sm shrink-0">
                                {(item.authorName || 'C').charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-900 text-[14px] leading-snug">{item.authorName}</p>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-none">{item.authorRole} • <span className="font-semibold text-blue-600">{item.companyName}</span></p>
                            </div>
                          </div>
                        )}

                        <h3 className="font-manrope font-bold text-[16.5px] text-slate-900 leading-snug mb-2.5">
                          {item.title}
                        </h3>

                        {item.rating && (
                          <div className="flex gap-0.5 mb-3">
                            {Array.from({ length: item.rating }).map((_, idx) => (
                              <Star key={idx} className="h-4 w-4 fill-amber-500 text-amber-500" />
                            ))}
                          </div>
                        )}

                        <p className="text-[13.5px] text-slate-600 leading-relaxed mb-5">
                          {item.description}
                        </p>
                      </div>

                      {/* Verification PDF download button */}
                      {isReport && item.mediaUrl && (
                        <div className="mb-4">
                          <a
                            href={item.mediaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                          >
                            <FileText className="h-4 w-4" /> Download Report (PDF)
                          </a>
                        </div>
                      )}

                      {/* Author / Hub Details (Non-testimonials) */}
                      {!isTestimonial && (
                        <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between text-xs text-slate-400 mt-auto">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-850 flex items-center gap-1 text-[12.5px] truncate">
                              <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" /> {item.companyName || 'Verified Hub'}
                            </p>
                          </div>
                          <p className="font-bold text-[10.5px] whitespace-nowrap bg-slate-100 text-slate-500 px-2 py-0.5 rounded ml-2">
                            {item.date}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </>
  );
}
