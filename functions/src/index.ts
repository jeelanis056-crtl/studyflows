import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as admin from 'firebase-admin';
import * as crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

admin.initializeApp();
const db = admin.firestore();

const geminiApiKey = defineSecret('GEMINI_API_KEY');
const anthropicApiKey = defineSecret('ANTHROPIC_API_KEY');
const youtubeApiKey = defineSecret('YOUTUBE_API_KEY');
const fast2SmsApiKey = defineSecret('FAST2SMS_API_KEY');
const twilioAccountSid = defineSecret('TWILIO_ACCOUNT_SID');
const twilioAuthToken = defineSecret('TWILIO_AUTH_TOKEN');
const twilioFromNumber = defineSecret('TWILIO_PHONE_NUMBER');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const OTP_MAX_ATTEMPTS = 5;

const requireAuth = (request: { auth?: { uid: string } | null }) => {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Please sign in to use StudyFlow AI cloud features.');
  }
  return request.auth.uid;
};

function hashPhoneKey(phone: string): string {
  return crypto.createHash('sha256').update(phone).digest('hex');
}

function hashOtp(otp: string, salt: string): string {
  return crypto.createHmac('sha256', salt).update(otp).digest('hex');
}

/**
 * Generates and sends a REAL 6-digit SMS OTP to the user's mobile number.
 * Supports Fast2SMS (India +91 via FAST2SMS_API_KEY) and Twilio (global via TWILIO_* secrets).
 * OTPs are stored strictly as salted HMAC hashes in /otpChallenges (default-denied to clients).
 */
export const sendSmsOtp = onCall(
  {
    secrets: [fast2SmsApiKey, twilioAccountSid, twilioAuthToken, twilioFromNumber],
    cors: true,
    timeoutSeconds: 30,
  },
  async (request) => {
    const rawPhone = String(request.data?.phoneNumber || '').replace(/[^\d+]/g, '');
    const phoneNumber = rawPhone.startsWith('+') ? rawPhone : `+91${rawPhone}`;

    if (!/^\+[1-9]\d{9,14}$/.test(phoneNumber)) {
      throw new HttpsError('invalid-argument', 'Provide a valid E.164 mobile number (e.g. +919876543210).');
    }

    const docRef = db.collection('otpChallenges').doc(hashPhoneKey(phoneNumber));
    const existing = await docRef.get();
    const now = Date.now();

    if (existing.exists) {
      const lastSentAt = Number(existing.data()?.lastSentAt || 0);
      if (now - lastSentAt < OTP_RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - lastSentAt)) / 1000);
        throw new HttpsError('resource-exhausted', `Please wait ${waitSec}s before requesting another OTP.`);
      }
    }

    // Cryptographically secure 6-digit OTP
    const otp = String(crypto.randomInt(100000, 1000000));
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = hashOtp(otp, salt);

    const fast2Key = fast2SmsApiKey.value();
    const tSid = twilioAccountSid.value();
    const tToken = twilioAuthToken.value();
    const tFrom = twilioFromNumber.value();

    let provider = '';

    // Provider 1: Fast2SMS (India +91 numbers)
    if (fast2Key && phoneNumber.startsWith('+91') && phoneNumber.length === 13) {
      const local10 = phoneNumber.slice(3);
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: fast2Key,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'otp',
          variables_values: otp,
          numbers: local10,
        }),
      });

      if (!res.ok) {
        const detail = await res.text();
        throw new HttpsError('internal', `Fast2SMS failed (${res.status}): ${detail.slice(0, 160)}`);
      }
      provider = 'fast2sms';
    }
    // Provider 2: Twilio (Global SMS)
    else if (tSid && tToken && tFrom) {
      const authHeader = Buffer.from(`${tSid}:${tToken}`).toString('base64');
      const body = new URLSearchParams({
        To: phoneNumber,
        From: tFrom,
        Body: `Your StudyFlow AI verification OTP is ${otp}. It expires in 5 minutes. Do not share this code.`,
      });

      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(tSid)}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });

      if (!res.ok) {
        const detail = await res.text();
        throw new HttpsError('internal', `Twilio SMS failed (${res.status}): ${detail.slice(0, 160)}`);
      }
      provider = 'twilio';
    } else {
      throw new HttpsError(
        'failed-precondition',
        'No SMS gateway secret configured yet. Set FAST2SMS_API_KEY (for +91) or TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_PHONE_NUMBER in Firebase Functions secrets.'
      );
    }

    await docRef.set({
      phoneNumber,
      salt,
      otpHash,
      attempts: 0,
      lastSentAt: now,
      expiresAt: now + OTP_TTL_MS,
      provider,
    });

    return {
      sent: true,
      phoneNumber,
      provider,
      expiresInSeconds: 300,
    };
  }
);

