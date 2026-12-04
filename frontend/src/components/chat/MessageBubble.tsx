import React from 'react';
import { motion } from 'framer-motion';
import type { ChatMessage } from '@gamenexus/shared';
import { formatMessageTime } from '../../utils/formatters';
import { GameNexusLogo } from '../ui/GameNexusLogo';

interface MessageBubbleProps {
  message: ChatMessage;
}

function renderFormattedText(content: string): React.ReactNode {
  const lines = content.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={partIdx} className="font-semibold text-slate-50">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-500/30 bg-[#131C31]"
          aria-hidden="true"
        >
          <GameNexusLogo size={17} />
        </div>
      )}

      <div
        className={`flex max-w-[82%] flex-col ${isUser ? 'items-end' : 'items-start'}`}
      >
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
            isUser
              ? 'rounded-br-sm bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-sm'
              : 'rounded-bl-sm border border-slate-700/60 bg-[#131B2E] text-slate-200'
          }`}
        >
          {renderFormattedText(message.content)}
        </div>
        <span className="mt-1 px-1 text-[10.5px] text-slate-500">
          {formatMessageTime(message.createdAt)}
        </span>
      </div>
    </motion.div>
  );
};
