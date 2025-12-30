import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function PatientNutritionPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState({ meals: [] })
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/logs?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setLogs)
      .catch(() => setLogs({ meals: [] }))
  }, [user?.email])

  const submitMeal = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      carbs: Number(form.get('carbs')),
      note: form.get('note') || '',
      patientEmail: user.email
    }

    try {
      const response = await fetch('/api/patient/logs/meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setToast('✅ تم حفظ الوجبة بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        fetch(`/api/patient/logs?patientEmail=${encodeURIComponent(user.email)}`)
          .then((r) => r.json())
          .then(setLogs)
          .catch(() => {})
      }
    } catch (error) {
      console.error('Error saving meal:', error)
      setToast('❌ حدث خطأ أثناء حفظ الوجبة')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>التغذية</h1>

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
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>تسجيل وجبة</h2>
          <form onSubmit={submitMeal}>
            <div className="form-row" style={{ marginBottom: 16 }}>
              <label>الكربوهيدرات (جم)</label>
              <input className="input" name="carbs" type="number" min="0" step="1" required />
            </div>
            <div className="form-row" style={{ marginBottom: 20 }}>
              <label>ملاحظة (اختياري)</label>
              <input className="input" name="note" placeholder="مثلاً: وجبة الغداء" />
            </div>
            <button className="submit-btn" type="submit" disabled={loading} style={{ width: '100%', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>
        </div>

        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>سجل الوجبات</h2>
          {logs.meals.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🍽️</div>
              <div>لا توجد وجبات مسجلة</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '500px', overflow: 'auto' }}>
              {logs.meals.slice().reverse().map((meal, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '16px',
                    background: 'rgba(100,108,255,0.05)',
                    borderRadius: '8px',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{meal.carbs}g كربوهيدرات</div>
                  {meal.note && (
                    <div style={{ fontSize: 14, color: 'var(--text)', marginBottom: 4 }}>{meal.note}</div>
                  )}
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(meal.ts).toLocaleString('ar-SA')}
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



