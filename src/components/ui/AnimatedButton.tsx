// src/components/ui/AnimatedButton.tsx
/* From Uiverse.io by mask_guy_0 - https://uiverse.io/mask_guy_0/silent-puma-57
   MIT License, Copyright (c) gharsh11032000 (Harsh Gupta), mask_guy_0 (Baha) */

'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

interface AnimatedButtonProps {
  href: string;
  children: ReactNode;
  variant?: 'dark' | 'solid' | 'outline';
  className?: string;
}

export default function AnimatedButton({ href, children, variant = 'dark', className = '' }: AnimatedButtonProps) {
  
  let baseStyles = "relative flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-sm overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group";
  
  // Styling per varian (tanpa memaksa lebar, biarkan parent yang atur)
  if (variant === 'dark') {
    baseStyles += " bg-slate-900 text-white border-2 border-slate-900";
  } else if (variant === 'solid') {
    baseStyles += " bg-primary-700 text-white border-2 border-primary-700";
  } else if (variant === 'outline') {
    baseStyles += " bg-transparent text-primary-700 border-2 border-primary-700";
  }

  // Warna lingkaran animasi
  const circleColor = variant === 'dark' ? 'bg-white' : variant === 'solid' ? 'bg-white' : 'bg-primary-700';
  
  // Warna teks & panah saat hover (kebalikan dari background)
  const textHoverColor = variant === 'dark' ? 'group-hover:text-slate-900' : variant === 'solid' ? 'group-hover:text-primary-700' : 'group-hover:text-white';
  const svgHoverFill = variant === 'dark' ? 'group-hover:fill-slate-900' : variant === 'solid' ? 'group-hover:fill-primary-700' : 'group-hover:fill-white';

  return (
    <Link href={href} className={`${baseStyles} ${className}`}>
      
      {/* Ikon Panah Masuk (Kiri) */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={`absolute w-4 h-4 -left-[25%] group-hover:left-4 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${variant === 'dark' ? 'fill-white' : variant === 'solid' ? 'fill-white' : 'fill-primary-700'} ${svgHoverFill}`} 
        viewBox="0 0 24 24"
      >
        <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
      </svg>
      
      {/* Teks Tombol */}
      <span className={`relative z-10 -translate-x-2 group-hover:translate-x-2 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${textHoverColor}`}>
        {children}
      </span>

      {/* Lingkaran Background Animasi */}
      <span 
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full opacity-0 group-hover:w-[250px] group-hover:h-[250px] group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${circleColor}`}
      ></span>
      
      {/* Ikon Panah Keluar (Kanan) */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={`absolute w-4 h-4 right-4 group-hover:-right-[25%] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${variant === 'dark' ? 'fill-white' : variant === 'solid' ? 'fill-white' : 'fill-primary-700'} ${svgHoverFill}`} 
        viewBox="0 0 24 24"
      >
        <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
      </svg>
    </Link>
  );
}