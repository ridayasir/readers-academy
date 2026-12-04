import { useEffect, type Dispatch, type SetStateAction } from 'react'
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, onSnapshot, serverTimestamp, type DocumentData,
} from 'firebase/firestore'
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { db, auth, secondaryApp } from './firebase'
import { CLASSES, DEPARTMENTS, nextId, type Role, type UserProfile } from './types'

export const now = () => Date.now()
const coll = (name: string) => collection(db, name)

/** Demo mode: local sample data only. When on, all writes are blocked. */
let demoMode = false
export function setDemoMode(v: boolean) { demoMode = v }
export function isDemoMode() { return demoMode }
function demoBlocked(): boolean {
  if (!demoMode) return false
  alert('Demo mode is read-only — no changes are saved and nothing is written to Firebase.')
  return true
}

export function useCollection<T extends { id?: string }>(name: string, setter: Dispatch<SetStateAction<T[]>>, deps: unknown[] = []) {
  useEffect(() => {
    const unsub = onSnapshot(query(coll(name), orderBy('createdAt', 'desc')), (snap) => {
      setter(snap.docs.map((d) => ({ id: d.id, ...(d.data() as DocumentData) }) as T))
    }, () => setter([]))
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export async function saveDoc(name: string, id: string | null, data: Record<string, unknown>) {
  if (demoBlocked()) return id ?? 'demo'
  if (id) { await updateDoc(doc(db, name, id), { ...data }); return id }
  const ref = await addDoc(coll(name), { ...data, createdAt: now() })
  return ref.id
}
export async function removeDoc(name: string, id: string) {
  if (demoBlocked()) return
  await deleteDoc(doc(db, name, id))
}
export async function getAll<T>(name: string): Promise<T[]> {
  const snap = await getDocs(query(coll(name), orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as DocumentData) }) as T)
}

/** Seed classes / departments / subjects on first admin setup (idempotent). */
export async function seedReferenceData() {
  for (const name of CLASSES) {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const ref = doc(db, 'classes', id)
    if (!(await getDoc(ref)).exists()) await setDoc(ref, { name, section: 'A', createdAt: now() })
  }
  for (const name of DEPARTMENTS) {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const ref = doc(db, 'departments', id)
    if (!(await getDoc(ref)).exists()) await setDoc(ref, { name, createdAt: now() })
  }
  const subjects: Array<[string, string]> = [
    ['English', ''], ['Urdu', ''], ['Mathematics', ''], ['Physics', ''], ['Chemistry', ''],
    ['Biology', ''], ['Computer Science', ''], ['Pakistan Studies', ''], ['Islamiat', ''],
  ]
  for (const [name] of subjects) {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const ref = doc(db, 'subjects', id)
    if (!(await getDoc(ref)).exists()) await setDoc(ref, { name, classId: '', createdAt: now() })
  }
  const s = doc(db, 'settings', 'general')
  if (!(await getDoc(s)).exists()) await setDoc(s, { lateFee: 0, lateFeeEnabled: false, createdAt: now() })
}

export function nextStudentId(students: { studentId: string }[]): string { return nextId('RA', students.map((s) => s.studentId)) }
export function nextTeacherId(teachers: { teacherId: string }[]): string { return nextId('RT', teachers.map((s) => s.teacherId)) }

/** Create a Firebase Auth account for a role WITHOUT signing the admin out. */
export async function createAccount(opts: {
  email: string; password: string; role: Role; name: string
  studentId?: string; teacherId?: string; parentId?: string
  linkedStudentIds?: string[]; assignedClassIds?: string[]; assignedSubjects?: string[]
}): Promise<UserProfile> {
  const secAuth = getAuth(secondaryApp())
  if (demoBlocked()) throw new Error('Demo mode is read-only.')
  const cred = await createUserWithEmailAndPassword(secAuth, opts.email, opts.password)
  const profile: UserProfile = {
    uid: cred.user.uid, role: opts.role, loginId: opts.email, name: opts.name, email: opts.email,
    studentId: opts.studentId, teacherId: opts.teacherId, parentId: opts.parentId,
    linkedStudentIds: opts.linkedStudentIds || [], assignedClassIds: opts.assignedClassIds || [],
    assignedSubjects: opts.assignedSubjects || [], active: true, createdAt: now(),
  }
  await setDoc(doc(db, 'users', cred.user.uid), profile)
  await signOut(secAuth)
  return profile
}

export async function signIn(loginId: string, password: string, role: Role): Promise<{ user: User; profile: UserProfile }> {
  // Login ID is the account email (admins create accounts with an email login ID).
  const email = loginId.trim()
  const cred = await signInWithEmailAndPassword(auth, email, password)
  const snap = await getDoc(doc(db, 'users', cred.user.uid))
  if (!snap.exists()) { await signOut(auth); throw new Error('no-profile') }
  const profile = snap.data() as UserProfile
  if (profile.role !== role) { await signOut(auth); throw new Error('wrong-role') }
  if (profile.active === false) { await signOut(auth); throw new Error('inactive') }
  return { user: cred.user, profile }
}

export async function createAdminAccount(name: string, email: string, password: string): Promise<UserProfile> {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  const profile: UserProfile = {
    uid: cred.user.uid, role: 'admin', loginId: email, name, email, active: true, createdAt: now(),
  }
  await setDoc(doc(db, 'users', cred.user.uid), profile)
  await seedReferenceData()
  return profile
}

export async function loadProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export async function notify(uid: string, title: string, body: string) {
  if (demoMode) return
  await addDoc(coll('notifications'), { uid, title, body, read: false, createdAt: now() })
}

export async function countWhere(name: string, field: string, value: unknown): Promise<number> {
  const snap = await getDocs(query(coll(name), where(field, '==', value)))
  return snap.size
}
export { serverTimestamp }
