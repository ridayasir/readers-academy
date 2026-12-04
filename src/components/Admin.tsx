import { useMemo, useState } from 'react'
import { useCollection, saveDoc, removeDoc, createAccount, nextStudentId, nextTeacherId, notify, getAll } from '../lib'
import { DEMO_DATA } from '../demo'
import { translate } from '../i18n'
import { CLASSES, DEPARTMENTS, DAYS, gradeOf, type AttendanceRec, type ClassRec, type FeePayment, type FeeVoucher, type Homework, type Lang, type MonthlyTest, type ParentRec, type SalaryPayment, type Student, type Submission, type Teacher, type TestResult, type TimetableSlot, type UserProfile, type Announcement, type MessageRec } from '../types'
import { Field, Modal, Search, Stat } from './Shared'
import { AnimatedStudents } from './AnimatedStudents'

export function useData() {
  const [students, setStudents] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [parents, setParents] = useState<ParentRec[]>([])
  const [classes, setClasses] = useState<ClassRec[]>([])
  const [attendance, setAttendance] = useState<AttendanceRec[]>([])
  const [tests, setTests] = useState<MonthlyTest[]>([])
  const [results, setResults] = useState<TestResult[]>([])
  const [fees, setFees] = useState<FeeVoucher[]>([])
  const [feePayments, setFeePayments] = useState<FeePayment[]>([])
  const [salaryPayments, setSalaryPayments] = useState<SalaryPayment[]>([])
  const [timetable, setTimetable] = useState<TimetableSlot[]>([])
  const [homework, setHomework] = useState<Homework[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [messages, setMessages] = useState<MessageRec[]>([])
  const [users, setUsers] = useState<UserProfile[]>([])
  useCollection('students', setStudents); useCollection('teachers', setTeachers)
  useCollection('parents', setParents); useCollection('classes', setClasses)
  useCollection('attendance', setAttendance); useCollection('monthlyTests', setTests)
  useCollection('testResults', setResults); useCollection('fees', setFees)
  useCollection('feePayments', setFeePayments); useCollection('salaryPayments', setSalaryPayments)
  useCollection('timetables', setTimetable); useCollection('homework', setHomework)
  useCollection('submissions', setSubmissions); useCollection('announcements', setAnnouncements)
  useCollection('messages', setMessages); useCollection<UserProfile>('users', setUsers)
  return { students, teachers, parents, classes, attendance, tests, results, fees, feePayments, salaryPayments, timetable, homework, submissions, announcements, messages, users }
}

export function AdminDashboard({ lang, page, profile }: { lang: Lang; page: string; profile: UserProfile }) {
  const live = useData()
  // Demo Admin: local sample data only — nothing is read from Firebase,
  // and the lib write guard blocks all saves/deletes in demo mode.
  const isDemo = profile.uid === 'demo-admin'
  const d = isDemo ? DEMO_DATA : live
  const [q, setQ] = useState('')
  const today = new Date().toISOString().slice(0, 10)
  const month = today.slice(0, 7)
  const collected = d.feePayments.reduce((a, p) => a + p.amount, 0)
  const pending = d.fees.filter((f) => f.status !== 'paid').reduce((a, f) => a + f.amount, 0)
  const attToday = d.attendance.filter((a) => a.date === today)
  const presentPct = attToday.length ? Math.round((attToday.filter((a) => a.status === 'present').length / attToday.length) * 100) : 0

  if (page === 'dashboard') {
    const ringR = 26
    const ringC = 2 * Math.PI * ringR
    return (
      <div className="grid">
        <div className="hero"><div className="hero-inner">
          <div><h1>{translate(lang, 'welcome')}, {profile.name}</h1><p>{translate(lang, 'cashOnly')}</p></div>
          <div className="hero-students"><AnimatedStudents variant="mini" /></div>
          {attToday.length ? (
            <div className="att-ring">
              <svg width="64" height="64" viewBox="0 0 64 64" aria-label={`${translate(lang, 'attendanceToday')}: ${presentPct}%`}>
                <circle cx="32" cy="32" r={ringR} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="7" />
                <circle cx="32" cy="32" r={ringR} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - presentPct / 100)} transform="rotate(-90 32 32)" />
                <text x="32" y="37" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">{presentPct}%</text>
              </svg>
              <div><b>{translate(lang, 'attendanceToday')}</b><span>{attToday.filter((a) => a.status === 'present').length} / {attToday.length} {translate(lang, 'present')}</span></div>
            </div>
          ) : null}
        </div></div>
        <div className="grid stats">
          <Stat icon="🎓" label={translate(lang, 'totalStudents')} value={d.students.length} />
          <Stat icon="🧑‍🏫" label={translate(lang, 'totalTeachers')} value={d.teachers.length} />
          <Stat icon="💵" label={translate(lang, 'collected')} value={`PKR ${collected.toLocaleString()}`} />
          <Stat icon="⏳" label={translate(lang, 'pendingDues')} value={`PKR ${pending.toLocaleString()}`} />
          <Stat icon="✓" label={translate(lang, 'attendanceToday')} value={attToday.length ? `${presentPct}%` : '—'} />
          <Stat icon="📝" label={translate(lang, 'tests')} value={d.tests.filter((t) => t.month === month).length} />
        </div>
        <div className="card"><h3>{translate(lang, 'announcements')}</h3>
          {d.announcements.length === 0 ? <p>{translate(lang, 'noData')}</p> : d.announcements.slice(0, 5).map((a) => <p key={a.id}><b>{a.title}</b> — {a.body}</p>)}
        </div>
      </div>
    )
  }
  if (page === 'students') return <StudentsPage lang={lang} d={d} q={q} setQ={setQ} />
  if (page === 'teachers') return <TeachersPage lang={lang} d={d} q={q} setQ={setQ} />
  if (page === 'parents') return <ParentsPage lang={lang} d={d} q={q} setQ={setQ} />
  if (page === 'classes') return <ClassesPage lang={lang} d={d} />
  if (page === 'attendance') return <AttendancePage lang={lang} d={d} profile={profile} />
  if (page === 'tests') return <TestsPage lang={lang} d={d} profile={profile} />
  if (page === 'results') return <ResultsPage lang={lang} d={d} profile={profile} />
  if (page === 'fees') return <FeesPage lang={lang} d={d} />
  if (page === 'salaries') return <SalariesPage lang={lang} d={d} />
  if (page === 'timetable') return <TimetablePage lang={lang} d={d} />
  if (page === 'homework') return <HomeworkPage lang={lang} d={d} profile={profile} />
  if (page === 'announcements') return <AnnouncementsPage lang={lang} d={d} profile={profile} />
  if (page === 'messages') return <MessagesPage lang={lang} d={d} profile={profile} />
  if (page === 'reports') return <ReportsPage lang={lang} d={d} />
  return <div className="card"><p>{translate(lang, 'noData')}</p></div>
}

