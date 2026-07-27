// src/components/layout/Navbar.tsx
'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

import { Logo } from '@/components/ui/logo';

export const navLinks = [
  { href: '/categories', label: 'Sourcing' },
  { href: '/factory-inspection', label: 'Inspections' },
  { href: '/travel-assistance', label: 'Travel Visa' },
  { href: '/trust-center', label: 'Trust Center' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/faq', label: 'FAQ' },
];

export function LogoMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  return <Logo size={size} variant="light" />;
}


export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-[76px]">
            <Link href="/" className="flex items-center shrink-0">
              <LogoMark size="md" />
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href}
                  className={cn('px-3.5 py-1.5 rounded-lg text-[14px] font-semibold transition-all duration-150',
                    pathname === link.href ? 'text-blue-600 bg-blue-50/60' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  )}>
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-2">
              <Link href="/tracking" className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 hover:text-blue-600 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-colors">
                <Search className="h-3.5 w-3.5 text-slate-400" /> Track Sourcing
              </Link>
              <Link href="/contact" className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-lg text-[14px] font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all">
                Request Quote <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <button className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-x-0 top-[76px] z-40 bg-white border-b border-slate-100 shadow-lg lg:hidden">
            <div className="max-w-7xl mx-auto px-6 py-6">
              <nav className="flex flex-col gap-1 mb-6">
                {navLinks.map(link => (
                  <Link key={link.href} href={link.href}
                    className={cn('px-4 py-3 rounded-xl text-[15px] font-semibold transition-colors',
                      pathname === link.href ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50')}>
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
                <Link href="/tracking" className="flex items-center gap-2 px-4 py-3 rounded-xl text-[15px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                  <Search className="h-4 w-4 text-slate-400" /> Track Sourcing
                </Link>
                <Link href="/contact" className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 text-white text-[15px] font-bold shadow-sm">
                  Request Quote <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Spacer to push content below the fixed header */}
      <div className="h-[76px]" />
    </>
  );
}
