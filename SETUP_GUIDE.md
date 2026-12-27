# Madrasa Al Shaikh Mahfooz Qasmi — Firebase Backend & Deployment Setup Guide

This application is built as a **full-stack React + Firebase platform** (no fake frontend-only records or hardcoded statistics). Follow the steps below to connect your live Firebase project.

---

## 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `madrasa-shaikh-mahfooz-qasmi`).
2. Enable **Authentication** → **Sign-in method** → **Email/Password**.
3. Create **Cloud Firestore** database (select `asia-south1` / Mumbai for lowest latency in Maharashtra, India).
4. Enable **Firebase Storage**.

---

## 2. Configure Frontend Environment Variables
1. In Firebase Console → **Project Settings** → **Your apps** → Add **Web App** (`</>`).
2. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
3. Fill in your Firebase values in `.env`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

---

## 3. Deploy Firestore & Storage Security Rules
All security rules and composite indexes are already written in:
- `firestore.rules`
- `firestore.indexes.json`
- `storage.rules`
- `firebase.json`

Deploy them using Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
firebase use --add   # select your Firebase project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## 4. Provision the First Authorized Admin Account
Because this platform has **no hardcoded admin passwords**, create your first Admin account directly in Firebase Console:
1. Open **Firebase Console → Authentication → Users → Add User** with your official Admin email and strong password.
2. Copy the generated **User UID**.
3. Open **Firestore Database → Start collection → `users`**, and create a document with **Document ID = `<that UID>`**:
   ```json
   {
     "role": "admin",
     "name": "Principal / Admin",
     "email": "your-admin-email@example.com",
     "phone": "",
     "active": true,
     "linkedStudentIds": [],
     "assignedClasses": []
   }
   ```
4. Sign in at `/admin/login`. From inside the Admin Dashboard, you can then:
   - Add **Educational Programs** (Nazira, Hifz, Alimiyat, etc.)
   - Update **Website Content & Contact Details**
   - Review **Online Admissions** and convert approved applicants into permanent **`MSMQ-2026-XXXX`** Student IDs
   - Create **Parent** and **Teacher** login accounts directly from the Admin Dashboard
   - Upload **Gallery** items, **Announcements**, **Attendance**, **Progress**, **Exam Results**, and **Private Learning Videos**
   - Click **Sync Public Homepage Stats** anytime (also runs automatically when students/teachers/programs change).

---

## 5. Build & Deploy to Production
```bash
npm run build
firebase deploy --only hosting
```
