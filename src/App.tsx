import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { auth, configMissing, projectId } from './firebase'
import { createAdminAccount, loadProfile, signIn } from './lib'
import { translate } from './i18n'
import type { Lang, Role, UserProfile } from './types'
import { AdminDashboard } from './components/Admin'
import { StudentDashboard } from './components/StudentDash'
import { TeacherDashboard } from './components/TeacherDash'
import { ParentDashboard } from './components/ParentDash'
import { FirebasePanel } from './components/FirebasePanel'
import './index.css'

const ROLES: Role[] = ['admin', 'student', 'teacher', 'parent']

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [page, setPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
  }, [lang])

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const p = await loadProfile(u.uid)
        setProfile(p)
        setNeedsSetup(false)
      } else {
        setProfile(null)
        // First run? Check whether any admin exists by trying to read users.
        // Firestore rules deny unauthenticated reads, so we detect setup via
        // a failed profile load + the login screen's "create admin" path.
        setNeedsSetup(false)
      }
      setLoading(false)
    })
  }, [])

  if (configMissing) {
    return (
      <div className="login-wrap"><div className="login-card">
        <h2>Readers Academy</h2>
        <p>Firebase is not configured. Copy <code>.env.example</code> to <code>.env</code> and fill in <code>VITE_FIREBASE_API_KEY</code> (Firebase Console → Project Settings), or set the <code>VITE_FIREBASE_*</code> variables in Vercel → Settings → Environment Variables, then redeploy.</p>
      </div></div>
    )
  }
  if (loading) return <div className="login-wrap"><div className="login-card"><p>Loading…</p></div></div>

  if (!user || !profile) {
    return <LoginScreen lang={lang} setLang={setLang} needsSetup={needsSetup} setNeedsSetup={setNeedsSetup} />
  }

  const menu: Array<[string, string]> = [['dashboard', translate(lang, 'dashboard')]]
  if (profile.role === 'admin') {
    menu.push(['students', translate(lang, 'students')], ['teachers', translate(lang, 'teachers')],
      ['parents', translate(lang, 'parents')], ['classes', translate(lang, 'classes')],
      ['attendance', translate(lang, 'attendance')], ['tests', translate(lang, 'tests')],
      ['results', translate(lang, 'results')], ['fees', translate(lang, 'fees')],
      ['salaries', translate(lang, 'salaries')], ['timetable', translate(lang, 'timetable')],
      ['homework', translate(lang, 'homework')], ['announcements', translate(lang, 'announcements')],
      ['messages', translate(lang, 'messages')], ['reports', translate(lang, 'reports')],
      ['firebase', translate(lang, 'firebase')])
  } else if (profile.role === 'teacher') {
    menu.push(['attendance', translate(lang, 'attendance')], ['tests', translate(lang, 'tests')],
      ['results', translate(lang, 'results')], ['homework', translate(lang, 'homework')],
      ['timetable', translate(lang, 'timetable')], ['salaries', translate(lang, 'salaries')],
      ['announcements', translate(lang, 'announcements')], ['messages', translate(lang, 'messages')])
  } else if (profile.role === 'student') {
    menu.push(['timetable', translate(lang, 'timetable')], ['attendance', translate(lang, 'attendance')],
      ['tests', translate(lang, 'tests')], ['results', translate(lang, 'results')],
      ['homework', translate(lang, 'homework')], ['fees', translate(lang, 'fees')],
      ['announcements', translate(lang, 'announcements')])
  } else {
    menu.push(['attendance', translate(lang, 'attendance')], ['tests', translate(lang, 'tests')],
      ['results', translate(lang, 'results')], ['homework', translate(lang, 'homework')],
      ['timetable', translate(lang, 'timetable')], ['fees', translate(lang, 'fees')],
      ['announcements', translate(lang, 'announcements')], ['messages', translate(lang, 'messages')])
  }

  return (
    <div>
      <header className="topbar">
        <button className="btn ghost" style={{ padding: '6px 12px' }} onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
        <div><div className="brand">READERS ACADEMY</div><div className="sub">{translate(lang, 'tagline')} · {projectId}</div></div>
        <div style={{ marginInlineStart: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge" style={{ background: '#fff', color: '#142D50' }}>{profile.name} · {translate(lang, profile.role)}</span>
          <button className="btn ghost" style={{ background: '#fff' }} onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>{lang === 'en' ? 'اردو' : 'EN'}</button>
          <button className="btn ghost" style={{ background: '#fff' }} onClick={() => signOut(auth)}>{translate(lang, 'signOut')} →</button>
        </div>
      </header>
      <div className="layout">
        <aside className="sidebar" style={sidebarOpen ? undefined : undefined}>
          {menu.map(([key, label]) => (
            <button key={key} className={page === key ? 'active' : ''} onClick={() => { setPage(key); setSidebarOpen(false) }}>{label}</button>
          ))}
        </aside>
        <main className="main">
          {page === 'firebase' && profile.role === 'admin' ? <FirebasePanel lang={lang} /> : null}
          {profile.role === 'admin' && page !== 'firebase' ? <AdminDashboard lang={lang} page={page} profile={profile} /> : null}
          {profile.role === 'student' ? <StudentDashboard lang={lang} page={page} profile={profile} /> : null}
          {profile.role === 'teacher' ? <TeacherDashboard lang={lang} page={page} profile={profile} /> : null}
          {profile.role === 'parent' ? <ParentDashboard lang={lang} page={page} profile={profile} /> : null}
        </main>
      </div>
    </div>
  )
}

function LoginScreen({ lang, setLang, needsSetup, setNeedsSetup }: {
  lang: Lang; setLang: (l: Lang) => void; needsSetup: boolean; setNeedsSetup: (v: boolean) => void
}) {
  const [role, setRole] = useState<Role>('admin')
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [adminName, setAdminName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPass, setAdminPass] = useState('')
  const [adminMsg, setAdminMsg] = useState('')

  async function doLogin() {
    setError(''); setBusy(true)
    try {
      await signIn(loginId, password, role)
    } catch (e: any) {
      const code = String(e?.code || e?.message || '')
      if (code.includes('wrong-role')) setError(translate(lang, 'wrongRole', translate(lang, role)))
      else if (code.includes('no-profile') || code.includes('user-not-found')) setError(translate(lang, 'unknownId'))
      else if (code.includes('wrong-password') || code.includes('invalid-credential')) setError(translate(lang, 'wrongPassword'))
      else setError(translate(lang, 'invalidLogin'))
    } finally { setBusy(false) }
  }

  async function doCreateAdmin() {
    setAdminMsg(''); setBusy(true)
    try {
      await createAdminAccount(adminName, adminEmail, adminPass)
      setAdminMsg('Admin account created — you are now signed in.')
    } catch (e: any) {
      setAdminMsg(`Could not create admin: ${String(e?.message || e)}`)
    } finally { setBusy(false) }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1 style={{ margin: '0 0 4px', color: '#142D50' }}>READERS ACADEMY</h1>
        <p style={{ margin: '0 0 8px', color: '#5B6B80' }}>{translate(lang, 'tagline')} · {translate(lang, 'cashOnly')}</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn ghost" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>{lang === 'en' ? 'اردو' : 'English'}</button>
          <button className="btn ghost" onClick={() => setNeedsSetup(!needsSetup)}>{translate(lang, 'createAdmin')}</button>
        </div>
        {needsSetup ? (
          <div style={{ marginTop: 16 }}>
            <h3>{translate(lang, 'createAdmin')}</h3>
            <p style={{ color: '#5B6B80' }}>{translate(lang, 'adminHint')}</p>
            <label>{translate(lang, 'name')}</label>
            <input value={adminName} onChange={(e) => setAdminName(e.target.value)} />
            <label>{translate(lang, 'loginId')} (email)</label>
            <input value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} placeholder="admin@readersacademy.edu" />
            <label>{translate(lang, 'password')}</label>
            <input type="password" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} />
            {adminMsg ? <div className="okmsg">{adminMsg}</div> : null}
            <button className="btn" style={{ marginTop: 14, width: '100%' }} disabled={busy || !adminName || !adminEmail || adminPass.length < 6} onClick={doCreateAdmin}>{translate(lang, 'createAdmin')}</button>
            <p style={{ color: '#5B6B80', fontSize: 13 }}>Use the Login ID and password you set here to sign in. Students, teachers and parents get their logins from the Admin after admission.</p>
          </div>
        ) : (
          <div style={{ marginTop: 16 }}>
            <div className="role-grid">
              {ROLES.map((r) => (
                <button key={r} className={`role-btn ${role === r ? 'active' : ''}`} onClick={() => setRole(r)}>{translate(lang, r)}</button>
              ))}
            </div>
            <label>{translate(lang, 'loginId')}</label>
            <input value={loginId} onChange={(e) => setLoginId(e.target.value)} placeholder={role === 'admin' ? 'admin@readersacademy.edu' : 'e.g. student email / ID'} autoCapitalize="off" />
            <label>{translate(lang, 'password')}</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') doLogin() }} />
            {error ? <div className="error">{error}</div> : null}
            <button className="btn" style={{ marginTop: 14, width: '100%' }} disabled={busy || !loginId || !password} onClick={doLogin}>
              {translate(lang, 'signIn')} — {translate(lang, role)} →
            </button>
            <p style={{ color: '#5B6B80', fontSize: 13 }}>Use the login given to you by the academy. Admin creates student, teacher and parent logins after admission. Logins here use Firebase Auth (Email/Password), not Google sign-in.</p>
          </div>
        )}
      </div>
    </div>
  )
}
