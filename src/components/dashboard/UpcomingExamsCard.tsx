import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowRight,
  AlertCircle,
  Youtube,
  Play,
  GraduationCap,
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import { DEMO_YOUTUBE_VIDEOS } from '../../lib/demoData';
import type { UpcomingExam } from '../../types';

export function UpcomingExamsCard() {
  const { exams, addExam, updateExam, deleteExam, setActivePage, setYoutubeSeedQuery } = useStudy();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [code, setCode] = useState('');
  const [date, setDate] = useState('2027-01-20');
  const [readiness, setReadiness] = useState(60);
  const [weakTopic, setWeakTopic] = useState('');

  const sorted = [...exams].sort((a, b) => a.date.localeCompare(b.date));
  const nearestDays = sorted[0]
    ? Math.max(0, Math.ceil((new Date(sorted[0].date).getTime() - Date.now()) / 86400000))
    : null;

  const openAdd = () => {
    setEditingId(null);
    setSubject('');
    setCode('');
    setDate('2027-01-20');
    setReadiness(50);
    setWeakTopic('');
    setFormOpen(true);
  };

  const openEdit = (ex: UpcomingExam) => {
    setEditingId(ex.id);
    setSubject(ex.subject);
    setCode(ex.code);
    setDate(ex.date);
    setReadiness(ex.readiness);
    setWeakTopic(ex.weakTopics[0] || '');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !date) return;
    const clampedReadiness = Math.min(100, Math.max(0, Number(readiness) || 0));
    const weakList = weakTopic.trim() ? [weakTopic.trim()] : [];

    if (editingId) {
      updateExam(editingId, {
        subject: subject.trim(),
        code: code.trim() || 'EXAM',
        date,
        readiness: clampedReadiness,
        weakTopics: weakList,
      });
    } else {
      addExam({
        subject: subject.trim(),
        code: code.trim() || 'EXAM',
        date,
        readiness: clampedReadiness,
        syllabusUnits: [],
        weakTopics: weakList,
        color: '#2563EB',
      });
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const recommendedVideo = DEMO_YOUTUBE_VIDEOS[0];

  return (
    <section className="rounded-3xl bg-white dark:bg-[#0b2050] border border-[#071A3D]/12 dark:border-white/15 shadow-xl shadow-[#071A3D]/10 overflow-hidden flex flex-col">
      {/* Matching Deep Navy -> Deep Blue -> Royal Blue Header */}
      <div className="bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] px-5 sm:px-6 py-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                Upcoming Exams
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5">
                {sorted.length} exam{sorted.length === 1 ? '' : 's'}
                {nearestDays !== null ? ` • Next in ${nearestDays} days` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActivePage('exam')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/20 text-white transition-colors"
            >
              Plan <ArrowRight className="w-3.5 h-3.5" />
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
        {/* Inline Add/Edit Exam Form */}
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
                    {editingId ? 'Edit Exam' : 'Add Exam Date'}
                  </span>
                  <button type="button" onClick={() => setFormOpen(false)} className="p-1 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Subject name"
                    className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                  <input
                    value={weakTopic}
                    onChange={(e) => setWeakTopic(e.target.value)}
                    placeholder="Weak topic to focus on"
                    className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#123B85] dark:text-blue-200 shrink-0">Ready:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={readiness}
                      onChange={(e) => setReadiness(Number(e.target.value))}
                      className="w-20 rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none"
                    />
                    <span className="text-xs text-slate-400">%</span>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 dark:text-blue-200">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#123B85] hover:bg-[#2563EB] text-white">
                    {editingId ? 'Save Changes' : 'Add Exam'}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Exam Cards */}
        {sorted.map((ex) => {
          const daysLeft = Math.max(0, Math.ceil((new Date(ex.date).getTime() - Date.now()) / 86400000));
          const formattedDate = new Date(ex.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          const isUrgent = daysLeft <= 18;
          const isReady = ex.readiness >= 85;

          return (
            <motion.div
              key={ex.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl p-4 border transition-all duration-200 ${
                isReady
                  ? 'bg-[#EFF6FF] dark:bg-brand-500/15 border-blue-300 dark:border-blue-400/40'
                  : 'bg-[#f8faff] dark:bg-[#071A3D]/60 border-[#071A3D]/10 dark:border-white/10 hover:border-[#2563EB]/45'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#123B85] text-white">
                      {ex.code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-blue-200/75">
                      {formattedDate}
                    </span>
                  </div>
                  <h3 className={`font-display font-bold text-sm leading-snug ${isReady ? 'text-brand-900 dark:text-blue-100' : 'text-[#071A3D] dark:text-white'}`}>
                    {ex.subject}
                  </h3>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 border ${
                    isUrgent
                      ? 'bg-blue-50 dark:bg-brand-500/20 text-brand-600 dark:text-blue-200 border-blue-200 dark:border-blue-400/35'
                      : 'bg-blue-50 dark:bg-brand-500/20 text-brand-700 dark:text-blue-200 border-blue-200 dark:border-blue-400/35'
                  }`}
                >
                  {daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}
                </span>
              </div>

              {ex.weakTopics[0] && (
                <p className="text-[11px] text-slate-600 dark:text-blue-200/80 flex items-center gap-1 mb-2.5">
                  <AlertCircle className="w-3 h-3 text-brand-500 shrink-0" />
                  <span>Focus on: <strong className="text-[#071A3D] dark:text-white">{ex.weakTopics[0]}</strong></span>
                </p>
              )}

              {/* Readiness Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                  <span className="text-slate-500 dark:text-blue-200/75">Exam readiness</span>
                  <span className={isReady ? 'text-brand-600 dark:text-blue-300' : 'text-[#2563EB] dark:text-blue-300'}>
                    {ex.readiness}% ready
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-blue-100 dark:bg-white/15 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${ex.readiness}%` }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full ${
                      isReady
                        ? 'bg-gradient-to-r from-blue-400 to-brand-500'
                        : 'bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB]'
                    }`}
                  />
                </div>
              </div>

              {/* Action Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActivePage('exam')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-[#123B85] hover:bg-[#2563EB] text-white transition-colors"
                  >
                    <GraduationCap className="w-3 h-3" /> Prepare
                  </button>
                  <button
                    onClick={() => {
                      setYoutubeSeedQuery(`${ex.subject} ${ex.weakTopics[0] || ''}`);
                      setActivePage('youtube');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-white dark:bg-[#0e285c] text-[#071A3D] dark:text-blue-100 border border-[#071A3D]/12 dark:border-white/15 hover:border-[#2563EB] transition-colors"
                  >
                    <Youtube className="w-3.5 h-3.5 text-brand-500" /> Class
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(ex)} title="Edit exam" className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-100/70 dark:hover:bg-white/10">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteExam(ex.id)} title="Delete exam" className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-blue-50 dark:hover:bg-brand-500/15">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Clean Recommended Class Strip */}
        <button
          onClick={() => {
            setYoutubeSeedQuery(recommendedVideo.subject);
            setActivePage('youtube');
          }}
          className="w-full text-left group rounded-2xl p-3 bg-[#eff6ff] dark:bg-[#123B85]/40 border border-[#2563EB]/25 hover:border-[#2563EB] transition-all flex items-center gap-3"
        >
          <div className="relative w-20 h-14 rounded-xl overflow-hidden shrink-0 bg-[#071A3D]">
            <img src={recommendedVideo.thumbnail} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[#071A3D]/35 flex items-center justify-center group-hover:bg-[#071A3D]/20 transition-colors">
              <div className="w-7 h-7 rounded-full bg-white text-[#123B85] flex items-center justify-center shadow">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#2563EB] dark:text-blue-300 inline-flex items-center gap-1">
              <Youtube className="w-3 h-3 text-brand-500" /> Recommended Class
            </span>
            <p className="text-xs font-bold text-[#071A3D] dark:text-white line-clamp-1 mt-0.5">
              {recommendedVideo.title}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-blue-200/75">
              {recommendedVideo.channelName} • {recommendedVideo.duration}
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
