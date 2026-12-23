import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  FileText,
  BookOpen,
  HelpCircle,
  Layers,
  CheckCircle2,
  XCircle,
  Trash2,
  Sparkles,
  Youtube,
  AlertCircle,
  RefreshCw,
  Volume2,
  VolumeX,
  Send,
  MessageSquare,
  RotateCcw,
  Search,
  GitBranch,
  FileSearch,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { extractPdfPages, buildLocalPdfAnalysis, answerQuestionFromPdf } from '../lib/pdfParser';
import type { ExplanationMode, PdfDocumentRecord } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SkeletonLoader } from '../components/ui/SkeletonLoader';

type PdfTab = 'summary' | 'ask' | 'topics' | 'qa' | 'flashcards' | 'quiz';

interface PdfChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  pages?: number[];
}

export function PdfLearningPage() {
  const { pdfs, addPdf, updatePdf, deletePdf, setActivePage, setYoutubeSeedQuery } = useStudy();
  const [selectedId, setSelectedId] = useState(pdfs[0]?.id || '');
  const [mode, setMode] = useState<ExplanationMode>('beginner');
  const [tab, setTab] = useState<PdfTab>('summary');
  const [showRawPages, setShowRawPages] = useState(false);
  const [showMindMap, setShowMindMap] = useState(false);
  const [searchFile, setSearchFile] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [flippedCard, setFlippedCard] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [speaking, setSpeaking] = useState(false);
  const [askInput, setAskInput] = useState('');
  const [pdfChats, setPdfChats] = useState<Record<string, PdfChatMsg[]>>({});
  const [reanalyzedIds, setReanalyzedIds] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Deduplicate identical uploads cleanly in view (same filename + size)
  const uniquePdfs = useMemo(() => {
    const seen = new Set<string>();
    return pdfs.filter((p) => {
      const key = `${p.fileName.toLowerCase()}-${p.fileSizeKB}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [pdfs]);

  const filteredPdfs = uniquePdfs.filter(
    (p) =>
      !searchFile.trim() ||
      p.fileName.toLowerCase().includes(searchFile.toLowerCase()) ||
      p.subject.toLowerCase().includes(searchFile.toLowerCase())
  );

  const activePdf = uniquePdfs.find((p) => p.id === selectedId) || uniquePdfs[0];

  // Auto-upgrade any previously misclassified Generative AI PDF
  useEffect(() => {
    if (!activePdf || reanalyzedIds[activePdf.id]) return;
    if (
      activePdf.rawPageTexts?.length > 0 &&
      /generative|llm|gpt|transformer|diffusion|genai/i.test(activePdf.fileName) &&
      activePdf.subject === 'Data Structures & Algorithms'
    ) {
      handleReanalyze(activePdf);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePdf?.id]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleFileUpload = async (file?: File) => {
    if (!file) return;
    setUploadError(null);
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Please choose a PDF file (.pdf).');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('File is too big. Please choose a PDF under 25 MB.');
      return;
    }

    const sizeKB = Math.round(file.size / 1024);
    const existing = uniquePdfs.find((p) => p.fileName.toLowerCase() === file.name.toLowerCase() && p.fileSizeKB === sizeKB);
    if (existing) {
      setSelectedId(existing.id);
      setTab('summary');
      notify(`"${file.name}" is already in your library — opened it for you!`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploading(true);
    try {
      const { pageCount, pages } = await extractPdfPages(file);
      const record = buildLocalPdfAnalysis(file.name, sizeKB, pageCount, pages);
      addPdf(record);
      setSelectedId(record.id);
      setQuizAnswers({});
      setFlippedCard({});
      setTab('summary');
      notify(`Added "${file.name}" (${pageCount} pages) — ready to study!`);
    } catch (err) {
      console.error(err);
      setUploadError('Could not read this PDF. Make sure it is not locked with a password.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReanalyze = (pdf: PdfDocumentRecord) => {
    if (!pdf.rawPageTexts?.length) return;
    const upgraded = buildLocalPdfAnalysis(pdf.fileName, pdf.fileSizeKB, pdf.pageCount, pdf.rawPageTexts);
    updatePdf({ ...upgraded, id: pdf.id, uploadedAt: pdf.uploadedAt });
    setReanalyzedIds((prev) => ({ ...prev, [pdf.id]: true }));
    setSelectedId(pdf.id);
    setQuizAnswers({});
    notify(`Updated "${pdf.fileName}" with fresh summary, Q&A & quiz!`);
  };

  const handleReadAloud = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*`•]/g, ' '));
    u.lang = 'en-IN';
    u.rate = 0.96;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleAskPdf = (promptOverride?: string) => {
    if (!activePdf) return;
    const q = (promptOverride ?? askInput).trim();
    if (!q) return;
    setAskInput('');
    const result = answerQuestionFromPdf(activePdf, q, mode);
    const prev = pdfChats[activePdf.id] || [];
    setPdfChats((all) => ({
      ...all,
      [activePdf.id]: [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: q },
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: result.answer, pages: result.citedPages },
      ],
    }));
  };

  const activeChat = activePdf ? pdfChats[activePdf.id] || [] : [];
  const quizCorrect = activePdf ? activePdf.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length : 0;
  const quizAnswered = activePdf ? Object.keys(quizAnswers).filter((k) => activePdf.quiz.some((q) => q.id === k)).length : 0;

  return (
    <div className="space-y-5">
      {/* Simple Deep Blue Header Banner with Upload Button + 3 Steps */}
      <section className="rounded-3xl bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] text-white p-5 sm:p-6 shadow-xl shadow-[#071A3D]/20">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileUpload(e.dataTransfer.files[0]);
          }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                My PDF Notes
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
                Upload any PDF — we turn it into simple notes, Q&amp;A, flashcards &amp; quizzes.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold bg-white text-[#071A3D] hover:bg-blue-50 shadow-lg transition-transform active:scale-95 disabled:opacity-60"
            >
              <Upload className="w-4 h-4 text-[#2563EB]" />
              {uploading ? 'Reading PDF…' : 'Upload PDF'}
            </button>
          </div>
        </div>

        {/* Crystal-Clear 3-Step Guide */}
        <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          {[
            { num: '1', label: 'Pick or Upload a PDF', desc: 'Notes, textbook or syllabus' },
            { num: '2', label: 'Choose Easy / Exam Style', desc: 'Explained how you like' },
            { num: '3', label: 'Read, Ask & Quiz', desc: 'Get page numbers for answers' },
          ].map((step) => (
            <div key={step.num} className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2 border border-white/10">
              <span className="w-6 h-6 rounded-full bg-white text-[#071A3D] font-extrabold text-[11px] flex items-center justify-center shrink-0">
                {step.num}
              </span>
              <div className="min-w-0 leading-tight">
                <div className="font-bold text-white truncate">{step.label}</div>
                <div className="text-[10px] text-blue-100/80 truncate">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {uploadError && (
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-white bg-brand-500/35 border border-blue-300/40 rounded-xl px-3.5 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {uploadError}
          </div>
        )}
      </section>

      {toast && (
        <div className="rounded-xl border border-blue-300 dark:border-blue-400/40 bg-blue-50 dark:bg-brand-500/15 px-4 py-2.5 text-xs font-bold text-brand-800 dark:text-blue-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast}
        </div>
      )}

      {/* Side-by-Side Workspace: Files Left + Learning View Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Clean File List */}
        <aside className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#0b2050] border border-[#071A3D]/12 dark:border-white/15 shadow-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-extrabold text-[#071A3D] dark:text-white">
              Your Files ({uniquePdfs.length})
            </h2>
            <span className="text-[10px] font-semibold text-[#2563EB] dark:text-blue-300">
              Tap to open
            </span>
          </div>

          {uniquePdfs.length > 2 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchFile}
                onChange={(e) => setSearchFile(e.target.value)}
                placeholder="Search files…"
                className="w-full rounded-xl pl-8 pr-3 py-2 text-xs bg-[#f2f6fc] dark:bg-[#071A3D] text-[#071A3D] dark:text-white border border-[#071A3D]/10 dark:border-white/10 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
              />
            </div>
          )}

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-0.5">
            {filteredPdfs.map((pdf) => {
              const isSelected = activePdf?.id === pdf.id;
              return (
                <div
                  key={pdf.id}
                  onClick={() => {
                    setSelectedId(pdf.id);
                    setQuizAnswers({});
                    setShowRawPages(false);
                    setShowMindMap(false);
                  }}
                  className={`group rounded-2xl p-3 cursor-pointer border-2 transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#EFF6FF] dark:bg-[#123B85]/60 border-[#2563EB] shadow-sm'
                      : 'bg-[#f8faff] dark:bg-[#071A3D]/55 border-transparent hover:border-[#2563EB]/35'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[#123B85] text-white' : 'bg-blue-100 dark:bg-[#123B85]/40 text-[#123B85] dark:text-blue-200'
                    }`}
                  >
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#071A3D] dark:text-white truncate">
                      {pdf.fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ')}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-blue-200/75 mt-0.5 truncate">
                      {pdf.subject} • {pdf.pageCount} pages
                    </p>
                  </div>
                  {uniquePdfs.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePdf(pdf.id);
                      }}
                      title="Remove file"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-blue-50 dark:hover:bg-brand-500/15 transition-colors shrink-0"
                      aria-label="Delete PDF"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* RIGHT: Easy-to-Read Active PDF Study Panel */}
        <div className="lg:col-span-8 space-y-4">
          {uploading ? (
            <div className="rounded-3xl bg-white dark:bg-[#0b2050] border border-[#071A3D]/12 dark:border-white/15 p-6 shadow-lg">
              <p className="text-sm font-bold text-[#123B85] dark:text-blue-200 mb-3">
                Reading your PDF pages &amp; making simple notes…
              </p>
              <SkeletonLoader rows={5} />
            </div>
          ) : activePdf ? (
            <div className="rounded-3xl bg-white dark:bg-[#0b2050] border border-[#071A3D]/12 dark:border-white/15 shadow-lg overflow-hidden">
              {/* Active PDF Header */}
              <div className="p-5 border-b border-[#071A3D]/10 dark:border-white/10 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge variant="indigo">{activePdf.subject}</Badge>
                      <span className="text-xs font-medium text-slate-500 dark:text-blue-200/75">
                        {activePdf.pageCount} pages
                      </span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#071A3D] dark:text-white break-words">
                      {activePdf.fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ')}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleReadAloud(activePdf.modeSummaries[mode])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#EFF6FF] dark:bg-[#123B85]/60 text-[#123B85] dark:text-white border border-[#2563EB]/25 hover:bg-blue-100 transition-colors"
                    >
                      {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      {speaking ? 'Stop' : 'Listen'}
                    </button>
                    <button
                      onClick={() => {
                        setYoutubeSeedQuery(activePdf.subject);
                        setActivePage('youtube');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-[#071A3D] text-[#071A3D] dark:text-white border border-[#071A3D]/12 dark:border-white/15 hover:border-[#2563EB] transition-colors"
                    >
                      <Youtube className="w-3.5 h-3.5 text-brand-500" /> Videos
                    </button>
                    <button
                      onClick={() => handleReanalyze(activePdf)}
                      title="Refresh summary & questions"
                      className="p-2 rounded-xl bg-white dark:bg-[#071A3D] text-[#123B85] dark:text-blue-200 border border-[#071A3D]/12 dark:border-white/15 hover:border-[#2563EB]"
                      aria-label="Refresh analysis"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Simple 3-Option Learning Style Switch */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-blue-200/70 mr-1">
                    Explain style:
                  </span>
                  {(
                    [
                      { id: 'beginner', label: 'Easy', hint: 'Simple words' },
                      { id: 'detailed', label: 'Normal', hint: 'Full details' },
                      { id: 'exam', label: 'Exam Mode', hint: 'Key points' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${
                        mode === m.id
                          ? 'bg-[#123B85] text-white border-[#123B85] shadow'
                          : 'bg-[#f2f6fc] dark:bg-[#071A3D] text-[#071A3D] dark:text-blue-100 border-transparent hover:border-[#2563EB]/40'
                      }`}
                    >
                      {m.label} <span className={`font-normal text-[10px] ${mode === m.id ? 'text-blue-100' : 'text-slate-400'}`}>• {m.hint}</span>
                    </button>
                  ))}
                </div>

                {/* Clean 6-Tab Bar */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {(
                    [
                      { id: 'summary', label: 'Summary', icon: Sparkles },
                      { id: 'ask', label: 'Ask AI', icon: MessageSquare },
                      { id: 'topics', label: 'Topics', icon: BookOpen },
                      { id: 'qa', label: 'Exam Q&A', icon: HelpCircle },
                      { id: 'flashcards', label: 'Flashcards', icon: Layers },
                      { id: 'quiz', label: 'Quiz', icon: CheckCircle2 },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setTab(t.id);
                          setShowRawPages(false);
                          setShowMindMap(false);
                        }}
                        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          active
                            ? 'bg-[#2563EB] text-white shadow-md shadow-[#2563EB]/25'
                            : 'bg-[#f2f6fc] dark:bg-[#071A3D]/60 text-[#123B85] dark:text-blue-100 hover:bg-blue-100 dark:hover:bg-[#123B85]/60'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Tab Body */}
              <div className="p-5 sm:p-6">
                {tab === 'summary' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl p-4 sm:p-5 bg-[#f8faff] dark:bg-[#071A3D]/65 border border-[#071A3D]/10 dark:border-white/10">
                      <h3 className="font-display font-bold text-sm text-[#123B85] dark:text-blue-300 mb-2">
                        {mode === 'beginner' ? 'Simple Explanation' : mode === 'exam' ? 'Exam Focus Summary' : 'Complete Summary'}
                      </h3>
                      <p className="text-sm leading-relaxed whitespace-pre-line text-[#071A3D] dark:text-blue-50">
                        {activePdf.modeSummaries[mode]}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <button onClick={() => setTab('topics')} className="rounded-2xl p-4 text-left bg-[#EFF6FF] dark:bg-[#123B85]/45 border border-[#2563EB]/20 hover:border-[#2563EB] transition-colors">
                        <div className="font-display text-2xl font-extrabold text-[#123B85] dark:text-white">{activePdf.units.length}</div>
                        <div className="text-xs font-semibold text-slate-600 dark:text-blue-200 mt-0.5">Topics →</div>
                      </button>
                      <button onClick={() => setTab('qa')} className="rounded-2xl p-4 text-left bg-[#EFF6FF] dark:bg-[#123B85]/45 border border-[#2563EB]/20 hover:border-[#2563EB] transition-colors">
                        <div className="font-display text-2xl font-extrabold text-[#2563EB] dark:text-blue-300">{activePdf.importantQA.length}</div>
                        <div className="text-xs font-semibold text-slate-600 dark:text-blue-200 mt-0.5">Exam Q&amp;A →</div>
                      </button>
                      <button onClick={() => setTab('quiz')} className="rounded-2xl p-4 text-left bg-[#EFF6FF] dark:bg-brand-500/15 border border-blue-200 dark:border-blue-400/30 hover:border-blue-400 transition-colors">
                        <div className="font-display text-2xl font-extrabold text-brand-600 dark:text-blue-300">{activePdf.quiz.length}</div>
                        <div className="text-xs font-semibold text-brand-800 dark:text-blue-200 mt-0.5">Start Quiz →</div>
                      </button>
                    </div>
                  </div>
                )}

                {tab === 'ask' && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-600 dark:text-blue-200/80">
                      Type any doubt about this PDF — we find the answer and show the <strong>exact page number</strong>.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {['Explain simply', 'Important definitions', 'Main exam topics'].map((chip) => (
                        <button
                          key={chip}
                          onClick={() => handleAskPdf(chip)}
                          className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#EFF6FF] dark:bg-[#123B85]/60 text-[#123B85] dark:text-blue-100 border border-[#2563EB]/25 hover:bg-blue-100"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2.5 p-3 rounded-2xl bg-[#f2f6fc] dark:bg-[#071A3D]/60 border border-[#071A3D]/10 dark:border-white/10">
                      {activeChat.length === 0 ? (
                        <p className="text-xs text-center text-slate-400 dark:text-blue-200/60 py-6">
                          Ask your first question below!
                        </p>
                      ) : (
                        activeChat.map((m) => (
                          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs whitespace-pre-line leading-relaxed ${
                                m.role === 'user'
                                  ? 'bg-[#123B85] text-white'
                                  : 'bg-white dark:bg-[#123B85]/55 text-[#071A3D] dark:text-white border border-[#2563EB]/20'
                              }`}
                            >
                              {m.text}
                              {m.pages && m.pages.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {m.pages.map((p) => (
                                    <Badge key={p} variant="cyan">Page {p}</Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAskPdf();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        value={askInput}
                        onChange={(e) => setAskInput(e.target.value)}
                        placeholder="Type your question here…"
                        className="flex-1 rounded-xl px-4 py-2.5 text-sm bg-[#f2f6fc] dark:bg-[#071A3D] text-[#071A3D] dark:text-white border border-[#071A3D]/15 dark:border-white/15 outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                      />
                      <Button type="submit" icon={<Send className="w-4 h-4" />}>Ask</Button>
                    </form>
                  </div>
                )}

                {tab === 'topics' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => { setShowMindMap((v) => !v); setShowRawPages(false); }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${showMindMap ? 'bg-[#123B85] text-white border-[#123B85]' : 'bg-[#f2f6fc] dark:bg-[#071A3D] text-[#123B85] dark:text-blue-100 border-[#071A3D]/10'}`}
                      >
                        <GitBranch className="w-3.5 h-3.5" /> {showMindMap ? 'Hide Mind Map' : 'Show Mind Map'}
                      </button>
                      <button
                        onClick={() => { setShowRawPages((v) => !v); setShowMindMap(false); }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${showRawPages ? 'bg-[#123B85] text-white border-[#123B85]' : 'bg-[#f2f6fc] dark:bg-[#071A3D] text-[#123B85] dark:text-blue-100 border-[#071A3D]/10'}`}
                      >
                        <FileSearch className="w-3.5 h-3.5" /> {showRawPages ? 'Hide Raw Pages' : 'Read Pages'}
                      </button>
                    </div>

                    {showMindMap ? (
                      <div className="py-3 flex flex-col items-center space-y-5">
                        <div className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] text-white font-display font-bold shadow-lg text-center">
                          {activePdf.mindMap.root}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                          {activePdf.mindMap.branches.map((b, bi) => (
                            <div key={`${b.label}-${bi}`} className="rounded-2xl p-4 bg-[#f8faff] dark:bg-[#071A3D]/60 border border-[#2563EB]/25 border-t-4 border-t-[#2563EB] space-y-1.5">
                              <h4 className="font-display font-bold text-sm text-[#123B85] dark:text-blue-300">{b.label}</h4>
                              {b.children.map((ch, ci) => (
                                <p key={`${ch}-${ci}`} className="text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#123B85]/45">{ch}</p>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : showRawPages ? (
                      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                        {activePdf.rawPageTexts.map((p) => (
                          <div key={p.page} className="rounded-xl p-3.5 bg-[#f8faff] dark:bg-[#071A3D]/60 border border-[#071A3D]/10 dark:border-white/10">
                            <Badge variant="cyan">Page {p.page}</Badge>
                            <p className="text-xs text-slate-600 dark:text-blue-100/85 mt-1.5 leading-relaxed">
                              {p.text || '(No selectable text on this page.)'}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {activePdf.units.map((unit) => (
                          <div key={unit.title} className="rounded-2xl p-4 bg-[#f8faff] dark:bg-[#071A3D]/60 border border-[#071A3D]/10 dark:border-white/10 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="font-display font-bold text-sm text-[#071A3D] dark:text-white">{unit.title}</h4>
                              <Badge variant="cyan">{unit.pages}</Badge>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-blue-100/85 leading-relaxed">{unit.summary}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {unit.topics.map((tp, ti) => (
                                <div key={`${tp.title}-${ti}`} className="rounded-xl bg-white dark:bg-[#123B85]/40 p-3 border border-[#071A3D]/8 dark:border-white/10">
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <span className="text-xs font-bold text-[#123B85] dark:text-blue-200 truncate">{tp.title}</span>
                                    <span className="text-[10px] font-mono text-[#2563EB] dark:text-blue-300 shrink-0">p.{tp.page}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 dark:text-blue-100/80 leading-relaxed">{tp.explanation}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {tab === 'qa' && (
                  <div className="space-y-3">
                    {activePdf.importantQA.map((qa, idx) => (
                      <div key={idx} className="rounded-2xl p-4 bg-[#f8faff] dark:bg-[#071A3D]/60 border border-[#071A3D]/10 dark:border-white/10 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h4 className="font-bold text-sm text-[#071A3D] dark:text-white">{qa.question}</h4>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Badge variant={qa.marks === 10 ? 'violet' : qa.marks === 5 ? 'indigo' : 'emerald'}>{qa.marks} Marks</Badge>
                            <Badge variant="cyan">p.{qa.pageRef}</Badge>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-blue-100/85 whitespace-pre-line leading-relaxed">{qa.answer}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'flashcards' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {activePdf.flashcards.map((fc) => {
                      const flipped = Boolean(flippedCard[fc.id]);
                      return (
                        <div
                          key={fc.id}
                          onClick={() => setFlippedCard((p) => ({ ...p, [fc.id]: !p[fc.id] }))}
                          className="perspective-1000 h-44 cursor-pointer"
                        >
                          <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.45 }} className="relative w-full h-full preserve-3d">
                            <div className="absolute inset-0 backface-hidden rounded-2xl p-4 flex flex-col justify-between bg-[#f8faff] dark:bg-[#071A3D]/70 border-2 border-[#2563EB]/25">
                              <div className="flex justify-between">
                                <Badge variant="indigo">QUESTION</Badge>
                                {fc.pageRef && <span className="text-[10px] font-mono text-slate-400">p.{fc.pageRef}</span>}
                              </div>
                              <p className="text-sm font-bold text-center text-[#071A3D] dark:text-white">{fc.front}</p>
                              <p className="text-[10px] text-center text-slate-400">Tap to see answer</p>
                            </div>
                            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl p-4 flex flex-col justify-between bg-gradient-to-br from-[#071A3D] via-[#123B85] to-[#2563EB] text-white">
                              <Badge variant="cyan">ANSWER</Badge>
                              <p className="text-xs text-center leading-relaxed overflow-y-auto">{fc.back}</p>
                              <p className="text-[10px] text-center text-white/75">Tap to flip back</p>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {tab === 'quiz' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="emerald">Score: {quizCorrect} / {activePdf.quiz.length} ({quizAnswered} answered)</Badge>
                      <Button size="sm" variant="secondary" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={() => setQuizAnswers({})}>
                        Try Again
                      </Button>
                    </div>
                    {activePdf.quiz.map((q, qi) => {
                      const chosen = quizAnswers[q.id];
                      const answered = chosen !== undefined;
                      return (
                        <div key={q.id} className="rounded-2xl p-4 bg-[#f8faff] dark:bg-[#071A3D]/60 border border-[#071A3D]/10 dark:border-white/10 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-[#071A3D] dark:text-white">Q{qi + 1}. {q.question}</p>
                            {q.pageRef && <Badge variant="cyan">p.{q.pageRef}</Badge>}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, oi) => {
                              const isCorrect = oi === q.correctIndex;
                              const isSelected = chosen === oi;
                              let cls = 'bg-white dark:bg-[#123B85]/45 border-[#071A3D]/10 dark:border-white/10 hover:border-[#2563EB]';
                              if (answered) {
                                if (isCorrect) cls = 'bg-blue-50 dark:bg-brand-500/20 border-blue-400 text-brand-800 dark:text-blue-200';
                                else if (isSelected) cls = 'bg-blue-50 dark:bg-brand-500/20 border-blue-400 text-brand-700 dark:text-blue-200';
                              }
                              return (
                                <button
                                  key={oi}
                                  onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                                  className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${cls}`}
                                >
                                  <span>{opt}</span>
                                  {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-brand-500 shrink-0" />}
                                  {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-brand-500 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                          {answered && (
                            <p className="text-xs bg-[#EFF6FF] dark:bg-[#123B85]/40 text-[#071A3D] dark:text-blue-100 rounded-lg px-3 py-2 border border-[#2563EB]/20">
                              <strong>Why:</strong> {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
