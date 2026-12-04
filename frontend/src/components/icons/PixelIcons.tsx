import React from 'react';

export type PixelIconName =
  | 'gamepad'
  | 'arcade'
  | 'controller'
  | 'keyboardMouse'
  | 'gamingPc'
  | 'console'
  | 'cart'
  | 'wishlist'
  | 'library'
  | 'download'
  | 'search'
  | 'deals'
  | 'freeGames'
  | 'trophy'
  | 'multiplayer'
  | 'achievements'
  | 'settings'
  | 'profile'
  | 'aiRobot'
  | 'action'
  | 'adventure'
  | 'rpg'
  | 'racing'
  | 'sports'
  | 'shooting'
  | 'horror'
  | 'simulation'
  | 'strategy'
  | 'fighting'
  | 'survival'
  | 'indie';

interface PixelIconProps {
  name: PixelIconName;
  size?: number;
  className?: string;
}

export const PixelIcon: React.FC<PixelIconProps> = ({
  name,
  size = 20,
  className = '',
}) => {
  const renderPaths = () => {
    switch (name) {
      case 'aiRobot':
        return (
          <>
            <rect x="7" y="1" width="2" height="2" fill="#22D3EE" />
            <rect x="3" y="3" width="10" height="8" fill="#8B5CF6" />
            <rect x="4" y="4" width="8" height="6" fill="#11152B" />
            <rect x="5" y="6" width="2" height="2" fill="#22D3EE" />
            <rect x="9" y="6" width="2" height="2" fill="#22D3EE" />
            <rect x="6" y="9" width="4" height="1" fill="#22C55E" />
            <rect x="2" y="6" width="1" height="3" fill="#F97316" />
            <rect x="13" y="6" width="1" height="3" fill="#F97316" />
            <rect x="4" y="11" width="8" height="4" fill="#6D28D9" />
            <rect x="6" y="12" width="4" height="2" fill="#FEF3C7" />
          </>
        );
      case 'arcade':
        return (
          <>
            <rect x="3" y="1" width="10" height="2" fill="#F97316" />
            <rect x="3" y="3" width="10" height="6" fill="#8B5CF6" />
            <rect x="4" y="4" width="8" height="4" fill="#080914" />
            <rect x="5" y="5" width="2" height="2" fill="#22D3EE" />
            <rect x="9" y="5" width="2" height="1" fill="#22C55E" />
            <rect x="2" y="9" width="12" height="2" fill="#6D28D9" />
            <rect x="4" y="9" width="1" height="1" fill="#F97316" />
            <rect x="10" y="9" width="1" height="1" fill="#22D3EE" />
            <rect x="3" y="11" width="10" height="4" fill="#4C1D95" />
            <rect x="7" y="12" width="2" height="2" fill="#FEF3C7" />
          </>
        );
      case 'gamepad':
      case 'controller':
        return (
          <>
            <rect x="2" y="5" width="12" height="6" fill="#8B5CF6" />
            <rect x="1" y="7" width="2" height="4" fill="#6D28D9" />
            <rect x="13" y="7" width="2" height="4" fill="#6D28D9" />
            <rect x="4" y="6" width="1" height="3" fill="#FEF3C7" />
            <rect x="3" y="7" width="3" height="1" fill="#FEF3C7" />
            <rect x="10" y="6" width="1" height="1" fill="#22D3EE" />
            <rect x="12" y="7" width="1" height="1" fill="#22C55E" />
            <rect x="10" y="8" width="1" height="1" fill="#F97316" />
          </>
        );
      case 'keyboardMouse':
        return (
          <>
            <rect x="1" y="5" width="10" height="6" fill="#334155" />
            <rect x="2" y="6" width="2" height="1" fill="#22D3EE" />
            <rect x="5" y="6" width="2" height="1" fill="#22D3EE" />
            <rect x="8" y="6" width="2" height="1" fill="#22D3EE" />
            <rect x="2" y="8" width="7" height="2" fill="#8B5CF6" />
            <rect x="12" y="5" width="3" height="6" fill="#F97316" />
            <rect x="13" y="6" width="1" height="2" fill="#FEF3C7" />
          </>
        );
      case 'gamingPc':
        return (
          <>
            <rect x="2" y="2" width="12" height="9" fill="#475569" />
            <rect x="3" y="3" width="10" height="7" fill="#080914" />
            <rect x="4" y="4" width="4" height="2" fill="#22D3EE" />
            <rect x="4" y="7" width="7" height="1" fill="#8B5CF6" />
            <rect x="6" y="11" width="4" height="2" fill="#64748B" />
            <rect x="4" y="13" width="8" height="1" fill="#94A3B8" />
          </>
        );
      case 'console':
        return (
          <>
            <rect x="2" y="4" width="12" height="8" fill="#1E293B" />
            <rect x="3" y="5" width="10" height="2" fill="#22D3EE" />
            <rect x="3" y="9" width="6" height="1" fill="#8B5CF6" />
            <rect x="11" y="9" width="2" height="1" fill="#22C55E" />
          </>
        );
      case 'cart':
        return (
          <>
            <rect x="1" y="3" width="3" height="2" fill="#FEF3C7" />
            <rect x="3" y="5" width="11" height="2" fill="#22D3EE" />
            <rect x="4" y="7" width="9" height="4" fill="#8B5CF6" />
            <rect x="5" y="12" width="2" height="2" fill="#F97316" />
            <rect x="10" y="12" width="2" height="2" fill="#F97316" />
          </>
        );
      case 'wishlist':
        return (
          <>
            <rect x="3" y="4" width="4" height="3" fill="#F97316" />
            <rect x="9" y="4" width="4" height="3" fill="#F97316" />
            <rect x="2" y="5" width="12" height="4" fill="#F97316" />
            <rect x="4" y="9" width="8" height="2" fill="#FB923C" />
            <rect x="6" y="11" width="4" height="2" fill="#FB923C" />
            <rect x="7" y="13" width="2" height="1" fill="#FEF3C7" />
          </>
        );
      case 'library':
        return (
          <>
            <rect x="2" y="3" width="3" height="10" fill="#8B5CF6" />
            <rect x="6" y="2" width="3" height="11" fill="#22D3EE" />
            <rect x="10" y="4" width="4" height="9" fill="#F97316" />
            <rect x="11" y="6" width="2" height="2" fill="#FEF3C7" />
          </>
        );
      case 'download':
        return (
          <>
            <rect x="7" y="2" width="2" height="6" fill="#22C55E" />
            <rect x="4" y="6" width="8" height="2" fill="#22C55E" />
            <rect x="6" y="8" width="4" height="2" fill="#4ADE80" />
            <rect x="2" y="12" width="12" height="2" fill="#22D3EE" />
          </>
        );
      case 'search':
        return (
          <>
            <rect x="4" y="2" width="5" height="2" fill="#22D3EE" />
            <rect x="2" y="4" width="2" height="5" fill="#22D3EE" />
            <rect x="9" y="4" width="2" height="5" fill="#22D3EE" />
            <rect x="4" y="9" width="5" height="2" fill="#22D3EE" />
            <rect x="10" y="10" width="2" height="2" fill="#F97316" />
            <rect x="12" y="12" width="2" height="2" fill="#F97316" />
          </>
        );
      case 'deals':
        return (
          <>
            <rect x="3" y="2" width="6" height="2" fill="#F97316" />
            <rect x="2" y="4" width="9" height="6" fill="#F97316" />
            <rect x="5" y="5" width="2" height="2" fill="#FEF3C7" />
            <rect x="8" y="8" width="5" height="5" fill="#22C55E" />
            <rect x="9" y="10" width="3" height="1" fill="#080914" />
          </>
        );
      case 'freeGames':
        return (
          <>
            <rect x="3" y="3" width="10" height="3" fill="#22C55E" />
            <rect x="2" y="6" width="12" height="7" fill="#16A34A" />
            <rect x="7" y="3" width="2" height="10" fill="#FEF3C7" />
            <rect x="2" y="8" width="12" height="2" fill="#FEF3C7" />
          </>
        );
      case 'trophy':
      case 'achievements':
        return (
          <>
            <rect x="4" y="2" width="8" height="6" fill="#FBBF24" />
            <rect x="2" y="3" width="2" height="3" fill="#F59E0B" />
            <rect x="12" y="3" width="2" height="3" fill="#F59E0B" />
            <rect x="6" y="8" width="4" height="3" fill="#F59E0B" />
            <rect x="4" y="11" width="8" height="2" fill="#FEF3C7" />
          </>
        );
      case 'multiplayer':
        return (
          <>
            <rect x="3" y="3" width="4" height="4" fill="#22D3EE" />
            <rect x="2" y="8" width="6" height="5" fill="#8B5CF6" />
            <rect x="9" y="3" width="4" height="4" fill="#F97316" />
            <rect x="8" y="8" width="6" height="5" fill="#22C55E" />
          </>
        );
      case 'settings':
        return (
          <>
            <rect x="6" y="2" width="4" height="2" fill="#94A3B8" />
            <rect x="6" y="12" width="4" height="2" fill="#94A3B8" />
            <rect x="2" y="6" width="2" height="4" fill="#94A3B8" />
            <rect x="12" y="6" width="2" height="4" fill="#94A3B8" />
            <rect x="4" y="4" width="8" height="8" fill="#8B5CF6" />
            <rect x="6" y="6" width="4" height="4" fill="#080914" />
          </>
        );
      case 'profile':
        return (
          <>
            <rect x="5" y="2" width="6" height="5" fill="#FEF3C7" />
            <rect x="3" y="8" width="10" height="6" fill="#22D3EE" />
          </>
        );
      case 'action':
        return (
          <>
            <rect x="7" y="1" width="2" height="10" fill="#22D3EE" />
            <rect x="4" y="9" width="8" height="2" fill="#F97316" />
            <rect x="7" y="11" width="2" height="4" fill="#FEF3C7" />
          </>
        );
      case 'adventure':
        return (
          <>
            <rect x="7" y="2" width="2" height="2" fill="#22C55E" />
            <rect x="5" y="4" width="6" height="4" fill="#22D3EE" />
            <rect x="3" y="8" width="10" height="5" fill="#8B5CF6" />
          </>
        );
      case 'rpg':
        return (
          <>
            <rect x="4" y="2" width="8" height="8" fill="#8B5CF6" />
            <rect x="6" y="4" width="4" height="4" fill="#FEF3C7" />
            <rect x="5" y="10" width="6" height="4" fill="#F97316" />
          </>
        );
      case 'racing':
        return (
          <>
            <rect x="2" y="6" width="12" height="4" fill="#F97316" />
            <rect x="4" y="4" width="7" height="2" fill="#22D3EE" />
            <rect x="3" y="10" width="3" height="3" fill="#FEF3C7" />
            <rect x="10" y="10" width="3" height="3" fill="#FEF3C7" />
          </>
        );
      case 'sports':
        return (
          <>
            <rect x="4" y="3" width="8" height="10" fill="#22C55E" />
            <rect x="3" y="5" width="10" height="6" fill="#22C55E" />
            <rect x="6" y="6" width="4" height="4" fill="#FEF3C7" />
          </>
        );
      case 'shooting':
        return (
          <>
            <rect x="7" y="1" width="2" height="14" fill="#F97316" />
            <rect x="1" y="7" width="14" height="2" fill="#F97316" />
            <rect x="5" y="5" width="6" height="6" fill="none" stroke="#22D3EE" strokeWidth="2" />
          </>
        );
      case 'horror':
        return (
          <>
            <rect x="4" y="3" width="8" height="8" fill="#E2E8F0" />
            <rect x="5" y="6" width="2" height="2" fill="#080914" />
            <rect x="9" y="6" width="2" height="2" fill="#080914" />
            <rect x="5" y="11" width="6" height="3" fill="#CBD5E1" />
          </>
        );
      case 'simulation':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#22D3EE" />
            <rect x="4" y="5" width="8" height="6" fill="#080914" />
            <rect x="6" y="7" width="4" height="2" fill="#22C55E" />
          </>
        );
      case 'strategy':
        return (
          <>
            <rect x="5" y="2" width="6" height="3" fill="#FBBF24" />
            <rect x="6" y="5" width="4" height="5" fill="#8B5CF6" />
            <rect x="4" y="10" width="8" height="3" fill="#22D3EE" />
          </>
        );
      case 'fighting':
        return (
          <>
            <rect x="2" y="4" width="5" height="6" fill="#F97316" />
            <rect x="9" y="4" width="5" height="6" fill="#22D3EE" />
            <rect x="6" y="10" width="4" height="3" fill="#FEF3C7" />
          </>
        );
      case 'survival':
        return (
          <>
            <rect x="7" y="2" width="2" height="4" fill="#F97316" />
            <rect x="5" y="5" width="6" height="5" fill="#FB923C" />
            <rect x="3" y="11" width="10" height="3" fill="#78350F" />
          </>
        );
      case 'indie':
        return (
          <>
            <rect x="7" y="1" width="2" height="3" fill="#22D3EE" />
            <rect x="5" y="4" width="6" height="6" fill="#8B5CF6" />
            <rect x="2" y="6" width="12" height="3" fill="#22C55E" />
            <rect x="6" y="10" width="4" height="4" fill="#F97316" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {renderPaths()}
    </svg>
  );
};
