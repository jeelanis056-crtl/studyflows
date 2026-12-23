import { httpsCallable } from 'firebase/functions';
import { functions, isFirebaseConfigured } from './firebase';
import type { AnswerMode, TutorLanguage, YouTubeVideo, TimetableSlot, ExamQuestionItem } from '../types';
import { DEMO_YOUTUBE_VIDEOS } from './demoData';

export interface TutorResponse {
  reply: string;
  diagram?: string;
  isDemo: boolean;
  model: string;
}

/**
 * Calls Firebase Cloud Function `aiTutorChat` when configured; otherwise uses a rich,
 * clearly-labelled local Demo AI Tutor Engine supporting English, Telugu, and Tanglish
 * plus 2-mark, 5-mark, and 10-mark exam formatting.
 */
export async function askAiTutor(params: {
  message: string;
  language: TutorLanguage;
  answerMode: AnswerMode;
  subject: string;
}): Promise<TutorResponse> {
  if (isFirebaseConfigured && functions) {
    try {
      const fn = httpsCallable<typeof params, { reply: string; model: string }>(functions, 'aiTutorChat');
      const result = await fn(params);
      return { reply: result.data.reply, isDemo: false, model: result.data.model };
    } catch (error) {
      console.warn('Cloud Function unavailable, falling back to Demo AI Engine:', error);
    }
  }

  // Simulated latency for smooth skeleton/typing UX
  await new Promise((r) => setTimeout(r, 950));
  return buildDemoTutorReply(params.message, params.language, params.answerMode, params.subject);
}

