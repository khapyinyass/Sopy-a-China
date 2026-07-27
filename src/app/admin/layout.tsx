// src/app/admin/layout.tsx
'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, ClipboardList, FileText, LogOut, Menu, X, ChevronRight, Settings, Bell, ImageIcon, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ToastProvider } from '@/components/ui/toast';

import { Logo } from '@/components/ui/logo';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/inquiries', label: 'Inquiries', icon: ClipboardList },
  { href: '/admin/invoice', label: 'Invoices', icon: FileText },
  { href: '/admin/media', label: 'Media', icon: ImageIcon },
  { href: '/admin/trust', label: 'Trust Center', icon: ShieldCheck },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  return (
    <div className="flex flex-col h-full bg-navy w-64">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between" style={{ minHeight: 80 }}>
        <Link href="/admin/dashboard" onClick={onClose} className="flex items-center">
          <Logo size="md" variant="dark" />
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-white/40 hover:text-white p-1 ml-2">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>


      <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href} onClick={onClose}
              className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-all duration-200',
                active ? 'bg-white/15 text-white' : 'text-white/55 hover:bg-white/10 hover:text-white')}>
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              {active && <ChevronRight className="h-3.5 w-3.5 ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[14px] font-medium text-white/55 hover:bg-white/10 hover:text-white transition-all">
          <LogOut className="h-4 w-4 shrink-0" /> Logout
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    if (pathname === '/admin/login') return;
    fetch('/api/admin/me').then(r => { if (!r.ok) router.push('/admin/login'); });
  }, [pathname, router]);

  if (pathname === '/admin/login') return <ToastProvider>{children}</ToastProvider>;

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#F0F3F8] flex">
        <div className="hidden lg:flex shrink-0 h-screen sticky top-0"><SidebarContent /></div>

        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-navy/50 z-20 lg:hidden" onClick={() => setMobileOpen(false)} />
              <motion.div initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: 'spring', damping: 25 }}
                className="fixed left-0 top-0 h-full z-30 lg:hidden">
                <SidebarContent onClose={() => setMobileOpen(false)} />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 lg:px-6 h-14 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 text-text-secondary hover:bg-mist rounded-lg">
                <Menu className="h-5 w-5" />
              </button>
              <Link href="/admin/dashboard" className="lg:hidden flex items-center">
                <Logo size="sm" variant="light" />
              </Link>
            </div>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-3">
              <Link href="/" target="_blank" className="hidden md:flex text-xs text-text-secondary hover:text-navy border border-gray-200 px-3 py-1.5 rounded-lg items-center gap-1.5 transition-colors">
                View Website ↗
              </Link>
              <button className="p-2 rounded-lg text-text-secondary hover:bg-mist transition-colors">
                <Bell className="h-4 w-4" />
              </button>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
