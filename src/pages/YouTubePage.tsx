import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Youtube, ExternalLink, Play, X, Bookmark, Clock } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { fetchYouTubeClasses } from '../lib/apiClient';
import type { YouTubeVideo } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { DemoBanner } from '../components/ui/DemoBanner';
import { SkeletonLoader } from '../components/ui/SkeletonLoader';

export function YouTubePage() {
  const { youtubeSeedQuery, setYoutubeSeedQuery, addBookmark, pdfs } = useStudy();
  const [query, setQuery] = useState(youtubeSeedQuery || '');
  const [language, setLanguage] = useState('English');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<YouTubeVideo | null>(null);

  const runSearch = async (q: string) => {
    setLoading(true);
    try {
      const res = await fetchYouTubeClasses({ query: q, language, difficulty });
      setVideos(res.videos);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(youtubeSeedQuery || '');
    if (youtubeSeedQuery) setYoutubeSeedQuery('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <DemoBanner feature="YouTube Data API v3 Search (curated real embeddable educational lectures shown in Demo Mode)" />

      {/* Search & Filters */}
      <GlassCard>
        <h2 className="font-display text-xl font-bold mb-1 flex items-center gap-2">
          <Youtube className="w-6 h-6 text-brand-500" /> AI-Matched YouTube Class Recommendations
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Discover curated lectures matched to your uploaded PDF topics, doubts, language & difficulty level.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic (e.g., AVL Tree, Gradient Descent, Deadlocks)..."
              className="w-full glass rounded-xl pl-10 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="md:col-span-2 glass rounded-xl px-3 py-2.5 text-sm outline-none bg-transparent"
          >
            <option className="bg-slate-900">English</option>
            <option className="bg-slate-900">Telugu</option>
            <option className="bg-slate-900">Hindi</option>
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="md:col-span-2 glass rounded-xl px-3 py-2.5 text-sm outline-none bg-transparent"
          >
            <option className="bg-slate-900">Beginner</option>
            <option className="bg-slate-900">Intermediate</option>
            <option className="bg-slate-900">Advanced</option>
          </select>
          <Button type="submit" loading={loading} className="md:col-span-2">
            Search
          </Button>
        </form>

        {/* Quick Chips from Uploaded PDFs */}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-[11px] text-slate-400 font-semibold">From your PDFs:</span>
          {pdfs.slice(0, 3).map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setQuery(p.subject);
                runSearch(p.subject);
              }}
              className="px-2.5 py-1 rounded-full text-[11px] glass hover:border-blue-400/40 font-medium"
            >
              {p.subject}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Video Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <GlassCard key={i}>
              <SkeletonLoader rows={4} />
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <GlassCard key={v.id} hover className="p-0 overflow-hidden flex flex-col">
              <div className="relative group cursor-pointer" onClick={() => setActiveVideo(v)}>
                <img src={v.thumbnail} alt={v.title} className="w-full h-44 object-cover bg-slate-800" />
                <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-xl">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/85 text-white text-[10px] font-mono inline-flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" /> {v.duration}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    <Badge variant="rose">{v.difficulty}</Badge>
                    <Badge variant="slate">{v.language}</Badge>
                    {v.isDemo && <Badge variant="amber">Demo Catalog</Badge>}
                  </div>
                  <h3 className="font-semibold text-sm line-clamp-2 leading-snug">{v.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{v.channelName} • {v.unit}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-300/20">
                  <Button size="sm" onClick={() => setActiveVideo(v)} icon={<Play className="w-3.5 h-3.5" />}>
                    Watch Inside
                  </Button>
                  <div className="flex gap-1">
                    <button
                      onClick={() => addBookmark({ title: v.title, type: 'video', subject: v.subject, url: v.url, targetPage: 'youtube' })}
                      className="p-2 rounded-lg glass hover:text-blue-400"
                      title="Bookmark class"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg glass hover:text-blue-400"
                      title="Open on YouTube"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Embedded YouTube Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveVideo(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative z-10 w-full max-w-4xl glass-strong rounded-3xl overflow-hidden shadow-2xl border border-blue-400/30"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-300/20">
                <div className="min-w-0">
                  <h4 className="font-display font-bold text-sm truncate">{activeVideo.title}</h4>
                  <p className="text-[11px] text-slate-400">{activeVideo.channelName} • {activeVideo.duration}</p>
                </div>
                <button onClick={() => setActiveVideo(null)} className="p-2 rounded-lg hover:bg-slate-500/15" aria-label="Close video player">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`${activeVideo.embedUrl}?autoplay=1`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