/**
 * Verifies the 6-digit SMS OTP sent by sendSmsOtp and returns a Firebase Custom Auth Token
 * so the student is securely signed into Firebase Auth.
 */
export const verifySmsOtp = onCall(
  { cors: true, timeoutSeconds: 30 },
  async (request) => {
    const rawPhone = String(request.data?.phoneNumber || '').replace(/[^\d+]/g, '');
    const phoneNumber = rawPhone.startsWith('+') ? rawPhone : `+91${rawPhone}`;
    const code = String(request.data?.code || '').replace(/\D/g, '');

    if (!/^\+[1-9]\d{9,14}$/.test(phoneNumber) || code.length !== 6) {
      throw new HttpsError('invalid-argument', 'Valid phone number and 6-digit OTP code are required.');
    }

    const docRef = db.collection('otpChallenges').doc(hashPhoneKey(phoneNumber));
    const snap = await docRef.get();

    if (!snap.exists) {
      throw new HttpsError('not-found', 'No active OTP found for this number. Please request a new OTP.');
    }

    const data = snap.data()!;
    if (Date.now() > Number(data.expiresAt || 0)) {
      await docRef.delete();
      throw new HttpsError('deadline-exceeded', 'This OTP has expired. Please request a new code.');
    }

    const attempts = Number(data.attempts || 0);
    if (attempts >= OTP_MAX_ATTEMPTS) {
      await docRef.delete();
      throw new HttpsError('resource-exhausted', 'Too many incorrect attempts. Please generate a new OTP.');
    }

    const expected = Buffer.from(String(data.otpHash), 'hex');
    const actual = Buffer.from(hashOtp(code, String(data.salt)), 'hex');
    const isMatch = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);

    if (!isMatch) {
      await docRef.update({ attempts: attempts + 1 });
      throw new HttpsError('permission-denied', `Incorrect OTP code. ${OTP_MAX_ATTEMPTS - attempts - 1} attempt(s) remaining.`);
    }

    // One-time use: delete challenge immediately
    await docRef.delete();

    // Find or create Firebase Auth user for this verified phone number
    let userRecord: admin.auth.UserRecord;
    try {
      userRecord = await admin.auth().getUserByPhoneNumber(phoneNumber);
    } catch {
      userRecord = await admin.auth().createUser({ phoneNumber });
    }

    const customToken = await admin.auth().createCustomToken(userRecord.uid, {
      verifiedPhone: true,
    });

    return {
      verified: true,
      uid: userRecord.uid,
      customToken,
    };
  }
);

/**
 * AI Tutor Chat powered by Anthropic Claude (when ANTHROPIC_API_KEY secret is set)
 * or Gemini API (gemini-4-hydrogen via @google/genai Interactions API when GEMINI_API_KEY is set).
 * API keys stay strictly on the server — NEVER in frontend VITE_* variables!
 */
