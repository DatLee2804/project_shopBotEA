'use client';

import React from 'react';

interface FlagIconProps {
  code: string; // ISO 3166-1 alpha-2 lowercase, e.g. 'vn', 'us', 'cn', 'gb'
  className?: string;
}

export function FlagIcon({ code, className = 'w-5 h-3.5 rounded-[2px] object-cover flex-shrink-0 shadow-sm' }: FlagIconProps) {
  const iso = code.toLowerCase();

  // Crisp inline SVGs for the 3 core languages so they always load instantaneously offline/online
  if (iso === 'vn') {
    return (
      <svg viewBox="0 0 30 20" className={className} aria-hidden="true">
        <rect width="30" height="20" fill="#DA251D" />
        <polygon
          fill="#FFCD00"
          points="15,4 16.76,9.41 22.45,9.41 17.85,12.75 19.61,18.16 15,14.82 10.39,18.16 12.15,12.75 7.55,9.41 13.24,9.41"
        />
      </svg>
    );
  }

  if (iso === 'cn') {
    return (
      <svg viewBox="0 0 30 20" className={className} aria-hidden="true">
        <rect width="30" height="20" fill="#DE2910" />
        <polygon
          fill="#FFDE00"
          points="5,2.5 5.88,5.2 8.72,5.2 6.42,6.88 7.3,9.58 5,7.91 2.7,9.58 3.58,6.88 1.28,5.2 4.12,5.2"
        />
        <circle cx="10.2" cy="2.6" r="0.85" fill="#FFDE00" />
        <circle cx="11.8" cy="4.5" r="0.85" fill="#FFDE00" />
        <circle cx="11.8" cy="7.1" r="0.85" fill="#FFDE00" />
        <circle cx="10.2" cy="9.0" r="0.85" fill="#FFDE00" />
      </svg>
    );
  }

  if (iso === 'us' || iso === 'en') {
    return (
      <svg viewBox="0 0 30 20" className={className} aria-hidden="true">
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect y="0" width="30" height="1.54" fill="#B22234" />
        <rect y="3.08" width="30" height="1.54" fill="#B22234" />
        <rect y="6.15" width="30" height="1.54" fill="#B22234" />
        <rect y="9.23" width="30" height="1.54" fill="#B22234" />
        <rect y="12.31" width="30" height="1.54" fill="#B22234" />
        <rect y="15.38" width="30" height="1.54" fill="#B22234" />
        <rect y="18.46" width="30" height="1.54" fill="#B22234" />
        <rect width="12.5" height="10.77" fill="#3C3B6E" />
        <g fill="#FFFFFF">
          <circle cx="2.1" cy="2" r="0.55" />
          <circle cx="4.7" cy="2" r="0.55" />
          <circle cx="7.3" cy="2" r="0.55" />
          <circle cx="9.9" cy="2" r="0.55" />
          <circle cx="3.4" cy="4" r="0.55" />
          <circle cx="6.0" cy="4" r="0.55" />
          <circle cx="8.6" cy="4" r="0.55" />
          <circle cx="2.1" cy="6" r="0.55" />
          <circle cx="4.7" cy="6" r="0.55" />
          <circle cx="7.3" cy="6" r="0.55" />
          <circle cx="9.9" cy="6" r="0.55" />
          <circle cx="3.4" cy="8" r="0.55" />
          <circle cx="6.0" cy="8" r="0.55" />
          <circle cx="8.6" cy="8" r="0.55" />
        </g>
      </svg>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w40/${iso}.png`}
      srcSet={`https://flagcdn.com/w80/${iso}.png 2x`}
      alt={iso.toUpperCase()}
      loading="lazy"
      className={className}
    />
  );
}
