import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles, Bot, FileText, Gamepad2, Zap } from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { PageRoute } from '../../types';

interface SlideItem {
  id: string;
  badge: string;
  titleTop: string;
  titleAccent: string;
  titleEnd: string;
  subtitle: string;
  primaryLabel: string;
  primaryTarget: PageRoute;
  secondaryLabel: string;
  secondaryTarget: PageRoute;
  stats: Array<{ value: string; label: string }>;
  icon: typeof Sparkles;
  accentHue: string;
}

const SLIDES: SlideItem[] = [
  {
    id: 'ai-edu',
    badge: 'StudyFlow AI Platform • Powered by AI',
    titleTop: 'Revolutionizing',
    titleAccent: 'Education',
    titleEnd: 'with AI',
    subtitle: 'Experience the future of learning with personalized AI tutoring, instant PDF notes analysis, and animated concept visualizers.',
    primaryLabel: 'Ask AI Tutor',
    primaryTarget: 'tutor',
    secondaryLabel: 'Explore all features',
    secondaryTarget: 'visualizer',
    stats: [
      { value: '95%', label: 'Personalization accuracy' },
      { value: '30%', label: 'Faster exam revision' },
      { value: '100K+', label: 'Practice concepts ready' },
    ],
    icon: Sparkles,
    accentHue: '#2563EB',
  },
  {
    id: 'pdf-ai',
    badge: 'Smart Document Engine • PDF.js',
    titleTop: 'Turn Your PDFs into',
    titleAccent: 'Smart Notes',
    titleEnd: '& Quizzes',
    subtitle: 'Upload textbooks or lecture slides to automatically generate unit summaries, 2/5/10-mark answers with page references, and flashcards.',
    primaryLabel: 'Upload PDF Now',
    primaryTarget: 'pdf',
    secondaryLabel: 'See Study Tools',
    secondaryTarget: 'tools',
    stats: [
      { value: '3 Modes', label: 'Beginner, Detailed, Exam' },
      { value: '100%', label: 'Exact page citations' },
      { value: 'Instant', label: 'Flashcards & mind maps' },
    ],
    icon: FileText,
    accentHue: '#2563EB',
  },
  {
    id: 'bilingual-bot',
    badge: 'Nova AI Bot • Voice & Read-Aloud',
    titleTop: 'Learn Doubts in',
    titleAccent: 'English & Telugu',
    titleEnd: 'Instantly',
    subtitle: 'Ask Nova anytime using text or voice input. Get step-by-step explanations, clean ASCII diagrams, and university-ready exam answers.',
    primaryLabel: 'Open AI Bot',
    primaryTarget: 'tutor',
    secondaryLabel: 'Watch Video Classes',
    secondaryTarget: 'youtube',
    stats: [
      { value: '3 Langs', label: 'English, తెలుగు, Tanglish' },
      { value: '2/5/10', label: 'Mark answer formats' },
      { value: '24/7', label: 'Instant doubt solver' },
    ],
    icon: Bot,
    accentHue: '#60a5fa',
  },
  {
    id: 'gamified',
    badge: 'Interactive Arena • XP & Badges',
    titleTop: 'Master Subjects via',
    titleAccent: 'Games & Live',
    titleEnd: 'Animations',
    subtitle: 'Play MCQ battles, debug real code, solve math puzzles, and watch sorting, stack, and ML gradient descent algorithms animate step-by-step.',
    primaryLabel: 'Start Quiz Battle',
    primaryTarget: 'games',
    secondaryLabel: 'Open Visualizer Lab',
    secondaryTarget: 'visualizer',
    stats: [
      { value: '8 Games', label: 'Unlimited XP practice' },
      { value: '5 Labs', label: 'Interactive animations' },
      { value: 'Live', label: 'Streak & badge rewards' },
    ],
    icon: Gamepad2,
    accentHue: '#2563EB',
  },
];

