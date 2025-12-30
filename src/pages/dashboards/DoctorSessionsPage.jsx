import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function DoctorSessionsPage() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/doctor/sessions?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setSessions(data.sessions || []))
      .catch(() => setSessions([]))
  }, [user?.email])

  const submitSession = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      date: form.get('date'),
      time: form.get('time'),
      type: form.get('type'),
      summary: form.get('summary') || '',
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/doctor/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم حفظ الجلسة بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/doctor/sessions?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const data = await refreshResponse.json()
          setSessions(data.sessions || [])
        }
      } else {
        setToast('❌ حدث خطأ أثناء حفظ الجلسة')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error saving session:', error)
      setToast('❌ حدث خطأ أثناء حفظ الجلسة')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>الجلسات والاستشارات</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + جلسة جديدة
        </button>
      </div>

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

      <div className="surface-card" style={{ padding: 24 }}>
        {sessions.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
            <div>لا توجد جلسات مسجلة</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {sessions.slice().reverse().map((session, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(100,108,255,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>
                        {session.type === 'consultation' ? '💬 استشارة' :
                         session.type === 'followup' ? '🔄 متابعة' :
                         session.type === 'emergency' ? '🚨 طارئ' : '📋 جلسة'}
                      </h3>
                      <span style={{
                        fontSize: 12,
                        padding: '4px 8px',
                        borderRadius: '4px',
                        background: session.type === 'emergency' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(100,108,255,0.1)',
                        color: session.type === 'emergency' ? '#ef4444' : 'var(--primary)'
                      }}>
                        {session.type === 'emergency' ? 'طارئ' : 'عادي'}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>
                      المريض: {session.patientEmail}
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>
                      📅 {new Date(session.date).toLocaleDateString('ar-SA')} 🕐 {session.time}
                    </div>
                    {session.summary && (
                      <div style={{ fontSize: 14, color: 'var(--text)', marginTop: 12, padding: '12px', background: 'rgba(100,108,255,0.1)', borderRadius: '8px' }}>
                        {session.summary}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="surface-card"
            style={{
              width: '90%',
              maxWidth: 500,
              padding: 24,
              maxHeight: '90vh',
              overflow: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>تسجيل جلسة جديدة</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitSession}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="form-row">
                  <label>التاريخ</label>
                  <input className="input" name="date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-row">
                  <label>الوقت</label>
                  <input className="input" name="time" type="time" required />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>نوع الجلسة</label>
                <select className="select" name="type" required>
                  <option value="consultation">💬 استشارة</option>
                  <option value="followup">🔄 متابعة</option>
                  <option value="emergency">🚨 طارئ</option>
                  <option value="other">📋 أخرى</option>
                </select>
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملخص الجلسة (اختياري)</label>
                <textarea className="input" name="summary" rows="4" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ الجلسة'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

