'use client';

import React from 'react';

interface VizinLogoProps {
  variant?: 'badge' | 'plain-white' | 'plain-dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  wordmarkColor?: 'dark' | 'white';
}

export function VizinLogo({
  variant = 'badge',
  size = 'md',
  showWordmark = false,
  wordmarkColor = 'dark',
}: VizinLogoProps) {
  const dims =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'md'
        ? 'w-12 h-12 rounded-2xl'
        : size === 'lg'
          ? 'w-16 h-16 rounded-[20px]'
          : 'w-20 h-20 rounded-3xl';

  const svgSize =
    size === 'sm' ? 20 : size === 'md' ? 28 : size === 'lg' ? 38 : 48;

  const vColor = variant === 'plain-dark' ? '#174D3A' : '#FFFFFF';
  const roofColor = '#35A879';

  const mark = (
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M19 14L24 9L29 14"
        stroke={roofColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 19L24 38L37 19"
        stroke={vColor}
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      {variant === 'badge' ? (
        <div
          className={`${dims} bg-[#174D3A] flex items-center justify-center shadow-sm shrink-0`}
        >
          {mark}
        </div>
      ) : (
        <div className="flex items-center justify-center shrink-0">{mark}</div>
      )}
      {showWordmark && (
        <span
          className={`font-display font-extrabold tracking-tight ${
            size === 'xl'
              ? 'text-4xl'
              : size === 'lg'
                ? 'text-2xl'
                : 'text-xl'
          } ${wordmarkColor === 'white' ? 'text-white' : 'text-[#174D3A]'}`}
        >
          VIZIN
        </span>
      )}
    </div>
  );
}
