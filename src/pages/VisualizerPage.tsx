import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, StepForward, Sparkles, Plus, Minus } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

type VizTab = 'sorting' | 'ds' | 'ml' | 'math' | 'recursion';

interface SortFrame {
  arr: number[];
  active: number[];
  note: string;
}

function generateBubbleSortFrames(initial: number[]): SortFrame[] {
  const arr = [...initial];
  const frames: SortFrame[] = [{ arr: [...arr], active: [], note: 'Initial unsorted array' }];
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      frames.push({ arr: [...arr], active: [j, j + 1], note: `Comparing ${arr[j]} and ${arr[j + 1]}` });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        frames.push({ arr: [...arr], active: [j, j + 1], note: `Swapped → ${arr[j]} before ${arr[j + 1]}` });
      }
    }
  }
  frames.push({ arr: [...arr], active: [], note: 'Array is completely sorted! O(n²) worst-case.' });
  return frames;
}

function generateSelectionSortFrames(initial: number[]): SortFrame[] {
  const arr = [...initial];
  const frames: SortFrame[] = [{ arr: [...arr], active: [], note: 'Selection Sort initialized' }];
  for (let i = 0; i < arr.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      frames.push({ arr: [...arr], active: [minIdx, j], note: `Checking if ${arr[j]} < current min ${arr[minIdx]}` });
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      frames.push({ arr: [...arr], active: [i, minIdx], note: `Placed minimum ${arr[i]} at index ${i}` });
    }
  }
  frames.push({ arr: [...arr], active: [], note: 'Selection Sort complete!' });
  return frames;
}