function StudentsPage({ lang, d, q, setQ }: { lang: Lang; d: ReturnType<typeof useData>; q: string; setQ: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState<Student | null>(null)
  const [msg, setMsg] = useState('')
  const [form, setForm] = useState({ name: '', fatherName: '', dob: '', gender: 'Male', phone: '', address: '', classId: '', department: 'General', subjects: '', admissionDate: new Date().toISOString().slice(0, 10), monthlyFee: 0, emergencyContact: '', parentName: '', parentPhone: '', loginEmail: '', loginPassword: '' })
  const set = (k: string, v: string | number) => setForm({ ...form, [k]: v })
  const list = d.students.filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.studentId.toLowerCase().includes(q.toLowerCase()))
  async function save() {
    const studentId = edit ? edit.studentId : nextStudentId(d.students)
    const data = { studentId, name: form.name, fatherName: form.fatherName, dob: form.dob, gender: form.gender, phone: form.phone, address: form.address, classId: form.classId || d.classes[0]?.id || '', department: form.department, subjects: form.subjects.split(',').map((s) => s.trim()).filter(Boolean), admissionDate: form.admissionDate, monthlyFee: Number(form.monthlyFee), emergencyContact: form.emergencyContact, parentName: form.parentName, parentPhone: form.parentPhone, active: true }
    const id = await saveDoc('students', edit?.id ?? null, data)
    if (!edit && form.loginEmail && form.loginPassword.length >= 6) {
      try { await createAccount({ email: form.loginEmail, password: form.loginPassword, role: 'student', name: form.name, studentId }) ; setMsg('Student saved and login created.') } catch (e: any) { setMsg(`Student saved, but login failed: ${String(e?.message || e)}`) }
    } else setMsg('Student saved.')
    setOpen(false); setEdit(null)
  }
  function openEdit(s: Student | null) {
    setEdit(s)
    setForm(s ? { name: s.name, fatherName: s.fatherName, dob: s.dob, gender: s.gender, phone: s.phone, address: s.address, classId: s.classId, department: s.department, subjects: s.subjects.join(', '), admissionDate: s.admissionDate, monthlyFee: s.monthlyFee, emergencyContact: s.emergencyContact, parentName: s.parentName, parentPhone: s.parentPhone, loginEmail: '', loginPassword: '' } : { name: '', fatherName: '', dob: '', gender: 'Male', phone: '', address: '', classId: '', department: 'General', subjects: '', admissionDate: new Date().toISOString().slice(0, 10), monthlyFee: 0, emergencyContact: '', parentName: '', parentPhone: '', loginEmail: '', loginPassword: '' })
    setOpen(true)
  }
  return (
    <div className="grid">
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><h2 style={{ margin: 0, flex: 1 }}>{translate(lang, 'students')}</h2><Search value={q} onChange={setQ} lang={lang} /><button className="btn" onClick={() => openEdit(null)}>+ {translate(lang, 'addStudent')}</button></div>
      {msg ? <div className="okmsg">{msg}</div> : null}
      <div className="card" style={{ overflowX: 'auto' }}><table><thead><tr><th>ID</th><th>{translate(lang, 'name')}</th><th>{translate(lang, 'fatherName')}</th><th>{translate(lang, 'class')}</th><th>{translate(lang, 'monthlyFee')}</th><th></th></tr></thead>
        <tbody>{list.map((s) => <tr key={s.id}><td>{s.studentId}</td><td>{s.name}</td><td>{s.fatherName}</td><td>{d.classes.find((c) => c.id === s.classId)?.name || s.classId}</td><td>{s.monthlyFee}</td><td><button className="btn ghost" onClick={() => openEdit(s)}>{translate(lang, 'edit')}</button> <button className="btn danger" onClick={() => { if (confirm('Delete this student?')) removeDoc('students', s.id) }}>{translate(lang, 'delete')}</button></td></tr>)}</tbody></table>
        {list.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      {open ? <Modal title={edit ? `${translate(lang, 'edit')} — ${edit.studentId}` : translate(lang, 'addStudent')} onClose={() => setOpen(false)}>
        <div className="two">
          <Field label={translate(lang, 'name')}><input value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label={translate(lang, 'fatherName')}><input value={form.fatherName} onChange={(e) => set('fatherName', e.target.value)} /></Field>
          <Field label={translate(lang, 'dob')}><input type="date" value={form.dob} onChange={(e) => set('dob', e.target.value)} /></Field>
          <Field label={translate(lang, 'gender')}><select value={form.gender} onChange={(e) => set('gender', e.target.value)}><option>Male</option><option>Female</option></select></Field>
          <Field label={translate(lang, 'phone')}><input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label={translate(lang, 'address')}><input value={form.address} onChange={(e) => set('address', e.target.value)} /></Field>
          <Field label={translate(lang, 'class')}><select value={form.classId} onChange={(e) => set('classId', e.target.value)}><option value="">—</option>{d.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label={translate(lang, 'department')}><select value={form.department} onChange={(e) => set('department', e.target.value)}>{DEPARTMENTS.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label={translate(lang, 'subjects')}><input value={form.subjects} onChange={(e) => set('subjects', e.target.value)} placeholder="English, Mathematics" /></Field>
          <Field label={translate(lang, 'admissionDate')}><input type="date" value={form.admissionDate} onChange={(e) => set('admissionDate', e.target.value)} /></Field>
          <Field label={translate(lang, 'monthlyFee')}><input type="number" value={form.monthlyFee} onChange={(e) => set('monthlyFee', Number(e.target.value))} /></Field>
          <Field label={translate(lang, 'emergency')}><input value={form.emergencyContact} onChange={(e) => set('emergencyContact', e.target.value)} /></Field>
          <Field label={translate(lang, 'parentName')}><input value={form.parentName} onChange={(e) => set('parentName', e.target.value)} /></Field>
          <Field label={translate(lang, 'phone')}><input value={form.parentPhone} onChange={(e) => set('parentPhone', e.target.value)} /></Field>
          {!edit ? <><Field label="Student login email"><input value={form.loginEmail} onChange={(e) => set('loginEmail', e.target.value)} /></Field>
          <Field label="Student login password (min 6)"><input type="password" value={form.loginPassword} onChange={(e) => set('loginPassword', e.target.value)} /></Field></> : null}
        </div>
        <p style={{ color: '#5B6B80', fontSize: 13 }}>Student ID is generated automatically. Photos: Storage is skipped (Blaze) — add a photo URL/note to the record if needed.</p>
        <button className="btn" disabled={!form.name || !form.classId} onClick={save}>{translate(lang, 'save')}</button>
      </Modal> : null}
    </div>
  )
}

function TeachersPage({ lang, d, q, setQ }: { lang: Lang; d: ReturnType<typeof useData>; q: string; setQ: (v: string) => void }) {
  const [open, setOpen] = useState(false); const [edit, setEdit] = useState<Teacher | null>(null); const [msg, setMsg] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', email: '', qualification: '', experience: '', subjects: '', classIds: [] as string[], joiningDate: '', monthlySalary: 0, loginPassword: '' })
  const set = (k: string, v: string | number | string[]) => setForm({ ...form, [k]: v })
  const list = d.teachers.filter((t) => !q || t.name.toLowerCase().includes(q.toLowerCase()))
  async function save() {
    const teacherId = edit ? edit.teacherId : nextTeacherId(d.teachers)
    await saveDoc('teachers', edit?.id ?? null, { teacherId, name: form.name, phone: form.phone, email: form.email, qualification: form.qualification, experience: form.experience, subjects: form.subjects.split(',').map((s) => s.trim()).filter(Boolean), classIds: form.classIds, joiningDate: form.joiningDate, monthlySalary: Number(form.monthlySalary), active: true })
    if (!edit && form.email && form.loginPassword.length >= 6) {
      try { await createAccount({ email: form.email, password: form.loginPassword, role: 'teacher', name: form.name, teacherId, assignedClassIds: form.classIds, assignedSubjects: form.subjects.split(',').map((s) => s.trim()).filter(Boolean) }); setMsg('Teacher saved and login created.') } catch (e: any) { setMsg(`Teacher saved, but login failed: ${String(e?.message || e)}`) }
    } else setMsg('Teacher saved.')
    setOpen(false); setEdit(null)
  }
  return (
    <div className="grid">
      <div style={{ display: 'flex', gap: 10 }}><h2 style={{ margin: 0, flex: 1 }}>{translate(lang, 'teachers')}</h2><Search value={q} onChange={setQ} lang={lang} /><button className="btn" onClick={() => { setEdit(null); setForm({ name: '', phone: '', email: '', qualification: '', experience: '', subjects: '', classIds: [], joiningDate: '', monthlySalary: 0, loginPassword: '' }); setOpen(true) }}>+ {translate(lang, 'addTeacher')}</button></div>
      {msg ? <div className="okmsg">{msg}</div> : null}
      <div className="card" style={{ overflowX: 'auto' }}><table><thead><tr><th>ID</th><th>{translate(lang, 'name')}</th><th>{translate(lang, 'qualification')}</th><th>{translate(lang, 'subjects')}</th><th>{translate(lang, 'salary')}</th><th></th></tr></thead>
        <tbody>{list.map((t) => <tr key={t.id}><td>{t.teacherId}</td><td>{t.name}</td><td>{t.qualification}</td><td>{t.subjects.join(', ')}</td><td>{t.monthlySalary}</td><td><button className="btn danger" onClick={() => { if (confirm('Delete this teacher?')) removeDoc('teachers', t.id) }}>{translate(lang, 'delete')}</button></td></tr>)}</tbody></table>
        {list.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      {open ? <Modal title={translate(lang, 'addTeacher')} onClose={() => setOpen(false)}>
        <div className="two">
          <Field label={translate(lang, 'name')}><input value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label={translate(lang, 'phone')}><input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Email (login ID)"><input value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label={translate(lang, 'qualification')}><input value={form.qualification} onChange={(e) => set('qualification', e.target.value)} /></Field>
          <Field label={translate(lang, 'experience')}><input value={form.experience} onChange={(e) => set('experience', e.target.value)} /></Field>
          <Field label={translate(lang, 'subjects')}><input value={form.subjects} onChange={(e) => set('subjects', e.target.value)} placeholder="English, Mathematics" /></Field>
          <Field label={translate(lang, 'joiningDate')}><input type="date" value={form.joiningDate} onChange={(e) => set('joiningDate', e.target.value)} /></Field>
          <Field label={translate(lang, 'salary')}><input type="number" value={form.monthlySalary} onChange={(e) => set('monthlySalary', Number(e.target.value))} /></Field>
          <Field label="Login password (min 6)"><input type="password" value={form.loginPassword} onChange={(e) => set('loginPassword', e.target.value)} /></Field>
        </div>
        <Field label={translate(lang, 'classes')}><select multiple value={form.classIds} onChange={(e) => set('classIds', Array.from(e.target.selectedOptions).map((o) => o.value))} style={{ height: 110 }}>{d.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <button className="btn" disabled={!form.name || !form.email} onClick={save}>{translate(lang, 'save')}</button>
      </Modal> : null}
    </div>
  )
}

function ParentsPage({ lang, d, q, setQ }: { lang: Lang; d: ReturnType<typeof useData>; q: string; setQ: (v: string) => void }) {
  const [open, setOpen] = useState(false); const [msg, setMsg] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', email: '', childIds: [] as string[], loginPassword: '' })
  async function save() {
    const parentId = `RP-${String(d.parents.length + 1).padStart(4, '0')}`
    await saveDoc('parents', null, { parentId, name: form.name, phone: form.phone, email: form.email, childIds: form.childIds })
    if (form.email && form.loginPassword.length >= 6) {
      try { await createAccount({ email: form.email, password: form.loginPassword, role: 'parent', name: form.name, parentId, linkedStudentIds: form.childIds }); setMsg('Parent saved and login created.') } catch (e: any) { setMsg(`Parent saved, but login failed: ${String(e?.message || e)}`) }
    } else setMsg('Parent saved.')
    setOpen(false)
  }
  const list = d.parents.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="grid">
      <div style={{ display: 'flex', gap: 10 }}><h2 style={{ margin: 0, flex: 1 }}>{translate(lang, 'parents')}</h2><Search value={q} onChange={setQ} lang={lang} /><button className="btn" onClick={() => setOpen(true)}>+ {translate(lang, 'addParent')}</button></div>
      {msg ? <div className="okmsg">{msg}</div> : null}
      <div className="card"><table><thead><tr><th>ID</th><th>{translate(lang, 'name')}</th><th>{translate(lang, 'phone')}</th><th>Children</th><th></th></tr></thead>
        <tbody>{list.map((p) => <tr key={p.id}><td>{p.parentId}</td><td>{p.name}</td><td>{p.phone}</td><td>{p.childIds.map((id) => d.students.find((s) => s.id === id)?.name || id).join(', ')}</td><td><button className="btn danger" onClick={() => { if (confirm('Delete this parent?')) removeDoc('parents', p.id) }}>{translate(lang, 'delete')}</button></td></tr>)}</tbody></table>
        {list.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      {open ? <Modal title={translate(lang, 'addParent')} onClose={() => setOpen(false)}>
        <Field label={translate(lang, 'name')}><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label={translate(lang, 'phone')}><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="Email (login ID)"><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Login password (min 6)"><input type="password" value={form.loginPassword} onChange={(e) => setForm({ ...form, loginPassword: e.target.value })} /></Field>
        <Field label="Children"><select multiple value={form.childIds} onChange={(e) => setForm({ ...form, childIds: Array.from(e.target.selectedOptions).map((o) => o.value) })} style={{ height: 120 }}>{d.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>)}</select></Field>
        <button className="btn" disabled={!form.name || !form.email} onClick={save}>{translate(lang, 'save')}</button>
      </Modal> : null}
    </div>
  )
}

function ClassesPage({ lang, d }: { lang: Lang; d: ReturnType<typeof useData> }) {
  const [name, setName] = useState('')
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'classes')}</h2>
      <div className="card"><p>Classes run from Class 8th to Graduation / BS 4th Year. Each class starts with one section (A); add more sections later as separate class records.</p>
        <div style={{ display: 'flex', gap: 8 }}><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Class 8th — Section B" /><button className="btn" disabled={!name} onClick={() => { saveDoc('classes', null, { name, section: 'B' }); setName('') }}>Add</button></div>
        <table style={{ marginTop: 12 }}><thead><tr><th>{translate(lang, 'class')}</th><th>Section</th><th></th></tr></thead>
          <tbody>{d.classes.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.section}</td><td><button className="btn danger" onClick={() => { if (confirm('Delete this class?')) removeDoc('classes', c.id) }}>{translate(lang, 'delete')}</button></td></tr>)}</tbody></table>
      </div>
      <div className="card"><h3>{translate(lang, 'department')}</h3><p>{DEPARTMENTS.join(' · ')}</p><h3>{translate(lang, 'subjects')}</h3><p>English · Urdu · Mathematics · Physics · Chemistry · Biology · Computer Science · Pakistan Studies · Islamiat</p></div>
    </div>
  )
}

