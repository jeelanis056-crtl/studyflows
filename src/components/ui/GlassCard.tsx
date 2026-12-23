import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  delay?: number;
}

export function GlassCard({ children, className = '', hover = false, onClick, delay = 0 }: GlassCardProps) {
  const { reducedMotion } = useTheme();
  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover && !reducedMotion ? { y: -5, transition: { duration: 0.2 } } : undefined}
      onClick={onClick}
      className={`glass rounded-2xl p-5 transition-shadow duration-300 ${
        hover ? 'cursor-pointer hover:shadow-xl hover:border-[#2563EB]/45 dark:hover:border-blue-300/40' : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
