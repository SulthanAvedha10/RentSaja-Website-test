import React from 'react';

export default function BrandLogo({ size = 'md', showTagline = false, lightText = false }) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };
  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 72"
        className={`${iconSizes[size] || iconSizes.md} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="32" cy="68" rx="14" ry="3" fill="#CBD5E1" fillOpacity="0.65" />
        <path
          d="M32 4C17.64 4 6 15.64 6 30C6 47.5 32 65 32 65C32 65 58 47.5 58 30C58 15.64 46.36 4 32 4Z"
          fill="#123B82"
        />
        <circle cx="32" cy="29" r="18" fill="#FFFFFF" />
        {/* Isometric Box */}
        <path d="M32 19L42 24.5V35.5L32 41L22 35.5V24.5L32 19Z" fill="#123B82" />
        <path d="M32 19L42 24.5L32 30L22 24.5L32 19Z" fill="#1D4F91" />
        <path d="M32 30L42 24.5V35.5L32 41V30Z" fill="#0F2F68" />
        <path d="M27 21.7L37 27.2" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        {/* Top Teal Circular Arrow */}
        <path
          d="M21 24C22.5 18 28 14.5 34.5 15.5C37.5 16 40 17.5 41.8 19.8"
          stroke="#18C6AD"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M18 22.5L21 26.5L25 23.2" stroke="#18C6AD" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {/* Bottom Navy Circular Arrow */}
        <path
          d="M43 34C41.5 40 36 43.5 29.5 42.5"
          stroke="#123B82"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M46 35.5L43 31.5L39 34.8" stroke="#123B82" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="leading-none">
        <div className={`${textSizes[size] || textSizes.md} font-extrabold tracking-tight`}>
          <span className={lightText ? 'text-white' : 'text-[#123B82] dark:text-white'}>Rent</span>
          <span className="text-[#18C6AD]">Saja</span>
        </div>
        {showTagline && (
          <p className="mt-1 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
            Butuh Barang? RentSaja!
          </p>
        )}
      </div>
    </div>
  );
}