function AttendancePage({ lang, d, profile }: { lang: Lang; d: ReturnType<typeof useData>; profile: UserProfile }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [classId, setClassId] = useState('')
  const [marks, setMarks] = useState<Record<string, string>>({})
  const list = d.students.filter((s) => !classId || s.classId === classId)
  const todayRecs = d.attendance.filter((a) => a.date === date)
  async function save() {
    for (const s of list) {
      const status = (marks[s.id] || 'present') as 'present' | 'absent' | 'leave'
      const existing = todayRecs.find((a) => a.studentId === s.id)
      await saveDoc('attendance', existing?.id ?? null, { date, kind: 'student', studentId: s.id, classId: s.classId, status })
      if (status === 'absent') {
        const parentUsers = d.users.filter((u) => u.role === 'parent' && u.linkedStudentIds?.includes(s.id))
        for (const pu of parentUsers) await notify(pu.uid, `Absence: ${s.name}`, `${s.name} was absent on ${date}.`)
      }
    }
    alert('Attendance saved.')
  }
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'attendance')}</h2>
      <div className="card">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ maxWidth: 200 }} />
          <select value={classId} onChange={(e) => setClassId(e.target.value)} style={{ maxWidth: 260 }}><option value="">All classes</option>{d.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <button className="btn" onClick={save}>{translate(lang, 'markAttendance')}</button>
        </div>
        <table style={{ marginTop: 12 }}><thead><tr><th>{translate(lang, 'name')}</th><th>{translate(lang, 'class')}</th><th>{translate(lang, 'status')}</th></tr></thead>
          <tbody>{list.map((s) => {
            const existing = todayRecs.find((a) => a.studentId === s.id)
            const val = marks[s.id] || existing?.status || 'present'
            return <tr key={s.id}><td>{s.name} ({s.studentId})</td><td>{d.classes.find((c) => c.id === s.classId)?.name}</td>
              <td><select value={val} onChange={(e) => setMarks({ ...marks, [s.id]: e.target.value })}><option value="present">{translate(lang, 'present')}</option><option value="absent">{translate(lang, 'absent')}</option><option value="leave">{translate(lang, 'leave')}</option></select></td></tr>
          })}</tbody></table>
        {list.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}
      </div>
      <div className="card"><h3>Teacher attendance</h3><p>Mark teacher attendance the same way — use the teacher list below (present by default).</p>
        {d.teachers.map((t) => { const rec = todayRecs.find((a) => a.teacherId === t.id); return <p key={t.id}>{t.name} — <span className="badge">{rec?.status || 'present'}</span> <button className="btn ghost" onClick={async () => { await saveDoc('attendance', rec?.id ?? null, { date, kind: 'teacher', teacherId: t.id, status: rec?.status === 'absent' ? 'present' : 'absent' }) }}>Toggle absent</button></p> })}
      </div>
    </div>
  )
}

