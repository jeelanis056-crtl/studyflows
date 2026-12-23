import { Info, Settings2 } from 'lucide-react';
import { isFirebaseConfigured } from '../../lib/firebase';
import { useStudy } from '../../context/StudyContext';

export function DemoBanner({ feature = 'AI & Cloud Services' }: { feature?: string }) {
  const { setActivePage } = useStudy();
  if (isFirebaseConfigured) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2563EB]/25 dark:border-[#2563EB]/40 bg-[#EFF6FF] dark:bg-[#123B85]/45 px-4 py-2.5 text-xs text-[#071A3D] dark:text-blue-100">
      <div className="flex items-center gap-2">
        <Info className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-blue-300" />
        <span>
          <strong>Demo Mode:</strong> {feature} work with built-in sample data right now. You can connect live Firebase & Gemini API keys anytime.
        </span>
      </div>
      <button
        onClick={() => setActivePage('settings')}
        className="inline-flex items-center gap-1 font-semibold underline decoration-[#2563EB]/70 underline-offset-2 hover:text-[#2563EB] dark:hover:text-white"
      >
        <Settings2 className="w-3.5 h-3.5" /> Setup Guide
      </button>
    </div>
  );
}
