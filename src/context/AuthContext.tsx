import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  reload,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithCustomToken,
  signOut as firebaseSignOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { DEMO_USER } from '../lib/demoData';
import type { UserProfile } from '../types';

export interface SendOtpOutcome {
  sent: boolean;
  isDemo: boolean;
  demoOtp?: string;
  formattedPhone: string;
  reason?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<{ verificationSent: boolean; email: string }>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshEmailVerified: () => Promise<boolean>;
  verificationEmailSent: boolean;
  clearVerificationStatus: () => void;
  sendPhoneOtp: (phone: string, containerId: string, forceDemo?: boolean) => Promise<SendOtpOutcome>;
  verifyPhoneOtp: (code: string) => Promise<boolean>;
  resetPhoneOtp: () => void;
  pendingPhone: string | null;
  isDemoOtp: boolean;
  signOut: () => Promise<void>;
  continueInDemo: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  awardXp: (amount: number, minutesStudied?: number) => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function formatNameFromEmail(email?: string | null): string {
  if (!email) return '';
  const local = email.split('@')[0] || '';
  const cleaned = local
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, '')
    .trim();
  if (!cleaned) return '';
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function resolveDisplayName(fbUser: { displayName?: string | null; email?: string | null; phoneNumber?: string | null }): string {
  const fromProfile = fbUser.displayName?.trim();
  if (fromProfile && fromProfile.toLowerCase() !== 'student') return fromProfile;
  const fromEmail = formatNameFromEmail(fbUser.email);
  if (fromEmail) return fromEmail;
  if (fbUser.phoneNumber) return `Student (${fbUser.phoneNumber.slice(-4)})`;
  return 'Student';
}

function generateSixDigitOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);

  // Phone OTP state
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);
  const [isDemoOtp, setIsDemoOtp] = useState(false);
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const demoOtpRef = useRef<{ code: string; expiresAt: number; phone: string } | null>(null);
  const cloudSmsPhoneRef = useRef<string | null>(null);

  const loadOrCreateFirestoreProfile = async (fbUser: User): Promise<UserProfile> => {
    const fallbackName = resolveDisplayName(fbUser);
    if (!db) {
      return {
        ...DEMO_USER,
        uid: fbUser.uid,
        displayName: fallbackName,
        email: fbUser.email || '',
        phoneNumber: fbUser.phoneNumber || undefined,
        isDemo: false,
      };
    }

    const ref = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        ...DEMO_USER,
        ...data,
        uid: fbUser.uid,
        displayName: (data.displayName as string) || fallbackName,
        email: (data.email as string) || fbUser.email || '',
        emailVerified: fbUser.emailVerified,
        phoneNumber: (data.phoneNumber as string | undefined) || fbUser.phoneNumber || undefined,
        photoURL: fbUser.photoURL || (data.photoURL as string | undefined),
        isDemo: false,
      };
    }

    const freshProfile: UserProfile = {
      ...DEMO_USER,
      uid: fbUser.uid,
      displayName: fallbackName,
      email: fbUser.email || '',
      emailVerified: fbUser.emailVerified,
      phoneNumber: fbUser.phoneNumber || undefined,
      photoURL: fbUser.photoURL || undefined,
      xp: 0,
      level: 1,
      streak: 1,
      bestStreak: 1,
      studiedMinutesToday: 0,
      isDemo: false,
    };

    try {
      await setDoc(ref, {
        uid: freshProfile.uid,
        displayName: freshProfile.displayName,
        ...(freshProfile.email ? { email: freshProfile.email } : {}),
        ...(freshProfile.phoneNumber ? { phoneNumber: freshProfile.phoneNumber } : {}),
        ...(freshProfile.photoURL ? { photoURL: freshProfile.photoURL } : {}),
        xp: freshProfile.xp,
        level: freshProfile.level,
        streak: freshProfile.streak,
        bestStreak: freshProfile.bestStreak,
        dailyGoalMinutes: freshProfile.dailyGoalMinutes,
        studiedMinutesToday: freshProfile.studiedMinutesToday,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Firestore profile create skipped (rules/db may not be deployed yet):', err);
    }

    return freshProfile;
  };

  useEffect(() => {
    const savedDemo = localStorage.getItem('studyai-demo-user');
    if (!isFirebaseConfigured || !auth) {
      setUser(savedDemo ? JSON.parse(savedDemo) : DEMO_USER);
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await loadOrCreateFirestoreProfile(fbUser);
          setUser(profile);
        } catch (err) {
          console.warn('Firestore profile sync skipped (deploy firestore.rules to enable cloud sync):', err);
          setUser({
            ...DEMO_USER,
            uid: fbUser.uid,
            displayName: resolveDisplayName(fbUser),
            email: fbUser.email || '',
            phoneNumber: fbUser.phoneNumber || undefined,
            isDemo: false,
          });
        }
      } else {
        setUser(savedDemo ? JSON.parse(savedDemo) : DEMO_USER);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const persistDemo = (next: UserProfile) => {
    localStorage.setItem('studyai-demo-user', JSON.stringify(next));
  };

  const clearRecaptcha = (containerId = 'studyai-recaptcha-container') => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      recaptchaRef.current = null;
    }
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = '';
    }
  };

  const resetPhoneOtp = () => {
    setPendingPhone(null);
    setIsDemoOtp(false);
    confirmationRef.current = null;
    demoOtpRef.current = null;
    cloudSmsPhoneRef.current = null;
    setAuthError(null);
    clearRecaptcha();
  };

  const startDemoOtp = (formattedPhone: string, reason?: string): SendOtpOutcome => {
    const code = generateSixDigitOtp();
    demoOtpRef.current = { code, expiresAt: Date.now() + 5 * 60 * 1000, phone: formattedPhone };
    setPendingPhone(formattedPhone);
    setIsDemoOtp(true);
    confirmationRef.current = null;
    return { sent: true, isDemo: true, demoOtp: code, formattedPhone, reason };
  };

  const sendPhoneOtp = async (
    rawPhone: string,
    containerId: string,
    forceDemo = false
  ): Promise<SendOtpOutcome> => {
    setAuthError(null);
    const cleaned = rawPhone.replace(/[^\d+]/g, '');
    const formattedPhone = cleaned.startsWith('+') ? cleaned : `+91${cleaned}`;

    if (!/^\+[1-9]\d{9,14}$/.test(formattedPhone)) {
      const msg = 'Enter a valid mobile number with country code (e.g., +91 9876543210).';
      setAuthError(msg);
      return { sent: false, isDemo: false, formattedPhone, reason: msg };
    }

    if (forceDemo || !isFirebaseConfigured || !auth) {
      return startDemoOtp(
        formattedPhone,
        forceDemo ? 'Demo OTP generated for instant local testing.' : 'Firebase is not configured — using Demo OTP.'
      );
    }

    // Primary: Firebase Native Phone Authentication (Phone is enabled in Firebase Console — 10 real SMS/day free!)
    try {
      clearRecaptcha(containerId);
      const hostContainer = document.getElementById(containerId);
      if (!hostContainer) {
        throw new Error('Verification widget container missing. Please reopen the sign-in modal.');
      }
      // Mount into a fresh child node so reCAPTCHA never throws "already been rendered in this element"
      const freshSlot = document.createElement('div');
      freshSlot.id = `${containerId}-${Date.now()}`;
      hostContainer.appendChild(freshSlot);

      const verifier = new RecaptchaVerifier(auth, freshSlot, {
        size: 'invisible',
      });
      recaptchaRef.current = verifier;
      await verifier.render();
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      confirmationRef.current = result;
      cloudSmsPhoneRef.current = null;
      demoOtpRef.current = null;
      setIsDemoOtp(false);
      setPendingPhone(formattedPhone);
      return { sent: true, isDemo: false, formattedPhone };
    } catch (err: unknown) {
      clearRecaptcha(containerId);
      const code = (err as { code?: string })?.code || '';
      // If Firebase Spark plan blocks live carrier SMS, smoothly issue a clearly-labelled Demo Test OTP
      // so the user is never stuck — while explaining how to enable real SMS in Firebase Console.
      if (code === 'auth/billing-not-enabled') {
        return startDemoOtp(
          formattedPhone,
          'Firebase Spark plan requires billing (Blaze) for real SMS or test phone numbers in Console. Using a Demo Test OTP right now!'
        );
      }
      if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/quota-exceeded' ||
        code === 'auth/too-many-requests' ||
        code === 'auth/unauthorized-domain' ||
        code === 'auth/captcha-check-failed' ||
        code === 'auth/invalid-app-credential' ||
        code === 'auth/invalid-phone-number'
      ) {
        const hint =
          code === 'auth/quota-exceeded'
            ? 'Daily SMS quota (10/day) reached on Firebase free tier. Add a billing account or use Firebase test phone numbers.'
            : code === 'auth/too-many-requests'
              ? 'Too many SMS attempts for this number right now. Wait a few minutes or add it as a Firebase test number.'
              : code === 'auth/invalid-phone-number'
                ? 'Invalid phone number format. Double-check the country code and 10 digits.'
                : code === 'auth/operation-not-allowed'
                  ? 'Phone Sign-In is not enabled for this region in Firebase Console (check Authentication → Settings → SMS region policy).'
                  : code === 'auth/unauthorized-domain'
                    ? `Domain "${window.location.hostname}" is not authorized in Firebase Console.`
                    : 'reCAPTCHA / app verification failed. Make sure you are on http://localhost:5173/ and disable ad-blockers for Google reCAPTCHA.';
        setAuthError(hint);
        return { sent: false, isDemo: false, formattedPhone, reason: hint };
      }
      const msg = err instanceof Error ? err.message : 'Failed to send OTP SMS.';
      setAuthError(msg);
      return { sent: false, isDemo: false, formattedPhone, reason: msg };
    }
  };

  const verifyPhoneOtp = async (code: string): Promise<boolean> => {
    setAuthError(null);
    const trimmed = code.replace(/\D/g, '');
    if (trimmed.length !== 6) {
      setAuthError('Please enter the complete 6-digit OTP code.');
      return false;
    }

    if (isDemoOtp && demoOtpRef.current) {
      if (Date.now() > demoOtpRef.current.expiresAt) {
        setAuthError('This OTP has expired. Click "Resend OTP" to generate a new code.');
        return false;
      }
      if (trimmed !== demoOtpRef.current.code) {
        setAuthError('Incorrect OTP code. Please check the 6 digits and try again.');
        return false;
      }
      const next: UserProfile = {
        ...DEMO_USER,
        displayName: `Student (${demoOtpRef.current.phone.slice(-4)})`,
        email: '',
        phoneNumber: demoOtpRef.current.phone,
        isDemo: true,
      };
      setUser(next);
      persistDemo(next);
      resetPhoneOtp();
      setAuthModalOpen(false);
      return true;
    }

    // Verify via custom Real SMS Cloud Function (Fast2SMS / Twilio)
    if (cloudSmsPhoneRef.current && functions && auth) {
      try {
        const verifyCloudOtp = httpsCallable<
          { phoneNumber: string; code: string },
          { verified: boolean; customToken: string }
        >(functions, 'verifySmsOtp');
        const res = await verifyCloudOtp({ phoneNumber: cloudSmsPhoneRef.current, code: trimmed });
        if (res.data?.verified && res.data?.customToken) {
          await signInWithCustomToken(auth, res.data.customToken);
          resetPhoneOtp();
          setAuthModalOpen(false);
          return true;
        }
      } catch (err: unknown) {
        setAuthError(err instanceof Error ? err.message : 'Invalid or expired OTP code.');
        return false;
      }
    }

    if (!confirmationRef.current) {
      setAuthError('No active OTP request found. Please generate a new OTP first.');
      return false;
    }

    try {
      await confirmationRef.current.confirm(trimmed);
      resetPhoneOtp();
      setAuthModalOpen(false);
      return true;
    } catch (err: unknown) {
      const codeErr = (err as { code?: string })?.code;
      setAuthError(
        codeErr === 'auth/invalid-verification-code'
          ? 'Invalid OTP code. Please double-check the SMS and try again.'
          : codeErr === 'auth/code-expired'
            ? 'This OTP code expired. Request a new OTP.'
            : err instanceof Error
              ? err.message
              : 'OTP verification failed.'
      );
      return false;
    }
  };

  const signInWithGoogle = async () => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      const next: UserProfile = {
        ...DEMO_USER,
        displayName: 'Student',
        email: 'kuruvakarthik777@gmail.com',
        isDemo: true,
      };
      setUser(next);
      persistDemo(next);
      setAuthModalOpen(false);
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setAuthError(
          `Domain "${host}" is not authorized in Firebase yet. Open http://localhost:5173/ or add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before finishing. Please try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      }
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    if (!email.includes('@') || password.length < 6) {
      setAuthError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    if (!isFirebaseConfigured || !auth) {
      const next: UserProfile = { ...DEMO_USER, email, displayName: formatNameFromEmail(email) || 'Student' };
      setUser(next);
      persistDemo(next);
      setAuthModalOpen(false);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setAuthModalOpen(false);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Email sign-in failed.');
    }
  };

  const signUpWithEmail = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ verificationSent: boolean; email: string }> => {
    setAuthError(null);
    if (name.trim().length < 2 || !email.includes('@') || password.length < 6) {
      setAuthError('Please enter your name, a valid email, and password (6+ chars).');
      return { verificationSent: false, email };
    }
    if (!isFirebaseConfigured || !auth) {
      const next: UserProfile = {
        ...DEMO_USER,
        displayName: name.trim(),
        email,
        emailVerified: false,
        xp: 100,
        level: 1,
        streak: 1,
      };
      setUser(next);
      persistDemo(next);
      setVerificationEmailSent(true);
      return { verificationSent: true, email };
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name.trim() });
      try {
        await sendEmailVerification(cred.user);
        setVerificationEmailSent(true);
      } catch (verErr) {
        console.warn('Could not send verification email:', verErr);
      }
      const profile = await loadOrCreateFirestoreProfile(cred.user);
      setUser(profile);
      return { verificationSent: true, email };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/email-already-in-use') {
        setAuthError('This email is already registered. Switch to Sign In instead.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method → Email/Password).');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Account creation failed.');
      }
      return { verificationSent: false, email };
    }
  };

  const resendVerificationEmail = async (): Promise<boolean> => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth?.currentUser) {
      setVerificationEmailSent(true);
      return true;
    }
    try {
      await sendEmailVerification(auth.currentUser);
      setVerificationEmailSent(true);
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setAuthError(
        code === 'auth/too-many-requests'
          ? 'Verification email was just sent. Please check your inbox/spam or wait a minute.'
          : err instanceof Error
            ? err.message
            : 'Could not send verification email.'
      );
      return false;
    }
  };

  const refreshEmailVerified = async (): Promise<boolean> => {
    if (!isFirebaseConfigured || !auth?.currentUser) {
      if (user) {
        const next = { ...user, emailVerified: true };
        setUser(next);
        persistDemo(next);
      }
      return true;
    }
    try {
      await reload(auth.currentUser);
      const verified = auth.currentUser.emailVerified;
      setUser((prev) => (prev ? { ...prev, emailVerified: verified } : prev));
      return verified;
    } catch {
      return false;
    }
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await firebaseSignOut(auth);
    }
    resetPhoneOtp();
    localStorage.removeItem('studyai-demo-user');
    setUser(DEMO_USER);
  };

  const continueInDemo = () => {
    setAuthError(null);
    resetPhoneOtp();
    const saved = localStorage.getItem('studyai-demo-user');
    setUser(saved ? JSON.parse(saved) : DEMO_USER);
    setAuthModalOpen(false);
  };

  const updateUserProfile = async (patch: Partial<UserProfile>) => {
    if (!user) return;
    const next = { ...user, ...patch };
    setUser(next);
    if (next.isDemo || !db) {
      persistDemo(next);
      return;
    }
    try {
      await setDoc(doc(db, 'users', next.uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
    } catch (err) {
      console.warn('Could not sync profile update to Firestore:', err);
    }
  };

  const awardXp = async (amount: number, minutesStudied = 0) => {
    if (!user) return;
    const newXp = user.xp + amount;
    const newLevel = Math.max(1, Math.floor(newXp / 450) + 1);
    const newMinutes = user.studiedMinutesToday + minutesStudied;
    await updateUserProfile({ xp: newXp, level: newLevel, studiedMinutesToday: newMinutes });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        setAuthModalOpen,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        refreshEmailVerified,
        verificationEmailSent,
        clearVerificationStatus: () => setVerificationEmailSent(false),
        sendPhoneOtp,
        verifyPhoneOtp,
        resetPhoneOtp,
        pendingPhone,
        isDemoOtp,
        signOut,
        continueInDemo,
        updateUserProfile,
        awardXp,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
