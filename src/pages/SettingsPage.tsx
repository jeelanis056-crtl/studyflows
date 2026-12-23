import { useState } from 'react';
import {
  ShieldCheck,
  Palette,
  Accessibility,
  User,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const SETUP_SNIPPET = `npx -y firebase-tools@latest functions:secrets:set ANTHROPIC_API_KEY
npx -y firebase-tools@latest functions:secrets:set GEMINI_API_KEY
npx -y firebase-tools@latest functions:secrets:set YOUTUBE_API_KEY
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes,storage,functions`;

export function SettingsPage() {
  const { theme, toggleTheme, reducedMotion, toggleReducedMotion } = useTheme();
  const { user, updateUserProfile, setAuthModalOpen } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [branch, setBranch] = useState(user?.branch || '');
  const [goal, setGoal] = useState(user?.dailyGoalMinutes || 180);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSave = async () => {
    await updateUserProfile({ displayName: name.trim() || 'Student', branch, dailyGoalMinutes: Number(goal) || 120 });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const copyCmd = () => {
    navigator.clipboard.writeText(SETUP_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Profile Settings */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <User className="w-5 h-5 text-brand-400" /> Student Profile
          </h2>
          {user?.isDemo && (
            <Button size="sm" onClick={() => setAuthModalOpen(true)}>Connect Firebase Account</Button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold block mb-1">Display Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Branch / Semester</label>
            <input value={branch} onChange={(e) => setBranch(e.target.value)} className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Daily Study Goal (Minutes)</label>
            <input type="number" min={30} max={720} value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Account Email</label>
            <input value={user?.email || ''} disabled className="w-full glass rounded-xl px-3.5 py-2.5 text-sm opacity-65" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleSave}>Save Changes</Button>
          {saved && <span className="text-xs text-blue-400 font-semibold flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Saved!</span>}
        </div>
      </GlassCard>

      {/* Appearance & Accessibility */}
      <GlassCard className="space-y-4">
        <h3 className="font-display text-lg font-bold flex items-center gap-2">
          <Palette className="w-5 h-5 text-brand-400" /> Appearance & Accessibility
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Color Theme</p>
              <p className="text-xs text-slate-400">Current: {theme === 'dark' ? 'Dark Aurora' : 'Light Glass'}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={toggleTheme}>
              Switch to {theme === 'dark' ? 'Light' : 'Dark'}
            </Button>
          </div>
          <div className="glass rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold flex items-center gap-1.5"><Accessibility className="w-4 h-4 text-brand-400" /> Reduced Motion</p>
              <p className="text-xs text-slate-400">Minimize animations & floating effects</p>
            </div>
            <Button size="sm" variant={reducedMotion ? 'primary' : 'secondary'} onClick={toggleReducedMotion}>
              {reducedMotion ? 'ON' : 'OFF'}
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Integration Status & Setup Instructions */}
      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-blue-400" /> API & Firebase Integration Status
          </h3>
          <Badge variant={isFirebaseConfigured ? 'emerald' : 'amber'}>
            {isFirebaseConfigured ? 'Firebase Connected' : 'Demo Mode Active'}
          </Badge>
        </div>

        <div className="space-y-2 text-xs">
          {[
            { name: 'Firebase Auth, Firestore & Storage', ok: isFirebaseConfigured, detail: 'Google Sign-in, Phone OTP, Email Auth, isolated /users/{uid} rules' },
            { name: 'Anthropic Claude API (ANTHROPIC_API_KEY)', ok: false, detail: 'Stored strictly on Firebase Functions secrets — never in frontend code' },
            { name: 'Gemini API (`gemini-4-hydrogen`)', ok: isFirebaseConfigured, detail: 'Stored securely via Firebase Functions secret GEMINI_API_KEY' },
            { name: 'YouTube Data API v3', ok: isFirebaseConfigured, detail: 'Stored securely via Firebase Functions secret YOUTUBE_API_KEY' },
            { name: 'PDF.js Client Text Extraction', ok: true, detail: 'Live locally in browser — zero API key required!' },
          ].map((item) => (
            <div key={item.name} className="glass rounded-xl p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {item.ok ? <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-blue-400 shrink-0" />}
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-slate-400">{item.detail}</p>
                </div>
              </div>
              <Badge variant={item.ok ? 'emerald' : 'amber'}>{item.ok ? 'Live' : 'Demo Fallback'}</Badge>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-blue-400" /> Deploy Secrets & Security Rules (see SETUP_GUIDE.md)</span>
            <button onClick={copyCmd} className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-400 hover:underline">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950/85 text-brand-200 font-mono text-xs overflow-x-auto border border-brand-400/20">
            {SETUP_SNIPPET}
          </pre>
        </div>
      </GlassCard>
    </div>
  );
}
