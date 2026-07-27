// src/components/ui/logo.tsx
'use client';
import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark'; // 'light' means light background (dark text), 'dark' means dark background (white text)
  className?: string;
}

export function Logo({ size = 'md', variant = 'light', className }: LogoProps) {
  const textSizeClass = {
    sm: 'text-[15px]',
    md: 'text-[18px]',
    lg: 'text-[22px]',
    xl: 'text-[28px]',
  }[size];

  const iconSizeClass = {
    sm: 'w-7 h-7 text-[13px] rounded-lg',
    md: 'w-9 h-9 text-[16px] rounded-xl',
    lg: 'w-11 h-11 text-[20px] rounded-2xl',
    xl: 'w-14 h-14 text-[26px] rounded-[18px]',
  }[size];

  const textThemeClass = variant === 'dark' ? 'text-white' : 'text-slate-900';

  return (
    <div className={cn("flex items-center gap-2.5 select-none font-manrope", className)}>
      <div className={cn(
        "bg-blue-600 flex items-center justify-center font-extrabold text-white tracking-tighter shrink-0 shadow-md",
        iconSizeClass
      )}>
        S
      </div>
      <div className={cn("font-bold tracking-tight", textThemeClass, textSizeClass)}>
        <span>SOPY</span>
        <span className="text-amber-500 mx-0.5 font-bold">a</span>
        <span className="text-blue-600">CHINA</span>
      </div>
    </div>
  );
}
