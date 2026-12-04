import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import type { ChatMessage } from '@gamenexus/shared';
import { formatMessageTime } from '../../utils/formatters';
import { GameNexusLogo } from '../ui/GameNexusLogo';
import {
  DealCardPreview,
  GameCardPreview,
  GiveawayCardPreview,
} from './GameCardPreview';

interface MessageBubbleProps {
  message: ChatMessage;
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-50">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800/90 px-1 py-0.5 font-mono text-[12px] text-violet-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-violet-400/60 underline-offset-2 text-violet-300 hover:text-violet-200"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function renderMarkdown(content: string): React.ReactNode {
  const lines = content.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={lineIdx} className="mt-2 mb-1 text-xs font-bold uppercase tracking-wide text-violet-300">
          {renderInlineMarkdown(trimmed.slice(4))}
        </h4>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={lineIdx} className="mt-2 mb-1 text-sm font-bold text-white">
          {renderInlineMarkdown(trimmed.slice(3))}
        </h3>
      );
    }
    if (/^[-*•]\s+/.test(trimmed)) {
      return (
        <div key={lineIdx} className="flex items-start gap-1.5 pl-1">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-violet-400" />
          <span>{renderInlineMarkdown(trimmed.replace(/^[-*•]\s+/, ''))}</span>
        </div>
      );
    }
    return (
      <React.Fragment key={lineIdx}>
        {renderInlineMarkdown(line)}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const meta = message.metadata;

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
        className={`flex max-w-[85%] flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}
      >
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
            isUser
              ? 'rounded-br-sm bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-sm'
              : 'rounded-bl-sm border border-slate-700/60 bg-[#131B2E] text-slate-200'
          }`}
        >
          {renderMarkdown(message.content)}
        </div>

        {/* Structured Game Cards */}
        {!isUser && meta?.games && meta.games.length > 0 && (
          <div className="w-full space-y-2">
            {meta.games.slice(0, 2).map((game) => (
              <GameCardPreview key={`${game.provider}-${game.id}`} game={game} />
            ))}
          </div>
        )}

        {/* Structured Price Deals */}
        {!isUser && meta?.deals && meta.deals.length > 0 && (
          <div className="w-full space-y-1.5">
            {meta.deals.slice(0, 3).map((deal, idx) => (
              <DealCardPreview key={`${deal.dealUrl}-${idx}`} deal={deal} />
            ))}
          </div>
        )}

        {/* Structured Giveaways */}
        {!isUser && meta?.giveaways && meta.giveaways.length > 0 && (
          <div className="w-full space-y-1.5">
            {meta.giveaways.slice(0, 3).map((item) => (
              <GiveawayCardPreview key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Source Citations */}
        {!isUser && meta?.citations && meta.citations.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-0.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Sources:
            </span>
            {meta.citations.map((c, idx) =>
              c.url ? (
                <a
                  key={`${c.provider}-${idx}`}
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Fetched ${formatMessageTime(c.fetchedAt)}`}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700/70 bg-[#101729] px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-violet-500/50 hover:text-violet-300"
                >
                  <span>{c.label}</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ) : (
                <span
                  key={`${c.provider}-${idx}`}
                  title={`Fetched ${formatMessageTime(c.fetchedAt)}`}
                  className="inline-flex items-center rounded-md border border-slate-700/70 bg-[#101729] px-1.5 py-0.5 text-[10px] text-slate-400"
                >
                  {c.label}
                </span>
              )
            )}
          </div>
        )}

        <span className="px-1 text-[10.5px] text-slate-500">
          {formatMessageTime(message.createdAt)}
        </span>
      </div>
    </motion.div>
  );
};
