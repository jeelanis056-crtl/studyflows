import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Flame,
  Zap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Bug,
  Puzzle,
  Brain,
  Code2,
  Layers,
  Award,
  ArrowUp,
  ArrowDown,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudy } from '../context/StudyContext';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';

type GameMode = 'mcq' | 'match' | 'blank' | 'debug' | 'math' | 'memory' | 'order' | 'missions';

const MCQ_BANK = [
  { q: 'Which sorting algorithm guarantees O(n log n) in the worst case?', opts: ['Quick Sort', 'Bubble Sort', 'Merge Sort', 'Insertion Sort'], ans: 2, exp: 'Merge Sort always splits arrays in half and merges linearly → O(n log n) in best, avg, and worst cases.' },
  { q: 'What is the maximum balance factor difference allowed in an AVL tree?', opts: ['0', '1', '2', '3'], ans: 1, exp: 'AVL trees require |height(left) - height(right)| ≤ 1 for every node.' },
  { q: 'Which activation function solves vanishing gradients best in deep CNNs?', opts: ['Sigmoid', 'Step', 'ReLU', 'Identity'], ans: 2, exp: 'ReLU(x)=max(0,x) has derivative 1 for x > 0, allowing gradients to flow smoothly.' },
  { q: 'In DBMS, which normal form eliminates transitive dependency?', opts: ['1NF', '2NF', '3NF', 'UNF'], ans: 2, exp: '3NF removes transitive functional dependencies of non-prime attributes on candidate keys.' },
];

const MATCH_PAIRS = [
  { term: 'BFS', def: 'Queue-based level-order traversal' },
  { term: 'Backprop', def: 'Chain-rule gradient computation' },
  { term: 'BCNF', def: 'Every determinant is a superkey' },
  { term: 'Deadlock', def: 'Circular wait for locked resources' },
];

const BLANK_ITEMS = [
  { prompt: 'In an AVL tree, the Balance Factor equals height(left) minus height(_____).', answer: 'right', exp: 'BF = height(left subtree) − height(right subtree).' },
  { prompt: 'Binary Search works only when the input array is _____.', answer: 'sorted', exp: 'Binary search eliminates half the array by comparing with the middle element, which requires sorted order.' },
  { prompt: 'Gradient descent updates weights by subtracting learning rate times the _____.', answer: 'gradient', exp: 'w = w − η · ∇L(w), moving opposite to the gradient of loss.' },
];

const DEBUG_CHALLENGES = [
  {
    title: 'Fix Infinite Binary Search Loop',
    code: `while (low < high) {\n  int mid = (low + high) / 2;\n  if (arr[mid] == target) return mid;\n  if (arr[mid] < target) low = mid; // <-- bug!\n  else high = mid - 1;\n}`,
    options: ['Change `low = mid` to `low = mid + 1`', 'Change `high = mid - 1` to `high = mid`', 'Remove the return statement'],
    correct: 0,
    exp: 'When arr[mid] < target, mid is already checked. Leaving low = mid can trap the loop forever when high = low + 1.',
  },
  {
    title: 'Fix Stack Pop Underflow',
    code: `function pop(stack) {\n  const top = stack[stack.length - 1];\n  return top; // <-- forgot to remove!\n}`,
    options: ['Use `stack.shift()`', 'Use `return stack.pop()` after checking length > 0', 'Use `stack.push(top)`'],
    correct: 1,
    exp: 'A stack must remove the last element (LIFO) and guard against empty stack underflow.',
  },
];

const MATH_PUZZLES = [
  { q: 'A connected planar graph has 6 vertices and 9 edges. How many faces does it have? (V − E + F = 2)', ans: '5', exp: '6 − 9 + F = 2 ⇒ F = 5 faces.' },
  { q: 'How many comparisons at most does Binary Search need for 1,024 sorted items? (log₂ 1024)', ans: '10', exp: '2¹⁰ = 1,024, so at most 10 comparisons are needed.' },
  { q: 'If P(A) = 0.4 and P(B) = 0.5 independently, what is P(A ∩ B)?', ans: '0.2', exp: 'For independent events: P(A ∩ B) = 0.4 × 0.5 = 0.2.' },
];

const MEMORY_SYMBOLS = ['O(log n)', 'O(log n)', 'BFS=Queue', 'BFS=Queue', 'ReLU', 'ReLU', '3NF', '3NF'];
const CORRECT_ORDER = ['Analyze Problem', 'Design Algorithm', 'Analyze Complexity', 'Implement Code', 'Test Edge Cases'];

