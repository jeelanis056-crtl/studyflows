import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { ExplanationMode, PdfDocumentRecord, PdfQA, QuizQuestion, FlashcardItem } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface ExtractedPdfPage {
  page: number;
  text: string;
}

/**
 * Extracts per-page text from a real uploaded PDF file using PDF.js in the browser.
 */
export async function extractPdfPages(file: File): Promise<{ pageCount: number; pages: ExtractedPdfPage[] }> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const maxPages = Math.min(pdf.numPages, 60);
  const pages: ExtractedPdfPage[] = [];

  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    pages.push({ page: i, text });
  }

  return { pageCount: pdf.numPages, pages };
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'are', 'was', 'were', 'have', 'has',
  'had', 'not', 'but', 'can', 'will', 'your', 'about', 'into', 'than', 'then', 'they',
  'them', 'their', 'there', 'which', 'where', 'when', 'what', 'while', 'such', 'more',
  'most', 'some', 'many', 'also', 'each', 'other', 'only', 'over', 'both', 'used', 'using',
  'use', 'been', 'being', 'would', 'could', 'should', 'these', 'those', 'between', 'after',
  'before', 'during', 'through', 'under', 'like', 'just', 'very', 'make', 'made', 'page',
  'chapter', 'unit', 'section', 'notes', 'complete', 'pdf', 'introduction', 'overview',
]);

const SUBJECT_RULES: Array<{ name: string; strong: RegExp; general: RegExp }> = [
  {
    name: 'Generative AI & LLMs',
    strong: /generative[_\s-]*ai|genai|llm|large language model|transformer|diffusion|gpt|prompt engineering|rag|retrieval augmented|hallucination|fine-?tuning|stable diffusion|midjourney|chatgpt/i,
    general: /\b(token|embedding|attention|prompt|decoder|encoder|agent|multimodal|foundation model|vae|gan|lora)\b/gi,
  },
  {
    name: 'Machine Learning & AI',
    strong: /machine[_\s-]*learning|deep[_\s-]*learning|neural network|backpropagation|gradient descent|artificial intelligence/i,
    general: /\b(model|training|dataset|loss|epoch|relu|sigmoid|svm|regression|classification|clustering|pca|overfitting)\b/gi,
  },
  {
    name: 'Data Structures & Algorithms',
    strong: /data[_\s-]*structure|dsa|cs301|avl tree|binary search tree|linked list|dijkstra|sorting algorithm/i,
    general: /\b(bst|avl|heap|queue|stack|bfs|dfs|merge sort|quick sort|bubble sort|time complexity|big-?o|recursion)\b/gi,
  },
  {
    name: 'Database Management (DBMS)',
    strong: /dbms|database|sql|normalization|acid properties|er diagram|relational/i,
    general: /\b(table|primary key|foreign key|bcnf|3nf|transaction|index|query|join|schema|trigger)\b/gi,
  },
  {
    name: 'Operating Systems',
    strong: /operating[_\s-]*system|deadlock|banker|cpu scheduling|virtual memory|paging/i,
    general: /\b(process|thread|semaphore|mutex|kernel|scheduler|thrashing|cache|interrupt|file system)\b/gi,
  },
  {
    name: 'Computer Networks',
    strong: /computer network|osi model|tcp\/ip|routing|http|dns|subnetting/i,
    general: /\b(packet|router|switch|protocol|bandwidth|latency|socket|firewall|tls|ipv4|ipv6)\b/gi,
  },
  {
    name: 'Discrete Mathematics',
    strong: /discrete math|graph theory|boolean algebra|combinatorics|probability/i,
    general: /\b(theorem|proof|matrix|set|relation|function|permutation|euler|planar|logic|predicate)\b/gi,
  },
  {
    name: 'Web Development & Programming',
    strong: /react|javascript|typescript|python|java|html|css|node\.?js|rest api|full[_\s-]*stack/i,
    general: /\b(component|function|class|object|async|promise|endpoint|json|state|hook|compiler)\b/gi,
  },
];

