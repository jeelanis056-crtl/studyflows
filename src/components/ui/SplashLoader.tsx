import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, BookOpen, Bot, Trophy, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

type NetworkInfoLike = {
  effectiveType?: string;
  downlink?: number;
};

function readNetworkLabel(): { online: boolean; label: string; paceMs: number } {
  if (typeof navigator === 'undefined') {
    return { online: true, label: 'Connected', paceMs: 7800 };
  }
  if (!navigator.onLine) {
    return { online: false, label: 'Offline — Local Mode', paceMs: 6500 };
  }
  const conn = (navigator as Navigator & { connection?: NetworkInfoLike }).connection;
  const eff = conn?.effectiveType;
  if (eff === 'slow-2g' || eff === '2g') {
    return { online: true, label: 'Slow Network • Optimizing', paceMs: 9500 };
  }
  if (eff === '3g') {
    return { online: true, label: '3G Network • Loading Slides', paceMs: 8500 };
  }
  const speed = conn?.downlink ? ` • ${conn.downlink.toFixed(1)} Mbps` : '';
  return { online: true, label: `Online${speed}`, paceMs: 7800 };
}

const INTRO_SLIDES = [
  {
    id: 'book',
    title: 'Smart PDF Book Learning',
    subtitle: 'Open your notes & watch AI turn pages into summaries, Q&As and quizzes.',
    icon: BookOpen,
    tag: 'Slide 1 of 3',
  },
  {
    id: 'bot',
    title: '24/7 Nova AI Tutor Bot',
    subtitle: 'Ask any doubt in English, Telugu or Tanglish — with voice & diagrams.',
    icon: Bot,
    tag: 'Slide 2 of 3',
  },
  {
    id: 'win',
    title: 'Master Every Exam',
    subtitle: 'Track study plans, play XP quiz battles & visualize algorithms live.',
    icon: Trophy,
    tag: 'Slide 3 of 3',
  },
];

/** 3D Animated Open Book with flipping pages in exact Deep Navy / Deep Blue / Royal Blue / White */
function MiniFlipBook({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative w-44 h-28 flex items-center justify-center perspective-1000 mx-auto">
      <motion.div
        animate={reducedMotion ? undefined : { y: [-2, -12, -2], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-6 z-30 text-white drop-shadow-[0_0_12px_rgba(96,165,250,0.95)]"
      >
        <Sparkles className="w-5 h-5" />
      </motion.div>

      <div className="relative w-40 h-24 preserve-3d" style={{ transform: 'rotateX(16deg)' }}>
        <div className="absolute inset-0 flex rounded-xl shadow-2xl overflow-hidden border border-[#60a5fa]/40">
          <div className="w-1/2 h-full bg-[#123B85] p-1 pr-0">
            <div className="w-full h-full bg-white rounded-l-lg flex flex-col justify-center gap-1.5 px-2.5">
              <div className="h-1 w-3/4 rounded-full bg-[#071A3D]/25" />
              <div className="h-1 w-full rounded-full bg-[#2563EB]/25" />
              <div className="h-1 w-2/3 rounded-full bg-[#123B85]/20" />
            </div>
          </div>
          <div className="w-1/2 h-full bg-[#123B85] p-1 pl-0">
            <div className="w-full h-full bg-white rounded-r-lg flex flex-col justify-center gap-1.5 px-2.5">
              <div className="h-1 w-2/3 rounded-full bg-[#2563EB]/25" />
              <div className="h-1 w-full rounded-full bg-[#071A3D]/20" />
              <div className="h-1 w-3/4 rounded-full bg-[#123B85]/20" />
            </div>
          </div>
        </div>
        <div className="absolute left-1/2 top-0 bottom-0 w-2.5 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#071A3D]/45 to-transparent z-20" />
        {!reducedMotion &&
          [0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ rotateY: 0 }}
              animate={{ rotateY: [0, -180] }}
              transition={{ duration: 1.9, delay: i * 0.55, repeat: Infinity, ease: [0.45, 0.05, 0.55, 0.95] }}
              style={{ transformOrigin: 'left center', left: '50%' }}
              className="absolute top-1 bottom-1 w-[47%] rounded-r-lg bg-gradient-to-r from-[#dbeafe] via-white to-white border border-[#2563EB]/20 z-10 backface-hidden flex flex-col justify-center gap-1.5 px-2"
            >
              <div className="h-1 w-3/4 rounded-full bg-[#2563EB]/35" />
              <div className="h-1 w-full rounded-full bg-[#123B85]/20" />
            </motion.div>
          ))}
      </div>
    </div>
  );
}