function TestsPage({ lang, d, profile }: { lang: Lang; d: ReturnType<typeof useData>; profile: UserProfile }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', month: new Date().toISOString().slice(0, 7), classId: '', subject: '', date: '', maxMarks: 100, passingMarks: 40, syllabus: '' })
  async function save() {
    await saveDoc('monthlyTests', null, { ...form, maxMarks: Number(form.maxMarks), passingMarks: Number(form.passingMarks), status: 'published' })
    setOpen(false)
  }
  return (
    <div className="grid">
      <div style={{ display: 'flex', gap: 10 }}><h2 style={{ margin: 0, flex: 1 }}>{translate(lang, 'tests')} — {translate(lang, 'month')}ly only</h2><button className="btn" onClick={() => setOpen(true)}>+ New Monthly Test</button></div>
      <div className="card"><table><thead><tr><th>{translate(lang, 'title')}</th><th>{translate(lang, 'month')}</th><th>{translate(lang, 'class')}</th><th>{translate(lang, 'subject')}</th><th>{translate(lang, 'date')}</th><th>{translate(lang, 'maxMarks')}</th><th>{translate(lang, 'syllabus')}</th><th></th></tr></thead>
        <tbody>{d.tests.map((t) => <tr key={t.id}><td>{t.title}</td><td>{t.month}</td><td>{d.classes.find((c) => c.id === t.classId)?.name}</td><td>{t.subject}</td><td>{t.date}</td><td>{t.maxMarks}</td><td>{t.syllabus}</td><td><button className="btn danger" onClick={() => { if (confirm('Cancel this test?')) removeDoc('monthlyTests', t.id) }}>{translate(lang, 'delete')}</button></td></tr>)}</tbody></table>
        {d.tests.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      {open ? <Modal title="New Monthly Test" onClose={() => setOpen(false)}>
        <div className="two">
          <Field label={translate(lang, 'title')}><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Monthly Test — English" /></Field>
          <Field label={translate(lang, 'month')}><input type="month" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} /></Field>
          <Field label={translate(lang, 'class')}><select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}><option value="">—</option>{d.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label={translate(lang, 'subject')}><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
          <Field label={translate(lang, 'date')}><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label={translate(lang, 'maxMarks')}><input type="number" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: Number(e.target.value) })} /></Field>
          <Field label={translate(lang, 'passingMarks')}><input type="number" value={form.passingMarks} onChange={(e) => setForm({ ...form, passingMarks: Number(e.target.value) })} /></Field>
        </div>
        <Field label={translate(lang, 'syllabus')}><textarea value={form.syllabus} onChange={(e) => setForm({ ...form, syllabus: e.target.value })} rows={3} /></Field>
        <button className="btn" disabled={!form.title || !form.classId || !form.date} onClick={save}>{translate(lang, 'save')}</button>
      </Modal> : null}
    </div>
  )
}

