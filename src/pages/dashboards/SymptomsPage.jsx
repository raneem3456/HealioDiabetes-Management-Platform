import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function SymptomsPage() {
  const { user } = useAuth()
  const [symptoms, setSymptoms] = useState([])
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/logbook/symptoms?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setSymptoms(data.symptoms || []))
      .catch(() => setSymptoms([]))
  }, [user?.email])

  const submitSymptom = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const form = new FormData(e.currentTarget)
    const payload = {
      symptom: form.get('symptom'),
      severity: form.get('severity'),
      notes: form.get('notes') || '',
      relatedGlucose: form.get('relatedGlucose') ? Number(form.get('relatedGlucose')) : null,
      patientEmail: user.email
    }

    try {
      const response = await fetch('/api/patient/logbook/symptom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        e.currentTarget.reset()
        setToast('✅ تم حفظ العرض بنجاح!')
        setTimeout(() => setToast(null), 3000)
        // Refresh symptoms list
        fetch(`/api/patient/logbook/symptoms?patientEmail=${encodeURIComponent(user.email)}`)
          .then((r) => r.json())
          .then((data) => setSymptoms(data.symptoms || []))
          .catch(() => {})
      }
    } catch (error) {
      console.error('Error saving symptom:', error)
      setToast('❌ حدث خطأ أثناء حفظ العرض')
      setTimeout(() => setToast(null), 3000)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>تتبع الأعراض</h1>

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

      <div className="surface-card" style={{ padding: 24, marginBottom: 32 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>إضافة عرض جديد</h2>
        <form onSubmit={submitSymptom}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>العرض</label>
              <input
                className="input"
                name="symptom"
                placeholder="مثلاً: دوار، تعب، عطش، غثيان..."
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الشدة</label>
              <select className="select" name="severity" style={{ width: '100%', boxSizing: 'border-box' }}>
                <option value="mild">خفيف</option>
                <option value="moderate">متوسط</option>
                <option value="severe">شديد</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>السكر في الدم (اختياري)</label>
            <input
              className="input"
              name="relatedGlucose"
              type="number"
              min="0"
              placeholder="mg/dL"
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>ملاحظات (اختياري)</label>
            <textarea
              className="input"
              name="notes"
              rows="3"
              placeholder="وصف إضافي للعرض..."
              style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }}
            />
          </div>
          <button className="submit-btn" type="submit" style={{ width: '100%' }}>
            حفظ العرض
          </button>
        </form>
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>سجل الأعراض</h2>
        {symptoms.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🤒</div>
            <div>لا توجد أعراض مسجلة</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {symptoms.slice().reverse().map((symptom, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px',
                  background: symptom.severity === 'severe' ? 'rgba(239, 68, 68, 0.1)' : 
                              symptom.severity === 'moderate' ? 'rgba(245, 158, 11, 0.1)' : 
                              'rgba(100, 108, 255, 0.05)',
                  borderRadius: '8px',
                  border: `1px solid ${symptom.severity === 'severe' ? 'rgba(239, 68, 68, 0.3)' : 
                            symptom.severity === 'moderate' ? 'rgba(245, 158, 11, 0.3)' : 
                            'var(--border)'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 16
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{symptom.symptom}</h3>
                    <span style={{
                      fontSize: 12,
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: symptom.severity === 'severe' ? '#ef4444' : 
                                  symptom.severity === 'moderate' ? '#f59e0b' : '#10b981',
                      color: 'white'
                    }}>
                      {symptom.severity === 'severe' ? 'شديد' : 
                       symptom.severity === 'moderate' ? 'متوسط' : 'خفيف'}
                    </span>
                  </div>
                  {symptom.relatedGlucose && (
                    <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                      📊 السكر: {symptom.relatedGlucose} mg/dL
                    </div>
                  )}
                  {symptom.notes && (
                    <div style={{ fontSize: 14, color: 'var(--text)', marginTop: 8 }}>
                      {symptom.notes}
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                    {new Date(symptom.ts).toLocaleString('ar-SA')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