export function GamifiedPage() {
  const { user } = useAuth();
  const { recordQuizResult, quizResults } = useStudy();
  const [mode, setMode] = useState<GameMode>('mcq');

  // MCQ state
  const [mcqIdx, setMcqIdx] = useState(0);
  const [mcqPicked, setMcqPicked] = useState<number | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqDone, setMcqDone] = useState(false);

  // Match state
  const [selTerm, setSelTerm] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [matchError, setMatchError] = useState<string | null>(null);

  // Fill in blank state
  const [blankIdx, setBlankIdx] = useState(0);
  const [blankVal, setBlankVal] = useState('');
  const [blankResult, setBlankResult] = useState<'correct' | 'wrong' | null>(null);

  // Debug state
  const [dbgIdx, setDbgIdx] = useState(0);
  const [dbgPick, setDbgPick] = useState<number | null>(null);

  // Math state
  const [mathIdx, setMathIdx] = useState(0);
  const [mathVal, setMathVal] = useState('');
  const [mathResult, setMathResult] = useState<'correct' | 'wrong' | null>(null);

  // Memory cards state
  const [cards] = useState(() =>
    MEMORY_SYMBOLS.map((sym, i) => ({ id: i, sym })).sort(() => Math.random() - 0.5)
  );
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [solvedIds, setSolvedIds] = useState<number[]>([]);

  // Ordering puzzle state
  const [steps, setSteps] = useState<string[]>(['Implement Code', 'Analyze Problem', 'Test Edge Cases', 'Design Algorithm', 'Analyze Complexity']);
  const [orderChecked, setOrderChecked] = useState(false);

  const handleMcqPick = (idx: number) => {
    if (mcqPicked !== null) return;
    setMcqPicked(idx);
    if (idx === MCQ_BANK[mcqIdx].ans) setMcqScore((s) => s + 1);
  };

  const nextMcq = () => {
    if (mcqIdx + 1 < MCQ_BANK.length) {
      setMcqIdx((i) => i + 1);
      setMcqPicked(null);
    } else {
      setMcqDone(true);
      recordQuizResult({ gameType: 'MCQ Quiz Battle', subject: 'Computer Science', score: mcqScore, total: MCQ_BANK.length, xpEarned: mcqScore * 35 + 25 });
    }
  };

  const resetMcq = () => {
    setMcqIdx(0);
    setMcqPicked(null);
    setMcqScore(0);
    setMcqDone(false);
  };

  const handleMatchDef = (def: string) => {
    if (!selTerm) return;
    const pair = MATCH_PAIRS.find((p) => p.term === selTerm);
    if (pair && pair.def === def) {
      const next = [...matched, selTerm];
      setMatched(next);
      setMatchError(null);
      setSelTerm(null);
      if (next.length === MATCH_PAIRS.length) {
        recordQuizResult({ gameType: 'Match Definitions', subject: 'CS Core', score: 4, total: 4, xpEarned: 100 });
      }
    } else {
      setMatchError(`Not quite! "${selTerm}" does not match "${def}". Try again.`);
    }
  };

  const handleFlipCard = (id: number) => {
    if (openIds.includes(id) || solvedIds.includes(id) || openIds.length === 2) return;
    const next = [...openIds, id];
    setOpenIds(next);
    if (next.length === 2) {
      const [a, b] = next;
      const ca = cards.find((c) => c.id === a);
      const cb = cards.find((c) => c.id === b);
      if (ca && cb && ca.sym === cb.sym) {
        const nextSolved = [...solvedIds, a, b];
        setSolvedIds(nextSolved);
        setOpenIds([]);
        if (nextSolved.length === cards.length) {
          recordQuizResult({ gameType: 'Memory Card Match', subject: 'CS Terms', score: 4, total: 4, xpEarned: 110 });
        }
      } else {
        setTimeout(() => setOpenIds([]), 750);
      }
    }
  };

  const moveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSteps(copy);
    setOrderChecked(false);
  };

  const orderCorrectCount = steps.filter((s, i) => s === CORRECT_ORDER[i]).length;

  return (
    <div className="space-y-6">
      {/* Gamification Stats Hero */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Trophy className="w-6 h-6 text-blue-400" /> Gamified Learning Arena
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Unlimited practice with instant explanations, XP rewards, achievement badges & chapter challenges!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="glass rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Level</div>
            <div className="font-display text-xl font-extrabold text-brand-400">{user?.level ?? 1}</div>
          </div>
          <div className="glass rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1"><Zap className="w-3 h-3 text-brand-400" /> XP</div>
            <div className="font-display text-xl font-extrabold text-brand-400">{(user?.xp ?? 0).toLocaleString()}</div>
          </div>
          <div className="glass rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1"><Flame className="w-3 h-3 text-blue-400" /> Streak</div>
            <div className="font-display text-xl font-extrabold text-blue-400">{user?.streak ?? 0}d</div>
          </div>
        </div>
      </GlassCard>

      {/* Game Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'mcq', label: 'MCQ Quiz Battle', icon: Zap },
            { id: 'match', label: 'Match Definitions', icon: Layers },
            { id: 'blank', label: 'Fill in Blanks', icon: Target },
            { id: 'debug', label: 'Debug Challenge', icon: Bug },
            { id: 'math', label: 'Math Puzzles', icon: Brain },
            { id: 'memory', label: 'Memory Cards', icon: Puzzle },
            { id: 'order', label: 'Order Sequence', icon: Code2 },
            { id: 'missions', label: 'Missions & Badges', icon: Award },
          ] as const
        ).map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              onClick={() => setMode(g.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                mode === g.id
                  ? 'bg-gradient-to-r from-brand-500 to-brand-500 text-white shadow-lg shadow-brand-500/25'
                  : 'glass hover:border-brand-400/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {g.label}
            </button>
          );
        })}
      </div>

      {/* Active Game Area */}
      <GlassCard className="min-h-[340px]">
        {mode === 'mcq' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="indigo">Question {mcqIdx + 1} / {MCQ_BANK.length}</Badge>
              <Badge variant="emerald">Score: {mcqScore}</Badge>
            </div>
            <ProgressBar value={mcqDone ? 100 : (mcqIdx / MCQ_BANK.length) * 100} height="h-2" />
            {mcqDone ? (
              <div className="py-8 text-center space-y-4">
                <Trophy className="w-12 h-12 text-blue-400 mx-auto" />
                <h3 className="font-display text-2xl font-bold">Battle Complete! {mcqScore}/{MCQ_BANK.length}</h3>
                <p className="text-sm text-blue-400 font-semibold">+{mcqScore * 35 + 25} XP Earned!</p>
                <Button onClick={resetMcq} icon={<RotateCcw className="w-4 h-4" />}>Play Again</Button>
              </div>
            ) : (
              <>
                <h3 className="font-display text-lg font-bold pt-2">{MCQ_BANK[mcqIdx].q}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MCQ_BANK[mcqIdx].opts.map((opt, oi) => {
                    const isCorrect = oi === MCQ_BANK[mcqIdx].ans;
                    const isPicked = oi === mcqPicked;
                    let style = 'glass hover:border-brand-400/50';
                    if (mcqPicked !== null) {
                      if (isCorrect) style = 'bg-brand-500/20 border-blue-400 text-blue-300';
                      else if (isPicked) style = 'bg-brand-500/20 border-blue-400 text-blue-300';
                    }
                    return (
                      <button key={oi} onClick={() => handleMcqPick(oi)} className={`p-4 rounded-xl text-left text-sm font-medium border flex items-center justify-between ${style}`}>
                        <span>{opt}</span>
                        {mcqPicked !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                        {mcqPicked !== null && isPicked && !isCorrect && <XCircle className="w-5 h-5 text-blue-400" />}
                      </button>
                    );
                  })}
                </div>
                {mcqPicked !== null && (
                  <div className="p-3.5 rounded-xl bg-brand-500/10 border border-brand-400/25 text-xs leading-relaxed flex flex-wrap items-center justify-between gap-3">
                    <span><strong>Explanation:</strong> {MCQ_BANK[mcqIdx].exp}</span>
                    <Button size="sm" onClick={nextMcq}>{mcqIdx + 1 < MCQ_BANK.length ? 'Next Question' : 'Finish & Claim XP'}</Button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {mode === 'match' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Match the Term to Its Correct Definition</h3>
              <Badge variant="emerald">{matched.length}/{MATCH_PAIRS.length} Matched</Badge>
            </div>
            {matchError && <p className="text-xs text-blue-400 bg-brand-500/10 px-3 py-2 rounded-lg">{matchError}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                {MATCH_PAIRS.map((p) => {
                  const done = matched.includes(p.term);
                  return (
                    <button
                      key={p.term}
                      disabled={done}
                      onClick={() => setSelTerm(p.term)}
                      className={`w-full p-3.5 rounded-xl text-left font-bold text-sm border transition-all ${
                        done ? 'bg-brand-500/15 border-blue-400/40 text-blue-300 opacity-70' : selTerm === p.term ? 'bg-brand-500 text-white border-brand-400' : 'glass hover:border-brand-400/40'
                      }`}
                    >
                      {p.term} {done && '✓'}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2.5">
                {[...MATCH_PAIRS].reverse().map((p) => {
                  const done = matched.includes(p.term);
                  return (
                    <button
                      key={p.def}
                      disabled={done}
                      onClick={() => handleMatchDef(p.def)}
                      className={`w-full p-3.5 rounded-xl text-left text-xs font-medium border transition-all ${
                        done ? 'bg-brand-500/15 border-blue-400/40 text-blue-300 opacity-70' : 'glass hover:border-brand-400/50'
                      }`}
                    >
                      {p.def}
                    </button>
                  );
                })}
              </div>
            </div>
            {matched.length === MATCH_PAIRS.length && (
              <div className="flex items-center justify-between bg-brand-500/15 border border-blue-400/35 rounded-xl p-3">
                <span className="text-sm font-bold text-blue-400">All pairs matched! +100 XP</span>
                <Button size="sm" variant="secondary" onClick={() => { setMatched([]); setSelTerm(null); }}>Reset</Button>
              </div>
            )}
          </div>
        )}

        {mode === 'blank' && (
          <div className="space-y-4">
            <Badge variant="cyan">Fill in the Blank ({blankIdx + 1}/{BLANK_ITEMS.length})</Badge>
            <h3 className="font-display text-lg font-bold">{BLANK_ITEMS[blankIdx].prompt}</h3>
            <div className="flex gap-2 max-w-md">
              <input
                value={blankVal}
                onChange={(e) => setBlankVal(e.target.value)}
                placeholder="Type missing word..."
                className="flex-1 glass rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500/50"
              />
              <Button
                onClick={() => {
                  const ok = blankVal.trim().toLowerCase() === BLANK_ITEMS[blankIdx].answer;
                  setBlankResult(ok ? 'correct' : 'wrong');
                  if (ok) recordQuizResult({ gameType: 'Fill in the Blank', subject: 'Core CS', score: 1, total: 1, xpEarned: 30 });
                }}
              >
                Check
              </Button>
            </div>
            {blankResult && (
              <div className={`p-3.5 rounded-xl text-xs border ${blankResult === 'correct' ? 'bg-brand-500/15 border-blue-400/40 text-blue-300' : 'bg-brand-500/15 border-blue-400/40 text-blue-300'}`}>
                <strong>{blankResult === 'correct' ? 'Correct! +30 XP' : `Answer: "${BLANK_ITEMS[blankIdx].answer}"`}</strong> — {BLANK_ITEMS[blankIdx].exp}
              </div>
            )}
            <Button size="sm" variant="secondary" onClick={() => { setBlankIdx((i) => (i + 1) % BLANK_ITEMS.length); setBlankVal(''); setBlankResult(null); }}>
              Next Prompt
            </Button>
          </div>
        )}

        {mode === 'debug' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg flex items-center gap-2"><Bug className="w-5 h-5 text-blue-400" /> {DEBUG_CHALLENGES[dbgIdx].title}</h3>
              <Button size="sm" variant="secondary" onClick={() => { setDbgIdx((i) => (i + 1) % DEBUG_CHALLENGES.length); setDbgPick(null); }}>Switch Bug</Button>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950/85 text-brand-200 font-mono text-xs overflow-x-auto border border-brand-400/25">
              {DEBUG_CHALLENGES[dbgIdx].code}
            </pre>
            <div className="space-y-2">
              {DEBUG_CHALLENGES[dbgIdx].options.map((o, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setDbgPick(i);
                    if (i === DEBUG_CHALLENGES[dbgIdx].correct) {
                      recordQuizResult({ gameType: 'Debug Challenge', subject: 'Programming', score: 1, total: 1, xpEarned: 50 });
                    }
                  }}
                  className={`w-full text-left p-3 rounded-xl text-xs font-medium border ${
                    dbgPick !== null
                      ? i === DEBUG_CHALLENGES[dbgIdx].correct
                        ? 'bg-brand-500/20 border-blue-400 text-blue-300'
                        : i === dbgPick
                          ? 'bg-brand-500/20 border-blue-400 text-blue-300'
                          : 'glass opacity-60'
                      : 'glass hover:border-brand-400/40'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
            {dbgPick !== null && <p className="text-xs bg-brand-500/10 rounded-xl p-3"><strong>Explanation:</strong> {DEBUG_CHALLENGES[dbgIdx].exp}</p>}
          </div>
        )}

        {mode === 'math' && (
          <div className="space-y-4">
            <Badge variant="violet">Math Puzzle ({mathIdx + 1}/{MATH_PUZZLES.length})</Badge>
            <h3 className="font-display text-lg font-bold">{MATH_PUZZLES[mathIdx].q}</h3>
            <div className="flex gap-2 max-w-xs">
              <input
                value={mathVal}
                onChange={(e) => setMathVal(e.target.value)}
                placeholder="Numeric answer"
                className="flex-1 glass rounded-xl px-4 py-2 text-sm outline-none"
              />
              <Button
                onClick={() => {
                  const ok = mathVal.trim() === MATH_PUZZLES[mathIdx].ans;
                  setMathResult(ok ? 'correct' : 'wrong');
                  if (ok) recordQuizResult({ gameType: 'Math Puzzle', subject: 'Discrete Math', score: 1, total: 1, xpEarned: 45 });
                }}
              >
                Verify
              </Button>
            </div>
            {mathResult && (
              <div className={`p-3 rounded-xl text-xs border ${mathResult === 'correct' ? 'bg-brand-500/15 border-blue-400/40 text-blue-300' : 'bg-brand-500/15 border-blue-400/40 text-blue-300'}`}>
                <strong>{mathResult === 'correct' ? 'Solved! +45 XP' : `Answer: ${MATH_PUZZLES[mathIdx].ans}`}</strong> — {MATH_PUZZLES[mathIdx].exp}
              </div>
            )}
            <Button size="sm" variant="secondary" onClick={() => { setMathIdx((i) => (i + 1) % MATH_PUZZLES.length); setMathVal(''); setMathResult(null); }}>Next Puzzle</Button>
          </div>
        )}

        {mode === 'memory' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Concept Memory Card Match</h3>
              <Badge variant="emerald">{solvedIds.length / 2}/{MEMORY_SYMBOLS.length / 2} Pairs</Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cards.map((card) => {
                const revealed = openIds.includes(card.id) || solvedIds.includes(card.id);
                return (
                  <motion.button
                    key={card.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleFlipCard(card.id)}
                    className={`h-24 rounded-2xl font-display font-bold text-sm border transition-all ${
                      solvedIds.includes(card.id)
                        ? 'bg-brand-500/20 border-blue-400 text-blue-300'
                        : revealed
                          ? 'bg-brand-500 text-white border-brand-400'
                          : 'glass hover:border-brand-400/50 text-slate-400'
                    }`}
                  >
                    {revealed ? card.sym : '?'}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'order' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Arrange the Algorithm Design Lifecycle</h3>
              {orderChecked && <Badge variant={orderCorrectCount === CORRECT_ORDER.length ? 'emerald' : 'amber'}>{orderCorrectCount}/{CORRECT_ORDER.length} Correct</Badge>}
            </div>
            <p className="text-xs text-slate-400">Use the arrow controls to order the steps from first to last.</p>
            <div className="space-y-2 max-w-lg">
              {steps.map((step, i) => (
                <div key={step} className="glass rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <span className="text-sm font-medium">{step}</span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => moveStep(i, -1)} className="p-1.5 rounded-lg hover:bg-brand-500/15" aria-label="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button onClick={() => moveStep(i, 1)} className="p-1.5 rounded-lg hover:bg-brand-500/15" aria-label="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
            <Button
              onClick={() => {
                setOrderChecked(true);
                if (steps.every((s, i) => s === CORRECT_ORDER[i])) {
                  recordQuizResult({ gameType: 'Ordering Challenge', subject: 'Algorithms', score: 5, total: 5, xpEarned: 90 });
                }
              }}
            >
              Check Sequence
            </Button>
          </div>
        )}

        {mode === 'missions' && (
          <div className="space-y-5">
            <h3 className="font-display font-bold text-lg">Achievement Badges & Recent Game History</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {user?.badges.map((b) => (
                <div key={b.id} className={`glass rounded-2xl p-4 border ${b.unlockedAt ? 'border-blue-400/35' : 'opacity-55'}`}>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${b.color} text-white flex items-center justify-center mb-2 shadow-lg`}>
                    <Award className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold">{b.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{b.description}</p>
                  <div className="mt-2">
                    <Badge variant={b.unlockedAt ? 'emerald' : 'slate'}>{b.unlockedAt ? 'Unlocked' : 'Locked'}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <h4 className="font-semibold text-sm mb-2">Recent Completed Challenges</h4>
              <div className="space-y-2">
                {quizResults.slice(0, 5).map((qr) => (
                  <div key={qr.id} className="glass rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                    <span><strong>{qr.gameType}</strong> • {qr.subject}</span>
                    <span className="text-blue-400 font-semibold">{qr.score}/{qr.total} • +{qr.xpEarned} XP</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
