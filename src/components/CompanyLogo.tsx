import React, { useState } from 'react';
import logoAsset from '../../Arish Energy Solar Solutions Logo.png';

interface CompanyLogoProps {
  className?: string;
  alt?: string;
}

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  className = '',
  alt = 'Arish Energy Solutions Pvt Ltd',
}) => {
  const [fallbackStage, setFallbackStage] = useState<'bundled' | 'public' | 'text'>('bundled');

  const handleError = () => {
    setFallbackStage((prev) => (prev === 'bundled' ? 'public' : 'text'));
  };

  if (fallbackStage === 'text') {
    return (
      <span className={`logo-text-fallback ${className}`.trim()} aria-label={alt}>
        <span className="logo-text-main">ARISH ENERGY SOLUTIONS</span>
        <span className="logo-text-sub">PVT LTD</span>
      </span>
    );
  }

  const src =
    fallbackStage === 'bundled'
      ? logoAsset
      : './Arish%20Energy%20Solar%20Solutions%20Logo.png';

  return (
    <img
      src={src}
      alt={alt}
      className={`company-logo-img ${className}`.trim()}
      onError={handleError}
    />
  );
};
