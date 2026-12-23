export type PageRoute =
  | 'dashboard'
  | 'tutor'
  | 'pdf'
  | 'games'
  | 'exam'
  | 'youtube'
  | 'visualizer'
  | 'tools'
  | 'settings';

export type TutorLanguage = 'en' | 'te' | 'tanglish';
export type AnswerMode = 'explain' | '2mark' | '5mark' | '10mark';
export type ExplanationMode = 'beginner' | 'detailed' | 'exam';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  emailVerified?: boolean;
  phoneNumber?: string;
  photoURL?: string;
  college?: string;
  branch?: string;
  xp: number;
  level: number;
  streak: number;
  bestStreak: number;
  dailyGoalMinutes: number;
  studiedMinutesToday: number;
  badges: AchievementBadge[];
  isDemo: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  color: string;
}

export interface SubjectProgress {
  id: string;
  name: string;
  code: string;
  progress: number;
  color: string;
  unitsCompleted: number;
  totalUnits: number;
  masteryScore: number;
  nextTopic: string;
  lastStudied: string;
}

export interface StudyGoal {
  id: string;
  title: string;
  subject: string;
  topic?: string;
  targetMinutes: number;
  completedMinutes: number;
  elapsedSeconds?: number;
  xpAwarded?: boolean;
  done: boolean;
}

export interface UpcomingExam {
  id: string;
  subject: string;
  code: string;
  date: string;
  readiness: number;
  syllabusUnits: string[];
  weakTopics: string[];
  color: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language: TutorLanguage;
  answerMode: AnswerMode;
  diagram?: string;
  isDemo?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  subject: string;
  language: TutorLanguage;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface PdfTopic {
  title: string;
  page: number;
  explanation: string;
}

export interface PdfUnit {
  title: string;
  pages: string;
  summary: string;
  topics: PdfTopic[];
}

export interface PdfQA {
  question: string;
  answer: string;
  marks: 2 | 5 | 10;
  pageRef: number;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  subject: string;
  pageRef?: number;
  mastered: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  pageRef?: number;
  subject?: string;
}

export interface MindMapBranch {
  label: string;
  children: string[];
}

export interface PdfDocumentRecord {
  id: string;
  fileName: string;
  subject: string;
  pageCount: number;
  fileSizeKB: number;
  uploadedAt: string;
  storageUrl?: string;
  rawPageTexts: Array<{ page: number; text: string }>;
  units: PdfUnit[];
  importantQA: PdfQA[];
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  mindMap: {
    root: string;
    branches: MindMapBranch[];
  };
  modeSummaries: Record<ExplanationMode, string>;
  isDemo?: boolean;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  channelName: string;
  thumbnail: string;
  duration: string;
  url: string;
  embedUrl: string;
  subject: string;
  unit: string;
  language: 'English' | 'Telugu' | 'Hindi';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  isDemo?: boolean;
}

export interface ExamQuestionItem {
  id: string;
  unit: string;
  question: string;
  marks: 2 | 5 | 10;
  source: 'ai-generated' | 'previous-paper';
  year?: string;
  answerHint: string;
}

export interface TimetableSlot {
  day: string;
  dateLabel: string;
  focus: string;
  duration: string;
  tasks: string[];
  completed?: boolean;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

export interface BookmarkItem {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'note' | 'topic' | 'question';
  subject: string;
  url?: string;
  targetPage?: PageRoute;
  savedAt: string;
}

export interface QuizResultRecord {
  id: string;
  gameType: string;
  subject: string;
  score: number;
  total: number;
  xpEarned: number;
  completedAt: string;
}

export interface StudyLogEntry {
  id: string;
  date: string;
  minutes: number;
  subject: string;
  source: 'pomodoro' | 'tutor' | 'pdf' | 'game';
}