export const aiTutorChat = onCall(
  { secrets: [anthropicApiKey, geminiApiKey], cors: true, timeoutSeconds: 60 },
  async (request) => {
    requireAuth(request);

    const { message, language = 'en', answerMode = 'explain', subject = 'Computer Science', previousInteractionId } = request.data || {};
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      throw new HttpsError('invalid-argument', 'Message text is required.');
    }

    const langGuide: Record<string, string> = {
      en: 'Respond in clear, simple English.',
      te: 'Respond in natural, student-friendly Telugu script (తెలుగు) while keeping technical keywords in English inside parentheses when helpful.',
      tanglish: 'Respond in Telugu written in English letters (Tanglish), friendly and easy for Telugu-medium/bilingual engineering students to follow.',
    };

    const modeGuide: Record<string, string> = {
      explain: 'Give a step-by-step explanation, an ASCII/mermaid concept diagram, and a practical real-world example.',
      '2mark': 'Format strictly as a crisp 2-mark university exam answer: clear definition, key formula/property, and one tiny example (around 40-70 words).',
      '5mark': 'Format strictly as a 5-mark university exam answer: Definition, Key Points/Steps, Mini Diagram or Pseudocode, and Application.',
      '10mark': 'Format strictly as a comprehensive 10-mark university exam answer: Introduction, Architecture/Flow Diagram (ASCII), Detailed Working Steps, Algorithm/Example, Time & Space Complexity or Comparison Table, Advantages/Limitations, and Conclusion.',
    };

    const systemInstruction = [
      `You are StudyFlow AI, an encouraging, expert university tutor specializing in ${subject}.`,
      langGuide[language] ?? langGuide.en,
      modeGuide[answerMode] ?? modeGuide.explain,
      'Use clean markdown headings, bullet lists, and fenced code blocks where appropriate.',
    ].join('\n');

    // Option 1: Anthropic Claude Messages API (when ANTHROPIC_API_KEY secret is configured)
    const claudeKey = anthropicApiKey.value();
    if (claudeKey && claudeKey.startsWith('sk-ant-')) {
      const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': claudeKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1400,
          system: systemInstruction,
          messages: [{ role: 'user', content: message.slice(0, 4000) }],
        }),
      });

      if (!anthropicRes.ok) {
        const errBody = await anthropicRes.text();
        throw new HttpsError('internal', `Anthropic API error (${anthropicRes.status}): ${errBody.slice(0, 160)}`);
      }

      const anthropicJson = (await anthropicRes.json()) as {
        id?: string;
        content?: Array<{ type?: string; text?: string }>;
      };
      const textReply = (anthropicJson.content || [])
        .filter((c) => c.type === 'text' && c.text)
        .map((c) => c.text)
        .join('\n')
        .trim();

      return {
        reply: textReply || 'I could not generate a response. Please try again.',
        interactionId: anthropicJson.id || '',
        model: 'claude-sonnet-4-20250514',
      };
    }

    // Option 2: Google Gemini API (when GEMINI_API_KEY secret is configured)
    const apiKey = geminiApiKey.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'Neither ANTHROPIC_API_KEY nor GEMINI_API_KEY secret is configured.');
    }

    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: message.slice(0, 4000),
      ...(previousInteractionId ? { previous_interaction_id: String(previousInteractionId) } : {}),
    });

    return {
      reply: interaction.output_text ?? 'I could not generate a response. Please try again.',
      interactionId: interaction.id,
      model: 'gemini-4-hydrogen',
    };
  }
);

/**
 * Analyze extracted PDF text (with page markers) into structured units, topics,
 * summaries, exam Q&A with page references, flashcards, mind map, and quiz questions.
 */
export const analyzePdfContent = onCall(
  { secrets: [geminiApiKey], cors: true, timeoutSeconds: 120 },
  async (request) => {
    requireAuth(request);

    const { fileName, pageTexts, mode = 'detailed' } = request.data || {};
    if (!Array.isArray(pageTexts) || pageTexts.length === 0) {
      throw new HttpsError('invalid-argument', 'Extracted PDF page texts are required.');
    }

    const apiKey = geminiApiKey.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'GEMINI_API_KEY secret is not configured.');
    }

    const compactText = pageTexts
      .slice(0, 40)
      .map((p: { page: number; text: string }) => `[Page ${p.page}]\n${String(p.text || '').slice(0, 1200)}`)
      .join('\n\n')
      .slice(0, 32000);

    const modeHint =
      mode === 'beginner'
        ? 'Use very simple analogies and beginner-friendly phrasing.'
        : mode === 'exam'
          ? 'Focus heavily on high-scoring university exam answers, definitions, and marking points.'
          : 'Provide balanced, thorough academic explanations with examples.';

    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: `You are StudyFlow AI's PDF Curriculum Analyzer. ${modeHint} Return ONLY valid JSON matching the requested schema without markdown fences.`,
      input: `Analyze this uploaded PDF "${fileName}" and return JSON with keys:
{
  "subject": string,
  "units": [{ "title": string, "pages": string, "summary": string, "topics": [{ "title": string, "page": number, "explanation": string }] }],
  "importantQA": [{ "question": string, "answer": string, "marks": 2|5|10, "pageRef": number }],
  "flashcards": [{ "front": string, "back": string, "pageRef": number }],
  "quiz": [{ "question": string, "options": [string,string,string,string], "correctIndex": number, "explanation": string, "pageRef": number }],
  "mindMap": { "root": string, "branches": [{ "label": string, "children": [string] }] }
}

Content:
${compactText}`,
    });

    const raw = (interaction.output_text ?? '{}').trim().replace(/^```json\s*/i, '').replace(/```$/, '');
    try {
      return { analysis: JSON.parse(raw), model: 'gemini-4-hydrogen' };
    } catch {
      throw new HttpsError('internal', 'Failed to parse AI analysis JSON.');
    }
  }
);

