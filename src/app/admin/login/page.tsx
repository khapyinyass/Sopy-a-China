// src/app/admin/login/page.tsx
'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { adminLoginSchema, type AdminLoginData } from '@/lib/validators';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';

import { Logo } from '@/components/ui/logo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AdminLoginData>({
    resolver: zodResolver(adminLoginSchema),
  });

  const onSubmit = async (data: AdminLoginData) => {
    setServerError('');
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Login failed');
      router.replace('/admin/dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="relative w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-large overflow-hidden">
          {/* Header — logo */}
          <div className="bg-navy px-8 pt-10 pb-8 flex flex-col items-center gap-5">
            <Logo size="lg" variant="dark" />
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-gold" />
              </div>
              <p className="text-white/55 text-[13px] tracking-wide">Admin Panel — Authorised Access Only</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
            <div>
              <label className="block text-[15px] font-semibold text-text-body mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
                <input type="email" placeholder="admin@sopyachina.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-[15px] text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all"
                  {...register('email')} />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-[15px] font-semibold text-text-body mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
                <input type={showPassword ? 'text' : 'password'} placeholder="••••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-gray-200 text-[15px] text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all"
                  {...register('password')} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-body transition-colors">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            {serverError && <div className="bg-red-50 border border-red-200 rounded-xl p-3.5"><p className="text-[14px] text-red-700">{serverError}</p></div>}

            <button type="submit" disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-navy text-white font-semibold text-[15px] hover:bg-navy-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-navy">
              {isSubmitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><ShieldCheck className="h-4 w-4" /> Sign In</>}
            </button>
          </form>
        </div>
        <p className="text-center text-white/30 text-xs mt-5">Protected access — authorised personnel only</p>
      </motion.div>
    </div>
  );
}
