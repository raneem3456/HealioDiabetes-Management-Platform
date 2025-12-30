import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function NutritionistPlansPage() {
  const { user } = useAuth()
  const [plans, setPlans] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/nutritionist/plans?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setPlans)
      .catch(() => setPlans([]))
  }, [user?.email])

  const submitPlan = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      title: form.get('title'),
      calories: form.get('calories') ? Number(form.get('calories')) : undefined,
      carbs: form.get('carbs') ? Number(form.get('carbs')) : undefined,
      protein: form.get('protein') ? Number(form.get('protein')) : undefined,
      fat: form.get('fat') ? Number(form.get('fat')) : undefined,
      meals: (form.get('meals') || '').split('\n').filter(Boolean),
      notes: form.get('notes') || '',
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/nutritionist/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم إنشاء الخطة الغذائية بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/nutritionist/plans?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const plans = await refreshResponse.json()
          setPlans(plans || [])
        }
      }
    } catch (error) {
      console.error('Error creating plan:', error)
      setToast('❌ حدث خطأ أثناء إنشاء الخطة')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>الخطط الغذائية</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + خطة جديدة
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
        {plans.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📝</div>
            <div>لا توجد خطط غذائية</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
            {plans.slice().reverse().map((plan, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(16,185,129,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{plan.title}</h3>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>
                  المريض: {plan.patientEmail}
                </div>
                {plan.calories && (
                  <div style={{ fontSize: 14, marginBottom: 4 }}>
                    السعرات: <strong>{plan.calories} kcal</strong>
                  </div>
                )}
                {plan.meals && plan.meals.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>الوجبات:</div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {plan.meals.map((meal, i) => (
                        <li key={i} style={{ fontSize: 13, padding: '4px 0', color: 'var(--text)' }}>
                          • {meal}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
                  {new Date(plan.ts).toLocaleDateString('ar-SA')}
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
              maxWidth: 600,
              padding: 24,
              maxHeight: '90vh',
              overflow: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إنشاء خطة غذائية جديدة</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitPlan}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>عنوان الخطة</label>
                <input className="input" name="title" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
                <div className="form-row">
                  <label>السعرات (اختياري)</label>
                  <input className="input" name="calories" type="number" min="0" />
                </div>
                <div className="form-row">
                  <label>الكربوهيدرات (اختياري)</label>
                  <input className="input" name="carbs" type="number" min="0" />
                </div>
                <div className="form-row">
                  <label>البروتين (اختياري)</label>
                  <input className="input" name="protein" type="number" min="0" />
                </div>
                <div className="form-row">
                  <label>الدهون (اختياري)</label>
                  <input className="input" name="fat" type="number" min="0" />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الوجبات (سطر لكل وجبة)</label>
                <textarea className="input" name="meals" rows="5" style={{ resize: 'vertical' }} />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="notes" rows="3" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الإنشاء...' : 'إنشاء الخطة'}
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