/** Accurately detects subject by weighting filename heavily + counting domain keyword matches */
export function detectPdfSubject(fileName: string, fullText: string): string {
  const cleanName = fileName.replace(/\.pdf$/i, '').replace(/[_()-]+/g, ' ');
  let bestSubject = '';
  let bestScore = 0;

  for (const rule of SUBJECT_RULES) {
    let score = 0;
    if (rule.strong.test(cleanName)) score += 25;
    const nameGeneral = cleanName.match(rule.general);
    if (nameGeneral) score += nameGeneral.length * 8;
    const bodyStrong = fullText.match(new RegExp(rule.strong.source, 'gi'));
    if (bodyStrong) score += Math.min(bodyStrong.length * 3, 30);
    const bodyGeneral = fullText.match(rule.general);
    if (bodyGeneral) score += Math.min(bodyGeneral.length, 25);

    if (score > bestScore) {
      bestScore = score;
      bestSubject = rule.name;
    }
  }

  if (bestScore >= 6) return bestSubject;
  return cleanName.replace(/\d+/g, '').trim().slice(0, 36) || 'Study Notes';
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.?!])\s+|(?=\s[•●▪-]\s)/)
    .map((s) => s.replace(/^[•●▪\-\d.)\s]+/, '').trim())
    .filter((s) => s.length >= 28 && s.length <= 320 && /[a-zA-Z]{3,}/.test(s));
}

function extractTopKeywords(text: string, limit = 10): string[] {
  const counts = new Map<string, number>();
  const words = text.match(/\b[A-Za-z][A-Za-z0-9-]{2,}\b/g) || [];
  for (const raw of words) {
    const lower = raw.toLowerCase();
    if (STOP_WORDS.has(lower) || lower.length < 3 || /^\d+$/.test(lower)) continue;
    // Prefer capitalized terms, acronyms (LLM, RAG, GAN, SQL, CPU), or frequent technical words
    const bonus = /^[A-Z]{2,}$/.test(raw) ? 3 : /^[A-Z]/.test(raw) ? 1.6 : 1;
    counts.set(raw, (counts.get(raw) || 0) + bonus);
  }
  // Deduplicate case-insensitively keeping highest score form
  const seen = new Set<string>();
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w)
    .filter((w) => {
      const k = w.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, limit);
}

/** Pulls crisp definition sentences ("X is ...", "X refers to ...", "X means ...") */
function extractDefinitions(pages: ExtractedPdfPage[]): Array<{ term: string; def: string; page: number }> {
  const results: Array<{ term: string; def: string; page: number }> = [];
  const seenTerms = new Set<string>();

  for (const p of pages) {
    const sentences = splitSentences(p.text);
    for (const s of sentences) {
      const m = s.match(/^([A-Z][A-Za-z0-9\s/()&-]{2,42}?)\s+(?:is|are|refers to|means|represents|enables|helps|uses|can be defined as)\s+(.{18,220})/i);
      if (m) {
        const term = m[1].trim().replace(/^(The|A|An|In|For|This|These|It|They)\s+/i, '').trim();
        const key = term.toLowerCase();
        if (term.length >= 3 && term.length <= 36 && !seenTerms.has(key) && !STOP_WORDS.has(key)) {
          seenTerms.add(key);
          results.push({ term, def: s, page: p.page });
        }
      }
      if (results.length >= 12) return results;
    }
  }
  return results;
}

/** Extract meaningful heading-like phrases or topic labels per page */
function guessTopicTitle(pageText: string, fallbackIdx: number, pageNum: number): string {
  const colonMatch = pageText.match(/([A-Z][A-Za-z0-9\s&/-]{3,42}):/);
  if (colonMatch) return colonMatch[1].trim();
  const kws = extractTopKeywords(pageText, 3);
  if (kws.length >= 2) return `${kws[0]} & ${kws[1]}`;
  if (kws.length === 1) return kws[0];
  return `Key Concept ${fallbackIdx + 1} (Page ${pageNum})`;
}

/**
 * Smart local analyzer powered by real PDF.js text extraction.
 * Works immediately without API keys — builds accurate subject detection,
 * mode-specific explanations, real 2/5/10-mark Q&A, flashcards, mind map, and concept quizzes.
 */
