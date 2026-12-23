import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

interface MascotProps {
  mood?: 'happy' | 'thinking' | 'celebrating' | 'wave';
  size?: 'sm' | 'md' | 'lg';
  caption?: string;
  onClick?: () => void;
}

export function Mascot({ mood = 'happy', size = 'md', caption, onClick }: MascotProps) {
  const { reducedMotion } = useTheme();
  const dims = size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';
  const eyeStyle = mood === 'thinking' ? 'scale-y-50' : mood === 'celebrating' ? 'scale-110' : '';

  return (
    <motion.div
      onClick={onClick}
      whileHover={reducedMotion ? undefined : { scale: 1.07 }}
      animate={
        reducedMotion
          ? undefined
          : mood === 'celebrating'
            ? { y: [0, -8, 0], rotate: [0, -4, 4, 0] }
            : { y: [0, -5, 0] }
      }
      transition={{ duration: mood === 'celebrating' ? 0.9 : 3.4, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative flex flex-col items-center select-none ${onClick ? 'cursor-pointer' : ''}`}
      title="Nova — StudyFlow AI Assistant Bot"
    >
      <div className={`relative ${dims} flex items-center justify-center rounded-full bg-white/15 ring-2 ring-white/30 shadow-xl`}>
        <svg viewBox="0 0 100 100" className="w-[82%] h-[82%] drop-shadow-[0_6px_14px_rgba(11,37,99,0.35)]">
          <defs>
            <linearGradient id="novaBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
            <linearGradient id="visorBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#071A3D" />
              <stop offset="100%" stopColor="#123B85" />
            </linearGradient>
          </defs>
          {/* Antenna */}
          <line x1="50" y1="10" x2="50" y2="24" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="9" r="5" fill="#2563EB" className={reducedMotion ? '' : 'animate-pulse'} />
          {/* Headphones */}
          <rect x="10" y="42" width="10" height="22" rx="5" fill="#2563EB" />
          <rect x="80" y="42" width="10" height="22" rx="5" fill="#2563EB" />
          {/* Crisp White Robot Head */}
          <rect x="18" y="24" width="64" height="54" rx="22" fill="url(#novaBlueGrad)" stroke="#123B85" strokeWidth="2.5" />
          {/* Deep Blue Visor */}
          <rect x="26" y="38" width="48" height="26" rx="12" fill="url(#visorBlueGrad)" />
          {/* Glowing White/Sky Eyes */}
          <circle cx="40" cy="51" r="5.5" fill="#ffffff" className={`origin-center transition-transform ${eyeStyle}`} />
          <circle cx="60" cy="51" r="5.5" fill="#ffffff" className={`origin-center transition-transform ${eyeStyle}`} />
          {/* Friendly Smile */}
          {mood === 'thinking' ? (
            <circle cx="50" cy="60" r="2.2" fill="#93c5fd" />
          ) : (
            <path d="M43 58 Q50 63 57 58" stroke="#93c5fd" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          )}
          {/* Collar */}
          <rect x="34" y="80" width="32" height="9" rx="4.5" fill="#123B85" />
        </svg>
      </div>
      {caption && (
        <span className="mt-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-white text-[#071A3D] shadow-md">
          {caption}
        </span>
      )}
    </motion.div>
  );
}