/**
 * Generate personalized AI exam preparation timetable, unit questions, mock test, and weak-topic plan.
 */
export const generateExamPlan = onCall(
  { secrets: [geminiApiKey], cors: true, timeoutSeconds: 90 },
  async (request) => {
    requireAuth(request);

    const { subject, syllabus, examDate, weakTopics = [] } = request.data || {};
    if (!subject || !examDate) {
      throw new HttpsError('invalid-argument', 'Subject and examDate are required.');
    }

    const apiKey = geminiApiKey.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'GEMINI_API_KEY secret is not configured.');
    }

    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are StudyFlow AI Exam Strategist. Return ONLY valid JSON without markdown code fences. Always label generated questions with source: "ai-generated".',
      input: `Create an exam preparation plan for subject "${subject}", exam date "${examDate}", syllabus: "${String(syllabus || '').slice(0, 4000)}", weak topics: ${JSON.stringify(weakTopics)}.
Schema:
{
  "timetable": [{ "day": string, "focus": string, "tasks": [string], "duration": string }],
  "importantQuestions": [{ "unit": string, "question": string, "marks": 2|5|10, "source": "ai-generated", "answerHint": string }],
  "revisionNotes": [{ "topic": string, "keyPoints": [string] }],
  "recommendations": [string]
}`,
    });

    const raw = (interaction.output_text ?? '{}').trim().replace(/^```json\s*/i, '').replace(/```$/, '');
    try {
      return { plan: JSON.parse(raw), model: 'gemini-4-hydrogen' };
    } catch {
      throw new HttpsError('internal', 'Failed to parse AI exam plan JSON.');
    }
  }
);

/**
 * Search educational YouTube classes via YouTube Data API v3.
 * Keeps YOUTUBE_API_KEY strictly on the server.
 */
export const searchYouTubeClasses = onCall(
  { secrets: [youtubeApiKey], cors: true, timeoutSeconds: 30 },
  async (request) => {
    requireAuth(request);

    const { query, language = 'English', difficulty = 'Beginner', maxResults = 9 } = request.data || {};
    if (!query || typeof query !== 'string') {
      throw new HttpsError('invalid-argument', 'Search query is required.');
    }

    const apiKey = youtubeApiKey.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'YOUTUBE_API_KEY secret is not configured.');
    }

    const refinedQuery = `${query} ${language} ${difficulty === 'Advanced' ? 'in depth lecture' : 'tutorial explained'} educational`;
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('q', refinedQuery);
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('videoEmbeddable', 'true');
    searchUrl.searchParams.set('maxResults', String(Math.min(Number(maxResults) || 9, 12)));
    searchUrl.searchParams.set('key', apiKey);

    const searchRes = await fetch(searchUrl.toString());
    if (!searchRes.ok) {
      throw new HttpsError('internal', `YouTube search failed with status ${searchRes.status}`);
    }
    const searchJson = (await searchRes.json()) as {
      items?: Array<{ id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string; description?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } } }>;
    };

    const videoIds = (searchJson.items || []).map((i) => i.id?.videoId).filter(Boolean) as string[];
    const durationMap = new Map<string, string>();

    if (videoIds.length > 0) {
      const detailsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
      detailsUrl.searchParams.set('part', 'contentDetails');
      detailsUrl.searchParams.set('id', videoIds.join(','));
      detailsUrl.searchParams.set('key', apiKey);
      const detRes = await fetch(detailsUrl.toString());
      if (detRes.ok) {
        const detJson = (await detRes.json()) as {
          items?: Array<{ id?: string; contentDetails?: { duration?: string } }>;
        };
        for (const item of detJson.items || []) {
          if (item.id && item.contentDetails?.duration) {
            durationMap.set(item.id, item.contentDetails.duration);
          }
        }
      }
    }

    const videos = (searchJson.items || [])
      .filter((i) => i.id?.videoId)
      .map((i) => {
        const id = i.id!.videoId!;
        return {
          id,
          title: i.snippet?.title || 'Educational Lecture',
          channelName: i.snippet?.channelTitle || 'YouTube Educator',
          thumbnail: i.snippet?.thumbnails?.high?.url || i.snippet?.thumbnails?.medium?.url || '',
          duration: durationMap.get(id) || 'PT15M',
          url: `https://www.youtube.com/watch?v=${id}`,
          embedUrl: `https://www.youtube.com/embed/${id}`,
          language,
          difficulty,
          description: i.snippet?.description || '',
          isDemo: false,
        };
      });

    return { videos };
  }
);
