import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from './AuthContext';
import {
  INITIAL_BOOKMARKS,
  INITIAL_CONVERSATIONS,
  INITIAL_EXAMS,
  INITIAL_EXAM_QUESTIONS,
  INITIAL_FLASHCARDS,
  INITIAL_GOALS,
  INITIAL_NOTES,
  INITIAL_PDFS,
  INITIAL_QUIZ_RESULTS,
  INITIAL_STUDY_LOGS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  INITIAL_TIMETABLE,
} from '../lib/demoData';
import type {
  BookmarkItem,
  Conversation,
  ExamQuestionItem,
  FlashcardItem,
  PageRoute,
  PdfDocumentRecord,
  QuizResultRecord,
  StudyGoal,
  StudyLogEntry,
  StudyNote,
  StudyTask,
  SubjectProgress,
  TimetableSlot,
  UpcomingExam,
} from '../types';

interface StudyContextValue {
  activePage: PageRoute;
  setActivePage: (page: PageRoute) => void;
  subjects: SubjectProgress[];
  addSubject: (name: string, code: string, nextTopic: string, totalUnits: number) => void;
  updateSubject: (id: string, patch: Partial<SubjectProgress>) => void;
  deleteSubject: (id: string) => void;
  advanceSubjectUnit: (id: string) => void;
  goals: StudyGoal[];
  toggleGoal: (id: string) => void;
  addGoal: (title: string, subject: string, targetMinutes: number, topic?: string) => void;
  updateGoal: (id: string, patch: Partial<StudyGoal>, syncRemote?: boolean) => void;
  deleteGoal: (id: string) => void;
  exams: UpcomingExam[];
  addExam: (exam: Omit<UpcomingExam, 'id'>) => void;
  updateExam: (id: string, patch: Partial<UpcomingExam>) => void;
  deleteExam: (id: string) => void;
  conversations: Conversation[];
  setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
  pdfs: PdfDocumentRecord[];
  addPdf: (pdf: PdfDocumentRecord) => void;
  updatePdf: (pdf: PdfDocumentRecord) => void;
  deletePdf: (id: string) => void;
  notes: StudyNote[];
  saveNote: (note: StudyNote) => void;
  deleteNote: (id: string) => void;
  tasks: StudyTask[];
  toggleTask: (id: string) => void;
  addTask: (task: Omit<StudyTask, 'id' | 'completed'>) => void;
  deleteTask: (id: string) => void;
  flashcards: FlashcardItem[];
  addFlashcard: (card: Omit<FlashcardItem, 'id' | 'mastered'>) => void;
  toggleMastered: (id: string) => void;
  bookmarks: BookmarkItem[];
  addBookmark: (bm: Omit<BookmarkItem, 'id' | 'savedAt'>) => void;
  deleteBookmark: (id: string) => void;
  quizResults: QuizResultRecord[];
  recordQuizResult: (res: Omit<QuizResultRecord, 'id' | 'completedAt'>) => void;
  studyLogs: StudyLogEntry[];
  logStudySession: (minutes: number, subject: string, source: StudyLogEntry['source']) => void;
  examQuestions: ExamQuestionItem[];
  setExamQuestions: React.Dispatch<React.SetStateAction<ExamQuestionItem[]>>;
  timetable: TimetableSlot[];
  setTimetable: React.Dispatch<React.SetStateAction<TimetableSlot[]>>;
  youtubeSeedQuery: string;
  setYoutubeSeedQuery: (q: string) => void;
}

