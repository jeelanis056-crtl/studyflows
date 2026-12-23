import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  User,
  Sparkles,
  AlertCircle,
  Info,
  Smartphone,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
  Copy,
  Check,
  CheckCircle2,
  MailCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { Button } from '../ui/Button';
import { Mascot } from '../ui/Mascot';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+971', label: 'AE +971' },
];

const RECAPTCHA_ID = 'studyai-recaptcha-container';

function createSixDigitOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

export function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    refreshEmailVerified,
    verificationEmailSent,
    clearVerificationStatus,
    sendPhoneOtp,
    verifyPhoneOtp,
    resetPhoneOtp,
    pendingPhone,
    isDemoOtp,
    continueInDemo,
    authError,
    clearAuthError,
  } = useAuth();

  const [authTab, setAuthTab] = useState<'email' | 'phone'>('email');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Email verification + Email 6-digit OTP state
  const [verifyScreenEmail, setVerifyScreenEmail] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [emailOtpCode, setEmailOtpCode] = useState<string | null>(null);
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [emailOtpVerified, setEmailOtpVerified] = useState(false);

  // Phone OTP state
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [generatedDemoOtp, setGeneratedDemoOtp] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const handleClose = () => {
    resetPhoneOtp();
    clearVerificationStatus();
    setVerifyScreenEmail(null);
    setVerifyMsg(null);
    setEmailOtpCode(null);
    setEmailOtpInput('');
    setEmailOtpVerified(false);
    setGeneratedDemoOtp(null);
    setDemoNotice(null);
    setOtpDigits(['', '', '', '', '', '']);
    setAuthModalOpen(false);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setVerifyMsg(null);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        const res = await signUpWithEmail(name, email, password);
        if (res.verificationSent) {
          setVerifyScreenEmail(res.email);
          setResendTimer(30);
          setVerifyMsg('Verification link sent to your inbox! Also check Spam/Promotions.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendEmail = async () => {
    setSubmitting(true);
    setVerifyMsg(null);
    try {
      const ok = await resendVerificationEmail();
      if (ok) {
        setResendTimer(30);
        setVerifyMsg('Fresh verification email sent! Open the link in your inbox.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerified = async () => {
    setSubmitting(true);
    try {
      const isVerified = await refreshEmailVerified();
      if (isVerified) {
        setVerifyMsg('Email verified successfully! Welcome to StudyFlow AI.');
        setTimeout(() => handleClose(), 900);
      } else {
        setVerifyMsg('Not verified yet — click the link inside your email inbox, then check again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateEmailOtp = () => {
    const code = createSixDigitOtp();
    setEmailOtpCode(code);
    setEmailOtpInput('');
    setEmailOtpVerified(false);
    setVerifyMsg('Generated a 6-digit verification OTP code.');
  };

  const handleVerifyEmailOtp = () => {
    if (!emailOtpCode) return;
    if (emailOtpInput.replace(/\D/g, '') === emailOtpCode) {
      setEmailOtpVerified(true);
      setVerifyMsg('OTP verified! You can continue to StudyFlow AI.');
      setTimeout(() => handleClose(), 900);
    } else {
      setVerifyMsg('Incorrect 6-digit OTP code. Please try again.');
    }
  };

  const handleSendOtp = async (forceDemo = false) => {
    const cleanDigits = phoneInput.replace(/\D/g, '');
    if (cleanDigits.length < 7) {
      setDemoNotice(null);
      await sendPhoneOtp(cleanDigits, RECAPTCHA_ID, forceDemo);
      return;
    }
    setSubmitting(true);
    setDemoNotice(null);
    setOtpDigits(['', '', '', '', '', '']);
    try {
      const outcome = await sendPhoneOtp(`${countryCode}${cleanDigits}`, RECAPTCHA_ID, forceDemo);
      if (outcome.sent) {
        setResendTimer(30);
        setGeneratedDemoOtp(outcome.demoOtp || null);
        if (outcome.isDemo && outcome.demoOtp) {
          setDemoNotice(outcome.reason || 'Demo OTP generated for testing.');
        }
        setTimeout(() => digitRefs.current[0]?.focus(), 120);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await verifyPhoneOtp(otpDigits.join(''));
      if (ok) {
        setGeneratedDemoOtp(null);
        setDemoNotice(null);
        setOtpDigits(['', '', '', '', '', '']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    if (digit && idx < 5) {
      digitRefs.current[idx + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      digitRefs.current[idx - 1]?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtpDigits(next);
    digitRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setOtpDigits(code.split(''));
    setEmailOtpInput(code);
    setCopiedOtp(true);
    setTimeout(() => setCopiedOtp(false), 1800);
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#071A3D]/75 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#071A3D] rounded-3xl p-6 shadow-2xl border border-[#123B85]/20 dark:border-white/20 max-h-[92vh] overflow-y-auto"
          >
            {/* Invisible Firebase reCAPTCHA anchor */}
            <div id={RECAPTCHA_ID} />

            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[#EFF6FF] dark:hover:bg-white/10 text-[#123B85] dark:text-white"
              aria-label="Close sign in dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center mb-4">
              <Mascot size="sm" mood={pendingPhone || verifyScreenEmail || emailOtpVerified ? 'celebrating' : 'happy'} />
              <h2 className="font-display text-2xl font-extrabold mt-2 text-[#071A3D] dark:text-white">
                {verifyScreenEmail ? (
                  <>Verify <span className="text-[#2563EB] dark:text-blue-200">Your Email</span></>
                ) : authTab === 'phone' ? (
                  <>Phone <span className="text-[#2563EB] dark:text-blue-200">OTP Login</span></>
                ) : (
                  <>Welcome <span className="text-[#2563EB] dark:text-blue-200">{mode === 'login' ? 'Back' : 'to StudyFlow AI'}</span></>
                )}
              </h2>
              <p className="text-xs text-[#123B85]/80 dark:text-blue-100/80 mt-1">
                {verifyScreenEmail
                  ? `Confirm ${verifyScreenEmail} using the email link or 6-digit OTP below.`
                  : authTab === 'phone'
                    ? 'Generate a secure 6-digit OTP to verify your mobile number.'
                    : 'Sign in to save your PDFs, AI chats, XP & study plan.'}
              </p>
            </div>

            {/* Email Verification Screen (sent via real free Firebase sendEmailVerification!) */}
            {verifyScreenEmail ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#2563EB]/30 bg-[#EFF6FF] dark:bg-[#123B85]/45 p-4 text-center space-y-2">
                  <MailCheck className="w-9 h-9 text-[#123B85] dark:text-white mx-auto" />
                  <p className="text-xs font-bold text-[#071A3D] dark:text-white">
                    {verificationEmailSent ? 'Verification email sent!' : 'Verify your email address'}
                  </p>
                  <p className="text-[11px] text-[#123B85] dark:text-blue-100">
                    {verifyMsg || `Open your inbox for ${verifyScreenEmail} and click the verification link.`}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button onClick={handleCheckVerified} loading={submitting} icon={<CheckCircle2 className="w-4 h-4" />}>
                    I Verified
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={handleResendEmail}
                    disabled={resendTimer > 0}
                    icon={<RefreshCw className="w-4 h-4" />}
                  >
                    {resendTimer > 0 ? `Resend (${resendTimer}s)` : 'Resend Mail'}
                  </Button>
                </div>

                {/* Built-in 6-digit Email OTP Generator */}
                <div className="pt-3 border-t border-[#123B85]/15 dark:border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#071A3D] dark:text-white">
                      Or Verify with 6-Digit OTP
                    </span>
                    <button
                      type="button"
                      onClick={handleGenerateEmailOtp}
                      className="text-xs font-bold text-[#2563EB] dark:text-white underline underline-offset-2"
                    >
                      {emailOtpCode ? 'New OTP' : 'Generate OTP'}
                    </button>
                  </div>

                  {emailOtpCode && (
                    <>
                      <div className="rounded-xl border border-[#123B85]/25 bg-[#EFF6FF] dark:bg-[#123B85]/50 p-3 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#123B85] dark:text-blue-200">
                            Generated OTP (Demo Test)
                          </div>
                          <div className="font-mono text-2xl font-extrabold tracking-[0.26em] text-[#071A3D] dark:text-white">
                            {emailOtpCode}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCode(emailOtpCode)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#123B85] text-white hover:bg-[#2563EB]"
                        >
                          {copiedOtp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedOtp ? 'Filled' : 'Auto-Fill'}
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          inputMode="numeric"
                          value={emailOtpInput}
                          onChange={(e) => setEmailOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="Enter 6-digit OTP"
                          className="flex-1 rounded-xl px-3.5 py-2 text-sm font-mono font-bold tracking-widest bg-[#F4F7FC] dark:bg-[#123B85]/40 text-[#071A3D] dark:text-white border border-[#123B85]/20 dark:border-white/20 outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                        <Button type="button" onClick={handleVerifyEmailOtp} icon={<ShieldCheck className="w-4 h-4" />}>
                          Verify
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full text-center text-xs font-semibold text-[#123B85] dark:text-blue-100 hover:underline pt-1"
                >
                  Continue to Dashboard →
                </button>
              </div>
            ) : (
              <>
                {/* Auth Method Switcher */}
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4F7FC] dark:bg-[#123B85]/40 border border-[#123B85]/15 dark:border-white/15 mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      clearAuthError();
                      setAuthTab('email');
                    }}
                    className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                      authTab === 'email'
                        ? 'bg-[#123B85] text-white shadow'
                        : 'text-[#123B85] dark:text-blue-100 hover:bg-[#EFF6FF] dark:hover:bg-white/10'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" /> Google / Email
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAuthError();
                      setAuthTab('phone');
                    }}
                    className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                      authTab === 'phone'
                        ? 'bg-[#123B85] text-white shadow'
                        : 'text-[#123B85] dark:text-blue-100 hover:bg-[#EFF6FF] dark:hover:bg-white/10'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Phone OTP
                  </button>
                </div>

                {authError && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl border border-[#123B85]/35 bg-[#EFF6FF] dark:bg-[#123B85]/60 p-3 text-xs text-[#071A3D] dark:text-white">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#123B85] dark:text-white" />
                    <span>{authError}</span>
                  </div>
                )}

                {authTab === 'phone' ? (
                  <div className="space-y-4">
                    {!pendingPhone ? (
                      <>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-[#071A3D] dark:text-white block">
                            Mobile Number
                          </label>
                          <div className="flex gap-2">
                            <select
                              value={countryCode}
                              onChange={(e) => setCountryCode(e.target.value)}
                              className="rounded-xl px-2.5 py-2.5 text-xs font-semibold bg-[#F4F7FC] dark:bg-[#123B85]/50 text-[#071A3D] dark:text-white border border-[#123B85]/20 dark:border-white/20 outline-none"
                            >
                              {COUNTRY_CODES.map((c) => (
                                <option key={c.code} value={c.code} className="bg-[#071A3D] text-white">
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <div className="relative flex-1">
                              <Smartphone className="w-4 h-4 absolute left-3 top-3 text-[#123B85]/60 dark:text-blue-200" />
                              <input
                                type="tel"
                                value={phoneInput}
                                onChange={(e) => setPhoneInput(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12))}
                                placeholder="98765 43210"
                                className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm font-medium bg-[#F4F7FC] dark:bg-[#123B85]/50 text-[#071A3D] dark:text-white border border-[#123B85]/20 dark:border-white/20 outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                              />
                            </div>
                          </div>
                        </div>

                        <Button
                          type="button"
                          loading={submitting}
                          onClick={() => handleSendOtp(false)}
                          className="w-full"
                          icon={<ShieldCheck className="w-4 h-4" />}
                        >
                          Generate &amp; Send OTP
                        </Button>

                        <div className="flex items-start gap-2 rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] dark:bg-[#123B85]/45 p-3 text-[11px] text-[#071A3D] dark:text-blue-100">
                          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB] dark:text-white" />
                          <div className="space-y-1.5">
                            <p>Want to test immediately without SMS billing? Generate an instant <strong>Demo 6-Digit OTP</strong>.</p>
                            <button
                              type="button"
                              onClick={() => handleSendOtp(true)}
                              className="inline-flex items-center gap-1 font-bold text-[#123B85] dark:text-white underline underline-offset-2"
                            >
                              <Sparkles className="w-3 h-3" /> Generate Demo OTP
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div className="flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              resetPhoneOtp();
                              setGeneratedDemoOtp(null);
                              setDemoNotice(null);
                              setOtpDigits(['', '', '', '', '', '']);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-white hover:underline"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" /> Change number
                          </button>
                          <span className="font-mono font-semibold text-[#071A3D] dark:text-blue-100">{pendingPhone}</span>
                        </div>

                        {isDemoOtp && generatedDemoOtp && (
                          <div className="rounded-xl border border-[#123B85]/30 bg-[#EFF6FF] dark:bg-[#123B85]/60 p-3 flex items-center justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#123B85] dark:text-blue-200">
                                {demoNotice ? 'Demo Test OTP' : 'Local Test OTP'}
                              </div>
                              <div className="font-mono text-2xl font-extrabold tracking-[0.28em] text-[#071A3D] dark:text-white mt-0.5">
                                {generatedDemoOtp}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyCode(generatedDemoOtp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#123B85] text-white hover:bg-[#2563EB] transition-colors shrink-0"
                            >
                              {copiedOtp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              {copiedOtp ? 'Filled!' : 'Auto-Fill'}
                            </button>
                          </div>
                        )}

                        <div>
                          <label className="text-xs font-semibold text-[#071A3D] dark:text-white block mb-2 text-center">
                            Enter 6-Digit Verification Code
                          </label>
                          <div className="grid grid-cols-6 gap-2">
                            {otpDigits.map((d, idx) => (
                              <input
                                key={idx}
                                ref={(el) => {
                                  digitRefs.current[idx] = el;
                                }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={d}
                                onChange={(e) => handleDigitChange(idx, e.target.value)}
                                onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                                onPaste={handlePasteOtp}
                                className="h-12 text-center font-mono text-xl font-extrabold rounded-xl bg-[#F4F7FC] dark:bg-[#123B85]/50 text-[#071A3D] dark:text-white border-2 border-[#123B85]/20 dark:border-white/20 focus:border-[#2563EB] outline-none transition-colors"
                              />
                            ))}
                          </div>
                        </div>

                        <Button type="submit" loading={submitting} className="w-full" icon={<ShieldCheck className="w-4 h-4" />}>
                          Verify OTP &amp; Sign In
                        </Button>

                        <div className="flex items-center justify-center text-xs">
                          {resendTimer > 0 ? (
                            <span className="text-[#123B85]/75 dark:text-blue-200">
                              Resend OTP available in <strong className="font-mono">{resendTimer}s</strong>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendOtp(isDemoOtp)}
                              className="inline-flex items-center gap-1 font-bold text-[#2563EB] dark:text-white hover:underline"
                            >
                              <RefreshCw className="w-3.5 h-3.5" /> Resend New OTP
                            </button>
                          )}
                        </div>
                      </form>
                    )}
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={signInWithGoogle}
                      className="w-full mb-4 flex items-center justify-center gap-2.5 rounded-xl py-2.5 text-sm font-semibold bg-[#F4F7FC] dark:bg-[#123B85]/60 text-[#071A3D] dark:text-white border border-[#123B85]/15 dark:border-white/20 hover:bg-[#EFF6FF] dark:hover:bg-[#123B85] transition-colors"
                    >
                      <Mail className="w-4 h-4 text-[#2563EB] dark:text-white" />
                      {isFirebaseConfigured ? 'Continue with Google' : 'Continue with Google (Demo)'}
                    </button>

                    <div className="relative my-4 flex items-center justify-center gap-3">
                      <div className="h-px flex-1 bg-[#123B85]/15 dark:bg-white/15" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#123B85]/60 dark:text-blue-200 whitespace-nowrap">
                        Or Email
                      </span>
                      <div className="h-px flex-1 bg-[#123B85]/15 dark:bg-white/15" />
                    </div>

                    <form onSubmit={handleEmailSubmit} className="space-y-3">
                      {mode === 'signup' && (
                        <div className="relative">
                          <User className="w-4 h-4 absolute left-3 top-3 text-[#123B85]/60 dark:text-blue-200" />
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Student Full Name"
                            className="w-full rounded-xl pl-10 pr-3 py-2.5 text-sm bg-[#F4F7FC] dark:bg-[#123B85]/50 text-[#071A3D] dark:text-white border border-[#123B85]/15 dark:border-white/20 outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                          />
                        </div>
                      )}
                      <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3 top-3 text-[#123B85]/60 dark:text-blue-200" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="kuruvakarthik777@gmail.com"
                          className="w-full rounded-xl pl-10 pr-3 py-2.5 text-sm bg-[#F4F7FC] dark:bg-[#123B85]/50 text-[#071A3D] dark:text-white border border-[#123B85]/15 dark:border-white/20 outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                        />
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 absolute left-3 top-3 text-[#123B85]/60 dark:text-blue-200" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password (min 6 characters)"
                          className="w-full rounded-xl pl-10 pr-3 py-2.5 text-sm bg-[#F4F7FC] dark:bg-[#123B85]/50 text-[#071A3D] dark:text-white border border-[#123B85]/15 dark:border-white/20 outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                        />
                      </div>
                      <Button type="submit" loading={submitting} className="w-full">
                        {mode === 'login' ? 'Sign In' : 'Create Account & Send Verification Mail'}
                      </Button>
                    </form>

                    {/* Direct shortcut to verify email / generate email OTP */}
                    <div className="mt-3 pt-3 border-t border-[#123B85]/10 dark:border-white/15 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          clearAuthError();
                          setMode(mode === 'login' ? 'signup' : 'login');
                        }}
                        className="text-[#2563EB] dark:text-white font-semibold hover:underline"
                      >
                        {mode === 'login' ? 'New? Sign up & Verify' : 'Already registered? Sign in'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const targetEmail = email.trim() || 'kuruvakarthik777@gmail.com';
                          setVerifyScreenEmail(targetEmail);
                          handleGenerateEmailOtp();
                        }}
                        className="inline-flex items-center gap-1 font-bold text-[#123B85] dark:text-blue-100 hover:underline"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Email OTP
                      </button>
                    </div>

                    <div className="mt-2 flex justify-center">
                      <button
                        type="button"
                        onClick={continueInDemo}
                        className="inline-flex items-center gap-1 text-[11px] text-[#123B85]/70 dark:text-blue-200 hover:text-[#2563EB]"
                      >
                        <Sparkles className="w-3 h-3" /> Try Demo
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