/** Sculptural animated 3D glossy blue ribbon coil inspired by the reference visual */
function AnimatedGlossyCoil({ accent, reducedMotion }: { accent: string; reducedMotion: boolean }) {
  return (
    <motion.div
      animate={reducedMotion ? undefined : { y: [0, -14, 0], rotate: [0, 3, -2, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-[340px] lg:h-[340px] flex items-center justify-center select-none pointer-events-none"
    >
      {/* Ambient Royal Blue glow behind sculpture */}
      <div
        className="absolute inset-4 rounded-full blur-3xl opacity-55 transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${accent} 0%, #123B85 45%, transparent 72%)` }}
      />

      <motion.svg
        viewBox="0 0 320 320"
        className="relative z-10 w-full h-full drop-shadow-[0_24px_45px_rgba(37,99,235,0.45)]"
      >
        <defs>
          <linearGradient id="coilMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="22%" stopColor="#93c5fd" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="82%" stopColor="#123B85" />
            <stop offset="100%" stopColor="#071A3D" />
          </linearGradient>
          <linearGradient id="coilGloss" x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#EFF6FF" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#3b82f6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#071A3D" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="coilIridescent" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="35%" stopColor="#2563EB" />
            <stop offset="70%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        {/* Subtle geometric orbital rings */}
        <motion.circle
          cx="160"
          cy="160"
          r="138"
          fill="none"
          stroke="rgba(147,197,253,0.18)"
          strokeWidth="1"
          strokeDasharray="6 8"
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '160px', originY: '160px' }}
        />

        {/* Back glossy helix loops */}
        {[
          { y: 74, rx: 94, ry: 26, rot: -18, delay: 0 },
          { y: 126, rx: 108, ry: 30, rot: -18, delay: 0.25 },
          { y: 178, rx: 104, ry: 28, rot: -18, delay: 0.5 },
          { y: 230, rx: 86, ry: 24, rot: -18, delay: 0.75 },
        ].map((loop, idx) => (
          <motion.g
            key={idx}
            animate={
              reducedMotion
                ? undefined
                : { x: [0, idx % 2 === 0 ? 7 : -7, 0], scaleX: [1, 1.03, 1] }
            }
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: loop.delay }}
            style={{ originX: '160px', originY: `${loop.y}px` }}
          >
            {/* Outer thick glossy tube */}
            <ellipse
              cx="160"
              cy={loop.y}
              rx={loop.rx}
              ry={loop.ry}
              fill="none"
              stroke="url(#coilMain)"
              strokeWidth="26"
              strokeLinecap="round"
              transform={`rotate(${loop.rot} 160 ${loop.y})`}
            />
            {/* Inner iridescent glass highlight */}
            <ellipse
              cx="160"
              cy={loop.y - 3}
              rx={loop.rx - 2}
              ry={loop.ry - 2}
              fill="none"
              stroke="url(#coilIridescent)"
              strokeWidth="8"
              opacity="0.72"
              transform={`rotate(${loop.rot} 160 ${loop.y})`}
            />
            {/* Razor white specular reflection */}
            <path
              d={`M ${160 - loop.rx * 0.72} ${loop.y - 4} Q 160 ${loop.y - loop.ry * 1.45} ${160 + loop.rx * 0.55} ${loop.y - 8}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.88"
              transform={`rotate(${loop.rot} 160 ${loop.y})`}
            />
          </motion.g>
        ))}

        {/* Floating luminous spheres */}
        <motion.circle
          cx="238"
          cy="72"
          r="9"
          fill="url(#coilGloss)"
          animate={reducedMotion ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="82"
          cy="242"
          r="6.5"
          fill="#60a5fa"
          animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        />
      </motion.svg>
    </motion.div>
  );
}

export function HeroCarousel() {
  const { setActivePage } = useStudy();
  const { user } = useAuth();
  const { reducedMotion } = useTheme();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = (nextIdx: number) => {
    const wrapped = (nextIdx + SLIDES.length) % SLIDES.length;
    setDirection(nextIdx >= index ? 1 : -1);
    setIndex(wrapped);
  };

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 6200);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const slide = SLIDES[index];
  const SlideIcon = slide.icon;

  return (
    <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#071A3D] via-[#0d2861] to-[#123B85] text-white shadow-2xl shadow-[#071A3D]/35 border border-white/10">
      {/* Subtle architectural grid lines like reference */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-[#2563EB]/30 blur-3xl pointer-events-none" />

      <div className="relative z-10 px-6 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 min-h-[300px]">
          {/* Animated Text Slide Content */}
          <div className="lg:col-span-7 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={slide.id}
                custom={direction}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: direction > 0 ? 52 : -52 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0, x: direction > 0 ? -42 : 42 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white/10 border border-white/20 text-blue-100 backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-[#60a5fa] animate-pulse" />
                  <SlideIcon className="w-3.5 h-3.5 text-blue-300" />
                  <span>{slide.badge}</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12] text-white">
                  {slide.titleTop}{' '}
                  <span className="bg-gradient-to-r from-[#93c5fd] via-white to-[#60a5fa] bg-clip-text text-transparent">
                    {slide.titleAccent}
                  </span>{' '}
                  {slide.titleEnd}
                </h2>

                <p className="text-sm sm:text-[15px] text-blue-100/90 max-w-xl leading-relaxed">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActivePage(slide.primaryTarget)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-[#2563EB] hover:bg-blue-500 text-white shadow-lg shadow-[#2563EB]/40 transition-colors"
                  >
                    {slide.primaryLabel} <ChevronRight className="w-4 h-4" />
                  </motion.button>
                  <button
                    onClick={() => setActivePage(slide.secondaryTarget)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5 text-blue-300" />
                    {slide.secondaryLabel}
                  </button>
                </div>

                {/* Reference-style bold metrics row */}
                <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg border-t border-white/15">
                  {slide.stats.map((st) => (
                    <div key={st.label}>
                      <div className="font-display text-2xl sm:text-[26px] font-extrabold text-white tracking-tight">
                        {st.value}
                      </div>
                      <div className="text-[11px] text-blue-200/85 leading-snug mt-0.5">{st.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Animated 3D Glossy Ribbon Visual */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <AnimatedGlossyCoil accent={slide.accentHue} reducedMotion={reducedMotion} />
            {user && (
              <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] text-blue-100 mt-1">
                <span>Hi {user.displayName.split(' ')[0]}! Today: {user.studiedMinutesToday}/{user.dailyGoalMinutes} min</span>
                <button
                  onClick={() => setActivePage('tools')}
                  className="text-white font-semibold hover:underline inline-flex items-center gap-0.5"
                >
                  Focus <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Slide Controls */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? 'w-8 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goTo(index - 1)}
              aria-label="Previous slide"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => goTo(index + 1)}
              aria-label="Next slide"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