function buildDemoTutorReply(
  question: string,
  language: TutorLanguage,
  mode: AnswerMode,
  subject: string
): TutorResponse {
  const q = question.trim();
  const isSorting = /sort|bubble|merge|quick|insertion/i.test(q);
  const isTree = /tree|avl|bst|binary/i.test(q);
  const isDeadlock = /deadlock|banker|os/i.test(q);
  const isML = /gradient|neural|backprop|ml|machine learning|overfit/i.test(q);

  const topicLabel = isSorting
    ? 'Sorting Algorithms'
    : isTree
      ? 'Trees & AVL Balancing'
      : isDeadlock
        ? 'Deadlock & Banker’s Algorithm'
        : isML
          ? 'Gradient Descent & Neural Networks'
          : q.slice(0, 48);

  const diagram = isSorting
    ? `Unsorted: [ 64 | 25 | 12 | 22 | 11 ]
   Split -> [64, 25]   [12, 22, 11]
   Sort  -> [25, 64]   [11, 12, 22]
   Merge -> [ 11 | 12 | 22 | 25 | 64 ]  (O(n log n))`
    : isTree
      ? `        [Root: 30]
       /          \\
   [15]            [45]
   /  \\            /  \\
 [7]  [20]      [35]  [60]
(Left < Root < Right)`
      : isDeadlock
        ? `Process P1 --(holds R1, wants R2)--> Resource R2
Resource R2 --(held by)--> Process P2
Process P2 --(wants R1)--> Resource R1   [CIRCULAR WAIT!]`
        : `Input x ──▶ [ Core Concept Engine ] ──▶ Formula / Rule ──▶ Output y
                    ▲                         │
                    └─── Practice & Verify ◀──┘`;

  if (language === 'te') {
    const modeTag = mode === '2mark' ? '2 మార్కుల సమాధానం' : mode === '5mark' ? '5 మార్కుల సమాధానం' : mode === '10mark' ? '10 మార్కుల సమాధానం' : 'సులభమైన వివరణ';
    return {
      isDemo: true,
      model: 'demo-local-tutor',
      diagram,
      reply: `### ${topicLabel} (${modeTag})

**నిర్వచనం (Definition):**
${subject} లో **"${topicLabel}"** అనేది సమస్యలను క్రమబద్ధంగా, వేగంగా మరియు తక్కువ మెమరీతో పరిష్కరించడానికి ఉపయోగించే ముఖ్యమైన కాన్సెప్ట్.

**ముఖ్యమైన అంశాలు (Step-by-Step):**
1. **ప్రధాన ఉద్దేశం:** డేటా లేదా ఇన్‌పుట్‌ను సులభంగా విశ్లేషించేలా నిర్మాణం చేయడం.
2. **పని చేసే విధానం:** పెద్ద సమస్యను చిన్న భాగాలుగా విభజించి (Divide), ప్రతి భాగాన్ని పరిష్కరించి, ఫలితాలను కలపడం.
3. **టైమ్ కాంప్లెక్సిటీ / సామర్థ్యం:** సరైన అల్గారిథమ్ వాడితే \`O(log n)\` లేదా \`O(n log n)\` వేగంతో ఫలితం వస్తుంది.

**నిజ జీవిత ఉదాహరణ (Practical Example):**
మీ ఫోన్ కాంటాక్ట్ లిస్ట్‌లో పేరు వెతకడం లేదా లైబ్రరీలో పుస్తకాలను అక్షర క్రమంలో అమర్చడం దీని సులభమైన ఉదాహరణ!

> *Demo AI Mode: లైవ్ Gemini API (Telugu) కనెక్ట్ చేయడానికి Firebase Cloud Functions లో \`GEMINI_API_KEY\` సెట్ చేయండి.*`,
    };
  }

  if (language === 'tanglish') {
    const modeTag = mode === '2mark' ? '2-Mark Answer' : mode === '5mark' ? '5-Mark Answer' : mode === '10mark' ? '10-Mark Answer' : 'Simple Explanation';
    return {
      isDemo: true,
      model: 'demo-local-tutor',
      diagram,
      reply: `### ${topicLabel} — Tanglish Lo Easy Ga! (${modeTag})

**Simple Meaning:**
${subject} lo **"${topicLabel}"** ante pedda problem ni clean ga, fast ga solve chese smart technique annamata.

**Step-by-Step Logic:**
1. **First step:** Input data ni correct format lo arrange chesukovali.
2. **Core rule:** Unnecessary comparisons tagginchi direct answer vaipu vellali.
3. **Exam Tip:** University paper lo definition + neat diagram + time complexity raaste full marks vasthai!

**Real-Life Example:**
Exam hall lo roll numbers order lo seats arrange chesinattu, ee concept system speed ni chala penchuthundi.

> *Demo AI Mode: Live Gemini AI kosam Firebase Functions lo \`GEMINI_API_KEY\` configure cheyandi.*`,
    };
  }

  if (mode === '2mark') {
    return {
      isDemo: true,
      model: 'demo-local-tutor',
      reply: `### ${topicLabel} — 2-Mark Exam Answer

**Definition:** In ${subject}, *${topicLabel}* is a structured methodology that optimizes data organization, lookup, or computation under defined constraints.

**Key Property:** It guarantees predictable correctness and efficiency (typically \`O(log n)\` to \`O(n log n)\` for optimized algorithms).

**Example:** Used in database indexing, search engines, and scheduling kernels.

> *Demo AI Mode — configure \`GEMINI_API_KEY\` in Firebase Cloud Functions for live Gemini 4 answers.*`,
    };
  }

  if (mode === '5mark') {
    return {
      isDemo: true,
      model: 'demo-local-tutor',
      diagram,
      reply: `### ${topicLabel} — 5-Mark Exam Answer

1. **Definition:** Core principle in ${subject} designed to solve "${q}" accurately and efficiently.
2. **Working Steps:**
   - Analyze inputs and initialize required data structures or state variables.
   - Apply the invariant/transition rule iteratively or recursively.
   - Validate termination condition and return the optimal output.
3. **Diagram:** See the concept flow diagram below.
4. **Complexity & Advantage:** Balances time complexity with memory efficiency and scales gracefully for large inputs.
5. **Application:** Widely used in compilers, OS schedulers, databases, and AI pipelines.

> *Demo AI Mode — configure \`GEMINI_API_KEY\` in Firebase Cloud Functions for live Gemini 4 answers.*`,
    };
  }

  if (mode === '10mark') {
    return {
      isDemo: true,
      model: 'demo-local-tutor',
      diagram,
      reply: `### ${topicLabel} — 10-Mark Comprehensive Exam Answer

#### 1. Introduction
In **${subject}**, **${topicLabel}** forms a foundational unit topic essential for building scalable, high-reliability computing systems.

#### 2. Concept Diagram
Visualized in the attached ASCII architecture block below.

#### 3. Detailed Step-by-Step Mechanism
- **Phase A — Initialization:** Define base cases, initial state tables, or balanced invariants.
- **Phase B — Core Processing:** Apply the optimal transition rule (divide-and-conquer, greedy relaxation, balance rotation, or gradient update).
- **Phase C — Verification:** Check boundary conditions (empty input, edge weights, stability, or convergence criteria).

#### 4. Worked Example & Complexity Table
| Metric | Naive Approach | Optimized Approach |
| --- | --- | --- |
| Time Complexity | \`O(n²)\` | \`O(n log n)\` / \`O(log n)\` |
| Space Complexity | \`O(1)\` | \`O(log n)\` – \`O(n)\` |
| Scalability | Poor for large inputs | Production ready |

#### 5. Advantages & Limitations
- **Advantages:** Predictable latency, reusable mathematical foundation, strong exam weightage.
- **Limitations:** May require extra auxiliary memory or specific preconditions (e.g., sorted data, non-negative weights).

#### 6. Conclusion
Mastering **${topicLabel}** unlocks efficient real-world implementations and directly prepares you for high-mark analytical university questions.

> *Demo AI Mode — configure \`GEMINI_API_KEY\` in Firebase Cloud Functions for live Gemini 4 answers.*`,
    };
  }

  return {
    isDemo: true,
    model: 'demo-local-tutor',
    diagram,
    reply: `### Understanding ${topicLabel} Step-by-Step

Here is a crystal-clear breakdown for your doubt in **${subject}**:

1. **The Intuition:** Imagine organizing your study desk so you can grab the exact notebook you need in one second instead of searching the whole room. That’s the core goal behind *${topicLabel}*.
2. **How It Works:**
   - Start with clean inputs and define your governing rule.
   - Break the problem into smaller, repeatable steps.
   - Verify the result with a tiny hand-worked example before memorizing formulas.
3. **Exam Tip:** Always pair your explanation with a clean labeled diagram and state **Time / Space complexity** (or key assumptions) — examiners reward structure!

> *Demo AI Mode — configure \`GEMINI_API_KEY\` in Firebase Cloud Functions for live Gemini 4 answers.*`,
  };
}

