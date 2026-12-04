import { useState } from 'react'
import { saveDoc } from '../lib'
import { DEMO_DATA } from '../demo'
import { translate } from '../i18n'
import { gradeOf, type Lang, type UserProfile } from '../types'
import { Stat } from './Shared'
import { useData } from './Admin'

export function StudentDashboard({ lang, page, profile }: { lang: Lang; page: string; profile: UserProfile }) {
  const live = useData()
  // Demo mode: sample data only — nothing is read from or written to Firebase.
  const isDemo = profile.uid === 'demo-student'
  const d = isDemo ? DEMO_DATA : live
  const me = d.students.find((s) => s.id === profile.studentId)
  const myTests = me ? d.tests.filter((t) => t.classId === me.classId) : []
  const myResults = me ? d.results.filter((r) => r.studentId === me.id) : []
  const myFees = me ? d.fees.filter((f) => f.studentId === me.id) : []
  const myAtt = me ? d.attendance.filter((a) => a.studentId === me.id) : []
  const myHw = me ? d.homework.filter((h) => h.classId === me?.classId) : []
  const [text, setText] = useState<Record<string, string>>({})

  if (page === 'dashboard' || page === 'timetable' || page === 'attendance' || page === 'tests' || page === 'results' || page === 'homework' || page === 'fees' || page === 'announcements') {
    return (
      <div className="grid">
        <div className="hero"><h1>{translate(lang, 'welcome')}, {profile.name}</h1><p>{me ? `${me.studentId} · ${d.classes.find((c) => c.id === me.classId)?.name || ''}` : translate(lang, 'noData')}</p></div>
        <div className="grid stats">
          <Stat label={translate(lang, 'attendance')} value={myAtt.length ? `${Math.round((myAtt.filter((a) => a.status === 'present').length / myAtt.length) * 100)}%` : '—'} />
          <Stat label={translate(lang, 'tests')} value={myTests.length} />
          <Stat label={translate(lang, 'results')} value={myResults.length} />
          <Stat label={translate(lang, 'fees')} value={myFees.filter((f) => f.status === 'paid').length + ' / ' + myFees.length + ' paid'} />
        </div>
        <div className="card"><h3>{translate(lang, 'timetable')}</h3>
          {me ? d.timetable.filter((t) => t.classId === me.classId).map((t) => <p key={t.id}>{t.day}: {t.subject} — {t.start}–{t.end} ({d.teachers.find((x) => x.id === t.teacherId)?.name || ''})</p>) : null}
          {me && d.timetable.filter((t) => t.classId === me.classId).length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'tests')}</h3>
          {myTests.map((t) => <p key={t.id}><b>{t.title}</b> — {t.date} · {t.subject} · {translate(lang, 'maxMarks')} {t.maxMarks} · {translate(lang, 'syllabus')}: {t.syllabus}</p>)}
          {myTests.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'results')}</h3>
          {myResults.map((r) => { const t = d.tests.find((x) => x.id === r.testId)!; const pct = Math.round((r.obtained / t.maxMarks) * 100); return <p key={r.id}>{t.title}: {r.obtained}/{t.maxMarks} — {pct}% ({gradeOf(pct)})</p> })}
          {myResults.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'homework')}</h3>
          {myHw.map((h) => { const sub = d.submissions.find((s) => s.homeworkId === h.id && s.studentId === me?.id); return <div key={h.id}><b>{h.title}</b> — {h.subject} · due {h.dueDate}<br />{h.description}
            {sub ? <p>Submitted ✓ {sub.feedback ? `Feedback: ${sub.feedback}` : ''}</p> : isDemo ? <p style={{ color: '#5B6B80', fontSize: 13, marginTop: 6 }}>{translate(lang, 'demoNote')}</p> : <div style={{ display: 'flex', gap: 8, marginTop: 6 }}><input value={text[h.id] || ''} onChange={(e) => setText({ ...text, [h.id]: e.target.value })} placeholder="Your answer / work…" /><button className="btn" onClick={() => saveDoc('submissions', null, { homeworkId: h.id, studentId: me!.id, text: text[h.id] || '' })}>Submit</button></div>}
          </div> })}
          {myHw.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'fees')}</h3>
          {myFees.map((f) => <p key={f.id}>{f.voucherNo} — {f.month}: PKR {f.amount} · <span className={`badge ${f.status === 'paid' ? 'ok' : 'bad'}`}>{f.status}</span></p>)}
          {myFees.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'announcements')}</h3>
          {d.announcements.filter((a) => a.audience === 'all' || a.audience === 'students').map((a) => <p key={a.id}><b>{a.title}</b> — {a.body}</p>)}
          {d.announcements.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      </div>
    )
  }
  return <div className="card"><p>{translate(lang, 'noData')}</p></div>
}
