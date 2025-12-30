import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function NutritionistRecommendationsPage() {
  const { user } = useAuth()
  const [recommendations, setRecommendations] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/nutritionist/recommendations?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setRecommendations(data.recommendations || data || []))
      .catch(() => setRecommendations([]))
  }, [user?.email])

  const submitRecommendation = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      title: form.get('title'),
      text: form.get('text'),
      category: form.get('category'),
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/nutritionist/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم إرسال التوصية بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/nutritionist/recommendations?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const data = await refreshResponse.json()
          setRecommendations(data.recommendations || data || [])
        }
      }
    } catch (error) {
      console.error('Error sending recommendation:', error)
      setToast('❌ حدث خطأ أثناء إرسال التوصية')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>التوصيات الغذائية</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + توصية جديدة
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
        {recommendations.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💡</div>
            <div>لا توجد توصيات</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {recommendations.slice().reverse().map((rec, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(16,185,129,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, flex: 1 }}>{rec.title || rec.text}</h3>
                  <span style={{
                    fontSize: 12,
                    padding: '4px 8px',
                    borderRadius: '4px',
                    background: 'rgba(16,185,129,0.1)',
                    color: '#059669'
                  }}>
                    {rec.category || 'عام'}
                  </span>
                </div>
                {rec.text && rec.title && (
                  <div style={{ fontSize: 14, color: 'var(--text)', marginBottom: 8 }}>{rec.text}</div>
                )}
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
                  المريض: {rec.patientEmail}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {new Date(rec.ts || rec.createdAt).toLocaleDateString('ar-SA')}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إرسال توصية غذائية</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitRecommendation}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>العنوان</label>
                <input className="input" name="title" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الفئة</label>
                <select className="select" name="category" required>
                  <option value="general">عام</option>
                  <option value="meal_planning">تخطيط الوجبات</option>
                  <option value="carb_control">التحكم بالكربوهيدرات</option>
                  <option value="healthy_eating">الأكل الصحي</option>
                  <option value="diabetes">مرض السكري</option>
                </select>
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>التوصية</label>
                <textarea className="input" name="text" rows="5" required style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الإرسال...' : 'إرسال التوصية'}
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

