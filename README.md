# Readers Academy — standalone Firebase version

A complete institute management system for **Readers Academy**, built to deploy on
Vercel with **Firebase only** as the backend. No Muse server actions, no built-in
database — every record lives in Cloud Firestore, and every login uses Firebase
Authentication (Email/Password).

- Strict **Navy Blue `#142D50` and White `#FFFFFF`** only — no gold.
- **English + Urdu** with proper RTL layout (toggle in the header).
- Four role-based dashboards: **Admin, Student, Teacher, Parent**.
- **Monthly tests only** (no weekly tests). **Cash-only fees** (no payment gateway).
- Classes: Class 8th, 9th, 10th, Intermediate 1st/2nd Year, Graduation / BS 1st–4th Year
  (each starts with one section; add more sections later).
- Admissions with auto Student IDs (`RA-YYYY-0001…`) and Teacher IDs (`RT-YYYY-0001…`),
  attendance (student + teacher, parent absence alerts), monthly test schedules /
  syllabus / marks with auto % and grades, cash fee vouchers + receipts (printable),
  teacher salaries, timetables, homework with submissions + feedback, announcements,
  parent–teacher messaging, and academic / financial reports.

## Firebase project

Project: **readers-academy** (Spark plan).

Already done in Firebase Console:
- Authentication → Email/Password **enabled** (Email link / passwordless intentionally **off**).
- Firestore Database created: database ID `(default)`, location **asia-south1 (Mumbai)**,
  production mode, no scheduled backups.
- **Storage is intentionally skipped**: Cloud Storage now requires the Blaze plan
  (billing card). Photos are kept as a note/link on the student/teacher record
  instead of a Storage upload. The app never requires Storage.

Firestore rules: see `firestore.rules` — publish them in
Firebase Console → Firestore Database → Rules → Publish. They scope every
collection by role: students see only their own records, parents only linked
children, teachers only assigned classes, admin full access.

## 1. Run locally

```bash
cp .env.example .env
# Fill VITE_FIREBASE_API_KEY in .env from:
# Firebase Console > Project Settings > Your apps (Web) > firebaseConfig.apiKey
npm install
npm run dev        # http://localhost:5173
npm run build      # production build check (tsc + vite build)
```

First run in the app: click **Create Admin Account**, set the admin name, login
email and password (min 6 characters). There is no default password. Then, as
Admin, admit students and add teachers/parents — each login is created in
Firebase Auth (Email/Password) from the Admin dashboard, so the admin stays
signed in while creating accounts.

## 2. Push to GitHub — repo `ridayasir/readers-academy`

The repo already exists (public, `main`, only `README.md`). Push this code into it:

```bash
cd readers-academy-vercel
git init
git add .
git commit -m "Readers Academy — standalone Firebase version for Vercel"
git branch -M main
git remote add origin https://github.com/ridayasir/readers-academy.git
git push -u origin main
```

Do **not** commit `.env` (it is gitignored). Only `.env.example` belongs in git.

## 3. Deploy on Vercel

Vercel is already connected (team `justme`, Hobby plan). Deploy from the repo:

- Vercel Dashboard → **Add New → Project** → Import `ridayasir/readers-academy`
  (or use the Vercel MCP `create_git_project` with repo `ridayasir/readers-academy`).
- Framework preset: **Vite**. Build command `npm run build`, output directory `dist`
  (both are the Vite defaults; `vercel.json` also rewrites all routes to `index.html`
  for the single-page app).
- **Environment Variables** (Project → Settings → Environment Variables,
  all environments). Copy the values from Firebase Console → Project Settings
  → Your apps (Web) — the known values for this project are:

  | Variable | Value |
  |---|---|
  | `VITE_FIREBASE_API_KEY` | *(copy from Firebase Console — do not share it in chat)* |
  | `VITE_FIREBASE_AUTH_DOMAIN` | `readers-academy.firebaseapp.com` |
  | `VITE_FIREBASE_PROJECT_ID` | `readers-academy` |
  | `VITE_FIREBASE_STORAGE_BUCKET` | `readers-academy.firebasestorage.app` |
  | `VITE_FIREBASE_MESSAGING_SENDER_ID` | `223802626464` |
  | `VITE_FIREBASE_APP_ID` | `1:223802626464:web:8609ce6e45b10f186394c5` |
  | `VITE_FIREBASE_MEASUREMENT_ID` | `G-VPHE93HZ6G` |

- Deploy. Verify with the deployment URL before sharing it — the first deploy
  creates a fresh app: create the Admin account again on the live URL (the
  admin account from the Muse preview does **not** carry over). If you have
  records in Firestore already, they will appear, because the live app reads
  the same `readers-academy` Firestore project.

## 4. Verify after deploy

1. Open the live URL → Create Admin Account → sign in as Admin.
2. Admin → **Firebase Connection** → **Test connection**. Firestore and
   Authentication should show **Connected ✓**. Storage shows **Not enabled** —
   expected (skipped, Blaze required).
3. Admit one test student, add one teacher, mark attendance, create a monthly
   test, enter marks, generate that month's fee vouchers, record one cash
   payment — then sign in once as Student, Teacher and Parent and check each
   dashboard shows only that role's own records.

## Notes / limits

- Firebase is the **live backend** here. There is no fallback built-in database
  in this codebase — if the Firebase env vars are missing, the app shows a
  configuration message instead of a login form.
- The in-app Firebase test writes/reads/deletes one `_ra_connection/ping`
  document. If it reports “Failed to fetch”, check the deployed URL (not a
  sandboxed preview), your network, and that Firestore rules are published.
- Monthly tests only, cash fees only, navy/white only — as specified.
