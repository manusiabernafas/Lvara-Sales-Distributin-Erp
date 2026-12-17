import React from 'react';

export function PixelBrandCrate({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixel-art ${className}`}
      aria-hidden="true"
    >
      <rect x="2" y="3" width="12" height="10" fill="#052E16" />
      <rect x="3" y="4" width="10" height="8" fill="#ECFDF3" />
      <rect x="3" y="4" width="10" height="3" fill="#86EFAC" />
      <rect x="7" y="4" width="2" height="4" fill="#15803D" />
      <rect x="4" y="9" width="2" height="2" fill="#052E16" />
      <rect x="10" y="9" width="2" height="2" fill="#052E16" />
      <rect x="5" y="1" width="6" height="2" fill="#15803D" />
      <rect x="6" y="2" width="4" height="1" fill="#86EFAC" />
    </svg>
  );
}

export function PixelCourierMascot({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className={`pixel-art ${className}`}
      role="img"
      aria-label="Maskot kurir piksel LvaraS&D"
    >
      {/* Leaf antenna / cap */}
      <rect x="10" y="1" width="4" height="1" fill="#052E16" />
      <rect x="9" y="2" width="6" height="2" fill="#15803D" />
      <rect x="10" y="2" width="4" height="1" fill="#86EFAC" />
      <rect x="11" y="4" width="2" height="2" fill="#052E16" />

      {/* Box body outline */}
      <rect x="4" y="6" width="16" height="12" fill="#052E16" />
      {/* Box upper flap */}
      <rect x="5" y="7" width="14" height="3" fill="#86EFAC" />
      <rect x="11" y="7" width="2" height="4" fill="#15803D" />
      {/* Box face */}
      <rect x="5" y="10" width="14" height="7" fill="#ECFDF3" />
      {/* Eyes */}
      <rect x="7" y="12" width="2" height="2" fill="#052E16" />
      <rect x="15" y="12" width="2" height="2" fill="#052E16" />
      <rect x="7" y="12" width="1" height="1" fill="#86EFAC" />
      <rect x="15" y="12" width="1" height="1" fill="#86EFAC" />
      {/* Smile */}
      <rect x="10" y="15" width="4" height="1" fill="#15803D" />

      {/* Arms holding mini parcel */}
      <rect x="2" y="11" width="2" height="3" fill="#052E16" />
      <rect x="20" y="11" width="2" height="3" fill="#052E16" />

      {/* Wheels / Feet */}
      <rect x="6" y="18" width="4" height="3" fill="#052E16" />
      <rect x="7" y="19" width="2" height="1" fill="#86EFAC" />
      <rect x="14" y="18" width="4" height="3" fill="#052E16" />
      <rect x="15" y="19" width="2" height="1" fill="#86EFAC" />
    </svg>
  );
}

export function PixelCloud({ className = 'w-24 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 12"
      shapeRendering="crispEdges"
      className={`pixel-art ${className}`}
      aria-hidden="true"
    >
      <rect x="6" y="2" width="6" height="2" fill="#052E16" />
      <rect x="4" y="4" width="12" height="2" fill="#052E16" />
      <rect x="2" y="6" width="20" height="4" fill="#052E16" />
      <rect x="7" y="3" width="4" height="2" fill="#ECFDF3" />
      <rect x="5" y="5" width="10" height="2" fill="#ECFDF3" />
      <rect x="3" y="7" width="18" height="2" fill="#ECFDF3" />
      <rect x="3" y="8" width="18" height="1" fill="#86EFAC" />
    </svg>
  );
}

export function PixelFeatureIcon({
  variant,
}: {
  variant: 'order' | 'analytics' | 'kop';
}) {
  if (variant === 'order') {
    return (
      <svg
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
        className="pixel-art w-10 h-10 shrink-0"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="18" height="18" fill="#052E16" />
        <rect x="2" y="2" width="16" height="16" fill="#15803D" />
        <rect x="4" y="4" width="12" height="12" fill="#ECFDF3" />
        <rect x="6" y="6" width="8" height="2" fill="#052E16" />
        <rect x="6" y="9" width="6" height="2" fill="#15803D" />
        <rect x="6" y="12" width="5" height="2" fill="#86EFAC" />
        <rect x="12" y="11" width="3" height="3" fill="#052E16" />
      </svg>
    );
  }
  if (variant === 'analytics') {
    return (
      <svg
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
        className="pixel-art w-10 h-10 shrink-0"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="18" height="18" fill="#052E16" />
        <rect x="2" y="2" width="16" height="16" fill="#ECFDF3" />
        <rect x="4" y="11" width="3" height="5" fill="#86EFAC" />
        <rect x="8" y="8" width="3" height="8" fill="#15803D" />
        <rect x="12" y="5" width="3" height="11" fill="#052E16" />
        <rect x="3" y="16" width="14" height="1" fill="#052E16" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
      className="pixel-art w-10 h-10 shrink-0"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="18" height="18" fill="#052E16" />
      <rect x="2" y="2" width="16" height="16" fill="#86EFAC" />
      <rect x="4" y="4" width="12" height="12" fill="#ECFDF3" />
      <rect x="5" y="5" width="3" height="3" fill="#15803D" />
      <rect x="9" y="5" width="6" height="1" fill="#052E16" />
      <rect x="9" y="7" width="4" height="1" fill="#475A4E" />
      <rect x="5" y="9" width="10" height="1" fill="#052E16" />
      <rect x="5" y="11" width="10" height="1" fill="#15803D" />
      <rect x="5" y="13" width="6" height="1" fill="#475A4E" />
    </svg>
  );
}

export function SteppedPixelDivider() {
  return (
    <div className="w-full overflow-hidden leading-none bg-hero-grid select-none" aria-hidden="true">
      <svg
        viewBox="0 0 144 12"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="w-full h-10 md:h-14 block pixel-art"
      >
        {/* Soft leaf hill silhouette */}
        <path
          d="M0 10 H12 V8 H24 V6 H36 V8 H48 V10 H60 V7 H72 V5 H84 V7 H96 V9 H108 V6 H120 V4 H132 V7 H144 V12 H0 Z"
          fill="#86EFAC"
        />
        {/* Pine pixel outline along hill */}
        <path
          d="M0 10 H12 V8 H24 V6 H36 V8 H48 V10 H60 V7 H72 V5 H84 V7 H96 V9 H108 V6 H120 V4 H132 V7 H144 V8 H132 V5 H120 V7 H108 V10 H96 V8 H84 V6 H72 V8 H60 V11 H48 V9 H36 V7 H24 V9 H12 V11 H0 Z"
          fill="#052E16"
          opacity="0.22"
        />
        {/* Stepped Forest Green foreground */}
        <path
          d="M0 11 H8 V9 H20 V11 H32 V10 H44 V8 H56 V10 H68 V11 H80 V9 H92 V11 H104 V10 H116 V8 H128 V10 H140 V11 H144 V12 H0 Z"
          fill="#15803D"
        />
      </svg>
    </div>
  );
}
