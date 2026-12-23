import { useState } from 'react';
import { Menu, Moon, Sun, Accessibility, LogIn, LogOut, Search, Bell, Bot } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';

export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { theme, toggleTheme, reducedMotion, toggleReducedMotion } = useTheme();
  const { user, setAuthModalOpen, signOut } = useAuth();
  const { setActivePage, setYoutubeSeedQuery } = useStudy();
  const [search, setSearch] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    setYoutubeSeedQuery(search.trim());
    setActivePage('youtube');
    setSearch('');
  };

  return (
    <header className="sticky top-0 z-20 px-4 lg:px-8 py-3 bg-white/95 dark:bg-[#071A3D]/90 backdrop-blur-xl border-b border-[#071A3D]/10 dark:border-white/10">
      <div className="flex items-center justify-between gap-4">
        {/* Left: mobile menu + reference-style search bar */}
        <div className="flex items-center gap-3 flex-1 max-w-lg min-w-0">
          <button
            onClick={onOpenMenu}
            className="lg:hidden p-2 rounded-xl border border-[#071A3D]/15 dark:border-white/15 hover:bg-blue-50 dark:hover:bg-white/10"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-[#071A3D] dark:text-white" />
          </button>

          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-blue-300/60" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your courses, PDFs, or topics..."
              className="w-full rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#f2f6fc] dark:bg-[#0e285c]/80 text-[#071A3D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-blue-200/50 border border-[#071A3D]/10 dark:border-white/10 outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all"
            />
          </form>
        </div>

        {/* Right: Quick icons + avatar */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActivePage('tutor')}
            title="Open AI Tutor"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-blue-500 text-white shadow-md shadow-[#2563EB]/25 transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            AI Tutor
          </button>

          <button
            onClick={() => setActivePage('exam')}
            title="Upcoming exam reminders"
            className="relative p-2 rounded-xl bg-[#f2f6fc] dark:bg-white/10 text-[#071A3D] dark:text-blue-100 border border-[#071A3D]/10 dark:border-white/10 hover:bg-blue-100 dark:hover:bg-white/20 transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500 ring-2 ring-[#071A3D]" />
          </button>

          <button
            onClick={toggleReducedMotion}
            title={reducedMotion ? 'Enable animations' : 'Reduce motion'}
            className={`p-2 rounded-xl border transition-colors ${
              reducedMotion
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-[#f2f6fc] dark:bg-white/10 text-[#071A3D] dark:text-blue-100 border-[#071A3D]/10 dark:border-white/10 hover:bg-blue-100 dark:hover:bg-white/20'
            }`}
            aria-label="Toggle reduced motion"
          >
            <Accessibility className="w-4 h-4" />
          </button>

          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light White Mode' : 'Switch to Deep Navy Mode'}
            className="p-2 rounded-xl bg-[#f2f6fc] dark:bg-white/10 text-[#071A3D] dark:text-blue-100 border border-[#071A3D]/10 dark:border-white/10 hover:bg-blue-100 dark:hover:bg-white/20 transition-colors"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-blue-300" /> : <Moon className="w-4 h-4 text-[#123B85]" />}
          </button>

          {user && !user.isDemo ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActivePage('settings')}
                className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2563EB] to-[#123B85] text-white text-xs font-bold flex items-center justify-center ring-2 ring-[#2563EB]/40"
                title={user.displayName}
              >
                {user.displayName.charAt(0).toUpperCase()}
              </button>
              <button
                onClick={() => signOut()}
                title="Sign out"
                className="p-2 rounded-xl text-blue-400 hover:bg-brand-500/15"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#123B85] to-[#2563EB] text-white flex items-center justify-center ring-2 ring-[#60a5fa]/40 hover:scale-105 transition-transform"
              title="Sign in to sync your progress"
            >
              <LogIn className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
