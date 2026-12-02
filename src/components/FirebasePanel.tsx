import { useEffect, useState } from 'react'
import { testFirebaseConnection, projectId } from '../firebase'
import { getAll } from '../lib'
import { translate } from '../i18n'
import type { Lang } from '../types'

type Status = 'testing' | 'ok' | 'blocked' | 'not-enabled' | 'error' | 'skipped'

export function FirebasePanel({ lang }: { lang: Lang }) {
  const [fs, setFs] = useState<Status>('testing')
  const [au, setAu] = useState<Status>('testing')
  const [detail, setDetail] = useState('Running the live test…')
  const [syncMsg, setSyncMsg] = useState('')
  const [count, setCount] = useState(0)

  async function run() {
    setFs('testing'); setAu('testing'); setDetail('Running the live test…')
    const r = await testFirebaseConnection()
    setFs(r.firestore === 'ok' ? 'ok' : r.firestore === 'blocked' ? 'blocked' : 'error')
    setAu(r.auth === 'ok' ? 'ok' : 'error')
    setDetail(r.detail)
    const total = (await Promise.all(['students', 'teachers', 'fees', 'monthlyTests', 'attendance', 'users'].map(async (c) => (await getAll(c as never)).length))).reduce((a, b) => a + b, 0)
    setCount(total)
  }
  useEffect(() => { run() }, [])

  async function sync() {
    setSyncMsg('Sync already happens live — every record you save in this app is written straight to Firestore. Nothing extra to copy.')
  }

  const badge = (s: Status) => s === 'ok' ? <span className="badge ok">{translate(lang, 'connected')}</span>
    : s === 'blocked' ? <span className="badge warn">{translate(lang, 'rulesNeeded')}</span>
    : s === 'testing' ? <span className="badge">Testing…</span>
    : <span className="badge bad">{translate(lang, 'error')}</span>

  return (
    <div className="grid">
      <div className="hero">
        <h1>🔥 {translate(lang, 'firebase')} · {projectId}</h1>
        <p>This app talks directly to Firebase Auth and Cloud Firestore. The live test below really writes and reads a test document in Firestore, so the result shows exactly what still needs switching on in the Firebase Console.</p>
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <button className="btn" style={{ background: '#fff', color: '#142D50' }} onClick={run}>↻ {translate(lang, 'testConnection')}</button>
          <button className="btn ghost" style={{ background: 'transparent', color: '#fff', borderColor: '#fff' }} onClick={sync}>↑ {translate(lang, 'syncRecords')}</button>
        </div>
        {syncMsg ? <p style={{ marginTop: 10 }}>{syncMsg}</p> : null}
      </div>
      <div className="grid stats">
        <div className="card stat"><b>Cloud Firestore</b><span>{detail}</span><div style={{ marginTop: 8 }}>{badge(fs)}</div></div>
        <div className="card stat"><b>Firebase Authentication</b><span>Email/Password sign-in</span><div style={{ marginTop: 8 }}>{badge(au)}</div></div>
        <div className="card stat"><b>Firebase Storage</b><span>{translate(lang, 'storageSkipped')}</span><div style={{ marginTop: 8 }}><span className="badge warn">{translate(lang, 'notEnabled')}</span></div></div>
      </div>
      <div className="card">
        <h3>Finish the switch-on in Firebase Console (one time, ~3 minutes)</h3>
        <ol>
          <li><b>Authentication:</b> Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.</li>
          <li><b>Firestore:</b> Build → Firestore Database → Create database → Start in production mode → Enable. Then open its Rules tab, paste <code>firestore.rules</code> from this repo and Publish.</li>
          <li><b>Storage:</b> skipped — it needs the Blaze plan (billing card). Photos are stored as a note/link on the student or teacher record instead.</li>
          <li>Come back here and press Test connection — Firestore and Authentication should turn “Connected ✓”.</li>
        </ol>
        <p>Records currently in Firestore (students, teachers, fees, tests, attendance, users): <b>{count}</b>. Every save in this app writes straight to Firestore — there is no separate built-in database to sync from.</p>
      </div>
    </div>
  )
}
