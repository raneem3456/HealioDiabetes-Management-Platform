import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function Reminders() {
  const { user } = useAuth()
  const [reminders, setReminders] = useState([])
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const refresh = () => {
    if (!user?.email) return
    fetch(`/api/patient/reminders?patientEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setReminders).catch(() => setReminders([]))
  }
  useEffect(() => { refresh() }, [user?.email])

  useEffect(() => {
    if (!user?.email) return
    timerRef.current = setInterval(async () => {
      const res = await fetch(`/api/patient/reminders/check?patientEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).catch(() => ({ active: [] }))
      if (res.active && res.active.length) {
        setToast(res.active.map((a) => a.message || 'تذكير').join(' • '))
        setTimeout(() => setToast(null), 4000)
      if (typeof Notification !== 'undefined') {
        if (Notification.permission === 'granted') {
          res.active.forEach((a) => new Notification('تذكير', { body: a.message || 'تذكير' }))
        }
      }
      }
    }, 30000)
    return () => clearInterval(timerRef.current)
  }, [user?.email])

useEffect(() => {
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {})
  }
}, [])

  const create = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const f = new FormData(e.currentTarget)
    const payload = { type: f.get('type'), time: f.get('time'), message: f.get('message'), patientEmail: user.email }
    await fetch('/api/patient/reminders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    e.currentTarget.reset()
    refresh()
  }

  return (
    <div className="surface-card" style={{ padding: 24 }}>
      {toast && <div className="alert success" style={{ marginBottom: 16 }}>{toast}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>قائمة التذكيرات</h3>
          {reminders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)', fontSize: '0.9rem' }}>
              <div style={{ fontSize: '32px', marginBottom: 8 }}>⏰</div>
              <div>لا توجد تذكيرات حالياً</div>
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {reminders.map((r) => (
                <li key={r.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <strong style={{ fontSize: 15 }}>{r.time}</strong>
                        <span className="helper" style={{ fontSize: 12 }}>— {r.type === 'medication' ? 'دواء' : 'نشاط'}</span>
                      </div>
                      {r.message ? <div className="helper" style={{ fontSize: 12, marginTop: 4 }}>{r.message}</div> : null}
                    </div>
                    <span className="helper" style={{ fontSize: 11 }}>{r.enabled ? '✅ مفعل' : '⏸️ موقوف'}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <form onSubmit={create} style={{ width: '100%' }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>إضافة تذكير</h3>
          <div className="form-row" style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>النوع</label>
            <select className="select" name="type" defaultValue="medication" style={{ width: '100%', boxSizing: 'border-box' }}>
              <option value="medication">دواء</option>
              <option value="activity">نشاط</option>
            </select>
          </div>
          <div className="form-row" style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الوقت</label>
            <input className="input" name="time" type="time" required style={{ width: '100%', boxSizing: 'border-box' }} />
          </div>
          <div className="form-row" style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>رسالة</label>
            <input className="input" name="message" placeholder="مثال: تناول الدواء" style={{ width: '100%', boxSizing: 'border-box' }} />
          </div>
          <button className="submit-btn" type="submit" style={{ width: '100%', marginTop: 4 }}>حفظ التذكير</button>
        </form>
      </div>
    </div>
  )
}


