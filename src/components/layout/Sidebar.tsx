import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Bot,
  FileText,
  Gamepad2,
  GraduationCap,
  Youtube,
  Sparkles,
  Wrench,
  Settings,
  X,
  Flame,
  Zap,
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import type { PageRoute } from '../../types';

export const NAV_ITEMS: Array<{ id: PageRoute; label: string; icon: typeof LayoutDashboard; desc: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Home Overview' },
  { id: 'pdf', label: 'My Library', icon: FileText, desc: 'PDF Notes' },
  { id: 'tutor', label: 'AI Tutor', icon: Bot, desc: 'Ask Doubts' },
  { id: 'youtube', label: 'Video Classes', icon: Youtube, desc: 'YouTube' },
  { id: 'visualizer', label: 'Visualizer', icon: Sparkles, desc: 'Animations' },
  { id: 'games', label: 'Quizzes', icon: Gamepad2, desc: 'Games & XP' },
  { id: 'exam', label: 'Exam Prep', icon: GraduationCap, desc: 'Plans & Mocks' },
  { id: 'tools', label: 'Study Tools', icon: Wrench, desc: 'Timer & Notes' },
  { id: 'settings', label: 'Settings', icon: Settings, desc: 'Profile' },
];

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { activePage, setActivePage } = useStudy();
  const { user } = useAuth();

  const xpInLevel = user ? user.xp % 450 : 0;
  const xpPct = Math.min(100, Math.round((xpInLevel / 450) * 100));

  const content = (
    <div className="flex h-full flex-col p-4 bg-[#071A3D] border-r border-white/10 text-white">
      {/* Brand Logo matching reference */}
      <div className="flex items-center justify-between px-2 mb-7">
        <button
          onClick={() => {
            setActivePage('dashboard');
            onClose();
          }}
          className="flex items-center gap-3 group"
        >
          <img
            src="/studyflow-logo.jpg"
            alt="StudyFlow AI Logo"
            className="h-11 w-11 rounded-xl object-cover ring-2 ring-[#2563EB]/45 shadow-lg shadow-[#2563EB]/30 group-hover:scale-105 transition-transform shrink-0"
          />
          <div className="text-left">
            <div className="font-display text-xl font-extrabold tracking-tight leading-none">
              <span className="text-white">StudyFlow</span>
              <span className="text-[#60a5fa]"> AI</span>
            </div>
            <div className="text-[10px] font-medium text-blue-200/75 mt-1 tracking-wide">
              AI Learning Platform
            </div>
          </div>
        </button>
        <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white" aria-label="Close menu">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                onClose();
              }}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all duration-200 ${
                active
                  ? 'text-white'
                  : 'text-blue-200/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="sidebarActivePill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#123B85] to-[#2563EB]/85 border border-[#60a5fa]/35 shadow-lg shadow-[#2563EB]/25"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#60a5fa]" />
              )}
              <Icon className={`w-4 h-4 relative z-10 shrink-0 ${active ? 'text-white' : 'text-blue-300/75'}`} />
              <span className="relative z-10 text-sm font-semibold truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Compact Student XP Progress */}
      {user && (
        <div className="mt-4 rounded-2xl p-3.5 bg-[#0e285c]/80 border border-white/10">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <Zap className="w-3.5 h-3.5 text-[#60a5fa]" /> Level {user.level}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-blue-300">
              <Flame className="w-3.5 h-3.5" /> {user.streak}d
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60a5fa]" style={{ width: `${xpPct}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-blue-200/75 mt-1.5">
            <span>{user.xp.toLocaleString()} XP</span>
            <span>{450 - xpInLevel} to next</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0 h-screen sticky top-0 z-30">
        {content}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-[#040d24]/70 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 w-64 z-50 lg:hidden shadow-2xl"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