export function VisualizerPage() {
  const [tab, setTab] = useState<VizTab>('sorting');
  const [algo, setAlgo] = useState<'bubble' | 'selection'>('bubble');
  const [speedMs, setSpeedMs] = useState(420);
  const [frames, setFrames] = useState<SortFrame[]>(() => generateBubbleSortFrames([58, 22, 74, 14, 46, 31, 65]));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Stack / Queue state
  const [stack, setStack] = useState<number[]>([12, 24, 36]);
  const [dsVal, setDsVal] = useState(48);

  // ML Gradient Descent state
  const [gdX, setGdX] = useState(-3.2);
  const [learningRate, setLearningRate] = useState(0.18);
  const [gdPlaying, setGdPlaying] = useState(false);

  // Math Unit Circle angle
  const [angle, setAngle] = useState(45);
  const [mathPlaying, setMathPlaying] = useState(false);

  // Recursion factorial trace
  const [recN, setRecN] = useState(4);
  const [recStep, setRecStep] = useState(4);

  useEffect(() => {
    if (!playing || tab !== 'sorting') return;
    if (step >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((s) => s + 1), speedMs);
    return () => clearTimeout(timer);
  }, [playing, step, frames.length, speedMs, tab]);

  useEffect(() => {
    if (!gdPlaying || tab !== 'ml') return;
    const timer = setInterval(() => {
      setGdX((x) => {
        const grad = 2 * x; // derivative of L(x) = x^2
        const next = x - learningRate * grad;
        if (Math.abs(next) < 0.03) {
          setGdPlaying(false);
          return 0;
        }
        return Number(next.toFixed(3));
      });
    }, Math.max(160, speedMs));
    return () => clearInterval(timer);
  }, [gdPlaying, learningRate, speedMs, tab]);

  useEffect(() => {
    if (!mathPlaying || tab !== 'math') return;
    const timer = setInterval(() => setAngle((a) => (a + 5) % 360), 70);
    return () => clearInterval(timer);
  }, [mathPlaying, tab]);

  const rebuildSort = (nextAlgo: 'bubble' | 'selection') => {
    setPlaying(false);
    setAlgo(nextAlgo);
    const seed = Array.from({ length: 7 }, () => Math.floor(Math.random() * 75) + 15);
    setFrames(nextAlgo === 'bubble' ? generateBubbleSortFrames(seed) : generateSelectionSortFrames(seed));
    setStep(0);
  };

  const currentFrame = frames[step] || frames[0];
  const rad = (angle * Math.PI) / 180;
  const cx = 120 + Math.cos(rad) * 80;
  const cy = 120 - Math.sin(rad) * 80;

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-brand-400" /> Interactive Concept Visualizer Lab
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Play, pause, step through and control animation speed for CS, Algorithms, AI/ML, Math & Programming!
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 glass p-1 rounded-xl">
            {(
              [
                { id: 'sorting', label: 'Sorting Algorithms' },
                { id: 'ds', label: 'Data Structures' },
                { id: 'ml', label: 'AI / Gradient Descent' },
                { id: 'math', label: 'Math Unit Circle' },
                { id: 'recursion', label: 'Call Stack' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setPlaying(false);
                  setGdPlaying(false);
                  setMathPlaying(false);
                  setTab(t.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  tab === t.id ? 'bg-brand-500 text-white' : 'text-slate-400 hover:bg-brand-500/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {tab === 'sorting' && (
        <GlassCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <Button size="sm" variant={algo === 'bubble' ? 'primary' : 'secondary'} onClick={() => rebuildSort('bubble')}>Bubble Sort</Button>
              <Button size="sm" variant={algo === 'selection' ? 'primary' : 'secondary'} onClick={() => rebuildSort('selection')}>Selection Sort</Button>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Speed:</span>
              <input
                type="range"
                min={120}
                max={900}
                step={60}
                value={1020 - speedMs}
                onChange={(e) => setSpeedMs(1020 - Number(e.target.value))}
                className="accent-brand-500"
              />
            </div>
          </div>

          <div className="h-64 glass rounded-2xl p-6 flex items-end justify-center gap-4">
            {currentFrame.arr.map((val, idx) => {
              const active = currentFrame.active.includes(idx);
              return (
                <motion.div
                  key={idx}
                  layout
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  className="flex flex-col items-center gap-1.5 w-12"
                >
                  <span className="text-xs font-mono font-bold">{val}</span>
                  <div
                    style={{ height: `${val * 2.1}px` }}
                    className={`w-full rounded-t-xl transition-colors ${
                      active
                        ? 'bg-gradient-to-t from-brand-500 to-blue-400 shadow-lg shadow-brand-500/40'
                        : 'bg-gradient-to-t from-brand-600 to-brand-400'
                    }`}
                  />
                  <span className="text-[10px] text-slate-400">[{idx}]</span>
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="cyan">{currentFrame.note} (Step {step + 1}/{frames.length})</Badge>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setPlaying((p) => !p)} icon={playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}>
                {playing ? 'Pause' : 'Play'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setStep((s) => Math.min(frames.length - 1, s + 1))} icon={<StepForward className="w-3.5 h-3.5" />}>
                Step
              </Button>
              <Button size="sm" variant="secondary" onClick={() => rebuildSort(algo)} icon={<RotateCcw className="w-3.5 h-3.5" />}>
                Reset
              </Button>
            </div>
          </div>
        </GlassCard>
      )}

      {tab === 'ds' && (
        <GlassCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg">Stack (LIFO) & Queue Interactive Playground</h3>
              <p className="text-xs text-slate-400">Push or pop elements to see Last-In First-Out behavior live.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={dsVal}
                onChange={(e) => setDsVal(Number(e.target.value))}
                className="w-20 glass rounded-lg px-2.5 py-1.5 text-sm outline-none"
              />
              <Button size="sm" onClick={() => setStack((s) => [...s, dsVal])} icon={<Plus className="w-3.5 h-3.5" />}>Push</Button>
              <Button size="sm" variant="secondary" onClick={() => setStack((s) => s.slice(0, -1))} icon={<Minus className="w-3.5 h-3.5" />}>Pop</Button>
              <Button size="sm" variant="danger" onClick={() => setStack([])}>Clear</Button>
            </div>
          </div>
          <div className="min-h-[220px] glass rounded-2xl p-6 flex flex-col-reverse items-center justify-start gap-2">
            {stack.length === 0 ? (
              <p className="text-xs text-slate-400 my-auto">Stack is empty — push a value!</p>
            ) : (
              stack.map((v, i) => (
                <motion.div
                  key={`${v}-${i}`}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`w-48 py-2.5 rounded-xl text-center font-mono font-bold text-sm text-white shadow-lg ${
                    i === stack.length - 1 ? 'bg-gradient-to-r from-brand-500 to-brand-500 ring-2 ring-brand-200' : 'bg-brand-600/80'
                  }`}
                >
                  {v} {i === stack.length - 1 && '← TOP'}
                </motion.div>
              ))
            )}
          </div>
        </GlassCard>
      )}

      {tab === 'ml' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg">Gradient Descent Loss Curve: L(w) = w²</h3>
              <p className="text-xs text-slate-400">Watch weight w roll downhill using w ← w − η · (2w)</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span>η = {learningRate}</span>
              <input type="range" min={0.05} max={0.95} step={0.05} value={learningRate} onChange={(e) => setLearningRate(Number(e.target.value))} className="accent-brand-600" />
            </div>
          </div>
          <div className="glass rounded-2xl p-4 flex justify-center">
            <svg viewBox="0 0 400 210" className="w-full max-w-xl h-56">
              <line x1="20" y1="180" x2="380" y2="180" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
              <line x1="200" y1="15" x2="200" y2="185" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
              <path
                d={Array.from({ length: 81 }, (_, i) => {
                  const x = -4 + i * 0.1;
                  const sx = 200 + x * 42;
                  const sy = 180 - x * x * 9.5;
                  return `${i === 0 ? 'M' : 'L'} ${sx} ${sy}`;
                }).join(' ')}
                fill="none"
                stroke="#2563EB"
                strokeWidth="3"
              />
              <circle cx={200 + gdX * 42} cy={180 - gdX * gdX * 9.5} r="9" fill="#2563EB" className="drop-shadow-[0_0_10px_#2563EB]" />
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="violet">w = {gdX.toFixed(3)} • Loss = {(gdX * gdX).toFixed(3)} • Gradient = {(2 * gdX).toFixed(3)}</Badge>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setGdPlaying((p) => !p)}>{gdPlaying ? 'Pause' : 'Run Descent'}</Button>
              <Button size="sm" variant="secondary" onClick={() => { setGdPlaying(false); setGdX(-3.2); }}>Reset</Button>
            </div>
          </div>
        </GlassCard>
      )}

      {tab === 'math' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-bold text-lg">Interactive Trigonometry Unit Circle</h3>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setMathPlaying((p) => !p)}>{mathPlaying ? 'Pause' : 'Rotate'}</Button>
              <Button size="sm" variant="secondary" onClick={() => { setMathPlaying(false); setAngle(45); }}>Reset</Button>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <svg viewBox="0 0 240 240" className="w-60 h-60 glass rounded-2xl p-2">
              <line x1="15" y1="120" x2="225" y2="120" stroke="rgba(148,163,184,0.4)" />
              <line x1="120" y1="15" x2="120" y2="225" stroke="rgba(148,163,184,0.4)" />
              <circle cx="120" cy="120" r="80" fill="none" stroke="#123B85" strokeWidth="2.5" />
              <line x1="120" y1="120" x2={cx} y2={cy} stroke="#2563EB" strokeWidth="3" />
              <line x1={cx} y1={cy} x2={cx} y2="120" stroke="#2563EB" strokeWidth="2" strokeDasharray="4 3" />
              <line x1="120" y1="120" x2={cx} y2="120" stroke="#123B85" strokeWidth="2.5" />
              <circle cx={cx} cy={cy} r="6" fill="#2563EB" />
            </svg>
            <div className="space-y-3 text-sm">
              <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-52 accent-brand-400" />
              <div className="glass rounded-xl p-4 font-mono text-xs space-y-1.5">
                <p>θ (angle): <strong className="text-brand-400">{angle}°</strong></p>
                <p>sin(θ): <strong className="text-blue-400">{Math.sin(rad).toFixed(3)}</strong></p>
                <p>cos(θ): <strong className="text-blue-400">{Math.cos(rad).toFixed(3)}</strong></p>
                <p>sin²θ + cos²θ: <strong className="text-brand-400">1.000</strong></p>
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {tab === 'recursion' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-bold text-lg">Recursion Call Stack: factorial({recN})</h3>
            <div className="flex items-center gap-2">
              <select value={recN} onChange={(e) => { const n = Number(e.target.value); setRecN(n); setRecStep(n); }} className="glass rounded-lg px-2.5 py-1.5 text-xs bg-transparent">
                {[3, 4, 5, 6].map((n) => <option key={n} value={n} className="bg-slate-900">n = {n}</option>)}
              </select>
              <Button size="sm" variant="secondary" onClick={() => setRecStep((s) => (s % (recN + 1)) + 1)}>Next Frame</Button>
            </div>
          </div>
          <div className="flex flex-col-reverse items-center gap-2 py-4">
            {Array.from({ length: Math.min(recStep, recN) }, (_, i) => {
              const k = recN - i;
              return (
                <motion.div
                  key={k}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-72 glass rounded-xl px-4 py-3 text-xs font-mono flex items-center justify-between border border-brand-400/35"
                >
                  <span className="text-brand-400 font-bold">factorial({k})</span>
                  <span>{k === 1 ? 'base → returns 1' : `waits for ${k} × factorial(${k - 1})`}</span>
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
