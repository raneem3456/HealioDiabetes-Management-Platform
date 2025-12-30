import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function PatientAppointmentsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/appointments?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setAppointments)
      .catch(() => setAppointments([]))
  }, [user?.email])

  const addAppointment = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      title: form.get('title'),
      type: form.get('type'),
      date: form.get('date'),
      time: form.get('time'),
      location: form.get('location') || '',
      notes: form.get('notes') || '',
      patientEmail: user.email
    }

    try {
      const response = await fetch('/api/patient/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم إضافة الموعد بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/patient/appointments?patientEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const appointments = await refreshResponse.json()
          setAppointments(appointments || [])
        }
      }
    } catch (error) {
      console.error('Error adding appointment:', error)
      setToast('❌ حدث خطأ أثناء إضافة الموعد')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>المواعيد</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + إضافة موعد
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
        {appointments.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
            <div>لا توجد مواعيد</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {appointments.slice().reverse().map((apt, idx) => {
              const aptDate = new Date(apt.date)
              const isPast = aptDate < new Date()
              const isToday = aptDate.toDateString() === new Date().toDateString()
              return (
                <div
                  key={idx}
                  style={{
                    padding: '20px',
                    background: isToday ? 'rgba(100,108,255,0.1)' : 'rgba(100,108,255,0.05)',
                    borderRadius: '12px',
                    border: isToday ? '2px solid var(--primary)' : '1px solid var(--border)',
                    opacity: isPast ? 0.7 : 1
                  }}
                >
                  <div style={{ fontSize: 24, marginBottom: 12 }}>
                    {apt.type === 'doctor' ? '👨‍⚕️' : apt.type === 'lab' ? '🧪' : apt.type === 'nutritionist' ? '🥗' : '📋'}
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{apt.title}</h3>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                    📅 {aptDate.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                    🕐 {apt.time || '--:--'}
                  </div>
                  {apt.location && (
                    <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 8 }}>
                      📍 {apt.location}
                    </div>
                  )}
                  {isToday && (
                    <div style={{
                      marginTop: 12,
                      padding: '6px 12px',
                      background: 'rgba(100,108,255,0.1)',
                      borderRadius: '6px',
                      fontSize: 12,
                      color: 'var(--primary)',
                      fontWeight: 600,
                      textAlign: 'center'
                    }}>
                      موعد اليوم
                    </div>
                  )}
                </div>
              )
            })}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة موعد جديد</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={addAppointment}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>عنوان الموعد</label>
                <input className="input" name="title" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>النوع</label>
                <select className="select" name="type" required>
                  <option value="doctor">طبيب</option>
                  <option value="lab">مختبر</option>
                  <option value="nutritionist">أخصائي تغذية</option>
                  <option value="other">أخرى</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="form-row">
                  <label>التاريخ</label>
                  <input className="input" name="date" type="date" required />
                </div>
                <div className="form-row">
                  <label>الوقت</label>
                  <input className="input" name="time" type="time" required />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الموقع (اختياري)</label>
                <input className="input" name="location" />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="notes" rows="3" style={{ resize: 'vertical' }} />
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



