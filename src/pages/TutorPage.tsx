import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  MessageSquare,
  Sparkles,
  Bookmark,
  Globe,
  FileCheck2,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { useAuth } from '../context/AuthContext';
import { askAiTutor } from '../lib/apiClient';
import type { AnswerMode, ChatMessage, Conversation, TutorLanguage } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Mascot } from '../components/ui/Mascot';
import { DemoBanner } from '../components/ui/DemoBanner';
import { SkeletonLoader } from '../components/ui/SkeletonLoader';

const LANGUAGES: Array<{ id: TutorLanguage; label: string; native: string }> = [
  { id: 'en', label: 'English', native: 'EN' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'tanglish', label: 'Tanglish', native: 'TE→EN' },
];

const ANSWER_MODES: Array<{ id: AnswerMode; label: string }> = [
  { id: 'explain', label: 'Simple + Diagram' },
  { id: '2mark', label: '2-Mark Answer' },
  { id: '5mark', label: '5-Mark Answer' },
  { id: '10mark', label: '10-Mark Answer' },
];

const QUICK_PROMPTS = [
  'Explain AVL Tree rotations with a simple example',
  'Difference between Merge Sort and Quick Sort',
  'What is Gradient Descent? Explain easily',
  'Banker’s Algorithm deadlock avoidance steps',
];

function renderMarkdownBlock(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-display font-bold text-base text-brand-400 mt-2">{line.slice(4)}</h4>;
        if (line.startsWith('#### ')) return <h5 key={i} className="font-semibold text-sm text-brand-400 mt-2">{line.slice(5)}</h5>;
        if (line.startsWith('> ')) return <blockquote key={i} className="border-l-2 border-blue-400/70 pl-3 text-xs italic text-blue-300/90 mt-2">{line.slice(2).replace(/\*/g, '')}</blockquote>;
        if (line.startsWith('|')) return <p key={i} className="font-mono text-xs bg-slate-900/50 px-2 py-1 rounded">{line}</p>;
        const formatted = line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/`(.*?)`/g, '<code class="px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300 font-mono text-xs">$1</code>');
        return <p key={i} dangerouslySetInnerHTML={{ __html: formatted || '&nbsp;' }} />;
      })}
    </div>
  );
}

