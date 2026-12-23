# StudyFlow AI — Firebase, Gemini API & YouTube Data API Setup Guide

StudyFlow AI works immediately out of the box in **clearly labelled Demo Mode** so you can explore every single feature without waiting for API keys. Follow these steps to connect live Firebase, Gemini AI, and YouTube Data API services.

## 1. Create a Firebase Project
1. Go to the Firebase Console and create a new project named `StudyFlow AI`.
2. Enable **Authentication** → Sign-in methods:
   - **Google**
   - **Email/Password**
3. Enable **Cloud Firestore** (Production mode).
4. Enable **Cloud Storage** for PDF uploads.
5. Upgrade to the **Blaze (Pay-as-you-go)** plan to deploy Cloud Functions (required for securely storing `GEMINI_API_KEY` and `YOUTUBE_API_KEY` on the server).

## 2. Configure Frontend Environment Variables
Copy `.env.example` to `.env` and fill in your public Firebase Web App config:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_FUNCTIONS_REGION=us-central1
```

## 3. Store Sensitive API Keys on Firebase Cloud Functions
Never put Gemini or YouTube API keys in `.env` or frontend code! Set them as Firebase Secrets:
```bash
npm install -g firebase-tools
firebase login
firebase use <your-project-id>

firebase functions:secrets:set GEMINI_API_KEY
firebase functions:secrets:set YOUTUBE_API_KEY

# Optional: Real SMS OTP Delivery (choose Fast2SMS for India +91 OR Twilio for global)
firebase functions:secrets:set FAST2SMS_API_KEY
# OR:
firebase functions:secrets:set TWILIO_ACCOUNT_SID
firebase functions:secrets:set TWILIO_AUTH_TOKEN
firebase functions:secrets:set TWILIO_PHONE_NUMBER
```

## 4. Install Functions Dependencies & Deploy
```bash
cd functions
npm install
cd ..
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

## 5. Build & Deploy Frontend Hosting
```bash
npm run build
firebase deploy --only hosting
```

## Security Architecture
- All user data lives under `/users/{uid}/...` protected by `firestore.rules`.
- Uploaded PDFs and past papers live under `/users/{uid}/pdfs/...` and `/users/{uid}/past-papers/...` protected by `storage.rules` (25MB limit, MIME checks).
- Gemini AI (`gemini-4-hydrogen` via `@google/genai` Interactions API) and YouTube Data API v3 are called strictly from authenticated Firebase Cloud Functions.
