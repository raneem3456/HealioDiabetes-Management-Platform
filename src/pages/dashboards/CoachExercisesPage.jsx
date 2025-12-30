import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function CoachExercisesPage() {
  const { user } = useAuth()
  const [exercises, setExercises] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/coach/exercises?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setExercises)
      .catch(() => setExercises([]))
  }, [user?.email])

  const addExercise = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      name: form.get('name'),
      type: form.get('type'),
      duration: Number(form.get('duration')) || 0,
      calories: Number(form.get('calories')) || 0,
      description: form.get('description') || '',
      instructions: (form.get('instructions') || '').split('\n').filter(Boolean),
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/coach/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم إضافة التمرين بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/coach/exercises?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const exercises = await refreshResponse.json()
          setExercises(exercises || [])
        }
      }
    } catch (error) {
      console.error('Error adding exercise:', error)
      setToast('❌ حدث خطأ أثناء إضافة التمرين')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const filteredExercises = exercises.filter(ex =>
    ex.name?.toLowerCase().includes(search.toLowerCase()) ||
    ex.type?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>التمارين</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + تمرين جديد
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

      <div style={{ marginBottom: 24 }}>
        <input
          className="input"
          placeholder="بحث في التمارين..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', maxWidth: '400px', boxSizing: 'border-box' }}
        />
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        {filteredExercises.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💪</div>
            <div>لا توجد تمارين</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {filteredExercises.map((ex, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(245,158,11,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{ex.name}</h3>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
                  النوع: {ex.type || 'عام'}
                  {ex.duration > 0 && ` | المدة: ${ex.duration} دقيقة`}
                  {ex.calories > 0 && ` | السعرات: ${ex.calories} kcal`}
                </div>
                {ex.description && (
                  <div style={{ fontSize: 14, color: 'var(--text)', marginBottom: 12 }}>
                    {ex.description}
                  </div>
                )}
                {ex.instructions && ex.instructions.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>التعليمات:</div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 12 }}>
                      {ex.instructions.slice(0, 3).map((inst, i) => (
                        <li key={i} style={{ padding: '4px 0', color: 'var(--text)' }}>
                          • {inst}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة تمرين جديد</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={addExercise}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم التمرين</label>
                <input className="input" name="name" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>النوع</label>
                <select className="select" name="type" required>
                  <option value="cardio">كارديو</option>
                  <option value="strength">قوة</option>
                  <option value="flexibility">مرونة</option>
                  <option value="balance">توازن</option>
                  <option value="other">أخرى</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div className="form-row">
                  <label>المدة (دقيقة)</label>
                  <input className="input" name="duration" type="number" min="0" />
                </div>
                <div className="form-row">
                  <label>السعرات (kcal)</label>
                  <input className="input" name="calories" type="number" min="0" />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الوصف (اختياري)</label>
                <textarea className="input" name="description" rows="3" style={{ resize: 'vertical' }} />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>التعليمات (سطر لكل تعليمة)</label>
                <textarea className="input" name="instructions" rows="4" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ'}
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

