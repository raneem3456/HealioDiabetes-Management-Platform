import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function PatientHealthPage() {
  const { user } = useAuth()
  const [mood, setMood] = useState(null)
  const [weight, setWeight] = useState(null)
  const [weightHistory, setWeightHistory] = useState([])
  const [moodHistory, setMoodHistory] = useState([])
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/logbook?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => {
        setMoodHistory(data.moods || [])
        setWeightHistory(data.weight || [])
        if (data.moods && data.moods.length > 0) {
          setMood(data.moods[data.moods.length - 1].mood)
        }
        if (data.weight && data.weight.length > 0) {
          setWeight(data.weight[data.weight.length - 1].value)
        }
      })
      .catch(() => {})
  }, [user?.email])

  const submitWeight = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const weightValue = Number(form.get('weight'))

    try {
      const response = await fetch('/api/patient/logbook/weight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weight: weightValue, patientEmail: user.email })
      })

      if (response.ok) {
        setWeight(weightValue)
        setToast('✅ تم حفظ الوزن بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        fetch(`/api/patient/logbook?patientEmail=${encodeURIComponent(user.email)}`)
          .then((r) => r.json())
          .then((data) => setWeightHistory(data.weight || []))
          .catch(() => {})
      }
    } catch (error) {
      console.error('Error saving weight:', error)
      setToast('❌ حدث خطأ أثناء حفظ الوزن')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const submitMood = async (moodValue) => {
    if (!user?.email || loading) return
    setLoading(true)

    try {
      const response = await fetch('/api/patient/logbook/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: moodValue, patientEmail: user.email })
      })

      if (response.ok) {
        setMood(moodValue)
        setToast('✅ تم حفظ المزاج بنجاح!')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error saving mood:', error)
      setToast('❌ حدث خطأ أثناء حفظ المزاج')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>الصحة العامة</h1>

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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>💭 تتبع المزاج</h2>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 12 }}>كيف تشعر اليوم؟</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['😊', '😄', '😐', '😔', '😢'].map((emoji, idx) => {
                const moods = ['ممتاز', 'جيد', 'عادي', 'سيء', 'سيء جداً']
                const isSelected = mood === moods[idx]
                return (
                  <button
                    key={idx}
                    disabled={loading}
                    onClick={() => submitMood(moods[idx])}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                      background: isSelected ? 'rgba(100,108,255,0.1)' : 'transparent',
                      fontSize: '24px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {emoji}
                  </button>
                )
              })}
            </div>
          </div>
          {moodHistory.length > 0 && (
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
              آخر تسجيل: {new Date(moodHistory[moodHistory.length - 1].ts).toLocaleDateString('ar-SA')}
            </div>
          )}
        </div>

        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>⚖️ تتبع الوزن</h2>
          <form onSubmit={submitWeight}>
            <div className="form-row" style={{ marginBottom: 16 }}>
              <label>الوزن (كجم)</label>
              <input
                className="input"
                name="weight"
                type="number"
                min="30"
                max="300"
                step="0.1"
                placeholder={weight ? weight.toString() : "أدخل وزنك"}
                required
                disabled={loading}
              />
            </div>
            <button className="submit-btn" type="submit" disabled={loading} style={{ width: '100%', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>
          {weight && (
            <div style={{ marginTop: 20, padding: '16px', background: 'rgba(100,108,255,0.1)', borderRadius: '8px' }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>الوزن الحالي</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--primary)' }}>{weight} كجم</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}



