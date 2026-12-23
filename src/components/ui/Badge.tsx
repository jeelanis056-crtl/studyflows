import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'indigo' | 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate';
  className?: string;
}

/** Strictly Deep Blue (#071A3D / #123B85 / #2563EB) & White (#FFFFFF) badge variants — no mixed colors */
export function Badge({ children, variant = 'indigo', className = '' }: BadgeProps) {
  const styles = {
    indigo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/25 text-[#123B85] dark:text-white border-[#2563EB]/25 dark:border-white/25',
    cyan: 'bg-[#2563EB]/10 dark:bg-white/15 text-[#071A3D] dark:text-white border-[#2563EB]/30 dark:border-white/25',
    violet: 'bg-[#071A3D] dark:bg-white text-white dark:text-[#071A3D] border-[#071A3D] dark:border-white',
    emerald: 'bg-[#123B85] dark:bg-[#2563EB] text-white border-[#123B85] dark:border-[#2563EB]',
    amber: 'bg-white dark:bg-[#123B85] text-[#123B85] dark:text-white border-[#123B85]/35 dark:border-white/30',
    rose: 'bg-[#071A3D]/10 dark:bg-white/15 text-[#071A3D] dark:text-white border-[#071A3D]/30 dark:border-white/30',
    slate: 'bg-[#F4F7FC] dark:bg-white/10 text-[#071A3D] dark:text-blue-100 border-[#071A3D]/15 dark:border-white/20',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}
