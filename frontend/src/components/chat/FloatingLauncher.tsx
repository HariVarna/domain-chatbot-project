import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { GameNexusLogo } from '../ui/GameNexusLogo';

interface FloatingLauncherProps {
  isOpen: boolean;
  position: 'bottom-right' | 'bottom-left';
  zIndex: number;
  brandName: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  onClick: () => void;
}

export const FloatingLauncher: React.FC<FloatingLauncherProps> = ({
  isOpen,
  position,
  zIndex,
  brandName,
  logoUrl,
  primaryColor = '#7c3aed',
  secondaryColor = '#2563eb',
  onClick,
}) => {
  const posClass =
    position === 'bottom-left'
      ? 'bottom-4 left-4 sm:bottom-6 sm:left-6'
      : 'bottom-4 right-4 sm:bottom-6 sm:right-6';

  return (
    <div style={{ zIndex }} className={`fixed ${posClass}`}>
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={isOpen ? `Close ${brandName} chat` : `Open ${brandName} chat`}
        aria-expanded={isOpen}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        style={{
          background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
        }}
        className="gn-launcher-glow relative flex h-14 w-14 items-center justify-center rounded-full text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] cursor-pointer"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-center"
            >
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.75, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-center"
            >
              <GameNexusLogo size={28} logoUrl={logoUrl} />
            </motion.span>
          )}
        </AnimatePresence>

        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#070B14]"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </span>
        )}
      </motion.button>
    </div>
  );
};
