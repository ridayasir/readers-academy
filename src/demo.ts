import type {
  Announcement, AttendanceRec, ClassRec, FeeVoucher, Homework, MonthlyTest,
  Student, Teacher, TestResult, TimetableSlot, UserProfile,
} from './types'

/**
 * Demo-only Student account. These credentials are shown on the login page
 * on purpose, so anyone can try the app. They are NOT a real Firebase Auth
 * user and must never be confused with the real admin account
 * (admin@readersacademy.edu). Demo mode is fully local: it reads only the
 * sample data below and writes nothing to Firebase.
 */
export const DEMO_EMAIL = 'demo.student@readersacademy.edu'
export const DEMO_PASSWORD = 'Demo@1234'

export const DEMO_ADMIN_EMAIL = 'demo.admin@readersacademy.edu'
export const DEMO_ADMIN_PASSWORD = 'Demo@1234'

export const DEMO_PROFILE: UserProfile = {
  uid: 'demo-student',
  role: 'student',
  loginId: DEMO_EMAIL,
  name: 'Demo Student',
  email: DEMO_EMAIL,
  studentId: 'demo-student-1',
  active: true,
  createdAt: 0,
}

export const DEMO_ADMIN_PROFILE: UserProfile = {
  uid: 'demo-admin',
  role: 'admin',
  loginId: DEMO_ADMIN_EMAIL,
  name: 'Demo Admin',
  email: DEMO_ADMIN_EMAIL,
  active: true,
  createdAt: 0,
}

export function isDemoLogin(loginId: string, password: string): boolean {
  return loginId.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD
}

export function isDemoAdminLogin(loginId: string, password: string): boolean {
  return loginId.trim().toLowerCase() === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASSWORD
}

const demoStudent: Student = {
  id: 'demo-student-1',
  studentId: 'RA-2026-0001',
  name: 'Demo Student',
  fatherName: 'Demo Father',
  dob: '2010-05-12',
  gender: 'Male',
  phone: '0300-0000000',
  address: 'Demo Address',
  classId: 'class-9th',
  department: 'General',
  subjects: ['English', 'Mathematics', 'Urdu'],
  admissionDate: '2026-01-05',
  monthlyFee: 3000,
  emergencyContact: '0300-0000000',
  parentName: 'Demo Parent',
  parentPhone: '0300-0000000',
  active: true,
  createdAt: 0,
}

const demoStudent2: Student = {
  id: 'demo-student-2',
  studentId: 'RA-2026-0002',
  name: 'Ayesha Khan',
  fatherName: 'Ahmed Khan',
  dob: '2011-03-08',
  gender: 'Female',
  phone: '0300-2222222',
  address: 'Demo Address 2',
  classId: 'class-10th',
  department: 'General',
  subjects: ['English', 'Urdu', 'Pakistan Studies'],
  admissionDate: '2026-02-01',
  monthlyFee: 3500,
  emergencyContact: '0300-2222222',
  parentName: 'Demo Parent 2',
  parentPhone: '0300-2222222',
  active: true,
  createdAt: 0,
}

const demoClasses: ClassRec[] = [
  { id: 'class-9th', name: 'Class 9th', section: 'A' },
  { id: 'class-10th', name: 'Class 10th', section: 'A' },
]

const demoTeachers: Teacher[] = [
  {
    id: 'demo-teacher-1', teacherId: 'RT-2026-0001', name: 'Demo Teacher',
    phone: '0300-1111111', email: 'demo.teacher@readersacademy.edu',
    qualification: 'MSc Mathematics', experience: '5 years',
    subjects: ['Mathematics', 'English'], classIds: ['class-9th'],
    joiningDate: '2026-01-01', monthlySalary: 50000, active: true, createdAt: 0,
  },
  {
    id: 'demo-teacher-2', teacherId: 'RT-2026-0002', name: 'Sara Ahmed',
    phone: '0300-3333333', email: 'sara.ahmed@readersacademy.edu',
    qualification: 'MA English', experience: '4 years',
    subjects: ['English', 'Urdu'], classIds: ['class-10th'],
    joiningDate: '2026-02-01', monthlySalary: 45000, active: true, createdAt: 0,
  },
]

const demoParents = [
  {
    id: 'demo-parent-1', parentId: 'RP-0001', name: 'Demo Parent',
    phone: '0300-0000000', email: 'demo.parent@readersacademy.edu',
    childIds: ['demo-student-1'], createdAt: 0,
  },
]

