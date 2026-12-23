import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  height?: string;
  showLabel?: boolean;
  label?: string;
}

export function ProgressBar({
  value,
  max = 100,
  color = 'linear-gradient(90deg, #071A3D, #123B85, #2563EB)',
  height = 'h-2.5',
  showLabel = false,
  label,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex justify-between text-xs mb-1.5 text-[#2d4475] dark:text-blue-100 font-semibold">
          <span>{label || 'Progress'}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div className={`w-full ${height} rounded-full bg-blue-100 dark:bg-white/15 overflow-hidden`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}
