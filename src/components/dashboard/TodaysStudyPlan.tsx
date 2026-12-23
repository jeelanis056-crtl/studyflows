import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Pencil,
  Trash2,
  X,
  Clock,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Target,
  Zap,
  PartyPopper,
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import type { StudyGoal } from '../../types';

const DURATION_PRESETS = [15, 25, 30, 45, 60];
const CONFETTI_COLORS = ['#071A3D', '#123B85', '#2563EB', '#60a5fa', '#dbeafe', '#ffffff'];

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Lightweight zero-dependency confetti burst triggered when all tasks are completed */
function ConfettiBurst({ active }: { active: boolean }) {
  const { reducedMotion } = useTheme();
  if (!active || reducedMotion) return null;

  const pieces = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const distance = 90 + (i % 5) * 38;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 40;
    const rotate = (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 90);
    return { id: i, dx, dy, rotate, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length], size: 6 + (i % 3) * 3 };
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
          animate={{ x: p.dx, y: p.dy + 120, opacity: 0, scale: 0.6, rotate: p.rotate }}
          transition={{ duration: 1.55, ease: [0.16, 1, 0.3, 1] }}
          className="absolute rounded-sm shadow-sm"
          style={{ width: p.size, height: p.size * 0.65, backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}

export function TodaysStudyPlan() {
  const { user } = useAuth();
  const { goals, toggleGoal, addGoal, updateGoal, deleteGoal } = useStudy();

  // Active running timer ID (one focused task at a time keeps studying distraction-free!)
  const [runningId, setRunningId] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [xpPopId, setXpPopId] = useState<string | null>(null);
  const prevAllDoneRef = useRef(false);

  // Add / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState(30);
  const [formError, setFormError] = useState<string | null>(null);

  const completedCount = goals.filter((g) => g.done).length;
  const totalCount = goals.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount === totalCount;
  const isCloudSynced = isFirebaseConfigured && Boolean(user && !user.isDemo);

  // Celebrate with confetti when transitioning into 100% completion
  useEffect(() => {
    if (allDone && !prevAllDoneRef.current) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 1800);
      prevAllDoneRef.current = true;
      return () => clearTimeout(t);
    }
    if (!allDone) {
      prevAllDoneRef.current = false;
    }
  }, [allDone]);

  // Live 1-second timer tick for the active task
  useEffect(() => {
    if (!runningId) return;
    const goal = goals.find((g) => g.id === runningId);
    if (!goal || goal.done) {
      setRunningId(null);
      return;
    }

    const timer = setInterval(() => {
      const targetSec = Math.max(60, goal.targetMinutes * 60);
      const currentSec = goal.elapsedSeconds ?? goal.completedMinutes * 60;
      const nextSec = Math.min(targetSec, currentSec + 1);
      const nextMins = Math.min(goal.targetMinutes, Math.floor(nextSec / 60));

      if (nextSec >= targetSec) {
        setRunningId(null);
        updateGoal(goal.id, { elapsedSeconds: targetSec, completedMinutes: goal.targetMinutes }, false);
        if (!goal.done) {
          toggleGoal(goal.id);
          setXpPopId(goal.id);
          setTimeout(() => setXpPopId(null), 1500);
        }
      } else {
        // Save to Firestore every 30 seconds (plus on pause/complete) to stay crisp & quota-friendly
        const syncRemote = nextSec % 30 === 0;
        updateGoal(goal.id, { elapsedSeconds: nextSec, completedMinutes: nextMins }, syncRemote);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [runningId, goals, toggleGoal, updateGoal]);

  const handleToggleDone = (goal: StudyGoal) => {
    if (!goal.done) {
      if (runningId === goal.id) setRunningId(null);
      setXpPopId(goal.id);
      setTimeout(() => setXpPopId(null), 1500);
    }
    toggleGoal(goal.id);
  };

  const handlePause = (goal: StudyGoal) => {
    setRunningId(null);
    updateGoal(
      goal.id,
      {
        elapsedSeconds: goal.elapsedSeconds ?? goal.completedMinutes * 60,
        completedMinutes: goal.completedMinutes,
      },
      true
    );
  };

  const handleResetTimer = (goal: StudyGoal) => {
    if (runningId === goal.id) setRunningId(null);
    updateGoal(goal.id, { elapsedSeconds: 0, completedMinutes: 0 }, true);
  };

  const openAddForm = () => {
    setEditingId(null);
    setSubject('');
    setTopic('');
    setDuration(30);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (goal: StudyGoal) => {
    setEditingId(goal.id);
    setSubject(goal.subject);
    setTopic(goal.topic || goal.title);
    setDuration(goal.targetMinutes);
    setFormError(null);
    setFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSub = subject.trim();
    const cleanTopic = topic.trim();
    const mins = Math.min(240, Math.max(5, Number(duration) || 30));

    if (!cleanSub) {
      setFormError('Please enter a subject name (e.g., DSA, Math, Science).');
      return;
    }
    if (!cleanTopic) {
      setFormError('Please enter a topic name (e.g., Sorting Basics).');
      return;
    }

    if (editingId) {
      const existing = goals.find((g) => g.id === editingId);
      const clampedMins = Math.min(existing?.completedMinutes ?? 0, mins);
      const clampedSec = Math.min(existing?.elapsedSeconds ?? clampedMins * 60, mins * 60);
      updateGoal(
        editingId,
        {
          subject: cleanSub,
          topic: cleanTopic,
          title: cleanTopic,
          targetMinutes: mins,
          completedMinutes: existing?.done ? mins : clampedMins,
          elapsedSeconds: existing?.done ? mins * 60 : clampedSec,
        },
        true
      );
    } else {
      addGoal(cleanTopic, cleanSub, mins, cleanTopic);
    }

    setFormOpen(false);
    setEditingId(null);
    setFormError(null);
  };

  return (
    <section className="relative rounded-3xl bg-white dark:bg-[#0b2050] border border-[#071A3D]/12 dark:border-white/15 shadow-xl shadow-[#071A3D]/10 overflow-hidden">
      <ConfettiBurst active={showConfetti} />

      {/* Crisp Deep Blue Top Accent Strip */}
      <div className="bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] px-5 sm:px-6 py-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                Today&apos;s Study Plan
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                <span>{completedCount} of {totalCount} done</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-semibold text-blue-200">
                  <Zap className="w-3 h-3" /> +40 XP each
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-blue-200">
                  <CheckCircle2 className="w-3 h-3" /> {isCloudSynced ? 'Auto-saved' : 'Saved locally'}
                </span>
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white text-[#071A3D] hover:bg-blue-50 shadow-md transition-colors"
          >
            <Plus className="w-4 h-4 text-[#2563EB]" /> Add Task
          </motion.button>
        </div>

        {/* Progress Bar inside Header */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5 text-blue-100">
            <span>{allDone ? 'All tasks finished! Great work 🎉' : 'Daily progress'}</span>
            <span className="font-mono font-bold text-white">{progressPct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full rounded-full ${
                allDone ? 'bg-gradient-to-r from-blue-300 to-blue-400' : 'bg-white'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 sm:p-6 space-y-4">
        {/* All Completed Celebration Banner */}
        <AnimatePresence>
          {allDone && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="rounded-2xl bg-blue-50 dark:bg-brand-500/15 border border-blue-300 dark:border-blue-400/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-brand-800 dark:text-blue-200"
            >
              <div className="flex items-center gap-2.5">
                <PartyPopper className="w-5 h-5 text-brand-600 dark:text-blue-300 shrink-0" />
                <div className="text-xs sm:text-sm font-bold">
                  You completed all {totalCount} study tasks today! Earned +{totalCount * 40} XP.
                </div>
              </div>
              <button
                onClick={() => {
                  setShowConfetti(true);
                  setTimeout(() => setShowConfetti(false), 1800);
                }}
                className="text-[11px] font-bold px-3 py-1 rounded-full bg-brand-600 text-white hover:bg-brand-500"
              >
                Celebrate Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add / Edit Inline Form */}
        <AnimatePresence>
          {formOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleFormSubmit}
              className="overflow-hidden"
            >
              <div className="rounded-2xl p-4 bg-[#f2f6fc] dark:bg-[#071A3D] border border-[#2563EB]/30 space-y-3 mb-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-[#071A3D] dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#2563EB]" />
                    {editingId ? 'Edit Study Task' : 'Add a New Study Task'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10"
                    aria-label="Close form"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {formError && (
                  <p className="text-xs font-medium text-brand-600 dark:text-blue-300 bg-blue-50 dark:bg-brand-500/15 border border-blue-200 dark:border-blue-400/30 rounded-lg px-3 py-1.5">
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold text-[#123B85] dark:text-blue-200 mb-1">
                      Subject Name
                    </label>
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., DSA, Math, DBMS"
                      className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-bold text-[#123B85] dark:text-blue-200 mb-1">
                      Topic Name
                    </label>
                    <input
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g., Sorting Basics"
                      className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-[#123B85] dark:text-blue-200 mb-1">
                      Minutes
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={240}
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 dark:text-blue-200/70 font-medium">Quick pick:</span>
                    {DURATION_PRESETS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDuration(m)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                          duration === m
                            ? 'bg-[#123B85] text-white'
                            : 'bg-white dark:bg-[#0e285c] text-[#123B85] dark:text-blue-100 border border-[#071A3D]/10 dark:border-white/15 hover:border-[#2563EB]'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-blue-200 hover:bg-slate-200/70 dark:hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#123B85] hover:bg-[#2563EB] text-white shadow transition-colors"
                    >
                      {editingId ? 'Save Changes' : 'Save Task'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Task List */}
        {goals.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-2xl bg-[#f2f6fc] dark:bg-[#071A3D]/50 border border-dashed border-[#2563EB]/30">
            <BookOpen className="w-8 h-8 text-[#2563EB] mx-auto mb-2 opacity-70" />
            <p className="text-sm font-bold text-[#071A3D] dark:text-white">No study tasks yet</p>
            <p className="text-xs text-slate-500 dark:text-blue-200/70 mt-0.5 mb-3">
              Add your first topic to start studying and earning +40 XP!
            </p>
            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#123B85] text-white hover:bg-[#2563EB]"
            >
              <Plus className="w-3.5 h-3.5" /> Add First Task
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {goals.map((goal) => {
                const isRunning = runningId === goal.id;
                const targetSec = Math.max(60, goal.targetMinutes * 60);
                const elapsedSec = goal.elapsedSeconds ?? goal.completedMinutes * 60;
                const remainingSec = Math.max(0, targetSec - elapsedSec);
                const taskPct = goal.done ? 100 : Math.min(100, Math.round((elapsedSec / targetSec) * 100));
                const hasStarted = elapsedSec > 0 && !goal.done;

                return (
                  <motion.div
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -30, transition: { duration: 0.2 } }}
                    className={`relative rounded-2xl p-4 border transition-all duration-300 ${
                      goal.done
                        ? 'bg-[#EFF6FF] dark:bg-brand-500/15 border-blue-300 dark:border-blue-400/40'
                        : isRunning
                          ? 'bg-[#eff6ff] dark:bg-[#123B85]/60 border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-md'
                          : 'bg-[#f8faff] dark:bg-[#071A3D]/60 border-[#071A3D]/10 dark:border-white/10 hover:border-[#2563EB]/45'
                    }`}
                  >
                    {/* Floating +40 XP badge animation */}
                    <AnimatePresence>
                      {xpPopId === goal.id && (
                        <motion.span
                          initial={{ opacity: 0, y: 4, scale: 0.8 }}
                          animate={{ opacity: 1, y: -22, scale: 1.05 }}
                          exit={{ opacity: 0, y: -40 }}
                          transition={{ duration: 0.85 }}
                          className="absolute right-4 top-2 z-20 px-2.5 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-extrabold shadow-lg"
                        >
                          +40 XP!
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {/* Left: Checkmark + Subject & Topic */}
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => handleToggleDone(goal)}
                          title={goal.done ? 'Mark as not done' : 'Mark as completed (+40 XP)'}
                          className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                            goal.done
                              ? 'bg-brand-500 border-brand-500 text-white shadow-sm'
                              : 'bg-white dark:bg-[#0e285c] border-[#123B85]/35 dark:border-blue-300/40 hover:border-[#2563EB]'
                          }`}
                          aria-label={goal.done ? 'Mark task incomplete' : 'Complete task'}
                        >
                          {goal.done && <Check className="w-4 h-4 stroke-[3]" />}
                        </motion.button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                                goal.done
                                  ? 'bg-blue-200/80 dark:bg-brand-500/25 text-brand-900 dark:text-blue-200'
                                  : 'bg-[#123B85] text-white'
                              }`}
                            >
                              {goal.subject}
                            </span>
                            {goal.done && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-600 text-white">
                                <Check className="w-2.5 h-2.5 stroke-[3]" /> Done • +40 XP
                              </span>
                            )}
                            {isRunning && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2563EB] text-white animate-pulse">
                                Studying now
                              </span>
                            )}
                          </div>

                          <p
                            className={`text-sm sm:text-[15px] font-bold leading-snug ${
                              goal.done
                                ? 'text-brand-900 dark:text-blue-100'
                                : 'text-[#071A3D] dark:text-white'
                            }`}
                          >
                            {goal.topic || goal.title}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-blue-200/75">
                            <span className="inline-flex items-center gap-1">
                              <Clock className={`w-3.5 h-3.5 ${goal.done ? 'text-brand-600' : 'text-[#2563EB] dark:text-blue-300'}`} />
                              {goal.done ? (
                                `${goal.targetMinutes} min finished`
                              ) : isRunning || hasStarted ? (
                                <>
                                  <strong className="font-mono text-[#071A3D] dark:text-white">
                                    {formatClock(remainingSec)}
                                  </strong>{' '}
                                  left of {goal.targetMinutes} min
                                </>
                              ) : (
                                `${goal.targetMinutes} min planned`
                              )}
                            </span>
                          </div>

                          {/* Mini task progress bar */}
                          {!goal.done && (
                            <div className="mt-2 w-full max-w-xs h-1.5 rounded-full bg-blue-100 dark:bg-white/15 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#123B85] to-[#2563EB] transition-all duration-300"
                                style={{ width: `${taskPct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Timer Controls + Edit / Delete */}
                      <div className="flex flex-wrap items-center gap-1.5 pl-10 sm:pl-0 shrink-0">
                        {!goal.done && (
                          <>
                            {isRunning ? (
                              <button
                                onClick={() => handlePause(goal)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-blue-400 text-white shadow-sm transition-colors"
                              >
                                <Pause className="w-3.5 h-3.5" /> Pause
                              </button>
                            ) : (
                              <button
                                onClick={() => setRunningId(goal.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#123B85] hover:bg-[#2563EB] text-white shadow-sm transition-colors"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                {hasStarted ? 'Resume' : 'Start'}
                              </button>
                            )}
                            {hasStarted && (
                              <button
                                onClick={() => handleResetTimer(goal)}
                                title="Reset timer"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#123B85] hover:bg-blue-100/70 dark:text-blue-200 dark:hover:bg-white/10 transition-colors"
                                aria-label="Reset timer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}

                        <button
                          onClick={() => openEditForm(goal)}
                          title="Edit task"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-100/70 dark:text-blue-200 dark:hover:bg-white/10 transition-colors"
                          aria-label="Edit task"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (runningId === goal.id) setRunningId(null);
                            deleteGoal(goal.id);
                          }}
                          title="Delete task"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-blue-50 dark:hover:bg-brand-500/15 transition-colors"
                          aria-label="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