/**
 * Searches educational YouTube classes via Firebase Cloud Function (YouTube Data API v3),
 * or filters our clearly labelled Demo YouTube Catalog.
 */
export async function fetchYouTubeClasses(params: {
  query: string;
  language: string;
  difficulty: string;
}): Promise<{ videos: YouTubeVideo[]; isDemo: boolean }> {
  if (isFirebaseConfigured && functions) {
    try {
      const fn = httpsCallable<typeof params, { videos: YouTubeVideo[] }>(functions, 'searchYouTubeClasses');
      const result = await fn(params);
      if (Array.isArray(result.data?.videos) && result.data.videos.length > 0) {
        return { videos: result.data.videos, isDemo: false };
      }
    } catch (error) {
      console.warn('YouTube Cloud Function unavailable, falling back to Demo Catalog:', error);
    }
  }

  await new Promise((r) => setTimeout(r, 450));
  const q = params.query.trim().toLowerCase();
  const filtered = DEMO_YOUTUBE_VIDEOS.filter((v) => {
    const matchesQ =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.subject.toLowerCase().includes(q) ||
      v.unit.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q);
    return matchesQ;
  });

  return { videos: filtered.length ? filtered : DEMO_YOUTUBE_VIDEOS, isDemo: true };
}

/**
 * Generates an AI Exam Preparation plan via Cloud Function or Demo Engine.
 */