function ResultsPage({ lang, d, profile }: { lang: Lang; d: ReturnType<typeof useData>; profile: UserProfile }) {
  const [testId, setTestId] = useState('')
  const test = d.tests.find((t) => t.id === testId)
  const [marks, setMarks] = useState<Record<string, string>>({})
  const students = test ? d.students.filter((s) => s.classId === test.classId) : []
  async function save() {
    for (const s of students) {
      const v = Number(marks[s.id] ?? '')
      if (Number.isNaN(v)) continue
      const existing = d.results.find((r) => r.testId === test!.id && r.studentId === s.id)
      await saveDoc('testResults', existing?.id ?? null, { testId: test!.id, studentId: s.id, obtained: v })
    }
    alert('Marks saved.')
  }
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'results')}</h2>
      <div className="card">
        <select value={testId} onChange={(e) => setTestId(e.target.value)} style={{ maxWidth: 420 }}><option value="">Select a monthly test…</option>{d.tests.map((t) => <option key={t.id} value={t.id}>{t.title} — {t.month} ({t.maxMarks})</option>)}</select>
        {test ? <>
          <table style={{ marginTop: 12 }}><thead><tr><th>{translate(lang, 'name')}</th><th>{translate(lang, 'obtained')} / {test.maxMarks}</th><th>{translate(lang, 'percentage')}</th><th>{translate(lang, 'grade')}</th></tr></thead>
            <tbody>{students.map((s) => {
              const ex = d.results.find((r) => r.testId === test.id && r.studentId === s.id)
              const v = marks[s.id] ?? (ex ? String(ex.obtained) : '')
              const pct = v === '' ? 0 : Math.round((Number(v) / test.maxMarks) * 100)
              return <tr key={s.id}><td>{s.name}</td><td><input type="number" value={v} onChange={(e) => setMarks({ ...marks, [s.id]: e.target.value })} style={{ maxWidth: 120 }} /></td><td>{v === '' ? '—' : `${pct}%`}</td><td>{v === '' ? '—' : gradeOf(pct)}</td></tr>
            })}</tbody></table>
          <button className="btn" style={{ marginTop: 10 }} onClick={save}>{translate(lang, 'save')}</button>
        </> : <p>{translate(lang, 'noData')}</p>}
      </div>
    </div>
  )
}

