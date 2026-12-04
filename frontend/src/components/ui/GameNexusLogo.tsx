import React from 'react';

interface GameNexusLogoProps {
  size?: number;
  className?: string;
  logoUrl?: string;
  alt?: string;
}

export const GameNexusLogo: React.FC<GameNexusLogoProps> = ({
  size = 24,
  className = '',
  logoUrl,
  alt = 'GameNexus AI Logo',
}) => {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        width={size}
        height={size}
        loading="lazy"
        className={`rounded-md object-contain ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gn-logo-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="55%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path
        d="M16 3L26.5 9V23L16 29L5.5 23V9L16 3Z"
        stroke="url(#gn-logo-grad)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 14.5C10.5 13.4 11.4 12.5 12.5 12.5H19.5C20.6 12.5 21.5 13.4 21.5 14.5V17.8C21.5 19.2 20.4 20.3 19 20.3C18.1 20.3 17.3 19.8 16.9 19H15.1C14.7 19.8 13.9 20.3 13 20.3C11.6 20.3 10.5 19.2 10.5 17.8V14.5Z"
        fill="url(#gn-logo-grad)"
        fillOpacity="0.22"
        stroke="url(#gn-logo-grad)"
        strokeWidth="1.6"
      />
      <circle cx="13.5" cy="15.8" r="1.1" fill="#E2E8F0" />
      <circle cx="18.5" cy="15.8" r="1.1" fill="#22D3EE" />
    </svg>
  );
};
