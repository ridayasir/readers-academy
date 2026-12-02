import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

// Firebase config comes ONLY from environment variables.
// Local: copy .env.example to .env and fill VITE_FIREBASE_API_KEY from
// Firebase Console > Project Settings > Your apps (Web).
// Vercel: set the same keys in Project > Settings > Environment Variables.
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const configMissing = !config.apiKey || !config.projectId

let app: FirebaseApp
if (getApps().length === 0) {
  app = initializeApp(config)
} else {
  app = getApps()[0]
}
export const auth: Auth = getAuth(app)
export const db: Firestore = getFirestore(app)
export const projectId = config.projectId

// Secondary app, used ONLY by an admin to create student/teacher/parent
// accounts without signing the admin out of the main app.
let secondary: FirebaseApp | null = null
export function secondaryApp(): FirebaseApp {
  if (!secondary) {
    secondary = initializeApp(config, 'secondary')
  }
  return secondary
}

/** Live-connection test: writes, reads and deletes one ping document. */
export async function testFirebaseConnection(): Promise<{
  firestore: 'ok' | 'blocked' | 'not-enabled' | 'error'
  auth: 'ok' | 'error'
  storage: 'skipped'
  detail: string
}> {
  const { doc, setDoc, getDoc, deleteDoc, serverTimestamp } = await import('firebase/firestore')
  try {
    const ref = doc(db, '_ra_connection', 'ping')
    await setDoc(ref, { at: serverTimestamp(), from: 'readers-academy' })
    const snap = await getDoc(ref)
    if (!snap.exists()) return { firestore: 'error', auth: 'ok', storage: 'skipped', detail: 'Ping document was not readable after write.' }
    await deleteDoc(ref)
    // Auth: the Identity Toolkit endpoint answers for this project when
    // Email/Password sign-in is enabled; a network failure throws.
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${config.apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
    })
    const authOk = res.status === 400 // 400 = endpoint live, request (empty) rejected — expected
    return {
      firestore: 'ok',
      auth: authOk ? 'ok' : 'error',
      storage: 'skipped',
      detail: authOk
        ? 'Firestore read/write works and Auth endpoint is live. Storage is skipped (Blaze plan required).'
        : 'Firestore works, but the Auth endpoint did not answer as expected.',
    }
  } catch (e: any) {
    const msg = String(e?.message || e)
    if (/permission-denied|PERMISSION_DENIED/i.test(msg)) {
      return { firestore: 'blocked', auth: 'error', storage: 'skipped', detail: 'Firestore denied the ping write — publish firestore.rules (Firestore > Rules > Publish) and retry.' }
    }
    if (/Failed to fetch|NetworkError|network/i.test(msg)) {
      return { firestore: 'error', auth: 'error', storage: 'skipped', detail: 'Network request to Firebase failed (Failed to fetch). Check your connection, then retry. Firestore may also not be created yet.' }
    }
    return { firestore: 'error', auth: 'error', storage: 'skipped', detail: msg }
  }
}
