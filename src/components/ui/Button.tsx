import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'glow';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-[#123B85] hover:bg-[#2563EB] text-white shadow-md shadow-[#071A3D]/20',
    glow: 'bg-[#071A3D] hover:bg-[#123B85] text-white border border-white/20 shadow-lg shadow-[#071A3D]/30',
    secondary:
      'bg-white dark:bg-[#123B85] text-[#071A3D] dark:text-white border border-[#123B85]/20 dark:border-white/25 hover:bg-[#EFF6FF] dark:hover:bg-[#2563EB]',
    ghost: 'text-[#123B85] dark:text-white hover:bg-[#EFF6FF] dark:hover:bg-white/10',
    danger:
      'bg-white dark:bg-[#071A3D] text-[#071A3D] dark:text-white border border-[#071A3D]/30 dark:border-white/30 hover:bg-[#071A3D] hover:text-white dark:hover:bg-white dark:hover:text-[#071A3D]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3 text-base rounded-xl gap-2.5',
  };

  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...(props as Record<string, unknown>)}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </motion.button>
  );
}
