import React from 'react';
import { motion } from 'framer-motion';
import { GameNexusLogo } from '../ui/GameNexusLogo';

export const TypingIndicator: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="flex items-end gap-2.5"
      aria-live="polite"
      aria-label="GameNexus AI is typing"
    >
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-500/30 bg-[#131C31]">
        <GameNexusLogo size={17} />
      </div>
      <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-700/60 bg-[#131B2E] px-3.5 py-2.5">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-violet-400"
              animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: dot * 0.16,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
        <span className="text-[11.5px] text-slate-400">Thinking...</span>
      </div>
    </motion.div>
  );
};
