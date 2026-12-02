import { useState } from 'react'
import { saveDoc } from '../lib'
import { translate } from '../i18n'
import { gradeOf, type Lang, type UserProfile } from '../types'
import { Stat } from './Shared'
import { useData } from './Admin'

export function ParentDashboard({ lang, page, profile }: { lang: Lang; page: string; profile: UserProfile }) {
  const d = useData()
  const childIds = profile.linkedStudentIds || []
  const [childId, setChildId] = useState(childIds[0] || '')
  const child = d.students.find((s) => s.id === (childId || childIds[0]))
  const myTests = child ? d.tests.filter((t) => t.classId === child.classId) : []
  const myResults = child ? d.results.filter((r) => r.studentId === child.id) : []
  const myFees = child ? d.fees.filter((f) => f.studentId === child.id) : []
  const myAtt = child ? d.attendance.filter((a) => a.studentId === child.id) : []
  const [msgTo, setMsgTo] = useState('')
  const [msgBody, setMsgBody] = useState('')
  const teachers = d.users.filter((u) => u.role === 'teacher')

  return (
    <div className="grid">
      <div className="hero"><h1>{translate(lang, 'welcome')}, {profile.name}</h1><p>{translate(lang, 'parent')}</p></div>
      <div className="card">
        <label>Child</label>
        <select value={childId || childIds[0] || ''} onChange={(e) => setChildId(e.target.value)} style={{ maxWidth: 320 }}>
          {childIds.map((id) => { const s = d.students.find((x) => x.id === id); return <option key={id} value={id}>{s?.name} ({s?.studentId})</option> })}
        </select>
        {childIds.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}
      </div>
      {child ? <>
        <div className="grid stats">
          <Stat label={translate(lang, 'attendance')} value={myAtt.length ? `${Math.round((myAtt.filter((a) => a.status === 'present').length / myAtt.length) * 100)}%` : '—'} />
          <Stat label={translate(lang, 'results')} value={myResults.length} />
          <Stat label={translate(lang, 'fees')} value={myFees.filter((f) => f.status === 'paid').length + ' / ' + myFees.length + ' paid'} />
        </div>
        <div className="card"><h3>{translate(lang, 'timetable')}</h3>
          {d.timetable.filter((t) => t.classId === child.classId).map((t) => <p key={t.id}>{t.day}: {t.subject} — {t.start}–{t.end}</p>)}
          {d.timetable.filter((t) => t.classId === child.classId).length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'tests')}</h3>
          {myTests.map((t) => <p key={t.id}><b>{t.title}</b> — {t.date} · {t.subject} · {translate(lang, 'syllabus')}: {t.syllabus}</p>)}
          {myTests.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'results')}</h3>
          {myResults.map((r) => { const t = d.tests.find((x) => x.id === r.testId)!; const pct = Math.round((r.obtained / t.maxMarks) * 100); return <p key={r.id}>{t.title}: {r.obtained}/{t.maxMarks} — {pct}% ({gradeOf(pct)})</p> })}
          {myResults.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'homework')}</h3>
          {d.homework.filter((h) => h.classId === child.classId).map((h) => <p key={h.id}><b>{h.title}</b> — {h.subject} · due {h.dueDate}<br />{h.description}</p>)}
          {d.homework.filter((h) => h.classId === child.classId).length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
        <div className="card"><h3>{translate(lang, 'fees')}</h3>
          {myFees.map((f) => <p key={f.id}>{f.voucherNo} — {f.month}: PKR {f.amount} · <span className={`badge ${f.status === 'paid' ? 'ok' : 'bad'}`}>{f.status}</span></p>)}
          {myFees.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
      </> : null}
      <div className="card"><h3>{translate(lang, 'messages')} — {translate(lang, 'teacher')}</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={msgTo} onChange={(e) => setMsgTo(e.target.value)} style={{ maxWidth: 260 }}><option value="">To…</option>{teachers.map((u) => <option key={u.uid} value={u.uid}>{u.name}</option>)}</select>
          <input value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Write a message…" style={{ flex: 1, minWidth: 200 }} />
          <button className="btn" disabled={!msgTo || !msgBody} onClick={() => { const to = teachers.find((u) => u.uid === msgTo)!; saveDoc('messages', null, { fromUid: profile.uid, fromName: profile.name, toUid: msgTo, toName: to.name, body: msgBody }); setMsgBody('') }}>{translate(lang, 'send')}</button>
        </div>
        {d.messages.filter((m) => m.fromUid === profile.uid || m.toUid === profile.uid).map((m) => <p key={m.id}><b>{m.fromUid === profile.uid ? 'You → ' + m.toName : m.fromName + ' → You'}</b>: {m.body}</p>)}
      </div>
      <div className="card"><h3>{translate(lang, 'announcements')}</h3>
        {d.announcements.filter((a) => a.audience === 'all' || a.audience === 'parents').map((a) => <p key={a.id}><b>{a.title}</b> — {a.body}</p>)}
        {d.announcements.length === 0 ? <p>{translate(lang, 'noData')}</p> : null}</div>
    </div>
  )
}
