import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function LogbookPage() {
  const { user } = useAuth()
  const [bloodSugar, setBloodSugar] = useState('')
  const [bloodSugarTime, setBloodSugarTime] = useState('')
  const [bloodSugarNotes, setBloodSugarNotes] = useState('')
  const [mealDetails, setMealDetails] = useState('')
  const [mealTime, setMealTime] = useState('')
  const [mood, setMood] = useState('')
  const [entries, setEntries] = useState({ bloodSugar: [], meals: [], moods: [] })
  const [analysis, setAnalysis] = useState(null)

  const refreshEntries = () => {
    if (!user?.email) return
    fetch(`/api/patient/logbook?patientEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setEntries).catch(() => setEntries({ bloodSugar: [], meals: [], moods: [] }))
  }
  useEffect(() => { refreshEntries() }, [user?.email])

  const addBloodSugar = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const payload = {
      value: Number(bloodSugar),
      time: bloodSugarTime || new Date().toISOString(),
      notes: bloodSugarNotes || '',
      patientEmail: user.email
    }
    try {
      const response = await fetch('/api/patient/logbook/blood-sugar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setBloodSugar('')
        setBloodSugarTime('')
        setBloodSugarNotes('')
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        refreshEntries()
      }
    } catch (error) {
      console.error('Error adding blood sugar:', error)
    }
  }

  const analyzeBloodSugar = async () => {
    if (!user?.email) return
    try {
      const res = await fetch(`/api/patient/logbook/analyze?patientEmail=${encodeURIComponent(user.email)}`)
      const data = await res.json()
      setAnalysis(data)
    } catch {
      setAnalysis({ insight: 'فشل تحليل بيانات السكر' })
    }
  }

  const addMeal = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const payload = {
      details: mealDetails,
      time: mealTime || new Date().toISOString(),
      patientEmail: user.email
    }
    try {
      const response = await fetch('/api/patient/logbook/meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setMealDetails('')
        setMealTime('')
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        refreshEntries()
      }
    } catch (error) {
      console.error('Error adding meal:', error)
    }
  }

  const addMood = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const payload = { mood, time: new Date().toISOString(), patientEmail: user.email }
    try {
      const response = await fetch('/api/patient/logbook/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setMood('')
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        refreshEntries()
      }
    } catch (error) {
      console.error('Error adding mood:', error)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>سجل المعلومات</h1>
      <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 32 }}>
        سجل مستويات السكر في الدم والوجبات والمزاج لتتبع إدارة مرض السكري.
      </p>

      {/* Blood Sugar Section */}
      <div className="surface-card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>سكر الدم</h2>
        <form onSubmit={addBloodSugar} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>أدخل مستوى السكر في الدم</label>
              <input
                className="input"
                type="number"
                value={bloodSugar}
                onChange={(e) => setBloodSugar(e.target.value)}
                placeholder="ملغم/ديسيلتر"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <input
                className="input"
                type="datetime-local"
                value={bloodSugarTime}
                onChange={(e) => setBloodSugarTime(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <input
                className="input"
                type="text"
                value={bloodSugarNotes}
                onChange={(e) => setBloodSugarNotes(e.target.value)}
                placeholder="ملاحظات (اختياري)"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
            <button className="submit-btn" type="submit" style={{ whiteSpace: 'nowrap', width: '100%' }}>إضافة قراءة السكر</button>
            <button className="btn-primary" type="button" onClick={analyzeBloodSugar} style={{ whiteSpace: 'nowrap', width: '100%' }}>تحليل السكر</button>
          </div>
        </form>
      </div>

      {/* AI Analysis Section */}
      <div className="surface-card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>التحليل الذكي</h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: analysis ? 16 : 0 }}>
          احصل على رؤى وتوصيات مخصصة بناءً على قراءات السكر في الدم.
        </p>
        {analysis && (
          <div style={{ 
            marginTop: 16, 
            padding: 16, 
            background: 'var(--surface)', 
            borderRadius: 8, 
            border: '1px solid var(--border)' 
          }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>نتيجة التحليل:</div>
            <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6 }}>{analysis.insight}</div>
            {analysis.avg && (
              <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: 13, color: 'var(--muted)' }}>
                <span>المتوسط: <strong>{analysis.avg} ملغم/ديسيلتر</strong></span>
                {analysis.high > 0 && <span>مرتفع: <strong style={{ color: 'var(--danger)' }}>{analysis.high}</strong></span>}
                {analysis.low > 0 && <span>منخفض: <strong style={{ color: 'var(--warning)' }}>{analysis.low}</strong></span>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Meal Log Section */}
      <div className="surface-card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>سجل الوجبات</h2>
        <form onSubmit={addMeal} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <input
                className="input"
                type="text"
                value={mealDetails}
                onChange={(e) => setMealDetails(e.target.value)}
                placeholder="تفاصيل الوجبة"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <input
                className="input"
                type="datetime-local"
                value={mealTime}
                onChange={(e) => setMealTime(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div>
            <button className="submit-btn" type="submit" style={{ whiteSpace: 'nowrap', width: '100%', minWidth: 120 }}>إضافة وجبة</button>
          </div>
        </form>
      </div>

      {/* Mood Tracker Section */}
      <div className="surface-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>تتبع المزاج</h2>
        <form onSubmit={addMood} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'flex-start' }}>
          <div>
            <input
              className="input"
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="كيف تشعر؟"
              required
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <button className="submit-btn" type="submit" style={{ whiteSpace: 'nowrap', width: '100%', minWidth: 120 }}>إضافة مزاج</button>
          </div>
        </form>
      </div>
    </div>
  )
}

