import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Layers,
  StickyNote,
  Calendar,
  CheckSquare,
  Bookmark,
  BarChart3,
  Plus,
  Trash2,
  Clock,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, YAxis } from 'recharts';
import { useStudy } from '../context/StudyContext';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

type ToolTab = 'pomodoro' | 'flashcards' | 'notes' | 'tasks' | 'calendar' | 'bookmarks' | 'analytics';

export function ToolsPage() {
  const {
    flashcards,
    addFlashcard,
    toggleMastered,
    notes,
    saveNote,
    deleteNote,
    tasks,
    toggleTask,
    addTask,
    deleteTask,
    exams,
    bookmarks,
    deleteBookmark,
    studyLogs,
    logStudySession,
    setActivePage,
  } = useStudy();

  const [tab, setTab] = useState<ToolTab>('pomodoro');

  // Pomodoro state
  const [pomoMode, setPomoMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  // Flashcards state
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  // Notes state
  const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || '');
  const [noteTitle, setNoteTitle] = useState(notes[0]?.title || '');
  const [noteContent, setNoteContent] = useState(notes[0]?.content || '');

  // Tasks state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          if (pomoMode === 'focus') logStudySession(25, 'Focus Session', 'pomodoro');
          return pomoMode === 'focus' ? 5 * 60 : 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, pomoMode, logStudySession]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalDur = pomoMode === 'focus' ? 25 * 60 : 5 * 60;
  const pct = ((totalDur - secondsLeft) / totalDur) * 100;

  const activeCard = flashcards[fcIdx % Math.max(1, flashcards.length)];

  // Analytics data grouped by subject
  const logBySubject = Object.entries(
    studyLogs.reduce<Record<string, number>>((acc, l) => {
      acc[l.subject] = (acc[l.subject] || 0) + l.minutes;
      return acc;
    }, {})
  ).map(([subject, minutes]) => ({ subject, minutes }));

  const saveActiveNote = () => {
    if (!noteTitle.trim()) return;
    const id = activeNoteId || `n-${Date.now()}`;
    saveNote({
      id,
      title: noteTitle.trim(),
      subject: 'General',
      content: noteContent,
      tags: ['study-note'],
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setActiveNoteId(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'pomodoro', label: 'Pomodoro Timer', icon: Timer },
            { id: 'flashcards', label: 'Flashcards', icon: Layers },
            { id: 'notes', label: 'Notes Editor', icon: StickyNote },
            { id: 'tasks', label: 'Task Planner', icon: CheckSquare },
            { id: 'calendar', label: 'Calendar & Countdowns', icon: Calendar },
            { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
            { id: 'analytics', label: 'Progress Analytics', icon: BarChart3 },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                tab === t.id
                  ? 'bg-gradient-to-r from-blue-500 to-brand-500 text-white shadow-lg shadow-brand-500/25'
                  : 'glass hover:border-brand-400/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'pomodoro' && (
        <GlassCard className="flex flex-col items-center py-10 space-y-6">
          <div className="flex gap-2 glass p-1 rounded-xl">
            <button
              onClick={() => { setRunning(false); setPomoMode('focus'); setSecondsLeft(25 * 60); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${pomoMode === 'focus' ? 'bg-brand-500 text-white' : 'text-slate-400'}`}
            >
              Focus (25m)
            </button>
            <button
              onClick={() => { setRunning(false); setPomoMode('break'); setSecondsLeft(5 * 60); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${pomoMode === 'break' ? 'bg-brand-500 text-white' : 'text-slate-400'}`}
            >
              Short Break (5m)
            </button>
          </div>
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke={pomoMode === 'focus' ? '#123B85' : '#2563EB'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 44}`}
                strokeDashoffset={`${2 * Math.PI * 44 * (1 - pct / 100)}`}
              />
            </svg>
            <div className="absolute text-center">
              <p className="font-mono text-5xl font-extrabold">{mins}:{secs}</p>
              <p className="text-xs uppercase tracking-widest text-slate-400 mt-1">{pomoMode}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => setRunning((r) => !r)} icon={running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}>
              {running ? 'Pause' : 'Start Focus'}
            </Button>
            <Button variant="secondary" onClick={() => { setRunning(false); setSecondsLeft(pomoMode === 'focus' ? 25 * 60 : 5 * 60); }} icon={<RotateCcw className="w-4 h-4" />}>
              Reset
            </Button>
            <Button variant="secondary" onClick={() => logStudySession(25, 'Manual Log', 'pomodoro')} icon={<Clock className="w-4 h-4" />}>
              Log +25m
            </Button>
          </div>
        </GlassCard>
      )}

      {tab === 'flashcards' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2 flex flex-col items-center space-y-4">
            {activeCard ? (
              <>
                <div className="w-full flex items-center justify-between">
                  <Badge variant="indigo">Card {(fcIdx % flashcards.length) + 1} / {flashcards.length}</Badge>
                  <Badge variant={activeCard.mastered ? 'emerald' : 'amber'}>{activeCard.mastered ? 'Mastered' : 'Learning'}</Badge>
                </div>
                <div onClick={() => setFcFlipped((f) => !f)} className="w-full max-w-lg h-56 perspective-1000 cursor-pointer">
                  <motion.div animate={{ rotateY: fcFlipped ? 180 : 0 }} transition={{ duration: 0.48 }} className="relative w-full h-full preserve-3d">
                    <div className="absolute inset-0 backface-hidden glass rounded-3xl p-6 flex flex-col justify-center items-center text-center border border-brand-400/35">
                      <span className="text-[10px] uppercase tracking-widest text-brand-400 font-bold mb-2">{activeCard.subject}</span>
                      <p className="font-display text-xl font-bold">{activeCard.front}</p>
                      <span className="text-xs text-slate-400 mt-4">Tap to reveal answer</span>
                    </div>
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl p-6 flex flex-col justify-center items-center text-center bg-gradient-to-br from-brand-600 to-brand-600 text-white">
                      <p className="text-base font-medium leading-relaxed">{activeCard.back}</p>
                    </div>
                  </motion.div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => { setFcFlipped(false); setFcIdx((i) => (i - 1 + flashcards.length) % flashcards.length); }}>Previous</Button>
                  <Button onClick={() => toggleMastered(activeCard.id)}>{activeCard.mastered ? 'Unmark' : 'Mark Mastered (+15 XP)'}</Button>
                  <Button variant="secondary" onClick={() => { setFcFlipped(false); setFcIdx((i) => (i + 1) % flashcards.length); }}>Next</Button>
                </div>
              </>
            ) : null}
          </GlassCard>

          <GlassCard className="space-y-3">
            <h3 className="font-display font-bold text-base">Create New Flashcard</h3>
            <input value={newFront} onChange={(e) => setNewFront(e.target.value)} placeholder="Front (Question / Term)" className="w-full glass rounded-xl px-3 py-2 text-xs outline-none" />
            <textarea rows={3} value={newBack} onChange={(e) => setNewBack(e.target.value)} placeholder="Back (Definition / Formula)" className="w-full glass rounded-xl px-3 py-2 text-xs outline-none" />
            <Button
              className="w-full"
              onClick={() => {
                if (!newFront.trim() || !newBack.trim()) return;
                addFlashcard({ front: newFront.trim(), back: newBack.trim(), subject: 'Custom', difficulty: 'medium' });
                setNewFront('');
                setNewBack('');
              }}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Card
            </Button>
          </GlassCard>
        </div>
      )}

      {tab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <GlassCard className="lg:col-span-1 space-y-2">
            <Button
              size="sm"
              className="w-full mb-2"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                setActiveNoteId('');
                setNoteTitle('Untitled Note');
                setNoteContent('');
              }}
            >
              New Note
            </Button>
            {notes.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  setActiveNoteId(n.id);
                  setNoteTitle(n.title);
                  setNoteContent(n.content);
                }}
                className={`p-3 rounded-xl cursor-pointer flex items-center justify-between gap-2 ${
                  activeNoteId === n.id ? 'bg-brand-500/20 border border-brand-400/40' : 'glass hover:bg-slate-500/10'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{n.title}</p>
                  <p className="text-[10px] text-slate-400">{n.updatedAt}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(n.id);
                  }}
                  className="text-blue-400 hover:bg-brand-500/15 p-1 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </GlassCard>
          <GlassCard className="lg:col-span-3 space-y-3">
            <input
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note Title"
              className="w-full bg-transparent font-display text-xl font-bold outline-none border-b border-slate-300/20 pb-2"
            />
            <textarea
              rows={10}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write formulas, exam summaries, or bullet points..."
              className="w-full bg-transparent text-sm leading-relaxed outline-none resize-none"
            />
            <div className="flex justify-end">
              <Button onClick={saveActiveNote}>Save Note</Button>
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'tasks' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add a daily study task..."
              className="flex-1 min-w-[200px] glass rounded-xl px-4 py-2 text-sm outline-none"
            />
            <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as 'high' | 'medium' | 'low')} className="glass rounded-xl px-3 py-2 text-xs bg-transparent">
              <option value="high" className="bg-slate-900">High Priority</option>
              <option value="medium" className="bg-slate-900">Medium</option>
              <option value="low" className="bg-slate-900">Low</option>
            </select>
            <Button
              onClick={() => {
                if (!taskTitle.trim()) return;
                addTask({ title: taskTitle.trim(), subject: 'Study', dueDate: new Date().toISOString().slice(0, 10), priority: taskPriority });
                setTaskTitle('');
              }}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Task
            </Button>
          </div>
          <div className="space-y-2.5">
            {tasks.map((t) => (
              <div key={t.id} className="glass rounded-xl p-3.5 flex items-center justify-between gap-3">
                <button onClick={() => toggleTask(t.id)} className="flex items-center gap-3 text-left flex-1 min-w-0">
                  <input type="checkbox" checked={t.completed} readOnly className="w-4 h-4 accent-brand-500 rounded" />
                  <span className={`text-sm font-medium truncate ${t.completed ? 'line-through text-slate-400' : ''}`}>{t.title}</span>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={t.priority === 'high' ? 'rose' : t.priority === 'medium' ? 'amber' : 'emerald'}>{t.priority}</Badge>
                  <button onClick={() => deleteTask(t.id)} className="p-1.5 text-blue-400 hover:bg-brand-500/15 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2">
            <h3 className="font-display font-bold text-lg mb-4">December 2026 / Exam Calendar</h3>
            <div className="grid grid-cols-7 gap-2 text-center text-xs">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="font-semibold text-slate-400 py-1">{d}</div>
              ))}
              {Array.from({ length: 28 }, (_, i) => {
                const day = i + 1;
                const isToday = day === 22;
                const hasTask = day === 23 || day === 24 || day === 26;
                return (
                  <div
                    key={day}
                    className={`p-2.5 rounded-xl border ${
                      isToday
                        ? 'bg-brand-500 text-white border-brand-400 font-bold shadow-lg'
                        : hasTask
                          ? 'bg-brand-500/15 border-brand-400/35 text-brand-200'
                          : 'glass border-transparent'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </GlassCard>
          <GlassCard className="space-y-3">
            <h3 className="font-display font-bold text-lg">Exam Countdowns</h3>
            {exams.map((ex) => {
              const days = Math.max(0, Math.ceil((new Date(ex.date).getTime() - Date.now()) / 86400000));
              return (
                <div key={ex.id} className="glass rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{ex.subject}</p>
                    <p className="text-[11px] text-slate-400">{ex.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-2xl font-extrabold text-blue-400">{days}</span>
                    <p className="text-[10px] text-slate-400">days</p>
                  </div>
                </div>
              );
            })}
          </GlassCard>
        </div>
      )}

      {tab === 'bookmarks' && (
        <GlassCard className="space-y-3">
          <h3 className="font-display font-bold text-lg">Saved Bookmarks ({bookmarks.length})</h3>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-slate-400">No bookmarks yet. Save AI Tutor answers or YouTube classes to see them here!</p>
          ) : (
            bookmarks.map((bm) => (
              <div key={bm.id} className="glass rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{bm.title}</p>
                  <p className="text-[11px] text-slate-400">{bm.subject} • {bm.type} • {bm.savedAt}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {bm.targetPage && (
                    <Button size="sm" variant="secondary" onClick={() => setActivePage(bm.targetPage!)}>Open</Button>
                  )}
                  <button onClick={() => deleteBookmark(bm.id)} className="p-1.5 text-blue-400 hover:bg-brand-500/15 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))
          )}
        </GlassCard>
      )}

      {tab === 'analytics' && (
        <GlassCard className="space-y-4">
          <h3 className="font-display font-bold text-lg">Study Minutes by Subject</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={logBySubject}>
                <XAxis dataKey="subject" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.92)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: 12 }} />
                <Bar dataKey="minutes" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
