import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'ghost' | 'subtle';
}

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  variant = 'ghost',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center rounded-lg transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:opacity-40 disabled:pointer-events-none cursor-pointer';
  const styles =
    variant === 'subtle'
      ? 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/60'
      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70';

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${base} ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
