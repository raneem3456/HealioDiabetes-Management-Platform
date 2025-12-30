import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function PatientExercisePage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState({ activity: [] })
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/logs?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setLogs)
      .catch(() => setLogs({ activity: [] }))
  }, [user?.email])

  const submitActivity = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      minutes: Number(form.get('minutes')),
      kind: form.get('kind') || 'walk',
      patientEmail: user.email
    }

    try {
      const response = await fetch('/api/patient/logs/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setToast('✅ تم حفظ النشاط بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        fetch(`/api/patient/logs?patientEmail=${encodeURIComponent(user.email)}`)
          .then((r) => r.json())
          .then(setLogs)
          .catch(() => {})
      }
    } catch (error) {
      console.error('Error saving activity:', error)
      setToast('❌ حدث خطأ أثناء حفظ النشاط')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const totalMinutes = logs.activity.reduce((sum, act) => sum + (act.minutes || 0), 0)

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>التمارين</h1>

      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '14px 24px',
            borderRadius: '10px',
            background: toast.includes('✅') ? '#10b981' : '#ef4444',
            color: 'white',
            fontWeight: 600,
            fontSize: '16px',
            zIndex: 9999,
            direction: 'rtl'
          }}
        >
          {toast}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>تسجيل نشاط</h2>
          <form onSubmit={submitActivity}>
            <div className="form-row" style={{ marginBottom: 16 }}>
              <label>الدقائق</label>
              <input className="input" name="minutes" type="number" min="0" step="5" required />
            </div>
            <div className="form-row" style={{ marginBottom: 20 }}>
              <label>النوع</label>
              <input className="input" name="kind" placeholder="مثلاً: مشي" defaultValue="walk" />
            </div>
            <button className="submit-btn" type="submit" disabled={loading} style={{ width: '100%', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>
        </div>

        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>سجل التمارين</h2>
          <div style={{ marginBottom: 20, padding: '16px', background: 'rgba(100,108,255,0.1)', borderRadius: '8px' }}>
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>إجمالي الوقت</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--primary)' }}>{totalMinutes} دقيقة</div>
          </div>
          {logs.activity.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🏃</div>
              <div>لا توجد تمارين مسجلة</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '400px', overflow: 'auto' }}>
              {logs.activity.slice().reverse().map((act, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '16px',
                    background: 'rgba(100,108,255,0.05)',
                    borderRadius: '8px',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{act.minutes} دقيقة ({act.kind || 'نشاط'})</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(act.ts).toLocaleString('ar-SA')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}



