import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { Sidebar, NAV_ITEMS } from './Sidebar';
import { TopBar } from './TopBar';
import { useStudy } from '../../context/StudyContext';
import { useTheme } from '../../context/ThemeContext';

const pageTurnVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 110 : -110,
    rotateY: dir >= 0 ? 12 : -12,
    scale: 0.965,
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -90 : 90,
    rotateY: dir >= 0 ? -10 : 10,
    scale: 0.965,
  }),
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activePage, setActivePage } = useStudy();
  const { reducedMotion } = useTheme();
  const [direction, setDirection] = useState(1);
  const [prevIdx, setPrevIdx] = useState(0);

  const currentIdx = Math.max(0, NAV_ITEMS.findIndex((n) => n.id === activePage));
  const prevItem = NAV_ITEMS[(currentIdx - 1 + NAV_ITEMS.length) % NAV_ITEMS.length];
  const nextItem = NAV_ITEMS[(currentIdx + 1) % NAV_ITEMS.length];

  useEffect(() => {
    if (currentIdx !== prevIdx) {
      setDirection(currentIdx > prevIdx ? 1 : -1);
      setPrevIdx(currentIdx);
    }
  }, [currentIdx, prevIdx]);

  const goToIndex = (targetIdx: number, dir?: number) => {
    const wrapped = (targetIdx + NAV_ITEMS.length) % NAV_ITEMS.length;
    setDirection(dir ?? (wrapped >= currentIdx ? 1 : -1));
    setActivePage(NAV_ITEMS[wrapped].id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen aurora-bg relative overflow-x-clip flex">
      <div className="fixed inset-0 pointer-events-none grid-pattern opacity-60 z-0" />

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <TopBar onOpenMenu={() => setMobileOpen(true)} />

        {/* Ordered, Animated Horizontal Tabs Bar (matching exact Sidebar order 1 → 9) */}
        <div className="sticky top-[61px] z-20 px-4 lg:px-8 py-2 bg-white/95 dark:bg-[#071A3D]/95 backdrop-blur-md border-b border-[#071A3D]/10 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => goToIndex(idx)}
                  className={`relative shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-[#123B85] dark:text-blue-200 hover:bg-[#EFF6FF] dark:hover:bg-white/10'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="orderedTopTabPill"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] shadow-md shadow-[#2563EB]/25"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10 shrink-0" />
                  <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Deep Navy -> Deep Blue -> Royal Blue transition line on every page switch */}
        {!reducedMotion && (
          <motion.div
            key={`bar-${activePage}`}
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="h-[3px] w-full bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] origin-left sticky top-[106px] z-20 pointer-events-none"
          />
        )}

        <main
          className="flex-1 px-4 lg:px-8 py-6 pb-8 max-w-[1440px] w-full mx-auto overflow-x-hidden flex flex-col justify-between gap-8"
          style={{ perspective: '1400px' }}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activePage}
              custom={direction}
              variants={reducedMotion ? undefined : pageTurnVariants}
              initial={reducedMotion ? { opacity: 1 } : 'enter'}
              animate="center"
              exit={reducedMotion ? { opacity: 1 } : 'exit'}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>

          {/* Clean Docked Bottom Page-Slide Bar (with explicit Dashboard jump + Prev/Next) */}
          <footer className="pt-4 pr-0 sm:pr-28 border-t border-[#071A3D]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => goToIndex(currentIdx - 1, -1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/12 dark:border-white/15 hover:border-[#2563EB] hover:bg-[#EFF6FF] dark:hover:bg-[#123B85] shadow-sm transition-all"
            >
              <ChevronLeft className="w-4 h-4 text-[#2563EB] dark:text-blue-300" />
              <span className="hidden sm:inline text-slate-400 dark:text-blue-200/70 font-medium">Prev:</span>
              <span>{prevItem.label}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goToIndex(0, -1)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border shadow-sm transition-all ${
                  activePage === 'dashboard'
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white dark:bg-[#0e285c] text-[#123B85] dark:text-blue-100 border-[#071A3D]/12 dark:border-white/15 hover:border-[#2563EB]'
                }`}
              >
                <Home className="w-3.5 h-3.5" /> Dashboard
              </button>
              <span className="text-[11px] font-bold font-mono px-2.5 py-1.5 rounded-full bg-white dark:bg-[#0e285c] text-[#123B85] dark:text-blue-100 border border-[#071A3D]/10 dark:border-white/15">
                Tab {currentIdx + 1} / {NAV_ITEMS.length}
              </span>
            </div>

            <button
              onClick={() => goToIndex(currentIdx + 1, 1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#123B85] hover:bg-[#2563EB] text-white shadow-md shadow-[#123B85]/25 transition-all"
            >
              <span className="hidden sm:inline text-blue-200 font-medium">Next:</span>
              <span>{nextItem.label}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
