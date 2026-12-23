import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Play,
  Youtube,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Sparkles,
  Clock,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import type { SubjectProgress } from '../../types';

export function ContinueLearningCard() {
  const { subjects, addSubject, updateSubject, deleteSubject, advanceSubjectUnit, setActivePage, setYoutubeSeedQuery } = useStudy();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [nextTopic, setNextTopic] = useState('');
  const [totalUnits, setTotalUnits] = useState(5);
  const [doneUnits, setDoneUnits] = useState(0);
  const [xpPopId, setXpPopId] = useState<string | null>(null);

  const avgProgress = subjects.length
    ? Math.round(subjects.reduce((acc, s) => acc + s.progress, 0) / subjects.length)
    : 0;
  const completedSubjects = subjects.filter((s) => s.progress >= 100).length;

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setNextTopic('');
    setTotalUnits(5);
    setDoneUnits(0);
    setFormOpen(true);
  };

  const openEdit = (sub: SubjectProgress) => {
    setEditingId(sub.id);
    setName(sub.name);
    setCode(sub.code);
    setNextTopic(sub.nextTopic);
    setTotalUnits(sub.totalUnits);
    setDoneUnits(sub.unitsCompleted);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      updateSubject(editingId, {
        name: name.trim(),
        code: code.trim() || 'SUB',
        nextTopic: nextTopic.trim() || 'Next Unit',
        totalUnits: Math.max(1, Number(totalUnits) || 5),
        unitsCompleted: Math.max(0, Number(doneUnits) || 0),
        lastStudied: 'Updated now',
      });
    } else {
      addSubject(name.trim(), code.trim() || 'SUB', nextTopic.trim() || 'Unit 1 Basics', Math.max(1, Number(totalUnits) || 5));
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const handleAdvance = (sub: SubjectProgress) => {
    if (sub.unitsCompleted >= sub.totalUnits) return;
    advanceSubjectUnit(sub.id);
    setXpPopId(sub.id);
    setTimeout(() => setXpPopId(null), 1300);
  };

  return (
    <section className="rounded-3xl bg-white dark:bg-[#0b2050] border border-[#071A3D]/12 dark:border-white/15 shadow-xl shadow-[#071A3D]/10 overflow-hidden flex flex-col">
      {/* Matching Deep Navy -> Deep Blue -> Royal Blue Header */}
      <div className="bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] px-5 sm:px-6 py-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                Continue Learning
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5 flex flex-wrap items-center gap-x-2">
                <span>{avgProgress}% average progress</span>
                <span>•</span>
                <span>{completedSubjects}/{subjects.length} finished</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActivePage('visualizer')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/20 text-white transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-200" /> Visualizer
            </button>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-[#071A3D] hover:bg-blue-50 shadow-md transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#2563EB]" /> Add
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 space-y-3 flex-1">
        {/* Inline Add/Edit Form */}
        <AnimatePresence>
          {formOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSave}
              className="overflow-hidden"
            >
              <div className="rounded-2xl p-4 bg-[#f2f6fc] dark:bg-[#071A3D] border border-[#2563EB]/30 space-y-3 mb-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-[#071A3D] dark:text-white">
                    {editingId ? 'Edit Subject' : 'Add Subject'}
                  </span>
                  <button type="button" onClick={() => setFormOpen(false)} className="p-1 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Subject name (e.g. Computer Networks)"
                    className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Code (e.g. CS401)"
                    className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                  <input
                    value={nextTopic}
                    onChange={(e) => setNextTopic(e.target.value)}
                    placeholder="Next topic to study"
                    className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={totalUnits}
                      onChange={(e) => setTotalUnits(Number(e.target.value))}
                      placeholder="Units"
                      title="Total units"
                      className="flex-1 rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none"
                    />
                    {editingId && (
                      <input
                        type="number"
                        min={0}
                        max={totalUnits}
                        value={doneUnits}
                        onChange={(e) => setDoneUnits(Number(e.target.value))}
                        placeholder="Done"
                        title="Units completed"
                        className="flex-1 rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none"
                      />
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 dark:text-blue-200">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#123B85] hover:bg-[#2563EB] text-white">
                    {editingId ? 'Save Changes' : 'Add Subject'}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Subject Rows */}
        {subjects.map((sub) => {
          const isComplete = sub.progress >= 100;
          return (
            <motion.div
              key={sub.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative rounded-2xl p-4 border transition-all duration-200 ${
                isComplete
                  ? 'bg-[#EFF6FF] dark:bg-brand-500/15 border-blue-300 dark:border-blue-400/40'
                  : 'bg-[#f8faff] dark:bg-[#071A3D]/60 border-[#071A3D]/10 dark:border-white/10 hover:border-[#2563EB]/45'
              }`}
            >
              <AnimatePresence>
                {xpPopId === sub.id && (
                  <motion.span
                    initial={{ opacity: 0, y: 2, scale: 0.85 }}
                    animate={{ opacity: 1, y: -18, scale: 1.05 }}
                    exit={{ opacity: 0, y: -34 }}
                    className="absolute right-4 top-2 px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-extrabold shadow"
                  >
                    +25 XP!
                  </motion.span>
                )}
              </AnimatePresence>

              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isComplete
                          ? 'bg-brand-600 text-white'
                          : 'bg-[#123B85] text-white'
                      }`}
                    >
                      {sub.code}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-blue-200/70 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {sub.lastStudied}
                    </span>
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-700 dark:text-blue-300">
                        <CheckCircle2 className="w-3 h-3" /> Completed!
                      </span>
                    )}
                  </div>
                  <h3 className={`font-display font-bold text-sm sm:text-[15px] leading-snug ${isComplete ? 'text-brand-900 dark:text-blue-100' : 'text-[#071A3D] dark:text-white'}`}>
                    {sub.name}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-blue-200/75 mt-0.5">
                    {isComplete ? 'All units finished — ready for revision!' : <>Next topic: <strong className="text-[#123B85] dark:text-blue-200">{sub.nextTopic}</strong></>}
                  </p>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className={`font-display text-lg font-extrabold leading-none ${isComplete ? 'text-brand-600 dark:text-blue-300' : 'text-[#2563EB] dark:text-blue-300'}`}>
                    {sub.progress}%
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-blue-200/65 mt-0.5">
                    {sub.unitsCompleted}/{sub.totalUnits} units
                  </span>
                </div>
              </div>

              {/* Clean Progress Bar */}
              <div className="w-full h-2.5 rounded-full bg-blue-100 dark:bg-white/15 overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${sub.progress}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${
                    isComplete
                      ? 'bg-gradient-to-r from-blue-400 to-brand-500'
                      : 'bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB]'
                  }`}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setActivePage('tutor')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-[#123B85] hover:bg-[#2563EB] text-white transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" /> Continue
                  </button>
                  <button
                    onClick={() => {
                      setYoutubeSeedQuery(`${sub.name} ${sub.nextTopic}`);
                      setActivePage('youtube');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-blue-100 border border-[#071A3D]/12 dark:border-white/15 hover:border-[#2563EB] transition-colors"
                  >
                    <Youtube className="w-3.5 h-3.5 text-brand-500" /> Video
                  </button>
                  {!isComplete && (
                    <button
                      onClick={() => handleAdvance(sub)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-blue-50 dark:bg-brand-500/20 text-brand-700 dark:text-blue-200 border border-blue-200 dark:border-blue-400/30 hover:bg-blue-100 dark:hover:bg-brand-500/30 transition-colors"
                    >
                      <TrendingUp className="w-3 h-3" /> +1 Unit
                    </button>
                  )}
                  {isComplete && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold text-brand-700 dark:text-blue-300">
                      <Check className="w-3.5 h-3.5" /> Mastered
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(sub)}
                    title="Edit subject"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-100/70 dark:hover:bg-white/10 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteSubject(sub.id)}
                    title="Delete subject"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-blue-50 dark:hover:bg-brand-500/15 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
