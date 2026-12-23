import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Upload,
  Bot,
  Sparkles,
  FileText,
  Clock,
  Flame,
  Zap,
  ArrowRight,
  Plus,
  Pencil,
  Check,
  X,
  Sun,
  Moon,
  Sunset,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudy } from '../context/StudyContext';
import { PERFORMANCE_DATA } from '../lib/demoData';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { DemoBanner } from '../components/ui/DemoBanner';
import { HeroCarousel } from '../components/ui/HeroCarousel';
import { TodaysStudyPlan } from '../components/dashboard/TodaysStudyPlan';
import { ContinueLearningCard } from '../components/dashboard/ContinueLearningCard';
import { UpcomingExamsCard } from '../components/dashboard/UpcomingExamsCard';

export function DashboardPage() {
  const { user, updateUserProfile } = useAuth();
  const { subjects, pdfs, setActivePage } = useStudy();
  const [showSlides, setShowSlides] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');

  const deriveGreetingName = () => {
    const raw = user?.displayName?.trim();
    if (raw && raw.toLowerCase() !== 'student') return raw.split(' ')[0];
    if (user?.email && !user.email.endsWith('.demo') && !user.email.endsWith('.local')) {
      const local = user.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\d+/g, '').trim();
      if (local) {
        const first = local.split(/\s+/)[0];
        return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
      }
    }
    return raw || 'Student';
  };

  const greetingName = deriveGreetingName();

  // Dynamic time-based wishes
  const hour = new Date().getHours();
  const timeWish =
    hour >= 5 && hour < 12
      ? { label: 'Good Morning', quote: 'Fresh mind, fresh start! May today bring clarity and big wins in your studies.', Icon: Sun, iconColor: 'text-blue-300' }
      : hour >= 12 && hour < 17
        ? { label: 'Good Afternoon', quote: 'Keep going strong! One focused session right now moves you closer to your exam goals.', Icon: Sun, iconColor: 'text-blue-300' }
        : hour >= 17 && hour < 21
          ? { label: 'Good Evening', quote: 'Great time to revise key notes, test yourself with quizzes, and lock in what you learned!', Icon: Sunset, iconColor: 'text-blue-300' }
          : { label: 'Good Night', quote: 'Late-night scholar! Wrap up with light flashcard revision and get restful sleep.', Icon: Moon, iconColor: 'text-blue-200' };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const WishIcon = timeWish.Icon;

  const startEditName = () => {
    setDraftName(user?.displayName && user.displayName !== 'Student' ? user.displayName : '');
    setEditingName(true);
  };

  const saveName = async () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      await updateUserProfile({ displayName: trimmed });
    }
    setEditingName(false);
  };

  const overallProgress = subjects.length
    ? Math.round(subjects.reduce((acc, s) => acc + s.progress, 0) / subjects.length)
    : 75;

  const ringRadius = 56;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - overallProgress / 100);

  return (
    <div className="space-y-6">
      <DemoBanner feature="Cloud Sync, Gemini AI Tutor & YouTube Search" />

      {/* FIRST ON DASHBOARD: Personalized Student Name & Time-Based Wishes Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] text-white shadow-xl shadow-[#071A3D]/25 border border-white/15"
      >
        <div className="absolute -right-10 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute left-1/2 -bottom-16 w-48 h-48 rounded-full bg-blue-300/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-100">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20">
                <WishIcon className={`w-3.5 h-3.5 ${timeWish.iconColor}`} />
                {timeWish.label}
              </span>
              <span className="text-blue-200/85">• {todayFormatted}</span>
            </div>

            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveName();
                }}
                className="flex flex-wrap items-center gap-2 pt-0.5"
              >
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {timeWish.label},
                </span>
                <input
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Enter your name"
                  className="font-display text-xl sm:text-2xl font-bold px-3.5 py-1 rounded-xl bg-white text-[#071A3D] outline-none ring-2 ring-blue-300 w-52 sm:w-60"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-brand-500 hover:bg-blue-400 text-white shadow"
                  title="Save name"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  title="Cancel"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-white flex flex-wrap items-center gap-2.5 leading-tight">
                <span>
                  {timeWish.label},{' '}
                  <span className="text-[#bfdbfe] underline decoration-white/30 underline-offset-4">
                    {greetingName}
                  </span>
                  !
                </span>
                <motion.span
                  animate={{ rotate: [0, 14, -8, 12, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 3 }}
                  className="inline-block origin-bottom-right"
                >
                  👋
                </motion.span>
                <button
                  onClick={startEditName}
                  title="Enter or edit student name"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  {greetingName === 'Student' ? 'Enter Name' : 'Edit'}
                </button>
              </h1>
            )}

            <p className="text-sm text-blue-100/95 leading-relaxed">
              {timeWish.quote}
            </p>
            {user?.email && !user.email.endsWith('.demo') && !user.email.endsWith('.local') && (
              <p className="text-[11px] text-blue-200/80">
                Signed in as <strong className="text-white">{user.email}</strong>
              </p>
            )}
          </div>

          <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-sm text-xs font-semibold text-white">
              <span className="inline-flex items-center gap-1 text-blue-300">
                <Flame className="w-4 h-4" /> {user?.streak ?? 0}d streak
              </span>
              <span className="w-px h-4 bg-white/25" />
              <span className="inline-flex items-center gap-1 text-blue-200">
                <Zap className="w-4 h-4" /> {(user?.xp ?? 0).toLocaleString()} XP
              </span>
            </div>
            <button
              onClick={() => setShowSlides((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white text-[#071A3D] hover:bg-blue-50 shadow-md transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              {showSlides ? 'Hide Showcase' : 'AI Feature Slides'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Optional toggleable animated feature carousel */}
      {showSlides && <HeroCarousel />}

      {/* 3 Big Glowing Action Cards — Exact StudySync Reference Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'Upload & Learn',
            desc: 'Upload any PDF document and get instant AI summaries, notes & mind maps.',
            btn: 'Upload Document',
            icon: Upload,
            target: 'pdf' as const,
            gradient: 'from-[#123B85] via-[#1d4ed8] to-[#2563EB]',
            glow: 'hover:border-[#60a5fa]/60',
            iconBg: 'bg-[#2563EB]/25 text-blue-200 border-[#60a5fa]/35',
          },
          {
            title: 'AI Tutor',
            desc: 'Get instant step-by-step answers in English, Telugu & Tanglish with voice.',
            btn: 'Ask Question',
            icon: Bot,
            target: 'tutor' as const,
            gradient: 'from-[#0d2d6b] via-[#123B85] to-[#2563EB]',
            glow: 'hover:border-[#60a5fa]/60',
            iconBg: 'bg-brand-500/20 text-blue-200 border-blue-400/35',
          },
          {
            title: 'Generate Quiz',
            desc: 'Create smart quizzes, flashcards & play XP quiz battles from your syllabus.',
            btn: 'Generate Quiz',
            icon: Sparkles,
            target: 'games' as const,
            gradient: 'from-[#1e3a8a] via-[#123B85] to-[#2563EB]',
            glow: 'hover:border-[#60a5fa]/60',
            iconBg: 'bg-blue-500/25 text-blue-100 border-blue-400/35',
          },
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              whileHover={{ y: -6 }}
              onClick={() => setActivePage(card.target)}
              className={`group relative overflow-hidden rounded-2xl p-6 cursor-pointer border transition-all duration-300 bg-white dark:bg-gradient-to-br dark:from-[#0d2554] dark:to-[#071A3D] border-[#071A3D]/10 dark:border-[#2563EB]/30 shadow-xl shadow-[#071A3D]/10 dark:shadow-[#020a1c]/50 ${card.glow}`}
            >
              {/* Soft royal blue corner glow */}
              <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#2563EB]/15 dark:bg-[#2563EB]/25 blur-2xl group-hover:scale-125 transition-transform duration-500" />

              <div className="relative z-10 flex flex-col h-full justify-between gap-5">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center border bg-[#EFF6FF] text-[#123B85] border-[#2563EB]/25 dark:bg-[#2563EB]/25 dark:text-blue-200 dark:border-[#60a5fa]/35">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#071A3D] dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-blue-200/75 mt-1.5 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r ${card.gradient} shadow-lg shadow-[#2563EB]/30 group-hover:brightness-110 transition-all`}
                >
                  {card.btn}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main 2-Column Split matching Reference: Recent Documents + Learning Progress Ring & Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Documents */}
        <GlassCard className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#071A3D] dark:text-white">
                Recent Documents
              </h2>
              <button
                onClick={() => setActivePage('pdf')}
                className="text-xs font-semibold text-[#2563EB] dark:text-blue-300 hover:underline inline-flex items-center gap-1"
              >
                Open Library <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {pdfs.slice(0, 3).map((pdf, idx) => (
                <motion.button
                  key={pdf.id}
                  whileHover={{ x: 4 }}
                  onClick={() => setActivePage('pdf')}
                  className="w-full text-left flex items-center gap-3.5 p-3.5 rounded-xl bg-[#f2f6fc] dark:bg-[#071A3D]/70 border border-[#071A3D]/8 dark:border-white/10 hover:border-[#2563EB]/50 transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-brand-500/15 text-brand-500 dark:text-blue-400'
                        : 'bg-[#2563EB]/15 text-[#2563EB] dark:text-blue-300'
                    }`}
                  >
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#071A3D] dark:text-white truncate">
                      {pdf.fileName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-blue-200/65 mt-0.5">
                      {pdf.pageCount} pages • PDF • {pdf.subject}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-blue-200/50 shrink-0 hidden sm:inline">
                    {pdf.isDemo ? '2 hrs ago' : 'Just now'}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActivePage('pdf')}
            className="mt-4 w-full py-2.5 rounded-xl text-xs font-semibold border border-dashed border-[#2563EB]/40 text-[#123B85] dark:text-blue-300 hover:bg-[#2563EB]/10 transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Upload Another PDF
          </button>
        </GlassCard>

        {/* Learning Progress: Circular Ring + Glowing Weekly Bar Chart */}
        <GlassCard className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#071A3D] dark:text-white">
                Learning Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-blue-200/70">
                Overall mastery & weekly focused study activity
              </p>
            </div>
            <Badge variant="indigo">Weekly View</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-6">
            {/* Animated Circular Progress Ring */}
            <div className="sm:col-span-5 flex flex-col items-center justify-center py-2">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                  <defs>
                    <linearGradient id="ringBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#123B85" />
                      <stop offset="60%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="70"
                    cy="70"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(37, 99, 235, 0.16)"
                    strokeWidth="12"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#ringBlueGrad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    initial={{ strokeDashoffset: ringCirc }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="font-display text-3xl font-extrabold text-[#071A3D] dark:text-white">
                    {overallProgress}%
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-blue-200/75">
                    Overall Progress
                  </div>
                </div>
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-blue-200/80">
                <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>{user?.studiedMinutesToday ?? 0}/{user?.dailyGoalMinutes ?? 180} min today</span>
              </div>
            </div>

            {/* Glowing Royal Blue Bar Chart */}
            <div className="sm:col-span-7 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PERFORMANCE_DATA} barSize={18}>
                  <defs>
                    <linearGradient id="barRoyalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" />
                      <stop offset="50%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#123B85" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="day" stroke="#93c5fd" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(37, 99, 235, 0.08)' }}
                    contentStyle={{
                      backgroundColor: '#071A3D',
                      border: '1px solid rgba(96,165,250,0.4)',
                      borderRadius: 12,
                      color: '#ffffff',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="studyHours" name="Study Hours" fill="url(#barRoyalGrad)" radius={[8, 8, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Redesigned Full-Width "Today's Study Plan" Section */}
      <TodaysStudyPlan />

      {/* Lower Section: Redesigned Continue Learning Subjects & Upcoming Exams */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          <ContinueLearningCard />
        </div>

        {/* Redesigned Upcoming Exams + Recommended Class */}
        <div className="xl:col-span-5">
          <UpcomingExamsCard />
        </div>
      </div>
    </div>
  );
}