function FeesPage({ lang, d }: { lang: Lang; d: ReturnType<typeof useData> }) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [msg, setMsg] = useState('')
  const [payFor, setPayFor] = useState<FeeVoucher | null>(null)
  const [amount, setAmount] = useState(0)
  async function generate() {
    let n = 0
    for (const s of d.students.filter((s) => s.active)) {
      if (d.fees.some((f) => f.studentId === s.id && f.month === month)) continue
      await saveDoc('fees', null, { voucherNo: `FV-${month}-${s.studentId}`, studentId: s.id, month, amount: s.monthlyFee, lateFee: 0, status: 'unpaid' })
      n++
    }
    setMsg(`Generated ${n} voucher(s) for ${month}.`)
  }
  async function record() {
    if (!payFor) return
    const receiptNo = `R-${Date.now().toString().slice(-6)}`
    await saveDoc('feePayments', null, { voucherId: payFor.id, studentId: payFor.studentId, amount, date: new Date().toISOString().slice(0, 10), receiptNo, method: 'cash' })
    const paidSoFar = d.feePayments.filter((p) => p.voucherId === payFor.id).reduce((a, p) => a + p.amount, 0) + amount
    await saveDoc('fees', payFor.id, { status: paidSoFar >= payFor.amount ? 'paid' : 'partially-paid' })
    setMsg(`Cash payment recorded. Receipt ${receiptNo}.`)
    setPayFor(null)
  }
  const list = d.fees.filter((f) => f.month === month)
  return (
    <div className="grid">
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><h2 style={{ margin: 0, flex: 1 }}>{translate(lang, 'fees')} — cash only</h2>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ maxWidth: 180 }} />
        <button className="btn" onClick={generate}>{translate(lang, 'generateVouchers')}</button></div>
      {msg ? <div className="okmsg">{msg}</div> : null}
      <div className="card" style={{ overflowX: 'auto' }}><table><thead><tr><th>{translate(lang, 'voucher')}</th><th>{translate(lang, 'name')}</th><th>{translate(lang, 'month')}</th><th>{translate(lang, 'marks') === 'Marks' ? 'Amount' : 'Amount'}</th><th>{translate(lang, 'status')}</th><th></th></tr></thead>
        <tbody>{list.map((f) => { const s = d.students.find((x) => x.id === f.studentId); const paid = d.feePayments.filter((p) => p.voucherId === f.id).reduce((a, p) => a + p.amount, 0); return <tr key={f.id}><td>{f.voucherNo}</td><td>{s?.name}</td><td>{f.month}</td><td>{f.amount} (paid {paid})</td><td><span className={`badge ${f.status === 'paid' ? 'ok' : f.status === 'unpaid' ? 'bad' : 'warn'}`}>{translate(lang, f.status === 'partially-paid' ? 'partial' : f.status)}</span></td><td><button className="btn ghost" onClick={() => { setPayFor(f); setAmount(f.amount - paid) }}>{translate(lang, 'recordPayment')}</button> <button className="btn ghost" onClick={() => window.print()}>{translate(lang, 'print')}</button></td></tr> })}</tbody></table>
        {list.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      {payFor ? <Modal title={`${translate(lang, 'recordPayment')} — ${payFor.voucherNo}`} onClose={() => setPayFor(null)}>
        <Field label="Amount (PKR, cash)"><input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></Field>
        <button className="btn" onClick={record}>{translate(lang, 'save')}</button>
      </Modal> : null}
      <div className="card"><h3>{translate(lang, 'receipt')} / {translate(lang, 'reports')}</h3><p>Payments recorded this month: PKR {d.feePayments.filter((p) => p.date.startsWith(month)).reduce((a, p) => a + p.amount, 0).toLocaleString()} · Outstanding: PKR {d.fees.filter((f) => f.status !== 'paid').reduce((a, f) => a + f.amount, 0).toLocaleString()}</p></div>
    </div>
  )
}