const StudyContext = createContext<StudyContextValue | undefined>(undefined);

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const { user, awardXp } = useAuth();
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [subjects, setSubjects] = useState<SubjectProgress[]>(() => readLS('studyai-subjects', INITIAL_SUBJECTS));
  const [goals, setGoals] = useState<StudyGoal[]>(() => readLS('studyai-goals', INITIAL_GOALS));
  const [exams, setExams] = useState<UpcomingExam[]>(() => readLS('studyai-exams', INITIAL_EXAMS));
  const [conversations, setConversations] = useState<Conversation[]>(() => readLS('studyai-convos', INITIAL_CONVERSATIONS));
  const [pdfs, setPdfs] = useState<PdfDocumentRecord[]>(() => readLS('studyai-pdfs', INITIAL_PDFS));
  const [notes, setNotes] = useState<StudyNote[]>(() => readLS('studyai-notes', INITIAL_NOTES));
  const [tasks, setTasks] = useState<StudyTask[]>(() => readLS('studyai-tasks', INITIAL_TASKS));
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(() => readLS('studyai-flashcards', INITIAL_FLASHCARDS));
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => readLS('studyai-bookmarks', INITIAL_BOOKMARKS));
  const [quizResults, setQuizResults] = useState<QuizResultRecord[]>(() => readLS('studyai-quizzes', INITIAL_QUIZ_RESULTS));
  const [studyLogs, setStudyLogs] = useState<StudyLogEntry[]>(() => readLS('studyai-logs', INITIAL_STUDY_LOGS));
  const [examQuestions, setExamQuestions] = useState<ExamQuestionItem[]>(() => readLS('studyai-exam-qs', INITIAL_EXAM_QUESTIONS));
  const [timetable, setTimetable] = useState<TimetableSlot[]>(() => readLS('studyai-timetable', INITIAL_TIMETABLE));
  const [youtubeSeedQuery, setYoutubeSeedQuery] = useState('');

  // Persist to localStorage for instant offline/demo reload fidelity
  useEffect(() => { localStorage.setItem('studyai-subjects', JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem('studyai-goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('studyai-exams', JSON.stringify(exams)); }, [exams]);
  useEffect(() => { localStorage.setItem('studyai-convos', JSON.stringify(conversations)); }, [conversations]);
  useEffect(() => { localStorage.setItem('studyai-pdfs', JSON.stringify(pdfs)); }, [pdfs]);
  useEffect(() => { localStorage.setItem('studyai-notes', JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem('studyai-tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('studyai-flashcards', JSON.stringify(flashcards)); }, [flashcards]);
  useEffect(() => { localStorage.setItem('studyai-bookmarks', JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem('studyai-quizzes', JSON.stringify(quizResults)); }, [quizResults]);
  useEffect(() => { localStorage.setItem('studyai-logs', JSON.stringify(studyLogs)); }, [studyLogs]);
  useEffect(() => { localStorage.setItem('studyai-exam-qs', JSON.stringify(examQuestions)); }, [examQuestions]);
  useEffect(() => { localStorage.setItem('studyai-timetable', JSON.stringify(timetable)); }, [timetable]);

  const syncCollectionDoc = async (collectionName: string, docId: string, data: Record<string, unknown>) => {
    if (!isFirebaseConfigured || !db || !user || user.isDemo) return;
    try {
      await setDoc(doc(db, 'users', user.uid, collectionName, docId), data, { merge: true });
    } catch (err) {
      console.warn(`Firestore sync skipped for ${collectionName}/${docId}:`, err);
    }
  };

  const addExam = (exam: Omit<UpcomingExam, 'id'>) => {
    const item: UpcomingExam = { ...exam, id: `ex-${Date.now()}` };
    setExams((prev) => [...prev, item].sort((a, b) => a.date.localeCompare(b.date)));
    syncCollectionDoc('exams', item.id, {
      id: item.id,
      uid: user?.uid,
      subject: item.subject.slice(0, 150),
      examDate: item.date,
      readiness: item.readiness,
      weakTopics: item.weakTopics.slice(0, 10),
    });
  };

  const updateExam = (id: string, patch: Partial<UpcomingExam>) => {
    setExams((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)).sort((a, b) => a.date.localeCompare(b.date)));
  };

  const deleteExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
    if (isFirebaseConfigured && db && user && !user.isDemo) {
      deleteDoc(doc(db, 'users', user.uid, 'exams', id)).catch((err) =>
        console.warn('Firestore exam delete skipped:', err)
      );
    }
  };

  const addSubject = (name: string, code: string, nextTopic: string, totalUnits: number) => {
    const safeTotal = Math.max(1, Math.min(20, totalUnits));
    const item: SubjectProgress = {
      id: `sub-${Date.now()}`,
      name,
      code: code || 'SUB',
      progress: 0,
      color: '#2563EB',
      unitsCompleted: 0,
      totalUnits: safeTotal,
      masteryScore: 0,
      nextTopic: nextTopic || 'Unit 1 Basics',
      lastStudied: 'Just added',
    };
    setSubjects((prev) => [item, ...prev]);
  };

  const updateSubject = (id: string, patch: Partial<SubjectProgress>) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextTotal = Math.max(1, patch.totalUnits ?? s.totalUnits);
        const nextDone = Math.min(nextTotal, Math.max(0, patch.unitsCompleted ?? s.unitsCompleted));
        const nextProg = patch.progress !== undefined ? patch.progress : Math.round((nextDone / nextTotal) * 100);
        return { ...s, ...patch, totalUnits: nextTotal, unitsCompleted: nextDone, progress: Math.min(100, Math.max(0, nextProg)) };
      })
    );
  };

  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const advanceSubjectUnit = (id: string) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== id || s.unitsCompleted >= s.totalUnits) return s;
        const nextDone = s.unitsCompleted + 1;
        const nextPct = Math.round((nextDone / s.totalUnits) * 100);
        awardXp(25, 10);
        return {
          ...s,
          unitsCompleted: nextDone,
          progress: nextPct,
          masteryScore: Math.min(100, Math.max(s.masteryScore, nextPct)),
          lastStudied: 'Just now',
        };
      })
    );
  };

  const syncGoalToFirestore = async (goal: StudyGoal) => {
    if (!isFirebaseConfigured || !db || !user || user.isDemo) return;
    try {
      await setDoc(
        doc(db, 'users', user.uid, 'tasks', goal.id),
        {
          id: goal.id,
          uid: user.uid,
          title: goal.title.slice(0, 300),
          description: (goal.topic || goal.title).slice(0, 2000),
          subject: goal.subject.slice(0, 150),
          priority: 'medium',
          status: goal.done ? 'completed' : goal.completedMinutes > 0 ? 'in-progress' : 'pending',
          completed: goal.done,
          durationMinutes: Math.min(1440, Math.max(0, Math.round(goal.completedMinutes))),
          estimatedMinutes: Math.min(1440, Math.max(1, Math.round(goal.targetMinutes))),
          tags: ['today-plan'],
          xpReward: 40,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Firestore goal sync skipped:', err);
    }
  };

  // Real-time load of "Today's Study Plan" tasks from Firebase when signed in
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user || user.isDemo) return;
    const q = query(collection(db, 'users', user.uid, 'tasks'), where('tags', 'array-contains', 'today-plan'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) return;
        const remoteGoals: StudyGoal[] = snap.docs.map((d) => {
          const data = d.data();
          const target = Number(data.estimatedMinutes || 30);
          const done = Boolean(data.completed);
          const compMins = Number(data.durationMinutes || (done ? target : 0));
          return {
            id: d.id,
            title: String(data.title || 'Study Task'),
            topic: String(data.description || data.title || 'Study Task'),
            subject: String(data.subject || 'General'),
            targetMinutes: target,
            completedMinutes: compMins,
            elapsedSeconds: compMins * 60,
            xpAwarded: done,
            done,
          };
        });
        setGoals(remoteGoals);
      },
      (err) => {
        console.warn('Firestore study plan listener skipped:', err);
      }
    );
    return () => unsub();
  }, [user]);

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const done = !g.done;
        const shouldAward = done && !g.xpAwarded;
        if (shouldAward) {
          awardXp(40, Math.max(0, g.targetMinutes - g.completedMinutes));
        }
        const next: StudyGoal = {
          ...g,
          done,
          xpAwarded: done ? true : g.xpAwarded,
          completedMinutes: done ? g.targetMinutes : Math.min(g.completedMinutes, Math.max(0, g.targetMinutes - 1)),
          elapsedSeconds: done ? g.targetMinutes * 60 : g.elapsedSeconds ?? g.completedMinutes * 60,
        };
        syncGoalToFirestore(next);
        return next;
      })
    );
  };

  const addGoal = (title: string, subject: string, targetMinutes: number, topic?: string) => {
    const newGoal: StudyGoal = {
      id: `g-${Date.now()}`,
      title,
      topic: topic || title,
      subject,
      targetMinutes,
      completedMinutes: 0,
      elapsedSeconds: 0,
      xpAwarded: false,
      done: false,
    };
    setGoals((prev) => [newGoal, ...prev]);
    syncGoalToFirestore(newGoal);
  };

  const updateGoal = (id: string, patch: Partial<StudyGoal>, syncRemote = true) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next = { ...g, ...patch };
        if (syncRemote) syncGoalToFirestore(next);
        return next;
      })
    );
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    if (isFirebaseConfigured && db && user && !user.isDemo) {
      deleteDoc(doc(db, 'users', user.uid, 'tasks', id)).catch((err) =>
        console.warn('Firestore goal delete skipped:', err)
      );
    }
  };

  const addPdf = (pdf: PdfDocumentRecord) => {
    setPdfs((prev) => [pdf, ...prev]);
    if (pdf.flashcards?.length) {
      setFlashcards((prev) => [...pdf.flashcards.slice(0, 4), ...prev]);
    }
    awardXp(80, 10);
    syncCollectionDoc('pdfs', pdf.id, {
      fileName: pdf.fileName,
      subject: pdf.subject,
      pageCount: pdf.pageCount,
      fileSizeKB: pdf.fileSizeKB,
      uploadedAt: pdf.uploadedAt,
    });
  };

  const updatePdf = (pdf: PdfDocumentRecord) => {
    setPdfs((prev) => prev.map((p) => (p.id === pdf.id ? pdf : p)));
  };

  const deletePdf = (id: string) => setPdfs((prev) => prev.filter((p) => p.id !== id));

  const saveNote = (note: StudyNote) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === note.id);
      return exists ? prev.map((n) => (n.id === note.id ? note : n)) : [note, ...prev];
    });
    syncCollectionDoc('notes', note.id, note as unknown as Record<string, unknown>);
  };

  const deleteNote = (id: string) => setNotes((prev) => prev.filter((n) => n.id !== id));

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        if (!t.completed) awardXp(25, 0);
        return { ...t, completed: !t.completed };
      })
    );
  };

  const addTask = (task: Omit<StudyTask, 'id' | 'completed'>) => {
    const item: StudyTask = { ...task, id: `t-${Date.now()}`, completed: false };
    setTasks((prev) => [item, ...prev]);
    syncCollectionDoc('tasks', item.id, item as unknown as Record<string, unknown>);
  };

  const deleteTask = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const addFlashcard = (card: Omit<FlashcardItem, 'id' | 'mastered'>) => {
    const item: FlashcardItem = { ...card, id: `fc-${Date.now()}`, mastered: false };
    setFlashcards((prev) => [item, ...prev]);
    syncCollectionDoc('flashcards', item.id, item as unknown as Record<string, unknown>);
  };

  const toggleMastered = (id: string) => {
    setFlashcards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (!c.mastered) awardXp(15, 0);
        return { ...c, mastered: !c.mastered };
      })
    );
  };

  const addBookmark = (bm: Omit<BookmarkItem, 'id' | 'savedAt'>) => {
    const item: BookmarkItem = { ...bm, id: `bm-${Date.now()}`, savedAt: new Date().toISOString().slice(0, 10) };
    setBookmarks((prev) => [item, ...prev]);
    syncCollectionDoc('bookmarks', item.id, item as unknown as Record<string, unknown>);
  };

  const deleteBookmark = (id: string) => setBookmarks((prev) => prev.filter((b) => b.id !== id));

  const recordQuizResult = (res: Omit<QuizResultRecord, 'id' | 'completedAt'>) => {
    const item: QuizResultRecord = { ...res, id: `qr-${Date.now()}`, completedAt: new Date().toISOString().slice(0, 10) };
    setQuizResults((prev) => [item, ...prev]);
    awardXp(res.xpEarned, 8);
    setSubjects((prev) =>
      prev.map((s) =>
        s.name.toLowerCase().includes(res.subject.toLowerCase()) || s.id === res.subject.toLowerCase()
          ? { ...s, progress: Math.min(100, s.progress + 2), masteryScore: Math.min(100, Math.round((s.masteryScore + (res.score / res.total) * 100) / 2)) }
          : s
      )
    );
    syncCollectionDoc('quizResults', item.id, item as unknown as Record<string, unknown>);
  };

  const logStudySession = (minutes: number, subject: string, source: StudyLogEntry['source']) => {
    const entry: StudyLogEntry = {
      id: `sl-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      minutes,
      subject,
      source,
    };
    setStudyLogs((prev) => [entry, ...prev]);
    awardXp(Math.round(minutes * 2), minutes);
    syncCollectionDoc('studyLogs', entry.id, entry as unknown as Record<string, unknown>);
  };

  return (
    <StudyContext.Provider
      value={{
        activePage,
        setActivePage,
        subjects,
        addSubject,
        updateSubject,
        deleteSubject,
        advanceSubjectUnit,
        goals,
        toggleGoal,
        addGoal,
        updateGoal,
        deleteGoal,
        exams,
        addExam,
        updateExam,
        deleteExam,
        conversations,
        setConversations,
        pdfs,
        addPdf,
        updatePdf,
        deletePdf,
        notes,
        saveNote,
        deleteNote,
        tasks,
        toggleTask,
        addTask,
        deleteTask,
        flashcards,
        addFlashcard,
        toggleMastered,
        bookmarks,
        addBookmark,
        deleteBookmark,
        quizResults,
        recordQuizResult,
        studyLogs,
        logStudySession,
        examQuestions,
        setExamQuestions,
        timetable,
        setTimetable,
        youtubeSeedQuery,
        setYoutubeSeedQuery,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}