export async function generateAiExamPlan(params: {
  subject: string;
  syllabus: string;
  examDate: string;
  weakTopics: string[];
}): Promise<{ timetable: TimetableSlot[]; questions: ExamQuestionItem[]; recommendations: string[]; isDemo: boolean }> {
  if (isFirebaseConfigured && functions) {
    try {
      const fn = httpsCallable<
        typeof params,
        { plan: { timetable?: TimetableSlot[]; importantQuestions?: ExamQuestionItem[]; recommendations?: string[] } }
      >(functions, 'generateExamPlan');
      const result = await fn(params);
      if (result.data?.plan?.timetable?.length) {
        return {
          timetable: result.data.plan.timetable,
          questions: (result.data.plan.importantQuestions || []).map((q, i) => ({
            ...q,
            id: `ai-q-${i}`,
            source: 'ai-generated' as const,
          })),
          recommendations: result.data.plan.recommendations || [],
          isDemo: false,
        };
      }
    } catch (error) {
      console.warn('Exam plan Cloud Function unavailable, using Demo generator:', error);
    }
  }

  await new Promise((r) => setTimeout(r, 900));
  const unitLines = params.syllabus
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
  const units = unitLines.length ? unitLines : ['Unit 1: Foundations', 'Unit 2: Core Methods', 'Unit 3: Algorithms & Theory', 'Unit 4: Applications', 'Unit 5: Full Revision'];
  const examMs = new Date(params.examDate).getTime();
  const daysLeft = Math.max(3, Math.ceil((examMs - Date.now()) / (1000 * 60 * 60 * 24)));
  const stepDays = Math.max(1, Math.floor(daysLeft / units.length));

  const timetable: TimetableSlot[] = units.map((unit, idx) => {
    const slotDate = new Date(Date.now() + idx * stepDays * 86400000);
    return {
      day: `Phase ${idx + 1}`,
      dateLabel: slotDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      focus: unit,
      duration: idx === units.length - 1 ? '3.5 hrs' : '2.5 hrs',
      tasks: [
        `Revise notes & formulas for ${unit}`,
        params.weakTopics[idx] ? `Extra drill on weak topic: ${params.weakTopics[idx]}` : `Practice 2× 5-mark & 1× 10-mark answer`,
        `Complete 10-minute flashcard sprint`,
      ],
      completed: false,
    };
  });

  const questions: ExamQuestionItem[] = units.flatMap((u, i) => [
    {
      id: `demo-ai-q-${Date.now()}-${i}-a`,
      unit: u,
      question: `Define the fundamental principle behind ${u} in ${params.subject} with an example.`,
      marks: 2,
      source: 'ai-generated',
      answerHint: 'Write crisp 2-line definition + one key formula/term.',
    },
    {
      id: `demo-ai-q-${Date.now()}-${i}-b`,
      unit: u,
      question: `Explain ${u} with a neat diagram, step-by-step procedure, and real-world applications.`,
      marks: i % 2 === 0 ? 10 : 5,
      source: 'ai-generated',
      answerHint: 'Use heading structure: Intro → Diagram → Steps → Complexity/Pros & Cons.',
    },
  ]);

  const recommendations = [
    `You have ~${daysLeft} days before ${params.subject}. Dedicate the final 20% strictly to mock tests & formula sheets.`,
    params.weakTopics.length
      ? `Prioritize ${params.weakTopics.join(', ')} during peak morning focus sessions (Pomodoro 50/10).`
      : 'Use the AI Tutor 10-mark mode to practice writing structured university answers.',
    'Review every AI-generated question alongside actual previous exam papers (labelled separately below).',
  ];

  return { timetable, questions, recommendations, isDemo: true };
}