function SalariesPage({ lang, d }: { lang: Lang; d: ReturnType<typeof useData> }) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [msg, setMsg] = useState('')
  async function pay(t: Teacher) {
    await saveDoc('salaryPayments', null, { teacherId: t.id, month, amount: t.monthlySalary, date: new Date().toISOString().slice(0, 10), receiptNo: `S-${Date.now().toString().slice(-6)}` })
    setMsg(`Salary recorded for ${t.name} (${month}).`)
  }
  return (
    <div className="grid">
      <div style={{ display: 'flex', gap: 10 }}><h2 style={{ margin: 0, flex: 1 }}>{translate(lang, 'salaries')}</h2><input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ maxWidth: 180 }} /></div>
      {msg ? <div className="okmsg">{msg}</div> : null}
      <div className="card"><table><thead><tr><th>{translate(lang, 'name')}</th><th>{translate(lang, 'salary')}</th><th>{translate(lang, 'month')}</th><th>{translate(lang, 'status')}</th><th></th></tr></thead>
        <tbody>{d.teachers.map((t) => { const paid = d.salaryPayments.some((p) => p.teacherId === t.id && p.month === month); return <tr key={t.id}><td>{t.name}</td><td>{t.monthlySalary}</td><td>{month}</td><td><span className={`badge ${paid ? 'ok' : 'bad'}`}>{paid ? translate(lang, 'paid') : translate(lang, 'unpaid')}</span></td><td>{!paid ? <button className="btn" onClick={() => pay(t)}>Record payment</button> : null}</td></tr> })}</tbody></table>
        {d.teachers.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
    </div>
  )
}

function TimetablePage({ lang, d }: { lang: Lang; d: ReturnType<typeof useData> }) {
  const [form, setForm] = useState({ classId: '', day: 'Monday', subject: '', teacherId: '', start: '08:00', end: '09:00', room: '' })
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'timetable')}</h2>
      <div className="card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} style={{ maxWidth: 200 }}><option value="">Class…</option>{d.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} style={{ maxWidth: 140 }}>{DAYS.map((x) => <option key={x}>{x}</option>)}</select>
          <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder={translate(lang, 'subject')} style={{ maxWidth: 160 }} />
          <select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} style={{ maxWidth: 200 }}><option value="">Teacher…</option>{d.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          <input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} style={{ maxWidth: 120 }} />
          <input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} style={{ maxWidth: 120 }} />
          <button className="btn" disabled={!form.classId || !form.subject} onClick={() => saveDoc('timetables', null, form)}>Add slot</button>
        </div>
        <table style={{ marginTop: 12 }}><thead><tr><th>{translate(lang, 'class')}</th><th>Day</th><th>{translate(lang, 'subject')}</th><th>{translate(lang, 'teacher')}</th><th>Time</th><th></th></tr></thead>
          <tbody>{d.timetable.map((s) => <tr key={s.id}><td>{d.classes.find((c) => c.id === s.classId)?.name}</td><td>{s.day}</td><td>{s.subject}</td><td>{d.teachers.find((t) => t.id === s.teacherId)?.name}</td><td>{s.start}–{s.end}</td><td><button className="btn danger" onClick={() => removeDoc('timetables', s.id)}>{translate(lang, 'delete')}</button></td></tr>)}</tbody></table>
        {d.timetable.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}
      </div>
    </div>
  )
}

