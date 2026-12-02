export type Role = 'admin' | 'student' | 'teacher' | 'parent'
export type Lang = 'en' | 'ur'

export interface UserProfile {
  id?: string
  uid: string
  role: Role
  loginId: string
  name: string
  email?: string
  studentId?: string
  teacherId?: string
  parentId?: string
  linkedStudentIds?: string[]
  assignedClassIds?: string[]
  assignedSubjects?: string[]
  active?: boolean
  createdAt?: number
}

export interface Student {
  id: string
  studentId: string
  name: string
  fatherName: string
  dob: string
  gender: string
  phone: string
  address: string
  classId: string
  department: string
  subjects: string[]
  admissionDate: string
  monthlyFee: number
  emergencyContact: string
  parentName: string
  parentPhone: string
  photoUrl?: string
  active: boolean
  createdAt: number
}

export interface Teacher {
  id: string
  teacherId: string
  name: string
  phone: string
  email: string
  qualification: string
  experience: string
  subjects: string[]
  classIds: string[]
  joiningDate: string
  monthlySalary: number
  photoUrl?: string
  active: boolean
  createdAt: number
}

export interface ParentRec {
  id: string
  parentId: string
  name: string
  phone: string
  email: string
  childIds: string[]
  createdAt: number
}

export interface ClassRec { id: string; name: string; section: string; department?: string }
export interface SubjectRec { id: string; name: string; classId: string }

export interface AttendanceRec {
  id: string
  date: string
  kind: 'student' | 'teacher'
  studentId?: string
  teacherId?: string
  classId?: string
  status: 'present' | 'absent' | 'leave'
  createdAt: number
}

export interface MonthlyTest {
  id: string
  title: string
  month: string
  classId: string
  subject: string
  date: string
  maxMarks: number
  passingMarks: number
  syllabus: string
  status: 'scheduled' | 'published' | 'cancelled'
  createdAt: number
}

export interface TestResult {
  id: string
  testId: string
  studentId: string
  obtained: number
  createdAt: number
}

export interface FeeVoucher {
  id: string
  voucherNo: string
  studentId: string
  month: string
  amount: number
  lateFee: number
  status: 'unpaid' | 'partially-paid' | 'paid' | 'overdue'
  createdAt: number
}
export interface FeePayment { id: string; voucherId: string; studentId: string; amount: number; date: string; receiptNo: string; method: 'cash'; createdAt: number }
export interface SalaryPayment { id: string; teacherId: string; month: string; amount: number; date: string; receiptNo: string; createdAt: number }

export interface TimetableSlot { id: string; classId: string; day: string; subject: string; teacherId: string; start: string; end: string; room?: string }
export interface Homework {
  id: string; classId: string; subject: string; title: string; description: string; dueDate: string; teacherId: string; createdAt: number
}
export interface Submission { id: string; homeworkId: string; studentId: string; text: string; feedback?: string; createdAt: number }
export interface Announcement { id: string; title: string; body: string; audience: 'all' | 'students' | 'teachers' | 'parents'; createdAt: number }
export interface MessageRec { id: string; fromUid: string; fromName: string; toUid: string; toName: string; body: string; createdAt: number }
export interface NotificationRec { id: string; uid: string; title: string; body: string; read: boolean; createdAt: number }

export const CLASSES = [
  'Class 8th', 'Class 9th', 'Class 10th',
  'Intermediate 1st Year', 'Intermediate 2nd Year',
  'Graduation / BS 1st Year', 'Graduation / BS 2nd Year',
  'Graduation / BS 3rd Year', 'Graduation / BS 4th Year',
]
export const DEPARTMENTS = ['Computer Science', 'English', 'Mathematics', 'General']
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function gradeOf(pct: number): string {
  if (pct >= 90) return 'A+'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B'
  if (pct >= 60) return 'C'
  if (pct >= 50) return 'D'
  return 'F'
}
export function nextId(prefix: string, existing: string[]): string {
  const n = existing.length + 1
  return `${prefix}-${String(new Date().getFullYear())}-${String(n).padStart(4, '0')}`
}