export function TutorPage() {
  const { conversations, setConversations, addBookmark } = useStudy();
  const { awardXp } = useAuth();
  const [activeId, setActiveId] = useState<string>(conversations[0]?.id || '');
  const [input, setInput] = useState('');
  const [subject, setSubject] = useState('Data Structures & Algorithms');
  const [language, setLanguage] = useState<TutorLanguage>('en');
  const [answerMode, setAnswerMode] = useState<AnswerMode>('explain');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const createNewChat = () => {
    const fresh: Conversation = {
      id: `conv-${Date.now()}`,
      title: 'New Study Doubt',
      subject,
      language,
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
  };

  const deleteChat = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) setActiveId(next[0]?.id || '');
      return next;
    });
  };

  const handleSend = async (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || loading) return;
    setError(null);
    setInput('');

    let targetId = activeConv?.id;
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
      answerMode,
    };

    if (!targetId) {
      targetId = `conv-${Date.now()}`;
      const newConv: Conversation = {
        id: targetId,
        title: text.slice(0, 36),
        subject,
        language,
        updatedAt: new Date().toISOString(),
        messages: [userMsg],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetId);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                title: c.messages.length === 0 ? text.slice(0, 36) : c.title,
                updatedAt: new Date().toISOString(),
                messages: [...c.messages, userMsg],
              }
            : c
        )
      );
    }

    setLoading(true);
    try {
      const res = await askAiTutor({ message: text, language, answerMode, subject });
      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        diagram: res.diagram,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        answerMode,
        isDemo: res.isDemo,
      };
      setConversations((prev) =>
        prev.map((c) => (c.id === targetId ? { ...c, messages: [...c.messages, aiMsg] } : c))
      );
      awardXp(15, 2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while contacting the AI Tutor.');
    } finally {
      setLoading(false);
    }
  };

  // Web Speech API Voice Input
  const toggleVoiceInput = () => {
    const SpeechRec = (window as unknown as Record<string, new () => { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void }>).SpeechRecognition ||
      (window as unknown as Record<string, new () => { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void }>).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = language === 'te' ? 'te-IN' : 'en-IN';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  // Read-aloud TTS
  const toggleReadAloud = (msg: ChatMessage) => {
    if (!('speechSynthesis' in window)) {
      setError('Read-aloud is not supported in this browser.');
      return;
    }
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = msg.content.replace(/[#*`>]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = msg.language === 'te' ? 'te-IN' : 'en-IN';
    utter.rate = 0.98;
    utter.onend = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-4">
      <DemoBanner feature="Gemini 4 AI Tutor" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 min-h-[calc(100vh-190px)]">
        {/* Conversation History Sidebar */}
        <GlassCard className="lg:col-span-1 flex flex-col p-4">
          <Button onClick={createNewChat} icon={<Plus className="w-4 h-4" />} className="w-full mb-4">
            New Doubt Chat
          </Button>
          <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-1 mb-2">History</p>
          <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[360px] lg:max-h-none">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveId(conv.id)}
                className={`group flex items-center justify-between gap-2 p-2.5 rounded-xl cursor-pointer transition-colors ${
                  activeConv?.id === conv.id ? 'bg-brand-500/20 border border-brand-400/35' : 'hover:bg-slate-500/10'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="w-4 h-4 text-brand-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{conv.title}</p>
                    <p className="text-[10px] text-slate-400 truncate">{conv.messages.length} msgs • {conv.subject}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(conv.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-brand-500/20 text-blue-400"
                  aria-label="Delete chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Main Chat Area */}
        <GlassCard className="lg:col-span-3 flex flex-col p-0 overflow-hidden">
          {/* Controls Header */}
          <div className="p-4 border-b border-slate-300/20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Mascot size="sm" mood={loading ? 'thinking' : 'happy'} />
              <div>
                <h2 className="font-display font-bold text-base flex items-center gap-2">
                  Nova AI Tutor
                  <Badge variant="cyan"><Sparkles className="w-3 h-3" /> Bilingual</Badge>
                </h2>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 bg-transparent text-xs font-medium text-brand-500 dark:text-brand-300 outline-none cursor-pointer"
                >
                  <option className="bg-slate-900">Data Structures & Algorithms</option>
                  <option className="bg-slate-900">Machine Learning & AI</option>
                  <option className="bg-slate-900">Database Management</option>
                  <option className="bg-slate-900">Operating Systems</option>
                  <option className="bg-slate-900">Discrete Mathematics</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Language switcher */}
              <div className="inline-flex items-center glass rounded-xl p-1 gap-0.5">
                <Globe className="w-3.5 h-3.5 mx-1.5 text-slate-400" />
                {LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLanguage(l.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      language === l.id ? 'bg-brand-500 text-white' : 'text-slate-500 dark:text-slate-300 hover:bg-brand-500/10'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              {/* Answer length mode */}
              <div className="inline-flex items-center glass rounded-xl p-1 gap-0.5">
                <FileCheck2 className="w-3.5 h-3.5 mx-1.5 text-slate-400" />
                {ANSWER_MODES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setAnswerMode(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      answerMode === m.id ? 'bg-brand-600 text-white' : 'text-slate-500 dark:text-slate-300 hover:bg-brand-600/10'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-5 space-y-4 max-h-[500px]">
            {(!activeConv || activeConv.messages.length === 0) && (
              <div className="py-10 text-center space-y-4">
                <Mascot size="md" mood="wave" caption="Ask me in English, తెలుగు, or Tanglish!" />
                <div className="flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      onClick={() => handleSend(qp)}
                      className="glass px-3 py-2 rounded-xl text-xs font-medium hover:border-brand-400/50 transition-colors"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeConv?.messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[88%] rounded-2xl p-4 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/20'
                      : 'glass border border-brand-400/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2 text-[10px] opacity-80">
                    <span className="font-semibold uppercase tracking-wide">
                      {msg.role === 'user' ? 'You' : 'StudyFlow AI Tutor'} • {msg.answerMode} • {msg.language.toUpperCase()}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {msg.role === 'user' ? (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  ) : (
                    <>
                      {renderMarkdownBlock(msg.content)}
                      {msg.diagram && (
                        <pre className="mt-3 p-3 rounded-xl bg-slate-950/75 text-brand-200 font-mono text-[11px] overflow-x-auto border border-brand-500/25">
                          {msg.diagram}
                        </pre>
                      )}
                      <div className="mt-3 pt-2 border-t border-slate-400/15 flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => toggleReadAloud(msg)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg hover:bg-brand-500/15 text-brand-400"
                        >
                          {speakingId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          {speakingId === msg.id ? 'Stop Audio' : 'Read Aloud'}
                        </button>
                        <button
                          onClick={() =>
                            addBookmark({
                              title: msg.content.split('\n')[0].replace(/[#*]/g, '').slice(0, 48),
                              type: 'topic',
                              subject,
                              targetPage: 'tutor',
                            })
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg hover:bg-brand-500/15 text-blue-400"
                        >
                          <Bookmark className="w-3.5 h-3.5" /> Save Answer
                        </button>
                        {msg.isDemo && <Badge variant="amber">Demo AI</Badge>}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="max-w-[75%] glass rounded-2xl p-4">
                <p className="text-xs font-semibold text-brand-400 mb-2">Nova is thinking step-by-step...</p>
                <SkeletonLoader rows={2} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <div className="px-4 py-2 text-xs text-blue-400 bg-brand-500/10 border-t border-brand-500/20">{error}</div>}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-slate-300/20 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title="Voice Input"
              className={`p-2.5 rounded-xl transition-all ${
                listening ? 'bg-brand-500 text-white animate-pulse' : 'glass hover:bg-brand-500/15 text-brand-400'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'te'
                  ? 'మీ సందేహాన్ని తెలుగు లేదా English లో అడగండి...'
                  : language === 'tanglish'
                    ? 'Mee doubt ni Tanglish lo adagandi...'
                    : 'Ask any concept doubt, formula, or exam question...'
              }
              className="flex-1 glass rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500/50"
            />
            <Button type="submit" loading={loading} icon={<Send className="w-4 h-4" />}>
              Send
            </Button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