function HomeworkPage({ lang, d, profile }: { lang: Lang; d: ReturnType<typeof useData>; profile: UserProfile }) {
  const [form, setForm] = useState({ classId: '', subject: '', title: '', description: '', dueDate: '' })
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'homework')}</h2>
      <div className="card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} style={{ maxWidth: 200 }}><option value="">Class…</option>{d.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder={translate(lang, 'subject')} style={{ maxWidth: 160 }} />
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={translate(lang, 'title')} style={{ maxWidth: 220 }} />
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} style={{ maxWidth: 170 }} />
          <button className="btn" disabled={!form.classId || !form.title} onClick={() => { saveDoc('homework', null, { ...form, teacherId: profile.teacherId || profile.uid }); setForm({ classId: '', subject: '', title: '', description: '', dueDate: '' }) }}>Add</button>
        </div>
        <Field label={translate(lang, 'description')}><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></Field>
        {d.homework.map((h) => <div key={h.id} style={{ borderTop: '1px solid #DCE3EC', paddingTop: 10, marginTop: 10 }}>
          <b>{h.title}</b> — {h.subject} · {d.classes.find((c) => c.id === h.classId)?.name} · due {h.dueDate}<br />{h.description}
          <div style={{ marginTop: 8 }}>{d.submissions.filter((s) => s.homeworkId === h.id).map((s) => <p key={s.id}>{d.students.find((x) => x.id === s.studentId)?.name}: {s.text} {s.feedback ? <span className="badge ok">Feedback: {s.feedback}</span> : null}
            <input value={feedback[s.id] || ''} onChange={(e) => setFeedback({ ...feedback, [s.id]: e.target.value })} placeholder="Feedback…" style={{ maxWidth: 220, marginInlineStart: 8 }} />
            <button className="btn ghost" onClick={() => saveDoc('submissions', s.id, { feedback: feedback[s.id] || '' })}>Save feedback</button></p>)}
          {d.submissions.filter((s) => s.homeworkId === h.id).length === 0 ? <p style={{ color: '#5B6B80' }}>No submissions yet.</p> : null}</div>
        </div>)}
        {d.homework.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}
      </div>
    </div>
  )
}

function AnnouncementsPage({ lang, d, profile }: { lang: Lang; d: ReturnType<typeof useData>; profile: UserProfile }) {
  const [title, setTitle] = useState(''); const [body, setBody] = useState(''); const [audience, setAudience] = useState<'all' | 'students' | 'teachers' | 'parents'>('all')
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'announcements')}</h2>
      <div className="card">
        <Field label={translate(lang, 'title')}><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label={translate(lang, 'description')}><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} /></Field>
        <Field label="Audience"><select value={audience} onChange={(e) => setAudience(e.target.value as never)}><option value="all">All</option><option value="students">Students</option><option value="teachers">Teachers</option><option value="parents">Parents</option></select></Field>
        <button className="btn" disabled={!title} onClick={() => { saveDoc('announcements', null, { title, body, audience }); setTitle(''); setBody('') }}>Publish</button>
        <div style={{ marginTop: 14 }}>{d.announcements.map((a) => <p key={a.id}><b>{a.title}</b> ({a.audience}) — {a.body} <button className="btn danger" onClick={() => removeDoc('announcements', a.id)}>{translate(lang, 'delete')}</button></p>)}</div>
      </div>
    </div>
  )
}

function MessagesPage({ lang, d, profile }: { lang: Lang; d: ReturnType<typeof useData>; profile: UserProfile }) {
  const [toUid, setToUid] = useState(''); const [body, setBody] = useState('')
  const mine = d.messages.filter((m) => m.fromUid === profile.uid || m.toUid === profile.uid)
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'messages')}</h2>
      <div className="card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={toUid} onChange={(e) => setToUid(e.target.value)} style={{ maxWidth: 260 }}><option value="">To…</option>{d.users.filter((u) => u.uid !== profile.uid).map((u) => <option key={u.uid} value={u.uid}>{u.name} ({u.role})</option>)}</select>
          <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message…" style={{ flex: 1, minWidth: 200 }} />
          <button className="btn" disabled={!toUid || !body} onClick={() => { const to = d.users.find((u) => u.uid === toUid)!; saveDoc('messages', null, { fromUid: profile.uid, fromName: profile.name, toUid, toName: to.name, body }); setBody('') }}>{translate(lang, 'send')}</button>
        </div>
        <div style={{ marginTop: 14 }}>{mine.map((m) => <p key={m.id}><b>{m.fromUid === profile.uid ? 'You → ' + m.toName : m.fromName + ' → You'}</b>: {m.body}</p>)}
          {mine.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      </div>
    </div>
  )
}

function ReportsPage({ lang, d }: { lang: Lang; d: ReturnType<typeof useData> }) {
  const month = new Date().toISOString().slice(0, 7)
  return (
    <div className="grid">
      <h2 style={{ margin: 0 }}>{translate(lang, 'reports')}</h2>
      <div className="grid stats">
        <Stat label="Students" value={d.students.length} />
        <Stat label="Teachers" value={d.teachers.length} />
        <Stat label={`Fees collected (${month})`} value={`PKR ${d.feePayments.filter((p) => p.date.startsWith(month)).reduce((a, p) => a + p.amount, 0).toLocaleString()}`} />
        <Stat label="Tests this month" value={d.tests.filter((t) => t.month === month).length} />
      </div>
      <div className="card"><h3>Class-wise attendance (all time)</h3>
        {d.classes.map((c) => { const recs = d.attendance.filter((a) => a.classId === c.id); const pct = recs.length ? Math.round((recs.filter((a) => a.status === 'present').length / recs.length) * 100) : 0; return <p key={c.id}>{c.name}: {recs.length} records, {pct}% present</p> })}
      </div>
      <div className="card"><h3>Monthly test results</h3>
        {d.tests.map((t) => { const rs = d.results.filter((r) => r.testId === t.id); const avg = rs.length ? Math.round(rs.reduce((a, r) => a + (r.obtained / t.maxMarks) * 100, 0) / rs.length) : 0; return <p key={t.id}>{t.title} ({t.month}): {rs.length} results, average {avg}%</p> })}
        {d.tests.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}
      </div>
      <button className="btn no-print" onClick={() => window.print()}>{translate(lang, 'print')}</button>
    </div>
  )
}
