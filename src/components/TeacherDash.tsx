import { useState } from 'react'
import { saveDoc, notify } from '../lib'
import { translate } from '../i18n'
import { gradeOf, type Lang, type UserProfile } from '../types'
import { Stat } from './Shared'
import { useData } from './Admin'

export function TeacherDashboard({ lang, page, profile }: { lang: Lang; page: string; profile: UserProfile }) {
  const d = useData()
  const me = d.teachers.find((t) => t.id === profile.teacherId)
  const myClassIds = profile.assignedClassIds || me?.classIds || []
  const myStudents = d.students.filter((s) => myClassIds.includes(s.classId))
  const myTests = d.tests.filter((t) => myClassIds.includes(t.classId))
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [marks, setMarks] = useState<Record<string, string>>({})
  const [att, setAtt] = useState<Record<string, string>>({})
  const mySalary = d.salaryPayments.filter((p) => p.teacherId === me?.id)

  return (
    <div className="grid">
      <div className="hero"><h1>{translate(lang, 'welcome')}, {profile.name}</h1><p>{me?.qualification || ''} · {me?.subjects.join(', ') || ''}</p></div>
      <div className="grid stats">
        <Stat label={translate(lang, 'students')} value={myStudents.length} />
        <Stat label={translate(lang, 'tests')} value={myTests.length} />
        <Stat label={translate(lang, 'homework')} value={d.homework.filter((h) => myClassIds.includes(h.classId)).length} />
        <Stat label={translate(lang, 'salaries')} value={mySalary.length ? `PKR ${mySalary.reduce((a, p) => a + p.amount, 0).toLocaleString()} paid` : '—'} />
      </div>
      <div className="card"><h3>{translate(lang, 'timetable')}</h3>
        {d.timetable.filter((t) => myClassIds.includes(t.classId)).map((t) => <p key={t.id}>{t.day}: {t.subject} — {d.classes.find((c) => c.id === t.classId)?.name} · {t.start}–{t.end}</p>)}
        {d.timetable.filter((t) => myClassIds.includes(t.classId)).length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      <div className="card"><h3>{translate(lang, 'attendance')} — {translate(lang, 'markAttendance')}</h3>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ maxWidth: 200 }} />
        <table style={{ marginTop: 10 }}><thead><tr><th>{translate(lang, 'name')}</th><th>{translate(lang, 'status')}</th></tr></thead>
          <tbody>{myStudents.map((s) => { const ex = d.attendance.find((a) => a.date === date && a.studentId === s.id); const v = att[s.id] || ex?.status || 'present'; return <tr key={s.id}><td>{s.name}</td><td><select value={v} onChange={(e) => setAtt({ ...att, [s.id]: e.target.value })}><option value="present">{translate(lang, 'present')}</option><option value="absent">{translate(lang, 'absent')}</option><option value="leave">{translate(lang, 'leave')}</option></select></td></tr> })}</tbody></table>
        <button className="btn" style={{ marginTop: 10 }} onClick={async () => {
          for (const s of myStudents) { const st = (att[s.id] || 'present') as never; const ex = d.attendance.find((a) => a.date === date && a.studentId === s.id); await saveDoc('attendance', ex?.id ?? null, { date, kind: 'student', studentId: s.id, classId: s.classId, status: st }); if (st === 'absent') { const ps = d.users.filter((u) => u.role === 'parent' && u.linkedStudentIds?.includes(s.id)); for (const pu of ps) await notify(pu.uid, `Absence: ${s.name}`, `${s.name} was absent on ${date}.`) } }
          alert('Attendance saved.')
        }}>{translate(lang, 'save')}</button>
      </div>
      <div className="card"><h3>{translate(lang, 'results')} — enter marks</h3>
        {myTests.map((t) => <div key={t.id} style={{ borderTop: '1px solid #DCE3EC', paddingTop: 10 }}>
          <b>{t.title}</b> — {t.date} · {translate(lang, 'maxMarks')} {t.maxMarks}
          {d.students.filter((s) => s.classId === t.classId).map((s) => { const ex = d.results.find((r) => r.testId === t.id && r.studentId === s.id); const v = marks[`${t.id}:${s.id}`] ?? (ex ? String(ex.obtained) : ''); return <p key={s.id}>{s.name}: <input type="number" value={v} onChange={(e) => setMarks({ ...marks, [`${t.id}:${s.id}`]: e.target.value })} style={{ maxWidth: 110 }} /> {v !== '' ? `${Math.round((Number(v) / t.maxMarks) * 100)}% (${gradeOf(Math.round((Number(v) / t.maxMarks) * 100))})` : ''} <button className="btn ghost" onClick={() => saveDoc('testResults', ex?.id ?? null, { testId: t.id, studentId: s.id, obtained: Number(v) })}>Save</button></p> })}
        </div>)}
        {myTests.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      <div className="card"><h3>{translate(lang, 'homework')}</h3>
        {d.homework.filter((h) => myClassIds.includes(h.classId)).map((h) => <p key={h.id}><b>{h.title}</b> — {h.subject} · due {h.dueDate}<br />{h.description}</p>)}
        <p style={{ color: '#5B6B80' }}>Create homework from the Admin dashboard, or ask the Admin to add it — teachers enter marks and feedback here.</p></div>
      <div className="card"><h3>{translate(lang, 'announcements')}</h3>
        {d.announcements.filter((a) => a.audience === 'all' || a.audience === 'teachers').map((a) => <p key={a.id}><b>{a.title}</b> — {a.body}</p>)}
        {d.announcements.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      <div className="card"><h3>{translate(lang, 'salaries')}</h3>
        {mySalary.map((p) => <p key={p.id}>{p.month}: PKR {p.amount} — {p.date} ({p.receiptNo})</p>)}
        {mySalary.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
    </div>
  )
}
