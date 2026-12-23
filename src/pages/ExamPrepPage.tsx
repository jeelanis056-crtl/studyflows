import React, { useState } from 'react';
import {
  Calendar,
  Sparkles,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  BookOpenCheck,
  Upload,
  Clock,
  Lightbulb,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { generateAiExamPlan } from '../lib/apiClient';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { DemoBanner } from '../components/ui/DemoBanner';
import type { ExamQuestionItem } from '../types';

export function ExamPrepPage() {
  const { exams, examQuestions, setExamQuestions, timetable, setTimetable, recordQuizResult } = useStudy();
  const [subject, setSubject] = useState(exams[0]?.subject || 'Data Structures & Algorithms');
  const [examDate, setExamDate] = useState(exams[0]?.date || '2027-01-10');
  const [syllabus, setSyllabus] = useState('Unit 1: Asymptotic Complexity\nUnit 2: Stacks & Queues\nUnit 3: Trees & AVL\nUnit 4: Graphs & Dijkstra\nUnit 5: Dynamic Programming');
  const [weakInput, setWeakInput] = useState('AVL Tree Rotations, Dynamic Programming');
  const [generating, setGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<string[]>([
    'Focus 40% of this week on AVL Tree rotations and Dynamic Programming memoization.',
    'Write 2 timed 10-mark answers daily to build exam speed and diagram clarity.',
  ]);
  const [filterSource, setFilterSource] = useState<'all' | 'ai-generated' | 'previous-paper'>('all');
  const [mockActive, setMockActive] = useState(false);
  const [mockScore, setMockScore] = useState<number | null>(null);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [pastPaperInput, setPastPaperInput] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !examDate) return;
    setGenerating(true);
    try {
      const weakTopics = weakInput.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await generateAiExamPlan({ subject, syllabus, examDate, weakTopics });
      setTimetable(res.timetable);
      setExamQuestions((prev) => [
        ...res.questions,
        ...prev.filter((q) => q.source === 'previous-paper'),
      ]);
      setRecommendations(res.recommendations);
    } finally {
      setGenerating(false);
    }
  };

  const addPastPaperQuestion = () => {
    if (!pastPaperInput.trim()) return;
    const item: ExamQuestionItem = {
      id: `prev-${Date.now()}`,
      unit: 'Supplied Paper',
      question: pastPaperInput.trim(),
      marks: 10,
      source: 'previous-paper',
      year: 'User Supplied',
      answerHint: 'Compare with textbook marking scheme and practice under timed conditions.',
    };
    setExamQuestions((prev) => [item, ...prev]);
    setPastPaperInput('');
  };

  const visibleQuestions = examQuestions.filter((q) => filterSource === 'all' || q.source === filterSource);

  const mockQuiz = [
    { id: 'm1', q: 'Worst-case lookup complexity of an AVL Tree?', opts: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], ans: 1 },
    { id: 'm2', q: 'Which data structure is used internally for DFS?', opts: ['Queue', 'Stack', 'Min Heap', 'Trie'], ans: 1 },
    { id: 'm3', q: 'Dijkstra’s algorithm fails when graph contains?', opts: ['Cycles', 'Disconnected nodes', 'Negative edge weights', 'Self loops'], ans: 2 },
  ];

  const submitMock = () => {
    let score = 0;
    mockQuiz.forEach((item) => {
      if (mockAnswers[item.id] === item.ans) score++;
    });
    setMockScore(score);
    recordQuizResult({ gameType: 'Exam Mock Test', subject, score, total: mockQuiz.length, xpEarned: score * 40 + 30 });
  };

  return (
    <div className="space-y-6">
      <DemoBanner feature="AI Exam Planner (clear labelling distinguishes AI-Generated vs Previous Exam Papers)" />

      {/* Generator Form */}
      <GlassCard>
        <h2 className="font-display text-xl font-bold mb-1 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-400" /> AI Exam Strategy & Timetable Generator
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Select your subject, syllabus units, weak topics and examination date to build a personalized revision roadmap.
        </p>

        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500/40"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Exam Date</label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500/40"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Syllabus Units (one per line)</label>
            <textarea
              rows={3}
              value={syllabus}
              onChange={(e) => setSyllabus(e.target.value)}
              className="w-full glass rounded-xl px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
          <div className="flex flex-col justify-between gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Weak Topics (comma separated)</label>
              <input
                value={weakInput}
                onChange={(e) => setWeakInput(e.target.value)}
                className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500/40"
              />
            </div>
            <Button type="submit" loading={generating} icon={<Sparkles className="w-4 h-4" />}>
              Generate AI Exam Plan
            </Button>
          </div>
        </form>
      </GlassCard>

      {/* Readiness + Weak Topic Analysis + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2">
          <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-brand-400" /> Subject-Wise Readiness Indicators
          </h3>
          <div className="space-y-4">
            {exams.map((ex) => (
              <div key={ex.id} className="glass rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <span className="font-semibold text-sm">{ex.subject}</span>
                    <span className="text-xs text-slate-400 ml-2">({ex.date})</span>
                  </div>
                  <Badge variant={ex.readiness >= 80 ? 'emerald' : ex.readiness >= 65 ? 'amber' : 'rose'}>
                    {ex.readiness}% Ready
                  </Badge>
                </div>
                <ProgressBar value={ex.readiness} color={ex.color} height="h-2.5" />
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  <span className="text-[11px] font-semibold text-blue-400 inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Weak Topics:
                  </span>
                  {ex.weakTopics.map((wt) => (
                    <Badge key={wt} variant="rose">{wt}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="space-y-3">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-blue-400" /> AI Improvement Tips
          </h3>
          {recommendations.map((rec, i) => (
            <div key={i} className="glass rounded-xl p-3 text-xs leading-relaxed flex gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>{rec}</span>
            </div>
          ))}
          <Button variant="secondary" className="w-full mt-2" onClick={() => { setMockActive((v) => !v); setMockScore(null); }}>
            {mockActive ? 'Close Mock Exam' : 'Start Quick Mock Exam'}
          </Button>
        </GlassCard>
      </div>

      {/* Quick Mock Exam Drawer */}
      {mockActive && (
        <GlassCard className="border-brand-400/40 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg">Timed Mini Mock Exam — {subject}</h3>
            {mockScore !== null && <Badge variant="emerald">Score: {mockScore}/{mockQuiz.length}</Badge>}
          </div>
          {mockQuiz.map((item, idx) => (
            <div key={item.id} className="glass rounded-xl p-3.5 space-y-2">
              <p className="text-sm font-semibold">Q{idx + 1}. {item.q}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {item.opts.map((o, oi) => (
                  <button
                    key={oi}
                    onClick={() => setMockAnswers((p) => ({ ...p, [item.id]: oi }))}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      mockAnswers[item.id] === oi
                        ? 'bg-brand-500 text-white border-brand-400'
                        : 'glass hover:border-brand-400/40'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <Button onClick={submitMock}>Submit Mock Exam</Button>
        </GlassCard>
      )}

      {/* Personalized Timetable */}
      <GlassCard>
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-400" /> Personalized Study Timetable
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {timetable.map((slot, idx) => (
            <div
              key={`${slot.day}-${idx}`}
              onClick={() => setTimetable((prev) => prev.map((s, i) => (i === idx ? { ...s, completed: !s.completed } : s)))}
              className={`glass rounded-2xl p-4 cursor-pointer border transition-all ${
                slot.completed ? 'border-blue-400/50 bg-brand-500/10' : 'hover:border-brand-400/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-brand-400">{slot.day}</span>
                <span className="text-slate-400">{slot.dateLabel}</span>
              </div>
              <h4 className="font-semibold text-sm leading-snug mb-2">{slot.focus}</h4>
              <p className="text-[11px] text-brand-400 inline-flex items-center gap-1 mb-2">
                <Clock className="w-3 h-3" /> {slot.duration}
              </p>
              <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-300">
                {slot.tasks.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Question Bank — Clearly Distinguishing AI-Generated vs Previous Papers */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-brand-400" /> Important Questions & Past Papers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              AI-generated practice questions are explicitly separated from actual supplied previous exam papers.
            </p>
          </div>
          <div className="flex gap-1.5 glass p-1 rounded-xl">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'previous-paper', label: 'Actual Past Papers' },
                { id: 'ai-generated', label: 'AI Practice' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterSource(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  filterSource === f.id ? 'bg-brand-500 text-white' : 'text-slate-400 hover:bg-brand-500/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Add Previous Paper Question */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={pastPaperInput}
            onChange={(e) => setPastPaperInput(e.target.value)}
            placeholder="Paste an actual previous exam paper question to add it with verified label..."
            className="flex-1 glass rounded-xl px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-brand-500/40"
          />
          <Button size="sm" variant="secondary" onClick={addPastPaperQuestion} icon={<Upload className="w-3.5 h-3.5" />}>
            Add Past Paper Q
          </Button>
        </div>

        <div className="space-y-3">
          {visibleQuestions.map((q) => (
            <div key={q.id} className="glass rounded-xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {q.source === 'previous-paper' ? (
                    <Badge variant="emerald">PREVIOUS EXAM PAPER {q.year ? `• ${q.year}` : ''}</Badge>
                  ) : (
                    <Badge variant="violet">AI-GENERATED PRACTICE</Badge>
                  )}
                  <Badge variant="slate">{q.marks} Marks</Badge>
                  <span className="text-xs text-slate-400">{q.unit}</span>
                </div>
              </div>
              <p className="text-sm font-medium">{q.question}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong>Hint / Key Points:</strong> {q.answerHint}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
