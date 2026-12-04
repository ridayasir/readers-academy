import { useState, type ReactNode } from 'react'
import type { Lang } from '../types'
import { translate } from '../i18n'

export function Stat({ label, value, icon }: { label: string; value: string | number; icon?: string }) {
  return <div className="card stat">{icon ? <span className="stat-icon" aria-hidden="true">{icon}</span> : null}<b>{value}</b><span>{label}</span></div>
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><label>{label}</label>{children}</div>
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="btn ghost" onClick={onClose}>✕</button>
        </div>
        <div style={{ marginTop: 12 }}>{children}</div>
      </div>
    </div>
  )
}
export function Search({ value, onChange, lang }: { value: string; onChange: (v: string) => void; lang: Lang }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={translate(lang, 'search')} style={{ maxWidth: 320 }} />
}
export function useToggle(initial = false): [boolean, () => void, (v: boolean) => void] {
  const [v, setV] = useState(initial)
  return [v, () => setV(!v), setV]
}