export function SplashLoader({ onFinish }: { onFinish: () => void }) {
  const { reducedMotion } = useTheme();
  const [progress, setProgress] = useState(5);
  const [visible, setVisible] = useState(true);
  const [netStatus, setNetStatus] = useState(() => readNetworkLabel());

  useEffect(() => {
    const updateNet = () => setNetStatus(readNetworkLabel());
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    return () => {
      window.removeEventListener('online', updateNet);
      window.removeEventListener('offline', updateNet);
    };
  }, []);

  useEffect(() => {
    let pageLoaded = document.readyState === 'complete';
    let finished = false;
    const onLoad = () => { pageLoaded = true; };
    if (!pageLoaded) window.addEventListener('load', onLoad);

    const startTime = Date.now();
    const targetDuration = reducedMotion ? 550 : netStatus.paceMs;

    const tick = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const ratio = Math.min(1, elapsed / targetDuration);
      const next = Math.min(pageLoaded ? 100 : 94, ratio * 100);
      setProgress(next);

      if ((ratio >= 1 && pageLoaded) || elapsed > 12000) {
        clearInterval(tick);
        if (!finished) {
          finished = true;
          setProgress(100);
          setTimeout(() => {
            setVisible(false);
            setTimeout(onFinish, reducedMotion ? 60 : 520);
          }, reducedMotion ? 60 : 450);
        }
      }
    }, 40);

    return () => {
      clearInterval(tick);
      window.removeEventListener('load', onLoad);
    };
  }, [netStatus.paceMs, onFinish, reducedMotion]);

  const slideIndex = Math.min(INTRO_SLIDES.length - 1, Math.floor((progress / 100) * INTRO_SLIDES.length));
  const slide = INTRO_SLIDES[slideIndex];
  const SlideIcon = slide.icon;

  const dismissNow = () => {
    setProgress(100);
    setVisible(false);
    setTimeout(onFinish, 240);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          onClick={dismissNow}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, x: -60, scale: 1.03 }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#071A3D] via-[#0d2861] to-[#123B85] text-white cursor-pointer select-none px-6"
        >
          {/* Subtle architectural grid matching website */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />

          {/* Glowing moving Royal Blue orbs */}
          {!reducedMotion && (
            <>
              <motion.div
                animate={{ x: [0, 30, 0], y: [0, -24, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-20 left-1/4 w-80 h-80 rounded-full bg-[#2563EB]/35 blur-3xl pointer-events-none"
              />
              <motion.div
                animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-[#60a5fa]/25 blur-3xl pointer-events-none"
              />
            </>
          )}

          <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
            {/* Brand + Network Pill */}
            <div className="flex items-center gap-3 mb-5">
              <img
                src="/studyflow-logo.jpg"
                alt="StudyFlow AI Logo"
                className="w-11 h-11 rounded-xl object-cover ring-2 ring-white/25 shadow-lg"
              />
              <div className="text-left">
                <div className="font-display text-2xl font-extrabold leading-none">
                  <span className="text-white">StudyFlow</span>
                  <span className="text-[#60a5fa]"> AI</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[11px] text-blue-100 mt-1">
                  {netStatus.online ? <Wifi className="w-3 h-3 text-blue-300" /> : <WifiOff className="w-3 h-3 text-blue-300" />}
                  {netStatus.label}
                </div>
              </div>
            </div>

            {/* Animated Sliding Card Showcase inside Loader */}
            <div className="w-full min-h-[250px] rounded-3xl bg-white/10 border border-white/20 backdrop-blur-xl p-6 shadow-2xl overflow-hidden flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 70, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -70, scale: 0.96 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center space-y-4"
                >
                  {slide.id === 'book' ? (
                    <MiniFlipBook reducedMotion={reducedMotion} />
                  ) : (
                    <motion.div
                      animate={reducedMotion ? undefined : { y: [0, -8, 0], scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#2563EB] to-white/95 text-[#071A3D] flex items-center justify-center shadow-2xl shadow-[#2563EB]/45 ring-4 ring-white/20 my-2"
                    >
                      <SlideIcon className="w-11 h-11 text-[#071A3D]" />
                    </motion.div>
                  )}

                  <span className="px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#2563EB]/40 border border-white/20 text-white">
                    {slide.tag}
                  </span>

                  <div>
                    <h2 className="font-display text-xl font-extrabold text-white">{slide.title}</h2>
                    <p className="text-xs text-blue-100/90 mt-1.5 leading-relaxed">{slide.subtitle}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Slide Dot Indicators */}
            <div className="flex items-center gap-2 mt-5">
              {INTRO_SLIDES.map((s, i) => (
                <motion.div
                  key={s.id}
                  animate={{ width: i === slideIndex ? 30 : 8, opacity: i === slideIndex ? 1 : 0.4 }}
                  className="h-2 rounded-full bg-white"
                  transition={{ duration: 0.28 }}
                />
              ))}
            </div>

            {/* Network-Synced Glowing Progress Bar */}
            <div className="mt-5 w-full space-y-2">
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden p-0.5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#60a5fa] to-white shadow-[0_0_12px_rgba(96,165,250,0.9)]"
                  animate={{ width: `${Math.round(progress)}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-blue-100">
                <span>Opening StudyFlow AI…</span>
                <span className="font-mono text-white">{Math.round(progress)}%</span>
              </div>
            </div>

            <p className="mt-5 text-[10px] text-blue-200/60 uppercase tracking-widest">
              Tap anywhere to skip
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
