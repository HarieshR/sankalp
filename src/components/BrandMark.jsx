import React from 'react';

export function BrandMark({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#FBF9F5" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#B8860B"
        strokeOpacity="0.34"
        strokeWidth="1.5"
      />
      <circle
        cx="32"
        cy="29"
        r="19"
        stroke="#B8860B"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="2 3"
      />
      {/* Sacred Homa Agni Flame tapering into precision GPS pin */}
      <path
        d="M32 10.5C32 10.5 45.5 22.4 45.5 33.4C45.5 41.7 39.5 47.9 32 53.5C24.5 47.9 18.5 41.7 18.5 33.4C18.5 22.4 32 10.5 32 10.5Z"
        fill="url(#sankalpAgni)"
      />
      <path
        d="M32 22C32 22 37.8 28 37.8 33.2C37.8 36.5 35.2 39.2 32 39.2C28.8 39.2 26.2 36.5 26.2 33.2C26.2 28 32 22 32 22Z"
        fill="#FBF9F5"
      />
      <circle cx="32" cy="33.5" r="2.7" fill="#B8860B" />
      <defs>
        <linearGradient id="sankalpAgni" x1="32" y1="10.5" x2="32" y2="53.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D49B27" />
          <stop offset="48%" stopColor="#9E1B1B" />
          <stop offset="100%" stopColor="#6D1010" />
        </linearGradient>
      </defs>
    </svg>
  );
}
