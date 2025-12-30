import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function CoachProgramsPage() {
  const { user } = useAuth()
  const [programs, setPrograms] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/coach/programs?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setPrograms)
      .catch(() => setPrograms([]))
  }, [user?.email])

  const submitProgram = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      title: form.get('title'),
      weeklyTargetMinutes: Number(form.get('weeklyTargetMinutes')) || 150,
      description: form.get('description') || '',
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/coach/programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم إنشاء البرنامج بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/coach/programs?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const programs = await refreshResponse.json()
          setPrograms(programs || [])
        }
      }
    } catch (error) {
      console.error('Error creating program:', error)
      setToast('❌ حدث خطأ أثناء إنشاء البرنامج')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>برامج التدريب</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + برنامج جديد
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
        {programs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏋️</div>
            <div>لا توجد برامج تدريب</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
            {programs.slice().reverse().map((program, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(245,158,11,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{program.title}</h3>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>
                  المريض: {program.patientEmail}
                </div>
                <div style={{ fontSize: 14, marginBottom: 8 }}>
                  الهدف الأسبوعي: <strong>{program.weeklyTargetMinutes || 150} دقيقة</strong>
                </div>
                {program.description && (
                  <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 12, padding: '12px', background: 'rgba(245,158,11,0.1)', borderRadius: '8px' }}>
                    {program.description}
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {new Date(program.ts || program.createdAt).toLocaleDateString('ar-SA')}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إنشاء برنامج تدريبي</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitProgram}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>عنوان البرنامج</label>
                <input className="input" name="title" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الهدف الأسبوعي (دقيقة)</label>
                <input className="input" name="weeklyTargetMinutes" type="number" min="0" defaultValue="150" required />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>الوصف (اختياري)</label>
                <textarea className="input" name="description" rows="4" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الإنشاء...' : 'إنشاء البرنامج'}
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

