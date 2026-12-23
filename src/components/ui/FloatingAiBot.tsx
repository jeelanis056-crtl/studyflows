import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Mic, MicOff, Volume2, Maximize2, Sparkles } from 'lucide-react';
import { askAiTutor } from '../../lib/apiClient';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import type { TutorLanguage } from '../../types';
import { Mascot } from './Mascot';

interface MiniMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_CHIPS = [
  'Explain AVL Tree simply',
  '2-mark definition of Deadlock',
  'Explain Gradient Descent in Telugu',
  'How to score high in exams?',
];

export function FloatingAiBot() {
  const { setActivePage } = useStudy();
  const { awardXp } = useAuth();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<TutorLanguage>('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<MiniMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am Nova, your StudyFlow AI Bot. Ask any doubt in English, Telugu (తెలుగు), or Tanglish — I will explain it simply!',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, open, loading]);

  const sendQuestion = async (override?: string) => {
    const q = (override ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await askAiTutor({
        message: q,
        language,
        answerMode: q.toLowerCase().includes('2-mark') ? '2mark' : 'explain',
        subject: 'General Studies',
      });
      const clean = res.reply.replace(/###\s*/g, '').replace(/\*\*/g, '').replace(/`/g, '');
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: clean }]);
      awardXp(10, 1);
    } finally {
      setLoading(false);
    }
  };

  const startVoice = () => {
    const SpeechRec = (window as unknown as Record<string, new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void }>).SpeechRecognition ||
      (window as unknown as Record<string, new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void }>).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.lang = language === 'te' ? 'te-IN' : 'en-IN';
    setListening(true);
    rec.onresult = (e) => setInput(e.results?.[0]?.[0]?.transcript || '');
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'te' ? 'te-IN' : 'en-IN';
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="w-[340px] sm:w-[390px] h-[510px] rounded-3xl overflow-hidden shadow-2xl border border-[#071A3D]/20 dark:border-white/15 bg-white dark:bg-[#071A3D] flex flex-col"
          >
            {/* Deep Navy -> Deep Blue -> Royal Blue Header */}
            <div className="bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white text-[#071A3D] flex items-center justify-center shadow">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm leading-tight flex items-center gap-1.5">
                    Nova AI Bot
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                  </div>
                  <div className="text-[10px] text-blue-100">Instant doubt solver • 24/7</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setOpen(false);
                    setActivePage('tutor');
                  }}
                  title="Open full AI Tutor page"
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close AI Bot"
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Language Strip */}
            <div className="px-3 py-2 bg-[#EFF6FF] dark:bg-[#123B85]/40 border-b border-[#2563EB]/15 dark:border-white/10 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#071A3D] dark:text-blue-100 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#2563EB] dark:text-blue-300" /> Language:
              </span>
              <div className="flex gap-1">
                {(
                  [
                    { id: 'en', label: 'English' },
                    { id: 'te', label: 'తెలుగు' },
                    { id: 'tanglish', label: 'Tanglish' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLanguage(l.id)}
                    className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                      language === l.id
                        ? 'bg-[#123B85] text-white'
                        : 'text-[#123B85] dark:text-blue-100 hover:bg-[#2563EB]/15 dark:hover:bg-white/10'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#f7faff] dark:bg-[#071A3D]">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-sm ${
                      m.role === 'user'
                        ? 'bg-[#123B85] text-white rounded-br-sm'
                        : 'bg-white dark:bg-[#123B85]/60 text-[#071A3D] dark:text-white border border-[#071A3D]/10 dark:border-white/10 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                    {m.role === 'assistant' && m.id !== 'welcome' && (
                      <button
                        onClick={() => speak(m.text)}
                        className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-[#2563EB] dark:text-blue-200 hover:underline"
                      >
                        <Volume2 className="w-3 h-3" /> Read aloud
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {messages.length === 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => sendQuestion(chip)}
                      className="text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-white dark:bg-[#123B85]/70 text-[#071A3D] dark:text-blue-100 border border-[#2563EB]/20 dark:border-white/15 hover:bg-[#EFF6FF] dark:hover:bg-[#2563EB] transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-[#123B85]/60 rounded-2xl px-3.5 py-2.5 text-xs text-[#123B85] dark:text-blue-100 border border-[#071A3D]/10 flex items-center gap-2">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce [animation-delay:240ms]" />
                    </span>
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion();
              }}
              className="p-2.5 bg-white dark:bg-[#071A3D] border-t border-[#2563EB]/15 dark:border-white/10 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={startVoice}
                title="Speak your doubt"
                className={`p-2 rounded-xl transition-colors ${
                  listening ? 'bg-brand-500 text-white animate-pulse' : 'bg-[#EFF6FF] dark:bg-[#123B85]/70 text-[#123B85] dark:text-white hover:bg-[#dbeafe]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your doubt..."
                className="flex-1 rounded-xl px-3 py-2 text-xs bg-[#f2f6fc] dark:bg-[#0e285c] text-[#071A3D] dark:text-white outline-none focus:ring-2 focus:ring-[#2563EB]/40"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2 rounded-xl bg-[#123B85] hover:bg-[#2563EB] text-white disabled:opacity-40 transition-colors"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Toggle Button so it never blocks tabs */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#071A3D] via-[#123B85] to-[#2563EB] text-white shadow-xl shadow-[#071A3D]/45 border border-white/60"
        aria-label="Open StudyFlow AI Bot"
      >
        <div className="pointer-events-none scale-90">
          <Mascot size="sm" mood={open ? 'celebrating' : 'happy'} />
        </div>
        <div className="text-left leading-tight">
          <div className="text-[11px] font-extrabold">{open ? 'Close' : 'AI Bot'}</div>
          <div className="text-[9px] text-blue-100">{open ? 'Hide' : 'Online'}</div>
        </div>
      </motion.button>
    </div>
  );
}
