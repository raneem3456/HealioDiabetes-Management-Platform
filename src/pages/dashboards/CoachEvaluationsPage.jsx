import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function CoachEvaluationsPage() {
  const { user } = useAuth()
  const [evaluations, setEvaluations] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/coach/evaluations?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setEvaluations(data.evaluations || data || []))
      .catch(() => setEvaluations([]))
  }, [user?.email])

  const submitEvaluation = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      fitnessLevel: form.get('fitnessLevel'),
      weight: form.get('weight') ? Number(form.get('weight')) : null,
      bmi: form.get('bmi') ? Number(form.get('bmi')) : null,
      notes: form.get('notes') || '',
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/coach/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم حفظ التقييم بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/coach/evaluations?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const data = await refreshResponse.json()
          setEvaluations(data.evaluations || data || [])
        }
      }
    } catch (error) {
      console.error('Error saving evaluation:', error)
      setToast('❌ حدث خطأ أثناء حفظ التقييم')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>تقييمات اللياقة</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + تقييم جديد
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
        {evaluations.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
            <div>لا توجد تقييمات</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
            {evaluations.slice().reverse().map((evaluation, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(245,158,11,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
                  المريض: {evaluation.patientEmail}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>مستوى اللياقة</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{evaluation.fitnessLevel || '--'}</div>
                  </div>
                  {evaluation.weight && (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>الوزن</div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{evaluation.weight} kg</div>
                    </div>
                  )}
                  {evaluation.bmi && (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>مؤشر كتلة الجسم</div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{evaluation.bmi.toFixed(1)}</div>
                    </div>
                  )}
                </div>
                {evaluation.notes && (
                  <div style={{ fontSize: 13, color: 'var(--text)', marginTop: 12, padding: '12px', background: 'rgba(245,158,11,0.1)', borderRadius: '8px' }}>
                    {evaluation.notes}
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
                  {new Date(evaluation.ts || evaluation.createdAt).toLocaleDateString('ar-SA')}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة تقييم لياقة</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitEvaluation}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>مستوى اللياقة</label>
                <select className="select" name="fitnessLevel" required>
                  <option value="beginner">مبتدئ</option>
                  <option value="intermediate">متوسط</option>
                  <option value="advanced">متقدم</option>
                  <option value="expert">خبير</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div className="form-row">
                  <label>الوزن (كجم) - اختياري</label>
                  <input className="input" name="weight" type="number" min="0" step="0.1" />
                </div>
                <div className="form-row">
                  <label>مؤشر كتلة الجسم - اختياري</label>
                  <input className="input" name="bmi" type="number" min="0" step="0.1" />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="notes" rows="4" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ التقييم'}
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

