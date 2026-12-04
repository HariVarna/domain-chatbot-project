import React from 'react';

interface StatusBadgeProps {
  isOnline: boolean;
  label?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  isOnline,
  label = 'Online • Ready',
}) => {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
      <span className="relative flex h-2 w-2">
        {isOnline && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            isOnline ? 'bg-emerald-400' : 'bg-amber-400'
          }`}
        />
      </span>
      <span>{isOnline ? label : 'Reconnecting...'}</span>
    </span>
  );
};