const demoTimetable: TimetableSlot[] = [
  { id: 'tt-1', classId: 'class-9th', day: 'Monday', subject: 'English', teacherId: 'demo-teacher-1', start: '08:00', end: '09:00' },
  { id: 'tt-2', classId: 'class-9th', day: 'Monday', subject: 'Mathematics', teacherId: 'demo-teacher-1', start: '09:00', end: '10:00' },
  { id: 'tt-3', classId: 'class-9th', day: 'Tuesday', subject: 'Urdu', teacherId: 'demo-teacher-1', start: '08:00', end: '09:00' },
  { id: 'tt-4', classId: 'class-9th', day: 'Wednesday', subject: 'Mathematics', teacherId: 'demo-teacher-1', start: '08:00', end: '09:00' },
  { id: 'tt-5', classId: 'class-9th', day: 'Thursday', subject: 'English', teacherId: 'demo-teacher-1', start: '09:00', end: '10:00' },
  { id: 'tt-6', classId: 'class-9th', day: 'Friday', subject: 'Computer Science', teacherId: 'demo-teacher-1', start: '08:00', end: '09:00' },
]

const demoTests: MonthlyTest[] = [
  { id: 'test-1', title: 'Monthly Test — English', month: '2026-12', classId: 'class-9th', subject: 'English', date: '2026-12-10', maxMarks: 100, passingMarks: 40, syllabus: 'Units 1–3', status: 'published', createdAt: 0 },
  { id: 'test-2', title: 'Monthly Test — Mathematics', month: '2026-12', classId: 'class-9th', subject: 'Mathematics', date: '2026-12-15', maxMarks: 100, passingMarks: 40, syllabus: 'Chapters 1–4', status: 'published', createdAt: 0 },
]

const demoResults: TestResult[] = [
  { id: 'res-1', testId: 'test-1', studentId: 'demo-student-1', obtained: 82, createdAt: 0 },
  { id: 'res-2', testId: 'test-2', studentId: 'demo-student-1', obtained: 74, createdAt: 0 },
]

const demoFees: FeeVoucher[] = [
  { id: 'fee-1', voucherNo: 'FV-2026-11-RA-2026-0001', studentId: 'demo-student-1', month: '2026-11', amount: 3000, lateFee: 0, status: 'paid', createdAt: 0 },
  { id: 'fee-2', voucherNo: 'FV-2026-12-RA-2026-0001', studentId: 'demo-student-1', month: '2026-12', amount: 3000, lateFee: 0, status: 'unpaid', createdAt: 0 },
]

const demoAttendance: AttendanceRec[] = [
  '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05',
].map((date, i) => ({
  id: `att-${i + 1}`, date, kind: 'student' as const, studentId: 'demo-student-1',
  classId: 'class-9th', status: (i === 3 ? 'absent' : 'present') as 'present' | 'absent',
  createdAt: 0,
}))

const demoHomework: Homework[] = [
  { id: 'hw-1', classId: 'class-9th', subject: 'English', title: 'Essay — My School', description: 'Write a short essay (150 words) about your school.', dueDate: '2026-12-12', teacherId: 'demo-teacher-1', createdAt: 0 },
  { id: 'hw-2', classId: 'class-9th', subject: 'Mathematics', title: 'Exercise 4.2', description: 'Solve questions 1–10 from Exercise 4.2.', dueDate: '2026-12-14', teacherId: 'demo-teacher-1', createdAt: 0 },
]

const demoAnnouncements: Announcement[] = [
  { id: 'ann-1', title: 'Welcome to Readers Academy', body: 'This is a demo account with sample data. Monthly tests are held every month and fees are cash only.', audience: 'all' as const, createdAt: 0 },
]

/** Sample read-only data shown in demo mode. Shape matches useData(). */
export const DEMO_DATA = {
  students: [demoStudent, demoStudent2],
  teachers: demoTeachers,
  parents: demoParents,
  classes: demoClasses,
  attendance: demoAttendance,
  tests: demoTests,
  results: demoResults,
  fees: [...demoFees, { id: 'fee-3', voucherNo: 'FV-2026-12-RA-2026-0002', studentId: 'demo-student-2', month: '2026-12', amount: 3500, lateFee: 0, status: 'unpaid' as const, createdAt: 0 }],
  feePayments: [{ id: 'fp-1', voucherId: 'fee-1', studentId: 'demo-student-1', amount: 3000, date: '2026-11-05', receiptNo: 'R-000001', method: 'cash' as const, createdAt: 0 }],
  salaryPayments: [{ id: 'sp-1', teacherId: 'demo-teacher-1', month: '2026-11', amount: 50000, date: '2026-11-30', receiptNo: 'S-000001', createdAt: 0 }],
  timetable: demoTimetable,
  homework: demoHomework,
  submissions: [],
  announcements: demoAnnouncements,
  messages: [],
  users: [DEMO_PROFILE, DEMO_ADMIN_PROFILE],
}