export function buildLocalPdfAnalysis(
  fileName: string,
  fileSizeKB: number,
  pageCount: number,
  pages: ExtractedPdfPage[]
): PdfDocumentRecord {
  const nonEmptyPages = pages.filter((p) => p.text.trim().length > 20);
  const fullText = nonEmptyPages.map((p) => p.text).join(' ');
  const inferredSubject = detectPdfSubject(fileName, fullText);
  const topKeywords = extractTopKeywords(fullText, 12);
  const definitions = extractDefinitions(nonEmptyPages);

  // Organize pages into logical units (up to 4 units)
  const unitCount = Math.min(4, Math.max(1, Math.ceil(nonEmptyPages.length / 2)));
  const perUnit = Math.max(1, Math.ceil((nonEmptyPages.length || 1) / unitCount));

  const units = Array.from({ length: unitCount }, (_, idx) => {
    const slice = nonEmptyPages.slice(idx * perUnit, (idx + 1) * perUnit);
    if (slice.length === 0) return null;
    const startPage = slice[0].page;
    const endPage = slice[slice.length - 1].page;
    const unitText = slice.map((s) => s.text).join(' ');
    const unitSents = splitSentences(unitText);
    const titleTopic = guessTopicTitle(unitText, idx, startPage);

    return {
      title: `Unit ${idx + 1}: ${titleTopic}`,
      pages: startPage === endPage ? `p. ${startPage}` : `pp. ${startPage}–${endPage}`,
      summary: unitSents.slice(0, 2).join(' ') || unitText.slice(0, 240),
      topics: slice.slice(0, 4).map((p, tIdx) => {
        const sents = splitSentences(p.text);
        return {
          title: guessTopicTitle(p.text, tIdx, p.page),
          page: p.page,
          explanation: sents.slice(0, 2).join(' ') || p.text.slice(0, 240),
        };
      }),
    };
  }).filter(Boolean) as PdfDocumentRecord['units'];

  // Build real 2-mark, 5-mark & 10-mark exam Q&A from actual extracted definitions & units
  const importantQA: PdfQA[] = [];
  if (definitions[0]) {
    importantQA.push({
      question: `Define ${definitions[0].term}.`,
      answer: definitions[0].def,
      marks: 2,
      pageRef: definitions[0].page,
    });
  }
  if (definitions[1]) {
    importantQA.push({
      question: `What is meant by ${definitions[1].term}?`,
      answer: definitions[1].def,
      marks: 2,
      pageRef: definitions[1].page,
    });
  }
  for (let i = 0; i < Math.min(2, units.length); i++) {
    const u = units[i];
    const points = u.topics.map((t) => `• [Page ${t.page}] ${t.title}: ${t.explanation}`).join('\n');
    importantQA.push({
      question: `Explain ${u.title.replace(/^Unit \d+:\s*/, '')} with key points from the notes.`,
      answer: `${u.summary}\n\nKey Highlights:\n${points}`,
      marks: 5,
      pageRef: u.topics[0]?.page || 1,
    });
  }
  if (units.length > 0) {
    importantQA.push({
      question: `Write a comprehensive 10-mark overview of ${inferredSubject} covering all major sections in ${fileName}.`,
      answer: units
        .map((u, idx) => `${idx + 1}. ${u.title} (${u.pages})\n   ${u.summary}`)
        .join('\n\n') + `\n\nKey Exam Terms to Highlight: ${topKeywords.slice(0, 6).join(', ')}.`,
      marks: 10,
      pageRef: 1,
    });
  }

  // Fallback if PDF was scanned/image-only
  if (importantQA.length === 0) {
    importantQA.push({
      question: `Why was no text found inside "${fileName}"?`,
      answer: 'This PDF appears to be scanned images rather than selectable text. Upload a text-based PDF (or use OCR/Gemini Vision on the backend) for automatic question generation.',
      marks: 2,
      pageRef: 1,
    });
  }

  // Build real Flashcards from definitions & keywords
  const flashcards: FlashcardItem[] = [];
  for (let i = 0; i < Math.min(6, definitions.length); i++) {
    flashcards.push({
      id: `gen-fc-${Date.now()}-${i}`,
      front: `What is ${definitions[i].term}?`,
      back: definitions[i].def,
      subject: inferredSubject,
      pageRef: definitions[i].page,
      mastered: false,
      difficulty: i < 2 ? 'easy' : i < 4 ? 'medium' : 'hard',
    });
  }
  if (flashcards.length < 4) {
    units.forEach((u, idx) => {
      if (flashcards.length >= 6) return;
      flashcards.push({
        id: `gen-fc-u-${Date.now()}-${idx}`,
        front: `Summarize "${u.title}"`,
        back: u.summary,
        subject: inferredSubject,
        pageRef: u.topics[0]?.page || 1,
        mastered: false,
        difficulty: 'medium',
      });
    });
  }

  // Build real concept-based Practice Quiz (NOT silly page-count questions!)
  const quiz: QuizQuestion[] = [];
  const otherSubjects = ['Organic Chemistry', 'Ancient World History', 'Macroeconomics', 'Civil Engineering', 'Human Anatomy']
    .filter((s) => s !== inferredSubject);

  quiz.push({
    id: `gen-q-${Date.now()}-subj`,
    question: `Based on terms like "${topKeywords.slice(0, 3).join('", "') || inferredSubject}", which subject does "${fileName}" cover?`,
    options: [inferredSubject, otherSubjects[0], otherSubjects[1], otherSubjects[2]].sort(() => 0.5 - Math.random()),
    correctIndex: 0, // updated right after sort below
    explanation: `Keyword & title analysis strongly matched ${inferredSubject} using terms: ${topKeywords.slice(0, 5).join(', ')}.`,
    pageRef: 1,
    subject: inferredSubject,
  });
  // Fix correctIndex accurately after shuffle
  quiz[0].correctIndex = quiz[0].options.indexOf(inferredSubject);

  definitions.slice(0, 4).forEach((def, i) => {
    const distractors = definitions
      .filter((_, j) => j !== i)
      .map((d) => d.term)
      .slice(0, 3);
    while (distractors.length < 3) {
      const filler = topKeywords.find((k) => k.toLowerCase() !== def.term.toLowerCase() && !distractors.includes(k)) || `Concept ${distractors.length + 1}`;
      if (!distractors.includes(filler)) distractors.push(filler);
      else break;
    }
    const rawOpts = [def.term, ...distractors.slice(0, 3)];
    const shuffled = [...rawOpts].sort((a, b) => a.localeCompare(b));
    const masked = def.def.replace(new RegExp(def.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '________');
    quiz.push({
      id: `gen-q-${Date.now()}-def-${i}`,
      question: `Fill in the concept described on page ${def.page}: "${masked.slice(0, 170)}${masked.length > 170 ? '…' : ''}"`,
      options: shuffled,
      correctIndex: shuffled.indexOf(def.term),
      explanation: `Page ${def.page} explicitly states: "${def.def}"`,
      pageRef: def.page,
      subject: inferredSubject,
    });
  });

  // Rich mode-specific summaries
  const modeSummaries: Record<ExplanationMode, string> = {
    beginner: `Here is a simple beginner guide to "${fileName}" (${inferredSubject}):\n\nThink of this ${pageCount}-page PDF as ${units.length} easy lessons. First, learn these core buzzwords: ${topKeywords.slice(0, 5).join(', ') || 'foundational terms'}.\n\n${definitions[0] ? `• Big Idea #1 (p.${definitions[0].page}): ${definitions[0].def}` : ''}\n${definitions[1] ? `• Big Idea #2 (p.${definitions[1].page}): ${definitions[1].def}` : ''}\n\nTip: Click the "Ask This PDF" tab anytime to ask doubts in plain English and get exact page references!`,
    detailed: `Detailed Breakdown of "${fileName}" (${inferredSubject} • ${pageCount} pages):\n\n` +
      units.map((u) => `• ${u.title} (${u.pages}): ${u.summary}`).join('\n') +
      `\n\nPrimary Technical Terms Detected: ${topKeywords.slice(0, 8).join(', ') || 'See Units tab'}.`,
    exam: `High-Scoring Exam Prep Sheet for ${inferredSubject} (${fileName}):\n\n` +
      `Must-Revise Sections:\n` +
      units.map((u, i) => `${i + 1}. ${u.title} [${u.pages}] — ${u.topics.length} topic(s)`).join('\n') +
      `\n\nMemorize These Key Definitions First:\n` +
      (definitions.slice(0, 3).map((d) => `• ${d.term} (p.${d.page})`).join('\n') || '• Review Important Q&A tab for 2/5/10-mark answers.') +
      `\n\nNext Step: Practice the ${quiz.length}-question quiz & flip all ${flashcards.length} flashcards!`,
  };

  return {
    id: `pdf-${Date.now()}`,
    fileName,
    subject: inferredSubject,
    pageCount,
    fileSizeKB,
    uploadedAt: new Date().toISOString(),
    rawPageTexts: pages,
    units,
    importantQA,
    flashcards,
    quiz,
    mindMap: {
      root: inferredSubject,
      branches: units.map((u) => ({
        label: u.title.replace(/^Unit \d+:\s*/, '').slice(0, 26),
        children: u.topics.map((t) => `${t.title.slice(0, 24)} (p.${t.page})`),
      })),
    },
    modeSummaries,
    isDemo: true,
  };
}

/**
 * Answers ANY student question directly against the REAL extracted pages of an uploaded PDF
 * with exact page citations!
 */
export function answerQuestionFromPdf(
  pdf: PdfDocumentRecord,
  question: string,
  mode: ExplanationMode = 'detailed'
): { answer: string; citedPages: number[] } {
  const qWords = (question.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((w) => !STOP_WORDS.has(w));
  const pages = pdf.rawPageTexts || [];

  if (pages.length === 0) {
    return {
      answer: `I don't have raw extracted text for "${pdf.fileName}" yet. Try re-uploading the PDF so PDF.js can index every page.`,
      citedPages: [],
    };
  }

  // Score every sentence across all pages
  const scored: Array<{ page: number; sent: string; score: number }> = [];
  for (const p of pages) {
    const sents = splitSentences(p.text);
    for (const sent of sents) {
      const lower = sent.toLowerCase();
      let score = 0;
      for (const kw of qWords) {
        if (lower.includes(kw)) score += 2;
      }
      if (qWords.length > 0 && lower.includes(question.toLowerCase().trim())) score += 6;
      if (score > 0) scored.push({ page: p.page, sent, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 4);

  if (top.length === 0) {
    // Fallback to overall summary + first non-empty page
    const first = pages.find((p) => p.text.length > 30) || pages[0];
    return {
      answer: `I couldn't find an exact match for "${question}" inside "${pdf.fileName}".\n\nHere is what your PDF focuses on (${pdf.subject}):\n${pdf.modeSummaries[mode]}\n\nSample from [Page ${first.page}]: "${first.text.slice(0, 220)}…"`,
      citedPages: [first.page],
    };
  }

  const citedPages = Array.from(new Set(top.map((t) => t.page))).sort((a, b) => a - b);
  const prefix =
    mode === 'beginner'
      ? `Here is the simple answer from your PDF "${pdf.fileName}":\n\n`
      : mode === 'exam'
        ? `Exam-Ready Answer from "${pdf.fileName}" (cite pages in your notes!):\n\n`
        : `Relevant explanation found inside "${pdf.fileName}":\n\n`;

  const body = top.map((t) => `• [Page ${t.page}] ${t.sent}`).join('\n\n');
  const tip =
    mode === 'exam'
      ? `\n\nExam Tip: Combine the definition above with a neat labeled diagram for full 5 or 10 marks!`
      : `\n\nPages referenced: ${citedPages.map((p) => `p.${p}`).join(', ')}.`;

  return { answer: prefix + body + tip, citedPages };
}
