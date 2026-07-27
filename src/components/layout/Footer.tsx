// src/components/layout/Footer.tsx
import React from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, Globe, MessageCircle } from 'lucide-react';
import { LogoMark } from './Navbar';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-slate-50 border-t border-slate-200/60 text-slate-600">
      <div className="border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase text-amber-700 mb-2">Direct China Sourcing</p>
              <h3 className="font-manrope font-bold text-2xl text-slate-900 leading-tight">
                Ready to source secure shipments from China?
              </h3>
              <p className="text-sm text-slate-500 mt-1">Get custom pricing, supplier verification, and door-to-door delivery.</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link href="/tracking" className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all">Track Order</Link>
              <Link href="/contact" className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-sm">
                Request Quote <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex mb-5"><LogoMark size="lg" /></Link>
            <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-5">VERIFIED IN CHINA • DELIVERED IN NIGERIA</p>
            <p className="text-sm text-slate-500 leading-relaxed mb-6 max-w-sm">
              SOPY a CHINA helps Nigerian importers buy, inspect, and ship goods from China with absolute peace of mind. We handle the entire supplier audit, customs clearance, and logistics.
            </p>
            <div className="flex flex-col gap-2.5">
              <a href="mailto:hello.sopyachina@gmail.com" className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 transition-colors">
                <Mail className="h-4 w-4 text-slate-400" />hello.sopyachina@gmail.com
              </a>
              <a href="https://wa.me/8613957958888" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 transition-colors">
                <MessageCircle className="h-4 w-4 text-slate-400" />+86 139 5795 8888 (WhatsApp Support)
              </a>
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <Globe className="h-4 w-4 text-slate-400" />Offices: Shenzhen, Guangzhou &amp; Yiwu, China
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-slate-900 mb-5">What We Do</p>
            <ul className="flex flex-col gap-3">
              {[{href:'/categories',label:'Product Sourcing'},{href:'/factory-inspection',label:'Factory Inspections'},{href:'/travel-assistance',label:'PU Travel Visa Assistance'},{href:'/trust-center',label:'Our Trust Center'}].map(l=>(
                <li key={l.href}><Link href={l.href} className="text-sm text-slate-500 hover:text-blue-600 transition-colors">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-slate-900 mb-5">Key Services</p>
            <ul className="flex flex-col gap-3">
              {[{href:'/categories',label:'Procurement & Verify'},{href:'/factory-inspection',label:'Supplier Legitimacy Checks'},{href:'/travel-assistance',label:'School Admission Support'},{href:'/tracking',label:'Track Shipping Containers'},{href:'/faq',label:'Frequently Asked Questions'}].map(l=>(
                <li key={l.href}><Link href={l.href} className="text-sm text-slate-500 hover:text-blue-600 transition-colors">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-slate-900 mb-5">Policies</p>
            <ul className="flex flex-col gap-3">
              {[{href:'/refund-policy',label:'Refund & Claims Policy'},{href:'/shipping-policy',label:'Shipping & Port Policy'},{href:'/payment-methods',label:'Payment Methods'}].map(l=>(
                <li key={l.href}><Link href={l.href} className="text-sm text-slate-500 hover:text-blue-600 transition-colors">{l.label}</Link></li>
              ))}
            </ul>
            <div className="mt-5 pt-5 border-t border-slate-200">
              <p className="text-xs font-bold tracking-widest uppercase text-slate-900 mb-3">Popular Hubs</p>
              {['Consumer Electronics','Industrial Machinery','Apparel & Fabrics','Home Decoration'].map(item=>(
                <Link key={item} href="/categories" className="block text-sm text-slate-500 hover:text-blue-600 transition-colors mb-2">{item}</Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">© {year} SOPY a CHINA. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/refund-policy" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Refund Policy</Link>
            <Link href="/shipping-policy" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Shipping Policy</Link>
            <span className="text-xs text-slate-400">Nigeria-China Export Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
